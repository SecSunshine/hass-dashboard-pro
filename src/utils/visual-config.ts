/**
 * Visual Configuration Utility (v2.1)
 *
 * Resolves user-configured token overrides from:
 *   1. YAML config → theme preset defaults
 *   2. YAML config → per-field color/shape overrides
 *   3. localStorage → settings page runtime changes
 *
 * When a field is undefined, the CSS layer falls back to
 * HA native theme tokens (var(--primary-color, #fallback)).
 */

import type { Hass, StrategyConfig } from '../types';
import { THEME_PRESETS } from '../types';
import { generateFromMood, generateFromSeed, generateFromTimeMood, MOOD_PRESETS, paletteToTokens, resolveMode, type MoodPaletteResult } from '../themes/palette-generator';
import { CARD_SKINS, sanitizeCardSkin } from './card-skin';
import { sanitizeBentoSize, sanitizeLayoutDensity } from './bento-layout';
import { applyDefaultStylePack } from './style-packs';

// ─── localStorage key ─────────────────────────────────────────────────────

const STORAGE_KEY = 'hdp_visual_config';

// ─── Resolved Token Overrides ─────────────────────────────────────────────

/**
 * Only contains fields the user has explicitly overridden.
 * Undefined fields → CSS falls back to HA theme tokens.
 */
export interface ResolvedTokens {
  page_bg?: string;
  card_bg?: string;
  primary?: string;
  text_primary?: string;
  text_secondary?: string;
  border?: string;
  border_radius?: number;
  card_padding?: number;
  card_gap?: number;
  font_family?: string;
  shadows?: boolean;
  card_style?: string;
  // Seed color engine
  seed_color?: string;
  mood_preset?: string;
  auto_dark?: boolean;
  // Phase 6: Context-aware adaptation
  auto_mood?: boolean;
  time_moods?: {
    dawn?: string;
    day?: string;
    dusk?: string;
    night?: string;
    midnight?: string;
  };
  area_skins?: Record<string, string>;
  // card_sizes: per-card Bento size overrides
  card_sizes?: Record<string, string>;
  // layout_density: compact | standard | spacious
  layout_density?: 'compact' | 'standard' | 'spacious';
  // Palette-generated semantic colors
  accent?: string;
  text_muted?: string;
  success?: string;
  warning?: string;
  danger?: string;
  info?: string;
  primary_light?: string;
  gradient_primary?: string;
  shadow_card?: string;
  shadow_elevated?: string;
}

/**
 * Resolve the merged token overrides from strategy config + localStorage.
 */
