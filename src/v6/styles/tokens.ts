import { css } from 'lit';
import { generatePalette } from '../../themes/palette-generator';
import type { StrategyConfig } from '../../types';

export type ResolvedThemeMode = 'dark' | 'light';
export type CardSkinId = 'classic' | 'glass' | 'gradient' | 'aurora' | 'soft' | 'neon' | 'soft-data';
export type DensityId = 'compact' | 'standard' | 'spacious';

export interface MoodPreset {
  id: string;
  name: string;
  primary: string;
  theme: 'dark' | 'light' | 'auto';
  cardStyle: CardSkinId;
  radius: number;
  density: DensityId;
}

export const V6_MOOD_PRESETS: MoodPreset[] = [
  { id: 'indigo', name: '极夜靛蓝', primary: '#6366F1', theme: 'dark', cardStyle: 'glass', radius: 20, density: 'standard' },
  { id: 'emerald', name: '森林翡翠', primary: '#10B981', theme: 'dark', cardStyle: 'aurora', radius: 20, density: 'standard' },
  { id: 'sky', name: '海雾天蓝', primary: '#0EA5E9', theme: 'light', cardStyle: 'soft-data', radius: 18, density: 'standard' },
  { id: 'warm', name: '晨曦暖橙', primary: '#F59E0B', theme: 'light', cardStyle: 'soft', radius: 22, density: 'spacious' },
  { id: 'rose', name: '玫瑰晚霞', primary: '#F43F5E', theme: 'dark', cardStyle: 'gradient', radius: 22, density: 'standard' },
  { id: 'cyber', name: '霓虹极客', primary: '#22D3EE', theme: 'dark', cardStyle: 'neon', radius: 14, density: 'compact' },
];

export const V6_CARD_SKINS: Array<{ id: CardSkinId; label: string }> = [
  { id: 'glass', label: '毛玻璃' },
  { id: 'classic', label: '经典' },
  { id: 'aurora', label: '极光' },
  { id: 'gradient', label: '渐变' },
  { id: 'soft', label: '柔和' },
  { id: 'neon', label: '霓虹' },
  { id: 'soft-data', label: '数据' },
];

function hslToHex(h: number, s: number, l: number): string {
  const sn = s / 100;
  const ln = l / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = ln - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const hex = (v: number) => Math.round((v + m) * 255).toString(16).padStart(2, '0');
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}

export function generateRandomThemeSeed(currentMode: ResolvedThemeMode): {
  primary: string;
  cardStyle: CardSkinId;
  radius: number;
} {
  const hue = Math.floor(Math.random() * 360);
  const sat = 66 + Math.floor(Math.random() * 20);
  const light = currentMode === 'dark' ? 58 + Math.floor(Math.random() * 12) : 44 + Math.floor(Math.random() * 12);
  const styles: CardSkinId[] = ['glass', 'aurora', 'gradient', 'soft', 'soft-data', 'classic'];
  const cardStyle = styles[Math.floor(Math.random() * styles.length)];
  const radii = [14, 16, 18, 20, 22, 24];
  return {
    primary: hslToHex(hue, sat, light),
    cardStyle,
    radius: radii[Math.floor(Math.random() * radii.length)],
  };
}

export async function extractAccentColorFromImage(imageUrl: string): Promise<string | null> {
  if (!imageUrl || typeof document === 'undefined') return null;
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = window.setTimeout(() => resolve(null), 3500);
    img.onload = () => {
      window.clearTimeout(timer);
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 24;
        canvas.height = 24;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(null);
        ctx.drawImage(img, 0, 0, 24, 24);
        const data = ctx.getImageData(0, 0, 24, 24).data;
        let bestR = 99, bestG = 102, bestB = 241, bestScore = -1;
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
          if (a < 180) continue;
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          const sat = max === 0 ? 0 : (max - min) / max;
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          // Favor vibrant mid-luminance tones so generated UI stays legible
          const score = sat * (1 - Math.abs(lum - 0.52) * 1.4);
          if (score > bestScore) {
            bestScore = score;
            bestR = r;
            bestG = g;
            bestB = b;
          }
        }
        const toHex = (n: number) => n.toString(16).padStart(2, '0');
        resolve(`#${toHex(bestR)}${toHex(bestG)}${toHex(bestB)}`);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
    img.src = imageUrl;
  });
}

export function resolveThemeMode(
  config: StrategyConfig | undefined,
  hassDarkMode: boolean,
  overrideMode?: 'auto' | 'dark' | 'light',
): ResolvedThemeMode {
  if (overrideMode === 'dark' || overrideMode === 'light') return overrideMode;
  const preset = (config?.hdp_config?.visual as { theme?: string } | undefined)?.theme || config?.visual?.theme;
  if (preset === 'dark') return 'dark';
  if (preset === 'light' || preset === 'warm' || preset === 'forest') return 'light';
  return hassDarkMode ? 'dark' : 'light';
}

