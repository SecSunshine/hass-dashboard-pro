import { describe, expect, it } from 'vitest';
import {
  DEFAULT_TIME_MOODS,
  MOOD_PRESETS,
  generateFromMood,
  generateFromSeed,
  generateFromTimeMood,
  generatePalette,
  generatePaletteGeneratorJS,
  getMoodPreset,
  getTimeBasedMood,
  getTimePeriod,
  hexToHsl,
  hslToHex,
  paletteToTokens,
} from './palette-generator';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3
    ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2]
    : clean;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map(channel => {
    const srgb = channel / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

function evalClientPalette(storedVisualConfig: Record<string, unknown> = {}) {
  const windowStub: Record<string, any> = {};
  const appendedStyles: Array<{ id: string; textContent: string }> = [];
  const store = new Map<string, string>();
  if (Object.keys(storedVisualConfig).length > 0) {
    store.set('hdp_visual_config', JSON.stringify(storedVisualConfig));
  }

  const documentStub = {
    readyState: 'complete',
    documentElement: {},
    head: {
      appendChild: (node: { id: string; textContent: string }) => {
        appendedStyles.push(node);
      },
    },
    getElementById: (id: string) => {
      const idx = appendedStyles.findIndex(s => s.id === id);
      if (idx === -1) return null;
      return {
        ...appendedStyles[idx],
        remove: () => {
          const current = appendedStyles.findIndex(s => s.id === id);
          if (current !== -1) appendedStyles.splice(current, 1);
        },
      };
    },
    createElement: () => ({ id: '', textContent: '' }),
  };

  const localStorageStub = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, val: string) => store.set(key, String(val)),
  };

  new Function('window', 'document', 'localStorage', 'setInterval', generatePaletteGeneratorJS())(
    windowStub,
    documentStub,
    localStorageStub,
    () => 1,
  );

  return {
    clientPalette: windowStub.HDP_Palette,
    appendedStyles,
    store,
  };
}

