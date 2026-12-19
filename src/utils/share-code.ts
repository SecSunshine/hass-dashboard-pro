/**
 * Portable share-code schema for dashboard replication.
 */

import type { BlueprintInstance, HDPConfig } from '../types';
import type { StoredVisualConfig } from './visual-config';
import { applyEntityMapping, buildEntityMapping, extractEntityIds, type EntityMappingResult } from './entity-mapper';
import type { Hass } from '../types';
import { CARD_SKINS, sanitizeCardSkin } from './card-skin';
import { sanitizeBentoSize, sanitizeLayoutDensity } from './bento-layout';
import { MOOD_PRESETS } from '../themes/palette-generator';
import { sanitizeImageURL } from './html';
import { sanitizeScene3DConfig } from '../scene3d/floorplan-layout';

export const SHARE_CODE_PREFIX = 'HDP1.';
export const SHARE_SCHEMA = 'hass-dashboard-pro.share.v1';

export interface DashboardShareBundle {
  schema: typeof SHARE_SCHEMA;
  version: 1;
  exported_at: string;
  name?: string;
  hdp_config?: Partial<HDPConfig>;
  visual_config?: StoredVisualConfig;
  blueprints?: BlueprintInstance[];
  source_entities: string[];
}

export interface ImportedShareBundle {
  bundle: DashboardShareBundle;
  mapping: EntityMappingResult;
  hdp_config?: Partial<HDPConfig>;
  visual_config?: StoredVisualConfig;
  blueprints?: BlueprintInstance[];
}

export function createShareBundle(input: {
  name?: string;
  hdp_config?: Partial<HDPConfig>;
  visual_config?: StoredVisualConfig | null;
  blueprints?: BlueprintInstance[];
  exported_at?: string;
}): DashboardShareBundle {
  const source = {
    hdp_config: input.hdp_config,
    visual_config: input.visual_config || undefined,
    blueprints: input.blueprints || [],
  };

  return {
    schema: SHARE_SCHEMA,
    version: 1,
    exported_at: input.exported_at || new Date().toISOString(),
    name: input.name,
    hdp_config: input.hdp_config,
    visual_config: input.visual_config || undefined,
    blueprints: input.blueprints || [],
    source_entities: extractEntityIds(source),
  };
}

export function encodeShareCode(bundle: DashboardShareBundle): string {
  return `${SHARE_CODE_PREFIX}${base64UrlEncode(JSON.stringify(bundle))}`;
}

export function decodeShareCode(code: string): DashboardShareBundle {
  const trimmed = String(code || '').trim();
  if (!trimmed.startsWith(SHARE_CODE_PREFIX)) {
    throw new Error('Invalid hass-dashboard-pro share code prefix');
  }

  const json = base64UrlDecode(trimmed.slice(SHARE_CODE_PREFIX.length));
  const bundle = JSON.parse(json) as DashboardShareBundle;
  if (bundle.schema !== SHARE_SCHEMA || bundle.version !== 1) {
    throw new Error('Unsupported hass-dashboard-pro share code version');
  }
  return bundle;
}

export function importShareBundle(bundle: DashboardShareBundle, hass: Hass): ImportedShareBundle {
  const mapping = buildEntityMapping(bundle.source_entities || extractEntityIds(bundle), hass);
  const blueprints = normalizeBlueprints(applyEntityMapping(bundle.blueprints || [], mapping.mapping));
  const hdpConfig = normalizeHDPConfig(applyEntityMapping(bundle.hdp_config, mapping.mapping));
  return {
    bundle,
    mapping,
    hdp_config: hdpConfig,
    visual_config: normalizeVisualConfig(bundle.visual_config),
    blueprints,
  };
}

