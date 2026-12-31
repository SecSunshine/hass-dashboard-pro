import { canEditDashboard, shouldShowSettings } from '../../utils/permissions';
import type { Hass, StrategyConfig, CardFreeformRect, CardLayoutConfig } from '../../types';

export interface HassWithWs extends Hass {
  callWS?: <T = unknown>(msg: Record<string, unknown>) => Promise<T>;
}

export type AiCardSpanMode = 'auto' | 'full' | 'half';

export interface SaveAiCardPayload {
  slotId?: string;
  title: string;
  yaml: string;
  spanMode: AiCardSpanMode;
}

export interface SaveAiCardResult {
  slotId: string;
  persistedToLovelace: boolean;
  nextConfig: StrategyConfig;
}

export function detectLovelaceUrlPath(pathname = typeof window !== 'undefined' ? window.location.pathname : ''): string | null {
  const seg = pathname.split('/').filter(Boolean)[0] || '';
  if (!seg || seg === 'lovelace') return null;
  if (seg === 'config' || seg === 'developer-tools' || seg === 'profile' || seg === 'history' || seg === 'logbook') {
    return null;
  }
  return seg;
}

export function generateCustomSlotId(prefix = 'home.custom.'): string {
  const rand = Math.random().toString(36).slice(2, 7);
  return `${prefix}${Date.now().toString(36)}-${rand}`;
}

function applySlotMutation(
  baseConfig: StrategyConfig,
  slotId: string,
  slotValue: Record<string, unknown> | null,
): StrategyConfig {
  const cloned: StrategyConfig = JSON.parse(JSON.stringify(baseConfig || { type: 'custom:hass-dashboard-pro' }));
  if (!cloned.hdp_config) cloned.hdp_config = {};
  if (!cloned.hdp_config.cards) cloned.hdp_config.cards = { slots: {} };
  if (!cloned.hdp_config.cards.slots) cloned.hdp_config.cards.slots = {};

  if (slotValue === null) {
    delete cloned.hdp_config.cards.slots[slotId];
  } else {
    cloned.hdp_config.cards.slots[slotId] = {
      ...(cloned.hdp_config.cards.slots[slotId] || {}),
      ...slotValue,
    } as any;
  }
  return cloned;
}

function writeLocalConfig(nextConfig: StrategyConfig): void {
  try {
    if (typeof localStorage === 'undefined') return;
    if (nextConfig.hdp_config) {
      localStorage.setItem('hdp_config', JSON.stringify(nextConfig.hdp_config));
      localStorage.setItem('hdp_config_local_override_at', String(Date.now()));
    }
  } catch { /* ignore */ }
}

// Persist operations, never a stale copy of the entire Lovelace dashboard.
export interface LayoutEdit {
  view: string;
  mode: 'grid' | 'freeform';
  breakpoint: 'desktop' | 'tablet';
  width: number;
  positions: Record<string, CardFreeformRect>;
}

type Change =
  | { kind: 'layout'; edit: LayoutEdit }
  | { kind: 'settings'; patch: HdpSettingsPatch }
  | { kind: 'slot'; id: string; value: Record<string, unknown> | null }
  | { kind: 'blueprints'; pages: Array<Record<string, unknown>> }
  | { kind: 'scene'; scene: Record<string, unknown> };

function permitted(hass: Hass | undefined, config: StrategyConfig, change: Change) {
  if (change.kind === 'slot') {
    return /^(home|area\.[^.]+)\.custom\..+$/.test(change.id) && canEditDashboard(hass, config);
  }
  if (change.kind === 'layout' || change.kind === 'blueprints') return canEditDashboard(hass, config);
  return (change.kind === 'settings' || change.kind === 'scene') && shouldShowSettings(hass, config);
}