export function resolveTokens(config: StrategyConfig, hass?: Hass): ResolvedTokens {
  const result: ResolvedTokens = {};
  const storedVisual = getEffectiveStoredVisualConfig(config);

  // 1. Apply theme preset (only color overrides, not HA-native values)
  const visual = config.visual;
  const theme = asThemePreset(storedVisual?.theme) || visual?.theme;
  if (theme) {
    const preset = THEME_PRESETS[theme];
    if (preset?.colors) {
      result.page_bg = preset.colors.page_bg;
      result.card_bg = preset.colors.card_bg;
      result.primary = preset.colors.primary;
      result.text_primary = preset.colors.text_primary;
      result.text_secondary = preset.colors.text_secondary;
      result.border = preset.colors.border;
    }
    if (preset.border_radius != null) result.border_radius = preset.border_radius;
    if (preset.card_padding != null) result.card_padding = preset.card_padding;
    if (preset.card_gap != null) result.card_gap = preset.card_gap;
    if (preset.font_family) result.font_family = preset.font_family;
    if (preset.shadows === false) result.shadows = false;
  }

  // 1b. Apply seed color / mood preset palette (if active in localStorage)
  //     This generates a full palette from a seed color and sets it as the
  //     base color layer. Explicit YAML/localStorage overrides below still
  //     take precedence for individual fields.
  let dynamicPaletteApplied = false;
  if (storedVisual) {
    let palette: MoodPaletteResult | null = null;
    const explicitThemeMode = (storedVisual as Record<string, unknown>).theme_mode;

    // Phase 6: Auto mood switching — time-based mood takes priority
    if (storedVisual.auto_mood) {
      const autoDark = explicitThemeMode === 'dark'
        ? false
        : explicitThemeMode === 'light'
          ? false
          : storedVisual.auto_dark !== false;
      palette = generateFromTimeMood(storedVisual.time_moods, autoDark);
      if (palette && explicitThemeMode === 'dark') {
        palette = generateFromSeed(palette.seed || palette.primary, 'dark');
      } else if (palette && explicitThemeMode === 'light') {
        palette = generateFromSeed(palette.seed || palette.primary, 'light');
      }
      dynamicPaletteApplied = Boolean(palette);
    } else if (storedVisual.mood_preset && storedVisual.mood_preset !== 'custom') {
      const autoDark = explicitThemeMode === 'dark' || explicitThemeMode === 'light'
        ? false
        : storedVisual.auto_dark !== false; // default true
      palette = generateFromMood(storedVisual.mood_preset, autoDark);
      if (palette && (explicitThemeMode === 'dark' || explicitThemeMode === 'light')) {
        const repal = generateFromSeed(palette.seed || palette.primary, explicitThemeMode);
        palette = {
          ...repal,
          card_style: palette.card_style,
          border_radius: palette.border_radius,
          mood_id: palette.mood_id,
          mood_name: palette.mood_name,
        };
      }
      dynamicPaletteApplied = Boolean(palette) && (storedVisual.auto_dark !== false || explicitThemeMode === 'dark' || explicitThemeMode === 'light');
    } else if (storedVisual.seed_color) {
      const mode: 'light' | 'dark' | 'auto' = explicitThemeMode === 'dark'
        ? 'dark'
        : explicitThemeMode === 'light'
          ? 'light'
          : (storedVisual.auto_dark !== false ? 'auto' : 'light');
      palette = generateFromSeed(storedVisual.seed_color, mode);
      dynamicPaletteApplied = Boolean(palette) && (mode === 'auto' || mode === 'dark');
    }

    if (palette) {
      const tokens = paletteToTokens(palette);
      // Apply palette as base layer (only if not already overridden by theme preset)
      if (tokens.primary) result.primary = tokens.primary;
      if (tokens.page_bg) result.page_bg = tokens.page_bg;
      if (tokens.card_bg) result.card_bg = tokens.card_bg;
      if (tokens.text_primary) result.text_primary = tokens.text_primary;
      if (tokens.text_secondary) result.text_secondary = tokens.text_secondary;
      if (tokens.border) result.border = tokens.border;
      if (tokens.card_style) result.card_style = tokens.card_style;
      if (tokens.border_radius != null) result.border_radius = tokens.border_radius;
      // Store palette metadata
      result.seed_color = palette.seed;
      result.mood_preset = palette.mood_id;
      result.auto_dark = storedVisual.auto_dark !== false;
      // Phase 6: Context-aware adaptation
      result.auto_mood = storedVisual.auto_mood === true;
      result.time_moods = storedVisual.time_moods as ResolvedTokens['time_moods'];
      result.area_skins = storedVisual.area_skins as ResolvedTokens['area_skins'];
      result.card_sizes = storedVisual.card_sizes as ResolvedTokens['card_sizes'];
      result.layout_density = storedVisual.layout_density as ResolvedTokens['layout_density'];
      // Store semantic/derived colors
      result.accent = palette.accent;
      result.text_muted = palette.text_muted;
      result.success = palette.success;
      result.warning = palette.warning;
      result.danger = palette.danger;
      result.info = palette.info;
      result.primary_light = palette.primary_light;
      result.gradient_primary = palette.gradient_primary;
      result.shadow_card = palette.shadow_card;
      result.shadow_elevated = palette.shadow_elevated;
    }
  }

  // 2. Apply per-field YAML overrides (these take precedence over palette)
  if (visual?.colors) {
    const c = visual.colors;
    if (c.page_bg) result.page_bg = c.page_bg;
    if (c.card_bg) result.card_bg = c.card_bg;
    if (c.primary) result.primary = c.primary;
    if (c.text_primary) result.text_primary = c.text_primary;
    if (c.text_secondary) result.text_secondary = c.text_secondary;
    if (c.border) result.border = c.border;
  }
  if (visual?.border_radius !== undefined) result.border_radius = visual.border_radius;
  if (visual?.card_padding !== undefined) result.card_padding = visual.card_padding;
  if (visual?.card_gap !== undefined) result.card_gap = visual.card_gap;
  if (visual?.font_family) result.font_family = visual.font_family;
  if (visual?.shadows === false) result.shadows = false;
  if (visual?.card_style) result.card_style = visual.card_style;

  // 3. Apply persisted + localStorage overrides (Settings page)
  // When dynamic auto_mood / auto_dark / seed palette was generated in Step 1b,
  // avoid letting stale frozen surface colors overwrite the freshly resolved palette.
  if (storedVisual) {
    if (!dynamicPaletteApplied) {
      if (storedVisual.page_bg) result.page_bg = storedVisual.page_bg;
      if (storedVisual.card_bg) result.card_bg = storedVisual.card_bg;
      if (storedVisual.primary) result.primary = storedVisual.primary;
      if ((storedVisual as Record<string, unknown>).accent) result.accent = String((storedVisual as Record<string, unknown>).accent);
      if (storedVisual.text_primary) result.text_primary = storedVisual.text_primary;
      if (storedVisual.text_secondary) result.text_secondary = storedVisual.text_secondary;
      if (storedVisual.border) result.border = storedVisual.border;
    }
    if (storedVisual.border_radius !== undefined) result.border_radius = storedVisual.border_radius;
    if (storedVisual.card_padding !== undefined) result.card_padding = storedVisual.card_padding;
    if (storedVisual.card_gap !== undefined) result.card_gap = storedVisual.card_gap as number;
    if (storedVisual.font_family) result.font_family = storedVisual.font_family;
    if (storedVisual.shadows === false) result.shadows = false;
    if (storedVisual.card_style) result.card_style = storedVisual.card_style;
    if (storedVisual.card_sizes) result.card_sizes = storedVisual.card_sizes as ResolvedTokens['card_sizes'];
    if (storedVisual.area_skins) result.area_skins = storedVisual.area_skins as ResolvedTokens['area_skins'];
    if (storedVisual.time_moods) result.time_moods = storedVisual.time_moods as ResolvedTokens['time_moods'];
    if (storedVisual.auto_mood === true) result.auto_mood = true;
    if (storedVisual.layout_density) result.layout_density = storedVisual.layout_density as ResolvedTokens['layout_density'];
  }

  return hass ? applyDefaultStylePack(result, hass, config) : result;
}