describe('palette generator', () => {
  it('converts hex to HSL and back accurately including shorthand and grayscale inputs', () => {
    expect(hexToHsl('#FF0000')).toEqual({ h: 0, s: 100, l: 50 });
    expect(hexToHsl('#00FF00')).toEqual({ h: 120, s: 100, l: 50 });
    expect(hexToHsl('#0000FF')).toEqual({ h: 240, s: 100, l: 50 });
    expect(hexToHsl('#FFF')).toEqual({ h: 0, s: 0, l: 100 });
    expect(hexToHsl('#000')).toEqual({ h: 0, s: 0, l: 0 });
    expect(hexToHsl('#808080').s).toBe(0);

    expect(hslToHex(0, 100, 50)).toBe('#ff0000');
    expect(hslToHex(120, 100, 50)).toBe('#00ff00');
    expect(hslToHex(240, 100, 50)).toBe('#0000ff');
    expect(hslToHex(0, 0, 100)).toBe('#ffffff');
    expect(hslToHex(0, 0, 0)).toBe('#000000');
  });

  it('generates light and dark palettes with strong text contrast across diverse seeds', () => {
    const seeds = ['#4F6EF7', '#FF6B6B', '#2D7A4F', '#C2702E', '#000000', '#FFFFFF', '#F59E0B'];
    for (const seed of seeds) {
      const light = generatePalette(seed, 'light');
      const dark = generatePalette(seed, 'dark');

      expect(light.mode).toBe('light');
      expect(dark.mode).toBe('dark');
      expect(light.seed).toBe(seed);
      expect(dark.seed).toBe(seed);

      // Light mode must have bright surfaces and dark text; dark mode the inverse
      expect(relativeLuminance(light.page_bg)).toBeGreaterThan(0.8);
      expect(relativeLuminance(light.card_bg)).toBeGreaterThan(0.9);
      expect(relativeLuminance(dark.page_bg)).toBeLessThan(0.05);
      expect(relativeLuminance(dark.card_bg)).toBeLessThan(0.08);

      // Primary text contrast must exceed WCAG AAA (>= 7.0) on both card_bg and page_bg
      expect(contrastRatio(light.text_primary, light.card_bg)).toBeGreaterThanOrEqual(7);
      expect(contrastRatio(light.text_primary, light.page_bg)).toBeGreaterThanOrEqual(7);
      expect(contrastRatio(dark.text_primary, dark.card_bg)).toBeGreaterThanOrEqual(7);
      expect(contrastRatio(dark.text_primary, dark.page_bg)).toBeGreaterThanOrEqual(7);

      // Clamped saturation & lightness produce a vibrant non-extreme primary
      const primaryHsl = hexToHsl(light.primary);
      expect(primaryHsl.s).toBeGreaterThanOrEqual(38);
      expect(primaryHsl.l).toBeGreaterThanOrEqual(29);
      expect(primaryHsl.l).toBeLessThanOrEqual(71);

      expect(light.gradient_primary).toContain(light.primary);
      expect(dark.gradient_primary).toContain(dark.primary);
    }
  });

  it('computes complementary-analogous accent (+150 deg hue) from the seed color', () => {
    const palette = generatePalette('#FF0000', 'light');
    const primaryHsl = hexToHsl(palette.primary);
    const accentHsl = hexToHsl(palette.accent);
    const hueDiff = (accentHsl.h - primaryHsl.h + 360) % 360;
    expect(Math.abs(hueDiff - 150)).toBeLessThanOrEqual(2);
  });

  it('resolves all mood presets with expected skins, radii, and modes, and returns null for unknown moods', () => {
    expect(MOOD_PRESETS.length).toBeGreaterThanOrEqual(6);
    expect(getMoodPreset('nonexistent')).toBeUndefined();
    expect(generateFromMood('nonexistent', false)).toBeNull();

    for (const preset of MOOD_PRESETS) {
      expect(getMoodPreset(preset.id)).toEqual(preset);
      const result = generateFromMood(preset.id, false);
      expect(result).not.toBeNull();
      expect(result?.mood_id).toBe(preset.id);
      expect(result?.mood_name).toBe(preset.name);
      expect(result?.card_style).toBe(preset.card_skin);
      expect(result?.border_radius).toBe(preset.radius);
      expect(result?.mode).toBe(preset.lightness_mode === 'dark' ? 'dark' : 'light');
    }
  });

  it('maps every hour of the day to the expected time period and mood', () => {
    expect(getTimePeriod(6)).toBe('dawn');
    expect(getTimePeriod(9)).toBe('dawn');
    expect(getTimePeriod(10)).toBe('day');
    expect(getTimePeriod(16)).toBe('day');
    expect(getTimePeriod(17)).toBe('dusk');
    expect(getTimePeriod(19)).toBe('dusk');
    expect(getTimePeriod(20)).toBe('night');
    expect(getTimePeriod(22)).toBe('night');
    expect(getTimePeriod(23)).toBe('midnight');
    expect(getTimePeriod(0)).toBe('midnight');
    expect(getTimePeriod(5)).toBe('midnight');

    expect(getTimeBasedMood(undefined, 7)).toBe(DEFAULT_TIME_MOODS.dawn);
    expect(getTimeBasedMood(undefined, 13)).toBe(DEFAULT_TIME_MOODS.day);
    expect(getTimeBasedMood(undefined, 18)).toBe(DEFAULT_TIME_MOODS.dusk);
    expect(getTimeBasedMood(undefined, 21)).toBe(DEFAULT_TIME_MOODS.night);
    expect(getTimeBasedMood(undefined, 2)).toBe(DEFAULT_TIME_MOODS.midnight);

    expect(getTimeBasedMood({ dawn: 'forest', night: 'neon' }, 7)).toBe('forest');
    expect(getTimeBasedMood({ dawn: 'forest', night: 'neon' }, 21)).toBe('neon');
    expect(getTimeBasedMood({ dawn: 'forest' }, 18)).toBe(DEFAULT_TIME_MOODS.dusk);

    const timed = generateFromTimeMood({ dawn: 'coral', day: 'mono', dusk: 'amber', night: 'abyss', midnight: 'neon' }, false);
    expect(timed).not.toBeNull();
    expect(timed?.primary).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it('builds custom seed palettes and bridges them cleanly via paletteToTokens', () => {
    const lightSeed = generateFromSeed('#10B981', 'light');
    const darkSeed = generateFromSeed('#10B981', 'dark');

    expect(lightSeed.card_style).toBe('glass');
    expect(darkSeed.card_style).toBe('aurora');
    expect(lightSeed.mood_id).toBe('custom');

    const tokens = paletteToTokens(lightSeed);
    expect(tokens).toEqual({
      primary: lightSeed.primary,
      page_bg: lightSeed.page_bg,
      card_bg: lightSeed.card_bg,
      text_primary: lightSeed.text_primary,
      text_secondary: lightSeed.text_secondary,
      border: lightSeed.border,
      card_style: 'glass',
      border_radius: 14,
    });
  });

  it('supports auto dark mode and preserves full mood parity in client runtime', () => {
    const { clientPalette, appendedStyles } = evalClientPalette();
    clientPalette.shouldUseDarkMode = () => true;

    const autoDark = clientPalette.generate('#4F6EF7', 'auto');
    const explicitDark = clientPalette.generate('#4F6EF7', 'dark');
    expect(autoDark.page_bg).toBe(explicitDark.page_bg);
    expect(autoDark.card_bg).toBe(explicitDark.card_bg);

    for (const preset of MOOD_PRESETS) {
      const serverMood = generateFromMood(preset.id, false);
      const clientMood = clientPalette.generateFromMood(preset.id, false);
      expect(clientMood).not.toBeNull();
      expect(clientMood.primary).toBe(serverMood?.primary);
      expect(clientMood.page_bg).toBe(serverMood?.page_bg);
      expect(clientMood.card_bg).toBe(serverMood?.card_bg);
      expect(clientMood.card_style).toBe(serverMood?.card_style);
      expect(clientMood.border_radius).toBe(serverMood?.border_radius);
    }

    // applyPaletteToCSS replaces existing override style cleanly
    clientPalette.applyPaletteToCSS(explicitDark);
    clientPalette.applyPaletteToCSS(autoDark);
    expect(appendedStyles).toHaveLength(1);
    expect(appendedStyles[0].id).toBe('hdp-palette-override');
    expect(appendedStyles[0].textContent).toContain(`--hdp-primary:${autoDark.primary}`);
  });

  it('auto-applies a mood palette on load when auto_mood is enabled in localStorage', () => {
    const { appendedStyles } = evalClientPalette({
      auto_mood: true,
      auto_dark: false,
      time_moods: { dawn: 'coral', day: 'forest', dusk: 'amber', night: 'abyss', midnight: 'neon' },
    });

    expect(appendedStyles).toHaveLength(1);
    expect(appendedStyles[0].id).toBe('hdp-palette-override');
    expect(appendedStyles[0].textContent).toContain('--hdp-primary:');
  });
});
