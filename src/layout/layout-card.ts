/**
 * Layout Card — Monolithic Dashboard Shell
 *
 * Builds a single html-pro-card containing:
 *   - Desktop sidebar (areas, navigation)
 *   - Resize handle
 *   - Main content area with all views (home, areas, devices, settings)
 *   - Mobile bottom navigation
 *   - Client-side navigation script
 *
 * All views are pre-rendered as HTML sections and toggled via JS.
 */

import type { Hass, LovelaceCardConfig, StrategyConfig, AreaSummary, BlueprintInstance } from '../types';
import { generateDesignTokenCSS } from '../styles/design-tokens';
import { generateBentoCSS } from '../utils/bento-layout';
import type { ResolvedTokens } from '../utils/visual-config';
import { buildSidebarHTML, getSidebarCSS, shouldShowSettings } from './sidebar';
import { buildBottomNavHTML, getBottomNavCSS } from './bottom-nav';
import { buildNavigationScript } from './navigation';
import { generateServiceScript } from '../services/hass-websocket';
import { generateStorageJS } from '../services/storage';
import { generateBlueprintJS } from '../blueprints/blueprint-storage';
import { generateBlueprintRuntimeJS } from '../blueprints/blueprint-page';
import { buildImportModalHTML, generateBlueprintModalJS } from '../blueprints/blueprint-gallery';
import { buildThemeStudioHTML, generateThemeStudioJS } from '../templates/theme-studio';
import { escapeAttribute, escapeHTML, escapeInlineStyleValue, escapeURLAttribute } from '../utils/html';
import { safeBlueprintViewId } from '../utils/dom-id';
import { getConfiguredHiddenAreas, getDashboardFilters } from '../utils/dashboard-model';
import { generateCardSlotEditorJS, generateCardSlotRuntimeJS, getCardSlotCSS } from '../utils/card-slots';
import { getEffectiveHDPConfig } from '../utils/effective-config';
import { getDomainCardCSS } from '../templates/entity-cards';
import { dedupeStyleBlocks } from '../utils/style-dedupe';

export interface LayoutCardOptions {
  hass: Hass;
  config: StrategyConfig;
  tokens?: ResolvedTokens;
  homeHTML: string;
  areaSections: Array<{ area_id: string; area_name: string; html: string }>;
  devicesHTML: string;
  devicesJS?: string;
  settingsHTML: string;
  settingsJS?: string;
  areaSummaries: AreaSummary[];
  blueprintPages: BlueprintInstance[];
  blueprintHTML?: Array<{ id: string; html: string }>;
  initialView?: string;
  /** Optional shared view CSS lifted once into the shell head for lazy-hydrated views. */
  extraCSS?: string;
  /** Optional serialized StrategyConfig attached to #hdp-root data-hdp-lazy-config for on-demand hydration. */
  lazyConfigJSON?: string;
}

function isSlotInView(slotId: string, viewId: string): boolean {
  if (viewId === 'home') {
    return !slotId.startsWith('area.') && !slotId.startsWith('devices.') && !slotId.startsWith('device.');
  }
  if (viewId === 'devices') {
    return slotId === 'devices.chips' || slotId.startsWith('device.');
  }
  return slotId.startsWith(`area.${viewId}.`);
}

function getInitialFreeformCanvasHeight(config: StrategyConfig, breakpoint: 'desktop' | 'tablet', viewId = 'home'): number {
  const entries = Object.entries(config.hdp_config?.cards?.slots || {});
  const bottom = entries.reduce((maximum, [slotId, slot]) => {
    if (!isSlotInView(slotId, viewId) || slot.enabled === false) return maximum;
    const rect = slot.freeform?.[breakpoint];
    if (!rect) return maximum;
    const y = Number.isFinite(Number(rect.y)) ? Math.max(0, Number(rect.y)) : 0;
    const height = Number.isFinite(Number(rect.height)) ? Math.max(96, Number(rect.height)) : 192;
    return Math.max(maximum, y + height);
  }, 0);
  return Math.max(320, Math.ceil(bottom + 12));
}