function normalizeHDPConfig(config: unknown): Partial<HDPConfig> | undefined {
  if (!isRecord(config)) return undefined;
  const normalized = { ...config } as Record<string, unknown>;
  const legacyHiddenAreas = normalizeStringArray(normalized.hidden_areas);
  const legacyHiddenDomains = normalizeStringArray(normalized.hidden_domains);
  const legacyHiddenDeviceTypes = normalizeStringArray(normalized.hidden_device_types);
  const legacyHiddenKeywords = normalizeStringArray(normalized.hidden_keywords || normalized.hidden_device_keywords);
  const legacyVisibleKeywords = normalizeStringArray(normalized.visible_keywords || normalized.visible_device_keywords);
  const legacyHiddenPersons = normalizeStringArray(normalized.hidden_persons);

  if ('visual' in normalized) {
    const visual = normalizeVisualConfig(normalized.visual);
    if (visual) normalized.visual = visual;
    else delete normalized.visual;
  }

  if (isRecord(normalized.areas)) {
    normalized.areas = {
      ...normalized.areas,
      hidden_areas: mergeStringArrays(normalized.areas.hidden_areas, legacyHiddenAreas),
      area_order: normalizeStringArray(normalized.areas.area_order),
    };
  } else if (legacyHiddenAreas.length) {
    normalized.areas = { hidden_areas: legacyHiddenAreas };
  }

  if (isRecord(normalized.devices)) {
    normalized.devices = {
      ...normalized.devices,
      hidden_domains: mergeStringArrays(normalized.devices.hidden_domains, legacyHiddenDomains),
      hidden_device_types: mergeStringArrays(normalized.devices.hidden_device_types, legacyHiddenDeviceTypes),
      hidden_keywords: mergeStringArrays(normalized.devices.hidden_keywords, legacyHiddenKeywords),
      visible_keywords: mergeStringArrays(normalized.devices.visible_keywords, legacyVisibleKeywords),
    };
  } else if (legacyHiddenDomains.length || legacyHiddenDeviceTypes.length || legacyHiddenKeywords.length || legacyVisibleKeywords.length) {
    normalized.devices = {
      hidden_domains: legacyHiddenDomains,
      hidden_device_types: legacyHiddenDeviceTypes,
      hidden_keywords: legacyHiddenKeywords,
      visible_keywords: legacyVisibleKeywords,
    };
  }
  delete normalized.hidden_areas;
  delete normalized.hidden_domains;
  delete normalized.hidden_device_types;
  delete normalized.hidden_keywords;
  delete normalized.hidden_device_keywords;
  delete normalized.visible_keywords;
  delete normalized.visible_device_keywords;

  if (isRecord(normalized.people)) {
    normalized.people = {
      ...normalized.people,
      hidden_persons: mergeStringArrays(normalized.people.hidden_persons, legacyHiddenPersons),
    };
  } else if (legacyHiddenPersons.length) {
    normalized.people = { hidden_persons: legacyHiddenPersons };
  }
  delete normalized.hidden_persons;

  if (isRecord(normalized.home)) {
    const home: Record<string, unknown> = {
      ...normalized.home,
      section_order: normalizeStringArray(normalized.home.section_order),
      hidden_sections: normalizeStringArray(normalized.home.hidden_sections),
      hidden_info_cards: normalizeStringArray(normalized.home.hidden_info_cards),
    };
    if ('favorite_entities' in normalized.home) {
      home.favorite_entities = normalizeStringArray(normalized.home.favorite_entities);
    }
    if ('scene_3d' in normalized.home && isRecord(normalized.home.scene_3d)) {
      const sanitized3d = sanitizeScene3DConfig(normalized.home.scene_3d as any);
      if (normalized.home.scene_3d.enabled === false) {
        home.scene_3d = { ...sanitized3d, enabled: false };
      } else {
        home.scene_3d = sanitized3d;
      }
    }
    normalized.home = home;
  }

  if (isRecord(normalized.dashboard)) {
    const dashboard = { ...normalized.dashboard };
    if ('avatar_url' in dashboard) {
      const avatarUrl = sanitizeImageURL(dashboard.avatar_url);
      if (avatarUrl) dashboard.avatar_url = avatarUrl;
      else delete dashboard.avatar_url;
    }
    if ('background_image_url' in dashboard) {
      const backgroundUrl = sanitizeImageURL(dashboard.background_image_url);
      if (backgroundUrl) dashboard.background_image_url = backgroundUrl;
      else delete dashboard.background_image_url;
    }
    normalized.dashboard = dashboard;
  }

  if (isRecord(normalized.blueprints)) {
    const replacements = isRecord(normalized.blueprints.replacements)
      ? normalized.blueprints.replacements
      : {};
    normalized.blueprints = {
      ...normalized.blueprints,
      pages: normalizeBlueprints(normalized.blueprints.pages),
      replacements,
    };
  }

  delete normalized.permissions;

  if (isRecord(normalized.cards)) {
    const cards: Record<string, unknown> = {
      slots: normalizeCardSlots(normalized.cards.slots),
    };
    const layout = normalizeCardLayout(normalized.cards.layout);
    if (layout) cards.layout = layout;
    normalized.cards = cards;
  }

  return normalized as Partial<HDPConfig>;
}

