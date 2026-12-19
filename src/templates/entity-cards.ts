/**
 * Domain-Specific Entity Cards (v1.0)
 *
 * Replaces the one-size-fits-all toggle card for complex device types:
 *   - Climate: temperature display, target temp controls, HVAC mode selector, fan mode
 *   - Cover: position bar, open/stop/close controls
 *   - Lock: lock/unlock action button
 *   - Media player: volume slider, playback controls
 *   - Vacuum: status display, action buttons
 *
 * All cards use data-no-toggle to prevent the default document-level toggle handler.
 * Interactive elements have their own onclick handlers calling hdp* service functions.
 */

import type { Hass, HassEntity, EntityInfo } from '../types';
import { escapeAttribute, escapeHTML, escapeURLAttribute } from '../utils/html';
import { cardSkinClass } from '../utils/card-skin';
import { formatTemperatureCelsius, normalizeTemperatureToCelsius, shouldConvertFahrenheitToCelsius } from '../utils/temperature';

// ─── CSS (shared, injected by views) ─────────────────────────────────────────

export function getDomainCardCSS(): string {
  return `
  /* ── Base card (self-contained, matches dvc/ec styles) ── */
  .dvc {
    background: var(--hdp-surface-raised, var(--hdp-surface-card, var(--hdp-card-bg)));
    border-radius: var(--hdp-radius);
    padding: var(--hdp-density-entity-padding, 14px);
    border: 1px solid var(--hdp-border);
    box-shadow: var(--hdp-shadow-card);
    transition: all 0.2s ease;
    position: relative;
    overflow: hidden;
    cursor: pointer;
    min-width: 0;
    min-height: 88px;
    display: flex;
    align-items: center;
  }
  .dvc:hover {
    transform: translateY(-2px);
    box-shadow: var(--hdp-shadow-elevated);
  }
  .dvc--on { border-color: var(--hdp-primary); }
  .dvc[data-no-toggle] {
    cursor: default;
  }
  .dvc.dc-control-card {
    display: block;
    min-height: 0;
  }
  .dvc button {
    appearance: none;
    font: inherit;
  }
  .dc-climate-temp-btn:focus-visible,
  .dc-climate-mode:focus-visible,
  .dc-climate-fan-btn:focus-visible,
  .dc-fan-power:focus-visible,
  .dc-fan-preset:focus-visible,
  .dc-cover-btn:focus-visible,
  .dc-cover-slider:focus-visible,
  .dc-lock-btn:focus-visible,
  .dc-media-btn:focus-visible,
  .dc-media-vol-slider:focus-visible,
  .dc-vacuum-btn:focus-visible {
    outline: 2px solid var(--hdp-primary);
    outline-offset: 2px;
  }
  .dvc-bar {
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 3px;
    background: var(--hdp-gradient-primary);
    opacity: 0;
    transition: opacity 0.2s ease;
  }
  .dvc--on .dvc-bar { opacity: 1; }
  .dvc-row {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
    width: 100%;
  }
  .dvc-ico {
    width: 38px; height: 38px;
    border-radius: var(--hdp-radius-sm);
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
    transition: background 0.2s ease;
  }
  .dvc-ico svg { width: 19px; height: 19px; }
  .dvc-ico--off { background: var(--hdp-divider); color: var(--hdp-text-muted); }
  .dvc-ico--on { background: var(--hdp-primary-light); color: var(--hdp-primary); }
  .dvc-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .dvc-name {
    font: inherit;
    font-size: 13px;
    font-weight: 600;
    color: var(--hdp-text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .dvc-state {
    font: inherit;
    font-size: 12px;
    color: var(--hdp-text-secondary);
    display: flex;
    align-items: center;
    gap: 4px;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .dvc-dot {
    width: 6px; height: 6px;
    border-radius: 50%;
    flex-shrink: 0;
  }
  .dvc-dot--on { background: var(--hdp-success); }
  .dvc-dot--off { background: var(--hdp-text-muted); }

  /* ── Control Card Language ── */
  .dc-control-card {
    padding: 16px;
    background: var(--hdp-surface-card, var(--hdp-card-bg));
    border-color: color-mix(in srgb, var(--hdp-primary) 14%, var(--hdp-border));
  }
  .dc-control-card:hover {
    transform: translateY(-1px);
  }
  .dc-control-head {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 14px;
    min-width: 0;
  }
  .dc-control-chip {
    margin-left: auto;
    flex: 0 0 auto;
    min-width: 72px;
    max-width: 38%;
    padding: 8px 10px;
    border-radius: var(--hdp-radius);
    border: 1px solid var(--hdp-border);
    background: var(--hdp-surface-muted, color-mix(in srgb, var(--hdp-card-bg) 78%, transparent));
    text-align: right;
    box-shadow: inset 0 1px 0 color-mix(in srgb, var(--hdp-surface-card) 72%, transparent);
  }
  .dc-control-chip-value {
    font: inherit;
    font-size: 22px;
    font-weight: 700;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
    line-height: 1.05;
    color: var(--hdp-primary);
    overflow-wrap: anywhere;
  }
  .dc-more-btn {
    appearance: none;
    flex: 0 0 auto;
    width: 28px;
    height: 28px;
    padding: 0;
    border-radius: 999px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--hdp-text-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 15px;
    line-height: 1;
    cursor: pointer;
    transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease;
  }
  .dc-more-btn:hover {
    background: var(--hdp-control-bg-hover, var(--hdp-primary-light));
    color: var(--hdp-primary);
    border-color: var(--hdp-border);
  }
  .dc-more-btn:focus-visible {
    outline: 2px solid var(--hdp-primary);
    outline-offset: 2px;
  }
  .dc-control-chip-label {
    margin-top: 2px;
    font: inherit;
    font-size: 11px;
    line-height: 1.2;
    color: var(--hdp-text-muted);
  }
  .dc-control-section {
    display: grid;
    gap: 8px;
    padding: 11px;
    border-radius: var(--hdp-radius);
    border: 1px solid color-mix(in srgb, var(--hdp-border) 72%, transparent);
    background: var(--hdp-surface-muted, color-mix(in srgb, var(--hdp-card-bg) 76%, transparent));
  }
  .dc-control-section + .dc-control-section,
  .dc-control-section + .dc-cover-actions,
  .dc-climate-modes + .dc-climate-fan {
    margin-top: 10px;
  }
  .dc-control-section-label {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-width: 0;
    font: inherit;
    font-size: 11px;
    font-weight: 800;
    color: var(--hdp-text-muted);
  }

  /* ── Climate Card ── */
  .dc-climate {
    border-color: color-mix(in srgb, var(--hdp-info, #3B82F6) 18%, var(--hdp-border));
  }
  .dc-climate-current {
    --hdp-primary: var(--hdp-info, #3B82F6);
  }
  .dc-climate-current-val {
    color: var(--hdp-info, #3B82F6);
  }
  .dc-climate-current-label {
    color: var(--hdp-text-muted);
  }
  .dc-climate-target-row {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }
  .dc-climate-temp-btn {
    appearance: none;
    width: 42px;
    height: 42px;
    border-radius: var(--hdp-radius-pill, 999px);
    border: 1px solid var(--hdp-border);
    background: var(--hdp-surface-card, var(--hdp-card-bg));
    color: var(--hdp-text);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    font: inherit;
    font-size: 20px;
    font-weight: 700;
    flex-shrink: 0;
    transition: all 0.15s ease;
    user-select: none;
    box-shadow: var(--hdp-shadow-card);
  }
  .dc-climate-temp-btn:hover {
    background: var(--hdp-control-bg-hover, var(--hdp-primary-light, rgba(79,110,247,0.1)));
    border-color: var(--hdp-primary);
    color: var(--hdp-primary);
    transform: translateY(-1px);
  }
  .dc-climate-temp-btn:active {
    transform: scale(0.92);
  }
  .dc-climate-target-val {
    font: inherit;
    font-size: 26px;
    font-weight: 700;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
    color: var(--hdp-text);
    text-align: center;
    flex: 1 1 96px;
    min-width: 96px;
    white-space: nowrap;
    overflow-wrap: normal;
    padding: 4px 10px;
    border-radius: var(--hdp-radius);
    background: var(--hdp-surface-card, var(--hdp-card-bg));
    border: 1px solid var(--hdp-border);
  }
  .dc-climate-modes {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(64px, 1fr));
    gap: 6px;
  }
  .dc-climate-mode {
    appearance: none;
    justify-content: center;
    padding: 8px 10px;
    border-radius: var(--hdp-radius);
    border: 1px solid var(--hdp-border);
    background: var(--hdp-control-bg, color-mix(in srgb, var(--hdp-card-bg) 84%, transparent));
    color: var(--hdp-text-secondary);
    font: inherit;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
    min-height: 36px;
    display: flex;
    align-items: center;
    gap: 4px;
    text-align: center;
  }
  .dc-climate-mode:hover {
    background: var(--hdp-control-bg-hover, var(--hdp-primary-light, rgba(79,110,247,0.1)));
    border-color: var(--hdp-info, #3B82F6);
    color: var(--hdp-info, #3B82F6);
  }
  .dc-climate-mode--active {
    background: var(--hdp-info, #3B82F6);
    border-color: var(--hdp-info, #3B82F6);
    color: var(--hdp-text-inverse, var(--primary-background-color, Canvas));
  }
  .dc-climate-mode--active:hover {
    color: var(--hdp-text-inverse, var(--primary-background-color, Canvas));
  }
  .dc-climate-fan {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    padding-top: 0;
  }
  .dc-climate-fan-label {
    font: inherit;
    font-size: 11px;
    color: var(--hdp-text-muted);
    font-weight: 600;
    flex: 0 0 auto;
    margin-right: 2px;
  }
  .dc-climate-fan-btn {
    appearance: none;
    padding: 6px 10px;
    border-radius: var(--hdp-radius-sm);
    border: 1px solid var(--hdp-border);
    background: var(--hdp-control-bg, color-mix(in srgb, var(--hdp-card-bg) 84%, transparent));
    color: var(--hdp-text-secondary);
    font: inherit;
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
    min-height: 32px;
    text-align: center;
  }
  .dc-climate-fan-btn:hover {
    background: var(--hdp-control-bg-hover, var(--hdp-primary-light, rgba(79,110,247,0.1)));
    border-color: var(--hdp-primary);
    color: var(--hdp-primary);
  }
  .dc-climate-fan-btn--active {
    background: var(--hdp-primary);
    border-color: var(--hdp-primary);
    color: var(--hdp-text-inverse, var(--primary-background-color, Canvas));
  }
  .dc-climate-fan-btn--active:hover {
    color: var(--hdp-text-inverse, var(--primary-background-color, Canvas));
  }

  /* ── Fan Card ── */
  .dc-fan {
    border-color: color-mix(in srgb, var(--hdp-success) 22%, var(--hdp-border));
  }
  .dc-fan .dc-control-chip-value { color: var(--hdp-success); }
  .dc-fan-power {
    appearance: none;
    width: 100%;
    min-height: 40px;
    border: 1px solid var(--hdp-border);
    border-radius: var(--hdp-radius-sm, 8px);
    background: var(--hdp-control-bg, var(--hdp-card-bg));
    color: var(--hdp-text);
    font: inherit;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    transition: background 0.16s ease, border-color 0.16s ease, color 0.16s ease, transform 0.14s ease, filter 0.16s ease;
  }
  .dc-fan-power:hover {
    border-color: var(--hdp-primary);
    background: var(--hdp-control-bg-hover, var(--hdp-primary-light));
    color: var(--hdp-primary);
  }
  .dc-fan-power:active { transform: scale(0.98); }
  .dc-fan-power--on {
    background: var(--hdp-success);
    border-color: var(--hdp-success);
    color: var(--hdp-text-inverse, Canvas);
  }
  .dc-fan-power--on:hover {
    background: var(--hdp-success);
    border-color: var(--hdp-success);
    color: var(--hdp-text-inverse, Canvas);
    filter: brightness(1.06);
  }
  .dc-fan-presets {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(68px, 1fr));
    gap: 6px;
  }
  .dc-fan-preset {
    appearance: none;
    min-height: 34px;
    padding: 6px 8px;
    border: 1px solid var(--hdp-border);
    border-radius: var(--hdp-radius-sm, 8px);
    background: var(--hdp-control-bg, var(--hdp-card-bg));
    color: var(--hdp-text-secondary);
    font: inherit;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.16s ease, border-color 0.16s ease, color 0.16s ease, transform 0.14s ease;
  }
  .dc-fan-preset:hover {
    border-color: var(--hdp-primary);
    background: var(--hdp-control-bg-hover, var(--hdp-primary-light));
    color: var(--hdp-primary);
  }
  .dc-fan-preset:active { transform: scale(0.96); }
  .dc-fan-preset--active {
    border-color: var(--hdp-success);
    background: var(--hdp-success-light);
    color: var(--hdp-success);
  }

  /* ── Press Button Card ── */
  .dc-button-card {
    border-color: color-mix(in srgb, var(--hdp-accent, var(--hdp-primary)) 22%, var(--hdp-border));
  }
  .dc-button-press {
    appearance: none;
    width: 100%;
    min-height: 42px;
    border: 1px solid var(--hdp-primary);
    border-radius: var(--hdp-radius-sm, 8px);
    background: var(--hdp-primary);
    color: var(--hdp-text-inverse, Canvas);
    font: inherit;
    font-size: 13px;
    font-weight: 800;
    cursor: pointer;
    transition: transform 0.15s ease, filter 0.15s ease;
  }
  .dc-button-press:hover { filter: brightness(1.06); }
  .dc-button-press:active { transform: scale(0.98); }
  .dc-button-press:focus-visible {
    outline: 2px solid var(--hdp-primary);
    outline-offset: 2px;
  }

  /* ── Cover Card ── */
  .dc-cover {
    border-color: color-mix(in srgb, var(--hdp-accent, #7c6ef7) 18%, var(--hdp-border));
    background: var(--hdp-surface-card, var(--hdp-card-bg));
  }
  .dc-cover-bar-wrap {
    background: color-mix(in srgb, var(--hdp-divider, color-mix(in srgb, var(--hdp-text, CanvasText) 6%, transparent)) 80%, transparent);
    border-radius: var(--hdp-radius-pill, 20px);
    height: 10px;
    overflow: hidden;
    position: relative;
  }
  .dc-cover-bar-fill {
    height: 100%;
    background: var(--hdp-gradient-primary);
    border-radius: var(--hdp-radius-pill, 20px);
    transition: width 0.3s ease;
  }
  .dc-cover-slider {
    width: 100%;
    min-width: 0;
    -webkit-appearance: none;
    appearance: none;
    height: 8px;
    border-radius: var(--hdp-radius-pill, 999px);
    background: var(--hdp-control-bg, color-mix(in srgb, var(--hdp-card-bg) 84%, transparent));
    accent-color: var(--hdp-primary);
    cursor: pointer;
    outline: none;
  }
  .dc-cover-slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: var(--hdp-primary);
    border: 2px solid var(--hdp-surface-card, var(--hdp-card-bg));
    box-shadow: var(--hdp-shadow-card, 0 1px 4px color-mix(in srgb, var(--hdp-text, CanvasText) 20%, transparent));
  }
  .dc-cover-slider::-moz-range-thumb {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: var(--hdp-primary);
    border: 2px solid var(--hdp-surface-card, var(--hdp-card-bg));
    box-shadow: var(--hdp-shadow-card, 0 1px 4px color-mix(in srgb, var(--hdp-text, CanvasText) 20%, transparent));
  }
  .dc-cover-visual {
    position: relative;
    min-height: 74px;
    border-radius: var(--hdp-radius);
    overflow: hidden;
    border: 1px solid var(--hdp-border);
    background:
      repeating-linear-gradient(90deg, color-mix(in srgb, var(--hdp-primary-light) 42%, transparent) 0 12px, transparent 12px 24px),
      var(--hdp-surface-muted, color-mix(in srgb, var(--hdp-card-bg) 80%, var(--hdp-primary-light, rgba(79,110,247,0.1))));
  }
  .dc-cover-visual::after {
    content: '';
    position: absolute;
    inset: 10px;
    border-radius: 10px;
    border: 1px solid color-mix(in srgb, var(--hdp-primary) 18%, transparent);
    pointer-events: none;
  }
  .dc-cover-curtain {
    position: absolute;
    inset: 0 auto 0 0;
    min-width: 14px;
    background:
      linear-gradient(90deg, color-mix(in srgb, var(--hdp-surface-card) 26%, transparent), transparent),
      var(--hdp-gradient-primary);
    opacity: 0.88;
  }
  .dc-cover-percent {
    position: absolute;
    right: 12px;
    bottom: 10px;
    padding: 4px 9px;
    border-radius: 999px;
    background: var(--hdp-surface-card, color-mix(in srgb, var(--hdp-card-bg) 82%, transparent));
    color: var(--hdp-text);
    border: 1px solid var(--hdp-border);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    font: inherit;
    font-size: 12px;
    font-weight: 850;
  }
  .dc-cover-actions {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
    margin-top: 10px;
    min-width: 0;
  }
  .dc-cover-btn {
    padding: 9px 8px;
    border-radius: var(--hdp-radius);
    border: 1px solid var(--hdp-border);
    background: var(--hdp-control-bg, color-mix(in srgb, var(--hdp-card-bg) 84%, transparent));
    color: var(--hdp-text-secondary);
    font: inherit;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
    min-height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
  }
  .dc-cover-btn:hover {
    background: var(--hdp-control-bg-hover, var(--hdp-primary-light, rgba(79,110,247,0.1)));
    border-color: var(--hdp-primary);
    color: var(--hdp-primary);
  }
  .dc-cover-btn:active {
    transform: scale(0.96);
  }
  .dc-cover-btn--primary {
    border-color: color-mix(in srgb, var(--hdp-primary) 28%, var(--hdp-border));
    color: var(--hdp-primary);
  }
  .dc-cover-btn--stop {
    border-color: color-mix(in srgb, var(--hdp-warning, #F59E0B) 26%, var(--hdp-border));
    color: var(--hdp-warning, #F59E0B);
  }
  .dc-cover-btn svg {
    width: 14px;
    height: 14px;
  }
  @media (max-width: 420px) {
    .dc-control-head {
      align-items: flex-start;
    }
    .dc-control-chip {
      min-width: 64px;
      max-width: 34%;
    }
    .dc-climate-target-val {
      font-size: 24px;
    }
    .dc-cover-actions {
      grid-template-columns: 1fr;
    }
  }

  /* ── Lock Card ── */
  .dc-lock-action {
    flex-shrink: 0;
  }
  .dc-lock-btn {
    padding: 8px 18px;
    border-radius: var(--hdp-radius-sm, 8px);
    font: inherit;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.15s ease;
    min-height: 40px;
    border: 1px solid transparent;
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .dc-lock-btn--locked {
    background: var(--hdp-success, #16A34A);
    color: var(--hdp-text-inverse, var(--primary-background-color, Canvas));
  }
  .dc-lock-btn--locked:hover {
    filter: brightness(1.08);
    transform: translateY(-1px);
  }
  .dc-lock-btn--unlocked {
    background: var(--hdp-danger, #EF4444);
    color: var(--hdp-text-inverse, var(--primary-background-color, Canvas));
  }
  .dc-lock-btn--unlocked:hover {
    filter: brightness(1.08);
    transform: translateY(-1px);
  }
  .dc-lock-btn svg {
    width: 16px;
    height: 16px;
  }

  /* ── Media Player Card ── */
  .dc-media {
    grid-column: 1 / -1;
    display: block;
    width: 100%;
    min-height: 144px;
    box-sizing: border-box;
  }
  .dc-media-volume {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 8px 0;
  }
  .dc-media-vol-icon {
    flex-shrink: 0;
    color: var(--hdp-text-muted);
  }
  .dc-media-vol-icon svg { width: 16px; height: 16px; }
  .dc-media-vol-slider {
    flex: 1;
    min-width: 0;
    -webkit-appearance: none;
    appearance: none;
    height: 6px;
    border-radius: 3px;
    background: var(--hdp-divider, color-mix(in srgb, var(--hdp-text, CanvasText) 8%, transparent));
    outline: none;
    cursor: pointer;
  }
  .dc-media-vol-slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: var(--hdp-primary);
    cursor: pointer;
    border: 2px solid var(--hdp-surface-card, var(--hdp-card-bg));
    box-shadow: var(--hdp-shadow-card, 0 1px 4px color-mix(in srgb, var(--hdp-text, CanvasText) 20%, transparent));
  }
  .dc-media-vol-slider::-moz-range-thumb {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: var(--hdp-primary);
    cursor: pointer;
    border: 2px solid var(--hdp-surface-card, var(--hdp-card-bg));
    box-shadow: var(--hdp-shadow-card, 0 1px 4px color-mix(in srgb, var(--hdp-text, CanvasText) 20%, transparent));
  }
  .dc-media-vol-val {
    font: inherit;
    font-size: 12px;
    font-weight: 700;
    color: var(--hdp-text-secondary);
    min-width: 32px;
    text-align: right;
    flex-shrink: 0;
  }
  .dc-media-controls {
    display: flex;
    gap: 6px;
    margin-top: 8px;
    min-width: 0;
  }
  .dc-media-btn {
    flex: 1;
    padding: 8px;
    border-radius: var(--hdp-radius-sm, 8px);
    border: 1px solid var(--hdp-border);
    background: var(--hdp-control-bg, var(--hdp-card-bg));
    color: var(--hdp-text);
    font: inherit;
    cursor: pointer;
    transition: all 0.15s ease;
    min-height: 38px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .dc-media-btn:hover {
    border-color: var(--hdp-primary);
    background: var(--hdp-control-bg-hover, var(--hdp-primary-light, rgba(79,110,247,0.1)));
    color: var(--hdp-primary);
  }
  .dc-media-btn:active {
    transform: scale(0.94);
  }
  .dc-media-btn svg { width: 18px; height: 18px; }
  .dc-media-btn--play {
    background: var(--hdp-primary);
    border-color: var(--hdp-primary);
    color: var(--hdp-text-inverse, var(--primary-background-color, Canvas));
  }
  .dc-media-btn--play:hover {
    color: var(--hdp-text-inverse, var(--primary-background-color, Canvas));
    filter: brightness(1.08);
  }

  /* ── Vacuum Card ── */
  .dc-vacuum-actions {
    display: flex;
    gap: 6px;
    margin-top: 8px;
  }
  .dc-vacuum-btn {
    flex: 1;
    padding: 8px;
    border-radius: var(--hdp-radius-sm, 8px);
    border: 1px solid var(--hdp-border);
    background: var(--hdp-control-bg, var(--hdp-card-bg));
    color: var(--hdp-text-secondary);
    font: inherit;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
    min-height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
  }
  .dc-vacuum-btn:hover {
    border-color: var(--hdp-primary);
    background: var(--hdp-control-bg-hover, var(--hdp-primary-light, rgba(79,110,247,0.1)));
    color: var(--hdp-primary);
  }
  .dc-vacuum-btn:active {
    transform: scale(0.96);
  }
  .dc-vacuum-btn svg { width: 14px; height: 14px; }

  /* -- Number / Select controls -- */
  .dc-value-card {
    border-color: color-mix(in srgb, var(--hdp-primary) 18%, var(--hdp-border));
  }
  .dc-number-range {
    width: 100%;
    -webkit-appearance: none;
    appearance: none;
    height: 8px;
    border-radius: var(--hdp-radius-pill, 999px);
    background: var(--hdp-divider, color-mix(in srgb, var(--hdp-text, CanvasText) 12%, transparent));
    accent-color: var(--hdp-primary);
    cursor: pointer;
    outline: none;
  }
  .dc-number-range::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: var(--hdp-primary);
    border: 2px solid var(--hdp-surface-card, var(--hdp-card-bg));
    box-shadow: var(--hdp-shadow-card, 0 1px 4px color-mix(in srgb, var(--hdp-text, CanvasText) 20%, transparent));
    cursor: pointer;
    transition: transform 0.14s ease;
  }
  .dc-number-range::-webkit-slider-thumb:hover { transform: scale(1.12); }
  .dc-number-range::-moz-range-thumb {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: var(--hdp-primary);
    border: 2px solid var(--hdp-surface-card, var(--hdp-card-bg));
    box-shadow: var(--hdp-shadow-card, 0 1px 4px color-mix(in srgb, var(--hdp-text, CanvasText) 20%, transparent));
    cursor: pointer;
  }
  .dc-light-ct {
    background: linear-gradient(90deg, #f59e0b 0%, #fde68a 48%, #bae6fd 100%);
  }
  .dc-number-limits {
    display: flex;
    justify-content: space-between;
    font: inherit;
    font-size: 11px;
    font-variant-numeric: tabular-nums;
    color: var(--hdp-text-muted);
  }
  .dc-select-control {
    width: 100%;
    min-height: 42px;
    padding: 0 34px 0 12px;
    border: 1px solid var(--hdp-border);
    border-radius: var(--hdp-radius-sm, 8px);
    background: var(--hdp-surface-card, var(--hdp-card-bg));
    color: var(--hdp-text);
    font: inherit;
    font-size: 14px;
    cursor: pointer;
  }
  .dc-text-input {
    width: 100%;
    min-height: 42px;
    padding: 0 12px;
    border: 1px solid var(--hdp-border);
    border-radius: var(--hdp-radius-sm, 8px);
    background: var(--hdp-surface-card, var(--hdp-card-bg));
    color: var(--hdp-text);
    font: inherit;
    font-size: 14px;
  }
  .dc-number-range:focus-visible,
  .dc-select-control:focus-visible,
  .dc-text-input:focus-visible {
    outline: 2px solid var(--hdp-primary);
    outline-offset: 2px;
  }
  .dc-light-swatches {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .dc-light-swatch {
    width: 28px;
    height: 28px;
    border-radius: 999px;
    border: 2px solid var(--hdp-surface-card, var(--hdp-card-bg));
    box-shadow: 0 0 0 1px var(--hdp-border);
    cursor: pointer;
    transition: transform 0.15s ease, box-shadow 0.15s ease;
  }
  .dc-light-swatch:hover {
    transform: scale(1.1);
  }
  .dc-light-swatch--active {
    box-shadow: 0 0 0 2px var(--hdp-primary);
  }
  .dc-camera-frame {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;
    border-radius: var(--hdp-radius-sm, 8px);
    overflow: hidden;
    background: var(--hdp-surface-muted, var(--hdp-bg));
    border: 1px solid var(--hdp-border);
  }
  .dc-camera-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .dc-camera-badge {
    position: absolute;
    top: 8px;
    right: 8px;
    padding: 3px 8px;
    border-radius: var(--hdp-radius-pill, 999px);
    background: color-mix(in srgb, var(--hdp-card-bg) 85%, transparent);
    color: var(--hdp-text);
    font-size: 11px;
    font-weight: 700;
    backdrop-filter: blur(6px);
  }
  .dc-action-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .dc-action-grid .dc-vacuum-btn {
    flex: 1 1 72px;
  }
  `;
}