export function resolveCardSkin(config?: StrategyConfig): CardSkinId {
  const raw = String((config?.hdp_config?.visual as { card_style?: string } | undefined)?.card_style || config?.visual?.card_style || 'glass');
  const allowed = new Set<CardSkinId>(['classic', 'glass', 'gradient', 'aurora', 'soft', 'neon', 'soft-data']);
  return allowed.has(raw as CardSkinId) ? (raw as CardSkinId) : 'glass';
}

export function resolveDensity(config?: StrategyConfig): DensityId {
  const raw = String((config?.hdp_config?.visual as { layout_density?: string } | undefined)?.layout_density || config?.visual?.layout_density || 'standard');
  if (raw === 'compact' || raw === 'spacious') return raw;
  return 'standard';
}

export function buildThemeInlineVars(
  mode: ResolvedThemeMode,
  config?: StrategyConfig,
): string {
  const visual = (config?.hdp_config?.visual || config?.visual || {}) as {
    theme?: string;
    card_style?: string;
    layout_density?: string;
    colors?: { primary?: string };
    border_radius?: number;
    wallpaper_blur?: number;
    wallpaper_scrim?: number;
  };
  const seed = visual.colors?.primary
    || (visual.theme === 'forest' ? '#10B981' : visual.theme === 'warm' ? '#D97736' : '#6366F1');
  const radius = Math.max(10, Math.min(28, Number(visual.border_radius) || 20));
  const palette = generatePalette(seed, mode);
  const density = resolveDensity(config);
  const gapPx = density === 'compact' ? 10 : density === 'spacious' ? 20 : 14;
  const blurPx = Number.isFinite(Number(visual.wallpaper_blur))
    ? Math.max(0, Math.min(40, Number(visual.wallpaper_blur)))
    : 28;
  const scrimAlpha = Number.isFinite(Number(visual.wallpaper_scrim))
    ? Math.max(0.25, Math.min(0.92, Number(visual.wallpaper_scrim)))
    : (mode === 'dark' ? 0.72 : 0.74);

  const primary = visual.colors?.primary
    || (visual.theme === 'forest' ? (mode === 'dark' ? '#34D399' : '#059669') : palette.primary || (mode === 'dark' ? '#6F8EFF' : '#3B5BFF'));
  const accent = palette.accent || (mode === 'dark' ? '#38BDF8' : '#0EA5E9');
  const skin = resolveCardSkin(config);

  const skinCardBgDark: Record<CardSkinId, string> = {
    glass: 'rgba(20, 25, 37, 0.72)',
    classic: 'rgba(22, 26, 36, 0.92)',
    aurora: `linear-gradient(145deg, color-mix(in srgb, ${primary} 14%, rgba(20, 25, 37, 0.80)), rgba(18, 22, 34, 0.76))`,
    gradient: `linear-gradient(160deg, rgba(32, 39, 58, 0.88), rgba(16, 20, 30, 0.88))`,
    soft: 'rgba(24, 29, 41, 0.86)',
    neon: 'rgba(11, 15, 25, 0.86)',
    'soft-data': 'rgba(18, 23, 33, 0.94)',
  };

  const skinCardBgLight: Record<CardSkinId, string> = {
    glass: 'rgba(255, 255, 255, 0.78)',
    classic: 'rgba(255, 255, 255, 0.96)',
    aurora: `linear-gradient(145deg, color-mix(in srgb, ${primary} 9%, rgba(255, 255, 255, 0.88)), rgba(255, 255, 255, 0.82))`,
    gradient: 'linear-gradient(160deg, rgba(255, 255, 255, 0.96), rgba(241, 245, 252, 0.90))',
    soft: 'rgba(247, 249, 253, 0.95)',
    neon: 'rgba(255, 255, 255, 0.92)',
    'soft-data': 'rgba(255, 255, 255, 0.98)',
  };

  const skinBorderDark = skin === 'neon'
    ? `color-mix(in srgb, ${primary} 55%, rgba(255, 255, 255, 0.12))`
    : 'rgba(255, 255, 255, 0.09)';
  const skinBorderLight = skin === 'neon'
    ? `color-mix(in srgb, ${primary} 48%, rgba(15, 23, 42, 0.08))`
    : 'rgba(15, 23, 42, 0.075)';
  const skinShadowDark = skin === 'neon'
    ? `0 0 24px color-mix(in srgb, ${primary} 22%, transparent), 0 12px 32px rgba(0, 0, 0, 0.36)`
    : skin === 'soft'
      ? '0 10px 26px rgba(0, 0, 0, 0.30), inset 0 1px 0 rgba(255, 255, 255, 0.08)'
      : '0 12px 32px rgba(0, 0, 0, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.06)';
  const skinShadowLight = skin === 'neon'
    ? `0 0 20px color-mix(in srgb, ${primary} 16%, transparent), 0 10px 28px rgba(15, 23, 42, 0.08)`
    : '0 10px 28px rgba(15, 23, 42, 0.07), inset 0 1px 0 rgba(255, 255, 255, 0.8)';

  if (mode === 'dark') {
    return [
      `--hdp-mode: dark`,
      `--hdp-primary: ${primary}`,
      `--hdp-accent: ${accent}`,
      `--hdp-radius: ${radius}px`,
      `--hdp-gap: ${gapPx}px`,
      `--hdp-bg-blur: ${blurPx}px`,
      `--hdp-bg: #090C12`,
      `--hdp-scrim: rgba(9, 12, 18, ${scrimAlpha.toFixed(2)})`,
      `--hdp-surface-sidebar: rgba(13, 17, 26, 0.82)`,
      `--hdp-surface-card: ${skinCardBgDark[skin]}`,
      `--hdp-surface-card-strong: rgba(24, 30, 44, 0.90)`,
      `--hdp-surface-tile: rgba(255, 255, 255, 0.055)`,
      `--hdp-surface-tile-hover: rgba(255, 255, 255, 0.095)`,
      `--hdp-border: ${skinBorderDark}`,
      `--hdp-border-strong: rgba(255, 255, 255, 0.16)`,
      `--hdp-border-specular: rgba(255, 255, 255, 0.14)`,
      `--hdp-text: #F8FAFC`,
      `--hdp-text-secondary: rgba(226, 232, 240, 0.78)`,
      `--hdp-text-muted: rgba(148, 163, 184, 0.78)`,
      `--hdp-shadow-card: ${skinShadowDark}`,
      `--hdp-shadow-hover: 0 18px 42px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.11)`,
      `--hdp-track: rgba(255, 255, 255, 0.09)`,
      `--hdp-amber: #FBBF24`,
      `--hdp-emerald: #34D399`,
      `--hdp-sky: #38BDF8`,
      `--hdp-rose: #FB7185`,
      `--hdp-violet: #A78BFA`,
    ].join(';');
  }

  return [
    `--hdp-mode: light`,
    `--hdp-primary: ${primary}`,
    `--hdp-accent: ${accent}`,
    `--hdp-radius: ${radius}px`,
    `--hdp-gap: ${gapPx}px`,
    `--hdp-bg-blur: ${blurPx}px`,
    `--hdp-bg: #EEF2F7`,
    `--hdp-scrim: rgba(240, 244, 250, ${scrimAlpha.toFixed(2)})`,
    `--hdp-surface-sidebar: rgba(255, 255, 255, 0.80)`,
    `--hdp-surface-card: ${skinCardBgLight[skin]}`,
    `--hdp-surface-card-strong: rgba(255, 255, 255, 0.95)`,
    `--hdp-surface-tile: rgba(15, 23, 42, 0.04)`,
    `--hdp-surface-tile-hover: rgba(15, 23, 42, 0.075)`,
    `--hdp-border: ${skinBorderLight}`,
    `--hdp-border-strong: rgba(15, 23, 42, 0.14)`,
    `--hdp-border-specular: rgba(255, 255, 255, 0.85)`,
    `--hdp-text: #0F172A`,
    `--hdp-text-secondary: rgba(15, 23, 42, 0.70)`,
    `--hdp-text-muted: rgba(71, 85, 105, 0.78)`,
    `--hdp-shadow-card: ${skinShadowLight}`,
    `--hdp-shadow-hover: 0 16px 38px rgba(15, 23, 42, 0.11), inset 0 1px 0 rgba(255, 255, 255, 0.95)`,
    `--hdp-track: rgba(15, 23, 42, 0.08)`,
    `--hdp-amber: #D97706`,
    `--hdp-emerald: #059669`,
    `--hdp-sky: #0284C7`,
    `--hdp-rose: #E11D48`,
    `--hdp-violet: #7C3AED`,
  ].join(';');
}