export function getEffectiveStoredVisualConfig(config: StrategyConfig): StoredVisualConfig | null {
  const persistedVisual = normalizePersistedVisualConfig(config);
  const localVisual = normalizeStoredVisualConfig(loadStoredConfig());
  return mergeStoredVisualConfig(persistedVisual, localVisual);
}

function asThemePreset(value: unknown): keyof typeof THEME_PRESETS | undefined {
  return typeof value === 'string' && value in THEME_PRESETS
    ? value as keyof typeof THEME_PRESETS
    : undefined;
}

function mergeStoredVisualConfig(
  persisted: StoredVisualConfig | null,
  local: StoredVisualConfig | null,
): StoredVisualConfig | null {
  if (!persisted && !local) return null;
  return { ...(persisted || {}), ...(local || {}) };
}

function normalizePersistedVisualConfig(config: StrategyConfig): StoredVisualConfig | null {
  const visual = config.hdp_config?.visual as Record<string, unknown> | undefined;
  if (!visual || typeof visual !== 'object' || Array.isArray(visual)) return null;
  if (isDefaultPersistedVisualConfig(visual)) return null;

  const normalized: StoredVisualConfig = {};
  const colors = visual.colors && typeof visual.colors === 'object' && !Array.isArray(visual.colors)
    ? visual.colors as Record<string, unknown>
    : {};

  for (const key of ['page_bg', 'card_bg', 'primary', 'accent', 'text_primary', 'text_secondary', 'border']) {
    const value = visual[key] ?? colors[key];
    if (typeof value === 'string') (normalized as Record<string, unknown>)[key] = value;
  }

  if (typeof visual.theme_id === 'string') normalized.theme = visual.theme_id;

  for (const key of ['font_family', 'seed_color', 'mood_preset', 'theme', 'theme_mode']) {
    const value = visual[key];
    if (typeof value === 'string') (normalized as Record<string, unknown>)[key] = value;
  }

  if (typeof visual.card_style === 'string') normalized.card_style = sanitizeCardSkin(visual.card_style);

  for (const key of ['border_radius', 'card_padding', 'card_gap']) {
    const value = visual[key];
    if (typeof value === 'number' && Number.isFinite(value)) normalized[key] = value;
  }

  if (typeof visual.shadows === 'boolean') normalized.shadows = visual.shadows;
  if (typeof visual.auto_dark === 'boolean') normalized.auto_dark = visual.auto_dark;
  if (typeof visual.auto_mood === 'boolean') normalized.auto_mood = visual.auto_mood;

  const timeMoods = normalizeTimeMoods(visual.time_moods);
  if (timeMoods) normalized.time_moods = timeMoods;
  const areaSkins = normalizeSkinMap(visual.area_skins);
  if (areaSkins) normalized.area_skins = areaSkins;
  const cardSizes = normalizeCardSizes(visual.card_sizes);
  if (cardSizes) normalized.card_sizes = cardSizes;
  if (visual.layout_density != null) normalized.layout_density = sanitizeLayoutDensity(visual.layout_density);

  return Object.keys(normalized).length ? normalized : null;
}