function buildViewCanvasAttributes(config: StrategyConfig, viewId: string): string {
  const layout = config.hdp_config?.cards?.layout;
  const viewLayout = viewId === 'home' ? layout : layout?.views?.[viewId];
  const mode = viewLayout?.mode === 'freeform' ? 'freeform' : 'grid';
  const authoredWidth = Number(viewLayout?.canvas_width) || 0;
  const authoredTabletWidth = Number(viewLayout?.tablet_canvas_width) || 0;
  const freeformAttrs = mode === 'freeform'
    ? `${authoredWidth >= 320 ? ` data-hdp-authored-width="${Math.round(authoredWidth)}"` : ''}${authoredTabletWidth >= 320 ? ` data-hdp-authored-tablet-width="${Math.round(authoredTabletWidth)}"` : ''} style="--hdp-freeform-canvas-height:${getInitialFreeformCanvasHeight(config, 'desktop', viewId)}px;--hdp-freeform-tablet-canvas-height:${getInitialFreeformCanvasHeight(config, 'tablet', viewId)}px;"`
    : '';
  const canvasAttr = viewId === 'home' ? '' : ` data-hdp-canvas="${escapeAttribute(viewId)}"`;
  return ` data-hdp-layout-mode="${escapeAttribute(mode)}"${canvasAttr}${freeformAttrs}`;
}

/**
 * Build the monolithic layout card.
 */
