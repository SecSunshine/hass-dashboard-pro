import { canEditDashboard, shouldShowSettings } from '../../utils/permissions';
import type { Hass, StrategyConfig } from '../../types';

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

async function persistToLovelace(
  hass: Hass | undefined,
  slotId: string,
  slotValue: Record<string, unknown> | null,
): Promise<boolean> {
  const wsHass = hass as HassWithWs | undefined;
  const urlPath = detectLovelaceUrlPath();
  if (!wsHass?.callWS || !urlPath) return false;
  try {
    const currentCfg = await wsHass.callWS<{ strategy?: StrategyConfig }>({
      type: 'lovelace/config',
      url_path: urlPath,
    });
    if (!currentCfg?.strategy || !canEditDashboard(hass, currentCfg.strategy)) return false;
    const nextStrategy = applySlotMutation(currentCfg.strategy, slotId, slotValue);
    await wsHass.callWS({
      type: 'lovelace/config/save',
      url_path: urlPath,
      config: { ...currentCfg, strategy: nextStrategy },
    });
    return true;
  } catch {
    return false;
  }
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

  const nextConfig = applySlotMutation(currentConfig, slotId, slotValue);
  writeLocalConfig(nextConfig);
  const persistedToLovelace = await persistToLovelace(hass, slotId, slotValue);
  return { slotId, persistedToLovelace, nextConfig };
}

export async function saveBlueprintsConfig(
  hass: Hass | undefined,
  currentConfig: StrategyConfig,
  pages: Array<Record<string, unknown>>,
): Promise<{ persistedToLovelace: boolean; nextConfig: StrategyConfig }> {
  if (!canEditDashboard(hass, currentConfig)) throw new Error('当前用户无权修改仪表盘');
  const nextConfig: StrategyConfig = JSON.parse(JSON.stringify(currentConfig || { type: 'custom:hass-dashboard-pro' }));
  if (!nextConfig.hdp_config) nextConfig.hdp_config = {};
  if (!nextConfig.hdp_config.blueprints) {
    nextConfig.hdp_config.blueprints = { pages: [], replacements: {} };
  }
  nextConfig.hdp_config.blueprints.pages = JSON.parse(JSON.stringify(pages)) as any;
  writeLocalConfig(nextConfig);

  const wsHass = hass as HassWithWs | undefined;
  const urlPath = detectLovelaceUrlPath();
  let persistedToLovelace = false;
  if (wsHass?.callWS && urlPath) {
    try {
      const currentCfg = await wsHass.callWS<{ strategy?: StrategyConfig }>({
        type: 'lovelace/config',
        url_path: urlPath,
      });
      if (currentCfg?.strategy && canEditDashboard(hass, currentCfg.strategy)) {
        const nextStrategy: StrategyConfig = JSON.parse(JSON.stringify(currentCfg.strategy));
        if (!nextStrategy.hdp_config) nextStrategy.hdp_config = {};
        if (!nextStrategy.hdp_config.blueprints) {
          nextStrategy.hdp_config.blueprints = { pages: [], replacements: {} };
        }
        nextStrategy.hdp_config.blueprints.pages = JSON.parse(JSON.stringify(pages)) as any;
        await wsHass.callWS({
          type: 'lovelace/config/save',
          url_path: urlPath,
          config: { ...currentCfg, strategy: nextStrategy },
        });
        persistedToLovelace = true;
      }
    } catch {
      persistedToLovelace = false;
    }
  }
  return { persistedToLovelace, nextConfig };
}