// ─── Mode/Fan Label Maps ─────────────────────────────────────────────────────

const HVAC_MODE_LABELS: Record<string, string> = {
  off: '关闭',
  heat: '制热',
  cool: '制冷',
  auto: '自动',
  dry: '除湿',
  fan_only: '送风',
  unavailable: '不可用',
  unknown: '未知',
};

const FAN_MODE_LABELS: Record<string, string> = {
  auto: '自动',
  low: '低速',
  medium: '中速',
  high: '高速',
  quiet: '静音',
  'on': '开启',
};

const COVER_STATE_LABELS: Record<string, string> = {
  open: '已打开',
  closed: '已关闭',
  opening: '打开中',
  closing: '关闭中',
  stopped: '已停止',
  unavailable: '不可用',
  unknown: '未知',
};

function parseOptionalNumber(value: unknown): number | undefined {
  const numeric = typeof value === 'number' ? value : typeof value === 'string' ? parseFloat(value) : NaN;
  return Number.isFinite(numeric) ? numeric : undefined;
}

function normalizeStringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return fallback;
  const result = value.filter((item): item is string => typeof item === 'string' && item.length > 0);
  return result.length ? result : fallback;
}

function isEntityAvailable(state: string): boolean {
  return state !== 'unavailable' && state !== 'unknown';
}

