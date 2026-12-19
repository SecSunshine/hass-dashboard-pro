/**
 * Design Token System — HA Native Theme Integration (v4.0)
 *
 * Uses Home Assistant native theme CSS variables as primary values,
 * with sensible fallbacks for themes that don't define all tokens.
 *
 * v4.0 additions:
 *   - Sidebar tokens (--hdp-sidebar-bg, --hdp-sidebar-width)
 *   - Content padding token (--hdp-content-padding)
 *   - Primary glow for focus states (--hdp-primary-glow)
 *
 * html-card-pro conventions:
 *   - Hardcoded hex/RGB values are FORBIDDEN in card templates
 *   - Use native HA theme tokens: var(--primary-color), var(--primary-text-color), etc.
 *   - border-radius: 10px (html-pro-card spec)
 *   - All styles in <style> blocks, no inline styles
 *   - Min touch target: 44px × 44px
 *   - Animation: all 0.2s ease
 *   - Hover: translateY(-2px)
 *
 * Custom --hdp-* namespace maps to HA theme tokens with fallbacks,
 * ensuring cards look correct regardless of the active HA theme.
 */

import type { ResolvedTokens } from '../utils/visual-config';
import { sanitizeCardSkin } from '../utils/card-skin';
import { DENSITY_PRESETS, sanitizeLayoutDensity } from '../utils/bento-layout';

// ─── Spacing & Layout Constants ───────────────────────────────────────────

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};

export const SHAPE = {
  radius: 10,
  radius_sm: 6,
  radius_lg: 16,
  radius_pill: 999,
};

export const LAYOUT = {
  card_padding: 16,
  card_gap: 12,
  touch_target: 44,
};

// ─── Gradient System (custom, no HA equivalent) ──────────────────────────

export const GRADIENTS = {
  primary: 'linear-gradient(135deg, var(--hdp-primary) 0%, var(--hdp-info, #38BDF8) 100%)',
  warm: 'linear-gradient(135deg, var(--hdp-warning) 0%, #FB923C 100%)',
  cool: 'linear-gradient(135deg, #06B6D4 0%, var(--hdp-primary) 100%)',
  green: 'linear-gradient(135deg, var(--hdp-success) 0%, #16A34A 100%)',
};

// ─── CSS Injection for html-pro-card Templates ────────────────────────────

/**
 * Generates a <style> block that maps HA theme tokens to the --hdp-* namespace.
 * All card templates should call this function to inject consistent variables.
 *
 * When user overrides exist (from settings page localStorage), they take
 * precedence over HA theme tokens.
 */
