/**
 * Settings Sections (v4.0)
 *
 * Expanded settings panel with 12 sections:
 *   1. Dashboard — name, icon
 *   2. Home — section order, hidden sections
 *   3. Header — time, weather, notifications toggles
 *   4. People — hidden persons
 *   5. Areas — hidden areas, ordering, unavailable toggle
 *   6. Devices — hidden domains, device types
 *   7. Blueprints — gallery + import
 *   8. Visual — (existing visual settings from settings-view.ts)
 *   9. Theme Files — JSON theme switching
 *   10. Permissions — admin/restrict toggles
 *   11. About — version, links
 *   12. Reset — reset config, export/import
 *
 * All sections generate HTML strings for embedding in the layout card.
 * Settings are staged in hdpSettingsDraft and saved only from hdpCommitSettings().
 */

import type { Hass, StrategyConfig, BlueprintInstance, HomeSectionKey } from '../types';
import { VERSION } from '../version';
import { DOMAIN_GROUPS, HIDDEN_DOMAINS, HOME_SECTION_LABELS } from '../types';
import { buildBlueprintGalleryHTML } from '../blueprints/blueprint-gallery';
import { buildDashboardDesignPlan, buildPlanAlternatives, type DashboardDesignPlan } from '../utils/design-plan';
import { escapeAttribute, escapeHTML } from '../utils/html';
import { getDomainLabel } from '../utils/i18n';
import { getEntityDeviceType, isToggleableDomain } from '../utils/area-entities';
import { getEffectiveHDPConfig } from '../utils/effective-config';
import {
  collectVisibleEntities,
  getConfiguredHiddenAreas,
  getConfiguredAreaOrder,
  getConfiguredHiddenDeviceTypes,
  getConfiguredHiddenDomains,
  getConfiguredHiddenKeywords,
  getConfiguredHiddenPersons,
  getConfiguredVisibleKeywords,
  getDashboardFilters,
  resolveEntityAreaId,
  UNASSIGNED_AREA_ID,
  UNASSIGNED_AREA_NAME,
} from '../utils/dashboard-model';

function isVisibleRegistryEntity(hass: Hass | undefined, entityId: string): boolean {
  const registryEntry = hass?.entities?.[entityId];
  return !registryEntry?.disabled_by && !registryEntry?.hidden_by;
}

// ─── Section Container ──────────────────────────────────────────────────────

function sectionCard(id: string, title: string, icon: string, content: string): string {
  return `<div class="st-section" id="st-${id}" data-component="settings-${id}">
    <div class="st-section-hdr" data-action="toggle-section" data-section="st-${id}" role="button" aria-expanded="false" tabindex="0">
      <div class="st-section-icon">${icon}</div>
      <span class="st-section-title">${title}</span>
      <svg class="st-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
    </div>
    <div class="st-section-body" id="st-${id}-body">
      ${content}
    </div>
  </div>`;
}

// ─── Shared CSS (injected once) ─────────────────────────────────────────────

export function getSettingsSectionsCSS(): string {
  return `
  .st-section {
    background: var(--hdp-surface-card, var(--hdp-card-bg));
    border-radius: var(--hdp-radius);
    border: 1px solid var(--hdp-border);
    box-shadow: var(--hdp-shadow-card);
    overflow: hidden;
    margin-bottom: 12px;
    width: 100%;
    min-width: 0;
  }
  .st-section,
  .st-section * {
    box-sizing: border-box;
  }
  .st-section button {
    appearance: none;
    font: inherit;
  }
  .st-section button,
  .st-section input,
  .st-section select,
  .st-section textarea {
    font: inherit;
    max-width: 100%;
  }
  .st-section a.st-btn {
    text-decoration: none;
  }
  .st-section svg {
    flex-shrink: 0;
    width: 18px;
    height: 18px;
    max-width: 100%;
  }
  .st-section-hdr {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 14px 18px;
    cursor: pointer;
    transition: background 0.15s ease;
    min-height: 44px;
  }
  .st-section-hdr:hover {
    background: var(--hdp-divider, rgba(0,0,0,0.03));
  }
  .st-section-icon {
    width: 32px; height: 32px;
    border-radius: var(--hdp-radius-sm, 8px);
    display: flex; align-items: center; justify-content: center;
    background: var(--hdp-primary-light, rgba(79,110,247,0.08));
    color: var(--hdp-primary);
    flex-shrink: 0;
  }
  .st-section-icon svg { width: 16px; height: 16px; }
  .st-section-title {
    flex: 1;
    min-width: 0;
    font: inherit;
    font-size: 14px;
    font-weight: 700;
    color: var(--hdp-text);
    overflow-wrap: anywhere;
  }
  .st-chevron {
    width: 18px; height: 18px;
    color: var(--hdp-text-muted);
    transition: transform 0.2s ease;
    flex-shrink: 0;
  }
  .st-section--open .st-chevron {
    transform: rotate(180deg);
  }
  .st-section--open .st-section-hdr {
    border-bottom: 1px solid var(--hdp-divider, rgba(0,0,0,0.06));
  }
  .st-section--filtered-out {
    display: none !important;
  }
  .st-nav-bar {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 14px;
    padding: 12px 14px;
    border-radius: var(--hdp-radius, 14px);
    background: var(--hdp-surface-card, var(--hdp-card-bg));
    border: 1px solid var(--hdp-border);
    box-shadow: var(--hdp-shadow-card);
  }
  .st-search-input {
    width: 100%;
    min-height: 38px;
    padding: 0 14px;
    border-radius: var(--hdp-radius-pill, 20px);
    border: 1px solid var(--hdp-border);
    background: var(--hdp-surface-muted, var(--hdp-bg));
    color: var(--hdp-text);
    font: inherit;
    font-size: 13px;
    outline: none;
    transition: border-color 0.16s ease, box-shadow 0.16s ease;
  }
  .st-search-input:focus {
    border-color: var(--hdp-primary);
    box-shadow: 0 0 0 3px var(--hdp-primary-glow, rgba(79,110,247,0.14));
  }
  .st-jump-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .st-jump-pill {
    appearance: none;
    min-height: 30px;
    padding: 4px 11px;
    border-radius: var(--hdp-radius-pill, 20px);
    border: 1px solid var(--hdp-border);
    background: var(--hdp-control-bg, var(--hdp-surface-card, var(--hdp-card-bg)));
    color: var(--hdp-text-secondary);
    font: inherit;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.16s ease;
  }
  .st-jump-pill:hover {
    border-color: var(--hdp-primary);
    color: var(--hdp-primary);
    background: var(--hdp-control-bg-hover, var(--hdp-primary-light));
  }
  .st-section-body {
    display: none;
    padding: 0 18px 18px 18px;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    overflow-x: hidden;
  }
  .st-section-body > * {
    max-width: 100%;
    min-width: 0;
  }
  .st-section--open .st-section-body {
    display: block;
  }
  .st-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 0;
    border-bottom: 1px solid var(--hdp-divider, rgba(0,0,0,0.04));
    min-height: 44px;
    min-width: 0;
  }
  .st-row > div {
    min-width: 0;
    flex: 1 1 auto;
  }
  .st-row > :not(:first-child) {
    flex: 0 1 auto;
    min-width: 0;
  }
  .st-row > .st-input {
    flex: 0 1 min(240px, 45vw);
  }
  .st-row > .st-toggle {
    flex: 0 0 44px;
  }
  .st-row:last-child { border-bottom: none; }
  .st-row--spaced {
    margin-top: 12px;
  }
  .st-row-label {
    font: inherit;
    font-size: 13px;
    font-weight: 500;
    color: var(--hdp-text);
    overflow-wrap: anywhere;
  }
  .st-row-desc {
    font: inherit;
    font-size: 12px;
    color: var(--hdp-text-muted);
    margin-top: 2px;
    overflow-wrap: anywhere;
  }
  .st-input {
    font: inherit;
    font-size: 13px;
    padding: 8px 12px;
    border-radius: var(--hdp-radius-sm, 8px);
    border: 1px solid var(--hdp-border);
    background: var(--hdp-bg);
    color: var(--hdp-text);
    outline: none;
    min-width: 140px;
    max-width: 240px;
    min-height: 36px;
    width: min(240px, 45vw);
  }
  .st-input--wide {
    width: min(420px, 52vw);
    max-width: 420px;
  }
  .st-input:focus {
    border-color: var(--hdp-primary);
    box-shadow: 0 0 0 3px var(--hdp-primary-glow, rgba(79,110,247,0.12));
  }
  .st-input::placeholder {
    color: var(--hdp-text-muted);
    opacity: 0.82;
  }
  .st-textarea {
    display: block;
    min-height: 76px;
    resize: vertical;
    line-height: 1.4;
  }
  .st-toggle {
    width: 44px; height: 24px;
    border-radius: 12px;
    display: flex; align-items: center;
    padding: 2px;
    transition: background 0.2s ease;
    cursor: pointer;
    flex-shrink: 0;
  }
  .st-toggle--on { background: var(--hdp-primary); justify-content: flex-end; }
  .st-toggle--off { background: color-mix(in srgb, var(--hdp-text-muted) 32%, transparent); border: 1px solid var(--hdp-border); justify-content: flex-start; }
  .st-toggle-knob {
    width: 20px; height: 20px;
    border-radius: 50%;
    background: var(--hdp-surface-card, white);
    box-shadow: var(--hdp-shadow-card, 0 1px 3px rgba(0,0,0,0.15));
  }
  .st-chip-list {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: 6px;
    margin-top: 8px;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    overflow-x: hidden;
    overflow-y: visible;
  }
  .st-chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    flex: 0 1 auto;
    padding: 5px 12px;
    border-radius: var(--hdp-radius-pill, 20px);
    font: inherit;
    font-size: 12px;
    font-weight: 600;
    border: 1px solid var(--hdp-border);
    background: var(--hdp-surface-card, var(--hdp-card-bg));
    color: var(--hdp-text-secondary);
    cursor: pointer;
    transition: all 0.15s ease;
    min-height: 32px;
    min-width: 0;
    max-width: min(220px, 100%);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    text-align: left;
    appearance: none;
  }
  .st-chip:hover {
    background: var(--hdp-surface-raised, var(--hdp-card-bg));
    transform: translateY(-1px);
  }
  .st-chip--active,
  .st-chip--active:hover {
    background: color-mix(in srgb, var(--hdp-primary) 86%, #111827 14%);
    border-color: color-mix(in srgb, var(--hdp-primary) 82%, #111827 18%);
    color: #fff;
    box-shadow: 0 2px 8px color-mix(in srgb, var(--hdp-primary) 32%, transparent);
  }
  .st-chip--active::before {
    content: '✓';
    flex: 0 0 auto;
    font-weight: 900;
  }
  .st-chip:focus-visible,
  .st-btn:focus-visible,
  .st-toggle:focus-visible,
  .st-section-hdr:focus-visible,
  .st-plan-choice:focus-visible {
    outline: 2px solid var(--hdp-primary);
    outline-offset: 2px;
  }
  .st-chip[disabled],
  .st-chip[data-saving="true"] {
    cursor: progress;
    opacity: 0.72;
    pointer-events: none;
  }
  .st-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    border-radius: var(--hdp-radius-sm, 8px);
    font: inherit;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    min-height: 44px;
    min-width: 0;
    max-width: 100%;
    border: 1px solid var(--hdp-border);
    background: var(--hdp-surface-card, var(--hdp-card-bg));
    color: var(--hdp-text);
    white-space: normal;
    overflow-wrap: anywhere;
    text-align: left;
  }
  .st-btn:hover {
    transform: translateY(-2px);
    border-color: var(--hdp-primary);
    background: var(--hdp-surface-raised, var(--hdp-card-bg));
  }
  .st-action-row,
  .st-link-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 12px;
    min-width: 0;
  }
  .st-action-row .st-btn,
  .st-link-row .st-btn {
    flex: 1 1 120px;
    min-width: 0;
  }
  .st-settings-actions {
    position: sticky;
    top: 8px;
    z-index: 5;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px;
    margin-bottom: 12px;
    border-radius: var(--hdp-radius, 14px);
    background: color-mix(in srgb, var(--hdp-card-bg) 88%, transparent);
    border: 1px solid var(--hdp-border);
    box-shadow: var(--hdp-shadow-card);
    backdrop-filter: blur(14px) saturate(140%);
    -webkit-backdrop-filter: blur(14px) saturate(140%);
    width: 100%;
    max-width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }
  .st-settings-actions,
  .st-settings-actions * {
    box-sizing: border-box;
  }
  .st-settings-actions-text {
    flex: 1 1 auto;
    min-width: 0;
    font: inherit;
    font-size: 12px;
    color: var(--hdp-text-muted);
    overflow-wrap: anywhere;
  }
  .st-settings-actions-buttons {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
    flex: 0 1 auto;
    min-width: 0;
    max-width: 100%;
  }
  .st-settings-actions-buttons .st-btn {
    justify-content: center;
    text-align: center;
  }
  .st-settings-actions-buttons .st-btn:focus-visible {
    outline: 2px solid var(--hdp-primary);
    outline-offset: 2px;
  }
  .st-settings-actions[data-dirty="true"] {
    border-color: color-mix(in srgb, var(--hdp-primary) 55%, var(--hdp-border));
    background: color-mix(in srgb, var(--hdp-card-bg) 84%, var(--hdp-primary) 16%);
    box-shadow: var(--hdp-shadow-elevated);
  }
  .st-settings-actions[data-dirty="true"] .st-settings-actions-text {
    color: var(--hdp-primary);
    font-weight: 700;
  }
  .st-keyword-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 10px;
    margin-top: 10px;
    min-width: 0;
  }
  .st-keyword-field {
    min-width: 0;
    padding: 10px;
    border: 1px solid var(--hdp-border);
    border-radius: var(--hdp-radius-sm, 8px);
    background: var(--hdp-surface-card, var(--hdp-card-bg));
  }
  .st-keyword-field .st-input,
  .st-keyword-field .st-textarea {
    width: 100%;
    max-width: none;
    margin-top: 8px;
  }
  .st-btn--primary {
    background: var(--hdp-primary);
    color: var(--hdp-text-inverse, #fff);
    border-color: var(--hdp-primary);
  }
  .st-btn--primary:hover {
    background: var(--hdp-primary);
  }
  .st-btn--danger {
    color: var(--hdp-danger, #EF4444);
    border-color: var(--hdp-danger, #EF4444);
  }
  .st-btn--danger:hover {
    background: var(--hdp-danger-light, rgba(239,68,68,0.1));
  }
  .st-about-row {
    display: flex;
    justify-content: space-between;
    padding: 8px 0;
    font: inherit;
    font-size: 13px;
    color: var(--hdp-text-secondary);
    gap: 12px;
    min-width: 0;
  }
  .st-about-val {
    font-weight: 600;
    color: var(--hdp-text);
    text-align: right;
    min-width: 0;
    overflow-wrap: anywhere;
    word-break: break-word;
  }
  .st-about-row > span {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .st-section-subtitle {
    font: inherit;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: var(--hdp-text-muted);
    margin: 16px 0 8px 0;
  }
  .st-plan-hero {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 220px);
    gap: 14px;
    align-items: center;
    padding: 14px;
    border-radius: var(--hdp-radius, 14px);
    background: var(--hdp-primary-light, rgba(79,110,247,0.08));
    border: 1px solid var(--hdp-border);
  }
  .st-plan-hero > div {
    min-width: 0;
  }
  .st-plan-hero > .st-btn {
    justify-self: end;
    text-align: center;
    min-width: 0;
  }
  .st-plan-title {
    font: inherit;
    font-size: 15px;
    font-weight: 800;
    color: var(--hdp-text);
    margin-bottom: 4px;
  }
  .st-plan-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 8px;
  }
  .st-plan-pill {
    display: inline-flex;
    align-items: center;
    min-height: 26px;
    padding: 3px 9px;
    border-radius: var(--hdp-radius-pill, 20px);
    background: var(--hdp-surface-card, var(--hdp-card-bg));
    border: 1px solid var(--hdp-border);
    color: var(--hdp-text-secondary);
    font: inherit;
    font-size: 11px;
    font-weight: 700;
    max-width: 100%;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .st-plan-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(132px, 1fr));
    gap: 8px;
    margin-top: 12px;
  }
  .st-plan-choice {
    appearance: none;
    display: flex;
    flex-direction: column;
    min-height: 92px;
    min-width: 0;
    text-align: left;
    border-radius: var(--hdp-radius, 14px);
    border: 1px solid var(--hdp-border);
    background: var(--hdp-card-bg);
    color: var(--hdp-text);
    padding: 10px;
    cursor: pointer;
    transition: all 0.2s ease;
    font: inherit;
    overflow: hidden;
  }
  .st-plan-choice:hover {
    transform: translateY(-2px);
    border-color: var(--hdp-primary);
    background: var(--hdp-surface-raised, var(--hdp-card-bg));
  }
  .st-plan-choice--active {
    border-color: var(--hdp-primary);
    box-shadow: 0 0 0 3px var(--hdp-primary-glow, rgba(79,110,247,0.12));
  }
  .st-plan-swatch {
    height: 28px;
    border-radius: 8px;
    margin-bottom: 8px;
    border: 1px solid var(--hdp-border);
  }
  .st-plan-choice-name {
    font-size: 12px;
    font-weight: 800;
    color: var(--hdp-text);
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .st-plan-choice-desc {
    font-size: 10px;
    color: var(--hdp-text-muted);
    margin-top: 2px;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .st-plan-reasons {
    margin-top: 12px;
    display: grid;
    gap: 6px;
  }
  .st-plan-reason {
    font: inherit;
    font-size: 12px;
    color: var(--hdp-text-secondary);
  }
  .st-order-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-top: 8px;
    width: 100%;
    min-width: 0;
  }
  .st-order-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 7px 10px;
    border-radius: var(--hdp-radius-sm, 8px);
    border: 1px solid var(--hdp-border);
    background: var(--hdp-surface-card, var(--hdp-card-bg));
    min-width: 0;
  }
  .st-order-idx {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: var(--hdp-primary-light, rgba(79,110,247,0.1));
    color: var(--hdp-primary);
    font-size: 11px;
    font-weight: 700;
    flex-shrink: 0;
  }
  .st-order-name {
    flex: 1 1 auto;
    min-width: 0;
    font-size: 13px;
    font-weight: 600;
    color: var(--hdp-text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .st-order-actions {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
  }
  .st-order-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    padding: 0;
    border-radius: 6px;
    border: 1px solid var(--hdp-border);
    background: var(--hdp-surface-raised, var(--hdp-card-bg));
    color: var(--hdp-text);
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.15s ease;
  }
  .st-order-btn:hover:not(:disabled) {
    border-color: var(--hdp-primary);
    color: var(--hdp-primary);
  }
  .st-order-btn:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }
  .st-order-btn:focus-visible {
    outline: 2px solid var(--hdp-primary);
    outline-offset: 2px;
  }
  .st-fav-filter {
    margin-top: 8px;
    width: 100%;
    max-width: 320px;
  }
  .st-chip--hidden {
    display: none !important;
  }
  .hdp-dlg-overlay {
    position: fixed !important;
    inset: 0 !important;
    z-index: 2147483100 !important;
    display: grid !important;
    place-items: center !important;
    padding: 18px !important;
    background: var(--hdp-overlay-bg, rgba(8,12,22,0.48)) !important;
    backdrop-filter: blur(10px);
    box-sizing: border-box !important;
  }
  @keyframes hdpDlgIn {
    from { opacity: 0; transform: translateY(6px) scale(0.985); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }
  .hdp-dlg-box {
    width: min(500px, calc(100vw - 36px));
    max-height: min(86dvh, calc(100vh - 36px));
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 20px;
    border-radius: var(--hdp-radius-lg, 16px);
    background: var(--hdp-modal-bg, var(--hdp-card-bg, #fff));
    border: 1px solid var(--hdp-border, rgba(0,0,0,0.12));
    box-shadow: var(--hdp-shadow-elevated, 0 24px 64px rgba(0,0,0,0.28));
    color: var(--hdp-text, #1a1d26);
    font: 14px/1.5 var(--hdp-font, system-ui, sans-serif);
    overflow: auto;
    box-sizing: border-box;
    animation: hdpDlgIn 0.18s cubic-bezier(0.22, 1, 0.36, 1) both;
  }
  .hdp-dlg-title {
    font-size: 16px;
    font-weight: 800;
    color: var(--hdp-text, #1a1d26);
  }
  .hdp-dlg-msg {
    font-size: 13px;
    color: var(--hdp-text-secondary, #6b7280);
    white-space: pre-wrap;
    word-break: break-word;
  }
  .hdp-dlg-input,
  .hdp-dlg-textarea {
    width: 100%;
    padding: 10px 12px;
    border-radius: var(--hdp-radius-sm, 8px);
    border: 1px solid var(--hdp-border, rgba(0,0,0,0.15));
    background: var(--hdp-surface-card, var(--hdp-card-bg, #fff));
    color: var(--hdp-text, #1a1d26);
    font: inherit;
    font-size: 13px;
    box-sizing: border-box;
  }
  .hdp-dlg-textarea {
    min-height: 120px;
    resize: vertical;
    font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
    font-size: 12px;
  }
  .hdp-dlg-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 4px;
  }
  .hdp-dlg-btn {
    appearance: none;
    min-height: 38px;
    padding: 8px 16px;
    border-radius: 10px;
    border: 1px solid var(--hdp-border, rgba(0,0,0,0.14));
    background: var(--hdp-control-bg, var(--hdp-card-bg, #fff));
    color: var(--hdp-text, #1a1d26);
    font: inherit;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    transition: background 0.16s ease, border-color 0.16s ease, filter 0.16s ease, transform 0.14s ease;
  }
  .hdp-dlg-btn:hover {
    border-color: var(--hdp-primary, #4F6EF7);
    background: var(--hdp-control-bg-hover, var(--hdp-primary-light));
  }
  .hdp-dlg-btn:focus-visible {
    outline: 2px solid var(--hdp-primary, #4F6EF7);
    outline-offset: 2px;
  }
  .hdp-dlg-btn--primary {
    background: var(--hdp-primary, #4F6EF7);
    border-color: var(--hdp-primary, #4F6EF7);
    color: var(--hdp-text-inverse, #fff);
  }
  .hdp-dlg-btn--primary:hover {
    background: var(--hdp-primary, #4F6EF7);
    color: var(--hdp-text-inverse, #fff);
    filter: brightness(1.06);
  }
  .hdp-dlg-btn--danger {
    background: var(--hdp-danger, #EF4444);
    border-color: var(--hdp-danger, #EF4444);
    color: #fff;
  }
  .hdp-dlg-btn--danger:hover {
    background: var(--hdp-danger, #EF4444);
    color: #fff;
    filter: brightness(1.06);
  }
  @media (max-width: 720px) {
    .st-plan-hero { grid-template-columns: 1fr; }
    .st-plan-hero > .st-btn {
      justify-self: stretch;
      width: 100%;
    }
    .st-plan-grid { grid-template-columns: repeat(auto-fit, minmax(132px, 1fr)); }
    .st-row {
      align-items: flex-start;
      flex-wrap: wrap;
    }
    .st-input {
      width: 100%;
      max-width: none;
      flex: 1 1 180px;
    }
    .st-input--wide {
      width: 100%;
      max-width: none;
    }
    .st-btn {
      justify-content: center;
    }
    .st-settings-actions {
      align-items: stretch;
      flex-direction: column;
    }
    .st-settings-actions-buttons {
      width: 100%;
    }
    .st-settings-actions-buttons .st-btn {
      flex: 1 1 120px;
    }
    .st-row > :not(:first-child) {
      flex-basis: 100%;
    }
    .st-row > .st-toggle {
      flex: 0 0 44px;
    }
  }
  @media (max-width: 420px) {
    .st-plan-grid { grid-template-columns: 1fr; }
  }
  `;
}