function buildMoreInfoTrigger(entityId: string): string {
  return `<button type="button" class="dc-more-btn" data-entity="${entityId}" data-action="more-info" aria-label="查看设备详情" title="查看设备详情">⋯</button>`;
}

// ─── Main Entry: Build domain-specific card or return null ───────────────────

/**
 * Returns domain-specific card HTML, or null if the domain uses the default card.
 * Callers should check the return value and fall back to the default card.
 */
export function buildDomainCard(entity: EntityInfo, stateObj: HassEntity | undefined, skin?: string): string | null {
  if (!stateObj) return null;

  switch (entity.domain) {
    case 'light':
      return buildLightCard(entity, stateObj, skin);
    case 'climate':
      return buildAccessibleClimateCard(entity, stateObj, skin);
    case 'fan':
      return buildFanCard(entity, stateObj, skin);
    case 'button':
    case 'input_button':
      return buildPressButtonCard(entity, stateObj, skin);
    case 'cover':
      return buildCoverCard(entity, stateObj, skin);
    case 'lock':
      return buildLockCard(entity, stateObj, skin);
    case 'media_player':
      return buildMediaPlayerCard(entity, stateObj, skin);
    case 'vacuum':
      return buildVacuumCard(entity, stateObj, skin);
    case 'camera':
      return buildCameraCard(entity, stateObj, skin);
    case 'alarm_control_panel':
      return buildAlarmPanelCard(entity, stateObj, skin);
    case 'humidifier':
      return buildHumidifierCard(entity, stateObj, skin);
    case 'water_heater':
      return buildWaterHeaterCard(entity, stateObj, skin);
    case 'valve':
      return buildValveCard(entity, stateObj, skin);
    case 'timer':
      return buildTimerCard(entity, stateObj, skin);
    case 'number':
    case 'input_number':
      return buildNumberCard(entity, stateObj, skin);
    case 'select':
    case 'input_select':
      return buildSelectCard(entity, stateObj, skin);
    case 'text':
    case 'input_text':
      return buildTextCard(entity, stateObj, skin);
    case 'input_datetime':
      return buildDateTimeCard(entity, stateObj, skin);
    case 'counter':
      return buildCounterCard(entity, stateObj, skin);
    default:
      return null;
  }
}

// ─── Light Card (dimmable / tunable-white / RGB / effects) ───────────────────

const LIGHT_COLOR_PRESETS: Array<{ label: string; rgb: [number, number, number]; hex: string }> = [
  { label: '暖白', rgb: [255, 214, 170], hex: '#FFD6AA' },
  { label: '自然白', rgb: [255, 241, 224], hex: '#FFF1E0' },
  { label: '日光白', rgb: [226, 240, 255], hex: '#E2F0FF' },
  { label: '暖橙', rgb: [255, 146, 72], hex: '#FF9248' },
  { label: '珊瑚粉', rgb: [244, 114, 182], hex: '#F472B6' },
  { label: '紫罗兰', rgb: [167, 139, 250], hex: '#A78BFA' },
  { label: '蔚蓝', rgb: [56, 189, 248], hex: '#38BDF8' },
  { label: '翠绿', rgb: [52, 211, 153], hex: '#34D399' },
];

function buildLightCard(entity: EntityInfo, stateObj: HassEntity, skin?: string): string | null {
  const attrs = stateObj.attributes || {};
  const colorModes = normalizeStringArray(attrs.supported_color_modes, []).map(mode => mode.toLowerCase());
  const supportsColor = colorModes.some(mode => ['hs', 'rgb', 'rgbw', 'rgbww', 'xy'].includes(mode))
    || Array.isArray(attrs.rgb_color)
    || Array.isArray(attrs.hs_color);
  const supportsColorTemp = colorModes.includes('color_temp')
    || attrs.color_temp_kelvin != null
    || attrs.color_temp != null
    || attrs.min_color_temp_kelvin != null;
  const supportsBrightness = supportsColor
    || supportsColorTemp
    || colorModes.some(mode => mode === 'brightness' || mode === 'white')
    || attrs.brightness != null;
  const effectList = normalizeStringArray(attrs.effect_list, []);

  // Keep simple on/off relay lights as compact toggle cards.
  if (!supportsBrightness && !effectList.length) return null;

  const active = stateObj.state === 'on';
  const available = isEntityAvailable(stateObj.state);
  const rawBrightness = parseOptionalNumber(attrs.brightness);
  const brightnessPct = active
    ? (rawBrightness != null ? Math.max(1, Math.min(100, Math.round((rawBrightness / 255) * 100))) : 100)
    : 0;
  const minKelvin = Math.round(parseOptionalNumber(attrs.min_color_temp_kelvin) ?? 2700);
  const maxKelvin = Math.max(minKelvin + 100, Math.round(parseOptionalNumber(attrs.max_color_temp_kelvin) ?? 6500));
  const currentKelvin = Math.max(minKelvin, Math.min(maxKelvin, Math.round(parseOptionalNumber(attrs.color_temp_kelvin) ?? Math.round((minKelvin + maxKelvin) / 2))));
  const activeRgb = Array.isArray(attrs.rgb_color) && attrs.rgb_color.length === 3
    ? attrs.rgb_color.map(v => Math.round(Number(v)))
    : null;
  const currentEffect = typeof attrs.effect === 'string' ? attrs.effect : '';
  const skinCls = skin ? cardSkinClass(skin) : '';
  const entityId = escapeAttribute(entity.entity_id);

  const colorTempHTML = supportsColorTemp
    ? `<div class="dc-control-section">
        <div class="dc-control-section-label"><span>色温</span><span class="dc-light-ct-val">${currentKelvin}K</span></div>
        <input type="range" name="hdp_${entityId}_light_ct" class="dc-number-range dc-light-ct" min="${minKelvin}" max="${maxKelvin}" step="100" value="${currentKelvin}"
          data-entity="${entityId}" data-hdp-action="light-color-temp" aria-label="设置 ${escapeAttribute(entity.name)} 色温" ${available ? '' : 'disabled'} />
        <div class="dc-number-limits"><span>${minKelvin}K 暖</span><span>${maxKelvin}K 冷</span></div>
      </div>`
    : '';

  const colorSwatchesHTML = supportsColor
    ? `<div class="dc-control-section">
        <div class="dc-control-section-label"><span>色彩预设</span></div>
        <div class="dc-light-swatches">${LIGHT_COLOR_PRESETS.map(preset => {
          const isMatch = activeRgb != null
            && Math.abs(activeRgb[0] - preset.rgb[0]) <= 20
            && Math.abs(activeRgb[1] - preset.rgb[1]) <= 20
            && Math.abs(activeRgb[2] - preset.rgb[2]) <= 20;
          return `<button type="button" class="dc-light-swatch ${isMatch ? 'dc-light-swatch--active' : ''}" style="background:${preset.hex}" data-entity="${entityId}" data-action="light-color" data-rgb="${preset.rgb.join(',')}" aria-label="设置 ${escapeAttribute(entity.name)} 为${preset.label}" title="${preset.label}" ${available ? '' : 'disabled'}></button>`;
        }).join('')}</div>
      </div>`
    : '';

  const effectHTML = effectList.length
    ? `<div class="dc-control-section">
        <div class="dc-control-section-label"><span>灯效模式</span></div>
        <select name="hdp_${entityId}_light_effect" class="dc-select-control dc-light-effect" data-entity="${entityId}" data-hdp-action="light-effect" aria-label="设置 ${escapeAttribute(entity.name)} 灯效" ${available ? '' : 'disabled'}>
          ${effectList.map(eff => `<option value="${escapeAttribute(eff)}" ${eff === currentEffect ? 'selected' : ''}>${escapeHTML(eff)}</option>`).join('')}
        </select>
      </div>`
    : '';

  return `<div class="dvc dc-control-card dc-light ${skinCls}" data-entity="${entityId}" data-entity-active="${active ? 'true' : 'false'}" data-entity-unavailable="${available ? 'false' : 'true'}" data-no-toggle>
    <div class="dvc-bar"></div>
    <div class="dc-control-head">
      <div class="dvc-ico ${active ? 'dvc-ico--on' : 'dvc-ico--off'}">${getLightCardIcon(active)}</div>
      <div class="dvc-info">
        <div class="dvc-name">${escapeHTML(entity.name)}</div>
        <div class="dvc-state"><span class="dvc-dot ${active ? 'dvc-dot--on' : 'dvc-dot--off'}"></span>${active ? `开启 · ${brightnessPct}%` : available ? '已关闭' : escapeHTML(stateObj.state)}</div>
      </div>
      <div class="dc-control-chip"><div class="dc-control-chip-value">${brightnessPct}%</div><div class="dc-control-chip-label">亮度</div></div>
      ${buildMoreInfoTrigger(entityId)}
    </div>
    <div class="dc-control-section">
      <button type="button" class="dc-fan-power dc-light-power ${active ? 'dc-fan-power--on' : ''}" data-entity="${entityId}" data-action="light-toggle" aria-pressed="${active ? 'true' : 'false'}" ${available ? '' : 'disabled'}>${active ? '关闭灯光' : '开启灯光'}</button>
      <input type="range" name="hdp_${entityId}_light_brightness" class="dc-number-range dc-light-brightness" min="0" max="100" step="1" value="${brightnessPct}"
        data-entity="${entityId}" data-hdp-action="light-brightness" aria-label="设置 ${escapeAttribute(entity.name)} 亮度" ${available ? '' : 'disabled'} />
      <div class="dc-number-limits"><span>0%</span><span>100%</span></div>
    </div>
    ${colorTempHTML}
    ${colorSwatchesHTML}
    ${effectHTML}
  </div>`;
}