export function buildLayoutCard(opts: LayoutCardOptions): LovelaceCardConfig {
  const { hass, config, tokens, homeHTML, areaSections, devicesHTML, devicesJS, settingsHTML,
          settingsJS, areaSummaries, blueprintPages } = opts;

  const title = config.hdp_config?.dashboard?.name || config.sidebar_title || config.title || '智能家居';
  const hiddenAreas = getConfiguredHiddenAreas(config);
  const dashboardBackground = escapeURLAttribute(config.hdp_config?.dashboard?.background_image_url || '');
  const dashboardStyle = dashboardBackground
    ? ` style="--hdp-dashboard-bg-image: url(${escapeInlineStyleValue(dashboardBackground)});"`
    : '';
  const dashboardBgClass = dashboardBackground ? ' hdp-root--image-bg' : '';
  const runtimeFilters = escapeAttribute(JSON.stringify(getDashboardFilters(config)));
  const lazyConfigAttr = opts.lazyConfigJSON ? ` data-hdp-lazy-config="${escapeAttribute(opts.lazyConfigJSON)}"` : '';
  const showSettings = shouldShowSettings(hass, config);
  const settingsScript = showSettings ? settingsJS || '' : '';
  const cardSlotEditorScript = showSettings ? generateCardSlotEditorJS() : generateCardSlotRuntimeJS();
  const snapGuidesHTML = '<div class="hdp-snap-guide hdp-snap-guide--x" aria-hidden="true"></div><div class="hdp-snap-guide hdp-snap-guide--y" aria-hidden="true"></div>';
  const buildCardEditBar = (label: string, includeHiddenManagement = false, allowAddCard = false, includeFreeformTools = allowAddCard) => showSettings
    ? `<div class="${allowAddCard ? 'hdp-home-edit-bar hdp-card-edit-bar' : 'hdp-card-edit-bar'}" data-editing="false">
      <button type="button" data-action="enter-card-edit">${escapeHTML(label)}</button>
      ${allowAddCard ? '<button type="button" data-action="add-card">新增卡片</button>' : ''}
      ${includeHiddenManagement ? '<button type="button" data-action="manage-hidden-cards">管理隐藏</button>' : ''}
      ${includeFreeformTools ? '<button type="button" data-action="toggle-freeform-layout" aria-pressed="false">自由布局</button><button type="button" data-action="toggle-card-snap" aria-pressed="true">磁吸：开</button><button type="button" data-action="toggle-card-collision-push" aria-pressed="true">推开卡片：开</button><button type="button" data-action="align-card-grid">对齐网格</button><button type="button" data-action="auto-arrange-cards">自动整理</button>' : ''}
      ${includeFreeformTools ? '<button type="button" class="hdp-card-history-button" title="撤销布局" aria-label="撤销布局" aria-keyshortcuts="Control+Z Meta+Z" data-action="undo-card-layout" disabled>↶</button><button type="button" class="hdp-card-history-button" title="重做布局" aria-label="重做布局" aria-keyshortcuts="Control+Shift+Z Meta+Shift+Z" data-action="redo-card-layout" disabled>↷</button>' : ''}
      ${includeFreeformTools ? '<div class="hdp-viewport-switcher" role="group" aria-label="视口预览"><button type="button" data-action="preview-viewport" data-viewport="desktop" aria-pressed="true">桌面</button><button type="button" data-action="preview-viewport" data-viewport="tablet" aria-pressed="false">平板</button><button type="button" data-action="preview-viewport" data-viewport="mobile" aria-pressed="false">手机</button></div>' : ''}
      ${includeFreeformTools ? `<label class="hdp-card-layout-input" title="设置磁吸距离"><span>吸附</span><input type="number" min="0" max="40" step="1" value="10" inputmode="numeric" aria-label="吸附距离（像素）" data-card-layout-input="snap-distance"><span>px</span></label>
      <div class="hdp-card-geometry-editor" data-card-geometry-editor hidden>
        <span class="hdp-card-geometry-label" data-card-geometry-label>未选择卡片</span>
        <label><span>X</span><input type="number" min="0" step="1" inputmode="numeric" aria-label="卡片 X 坐标" data-card-geometry-field="x"></label>
        <label><span>Y</span><input type="number" min="0" step="1" inputmode="numeric" aria-label="卡片 Y 坐标" data-card-geometry-field="y"></label>
        <label><span>宽</span><input type="number" min="156" step="1" inputmode="numeric" aria-label="卡片宽度" data-card-geometry-field="width"></label>
        <label><span>高</span><input type="number" min="96" step="1" inputmode="numeric" aria-label="卡片高度" data-card-geometry-field="height"></label>
      </div>` : ''}
      <button type="button" class="hdp-primary" data-action="save-card-edits">保存并应用</button>
      <button type="button" data-action="cancel-card-edits">取消</button>
      <span class="hdp-card-edit-hint" aria-hidden="true">拖动调位置 · 拖边角调大小 · 方向键微调 · Alt 暂关磁吸 · Shift 锁轴 · Ctrl+Z 撤销</span>
      <span class="hdp-card-layout-status" aria-live="polite" aria-atomic="true"></span>
    </div>`
    : '';
  const homeEditBarHTML = buildCardEditBar('编辑首页', true, true, true);
  const pageEditBarHTML = buildCardEditBar('编辑此页', true, false, true);
  const themeStudioHTML = showSettings ? buildThemeStudioHTML(tokens, hass, config) : '';
  const themeStudioJS = showSettings ? generateThemeStudioJS() : '';
  const blueprintRuntimeJS = blueprintPages.length > 0 ? generateBlueprintRuntimeJS() : '';
  const blueprintAdminHTML = showSettings ? buildImportModalHTML() : '';
  const blueprintAdminJS = showSettings
    ? `${generateBlueprintJS()}\n${generateBlueprintModalJS()}`
    : '';

  // Build sidebar
  const sidebarHTML = buildSidebarHTML({
    title,
    areas: areaSummaries,
    blueprintPages,
    hass,
    config,
    hiddenAreas,
  });

  // Build bottom nav
  const bottomNavHTML = buildBottomNavHTML({ blueprintPages, areas: areaSummaries, showSettings });

  // Deduplicate and lift shared view <style> blocks once into the monolithic shell
  const sharedDomainCardCSS = getDomainCardCSS().trim();
  const seenViewStyles = new Set<string>();
  if (sharedDomainCardCSS) seenViewStyles.add(sharedDomainCardCSS);
  const liftedViewCSS: string[] = [];

  const dedupedHome = dedupeStyleBlocks(homeHTML, seenViewStyles);
  liftedViewCSS.push(...dedupedHome.liftedCSS);
  const dedupedDevices = dedupeStyleBlocks(devicesHTML, seenViewStyles);
  liftedViewCSS.push(...dedupedDevices.liftedCSS);
  const dedupedSettings = showSettings ? dedupeStyleBlocks(settingsHTML, seenViewStyles) : { html: '', liftedCSS: [] };
  liftedViewCSS.push(...dedupedSettings.liftedCSS);
  const settingsViewHTML = showSettings
    ? `<div class="hdp-view" data-view="settings" style="display:none">
      <div class="hdp-area-header-bar">
        <span class="hdp-area-title">设置</span>
      </div>
      <div class="hdp-area-content">${dedupedSettings.html}</div>
    </div>`
    : '';

  // Build area view sections (deduplicating per-area CSS across all rooms)
  if (opts.extraCSS && opts.extraCSS.trim()) {
    const trimmedExtra = opts.extraCSS.trim();
    if (!seenViewStyles.has(trimmedExtra)) {
      seenViewStyles.add(trimmedExtra);
      liftedViewCSS.push(trimmedExtra);
    }
  }
  const areaViewSections = areaSections.map(a => {
    const dedupedArea = dedupeStyleBlocks(a.html, seenViewStyles);
    liftedViewCSS.push(...dedupedArea.liftedCSS);
    return `<div class="hdp-view" data-view="${escapeAttribute(a.area_id)}" style="display:none">
      <div class="hdp-area-header-bar">
        <span class="hdp-area-title">${escapeHTML(a.area_name)}</span>
      </div>
      ${pageEditBarHTML}
      <div class="hdp-area-content"${buildViewCanvasAttributes(config, a.area_id)}>${dedupedArea.html}${snapGuidesHTML}</div>
    </div>`;
  }).join('');

  // Build blueprint view sections (deduplicating styles into the shell head)
  const blueprintSections = (opts.blueprintHTML || []).map(bp => {
    const dedupedBp = dedupeStyleBlocks(bp.html, seenViewStyles);
    liftedViewCSS.push(...dedupedBp.liftedCSS);
    return `<div class="hdp-view" data-view="${escapeAttribute(safeBlueprintViewId(bp.id))}" style="display:none">
      <div class="hdp-area-content">${dedupedBp.html}</div>
    </div>`;
  }).join('');

  // Assemble full content
  const content = `
${generateDesignTokenCSS(tokens)}
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  .hdp-root {
    display: flex;
    height: var(--hdp-available-height, 100dvh);
    min-height: var(--hdp-available-height, 100dvh);
    max-height: var(--hdp-available-height, 100dvh);
    overflow: hidden;
    background: var(--hdp-bg);
    font: inherit;
    font-family: var(--hdp-font, inherit);
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    text-rendering: optimizeLegibility;
    color: var(--hdp-text);
    position: relative;
  }
  .hdp-root::before {
    content: '';
    position: absolute;
    inset: 0;
    background-image: var(--hdp-dashboard-bg-image, none);
    background-size: cover;
    background-position: center;
    opacity: 0;
    pointer-events: none;
  }
  .hdp-root--image-bg::before {
    opacity: 1;
  }
  .hdp-root--image-bg::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, color-mix(in srgb, var(--hdp-bg) 88%, transparent), color-mix(in srgb, var(--hdp-bg) 70%, transparent));
    pointer-events: none;
  }
  .hdp-root > * {
    position: relative;
    z-index: 1;
  }
  .hdp-root--fullscreen {
    position: fixed;
    inset: 0;
    z-index: 9999;
    width: 100vw;
    height: 100dvh;
    min-height: 100dvh;
    max-height: 100dvh;
    overflow: hidden;
  }
  .hdp-root--fullscreen .hdp-sidebar {
    height: 100dvh;
    max-height: 100dvh;
    position: relative;
    top: 0;
  }
  .hdp-root--fullscreen .hdp-main {
    max-height: 100dvh;
  }
  ${getSidebarCSS()}
  ${getBottomNavCSS()}
  ${getCardSlotCSS()}
  .hdp-main {
    flex: 1;
    min-width: 0;
    max-height: var(--hdp-available-height, 100dvh);
    padding: clamp(20px, 2.4vw, 34px) clamp(20px, 3vw, 40px);
    overflow-y: auto;
    scrollbar-gutter: stable;
    scrollbar-width: thin;
    scrollbar-color: color-mix(in srgb, var(--hdp-text-muted) 32%, transparent) transparent;
  }
  .hdp-main::-webkit-scrollbar { width: 6px; height: 6px; }
  .hdp-main::-webkit-scrollbar-track { background: transparent; }
  .hdp-main::-webkit-scrollbar-thumb {
    border-radius: 999px;
    background: color-mix(in srgb, var(--hdp-text-muted) 32%, transparent);
  }
  .hdp-main::-webkit-scrollbar-thumb:hover {
    background: color-mix(in srgb, var(--hdp-text-muted) 52%, transparent);
  }
  .hdp-view {
    max-width: 1480px;
    margin: 0 auto;
    animation: hdpFadeIn 0.22s var(--hdp-motion-easing, ease);
  }
  .hdp-card-edit-bar {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    align-items: center;
    gap: 8px;
    margin-bottom: 14px;
    min-width: 0;
  }
  .hdp-card-edit-bar[data-editing="false"] [data-action="enter-card-edit"] {
    min-height: 34px;
    padding: 6px 14px;
    border-radius: var(--hdp-radius-pill, 999px);
    font-size: 12px;
    font-weight: 600;
    color: var(--hdp-text-secondary);
    background: color-mix(in srgb, var(--hdp-card-bg) 72%, transparent);
    border: 1px solid var(--hdp-border);
    box-shadow: none;
  }
  .hdp-card-edit-bar[data-editing="false"] [data-action="enter-card-edit"]:hover {
    color: var(--hdp-primary);
    border-color: color-mix(in srgb, var(--hdp-primary) 40%, var(--hdp-border));
    background: var(--hdp-surface-card, var(--hdp-card-bg));
  }
  .hdp-card-edit-bar[data-editing="true"] {
    position: sticky;
    top: 8px;
    z-index: 45;
    justify-content: flex-start;
    padding: 10px 14px;
    border-radius: var(--hdp-radius-lg, 16px);
    background: color-mix(in srgb, var(--hdp-card-bg) 88%, transparent);
    backdrop-filter: blur(18px) saturate(160%);
    -webkit-backdrop-filter: blur(18px) saturate(160%);
    border: 1px solid color-mix(in srgb, var(--hdp-primary) 24%, var(--hdp-border));
    box-shadow: var(--hdp-shadow-elevated);
  }
  .hdp-card-edit-bar[data-editing="true"] [data-action="save-card-edits"] {
    margin-left: auto;
  }
  .hdp-card-edit-bar button[aria-pressed="true"] {
    background: var(--hdp-primary-light);
    border-color: color-mix(in srgb, var(--hdp-primary) 42%, var(--hdp-border));
    color: var(--hdp-primary);
  }
  .hdp-card-edit-hint {
    flex: 1 0 100%;
    font-size: 11px;
    color: var(--hdp-text-muted);
    letter-spacing: 0.01em;
    padding-top: 2px;
  }
  .hdp-card-edit-bar[data-editing="false"] .hdp-card-edit-hint,
  .hdp-card-edit-bar[data-canvas-mode="grid"] [data-action="toggle-card-snap"],
  .hdp-card-edit-bar[data-canvas-mode="grid"] [data-action="toggle-card-collision-push"],
  .hdp-card-edit-bar[data-canvas-mode="grid"] [data-action="align-card-grid"],
  .hdp-card-edit-bar[data-canvas-mode="grid"] .hdp-card-layout-input {
    display: none;
  }
  .hdp-card-layout-status {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
  .hdp-card-layout-input,
  .hdp-card-geometry-editor,
  .hdp-card-geometry-editor label {
    display: inline-flex;
    align-items: center;
  }
  .hdp-card-layout-input,
  .hdp-card-geometry-editor {
    gap: 6px;
    min-height: 38px;
    padding: 5px 8px;
    border: 1px solid var(--hdp-border);
    border-radius: 8px;
    background: var(--hdp-control-bg, var(--hdp-card-bg));
    color: var(--hdp-text-secondary);
    font-size: 12px;
    font-weight: 700;
  }
  .hdp-card-layout-input input,
  .hdp-card-geometry-editor input {
    width: 58px;
    height: 28px;
    min-width: 0;
    padding: 3px 6px;
    border: 1px solid var(--hdp-border);
    border-radius: 6px;
    background: var(--hdp-card-bg);
    color: var(--hdp-text);
    font: inherit;
    font-variant-numeric: tabular-nums;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
  }
  .hdp-card-layout-input input:focus-visible,
  .hdp-card-geometry-editor input:focus-visible {
    outline: none;
    border-color: var(--hdp-primary);
    box-shadow: 0 0 0 3px var(--hdp-primary-glow);
  }
  .hdp-card-geometry-editor label { gap: 3px; }
  .hdp-card-geometry-label {
    max-width: 160px;
    overflow: hidden;
    color: var(--hdp-text);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .hdp-card-geometry-editor[hidden] { display: none; }
  .hdp-card-edit-bar .hdp-card-history-button {
    width: 38px;
    min-width: 38px;
    padding: 0;
    font-size: 18px;
  }
  .hdp-card-edit-bar button:disabled {
    cursor: not-allowed;
    opacity: 0.42;
    transform: none;
  }
  .hdp-viewport-switcher {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 2px;
    border-radius: 10px;
    border: 1px solid var(--hdp-border);
    background: var(--hdp-control-bg, var(--hdp-card-bg));
  }
  .hdp-viewport-switcher button {
    min-height: 32px;
    padding: 4px 10px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: var(--hdp-text-secondary);
    font-size: 12px;
    font-weight: 700;
  }
  .hdp-viewport-switcher button[aria-pressed="true"] {
    background: var(--hdp-primary);
    color: var(--hdp-text-inverse, #fff);
  }
  .hdp-card-edit-bar[data-editing="false"] [data-action="add-card"],
  .hdp-card-edit-bar[data-editing="false"] [data-action="save-card-edits"],
  .hdp-card-edit-bar[data-editing="false"] [data-action="cancel-card-edits"],
  .hdp-card-edit-bar[data-editing="false"] [data-action="manage-hidden-cards"],
  .hdp-card-edit-bar[data-editing="false"] [data-action="toggle-freeform-layout"],
  .hdp-card-edit-bar[data-editing="false"] [data-action="toggle-card-snap"],
  .hdp-card-edit-bar[data-editing="false"] [data-action="toggle-card-collision-push"],
  .hdp-card-edit-bar[data-editing="false"] [data-action="align-card-grid"],
  .hdp-card-edit-bar[data-editing="false"] [data-action="auto-arrange-cards"],
  .hdp-card-edit-bar[data-editing="false"] [data-action="undo-card-layout"],
  .hdp-card-edit-bar[data-editing="false"] [data-action="redo-card-layout"],
  .hdp-card-edit-bar[data-editing="false"] .hdp-viewport-switcher,
  .hdp-card-edit-bar[data-editing="false"] .hdp-card-layout-input,
  .hdp-card-edit-bar[data-editing="false"] .hdp-card-geometry-editor {
    display: none;
  }
  .hdp-card-edit-bar[data-editing="true"] [data-action="enter-card-edit"] {
    display: none;
  }
  @media (max-width: 639px) {
    .hdp-card-edit-bar [data-action="toggle-freeform-layout"],
    .hdp-card-edit-bar [data-action="toggle-card-snap"],
    .hdp-card-edit-bar [data-action="toggle-card-collision-push"],
    .hdp-card-edit-bar [data-action="align-card-grid"],
    .hdp-card-edit-bar [data-action="auto-arrange-cards"],
    .hdp-card-edit-bar [data-action="undo-card-layout"],
    .hdp-card-edit-bar [data-action="redo-card-layout"],
    .hdp-card-edit-bar .hdp-viewport-switcher,
    .hdp-card-edit-bar .hdp-card-layout-input,
    .hdp-card-edit-bar .hdp-card-geometry-editor {
      display: none;
    }
  }
  @keyframes hdpFadeIn {
    from { opacity: 0; transform: translateY(4px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .hdp-area-header-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20px;
    padding-bottom: 14px;
    border-bottom: 1px solid var(--hdp-divider, var(--hdp-border));
  }
  .hdp-area-title {
    font: inherit;
    font-size: 24px;
    font-weight: 700;
    letter-spacing: -0.025em;
    color: var(--hdp-text);
  }
  @media (prefers-reduced-motion: reduce) {
    .hdp-root,
    .hdp-root * {
      animation-duration: 0.01ms !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
  ${generateBentoCSS()}
  ${sharedDomainCardCSS}
  ${liftedViewCSS.join('\n')}
</style>
<div class="hdp-root${dashboardBgClass}" id="hdp-root" data-dashboard-filters="${runtimeFilters}"${lazyConfigAttr}${dashboardStyle}>
  <aside class="hdp-sidebar">${sidebarHTML}</aside>
  <div class="hdp-resize-handle"></div>
  <main class="hdp-main">
    <div class="hdp-view" data-view="home">
      ${homeEditBarHTML}
      <div class="hdp-home-content"${buildViewCanvasAttributes(config, 'home')}>${dedupedHome.html}${snapGuidesHTML}</div>
    </div>
    <div class="hdp-view" data-view="devices" style="display:none">
      <div class="hdp-area-header-bar">
        <span class="hdp-area-title">全部设备</span>
      </div>
      ${pageEditBarHTML}
      <div class="hdp-area-content"${buildViewCanvasAttributes(config, 'devices')}>${dedupedDevices.html}${snapGuidesHTML}</div>
    </div>
    ${areaViewSections}
    ${blueprintSections}
    ${settingsViewHTML}
  </main>
  ${bottomNavHTML}
  ${blueprintAdminHTML}
  ${themeStudioHTML}
</div>
<script>
${generateServiceScript()}
${generateStorageJS()}
${blueprintRuntimeJS}
${blueprintAdminJS}
${devicesJS || ''}
${settingsScript}
${cardSlotEditorScript}
${themeStudioJS}
${buildNavigationScript(opts.initialView || 'home')}
if (typeof window.hdpMountScene3D === 'function') {
  window.hdpMountScene3D(typeof window.hdpGetRoot === 'function' ? window.hdpGetRoot() : undefined);
}
</script>`;

  return {
    type: 'custom:html-pro-card',
    title: '',
    do_not_parse: true,
    content,
  };
}