function normalizeStoredVisualConfig(config: StoredVisualConfig | null): StoredVisualConfig | null {
  if (!config || typeof config !== 'object' || Array.isArray(config)) return null;
  const normalized: StoredVisualConfig = { ...config };

  if (normalized.card_style) normalized.card_style = sanitizeCardSkin(normalized.card_style);
  const cardSizes = normalizeCardSizes(normalized.card_sizes);
  if (cardSizes) normalized.card_sizes = cardSizes;
  else delete normalized.card_sizes;
  const areaSkins = normalizeSkinMap(normalized.area_skins);
  if (areaSkins) normalized.area_skins = areaSkins;
  else delete normalized.area_skins;
  const timeMoods = normalizeTimeMoods(normalized.time_moods);
  if (timeMoods) normalized.time_moods = timeMoods;
  else delete normalized.time_moods;
  if (normalized.layout_density != null) normalized.layout_density = sanitizeLayoutDensity(normalized.layout_density);

  return Object.keys(normalized).length ? normalized : null;
}

function normalizeCardSizes(value: unknown): Record<string, string> | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined;
  const result: Record<string, string> = {};
  for (const [key, size] of Object.entries(value)) {
    if (!key || typeof size !== 'string' || sanitizeBentoSize(size, 'md') !== size) continue;
    result[key] = size;
  }
  return Object.keys(result).length ? result : undefined;
}

function normalizeSkinMap(value: unknown): Record<string, string> | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined;
  const result: Record<string, string> = {};
  for (const [key, skin] of Object.entries(value)) {
    if (!key || typeof skin !== 'string') continue;
    if (!(CARD_SKINS as readonly string[]).includes(skin)) continue;
    result[key] = skin;
  }
  return Object.keys(result).length ? result : undefined;
}

function normalizeTimeMoods(value: unknown): StoredVisualConfig['time_moods'] | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined;
  const allowedPeriods = ['dawn', 'day', 'dusk', 'night', 'midnight'] as const;
  const allowedMoods = new Set(MOOD_PRESETS.map(mood => mood.id));
  const result: StoredVisualConfig['time_moods'] = {};
  const source = value as Record<string, unknown>;
  for (const period of allowedPeriods) {
    const mood = source[period];
    if (typeof mood === 'string' && allowedMoods.has(mood)) {
      result[period] = mood;
    }
  }
  return Object.keys(result).length ? result : undefined;
}

function isDefaultPersistedVisualConfig(visual: Record<string, unknown>): boolean {
  const keys = Object.keys(visual).sort();
  const defaultKeys = ['border_radius', 'card_gap', 'card_padding', 'card_style', 'colors', 'font_family', 'shadows', 'theme_id'].sort();
  if (keys.length !== defaultKeys.length || keys.some((key, index) => key !== defaultKeys[index])) return false;

  const colors = visual.colors;
  const hasEmptyColors = Boolean(colors)
    && typeof colors === 'object'
    && !Array.isArray(colors)
    && Object.keys(colors as Record<string, unknown>).length === 0;

  return visual.theme_id === 'light'
    && visual.card_style === 'classic'
    && visual.border_radius === 10
    && visual.card_padding === 16
    && visual.card_gap === 12
    && visual.font_family === ''
    && visual.shadows === true
    && hasEmptyColors;
}

// ─── localStorage Persistence ──────────────────────────────────────────────

export interface StoredVisualConfig {
  [key: string]: string | number | boolean | undefined | Record<string, string> | object;
  page_bg?: string;
  card_bg?: string;
  primary?: string;
  text_primary?: string;
  text_secondary?: string;
  border?: string;
  border_radius?: number;
  card_padding?: number;
  card_gap?: number;
  font_family?: string;
  shadows?: boolean;
  card_style?: string;
  theme?: string;
  // Seed color engine
  seed_color?: string;
  mood_preset?: string;
  auto_dark?: boolean;
  // Phase 6: Context-aware adaptation
  auto_mood?: boolean;
  time_moods?: {
    dawn?: string;
    day?: string;
    dusk?: string;
    night?: string;
    midnight?: string;
  };
  area_skins?: Record<string, string>;
  card_sizes?: Record<string, string>;
  layout_density?: 'compact' | 'standard' | 'spacious';
}

export function loadStoredConfig(): StoredVisualConfig | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredVisualConfig;
  } catch {
    return null;
  }
}

export function saveStoredConfig(config: StoredVisualConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // localStorage might be unavailable
  }
}

export function clearStoredConfig(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // noop
  }
}