function normalizeVisualConfig(config: unknown): StoredVisualConfig | undefined {
  if (!config || typeof config !== 'object' || Array.isArray(config)) return undefined;
  const normalized = { ...(config as Record<string, unknown>) };
  if (normalized.card_style) normalized.card_style = sanitizeCardSkin(normalized.card_style);
  if (normalized.layout_density) normalized.layout_density = sanitizeLayoutDensity(normalized.layout_density);
  const cardSizes = normalizeCardSizes(normalized.card_sizes);
  if (cardSizes) normalized.card_sizes = cardSizes;
  else delete normalized.card_sizes;
  const areaSkins = normalizeSkinMap(normalized.area_skins);
  if (areaSkins) normalized.area_skins = areaSkins;
  else delete normalized.area_skins;
  const timeMoods = normalizeTimeMoods(normalized.time_moods);
  if (timeMoods) normalized.time_moods = timeMoods;
  else delete normalized.time_moods;
  return normalized as StoredVisualConfig;
}

function normalizeBlueprints(value: unknown): BlueprintInstance[] {
  if (!Array.isArray(value)) return [];
  return value.filter((page): page is BlueprintInstance => {
    if (!page || typeof page !== 'object') return false;
    const candidate = page as Partial<BlueprintInstance>;
    return typeof candidate.id === 'string'
      && typeof candidate.name === 'string'
      && typeof candidate.blueprint_yaml === 'string'
      && typeof candidate.card === 'object'
      && candidate.card !== null;
  }).map(page => ({
    ...page,
    icon: typeof page.icon === 'string' ? page.icon : 'mdi:puzzle',
    inputs: page.inputs && typeof page.inputs === 'object' && !Array.isArray(page.inputs) ? page.inputs : {},
  }));
}

function normalizeCardSlots(value: unknown): Record<string, unknown> {
  if (!isRecord(value)) return {};
  const result: Record<string, unknown> = {};
  for (const [slotId, slotValue] of Object.entries(value)) {
    if (!slotId || !isRecord(slotValue)) continue;
    const slot: Record<string, unknown> = {};
    if (slotValue.enabled === false) slot.enabled = false;
    if (typeof slotValue.order === 'number' && Number.isFinite(slotValue.order)) slot.order = slotValue.order;
    if (typeof slotValue.size === 'string' && sanitizeBentoSize(slotValue.size, 'md') === slotValue.size) slot.size = slotValue.size;
    if (typeof slotValue.grid_columns === 'number' && Number.isFinite(slotValue.grid_columns)) {
      slot.grid_columns = Math.max(1, Math.min(4, Math.round(slotValue.grid_columns)));
    }
    if (typeof slotValue.grid_rows === 'number' && Number.isFinite(slotValue.grid_rows)) {
      slot.grid_rows = Math.max(1, Math.min(6, Math.round(slotValue.grid_rows)));
    }
    const freeform = normalizeCardFreeform(slotValue.freeform);
    if (freeform) slot.freeform = freeform;
    if (slotValue.kind === 'custom' || slotValue.kind === 'domain' || slotValue.kind === 'entity') {
      slot.kind = slotValue.kind;
    }
    if (typeof slotValue.domain === 'string' && /^[a-z_][a-z0-9_]*$/.test(slotValue.domain)) {
      slot.domain = slotValue.domain;
    }
    if (typeof slotValue.entity_id === 'string' && /^[a-z_][a-z0-9_]*\.[a-z0-9_]+$/.test(slotValue.entity_id)) {
      slot.entity_id = slotValue.entity_id;
    }
    if (typeof slotValue.title === 'string') slot.title = slotValue.title.trim().slice(0, 80);
    const backgroundUrl = sanitizeImageURL(slotValue.background_image_url);
    if (backgroundUrl) slot.background_image_url = backgroundUrl;
    if (backgroundUrl && slotValue.theme_from_image === true) slot.theme_from_image = true;
    if (typeof slotValue.yaml === 'string') slot.yaml = slotValue.yaml;
    result[slotId] = slot;
  }
  return result;
}