// ─── Client-Side JS ─────────────────────────────────────────────────────────

export function generateSettingsSectionsJS(): string {
  return `
// ─── Settings Sections JS ────────────────────────────────────────────────

function hdpSettingsById(id) {
  if (typeof window.hdpById === 'function') {
    var found = window.hdpById(id);
    if (found) return found;
  }
  return typeof document !== 'undefined' && document.getElementById ? document.getElementById(id) : null;
}

function hdpSettingsQuery(selector) {
  if (typeof window.hdpQuery === 'function') {
    var found = window.hdpQuery(selector);
    if (found) return found;
  }
  return typeof document !== 'undefined' && document.querySelector ? document.querySelector(selector) : null;
}

function hdpSettingsQueryAll(selector) {
  if (typeof window.hdpQueryAll === 'function') {
    var found = window.hdpQueryAll(selector);
    if (found && found.length) return found;
  }
  return typeof document !== 'undefined' && document.querySelectorAll ? document.querySelectorAll(selector) : [];
}

window.hdpToggleSection = function(id) {
  var el = hdpSettingsById(id);
  if (el) {
    el.classList.toggle('st-section--open');
    var hdr = el.querySelector('.st-section-hdr');
    if (hdr) hdr.setAttribute('aria-expanded', el.classList.contains('st-section--open') ? 'true' : 'false');
  }
};

function hdpLoadRawSettingsConfig() {
  var initial = hdpCloneConfig(window.hdpInitialSettingsConfig || {});
  try {
    var raw = localStorage.getItem('hdp_config');
    if (!raw) return initial;
    var parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return initial;
    var hasInitial = Object.keys(initial).length > 0;
    var pendingSync = localStorage.getItem('hdp_config_pending_sync') === 'true';
    if (hasInitial && !pendingSync) return initial;
    if (!hasInitial) return parsed;
    var merged = typeof hdpDeepMerge === 'function' ? hdpDeepMerge(initial, parsed) : parsed;
    if (initial.permissions) merged.permissions = hdpCloneConfig(initial.permissions);
    return merged;
  } catch(e) {
    return initial;
  }
}

function hdpCloneConfig(value) {
  try {
    return JSON.parse(JSON.stringify(value || {}));
  } catch(e) {
    return {};
  }
}

window.hdpSettingsDraft = hdpCloneConfig(hdpLoadRawSettingsConfig());
window.hdpSavedSettingsBaseline = hdpCloneConfig(window.hdpSettingsDraft);
window.hdpSettingsDirty = false;

window.hdpGetSettingsDraft = function() {
  if (!window.hdpSettingsDraft || typeof window.hdpSettingsDraft !== 'object' || Array.isArray(window.hdpSettingsDraft)) {
    window.hdpSettingsDraft = hdpCloneConfig(hdpLoadRawSettingsConfig());
  }
  return window.hdpSettingsDraft;
};

function hdpSetDraftPath(path, value) {
  var parts = path.split('.');
  var current = window.hdpGetSettingsDraft();
  for (var i = 0; i < parts.length - 1; i++) {
    if (!current[parts[i]] || typeof current[parts[i]] !== 'object' || Array.isArray(current[parts[i]])) {
      current[parts[i]] = {};
    }
    current = current[parts[i]];
  }
  current[parts[parts.length - 1]] = value;
  hdpMarkSettingsDirty();
  return window.hdpGetSettingsDraft();
}

function hdpGetDraftArray(path) {
  var parts = path.split('.');
  var current = window.hdpGetSettingsDraft();
  for (var i = 0; i < parts.length - 1; i++) {
    if (!current[parts[i]] || typeof current[parts[i]] !== 'object' || Array.isArray(current[parts[i]])) {
      current[parts[i]] = {};
    }
    current = current[parts[i]];
  }
  var key = parts[parts.length - 1];
  if (!Array.isArray(current[key])) current[key] = [];
  return current[key];
}

function hdpGetDraftPathValue(path) {
  var parts = String(path || '').split('.');
  var current = window.hdpGetSettingsDraft();
  for (var i = 0; i < parts.length; i++) {
    if (!current || typeof current !== 'object') return undefined;
    current = current[parts[i]];
  }
  return current;
}

function hdpNormalizeSettingsImageUrl(value) {
  if (typeof value !== 'string') return null;
  var text = String(value || '').trim();
  if (!text) return '';
  if (/[\\r\\n)"'\\\\]/.test(text)) return null;
  if (/^data:/i.test(text) && !/^data:image\\//i.test(text)) return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(text) && !/^(https?:|data:image\\/)/i.test(text)) return null;
  if (/^(https?:|data:image\\/)/i.test(text) || text.charAt(0) === '/') return text;
  if (/^(?:\\.{1,2}\\/|\\/)/.test(text)
    || !/^[a-z0-9][a-z0-9._/ -]*$/i.test(text)
    || text.indexOf('//') >= 0
    || text.split('/').some(function(part) { return part === '.' || part === '..'; })) return null;
  return '/local/' + text;
}

function hdpSyncSettingsControlsFromDraft() {
  var controls = typeof window.hdpQueryAll === 'function' ? window.hdpQueryAll('[data-setting]') : [];
  if (!controls.length && typeof document !== 'undefined' && document.querySelectorAll) {
    controls = document.querySelectorAll('[data-setting]');
  }
  for (var i = 0; i < controls.length; i++) {
    var control = controls[i];
    if (!control || !control.getAttribute) continue;
    var path = control.getAttribute('data-setting');
    if (!path) continue;
    var value = hdpGetDraftPathValue(path);
    var item = control.getAttribute('data-value');
    if (item != null && control.classList) {
      var mode = control.getAttribute('data-array-mode');
      var active;
      if (mode === 'include' && value === undefined) {
        active = control.getAttribute('data-default-active') === 'true';
      } else {
        var contains = Array.isArray(value) && value.indexOf(item) >= 0;
        active = mode === 'exclude' ? !contains : contains;
      }
      control.classList.toggle('st-chip--active', active);
      control.setAttribute('aria-pressed', active ? 'true' : 'false');
      continue;
    }
    if (control.getAttribute('role') === 'switch' && control.classList) {
      var on = value === undefined
        ? control.getAttribute('data-default') === 'true'
        : value === true;
      control.classList.toggle('st-toggle--on', on);
      control.classList.toggle('st-toggle--off', !on);
      control.setAttribute('aria-checked', on ? 'true' : 'false');
      continue;
    }
    if ('value' in control) {
      control.value = Array.isArray(value) ? value.join(', ') : (value == null ? '' : String(value));
    }
  }
  var orderLists = hdpSettingsQueryAll('[data-order-list]');
  for (var j = 0; j < orderLists.length; j++) {
    var listEl = orderLists[j];
    var orderPath = listEl && listEl.getAttribute ? listEl.getAttribute('data-order-list') : '';
    if (!orderPath) continue;
    hdpRefreshOrderListDOM(listEl, hdpGetDraftPathValue(orderPath));
  }
}

function hdpMarkSettingsDirty() {
  window.hdpSettingsRevision = (window.hdpSettingsRevision || 0) + 1;
  window.hdpSettingsDirty = true;
  if (typeof document === 'undefined') return;
  var bar = hdpSettingsQuery('.st-settings-actions');
  if (bar) bar.setAttribute('data-dirty', 'true');
  var text = hdpSettingsQuery('.st-settings-actions-text');
  if (text) text.textContent = '有未保存的更改';
  var dots = hdpSettingsQueryAll('[data-hdp-settings-dirty-dot]');
  for (var i = 0; i < dots.length; i++) dots[i].setAttribute('data-dirty', 'true');
}

function hdpMarkSettingsClean() {
  window.hdpSettingsDirty = false;
  if (typeof document === 'undefined') return;
  var bar = hdpSettingsQuery('.st-settings-actions');
  if (bar) bar.setAttribute('data-dirty', 'false');
  var text = hdpSettingsQuery('.st-settings-actions-text');
  if (text) text.textContent = '修改设置后点击保存生效';
  var dots = hdpSettingsQueryAll('[data-hdp-settings-dirty-dot]');
  for (var i = 0; i < dots.length; i++) dots[i].setAttribute('data-dirty', 'false');
}

window.hdpFilterSettingsSections = function(rawQuery) {
  var query = String(rawQuery || '').trim().toLowerCase();
  var sections = hdpSettingsQueryAll('.st-section');
  for (var i = 0; i < sections.length; i++) {
    var sec = sections[i];
    if (!query) {
      if (sec.classList) sec.classList.remove('st-section--filtered-out');
      continue;
    }
    var matched = String(sec.textContent || '').toLowerCase().indexOf(query) !== -1;
    if (sec.classList) {
      sec.classList.toggle('st-section--filtered-out', !matched);
      if (matched) {
        sec.classList.add('st-section--open');
        var hdr = sec.querySelector && sec.querySelector('.st-section-hdr');
        if (hdr) hdr.setAttribute('aria-expanded', 'true');
      }
    }
  }
};

window.hdpPersistSettingsAndReload = function(successDelay, fallbackDelay, configOverride) {
  if (window.hdpSettingsSaving) return;
  window.hdpSettingsSaving = true;
  var revision = window.hdpSettingsRevision || 0;
  var saveId = (window.hdpSettingsSaveId || 0) + 1;
  window.hdpSettingsSaveId = saveId;
  successDelay = successDelay || 800;
  fallbackDelay = fallbackDelay || 1200;
  var showToast = typeof hdpShowToast === 'function' ? hdpShowToast : function() {};
  var config = hdpNormalizeHDPConfig(configOverride || window.hdpGetSettingsDraft()) || {};
  var savedConfig = hdpCloneConfig(config);
  var baselineVisual = window.hdpSavedSettingsBaseline && window.hdpSavedSettingsBaseline.visual;
  var savedVisualDirty = Boolean(window.hdpDraftVisualDirty) || (
    Boolean(savedConfig.visual) && JSON.stringify(savedConfig.visual) !== JSON.stringify(baselineVisual)
  );
  var savedVisualPreview = typeof window.hdpSnapshotVisualPreview === 'function' ? window.hdpSnapshotVisualPreview() : undefined;
  var savedAvatars = (window.hdpAvatarPreviewSnapshots || []).map(function(snapshot) {
    return { avatar: snapshot.avatar, children: Array.prototype.slice.call(snapshot.avatar.childNodes) };
  });
  var backgroundRoot = window.hdpBackgroundPreviewSnapshot && window.hdpBackgroundPreviewSnapshot.root;
  var savedBackground = backgroundRoot ? {
    root: backgroundRoot,
    active: backgroundRoot.classList.contains('hdp-root--image-bg'),
    value: backgroundRoot.style.getPropertyValue('--hdp-dashboard-bg-image'),
    priority: backgroundRoot.style.getPropertyPriority('--hdp-dashboard-bg-image')
  } : undefined;
  function finishSave(message, delay) {
    window.hdpSettingsSaving = false;
    window.hdpSavedSettingsBaseline = hdpCloneConfig(savedConfig);
    if (savedVisualPreview) window.hdpVisualPreviewSnapshot = savedVisualPreview;
    if (savedVisualDirty && savedConfig.visual) {
      try { localStorage.setItem('hdp_visual_config', JSON.stringify(savedConfig.visual)); }
      catch(e) { console.warn('[HDP] Failed to cache saved visual config', e); }
    }
    savedAvatars.forEach(function(saved) {
      var snapshots = window.hdpAvatarPreviewSnapshots || [];
      var snapshot = snapshots.find(function(item) { return item.avatar === saved.avatar; });
      if (snapshot) snapshot.children = saved.children;
    });
    if (savedBackground) window.hdpBackgroundPreviewSnapshot = savedBackground;
    if ((window.hdpSettingsRevision || 0) !== revision) {
      showToast('设置已保存，后续更改仍待保存', 'info');
      return;
    }
    showToast(message, 'success');
    setTimeout(function() {
      if (window.hdpSettingsSaveId === saveId && (window.hdpSettingsRevision || 0) === revision) location.reload();
    }, delay);
  }
  var savedLocally = false;
  try {
    localStorage.setItem('hdp_config', JSON.stringify(savedConfig));
    localStorage.setItem('hdp_config_pending_sync', 'true');
    savedLocally = true;
  } catch(e) {
    console.error('[HDP] Save failed:', e);
  }
  if (typeof hdpSaveToLovelace === 'function') {
    showToast('正在保存设置...', 'info');
    Promise.resolve().then(function() {
      return hdpSaveToLovelace(savedConfig);
    }).then(function() {
      finishSave('设置已保存，正在刷新...', successDelay);
    }).catch(function(err) {
      console.warn('[HDP] Lovelace sync failed', err);
      if (savedLocally) {
        finishSave('已保存到本地，正在刷新...', fallbackDelay);
      } else {
        window.hdpSettingsSaving = false;
        hdpMarkSettingsDirty();
        showToast('设置保存失败，草稿已保留，请重试', 'error');
      }
    });
  } else if (savedLocally) {
    finishSave('已保存，正在刷新...', successDelay);
  } else {
    window.hdpSettingsSaving = false;
    hdpMarkSettingsDirty();
    showToast('设置保存失败，草稿已保留，请重试', 'error');
  }
};

function hdpAvatarImageFailed(image) {
  if (!image || !image.classList || !image.classList.contains('sb-avatar-img')) return;
  var avatar = image.parentNode;
  if (avatar && avatar.classList && avatar.classList.contains('sb-avatar')) {
    avatar.textContent = avatar.getAttribute('data-avatar-fallback') || 'H';
  }
}

function hdpRestoreBrokenAvatars() {
  var avatars = hdpSettingsQueryAll('.sb-avatar');
  for (var a = 0; a < avatars.length; a++) {
    var avatar = avatars[a];
    var brokenImg = avatar.querySelector && avatar.querySelector('.sb-avatar-img');
    var htmlProFallback = avatar.querySelector && avatar.querySelector('.html-pro-image-fallback');
    if (htmlProFallback || (brokenImg && brokenImg.complete && brokenImg.naturalWidth === 0)) {
      avatar.textContent = avatar.getAttribute('data-avatar-fallback') || 'H';
    }
  }
}

(function hdpInitAvatarErrorFallback() {
  if (typeof document === 'undefined') return;
  var shellRoot = typeof window.hdpGetRoot === 'function' ? window.hdpGetRoot() : null;
  var rootNode = shellRoot && shellRoot.getRootNode ? shellRoot.getRootNode() : document;
  if (!window.hdpAvatarErrorHandlerReady && document.addEventListener) {
    window.hdpAvatarErrorHandlerReady = true;
    document.addEventListener('error', function(event) { hdpAvatarImageFailed(event.target); }, true);
  }
  if (rootNode && rootNode !== document && !rootNode.__hdpAvatarErrorBound && rootNode.addEventListener) {
    rootNode.__hdpAvatarErrorBound = true;
    rootNode.addEventListener('error', function(event) { hdpAvatarImageFailed(event.target); }, true);
  }
  var imgs = hdpSettingsQueryAll('.sb-avatar-img');
  for (var i = 0; i < imgs.length; i++) {
    if (imgs[i].addEventListener) {
      imgs[i].addEventListener('error', function(event) { hdpAvatarImageFailed(event.currentTarget || event.target); }, { once: true });
    }
  }
  hdpRestoreBrokenAvatars();
  if (typeof MutationObserver === 'function') {
    var avatars = hdpSettingsQueryAll('.sb-avatar');
    for (var o = 0; o < avatars.length; o++) {
      (function(av) {
        if (av.__hdpAvatarObserved) return;
        av.__hdpAvatarObserved = true;
        var mo = new MutationObserver(function() {
          if (av.querySelector && av.querySelector('.html-pro-image-fallback')) {
            av.textContent = av.getAttribute('data-avatar-fallback') || 'H';
          }
        });
        mo.observe(av, { childList: true });
      })(avatars[o]);
    }
  }
})();

window.hdpSaveSetting = function(path, value) {
  hdpSetDraftPath(path, value);
  if (path === 'dashboard.background_image_url' && typeof document !== 'undefined' && typeof document.getElementById === 'function') {
    var root = hdpSettingsById('hdp-root');
    var backgroundUrl = hdpNormalizeSettingsImageUrl(value);
    if (root) {
      if (!window.hdpBackgroundPreviewSnapshot) {
        window.hdpBackgroundPreviewSnapshot = {
          root: root,
          active: root.classList.contains('hdp-root--image-bg'),
          value: root.style.getPropertyValue('--hdp-dashboard-bg-image'),
          priority: root.style.getPropertyPriority('--hdp-dashboard-bg-image')
        };
      }
      root.classList.toggle('hdp-root--image-bg', Boolean(backgroundUrl));
      if (backgroundUrl) root.style.setProperty('--hdp-dashboard-bg-image', 'url(' + backgroundUrl + ')');
      else root.style.removeProperty('--hdp-dashboard-bg-image');
    }
  }
  if (path === 'dashboard.avatar_url' && typeof document !== 'undefined' && typeof document.querySelectorAll === 'function') {
    var avatarUrl = hdpNormalizeSettingsImageUrl(value);
    var avatars = hdpSettingsQueryAll('.sb-avatar');
    for (var i = 0; i < avatars.length; i++) {
      var avatar = avatars[i];
      if (avatarUrl === null) continue;
      var snapshots = window.hdpAvatarPreviewSnapshots || (window.hdpAvatarPreviewSnapshots = []);
      if (!snapshots.some(function(snapshot) { return snapshot.avatar === avatar; })) {
        snapshots.push({ avatar: avatar, children: Array.prototype.slice.call(avatar.childNodes) });
      }
      if (!avatarUrl) {
        avatar.textContent = avatar.getAttribute('data-avatar-fallback') || 'H';
        continue;
      }
      var image = document.createElement('img');
      image.className = 'sb-avatar-img'; image.setAttribute('alt', 'Dashboard avatar'); image.setAttribute('loading', 'lazy'); image.setAttribute('src', avatarUrl);
      if (!image.parentNode) { avatar.textContent = ''; avatar.appendChild(image); }
    }
  }
};

window.hdpToggleArrayItem = function(path, item) {
  var source = arguments.length > 2 ? arguments[2] : window.event;
  var chip = source && source.classList && source.classList.contains('st-chip')
    ? source
    : hdpClosestSettingsControl(source, '.st-chip');
  var seedFromDom = chip && chip.getAttribute && chip.getAttribute('data-array-mode') === 'include'
    && hdpGetDraftPathValue(path) === undefined;
  var arr = hdpGetDraftArray(path);
  if (seedFromDom && chip.closest) {
    var chipList = chip.closest('.st-chip-list');
    var activeChips = chipList && chipList.querySelectorAll ? chipList.querySelectorAll('.st-chip--active') : [];
    for (var i = 0; i < activeChips.length; i++) {
      var activeVal = activeChips[i].getAttribute && activeChips[i].getAttribute('data-value');
      if (activeVal && arr.indexOf(activeVal) === -1) arr.push(activeVal);
    }
  }
  var idx = arr.indexOf(item);
  if (idx >= 0) arr.splice(idx, 1);
  else arr.push(item);
  hdpMarkSettingsDirty();
  if (chip) {
    var contains = arr.indexOf(item) >= 0;
    var active = chip.getAttribute('data-array-mode') === 'exclude' ? !contains : contains;
    chip.classList.toggle('st-chip--active', active);
    chip.setAttribute('aria-pressed', active ? 'true' : 'false');
  }
};

function hdpRefreshOrderListDOM(listEl, targetOrder) {
  if (!listEl || !listEl.querySelectorAll) return;
  var rowNodes = listEl.querySelectorAll('.st-order-row');
  var rows = [];
  for (var i = 0; i < rowNodes.length; i++) rows.push(rowNodes[i]);
  if (!rows.length) return;
  if (!listEl._hdpInitialOrder) {
    listEl._hdpInitialOrder = rows.map(function(row) {
      return row.getAttribute ? (row.getAttribute('data-order-item') || '') : '';
    });
  }
  var order = Array.isArray(targetOrder) && targetOrder.length ? targetOrder : listEl._hdpInitialOrder;
  var rank = {};
  for (var j = 0; j < order.length; j++) rank[order[j]] = j;
  var initialRank = {};
  for (var k = 0; k < listEl._hdpInitialOrder.length; k++) initialRank[listEl._hdpInitialOrder[k]] = k;
  rows.sort(function(a, b) {
    var aid = a.getAttribute ? (a.getAttribute('data-order-item') || '') : '';
    var bid = b.getAttribute ? (b.getAttribute('data-order-item') || '') : '';
    var ar = Object.prototype.hasOwnProperty.call(rank, aid) ? rank[aid] : (10000 + (initialRank[aid] || 0));
    var br = Object.prototype.hasOwnProperty.call(rank, bid) ? rank[bid] : (10000 + (initialRank[bid] || 0));
    return ar - br;
  });
  for (var m = 0; m < rows.length; m++) {
    var row = rows[m];
    if (listEl.appendChild) listEl.appendChild(row);
    var idxEl = row.querySelector && row.querySelector('.st-order-idx');
    if (idxEl) idxEl.textContent = String(m + 1);
    var upBtn = row.querySelector && row.querySelector('[data-order-dir="-1"]');
    var downBtn = row.querySelector && row.querySelector('[data-order-dir="1"]');
    if (upBtn) {
      upBtn.disabled = m === 0;
      if (m === 0 && upBtn.setAttribute) upBtn.setAttribute('disabled', '');
      else if (upBtn.removeAttribute) upBtn.removeAttribute('disabled');
    }
    if (downBtn) {
      downBtn.disabled = m === rows.length - 1;
      if (m === rows.length - 1 && downBtn.setAttribute) downBtn.setAttribute('disabled', '');
      else if (downBtn.removeAttribute) downBtn.removeAttribute('disabled');
    }
  }
}

window.hdpMoveOrderItem = function(path, itemId, dir, source) {
  if (!path || !itemId || !dir) return;
  var listEl = (source && source.closest) ? source.closest('.st-order-list') : null;
  if (!listEl && typeof document !== 'undefined' && document.querySelector) {
    listEl = document.querySelector('[data-order-list="' + path + '"]');
  }
  var order = [];
  if (listEl && listEl.querySelectorAll) {
    var rows = listEl.querySelectorAll('.st-order-row');
    for (var i = 0; i < rows.length; i++) {
      var id = rows[i].getAttribute && rows[i].getAttribute('data-order-item');
      if (id) order.push(id);
    }
    if (!listEl._hdpInitialOrder && order.length) listEl._hdpInitialOrder = order.slice();
  }
  if (!order.length) {
    order = hdpGetDraftArray(path).slice();
  }
  var idx = order.indexOf(itemId);
  var nextIdx = idx + Number(dir);
  if (idx < 0 || nextIdx < 0 || nextIdx >= order.length) return;
  var swapped = order[idx];
  order[idx] = order[nextIdx];
  order[nextIdx] = swapped;
  hdpSetDraftPath(path, order);
  if (listEl) hdpRefreshOrderListDOM(listEl, order);
};

window.hdpFilterFavoriteChips = function(query, source) {
  var q = String(query || '').trim().toLowerCase();
  var scope = (source && source.closest && source.closest('.st-section-body')) || document;
  if (!scope || !scope.querySelectorAll) return;
  var chips = scope.querySelectorAll('.st-chip[data-setting="home.favorite_entities"]');
  for (var i = 0; i < chips.length; i++) {
    var chip = chips[i];
    var hay = ((chip.textContent || '') + ' ' + (chip.getAttribute ? (chip.getAttribute('data-value') || '') : '')).toLowerCase();
    if (chip.classList) chip.classList.toggle('st-chip--hidden', Boolean(q && hay.indexOf(q) === -1));
  }
};

window.hdpSaveKeywordList = function(path, value) {
  var arr = String(value || '')
    .split(/[,，\\n]/)
    .map(function(item) { return item.trim().toLowerCase(); })
    .filter(function(item, index, list) { return item && list.indexOf(item) === index; });
  hdpSetDraftPath(path, arr);
};

function hdpStageSettingsForm(sourceControl) {
  var root = sourceControl && sourceControl.getRootNode ? sourceControl.getRootNode() : document;
  if (!root || !root.querySelectorAll) return true;
  var fields = root.querySelectorAll('[data-setting]:not([data-action])');
  for (var i = 0; i < fields.length; i++) {
    var field = fields[i];
    var path = field.getAttribute && field.getAttribute('data-setting');
    if (!path) continue;
    if (field.getAttribute('data-value-type') === 'keyword-list') {
      window.hdpSaveKeywordList(path, field.value);
      continue;
    }
    var value = field.type === 'url' ? hdpNormalizeSettingsImageUrl(field.value) : field.value;
    if (field.type === 'url' && value === null) {
      if (field.setCustomValidity) {
        field.setCustomValidity('请输入 HTTP(S)、/local/ 或相对图片路径');
        if (field.reportValidity) field.reportValidity();
        field.setCustomValidity('');
      }
      if (typeof hdpShowToast === 'function') hdpShowToast('图片地址无效，设置未保存', 'error');
      return false;
    }
    if (field.type === 'url') field.value = value;
    hdpSetDraftPath(path, value);
  }
  return true;
}

window.hdpCommitSettings = function() {
  if (window.hdpSettingsSaving) return;
  if (window.hdpDraftVisualDirty && typeof window.hdpLoadDraftVisualConfig === 'function') {
    var visual = window.hdpLoadDraftVisualConfig();
    hdpSetDraftPath('visual', visual);
  }
  window.hdpPersistSettingsAndReload(700, 1000, window.hdpGetSettingsDraft());
};

window.hdpCancelSettings = function() {
  if (window.hdpSettingsSaving) {
    if (typeof hdpShowToast === 'function') hdpShowToast('正在保存，请稍后再取消未保存的更改', 'info');
    return;
  }
  window.hdpSettingsRevision = (window.hdpSettingsRevision || 0) + 1;
  if (typeof window.hdpRestoreVisualDraftPreview === 'function') window.hdpRestoreVisualDraftPreview();
  var background = window.hdpBackgroundPreviewSnapshot;
  if (background) {
    background.root.classList.toggle('hdp-root--image-bg', background.active);
    if (background.value) background.root.style.setProperty('--hdp-dashboard-bg-image', background.value, background.priority);
    else background.root.style.removeProperty('--hdp-dashboard-bg-image');
    window.hdpBackgroundPreviewSnapshot = undefined;
  }
  (window.hdpAvatarPreviewSnapshots || []).forEach(function(snapshot) {
    snapshot.avatar.textContent = '';
    snapshot.children.forEach(function(child) { snapshot.avatar.appendChild(child); });
  });
  window.hdpAvatarPreviewSnapshots = undefined;
  window.hdpSettingsDraft = hdpCloneConfig(window.hdpSavedSettingsBaseline || hdpLoadRawSettingsConfig());
  window.hdpDraftVisualConfig = undefined;
  window.hdpDraftVisualDirty = false;
  if (typeof window.hdpSyncVisualDraftControls === 'function') {
    window.hdpSyncVisualDraftControls(window.hdpSettingsDraft.visual || {});
  }
  hdpSyncSettingsControlsFromDraft();
  hdpMarkSettingsClean();
  if (typeof hdpShowToast === 'function') hdpShowToast('已放弃未保存更改', 'info');
};

function hdpClosestSettingsControl(e, selector) {
  if (e && e.target && e.target.closest) {
    var direct = e.target.closest(selector);
    if (direct) return direct;
  }
  var path = e && typeof e.composedPath === 'function' ? e.composedPath() : [];
  for (var i = 0; i < path.length; i++) {
    if (path[i] && path[i].matches && path[i].matches(selector)) return path[i];
  }
  return null;
}

function hdpClosestSettingsAction(e) {
  return hdpClosestSettingsControl(e, '[data-action]');
}

if (!window.hdpSettingsCommandHandlerReady) {
  window.hdpSettingsCommandHandlerReady = true;
  document.addEventListener('click', function(e) {
    var control = hdpClosestSettingsAction(e);
    if (!control) return;
    var action = control.getAttribute('data-action');
    if (action === 'save-settings' || action === 'cancel-settings') {
      e.preventDefault();
      e.stopPropagation();
      if (action === 'save-settings') {
        if (hdpStageSettingsForm(control)) window.hdpCommitSettings();
      }
      else window.hdpCancelSettings();
      return;
    }
    if (action === 'toggle-section') {
      e.preventDefault();
      window.hdpToggleSection(control.getAttribute('data-section') || '');
      return;
    }
    if (action === 'jump-settings-section') {
      e.preventDefault();
      var targetSecId = control.getAttribute('data-section') || '';
      var targetSec = targetSecId ? hdpSettingsById(targetSecId) : null;
      if (targetSec) {
        if (targetSec.classList) {
          targetSec.classList.remove('st-section--filtered-out');
          targetSec.classList.add('st-section--open');
        }
        var targetHdr = targetSec.querySelector && targetSec.querySelector('.st-section-hdr');
        if (targetHdr) targetHdr.setAttribute('aria-expanded', 'true');
        if (typeof targetSec.scrollIntoView === 'function') targetSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }
    if (action === 'toggle-setting') {
      e.preventDefault();
      var path = control.getAttribute('data-setting') || '';
      var isOn = control.classList.contains('st-toggle--on');
      window.hdpSaveSetting(path, !isOn);
      control.classList.toggle('st-toggle--on', !isOn);
      control.classList.toggle('st-toggle--off', isOn);
      control.setAttribute('aria-checked', !isOn ? 'true' : 'false');
      return;
    }
    if (action === 'apply-design-plan' || action === 'apply-recommended-design') {
      e.preventDefault();
      try {
        var plan = JSON.parse(control.getAttribute('data-design-plan') || 'null');
        if (plan && typeof window.hdpApplyDesignPlan === 'function') window.hdpApplyDesignPlan(plan);
      } catch(err) {
        if (typeof hdpShowToast === 'function') hdpShowToast('设计方案数据无效', 'error');
      }
      return;
    }
    if (action === 'refresh-themes' || action === 'export-config' || action === 'import-config' || action === 'reset-config') {
      e.preventDefault();
      if (action === 'refresh-themes' && typeof window.hdpRefreshThemes === 'function') window.hdpRefreshThemes();
      else if (action === 'export-config' && typeof window.hdpExportConfig === 'function') window.hdpExportConfig();
      else if (action === 'import-config' && typeof window.hdpImportConfig === 'function') window.hdpImportConfig();
      else if (action === 'reset-config' && typeof window.hdpResetConfig === 'function') window.hdpResetConfig();
      return;
    }
    if (action === 'move-order-item') {
      e.preventDefault();
      var orderPath = control.getAttribute('data-order-setting') || '';
      var orderItem = control.getAttribute('data-order-item') || '';
      var orderDir = Number(control.getAttribute('data-order-dir') || '0');
      if (orderPath && orderItem && orderDir) {
        window.hdpMoveOrderItem(orderPath, orderItem, orderDir, control);
      }
      return;
    }
    if (control.classList && control.classList.contains('st-chip')) {
      var settingPath = control.getAttribute('data-setting');
      var value = control.getAttribute('data-value');
      if (!settingPath || value == null) return;
      e.preventDefault();
      window.hdpToggleArrayItem(settingPath, value, control);
    }
  }, true);
  document.addEventListener('keydown', function(e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var control = hdpClosestSettingsAction(e);
    if (!control) return;
    var action = control.getAttribute('data-action');
    if (action !== 'toggle-section'
      && action !== 'toggle-setting'
      && action !== 'toggle-auto-dark'
      && action !== 'toggle-auto-mood'
      && action !== 'toggle-card-shadow') return;
    e.preventDefault();
    control.click();
  });
  document.addEventListener('change', function(e) {
    var control = hdpClosestSettingsControl(e, '[data-setting]');
    if (!control || control.getAttribute('data-action')) return;
    if (control.getAttribute('data-value-type') === 'keyword-list') {
      window.hdpSaveKeywordList(control.getAttribute('data-setting'), control.value);
      return;
    }
    var path = control.getAttribute('data-setting');
    if (!path) return;
    var value = control.type === 'url' ? hdpNormalizeSettingsImageUrl(control.value) : control.value;
    if (control.type === 'url' && value === null) {
      if (control.setCustomValidity) {
        control.setCustomValidity('请输入 HTTP(S)、/local/ 或相对图片路径');
        if (control.reportValidity) control.reportValidity();
        control.setCustomValidity('');
      }
      var previous = hdpGetDraftPathValue(path);
      control.value = previous == null ? '' : String(previous);
      if (typeof hdpShowToast === 'function') hdpShowToast('图片地址无效，未修改设置', 'error');
      return;
    }
    if (control.type === 'url') control.value = value;
    window.hdpSaveSetting(path, value);
  }, true);
  document.addEventListener('input', function(e) {
    var settingsSearch = hdpClosestSettingsControl(e, '[data-settings-search="true"]');
    if (settingsSearch && settingsSearch.getAttribute && settingsSearch.getAttribute('data-settings-search') === 'true') {
      window.hdpFilterSettingsSections(settingsSearch.value);
      return;
    }
    var favFilter = hdpClosestSettingsControl(e, '[data-settings-filter="favorites"]');
    if (favFilter && favFilter.getAttribute && favFilter.getAttribute('data-settings-filter') === 'favorites') {
      window.hdpFilterFavoriteChips(favFilter.value, favFilter);
      return;
    }
    var control = hdpClosestSettingsControl(e, '[data-value-type="keyword-list"][data-setting]');
    if (!control) return;
    window.hdpSaveKeywordList(control.getAttribute('data-setting'), control.value);
  }, true);
}

window.hdpOpenDialog = function(options) {
  options = options || {};
  if (typeof document === 'undefined' || !document.createElement || !document.body) {
    return false;
  }
  if (document.head && !document.getElementById('hdp-dlg-global-style')) {
    var dlgStyle = document.createElement('style');
    dlgStyle.id = 'hdp-dlg-global-style';
    dlgStyle.textContent = '.hdp-dlg-overlay{position:fixed!important;inset:0!important;z-index:2147483100!important;display:grid!important;place-items:center!important;padding:18px!important;background:var(--hdp-overlay-bg,rgba(8,12,22,.48))!important;backdrop-filter:blur(10px);box-sizing:border-box!important}.hdp-dlg-box{width:min(500px,calc(100vw - 36px));max-height:min(86dvh,calc(100vh - 36px));display:flex;flex-direction:column;gap:12px;padding:20px;border-radius:var(--hdp-radius-lg,16px);background:var(--hdp-modal-bg,var(--hdp-card-bg,#fff));border:1px solid var(--hdp-border,rgba(0,0,0,.12));box-shadow:var(--hdp-shadow-elevated,0 24px 64px rgba(0,0,0,.28));color:var(--hdp-text,#1a1d26);font:14px/1.5 var(--hdp-font,system-ui,sans-serif);overflow:auto;box-sizing:border-box}.hdp-dlg-title{font-size:16px;font-weight:800;color:var(--hdp-text,#1a1d26)}.hdp-dlg-msg{font-size:13px;color:var(--hdp-text-secondary,#6b7280);white-space:pre-wrap;word-break:break-word}.hdp-dlg-input,.hdp-dlg-textarea{width:100%;padding:10px 12px;border-radius:var(--hdp-radius-sm,8px);border:1px solid var(--hdp-border,rgba(0,0,0,.15));background:var(--hdp-surface-card,var(--hdp-card-bg,#fff));color:var(--hdp-text,#1a1d26);font:inherit;font-size:13px;box-sizing:border-box}.hdp-dlg-textarea{min-height:120px;resize:vertical;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:12px}.hdp-dlg-actions{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;margin-top:4px}.hdp-dlg-btn{appearance:none;min-height:38px;padding:8px 16px;border-radius:10px;border:1px solid var(--hdp-border,rgba(0,0,0,.14));background:var(--hdp-control-bg,var(--hdp-card-bg,#fff));color:var(--hdp-text,#1a1d26);font:inherit;font-size:13px;font-weight:700;cursor:pointer}.hdp-dlg-btn--primary{background:var(--hdp-primary,#4F6EF7);border-color:var(--hdp-primary,#4F6EF7);color:var(--hdp-text-inverse,#fff)}.hdp-dlg-btn--danger{background:var(--hdp-danger,#EF4444);border-color:var(--hdp-danger,#EF4444);color:#fff}';
    document.head.appendChild(dlgStyle);
  }
  var prev = document.getElementById('hdp-dialog-overlay');
  if (prev && prev.remove) prev.remove();
  var overlay = document.createElement('div');
  overlay.id = 'hdp-dialog-overlay';
  overlay.className = 'hdp-dlg-overlay';
  overlay.setAttribute('data-hdp-dialog', 'true');
  if (typeof hdpApplyThemeVarsToOverlay === 'function') hdpApplyThemeVarsToOverlay(overlay);
  var box = document.createElement('div');
  box.className = 'hdp-dlg-box';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  if (options.title) {
    var titleEl = document.createElement('div');
    titleEl.className = 'hdp-dlg-title';
    titleEl.textContent = String(options.title);
    box.appendChild(titleEl);
  }
  if (options.message) {
    var msgEl = document.createElement('div');
    msgEl.className = 'hdp-dlg-msg';
    msgEl.textContent = String(options.message);
    box.appendChild(msgEl);
  }
  var inputEl = null;
  if (options.kind === 'prompt' || options.kind === 'textarea') {
    inputEl = document.createElement(options.kind === 'textarea' ? 'textarea' : 'input');
    inputEl.className = options.kind === 'textarea' ? 'hdp-dlg-textarea' : 'hdp-dlg-input';
    if (options.kind === 'prompt') inputEl.type = 'text';
    if (options.placeholder) inputEl.placeholder = String(options.placeholder);
    if (options.defaultValue != null) inputEl.value = String(options.defaultValue);
    if (options.readOnly) inputEl.readOnly = true;
    box.appendChild(inputEl);
  }
  var actions = document.createElement('div');
  actions.className = 'hdp-dlg-actions';
  var closed = false;
  function cleanup() {
    if (closed) return;
    closed = true;
    if (document.removeEventListener) document.removeEventListener('keydown', onKeyDown, true);
    if (overlay.remove) overlay.remove();
    else if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
  }
  function cancel() {
    cleanup();
    if (typeof options.onCancel === 'function') options.onCancel();
  }
  function confirmAction() {
    var val = inputEl ? inputEl.value : true;
    cleanup();
    if (typeof options.onConfirm === 'function') options.onConfirm(val);
  }
  function onKeyDown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      cancel();
    } else if (e.key === 'Enter' && options.kind === 'prompt' && document.activeElement === inputEl) {
      e.preventDefault();
      confirmAction();
    }
  }
  if (options.copyable && inputEl) {
    var copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'hdp-dlg-btn';
    copyBtn.textContent = '复制内容';
    copyBtn.addEventListener('click', function() {
      var text = inputEl.value;
      var done = function() {
        if (typeof hdpShowToast === 'function') hdpShowToast('已复制到剪贴板', 'success');
      };
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function() {
          if (inputEl.select) inputEl.select();
          try { document.execCommand && document.execCommand('copy'); } catch(e) {}
          done();
        });
      } else {
        if (inputEl.select) inputEl.select();
        try { document.execCommand && document.execCommand('copy'); } catch(e) {}
        done();
      }
    });
    actions.appendChild(copyBtn);
  }
  if (options.kind !== 'alert' && !options.readOnly) {
    var cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'hdp-dlg-btn';
    cancelBtn.setAttribute('data-dlg-action', 'cancel');
    cancelBtn.textContent = options.cancelText || '取消';
    cancelBtn.addEventListener('click', cancel);
    actions.appendChild(cancelBtn);
  }
  var okBtn = document.createElement('button');
  okBtn.type = 'button';
  okBtn.className = 'hdp-dlg-btn ' + (options.danger ? 'hdp-dlg-btn--danger' : 'hdp-dlg-btn--primary');
  okBtn.setAttribute('data-dlg-action', 'confirm');
  okBtn.textContent = options.confirmText || (options.kind === 'alert' || options.readOnly ? '知道了' : '确定');
  okBtn.addEventListener('click', confirmAction);
  actions.appendChild(okBtn);
  box.appendChild(actions);
  overlay.appendChild(box);
  overlay.addEventListener('click', function(e) {
    if (e.target === overlay) cancel();
  });
  document.body.appendChild(overlay);
  if (document.addEventListener) document.addEventListener('keydown', onKeyDown, true);
  if (inputEl && inputEl.focus) {
    inputEl.focus();
    if (options.readOnly && inputEl.select) inputEl.select();
  } else if (okBtn.focus) {
    okBtn.focus();
  }
  return true;
};

window.hdpNotify = function(message, type) {
  if (typeof hdpShowToast === 'function') {
    hdpShowToast(message, type || 'info');
    return;
  }
  if (window.hdpOpenDialog({ kind: 'alert', title: type === 'error' ? '提示' : '通知', message: message })) return;
  if (typeof alert === 'function') alert(message);
};

window.hdpResetConfig = function() {
  var runReset = function() {
    hdpClearConfig();
    var resetConfig = hdpLoadConfig();
    var reload = function() { location.reload(); };
    if (typeof hdpShowToast === 'function') hdpShowToast('正在重置配置...', 'info');
    if (typeof hdpSaveToLovelace === 'function') {
      hdpSaveToLovelace(resetConfig).then(reload).catch(function(err) {
        console.warn('[HDP] Lovelace reset sync failed, cleared locally only', err);
        reload();
      });
    } else {
      reload();
    }
  };
  if (window.hdpOpenDialog({
    kind: 'confirm',
    title: '重置所有设置',
    message: '确定重置所有设置？此操作不可撤销。',
    confirmText: '确认重置',
    danger: true,
    onConfirm: runReset
  })) return;
  if (typeof confirm === 'function' && confirm('确定重置所有设置？此操作不可撤销。')) runReset();
};

function hdpGetActiveConfigForExport() {
  var hasLocal = false;
  try { hasLocal = Boolean(localStorage.getItem('hdp_config')); } catch(e) {}
  var localCfg = hdpLoadConfig();
  if (!hasLocal && window.hdpInitialSettingsConfig && typeof window.hdpInitialSettingsConfig === 'object') {
    return typeof hdpDeepMerge === 'function'
      ? hdpDeepMerge(localCfg, JSON.parse(JSON.stringify(window.hdpInitialSettingsConfig)))
      : JSON.parse(JSON.stringify(window.hdpInitialSettingsConfig));
  }
  return localCfg;
}

window.hdpExportConfig = function() {
  var config = hdpGetActiveConfigForExport();
  var json = JSON.stringify(config, null, 2);
  var blob = new Blob([json], { type: 'application/json' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = 'hdp-config.json';
  a.click();
  setTimeout(function() { try { URL.revokeObjectURL(url); } catch(e) {} }, 1000);
};

window.hdpImportConfig = function() {
  var input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json';
  input.onchange = function(e) {
    var file = e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function(ev) {
      try {
        var config = JSON.parse(ev.target.result);
        if (!config || typeof config !== 'object' || Array.isArray(config)) {
          throw new Error('配置文件格式不正确');
        }
        var normalized = hdpNormalizeHDPConfig(config);
        if (!normalized) {
          throw new Error('配置文件格式不正确');
        }
        hdpClearConfig();
        if (normalized.visual && normalized.visual.theme && !normalized.visual.theme_id) {
          normalized.visual.theme_id = normalized.visual.theme;
        }
        hdpSaveConfig(normalized);
        if (normalized.visual && typeof normalized.visual === 'object') {
          try { localStorage.setItem('hdp_visual_config', JSON.stringify(normalized.visual)); } catch(e) {}
        }
        var reload = function() {
          window.hdpNotify('配置已导入，页面将刷新', 'success');
          setTimeout(function() { location.reload(); }, 600);
        };
        if (typeof hdpSaveToLovelace === 'function') {
          hdpSaveToLovelace(hdpLoadConfig()).then(reload).catch(function(err) {
            console.warn('[HDP] Lovelace import sync failed, saved locally only', err);
            reload();
          });
        } else {
          reload();
        }
      } catch(err) {
        window.hdpNotify('导入失败: ' + err.message, 'error');
      }
    };
    reader.readAsText(file);
  };
  input.click();
};

function hdpBase64UrlEncode(value) {
  return btoa(unescape(encodeURIComponent(value))).replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/g, '');
}

function hdpBase64UrlDecode(value) {
  var normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  while (normalized.length % 4) normalized += '=';
  return decodeURIComponent(escape(atob(normalized)));
}

var HDP_KNOWN_ENTITY_DOMAINS = {
  ai_task:1, alarm_control_panel:1, alert:1, assist_satellite:1, automation:1,
  binary_sensor:1, button:1, calendar:1, camera:1, climate:1, conversation:1,
  counter:1, cover:1, date:1, datetime:1, device_tracker:1, event:1, fan:1,
  geo_location:1, group:1, humidifier:1, image:1, input_boolean:1, input_button:1,
  input_datetime:1, input_number:1, input_select:1, input_text:1, lawn_mower:1,
  light:1, lock:1, media_player:1, notify:1, number:1, persistent_notification:1,
  person:1, plant:1, proximity:1, remote:1, scene:1, schedule:1, script:1,
  select:1, sensor:1, siren:1, stt:1, sun:1, switch:1, text:1, time:1, timer:1,
  todo:1, tts:1, update:1, vacuum:1, valve:1, wake_word:1, water_heater:1,
  weather:1, zone:1
};

function hdpIsKnownEntityId(candidate) {
  var str = String(candidate || '');
  var dot = str.indexOf('.');
  if (dot <= 0 || dot === str.length - 1) return false;
  var domain = str.slice(0, dot);
  var objectId = str.slice(dot + 1);
  return Boolean(HDP_KNOWN_ENTITY_DOMAINS[domain]) && /^[a-z0-9_]+$/.test(objectId);
}

function hdpParseEntitySlotKey(key) {
  var prefixes = ['entity.', 'home.favorites.', 'home.people.'];
  for (var i = 0; i < prefixes.length; i++) {
    if (key.indexOf(prefixes[i]) !== 0) continue;
    var candidate = key.slice(prefixes[i].length);
    if (hdpIsKnownEntityId(candidate)) {
      return { prefix: prefixes[i], entityId: candidate };
    }
  }
  return null;
}

function hdpExtractEntityIds(value) {
  var found = {};
  var re = /\\b([a-z_]+\\.[a-z0-9_]+)\\b/g;
  function walk(item) {
    if (typeof item === 'string') {
      var match;
      while ((match = re.exec(item))) {
        if (hdpIsKnownEntityId(match[1])) found[match[1]] = true;
      }
      re.lastIndex = 0;
    } else if (Array.isArray(item)) {
      item.forEach(walk);
    } else if (item && typeof item === 'object') {
      Object.keys(item).forEach(function(key) {
        if (key === 'hidden_device_types') return;
        var parsedKey = hdpParseEntitySlotKey(key);
        if (parsedKey) found[parsedKey.entityId] = true;
        walk(item[key]);
      });
    }
  }
  walk(value);
  return Object.keys(found).sort();
}

function hdpApplyEntityMapping(value, mapping) {
  if (!mapping || !Object.keys(mapping).length) return value;
  if (typeof value === 'string') {
    var result = value;
    Object.keys(mapping).sort(function(a, b) { return b.length - a.length; }).forEach(function(from) {
      result = hdpReplaceEntityId(result, from, mapping[from]);
    });
    return result;
  }
  if (Array.isArray(value)) return value.map(function(item) { return hdpApplyEntityMapping(item, mapping); });
  if (value && typeof value === 'object') {
    var mapped = {};
    Object.keys(value).forEach(function(key) {
      if (key === 'hidden_device_types') {
        mapped[key] = value[key];
        return;
      }
      var parsedKey = hdpParseEntitySlotKey(key);
      var nextKey = parsedKey && mapping[parsedKey.entityId]
        ? parsedKey.prefix + mapping[parsedKey.entityId]
        : key;
      mapped[nextKey] = hdpApplyEntityMapping(value[key], mapping);
    });
    return mapped;
  }
  return value;
}

function hdpEscapeRegExp(value) {
  var slash = String.fromCharCode(92);
  var specials = slash + '^$.*+?()[]{}|';
  return String(value).split('').map(function(ch) {
    return specials.indexOf(ch) >= 0 ? slash + ch : ch;
  }).join('');
}

function hdpReplaceEntityId(value, from, to) {
  var escaped = hdpEscapeRegExp(from);
  return String(value).replace(new RegExp('(^|[^a-z0-9_])(' + escaped + ')(?=$|[^a-z0-9_])', 'g'), '$1' + to);
}

function hdpBuildEntityMapping(sourceEntities) {
  var hass = typeof hdpFindHass === 'function' ? hdpFindHass() : null;
  var states = hass && hass.states ? hass.states : {};
  var registry = hass && hass.entities ? hass.entities : {};
  var areas = hass && hass.areas ? hass.areas : {};
  var devices = hass && hass.devices ? hass.devices : {};
  var mapping = {};
  var matches = [];
  var unmapped = [];
  var used = {};
  function isVisibleEntity(entityId) {
    var entry = registry[entityId];
    return !(entry && (entry.disabled_by || entry.hidden_by));
  }

  function tokens(value) {
    return String(value || '').toLowerCase().replace(/[^a-z0-9_]+/g, '_').split(/[_\\s]+/).filter(function(t) { return t.length > 1; });
  }
  function stripDomain(entityId) {
    var idx = String(entityId || '').indexOf('.');
    return idx === -1 ? entityId : String(entityId).slice(idx + 1);
  }
  function score(source, target) {
    var sourceTokens = tokens(source);
    var targetTokens = tokens(target);
    var targetSet = {};
    targetTokens.forEach(function(t) { targetSet[t] = true; });
    return sourceTokens.reduce(function(total, t) { return total + (targetSet[t] ? t.length : 0); }, 0);
  }
  function areaName(entityId) {
    var entry = registry[entityId] || {};
    var areaId = entry.area_id;
    if (!areaId && entry.device_id && devices[entry.device_id]) areaId = devices[entry.device_id].area_id;
    if (!areaId && states[entityId] && states[entityId].attributes) areaId = states[entityId].attributes.area_id;
    return areaId && areas[areaId] ? (areas[areaId].name || areaId) : (areaId || '');
  }
  function deviceText(entityId) {
    var entry = registry[entityId] || {};
    var device = entry.device_id ? devices[entry.device_id] : null;
    if (!device) return '';
    return [device.name, device.name_by_user, device.manufacturer, device.model].filter(Boolean).join(' ');
  }

  sourceEntities.forEach(function(sourceId) {
    if (states[sourceId] && !used[sourceId] && isVisibleEntity(sourceId)) {
      mapping[sourceId] = sourceId;
      matches.push({ source: sourceId, target: sourceId, score: 999, confidence: 'exact' });
      used[sourceId] = true;
      return;
    }
    var domain = sourceId.split('.')[0];
    var best = null;
    Object.keys(states).forEach(function(entityId) {
      if (used[entityId] || entityId.split('.')[0] !== domain) return;
      if (!isVisibleEntity(entityId)) return;
      var friendly = states[entityId].attributes && states[entityId].attributes.friendly_name || '';
      var registryName = registry[entityId] && registry[entityId].name || '';
      var s = score(stripDomain(sourceId), stripDomain(entityId) + ' ' + friendly + ' ' + registryName + ' ' + deviceText(entityId) + ' ' + areaName(entityId));
      if (!best || s > best.score) best = { id: entityId, score: s };
    });
    if (best && best.score > 0) {
      mapping[sourceId] = best.id;
      matches.push({
        source: sourceId,
        target: best.id,
        score: best.score,
        confidence: best.score >= 12 ? 'high' : (best.score >= 6 ? 'medium' : 'low')
      });
      used[best.id] = true;
    } else {
      unmapped.push(sourceId);
    }
  });

  return { mapping: mapping, matches: matches, unmapped: unmapped };
}

function hdpSaveImportReport(kind, mapping) {
  var report = {
    kind: kind,
    imported_at: new Date().toISOString(),
    mapped_count: mapping && mapping.matches ? mapping.matches.length : 0,
    unmapped_count: mapping && mapping.unmapped ? mapping.unmapped.length : 0,
    matches: mapping && mapping.matches ? mapping.matches : [],
    unmapped: mapping && mapping.unmapped ? mapping.unmapped : []
  };
  try { localStorage.setItem('hdp_last_import_report', JSON.stringify(report)); } catch(e) {}
  return report;
}

function hdpSanitizeCardSkin(value) {
  var allowed = ['classic', 'glass', 'gradient', 'aurora', 'soft', 'neon', 'soft-data'];
  return allowed.indexOf(value) >= 0 ? value : 'classic';
}

function hdpSanitizeLayoutDensity(value) {
  var allowed = ['compact', 'standard', 'spacious'];
  return allowed.indexOf(value) >= 0 ? value : 'standard';
}

function hdpNormalizeStringArray(value) {
  if (!Array.isArray(value)) return [];
  return value.filter(function(item) { return typeof item === 'string' && item.length > 0; });
}

function hdpMergeStringArrays() {
  var seen = {};
  var result = [];
  Array.prototype.slice.call(arguments).forEach(function(value) {
    hdpNormalizeStringArray(value).forEach(function(item) {
      if (seen[item]) return;
      seen[item] = true;
      result.push(item);
    });
  });
  return result;
}

function hdpNormalizeCardSizes(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined;
  var allowed = ['sm', 'md', 'lg', 'wide', 'tall'];
  var result = {};
  Object.keys(value).forEach(function(key) {
    if (key && allowed.indexOf(value[key]) >= 0) result[key] = value[key];
  });
  return Object.keys(result).length ? result : undefined;
}

function hdpNormalizeSkinMap(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined;
  var allowed = ['classic', 'glass', 'gradient', 'aurora', 'soft', 'neon', 'soft-data'];
  var result = {};
  Object.keys(value).forEach(function(key) {
    if (key && allowed.indexOf(value[key]) >= 0) result[key] = value[key];
  });
  return Object.keys(result).length ? result : undefined;
}

function hdpNormalizeTimeMoods(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined;
  var periods = ['dawn', 'day', 'dusk', 'night', 'midnight'];
  var moods = ['coral', 'abyss', 'forest', 'amber', 'mono', 'neon'];
  var result = {};
  periods.forEach(function(period) {
    if (moods.indexOf(value[period]) >= 0) result[period] = value[period];
  });
  return Object.keys(result).length ? result : undefined;
}

function hdpNormalizeVisualConfig(config) {
  if (!config || typeof config !== 'object' || Array.isArray(config)) return undefined;
  var normalized = Object.assign({}, config);
  if (normalized.card_style) normalized.card_style = hdpSanitizeCardSkin(normalized.card_style);
  if (normalized.layout_density) normalized.layout_density = hdpSanitizeLayoutDensity(normalized.layout_density);
  var cardSizes = hdpNormalizeCardSizes(normalized.card_sizes);
  if (cardSizes) normalized.card_sizes = cardSizes;
  else delete normalized.card_sizes;
  var areaSkins = hdpNormalizeSkinMap(normalized.area_skins);
  if (areaSkins) normalized.area_skins = areaSkins;
  else delete normalized.area_skins;
  var timeMoods = hdpNormalizeTimeMoods(normalized.time_moods);
  if (timeMoods) normalized.time_moods = timeMoods;
  else delete normalized.time_moods;
  return normalized;
}

function hdpNormalizeBlueprints(value) {
  if (!Array.isArray(value)) return [];
  return value.filter(function(page) {
    return page && typeof page === 'object'
      && typeof page.id === 'string'
      && typeof page.name === 'string'
      && typeof page.blueprint_yaml === 'string'
      && page.card && typeof page.card === 'object' && !Array.isArray(page.card);
  }).map(function(page) {
    var normalized = Object.assign({}, page);
    normalized.icon = typeof page.icon === 'string' && page.icon ? page.icon : 'mdi:puzzle';
    normalized.inputs = page.inputs && typeof page.inputs === 'object' && !Array.isArray(page.inputs) ? page.inputs : {};
    return normalized;
  });
}

function hdpNormalizeFreeformRect(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined;
  var x = Number(value.x);
  var y = Number(value.y);
  var width = Number(value.width);
  var height = Number(value.height);
  if (!isFinite(x) || !isFinite(y) || !isFinite(width) || !isFinite(height)) return undefined;
  return {
    x: Math.max(0, Math.min(8192, Math.round(x))),
    y: Math.max(0, Math.min(32768, Math.round(y))),
    width: Math.max(150, Math.min(8192, Math.round(width))),
    height: Math.max(96, Math.min(32768, Math.round(height)))
  };
}

function hdpNormalizeCardLayout(value) {
  var source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  var snapDistance = Number(source.snap_distance);
  var layout = {
    mode: source.mode === 'freeform' ? 'freeform' : 'grid',
    snap_enabled: source.snap_enabled !== false,
    snap_distance: isFinite(snapDistance) ? Math.max(0, Math.min(40, Math.round(snapDistance))) : 10,
    collision_push: source.collision_push !== false
  };
  var canvasWidth = Number(source.canvas_width);
  if (isFinite(canvasWidth) && canvasWidth >= 320) {
    layout.canvas_width = Math.min(4096, Math.round(canvasWidth));
  }
  var tabletCanvasWidth = Number(source.tablet_canvas_width);
  if (isFinite(tabletCanvasWidth) && tabletCanvasWidth >= 320) {
    layout.tablet_canvas_width = Math.min(2048, Math.round(tabletCanvasWidth));
  }
  if (source.views && typeof source.views === 'object' && !Array.isArray(source.views)) {
    var normalizedViews = {};
    Object.keys(source.views).forEach(function(viewId) {
      var rawView = source.views[viewId];
      if (!viewId || !rawView || typeof rawView !== 'object' || Array.isArray(rawView)) return;
      var viewLayout = {};
      if (rawView.mode === 'grid' || rawView.mode === 'freeform') viewLayout.mode = rawView.mode;
      var vw = Number(rawView.canvas_width);
      if (isFinite(vw) && vw >= 320) viewLayout.canvas_width = Math.min(4096, Math.round(vw));
      var vtw = Number(rawView.tablet_canvas_width);
      if (isFinite(vtw) && vtw >= 320) viewLayout.tablet_canvas_width = Math.min(2048, Math.round(vtw));
      if (Object.keys(viewLayout).length) normalizedViews[viewId] = viewLayout;
    });
    if (Object.keys(normalizedViews).length) layout.views = normalizedViews;
  }
  return layout;
}

function hdpNormalizeCardSlots(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  var allowedSizes = ['sm', 'md', 'lg', 'wide', 'tall'];
  var result = {};
  Object.keys(value).forEach(function(slotId) {
    var slot = value[slotId];
    if (!slot || typeof slot !== 'object' || Array.isArray(slot)) return;
    var normalized = {};
    if (slot.enabled === false) normalized.enabled = false;
    if (typeof slot.order === 'number' && isFinite(slot.order)) normalized.order = slot.order;
    if (allowedSizes.indexOf(slot.size) >= 0) normalized.size = slot.size;
    if (typeof slot.grid_columns === 'number' && isFinite(slot.grid_columns)) {
      normalized.grid_columns = Math.max(1, Math.min(4, Math.round(slot.grid_columns)));
    }
    if (typeof slot.grid_rows === 'number' && isFinite(slot.grid_rows)) {
      normalized.grid_rows = Math.max(1, Math.min(6, Math.round(slot.grid_rows)));
    }
    if (slot.freeform && typeof slot.freeform === 'object' && !Array.isArray(slot.freeform)) {
      var desktopRect = hdpNormalizeFreeformRect(slot.freeform.desktop);
      var tabletRect = hdpNormalizeFreeformRect(slot.freeform.tablet);
      if (desktopRect || tabletRect) {
        normalized.freeform = {};
        if (desktopRect) normalized.freeform.desktop = desktopRect;
        if (tabletRect) normalized.freeform.tablet = tabletRect;
      }
    }
    if (['custom', 'domain', 'entity'].indexOf(slot.kind) >= 0) normalized.kind = slot.kind;
    if (typeof slot.domain === 'string' && /^[a-z_][a-z0-9_]*$/.test(slot.domain)) {
      normalized.domain = slot.domain;
    }
    if (typeof slot.entity_id === 'string' && /^[a-z_][a-z0-9_]*\.[a-z0-9_]+$/.test(slot.entity_id)) {
      normalized.entity_id = slot.entity_id;
    }
    if (typeof slot.title === 'string') normalized.title = slot.title.trim().slice(0, 80);
    var backgroundUrl = hdpNormalizeSettingsImageUrl(slot.background_image_url);
    if (backgroundUrl) normalized.background_image_url = backgroundUrl;
    if (backgroundUrl && slot.theme_from_image === true) normalized.theme_from_image = true;
    if (typeof slot.yaml === 'string') normalized.yaml = slot.yaml;
    result[slotId] = normalized;
  });
  return result;
}

function hdpNormalizeHDPConfig(config) {
  if (!config || typeof config !== 'object' || Array.isArray(config)) return undefined;
  var normalized = Object.assign({}, config);
  var legacyHiddenAreas = hdpNormalizeStringArray(normalized.hidden_areas);
  var legacyHiddenDomains = hdpNormalizeStringArray(normalized.hidden_domains);
  var legacyHiddenDeviceTypes = hdpNormalizeStringArray(normalized.hidden_device_types);
  var legacyHiddenKeywords = hdpNormalizeStringArray(normalized.hidden_keywords || normalized.hidden_device_keywords);
  var legacyVisibleKeywords = hdpNormalizeStringArray(normalized.visible_keywords || normalized.visible_device_keywords);
  var legacyHiddenPersons = hdpNormalizeStringArray(normalized.hidden_persons);
  if ('visual' in normalized) {
    var visual = hdpNormalizeVisualConfig(normalized.visual);
    if (visual) normalized.visual = visual;
    else delete normalized.visual;
  }
  if (normalized.areas && typeof normalized.areas === 'object' && !Array.isArray(normalized.areas)) {
    normalized.areas = Object.assign({}, normalized.areas, {
      hidden_areas: hdpMergeStringArrays(normalized.areas.hidden_areas, legacyHiddenAreas),
      area_order: hdpNormalizeStringArray(normalized.areas.area_order)
    });
  } else if (legacyHiddenAreas.length) {
    normalized.areas = { hidden_areas: legacyHiddenAreas };
  }
  if (normalized.devices && typeof normalized.devices === 'object' && !Array.isArray(normalized.devices)) {
    normalized.devices = Object.assign({}, normalized.devices, {
      hidden_domains: hdpMergeStringArrays(normalized.devices.hidden_domains, legacyHiddenDomains),
      hidden_device_types: hdpMergeStringArrays(normalized.devices.hidden_device_types, legacyHiddenDeviceTypes),
      hidden_keywords: hdpMergeStringArrays(normalized.devices.hidden_keywords, legacyHiddenKeywords),
      visible_keywords: hdpMergeStringArrays(normalized.devices.visible_keywords, legacyVisibleKeywords)
    });
  } else if (legacyHiddenDomains.length || legacyHiddenDeviceTypes.length || legacyHiddenKeywords.length || legacyVisibleKeywords.length) {
    normalized.devices = {
      hidden_domains: legacyHiddenDomains,
      hidden_device_types: legacyHiddenDeviceTypes,
      hidden_keywords: legacyHiddenKeywords,
      visible_keywords: legacyVisibleKeywords
    };
  }
  delete normalized.hidden_areas;
  delete normalized.hidden_domains;
  delete normalized.hidden_device_types;
  delete normalized.hidden_keywords;
  delete normalized.hidden_device_keywords;
  delete normalized.visible_keywords;
  delete normalized.visible_device_keywords;
  if (normalized.people && typeof normalized.people === 'object' && !Array.isArray(normalized.people)) {
    normalized.people = Object.assign({}, normalized.people, {
      hidden_persons: hdpMergeStringArrays(normalized.people.hidden_persons, legacyHiddenPersons)
    });
  } else if (legacyHiddenPersons.length) {
    normalized.people = { hidden_persons: legacyHiddenPersons };
  }
  delete normalized.hidden_persons;
  if (normalized.dashboard && typeof normalized.dashboard === 'object' && !Array.isArray(normalized.dashboard)) {
    normalized.dashboard = Object.assign({}, normalized.dashboard);
    if ('avatar_url' in normalized.dashboard) {
      var avatarUrl = hdpNormalizeSettingsImageUrl(normalized.dashboard.avatar_url);
      if (avatarUrl) normalized.dashboard.avatar_url = avatarUrl;
      else delete normalized.dashboard.avatar_url;
    }
    if ('background_image_url' in normalized.dashboard) {
      var dashboardBackgroundUrl = hdpNormalizeSettingsImageUrl(normalized.dashboard.background_image_url);
      if (dashboardBackgroundUrl) normalized.dashboard.background_image_url = dashboardBackgroundUrl;
      else delete normalized.dashboard.background_image_url;
    }
  }
  if (normalized.home && typeof normalized.home === 'object' && !Array.isArray(normalized.home)) {
    var homeObj = Object.assign({}, normalized.home, {
      section_order: hdpNormalizeStringArray(normalized.home.section_order),
      hidden_sections: hdpNormalizeStringArray(normalized.home.hidden_sections),
      hidden_info_cards: hdpNormalizeStringArray(normalized.home.hidden_info_cards)
    });
    if ('favorite_entities' in normalized.home) {
      homeObj.favorite_entities = hdpNormalizeStringArray(normalized.home.favorite_entities);
    }
    delete homeObj.layout_preset;
    normalized.home = homeObj;
  }
  if (normalized.blueprints && typeof normalized.blueprints === 'object' && !Array.isArray(normalized.blueprints)) {
    normalized.blueprints = Object.assign({}, normalized.blueprints, {
      pages: hdpNormalizeBlueprints(normalized.blueprints.pages),
      replacements: normalized.blueprints.replacements && typeof normalized.blueprints.replacements === 'object' && !Array.isArray(normalized.blueprints.replacements)
        ? normalized.blueprints.replacements
        : {}
    });
  }
  if (normalized.cards && typeof normalized.cards === 'object' && !Array.isArray(normalized.cards)) {
    normalized.cards = Object.assign({}, normalized.cards, {
      slots: hdpNormalizeCardSlots(normalized.cards.slots),
      layout: hdpNormalizeCardLayout(normalized.cards.layout)
    });
  }
  return normalized;
}

window.hdpShowImportReport = function() {
  var report = null;
  try { report = JSON.parse(localStorage.getItem('hdp_last_import_report') || 'null'); } catch(e) {}
  if (!report) {
    window.hdpNotify('暂无复刻/导入报告', 'info');
    return;
  }
  var lines = [
    '导入类型: ' + report.kind,
    '导入时间: ' + report.imported_at,
    '已映射: ' + report.mapped_count,
    '未匹配: ' + report.unmapped_count,
    ''
  ];
  if (report.matches && report.matches.length) {
    lines.push('映射明细:');
    report.matches.slice(0, 20).forEach(function(item) {
      lines.push('- ' + item.source + ' -> ' + item.target + ' (' + item.confidence + ')');
    });
  }
  if (report.unmapped && report.unmapped.length) {
    lines.push('');
    lines.push('需手动确认:');
    report.unmapped.slice(0, 20).forEach(function(id) { lines.push('- ' + id); });
  }
  var reportText = lines.join('\\n');
  if (window.hdpOpenDialog({ kind: 'alert', title: '复刻 / 导入报告', message: reportText, confirmText: '关闭' })) return;
  if (typeof alert === 'function') alert(reportText);
};

window.hdpExportShareCode = function() {
  var config = hdpGetActiveConfigForExport();
  var visual = {};
  try {
    var rawVisual = localStorage.getItem('hdp_visual_config');
    visual = rawVisual ? JSON.parse(rawVisual) : (config.visual || {});
  } catch(e) {
    visual = config.visual || {};
  }
  var blueprints = typeof hdpBlueprintLoad === 'function' ? hdpBlueprintLoad() : ((config.blueprints && config.blueprints.pages) || []);
  var source = { hdp_config: config, visual_config: visual, blueprints: blueprints };
  var bundle = {
    schema: 'hass-dashboard-pro.share.v1',
    version: 1,
    exported_at: new Date().toISOString(),
    name: config.dashboard && config.dashboard.name,
    hdp_config: config,
    visual_config: visual,
    blueprints: blueprints,
    source_entities: hdpExtractEntityIds(source)
  };
  var code = 'HDP1.' + hdpBase64UrlEncode(JSON.stringify(bundle));
  if (window.hdpOpenDialog({
    kind: 'textarea',
    title: '导出分享码',
    message: '复制下方分享码，在其他设备点击「复刻」粘贴导入：',
    defaultValue: code,
    readOnly: true,
    copyable: true,
    confirmText: '关闭'
  })) return;
  if (typeof prompt === 'function') prompt('复制分享码', code);
};

function hdpApplyImportedShareCode(code) {
  if (!code) return;
  try {
    var trimmed = String(code).trim();
    if (trimmed.indexOf('HDP1.') !== 0) throw new Error('分享码格式不正确');
    var bundle = JSON.parse(hdpBase64UrlDecode(trimmed.slice(5)));
    if (bundle.schema !== 'hass-dashboard-pro.share.v1' || bundle.version !== 1) {
      throw new Error('分享码版本不支持');
    }
    var mapping = hdpBuildEntityMapping(bundle.source_entities || hdpExtractEntityIds(bundle));
    var config = hdpNormalizeHDPConfig(hdpApplyEntityMapping(bundle.hdp_config || {}, mapping.mapping)) || {};
    delete config.permissions;
    var visual = hdpNormalizeVisualConfig(bundle.visual_config) || {};
    var blueprints = hdpNormalizeBlueprints(hdpApplyEntityMapping(bundle.blueprints || [], mapping.mapping));
    if (!blueprints.length && config.blueprints && Array.isArray(config.blueprints.pages) && config.blueprints.pages.length) {
      blueprints = hdpNormalizeBlueprints(config.blueprints.pages);
    }

    if (Object.keys(visual).length) {
      config.visual = Object.assign({}, config.visual || {}, visual);
      if (config.visual.theme) config.visual.theme_id = config.visual.theme;
    }
    config.blueprints = Object.assign({}, config.blueprints || {}, { pages: blueprints });

    hdpClearConfig();
    hdpSaveImportReport('share-code', mapping);
    hdpSaveConfig(config);
    try { localStorage.setItem('hdp_visual_config', JSON.stringify(visual)); } catch(e) {}
    try { localStorage.setItem('hdp_blueprints', JSON.stringify(blueprints)); } catch(e) {}

    var finish = function() {
      var msg = mapping.unmapped.length
        ? '已导入，' + mapping.unmapped.length + ' 个实体需要手动确认'
        : '已导入并自动适配实体';
      if (typeof hdpShowToast === 'function') hdpShowToast(msg, 'success');
      setTimeout(function() { location.reload(); }, 900);
    };

    if (typeof hdpSaveToLovelace === 'function') {
      hdpSaveToLovelace(hdpLoadConfig()).then(finish).catch(finish);
    } else {
      finish();
    }
  } catch(err) {
    window.hdpNotify('导入失败: ' + (err && err.message ? err.message : err), 'error');
  }
}

window.hdpImportShareCode = function() {
  var previewAndConfirm = function(rawCode) {
    if (!rawCode) return;
    try {
      var trimmed = String(rawCode).trim();
      if (trimmed.indexOf('HDP1.') !== 0) throw new Error('分享码格式不正确，需以 HDP1. 开头');
      var bundle = JSON.parse(hdpBase64UrlDecode(trimmed.slice(5)));
      if (bundle.schema !== 'hass-dashboard-pro.share.v1' || bundle.version !== 1) {
        throw new Error('分享码版本不支持');
      }
      var mapping = hdpBuildEntityMapping(bundle.source_entities || hdpExtractEntityIds(bundle));
      var bpCount = Array.isArray(bundle.blueprints) ? bundle.blueprints.length : 0;
      var slotCount = bundle.hdp_config && bundle.hdp_config.cards && bundle.hdp_config.cards.slots
        ? Object.keys(bundle.hdp_config.cards.slots).length
        : 0;
      var summary = [
        '来源名称：' + (bundle.name || '未命名仪表盘'),
        '自动匹配实体：' + mapping.matches.length + ' 个，未匹配：' + mapping.unmapped.length + ' 个',
        '包含蓝图页面：' + bpCount + ' 个，自定义卡片槽位：' + slotCount + ' 个',
        '',
        '确认后将覆盖当前仪表盘配置并自动刷新，是否继续？'
      ].join('\\n');
      if (window.hdpOpenDialog({
        kind: 'confirm',
        title: '确认复刻分享码',
        message: summary,
        confirmText: '确认覆盖导入',
        cancelText: '取消',
        danger: true,
        onConfirm: function() { hdpApplyImportedShareCode(trimmed); }
      })) return;
      hdpApplyImportedShareCode(trimmed);
    } catch (err) {
      window.hdpNotify('导入失败: ' + (err && err.message ? err.message : err), 'error');
    }
  };
  if (window.hdpOpenDialog({
    kind: 'textarea',
    title: '复刻 / 导入分享码',
    message: '粘贴 HDP1. 开头的分享码，系统会先解析并展示实体匹配预览：',
    placeholder: 'HDP1....',
    confirmText: '解析并预览',
    onConfirm: previewAndConfirm
  })) return;
  var code = typeof prompt === 'function' ? prompt('粘贴分享码') : null;
  if (code) hdpApplyImportedShareCode(code);
};

window.hdpLoadThemeFiles = function() {
  var listEl = typeof window.hdpById === 'function' ? window.hdpById('st-theme-files-list') : (document.getElementById ? document.getElementById('st-theme-files-list') : null);
  if (!listEl || typeof fetch !== 'function') return;
  function renderThemeItems(items) {
    listEl.innerHTML = '';
    if (!Array.isArray(items) || !items.length) {
      listEl.innerHTML = '<div class="st-row-desc">未检测到自定义主题文件（可创建 /local/hass-dashboard-pro/themes/index.json）</div>';
      return;
    }
    items.forEach(function(item) {
      if (!item || typeof item !== 'object' || !item.colors) return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'st-btn';
      btn.textContent = '应用主题：' + String(item.name || '未命名主题');
      btn.addEventListener('click', function() {
        var nextVisual = Object.assign({}, item.colors || {});
        if (item.layout && item.layout.border_radius != null) nextVisual.border_radius = Number(item.layout.border_radius);
        if (item.layout && item.layout.card_padding != null) nextVisual.card_padding = Number(item.layout.card_padding);
        if (item.layout && item.layout.card_gap != null) nextVisual.card_gap = Number(item.layout.card_gap);
        if (item.font_family) nextVisual.font_family = String(item.font_family);
        if (item.card_style) nextVisual.card_style = String(item.card_style);
        if (typeof window.hdpSaveVisualConfig === 'function') window.hdpSaveVisualConfig(nextVisual);
        if (typeof hdpShowToast === 'function') hdpShowToast('主题「' + String(item.name || '自定义') + '」已暂存，保存后生效', 'success');
      });
      listEl.appendChild(btn);
    });
  }
  try {
    var cached = localStorage.getItem('hdp_theme_files');
    if (cached) { renderThemeItems(JSON.parse(cached)); return; }
  } catch(e) {}
  fetch('/local/hass-dashboard-pro/themes/index.json', { cache: 'no-store' })
    .then(function(res) { return res.ok ? res.json() : []; })
    .then(function(manifest) {
      if (!Array.isArray(manifest)) return [];
      return Promise.all(manifest.map(function(entry) {
        if (typeof entry === 'string') {
          var safeFile = entry.replace(/[^a-zA-Z0-9._-]/g, '');
          if (!safeFile || safeFile.indexOf('..') !== -1) return null;
          return fetch('/local/hass-dashboard-pro/themes/' + safeFile, { cache: 'no-store' })
            .then(function(r) { return r.ok ? r.json() : null; })
            .catch(function() { return null; });
        }
        return entry && typeof entry === 'object' ? entry : null;
      }));
    })
    .then(function(themes) {
      var valid = (themes || []).filter(function(t) { return t && typeof t === 'object' && t.colors; });
      try { localStorage.setItem('hdp_theme_files', JSON.stringify(valid)); } catch(e) {}
      renderThemeItems(valid);
    })
    .catch(function() { renderThemeItems([]); });
};
if (typeof document !== 'undefined' && document.readyState !== 'loading') {
  try { window.hdpLoadThemeFiles(); } catch(e) {}
}

window.hdpRefreshThemes = function() {
  var doRefresh = function() {
    try { localStorage.removeItem('hdp_theme_files'); } catch(e) {}
    location.reload();
  };
  var hasUnsaved = Boolean(window.hdpSettingsDirty || window.hdpDraftVisualDirty);
  if (hasUnsaved) {
    if (window.hdpOpenDialog({
      kind: 'confirm',
      title: '放弃未保存更改？',
      message: '有未保存更改，刷新主题列表会放弃这些改动。继续刷新吗？',
      confirmText: '继续刷新',
      danger: true,
      onConfirm: doRefresh
    })) return;
    var ask = typeof window.confirm === 'function' ? window.confirm : (typeof confirm === 'function' ? confirm : null);
    if (!ask) {
      if (typeof hdpShowToast === 'function') hdpShowToast('请先保存或取消未保存更改', 'warning');
      return;
    }
    if (!ask('有未保存更改，刷新主题列表会放弃这些改动。继续刷新吗？')) return;
  }
  doRefresh();
};

window.hdpApplyDesignPlan = function(plan) {
  if (!plan || !plan.visual) return;
  var visual = plan.visual;
  var hdpVisual = {
    theme_id: plan.pack_id,
    card_style: visual.card_style || 'classic',
    colors: {
      page_bg: visual.page_bg,
      card_bg: visual.card_bg,
      primary: visual.primary,
      text_primary: visual.text_primary,
      text_secondary: visual.text_secondary,
      border: visual.border
    },
    border_radius: visual.border_radius,
    card_padding: visual.card_padding,
    card_gap: visual.card_gap,
    font_family: visual.font_family || '',
    shadows: visual.shadows !== false,
    layout_density: visual.layout_density
  };

  if (typeof window.hdpSaveVisualConfig === 'function') {
    window.hdpSaveVisualConfig(visual);
  }
  if (typeof hdpSetDraftPath === 'function') {
    hdpSetDraftPath('visual', hdpVisual);
  }
  window.hdpDraftVisualConfig = JSON.parse(JSON.stringify(visual));
  window.hdpDraftVisualDirty = true;
  var planChoices = hdpSettingsQueryAll('.st-plan-choice');
  for (var pi = 0; pi < planChoices.length; pi++) {
    planChoices[pi].classList.toggle('st-plan-choice--active', planChoices[pi].getAttribute('data-plan') === plan.pack_id);
  }

  if (typeof hdpShowToast === 'function') {
    hdpShowToast('方案已暂存，点击保存并应用后生效', 'success');
  }
};
`;
}

