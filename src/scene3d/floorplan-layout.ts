import type {
  Hass,
  Scene3DCameraPreset,
  Scene3DConfig,
  Scene3DRoomLayout,
  Scene3DRoomType,
  Scene3DStyle,
  Scene3DWallSide,
  StrategyConfig,
} from '../types';
import { collectVisibleEntities, getConfiguredAreaOrder, getConfiguredHiddenAreas, getDashboardFilters, resolveEntityAreaId } from '../utils/dashboard-model';
import { getEffectiveHDPConfig } from '../utils/effective-config';
import { resolveWeatherId } from '../utils/home-data';
import { isIndicatorLightEntity } from '../utils/light-filters';
import { formatTemperatureCelsius, isAmbientTemperatureEntity, normalizeTemperatureToCelsius } from '../utils/temperature';
import { extractSunSnapshot, lightAttributesToRGB } from './solar-math';
import type {
  Scene3DAvailableEntities,
  Scene3DClimateState,
  Scene3DCoverState,
  Scene3DFanState,
  Scene3DLightState,
  Scene3DRoomModel,
  Scene3DSnapshot,
} from './types';

export { isIndicatorLightEntity };

const ALLOWED_STYLES: Scene3DStyle[] = ['architectural', 'nordic_warm', 'midnight_glass', 'blueprint_cad'];
const ALLOWED_PRESETS: Scene3DCameraPreset[] = ['iso', 'top', 'low'];
const ALLOWED_ROOM_TYPES: Scene3DRoomType[] = ['living', 'bedroom', 'study', 'kitchen', 'bathroom', 'balcony', 'hallway'];
const ALLOWED_WALLS: Scene3DWallSide[] = ['north', 'south', 'east', 'west'];

/** Sentinel floor level used to render all floors stacked together in 3D overview mode. */
export const ALL_FLOORS_LEVEL = 999;

const VIRTUAL_AREA_PATTERN = /(机柜|弱电|强电|配电|服务器|存储|nas|云端|虚拟|系统|测试|公共|默认|未分配|网关|路由|rack|server|storage|cloud|virtual|system|test|network|cluster|homelab|docker|vm)/i;

export function isLikelyVirtualArea(name: string, areaId = ''): boolean {
  return VIRTUAL_AREA_PATTERN.test(`${name} ${areaId}`);
}