function applyChange(base: StrategyConfig, change: Change): StrategyConfig {
  if (change.kind === 'slot') return applySlotMutation(base, change.id, change.value);
  if (change.kind === 'settings') return applySettings(base, change.patch);
  const next: StrategyConfig = JSON.parse(JSON.stringify(base));
  const hdp = next.hdp_config ??= {};
  if (change.kind === 'layout') {
    const { edit } = change;
    if (!edit.view || ['__proto__','prototype','constructor'].includes(edit.view)) throw Error('无效的视图');
    const cards = hdp.cards ??= { slots: {} };
    cards.slots ??= {};
    const layout: CardLayoutConfig = cards.layout ??= {};
    const view = edit.view === 'home' ? layout : { ...layout.views?.[edit.view] };
    view.mode = edit.mode;
    if (edit.mode === 'freeform') {
      view[edit.breakpoint === 'desktop' ? 'canvas_width' : 'tablet_canvas_width'] = edit.width;
      for (const [key, rect] of Object.entries(edit.positions)) {
        if (!key.startsWith(edit.view === 'home' ? 'home.' : `area.${edit.view}.`)) continue;
        const slot = cards.slots[key] || {};
        cards.slots[key] = { ...slot, freeform: { ...slot.freeform, [edit.breakpoint]: rect } };
      }
    }
    if (edit.view !== 'home') layout.views = { ...layout.views, [edit.view]: view };
  } else if (change.kind === 'scene') {
    hdp.home ??= { section_order: [], hidden_sections: [], hidden_info_cards: [] };
    hdp.home.scene_3d = JSON.parse(JSON.stringify(change.scene));
  } else {
    hdp.blueprints ??= { pages: [], replacements: {} };
    hdp.blueprints.pages = JSON.parse(JSON.stringify(change.pages));
  }
  return next;
}

export function syncScope(hass?: Hass): string {
  if (typeof window === 'undefined') return '';
  const path = detectLovelaceUrlPath() || (window.location.pathname.split('/')[1] === 'lovelace' ? 'lovelace' : '');
  const user = (hass?.user as { id?: string } | undefined)?.id || hass?.user?.name;
  return path && user ? 'hdp.v6.pending.' + JSON.stringify([path, user]) : '';
}

interface Pending { id: string; change: Change }
const memory = new Map<string, Pending[]>();
const saving = new Map<string, Promise<boolean>>();

function readPending(key: string): Pending[] {
  if (!key) return [];
  if (memory.has(key)) return memory.get(key)!;
  try {
    const data = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(data) ? data.filter(item => item?.id && item.change?.kind) : [];
  } catch { return []; }
}

function storePending(key: string, queue: Pending[]) {
  try {
    if (queue.length) localStorage.setItem(key, JSON.stringify(queue));
    else localStorage.removeItem(key);
    memory.delete(key);
  } catch {
    memory.set(key, queue);
  }
}

export function pendingStatus(hass?: Hass): string {
  const key = syncScope(hass);
  if (!readPending(key).length) return '';
  return memory.has(key) ? '配置未同步，浏览器存储不可用，请勿关闭页面' : '配置已暂存，等待同步至 Home Assistant';
}

export function restorePending(hass: Hass | undefined, base: StrategyConfig): StrategyConfig {
  const key = syncScope(hass);
  let next = base;
  // A fresh Lovelace response may still contain the strategy from before the save.
  try {
    const recent = key && JSON.parse(localStorage.getItem(key + '.recent') || 'null');
    if (recent && Date.now() >= recent.at && Date.now() - recent.at < 300_000 && recent.config) {
      next = { ...base, hdp_config: { ...recent.config, permissions: base.hdp_config?.permissions } };
    }
  } catch { /* Optional cache. */ }
  for (const { change } of readPending(key)) {
    if (!permitted(hass, base, change)) continue;
    try { next = applyChange(next, change); } catch { /* Ignore unreadable drafts. */ }
  }
  return next;
}