// ─── Section Builders ───────────────────────────────────────────────────────

const c = 'currentColor';

function iconDashboard(): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>`;
}
function iconHome(): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`;
}
function iconSparkles(): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3z"/><path d="M19 14l.9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14z"/><path d="M5 14l.9 2.1L8 17l-2.1.9L5 20l-.9-2.1L2 17l2.1-.9L5 14z"/></svg>`;
}
function iconHeader(): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><rect x="2" y="3" width="20" height="6" rx="2"/><path d="M2 13h20M2 17h12"/></svg>`;
}
function iconPeople(): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`;
}
function iconAreas(): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>`;
}
function iconDevices(): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 9h6v6H9z"/></svg>`;
}
function iconBlueprint(): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`;
}
function iconShield(): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;
}
function iconInfo(): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
}
function iconReset(): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`;
}

function toggleHTML(settingPath: string, value: boolean, defaultValue = false): string {
  const cls = value ? 'st-toggle st-toggle--on' : 'st-toggle st-toggle--off';
  const defaultAttr = defaultValue ? ' data-default="true"' : '';
  return `<div class="${cls}" data-action="toggle-setting" data-setting="${escapeAttribute(settingPath)}"${defaultAttr} role="switch" aria-checked="${value ? 'true' : 'false'}" tabindex="0">
    <div class="st-toggle-knob"></div>
  </div>`;
}