export const hdpSharedStyles = css`
  :host {
    box-sizing: border-box;
    font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', Inter, sans-serif;
    -webkit-font-smoothing: antialiased;
    color: var(--hdp-text, #F8FAFC);
    --hdp-ease: cubic-bezier(0.22, 1, 0.36, 1);
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }

  .card {
    position: relative;
    border-radius: var(--hdp-radius, 20px);
    background: var(--hdp-surface-card);
    border: 1px solid var(--hdp-border);
    box-shadow: var(--hdp-shadow-card);
    backdrop-filter: blur(22px) saturate(160%);
    -webkit-backdrop-filter: blur(22px) saturate(160%);
    transition: transform 0.28s var(--hdp-ease), box-shadow 0.28s var(--hdp-ease), border-color 0.22s ease;
  }

  .card:hover {
    border-color: var(--hdp-border-strong);
  }

  .tabular {
    font-variant-numeric: tabular-nums;
  }

  .section-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 14px;
  }

  .section-title {
    margin: 0;
    font-size: 13px;
    font-weight: 650;
    letter-spacing: 0.01em;
    color: var(--hdp-text-secondary);
    display: inline-flex;
    align-items: center;
    gap: 7px;
  }

  .icon-svg {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 18px;
    flex-shrink: 0;
  }

  .icon-svg svg {
    width: 100%;
    height: 100%;
    display: block;
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      transition-duration: 0.01ms !important;
      animation-duration: 0.01ms !important;
    }
  }
`;