// ─── Climate Card ─────────────────────────────────────────────────────────────

// ─── Accessible Climate Card ─────────────────────────────────────────────────

function buildAccessibleClimateCard(entity: EntityInfo, stateObj: HassEntity, skin?: string): string {
  const attrs = stateObj.attributes || {};
  const currentTemp = parseOptionalNumber(attrs.current_temperature);
  const targetTemp = parseOptionalNumber(attrs.temperature);
  const hvacModes = normalizeStringArray(attrs.hvac_modes, ['off', 'cool', 'heat', 'auto']);
  const fanModes = normalizeStringArray(attrs.fan_modes, []);
  const fanMode = typeof attrs.fan_mode === 'string' ? attrs.fan_mode : undefined;
  const currentState = stateObj.state;
  const active = isEntityAvailable(currentState) && currentState !== 'off';
  const skinCls = skin ? cardSkinClass(skin) : '';
  const step = parseOptionalNumber(attrs.target_temp_step) ?? 0.5;
  const minTemp = parseOptionalNumber(attrs.min_temp) ?? 16;
  const maxTemp = parseOptionalNumber(attrs.max_temp) ?? 30;
  const entityId = escapeAttribute(entity.entity_id);
  const displayUnit = resolveClimateDisplayUnit(attrs, currentTemp, targetTemp, minTemp, maxTemp);
  const minTempDisplay = formatClimateTemperature(minTemp, displayUnit);
  const maxTempDisplay = formatClimateTemperature(maxTemp, displayUnit);

  const currentTempHTML = currentTemp != null
    ? `<div class="dc-control-chip dc-climate-current">
        <div class="dc-control-chip-value dc-climate-current-val">${escapeHTML(formatClimateTemperature(currentTemp, displayUnit))}</div>
        <div class="dc-control-chip-label dc-climate-current-label">当前</div>
      </div>`
    : '';

  const targetTempVal = targetTemp != null ? formatClimateTemperature(targetTemp, displayUnit) : '--';
  const tempUpDelta = step;
  const tempDownDelta = -step;

  const modePills = hvacModes.map(mode => {
    const label = HVAC_MODE_LABELS[mode] || mode;
    const active = currentState === mode;
    return `<button type="button" class="dc-climate-mode ${active ? 'dc-climate-mode--active' : ''}"
      data-entity="${entityId}"
      data-action="climate-mode"
      data-mode="${escapeAttribute(mode)}"
      aria-pressed="${active ? 'true' : 'false'}">${escapeHTML(label)}</button>`;
  }).join('');

  const fanPills = fanModes.length > 0
    ? `<div class="dc-control-section dc-climate-fan">
        <span class="dc-climate-fan-label">风速</span>
        ${fanModes.map(fm => {
          const label = FAN_MODE_LABELS[fm] || fm;
          const active = fanMode === fm;
          return `<button type="button" class="dc-climate-fan-btn ${active ? 'dc-climate-fan-btn--active' : ''}"
            data-entity="${entityId}"
            data-action="climate-fan"
            data-fan-mode="${escapeAttribute(fm)}"
            aria-pressed="${active ? 'true' : 'false'}">${escapeHTML(label)}</button>`;
        }).join('')}
      </div>`
    : '';

  const available = isEntityAvailable(currentState);
  return `<div class="dvc dc-control-card dc-climate ${skinCls}" data-entity="${entityId}" data-entity-active="${active ? 'true' : 'false'}" data-entity-unavailable="${available ? 'false' : 'true'}" data-no-toggle>
    <div class="dvc-bar"></div>
    <div class="dc-control-head">
      <div class="dvc-ico ${active ? 'dvc-ico--on' : 'dvc-ico--off'}">
        ${getClimateIcon(active)}
      </div>
      <div class="dvc-info">
        <div class="dvc-name">${escapeHTML(entity.name)}</div>
        <div class="dvc-state">
          <span class="dvc-dot ${active ? 'dvc-dot--on' : 'dvc-dot--off'}"></span>
          ${escapeHTML(HVAC_MODE_LABELS[currentState] || currentState)}
        </div>
      </div>
      ${currentTempHTML}
      ${buildMoreInfoTrigger(entityId)}
    </div>
    <div class="dc-control-section">
      <div class="dc-control-section-label"><span>目标温度</span><span>${escapeHTML(minTempDisplay)} - ${escapeHTML(maxTempDisplay)}</span></div>
      <div class="dc-climate-target-row">
        <button type="button" class="dc-climate-temp-btn"
          data-entity="${entityId}"
          data-action="climate-temp"
          data-step="${escapeAttribute(String(tempDownDelta))}"
          data-min-temp="${escapeAttribute(String(minTemp))}"
          data-max-temp="${escapeAttribute(String(maxTemp))}"
          aria-label="Decrease target temperature"
          title="降低目标温度"
          >-</button>
        <div class="dc-climate-target-val">${escapeHTML(targetTempVal)}</div>
        <button type="button" class="dc-climate-temp-btn"
          data-entity="${entityId}"
          data-action="climate-temp"
          data-step="${escapeAttribute(String(tempUpDelta))}"
          data-min-temp="${escapeAttribute(String(minTemp))}"
          data-max-temp="${escapeAttribute(String(maxTemp))}"
          aria-label="Increase target temperature"
          title="升高目标温度"
          >+</button>
      </div>
    </div>
    <div class="dc-control-section">
      <div class="dc-control-section-label"><span>运行模式</span></div>
      <div class="dc-climate-modes">${modePills}</div>
    </div>
    ${fanPills}
  </div>`;
}

function buildFanCard(entity: EntityInfo, stateObj: HassEntity, skin?: string): string {
  const attrs = stateObj.attributes || {};
  const active = stateObj.state === 'on';
  const available = isEntityAvailable(stateObj.state);
  const percentage = Math.max(0, Math.min(100, parseOptionalNumber(attrs.percentage) ?? (active ? 100 : 0)));
  const presetMode = typeof attrs.preset_mode === 'string' ? attrs.preset_mode : '';
  const presetModes = normalizeStringArray(attrs.preset_modes, []);
  const skinCls = skin ? cardSkinClass(skin) : '';
  const entityId = escapeAttribute(entity.entity_id);
  const presetHTML = presetModes.length
    ? `<div class="dc-control-section"><div class="dc-control-section-label"><span>预设模式</span></div><div class="dc-fan-presets">${presetModes.map(mode => `<button type="button" class="dc-fan-preset ${mode === presetMode ? 'dc-fan-preset--active' : ''}" data-entity="${entityId}" data-action="fan-preset" data-preset="${escapeAttribute(mode)}" aria-pressed="${mode === presetMode ? 'true' : 'false'}">${escapeHTML(mode)}</button>`).join('')}</div></div>`
    : '';

  return `<div class="dvc dc-control-card dc-fan ${skinCls}" data-entity="${entityId}" data-entity-active="${active ? 'true' : 'false'}" data-entity-unavailable="${available ? 'false' : 'true'}" data-no-toggle>
    <div class="dvc-bar"></div>
    <div class="dc-control-head">
      <div class="dvc-ico ${active ? 'dvc-ico--on' : 'dvc-ico--off'}">${getFanIcon(active)}</div>
      <div class="dvc-info"><div class="dvc-name">${escapeHTML(entity.name)}</div><div class="dvc-state"><span class="dvc-dot ${active ? 'dvc-dot--on' : 'dvc-dot--off'}"></span>${active ? '运行中' : available ? '已关闭' : escapeHTML(stateObj.state)}</div></div>
      <div class="dc-control-chip"><div class="dc-control-chip-value">${percentage}%</div><div class="dc-control-chip-label">风速</div></div>
      ${buildMoreInfoTrigger(entityId)}
    </div>
    <div class="dc-control-section">
      <button type="button" class="dc-fan-power ${active ? 'dc-fan-power--on' : ''}" data-entity="${entityId}" data-action="fan-toggle" aria-pressed="${active ? 'true' : 'false'}">${active ? '关闭风扇' : '开启风扇'}</button>
      <input type="range" name="hdp_${entityId}_fan_percentage" class="dc-number-range dc-fan-slider" min="0" max="100" step="1" value="${percentage}" data-entity="${entityId}" data-hdp-action="fan-percentage" aria-label="设置 ${escapeAttribute(entity.name)} 风速" ${available ? '' : 'disabled'} />
      <div class="dc-number-limits"><span>0%</span><span>100%</span></div>
    </div>
    ${presetHTML}
  </div>`;
}