function chipHTML(
  action: string,
  path: string,
  value: string,
  label: string,
  active: boolean,
  mode: 'exclude' | 'include' = 'exclude',
): string {
  const activeClass = active ? ' st-chip--active' : '';
  const defaultActiveAttr = mode === 'include' && active ? ' data-default-active="true"' : '';
  return `<button type="button" class="st-chip${activeClass}" data-action="${escapeAttribute(action)}" data-setting="${escapeAttribute(path)}" data-value="${escapeAttribute(value)}" data-array-mode="${mode}"${defaultActiveAttr} aria-pressed="${active ? 'true' : 'false'}" title="${escapeAttribute(label)}">${escapeHTML(label)}</button>`;
}

function orderListHTML(
  settingPath: string,
  items: Array<{ id: string; label: string }>,
): string {
  if (!items.length) return '<span class="st-row-desc">暂无可排序项目</span>';
  const rows = items.map((item, idx) => `<div class="st-order-row" data-order-item="${escapeAttribute(item.id)}">
      <span class="st-order-idx">${idx + 1}</span>
      <span class="st-order-name" title="${escapeAttribute(item.label)}">${escapeHTML(item.label)}</span>
      <div class="st-order-actions">
        <button type="button" class="st-order-btn" data-action="move-order-item" data-order-setting="${escapeAttribute(settingPath)}" data-order-item="${escapeAttribute(item.id)}" data-order-dir="-1" aria-label="上移 ${escapeAttribute(item.label)}"${idx === 0 ? ' disabled' : ''}>↑</button>
        <button type="button" class="st-order-btn" data-action="move-order-item" data-order-setting="${escapeAttribute(settingPath)}" data-order-item="${escapeAttribute(item.id)}" data-order-dir="1" aria-label="下移 ${escapeAttribute(item.label)}"${idx === items.length - 1 ? ' disabled' : ''}>↓</button>
      </div>
    </div>`).join('');
  return `<div class="st-order-list" data-order-list="${escapeAttribute(settingPath)}">${rows}</div>`;
}