export function generateDesignTokenCSS(tokens?: ResolvedTokens): string {
  const cardSkin = sanitizeCardSkin(tokens?.card_style);
  // User overrides from settings (if any)
  const primaryOverride = sanitizeCSSValue(tokens?.primary);
  const bgOverride = sanitizeCSSValue(tokens?.page_bg);
  const cardBgOverride = sanitizeCSSValue(tokens?.card_bg);
  const textOverride = sanitizeCSSValue(tokens?.text_primary);
  const textSecOverride = sanitizeCSSValue(tokens?.text_secondary);
  const textMutedOverride = sanitizeCSSValue(tokens?.text_muted);
  const borderOverride = sanitizeCSSValue(tokens?.border);
  const accentOverride = sanitizeCSSValue(tokens?.accent);
  const primaryLightOverride = sanitizeCSSValue(tokens?.primary_light);
  const gradientOverride = sanitizeCSSValue(tokens?.gradient_primary);

  // Palette-generated semantic colors (from seed color engine)
  const successOverride = sanitizeCSSValue(tokens?.success);
  const warningOverride = sanitizeCSSValue(tokens?.warning);
  const dangerOverride = sanitizeCSSValue(tokens?.danger);
  const infoOverride = sanitizeCSSValue(tokens?.info);
  const shadowCardOverride = sanitizeCSSValue(tokens?.shadow_card);
  const shadowElevatedOverride = sanitizeCSSValue(tokens?.shadow_elevated);

  // Layout density preset (compact | standard | spacious)
  const density = sanitizeLayoutDensity(tokens?.layout_density);
  const densityPreset = DENSITY_PRESETS[density];
  const radius = sanitizeCSSNumber(tokens?.border_radius, SHAPE.radius);
  const cardPadding = sanitizeCSSNumber(tokens?.card_padding, densityPreset.padding);
  const cardGap = sanitizeCSSNumber(tokens?.card_gap, densityPreset.gap);
  const fontFamily = sanitizeCSSValue(tokens?.font_family || 'inherit');

  // Build CSS: HA theme tokens with hardcoded fallbacks
  return /* css */ `
<style>
  :host, :root {
    /* ── Primary Colors (HA theme → fallback) ── */
    --hdp-primary: ${primaryOverride || 'var(--primary-color, #4F6EF7)'};
    --hdp-primary-light: ${primaryLightOverride || 'color-mix(in srgb, var(--hdp-primary) 13%, transparent)'};
    --hdp-accent: ${accentOverride || 'var(--accent-color, #7C6EF7)'};

    /* ── Surfaces ── */
    --hdp-bg: ${bgOverride || 'var(--lovelace-background, var(--primary-background-color, #F4F6FA))'};
    --hdp-card-bg: ${cardBgOverride || 'var(--ha-card-background, var(--card-background-color, #FFFFFF))'};
    --hdp-surface-card: var(--hdp-card-bg);
    --hdp-surface-muted: color-mix(in srgb, var(--hdp-card-bg) 82%, var(--hdp-bg));
    --hdp-surface-raised: color-mix(in srgb, var(--hdp-card-bg) 92%, var(--hdp-primary-light) 8%);
    --hdp-control-bg: color-mix(in srgb, var(--hdp-card-bg) 84%, transparent);
    --hdp-control-bg-hover: color-mix(in srgb, var(--hdp-card-bg) 72%, var(--hdp-primary-light) 28%);
    --hdp-modal-bg: color-mix(in srgb, var(--hdp-bg) 88%, var(--hdp-card-bg) 12%);
    --hdp-overlay-bg: color-mix(in srgb, var(--hdp-text) 42%, transparent);

    /* ── Text ── */
    --hdp-text: ${textOverride || 'var(--primary-text-color, #1A1D26)'};
    --hdp-text-secondary: ${textSecOverride || 'var(--secondary-text-color, #6B7280)'};
    --hdp-text-muted: ${textMutedOverride || 'var(--disabled-text-color, #9CA3AF)'};
    --hdp-text-inverse: var(--text-primary-color, #FFFFFF);

    /* ── Borders & Dividers ── */
    --hdp-border: ${borderOverride || 'var(--divider-color, color-mix(in srgb, var(--hdp-text) 9%, transparent))'};
    --hdp-divider: var(--divider-color, color-mix(in srgb, var(--hdp-text) 7%, transparent));

    /* ── Semantic Colors (palette-generated when seed active) ── */
    --hdp-success: ${successOverride || 'var(--success-color, #22C55E)'};
    --hdp-success-light: color-mix(in srgb, var(--hdp-success) 13%, transparent);
    --hdp-warning: ${warningOverride || 'var(--warning-color, #F59E0B)'};
    --hdp-warning-light: color-mix(in srgb, var(--hdp-warning) 13%, transparent);
    --hdp-danger: ${dangerOverride || 'var(--error-color, #EF4444)'};
    --hdp-danger-light: color-mix(in srgb, var(--hdp-danger) 13%, transparent);
    --hdp-info: ${infoOverride || 'var(--info-color, #3B82F6)'};
    --hdp-info-light: color-mix(in srgb, var(--hdp-info) 13%, transparent);

    /* ── Shadows (palette-generated when seed active; disabled when shadows=false) ── */
    --hdp-shadow-card: ${tokens?.shadows === false ? 'none' : (shadowCardOverride || 'var(--ha-card-box-shadow, 0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px -4px rgba(15, 23, 42, 0.06))')};
    --hdp-shadow-elevated: ${tokens?.shadows === false ? 'none' : (shadowElevatedOverride || '0 4px 12px rgba(15, 23, 42, 0.06), 0 18px 40px -8px rgba(15, 23, 42, 0.12)')};

    /* ── Gradients (palette-generated when seed active) ── */
    --hdp-gradient-primary: ${gradientOverride || 'linear-gradient(135deg, var(--hdp-primary) 0%, var(--hdp-info) 100%)'};
    --hdp-gradient-green: linear-gradient(135deg, var(--hdp-success) 0%, #16A34A 100%);

    /* ── Shape (html-pro-card spec: 10px) ── */
    --hdp-radius: ${radius}px;
    --hdp-radius-sm: ${SHAPE.radius_sm}px;
    --hdp-radius-lg: ${SHAPE.radius_lg}px;
    --hdp-radius-pill: ${SHAPE.radius_pill}px;

    /* ── Spacing ── */
    --hdp-card-padding: ${cardPadding}px;
    --hdp-card-gap: ${cardGap}px;

    /* ── Layout Density (compact | standard | spacious) ── */
    --hdp-density: ${density};
    --hdp-density-gap: ${densityPreset.gap}px;
    --hdp-density-padding: ${densityPreset.padding}px;
    --hdp-density-row-height: ${densityPreset.rowHeight}px;
    --hdp-density-entity-padding: ${densityPreset.entityPadding}px;

    /* ── Typography ── */
    --hdp-font: ${fontFamily};

    /* ── Motion ── */
    --hdp-motion-easing: cubic-bezier(0.22, 1, 0.36, 1);
    --hdp-transition: transform 0.22s var(--hdp-motion-easing), background-color 0.18s ease, border-color 0.18s ease, box-shadow 0.22s var(--hdp-motion-easing), color 0.18s ease;
    --hdp-motion-fast: 150ms;
    --hdp-motion-base: 240ms;
    /* Phase 6: Smooth mood transition duration */
    --hdp-mood-transition: 0.7s ease;

    /* ── v4.0: Sidebar & Layout ── */
    --hdp-sidebar-bg: var(--ha-card-background, var(--card-background-color, #FFFFFF));
    --hdp-sidebar-width: 256px;
    --hdp-content-padding: ${cardPadding}px;

    /* ── v4.0: Focus & Interaction ── */
    --hdp-primary-glow: color-mix(in srgb, var(--hdp-primary) 20%, transparent);

/* ── Card Skin (classic | glass | gradient | aurora | soft | neon | soft-data) ── */
    --hdp-card-skin: ${cardSkin};
  }

  /* ── Card Skin Classes (compound selectors for specificity) ── */
  .hdp-card {
    border-radius: var(--hdp-radius);
    padding: var(--hdp-card-padding);
    transition: transform 0.2s ease, background var(--hdp-mood-transition), color var(--hdp-mood-transition), border-color var(--hdp-mood-transition), box-shadow var(--hdp-mood-transition);
    overflow: hidden;
  }

  /* Phase 6: Smooth mood transition on root container */
  .hdp-root {
    transition: background var(--hdp-mood-transition), color var(--hdp-mood-transition);
  }

  .hdp-card.hdp-card--classic {
    background: var(--hdp-card-bg);
    border: 1px solid var(--hdp-border);
    box-shadow: inset 0 1px 0 color-mix(in srgb, var(--hdp-text-inverse) 42%, transparent), var(--hdp-shadow-card);
  }
  .hdp-card.hdp-card--classic:hover {
    transform: translateY(-2px);
    box-shadow: inset 0 1px 0 color-mix(in srgb, var(--hdp-text-inverse) 50%, transparent), var(--hdp-shadow-elevated);
  }

  .hdp-card.hdp-card--glass {
    background: color-mix(in srgb, var(--hdp-card-bg) 68%, transparent);
    backdrop-filter: blur(22px) saturate(180%);
    -webkit-backdrop-filter: blur(22px) saturate(180%);
    border: 1px solid color-mix(in srgb, var(--hdp-text) 11%, transparent);
    box-shadow: inset 0 1px 0 color-mix(in srgb, var(--hdp-text) 14%, transparent), 0 12px 36px rgba(0, 0, 0, 0.12);
  }
  .hdp-card.hdp-card--glass:hover {
    transform: translateY(-2px);
    border-color: color-mix(in srgb, var(--hdp-primary) 28%, color-mix(in srgb, var(--hdp-text) 14%, transparent));
    box-shadow: inset 0 1px 0 color-mix(in srgb, var(--hdp-text) 18%, transparent), 0 16px 44px rgba(0, 0, 0, 0.16);
  }

  .hdp-card.hdp-card--gradient {
    background: linear-gradient(145deg,
      color-mix(in srgb, var(--hdp-card-bg) 85%, var(--hdp-primary) 15%) 0%,
      var(--hdp-card-bg) 100%);
    border: 1px solid color-mix(in srgb, var(--hdp-primary) 12%, transparent);
    box-shadow: 0 4px 24px color-mix(in srgb, var(--hdp-primary) 6%, transparent);
  }
  .hdp-card.hdp-card--gradient:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 32px color-mix(in srgb, var(--hdp-primary) 12%, transparent);
  }

  .hdp-card.hdp-card--aurora {
    background: var(--hdp-card-bg);
    position: relative;
    border: 1px solid color-mix(in srgb, var(--hdp-accent) 20%, transparent);
    box-shadow:
      0 0 0 1px color-mix(in srgb, var(--hdp-primary) 5%, transparent),
      0 4px 24px color-mix(in srgb, var(--hdp-primary) 12%, transparent);
  }
  .hdp-card.hdp-card--aurora::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: radial-gradient(circle at top left,
      color-mix(in srgb, var(--hdp-primary) 15%, transparent),
      transparent 60%);
    pointer-events: none;
  }
  .hdp-card.hdp-card--aurora:hover {
    transform: translateY(-2px);
    box-shadow:
      0 0 0 1px color-mix(in srgb, var(--hdp-primary) 8%, transparent),
      0 8px 32px color-mix(in srgb, var(--hdp-primary) 18%, transparent);
  }
  .hdp-card.hdp-card--aurora:hover::before {
    background: radial-gradient(circle at top left,
      color-mix(in srgb, var(--hdp-primary) 22%, transparent),
      transparent 70%);
  }

  .hdp-card.hdp-card--soft {
    background: var(--hdp-bg);
    border: none;
    box-shadow:
      6px 6px 12px color-mix(in srgb, var(--hdp-text) 6%, transparent),
      -6px -6px 12px color-mix(in srgb, var(--hdp-card-bg) 80%, var(--hdp-bg));
  }
  .hdp-card.hdp-card--soft:hover {
    transform: translateY(-2px);
    box-shadow:
      8px 8px 16px color-mix(in srgb, var(--hdp-text) 8%, transparent),
      -8px -8px 16px color-mix(in srgb, var(--hdp-card-bg) 80%, var(--hdp-bg));
  }

  .hdp-card.hdp-card--soft-data {
    background: linear-gradient(145deg,
      color-mix(in srgb, var(--hdp-card-bg) 96%, var(--hdp-primary) 4%),
      color-mix(in srgb, var(--hdp-card-bg) 90%, var(--hdp-primary) 10%));
    border: 1px solid color-mix(in srgb, var(--hdp-primary) 14%, var(--hdp-border));
    box-shadow: 0 14px 34px -6px color-mix(in srgb, var(--hdp-primary) 12%, transparent), var(--hdp-shadow-card);
  }
  .hdp-card.hdp-card--soft-data:hover {
    transform: translateY(-2px);
    box-shadow: 0 20px 44px -6px color-mix(in srgb, var(--hdp-primary) 18%, transparent), var(--hdp-shadow-elevated);
  }
  .hdp-card.hdp-card--soft-data .dvc-ico,
  .hdp-card.hdp-card--soft-data .ec-ico,
  .hdp-card.hdp-card--soft-data .env-icon,
  .hdp-card.hdp-card--soft-data .sum-icon {
    border-radius: 14px;
  }

  .hdp-card.hdp-card--neon {
    background: var(--hdp-card-bg);
    border: 1px solid color-mix(in srgb, var(--hdp-primary) 65%, var(--hdp-border));
    box-shadow:
      0 0 12px color-mix(in srgb, var(--hdp-primary) 22%, transparent),
      inset 0 0 8px color-mix(in srgb, var(--hdp-primary) 6%, transparent);
  }
  .hdp-card.hdp-card--neon:hover {
    transform: translateY(-2px);
    box-shadow:
      0 0 20px color-mix(in srgb, var(--hdp-primary) 34%, transparent),
      inset 0 0 12px color-mix(in srgb, var(--hdp-primary) 10%, transparent);
  }
</style>`;
}

// CSS values can originate from imported or locally persisted configuration.
// Strip syntax delimiters before interpolating them into the style block.
function sanitizeCSSValue(value: unknown): string {
  if (typeof value !== 'string' && typeof value !== 'number') return '';
  const cleaned = String(value).replace(/[<>{};\u0000-\u001F\u007F]/g, '');
  if (/(?:url|image-set|expression)\s*\(/i.test(cleaned)) return '';
  return cleaned;
}

function sanitizeCSSNumber(value: unknown, fallback: number): string {
  return typeof value === 'number' && Number.isFinite(value)
    ? String(value)
    : String(fallback);
}