function buildPressButtonCard(entity: EntityInfo, stateObj: HassEntity, skin?: string): string {
  const available = isEntityAvailable(stateObj.state);
  const skinCls = skin ? cardSkinClass(skin) : '';
  const entityId = escapeAttribute(entity.entity_id);
  const lastPressed = typeof stateObj.state === 'string' && stateObj.state ? stateObj.state : '--';

  return `<div class="dvc dc-control-card dc-button-card ${skinCls}" data-entity="${entityId}" data-entity-active="false" data-entity-unavailable="${available ? 'false' : 'true'}" data-no-toggle>
    <div class="dvc-bar"></div>
    <div class="dc-control-head">
      <div class="dvc-ico ${available ? 'dvc-ico--on' : 'dvc-ico--off'}">${getPressButtonIcon()}</div>
      <div class="dvc-info"><div class="dvc-name">${escapeHTML(entity.name)}</div><div class="dvc-state">${available ? '按下执行操作' : escapeHTML(stateObj.state)}</div></div>
    </div>
    <div class="dc-control-section"><button type="button" class="dc-button-press" data-entity="${entityId}" data-action="button-press" ${available ? '' : 'disabled'}>执行</button></div>
  </div>`;
}

function resolveClimateDisplayUnit(
  attrs: Record<string, unknown>,
  currentTemp: number | null | undefined,
  targetTemp: number | null | undefined,
  minTemp: number,
  maxTemp: number,
): string {
  const sourceUnit = attrs.temperature_unit || attrs.unit_of_measurement || attrs.unit;
  if (shouldConvertFahrenheitToCelsius(currentTemp ?? NaN, sourceUnit)) return '°F';
  if (shouldConvertFahrenheitToCelsius(targetTemp ?? NaN, sourceUnit)) return '°F';
  if (String(sourceUnit || '').trim().toLowerCase().includes('f')) return '°F';
  if ((currentTemp != null && currentTemp > 60 && currentTemp < 140) || (targetTemp != null && targetTemp > 60 && targetTemp < 140)) {
    return '°F';
  }
  if ((minTemp > 50 && minTemp < 80) && (maxTemp > 70 && maxTemp < 110)) return '°F';
  return String(sourceUnit || '°C');
}

function formatClimateTemperature(value: number, unit: string): string {
  return formatTemperatureCelsius(normalizeTemperatureToCelsius(value, unit));
}

// ─── Cover Card ───────────────────────────────────────────────────────────────

function buildCoverCard(entity: EntityInfo, stateObj: HassEntity, skin?: string): string {
  const attrs = stateObj.attributes || {};
  const rawPosition = parseOptionalNumber(attrs.current_position) ?? parseOptionalNumber(attrs.current_tilt_position);
  const position = rawPosition != null ? Math.max(0, Math.min(100, rawPosition)) : null;
  const currentState = stateObj.state;
  const available = isEntityAvailable(currentState);
  const isActive = currentState === 'open' || currentState === 'opening';
  const skinCls = skin ? cardSkinClass(skin) : '';

  // Home users read this as curtain closure: 0% open, 100% closed.
  const closure = position != null ? 100 - position : (isActive ? 0 : 100);
  const barWidth = closure;
  const stateLabel = available ? (COVER_STATE_LABELS[currentState] || currentState) : (currentState === 'unavailable' ? '不可用' : '未知');
  const positionText = position != null ? `闭合 ${closure}%` : stateLabel;
  const entityId = escapeAttribute(entity.entity_id);

  return `<div class="dvc dc-control-card dc-cover ${skinCls}" data-entity="${entityId}" data-entity-active="${isActive ? 'true' : 'false'}" data-entity-unavailable="${available ? 'false' : 'true'}" data-no-toggle>
    <div class="dvc-bar"></div>
    <div class="dc-control-head">
      <div class="dvc-ico ${isActive ? 'dvc-ico--on' : 'dvc-ico--off'}">${getCoverIcon(isActive)}</div>
      <div class="dvc-info">
        <div class="dvc-name">${escapeHTML(entity.name)}</div>
        <div class="dvc-state">
          <span class="dvc-dot ${isActive ? 'dvc-dot--on' : 'dvc-dot--off'}"></span>
          ${escapeHTML(positionText)}
        </div>
      </div>
      <div class="dc-control-chip">
        <div class="dc-control-chip-value">${position != null ? `${closure}%` : '--'}</div>
        <div class="dc-control-chip-label">${escapeHTML(stateLabel)}</div>
      </div>
      ${buildMoreInfoTrigger(entityId)}
    </div>
    <div class="dc-control-section">
      <div class="dc-control-section-label"><span>窗帘位置</span><span>${escapeHTML(stateLabel)}</span></div>
      <div class="dc-cover-visual" aria-hidden="true">
        <div class="dc-cover-curtain" style="width: ${barWidth}%"></div>
        <div class="dc-cover-percent">${barWidth}%</div>
      </div>
      <div class="dc-cover-bar-wrap">
        <div class="dc-cover-bar-fill" style="width: ${barWidth}%"></div>
      </div>
      <input type="range" name="hdp_${entityId}_cover_position" class="dc-cover-slider" min="0" max="100" step="1" value="${barWidth}"
        data-entity="${entityId}" data-hdp-action="cover-position" data-cover-position-inverted="true" aria-label="设置 ${escapeAttribute(entity.name)} 闭合程度" />
    </div>
    <div class="dc-cover-actions">
      <button type="button" class="dc-cover-btn dc-cover-btn--primary" data-entity="${entityId}" data-action="cover-open" aria-label="打开 ${escapeAttribute(entity.name)}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 15l-6-6-6 6"/></svg>
        打开
      </button>
      <button type="button" class="dc-cover-btn dc-cover-btn--stop" data-entity="${entityId}" data-action="cover-stop" aria-label="停止 ${escapeAttribute(entity.name)}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="6" width="12" height="12" rx="1"/></svg>
        停止
      </button>
      <button type="button" class="dc-cover-btn" data-entity="${entityId}" data-action="cover-close" aria-label="关闭 ${escapeAttribute(entity.name)}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
        关闭
      </button>
    </div>
  </div>`;
}

// ─── Lock Card ────────────────────────────────────────────────────────────────

function buildLockCard(entity: EntityInfo, stateObj: HassEntity, skin?: string): string {
  const currentState = stateObj.state;
  const available = isEntityAvailable(currentState);
  const isLocked = currentState === 'locked';
  const isUnlockedAlert = currentState === 'unlocked' || currentState === 'jammed';
  const skinCls = skin ? cardSkinClass(skin) : '';
  const stateLabels: Record<string, string> = {
    locked: '已锁',
    unlocked: '已开锁',
    locking: '上锁中',
    unlocking: '开锁中',
    jammed: '卡住',
    unavailable: '不可用',
    unknown: '未知',
  };
  const stateLabel = stateLabels[currentState] || currentState;

  const btnCls = isUnlockedAlert ? 'dc-lock-btn dc-lock-btn--unlocked' : 'dc-lock-btn dc-lock-btn--locked';
  const btnLabel = !available ? '不可用' : isLocked ? '解锁' : '上锁';
  const btnAction = isLocked ? 'unlock' : 'lock';
  const btnIcon = isLocked
    ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`
    : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>`;
  const entityId = escapeAttribute(entity.entity_id);

  return `<div class="dvc ${skinCls}" data-entity="${entityId}" data-entity-active="${isUnlockedAlert ? 'true' : 'false'}" data-entity-unavailable="${available ? 'false' : 'true'}" data-no-toggle>
    <div class="dvc-bar"></div>
    <div class="dvc-row">
      <div class="dvc-ico ${isUnlockedAlert ? 'dvc-ico--on' : 'dvc-ico--off'}">${getLockIcon(isLocked)}</div>
      <div class="dvc-info">
        <div class="dvc-name">${escapeHTML(entity.name)}</div>
        <div class="dvc-state">
          <span class="dvc-dot ${isUnlockedAlert ? 'dvc-dot--on' : 'dvc-dot--off'}"></span>
          ${escapeHTML(stateLabel)}
        </div>
      </div>
      <div class="dc-lock-action">
        <button type="button" class="${btnCls}" data-entity="${entityId}" data-action="lock-${btnAction}" aria-label="${escapeAttribute(btnLabel)} ${escapeAttribute(entity.name)}" ${available ? '' : 'disabled'}>
          ${btnIcon}
          ${escapeHTML(btnLabel)}
        </button>
      </div>
      ${buildMoreInfoTrigger(entityId)}
    </div>
  </div>`;
}

// ─── Media Player Card ────────────────────────────────────────────────────────

function buildMediaPlayerCard(entity: EntityInfo, stateObj: HassEntity, skin?: string): string {
  const attrs = stateObj.attributes || {};
  const currentState = stateObj.state;
  const available = isEntityAvailable(currentState);
  const isPlaying = currentState === 'playing';
  const isActive = available && currentState !== 'off' && currentState !== 'standby';
  const volumeLevel = parseOptionalNumber(attrs.volume_level) ?? 0;
  const volumePct = Math.max(0, Math.min(100, Math.round(volumeLevel * 100)));
  const mediaTitle = (attrs.media_title as string) || '';
  const mediaArtist = (attrs.media_artist as string) || '';
  const skinCls = skin ? cardSkinClass(skin) : '';
  const entityId = escapeAttribute(entity.entity_id);
  const stateLabels: Record<string, string> = {
    playing: '正在播放',
    paused: '已暂停',
    idle: '待机',
    buffering: '缓冲中',
    on: '已开启',
    standby: '待机',
    off: '已关闭',
    unavailable: '不可用',
    unknown: '未知',
  };
  const stateLabel = stateLabels[currentState] || currentState;

  const playPauseIcon = isPlaying
    ? `<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>`
    : `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>`;

  const mediaInfo = isActive && mediaTitle
    ? `<div class="dvc-state">${escapeHTML(mediaArtist ? mediaArtist + ' - ' : '')}${escapeHTML(mediaTitle)}</div>`
    : `<div class="dvc-state">${escapeHTML(stateLabel)}</div>`;

  return `<div class="dvc dc-media dc-control-card ${skinCls}" data-entity="${entityId}" data-entity-active="${isActive ? 'true' : 'false'}" data-entity-unavailable="${available ? 'false' : 'true'}" data-no-toggle>
    <div class="dvc-bar"></div>
    <div class="dvc-row">
      <div class="dvc-ico ${isActive ? 'dvc-ico--on' : 'dvc-ico--off'}">${getMediaIcon(isActive)}</div>
      <div class="dvc-info">
        <div class="dvc-name">${escapeHTML(entity.name)}</div>
        ${mediaInfo}
      </div>
      ${buildMoreInfoTrigger(entityId)}
    </div>
    ${isActive ? `
    <div class="dc-media-volume">
      <div class="dc-media-vol-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
      </div>
      <input type="range" name="hdp_${entityId}_media_volume" class="dc-media-vol-slider" min="0" max="100" value="${volumePct}"
        data-entity="${entityId}" data-hdp-action="media-volume" aria-label="调整 ${escapeAttribute(entity.name)} 音量" />
      <span class="dc-media-vol-val">${volumePct}%</span>
    </div>
    <div class="dc-media-controls">
      <button type="button" class="dc-media-btn" data-entity="${entityId}" data-action="media-previous" aria-label="上一曲">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/></svg>
      </button>
      <button type="button" class="dc-media-btn dc-media-btn--play" data-entity="${entityId}" data-action="media-play-pause" aria-label="${isPlaying ? '暂停' : '播放'}">
        ${playPauseIcon}
      </button>
      <button type="button" class="dc-media-btn" data-entity="${entityId}" data-action="media-next" aria-label="下一曲">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 6h2v12h-2zm-9.5 6l8.5-6v12z"/></svg>
      </button>
    </div>
    ` : available ? `
    <div class="dc-control-section">
      <button type="button" class="dc-button-press" data-entity="${entityId}" data-action="media-power" aria-label="开启 ${escapeAttribute(entity.name)}">开启设备</button>
    </div>
    ` : ''}
  </div>`;
}