export function retryPending(hass: HassWithWs | undefined, base: StrategyConfig): Promise<boolean> {
  const key = syncScope(hass);
  const path = detectLovelaceUrlPath();
  if (!key || !hass?.callWS) return Promise.resolve(false);
  const target = path ? { url_path: path } : {};
  const run = async () => {
    const queue = readPending(key);
    if (!queue.length) return true;
    if (syncScope(hass) !== key || !queue.every(op => permitted(hass, base, op.change))) return false;
    try {
      const cfg = await hass.callWS!<{ strategy?: StrategyConfig }>({ type: 'lovelace/config', ...target, force: true });
      const strategy = cfg?.strategy;
      if (!strategy || !/^custom:hass-dashboard-pro(-v6)?$/.test(strategy.type)
        || !queue.every(op => permitted(hass, strategy, op.change)) || syncScope(hass) !== key) return false;
      const next = queue.reduce((value, op) => applyChange(value, op.change), strategy);
      await hass.callWS!({ type: 'lovelace/config/save', ...target, config: { ...cfg, strategy: next } });
      // Changes added during the request still need their own acknowledgement.
      try {
        localStorage.setItem(key + '.recent', JSON.stringify({ at: Date.now(), config: next.hdp_config }));
      } catch { /* The server already acknowledged this save. */ }
      const sent = new Set(queue.map(op => op.id));
      storePending(key, readPending(key).filter(op => !sent.has(op.id)));
      return true;
    } catch { return false; }
  };
  const task = (saving.get(key) || Promise.resolve()).then(run);
  saving.set(key, task);
  return task.finally(() => { if (saving.get(key) === task) saving.delete(key); });
}

async function saveChange(hass: Hass | undefined, config: StrategyConfig, change: Change) {
  if (!permitted(hass, config, change)) throw new Error('当前用户无权修改仪表盘');
  const key = syncScope(hass);
  const nextConfig = applyChange(restorePending(hass, config), change);
  if (!key) {
    // Embedded preview without a dashboard URL never replays to a real dashboard.
    if (!detectLovelaceUrlPath() && typeof window !== 'undefined' && window.location.pathname === '/') writeLocalConfig(nextConfig);
    return { nextConfig, persistedToLovelace: false };
  }
  storePending(key, [...readPending(key), { id: generateCustomSlotId('edit-'), change }]);
  const persistedToLovelace = await retryPending(hass, config);
  // Keep edits that were queued while the server request was in flight.
  return { nextConfig: persistedToLovelace ? restorePending(hass, nextConfig) : nextConfig, persistedToLovelace };
}

export function saveLayout(hass: Hass | undefined, config: StrategyConfig, edit: LayoutEdit) {
  return saveChange(hass, config, {kind: 'layout', edit});
}

export async function saveCustomAiCard(
  hass: Hass | undefined,
  currentConfig: StrategyConfig,
  payload: SaveAiCardPayload,
): Promise<SaveAiCardResult> {
  if (!canEditDashboard(hass, currentConfig)) throw new Error('当前用户无权修改仪表盘');
  const isValidSlot = Boolean(payload.slotId && (payload.slotId.startsWith('home.custom.') || /^area\.[^.]+\.custom\./.test(payload.slotId)));
  const slotId = isValidSlot ? payload.slotId! : generateCustomSlotId('home.custom.');
  const gridColumns = payload.spanMode === 'full' ? 4 : payload.spanMode === 'half' ? 2 : undefined;

  const slotValue: Record<string, unknown> = {
    order: (currentConfig.hdp_config?.cards?.slots?.[slotId] as any)?.order ?? 5,
    kind: 'custom',
    title: payload.title.trim(),
    yaml: payload.yaml,
    v6_span: payload.spanMode,
  };
  if (gridColumns !== undefined) slotValue.grid_columns = gridColumns;

  return { slotId, ...await saveChange(hass, currentConfig, { kind: 'slot', id: slotId, value: slotValue }) };
}

export async function saveBlueprintsConfig(
  hass: Hass | undefined,
  currentConfig: StrategyConfig,
  pages: Array<Record<string, unknown>>,
): Promise<{ persistedToLovelace: boolean; nextConfig: StrategyConfig }> {
  if (!canEditDashboard(hass, currentConfig)) throw new Error('当前用户无权修改仪表盘');
  return saveChange(hass, currentConfig, { kind: 'blueprints', pages });
}

export async function saveScene3DConfig(
  hass: Hass | undefined,
  currentConfig: StrategyConfig,
  scene3d: Record<string, unknown>,
): Promise<{ persistedToLovelace: boolean; nextConfig: StrategyConfig }> {
  if (!shouldShowSettings(hass, currentConfig)) throw new Error('当前用户无权修改仪表盘');
  return saveChange(hass, currentConfig, { kind: 'scene', scene: scene3d });
}