// ─── 1. Dashboard ──────────────────────────────────────────────────────────

export function buildDashboardSection(config: StrategyConfig): string {
  const name = config.hdp_config?.dashboard?.name || config.title || '智能家居';
  const icon = config.hdp_config?.dashboard?.icon || 'mdi:home';
  const avatarUrl = config.hdp_config?.dashboard?.avatar_url || '';
  const backgroundUrl = config.hdp_config?.dashboard?.background_image_url || '';
  return sectionCard('dashboard', '仪表盘', iconDashboard(), `
    <div class="st-row">
      <div>
        <div class="st-row-label">名称</div>
        <div class="st-row-desc">仪表盘显示名称</div>
      </div>
      <input class="st-input" name="dashboard.name" data-setting="dashboard.name" value="${escapeAttribute(name)}" />
    </div>
    <div class="st-row">
      <div>
        <div class="st-row-label">图标</div>
        <div class="st-row-desc">首页视图 MDI 图标（如 mdi:home）</div>
      </div>
      <input class="st-input" name="dashboard.icon" data-setting="dashboard.icon" value="${escapeAttribute(icon)}" placeholder="mdi:home" />
    </div>
    <div class="st-row">
      <div>
        <div class="st-row-label">用户头像</div>
        <div class="st-row-desc">支持 /local/...、https://... 或 data:image/...；留空使用用户名首字母</div>
      </div>
      <input class="st-input st-input--wide" name="dashboard.avatar_url" data-setting="dashboard.avatar_url" type="url" value="${escapeAttribute(avatarUrl)}" placeholder="/local/hass-dashboard-pro/avatar.png" />
    </div>
    <div class="st-row">
      <div>
        <div class="st-row-label">背景图片</div>
        <div class="st-row-desc">支持 /local/...、https://... 或 data:image/...；用于整个仪表盘背景</div>
      </div>
      <input class="st-input st-input--wide" name="dashboard.background_image_url" data-setting="dashboard.background_image_url" type="url" value="${escapeAttribute(backgroundUrl)}" placeholder="/local/hass-dashboard-pro/background.jpg" />
    </div>
  `);
}