// ─── Vacuum Card ──────────────────────────────────────────────────────────────

function buildNumberCard(entity: EntityInfo, stateObj: HassEntity, skin?: string): string {
  const attrs = stateObj.attributes || {};
  const rawValue = parseOptionalNumber(stateObj.state) ?? 0;
  const rawMin = parseOptionalNumber(attrs.min);
  const rawMax = parseOptionalNumber(attrs.max);
  const min = rawMin ?? Math.min(0, rawValue);
  const max = rawMax != null && rawMax > min ? rawMax : Math.max(min + 1, rawValue + 1);
  const step = parseOptionalNumber(attrs.step) ?? 1;
  const value = Math.max(min, Math.min(max, rawValue));
  const unit = typeof attrs.unit_of_measurement === 'string' ? attrs.unit_of_measurement.trim() : '';
  const displayValue = `${value}${unit ? ` ${unit}` : ''}`;
  const available = isEntityAvailable(stateObj.state);
  const skinCls = skin ? cardSkinClass(skin) : '';
  const entityId = escapeAttribute(entity.entity_id);

  return `<div class="dvc dc-control-card dc-value-card dc-number ${skinCls}" data-entity="${entityId}" data-entity-active="false" data-entity-unavailable="${available ? 'false' : 'true'}" data-no-toggle>
    <div class="dvc-bar"></div>
    <div class="dc-control-head">
      <div class="dvc-ico ${available ? 'dvc-ico--on' : 'dvc-ico--off'}">${getNumberIcon()}</div>
      <div class="dvc-info">
        <div class="dvc-name">${escapeHTML(entity.name)}</div>
        <div class="dvc-state">${available ? '数值控制' : escapeHTML(stateObj.state)}</div>
      </div>
      <div class="dc-control-chip"><div class="dc-control-chip-value">${escapeHTML(displayValue)}</div><div class="dc-control-chip-label">当前值</div></div>
    </div>
    <div class="dc-control-section">
      <input type="range" name="hdp_${entityId}_number" class="dc-number-range" min="${escapeAttribute(String(min))}" max="${escapeAttribute(String(max))}" step="${escapeAttribute(String(step))}" value="${escapeAttribute(String(value))}"
        data-entity="${entityId}" data-hdp-action="number-set" aria-label="设置 ${escapeAttribute(entity.name)} 数值" ${available ? '' : 'disabled'} />
      <div class="dc-number-limits"><span>${escapeHTML(String(min))}</span><span>${escapeHTML(String(max))}</span></div>
    </div>
  </div>`;
}

function buildSelectCard(entity: EntityInfo, stateObj: HassEntity, skin?: string): string {
  const attrs = stateObj.attributes || {};
  const selected = stateObj.state;
  const options = normalizeStringArray(attrs.options, selected ? [selected] : []);
  const available = isEntityAvailable(selected);
  const skinCls = skin ? cardSkinClass(skin) : '';
  const entityId = escapeAttribute(entity.entity_id);
  const optionHTML = options.map(option => `<option value="${escapeAttribute(option)}" ${option === selected ? 'selected' : ''}>${escapeHTML(option)}</option>`).join('');

  return `<div class="dvc dc-control-card dc-value-card dc-select ${skinCls}" data-entity="${entityId}" data-entity-active="false" data-entity-unavailable="${available ? 'false' : 'true'}" data-no-toggle>
    <div class="dvc-bar"></div>
    <div class="dc-control-head">
      <div class="dvc-ico ${available ? 'dvc-ico--on' : 'dvc-ico--off'}">${getSelectIcon()}</div>
      <div class="dvc-info">
        <div class="dvc-name">${escapeHTML(entity.name)}</div>
        <div class="dvc-state">${available ? '选项控制' : (selected === 'unavailable' ? '不可用' : '未知')}</div>
      </div>
      <div class="dc-control-chip"><div class="dc-control-chip-value">${escapeHTML(selected)}</div><div class="dc-control-chip-label">当前选项</div></div>
    </div>
    <div class="dc-control-section">
      <select name="hdp_${entityId}_select" class="dc-select-control" data-entity="${entityId}" data-hdp-action="select-option" aria-label="设置 ${escapeAttribute(entity.name)} 选项" ${available ? '' : 'disabled'}>${optionHTML}</select>
    </div>
  </div>`;
}

function buildTextCard(entity: EntityInfo, stateObj: HassEntity, skin?: string): string {
  const attrs = stateObj.attributes || {};
  const value = stateObj.state;
  const available = isEntityAvailable(value);
  const skinCls = skin ? cardSkinClass(skin) : '';
  const entityId = escapeAttribute(entity.entity_id);
  const maxLength = parseOptionalNumber(attrs.max) ?? parseOptionalNumber(attrs.max_length);
  const maxLengthAttr = maxLength != null && maxLength > 0 ? ` maxlength="${escapeAttribute(String(Math.floor(maxLength)))}"` : '';

  return `<div class="dvc dc-control-card dc-value-card dc-text ${skinCls}" data-entity="${entityId}" data-entity-active="false" data-entity-unavailable="${available ? 'false' : 'true'}" data-no-toggle>
    <div class="dvc-bar"></div>
    <div class="dc-control-head">
      <div class="dvc-ico ${available ? 'dvc-ico--on' : 'dvc-ico--off'}">${getTextIcon()}</div>
      <div class="dvc-info">
        <div class="dvc-name">${escapeHTML(entity.name)}</div>
        <div class="dvc-state">${available ? '文本输入' : escapeHTML(value)}</div>
      </div>
    </div>
    <div class="dc-control-section">
      <input type="text" name="hdp_${entityId}_text" class="dc-text-input" value="${escapeAttribute(value)}"${maxLengthAttr}
        data-entity="${entityId}" data-hdp-action="text-set" aria-label="设置 ${escapeAttribute(entity.name)} 文本" ${available ? '' : 'disabled'} />
    </div>
  </div>`;
}

function buildDateTimeCard(entity: EntityInfo, stateObj: HassEntity, skin?: string): string {
  const attrs = stateObj.attributes || {};
  const rawValue = stateObj.state;
  const available = isEntityAvailable(rawValue);
  const hasDate = attrs.has_date !== false;
  const hasTime = attrs.has_time !== false;
  const inputType = hasDate && hasTime ? 'datetime-local' : hasDate ? 'date' : 'time';
  const normalized = rawValue.replace(' ', 'T');
  const dateValue = /^\d{4}-\d{2}-\d{2}/.test(normalized) ? normalized.slice(0, 10) : '';
  const timeMatch = normalized.match(/(?:^|[T\s])(\d{2}:\d{2})/);
  const timeValue = timeMatch ? timeMatch[1] : '';
  const inputValue = hasDate && hasTime ? (dateValue && timeValue ? `${dateValue}T${timeValue}` : '') : hasDate ? dateValue : timeValue;
  const skinCls = skin ? cardSkinClass(skin) : '';
  const entityId = escapeAttribute(entity.entity_id);

  return `<div class="dvc dc-control-card dc-value-card dc-datetime ${skinCls}" data-entity="${entityId}" data-entity-active="false" data-entity-unavailable="${available ? 'false' : 'true'}" data-no-toggle>
    <div class="dvc-bar"></div>
    <div class="dc-control-head">
      <div class="dvc-ico ${available ? 'dvc-ico--on' : 'dvc-ico--off'}">${getDateTimeIcon()}</div>
      <div class="dvc-info"><div class="dvc-name">${escapeHTML(entity.name)}</div><div class="dvc-state">${available ? (hasDate && hasTime ? '日期与时间' : hasDate ? '日期' : '时间') : escapeHTML(rawValue)}</div></div>
    </div>
    <div class="dc-control-section"><input type="${inputType}" name="hdp_${entityId}_datetime" class="dc-text-input dc-datetime-input" value="${escapeAttribute(inputValue)}" data-entity="${entityId}" data-hdp-action="datetime-set" data-has-date="${hasDate ? 'true' : 'false'}" data-has-time="${hasTime ? 'true' : 'false'}" aria-label="设置 ${escapeAttribute(entity.name)}" ${available ? '' : 'disabled'} /></div>
  </div>`;
}

function buildCounterCard(entity: EntityInfo, stateObj: HassEntity, skin?: string): string {
  const attrs = stateObj.attributes || {};
  const value = parseOptionalNumber(stateObj.state) ?? 0;
  const minimum = parseOptionalNumber(attrs.minimum) ?? parseOptionalNumber(attrs.min) ?? 0;
  const maximum = parseOptionalNumber(attrs.maximum) ?? parseOptionalNumber(attrs.max) ?? null;
  const available = isEntityAvailable(stateObj.state);
  const skinCls = skin ? cardSkinClass(skin) : '';
  const entityId = escapeAttribute(entity.entity_id);
  const canDecrement = available && value > minimum;
  const canIncrement = available && (maximum === null || value < maximum);
  const rangeText = maximum !== null ? `${minimum} - ${maximum}` : `最小 ${minimum}`;

  return `<div class="dvc dc-control-card dc-value-card dc-counter ${skinCls}" data-entity="${entityId}" data-entity-active="false" data-entity-unavailable="${available ? 'false' : 'true'}" data-no-toggle>
    <div class="dvc-bar"></div>
    <div class="dc-control-head">
      <div class="dvc-ico ${available ? 'dvc-ico--on' : 'dvc-ico--off'}">${getCounterIcon()}</div>
      <div class="dvc-info"><div class="dvc-name">${escapeHTML(entity.name)}</div><div class="dvc-state">${available ? rangeText : escapeHTML(stateObj.state)}</div></div>
    </div>
    <div class="dc-control-section"><div class="dc-climate-target-row"><button type="button" class="dc-climate-temp-btn" data-entity="${entityId}" data-action="counter-change" data-delta="-1" aria-label="减少 ${escapeAttribute(entity.name)}" ${canDecrement ? '' : 'disabled'}>-</button><div class="dc-climate-target-val dc-counter-value">${escapeHTML(String(value))}</div><button type="button" class="dc-climate-temp-btn" data-entity="${entityId}" data-action="counter-change" data-delta="1" aria-label="增加 ${escapeAttribute(entity.name)}" ${canIncrement ? '' : 'disabled'}>+</button></div></div>
  </div>`;
}

function buildVacuumCard(entity: EntityInfo, stateObj: HassEntity, skin?: string): string {
  const currentState = stateObj.state;
  const available = isEntityAvailable(currentState);
  const isActive = currentState === 'cleaning' || currentState === 'returning';
  const skinCls = skin ? cardSkinClass(skin) : '';
  const entityId = escapeAttribute(entity.entity_id);

  const stateLabels: Record<string, string> = {
    cleaning: '清扫中',
    docked: '已回充',
    returning: '回充中',
    idle: '待机',
    paused: '已暂停',
    error: '错误',
    off: '关闭',
    unavailable: '不可用',
    unknown: '未知',
  };
  const stateLabel = stateLabels[currentState] || currentState;

  return `<div class="dvc dc-control-card ${skinCls}" data-entity="${entityId}" data-entity-active="${isActive ? 'true' : 'false'}" data-entity-unavailable="${available ? 'false' : 'true'}" data-no-toggle>
    <div class="dvc-bar"></div>
    <div class="dvc-row">
      <div class="dvc-ico ${isActive ? 'dvc-ico--on' : 'dvc-ico--off'}">${getVacuumIcon(isActive)}</div>
      <div class="dvc-info">
        <div class="dvc-name">${escapeHTML(entity.name)}</div>
        <div class="dvc-state">
          <span class="dvc-dot ${isActive ? 'dvc-dot--on' : 'dvc-dot--off'}"></span>
          ${escapeHTML(stateLabel)}
        </div>
      </div>
      ${buildMoreInfoTrigger(entityId)}
    </div>
    <div class="dc-vacuum-actions">
      <button type="button" class="dc-vacuum-btn" data-entity="${entityId}" data-action="vacuum-start" aria-label="开始清扫 ${escapeAttribute(entity.name)}" ${available ? '' : 'disabled'}>
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
        开始
      </button>
      <button type="button" class="dc-vacuum-btn" data-entity="${entityId}" data-action="vacuum-pause" aria-label="暂停 ${escapeAttribute(entity.name)}" ${available ? '' : 'disabled'}>
        <svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>
        暂停
      </button>
      <button type="button" class="dc-vacuum-btn" data-entity="${entityId}" data-action="vacuum-dock" aria-label="回充 ${escapeAttribute(entity.name)}" ${available ? '' : 'disabled'}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
        回充
      </button>
    </div>
  </div>`;
}