export function isSafeModelUrl(raw: string): boolean {
  const s = String(raw || '').trim();
  if (!s) return false;
  if (s.startsWith('/')) return !s.startsWith('//');
  if (s.startsWith('blob:')) return true;
  if (s.startsWith('data:model/gltf-binary') || s.startsWith('data:application/octet-stream')) return true;
  try {
    const u = new URL(s);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export function formatFloorLabel(level: number, rawName?: string): string {
  const clean = typeof rawName === 'string' ? rawName.trim() : '';
  if (clean) return clean;
  if (level <= -2) return `B${Math.abs(level)} 地库`;
  if (level === -1) return 'B1 地下室';
  if (level === 0) return 'G 夹层';
  if (level === 1) return '1F 一楼';
  if (level === 2) return '2F 二楼';
  if (level === 3) return '3F 三楼';
  return `${level}F`;
}

export function inferFloorLevel(name: string, areaId = '', haFloorLevel?: number): number {
  if (typeof haFloorLevel === 'number' && Number.isFinite(haFloorLevel)) {
    return Math.round(haFloorLevel);
  }
  const key = `${name} ${areaId}`.toLowerCase();
  if (/负二|地下二|b2|basement\s*2|sub\s*2/.test(key)) return -2;
  if (/负一|地下一|地下室|地库|车库|储藏室|影音室.*地下|b1|basement|garage|cellar/.test(key)) return -1;
  if (/三楼|三层|3f|3楼|顶层|阁楼|露台.*顶|attic|loft/.test(key)) return 3;
  if (/二楼|二层|2f|2楼|复式上|跃层|second\s*floor/.test(key)) return 2;
  if (/四楼|四层|4f|4楼/.test(key)) return 4;
  return 1;
}

export function sanitizeScene3DStyle(value: unknown): Scene3DStyle {
  return typeof value === 'string' && (ALLOWED_STYLES as string[]).includes(value)
    ? value as Scene3DStyle
    : 'architectural';
}

export function sanitizeScene3DCameraPreset(value: unknown): Scene3DCameraPreset {
  return typeof value === 'string' && (ALLOWED_PRESETS as string[]).includes(value)
    ? value as Scene3DCameraPreset
    : 'iso';
}

export function sanitizeScene3DRoomType(value: unknown, fallback: Scene3DRoomType = 'living'): Scene3DRoomType {
  return typeof value === 'string' && (ALLOWED_ROOM_TYPES as string[]).includes(value)
    ? value as Scene3DRoomType
    : fallback;
}

export function sanitizeScene3DConfig(raw?: Scene3DConfig): Required<Pick<Scene3DConfig, 'style' | 'north_angle' | 'camera_preset' | 'show_labels' | 'show_time_scrubber'>> & {
  floor_spacing?: number;
  hidden_areas?: string[];
  rooms?: Scene3DRoomLayout[];
  custom_model_url?: string;
} {
  const north = Number(raw?.north_angle);
  const rawSpacing = Number(raw?.floor_spacing);
  const floorSpacing = Number.isFinite(rawSpacing)
    ? Math.max(2.0, Math.min(5.0, Math.round(rawSpacing * 10) / 10))
    : undefined;
  const cleanHiddenAreas = Array.isArray(raw?.hidden_areas)
    ? Array.from(new Set(raw!.hidden_areas.filter((id): id is string => typeof id === 'string' && id.trim().length > 0).map(id => id.trim())))
    : undefined;
  const cleanRooms = Array.isArray(raw?.rooms)
    ? raw!.rooms
      .filter((r): r is Scene3DRoomLayout => Boolean(r && typeof r === 'object' && typeof r.area_id === 'string' && r.area_id.trim()))
      .map(r => ({
        area_id: r.area_id.trim(),
        label: typeof r.label === 'string' && r.label.trim() ? r.label.trim().slice(0, 32) : undefined,
        room_type: r.room_type ? sanitizeScene3DRoomType(r.room_type) : undefined,
        floor: Number.isFinite(Number(r.floor)) ? Math.max(-5, Math.min(20, Math.round(Number(r.floor)))) : undefined,
        x: Number.isFinite(Number(r.x)) ? Math.max(0, Math.min(24, Math.round(Number(r.x) * 10) / 10)) : 0,
        y: Number.isFinite(Number(r.y)) ? Math.max(0, Math.min(24, Math.round(Number(r.y) * 10) / 10)) : 0,
        w: Number.isFinite(Number(r.w)) ? Math.max(1.5, Math.min(10, Math.round(Number(r.w) * 10) / 10)) : 2,
        h: Number.isFinite(Number(r.h)) ? Math.max(1.5, Math.min(10, Math.round(Number(r.h) * 10) / 10)) : 2,
        windows: Array.isArray(r.windows)
          ? Array.from(new Set(r.windows.filter((w): w is Scene3DWallSide => (ALLOWED_WALLS as string[]).includes(w))))
          : undefined,
        light_entities: Array.isArray(r.light_entities) ? r.light_entities.filter(e => typeof e === 'string' && e.startsWith('light.')) : undefined,
        cover_entities: Array.isArray(r.cover_entities) ? r.cover_entities.filter(e => typeof e === 'string' && e.startsWith('cover.')) : undefined,
        climate_entities: Array.isArray(r.climate_entities) ? r.climate_entities.filter(e => typeof e === 'string' && e.startsWith('climate.')) : undefined,
        fan_entities: Array.isArray(r.fan_entities) ? r.fan_entities.filter(e => typeof e === 'string' && e.startsWith('fan.')) : undefined,
      }))
    : undefined;

  const rawModelUrl = typeof raw?.custom_model_url === 'string' ? raw.custom_model_url.trim() : '';
  return {
    style: sanitizeScene3DStyle(raw?.style),
    north_angle: Number.isFinite(north) ? ((Math.round(north) % 360) + 360) % 360 : 0,
    camera_preset: sanitizeScene3DCameraPreset(raw?.camera_preset),
    show_labels: raw?.show_labels !== false,
    show_time_scrubber: raw?.show_time_scrubber !== false,
    floor_spacing: floorSpacing,
    hidden_areas: cleanHiddenAreas && cleanHiddenAreas.length ? cleanHiddenAreas : undefined,
    rooms: cleanRooms && cleanRooms.length ? cleanRooms : undefined,
    custom_model_url: rawModelUrl && isSafeModelUrl(rawModelUrl) ? rawModelUrl : undefined,
  };
}

/**
 * Infer architectural room archetype from area name or ID for zero-config furniture & footprint sizing.
 */
export function inferRoomType(name: string, areaId = ''): Scene3DRoomType {
  const key = `${name} ${areaId}`.toLowerCase();
  if (/客厅|起居|会客|大厅|living|lounge|salon|family/.test(key)) return 'living';
  if (/主卧|次卧|卧室|儿童房|客房|睡房|bed|master|guest/.test(key)) return 'bedroom';
  if (/书房|办公|工作|电竞|电脑|study|office|desk|work/.test(key)) return 'study';
  if (/厨房|餐厅|饭厅|餐厨|kitchen|dining|pantry/.test(key)) return 'kitchen';
  if (/卫|浴|洗|厕|bath|toilet|wash|restroom|shower/.test(key)) return 'bathroom';
  if (/阳台|露台|花园|庭院|院子|balcony|patio|terrace|garden/.test(key)) return 'balcony';
  if (/玄关|走廊|过道|门厅|入户|hall|entry|corridor|foyer/.test(key)) return 'hallway';
  return 'living';
}

function defaultFootprintForType(roomType: Scene3DRoomType): { w: number; h: number } {
  switch (roomType) {
    case 'living': return { w: 3.4, h: 2.6 };
    case 'bedroom': return { w: 2.6, h: 2.4 };
    case 'kitchen': return { w: 2.5, h: 2.2 };
    case 'study': return { w: 2.4, h: 2.2 };
    case 'bathroom': return { w: 2.0, h: 2.0 };
    case 'balcony': return { w: 3.0, h: 1.5 };
    case 'hallway': return { w: 2.0, h: 1.8 };
  }
}

interface PlacedBox {
  area_id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  room_type: Scene3DRoomType;
  hasCovers: boolean;
}

/**
 * Auto-pack rooms on one floor into a neat, architectural apartment footprint
 * with living/main spaces along the southern sun-facing facade.
 */
function autoPackFloorRooms(
  items: Array<{ area_id: string; room_type: Scene3DRoomType; hasCovers: boolean }>,
): PlacedBox[] {
  if (!items.length) return [];
  if (items.length === 1) {
    const fp = defaultFootprintForType(items[0].room_type);
    return [{ ...items[0], x: 0, y: 0, w: Math.max(3.6, fp.w), h: Math.max(2.8, fp.h) }];
  }

  // Sort so living & bedrooms sit on the southern (bottom, higher Y) sun-facing row when possible,
  // while kitchen/bathroom/hallway/study fill the northern (top) row neatly.
  const southPriority = (t: Scene3DRoomType) => {
    if (t === 'balcony') return 4;
    if (t === 'living') return 3;
    if (t === 'bedroom') return 2;
    if (t === 'study') return 1;
    return 0;
  };
  const sorted = [...items].sort((a, b) => southPriority(a.room_type) - southPriority(b.room_type));

  // Decide row count cleanly (2 rows for 3..8 rooms, 3 rows for 9+)
  const rowCount = sorted.length <= 2 ? 1 : sorted.length <= 7 ? 2 : 3;
  const rows: Array<typeof sorted> = Array.from({ length: rowCount }, () => []);
  const perRow = Math.ceil(sorted.length / rowCount);

  sorted.forEach((item, idx) => {
    const rowIdx = Math.min(rowCount - 1, Math.floor(idx / perRow));
    rows[rowIdx].push(item);
  });

  // Compute natural row widths, then gently equalize row widths so the house looks like a cohesive apartment block
  const rawRows = rows.map(row =>
    row.map(item => {
      const fp = defaultFootprintForType(item.room_type);
      return { ...item, w: fp.w, h: fp.h };
    }),
  );
  const maxRowWidth = Math.max(...rawRows.map(r => r.reduce((s, item) => s + item.w, 0)), 3.6);

  const placed: PlacedBox[] = [];
  let cursorY = 0;

  for (const row of rawRows) {
    if (!row.length) continue;
    const rowNaturalW = row.reduce((s, item) => s + item.w, 0);
    const scaleW = rowNaturalW > 0 ? maxRowWidth / rowNaturalW : 1;
    const rowH = Math.round(Math.max(...row.map(i => i.h)) * 2) / 2;

    let cursorX = 0;
    for (let i = 0; i < row.length; i++) {
      const item = row[i];
      const isLast = i === row.length - 1;
      const w = isLast
        ? Math.max(1.5, Math.round((maxRowWidth - cursorX) * 2) / 2)
        : Math.max(1.5, Math.round(item.w * scaleW * 2) / 2);
      placed.push({
        area_id: item.area_id,
        room_type: item.room_type,
        hasCovers: item.hasCovers,
        x: Math.round(cursorX * 2) / 2,
        y: Math.round(cursorY * 2) / 2,
        w,
        h: rowH,
      });
      cursorX += w;
    }
    cursorY += rowH;
  }

  return placed;
}

/**
 * Determine which walls of a room face the exterior (not shared with another room on the same floor)
 * and select natural window placements favoring south/east/west sun exposure.
 */
function inferExteriorWindows(box: PlacedBox, floorBoxes: PlacedBox[]): Scene3DWallSide[] {
  const eps = 0.08;
  const hasNeighborOn = (side: Scene3DWallSide): boolean => {
    for (const other of floorBoxes) {
      if (other.area_id === box.area_id) continue;
      const overlapX = Math.min(box.x + box.w, other.x + other.w) - Math.max(box.x, other.x);
      const overlapY = Math.min(box.y + box.h, other.y + other.h) - Math.max(box.y, other.y);
      if (side === 'south' && Math.abs((box.y + box.h) - other.y) <= eps && overlapX > 0.3) return true;
      if (side === 'north' && Math.abs(box.y - (other.y + other.h)) <= eps && overlapX > 0.3) return true;
      if (side === 'east' && Math.abs((box.x + box.w) - other.x) <= eps && overlapY > 0.3) return true;
      if (side === 'west' && Math.abs(box.x - (other.x + other.w)) <= eps && overlapY > 0.3) return true;
    }
    return false;
  };

  const exterior: Scene3DWallSide[] = [];
  for (const side of ['south', 'east', 'west', 'north'] as Scene3DWallSide[]) {
    if (!hasNeighborOn(side)) exterior.push(side);
  }
  if (!exterior.length) return [];
  if (box.room_type === 'balcony') return exterior.slice(0, 3);
  if (box.room_type === 'living' || box.hasCovers) return exterior.slice(0, 2);
  if (box.room_type === 'hallway') return exterior.includes('north') ? [] : exterior.slice(0, 1);
  return exterior.slice(0, 1);
}

function buildLightState(entityId: string, stateObj: Hass['states'][string]): Scene3DLightState {
  const attrs = stateObj.attributes || {};
  const on = stateObj.state === 'on';
  const rawBrightness = Number(attrs.brightness);
  const brightness = Number.isFinite(rawBrightness)
    ? Math.max(0.05, Math.min(1, rawBrightness / 255))
    : (on ? 0.85 : 0);
  const supportedModes = Array.isArray(attrs.supported_color_modes) ? attrs.supported_color_modes.map(String) : [];
  const supportsBrightness = Number.isFinite(rawBrightness)
    || supportedModes.some(m => m !== 'onoff' && m !== 'unknown');
  const minK = Number(attrs.min_color_temp_kelvin);
  const maxK = Number(attrs.max_color_temp_kelvin);
  const kelvinVal = Number(attrs.color_temp_kelvin) || (Number(attrs.color_temp) ? Math.round(1_000_000 / Number(attrs.color_temp)) : undefined);
  const supportsColorTemp = Boolean(kelvinVal) || supportedModes.includes('color_temp');

  return {
    entity_id: entityId,
    name: String(attrs.friendly_name || entityId.replace(/^light\./, '').replace(/_/g, ' ')),
    on,
    brightness: on ? brightness : 0,
    rgb: lightAttributesToRGB(attrs),
    kelvin: kelvinVal,
    min_kelvin: Number.isFinite(minK) ? minK : 2700,
    max_kelvin: Number.isFinite(maxK) ? maxK : 6500,
    supports_brightness: supportsBrightness,
    supports_color_temp: supportsColorTemp,
  };
}

function buildCoverState(entityId: string, stateObj: Hass['states'][string]): Scene3DCoverState {
  const attrs = stateObj.attributes || {};
  const rawPos = Number(attrs.current_position);
  let position: number;
  if (Number.isFinite(rawPos)) {
    position = Math.max(0, Math.min(100, Math.round(rawPos)));
  } else {
    position = stateObj.state === 'closed' ? 0 : stateObj.state === 'closing' ? 30 : 100;
  }
  return {
    entity_id: entityId,
    name: String(attrs.friendly_name || entityId.replace(/^cover\./, '').replace(/_/g, ' ')),
    position,
    state: String(stateObj.state || 'open'),
  };
}

const NON_HVAC_CLIMATE_PATTERN = /(?:^|[\s._-])(fridge|refrigerator|storage[_-]?zone|freezing[_-]?zone|freezer|flex[_-]?zone|towel|blanket|water[_-]?heater|heater[_-]?pad)(?:$|[\s._-])|(冰箱|冷藏|冷冻|变温|毛巾架|电热毯|水暖毯|浴霸|热水器)/i;

function isAmbientHVACClimate(entityId: string, stateObj: Hass['states'][string]): boolean {
  const friendly = String(stateObj.attributes?.friendly_name || '');
  return !NON_HVAC_CLIMATE_PATTERN.test(`${entityId} ${friendly}`);
}

function buildClimateState(entityId: string, stateObj: Hass['states'][string]): Scene3DClimateState {
  const attrs = stateObj.attributes || {};
  const mode = String(stateObj.state || 'off').toLowerCase();
  const active = !['off', 'unavailable', 'unknown', 'idle'].includes(mode);
  const rawCur = attrs.current_temperature;
  const rawTgt = attrs.temperature;
  const cur = (typeof rawCur === 'number' || (typeof rawCur === 'string' && rawCur.trim() !== '')) ? Number(rawCur) : NaN;
  const tgt = (typeof rawTgt === 'number' || (typeof rawTgt === 'string' && rawTgt.trim() !== '')) ? Number(rawTgt) : NaN;
  return {
    entity_id: entityId,
    name: String(attrs.friendly_name || entityId.replace(/^climate\./, '').replace(/_/g, ' ')),
    mode,
    active,
    current_temp: Number.isFinite(cur) ? cur : undefined,
    target_temp: Number.isFinite(tgt) ? tgt : undefined,
  };
}

function buildFanState(entityId: string, stateObj: Hass['states'][string]): Scene3DFanState {
  const attrs = stateObj.attributes || {};
  const on = stateObj.state === 'on';
  const pct = Number(attrs.percentage);
  return {
    entity_id: entityId,
    name: String(attrs.friendly_name || entityId.replace(/^fan\./, '').replace(/_/g, ' ')),
    on,
    percentage: Number.isFinite(pct) ? Math.max(0, Math.min(100, Math.round(pct))) : (on ? 60 : 0),
  };
}

/**
 * Build the complete initial 3D smart home scene snapshot from live Home Assistant state + user config.
 */
export function buildScene3DSnapshot(
  hass: Hass,
  config: StrategyConfig,
  opts?: { canCustomize?: boolean; darkMode?: boolean },
): Scene3DSnapshot {
  const effective = getEffectiveHDPConfig(config);
  const sceneCfg = sanitizeScene3DConfig(effective?.home?.scene_3d);
  const filters = getDashboardFilters(config);
  const hiddenAreas = new Set(getConfiguredHiddenAreas(config));
  const areaOrder = getConfiguredAreaOrder(config);
  const visibleEntities = collectVisibleEntities(hass, filters);

  // Bucket entities by resolved area_id
  const areaLights = new Map<string, Scene3DLightState[]>();
  const areaCovers = new Map<string, Scene3DCoverState[]>();
  const areaClimates = new Map<string, Scene3DClimateState[]>();
  const areaFans = new Map<string, Scene3DFanState[]>();
  const areaTemps = new Map<string, string>();

  const pushMap = <T>(map: Map<string, T[]>, key: string, item: T) => {
    const arr = map.get(key) || [];
    arr.push(item);
    map.set(key, arr);
  };

  const hideIndicators = effective?.devices?.hide_indicator_lights !== false;
  const availableEntities: Scene3DAvailableEntities = {
    lights: [],
    covers: [],
    climates: [],
    fans: [],
  };

  for (const ent of visibleEntities) {
    const areaId = resolveEntityAreaId(hass, ent.entity_id) || '_default';
    const stateObj = hass.states[ent.entity_id];
    if (!stateObj) continue;
    const friendly = String(stateObj.attributes?.friendly_name || ent.entity_id);
    if (ent.domain === 'light') {
      const isIndicator = isIndicatorLightEntity(ent.entity_id, stateObj);
      if (!hideIndicators || !isIndicator) {
        pushMap(areaLights, areaId, buildLightState(ent.entity_id, stateObj));
        availableEntities.lights.push({ entity_id: ent.entity_id, name: friendly, area_id: areaId, state: stateObj.state });
      }
    } else if (ent.domain === 'cover') {
      pushMap(areaCovers, areaId, buildCoverState(ent.entity_id, stateObj));
      availableEntities.covers.push({ entity_id: ent.entity_id, name: friendly, area_id: areaId, state: stateObj.state });
    } else if (ent.domain === 'climate') {
      if (isAmbientHVACClimate(ent.entity_id, stateObj)) {
        pushMap(areaClimates, areaId, buildClimateState(ent.entity_id, stateObj));
        availableEntities.climates.push({ entity_id: ent.entity_id, name: friendly, area_id: areaId, state: stateObj.state });
      }
    } else if (ent.domain === 'fan') {
      pushMap(areaFans, areaId, buildFanState(ent.entity_id, stateObj));
      availableEntities.fans.push({ entity_id: ent.entity_id, name: friendly, area_id: areaId, state: stateObj.state });
    } else if (ent.domain === 'sensor' && !areaTemps.has(areaId)) {
      const attrs = stateObj.attributes || {};
      const rawState = stateObj.state;
      const val = (typeof rawState === 'string' && rawState.trim() !== '') ? Number(rawState) : NaN;
      if (Number.isFinite(val) && isAmbientTemperatureEntity(
        ent.entity_id,
        attrs.device_class as string | undefined,
        attrs.unit_of_measurement as string | undefined,
        attrs.friendly_name as string | undefined,
      )) {
        const c = normalizeTemperatureToCelsius(val, attrs.unit_of_measurement as string | undefined);
        areaTemps.set(areaId, formatTemperatureCelsius(c));
      }
    }
  }

  // Gather visible HA areas sorted by user order
  const areaEntries = Object.values(hass.areas || {})
    .filter(area => area && area.area_id && !hiddenAreas.has(area.area_id));

  const orderIndex = new Map<string, number>();
  areaOrder.forEach((id, idx) => orderIndex.set(id, idx));
  areaEntries.sort((a, b) => {
    const ia = orderIndex.has(a.area_id) ? orderIndex.get(a.area_id)! : 9999;
    const ib = orderIndex.has(b.area_id) ? orderIndex.get(b.area_id)! : 9999;
    return ia !== ib ? ia - ib : a.name.localeCompare(b.name);
  });

  // Fallback synthetic whole-home space if user has not configured areas yet
  const rawEffectiveAreas = areaEntries.length > 0
    ? areaEntries
    : [{ area_id: '_default', name: '全屋空间', picture: null, floor_id: null }];

  const customByArea = new Map<string, Scene3DRoomLayout>();
  for (const customRoom of sceneCfg.rooms || []) {
    customByArea.set(customRoom.area_id, customRoom);
  }
  const hidden3DAreas = new Set(sceneCfg.hidden_areas || []);

  // Build full area list (including 3D-hidden areas) so customizer modal can show/hide virtual spaces
  const allAreasMeta = rawEffectiveAreas.map(area => {
    const floorObj = area.floor_id ? hass.floors?.[area.floor_id] : undefined;
    const custom = customByArea.get(area.area_id);
    const level = custom?.floor ?? inferFloorLevel(area.name, area.area_id, floorObj?.level);
    return {
      area_id: area.area_id,
      name: custom?.label || area.name,
      floor: level,
      hidden: hidden3DAreas.has(area.area_id),
      virtual_hint: isLikelyVirtualArea(area.name, area.area_id),
    };
  });

  // Filter out 3D-hidden virtual areas (never leaves 0 rooms if user hid all)
  const visible3DAreas = rawEffectiveAreas.filter(area => !hidden3DAreas.has(area.area_id));
  const effectiveAreas = visible3DAreas.length > 0 ? visible3DAreas : rawEffectiveAreas;

  // Group by resolved floor level (honors custom.floor override BEFORE packing rooms!)
  const floorMeta = new Map<number, string>();
  const areasByFloor = new Map<number, typeof effectiveAreas>();

  for (const area of effectiveAreas) {
    const floorObj = area.floor_id ? hass.floors?.[area.floor_id] : undefined;
    const custom = customByArea.get(area.area_id);
    const haLevel = typeof floorObj?.level === 'number' && Number.isFinite(floorObj.level) ? floorObj.level : undefined;
    const level = custom?.floor ?? inferFloorLevel(area.name, area.area_id, haLevel);
    const useHaFloorName = floorObj?.name && (haLevel === undefined || Math.round(haLevel) === level);
    const floorName = formatFloorLabel(level, useHaFloorName ? floorObj!.name : undefined);
    if (!floorMeta.has(level)) floorMeta.set(level, floorName);
    const list = areasByFloor.get(level) || [];
    list.push(area);
    areasByFloor.set(level, list);
  }

  const rooms: Scene3DRoomModel[] = [];
  const sortedFloorLevels = Array.from(areasByFloor.keys()).sort((a, b) => a - b);

  for (const level of sortedFloorLevels) {
    const floorAreas = areasByFloor.get(level) || [];
    const floorName = floorMeta.get(level) || formatFloorLabel(level);

    const autoPacked = autoPackFloorRooms(
      floorAreas.map(area => {
        const custom = customByArea.get(area.area_id);
        const roomType = custom?.room_type || inferRoomType(area.name, area.area_id);
        const hasCovers = (areaCovers.get(area.area_id) || []).length > 0;
        return { area_id: area.area_id, room_type: roomType, hasCovers };
      }),
    );

    // Apply custom x/y/w/h overrides if present
    const resolvedBoxes: PlacedBox[] = autoPacked.map(box => {
      const custom = customByArea.get(box.area_id);
      if (!custom) return box;
      return {
        ...box,
        room_type: custom.room_type || box.room_type,
        x: custom.x,
        y: custom.y,
        w: custom.w,
        h: custom.h,
      };
    });

    for (const box of resolvedBoxes) {
      const areaObj = floorAreas.find(a => a.area_id === box.area_id);
      const custom = customByArea.get(box.area_id);
      const pickExplicit = <T>(
        ids: string[] | undefined,
        builder: (id: string, st: Hass['states'][string]) => T,
        fallback: T[],
      ): T[] => {
        if (!ids || !ids.length) return fallback;
        const out: T[] = [];
        for (const id of ids) {
          const st = hass.states[id];
          if (st) out.push(builder(id, st));
        }
        return out;
      };

      const lights = pickExplicit(custom?.light_entities, buildLightState, areaLights.get(box.area_id) || []);
      const covers = pickExplicit(custom?.cover_entities, buildCoverState, areaCovers.get(box.area_id) || []);
      const climates = pickExplicit(custom?.climate_entities, buildClimateState, areaClimates.get(box.area_id) || []);
      const fans = pickExplicit(custom?.fan_entities, buildFanState, areaFans.get(box.area_id) || []);
      const windows = custom?.windows !== undefined
        ? custom.windows
        : inferExteriorWindows(box, resolvedBoxes);

      rooms.push({
        area_id: box.area_id,
        name: custom?.label || areaObj?.name || box.area_id,
        room_type: box.room_type,
        floor: custom?.floor ?? level,
        floor_name: floorName,
        x: box.x,
        y: box.y,
        w: box.w,
        h: box.h,
        windows,
        temp: areaTemps.get(box.area_id) || null,
        lights,
        covers,
        climates,
        fans,
      });
    }
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const r of rooms) {
    minX = Math.min(minX, r.x);
    minY = Math.min(minY, r.y);
    maxX = Math.max(maxX, r.x + r.w);
    maxY = Math.max(maxY, r.y + r.h);
  }
  if (!Number.isFinite(minX)) {
    minX = 0; minY = 0; maxX = 4; maxY = 3;
  }

  const weatherId = effective?.header?.weather_scene === false ? ''
    : resolveWeatherId(hass, effective?.header?.weather_entity ?? config.weather_entity);
  const condition = hass.states[weatherId]?.state || '';
  const sun = extractSunSnapshot(hass);
  const floors = sortedFloorLevels.map(level => ({ level, name: floorMeta.get(level) || formatFloorLabel(level) }));

  return {
    config: sceneCfg,
    sun,
    weather_entity: weatherId,
    weather_condition: ['unavailable', 'unknown'].includes(condition) ? '' : condition,
    floors,
    rooms,
    all_areas: allAreasMeta,
    available_entities: availableEntities,
    bounds: {
      minX,
      minY,
      maxX,
      maxY,
      width: Math.max(2, maxX - minX),
      depth: Math.max(2, maxY - minY),
    },
    dark_mode: Boolean(opts?.darkMode ?? hass.themes?.darkMode),
    can_customize: opts?.canCustomize !== false,
  };
}
