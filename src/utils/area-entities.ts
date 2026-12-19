/**
 * Area → Entity mapping utilities
 */

import type { Hass, HassArea, EntityInfo } from '../types';
import { HIDDEN_DOMAINS } from '../types';
import {
  formatTemperatureCelsius,
  isAmbientTemperatureEntity,
  isTemperatureLikeEntity,
  normalizeTemperatureToCelsius,
  normalizeTemperatureUnit,
} from './temperature';

/**
 * Build a map of area_id → EntityInfo[]
 */
export function buildAreaEntityMap(
  hass: Hass,
  hiddenAreas: string[] = [],
  hiddenDomains: string[] = [],
  hideUnavailable = false,
  hiddenDeviceTypes: string[] = [],
): Map<string, EntityInfo[]> {
  const map = new Map<string, EntityInfo[]>();

  for (const [entityId, stateObj] of Object.entries(hass.states)) {
    const domain = entityId.split('.')[0];
    if (HIDDEN_DOMAINS.has(domain)) continue;
    if (hiddenDomains.includes(domain)) continue;
    const registryEntry = hass.entities?.[entityId];
    if (registryEntry?.disabled_by || registryEntry?.hidden_by) continue;
    if (hideUnavailable && isUnavailableState(stateObj.state)) continue;
    if (hiddenDeviceTypes.includes(getEntityDeviceType(entityId, stateObj.attributes))) continue;

    // Resolve area: entity registry → device registry → state attribute
    let areaId: string | undefined = registryEntry?.area_id ?? undefined;

    if (!areaId && registryEntry?.device_id) {
      const device = hass.devices?.[registryEntry.device_id];
      areaId = device?.area_id ?? undefined;
    }

    if (!areaId) {
      areaId = stateObj.attributes?.area_id as string | undefined;
    }

    if (!areaId || hiddenAreas.includes(areaId)) continue;

    const area = hass.areas[areaId];
    if (!area) continue;

    if (!map.has(areaId)) map.set(areaId, []);
    map.get(areaId)!.push(extractEntityInfo(entityId, stateObj, area));
  }

  return map;
}

export function isUnavailableState(state: string): boolean {
  return state === 'unavailable' || state === 'unknown';
}

export function getEntityDeviceType(entityId: string, attributes: Record<string, unknown> = {}): string {
  const domain = entityId.split('.')[0];
  const deviceClass = attributes.device_class;
  return typeof deviceClass === 'string' && deviceClass
    ? `${domain}.${deviceClass}`
    : domain;
}

function extractEntityInfo(entityId: string, stateObj: { state: string; attributes: Record<string, unknown> }, area: HassArea): EntityInfo {
  const domain = entityId.split('.')[0];
  const friendlyName = (stateObj.attributes.friendly_name as string) || entityId.replace(`${domain}.`, '').replace(/_/g, ' ');
  const unit = (stateObj.attributes.unit_of_measurement as string) || null;
  const icon = (stateObj.attributes.icon as string) || null;
  const deviceClass = (stateObj.attributes.device_class as string) || null;

  return {
    entity_id: entityId,
    name: friendlyName,
    domain,
    icon,
    state: stateObj.state,
    unit,
    device_class: deviceClass,
    area_name: area.name,
  };
}

/**
 * Get floor-level grouping for areas
 */
export function groupAreasByFloor(hass: Hass): Map<string | null, { floorName: string | null; areas: string[] }> {
  const floors = new Map<string | null, { floorName: string | null; areas: string[] }>();

  for (const [, area] of Object.entries(hass.areas)) {
    const floorId = area.floor_id ?? null;
    const floorName = floorId ? (hass.floors[floorId]?.name ?? null) : null;
    if (!floors.has(floorId)) floors.set(floorId, { floorName, areas: [] });
    floors.get(floorId)!.areas.push(area.area_id);
  }

  return floors;
}

export const TOGGLEABLE_DOMAINS = new Set([
  'light',
  'switch',
  'input_boolean',
  'fan',
  'humidifier',
  'siren',
  'remote',
  'automation',
]);

export function isToggleableDomain(domain: string): boolean {
  return TOGGLEABLE_DOMAINS.has(domain);
}

/**
 * Determine if an entity is currently active/on
 */
export function isEntityOn(state: string, domain: string): boolean {
  if (isUnavailableState(state)) return false;
  switch (domain) {
    case 'light':
    case 'switch':
    case 'input_boolean':
    case 'fan':
    case 'humidifier':
    case 'siren':
    case 'remote':
    case 'automation':
      return state === 'on';
    case 'climate':
    case 'water_heater':
      return state !== 'off';
    case 'cover':
    case 'valve':
      return state === 'open' || state === 'opening';
    case 'media_player':
      return state === 'playing' || state === 'on';
    case 'lock':
      return state === 'unlocked';
    case 'alarm_control_panel':
      return state.startsWith('armed_') || state === 'triggered';
    case 'timer':
      return state === 'active';
    case 'vacuum':
      return state === 'cleaning' || state === 'returning';
    case 'camera':
      return state === 'recording' || state === 'streaming';
    case 'lawn_mower':
      return state === 'mowing' || state === 'returning';
    case 'binary_sensor':
      return state === 'on';
    default:
      return false;
  }
}

/**
 * Format a state value for display
 */
export function formatState(entity: EntityInfo): string {
  const { state, domain, unit } = entity;
  if (state === 'unavailable') return '不可用';
  if (state === 'unknown') return '未知';
  switch (domain) {
    case 'climate':
      if (state === 'heat') return '制热';
      if (state === 'cool') return '制冷';
      if (state === 'heat_cool') return '自动冷暖';
      if (state === 'auto') return '自动';
      if (state === 'dry') return '除湿';
      if (state === 'fan_only') return '送风';
      if (state === 'off') return '关闭';
      return state;
    case 'cover':
      if (state === 'open') return '开启';
      if (state === 'closed') return '关闭';
      if (state === 'opening') return '开启中';
      if (state === 'closing') return '关闭中';
      return state !== '' && !isNaN(Number(state)) ? `${state}%` : state;
    case 'lock':
      if (state === 'locked') return '已锁';
      if (state === 'unlocked') return '已开锁';
      if (state === 'locking') return '上锁中';
      if (state === 'unlocking') return '开锁中';
      if (state === 'jammed') return '卡住';
      return state;
    case 'sensor':
    case 'number':
      if (isTemperatureLikeEntity(entity.entity_id, entity.device_class, unit)) {
        const numeric = parseFloat(state);
        if (!isNaN(numeric)) {
          const isExplicitF = normalizeTemperatureUnit(unit) === 'fahrenheit';
          const isAmbient = isAmbientTemperatureEntity(entity.entity_id, entity.device_class, unit, entity.name);
          const celsius = isExplicitF || isAmbient
            ? normalizeTemperatureToCelsius(numeric, unit)
            : numeric;
          if (!isNaN(celsius)) return formatTemperatureCelsius(celsius);
        }
      }
      return unit ? `${state} ${unit}` : state;
    default:
      return state === 'on' ? '开启' : state === 'off' ? '关闭' : state;
  }
}