function buildCameraCard(entity: EntityInfo, stateObj: HassEntity, skin?: string): string {
  const attrs = stateObj.attributes || {};
  const currentState = stateObj.state;
  const available = isEntityAvailable(currentState);
  const isActive = currentState === 'recording' || currentState === 'streaming';
  const skinCls = skin ? cardSkinClass(skin) : '';
  const entityId = escapeAttribute(entity.entity_id);
  const stateLabels: Record<string, string> = {
    streaming: '串流中',
    recording: '录制中',
    idle: '待机',
    unavailable: '不可用',
    unknown: '未知',
  };
  const stateLabel = stateLabels[currentState] || currentState;
  const accessToken = typeof attrs.access_token === 'string' && attrs.access_token ? `?token=${encodeURIComponent(attrs.access_token)}` : '';
  const rawPicture = typeof attrs.entity_picture === 'string' && attrs.entity_picture
    ? attrs.entity_picture
    : `/api/camera_proxy/${encodeURIComponent(entity.entity_id)}${accessToken}`;
  const safePicture = escapeURLAttribute(rawPicture);
  const previewHTML = available && safePicture
    ? `<div class="dc-camera-frame">
        <img class="dc-camera-img" src="${safePicture}" data-camera-src="${safePicture}" alt="${escapeAttribute(entity.name)}" loading="lazy" />
        <span class="dc-camera-badge">${escapeHTML(stateLabel)}</span>
      </div>`
    : `<div class="dc-control-section"><div class="dvc-state">${escapeHTML(stateLabel)}</div></div>`;

  return `<div class="dvc dc-control-card dc-camera ${skinCls}" data-entity="${entityId}" data-action="more-info" data-entity-active="${isActive ? 'true' : 'false'}" data-entity-unavailable="${available ? 'false' : 'true'}" data-no-toggle role="button" tabindex="0" aria-label="查看摄像头 ${escapeAttribute(entity.name)}">
    <div class="dvc-bar"></div>
    <div class="dvc-row">
      <div class="dvc-ico ${isActive ? 'dvc-ico--on' : 'dvc-ico--off'}">${getCameraCardIcon()}</div>
      <div class="dvc-info">
        <div class="dvc-name">${escapeHTML(entity.name)}</div>
        <div class="dvc-state"><span class="dvc-dot ${isActive ? 'dvc-dot--on' : 'dvc-dot--off'}"></span>${escapeHTML(stateLabel)} · 点击查看实况</div>
      </div>
      ${available ? `<button type="button" class="dc-climate-mode" data-entity="${entityId}" data-action="camera-refresh" aria-label="刷新 ${escapeAttribute(entity.name)} 快照">刷新</button>` : ''}
    </div>
    ${previewHTML}
  </div>`;
}

function buildAlarmPanelCard(entity: EntityInfo, stateObj: HassEntity, skin?: string): string {
  const attrs = stateObj.attributes || {};
  const currentState = stateObj.state;
  const available = isEntityAvailable(currentState);
  const isArmed = currentState.startsWith('armed_') || currentState === 'triggered';
  const skinCls = skin ? cardSkinClass(skin) : '';
  const entityId = escapeAttribute(entity.entity_id);
  const stateLabels: Record<string, string> = {
    disarmed: '已撤防',
    armed_home: '在家布防',
    armed_away: '离家布防',
    armed_night: '夜间布防',
    armed_vacation: '度假布防',
    armed_custom_bypass: '自定义布防',
    arming: '布防中',
    pending: '等待中',
    triggered: '报警中',
    unavailable: '不可用',
    unknown: '未知',
  };
  const stateLabel = stateLabels[currentState] || currentState;
  const supported = parseOptionalNumber(attrs.supported_features);
  const actions: Array<{ action: string; label: string; active: boolean }> = [];
  if (supported == null || (supported & 1) === 1) actions.push({ action: 'alarm-arm-home', label: '在家', active: currentState === 'armed_home' });
  if (supported == null || (supported & 2) === 2) actions.push({ action: 'alarm-arm-away', label: '离家', active: currentState === 'armed_away' });
  if (supported == null || (supported & 4) === 4) actions.push({ action: 'alarm-arm-night', label: '夜间', active: currentState === 'armed_night' });
  actions.push({ action: 'alarm-disarm', label: '撤防', active: currentState === 'disarmed' });

  const needsCode = Boolean(attrs.code_format) || attrs.code_arm_required === true;
  const pinInputHTML = needsCode
    ? `<input type="password" inputmode="${attrs.code_format === 'number' ? 'numeric' : 'text'}" class="dc-text-input dc-alarm-code" name="hdp_${entityId}_alarm_code" data-alarm-code="true" placeholder="输入安全密码（PIN）" autocomplete="off" aria-label="输入 ${escapeAttribute(entity.name)} 安全密码" ${available ? '' : 'disabled'} />`
    : '';

  return `<div class="dvc dc-control-card dc-alarm ${skinCls}" data-entity="${entityId}" data-entity-active="${isArmed ? 'true' : 'false'}" data-entity-unavailable="${available ? 'false' : 'true'}" data-no-toggle>
    <div class="dvc-bar"></div>
    <div class="dc-control-head">
      <div class="dvc-ico ${isArmed ? 'dvc-ico--on' : 'dvc-ico--off'}">${getAlarmCardIcon()}</div>
      <div class="dvc-info">
        <div class="dvc-name">${escapeHTML(entity.name)}</div>
        <div class="dvc-state"><span class="dvc-dot ${isArmed ? 'dvc-dot--on' : 'dvc-dot--off'}"></span>${escapeHTML(stateLabel)}</div>
      </div>
      <div class="dc-control-chip"><div class="dc-control-chip-value">${escapeHTML(stateLabel)}</div><div class="dc-control-chip-label">安防状态</div></div>
    </div>
    <div class="dc-control-section">
      ${pinInputHTML}
      <div class="dc-action-grid">
        ${actions.map(item => `<button type="button" class="dc-climate-mode ${item.active ? 'dc-climate-mode--active' : ''}" data-entity="${entityId}" data-action="${item.action}" aria-pressed="${item.active ? 'true' : 'false'}" ${available ? '' : 'disabled'}>${item.label}</button>`).join('')}
        <button type="button" class="dc-climate-mode" data-entity="${entityId}" data-action="more-info">详情/密码</button>
      </div>
    </div>
  </div>`;
}

function buildHumidifierCard(entity: EntityInfo, stateObj: HassEntity, skin?: string): string {
  const attrs = stateObj.attributes || {};
  const active = stateObj.state === 'on';
  const available = isEntityAvailable(stateObj.state);
  const minHum = Math.round(parseOptionalNumber(attrs.min_humidity) ?? 30);
  const maxHum = Math.max(minHum + 5, Math.round(parseOptionalNumber(attrs.max_humidity) ?? 80));
  const targetHum = Math.max(minHum, Math.min(maxHum, Math.round(parseOptionalNumber(attrs.humidity) ?? 50)));
  const currentHum = parseOptionalNumber(attrs.current_humidity);
  const modes = normalizeStringArray(attrs.available_modes, []);
  const currentMode = typeof attrs.mode === 'string' ? attrs.mode : '';
  const skinCls = skin ? cardSkinClass(skin) : '';
  const entityId = escapeAttribute(entity.entity_id);
  const modeHTML = modes.length
    ? `<div class="dc-control-section"><div class="dc-control-section-label"><span>运行模式</span></div><div class="dc-fan-presets">${modes.map(mode => `<button type="button" class="dc-fan-preset dc-humidifier-mode ${mode === currentMode ? 'dc-fan-preset--active' : ''}" data-entity="${entityId}" data-action="humidifier-mode" data-mode="${escapeAttribute(mode)}" aria-pressed="${mode === currentMode ? 'true' : 'false'}" ${available ? '' : 'disabled'}>${escapeHTML(mode)}</button>`).join('')}</div></div>`
    : '';

  return `<div class="dvc dc-control-card dc-humidifier ${skinCls}" data-entity="${entityId}" data-entity-active="${active ? 'true' : 'false'}" data-entity-unavailable="${available ? 'false' : 'true'}" data-no-toggle>
    <div class="dvc-bar"></div>
    <div class="dc-control-head">
      <div class="dvc-ico ${active ? 'dvc-ico--on' : 'dvc-ico--off'}">${getHumidifierCardIcon()}</div>
      <div class="dvc-info">
        <div class="dvc-name">${escapeHTML(entity.name)}</div>
        <div class="dvc-state"><span class="dvc-dot ${active ? 'dvc-dot--on' : 'dvc-dot--off'}"></span>${active ? '运行中' : available ? '已关闭' : escapeHTML(stateObj.state)}${currentHum != null ? ` · 当前 ${Math.round(currentHum)}%` : ''}</div>
      </div>
      <div class="dc-control-chip"><div class="dc-control-chip-value">${targetHum}%</div><div class="dc-control-chip-label">目标湿度</div></div>
      ${buildMoreInfoTrigger(entityId)}
    </div>
    <div class="dc-control-section">
      <button type="button" class="dc-fan-power dc-humidifier-power ${active ? 'dc-fan-power--on' : ''}" data-entity="${entityId}" data-action="humidifier-toggle" aria-pressed="${active ? 'true' : 'false'}" ${available ? '' : 'disabled'}>${active ? '关闭加湿' : '开启加湿'}</button>
      <input type="range" name="hdp_${entityId}_humidifier" class="dc-number-range dc-humidifier-slider" min="${minHum}" max="${maxHum}" step="1" value="${targetHum}"
        data-entity="${entityId}" data-hdp-action="humidifier-humidity" aria-label="设置 ${escapeAttribute(entity.name)} 目标湿度" ${available ? '' : 'disabled'} />
      <div class="dc-number-limits"><span>${minHum}%</span><span>${maxHum}%</span></div>
    </div>
    ${modeHTML}
  </div>`;
}