// ─── 2. Home ────────────────────────────────────────────────────────────────

export function buildQuickGenerateSection(hass: Hass, config: StrategyConfig): string {
  const recommended = buildDashboardDesignPlan(hass, config);
  const alternatives = buildPlanAlternatives(hass, config);
  const focus = recommended.focus.map(item => `<span class="st-plan-pill">${escapeHTML(item.label)}</span>`).join('');
  const reasons = recommended.rationale.map(reason => `<div class="st-plan-reason">- ${escapeHTML(reason)}</div>`).join('');

  const choices = alternatives.map((plan: DashboardDesignPlan) => {
    const colors = plan.visual;
    const swatch = `linear-gradient(135deg, ${colors.page_bg || '#fff'} 0%, ${colors.card_bg || '#fff'} 48%, ${colors.primary || '#4F6EF7'} 100%)`;
    return `<button type="button" class="st-plan-choice ${plan.pack_id === recommended.pack_id ? 'st-plan-choice--active' : ''}"
      data-action="apply-design-plan"
      data-plan="${escapeAttribute(plan.pack_id)}"
      data-design-plan="${escapeAttribute(JSON.stringify(plan))}">
      <div class="st-plan-swatch" style="background: ${escapeAttribute(swatch)};"></div>
      <div class="st-plan-choice-name">${escapeHTML(plan.pack_label)}</div>
      <div class="st-plan-choice-desc">${escapeHTML(plan.density)} · ${plan.profile.entity_count} 个实体</div>
    </button>`;
  }).join('');
  return sectionCard('quick-generate', '一键生成', iconSparkles(), `
    <div class="st-plan-hero">
      <div>
        <div class="st-plan-title">${escapeHTML(recommended.headline)}</div>
        <div class="st-row-desc">根据区域、实体数量、深色模式和设备语义自动生成视觉方案。</div>
        <div class="st-plan-meta">
          <span class="st-plan-pill">${escapeHTML(recommended.pack_label)}</span>
          <span class="st-plan-pill">${escapeHTML(recommended.density)}</span>
          ${focus}
        </div>
      </div>
      <button type="button" class="st-btn st-btn--primary" data-action="apply-recommended-design" data-design-plan="${escapeAttribute(JSON.stringify(recommended))}">
        应用推荐方案
      </button>
    </div>
    <div class="st-plan-reasons">${reasons}</div>
    <div class="st-section-subtitle">换一种风格</div>
    <div class="st-plan-grid">${choices}</div>
  `);
}