export async function saveScene3DConfig(
  hass: Hass | undefined,
  currentConfig: StrategyConfig,
  scene3d: Record<string, unknown>,
): Promise<{ persistedToLovelace: boolean; nextConfig: StrategyConfig }> {
  if (!shouldShowSettings(hass, currentConfig)) throw new Error('当前用户无权修改仪表盘');
  const nextConfig: StrategyConfig = JSON.parse(JSON.stringify(currentConfig || { type: 'custom:hass-dashboard-pro' }));
  if (!nextConfig.hdp_config) nextConfig.hdp_config = {};
  if (!nextConfig.hdp_config.home) {
    nextConfig.hdp_config.home = { section_order: [], hidden_sections: [], hidden_info_cards: [] };
  }
  nextConfig.hdp_config.home.scene_3d = JSON.parse(JSON.stringify(scene3d));
  writeLocalConfig(nextConfig);

  const wsHass = hass as HassWithWs | undefined;
  const urlPath = detectLovelaceUrlPath();
  let persistedToLovelace = false;
  if (wsHass?.callWS && urlPath) {
    try {
      const currentCfg = await wsHass.callWS<{ strategy?: StrategyConfig }>({
        type: 'lovelace/config',
        url_path: urlPath,
      });
      if (currentCfg?.strategy && shouldShowSettings(hass, currentCfg.strategy)) {
        const nextStrategy: StrategyConfig = JSON.parse(JSON.stringify(currentCfg.strategy));
        if (!nextStrategy.hdp_config) nextStrategy.hdp_config = {};
        if (!nextStrategy.hdp_config.home) {
          nextStrategy.hdp_config.home = { section_order: [], hidden_sections: [], hidden_info_cards: [] };
        }
        nextStrategy.hdp_config.home.scene_3d = JSON.parse(JSON.stringify(scene3d));
        await wsHass.callWS({
          type: 'lovelace/config/save',
          url_path: urlPath,
          config: { ...currentCfg, strategy: nextStrategy },
        });
        persistedToLovelace = true;
      }
    } catch {
      persistedToLovelace = false;
    }
  }
  return { persistedToLovelace, nextConfig };
}

export async function deleteCustomAiCard(
  hass: Hass | undefined,
  currentConfig: StrategyConfig,
  slotId: string,
): Promise<{ persistedToLovelace: boolean; nextConfig: StrategyConfig }> {
  if (!canEditDashboard(hass, currentConfig)) throw new Error('当前用户无权修改仪表盘');
  const nextConfig = applySlotMutation(currentConfig, slotId, null);
  writeLocalConfig(nextConfig);
  const persistedToLovelace = await persistToLovelace(hass, slotId, null);
  return { persistedToLovelace, nextConfig };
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

export interface HdpSettingsPatch {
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
  hiddenKeywords?: string[];
  visibleKeywords?: string[];
  hideIndicatorLights?: boolean;
  restrictNonAdmin?: boolean;
  restrictSettings?: boolean;
  cardBackgrounds?: Record<string, string>;
}

export async function saveHdpSettings(
  hass: Hass | undefined,
  currentConfig: StrategyConfig,
  patch: HdpSettingsPatch,
): Promise<{ persistedToLovelace: boolean; nextConfig: StrategyConfig }> {
  if (!shouldShowSettings(hass, currentConfig)) throw new Error('当前用户无权修改仪表盘');
  const applyPatch = (base: StrategyConfig): StrategyConfig => {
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

    if (Array.isArray(patch.hiddenDomains)) hdp.devices.hidden_domains = Array.from(new Set(patch.hiddenDomains));
    if (Array.isArray(patch.hiddenKeywords)) hdp.devices.hidden_keywords = Array.from(new Set(patch.hiddenKeywords));
    if (Array.isArray(patch.visibleKeywords)) hdp.devices.visible_keywords = Array.from(new Set(patch.visibleKeywords));
    if (typeof patch.hideIndicatorLights === 'boolean') hdp.devices.hide_indicator_lights = patch.hideIndicatorLights;

    if (typeof patch.restrictNonAdmin === 'boolean') hdp.permissions.restrict_non_admin = patch.restrictNonAdmin;
    if (typeof patch.restrictSettings === 'boolean') hdp.permissions.restrict_settings = patch.restrictSettings;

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
  };

  const nextConfig = applyPatch(currentConfig);
  writeLocalConfig(nextConfig);

  let persistedToLovelace = false;
  const wsHass = hass as HassWithWs | undefined;
  const urlPath = detectLovelaceUrlPath();
  if (wsHass?.callWS && urlPath) {
    try {
      const currentCfg = await wsHass.callWS<{ strategy?: StrategyConfig }>({
        type: 'lovelace/config',
        url_path: urlPath,
      });
      if (currentCfg?.strategy && shouldShowSettings(hass, currentCfg.strategy)) {
        const nextStrategy = applyPatch(currentCfg.strategy);
        await wsHass.callWS({
          type: 'lovelace/config/save',
          url_path: urlPath,
          config: { ...currentCfg, strategy: nextStrategy },
        });
        persistedToLovelace = true;
      }
    } catch {
      persistedToLovelace = false;
    }
  }

  return { persistedToLovelace, nextConfig };
}