function normalizeCardLayout(value: unknown): Record<string, unknown> | undefined {
  if (!isRecord(value)) return undefined;
  const layout: Record<string, unknown> = {};
  if (value.mode === 'grid' || value.mode === 'freeform') layout.mode = value.mode;
  if (typeof value.snap_enabled === 'boolean') layout.snap_enabled = value.snap_enabled;
  if (typeof value.snap_distance === 'number' && Number.isFinite(value.snap_distance)) {
    layout.snap_distance = Math.max(0, Math.min(40, Math.round(value.snap_distance)));
  }
  if (typeof value.collision_push === 'boolean') layout.collision_push = value.collision_push;
  if (typeof value.canvas_width === 'number' && Number.isFinite(value.canvas_width) && value.canvas_width >= 320) {
    layout.canvas_width = Math.min(4096, Math.round(value.canvas_width));
  }
  if (typeof value.tablet_canvas_width === 'number' && Number.isFinite(value.tablet_canvas_width) && value.tablet_canvas_width >= 320) {
    layout.tablet_canvas_width = Math.min(2048, Math.round(value.tablet_canvas_width));
  }
  if (isRecord(value.views)) {
    const views: Record<string, Record<string, unknown>> = {};
    for (const [viewId, rawView] of Object.entries(value.views)) {
      if (!viewId || !isRecord(rawView)) continue;
      const viewLayout: Record<string, unknown> = {};
      if (rawView.mode === 'grid' || rawView.mode === 'freeform') viewLayout.mode = rawView.mode;
      if (typeof rawView.canvas_width === 'number' && Number.isFinite(rawView.canvas_width) && rawView.canvas_width >= 320) {
        viewLayout.canvas_width = Math.min(4096, Math.round(rawView.canvas_width));
      }
      if (typeof rawView.tablet_canvas_width === 'number' && Number.isFinite(rawView.tablet_canvas_width) && rawView.tablet_canvas_width >= 320) {
        viewLayout.tablet_canvas_width = Math.min(2048, Math.round(rawView.tablet_canvas_width));
      }
      if (Object.keys(viewLayout).length) views[viewId] = viewLayout;
    }
    if (Object.keys(views).length) layout.views = views;
  }
  return Object.keys(layout).length ? layout : undefined;
}

function normalizeCardFreeformRect(value: unknown): { x: number; y: number; width: number; height: number } | undefined {
  if (!isRecord(value)) return undefined;
  const x = Number(value.x);
  const y = Number(value.y);
  const width = Number(value.width);
  const height = Number(value.height);
  if (![x, y, width, height].every(Number.isFinite)) return undefined;
  return {
    x: Math.max(0, Math.round(x)),
    y: Math.max(0, Math.round(y)),
    width: Math.max(150, Math.round(width)),
    height: Math.max(96, Math.round(height)),
  };
}

function normalizeCardFreeform(value: unknown): Record<string, { x: number; y: number; width: number; height: number }> | undefined {
  if (!isRecord(value)) return undefined;
  const freeform: Record<string, { x: number; y: number; width: number; height: number }> = {};
  const desktop = normalizeCardFreeformRect(value.desktop);
  const tablet = normalizeCardFreeformRect(value.tablet);
  if (desktop) freeform.desktop = desktop;
  if (tablet) freeform.tablet = tablet;
  return Object.keys(freeform).length ? freeform : undefined;
}

function normalizeStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string' && item.length > 0)
    : [];
}

function mergeStringArrays(...values: unknown[]): string[] {
  const result = new Set<string>();
  for (const value of values) {
    for (const item of normalizeStringArray(value)) result.add(item);
  }
  return Array.from(result);
}

function normalizeCardSizes(value: unknown): Record<string, string> | undefined {
  if (!isRecord(value)) return undefined;
  const result: Record<string, string> = {};
  for (const [key, size] of Object.entries(value)) {
    if (!key || typeof size !== 'string' || sanitizeBentoSize(size, 'md') !== size) continue;
    result[key] = size;
  }
  return Object.keys(result).length ? result : undefined;
}

function normalizeSkinMap(value: unknown): Record<string, string> | undefined {
  if (!isRecord(value)) return undefined;
  const result: Record<string, string> = {};
  for (const [key, skin] of Object.entries(value)) {
    if (!key || typeof skin !== 'string') continue;
    if (!(CARD_SKINS as readonly string[]).includes(skin)) continue;
    result[key] = skin;
  }
  return Object.keys(result).length ? result : undefined;
}

function normalizeTimeMoods(value: unknown): StoredVisualConfig['time_moods'] | undefined {
  if (!isRecord(value)) return undefined;
  const allowedPeriods = ['dawn', 'day', 'dusk', 'night', 'midnight'] as const;
  const allowedMoods = new Set(MOOD_PRESETS.map(mood => mood.id));
  const result: StoredVisualConfig['time_moods'] = {};
  for (const period of allowedPeriods) {
    const mood = value[period];
    if (typeof mood === 'string' && allowedMoods.has(mood)) result[period] = mood;
  }
  return Object.keys(result).length ? result : undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function base64UrlEncode(value: string): string {
  const buffer = (globalThis as unknown as { Buffer?: { from: (value: string, encoding: string) => { toString: (encoding: string) => string } } }).Buffer;
  const encoded = buffer
    ? buffer.from(value, 'utf8').toString('base64')
    : btoa(unescape(encodeURIComponent(value)));
  return encoded.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlDecode(value: string): string {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
  const buffer = (globalThis as unknown as { Buffer?: { from: (value: string, encoding: string) => { toString: (encoding: string) => string } } }).Buffer;
  return buffer
    ? buffer.from(padded, 'base64').toString('utf8')
    : decodeURIComponent(escape(atob(padded)));
}