export async function deleteCustomAiCard(
  hass: Hass | undefined,
  currentConfig: StrategyConfig,
  slotId: string,
): Promise<{ persistedToLovelace: boolean; nextConfig: StrategyConfig }> {
  if (!canEditDashboard(hass, currentConfig)) throw new Error('当前用户无权修改仪表盘');
  return saveChange(hass, currentConfig, { kind: 'slot', id: slotId, value: null });
}

export interface HomeSectionDef {
  id: string;
  label: string;
  description: string;
}

export const V6_HOME_SECTIONS: HomeSectionDef[] = [
  { id: 'welcome', label: '欢迎看板', description: '实时问候、时钟与一键关灯' },
  { id: 'people', label: '人员动态', description: '显示家庭成员在家/离开状态胶囊' },
  { id: 'status_badges', label: '状态胶囊', description: '灯光、开关、窗帘、空调等快捷抽屉入口' },
  { id: 'scene_3d', label: '3D 光影家居', description: 'WebGL2 实时太阳光影与户型交互' },
  { id: 'environment', label: '家居环境', description: '室内温湿度均值、安防与自动化概览' },
  { id: 'power_usage', label: '全屋功率', description: '按区域统计实时功率排行' },
  { id: 'summary', label: '系统概览', description: '实体、设备、区域、运行中与待更新规模' },
  { id: 'favorites', label: '常用设备', description: '首页置顶收藏的快捷直控设备' },
  { id: 'custom_ai', label: '自定义与 AI 卡片', description: 'AI HTML 卡片与第三方 Lovelace 卡片' },
];

export const V6_CARD_BG_SLOTS: Array<{ key: string; label: string }> = [
  { key: 'home.welcome', label: '欢迎看板' },
  { key: 'home.environment', label: '家居环境' },
  { key: 'home.power_usage', label: '全屋功率' },
  { key: 'home.summary', label: '系统概览' },
  { key: 'home.scene_3d', label: '3D 光影家居' },
];

export function normalizeHomeSectionOrder(rawOrder?: string[]): string[] {
  const allowed = new Set(V6_HOME_SECTIONS.map((s) => s.id));
  const out: string[] = [];
  for (const id of rawOrder || []) {
    if (allowed.has(id) && !out.includes(id)) out.push(id);
  }
  // v5.1 configs omit `welcome` from `section_order` because it was always pinned first.
  if (!out.includes('welcome')) {
    out.unshift('welcome');
  }
  for (const def of V6_HOME_SECTIONS) {
    if (!out.includes(def.id)) out.push(def.id);
  }
  return out;
}

export interface EntityEdit {
  enabled?: boolean;
  order?: number | null;
  yaml?: string;
}

export interface HdpSettingsPatch {
  entityEdits?: Record<string, EntityEdit>;
  homeName?: string;
  primaryColor?: string;
  borderRadius?: number;
  cardStyle?: string;
  layoutDensity?: 'compact' | 'standard' | 'spacious';
  showWallpaper?: boolean;
  backgroundImageUrl?: string;
  wallpaperBlur?: number;
  wallpaperScrim?: number;
  avatarUrl?: string;
  themePreset?: 'auto' | 'dark' | 'light';
  sectionOrder?: string[];
  hiddenSections?: string[];
  favoriteEntities?: string[];
  weatherEntity?: string;
  showTime?: boolean;
  showWeather?: boolean;
  weatherLayout?: 'card' | 'compact' | 'floating';
  weatherAnimation?: boolean;
  weatherScene?: boolean;
  alarmEntity?: string;
  hiddenPersons?: string[];
  hiddenAreas?: string[];
  areaOrder?: string[];
  hideUnavailable?: boolean;
  hiddenDomains?: string[];
  hiddenDeviceTypes?: string[];
  hiddenKeywords?: string[];
  visibleKeywords?: string[];
  hideIndicatorLights?: boolean;
  restrictNonAdmin?: boolean;
  restrictSettings?: boolean;
  templateChanges?: Record<string, string>;
  cardBackgrounds?: Record<string, string>;
}

export async function saveHdpSettings(
  hass: Hass | undefined,
  currentConfig: StrategyConfig,
  patch: HdpSettingsPatch,
): Promise<{ persistedToLovelace: boolean; nextConfig: StrategyConfig }> {
  if (!shouldShowSettings(hass, currentConfig)) throw new Error('当前用户无权修改仪表盘');
  return saveChange(hass, currentConfig, { kind: 'settings', patch });
}