function buildWaterHeaterCard(entity: EntityInfo, stateObj: HassEntity, skin?: string): string {
  const attrs = stateObj.attributes || {};
  const currentState = stateObj.state;
  const available = isEntityAvailable(currentState);
  const active = available && currentState !== 'off';
  const currentTemp = parseOptionalNumber(attrs.current_temperature);
  const targetTemp = parseOptionalNumber(attrs.temperature) ?? 45;
  const minTemp = parseOptionalNumber(attrs.min_temp) ?? 30;
  const maxTemp = Math.max(minTemp + 1, parseOptionalNumber(attrs.max_temp) ?? 65);
  const modes = normalizeStringArray(attrs.operation_list, []);
  const skinCls = skin ? cardSkinClass(skin) : '';
  const entityId = escapeAttribute(entity.entity_id);
  const modeHTML = modes.length
    ? `<div class="dc-control-section"><div class="dc-control-section-label"><span>工作模式</span></div><div class="dc-climate-modes">${modes.map(mode => `<button type="button" class="dc-climate-mode dc-water-heater-mode ${mode === currentState ? 'dc-climate-mode--active' : ''}" data-entity="${entityId}" data-action="water-heater-mode" data-mode="${escapeAttribute(mode)}" aria-pressed="${mode === currentState ? 'true' : 'false'}" ${available ? '' : 'disabled'}>${escapeHTML(mode)}</button>`).join('')}</div></div>`
    : '';

  return `<div class="dvc dc-control-card dc-water-heater ${skinCls}" data-entity="${entityId}" data-entity-active="${active ? 'true' : 'false'}" data-entity-unavailable="${available ? 'false' : 'true'}" data-no-toggle>
    <div class="dvc-bar"></div>
    <div class="dc-control-head">
      <div class="dvc-ico ${active ? 'dvc-ico--on' : 'dvc-ico--off'}">${getWaterHeaterCardIcon()}</div>
      <div class="dvc-info">
        <div class="dvc-name">${escapeHTML(entity.name)}</div>
        <div class="dvc-state"><span class="dvc-dot ${active ? 'dvc-dot--on' : 'dvc-dot--off'}"></span>${escapeHTML(available ? currentState : currentState === 'unavailable' ? '不可用' : '未知')}</div>
      </div>
      ${currentTemp != null ? `<div class="dc-control-chip"><div class="dc-control-chip-value">${Math.round(currentTemp)}°C</div><div class="dc-control-chip-label">当前水温</div></div>` : ''}
      ${buildMoreInfoTrigger(entityId)}
    </div>
    <div class="dc-control-section">
      <div class="dc-control-section-label"><span>目标水温</span><span>${minTemp}°C - ${maxTemp}°C</span></div>
      <div class="dc-climate-target-row">
        <button type="button" class="dc-climate-temp-btn" data-entity="${entityId}" data-action="water-heater-temp" data-step="-1" data-min-temp="${minTemp}" data-max-temp="${maxTemp}" aria-label="降低 ${escapeAttribute(entity.name)} 水温" ${available ? '' : 'disabled'}>-</button>
        <div class="dc-climate-target-val dc-water-heater-target-val">${targetTemp}°C</div>
        <button type="button" class="dc-climate-temp-btn" data-entity="${entityId}" data-action="water-heater-temp" data-step="1" data-min-temp="${minTemp}" data-max-temp="${maxTemp}" aria-label="升高 ${escapeAttribute(entity.name)} 水温" ${available ? '' : 'disabled'}>+</button>
      </div>
    </div>
    ${modeHTML}
  </div>`;
}

function buildValveCard(entity: EntityInfo, stateObj: HassEntity, skin?: string): string {
  const attrs = stateObj.attributes || {};
  const currentState = stateObj.state;
  const available = isEntityAvailable(currentState);
  const isActive = currentState === 'open' || currentState === 'opening';
  const rawPos = parseOptionalNumber(attrs.current_position);
  const position = rawPos != null ? Math.max(0, Math.min(100, Math.round(rawPos))) : null;
  const stateLabel = available ? (COVER_STATE_LABELS[currentState] || currentState) : (currentState === 'unavailable' ? '不可用' : '未知');
  const skinCls = skin ? cardSkinClass(skin) : '';
  const entityId = escapeAttribute(entity.entity_id);
  const sliderHTML = position != null
    ? `<div class="dc-control-section">
        <div class="dc-control-section-label"><span>开度调节</span><span>${position}%</span></div>
        <input type="range" name="hdp_${entityId}_valve_position" class="dc-number-range dc-valve-slider" min="0" max="100" step="1" value="${position}"
          data-entity="${entityId}" data-hdp-action="valve-position" aria-label="设置 ${escapeAttribute(entity.name)} 开度" ${available ? '' : 'disabled'} />
      </div>`
    : '';

  return `<div class="dvc dc-control-card dc-valve ${skinCls}" data-entity="${entityId}" data-entity-active="${isActive ? 'true' : 'false'}" data-entity-unavailable="${available ? 'false' : 'true'}" data-no-toggle>
    <div class="dvc-bar"></div>
    <div class="dc-control-head">
      <div class="dvc-ico ${isActive ? 'dvc-ico--on' : 'dvc-ico--off'}">${getValveCardIcon()}</div>
      <div class="dvc-info">
        <div class="dvc-name">${escapeHTML(entity.name)}</div>
        <div class="dvc-state"><span class="dvc-dot ${isActive ? 'dvc-dot--on' : 'dvc-dot--off'}"></span>${position != null ? `开度 ${position}%` : escapeHTML(stateLabel)}</div>
      </div>
      ${position != null ? `<div class="dc-control-chip"><div class="dc-control-chip-value">${position}%</div><div class="dc-control-chip-label">${escapeHTML(stateLabel)}</div></div>` : ''}
      ${buildMoreInfoTrigger(entityId)}
    </div>
    ${sliderHTML}
    <div class="dc-vacuum-actions">
      <button type="button" class="dc-vacuum-btn" data-entity="${entityId}" data-action="valve-open" aria-label="打开 ${escapeAttribute(entity.name)}" ${available ? '' : 'disabled'}>打开</button>
      <button type="button" class="dc-vacuum-btn" data-entity="${entityId}" data-action="valve-stop" aria-label="停止 ${escapeAttribute(entity.name)}" ${available ? '' : 'disabled'}>停止</button>
      <button type="button" class="dc-vacuum-btn" data-entity="${entityId}" data-action="valve-close" aria-label="关闭 ${escapeAttribute(entity.name)}" ${available ? '' : 'disabled'}>关闭</button>
    </div>
  </div>`;
}

function buildTimerCard(entity: EntityInfo, stateObj: HassEntity, skin?: string): string {
  const attrs = stateObj.attributes || {};
  const currentState = stateObj.state;
  const available = isEntityAvailable(currentState);
  const isActive = currentState === 'active';
  const remaining = typeof attrs.remaining === 'string' && attrs.remaining
    ? attrs.remaining
    : typeof attrs.duration === 'string' && attrs.duration
    ? attrs.duration
    : '--';
  const stateLabels: Record<string, string> = {
    active: '计时中',
    paused: '已暂停',
    idle: '空闲',
    unavailable: '不可用',
    unknown: '未知',
  };
  const stateLabel = stateLabels[currentState] || currentState;
  const skinCls = skin ? cardSkinClass(skin) : '';
  const entityId = escapeAttribute(entity.entity_id);

  const finishesAt = typeof attrs.finishes_at === 'string' ? attrs.finishes_at : '';
  return `<div class="dvc dc-control-card dc-timer ${skinCls}" data-entity="${entityId}" data-entity-active="${isActive ? 'true' : 'false'}" data-entity-unavailable="${available ? 'false' : 'true'}" data-finishes-at="${escapeAttribute(finishesAt)}" data-no-toggle>
    <div class="dvc-bar"></div>
    <div class="dc-control-head">
      <div class="dvc-ico ${isActive ? 'dvc-ico--on' : 'dvc-ico--off'}">${getTimerCardIcon()}</div>
      <div class="dvc-info">
        <div class="dvc-name">${escapeHTML(entity.name)}</div>
        <div class="dvc-state"><span class="dvc-dot ${isActive ? 'dvc-dot--on' : 'dvc-dot--off'}"></span>${escapeHTML(stateLabel)}</div>
      </div>
      <div class="dc-control-chip"><div class="dc-control-chip-value">${escapeHTML(remaining)}</div><div class="dc-control-chip-label">剩余时长</div></div>
      ${buildMoreInfoTrigger(entityId)}
    </div>
    <div class="dc-vacuum-actions">
      <button type="button" class="dc-vacuum-btn" data-entity="${entityId}" data-action="timer-start" aria-label="开始 ${escapeAttribute(entity.name)}" ${available ? '' : 'disabled'}>开始</button>
      <button type="button" class="dc-vacuum-btn" data-entity="${entityId}" data-action="timer-pause" aria-label="暂停 ${escapeAttribute(entity.name)}" ${available ? '' : 'disabled'}>暂停</button>
      <button type="button" class="dc-vacuum-btn" data-entity="${entityId}" data-action="timer-cancel" aria-label="取消 ${escapeAttribute(entity.name)}" ${available ? '' : 'disabled'}>重置</button>
    </div>
  </div>`;
}

// ─── Icons ────────────────────────────────────────────────────────────────────

const c = 'currentColor';

function getClimateIcon(active: boolean): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><path d="M15 13V5a3 3 0 0 0-6 0v8a5 5 0 1 0 6 0z"${active ? '' : ' opacity="0.5"'}/><circle cx="12" cy="17" r="1.5" fill="${c}"${active ? '' : ' opacity="0.3"'}/></svg>`;
}

function getCoverIcon(active: boolean): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9" opacity="0.5"/><line x1="3" y1="15" x2="21" y2="15" opacity="0.3"/><line x1="12" y1="3" x2="12" y2="21"/></svg>`;
}

function getLockIcon(locked: boolean): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/>${locked ? '<path d="M7 11V7a5 5 0 0 1 10 0v4"/>' : '<path d="M7 11V7a5 5 0 0 1 9.9-1"/>'}<circle cx="12" cy="16" r="1" fill="${c}"/></svg>`;
}

function getMediaIcon(active: boolean): string {
  return `<svg viewBox="0 0 24 24" fill="${c}"${active ? '' : ' opacity="0.5"'}><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>`;
}

function getVacuumIcon(active: boolean): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"${active ? ` fill="${c}" opacity="0.3"` : ''}/></svg>`;
}

function getFanIcon(active: boolean): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><circle cx="12" cy="12" r="2"${active ? ` fill="${c}"` : ''}/><path d="M12 10c-1-4 1-7 4-7 2 0 3 2 2 4-1 3-4 4-6 3ZM14 12c4-1 7 1 7 4 0 2-2 3-4 2-3-1-4-4-3-6ZM10 14c1 4-1 7-4 7-2 0-3-2-2-4 1-3 4-4 6-3Z"/></svg>`;
}

function getPressButtonIcon(): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/></svg>`;
}

function getNumberIcon(): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><path d="M4 6h16M4 18h16"/><path d="M8 3v6M16 15v6"/><circle cx="8" cy="9" r="2"/><circle cx="16" cy="15" r="2"/></svg>`;
}

function getSelectIcon(): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><rect x="4" y="5" width="16" height="14" rx="2"/><path d="m8 10 4 4 4-4"/></svg>`;
}

function getTextIcon(): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><path d="M4 6h16M4 18h8"/><path d="M8 6v12M16 6v6"/></svg>`;
}

function getDateTimeIcon(): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/><path d="M12 14v3l2 1"/></svg>`;
}

function getCounterIcon(): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12h8M12 8v8"/></svg>`;
}

function getLightCardIcon(active: boolean): string {
  return `<svg viewBox="0 0 24 24" fill="${active ? c : 'none'}" stroke="${c}" stroke-width="2"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>`;
}

function getCameraCardIcon(): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>`;
}

function getAlarmCardIcon(): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;
}

function getHumidifierCardIcon(): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`;
}

function getWaterHeaterCardIcon(): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><path d="M12 2c2.5 3.5 5 6 5 10a5 5 0 0 1-10 0c0-4 2.5-6.5 5-10z"/></svg>`;
}

function getValveCardIcon(): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><path d="M3 12h18M7 8v8M17 8v8M12 6v12"/></svg>`;
}

function getTimerCardIcon(): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/></svg>`;
}