export function buildHomeSection(config: StrategyConfig, hass?: Hass): string {
  const homeConfig = getEffectiveHDPConfig(config)?.home;
  const hiddenSections: string[] = homeConfig?.hidden_sections || [];
  const hiddenInfoCards: string[] = homeConfig?.hidden_info_cards || [];
  const sectionKeys: HomeSectionKey[] = ['scene_3d', 'status_badges', 'people', 'environment', 'power_usage', 'favorites', 'summary'];
  const configuredOrder = (homeConfig?.section_order || []).filter((key): key is HomeSectionKey =>
    sectionKeys.includes(key as HomeSectionKey),
  );
  const orderedSectionKeys: HomeSectionKey[] = [
    ...Array.from(new Set(configuredOrder)),
    ...sectionKeys.filter(key => !configuredOrder.includes(key)),
  ];
  const infoCardLabels: Record<string, string> = {
    updates: '可用更新',
    repairs: '待修复',
    entities: '实体',
    devices: '设备',
    areas: '区域',
    active: '运行中',
    automations: '自动化',
  };
  const chips = sectionKeys.map(key => {
    const active = !hiddenSections.includes(key);
    const label = HOME_SECTION_LABELS[key] || key;
    return chipHTML('toggle-home-section', 'home.hidden_sections', key, label, active);
  }).join('');

  const sectionOrderList = orderListHTML(
    'home.section_order',
    orderedSectionKeys.map(key => ({ id: key, label: HOME_SECTION_LABELS[key] || key })),
  );

  let favoritesBlock = '';
  if (hass) {
    const selectedFavorites = Array.isArray(homeConfig?.favorite_entities)
      ? homeConfig.favorite_entities
      : (config.favorite_entities || []);
    const selectedOrder = new Map(selectedFavorites.map((id, index) => [id, index]));
    const visibleEntities = collectVisibleEntities(hass, getDashboardFilters(config));
    const candidates = visibleEntities.map(entity => ({
      entity_id: entity.entity_id,
      name: entity.name,
      domain: entity.domain,
    }));
    const seen = new Set(candidates.map(item => item.entity_id));
    for (const favId of selectedFavorites) {
      if (seen.has(favId)) continue;
      const stateObj = hass.states?.[favId];
      if (!stateObj) continue;
      const domain = favId.split('.')[0];
      const name = (stateObj.attributes?.friendly_name as string) || favId.replace(`${domain}.`, '').replace(/_/g, ' ');
      candidates.push({ entity_id: favId, name, domain });
      seen.add(favId);
    }
    const interactiveDomains = new Set(['climate', 'cover', 'media_player', 'lock', 'vacuum', 'humidifier', 'water_heater', 'valve', 'alarm_control_panel', 'timer']);
    candidates.sort((a, b) => {
      const aSel = selectedOrder.has(a.entity_id);
      const bSel = selectedOrder.has(b.entity_id);
      if (aSel !== bSel) return aSel ? -1 : 1;
      if (aSel && bSel) return (selectedOrder.get(a.entity_id) ?? 0) - (selectedOrder.get(b.entity_id) ?? 0);
      const aCtrl = isToggleableDomain(a.domain) || interactiveDomains.has(a.domain);
      const bCtrl = isToggleableDomain(b.domain) || interactiveDomains.has(b.domain);
      if (aCtrl !== bCtrl) return aCtrl ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
    const favChips = candidates.slice(0, 200).map(item =>
      chipHTML('toggle-favorite-entity', 'home.favorite_entities', item.entity_id, item.name, selectedOrder.has(item.entity_id), 'include'),
    ).join('') || '<span class="st-row-desc">暂无可收藏的可见设备</span>';
    favoritesBlock = `
    <div class="st-section-subtitle">收藏设备</div>
    <div class="st-row-desc">选择固定在首页「收藏设备」区块中的常用实体</div>
    ${candidates.length > 8 ? '<input type="search" class="st-input st-fav-filter" data-settings-filter="favorites" placeholder="搜索设备名称或实体 ID..." aria-label="搜索收藏设备" />' : ''}
    <div class="st-chip-list" data-fav-picker="true">${favChips}</div>`;
  }

  const infoChips = Object.entries(infoCardLabels).map(([key, label]) => {
    const hidden = hiddenInfoCards.includes(key);
    return chipHTML('toggle-home-info-card', 'home.hidden_info_cards', key, label, !hidden);
  }).join('');
  return sectionCard('home', '首页', iconHome(), `
    <div class="st-row-label">显示区块</div>
    <div class="st-row-desc">选择首页要显示的内容区块</div>
    <div class="st-chip-list">${chips}</div>
    <div class="st-section-subtitle">区块顺序</div>
    <div class="st-row-desc">调整首页内容区块的上下排列顺序</div>
    ${sectionOrderList}${favoritesBlock}
    <div class="st-section-subtitle">系统概览项目</div>
    <div class="st-row-desc">带勾且高亮的项目会显示在系统概览</div>
    <div class="st-chip-list">${infoChips}</div>
  `);
}

// ─── 3. Header ──────────────────────────────────────────────────────────────

export function buildHeaderSection(config: StrategyConfig): string {
  const hdpConfig = (config as any).hdp_config;
  const showTime = hdpConfig?.header?.show_time !== false;
  const showWeather = hdpConfig?.header?.show_weather !== false;
  const showNotif = hdpConfig?.header?.show_notifications !== false;
  const weatherEntity = hdpConfig?.header?.weather_entity || config.weather_entity || '';
  const alarmEntity = hdpConfig?.header?.alarm_entity || config.alarm_entity || '';

  return sectionCard('header', '页眉', iconHeader(), `
    <div class="st-row">
      <div>
        <div class="st-row-label">显示时间</div>
        <div class="st-row-desc">在首页显示当前时间和日期</div>
      </div>
      ${toggleHTML('header.show_time', showTime, true)}
    </div>
    <div class="st-row">
      <div>
        <div class="st-row-label">显示天气</div>
        <div class="st-row-desc">在首页显示天气信息</div>
      </div>
      ${toggleHTML('header.show_weather', showWeather, true)}
    </div>
    <div class="st-row">
      <div>
        <div class="st-row-label">显示通知与安防</div>
        <div class="st-row-desc">在页眉显示 HA 通知数量与安防状态</div>
      </div>
      ${toggleHTML('header.show_notifications', showNotif, true)}
    </div>
    <div class="st-row">
      <div>
        <div class="st-row-label">天气实体</div>
        <div class="st-row-desc">weather.* 实体 ID（留空自动检测）</div>
      </div>
      <input class="st-input" name="header.weather_entity" data-setting="header.weather_entity" value="${escapeAttribute(weatherEntity)}" placeholder="自动检测" />
    </div>
    <div class="st-row">
      <div>
        <div class="st-row-label">报警实体</div>
        <div class="st-row-desc">alarm_control_panel.* 实体 ID</div>
      </div>
      <input class="st-input" name="header.alarm_entity" data-setting="header.alarm_entity" value="${escapeAttribute(alarmEntity)}" placeholder="自动检测" />
    </div>
  `);
}

// ─── 4. People ──────────────────────────────────────────────────────────────

export function buildPeopleSection(hass: any, config: StrategyConfig): string {
  const hiddenPersons: string[] = getConfiguredHiddenPersons(config);

  // Find person entities
  const persons: Array<{ id: string; name: string }> = [];
  for (const [entityId, stateObj] of Object.entries(hass.states || {})) {
    if (!isVisibleRegistryEntity(hass, entityId)) continue;
    if (entityId.startsWith('person.')) {
      const name = (stateObj as any).attributes?.friendly_name || entityId.replace('person.', '');
      persons.push({ id: entityId, name });
    }
  }
  const personIds = new Set(persons.map(person => person.id));
  for (const entityId of hiddenPersons) {
    if (personIds.has(entityId)) continue;
    const stateObj = hass.states?.[entityId];
    const name = stateObj?.attributes?.friendly_name || entityId.replace('person.', '');
    persons.push({ id: entityId, name });
    personIds.add(entityId);
  }

  const chips = persons.map(p => {
    const hidden = hiddenPersons.includes(p.id);
    return chipHTML('toggle-hidden-person', 'people.hidden_persons', p.id, p.name, !hidden);
  }).join('') || '<span class="st-row-desc">未找到 person 实体</span>';

  return sectionCard('people', '家庭成员', iconPeople(), `
    <div class="st-row-label">隐藏成员</div>
    <div class="st-row-desc">点击切换是否在首页显示</div>
    <div class="st-chip-list">${chips}</div>
  `);
}

// ─── 5. Areas ───────────────────────────────────────────────────────────────

export function buildAreasSection(hass: any, config: StrategyConfig): string {
  const hiddenAreas: string[] = getConfiguredHiddenAreas(config);
  const areaOrder: string[] = getConfiguredAreaOrder(config);
  const hideUnavailable = config.hdp_config?.areas?.hide_unavailable || false;

  const areaEntries = Object.entries(hass.areas || {});
  const hasUnassignedEntities = Object.keys(hass.states || {})
    .filter(entityId => isVisibleRegistryEntity(hass, entityId))
    .some(entityId => !resolveEntityAreaId(hass, entityId));
  if (hasUnassignedEntities) {
    areaEntries.push([UNASSIGNED_AREA_ID, { area_id: UNASSIGNED_AREA_ID, name: UNASSIGNED_AREA_NAME, picture: null }]);
  }
  const areaIds = new Set(areaEntries.map(([id]) => id));
  for (const id of hiddenAreas) {
    if (areaIds.has(id)) continue;
    const name = id === UNASSIGNED_AREA_ID ? UNASSIGNED_AREA_NAME : id;
    areaEntries.push([id, { area_id: id, name, picture: null }]);
    areaIds.add(id);
  }
  sortAreaEntries(areaEntries, areaOrder);

  const areaChips = areaEntries.map(([id, area]: [string, any]) => {
    const hidden = hiddenAreas.includes(id);
    return chipHTML('toggle-hidden-area', 'areas.hidden_areas', id, area.name, !hidden);
  }).join('') || '<span class="st-row-desc">未找到区域</span>';

  const areaOrderList = orderListHTML(
    'areas.area_order',
    areaEntries.map(([id, area]: [string, any]) => ({ id, label: area.name || id })),
  );

  return sectionCard('areas', '区域', iconAreas(), `
    <div class="st-row">
      <div>
        <div class="st-row-label">隐藏区域</div>
        <div class="st-row-desc">带勾且高亮的区域会显示在仪表盘</div>
      </div>
    </div>
    <div class="st-chip-list">${areaChips}</div>
    <div class="st-section-subtitle">区域排序</div>
    <div class="st-row-desc">调整区域在侧边栏和房间列表中的显示顺序</div>
    ${areaOrderList}
    <div class="st-row st-row--spaced">
      <div>
        <div class="st-row-label">隐藏不可用设备</div>
        <div class="st-row-desc">不显示 unavailable 状态的设备</div>
      </div>
      ${toggleHTML('areas.hide_unavailable', hideUnavailable)}
    </div>
  `);
}

// ─── 6. Devices ─────────────────────────────────────────────────────────────

function sortAreaEntries(areaEntries: Array<[string, any]>, areaOrder: string[]): void {
  if (!areaOrder.length) return;

  const orderIndex = new Map(areaOrder.map((areaId, index) => [areaId, index]));
  areaEntries.sort((a, b) => {
    const ai = orderIndex.get(a[0]);
    const bi = orderIndex.get(b[0]);
    if (ai !== undefined || bi !== undefined) {
      return (ai ?? Number.MAX_SAFE_INTEGER) - (bi ?? Number.MAX_SAFE_INTEGER);
    }
    return 0;
  });
}

export function buildDevicesSection(config: StrategyConfig, hass?: Hass): string {
  const hiddenDomains: string[] = getConfiguredHiddenDomains(config);
  const hiddenDeviceTypes: string[] = getConfiguredHiddenDeviceTypes(config);
  const hiddenKeywords: string[] = getConfiguredHiddenKeywords(config);
  const visibleKeywords: string[] = getConfiguredVisibleKeywords(config);
  const defaultDomains = ['light', 'switch', 'climate', 'fan', 'cover', 'lock', 'sensor', 'binary_sensor', 'media_player', 'camera', 'vacuum', 'button'];
  const detectedDomains = Object.keys(hass?.states || {})
    .filter(entityId => isVisibleRegistryEntity(hass, entityId))
    .map(entityId => entityId.split('.')[0])
    .filter(domain => domain && !HIDDEN_DOMAINS.has(domain));
  const domains = Array.from(new Set([...defaultDomains, ...detectedDomains, ...hiddenDomains]))
    .filter(domain => !HIDDEN_DOMAINS.has(domain))
    .sort((a, b) => {
      const ai = defaultDomains.indexOf(a);
      const bi = defaultDomains.indexOf(b);
      if (ai !== -1 || bi !== -1) return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
      return a.localeCompare(b);
    });
  const chips = domains.map(d => {
    const hidden = hiddenDomains.includes(d);
    return chipHTML('toggle-hidden-domain', 'devices.hidden_domains', d, getDomainLabel(d, '其他设备'), !hidden);
  }).join('');

  const deviceTypeHTML = buildHiddenDeviceTypeChips(hass, hiddenDomains, hiddenDeviceTypes);
  const hiddenKeywordValue = hiddenKeywords.join(', ');
  const visibleKeywordValue = visibleKeywords.join(', ');

  return sectionCard('devices', '设备类型', iconDevices(), `
    <div class="st-row-label">隐藏设备类型</div>
    <div class="st-row-desc">带勾且高亮的设备类型会显示在仪表盘</div>
    <div class="st-chip-list">${chips}</div>
    ${deviceTypeHTML}
    <div class="st-section-subtitle">关键词过滤</div>
    <div class="st-row-desc">按实体 ID、实体名称、设备名称、区域名称匹配；多个关键词用逗号或换行分隔。</div>
    <div class="st-keyword-grid">
      <label class="st-keyword-field">
        <div class="st-row-label">隐藏关键词</div>
        <div class="st-row-desc">匹配到这些关键词的设备会从仪表盘隐藏。</div>
        <textarea class="st-input st-textarea" name="devices.hidden_keywords" placeholder="例如：测试, 临时, old" data-setting="devices.hidden_keywords" data-value-type="keyword-list">${escapeHTML(hiddenKeywordValue)}</textarea>
      </label>
      <label class="st-keyword-field">
        <div class="st-row-label">仅显示关键词</div>
        <div class="st-row-desc">填写后只显示匹配这些关键词的设备；留空则显示所有未隐藏设备。</div>
        <textarea class="st-input st-textarea" name="devices.visible_keywords" placeholder="例如：客厅, 灯, living" data-setting="devices.visible_keywords" data-value-type="keyword-list">${escapeHTML(visibleKeywordValue)}</textarea>
      </label>
    </div>
  `);
}

// ─── 7. Blueprints ──────────────────────────────────────────────────────────

function buildHiddenDeviceTypeChips(hass: Hass | undefined, hiddenDomains: string[], hiddenDeviceTypes: string[]): string {
  const deviceTypeLabels: Record<string, string> = {
    'sensor.temperature': '温度传感器',
    'sensor.humidity': '湿度传感器',
    'sensor.power': '功率传感器',
    'sensor.energy': '电量传感器',
    'sensor.illuminance': '照度传感器',
    'sensor.battery': '电池电量',
    'sensor.voltage': '电压传感器',
    'sensor.current': '电流传感器',
    'sensor.frequency': '频率传感器',
    'sensor.pressure': '压力传感器',
    'sensor.atmospheric_pressure': '大气压力',
    'sensor.signal_strength': '信号强度',
    'sensor.carbon_dioxide': '二氧化碳',
    'sensor.carbon_monoxide': '一氧化碳',
    'sensor.pm1': 'PM1 颗粒物',
    'sensor.pm10': 'PM10 颗粒物',
    'sensor.pm25': 'PM2.5 颗粒物',
    'sensor.volatile_organic_compounds': '挥发性有机物',
    'sensor.gas': '燃气传感器',
    'sensor.water': '用水量',
    'sensor.weight': '重量传感器',
    'sensor.duration': '时长传感器',
    'sensor.timestamp': '时间戳',
    'sensor.data_rate': '数据速率',
    'sensor.data_size': '数据容量',
    'sensor.speed': '速度传感器',
    'sensor.wind_speed': '风速传感器',
    'sensor.apparent_power': '视在功率',
    'sensor.reactive_power': '无功功率',
    'sensor.power_factor': '功率因数',
    'binary_sensor.motion': '人体/运动',
    'binary_sensor.door': '门磁',
    'binary_sensor.window': '窗磁',
    'binary_sensor.smoke': '烟雾',
    'binary_sensor.moisture': '漏水',
    'binary_sensor.occupancy': '占用',
    'binary_sensor.presence': '存在',
    'binary_sensor.opening': '开合状态',
    'binary_sensor.connectivity': '连接状态',
    'binary_sensor.battery': '电池状态',
    'binary_sensor.battery_charging': '充电状态',
    'binary_sensor.problem': '故障状态',
    'binary_sensor.safety': '安全状态',
    'binary_sensor.tamper': '防拆状态',
    'binary_sensor.vibration': '震动状态',
    'binary_sensor.running': '运行状态',
    'binary_sensor.sound': '声音检测',
    'binary_sensor.heat': '高温检测',
    'binary_sensor.cold': '低温检测',
    'binary_sensor.power': '供电状态',
    'binary_sensor.plug': '插头状态',
    'binary_sensor.lock': '门锁状态',
    'binary_sensor.garage_door': '车库门',
  };
  const defaultDeviceTypes = Object.keys(deviceTypeLabels);
  const detectedDeviceTypes = Object.entries(hass?.states || {})
    .filter(([entityId]) => isVisibleRegistryEntity(hass, entityId))
    .map(([entityId, stateObj]) => getEntityDeviceType(entityId, stateObj.attributes || {}))
    .filter(type => type.includes('.') && !hiddenDomains.includes(type.split('.')[0]));
  const deviceTypes = Array.from(new Set([...defaultDeviceTypes, ...detectedDeviceTypes, ...hiddenDeviceTypes]
    .filter(type => typeof type === 'string' && type.includes('.'))))
    .sort();
  if (!deviceTypes.length) return '';

  const chips = deviceTypes.map(type => {
    const hidden = hiddenDeviceTypes.includes(type);
    const fallbackLabel = DOMAIN_GROUPS[type.split('.')[0]]?.label || '其他设备';
    return chipHTML('toggle-hidden-device-type', 'devices.hidden_device_types', type, deviceTypeLabels[type] || fallbackLabel, !hidden);
  }).join('');

  return `<div class="st-section-subtitle">传感器/设备子类型</div><div class="st-chip-list">${chips}</div>`;
}

export function buildBlueprintsSection(blueprintPages: BlueprintInstance[]): string {
  const galleryHTML = buildBlueprintGalleryHTML(blueprintPages);
  return sectionCard('blueprints', '蓝图', iconBlueprint(), galleryHTML);
}

// ─── 9. Theme Files ─────────────────────────────────────────────────────────

export function buildThemeFilesSection(): string {
  return sectionCard('themes', '主题文件', `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><circle cx="13.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="10.5" r="2.5"/><circle cx="8.5" cy="7.5" r="2.5"/><circle cx="6.5" cy="12.5" r="2.5"/><path d="M12 2C6.49 2 2 6.49 2 12s4.49 10 10 10c.55 0 1-.45 1-1v-1.5c0-.28.22-.5.5-.5H16c2.76 0 5-2.24 5-5 0-4.42-4.03-8-9-8z"/></svg>`, `
    <div class="st-row">
      <div>
        <div class="st-row-label">自定义主题</div>
        <div class="st-row-desc">将 JSON 主题文件放到 /local/hass-dashboard-pro/themes/ 目录</div>
      </div>
    </div>
    <div class="st-row">
      <div>
        <div class="st-row-label">主题目录</div>
        <div class="st-row-desc">/local/hass-dashboard-pro/themes/</div>
      </div>
      <span class="st-about-val">JSON</span>
    </div>
    <div id="st-theme-files-list" class="st-action-row"></div>
    <div class="st-action-row">
      <button type="button" class="st-btn" data-action="refresh-themes">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M23 4v6h-6"/><path d="M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>
        刷新主题列表
      </button>
    </div>
  `);
}

// ─── 10. Permissions ────────────────────────────────────────────────────────

export function buildPermissionsSection(config: StrategyConfig): string {
  const hdpConfig = (config as any).hdp_config;
  const restrictNonAdmin = hdpConfig?.permissions?.restrict_non_admin || false;
  const restrictSettings = hdpConfig?.permissions?.restrict_settings || false;

  return sectionCard('permissions', '权限', iconShield(), `
    <div class="st-row">
      <div>
        <div class="st-row-label">限制非管理员</div>
        <div class="st-row-desc">非管理员用户无法修改仪表盘配置</div>
      </div>
      ${toggleHTML('permissions.restrict_non_admin', restrictNonAdmin)}
    </div>
    <div class="st-row">
      <div>
        <div class="st-row-label">限制设置访问</div>
        <div class="st-row-desc">隐藏设置页面入口</div>
      </div>
      ${toggleHTML('permissions.restrict_settings', restrictSettings)}
    </div>
  `);
}

// ─── 11. About ──────────────────────────────────────────────────────────────

export function buildAboutSection(): string {
  return sectionCard('about', '关于', iconInfo(), `
    <div class="st-about-row">
      <span>版本</span>
      <span class="st-about-val">v${VERSION}</span>
    </div>
    <div class="st-about-row">
      <span>架构</span>
      <span class="st-about-val">Monolithic Layout + Client Nav</span>
    </div>
    <div class="st-about-row">
      <span>渲染引擎</span>
      <span class="st-about-val">html-pro-card (do_not_parse)</span>
    </div>
    <div class="st-about-row">
      <span>设计语言</span>
      <span class="st-about-val">Apple HIG + Dieter Rams</span>
    </div>
    <div class="st-link-row">
      <a class="st-btn" href="https://github.com/SecSunshine/hass-dashboard-pro" target="_blank" rel="noopener">
        <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.2 11.39.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.21.09 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.02 0c2.28-1.55 3.29-1.23 3.29-1.23.66 1.66.25 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.82.58C20.56 21.8 24 17.3 24 12c0-6.63-5.37-12-12-12z"/></svg>
        GitHub
      </a>
    </div>
  `);
}

// ─── 12. Reset/Export ───────────────────────────────────────────────────────

export function buildResetSection(): string {
  return sectionCard('reset', '重置与导出', iconReset(), `
    <div class="st-row">
      <div>
        <div class="st-row-label">仪表盘分享码</div>
        <div class="st-row-desc">导出或复刻包含布局、视觉主题与蓝图的一键分享码（导入时自动适配本地实体）</div>
      </div>
      <div class="st-settings-actions-buttons">
        <button type="button" class="st-btn" data-action="export-share-code">导出分享码</button>
        <button type="button" class="st-btn" data-action="import-share-code">复刻分享码</button>
        <button type="button" class="st-btn" data-action="show-import-report">导入报告</button>
      </div>
    </div>
    <div class="st-row">
      <div>
        <div class="st-row-label">导出配置</div>
        <div class="st-row-desc">将所有设置导出为 JSON 文件</div>
      </div>
      <button type="button" class="st-btn" data-action="export-config">导出</button>
    </div>
    <div class="st-row">
      <div>
        <div class="st-row-label">导入配置</div>
        <div class="st-row-desc">从 JSON 文件恢复设置</div>
      </div>
      <button type="button" class="st-btn" data-action="import-config">导入</button>
    </div>
    <div class="st-row">
      <div>
        <div class="st-row-label">重置所有设置</div>
        <div class="st-row-desc">恢复到默认配置，此操作不可撤销</div>
      </div>
      <button type="button" class="st-btn st-btn--danger" data-action="reset-config">重置</button>
    </div>
  `);
}