function applySettings(base: StrategyConfig, patch: HdpSettingsPatch): StrategyConfig {
  const cloned: StrategyConfig = JSON.parse(JSON.stringify(base || { type: 'custom:hass-dashboard-pro' }));
  if (!cloned.hdp_config) cloned.hdp_config = {};
  const hdp = cloned.hdp_config as Record<string, any>;
  if (!hdp.dashboard || typeof hdp.dashboard !== 'object') hdp.dashboard = { name: '我的家', icon: 'mdi:home' };
  if (!hdp.visual || typeof hdp.visual !== 'object') hdp.visual = {};
  if (!hdp.home || typeof hdp.home !== 'object') hdp.home = { section_order: [], hidden_sections: [], hidden_info_cards: [] };
  if (!hdp.header || typeof hdp.header !== 'object') hdp.header = { show_time: true, show_weather: true, show_notifications: true };
  if (!hdp.people || typeof hdp.people !== 'object') hdp.people = { hidden_persons: [] };
  if (!hdp.areas || typeof hdp.areas !== 'object') hdp.areas = { hidden_areas: [], area_order: [], hide_unavailable: false };
  if (!hdp.devices || typeof hdp.devices !== 'object') hdp.devices = { hidden_domains: [], hidden_device_types: [], hidden_keywords: [], visible_keywords: [] };
  if (!hdp.permissions || typeof hdp.permissions !== 'object') hdp.permissions = { restrict_non_admin: false, restrict_settings: false };
  if (!hdp.cards || typeof hdp.cards !== 'object') hdp.cards = { slots: {} };
  if (!hdp.cards.slots || typeof hdp.cards.slots !== 'object') hdp.cards.slots = {};

  if (typeof patch.homeName === 'string' && patch.homeName.trim()) {
    hdp.dashboard.name = patch.homeName.trim();
    cloned.title = patch.homeName.trim();
  }
  if (typeof patch.backgroundImageUrl === 'string') {
    const cleaned = patch.backgroundImageUrl.trim();
    if (cleaned) hdp.dashboard.background_image_url = cleaned;
    else delete hdp.dashboard.background_image_url;
  }
  if (typeof patch.avatarUrl === 'string') {
    const cleaned = patch.avatarUrl.trim();
    if (cleaned) hdp.dashboard.avatar_url = cleaned;
    else delete hdp.dashboard.avatar_url;
  }

  const vis = hdp.visual as Record<string, unknown>;
  if (patch.primaryColor) {
    const colors = (vis.colors && typeof vis.colors === 'object') ? { ...(vis.colors as Record<string, unknown>) } : {};
    colors.primary = patch.primaryColor;
    vis.colors = colors;
  }
  if (typeof patch.borderRadius === 'number' && Number.isFinite(patch.borderRadius)) {
    vis.border_radius = Math.max(10, Math.min(28, Math.round(patch.borderRadius)));
  }
  if (patch.cardStyle) vis.card_style = patch.cardStyle;
  if (patch.layoutDensity) vis.layout_density = patch.layoutDensity;
  if (typeof patch.showWallpaper === 'boolean') vis.show_wallpaper = patch.showWallpaper;
  if (typeof patch.wallpaperBlur === 'number' && Number.isFinite(patch.wallpaperBlur)) {
    vis.wallpaper_blur = Math.max(0, Math.min(40, Math.round(patch.wallpaperBlur)));
  }
  if (typeof patch.wallpaperScrim === 'number' && Number.isFinite(patch.wallpaperScrim)) {
    vis.wallpaper_scrim = Math.max(0.25, Math.min(0.92, Number(patch.wallpaperScrim.toFixed(2))));
  }
  if (patch.themePreset) vis.theme = patch.themePreset;

  if (Array.isArray(patch.sectionOrder)) hdp.home.section_order = normalizeHomeSectionOrder(patch.sectionOrder);
  if (Array.isArray(patch.hiddenSections)) hdp.home.hidden_sections = Array.from(new Set(patch.hiddenSections));
  if (Array.isArray(patch.favoriteEntities)) hdp.home.favorite_entities = Array.from(new Set(patch.favoriteEntities));

  if (typeof patch.showTime === 'boolean') hdp.header.show_time = patch.showTime;
  if (typeof patch.showWeather === 'boolean') hdp.header.show_weather = patch.showWeather;
  if (patch.weatherLayout) hdp.header.weather_layout = patch.weatherLayout;
  if (typeof patch.weatherAnimation === 'boolean') hdp.header.weather_animation = patch.weatherAnimation;
  if (typeof patch.weatherScene === 'boolean') hdp.header.weather_scene = patch.weatherScene;
  if (typeof patch.weatherEntity === 'string') hdp.header.weather_entity = patch.weatherEntity;
  if (typeof patch.alarmEntity === 'string') hdp.header.alarm_entity = patch.alarmEntity;

  if (Array.isArray(patch.hiddenPersons)) hdp.people.hidden_persons = Array.from(new Set(patch.hiddenPersons));
  if (Array.isArray(patch.hiddenAreas)) hdp.areas.hidden_areas = Array.from(new Set(patch.hiddenAreas));
  if (Array.isArray(patch.areaOrder)) hdp.areas.area_order = Array.from(new Set(patch.areaOrder));
  if (typeof patch.hideUnavailable === 'boolean') hdp.areas.hide_unavailable = patch.hideUnavailable;

  if (Array.isArray(patch.hiddenDeviceTypes)) hdp.devices.hidden_device_types = Array.from(new Set(patch.hiddenDeviceTypes));
  if (Array.isArray(patch.hiddenDomains)) hdp.devices.hidden_domains = Array.from(new Set(patch.hiddenDomains));
  if (Array.isArray(patch.hiddenKeywords)) hdp.devices.hidden_keywords = Array.from(new Set(patch.hiddenKeywords));
  if (Array.isArray(patch.visibleKeywords)) hdp.devices.visible_keywords = Array.from(new Set(patch.visibleKeywords));
  if (typeof patch.hideIndicatorLights === 'boolean') hdp.devices.hide_indicator_lights = patch.hideIndicatorLights;

  if (typeof patch.restrictNonAdmin === 'boolean') hdp.permissions.restrict_non_admin = patch.restrictNonAdmin;
  if (typeof patch.restrictSettings === 'boolean') hdp.permissions.restrict_settings = patch.restrictSettings;

  for (const [id, changes] of Object.entries(patch.entityEdits || {})) {
    if (!/^[a-z0-9_]+\.[a-z0-9_]+$/.test(id)) continue;
    const key = 'entity.' + id;
    const slot = { ...hdp.cards.slots[key] };
    if (typeof changes.enabled === 'boolean') slot.enabled = changes.enabled;
    if (changes.order === null) delete slot.order;
    else if (Number.isFinite(changes.order)) slot.order = changes.order;
    if (typeof changes.yaml === 'string') {
      if (changes.yaml.trim()) slot.yaml = changes.yaml.trim();
      else delete slot.yaml;
    }
    if (Object.keys(slot).length) hdp.cards.slots[key] = slot;
    else delete hdp.cards.slots[key];
  }

  if (patch.templateChanges && Object.keys(patch.templateChanges).length) {
    const templates = { ...hdp.devices.card_templates };
    for (const [type, source] of Object.entries(patch.templateChanges)) {
      if (!/^[a-z0-9][a-z0-9_]*(?:\.[a-z0-9_]+)?$/.test(type)) continue;
      if (source.trim()) templates[type] = source.trim();
      else delete templates[type];
    }
    hdp.devices.card_templates = templates;
  }
  if (patch.cardBackgrounds && typeof patch.cardBackgrounds === 'object') {
    for (const [slotKey, rawUrl] of Object.entries(patch.cardBackgrounds)) {
      const cleaned = String(rawUrl || '').trim();
      const existing = hdp.cards.slots[slotKey] && typeof hdp.cards.slots[slotKey] === 'object'
        ? { ...hdp.cards.slots[slotKey] }
        : {};
      if (cleaned) {
        existing.background_image_url = cleaned;
        hdp.cards.slots[slotKey] = existing;
      } else if (existing.background_image_url) {
        delete existing.background_image_url;
        hdp.cards.slots[slotKey] = existing;
      }
    }
  }
  return cloned;
}
