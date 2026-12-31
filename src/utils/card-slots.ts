import type { CardFreeformRect, CardSlotConfig, StrategyConfig } from '../types';
import { cardConfigToHTML, parseCardYAML } from '../blueprints/blueprint-parser';
import { resolveBentoGridSpan, sanitizeBentoSize, type BentoGridSpan, type BentoSize } from './bento-layout';
import { escapeAttribute, escapeHTML, escapeInlineStyleValue, escapeURLAttribute } from './html';

export interface SlottedCard {
  slotId: string;
  html: string;
  size: BentoSize;
  order: number;
  hidden: boolean;
  custom: boolean;
  gridSpan?: BentoGridSpan;
  freeform?: { desktop?: CardFreeformRect; tablet?: CardFreeformRect };
}

interface CustomSlotRenderResult {
  html: string;
  error?: string;
}

export interface CardSlotContext {
  entity?: string;
  name?: string;
  state?: string;
  area?: string;
  domain?: string;
}

export function resolveSlottedCard(
  config: StrategyConfig,
  slotId: string,
  defaultHTML: string,
  defaultSize: BentoSize,
  defaultOrder = 0,
  context?: CardSlotContext,
): SlottedCard {
  const slot = getCardSlot(config, slotId);
  const hidden = slot?.enabled === false;
  const size = sanitizeBentoSize(slot?.size, defaultSize);
  const hasGridSpan = slot?.grid_columns != null || slot?.grid_rows != null;
  const gridSpan = hasGridSpan ? resolveBentoGridSpan(slot?.grid_columns, slot?.grid_rows, size) : undefined;
  const order = slotOrder(slot, defaultOrder);
  const freeform = slot?.freeform;
  if (hidden) return { slotId, html: '', size, order, hidden: true, custom: false, gridSpan, freeform };

  const custom = renderCustomSlotHTML(slotId, slot, context);
  const content = custom.html || defaultHTML;
  const error = custom.error ? buildSlotErrorHTML(slotId, custom.error) : '';
  return {
    slotId,
    html: wrapSlotHTML(slotId, `${error}${content}`, slot, Boolean(custom.html), size),
    size,
    order,
    hidden: false,
    custom: Boolean(custom.html),
    gridSpan,
    freeform,
  };
}

/**
 * Prefer a card's stable entity slot while preserving existing domain-wide
 * customizations for users who configured them before entity-level editing.
 */
export function resolveSlottedCardWithFallback(
  config: StrategyConfig,
  slotId: string,
  fallbackSlotId: string,
  defaultHTML: string,
  defaultSize: BentoSize,
  defaultOrder = 0,
  context?: CardSlotContext,
): SlottedCard {
  const resolvedSlotId = resolveSlotId(config, slotId, fallbackSlotId);
  return resolveSlottedCard(config, resolvedSlotId, defaultHTML, defaultSize, defaultOrder, context);
}

export function resolveSlotId(config: StrategyConfig, slotId: string, fallbackSlotId: string): string {
  return getCardSlot(config, slotId) || !getCardSlot(config, fallbackSlotId) ? slotId : fallbackSlotId;
}

export function slotOrder(slot: CardSlotConfig | undefined, defaultOrder: number): number {
  return typeof slot?.order === 'number' && Number.isFinite(slot.order) ? slot.order : defaultOrder;
}

export function getCardSlot(config: StrategyConfig, slotId: string): CardSlotConfig | undefined {
  const slot = config.hdp_config?.cards?.slots?.[slotId];
  return slot && typeof slot === 'object' && !Array.isArray(slot) ? slot : undefined;
}

export function sortSlottedCards<T extends Pick<SlottedCard, 'order' | 'slotId' | 'hidden'>>(cards: T[]): T[] {
  return [...cards]
    .filter(card => !card.hidden)
    .sort((a, b) => a.order - b.order || a.slotId.localeCompare(b.slotId));
}

export function getCardSlotCSS(): string {
  return /* css */ `
  .hdp-card-slot {
    position: relative;
    min-width: 0;
    height: 100%;
    border-radius: var(--hdp-radius);
    overflow: hidden;
  }
  .hdp-card-slot::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 0;
    background-image: var(--hdp-slot-bg-image, none);
    background-size: cover;
    background-position: center;
    opacity: var(--hdp-slot-bg-opacity, 0);
    pointer-events: none;
  }
  .hdp-card-slot::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 0;
    background: var(--hdp-slot-bg-scrim, transparent);
    pointer-events: none;
  }
  .hdp-card-slot > * {
    position: relative;
    z-index: 1;
  }
  .hdp-card-slot--image > .ec,
  .hdp-card-slot--image > .dvc,
  .hdp-card-slot--image > .hdp-card,
  .hdp-card-slot--image > .hdp-added-card,
  .hdp-card-slot--image > .pp,
  .hdp-card-slot--image > .env,
  .hdp-card-slot--image > .pw,
  .hdp-card-slot--image > .fv,
  .hdp-card-slot--image > .sum,
  .hdp-card-slot--image > .ds-section,
  .hdp-card-slot--image > .dv-section {
    background: color-mix(in srgb, var(--hdp-surface-card, var(--hdp-card-bg)) 72%, transparent);
    backdrop-filter: blur(8px);
  }
  .hdp-card-slot--image > .hw {
    background: color-mix(in srgb, var(--hdp-primary) 42%, rgba(12, 16, 28, 0.42));
    backdrop-filter: blur(6px);
  }
  .hdp-card-slot--custom > .bp-html-card {
    width: 100%;
    height: 100%;
    min-width: 0;
    min-height: 0;
    overflow: auto;
    overscroll-behavior: contain;
    box-sizing: border-box;
  }
  .hdp-root--card-edit .hdp-view .hdp-card-slot {
    outline: 2px dashed color-mix(in srgb, var(--hdp-primary) 60%, transparent);
    outline-offset: -4px;
  }
  .hdp-root--card-edit .hdp-view[data-view="home"] .hdp-home-content > .hdp-bento,
  .hdp-root--card-edit .hdp-view .hdp-area-content[data-hdp-canvas] > .hdp-bento {
    cursor: grab;
  }
  .hdp-root--card-edit .hdp-view[data-view="home"] .hdp-home-content > .hdp-bento:active,
  .hdp-root--card-edit .hdp-view .hdp-area-content[data-hdp-canvas] > .hdp-bento:active {
    cursor: grabbing;
  }
  .hdp-root--card-edit .hdp-home-content[data-hdp-layout-mode="freeform"] > .hdp-bento > .hdp-card-slot,
  .hdp-root--card-edit .hdp-area-content[data-hdp-layout-mode="freeform"] > .hdp-bento > .hdp-card-slot {
    cursor: move;
    touch-action: none;
  }
  .hdp-root--card-edit .hdp-home-content[data-hdp-layout-mode="freeform"] > .hdp-bento > .hdp-card-slot .hdp-slot-edit-panel,
  .hdp-root--card-edit .hdp-area-content[data-hdp-layout-mode="freeform"] > .hdp-bento > .hdp-card-slot .hdp-slot-edit-panel {
    cursor: default;
  }
  .hdp-freeform-hud {
    position: absolute;
    left: 10px;
    bottom: 10px;
    z-index: 26;
    padding: 4px 9px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--hdp-primary) 92%, #0b1020);
    color: var(--hdp-text-inverse, #fff);
    font: 700 11px/1.2 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    letter-spacing: 0.02em;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.24);
    pointer-events: none;
    white-space: nowrap;
  }
  .hdp-root--card-edit .hdp-view[data-view="home"] .hdp-home-content {
    grid-auto-rows: var(--hdp-density-row-height, 120px);
    align-items: start;
  }
  @media (max-width: 639px) {
    .hdp-root--card-edit .hdp-view[data-view="home"] .hdp-home-content {
      grid-auto-rows: auto;
    }
  }
  .hdp-bento--dragging {
    opacity: 0.42;
  }
  .hdp-bento--drag-over > .hdp-card-slot {
    outline-color: var(--hdp-primary);
    box-shadow: 0 0 0 4px var(--hdp-primary-light);
  }
  .hdp-slot-edit-panel {
    position: absolute;
    top: 10px;
    right: 10px;
    z-index: 22;
    display: none;
    align-items: center;
    gap: 5px;
    max-width: calc(100% - 20px);
    padding: 6px;
    border-radius: 10px;
    background: color-mix(in srgb, var(--hdp-card-bg) 96%, var(--hdp-primary) 4%);
    border: 1px solid color-mix(in srgb, var(--hdp-border) 76%, var(--hdp-primary) 24%);
    box-shadow: var(--hdp-shadow-elevated, var(--hdp-shadow-card));
    backdrop-filter: blur(14px) saturate(135%);
    box-sizing: border-box;
  }
  .hdp-root--card-edit .hdp-view[data-view="home"] .hdp-slot-edit-panel,
  .hdp-root--card-edit .hdp-view .hdp-slot-edit-panel {
    display: flex;
    flex-wrap: nowrap;
    opacity: 0;
    pointer-events: none;
  }
  .hdp-bento--selected > .hdp-card-slot {
    outline-style: solid !important;
    outline-color: var(--hdp-primary) !important;
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--hdp-primary) 18%, transparent);
  }
  .hdp-root--card-edit .hdp-view .hdp-card-slot:hover > .hdp-slot-edit-panel,
  .hdp-root--card-edit .hdp-view .hdp-card-slot:focus-within > .hdp-slot-edit-panel,
  .hdp-root--card-edit .hdp-view .hdp-bento--selected > .hdp-card-slot > .hdp-slot-edit-panel,
  .hdp-root--card-edit .hdp-view .hdp-card-slot.hdp-bento--selected > .hdp-slot-edit-panel {
    display: flex;
    flex-wrap: nowrap;
    opacity: 1;
    pointer-events: auto;
  }
  .hdp-slot-edit-panel button,
  .hdp-slot-edit-panel select {
    appearance: none;
    min-width: 32px;
    height: 32px;
    border-radius: 8px;
    border: 1px solid var(--hdp-border);
    background: var(--hdp-control-bg, var(--hdp-card-bg));
    color: var(--hdp-text);
    font: inherit;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
  }
  .hdp-slot-edit-panel button:hover,
  .hdp-slot-edit-panel select:hover {
    border-color: var(--hdp-primary);
    background: var(--hdp-control-bg-hover, var(--hdp-primary-light));
  }
  .hdp-slot-edit-panel select {
    width: 68px;
    padding: 0 6px;
  }
  .hdp-slot-grid-input {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    height: 32px;
    padding: 0 5px;
    border: 1px solid var(--hdp-border);
    border-radius: 8px;
    background: var(--hdp-control-bg, var(--hdp-card-bg));
    color: var(--hdp-text-muted);
    font: 700 10px/1 inherit;
  }
  .hdp-slot-grid-input input {
    width: 44px;
    accent-color: var(--hdp-primary);
    cursor: pointer;
  }
  .hdp-slot-edit-panel [data-card-edit-action="drag"] {
    cursor: grab;
    touch-action: none;
    user-select: none;
  }
  .hdp-slot-edit-panel [data-card-edit-action="drag"]:active {
    cursor: grabbing;
  }
  .hdp-slot-resize-handle {
    position: absolute;
    z-index: 21;
    display: none;
    width: 20px;
    height: 20px;
    padding: 0;
    border: 0;
    border-radius: 4px;
    background: transparent;
    color: var(--hdp-primary);
    font: 0/1 sans-serif;
    touch-action: none;
    user-select: none;
  }
  .hdp-slot-resize-handle::after {
    content: '';
    position: absolute;
    inset: 4px;
    border-color: currentColor;
    opacity: 0.82;
  }
  .hdp-slot-resize-handle[data-resize-edge="n"] { top: 0; left: 21px; width: calc(100% - 42px); height: 14px; cursor: ns-resize; }
  .hdp-slot-resize-handle[data-resize-edge="s"] { bottom: 0; left: 21px; width: calc(100% - 42px); height: 14px; cursor: ns-resize; }
  .hdp-slot-resize-handle[data-resize-edge="e"] { right: 0; top: 21px; width: 14px; height: calc(100% - 42px); cursor: ew-resize; }
  .hdp-slot-resize-handle[data-resize-edge="w"] { left: 0; top: 21px; width: 14px; height: calc(100% - 42px); cursor: ew-resize; }
  .hdp-slot-resize-handle[data-resize-edge="nw"] { left: 1px; top: 1px; cursor: nwse-resize; }
  .hdp-slot-resize-handle[data-resize-edge="ne"] { right: 1px; top: 1px; cursor: nesw-resize; }
  .hdp-slot-resize-handle[data-resize-edge="sw"] { left: 1px; bottom: 1px; cursor: nesw-resize; }
  .hdp-slot-resize-handle[data-resize-edge="se"] { right: 1px; bottom: 1px; cursor: nwse-resize; }
  .hdp-slot-resize-handle[data-resize-edge="nw"]::after { border-left: 2.5px solid; border-top: 2.5px solid; border-top-left-radius: 3px; }
  .hdp-slot-resize-handle[data-resize-edge="ne"]::after { border-right: 2.5px solid; border-top: 2.5px solid; border-top-right-radius: 3px; }
  .hdp-slot-resize-handle[data-resize-edge="sw"]::after { border-left: 2.5px solid; border-bottom: 2.5px solid; border-bottom-left-radius: 3px; }
  .hdp-slot-resize-handle[data-resize-edge="se"]::after { border-right: 2.5px solid; border-bottom: 2.5px solid; border-bottom-right-radius: 3px; }
  .hdp-slot-resize-handle[data-resize-edge="n"]::after,
  .hdp-slot-resize-handle[data-resize-edge="s"]::after { inset: 5px auto auto calc(50% - 18px); width: 36px; border-top: 2.5px solid; border-radius: 2px; }
  .hdp-slot-resize-handle[data-resize-edge="e"]::after,
  .hdp-slot-resize-handle[data-resize-edge="w"]::after { inset: calc(50% - 18px) auto auto 5px; height: 36px; border-left: 2.5px solid; border-radius: 2px; }
  .hdp-slot-resize-handle:hover::after { opacity: 1; }
  @media (pointer: coarse) {
    .hdp-slot-resize-handle { width: 28px; height: 28px; }
    .hdp-slot-resize-handle[data-resize-edge="n"],
    .hdp-slot-resize-handle[data-resize-edge="s"] { left: 29px; width: calc(100% - 58px); height: 18px; }
    .hdp-slot-resize-handle[data-resize-edge="e"],
    .hdp-slot-resize-handle[data-resize-edge="w"] { top: 29px; height: calc(100% - 58px); width: 18px; }
  }
  .hdp-slot-resize-handle:focus-visible {
    outline: 2px solid var(--hdp-primary);
    outline-offset: 2px;
    background: var(--hdp-control-bg, var(--hdp-card-bg));
  }
  .hdp-root--card-edit .hdp-view[data-view="home"] .hdp-home-content[data-hdp-layout-mode="freeform"] .hdp-card-slot > .hdp-slot-resize-handle,
  .hdp-root--card-edit .hdp-view .hdp-area-content[data-hdp-layout-mode="freeform"] .hdp-card-slot > .hdp-slot-resize-handle,
  .hdp-root--card-edit .hdp-view[data-view="home"] .hdp-home-content:not([data-hdp-layout-mode="freeform"]) .hdp-card-slot > .hdp-slot-resize-handle[data-resize-edge="se"],
  .hdp-root--card-edit .hdp-view .hdp-area-content[data-hdp-canvas]:not([data-hdp-layout-mode="freeform"]) .hdp-card-slot > .hdp-slot-resize-handle[data-resize-edge="se"] {
    display: block;
    opacity: 0;
    pointer-events: none;
  }
  .hdp-root--card-edit .hdp-view[data-view="home"] .hdp-home-content[data-hdp-layout-mode="freeform"] .hdp-card-slot:hover > .hdp-slot-resize-handle,
  .hdp-root--card-edit .hdp-view[data-view="home"] .hdp-home-content[data-hdp-layout-mode="freeform"] .hdp-card-slot:focus-within > .hdp-slot-resize-handle,
  .hdp-root--card-edit .hdp-view[data-view="home"] .hdp-home-content[data-hdp-layout-mode="freeform"] .hdp-bento--selected > .hdp-card-slot > .hdp-slot-resize-handle,
  .hdp-root--card-edit .hdp-view .hdp-area-content[data-hdp-layout-mode="freeform"] .hdp-card-slot:hover > .hdp-slot-resize-handle,
  .hdp-root--card-edit .hdp-view .hdp-area-content[data-hdp-layout-mode="freeform"] .hdp-card-slot:focus-within > .hdp-slot-resize-handle,
  .hdp-root--card-edit .hdp-view .hdp-area-content[data-hdp-layout-mode="freeform"] .hdp-bento--selected > .hdp-card-slot > .hdp-slot-resize-handle,
  .hdp-root--card-edit .hdp-view[data-view="home"] .hdp-home-content:not([data-hdp-layout-mode="freeform"]) .hdp-card-slot:hover > .hdp-slot-resize-handle[data-resize-edge="se"],
  .hdp-root--card-edit .hdp-view[data-view="home"] .hdp-home-content:not([data-hdp-layout-mode="freeform"]) .hdp-card-slot:focus-within > .hdp-slot-resize-handle[data-resize-edge="se"],
  .hdp-root--card-edit .hdp-view[data-view="home"] .hdp-home-content:not([data-hdp-layout-mode="freeform"]) .hdp-bento--selected > .hdp-card-slot > .hdp-slot-resize-handle[data-resize-edge="se"],
  .hdp-root--card-edit .hdp-view .hdp-area-content[data-hdp-canvas]:not([data-hdp-layout-mode="freeform"]) .hdp-card-slot:hover > .hdp-slot-resize-handle[data-resize-edge="se"],
  .hdp-root--card-edit .hdp-view .hdp-area-content[data-hdp-canvas]:not([data-hdp-layout-mode="freeform"]) .hdp-card-slot:focus-within > .hdp-slot-resize-handle[data-resize-edge="se"],
  .hdp-root--card-edit .hdp-view .hdp-area-content[data-hdp-canvas]:not([data-hdp-layout-mode="freeform"]) .hdp-bento--selected > .hdp-card-slot > .hdp-slot-resize-handle[data-resize-edge="se"] {
    display: block;
    opacity: 1;
    pointer-events: auto;
  }
  .hdp-card-slot--draft-hidden > :not(.hdp-slot-edit-panel):not(.hdp-slot-hidden-note) {
    opacity: 0.28;
    filter: grayscale(0.4);
    pointer-events: none;
  }
  .hdp-slot-hidden-note {
    position: absolute;
    inset: auto 12px 12px 12px;
    z-index: 18;
    display: none;
    padding: 10px 12px;
    border-radius: 12px;
    background: color-mix(in srgb, var(--hdp-card-bg) 94%, transparent);
    border: 1px solid var(--hdp-border);
    color: var(--hdp-text);
    font: inherit;
    font-size: 12px;
    font-weight: 700;
    box-shadow: var(--hdp-shadow-card);
  }
  .hdp-card-slot--draft-hidden .hdp-slot-hidden-note {
    display: block;
  }
  .hdp-slot-editor-modal {
    position: fixed !important;
    inset: 0 !important;
    z-index: 2147483000 !important;
    display: grid !important;
    place-items: center !important;
    box-sizing: border-box !important;
    isolation: isolate;
    overflow: auto !important;
    padding: 18px !important;
    background: var(--hdp-overlay-bg, rgba(8,12,22,0.46)) !important;
    backdrop-filter: blur(10px);
  }
  .hdp-slot-editor-modal *,
  .hdp-slot-editor-modal *::before,
  .hdp-slot-editor-modal *::after { box-sizing: border-box; }
  .hdp-slot-editor-dialog {
    position: relative !important;
    z-index: 1;
    align-self: center;
    width: min(860px, calc(100vw - 36px)) !important;
    max-height: min(90dvh, calc(100vh - 36px));
    display: flex !important;
    flex-direction: column !important;
    gap: 12px !important;
    overflow: auto !important;
    padding: 18px !important;
    border-radius: var(--hdp-radius-lg, 18px);
    background: var(--hdp-modal-bg, var(--hdp-bg)) !important;
    border: 1px solid var(--hdp-border);
    box-shadow: var(--hdp-shadow-elevated, 0 24px 80px rgba(0,0,0,0.28));
    color: var(--hdp-text) !important;
    font: 14px/1.45 var(--hdp-font, system-ui, sans-serif) !important;
  }
  .hdp-slot-editor-head,
  .hdp-slot-editor-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
  }
  .hdp-slot-editor-title {
    font: inherit;
    font-size: 16px;
    font-weight: 800;
    color: var(--hdp-text);
  }
  .hdp-slot-editor-body {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 12px;
    min-height: 0;
  }
  .hdp-slot-template-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .hdp-slot-template-bar button {
    appearance: none;
    min-height: 34px;
    padding: 7px 11px;
    border-radius: 999px;
    border: 1px solid var(--hdp-border);
    background: var(--hdp-control-bg, var(--hdp-card-bg));
    color: var(--hdp-text);
    font: inherit;
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
  }
  .hdp-slot-template-bar button:hover {
    border-color: var(--hdp-primary);
    color: var(--hdp-primary);
    background: var(--hdp-control-bg-hover, var(--hdp-primary-light));
  }
  .hdp-slot-editor-body textarea {
    width: 100%;
    min-width: 0;
    min-height: 280px;
    resize: vertical;
    border-radius: 12px;
    border: 1px solid var(--hdp-border);
    background: var(--hdp-surface-card, var(--hdp-card-bg));
    color: var(--hdp-text);
    font: 12px/1.45 ui-monospace, SFMono-Regular, Consolas, monospace;
    padding: 12px;
  }
  .hdp-slot-editor-preview {
    min-height: 280px;
    overflow: auto;
    padding: 12px;
    border-radius: 12px;
    border: 1px dashed var(--hdp-border);
    background: var(--hdp-surface-muted, var(--hdp-card-bg));
  }
  .hdp-slot-editor-preview[data-state="error"] {
    border-color: var(--hdp-danger, #ef4444);
    background: var(--hdp-danger-light, rgba(239,68,68,0.08));
  }
  .hdp-slot-editor-preview[data-state="ok"] {
    border-color: var(--hdp-success, #22c55e);
  }
  .hdp-slot-editor-error {
    min-height: 18px;
    color: var(--hdp-danger, #ef4444);
    font: inherit;
    font-size: 12px;
    font-weight: 700;
  }
  .hdp-slot-editor-error[data-state="ok"] {
    color: var(--hdp-success, #22c55e);
  }
  .hdp-slot-editor-actions button,
  .hdp-home-edit-bar button,
  .hdp-card-edit-bar button {
    appearance: none;
    min-height: 36px;
    padding: 7px 13px;
    border-radius: 10px;
    border: 1px solid var(--hdp-border);
    background: var(--hdp-control-bg, var(--hdp-card-bg));
    color: var(--hdp-text);
    font: inherit;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.16s ease, border-color 0.16s ease, color 0.16s ease, transform 0.16s ease;
  }
  .hdp-slot-editor-actions button:hover,
  .hdp-home-edit-bar button:hover,
  .hdp-card-edit-bar button:hover {
    border-color: var(--hdp-primary);
    background: var(--hdp-control-bg-hover, var(--hdp-primary-light));
    transform: translateY(-1px);
  }
  .hdp-slot-editor-actions button:disabled,
  .hdp-card-edit-bar button:disabled {
    cursor: not-allowed;
    opacity: 0.48;
  }
  .hdp-slot-editor-actions .hdp-primary,
  .hdp-home-edit-bar .hdp-primary,
  .hdp-card-edit-bar .hdp-primary {
    background: var(--hdp-primary);
    color: var(--hdp-text-inverse, white);
    border-color: var(--hdp-primary);
  }
  .hdp-slot-editor-actions .hdp-primary:hover,
  .hdp-home-edit-bar .hdp-primary:hover,
  .hdp-card-edit-bar .hdp-primary:hover {
    background: var(--hdp-primary);
    color: var(--hdp-text-inverse, white);
    filter: brightness(1.06);
  }
  .hdp-add-card-dialog {
    width: min(520px, calc(100vw - 36px)) !important;
    min-height: 0;
  }
  .hdp-add-card-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
  .hdp-add-card-field {
    display: grid;
    gap: 6px;
    color: var(--hdp-text-secondary);
    font: inherit;
    font-size: 12px;
    font-weight: 700;
  }
  .hdp-add-card-field select,
  .hdp-add-card-field input {
    width: 100%;
    min-height: 40px;
    padding: 8px 10px;
    border: 1px solid var(--hdp-border);
    border-radius: var(--hdp-radius-sm, 8px);
    background: var(--hdp-surface-card, var(--hdp-card-bg));
    color: var(--hdp-text);
    font: inherit;
  }
  .hdp-add-card-help {
    padding: 10px 12px;
    border-left: 3px solid var(--hdp-primary);
    background: var(--hdp-primary-light);
    color: var(--hdp-text-secondary);
    font: inherit;
    font-size: 13px;
    line-height: 1.5;
  }
  .hdp-bg-check-row {
    display: flex;
    align-items: center;
    gap: 8px;
    font: inherit;
    font-size: 13px;
    font-weight: 600;
    color: var(--hdp-text);
    cursor: pointer;
  }
  .hdp-bg-check-row input[type="checkbox"] {
    width: 18px;
    height: 18px;
    accent-color: var(--hdp-primary);
    cursor: pointer;
  }
  .hdp-card-slot--image {
    --hdp-slot-bg-opacity: 1;
    --hdp-slot-bg-scrim: linear-gradient(
      135deg,
      color-mix(in srgb, var(--hdp-card-bg) 88%, transparent),
      color-mix(in srgb, var(--hdp-card-bg) 64%, transparent)
    );
    background: color-mix(in srgb, var(--hdp-card-bg) 82%, transparent);
  }
  .hdp-card-slot--theme-ready {
    --hdp-primary: var(--hdp-slot-primary);
    --hdp-primary-light: var(--hdp-slot-primary-light);
  }
  .hdp-card-slot-error {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 8px;
    padding: 10px 12px;
    border-radius: var(--hdp-radius-sm, 8px);
    border: 1px solid var(--hdp-danger, #ef4444);
    background: var(--hdp-danger-light, rgba(239,68,68,0.1));
    color: var(--hdp-danger, #ef4444);
    font: inherit;
    font-size: 12px;
    font-weight: 700;
  }
  .hdp-card-slot-error span {
    min-width: 0;
  }
  .hdp-card-slot-error button {
    appearance: none;
    flex: 0 0 auto;
    min-height: 30px;
    padding: 5px 10px;
    border-radius: 8px;
    border: 1px solid currentColor;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
  }
  .hdp-hidden-slot-list {
    display: grid;
    gap: 8px;
  }
  .hdp-hidden-slot-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 12px;
    border: 1px solid var(--hdp-border);
    background: var(--hdp-card-bg);
    color: var(--hdp-text);
    font: inherit;
    font-size: 13px;
    font-weight: 700;
  }
  @media (max-width: 720px) {
    .hdp-slot-editor-body {
      grid-template-columns: 1fr;
    }
    .hdp-add-card-grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  `;
}

export function renderCustomSlotHTML(slotId: string, slot?: CardSlotConfig, context?: CardSlotContext): CustomSlotRenderResult {
  const yaml = slot?.yaml?.trim();
  if (!yaml) return { html: '' };
  try {
    const card = parseCardYAML(yaml);
    if (card.type !== 'custom:html-pro-card') {
      return { html: '', error: '仅支持 type: custom:html-pro-card' };
    }
    if (typeof card.content !== 'string' || !card.content.trim()) {
      return { html: '', error: '需要 content: | 多行内容' };
    }
    return {
      html: cardConfigToHTML({
        ...card,
        content: applyCardSlotContext(card.content, context),
      }, slotId),
    };
  } catch (err) {
    const message = err instanceof Error && err.message ? `YAML 解析失败：${err.message}` : 'YAML 解析失败';
    return { html: '', error: message };
  }
}

function applyCardSlotContext(content: string, context?: CardSlotContext): string {
  if (!context) return content;
  const replacements: Record<string, string> = {
    entity: escapeHTML(context.entity || ''),
    name: escapeHTML(context.name || ''),
    state: escapeHTML(context.state || ''),
    area: escapeHTML(context.area || ''),
    domain: escapeHTML(context.domain || ''),
  };
  return Object.entries(replacements).reduce(
    (result, [key, value]) => result.split(`$${key}$`).join(value),
    content,
  );
}

function wrapSlotHTML(
  slotId: string,
  html: string,
  slot: CardSlotConfig | undefined,
  custom: boolean,
  size: BentoSize,
): string {
  const bg = escapeURLAttribute(slot?.background_image_url || '');
  const style = bg
    ? ` style="--hdp-slot-bg-image: url(${escapeInlineStyleValue(bg)});"`
    : '';
  const classes = [
    'hdp-card-slot',
    bg ? 'hdp-card-slot--image' : '',
    bg && slot?.theme_from_image ? 'hdp-card-slot--theme-image' : '',
    custom ? 'hdp-card-slot--custom' : 'hdp-card-slot--default',
  ].filter(Boolean).join(' ');
  const deferEditControls = slotId.startsWith('entity.');
  return `<div class="${classes}" data-card-slot="${escapeAttribute(slotId)}" data-card-custom="${custom ? 'true' : 'false'}" data-card-slot-size="${size}"${deferEditControls ? ' data-card-edit-deferred="true"' : ''}${style}>
    ${deferEditControls ? '' : `${buildSlotEditPanel(slotId, slot, size)}
    <div class="hdp-slot-hidden-note">已隐藏，保存后生效。点击恢复默认可撤销。</div>`}
    ${html}
  </div>`;
}

function buildSlotErrorHTML(slotId: string, reason: string): string {
  const slotAttr = escapeAttribute(slotId);
  return `<div class="hdp-card-slot-error" data-card-slot-error="${escapeAttribute(slotId)}">
    <span>${escapeHTML(`自定义卡片解析失败：${reason}。已显示默认卡片。`)}</span>
    <button type="button" data-card-edit-action="reset" data-slot-id="${slotAttr}">恢复默认</button>
  </div>`;
}

function buildSlotEditPanel(slotId: string, slot?: CardSlotConfig, defaultSize: BentoSize = 'md'): string {
  const slotAttr = escapeAttribute(slotId);
  const size = sanitizeBentoSize(slot?.size, defaultSize);
  const sizeOptions = ['sm', 'md', 'lg', 'wide', 'tall']
    .map(value => `<option value="${value}"${value === size ? ' selected' : ''}>${value}</option>`)
    .join('');
  const resetButton = slotId.startsWith('home.custom.')
    ? `<button type="button" title="删除新增卡片" aria-label="删除新增卡片" data-card-edit-action="reset" data-slot-id="${slotAttr}">删</button>`
    : `<button type="button" title="恢复默认" aria-label="恢复默认卡片" data-card-edit-action="reset" data-slot-id="${slotAttr}">↺</button>`;
  return `<div class="hdp-slot-edit-panel" data-slot-edit-panel="${escapeAttribute(slotId)}">
    <select name="hdp_card_size_${slotAttr}" aria-label="卡片大小" title="预设尺寸" data-card-edit-action="size" data-slot-id="${slotAttr}">
      ${sizeOptions}
    </select>
    <button type="button" title="拖动调整位置" aria-label="拖动调整位置" aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight" data-card-edit-action="drag" data-slot-id="${slotAttr}">拖</button>
    <button type="button" title="编辑 YAML" data-card-edit-action="yaml" data-slot-id="${slotAttr}">YAML</button>
    <button type="button" title="背景图" aria-label="设置卡片背景图" data-card-edit-action="background" data-slot-id="${slotAttr}">图</button>
    <button type="button" title="隐藏" aria-label="隐藏卡片" data-card-edit-action="hide" data-slot-id="${slotAttr}">藏</button>
    ${resetButton}
  </div>${buildSlotResizeHandles(slotAttr)}`;
}

function buildSlotResizeHandles(slotAttr: string): string {
  return ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw']
    .map(edge => `<button type="button" class="hdp-slot-resize-handle" title="拖动调整卡片大小" aria-label="从${edge}方向调整卡片大小" aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight" data-card-edit-action="resize" data-resize-edge="${edge}" data-slot-id="${slotAttr}"></button>`)
    .join('');
}

export function generateCardSlotEditorJS(): string {
  return `
var HDP_HOME_CARD_SLOTS = [
  { id: 'home.welcome', label: '欢迎卡片' },
  { id: 'home.welcome.weather', label: '天气信息' },
  { id: 'home.welcome.alarm', label: '安防状态' },
  { id: 'home.scene_3d', label: '3D 光影家居' },
  { id: 'home.status_badges', label: '状态徽章' },
  { id: 'home.status_badges.light', label: '灯光徽章' },
  { id: 'home.status_badges.switch', label: '开关徽章' },
  { id: 'home.status_badges.fan', label: '风扇徽章' },
  { id: 'home.status_badges.cover', label: '窗帘徽章' },
  { id: 'home.status_badges.lock', label: '门锁徽章' },
  { id: 'home.status_badges.climate', label: '空调徽章' },
  { id: 'home.status_badges.media_player', label: '媒体徽章' },
  { id: 'home.status_badges.vacuum', label: '扫地机徽章' },
  { id: 'home.status_badges.camera', label: '摄像头徽章' },
  { id: 'home.status_badges.binary_sensor.window', label: '窗户徽章' },
  { id: 'home.status_badges.binary_sensor.door', label: '门徽章' },
  { id: 'home.status_badges.binary_sensor.motion', label: '人体感应徽章' },
  { id: 'home.status_badges.binary_sensor.smoke', label: '烟雾徽章' },
  { id: 'home.status_badges.binary_sensor.moisture', label: '漏水徽章' },
  { id: 'home.people', label: '家庭成员' },
  { id: 'home.environment', label: '家居环境' },
  { id: 'home.environment.temperature', label: '室内温度' },
  { id: 'home.environment.humidity', label: '室内湿度' },
  { id: 'home.environment.security', label: '安防状态' },
  { id: 'home.environment.automations', label: '自动化运行' },
  { id: 'home.power_usage', label: '全屋功率' },
  { id: 'home.favorites', label: '收藏设备' },
  { id: 'home.summary', label: '系统概览' },
  { id: 'home.summary.updates', label: '可用更新' },
  { id: 'home.summary.repairs', label: '待维修' },
  { id: 'home.summary.entities', label: '实体统计' },
  { id: 'home.summary.devices', label: '设备统计' },
  { id: 'home.summary.areas', label: '区域统计' },
  { id: 'home.summary.active', label: '运行中统计' },
  { id: 'home.summary.automations', label: '自动化统计' }
];
var hdpSelectedCardSlotId = null;
var hdpCardLayoutHistory = { undo: [], redo: [] };

function hdpCardRoot(hint) {
  if (typeof window.hdpGetRoot === 'function') {
    var r = window.hdpGetRoot(hint);
    if (r) return r;
  }
  return typeof document !== 'undefined' && document.getElementById ? document.getElementById('hdp-root') : null;
}

function hdpCardQuery(selector, hint) {
  var root = hdpCardRoot(hint);
  if (root && root.querySelector) {
    var found = root.querySelector(selector);
    if (found) return found;
  }
  return typeof document !== 'undefined' && document.querySelector ? document.querySelector(selector) : null;
}

function hdpCardQueryAll(selector, hint) {
  var root = hdpCardRoot(hint);
  if (root && root.querySelectorAll) {
    var found = root.querySelectorAll(selector);
    if (found && found.length) return found;
  }
  return typeof document !== 'undefined' && document.querySelectorAll ? document.querySelectorAll(selector) : [];
}

function hdpGetCardEditDraft() {
  if (typeof window.hdpGetSettingsDraft === 'function') return window.hdpGetSettingsDraft();
  if (!window.hdpCardEditDraft) {
    try { window.hdpCardEditDraft = JSON.parse(localStorage.getItem('hdp_config') || '{}') || {}; }
    catch(e) { window.hdpCardEditDraft = {}; }
  }
  return window.hdpCardEditDraft;
}

function hdpEnsureCardSlot(slotId) {
  var draft = hdpGetCardEditDraft();
  if (!draft.cards || typeof draft.cards !== 'object' || Array.isArray(draft.cards)) draft.cards = {};
  if (!draft.cards.slots || typeof draft.cards.slots !== 'object' || Array.isArray(draft.cards.slots)) draft.cards.slots = {};
  if (!draft.cards.slots[slotId] || typeof draft.cards.slots[slotId] !== 'object' || Array.isArray(draft.cards.slots[slotId])) {
    draft.cards.slots[slotId] = {};
  }
  return draft.cards.slots[slotId];
}

function hdpEnsureCardLayout() {
  var draft = hdpGetCardEditDraft();
  if (!draft.cards || typeof draft.cards !== 'object' || Array.isArray(draft.cards)) draft.cards = {};
  if (!draft.cards.layout || typeof draft.cards.layout !== 'object' || Array.isArray(draft.cards.layout)) {
    draft.cards.layout = {};
  }
  var layout = draft.cards.layout;
  if (layout.mode !== 'freeform' && layout.mode !== 'grid') layout.mode = 'grid';
  if (typeof layout.snap_enabled !== 'boolean') layout.snap_enabled = true;
  layout.snap_distance = hdpNormalizeSnapDistance(layout.snap_distance);
  if (typeof layout.collision_push !== 'boolean') layout.collision_push = true;
  return layout;
}

function hdpEnsureViewLayout(viewId) {
  var layout = hdpEnsureCardLayout();
  if (!viewId || viewId === 'home') return layout;
  if (!layout.views || typeof layout.views !== 'object' || Array.isArray(layout.views)) {
    layout.views = {};
  }
  if (!layout.views[viewId] || typeof layout.views[viewId] !== 'object' || Array.isArray(layout.views[viewId])) {
    layout.views[viewId] = { mode: 'grid' };
  }
  var viewLayout = layout.views[viewId];
  if (viewLayout.mode !== 'freeform' && viewLayout.mode !== 'grid') viewLayout.mode = 'grid';
  return viewLayout;
}

function hdpGetCanvasViewId(canvas) {
  if (!canvas) return 'home';
  var attr = canvas.getAttribute && canvas.getAttribute('data-hdp-canvas');
  if (attr) return attr;
  if (canvas.classList && canvas.classList.contains('hdp-home-content')) return 'home';
  var view = canvas.closest ? canvas.closest('.hdp-view') : null;
  var viewAttr = view && view.getAttribute && view.getAttribute('data-view');
  return viewAttr || 'home';
}

function hdpIsCanvasContainer(node) {
  if (!node) return false;
  if (node.classList && node.classList.contains('hdp-home-content')) return true;
  return Boolean(node.getAttribute && node.getAttribute('data-hdp-canvas'));
}

function hdpGetActiveCanvas(root, preferredView) {
  root = root || hdpCardRoot();
  if (preferredView && preferredView.querySelector) {
    var directCanvas = preferredView.querySelector('.hdp-home-content, .hdp-area-content[data-hdp-canvas]');
    if (directCanvas) return directCanvas;
  }
  if (root && root.querySelectorAll) {
    var views = root.querySelectorAll('.hdp-view');
    for (var i = 0; i < views.length; i++) {
      if (views[i].style && views[i].style.display === 'none') continue;
      var canvas = views[i].querySelector && views[i].querySelector('.hdp-home-content, .hdp-area-content[data-hdp-canvas]');
      if (canvas) return canvas;
    }
  }
  return root && root.querySelector ? root.querySelector('.hdp-home-content') : hdpCardQuery('.hdp-home-content');
}

function hdpGetActiveToolbarScope(root, canvas) {
  var view = canvas && canvas.closest ? canvas.closest('.hdp-view') : null;
  return view || root;
}

function hdpUpdateFreeformHUD(wrapper, text) {
  if (!wrapper || typeof document === 'undefined' || !document.createElement) return;
  var card = wrapper.getAttribute && wrapper.getAttribute('data-card-slot')
    ? wrapper
    : (wrapper.querySelector ? wrapper.querySelector('[data-card-slot]') : null);
  if (!card || !card.appendChild) return;
  var hud = card.querySelector ? card.querySelector('.hdp-freeform-hud') : null;
  if (!hud) {
    hud = document.createElement('div');
    hud.className = 'hdp-freeform-hud';
    hud.setAttribute('aria-hidden', 'true');
    card.appendChild(hud);
  }
  hud.textContent = text;
}

function hdpHideFreeformHUD(wrapper) {
  if (!wrapper || !wrapper.querySelector) return;
  var hud = wrapper.querySelector('.hdp-freeform-hud');
  if (hud && hud.remove) hud.remove();
  else if (hud && hud.parentNode && hud.parentNode.removeChild) hud.parentNode.removeChild(hud);
}

function hdpNormalizeSnapDistance(value) {
  var distance = Number(value);
  return isFinite(distance) ? Math.max(0, Math.min(40, Math.round(distance))) : 10;
}

function hdpCloneCardLayoutValue(value) {
  return JSON.parse(JSON.stringify(value || {}));
}

function hdpSnapshotCardLayout() {
  var draft = hdpGetCardEditDraft();
  var cards = draft.cards && typeof draft.cards === 'object' && !Array.isArray(draft.cards) ? draft.cards : {};
  var slots = cards.slots && typeof cards.slots === 'object' && !Array.isArray(cards.slots) ? cards.slots : {};
  var homeOrder = hdpGetHomeSlotWrappers().map(hdpGetWrapperSlotId).filter(Boolean);
  return {
    layout: hdpCloneCardLayoutValue(cards.layout),
    slots: hdpCloneCardLayoutValue(slots),
    homeOrder: homeOrder
  };
}

function hdpApplySlotBackgroundDOM(card, slot) {
  if (!card || !card.classList || !card.style) return;
  var bgUrl = slot && slot.background_image_url ? hdpSafeSlotImageUrl(slot.background_image_url) : '';
  if (bgUrl) {
    card.classList.add('hdp-card-slot--image');
    card.classList.toggle('hdp-card-slot--theme-image', slot.theme_from_image === true);
    card.style.setProperty('--hdp-slot-bg-image', 'url(' + bgUrl + ')');
    hdpClearCardSlotImageTheme(card);
    if (slot.theme_from_image === true) hdpApplyCardSlotImageThemes(card);
  } else {
    card.classList.remove('hdp-card-slot--image');
    card.classList.remove('hdp-card-slot--theme-image');
    card.style.removeProperty('--hdp-slot-bg-image');
    hdpClearCardSlotImageTheme(card);
  }
}

function hdpSyncSlotElementFromDraft(slotId, slot) {
  var allowed = ['sm', 'md', 'lg', 'wide', 'tall'];
  var card = hdpGetSlotElement(slotId);
  var wrapper = hdpGetSlotWrapper(slotId);
  if (card && card.classList) {
    card.classList.toggle('hdp-card-slot--draft-hidden', Boolean(slot && slot.enabled === false));
    hdpApplySlotBackgroundDOM(card, slot);
  }
  if (!wrapper) return;
  if (wrapper.classList && wrapper.classList.contains('hdp-bento')) {
    if (!wrapper._hdpInitialSize) {
      for (var i = 0; i < allowed.length; i++) {
        if (wrapper.classList.contains('hdp-bento--' + allowed[i])) {
          wrapper._hdpInitialSize = allowed[i];
          break;
        }
      }
    }
    var targetSize = (slot && allowed.indexOf(slot.size) >= 0) ? slot.size : wrapper._hdpInitialSize;
    if (targetSize) {
      if (wrapper.setAttribute) wrapper.setAttribute('data-card-slot-size', targetSize);
      allowed.forEach(function(value) { wrapper.classList.remove('hdp-bento--' + value); });
      wrapper.classList.add('hdp-bento--' + targetSize);
    }
  }
  if (wrapper.style) {
    if (slot && (slot.grid_columns != null || slot.grid_rows != null)) {
      var cols = Math.max(1, Math.min(4, Math.round(Number(slot.grid_columns) || 2)));
      var rows = Math.max(1, Math.min(6, Math.round(Number(slot.grid_rows) || 1)));
      if (wrapper.setAttribute) wrapper.setAttribute('data-hdp-bento-custom', 'true');
      wrapper.style.setProperty('--hdp-bento-column-span', cols);
      wrapper.style.setProperty('--hdp-bento-tablet-column-span', Math.min(cols, 2));
      wrapper.style.setProperty('--hdp-bento-row-span', rows);
    } else {
      if (wrapper.removeAttribute) wrapper.removeAttribute('data-hdp-bento-custom');
      if (wrapper.style.removeProperty) {
        wrapper.style.removeProperty('--hdp-bento-column-span');
        wrapper.style.removeProperty('--hdp-bento-tablet-column-span');
        wrapper.style.removeProperty('--hdp-bento-row-span');
      }
    }
    if (slot && typeof slot.order === 'number' && isFinite(slot.order)) {
      wrapper.style.order = slot.order;
    } else if (wrapper.style.removeProperty) {
      wrapper.style.removeProperty('order');
    } else {
      wrapper.style.order = '';
    }
  }
}

function hdpResetCardLayoutHistory(root) {
  hdpCardLayoutHistory.undo = [];
  hdpCardLayoutHistory.redo = [];
  if (root) hdpSyncCardLayoutHistoryControls(root);
}

function hdpPushCardLayoutHistory(snapshot) {
  if (!snapshot) return;
  var undo = hdpCardLayoutHistory.undo;
  var latest = undo.length ? undo[undo.length - 1] : null;
  if (!latest || JSON.stringify(latest) !== JSON.stringify(snapshot)) undo.push(snapshot);
  if (undo.length > 50) undo.shift();
  hdpCardLayoutHistory.redo = [];
  var root = hdpCardRoot();
  if (root) hdpSyncCardLayoutHistoryControls(root);
}

function hdpSyncCardLayoutHistoryControls(root) {
  if (!root) return;
  var undos = root.querySelectorAll ? root.querySelectorAll('[data-action="undo-card-layout"]') : [];
  var redos = root.querySelectorAll ? root.querySelectorAll('[data-action="redo-card-layout"]') : [];
  if (!undos.length && root.querySelector) {
    var singleUndo = root.querySelector('[data-action="undo-card-layout"]');
    if (singleUndo) undos = [singleUndo];
  }
  if (!redos.length && root.querySelector) {
    var singleRedo = root.querySelector('[data-action="redo-card-layout"]');
    if (singleRedo) redos = [singleRedo];
  }
  for (var i = 0; i < undos.length; i++) {
    undos[i].disabled = hdpCardLayoutHistory.undo.length === 0;
    undos[i].setAttribute('aria-disabled', undos[i].disabled ? 'true' : 'false');
  }
  for (var j = 0; j < redos.length; j++) {
    redos[j].disabled = hdpCardLayoutHistory.redo.length === 0;
    redos[j].setAttribute('aria-disabled', redos[j].disabled ? 'true' : 'false');
  }
}

function hdpApplyCardLayoutSnapshot(snapshot) {
  var draft = hdpGetCardEditDraft();
  if (!draft.cards || typeof draft.cards !== 'object' || Array.isArray(draft.cards)) draft.cards = {};
  draft.cards.layout = hdpCloneCardLayoutValue(snapshot.layout);
  if (snapshot.slots && typeof snapshot.slots === 'object' && !Array.isArray(snapshot.slots)) {
    draft.cards.slots = hdpCloneCardLayoutValue(snapshot.slots);
  } else {
    if (!draft.cards.slots || typeof draft.cards.slots !== 'object' || Array.isArray(draft.cards.slots)) draft.cards.slots = {};
    Object.keys(draft.cards.slots).forEach(function(slotId) {
      if (draft.cards.slots[slotId] && typeof draft.cards.slots[slotId] === 'object') delete draft.cards.slots[slotId].freeform;
    });
    Object.keys(snapshot.freeform || {}).forEach(function(slotId) {
      hdpEnsureCardSlot(slotId).freeform = hdpCloneCardLayoutValue(snapshot.freeform[slotId]);
    });
  }
  var root = hdpCardRoot();
  var home = root && root.querySelector('.hdp-home-content');
  var restoredSlots = draft.cards.slots || {};
  if (home) {
    hdpGetHomeSlotWrappers().forEach(function(wrapper) {
      var id = hdpGetWrapperSlotId(wrapper);
      if (id && id.indexOf('home.custom.') === 0 && !restoredSlots[id]) {
        if (wrapper.remove) wrapper.remove();
        else if (wrapper.parentNode && wrapper.parentNode.removeChild) wrapper.parentNode.removeChild(wrapper);
      }
    });
    Object.keys(restoredSlots).forEach(function(slotId) {
      if (slotId.indexOf('home.custom.') === 0 && !hdpGetSlotElement(slotId)) {
        hdpAppendDraftAddedHomeCard(slotId, restoredSlots[slotId], true);
      }
    });
    if (Array.isArray(snapshot.homeOrder) && snapshot.homeOrder.length && home.insertBefore) {
      var anchor = home.querySelector ? home.querySelector('.hdp-snap-guide') : null;
      snapshot.homeOrder.forEach(function(slotId) {
        var wrapper = hdpGetSlotWrapper(slotId);
        if (wrapper && wrapper.parentNode === home) {
          home.insertBefore(wrapper, anchor || null);
        }
      });
    }
  }
  var seenIds = {};
  var allCards = hdpCardQueryAll('[data-card-slot]');
    for (var i = 0; i < allCards.length; i++) {
      var sid = allCards[i].getAttribute && allCards[i].getAttribute('data-card-slot');
      if (sid) seenIds[sid] = true;
    }
  Object.keys(restoredSlots).forEach(function(sid) { seenIds[sid] = true; });
  Object.keys(seenIds).forEach(function(sid) {
    hdpSyncSlotElementFromDraft(sid, restoredSlots[sid]);
  });
  var canvases = [];
  if (home) canvases.push(home);
  var activeCanvas = hdpGetActiveCanvas(root);
  if (activeCanvas && canvases.indexOf(activeCanvas) < 0) canvases.push(activeCanvas);
  canvases.forEach(function(canvas) {
    var viewLayout = hdpEnsureViewLayout(hdpGetCanvasViewId(canvas));
    if (viewLayout.mode === 'freeform' && !hdpIsMobileViewport() && hdpIsHomeViewVisible(canvas)) {
      hdpActivateFreeformLayout(canvas);
    } else if (viewLayout.mode !== 'freeform') {
      canvas.setAttribute('data-hdp-layout-mode', 'grid');
      if (canvas.style && canvas.style.removeProperty) {
        canvas.style.removeProperty('--hdp-freeform-canvas-height');
        canvas.style.removeProperty('--hdp-freeform-tablet-canvas-height');
      }
      if (canvas === home) hdpActiveFreeformBreakpoint = null;
    }
  });
  if (root) {
    hdpSyncCardLayoutToolbar(root);
    hdpSetHomeCardDraggable(root.classList.contains('hdp-root--card-edit'));
  }
}

window.hdpUndoCardLayout = function() {
  if (!hdpCardLayoutHistory.undo.length) return;
  var current = hdpSnapshotCardLayout();
  var previous = hdpCardLayoutHistory.undo.pop();
  hdpCardLayoutHistory.redo.push(current);
  hdpApplyCardLayoutSnapshot(previous);
  hdpMarkCardDraftDirty();
  var root = hdpCardRoot();
  if (root) {
    hdpSyncCardLayoutHistoryControls(root);
    hdpAnnounceCardLayout(root, '已撤销上一步布局编辑');
  }
};

window.hdpRedoCardLayout = function() {
  if (!hdpCardLayoutHistory.redo.length) return;
  var current = hdpSnapshotCardLayout();
  var next = hdpCardLayoutHistory.redo.pop();
  hdpCardLayoutHistory.undo.push(current);
  if (hdpCardLayoutHistory.undo.length > 50) hdpCardLayoutHistory.undo.shift();
  hdpApplyCardLayoutSnapshot(next);
  hdpMarkCardDraftDirty();
  var root = hdpCardRoot();
  if (root) {
    hdpSyncCardLayoutHistoryControls(root);
    hdpAnnounceCardLayout(root, '已重做布局编辑');
  }
};

function hdpMarkCardDraftDirty() {
  if (typeof hdpMarkSettingsDirty === 'function') hdpMarkSettingsDirty();
  var root = hdpCardRoot();
  if (root) root.setAttribute('data-card-dirty', 'true');
}

function hdpClosestCardEditControl(e) {
  if (e && e.target && e.target.closest) {
    var direct = e.target.closest('[data-card-edit-action]');
    if (direct) return direct;
  }
  var path = e && typeof e.composedPath === 'function' ? e.composedPath() : [];
  for (var i = 0; i < path.length; i++) {
    if (path[i] && path[i].matches && path[i].matches('[data-card-edit-action]')) return path[i];
  }
  return null;
}

function hdpClosestHomeEditControl(e) {
  if (e && e.target && e.target.closest) {
    var direct = e.target.closest('.hdp-home-edit-bar [data-action], .hdp-card-edit-bar [data-action]');
    if (direct) return direct;
  }
  var path = e && typeof e.composedPath === 'function' ? e.composedPath() : [];
  for (var i = 0; i < path.length; i++) {
    if (path[i] && path[i].matches && path[i].matches('.hdp-home-edit-bar [data-action], .hdp-card-edit-bar [data-action]')) return path[i];
  }
  return null;
}

function hdpInitCardSlotEditorActions() {
  if (window.hdpCardSlotEditorActionsReady) return;
  window.hdpCardSlotEditorActionsReady = true;
  document.addEventListener('click', function(e) {
    var toolbarControl = hdpClosestHomeEditControl(e);
    var toolbarAction = toolbarControl && toolbarControl.getAttribute('data-action');
    if (toolbarAction === 'enter-card-edit' || toolbarAction === 'add-card' || toolbarAction === 'manage-hidden-cards' ||
        toolbarAction === 'toggle-freeform-layout' || toolbarAction === 'toggle-card-snap' || toolbarAction === 'toggle-card-collision-push' || toolbarAction === 'align-card-grid' || toolbarAction === 'auto-arrange-cards' || toolbarAction === 'undo-card-layout' || toolbarAction === 'redo-card-layout' ||
        toolbarAction === 'preview-viewport' ||
        toolbarAction === 'save-card-edits' || toolbarAction === 'cancel-card-edits') {
      e.preventDefault();
      e.stopPropagation();
      if (toolbarAction === 'enter-card-edit') window.hdpToggleCardEditMode(true);
      else if (toolbarAction === 'add-card') window.hdpOpenAddCard();
      else if (toolbarAction === 'manage-hidden-cards') window.hdpOpenHiddenCardSlots();
      else if (toolbarAction === 'toggle-freeform-layout') window.hdpToggleFreeformLayout();
      else if (toolbarAction === 'toggle-card-snap') window.hdpToggleCardSnap();
      else if (toolbarAction === 'toggle-card-collision-push') window.hdpToggleCardCollisionPush();
      else if (toolbarAction === 'align-card-grid') window.hdpAlignCardsToGrid();
      else if (toolbarAction === 'auto-arrange-cards') window.hdpAutoArrangeCards();
      else if (toolbarAction === 'undo-card-layout') window.hdpUndoCardLayout();
      else if (toolbarAction === 'redo-card-layout') window.hdpRedoCardLayout();
      else if (toolbarAction === 'preview-viewport') window.hdpSetPreviewViewport(toolbarControl.getAttribute('data-viewport') || 'desktop');
      else if (toolbarAction === 'save-card-edits') window.hdpSaveCardEdits();
      else window.hdpCancelCardEdits();
      return;
    }
    var control = hdpClosestCardEditControl(e);
    if (!control) return;
    var action = control.getAttribute('data-card-edit-action');
    if (action === 'drag' || action === 'resize' || action === 'size' || action === 'grid-columns' || action === 'grid-rows') return;
    var slotId = control.getAttribute('data-slot-id');
    if (!slotId) return;
    e.preventDefault();
    e.stopPropagation();
    if (action === 'move') window.hdpMoveCardSlot(slotId, Number(control.getAttribute('data-delta') || 0));
    else if (action === 'yaml') window.hdpEditCardSlotYAML(slotId);
    else if (action === 'background') window.hdpEditCardSlotBackground(slotId);
    else if (action === 'hide') window.hdpHideCardSlot(slotId);
    else if (action === 'reset') window.hdpResetCardSlot(slotId);
  }, true);
  document.addEventListener('change', function(e) {
    var rawTarget = (e && typeof e.composedPath === 'function' && e.composedPath()[0]) || (e && e.target);
    var layoutInput = rawTarget && rawTarget.closest && rawTarget.closest('[data-card-layout-input]');
    if (layoutInput && layoutInput.getAttribute('data-card-layout-input') === 'snap-distance') {
      window.hdpSetCardSnapDistance(layoutInput.value);
      return;
    }
    var geometryInput = rawTarget && rawTarget.closest && rawTarget.closest('[data-card-geometry-field]');
    if (geometryInput) {
      window.hdpUpdateSelectedCardGeometry();
      return;
    }
    var control = hdpClosestCardEditControl(e);
    if (!control) return;
    var action = control.getAttribute('data-card-edit-action');
    if (action !== 'size' && action !== 'grid-columns' && action !== 'grid-rows') return;
    var slotId = control.getAttribute('data-slot-id');
    if (!slotId) return;
    if (action === 'size') window.hdpSetCardSlotSize(slotId, control.value);
    else window.hdpSetCardSlotGridSpan(slotId, action === 'grid-columns' ? control.value : null, action === 'grid-rows' ? control.value : null);
  }, true);
}

function hdpInitCardLayoutShortcuts() {
  if (window.hdpCardLayoutShortcutsReady) return;
  window.hdpCardLayoutShortcutsReady = true;
  document.addEventListener('keydown', function(e) {
    if ((!e.ctrlKey && !e.metaKey) || e.altKey) return;
    var key = String(e.key || '').toLowerCase();
    if (key !== 'z' && key !== 'y') return;
    var root = hdpCardRoot();
    if (!root || !root.classList.contains('hdp-root--card-edit')) return;
    var target = (e && typeof e.composedPath === 'function' && e.composedPath()[0]) || e.target;
    var tag = String(target && target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || (target && target.isContentEditable)) return;
    if (target && target.closest && target.closest('.hdp-slot-editor-modal')) return;
    if (key === 'y' || e.shiftKey) window.hdpRedoCardLayout();
    else window.hdpUndoCardLayout();
    if (e.preventDefault) e.preventDefault();
    if (e.stopPropagation) e.stopPropagation();
  }, true);
}

function hdpIsHomeViewVisible(home) {
  if (!home) return false;
  var view = home.closest ? home.closest('.hdp-view') : null;
  if (view && view.style && view.style.display === 'none') return false;
  var width = home.clientWidth || (home.getBoundingClientRect ? home.getBoundingClientRect().width : 0);
  if (view && width === 0) return false;
  return true;
}

function hdpEnsureSlotEditPanels(scope) {
  var container = scope || hdpCardRoot();
  if (!container || !container.querySelectorAll || typeof document === 'undefined' || !document.createElement) return;
  var slots = container.querySelectorAll('[data-card-slot][data-card-edit-deferred="true"]:not([data-card-edit-hydrated="true"])');
  for (var i = 0; i < slots.length; i++) {
    var slotEl = slots[i];
    if (slotEl.querySelector && slotEl.querySelector('.hdp-slot-edit-panel')) {
      slotEl.setAttribute('data-card-edit-hydrated', 'true');
      continue;
    }
    var slotId = slotEl.getAttribute('data-card-slot') || '';
    if (!slotId) continue;
    var size = slotEl.getAttribute('data-card-slot-size') || 'md';
    var escId = hdpEscapeSlotText(slotId);
    var sizeOpts = ['sm', 'md', 'lg', 'wide', 'tall'].map(function(val) {
      return '<option value="' + val + '"' + (val === size ? ' selected' : '') + '>' + val + '</option>';
    }).join('');
    var resetBtn = slotId.indexOf('home.custom.') === 0
      ? '<button type="button" title="删除新增卡片" aria-label="删除新增卡片" data-card-edit-action="reset" data-slot-id="' + escId + '">删</button>'
      : '<button type="button" title="恢复默认" aria-label="恢复默认卡片" data-card-edit-action="reset" data-slot-id="' + escId + '">↺</button>';
    var temp = document.createElement('div');
    temp.innerHTML = '<div class="hdp-slot-edit-panel" data-slot-edit-panel="' + escId + '">' +
      '<select name="hdp_card_size_' + escId + '" aria-label="卡片大小" title="预设尺寸" data-card-edit-action="size" data-slot-id="' + escId + '">' + sizeOpts + '</select>' +
      '<button type="button" title="拖动调整位置" aria-label="拖动调整位置" aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight" data-card-edit-action="drag" data-slot-id="' + escId + '">拖</button>' +
      '<button type="button" title="编辑 YAML" data-card-edit-action="yaml" data-slot-id="' + escId + '">YAML</button>' +
      '<button type="button" title="背景图" aria-label="设置卡片背景图" data-card-edit-action="background" data-slot-id="' + escId + '">图</button>' +
      '<button type="button" title="隐藏" aria-label="隐藏卡片" data-card-edit-action="hide" data-slot-id="' + escId + '">藏</button>' +
      resetBtn +
      '</div>' + hdpBuildResizeHandles(escId) +
      '<div class="hdp-slot-hidden-note">已隐藏，保存后生效。点击恢复默认可撤销。</div>';
    var first = slotEl.firstChild;
    while (temp.firstChild) {
      slotEl.insertBefore(temp.firstChild, first);
    }
    slotEl.setAttribute('data-card-edit-hydrated', 'true');
  }
}
window.hdpEnsureSlotEditPanels = hdpEnsureSlotEditPanels;

window.hdpToggleCardEditMode = function(force) {
  var root = hdpCardRoot();
  if (!root) return;
  var editing = typeof force === 'boolean' ? force : !root.classList.contains('hdp-root--card-edit');
  var wasEditing = root.classList.contains('hdp-root--card-edit');
  root.classList.toggle('hdp-root--card-edit', editing);
  var bars = hdpCardQueryAll('.hdp-card-edit-bar');
  for (var i = 0; i < bars.length; i++) bars[i].setAttribute('data-editing', editing ? 'true' : 'false');
  if (editing) {
    var activeCanvas = hdpGetActiveCanvas(root);
    hdpEnsureSlotEditPanels(activeCanvas || root);
    hdpInitCardLayoutShortcuts();
    if (!wasEditing) hdpResetCardLayoutHistory(root);
    if (hdpIsHomeViewVisible(activeCanvas) && hdpEnsureViewLayout(hdpGetCanvasViewId(activeCanvas)).mode === 'freeform') {
      hdpActivateFreeformLayout(activeCanvas);
    }
  } else {
    hdpPreviewViewport = 'auto';
    var exitCanvases = root.querySelectorAll ? root.querySelectorAll('.hdp-home-content, .hdp-area-content[data-hdp-canvas]') : [];
    for (var ec = 0; ec < exitCanvases.length; ec++) {
      if (exitCanvases[ec] && exitCanvases[ec].removeAttribute) exitCanvases[ec].removeAttribute('data-hdp-preview-viewport');
    }
    var exitHome = root.querySelector ? root.querySelector('.hdp-home-content') : null;
    if (exitHome && exitHome.removeAttribute) exitHome.removeAttribute('data-hdp-preview-viewport');
    hdpSelectCardSlot(null, root);
  }
  hdpSyncCardLayoutToolbar(root);
  hdpSetHomeCardDraggable(editing);
  hdpInitCardSlotDragging(root);
};

function hdpGetCanvasSlotWrappers(canvas) {
  if (!canvas || !canvas.children) return [];
  return Array.prototype.slice.call(canvas.children).filter(function(child) {
    return child.classList && child.classList.contains('hdp-bento') && child.querySelector('[data-card-slot]');
  });
}

function hdpGetHomeSlotWrappers() {
  return hdpGetCanvasSlotWrappers(hdpCardQuery('.hdp-home-content'));
}

function hdpGetSlotElement(slotId) {
  var targetId = String(slotId);
  var cards = hdpCardQueryAll('[data-card-slot]');
  var fallback = null;
  for (var i = 0; i < cards.length; i++) {
    if (cards[i].getAttribute('data-card-slot') !== targetId) continue;
    var view = cards[i].closest ? cards[i].closest('.hdp-view') : null;
    if (!view || !view.style || view.style.display !== 'none') return cards[i];
    if (!fallback) fallback = cards[i];
  }
  return fallback;
}

function hdpGetSlotWrapperFromElement(element) {
  var directCard = element && element.getAttribute && element.getAttribute('data-card-slot')
    ? element
    : null;
  if (directCard) {
    var directParent = directCard.parentNode;
    return directParent && directParent.classList && directParent.classList.contains('hdp-bento')
      ? directParent
      : directCard;
  }
  var card = element && element.closest ? element.closest('[data-card-slot]') : null;
  if (!card && element && element.classList && element.classList.contains('hdp-bento')) {
    var directChild = element.querySelector('[data-card-slot]');
    if (directChild && directChild.parentNode === element) return element;
  }
  if (!card) return null;
  var parent = card.parentNode;
  return parent && parent.classList && parent.classList.contains('hdp-bento') ? parent : card;
}

function hdpGetSlotWrapper(slotId) {
  return hdpGetSlotWrapperFromElement(hdpGetSlotElement(slotId));
}

function hdpIsSlotWrapper(child) {
  if (!child || !child.parentNode) return false;
  if (child.getAttribute && child.getAttribute('data-card-slot')) return true;
  if (!child.classList || !child.classList.contains('hdp-bento')) return false;
  var card = child.querySelector('[data-card-slot]');
  return !!(card && card.parentNode === child);
}

function hdpGetSlotGroupWrappers(slotIdOrWrapper) {
  var wrapper = typeof slotIdOrWrapper === 'string'
    ? hdpGetSlotWrapper(slotIdOrWrapper)
    : slotIdOrWrapper;
  if (!wrapper || !wrapper.parentNode) return [];
  return Array.prototype.slice.call(wrapper.parentNode.children).filter(hdpIsSlotWrapper);
}

function hdpFindSlotWrapperFromTarget(target) {
  return hdpGetSlotWrapperFromElement(target);
}

function hdpPersistSlotGroupOrder(wrappers, markDirty) {
  var parent = wrappers[0] && wrappers[0].parentNode;
  var currentWrappers = parent
    ? Array.prototype.slice.call(parent.children).filter(hdpIsSlotWrapper)
    : wrappers;
  currentWrappers.forEach(function(wrapper, index) {
    var card = wrapper.getAttribute && wrapper.getAttribute('data-card-slot')
      ? wrapper
      : wrapper.querySelector('[data-card-slot]');
    var slotId = card && card.getAttribute('data-card-slot');
    if (!slotId) return;
    var slot = hdpEnsureCardSlot(slotId);
    slot.order = index;
    wrapper.style.order = index;
  });
  if (markDirty !== false) hdpMarkCardDraftDirty();
}

function hdpSetHomeCardDraggable(enabled) {
  var cards = hdpCardQueryAll('.hdp-home-content [data-card-slot], .hdp-area-content [data-card-slot]');
  var wrappers = [];
  for (var i = 0; i < cards.length; i++) {
    var wrapper = hdpGetSlotWrapperFromElement(cards[i]);
    if (wrapper && wrappers.indexOf(wrapper) < 0) wrappers.push(wrapper);
  }
  wrappers.forEach(function(wrapper) {
    var isFreeformTopLevel = hdpIsCanvasContainer(wrapper.parentNode) &&
      wrapper.parentNode.getAttribute && wrapper.parentNode.getAttribute('data-hdp-layout-mode') === 'freeform';
    if (enabled && !isFreeformTopLevel) wrapper.setAttribute('draggable', 'true');
    else wrapper.removeAttribute('draggable');
  });
}

function hdpPersistHomeSlotDomOrder(markDirty) {
  hdpPersistSlotGroupOrder(hdpGetHomeSlotWrappers(), markDirty);
}

var hdpPreviewViewport = 'auto';

function hdpIsMobileViewport() {
  if (hdpPreviewViewport === 'mobile') return true;
  if (hdpPreviewViewport === 'desktop' || hdpPreviewViewport === 'tablet') return false;
  return window.innerWidth <= 639;
}

function hdpGetFreeformBreakpoint() {
  if (hdpPreviewViewport === 'tablet') return 'tablet';
  if (hdpPreviewViewport === 'desktop') return 'desktop';
  return window.innerWidth <= 1023 ? 'tablet' : 'desktop';
}

function hdpRecordFreeformCanvasWidth(breakpoint, width, viewId) {
  var safeWidth = Math.round(Number(width) || 0);
  if (!isFinite(safeWidth) || safeWidth < 320) return;
  var layout = hdpEnsureViewLayout(viewId || 'home');
  if (breakpoint === 'tablet') layout.tablet_canvas_width = Math.min(2048, safeWidth);
  else layout.canvas_width = Math.min(4096, safeWidth);
}

function hdpGetAuthoredCanvasWidth(breakpoint, viewId) {
  var layout = hdpEnsureViewLayout(viewId || 'home');
  var val = breakpoint === 'tablet' ? layout.tablet_canvas_width : layout.canvas_width;
  var num = Number(val);
  return isFinite(num) && num >= 320 ? num : 0;
}

function hdpScaleFreeformRect(rect, authoredWidth, currentWidth) {
  var safeCurrent = Math.max(150, Math.round(Number(currentWidth) || 1200));
  if (!authoredWidth || safeCurrent >= authoredWidth - 24) {
    return hdpSanitizeFreeformRect(rect, safeCurrent);
  }
  var scale = safeCurrent / authoredWidth;
  var scaledWidth = Math.max(150, Math.min(safeCurrent, Math.round((Number(rect && rect.width) || 300) * scale)));
  var scaledX = Math.max(0, Math.min(safeCurrent - scaledWidth, Math.round((Number(rect && rect.x) || 0) * scale)));
  return hdpSanitizeFreeformRect({
    x: scaledX,
    y: rect && rect.y,
    width: scaledWidth,
    height: rect && rect.height
  }, safeCurrent);
}

function hdpSyncFreeformMobileOrder(home) {
  if (!home) return;
  var wrappers = hdpGetCanvasSlotWrappers(home);
  if (!wrappers.length) return;
  var items = wrappers.map(function(wrapper, index) {
    var slotId = hdpGetWrapperSlotId(wrapper);
    var savedDesktop = slotId ? hdpGetSavedFreeformRect(slotId, 'desktop') : null;
    var savedTablet = slotId ? hdpGetSavedFreeformRect(slotId, 'tablet') : null;
    var rect = savedDesktop || savedTablet || hdpRectFromWrapper(wrapper, home);
    return { wrapper: wrapper, slotId: slotId, rect: rect, index: index };
  });
  items.sort(function(a, b) {
    var rowDiff = Math.floor((a.rect.y || 0) / 24) - Math.floor((b.rect.y || 0) / 24);
    return rowDiff || ((a.rect.x || 0) - (b.rect.x || 0)) || (a.index - b.index);
  });
  items.forEach(function(item, orderIdx) {
    if (!item.slotId) return;
    hdpEnsureCardSlot(item.slotId).order = orderIdx;
    if (item.wrapper && item.wrapper.style) item.wrapper.style.order = orderIdx;
  });
}

window.hdpSetPreviewViewport = function(mode) {
  var allowed = ['desktop', 'tablet', 'mobile'];
  var next = allowed.indexOf(mode) >= 0 ? mode : 'desktop';
  var root = hdpCardRoot();
  var home = hdpGetActiveCanvas(root);
  hdpPreviewViewport = next;
  if (home) {
    if (next === 'desktop' && window.innerWidth > 1023) home.removeAttribute('data-hdp-preview-viewport');
    else home.setAttribute('data-hdp-preview-viewport', next);
    if (next === 'mobile') {
      hdpActiveFreeformBreakpoint = null;
      home.style.removeProperty('--hdp-freeform-canvas-height');
      home.style.removeProperty('--hdp-freeform-tablet-canvas-height');
      hdpSyncFreeformMobileOrder(home);
    } else if (hdpEnsureViewLayout(hdpGetCanvasViewId(home)).mode === 'freeform') {
      hdpActivateFreeformLayout(home);
    }
  }
  if (root) {
    hdpSyncCardLayoutToolbar(root);
    hdpAnnounceCardLayout(root, '已切换为' + (next === 'mobile' ? '手机' : next === 'tablet' ? '平板' : '桌面') + '预览');
  }
};

function hdpGetWrapperSlotId(wrapper) {
  var card = wrapper && wrapper.getAttribute && wrapper.getAttribute('data-card-slot')
    ? wrapper
    : wrapper && wrapper.querySelector ? wrapper.querySelector('[data-card-slot]') : null;
  return card && card.getAttribute ? card.getAttribute('data-card-slot') : '';
}

function hdpRectFromWrapper(wrapper, home) {
  var rect = wrapper.getBoundingClientRect();
  var homeRect = home.getBoundingClientRect();
  return {
    x: Math.max(0, Math.round(rect.left - homeRect.left)),
    y: Math.max(0, Math.round(rect.top - homeRect.top)),
    width: Math.max(150, Math.round(rect.width)),
    height: Math.max(96, Math.round(rect.height))
  };
}

function hdpSanitizeFreeformRect(rect, width) {
  width = Math.max(150, Math.round(Number(width) || 1200));
  var safeWidth = Math.max(150, Math.min(width, Math.round(Number(rect && rect.width) || 300)));
  var safeHeight = Math.max(96, Math.round(Number(rect && rect.height) || 192));
  return {
    x: Math.max(0, Math.min(width - safeWidth, Math.round(Number(rect && rect.x) || 0))),
    y: Math.max(0, Math.round(Number(rect && rect.y) || 0)),
    width: safeWidth,
    height: safeHeight
  };
}

function hdpApplyFreeformRect(wrapper, rect, breakpoint) {
  if (!wrapper || !rect) return;
  var prefix = breakpoint === 'tablet' ? '--hdp-ff-tablet-' : '--hdp-ff-';
  wrapper.style.setProperty(prefix + 'x', rect.x + 'px');
  wrapper.style.setProperty(prefix + 'y', rect.y + 'px');
  wrapper.style.setProperty(prefix + 'width', rect.width + 'px');
  wrapper.style.setProperty(prefix + 'height', rect.height + 'px');
  wrapper.setAttribute('data-hdp-freeform-' + breakpoint, 'true');
}

function hdpSetFreeformRect(slotId, wrapper, rect, breakpoint, markDirty, containerWidth) {
  if (!slotId || !wrapper || !rect) return;
  breakpoint = breakpoint === 'tablet' ? 'tablet' : 'desktop';
  var slot = hdpEnsureCardSlot(slotId);
  if (!slot.freeform || typeof slot.freeform !== 'object' || Array.isArray(slot.freeform)) slot.freeform = {};
  var safe = hdpSanitizeFreeformRect(rect, containerWidth || 1200);
  slot.freeform[breakpoint] = safe;
  hdpApplyFreeformRect(wrapper, safe, breakpoint);
  if (markDirty !== false) hdpMarkCardDraftDirty();
  return safe;
}

function hdpGetSavedFreeformRect(slotId, breakpoint) {
  var draft = hdpGetCardEditDraft();
  var slot = draft.cards && draft.cards.slots && draft.cards.slots[slotId];
  return slot && slot.freeform && slot.freeform[breakpoint] ? slot.freeform[breakpoint] : null;
}


function hdpGetAlternateCanvasWidth(width, breakpoint) {
  width = Math.max(150, Number(width) || 1200);
  return breakpoint === 'desktop'
    ? Math.max(640, Math.min(960, Math.round(width * 0.72)))
    : Math.max(1024, Math.round(width * 1.5));
}

function hdpFindFreeformPlacement(size, peers, width, gap) {
  width = Math.max(150, Number(width) || 1200);
  gap = Math.max(0, Number(gap) || 12);
  var safeSize = hdpSanitizeFreeformRect({ x: 0, y: 0, width: size.width, height: size.height }, width);
  var anchors = [0];
  peers.forEach(function(peer) {
    var candidate = Math.round(peer.x + peer.width + gap);
    if (candidate + safeSize.width <= width && anchors.indexOf(candidate) < 0) anchors.push(candidate);
  });
  anchors.sort(function(a, b) { return a - b; });
  var best = null;
  anchors.forEach(function(x) {
    var y = peers.filter(function(peer) {
      return x < peer.x + peer.width && x + safeSize.width > peer.x;
    }).reduce(function(bottom, peer) {
      return Math.max(bottom, peer.y + peer.height + gap);
    }, 0);
    if (!best || y < best.y || (y === best.y && x < best.x)) best = { x: x, y: y };
  });
  return hdpSanitizeFreeformRect({
    x: best ? best.x : 0,
    y: best ? best.y : 0,
    width: safeSize.width,
    height: safeSize.height
  }, width);
}

function hdpPackFreeformItems(items, targetWidth, sourceWidth) {
  var placed = [];
  var output = {};
  var scale = Math.max(0.35, Math.min(2, targetWidth / Math.max(150, sourceWidth || targetWidth)));
  items.forEach(function(item) {
    var rect = hdpFindFreeformPlacement({
      width: Math.max(150, Math.min(targetWidth, Math.round(item.rect.width * scale))),
      height: item.rect.height
    }, placed, targetWidth, 12);
    output[item.slotId] = rect;
    placed.push(rect);
  });
  return output;
}

function hdpUpdateFreeformCanvasHeight(home) {
  if (!home || (home.getAttribute && home.getAttribute('data-hdp-layout-mode') !== 'freeform')) return;
  var bottom = 0;
  hdpGetCanvasSlotWrappers(home).forEach(function(wrapper) {
    var rect = hdpRectFromWrapper(wrapper, home);
    bottom = Math.max(bottom, rect.y + rect.height);
  });
  var property = hdpGetFreeformBreakpoint() === 'tablet'
    ? '--hdp-freeform-tablet-canvas-height'
    : '--hdp-freeform-canvas-height';
  home.style.setProperty(property, Math.max(320, Math.ceil(bottom + 12)) + 'px');
}

var hdpActiveFreeformBreakpoint = null;

function hdpActivateFreeformLayout(home) {
  if (!home || hdpIsMobileViewport()) return;
  var viewId = hdpGetCanvasViewId(home);
  var layout = hdpEnsureViewLayout(viewId);
  if (layout.mode !== 'freeform') return;
  var breakpoint = hdpGetFreeformBreakpoint();
  var alternate = breakpoint === 'desktop' ? 'tablet' : 'desktop';
  var width = Math.max(150, Math.round(home.clientWidth || home.getBoundingClientRect().width || 1200));
  var authoredWidth = hdpGetAuthoredCanvasWidth(breakpoint, viewId);
  var wrappers = hdpGetCanvasSlotWrappers(home);
  var measured = wrappers.map(function(wrapper) {
    return { wrapper: wrapper, slotId: hdpGetWrapperSlotId(wrapper), rect: hdpRectFromWrapper(wrapper, home) };
  });
  home.setAttribute('data-hdp-layout-mode', 'freeform');
  var placed = [];
  measured.forEach(function(item) {
    var saved = hdpGetSavedFreeformRect(item.slotId, breakpoint);
    var safe;
    if (saved) {
      safe = authoredWidth ? hdpScaleFreeformRect(saved, authoredWidth, width) : hdpSanitizeFreeformRect(saved, width);
    } else {
      var alternateRect = hdpGetSavedFreeformRect(item.slotId, alternate);
      var alternateWidth = hdpGetAlternateCanvasWidth(width, breakpoint);
      var source = alternateRect || item.rect;
      var desiredWidth = Math.round(source.width * width / alternateWidth);
      var desiredHeight = source.height;
      if (item.slotId === 'home.scene_3d') {
        desiredWidth = Math.min(width, Math.max(480, desiredWidth));
        desiredHeight = Math.max(360, desiredHeight);
      }
      safe = hdpFindFreeformPlacement({
        width: desiredWidth,
        height: desiredHeight
      }, placed, width, 12);
      hdpSetFreeformRect(item.slotId, item.wrapper, safe, breakpoint, false, width);
    }
    hdpApplyFreeformRect(item.wrapper, safe, breakpoint);
    placed.push(safe);
  });
  hdpActiveFreeformBreakpoint = breakpoint;
  hdpUpdateFreeformCanvasHeight(home);
}

function hdpMigrateHomeToFreeform(home) {
  if (!hdpIsHomeViewVisible(home) || hdpIsMobileViewport()) return;
  var viewId = hdpGetCanvasViewId(home);
  var breakpoint = hdpGetFreeformBreakpoint();
  var alternate = breakpoint === 'desktop' ? 'tablet' : 'desktop';
  var width = Math.max(150, Math.round(home.clientWidth || home.getBoundingClientRect().width || 1200));
  var items = hdpGetCanvasSlotWrappers(home).map(function(wrapper) {
    return {
      wrapper: wrapper,
      slotId: hdpGetWrapperSlotId(wrapper),
      rect: hdpSanitizeFreeformRect(hdpRectFromWrapper(wrapper, home), width)
    };
  });
  var alternateWidth = hdpGetAlternateCanvasWidth(width, breakpoint);
  var alternateRects = hdpPackFreeformItems(items, alternateWidth, width);
  hdpEnsureViewLayout(viewId).mode = 'freeform';
  hdpRecordFreeformCanvasWidth(breakpoint, width, viewId);
  hdpRecordFreeformCanvasWidth(alternate, alternateWidth, viewId);
  home.setAttribute('data-hdp-layout-mode', 'freeform');
  items.forEach(function(item) {
    hdpSetFreeformRect(item.slotId, item.wrapper, item.rect, breakpoint, false, width);
    hdpSetFreeformRect(item.slotId, item.wrapper, alternateRects[item.slotId], alternate, false, alternateWidth);
  });
  hdpSyncFreeformMobileOrder(home);
  hdpActiveFreeformBreakpoint = breakpoint;
  hdpMarkCardDraftDirty();
  hdpUpdateFreeformCanvasHeight(home);
}

function hdpGetPeerRects(home, activeWrapper) {
  return hdpGetCanvasSlotWrappers(home).filter(function(wrapper) { return wrapper !== activeWrapper; }).map(function(wrapper) {
    return hdpRectFromWrapper(wrapper, home);
  });
}

function hdpClosestSnap(edges, anchors, threshold, isValid) {
  var best = null;
  edges.forEach(function(edge) {
    (edge.anchors || anchors).forEach(function(rawAnchor) {
      var anchorVal = typeof rawAnchor === 'number' ? rawAnchor : rawAnchor.value;
      var anchorKind = typeof rawAnchor === 'number' ? 'edge' : (rawAnchor.kind || 'edge');
      var anchorLabel = typeof rawAnchor === 'number' ? '' : (rawAnchor.label || '');
      if (isValid && !isValid(anchorVal, edge)) return;
      var distance = Math.abs(edge.value - anchorVal);
      if (distance <= threshold && (!best || distance < best.distance)) {
        best = { anchor: anchorVal, offset: edge.offset, distance: distance, kind: anchorKind, label: anchorLabel };
      }
    });
  });
  return best;
}

function hdpSnapFreeformRect(rect, peers, width, enabled, threshold, height) {
  if (!enabled) return { rect: rect };
  var xAnchors = [
    { value: 0, kind: 'edge', label: '' },
    { value: width / 2, kind: 'center', label: '居中' },
    { value: width, kind: 'edge', label: '' }
  ];
  var yAnchors = [{ value: 0, kind: 'edge', label: '' }];
  var canvasBottom = Math.max(0, Math.round(Number(height) || 0) - 12);
  if (canvasBottom > 0) {
    yAnchors.push({ value: canvasBottom / 2, kind: 'center', label: '居中' });
    yAnchors.push({ value: canvasBottom, kind: 'edge', label: '' });
  }
  peers.forEach(function(peer) {
    xAnchors.push(
      { value: peer.x, kind: 'edge', label: '对齐' },
      { value: peer.x + peer.width / 2, kind: 'center', label: '居中' },
      { value: peer.x + peer.width, kind: 'edge', label: '对齐' }
    );
    yAnchors.push(
      { value: peer.y, kind: 'edge', label: '对齐' },
      { value: peer.y + peer.height / 2, kind: 'center', label: '居中' },
      { value: peer.y + peer.height, kind: 'edge', label: '对齐' }
    );
  });
  var xSnap = hdpClosestSnap([
    { value: rect.x, offset: 0 },
    { value: rect.x + rect.width / 2, offset: rect.width / 2 },
    { value: rect.x + rect.width, offset: rect.width }
  ], xAnchors, threshold, function(anchor, candidate) {
    return anchor - candidate.offset >= 0 && anchor - candidate.offset <= width - rect.width;
  });
  var ySnap = hdpClosestSnap([
    { value: rect.y, offset: 0 },
    { value: rect.y + rect.height / 2, offset: rect.height / 2 },
    { value: rect.y + rect.height, offset: rect.height }
  ], yAnchors, threshold, function(anchor, candidate) {
    return anchor - candidate.offset >= 0;
  });
  var gapThreshold = Math.min(threshold, 8);
  if (!xSnap && peers.length && gapThreshold > 0) {
    var leftGapAnchors = peers.map(function(peer) { return { value: peer.x + peer.width + 12, kind: 'gap', label: '12px' }; });
    var rightGapAnchors = peers.map(function(peer) { return { value: peer.x - 12, kind: 'gap', label: '12px' }; });
    var leftGapSnap = hdpClosestSnap([{ value: rect.x, offset: 0 }], leftGapAnchors, gapThreshold, function(anchor, candidate) {
      return anchor - candidate.offset >= 0 && anchor - candidate.offset <= width - rect.width;
    });
    var rightGapSnap = hdpClosestSnap([{ value: rect.x + rect.width, offset: rect.width }], rightGapAnchors, gapThreshold, function(anchor, candidate) {
      return anchor - candidate.offset >= 0 && anchor - candidate.offset <= width - rect.width;
    });
    if (leftGapSnap && (!rightGapSnap || leftGapSnap.distance <= rightGapSnap.distance)) xSnap = leftGapSnap;
    else if (rightGapSnap) xSnap = rightGapSnap;
  }
  if (!ySnap && peers.length && gapThreshold > 0) {
    var topGapAnchors = peers.map(function(peer) { return { value: peer.y + peer.height + 12, kind: 'gap', label: '12px' }; });
    var bottomGapAnchors = peers.map(function(peer) { return { value: peer.y - 12, kind: 'gap', label: '12px' }; });
    var topGapSnap = hdpClosestSnap([{ value: rect.y, offset: 0 }], topGapAnchors, gapThreshold, function(anchor, candidate) {
      return anchor - candidate.offset >= 0;
    });
    var bottomGapSnap = hdpClosestSnap([{ value: rect.y + rect.height, offset: rect.height }], bottomGapAnchors, gapThreshold, function(anchor, candidate) {
      return anchor - candidate.offset >= 0;
    });
    if (topGapSnap && (!bottomGapSnap || topGapSnap.distance <= bottomGapSnap.distance)) ySnap = topGapSnap;
    else if (bottomGapSnap) ySnap = bottomGapSnap;
  }
  return {
    rect: {
      x: Math.max(0, Math.min(width - rect.width, Math.round(xSnap ? xSnap.anchor - xSnap.offset : rect.x))),
      y: Math.max(0, Math.round(ySnap ? ySnap.anchor - ySnap.offset : rect.y)),
      width: rect.width,
      height: rect.height
    },
    guideX: xSnap ? xSnap.anchor : null,
    guideY: ySnap ? ySnap.anchor : null,
    guideXKind: xSnap ? xSnap.kind : '',
    guideYKind: ySnap ? ySnap.kind : '',
    guideXLabel: xSnap ? xSnap.label : '',
    guideYLabel: ySnap ? ySnap.label : ''
  };
}

function hdpSnapFreeformResizeRect(rect, peers, width, enabled, threshold, edge, height) {
  if (!enabled) return { rect: rect };
  edge = String(edge || 'se');
  var xAnchors = [
    { value: 0, kind: 'edge', label: '' },
    { value: width, kind: 'edge', label: '' }
  ];
  var yAnchors = [{ value: 0, kind: 'edge', label: '' }];
  var canvasBottom = Math.max(0, Math.round(Number(height) || 0) - 12);
  if (canvasBottom > 0) {
    yAnchors.push({ value: canvasBottom / 2, kind: 'center', label: '居中' });
    yAnchors.push({ value: canvasBottom, kind: 'edge', label: '' });
  }
  peers.forEach(function(peer) {
    xAnchors.push(
      { value: peer.x, kind: 'edge', label: '对齐' },
      { value: peer.x + peer.width / 2, kind: 'center', label: '居中' },
      { value: peer.x + peer.width, kind: 'edge', label: '对齐' }
    );
    yAnchors.push(
      { value: peer.y, kind: 'edge', label: '对齐' },
      { value: peer.y + peer.height / 2, kind: 'center', label: '居中' },
      { value: peer.y + peer.height, kind: 'edge', label: '对齐' }
    );
  });
  var snapWest = edge.indexOf('w') >= 0;
  var snapEast = edge.indexOf('e') >= 0;
  var snapNorth = edge.indexOf('n') >= 0;
  var snapSouth = edge.indexOf('s') >= 0;
  var xSnap = hdpClosestSnap(snapWest
    ? [{ value: rect.x, offset: 0 }]
    : snapEast ? [{ value: rect.x + rect.width, offset: rect.x }] : [], xAnchors, threshold, function(anchor) {
      return anchor >= 0 && anchor <= width && (snapWest ? rect.x + rect.width - anchor : anchor - rect.x) >= 150;
    });
  var ySnap = hdpClosestSnap(snapNorth
    ? [{ value: rect.y, offset: 0 }]
    : snapSouth ? [{ value: rect.y + rect.height, offset: rect.y }] : [], yAnchors, threshold, function(anchor) {
      return anchor >= 0 && (snapNorth ? rect.y + rect.height - anchor : anchor - rect.y) >= 96;
    });
  var gapThreshold = Math.min(threshold, 8);
  if (!xSnap && peers.length && gapThreshold > 0) {
    if (snapWest) {
      xSnap = hdpClosestSnap([{ value: rect.x, offset: 0 }], peers.map(function(peer) {
        return { value: peer.x + peer.width + 12, kind: 'gap', label: '12px' };
      }), gapThreshold, function(anchor) {
        return anchor >= 0 && anchor <= width && rect.x + rect.width - anchor >= 150;
      });
    } else if (snapEast) {
      xSnap = hdpClosestSnap([{ value: rect.x + rect.width, offset: rect.x }], peers.map(function(peer) {
        return { value: peer.x - 12, kind: 'gap', label: '12px' };
      }), gapThreshold, function(anchor) {
        return anchor >= 0 && anchor <= width && anchor - rect.x >= 150;
      });
    }
  }
  if (!ySnap && peers.length && gapThreshold > 0) {
    if (snapNorth) {
      ySnap = hdpClosestSnap([{ value: rect.y, offset: 0 }], peers.map(function(peer) {
        return { value: peer.y + peer.height + 12, kind: 'gap', label: '12px' };
      }), gapThreshold, function(anchor) {
        return anchor >= 0 && rect.y + rect.height - anchor >= 96;
      });
    } else if (snapSouth) {
      ySnap = hdpClosestSnap([{ value: rect.y + rect.height, offset: rect.y }], peers.map(function(peer) {
        return { value: peer.y - 12, kind: 'gap', label: '12px' };
      }), gapThreshold, function(anchor) {
        return anchor >= 0 && anchor - rect.y >= 96;
      });
    }
  }
  var snapped = { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
  if (xSnap && snapWest) {
    var right = rect.x + rect.width;
    if (right - xSnap.anchor >= 150) {
      snapped.x = xSnap.anchor;
      snapped.width = right - xSnap.anchor;
    } else xSnap = null;
  } else if (xSnap && snapEast) {
    if (xSnap.anchor - rect.x >= 150) snapped.width = xSnap.anchor - rect.x;
    else xSnap = null;
  } else if (!xSnap && (snapWest || snapEast) && peers.length && gapThreshold > 0) {
    var bestW = null;
    peers.forEach(function(peer) {
      var d = Math.abs(rect.width - peer.width);
      if (d <= gapThreshold && peer.width >= 150 && (!bestW || d < bestW.d)) bestW = { w: peer.width, d: d };
    });
    if (bestW) {
      if (snapEast && rect.x + bestW.w <= width) {
        snapped.width = bestW.w;
        xSnap = { anchor: snapped.x + snapped.width, kind: 'size', label: '等宽' };
      } else if (snapWest && rect.x + rect.width - bestW.w >= 0) {
        snapped.x = rect.x + rect.width - bestW.w;
        snapped.width = bestW.w;
        xSnap = { anchor: snapped.x, kind: 'size', label: '等宽' };
      }
    }
  }
  if (ySnap && snapNorth) {
    var bottom = rect.y + rect.height;
    if (bottom - ySnap.anchor >= 96) {
      snapped.y = ySnap.anchor;
      snapped.height = bottom - ySnap.anchor;
    } else ySnap = null;
  } else if (ySnap && snapSouth) {
    if (ySnap.anchor - rect.y >= 96) snapped.height = ySnap.anchor - rect.y;
    else ySnap = null;
  } else if (!ySnap && (snapNorth || snapSouth) && peers.length && gapThreshold > 0) {
    var bestH = null;
    peers.forEach(function(peer) {
      var d = Math.abs(rect.height - peer.height);
      if (d <= gapThreshold && peer.height >= 96 && (!bestH || d < bestH.d)) bestH = { h: peer.height, d: d };
    });
    if (bestH) {
      if (snapSouth) {
        snapped.height = bestH.h;
        ySnap = { anchor: snapped.y + snapped.height, kind: 'size', label: '等高' };
      } else if (snapNorth && rect.y + rect.height - bestH.h >= 0) {
        snapped.y = rect.y + rect.height - bestH.h;
        snapped.height = bestH.h;
        ySnap = { anchor: snapped.y, kind: 'size', label: '等高' };
      }
    }
  }
  return {
    rect: hdpSanitizeFreeformRect(snapped, width),
    guideX: xSnap ? xSnap.anchor : null,
    guideY: ySnap ? ySnap.anchor : null,
    guideXKind: xSnap ? xSnap.kind : '',
    guideYKind: ySnap ? ySnap.kind : '',
    guideXLabel: xSnap ? xSnap.label : '',
    guideYLabel: ySnap ? ySnap.label : ''
  };
}

function hdpResizeFreeformRect(startRect, deltaX, deltaY, edge, width) {
  edge = String(edge || 'se');
  var right = startRect.x + startRect.width;
  var bottom = startRect.y + startRect.height;
  var rect = { x: startRect.x, y: startRect.y, width: startRect.width, height: startRect.height };
  if (edge.indexOf('w') >= 0) {
    rect.x = Math.max(0, Math.min(right - 150, startRect.x + deltaX));
    rect.width = right - rect.x;
  } else if (edge.indexOf('e') >= 0) {
    rect.width = Math.max(150, Math.min(width - startRect.x, startRect.width + deltaX));
  }
  if (edge.indexOf('n') >= 0) {
    rect.y = Math.max(0, Math.min(bottom - 96, startRect.y + deltaY));
    rect.height = bottom - rect.y;
  } else if (edge.indexOf('s') >= 0) {
    rect.height = Math.max(96, startRect.height + deltaY);
  }
  return hdpSanitizeFreeformRect(rect, width);
}

function hdpShowSnapGuides(home, guideX, guideY, meta) {
  var x = home.querySelector('.hdp-snap-guide--x');
  var y = home.querySelector('.hdp-snap-guide--y');
  meta = meta || {};
  if (x) {
    x.setAttribute('data-visible', guideX == null ? 'false' : 'true');
    if (guideX != null) {
      x.style.left = Math.round(guideX) + 'px';
      if (meta.xKind) x.setAttribute('data-snap-kind', meta.xKind); else x.removeAttribute('data-snap-kind');
      if (meta.xLabel) x.setAttribute('data-snap-label', meta.xLabel); else x.removeAttribute('data-snap-label');
    } else {
      x.removeAttribute('data-snap-kind');
      x.removeAttribute('data-snap-label');
    }
  }
  if (y) {
    y.setAttribute('data-visible', guideY == null ? 'false' : 'true');
    if (guideY != null) {
      y.style.top = Math.round(guideY) + 'px';
      if (meta.yKind) y.setAttribute('data-snap-kind', meta.yKind); else y.removeAttribute('data-snap-kind');
      if (meta.yLabel) y.setAttribute('data-snap-label', meta.yLabel); else y.removeAttribute('data-snap-label');
    } else {
      y.removeAttribute('data-snap-kind');
      y.removeAttribute('data-snap-label');
    }
  }
}

function hdpAnnounceCardLayout(root, text) {
  if (!root || !root.querySelectorAll) return;
  var statuses = root.querySelectorAll('.hdp-card-layout-status');
  for (var i = 0; i < statuses.length; i++) statuses[i].textContent = text;
}

function hdpSelectCardSlot(slotId, root) {
  root = root || hdpCardRoot();
  hdpSelectedCardSlotId = slotId ? String(slotId) : null;
  if (root && root.querySelectorAll) {
    var prev = root.querySelectorAll('.hdp-bento--selected');
    for (var i = 0; i < prev.length; i++) prev[i].classList.remove('hdp-bento--selected');
  } else {
    hdpGetHomeSlotWrappers().forEach(function(wrapper) {
      wrapper.classList.remove('hdp-bento--selected');
    });
  }
  var selected = hdpSelectedCardSlotId && hdpGetSlotWrapper(hdpSelectedCardSlotId);
  if (selected && selected.classList) {
    selected.classList.add('hdp-bento--selected');
  } else if (hdpSelectedCardSlotId) {
    hdpSelectedCardSlotId = null;
  }
  if (root) hdpSyncCardGeometryEditor(root);
}

function hdpGetSlotFriendlyLabel(slotId) {
  var id = String(slotId || '');
  for (var i = 0; i < HDP_HOME_CARD_SLOTS.length; i++) {
    if (HDP_HOME_CARD_SLOTS[i].id === id) return HDP_HOME_CARD_SLOTS[i].label;
  }
  var draft = hdpGetCardEditDraft();
  var slot = draft && draft.cards && draft.cards.slots && draft.cards.slots[id];
  if (slot && slot.title) return String(slot.title);
  var hass = typeof hdpFindHass === 'function' ? hdpFindHass() : null;
  var states = hass && hass.states || {};
  if (id.indexOf('home.favorites.') === 0) {
    var favEntity = id.slice('home.favorites.'.length);
    return (states[favEntity] && states[favEntity].attributes && states[favEntity].attributes.friendly_name) || ('收藏：' + favEntity);
  }
  if (id.indexOf('home.people.') === 0) {
    var pEntity = id.slice('home.people.'.length);
    return (states[pEntity] && states[pEntity].attributes && states[pEntity].attributes.friendly_name) || pEntity;
  }
  if (id.indexOf('entity.') === 0) {
    var eId = id.slice('entity.'.length);
    return (states[eId] && states[eId].attributes && states[eId].attributes.friendly_name) || eId;
  }
  if (id.indexOf('area.') === 0) return '区域卡片';
  if (id.indexOf('devices.') === 0) return '设备列表卡片';
  return id;
}

function hdpSyncCardGeometryEditor(root) {
  if (!root || !root.querySelector) return;
  var home = hdpGetActiveCanvas(root);
  var scope = hdpGetActiveToolbarScope(root, home);
  var editor = scope && scope.querySelector ? scope.querySelector('[data-card-geometry-editor]') : null;
  if (!editor) editor = root.querySelector('[data-card-geometry-editor]');
  if (!editor) return;
  var wrapper = hdpSelectedCardSlotId && hdpGetSlotWrapper(hdpSelectedCardSlotId);
  var visible = Boolean(
    hdpSelectedCardSlotId && wrapper && home && wrapper.parentNode === home &&
    root.classList.contains('hdp-root--card-edit') &&
    home.getAttribute && home.getAttribute('data-hdp-layout-mode') === 'freeform' && !hdpIsMobileViewport()
  );
  editor.hidden = !visible;
  editor.setAttribute('aria-hidden', visible ? 'false' : 'true');
  if (!visible) return;
  var rect = hdpRectFromWrapper(wrapper, home);
  var label = editor.querySelector('[data-card-geometry-label]');
  if (label) {
    var friendly = hdpGetSlotFriendlyLabel(hdpSelectedCardSlotId);
    var displaySlot = friendly && friendly !== hdpSelectedCardSlotId ? (friendly + ' (' + hdpSelectedCardSlotId + ')') : hdpSelectedCardSlotId;
    label.textContent = displaySlot + ' · ' + (hdpGetFreeformBreakpoint() === 'tablet' ? '平板' : '桌面');
  }
  ['x', 'y', 'width', 'height'].forEach(function(field) {
    var input = editor.querySelector('[data-card-geometry-field="' + field + '"]');
    if (input && document.activeElement !== input) input.value = String(rect[field]);
  });
}

window.hdpSetCardSnapDistance = function(value) {
  var root = hdpCardRoot();
  var layout = hdpEnsureCardLayout();
  var nextDistance = hdpNormalizeSnapDistance(value);
  if (layout.snap_distance === nextDistance) {
    if (root) hdpSyncCardLayoutToolbar(root);
    return;
  }
  hdpPushCardLayoutHistory(hdpSnapshotCardLayout());
  layout.snap_distance = nextDistance;
  hdpMarkCardDraftDirty();
  if (root) hdpSyncCardLayoutToolbar(root);
};

window.hdpUpdateSelectedCardGeometry = function() {
  var root = hdpCardRoot();
  var home = hdpGetActiveCanvas(root);
  var scope = hdpGetActiveToolbarScope(root, home);
  var editor = (scope && scope.querySelector && scope.querySelector('[data-card-geometry-editor]'))
    || (root && root.querySelector('[data-card-geometry-editor]'));
  var wrapper = hdpSelectedCardSlotId && hdpGetSlotWrapper(hdpSelectedCardSlotId);
  if (!root || !home || !editor || !wrapper || wrapper.parentNode !== home || hdpIsMobileViewport()) return;
  var viewId = hdpGetCanvasViewId(home);
  var width = home.clientWidth || home.getBoundingClientRect().width || 1200;
  var current = hdpRectFromWrapper(wrapper, home);
  var candidate = { x: current.x, y: current.y, width: current.width, height: current.height };
  ['x', 'y', 'width', 'height'].forEach(function(field) {
    var input = editor.querySelector('[data-card-geometry-field="' + field + '"]');
    var value = input ? Number(input.value) : NaN;
    if (isFinite(value)) candidate[field] = Math.round(value);
  });
  if (candidate.x === current.x && candidate.y === current.y && candidate.width === current.width && candidate.height === current.height) {
    hdpSyncCardGeometryEditor(root);
    return;
  }
  hdpPushCardLayoutHistory(hdpSnapshotCardLayout());
  var layout = hdpEnsureCardLayout();
  var peers = hdpGetPeerRects(home, wrapper);
  var resolved = hdpResolveFreeformDrop(candidate, peers, width, 12, layout.collision_push);
  var breakpoint = hdpGetFreeformBreakpoint();
  hdpRecordFreeformCanvasWidth(breakpoint, width, viewId);
  var finalRect = hdpSetFreeformRect(hdpSelectedCardSlotId, wrapper, resolved, breakpoint, false, width);
  if (layout.collision_push) hdpPushCollidingPeers(home, wrapper, finalRect, breakpoint, width, 12);
  hdpSyncFreeformMobileOrder(home);
  hdpUpdateFreeformCanvasHeight(home);
  hdpMarkCardDraftDirty();
  hdpSyncCardGeometryEditor(root);
  hdpAnnounceCardLayout(root, '卡片位置 ' + finalRect.x + ', ' + finalRect.y + '，尺寸 ' + finalRect.width + ' × ' + finalRect.height + ' 像素');
};

function hdpRectOverlaps(left, right, gap) {
  return left.x < right.x + right.width + gap && left.x + left.width + gap > right.x &&
    left.y < right.y + right.height + gap && left.y + left.height + gap > right.y;
}

function hdpResolveFreeformCollision(rect, peers, width, gap) {
  var result = rect;
  for (var i = 0; i < peers.length + 2; i++) {
    var collision = peers.find(function(peer) { return hdpRectOverlaps(result, peer, gap); });
    if (!collision) break;
    result = { x: result.x, y: collision.y + collision.height + gap, width: result.width, height: result.height };
  }
  result.x = Math.max(0, Math.min(width - result.width, result.x));
  return result;
}

function hdpResolveFreeformDrop(rect, peers, width, gap, pushPeers) {
  var safe = hdpSanitizeFreeformRect(rect, width);
  return pushPeers ? safe : hdpResolveFreeformCollision(safe, peers, width, gap);
}

function hdpPushCollidingPeers(home, activeWrapper, activeRect, breakpoint, width, gap) {
  var wrappers = hdpGetCanvasSlotWrappers(home);
  var rects = wrappers.map(function(wrapper) {
    return { wrapper: wrapper, rect: wrapper === activeWrapper ? activeRect : hdpRectFromWrapper(wrapper, home) };
  });
  var queue = rects.filter(function(item) { return item.wrapper === activeWrapper; });
  var iterations = 0;
  while (queue.length && iterations < wrappers.length * wrappers.length + 1) {
    var source = queue.shift();
    rects.forEach(function(peer) {
      if (peer.wrapper === source.wrapper || !hdpRectOverlaps(source.rect, peer.rect, gap)) return;
      peer.rect = hdpSanitizeFreeformRect({
        x: peer.rect.x,
        y: source.rect.y + source.rect.height + gap,
        width: peer.rect.width,
        height: peer.rect.height
      }, width);
      hdpSetFreeformRect(hdpGetWrapperSlotId(peer.wrapper), peer.wrapper, peer.rect, breakpoint, false, width);
      queue.push(peer);
    });
    iterations += 1;
  }
}

function hdpSyncCardLayoutToolbar(root) {
  var layout = hdpEnsureCardLayout();
  var canvas = hdpGetActiveCanvas(root);
  var viewLayout = hdpEnsureViewLayout(hdpGetCanvasViewId(canvas));
  var scope = hdpGetActiveToolbarScope(root, canvas);
  var bars = root.querySelectorAll ? root.querySelectorAll('.hdp-card-edit-bar') : [];
  for (var bi = 0; bi < bars.length; bi++) {
    var barCanvas = bars[bi].parentNode && bars[bi].parentNode.querySelector
      ? bars[bi].parentNode.querySelector('.hdp-home-content, .hdp-area-content[data-hdp-canvas]')
      : canvas;
    var barMode = hdpEnsureViewLayout(hdpGetCanvasViewId(barCanvas || canvas)).mode === 'freeform' ? 'freeform' : 'grid';
    bars[bi].setAttribute('data-canvas-mode', barMode);
  }
  var freeform = (scope && scope.querySelector && scope.querySelector('[data-action="toggle-freeform-layout"]'))
    || (root.querySelector && root.querySelector('[data-action="toggle-freeform-layout"]'));
  if (freeform) {
    freeform.setAttribute('aria-pressed', viewLayout.mode === 'freeform' ? 'true' : 'false');
    freeform.textContent = viewLayout.mode === 'freeform' ? '自由布局：开' : '自由布局';
  }
  var hiddenCount = hdpGetHiddenHomeSlots((hdpGetCardEditDraft().cards || {}).slots || {}).length;
  var hiddenBtns = root.querySelectorAll ? root.querySelectorAll('[data-action="manage-hidden-cards"]') : [];
  for (var hi = 0; hi < hiddenBtns.length; hi++) {
    hiddenBtns[hi].textContent = hiddenCount > 0 ? '管理隐藏 (' + hiddenCount + ')' : '管理隐藏';
  }
  var snaps = root.querySelectorAll ? root.querySelectorAll('[data-action="toggle-card-snap"]') : [];
  if (!snaps.length && root.querySelector) { var s1 = root.querySelector('[data-action="toggle-card-snap"]'); if (s1) snaps = [s1]; }
  for (var si = 0; si < snaps.length; si++) {
    snaps[si].setAttribute('aria-pressed', layout.snap_enabled ? 'true' : 'false');
    snaps[si].textContent = layout.snap_enabled ? '磁吸：开' : '磁吸：关';
  }
  var pushes = root.querySelectorAll ? root.querySelectorAll('[data-action="toggle-card-collision-push"]') : [];
  if (!pushes.length && root.querySelector) { var p1 = root.querySelector('[data-action="toggle-card-collision-push"]'); if (p1) pushes = [p1]; }
  for (var pi = 0; pi < pushes.length; pi++) {
    pushes[pi].setAttribute('aria-pressed', layout.collision_push ? 'true' : 'false');
    pushes[pi].textContent = layout.collision_push ? '推开卡片：开' : '推开卡片：关';
  }
  var distances = root.querySelectorAll ? root.querySelectorAll('[data-card-layout-input="snap-distance"]') : [];
  if (!distances.length && root.querySelector) { var d1 = root.querySelector('[data-card-layout-input="snap-distance"]'); if (d1) distances = [d1]; }
  for (var di = 0; di < distances.length; di++) {
    if (document.activeElement !== distances[di]) distances[di].value = String(layout.snap_distance);
  }
  if (root.querySelectorAll) {
    var activeVp = hdpPreviewViewport === 'auto' ? (window.innerWidth <= 639 ? 'mobile' : window.innerWidth <= 1023 ? 'tablet' : 'desktop') : hdpPreviewViewport;
    var vpButtons = root.querySelectorAll('[data-action="preview-viewport"]');
    for (var v = 0; v < vpButtons.length; v++) {
      var vpMode = vpButtons[v].getAttribute('data-viewport');
      vpButtons[v].setAttribute('aria-pressed', vpMode === activeVp ? 'true' : 'false');
    }
  }
  hdpSyncCardLayoutHistoryControls(root);
  hdpSyncCardGeometryEditor(root);
}

window.hdpToggleFreeformLayout = function() {
  var root = hdpCardRoot();
  var home = hdpGetActiveCanvas(root);
  if (!root || !home || hdpIsMobileViewport()) return;
  var viewId = hdpGetCanvasViewId(home);
  var layout = hdpEnsureViewLayout(viewId);
  hdpPushCardLayoutHistory(hdpSnapshotCardLayout());
  if (layout.mode === 'freeform') {
    layout.mode = 'grid';
    home.setAttribute('data-hdp-layout-mode', 'grid');
    home.style.removeProperty('--hdp-freeform-canvas-height');
    home.style.removeProperty('--hdp-freeform-tablet-canvas-height');
    hdpActiveFreeformBreakpoint = null;
    hdpMarkCardDraftDirty();
  } else {
    hdpMigrateHomeToFreeform(home);
  }
  hdpSyncCardLayoutToolbar(root);
  hdpSetHomeCardDraggable(root.classList.contains('hdp-root--card-edit'));
};

window.hdpToggleCardSnap = function() {
  var root = hdpCardRoot();
  var layout = hdpEnsureCardLayout();
  hdpPushCardLayoutHistory(hdpSnapshotCardLayout());
  layout.snap_enabled = !layout.snap_enabled;
  hdpMarkCardDraftDirty();
  if (root) hdpSyncCardLayoutToolbar(root);
};

window.hdpToggleCardCollisionPush = function() {
  var root = hdpCardRoot();
  var layout = hdpEnsureCardLayout();
  hdpPushCardLayoutHistory(hdpSnapshotCardLayout());
  layout.collision_push = !layout.collision_push;
  hdpMarkCardDraftDirty();
  if (root) hdpSyncCardLayoutToolbar(root);
};

function hdpAlignFreeformRectsToGrid(items, width, gap) {
  var grid = 12;
  var safeWidth = Math.max(156, Math.floor((Number(width) || 1200) / grid) * grid);
  var safeGap = Math.max(0, Number(gap) || grid);
  var placed = [];
  var output = {};
  items.map(function(item, index) {
    return { slotId: item.slotId, rect: item.rect, index: index };
  }).sort(function(left, right) {
    return left.rect.y - right.rect.y || left.rect.x - right.rect.x || left.index - right.index;
  }).forEach(function(item) {
    var alignedWidth = Math.max(156, Math.round(item.rect.width / grid) * grid);
    alignedWidth = Math.min(safeWidth, alignedWidth);
    var aligned = {
      x: Math.max(0, Math.round(item.rect.x / grid) * grid),
      y: Math.max(0, Math.round(item.rect.y / grid) * grid),
      width: alignedWidth,
      height: Math.max(96, Math.round(item.rect.height / grid) * grid)
    };
    if (aligned.x + aligned.width > safeWidth) {
      aligned.x = Math.max(0, Math.floor((safeWidth - aligned.width) / grid) * grid);
    }
    aligned = hdpResolveFreeformCollision(aligned, placed, safeWidth, safeGap);
    output[item.slotId] = aligned;
    placed.push(aligned);
  });
  return output;
}

window.hdpAlignCardsToGrid = function() {
  var root = hdpCardRoot();
  var home = hdpGetActiveCanvas(root);
  var viewId = hdpGetCanvasViewId(home);
  if (!home || hdpIsMobileViewport() || hdpEnsureViewLayout(viewId).mode !== 'freeform') return;
  var breakpoint = hdpGetFreeformBreakpoint();
  var width = home.clientWidth || home.getBoundingClientRect().width || 1200;
  var items = hdpGetCanvasSlotWrappers(home).map(function(wrapper) {
    return { wrapper: wrapper, slotId: hdpGetWrapperSlotId(wrapper), rect: hdpRectFromWrapper(wrapper, home) };
  });
  var aligned = hdpAlignFreeformRectsToGrid(items, width, 12);
  hdpPushCardLayoutHistory(hdpSnapshotCardLayout());
  hdpRecordFreeformCanvasWidth(breakpoint, width, viewId);
  items.forEach(function(item) {
    hdpSetFreeformRect(item.slotId, item.wrapper, aligned[item.slotId], breakpoint, false, width);
  });
  hdpSyncFreeformMobileOrder(home);
  hdpMarkCardDraftDirty();
  hdpUpdateFreeformCanvasHeight(home);
};

window.hdpAutoArrangeCards = function() {
  var root = hdpCardRoot();
  var home = hdpGetActiveCanvas(root);
  if (!home || hdpIsMobileViewport()) return;
  var viewId = hdpGetCanvasViewId(home);
  var arrangeHistory = hdpSnapshotCardLayout();
  if (hdpEnsureViewLayout(viewId).mode !== 'freeform') hdpMigrateHomeToFreeform(home);
  var width = home.clientWidth || home.getBoundingClientRect().width;
  var breakpoint = hdpGetFreeformBreakpoint();
  var items = hdpGetCanvasSlotWrappers(home).map(function(wrapper) {
    return { wrapper: wrapper, slotId: hdpGetWrapperSlotId(wrapper), rect: hdpRectFromWrapper(wrapper, home) };
  });
  var packed = hdpPackFreeformItems(items, width, width);
  hdpPushCardLayoutHistory(arrangeHistory);
  hdpRecordFreeformCanvasWidth(breakpoint, width, viewId);
  items.forEach(function(item) {
    hdpSetFreeformRect(item.slotId, item.wrapper, packed[item.slotId], breakpoint, false, width);
  });
  hdpSyncFreeformMobileOrder(home);
  hdpMarkCardDraftDirty();
  hdpUpdateFreeformCanvasHeight(home);
  hdpSyncCardLayoutToolbar(root);
};

function hdpInitCardSlotDragging(root) {
  if (!root || root.__hdpCardSlotDragReady) return;
  root.__hdpCardSlotDragReady = true;
  window.hdpCardSlotDragReady = true;
  var dragging = null;
  var draggingGroup = [];
  var clearDragHighlights = function() {
    hdpGetHomeSlotWrappers().forEach(function(wrapper) {
      wrapper.classList.remove('hdp-bento--dragging');
      wrapper.classList.remove('hdp-bento--drag-over');
    });
    var cards = hdpCardQueryAll('.hdp-home-content [data-card-slot], .hdp-area-content [data-card-slot]');
    for (var i = 0; i < cards.length; i++) {
      var wrapper = hdpGetSlotWrapperFromElement(cards[i]);
      if (wrapper) {
        wrapper.classList.remove('hdp-bento--dragging');
        wrapper.classList.remove('hdp-bento--drag-over');
      }
    }
  };
  root.addEventListener('dragstart', function(e) {
    if (!root.classList.contains('hdp-root--card-edit')) return;
    var dragHandle = e.target && e.target.closest && e.target.closest('[data-card-edit-action="drag"]');
    if (e.target && e.target.closest && e.target.closest('.hdp-slot-edit-panel') && !dragHandle) {
      e.preventDefault();
      return;
    }
    var wrapper = hdpFindSlotWrapperFromTarget(dragHandle || e.target);
    if (!wrapper) return;
    var card = wrapper.getAttribute('data-card-slot') ? wrapper : wrapper.querySelector('[data-card-slot]');
    if (!card) return;
    dragging = wrapper;
    draggingGroup = hdpGetSlotGroupWrappers(wrapper);
    wrapper.classList.add('hdp-bento--dragging');
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', card.getAttribute('data-card-slot') || '');
    }
  });
  root.addEventListener('dragover', function(e) {
    if (!dragging) return;
    var target = hdpFindSlotWrapperFromTarget(e.target);
    if (!target || target === dragging || target.parentNode !== dragging.parentNode) return;
    e.preventDefault();
    draggingGroup.forEach(function(wrapper) { wrapper.classList.remove('hdp-bento--drag-over'); });
    target.classList.add('hdp-bento--drag-over');
  });
  root.addEventListener('drop', function(e) {
    if (!dragging) return;
    var target = hdpFindSlotWrapperFromTarget(e.target);
    draggingGroup.forEach(function(wrapper) { wrapper.classList.remove('hdp-bento--drag-over'); });
    if (!target || target === dragging || target.parentNode !== dragging.parentNode) return;
    e.preventDefault();
    hdpPushCardLayoutHistory(hdpSnapshotCardLayout());
    var rect = target.getBoundingClientRect();
    var after = e.clientY > rect.top + rect.height / 2 || (Math.abs(e.clientY - (rect.top + rect.height / 2)) < 12 && e.clientX > rect.left + rect.width / 2);
    target.parentNode.insertBefore(dragging, after ? target.nextSibling : target);
    hdpPersistSlotGroupOrder(draggingGroup, true);
  });
  root.addEventListener('dragend', function() {
    clearDragHighlights();
    dragging = null;
    draggingGroup = [];
  });

  var pointerDragging = null;
  var pointerHandle = null;
  var pointerMoved = false;
  var pointerDragHistory = null;
  var pointerResize = null;
  var pointerFreeform = null;
  root.addEventListener('pointerdown', function(e) {
    if (pointerFreeform || pointerResize || pointerDragging) return;
    if (!root.classList.contains('hdp-root--card-edit')) return;
    if (e && e.button != null && e.button !== 0) return;
    var rawTarget = (e && typeof e.composedPath === 'function' && e.composedPath()[0]) || (e && e.target);
    var selectedWrapper = hdpFindSlotWrapperFromTarget(rawTarget);
    if (selectedWrapper) {
      hdpSelectCardSlot(hdpGetWrapperSlotId(selectedWrapper), root);
    } else if (rawTarget && rawTarget.closest &&
               rawTarget.closest('.hdp-home-content, .hdp-area-content[data-hdp-canvas]') &&
               !rawTarget.closest('.hdp-card-edit-bar, .hdp-home-edit-bar')) {
      hdpSelectCardSlot(null, root);
    }
    var handle = hdpClosestCardEditControl(e);
    var action = handle ? handle.getAttribute('data-card-edit-action') : null;
    var isBodyFreeformDrag = false;
    if (!handle && selectedWrapper) {
      var inPanelOrInput = rawTarget && rawTarget.closest && rawTarget.closest('.hdp-slot-edit-panel, .hdp-slot-resize-handle, input, textarea, select, option');
      var parentCanvas = selectedWrapper.parentNode;
      if (!inPanelOrInput && hdpIsCanvasContainer(parentCanvas) &&
          parentCanvas.getAttribute && parentCanvas.getAttribute('data-hdp-layout-mode') === 'freeform' &&
          !hdpIsMobileViewport()) {
        isBodyFreeformDrag = true;
        action = 'drag';
      }
    }
    if (action !== 'drag' && action !== 'resize') return;
    var wrapper = handle ? hdpFindSlotWrapperFromTarget(handle) : selectedWrapper;
    if (!wrapper) return;
    var freeformHome = null;
    if (hdpIsCanvasContainer(wrapper.parentNode) &&
        wrapper.parentNode.getAttribute && wrapper.parentNode.getAttribute('data-hdp-layout-mode') === 'freeform') {
      freeformHome = wrapper.parentNode;
    }
    if (freeformHome && !hdpIsMobileViewport()) {
      var freeformSlotId = (handle && handle.getAttribute('data-slot-id')) || hdpGetWrapperSlotId(wrapper);
      var freeformRect = hdpRectFromWrapper(wrapper, freeformHome);
      var captureTarget = handle || wrapper;
      pointerFreeform = {
        pointerId: e.pointerId,
        action: action,
        edge: (handle && handle.getAttribute('data-resize-edge')) || 'se',
        slotId: freeformSlotId,
        wrapper: wrapper,
        handle: captureTarget,
        home: freeformHome,
        viewId: hdpGetCanvasViewId(freeformHome),
        breakpoint: hdpGetFreeformBreakpoint(),
        startX: e.clientX,
        startY: e.clientY,
        startRect: freeformRect,
        currentRect: freeformRect,
        peers: hdpGetPeerRects(freeformHome, wrapper),
        width: freeformHome.clientWidth || freeformHome.getBoundingClientRect().width,
        height: freeformHome.clientHeight || freeformHome.getBoundingClientRect().height || 320,
        historySnapshot: hdpSnapshotCardLayout(),
        threshold: isBodyFreeformDrag ? 4 : 0,
        started: !isBodyFreeformDrag,
        moved: false
      };
      if (pointerFreeform.started) {
        if (action === 'resize') wrapper.classList.add('hdp-bento--resizing');
        else wrapper.classList.add('hdp-bento--dragging');
        if (captureTarget && captureTarget.setPointerCapture && e.pointerId != null) {
          try { captureTarget.setPointerCapture(e.pointerId); } catch(err) {}
        }
        e.preventDefault();
        e.stopPropagation();
      }
      return;
    }
    if (!handle) return;
    if (action === 'resize') {
      var slotId = handle.getAttribute('data-slot-id');
      var home = hdpIsCanvasContainer(wrapper.parentNode) ? wrapper.parentNode : null;
      if (!slotId || !home || !wrapper.getBoundingClientRect || !home.getBoundingClientRect) return;
      var wrapperRect = wrapper.getBoundingClientRect();
      var homeRect = home.getBoundingClientRect();
      var styles = typeof getComputedStyle === 'function' ? getComputedStyle(home) : null;
      var gap = styles ? parseFloat(styles.columnGap || styles.gap || '0') : 0;
      if (isNaN(gap)) gap = 0;
      var maxCols = home.classList && home.classList.contains('hdp-area-content') ? 2 : 4;
      var rowHeight = styles ? parseFloat(styles.getPropertyValue('--hdp-density-row-height') || '120') : 120;
      if (isNaN(rowHeight) || rowHeight < 1) rowHeight = 120;
      var slot = hdpEnsureCardSlot(slotId);
      var initialColumns = parseInt(slot.grid_columns, 10);
      var initialRows = parseInt(slot.grid_rows, 10);
      if (isNaN(initialColumns)) initialColumns = Math.max(1, Math.min(maxCols, Math.round((wrapperRect.width + gap) / ((homeRect.width - gap * (maxCols - 1)) / maxCols + gap))));
      if (isNaN(initialRows)) initialRows = Math.max(1, Math.min(6, Math.round((wrapperRect.height + gap) / (rowHeight + gap))));
      pointerResize = {
        slotId: slotId,
        wrapper: wrapper,
        handle: handle,
        maxCols: maxCols,
        startX: e.clientX,
        startY: e.clientY,
        startWidth: wrapperRect.width,
        startHeight: wrapperRect.height,
        columnWidth: Math.max(1, (homeRect.width - gap * (maxCols - 1)) / maxCols),
        rowHeight: rowHeight,
        gap: gap,
        columns: initialColumns,
        rows: initialRows,
        live: false
      };
      wrapper.classList.add('hdp-bento--resizing');
      if (handle.setPointerCapture && e.pointerId != null) {
        try { handle.setPointerCapture(e.pointerId); } catch(err) {}
      }
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    pointerDragging = wrapper;
    draggingGroup = hdpGetSlotGroupWrappers(wrapper);
    pointerHandle = handle;
    pointerMoved = false;
    pointerDragHistory = hdpSnapshotCardLayout();
    wrapper.classList.add('hdp-bento--dragging');
    if (handle.setPointerCapture && e.pointerId != null) {
      try { handle.setPointerCapture(e.pointerId); } catch(err) {}
    }
    e.preventDefault();
  });
  root.addEventListener('pointermove', function(e) {
    if (pointerFreeform) {
      if (e && pointerFreeform.pointerId != null && e.pointerId !== pointerFreeform.pointerId) return;
      var freeform = pointerFreeform;
      var deltaX = e.clientX - freeform.startX;
      var deltaY = e.clientY - freeform.startY;
      if (!freeform.started) {
        if (Math.sqrt(deltaX * deltaX + deltaY * deltaY) < freeform.threshold) return;
        freeform.started = true;
        freeform.wrapper.classList.add('hdp-bento--dragging');
        if (freeform.handle && freeform.handle.setPointerCapture && e.pointerId != null) {
          try { freeform.handle.setPointerCapture(e.pointerId); } catch(err) {}
        }
      }
      var layout = hdpEnsureCardLayout();
      var bypassSnap = Boolean(e && e.altKey);
      var lockAxis = Boolean(e && e.shiftKey && freeform.action === 'drag');
      var effDX = deltaX;
      var effDY = deltaY;
      if (lockAxis) {
        if (Math.abs(deltaX) >= Math.abs(deltaY)) effDY = 0;
        else effDX = 0;
      }
      var candidate;
      if (freeform.action === 'resize') {
        candidate = hdpResizeFreeformRect(freeform.startRect, effDX, effDY, freeform.edge, freeform.width);
      } else {
        candidate = {
          x: Math.max(0, Math.min(freeform.width - freeform.startRect.width, freeform.startRect.x + effDX)),
          y: Math.max(0, freeform.startRect.y + effDY),
          width: freeform.startRect.width,
          height: freeform.startRect.height
        };
      }
      var snapActive = layout.snap_enabled && !bypassSnap;
      var snapped;
      if (freeform.action === 'resize') {
        snapped = hdpSnapFreeformResizeRect(candidate, freeform.peers, freeform.width, snapActive, layout.snap_distance, freeform.edge, freeform.height);
      } else {
        snapped = hdpSnapFreeformRect(candidate, freeform.peers, freeform.width, snapActive, layout.snap_distance, freeform.height);
      }
      freeform.currentRect = snapped.rect;
      freeform.moved = freeform.moved || Math.abs(effDX) > 1 || Math.abs(effDY) > 1;
      hdpSetFreeformRect(freeform.slotId, freeform.wrapper, snapped.rect, freeform.breakpoint, false, freeform.width);
      hdpSyncCardGeometryEditor(root);
      hdpShowSnapGuides(freeform.home, snapped.guideX, snapped.guideY, {
        xKind: snapped.guideXKind,
        yKind: snapped.guideYKind,
        xLabel: snapped.guideXLabel,
        yLabel: snapped.guideYLabel
      });
      var hudMeta = [];
      if (bypassSnap) hudMeta.push('自由微调');
      if (lockAxis) hudMeta.push('锁轴');
      if (snapped.guideXLabel === '等宽' || snapped.guideYLabel === '等高') {
        if (snapped.guideXLabel === '等宽') hudMeta.push('等宽');
        if (snapped.guideYLabel === '等高') hudMeta.push('等高');
      }
      var hudText = snapped.rect.x + ', ' + snapped.rect.y + ' · ' + snapped.rect.width + '×' + snapped.rect.height + (hudMeta.length ? ' · ' + hudMeta.join(' · ') : '');
      hdpUpdateFreeformHUD(freeform.wrapper, hudText);
      hdpUpdateFreeformCanvasHeight(freeform.home);
      e.preventDefault();
      return;
    }
    if (pointerResize) {
      var resize = pointerResize;
      if (!resize.live && (e.clientX !== resize.startX || e.clientY !== resize.startY)) {
        resize.live = true;
      }
      var maxCols = resize.maxCols || 4;
      var columns = Math.max(1, Math.min(maxCols, Math.round((resize.startWidth + (e.clientX - resize.startX) + resize.gap) / (resize.columnWidth + resize.gap))));
      var rows = Math.max(1, Math.min(6, Math.round((resize.startHeight + (e.clientY - resize.startY) + resize.gap) / (resize.rowHeight + resize.gap))));
      resize.columns = columns;
      resize.rows = rows;
      resize.wrapper.setAttribute('data-hdp-bento-custom', 'true');
      resize.wrapper.style.setProperty('--hdp-bento-column-span', columns);
      resize.wrapper.style.setProperty('--hdp-bento-tablet-column-span', Math.min(columns, 2));
      resize.wrapper.style.setProperty('--hdp-bento-row-span', rows);
      if (resize.handle) resize.handle.textContent = columns + '×' + rows;
      hdpUpdateFreeformHUD(resize.wrapper, columns + '列 × ' + rows + '行');
      e.preventDefault();
      return;
    }
    if (!pointerDragging) return;
    var rootNode = root && typeof root.getRootNode === 'function' ? root.getRootNode() : null;
    var hovered = (rootNode && typeof rootNode.elementFromPoint === 'function' ? rootNode.elementFromPoint(e.clientX, e.clientY) : null)
      || (document.elementFromPoint ? document.elementFromPoint(e.clientX, e.clientY) : null);
    if (!hovered) return;
    var target = hdpFindSlotWrapperFromTarget(hovered);
    if (!target || target === pointerDragging || target.parentNode !== pointerDragging.parentNode) return;
    var rect = target.getBoundingClientRect();
    var after = e.clientY > rect.top + rect.height / 2 ||
      (Math.abs(e.clientY - (rect.top + rect.height / 2)) < 12 && e.clientX > rect.left + rect.width / 2);
    target.parentNode.insertBefore(pointerDragging, after ? target.nextSibling : target);
    pointerMoved = true;
    e.preventDefault();
  });
  function finishPointerDrag(e) {
    if (pointerFreeform) {
      var freeform = pointerFreeform;
      if (e && freeform.pointerId != null && e.pointerId !== freeform.pointerId) return;
      if (freeform.handle && freeform.handle.releasePointerCapture && e && e.pointerId != null) {
        try { freeform.handle.releasePointerCapture(e.pointerId); } catch(err) {}
      }
      hdpHideFreeformHUD(freeform.wrapper);
      if (!freeform.started) {
        pointerFreeform = null;
        return;
      }
      var layout = hdpEnsureCardLayout();
      var cancelled = e && e.type === 'pointercancel';
      if (cancelled) freeform.moved = false;
      var resolvedRect = cancelled ? freeform.startRect : freeform.moved
        ? hdpResolveFreeformDrop(freeform.currentRect, freeform.peers, freeform.width, 12, layout.collision_push)
        : freeform.currentRect;
      var finalRect = hdpSetFreeformRect(
        freeform.slotId,
        freeform.wrapper,
        resolvedRect,
        freeform.breakpoint,
        false,
        freeform.width
      );
      if (cancelled) {
        var originalSlot = freeform.historySnapshot && freeform.historySnapshot.slots && freeform.historySnapshot.slots[freeform.slotId];
        var originalFreeform = originalSlot && originalSlot.freeform;
        var cancelledSlot = hdpEnsureCardSlot(freeform.slotId);
        if (originalFreeform) cancelledSlot.freeform = hdpCloneCardLayoutValue(originalFreeform);
        else delete cancelledSlot.freeform;
      }
      if (freeform.moved && layout.collision_push) {
        hdpPushCollidingPeers(freeform.home, freeform.wrapper, finalRect, freeform.breakpoint, freeform.width, 12);
      }
      freeform.wrapper.classList.remove('hdp-bento--dragging');
      freeform.wrapper.classList.remove('hdp-bento--resizing');
      hdpShowSnapGuides(freeform.home, null, null);
      hdpUpdateFreeformCanvasHeight(freeform.home);
      if (freeform.moved) {
        hdpRecordFreeformCanvasWidth(freeform.breakpoint, freeform.width, freeform.viewId);
        hdpSyncFreeformMobileOrder(freeform.home);
        hdpPushCardLayoutHistory(freeform.historySnapshot);
        hdpMarkCardDraftDirty();
      }
      hdpSyncCardGeometryEditor(root);
      pointerFreeform = null;
      return;
    }
    if (pointerResize) {
      var resize = pointerResize;
      if (resize.handle && resize.handle.releasePointerCapture && e && e.pointerId != null) {
        try { resize.handle.releasePointerCapture(e.pointerId); } catch(err) {}
      }
      hdpHideFreeformHUD(resize.wrapper);
      resize.wrapper.classList.remove('hdp-bento--resizing');
      if (resize.live) window.hdpSetCardSlotGridSpan(resize.slotId, resize.columns, resize.rows);
      pointerResize = null;
      return;
    }
    if (!pointerDragging) return;
    if (pointerHandle && pointerHandle.releasePointerCapture) {
      try { pointerHandle.releasePointerCapture(e.pointerId); } catch(err) {}
    }
    pointerDragging.classList.remove('hdp-bento--dragging');
    if (pointerMoved) {
      if (pointerDragHistory) hdpPushCardLayoutHistory(pointerDragHistory);
      hdpPersistSlotGroupOrder(draggingGroup, true);
    }
    pointerDragging = null;
    pointerHandle = null;
    pointerMoved = false;
    pointerDragHistory = null;
    draggingGroup = [];
  }
  root.addEventListener('pointerup', finishPointerDrag);
  root.addEventListener('pointercancel', finishPointerDrag);
  root.addEventListener('keydown', function(e) {
    if (!root.classList.contains('hdp-root--card-edit')) return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(e.key) < 0) return;
    var handle = hdpClosestCardEditControl(e);
    if (!handle) return;
    var action = handle.getAttribute('data-card-edit-action');
    if (action !== 'drag' && action !== 'resize') return;
    var wrapper = hdpFindSlotWrapperFromTarget(handle);
    if (!wrapper) return;
    var slotId = handle.getAttribute('data-slot-id') || hdpGetWrapperSlotId(wrapper);
    if (!slotId) return;
    var home = hdpIsCanvasContainer(wrapper.parentNode) ? wrapper.parentNode : null;
    var step = e.shiftKey ? 10 : 1;
    var deltaX = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
    var deltaY = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;

    if (home && home.getAttribute && home.getAttribute('data-hdp-layout-mode') === 'freeform' && !hdpIsMobileViewport()) {
      var viewId = hdpGetCanvasViewId(home);
      var width = home.clientWidth || home.getBoundingClientRect().width || 1200;
      var height = home.clientHeight || home.getBoundingClientRect().height || 320;
      var current = hdpRectFromWrapper(wrapper, home);
      var edge = handle.getAttribute('data-resize-edge') || 'se';
      var candidate = action === 'resize'
        ? hdpResizeFreeformRect(current, deltaX, deltaY, edge, width)
        : hdpSanitizeFreeformRect({
          x: current.x + deltaX,
          y: current.y + deltaY,
          width: current.width,
          height: current.height
        }, width);
      if (candidate.x === current.x && candidate.y === current.y && candidate.width === current.width && candidate.height === current.height) return;
      var layout = hdpEnsureCardLayout();
      hdpPushCardLayoutHistory(hdpSnapshotCardLayout());
      var peers = hdpGetPeerRects(home, wrapper);
      var snapped = action === 'resize'
        ? hdpSnapFreeformResizeRect(candidate, peers, width, layout.snap_enabled && !e.altKey, layout.snap_distance, edge, height)
        : hdpSnapFreeformRect(candidate, peers, width, layout.snap_enabled && !e.altKey, layout.snap_distance, height);
      var resolved = hdpResolveFreeformDrop(snapped.rect, peers, width, 12, layout.collision_push);
      var breakpoint = hdpGetFreeformBreakpoint();
      hdpRecordFreeformCanvasWidth(breakpoint, width, viewId);
      var finalRect = hdpSetFreeformRect(slotId, wrapper, resolved, breakpoint, false, width);
      if (layout.collision_push) hdpPushCollidingPeers(home, wrapper, finalRect, breakpoint, width, 12);
      hdpSyncFreeformMobileOrder(home);
      hdpShowSnapGuides(home, snapped.guideX, snapped.guideY, {
        xKind: snapped.guideXKind,
        yKind: snapped.guideYKind,
        xLabel: snapped.guideXLabel,
        yLabel: snapped.guideYLabel
      });
      clearTimeout(home.__hdpKeyboardGuideTimer);
      home.__hdpKeyboardGuideTimer = setTimeout(function() { hdpShowSnapGuides(home, null, null); }, 500);
      hdpUpdateFreeformCanvasHeight(home);
      hdpMarkCardDraftDirty();
      hdpSelectCardSlot(slotId, root);
      hdpAnnounceCardLayout(root, '卡片位置 ' + finalRect.x + ', ' + finalRect.y + '，尺寸 ' + finalRect.width + ' × ' + finalRect.height + ' 像素');
    } else if (action === 'drag') {
      window.hdpMoveCardSlot(slotId, deltaX < 0 || deltaY < 0 ? -1 : 1);
      hdpAnnounceCardLayout(root, '卡片顺序已调整');
    } else {
      var slot = hdpEnsureCardSlot(slotId);
      var columns = Math.max(1, Math.min(4, parseInt(slot.grid_columns, 10) || 2));
      var rows = Math.max(1, Math.min(6, parseInt(slot.grid_rows, 10) || 1));
      if (deltaX) columns = Math.max(1, Math.min(4, columns + (deltaX < 0 ? -1 : 1)));
      if (deltaY) rows = Math.max(1, Math.min(6, rows + (deltaY < 0 ? -1 : 1)));
      window.hdpSetCardSlotGridSpan(slotId, columns, rows);
      hdpAnnounceCardLayout(root, '卡片跨度 ' + columns + ' 列，' + rows + ' 行');
    }
    if (e.preventDefault) e.preventDefault();
    if (e.stopPropagation) e.stopPropagation();
  });
  root.addEventListener('focusin', function(e) {
    if (!root.classList.contains('hdp-root--card-edit')) return;
    var handle = hdpClosestCardEditControl(e);
    if (!handle) return;
    var action = handle.getAttribute('data-card-edit-action');
    if (action !== 'drag' && action !== 'resize') return;
    var wrapper = hdpFindSlotWrapperFromTarget(handle);
    if (wrapper && hdpIsCanvasContainer(wrapper.parentNode)) {
      hdpSelectCardSlot(hdpGetWrapperSlotId(wrapper), root);
    }
  });
}

window.hdpSetCardSlotSize = function(slotId, size) {
  var allowed = ['sm', 'md', 'lg', 'wide', 'tall'];
  var safeSize = allowed.indexOf(size) >= 0 ? size : 'md';
  var wrapper = hdpGetSlotWrapper(slotId);
  if (wrapper && wrapper.classList && !wrapper._hdpInitialSize) {
    for (var i = 0; i < allowed.length; i++) {
      if (wrapper.classList.contains('hdp-bento--' + allowed[i])) {
        wrapper._hdpInitialSize = allowed[i];
        break;
      }
    }
  }
  hdpPushCardLayoutHistory(hdpSnapshotCardLayout());
  var slot = hdpEnsureCardSlot(slotId);
  slot.size = safeSize;
  hdpMarkCardDraftDirty();
  if (wrapper) {
    wrapper.setAttribute('data-card-slot-size', safeSize);
    if (wrapper.classList && wrapper.classList.contains('hdp-bento')) {
      allowed.forEach(function(value) { wrapper.classList.remove('hdp-bento--' + value); });
      wrapper.classList.add('hdp-bento--' + safeSize);
    }
  }
};

window.hdpSetCardSlotGridSpan = function(slotId, columns, rows) {
  hdpPushCardLayoutHistory(hdpSnapshotCardLayout());
  var slot = hdpEnsureCardSlot(slotId);
  var currentColumns = parseInt(slot.grid_columns, 10);
  var currentRows = parseInt(slot.grid_rows, 10);
  if (isNaN(currentColumns)) currentColumns = 2;
  if (isNaN(currentRows)) currentRows = 1;
  if (columns != null) currentColumns = Math.max(1, Math.min(4, Math.round(Number(columns) || 1)));
  if (rows != null) currentRows = Math.max(1, Math.min(6, Math.round(Number(rows) || 1)));
  slot.grid_columns = currentColumns;
  slot.grid_rows = currentRows;
  hdpMarkCardDraftDirty();
  var wrapper = hdpGetSlotWrapper(slotId);
  if (!wrapper || !wrapper.style) return;
  wrapper.setAttribute('data-hdp-bento-custom', 'true');
  wrapper.style.setProperty('--hdp-bento-column-span', currentColumns);
  wrapper.style.setProperty('--hdp-bento-tablet-column-span', Math.min(currentColumns, 2));
  wrapper.style.setProperty('--hdp-bento-row-span', currentRows);
};

window.hdpMoveCardSlot = function(slotId, delta) {
  var wrappers = hdpGetSlotGroupWrappers(slotId);
  var index = wrappers.findIndex(function(wrapper) {
    var card = wrapper.getAttribute('data-card-slot') ? wrapper : wrapper.querySelector('[data-card-slot]');
    return card && card.getAttribute('data-card-slot') === slotId;
  });
  var target = index + Number(delta || 0);
  if (index < 0 || target < 0 || target >= wrappers.length) return;
  var current = wrappers[index];
  var targetWrapper = wrappers[target];
  if (!current.parentNode) return;
  hdpPushCardLayoutHistory(hdpSnapshotCardLayout());
  current.parentNode.insertBefore(current, delta > 0 ? targetWrapper.nextSibling : targetWrapper);
  hdpPersistSlotGroupOrder(wrappers, true);
};

window.hdpHideCardSlot = function(slotId) {
  hdpPushCardLayoutHistory(hdpSnapshotCardLayout());
  hdpEnsureCardSlot(slotId).enabled = false;
  hdpMarkCardDraftDirty();
  var card = hdpGetSlotElement(slotId);
  if (card) card.classList.add('hdp-card-slot--draft-hidden');
  var root = hdpCardRoot();
  if (root) hdpSyncCardLayoutToolbar(root);
  if (typeof hdpShowToast === 'function') hdpShowToast('卡片已隐藏，保存后生效', 'info');
};

window.hdpResetCardSlot = function(slotId) {
  hdpPushCardLayoutHistory(hdpSnapshotCardLayout());
  var draft = hdpGetCardEditDraft();
  if (draft.cards && draft.cards.slots) delete draft.cards.slots[slotId];
  var card = hdpGetSlotElement(slotId);
  if (String(slotId).indexOf('home.custom.') === 0) {
    var wrapper = hdpGetSlotWrapperFromElement(card);
    if (wrapper && wrapper.remove) wrapper.remove();
    hdpPersistHomeSlotDomOrder(false);
  } else {
    hdpSyncSlotElementFromDraft(slotId, undefined);
  }
  hdpMarkCardDraftDirty();
  var root = hdpCardRoot();
  if (root) hdpSyncCardLayoutToolbar(root);
  if (typeof hdpShowToast === 'function') hdpShowToast(
    String(slotId).indexOf('home.custom.') === 0 ? '已从草稿删除卡片' : '已恢复默认，保存后生效',
    'info'
  );
};

window.hdpRestoreHiddenCardSlot = function(slotId) {
  var draft = hdpGetCardEditDraft();
  var slots = draft.cards && draft.cards.slots;
  var slot = slots && slots[slotId];
  if (!slot) return;
  hdpPushCardLayoutHistory(hdpSnapshotCardLayout());
  delete slot.enabled;
  if (Object.keys(slot).length === 0) delete slots[slotId];
  var card = hdpGetSlotElement(slotId);
  if (card) card.classList.remove('hdp-card-slot--draft-hidden');
  hdpMarkCardDraftDirty();
  var root = hdpCardRoot();
  if (root) hdpSyncCardLayoutToolbar(root);
  if (typeof hdpShowToast === 'function') hdpShowToast('已恢复显示卡片，保存后生效', 'info');
};

function hdpDismissCardSlotModal(modal) {
  if (!modal) return;
  if (typeof modal.__hdpCloseCardSlotModal === 'function') modal.__hdpCloseCardSlotModal();
  else modal.remove();
}

function hdpDismissExistingCardSlotModals() {
  ['hdp-hidden-slots-modal', 'hdp-bg-card-modal', 'hdp-slot-editor-modal', 'hdp-add-card-modal'].forEach(function(id) {
    hdpDismissCardSlotModal(document.getElementById(id));
  });
}

function hdpClosestCardSlotModalAction(e, modal) {
  if (e && e.target && e.target.closest) {
    var direct = e.target.closest('[data-action]');
    if (direct && (!modal.contains || modal.contains(direct))) return direct;
  }
  var path = e && typeof e.composedPath === 'function' ? e.composedPath() : [];
  for (var i = 0; i < path.length; i++) {
    if (path[i] === modal) break;
    if (path[i] && path[i].matches && path[i].matches('[data-action]')) return path[i];
  }
  return null;
}

function hdpBindCardSlotModal(modal, focusTarget, cleanup) {
  var closed = false;
  var close = function() {
    if (closed) return;
    closed = true;
    if (typeof cleanup === 'function') cleanup();
    if (document.removeEventListener) document.removeEventListener('keydown', onKeydown);
    modal.remove();
  };
  var onKeydown = function(e) {
    if (e.key !== 'Escape') return;
    if (e.preventDefault) e.preventDefault();
    close();
  };
  modal.__hdpCloseCardSlotModal = close;
  document.addEventListener('keydown', onKeydown);
  if (focusTarget && focusTarget.focus) focusTarget.focus();
  return close;
}

function hdpEnsureCardSlotModalStyles() {
  if (typeof document === 'undefined' || !document.head || !document.createElement) return;
  if (document.getElementById && document.getElementById('hdp-card-slot-modal-style')) return;
  var style = document.createElement('style');
  style.id = 'hdp-card-slot-modal-style';
  style.textContent =
    '.hdp-slot-editor-modal .hdp-slot-editor-title{font:inherit;font-size:16px;font-weight:800;color:var(--hdp-text,#1f2937)}' +
    '.hdp-slot-editor-modal .hdp-slot-editor-error{min-height:18px;font-size:12px;font-weight:700;color:var(--hdp-danger,#ef4444)}' +
    '.hdp-slot-editor-modal .hdp-slot-editor-error[data-state="ok"]{color:var(--hdp-success,#16a34a)}' +
    '.hdp-slot-editor-modal .hdp-hidden-slot-list{display:grid;gap:8px;max-height:55vh;overflow:auto}' +
    '.hdp-slot-editor-modal .hdp-hidden-slot-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 12px;border:1px solid var(--hdp-border,rgba(127,127,127,.24));border-radius:10px;background:var(--hdp-surface-card,var(--hdp-card-bg,#fff));color:var(--hdp-text,#1f2937)}' +
    '.hdp-slot-editor-modal .hdp-hidden-slot-row button{appearance:none;min-height:34px;padding:6px 12px;border:1px solid var(--hdp-border,rgba(127,127,127,.24));border-radius:8px;background:var(--hdp-control-bg,var(--hdp-card-bg,#fff));color:var(--hdp-text,#1f2937);font:inherit;font-size:12px;font-weight:700;cursor:pointer}' +
    '.hdp-slot-editor-modal .hdp-hidden-slot-row button:hover{border-color:var(--hdp-primary,#4f6ef7);color:var(--hdp-primary,#4f6ef7)}' +
    '.hdp-slot-editor-modal .hdp-bg-check-row{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--hdp-text,#1f2937);cursor:pointer}' +
    '.hdp-slot-editor-modal .hdp-size-presets{display:flex;flex-wrap:wrap;gap:6px}' +
    '.hdp-slot-editor-modal .hdp-size-preset-btn{appearance:none;min-height:30px;padding:4px 10px;border:1px solid var(--hdp-border,rgba(127,127,127,.24));border-radius:999px;background:var(--hdp-control-bg,var(--hdp-card-bg,#fff));color:var(--hdp-text-secondary,#64748b);font:inherit;font-size:12px;font-weight:600;cursor:pointer}' +
    '.hdp-slot-editor-modal .hdp-size-preset-btn[data-active="true"],.hdp-slot-editor-modal .hdp-size-preset-btn:hover{border-color:var(--hdp-primary,#4f6ef7);background:var(--hdp-primary-light,rgba(79,110,247,.12));color:var(--hdp-primary,#4f6ef7)}' +
    '.hdp-slot-editor-modal .hdp-bg-preview{position:relative;height:110px;border-radius:12px;border:1px dashed var(--hdp-border,rgba(127,127,127,.28));background:var(--hdp-surface-muted,rgba(127,127,127,.08));overflow:hidden;display:grid;place-items:center;color:var(--hdp-text-secondary,#64748b);font-size:12px}' +
    '.hdp-slot-editor-modal .hdp-bg-preview img{width:100%;height:100%;object-fit:cover;display:block}';
  document.head.appendChild(style);
}

// The dashboard card can be rendered inside a scoped html-card-pro tree while
// these dialogs are appended to document.body. Inline layout guards keep the
// modal usable in both rendering modes.
function hdpPrepareCardSlotModal(modal) {
  hdpEnsureCardSlotModalStyles();
  if (!modal || !modal.style) return;
  modal.style.cssText += ';position:fixed!important;inset:0!important;z-index:2147483000!important;display:grid!important;place-items:center!important;box-sizing:border-box!important;overflow:auto!important;padding:18px!important;background:var(--hdp-overlay-bg,rgba(8,12,22,.46))!important;';
  var dialog = modal.querySelector && modal.querySelector('.hdp-slot-editor-dialog');
  if (!dialog || !dialog.style) return;
  var isYamlEditor = modal.id === 'hdp-slot-editor-modal';
  var dialogWidth = dialog.classList && dialog.classList.contains('hdp-add-card-dialog') ? '520px' : (isYamlEditor ? '1200px' : '860px');
  var yamlEditorMobile = isYamlEditor && window.matchMedia && window.matchMedia('(max-width: 800px)').matches;
  var dialogOverflow = isYamlEditor && !yamlEditorMobile ? 'hidden' : 'auto';
  dialog.style.cssText += ';position:relative!important;z-index:1;box-sizing:border-box;width:min(' + dialogWidth + ',calc(100vw - 36px))!important;max-height:min(90dvh,calc(100vh - 36px));display:flex!important;flex-direction:column!important;gap:12px!important;overflow:' + dialogOverflow + '!important;padding:18px!important;border:1px solid var(--hdp-border,var(--divider-color,rgba(127,127,127,.24)))!important;border-radius:var(--hdp-radius-lg,var(--ha-card-border-radius,16px))!important;background:var(--hdp-modal-bg,var(--hdp-bg,var(--ha-card-background,var(--card-background-color,#fff))))!important;color:var(--hdp-text,var(--primary-text-color,#1f2937))!important;box-shadow:var(--hdp-shadow-elevated,0 20px 60px rgba(0,0,0,.28))!important;font:14px/1.45 var(--hdp-font,system-ui,sans-serif)!important;';
  var heads = dialog.querySelectorAll ? dialog.querySelectorAll('.hdp-slot-editor-head,.hdp-slot-editor-actions') : [];
  for (var i = 0; i < heads.length; i++) heads[i].style.cssText += ';display:flex!important;align-items:center!important;justify-content:space-between!important;gap:10px!important;';
  var fields = dialog.querySelectorAll ? dialog.querySelectorAll('.hdp-add-card-field') : [];
  for (var j = 0; j < fields.length; j++) {
    fields[j].style.cssText += ';display:' + (fields[j].hidden ? 'none' : 'grid') + '!important;gap:6px!important;';
  }
  var addCardGrid = dialog.querySelector ? dialog.querySelector('.hdp-add-card-grid') : null;
  if (addCardGrid && addCardGrid.style) addCardGrid.style.cssText += ';display:grid!important;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))!important;gap:12px!important;';
  var controls = dialog.querySelectorAll ? dialog.querySelectorAll('.hdp-add-card-field select,.hdp-add-card-field input') : [];
  for (var k = 0; k < controls.length; k++) controls[k].style.cssText += ';box-sizing:border-box!important;width:100%!important;min-height:40px!important;border:1px solid var(--hdp-border,var(--divider-color,rgba(127,127,127,.24)))!important;border-radius:var(--hdp-radius-sm,8px)!important;background:var(--hdp-surface-card,var(--hdp-card-bg,var(--ha-card-background,var(--card-background-color,#fff))))!important;color:var(--hdp-text,var(--primary-text-color,#1f2937))!important;padding:8px 10px!important;font:inherit!important;';
  var buttons = dialog.querySelectorAll ? dialog.querySelectorAll('.hdp-slot-editor-head button,.hdp-slot-editor-actions button') : [];
  for (var m = 0; m < buttons.length; m++) buttons[m].style.cssText += ';min-height:38px!important;padding:8px 14px!important;border:1px solid var(--hdp-border,var(--divider-color,rgba(127,127,127,.24)))!important;border-radius:10px!important;background:var(--hdp-control-bg,var(--hdp-card-bg,var(--ha-card-background,var(--card-background-color,#fff))))!important;color:var(--hdp-text,var(--primary-text-color,#1f2937))!important;font:inherit!important;font-weight:700!important;cursor:pointer!important;';
  var primary = dialog.querySelector ? dialog.querySelector('.hdp-slot-editor-actions .hdp-primary') : null;
  if (primary) primary.style.cssText += ';background:var(--hdp-primary)!important;border-color:var(--hdp-primary)!important;color:var(--hdp-text-inverse,white)!important;';
  var help = dialog.querySelector ? dialog.querySelector('.hdp-add-card-help') : null;
  if (help) help.style.cssText += ';padding:10px 12px!important;border-left:3px solid var(--hdp-primary)!important;background:var(--hdp-primary-light)!important;color:var(--hdp-text-secondary)!important;line-height:1.5!important;';
}

function hdpGetHiddenSlotLabel(slotId) {
  var id = String(slotId || '');
  if (id.indexOf('home.favorites.') === 0) return '收藏设备：' + id.slice('home.favorites.'.length);
  if (id.indexOf('home.people.person.') === 0) return '家庭成员：' + id.slice('home.people.person.'.length);
  if (id.indexOf('home.power_usage.') === 0) return '区域功率：' + id.slice('home.power_usage.'.length);
  if (id.indexOf('entity.') === 0) return '实体卡片：' + id.slice('entity.'.length);
  return id;
}

function hdpGetHiddenHomeSlots(slots) {
  var known = {};
  var allSlots = HDP_HOME_CARD_SLOTS.slice();
  allSlots.forEach(function(item) { known[item.id] = true; });
  Object.keys(slots || {}).forEach(function(slotId) {
    if (!slots[slotId] || slots[slotId].enabled !== false || known[slotId]) return;
    allSlots.push({ id: slotId, label: hdpGetHiddenSlotLabel(slotId) });
  });
  return allSlots.filter(function(item) {
    return slots[item.id] && slots[item.id].enabled === false;
  });
}

function hdpNextCustomHomeSlotId() {
  var slots = (hdpGetCardEditDraft().cards || {}).slots || {};
  var suffix;
  do {
    suffix = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  } while (slots['home.custom.' + suffix]);
  return 'home.custom.' + suffix;
}

var HDP_DOMAIN_ZH_LABELS = {
  light: '灯光', switch: '开关', climate: '空调', cover: '窗帘', fan: '风扇',
  media_player: '媒体播放', sensor: '传感器', binary_sensor: '状态传感器',
  lock: '门锁', vacuum: '扫地机', camera: '摄像头', scene: '场景',
  script: '脚本', automation: '自动化', humidifier: '加湿器', alarm_control_panel: '安防面板',
  input_boolean: '虚拟开关', input_number: '数值控制', number: '数值控制', select: '选择器', weather: '天气'
};

function hdpBuildAddCardDomains() {
  var hass = typeof hdpFindHass === 'function' ? hdpFindHass() : null;
  var states = hass && hass.states || {};
  var domains = {};
  Object.keys(states).forEach(function(entityId) { domains[String(entityId).split('.')[0]] = true; });
  return Object.keys(domains).sort().map(function(domain) {
    var zh = HDP_DOMAIN_ZH_LABELS[domain];
    var label = zh ? (zh + ' (' + domain + ')') : domain;
    return '<option value="' + hdpEscapeSlotText(domain) + '">' + hdpEscapeSlotText(label) + '</option>';
  }).join('');
}

function hdpBuildAddCardEntities() {
  var hass = typeof hdpFindHass === 'function' ? hdpFindHass() : null;
  var states = hass && hass.states || {};
  return Object.keys(states).sort(function(a, b) {
    var aName = String(states[a] && states[a].attributes && states[a].attributes.friendly_name || a);
    var bName = String(states[b] && states[b].attributes && states[b].attributes.friendly_name || b);
    return aName.localeCompare(bName) || a.localeCompare(b);
  }).slice(0, 800).map(function(entityId) {
    var name = String(states[entityId] && states[entityId].attributes && states[entityId].attributes.friendly_name || entityId);
    return '<option value="' + hdpEscapeSlotText(entityId) + '" label="' + hdpEscapeSlotText(name) + '"></option>';
  }).join('');
}

function hdpBuildDraftAddedCardPreview(slot) {
  var hass = typeof hdpFindHass === 'function' ? hdpFindHass() : null;
  var states = hass && hass.states || {};
  if (slot.kind === 'entity') {
    var stateObj = states[slot.entity_id];
    var attrs = stateObj && stateObj.attributes || {};
    var name = String(slot.title || attrs.friendly_name || slot.entity_id || '设备卡片');
    var state = stateObj ? String(stateObj.state) + (attrs.unit_of_measurement ? ' ' + attrs.unit_of_measurement : '') : '保存后读取设备';
    return '<div class="hdp-add-card-draft"><strong>' + hdpEscapeSlotText(name) + '</strong><span>' + hdpEscapeSlotText(state) + '</span></div>';
  }
  if (slot.kind === 'domain') {
    var ids = Object.keys(states).filter(function(entityId) { return entityId.split('.')[0] === slot.domain; });
    var labels = ids.slice(0, 4).map(function(entityId) {
      var stateObj = states[entityId];
      return String(stateObj && stateObj.attributes && stateObj.attributes.friendly_name || entityId);
    });
    return '<div class="hdp-add-card-draft"><strong>' + hdpEscapeSlotText(slot.title || slot.domain || '设备类别') + '</strong><span>' + hdpEscapeSlotText(ids.length + ' 个设备' + (labels.length ? ' · ' + labels.join('、') : '')) + '</span></div>';
  }
  return '<div class="hdp-add-card-draft"><strong>' + hdpEscapeSlotText(slot.title || '自定义卡片') + '</strong><span>点击 YAML 编辑内容</span></div>';
}

  function hdpBuildResizeHandles(id) {
    return ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'].map(function(edge) {
    return '<button type="button" class="hdp-slot-resize-handle" title="拖动调整卡片大小" aria-label="从' + edge + '方向调整卡片大小" aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight" data-card-edit-action="resize" data-resize-edge="' + edge + '" data-slot-id="' + id + '"></button>';
  }).join('');
}

function hdpBuildDraftAddedCardControls(slotId) {
  var id = hdpEscapeSlotText(slotId);
  return '<div class="hdp-slot-edit-panel" data-slot-edit-panel="' + id + '">' +
    '<button type="button" aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight" data-card-edit-action="drag" data-slot-id="' + id + '">拖</button>' +
    '<button type="button" data-card-edit-action="yaml" data-slot-id="' + id + '">YAML</button>' +
    '<button type="button" data-card-edit-action="background" data-slot-id="' + id + '">图片</button>' +
    '<button type="button" data-card-edit-action="hide" data-slot-id="' + id + '">隐藏</button>' +
    '<button type="button" data-card-edit-action="reset" data-slot-id="' + id + '">删除</button>' +
  '</div>' + hdpBuildResizeHandles(id);
}

function hdpAppendDraftAddedHomeCard(slotId, slot) {
  var isRestore = arguments.length > 2 && arguments[2] === true;
  var home = hdpCardQuery('.hdp-home-content');
  if (!home || !document.createElement) return;
  var wrapper = document.createElement('div');
  var sizeClass = (slot && slot.size) ? slot.size : 'lg';
  wrapper.className = 'hdp-bento hdp-bento--' + sizeClass;
  wrapper.setAttribute('data-hdp-bento-custom', 'true');
  wrapper.style.setProperty('--hdp-bento-column-span', (slot && slot.grid_columns) || 2);
  wrapper.style.setProperty('--hdp-bento-tablet-column-span', Math.min((slot && slot.grid_columns) || 2, 2));
  wrapper.style.setProperty('--hdp-bento-row-span', (slot && slot.grid_rows) || 2);
  wrapper.innerHTML = '<div class="hdp-card-slot hdp-card-slot--default hdp-card-slot--draft-added" data-card-slot="' + hdpEscapeSlotText(slotId) + '" data-card-custom="false" data-card-slot-size="' + hdpEscapeSlotText(sizeClass) + '">' +
    hdpBuildDraftAddedCardControls(slotId) + hdpBuildDraftAddedCardPreview(slot || {}) + '</div>';
  var guide = home.querySelector ? home.querySelector('.hdp-snap-guide') : null;
  if (guide && home.insertBefore) home.insertBefore(wrapper, guide);
  else home.appendChild(wrapper);
  if (isRestore) return;
  hdpPersistHomeSlotDomOrder();
  if (home.getAttribute('data-hdp-layout-mode') !== 'freeform' || window.innerWidth <= 639) {
    wrapper.draggable = true;
    return;
  }
  var width = Math.max(150, home.clientWidth || home.getBoundingClientRect().width || 1200);
  var breakpoint = hdpGetFreeformBreakpoint();
  var alternate = breakpoint === 'desktop' ? 'tablet' : 'desktop';
  var columns = Math.max(1, Math.min(4, Number(slot.grid_columns) || 2));
  var rows = Math.max(1, Math.min(6, Number(slot.grid_rows) || 2));
  var columnWidth = Math.max(150, (width - 36) / 4);
  var size = {
    width: Math.min(width, columns * columnWidth + Math.max(0, columns - 1) * 12),
    height: rows * 120 + Math.max(0, rows - 1) * 12
  };
  var peers = hdpGetHomeSlotWrappers().filter(function(item) { return item !== wrapper; }).map(function(item) {
    return hdpRectFromWrapper(item, home);
  });
  var rect = hdpFindFreeformPlacement(size, peers, width, 12);
  var alternateWidth = hdpGetAlternateCanvasWidth(width, breakpoint);
  var alternatePeers = hdpGetHomeSlotWrappers().filter(function(item) { return item !== wrapper; }).map(function(item) {
    var saved = hdpGetSavedFreeformRect(hdpGetWrapperSlotId(item), alternate);
    return saved ? hdpSanitizeFreeformRect(saved, alternateWidth) : null;
  }).filter(Boolean);
  var alternateRect = hdpFindFreeformPlacement({
    width: rect.width * alternateWidth / width,
    height: rect.height
  }, alternatePeers, alternateWidth, 12);
  hdpSetFreeformRect(slotId, wrapper, rect, breakpoint, false, width);
  hdpSetFreeformRect(slotId, wrapper, alternateRect, alternate, false, alternateWidth);
  wrapper.removeAttribute('draggable');
  hdpUpdateFreeformCanvasHeight(home);
}

window.hdpOpenAddCard = function() {
  hdpDismissExistingCardSlotModals();
  var modal = document.createElement('div');
  modal.id = 'hdp-add-card-modal';
  modal.className = 'hdp-slot-editor-modal';
  if (typeof hdpApplyThemeVarsToOverlay === 'function') hdpApplyThemeVarsToOverlay(modal);
  var domains = hdpBuildAddCardDomains();
  var entities = hdpBuildAddCardEntities();
  modal.innerHTML =
    '<div class="hdp-slot-editor-dialog hdp-add-card-dialog" role="dialog" aria-modal="true">' +
      '<div class="hdp-slot-editor-head"><div class="hdp-slot-editor-title">新增卡片</div><button type="button" data-action="close" aria-label="关闭">×</button></div>' +
      '<label class="hdp-add-card-field">卡片类型<select id="hdp-add-card-kind" name="hdp_add_card_kind"><option value="entity">单个设备卡片（推荐）</option><option value="domain">设备类别卡片</option><option value="custom">独立自定义卡片 (HTML/YAML)</option></select></label>' +
      '<label class="hdp-add-card-field">标题（可选）<input id="hdp-add-card-title" name="hdp_add_card_title" placeholder="留空自动使用设备或类别名" maxlength="80" /></label>' +
      '<label class="hdp-add-card-field" id="hdp-add-card-domain-field" hidden>设备类别<select id="hdp-add-card-domain" name="hdp_add_card_domain">' + domains + '</select></label>' +
      '<label class="hdp-add-card-field" id="hdp-add-card-entity-field">设备<input id="hdp-add-card-entity" name="hdp_add_card_entity" list="hdp-add-card-entities" placeholder="搜索设备名称或输入实体 ID" /><datalist id="hdp-add-card-entities">' + entities + '</datalist></label>' +
      '<div class="hdp-add-card-field">快捷尺寸<div class="hdp-size-presets" role="group" aria-label="快捷尺寸">' +
        '<button type="button" class="hdp-size-preset-btn" data-size-preset="1,1">小 1×1</button>' +
        '<button type="button" class="hdp-size-preset-btn" data-size-preset="2,1">中 2×1</button>' +
        '<button type="button" class="hdp-size-preset-btn" data-size-preset="2,2" data-active="true">大 2×2</button>' +
        '<button type="button" class="hdp-size-preset-btn" data-size-preset="4,1">通栏 4×1</button>' +
      '</div></div>' +
      '<div class="hdp-add-card-grid"><label class="hdp-add-card-field">宽度（1-4）<input id="hdp-add-card-columns" name="hdp_add_card_columns" type="number" min="1" max="4" value="2" /></label><label class="hdp-add-card-field">高度（1-6）<input id="hdp-add-card-rows" name="hdp_add_card_rows" type="number" min="1" max="6" value="2" /></label></div>' +
      '<div class="hdp-add-card-help" id="hdp-add-card-help">在首页新增一个指定设备的控制卡片，自动使用该设备的专用控件。</div>' +
      '<div class="hdp-slot-editor-actions"><button type="button" data-action="close">取消</button><button type="button" class="hdp-primary" data-action="create">创建卡片</button></div>' +
    '</div>';
  hdpPrepareCardSlotModal(modal);
  document.body.appendChild(modal);
  var kind = modal.querySelector('#hdp-add-card-kind');
  var domainField = modal.querySelector('#hdp-add-card-domain-field');
  var entityField = modal.querySelector('#hdp-add-card-entity-field');
  var help = modal.querySelector('#hdp-add-card-help');
  var colsInput = modal.querySelector('#hdp-add-card-columns');
  var rowsInput = modal.querySelector('#hdp-add-card-rows');
  var presetBtns = modal.querySelectorAll ? modal.querySelectorAll('[data-size-preset]') : [];
  var syncPresetActive = function() {
    var pair = String(colsInput ? colsInput.value : '') + ',' + String(rowsInput ? rowsInput.value : '');
    for (var p = 0; p < presetBtns.length; p++) {
      presetBtns[p].setAttribute('data-active', presetBtns[p].getAttribute('data-size-preset') === pair ? 'true' : 'false');
    }
  };
  if (colsInput) colsInput.addEventListener('input', syncPresetActive);
  if (rowsInput) rowsInput.addEventListener('input', syncPresetActive);
  var updateFields = function() {
    var value = kind.value;
    domainField.hidden = value !== 'domain';
    entityField.hidden = value !== 'entity';
    domainField.style.setProperty('display', value === 'domain' ? 'grid' : 'none', 'important');
    entityField.style.setProperty('display', value === 'entity' ? 'grid' : 'none', 'important');
    help.textContent = value === 'domain'
      ? '在首页新增该类别的设备集合，自动使用当前 HA 实体并支持直接控制。'
      : value === 'entity'
        ? '在首页新增一个指定设备的控制卡片，自动使用该设备的专用控件。'
        : '创建一张独立的 HTML Pro Card，可自由设置大小、位置、背景图和 YAML。';
  };
  kind.addEventListener('change', updateFields);
  updateFields();
  var close = hdpBindCardSlotModal(modal, kind);
  modal.addEventListener('click', function(e) {
    var raw = (e && typeof e.composedPath === 'function' && e.composedPath()[0]) || e.target;
    var presetBtn = raw && raw.closest && raw.closest('[data-size-preset]');
    if (presetBtn && modal.contains(presetBtn)) {
      var parts = String(presetBtn.getAttribute('data-size-preset') || '').split(',');
      if (colsInput && parts[0]) colsInput.value = parts[0];
      if (rowsInput && parts[1]) rowsInput.value = parts[1];
      syncPresetActive();
      return;
    }
    var control = hdpClosestCardSlotModalAction(e, modal);
    var action = control && control.getAttribute('data-action');
    var eventPath = e && typeof e.composedPath === 'function' ? e.composedPath() : [];
    if (e.target === modal || eventPath[0] === modal || action === 'close') { close(); return; }
    if (action !== 'create') return;
    var createHistory = hdpSnapshotCardLayout();
    var nextKind = kind.value;
    var nextDomain = '';
    var nextEntityId = '';
    if (nextKind === 'domain') {
      nextDomain = String(modal.querySelector('#hdp-add-card-domain').value || '').trim().toLowerCase();
      if (!/^[a-z_][a-z0-9_]*$/.test(nextDomain)) {
        if (typeof hdpShowToast === 'function') hdpShowToast('请选择有效的设备类别', 'error');
        return;
      }
    } else if (nextKind === 'entity') {
      nextEntityId = String(modal.querySelector('#hdp-add-card-entity').value || '').trim().toLowerCase();
      if (!/^[a-z_][a-z0-9_]*\.[a-z0-9_]+$/.test(nextEntityId)) {
        if (typeof hdpShowToast === 'function') hdpShowToast('请输入有效的实体 ID，例如 climate.living_room', 'error');
        return;
      }
      var hass = typeof hdpFindHass === 'function' ? hdpFindHass() : null;
      if (!hass || !hass.states || !hass.states[nextEntityId]) {
        if (typeof hdpShowToast === 'function') hdpShowToast('未找到该实体，请从列表选择现有设备', 'error');
        return;
      }
    }
    hdpPushCardLayoutHistory(createHistory);
    var slotId = hdpNextCustomHomeSlotId();
    var slot = hdpEnsureCardSlot(slotId);
    slot.kind = nextKind;
    slot.title = String(modal.querySelector('#hdp-add-card-title').value || '').trim().slice(0, 80);
    slot.grid_columns = Math.max(1, Math.min(4, Math.round(Number(modal.querySelector('#hdp-add-card-columns').value) || 2)));
    slot.grid_rows = Math.max(1, Math.min(6, Math.round(Number(modal.querySelector('#hdp-add-card-rows').value) || 2)));
    slot.order = hdpGetHomeSlotWrappers().length;
    if (nextKind === 'custom') {
      slot.yaml = hdpGetSlotTemplate('blank', slotId);
    } else if (nextKind === 'domain') {
      slot.domain = nextDomain;
    } else {
      slot.entity_id = nextEntityId;
    }
    hdpMarkCardDraftDirty();
    hdpAppendDraftAddedHomeCard(slotId, slot);
    close();
    if (kind.value === 'custom') {
      window.hdpEditCardSlotYAML(slotId);
    } else if (typeof hdpShowToast === 'function') {
      hdpShowToast('卡片已加入草稿，点击“保存并应用”后永久生效', 'success');
    }
  });
};

window.hdpOpenHiddenCardSlots = function() {
  hdpDismissExistingCardSlotModals();
  var draft = hdpGetCardEditDraft();
  var slots = (draft.cards && draft.cards.slots) || {};
  var hidden = hdpGetHiddenHomeSlots(slots);
  var modal = document.createElement('div');
  modal.id = 'hdp-hidden-slots-modal';
  modal.className = 'hdp-slot-editor-modal';
  if (typeof hdpApplyThemeVarsToOverlay === 'function') hdpApplyThemeVarsToOverlay(modal);
  var emptyRowHtml = '<div class="hdp-hidden-slot-row"><span>当前没有隐藏的卡片</span><button type="button" data-action="close">关闭</button></div>';
  var rows = hidden.length
    ? hidden.map(function(item) {
        return '<div class="hdp-hidden-slot-row"><span>' + hdpEscapeSlotText(item.label) + '</span><button type="button" data-slot="' + hdpEscapeSlotText(item.id) + '">恢复显示</button></div>';
      }).join('')
    : emptyRowHtml;
  modal.innerHTML =
    '<div class="hdp-slot-editor-dialog" role="dialog" aria-modal="true">' +
      '<div class="hdp-slot-editor-head"><div class="hdp-slot-editor-title">隐藏卡片管理</div><button type="button" data-action="close" aria-label="关闭">×</button></div>' +
      '<div class="hdp-hidden-slot-list">' + rows + '</div>' +
      (hidden.length > 0 ? '<div class="hdp-slot-editor-actions"><span></span><button type="button" class="hdp-primary" data-action="restore-all">全部恢复 (' + hidden.length + ')</button></div>' : '') +
    '</div>';
  hdpPrepareCardSlotModal(modal);
  document.body.appendChild(modal);
  var close = hdpBindCardSlotModal(modal, modal.querySelector('[data-action="close"]'));
  modal.addEventListener('click', function(e) {
    var target = (e && typeof e.composedPath === 'function' && e.composedPath()[0]) || e.target;
    var action = target && target.getAttribute && target.getAttribute('data-action');
    if (target === modal || action === 'close') {
      close();
      return;
    }
    if (action === 'restore-all') {
      hidden.forEach(function(item) { window.hdpRestoreHiddenCardSlot(item.id); });
      var root = hdpCardRoot();
      if (root) hdpSyncCardLayoutToolbar(root);
      if (typeof hdpShowToast === 'function') hdpShowToast('已恢复全部隐藏卡片', 'success');
      close();
      return;
    }
    var slotId = target && target.getAttribute && target.getAttribute('data-slot');
    if (!slotId) return;
    window.hdpRestoreHiddenCardSlot(slotId);
    var row = target.closest('.hdp-hidden-slot-row');
    if (row) row.remove();
    var list = modal.querySelector('.hdp-hidden-slot-list');
    var remaining = list && list.querySelectorAll ? list.querySelectorAll('[data-slot]').length : 0;
    if (list && remaining === 0) {
      list.innerHTML = emptyRowHtml;
      var restoreAll = modal.querySelector('[data-action="restore-all"]');
      if (restoreAll && restoreAll.parentNode) restoreAll.parentNode.remove();
    }
    var root = hdpCardRoot();
    if (root) hdpSyncCardLayoutToolbar(root);
  });
};

function hdpCommitCardSlotBackground(slotId, rawUrl, themeFromImage) {
  var trimmed = String(rawUrl || '').trim();
  var safeUrl = hdpSafeSlotImageUrl(trimmed);
  if (trimmed && !safeUrl) {
    if (typeof hdpShowToast === 'function') hdpShowToast('背景图片地址无效，请使用 HTTP(S)、/local/ 或相对路径', 'error');
    return false;
  }
  hdpPushCardLayoutHistory(hdpSnapshotCardLayout());
  var slot = hdpEnsureCardSlot(slotId);
  slot.background_image_url = safeUrl;
  slot.theme_from_image = Boolean(slot.background_image_url) && Boolean(themeFromImage);
  hdpMarkCardDraftDirty();
  var card = hdpGetSlotElement(slotId);
  hdpApplySlotBackgroundDOM(card, slot);
  return true;
}

window.hdpEditCardSlotBackground = function(slotId) {
  var slot = hdpEnsureCardSlot(slotId);
  var current = slot.background_image_url || '';
  var currentTheme = slot.theme_from_image === true;
  if (typeof document === 'undefined' || !document.createElement || !document.body) {
    var url = prompt('输入卡片背景图片 URL（留空清除）', current);
    if (url === null) return;
    var rawUrl = String(url || '').trim();
    var safeUrl = hdpSafeSlotImageUrl(rawUrl);
    if (rawUrl && !safeUrl) {
      if (typeof hdpShowToast === 'function') hdpShowToast('背景图片地址无效，请使用 HTTP(S)、/local/ 或相对路径', 'error');
      return;
    }
    var useTheme = Boolean(safeUrl) && confirm('是否根据图片自动调整该卡片强调色？');
    hdpCommitCardSlotBackground(slotId, safeUrl, useTheme);
    return;
  }
  hdpDismissExistingCardSlotModals();
  var modal = document.createElement('div');
  modal.id = 'hdp-bg-card-modal';
  modal.className = 'hdp-slot-editor-modal';
  if (typeof hdpApplyThemeVarsToOverlay === 'function') hdpApplyThemeVarsToOverlay(modal);
  modal.innerHTML =
    '<div class="hdp-slot-editor-dialog hdp-add-card-dialog" role="dialog" aria-modal="true" aria-label="设置卡片背景">' +
      '<div class="hdp-slot-editor-head"><div class="hdp-slot-editor-title">设置卡片背景</div><button type="button" data-action="close" aria-label="关闭">×</button></div>' +
      '<label class="hdp-add-card-field">背景图片地址（留空清除）<input id="hdp-bg-card-url" type="text" placeholder="/local/hass-dashboard-pro/bg.jpg 或 https://..." /></label>' +
      '<div class="hdp-bg-preview" id="hdp-bg-card-preview"><span>输入图片地址后在此实时预览</span></div>' +
      '<label class="hdp-bg-check-row"><input id="hdp-bg-card-theme" type="checkbox" />根据图片自动调整该卡片强调色</label>' +
      '<div class="hdp-slot-editor-error" id="hdp-bg-card-error"></div>' +
      '<div class="hdp-slot-editor-actions"><button type="button" data-action="clear">清除背景</button><span></span><button type="button" data-action="close">取消</button><button type="button" class="hdp-primary" data-action="apply">应用</button></div>' +
    '</div>';
  hdpPrepareCardSlotModal(modal);
  document.body.appendChild(modal);
  var urlInput = modal.querySelector('#hdp-bg-card-url');
  var themeInput = modal.querySelector('#hdp-bg-card-theme');
  var errorEl = modal.querySelector('#hdp-bg-card-error');
  var previewEl = modal.querySelector('#hdp-bg-card-preview');
  var updateBgPreview = function(rawVal) {
    if (!previewEl) return;
    var trimmed = String(rawVal || '').trim();
    if (!trimmed) {
      previewEl.innerHTML = '<span>输入图片地址后在此实时预览</span>';
      if (errorEl) errorEl.textContent = '';
      return;
    }
    var safe = hdpSafeSlotImageUrl(trimmed);
    if (!safe) {
      previewEl.innerHTML = '<span>地址格式不支持预览</span>';
      if (errorEl) errorEl.textContent = '背景图片地址无效，请使用 HTTP(S)、/local/ 或相对路径';
      return;
    }
    if (errorEl) errorEl.textContent = '';
    previewEl.innerHTML = '';
    var img = document.createElement('img');
    img.alt = '背景预览';
    img.onerror = function() {
      if (previewEl) previewEl.innerHTML = '<span>图片加载失败，请检查路径是否正确</span>';
    };
    img.src = safe;
    previewEl.appendChild(img);
  };
  if (urlInput) {
    urlInput.value = current;
    urlInput.addEventListener('input', function() { updateBgPreview(urlInput.value); });
    updateBgPreview(current);
  }
  if (themeInput) themeInput.checked = currentTheme;
  var close = hdpBindCardSlotModal(modal, urlInput);
  modal.addEventListener('click', function(e) {
    var control = hdpClosestCardSlotModalAction(e, modal);
    var action = control && control.getAttribute('data-action');
    var eventPath = e && typeof e.composedPath === 'function' ? e.composedPath() : [];
    if (e.target === modal || eventPath[0] === modal || action === 'close') { close(); return; }
    if (action === 'clear') {
      hdpCommitCardSlotBackground(slotId, '', false);
      if (typeof hdpShowToast === 'function') hdpShowToast('背景已清除，保存后生效', 'info');
      close();
      return;
    }
    if (action === 'apply') {
      var val = urlInput ? urlInput.value : '';
      var ok = hdpCommitCardSlotBackground(slotId, val, themeInput ? themeInput.checked : false);
      if (!ok) {
        if (errorEl) errorEl.textContent = '背景图片地址无效，请使用 HTTP(S)、/local/ 或相对路径';
        return;
      }
      if (typeof hdpShowToast === 'function') hdpShowToast('卡片背景已暂存，保存后生效', 'success');
      close();
    }
  });
};

window.hdpEditCardSlotYAML = function(slotId) {
  var slot = hdpEnsureCardSlot(slotId);
  hdpOpenSlotEditor(slotId, slot.yaml || '');
};

function hdpOpenSlotEditor(slotId, yaml) {
  hdpDismissExistingCardSlotModals();
  var modal = document.createElement('div');
  modal.id = 'hdp-slot-editor-modal';
  modal.className = 'hdp-slot-editor-modal';
  if (typeof hdpApplyThemeVarsToOverlay === 'function') hdpApplyThemeVarsToOverlay(modal);
  var friendlyTitle = hdpGetSlotFriendlyLabel(slotId);
  var titleLabel = friendlyTitle && friendlyTitle !== slotId ? (friendlyTitle + ' (' + slotId + ')') : slotId;
  var hass = typeof hdpFindHass === 'function' ? hdpFindHass() : null;
  var states = hass && hass.states || {};
  var entityInsertOptions = Object.keys(states).sort().slice(0, 200).map(function(eId) {
    var fn = String(states[eId] && states[eId].attributes && states[eId].attributes.friendly_name || eId);
    return '<option value="' + hdpEscapeSlotText(eId) + '">' + hdpEscapeSlotText(fn + ' (' + eId + ')') + '</option>';
  }).join('');
  modal.innerHTML =
    '<style>' + hdpSlotEditorOverlayCSS() + '</style>' +
    '<div class="hdp-slot-editor-dialog" role="dialog" aria-modal="true">' +
      '<div class="hdp-slot-editor-head"><div><div class="hdp-slot-editor-title">编辑卡片：' + hdpEscapeSlotText(titleLabel) + '</div><div class="hdp-slot-editor-error" id="hdp-slot-editor-error"></div></div><button type="button" data-action="close" aria-label="关闭">×</button></div>' +
      '<div class="hdp-slot-template-bar" aria-label="卡片模板">' +
        '<button type="button" data-template="entity-control">控制卡</button>' +
        '<button type="button" data-template="metric-soft">数据卡</button>' +
        '<button type="button" data-template="status-list">状态列表</button>' +
        '<button type="button" data-template="blank">空白</button>' +
        (entityInsertOptions ? '<select id="hdp-slot-insert-entity" aria-label="插入实体 ID" style="min-height:36px;padding:6px 10px;border:1px solid var(--hdp-border);border-radius:999px;background:var(--hdp-control-bg,var(--hdp-card-bg));color:var(--hdp-text);font:inherit;font-size:12px;max-width:240px;"><option value="">+ 插入实体 ID…</option>' + entityInsertOptions + '</select>' : '') +
      '</div>' +
      '<div class="hdp-slot-editor-body"><textarea id="hdp-slot-yaml" name="hdp_slot_yaml" spellcheck="false"></textarea><div class="hdp-slot-editor-preview" id="hdp-slot-preview"></div></div>' +
      '<div class="hdp-slot-editor-actions"><button type="button" data-action="clear">清除自定义</button><span style="font-size:12px;color:var(--hdp-text-secondary);">Tab 缩进 · Ctrl/⌘+S 暂存</span><button type="button" data-action="preview">预览</button><button type="button" class="hdp-primary" data-action="save">保存到草稿</button></div>' +
    '</div>';
  hdpPrepareCardSlotModal(modal);
  document.body.appendChild(modal);
  var textarea = modal.querySelector('#hdp-slot-yaml');
  textarea.value = yaml || hdpGetSlotTemplate('entity-control', slotId);
  var previewTimer = null;
  var close = hdpBindCardSlotModal(modal, textarea, function() {
    clearTimeout(previewTimer);
    previewTimer = null;
  });
  var schedulePreview = function() {
    clearTimeout(previewTimer);
    previewTimer = setTimeout(function() {
      previewTimer = null;
      hdpPreviewSlotYaml(textarea.value, modal);
    }, 180);
  };
  textarea.addEventListener('input', schedulePreview);
  if (typeof textarea.addEventListener === 'function') {
    textarea.addEventListener('keydown', function(e) {
      if (e.key === 'Tab') {
        e.preventDefault();
        var s = textarea.selectionStart || 0;
        var end = textarea.selectionEnd || 0;
        textarea.value = textarea.value.slice(0, s) + '  ' + textarea.value.slice(end);
        textarea.selectionStart = textarea.selectionEnd = s + 2;
        schedulePreview();
      } else if ((e.ctrlKey || e.metaKey) && String(e.key || '').toLowerCase() === 's') {
        e.preventDefault();
        var saveBtn = modal.querySelector('[data-action="save"]');
        if (saveBtn && !saveBtn.disabled && saveBtn.click) saveBtn.click();
      }
    });
  }
  var insertSelect = modal.querySelector('#hdp-slot-insert-entity');
  if (insertSelect && typeof insertSelect.addEventListener === 'function') {
    insertSelect.addEventListener('change', function() {
      var val = insertSelect.value;
      if (!val) return;
      var s = textarea.selectionStart != null ? textarea.selectionStart : textarea.value.length;
      var end = textarea.selectionEnd != null ? textarea.selectionEnd : s;
      textarea.value = textarea.value.slice(0, s) + val + textarea.value.slice(end);
      textarea.selectionStart = textarea.selectionEnd = s + val.length;
      insertSelect.value = '';
      textarea.focus();
      schedulePreview();
    });
  }
  modal.addEventListener('click', function(e) {
    var target = (e && typeof e.composedPath === 'function' && e.composedPath()[0]) || e.target;
    var action = target && target.getAttribute && target.getAttribute('data-action');
    var template = target && target.getAttribute && target.getAttribute('data-template');
    if (target === modal || action === 'close') close();
    if (template) {
      textarea.value = hdpGetSlotTemplate(template, slotId);
      hdpPreviewSlotYaml(textarea.value, modal);
      textarea.focus();
    }
    if (action === 'preview') hdpPreviewSlotYaml(textarea.value, modal);
    if (action === 'clear') {
      hdpPushCardLayoutHistory(hdpSnapshotCardLayout());
      hdpEnsureCardSlot(slotId).yaml = '';
      hdpMarkCardDraftDirty();
      close();
    }
    if (action === 'save') {
      if (!hdpPreviewSlotYaml(textarea.value, modal)) return;
      hdpPushCardLayoutHistory(hdpSnapshotCardLayout());
      hdpEnsureCardSlot(slotId).yaml = textarea.value;
      hdpMarkCardDraftDirty();
      if (typeof hdpShowToast === 'function') hdpShowToast('自定义卡片已暂存，保存后生效', 'success');
      close();
    }
  });
  hdpPreviewSlotYaml(textarea.value, modal);
}

function hdpSlotEditorOverlayCSS() {
  return '#hdp-slot-editor-modal .hdp-slot-editor-dialog{width:min(1200px,calc(100vw - 36px))!important;overflow:hidden!important}' +
    '#hdp-slot-editor-modal .hdp-slot-template-bar{display:flex;flex-wrap:wrap;gap:8px}' +
    '#hdp-slot-editor-modal .hdp-slot-template-bar button{appearance:none;min-height:36px;padding:7px 12px;border:1px solid var(--hdp-border,var(--divider-color,rgba(127,127,127,.24)));border-radius:999px;background:var(--hdp-control-bg,var(--hdp-card-bg,var(--ha-card-background,var(--card-background-color,#fff))));color:var(--hdp-text,var(--primary-text-color,#1f2937));font:inherit;font-size:12px;font-weight:800;cursor:pointer}' +
    '#hdp-slot-editor-modal .hdp-slot-template-bar button:hover{border-color:var(--hdp-primary,var(--primary-color,#03a9f4));color:var(--hdp-primary,var(--primary-color,#03a9f4));background:var(--hdp-control-bg-hover,var(--hdp-primary-light,rgba(3,169,244,.12)))}' +
    '#hdp-slot-editor-modal .hdp-slot-editor-body{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:12px!important;height:min(66dvh,720px);min-height:460px;overflow:hidden}' +
    '#hdp-slot-editor-modal #hdp-slot-yaml{box-sizing:border-box;width:100%;height:100%;min-width:0;min-height:0;resize:none;overflow:auto;padding:14px;border:1px solid var(--hdp-border,var(--divider-color,rgba(127,127,127,.24)));border-radius:12px;background:var(--hdp-surface-card,var(--hdp-card-bg,var(--ha-card-background,var(--card-background-color,#fff))));color:var(--hdp-text,var(--primary-text-color,#1f2937));caret-color:var(--hdp-primary,var(--primary-color,#03a9f4));font:13px/1.55 ui-monospace,SFMono-Regular,Consolas,monospace;tab-size:2}' +
    '#hdp-slot-editor-modal .hdp-slot-editor-preview{box-sizing:border-box;width:100%;height:100%;min-width:0;min-height:0;overflow:auto;padding:14px;border:1px dashed var(--hdp-border,var(--divider-color,rgba(127,127,127,.24)));border-radius:12px;background:var(--hdp-surface-muted,var(--hdp-card-bg,var(--ha-card-background,var(--card-background-color,#fff))));color:var(--hdp-text,var(--primary-text-color,#1f2937))}' +
    '@media(max-width:800px){#hdp-slot-editor-modal .hdp-slot-editor-dialog{overflow:auto!important}#hdp-slot-editor-modal .hdp-slot-editor-body{grid-template-columns:minmax(0,1fr)!important;height:auto;min-height:0;overflow:visible}#hdp-slot-editor-modal #hdp-slot-yaml,#hdp-slot-editor-modal .hdp-slot-editor-preview{height:42dvh;min-height:320px}}';
}

function hdpPreviewSlotYaml(yaml, scope) {
  var root = scope && scope.querySelector ? scope : document;
  var err = root.querySelector('#hdp-slot-editor-error');
  var preview = root.querySelector('#hdp-slot-preview');
  var save = root.querySelector('[data-action="save"]');
  var parsed = hdpParseSafeHtmlProYaml(yaml);
  if (!parsed.ok) {
    if (err) {
      err.textContent = parsed.error;
      err.setAttribute('data-state', 'error');
    }
    if (preview) {
      preview.textContent = '';
      preview.setAttribute('data-state', 'error');
    }
    if (save) save.disabled = true;
    return false;
  }
  if (err) {
    err.textContent = '预览正常';
    err.setAttribute('data-state', 'ok');
  }
  if (preview) {
    preview.innerHTML = '<div class="bp-html-card">' + hdpSanitizeSlotHTML(parsed.content) + '</div>';
    preview.setAttribute('data-state', 'ok');
  }
  if (save) save.disabled = false;
  return true;
}

function hdpParseSafeHtmlProYaml(yaml) {
  var text = String(yaml || '').replace(/\\r\\n?/g, '\\n');
  var lines = text.split('\\n');
  var significant = [];
  for (var lineIndex = 0; lineIndex < lines.length; lineIndex++) {
    var trimmedLine = lines[lineIndex].trim();
    if (!trimmedLine || trimmedLine.charAt(0) === '#') continue;
    var leading = lines[lineIndex].match(/^\\s*/);
    significant.push({ index: lineIndex, indent: leading ? leading[0].length : 0 });
  }
  if (!significant.length) return { ok: false, error: '仅支持 type: custom:html-pro-card' };

  var rootIndent = significant.reduce(function(minimum, entry) {
    return Math.min(minimum, entry.indent);
  }, significant[0].indent);
  var fieldStart = 0;
  var fieldEnd = lines.length;
  var fieldIndent = rootIndent;
  var cardEntry = null;
  for (var entryIndex = 0; entryIndex < significant.length; entryIndex++) {
    var entry = significant[entryIndex];
    if (entry.indent === rootIndent && /^card:\\s*(?:#.*)?$/.test(lines[entry.index].trim())) {
      cardEntry = entry;
      break;
    }
  }
  if (cardEntry) {
    fieldStart = cardEntry.index + 1;
    fieldIndent = Infinity;
    for (var childIndex = 0; childIndex < significant.length; childIndex++) {
      var child = significant[childIndex];
      if (child.index < fieldStart) continue;
      if (child.indent <= cardEntry.indent) {
        fieldEnd = child.index;
        break;
      }
      fieldIndent = Math.min(fieldIndent, child.indent);
    }
  }
  if (!isFinite(fieldIndent)) return { ok: false, error: '仅支持 type: custom:html-pro-card' };

  var hasSupportedType = false;
  for (var typeIndex = fieldStart; typeIndex < fieldEnd; typeIndex++) {
    var typeIndentMatch = lines[typeIndex].match(/^\\s*/);
    var typeIndent = typeIndentMatch ? typeIndentMatch[0].length : 0;
    if (typeIndent !== fieldIndent || !/^type:/.test(lines[typeIndex].trim())) continue;
    hasSupportedType = /^type:\\s*['"]?custom:html-pro-card['"]?\\s*(?:#.*)?$/.test(lines[typeIndex].trim());
    break;
  }
  if (!hasSupportedType) return { ok: false, error: '仅支持 type: custom:html-pro-card' };
  var unsafeLine = hdpFindUnsafeSlotLine(text);
  if (unsafeLine) return { ok: false, error: '第 ' + unsafeLine + ' 行包含禁止内容：自定义 JS、on* 事件或 javascript URL' };
  var contentLine = -1;
  var contentIndent = -1;
  var folded = false;
  for (var i = fieldStart; i < fieldEnd; i++) {
    var match = lines[i].match(/^(\\s*)content:\\s*([|>])[+-]?\\s*(?:#.*)?$/);
    if (!match || match[1].length !== fieldIndent) continue;
    contentLine = i;
    contentIndent = match[1].length;
    folded = match[2] === '>';
    break;
  }
  if (contentLine < 0) return { ok: false, error: '需要 content: | 多行内容' };

  var blockIndent = -1;
  var blockLines = [];
  for (var j = contentLine + 1; j < lines.length; j++) {
    var line = lines[j];
    if (!line.trim()) {
      blockLines.push('');
      continue;
    }
    var indentMatch = line.match(/^\\s*/);
    var indent = indentMatch ? indentMatch[0].length : 0;
    if (indent <= contentIndent) break;
    if (blockIndent < 0) blockIndent = indent;
    if (indent < blockIndent) break;
    blockLines.push(line.substring(blockIndent));
  }
  var content = folded
    ? blockLines.join(' ').replace(/\\s+/g, ' ').trim()
    : blockLines.join('\\n');
  if (!content.trim()) return { ok: false, error: '需要 content: | 多行内容' };
  return { ok: true, content: content };
}

function hdpFindUnsafeSlotLine(text) {
  var lines = String(text || '').split('\\n');
  for (var i = 0; i < lines.length; i++) {
    if (/<\\s*script\\b|\\son[a-z]+\\s*=|javascript\\s*:/i.test(lines[i])) return i + 1;
  }
  return 0;
}

function hdpGetSlotTemplate(template, slotId) {
  var title = String(slotId || 'custom.card').replace(/^home\\./, '').replace(/[_.-]+/g, ' ');
  var entityBinding = '';
  if (String(slotId || '').indexOf('entity.domain.') === 0) entityBinding = '$entity$';
  else if (String(slotId || '').indexOf('entity.') === 0) entityBinding = String(slotId).slice('entity.'.length);
  var entityAttrs = entityBinding
    ? ' data-entity="' + hdpEscapeSlotText(entityBinding) + '" data-action="toggle"'
    : ' data-view="home"';
  var entityLabel = entityBinding === '$entity$' ? '$name$' : title;
  var templates = {
    'entity-control': [
      'type: custom:html-pro-card',
      'content: |',
      '  <div class="hdp-custom-control"' + entityAttrs + '>',
      '    <strong>' + hdpEscapeSlotText(entityLabel) + '</strong>',
      '    <span>点击切换设备</span>',
      '  </div>'
    ],
    'metric-soft': [
      'type: custom:html-pro-card',
      'content: |',
      '  <section class="hdp-custom-metric" data-view="home" style="padding:16px;border-radius:18px;background:rgba(255,255,255,.78)">',
      '    <small>今日数据</small>',
      '    <strong style="display:block;font-size:30px;margin-top:8px">24.6°C</strong>',
      '    <span style="color:#16a34a">+2.4% 更舒适</span>',
      '  </section>'
    ],
    'status-list': [
      'type: custom:html-pro-card',
      'content: |',
      '  <div class="hdp-custom-list">',
      '    <button type="button"' + entityAttrs + '>' + hdpEscapeSlotText(entityLabel) + '</button>',
      '  </div>'
    ],
    'blank': [
      'type: custom:html-pro-card',
      'content: |',
      '  <div data-view="home">',
      '    自定义卡片',
      '  </div>'
    ]
  };
  return (templates[template] || templates['entity-control']).join('\\n');
}

function hdpSanitizeSlotHTML(html) {
  return String(html || '')
    .replace(/<!--[\\s\\S]*?-->/g, '')
    .replace(/<\\s*(script|iframe|object|embed|form)\\b[\\s\\S]*?<\\s*\\/\\s*\\1\\s*>/gi, '')
    .replace(/<\\s*style\\b[^>]*>([\\s\\S]*?)<\\s*\\/\\s*style\\s*>/gi, function(_, css) {
      return '<style>' + hdpScopeSlotCSS(String(css)) + '</style>';
    })
    .replace(/<[^>]+>/g, function(tag) { return hdpSanitizeSlotTag(tag); });
}

function hdpSanitizeSlotTag(tag) {
  var match = String(tag || '').match(/^<\\s*(\\/)?\\s*([a-zA-Z][a-zA-Z0-9-]*)\\b([^>]*)>$/);
  if (!match) return hdpEscapeSlotText(tag);
  var closing = !!match[1];
  var rawName = match[2];
  var name = rawName.toLowerCase();
  var allowedTags = {
    a:1, article:1, aside:1, b:1, br:1, button:1, canvas:1, circle:1, code:1,
    dd:1, details:1, div:1, dl:1, dt:1, em:1, footer:1, h1:1, h2:1, h3:1,
    h4:1, h5:1, h6:1, 'ha-icon':1, 'ha-state-icon':1, header:1, hr:1, i:1,
    img:1, input:1, li:1, line:1, main:1, nav:1, ol:1, p:1, path:1, polygon:1,
    polyline:1, rect:1, section:1, select:1, small:1, span:1, 'state-badge':1, strong:1,
    style:1, sub:1, summary:1, sup:1, svg:1, ul:1, option:1
  };
  if (!allowedTags[name]) return hdpEscapeSlotText(tag);
  if (closing) return '</' + name + '>';
  if (name === 'style') return '<style>';
  var attrs = hdpSanitizeSlotAttributes(match[3] || '');
  if (name === 'input' && !/(?:^| )type="(?:range|text|date|time|datetime-local)"(?= |$)/i.test(attrs)) return hdpEscapeSlotText(tag);
  return '<' + name + (attrs ? ' ' + attrs : '') + '>';
}

function hdpSanitizeSlotAttributes(rawAttrs) {
  var attrs = [];
  var seenAttrs = {};
  var allowedAttrs = {
    alt:1, class:1, cx:1, cy:1, d:1, disabled:1, fill:1, height:1, href:1, icon:1, id:1, name:1,
    max:1, min:1, r:1, role:1, rx:1, ry:1, src:1, step:1, stroke:1, 'stroke-linecap':1,
    'stroke-linejoin':1, 'stroke-width':1, style:1, tabindex:1, title:1, type:1, value:1, viewbox:1,
    width:1, x:1, x1:1, x2:1, y:1, y1:1, y2:1, selected:1
  };
  var pattern = /([:@a-zA-Z_][:@a-zA-Z0-9_.-]*)(?:\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s"'=<>\`]+)))?/g;
  var match;
  while ((match = pattern.exec(String(rawAttrs || ''))) !== null) {
    var rawName = match[1];
    var name = rawName.toLowerCase();
    if (name.indexOf('on') === 0) continue;
    if (!allowedAttrs[name] && name.indexOf('data-') !== 0 && name.indexOf('aria-') !== 0) continue;
    if (seenAttrs[name]) continue;
    seenAttrs[name] = true;
    var value = match[3] != null ? match[3] : match[4] != null ? match[4] : match[5] || '';
    var safeValue = hdpSanitizeSlotAttributeValue(name, value);
    if (safeValue == null) continue;
    attrs.push(rawName + '="' + safeValue + '"');
  }
  return attrs.join(' ');
}

function hdpSanitizeSlotAttributeValue(name, value) {
  if (name === 'tabindex') {
    var normalizedTabIndex = String(value || '').trim();
    return normalizedTabIndex === '0' || normalizedTabIndex === '-1' ? normalizedTabIndex : null;
  }
  if (name === 'href' || name === 'src') {
    var url = String(value || '').trim();
    if (/[\\u0000-\\u001f\\u007f\\\\]/.test(url)) return null;
    var schemeProbe = url.replace(/[\\u0000-\\u0020]/g, '');
    var scheme = schemeProbe.match(/^([a-z][a-z0-9+.-]*):/i);
    if (name === 'href' && scheme && !/^https?$/i.test(scheme[1])) return null;
    if (scheme && !/^https?$/i.test(scheme[1]) && !/^data$/i.test(scheme[1])) return null;
    if (scheme && /^data$/i.test(scheme[1]) && !/^data:image\\//i.test(schemeProbe)) return null;
    return hdpEscapeSlotAttribute(url);
  }
  if (name === 'style') return hdpSanitizeSlotStyle(value);
  return hdpEscapeSlotAttribute(value);
}

function hdpSanitizeSlotStyle(value) {
  return String(value || '').split(';').map(function(declaration) {
    var separator = declaration.indexOf(':');
    if (separator === -1) return '';
    var property = declaration.slice(0, separator).trim();
    var rawValue = declaration.slice(separator + 1).trim();
    if (!/^(?:--)?[a-zA-Z][a-zA-Z0-9-]*$/.test(property)) return '';
    if (/javascript\\s*:|expression\\s*\\(|behavior\\s*:|@import|url\\s*\\(/i.test(rawValue)) return '';
    return rawValue ? property + ': ' + hdpEscapeSlotAttribute(rawValue) : '';
  }).filter(Boolean).join('; ');
}

function hdpStripSlotCSSResources(css) {
  return String(css || '')
    .replace(/@font-face\\s*\\{[^{}]*\\}/gi, '')
    .replace(/(^|[;{])\\s*[^;{}]*:\\s*[^;{}]*(?:url|(?:-webkit-)?image-set)\\s*\\([^;{}]*\\)[^;{}]*;?/gi, '$1');
}

function hdpNamespaceSlotCSSAnimations(css, prefix) {
  var names = {};
  var renamed = String(css || '').replace(/@(-webkit-)?keyframes\\s+([_a-zA-Z][_a-zA-Z0-9-]*)/g, function(_, vendor, name) {
    var scopedName = prefix + '-' + name;
    names[name] = scopedName;
    return '@' + (vendor || '') + 'keyframes ' + scopedName;
  });
  if (!Object.keys(names).length) return renamed;
  return renamed.replace(/(^|[;{])(\\s*(?:-webkit-)?animation(?:-name)?\\s*:\\s*)([^;{}]+)/gi, function(_, boundary, property, value) {
    var scopedValue = String(value).replace(/(^|[^_a-zA-Z0-9-])([_a-zA-Z][_a-zA-Z0-9-]*)(?=$|[^_a-zA-Z0-9-])/g, function(_, tokenBoundary, token) {
      return tokenBoundary + (names[token] || token);
    });
    return boundary + property + scopedValue;
  });
}

function hdpExtractSlotCSSKeyframes(css) {
  var blocks = [];
  var pattern = /@(?:-webkit-)?keyframes\\s+[_a-zA-Z][_a-zA-Z0-9-]*\\s*\\{/gi;
  var output = '';
  var cursor = 0;
  var match;
  while ((match = pattern.exec(css)) !== null) {
    var openBrace = pattern.lastIndex - 1;
    var depth = 1;
    var quote = '';
    var end = -1;
    for (var index = openBrace + 1; index < css.length; index++) {
      var char = css[index];
      var next = css[index + 1];
      if (quote) {
        if (char === '\\\\') index += 1;
        else if (char === quote) quote = '';
        continue;
      }
      if (char === '"' || char === "'") {
        quote = char;
        continue;
      }
      if (char === '/' && next === '*') {
        var commentEnd = css.indexOf('*/', index + 2);
        index = commentEnd === -1 ? css.length : commentEnd + 1;
        continue;
      }
      if (char === '{') depth += 1;
      if (char === '}') depth -= 1;
      if (depth === 0) {
        end = index;
        break;
      }
    }
    if (end === -1) break;
    output += css.slice(cursor, match.index);
    blocks.push(css.slice(match.index, end + 1));
    cursor = end + 1;
    pattern.lastIndex = cursor;
  }
  return { css: output + css.slice(cursor), blocks: blocks };
}

function hdpRestoreSlotCSSKeyframes(css, blocks) {
  return blocks.length ? css + ' ' + blocks.join(' ') : css;
}

function hdpScopeSlotCSS(css) {
  var cleaned = hdpStripSlotCSSResources(css)
    .replace(/@import[^;]+;?/gi, '')
    .replace(/javascript\\s*:/gi, '')
    .replace(/expression\\s*\\(/gi, '')
    .replace(/behavior\\s*:/gi, '')
    .replace(/<\\/?style/gi, '');
  var extracted = hdpExtractSlotCSSKeyframes(hdpNamespaceSlotCSSAnimations(cleaned, 'hdp-preview'));
  var scopedCSS = extracted.css.replace(/(^|[{}])\\s*([^@{}\\s][^{}]*)\\{/g, function(_, prefix, selectors) {
    var scoped = String(selectors).split(',').map(function(selector) {
      selector = selector.trim();
      if (!selector) return '';
      if (selector.indexOf('#hdp-slot-preview ') === 0) return selector;
      if (selector.indexOf('.bp-html-card') === 0) return '#hdp-slot-preview ' + selector;
      if (/^:host\\b/.test(selector)) return '#hdp-slot-preview ' + selector.replace(/^:host\\b/, '.bp-html-card');
      return '#hdp-slot-preview .bp-html-card ' + selector;
    }).filter(Boolean).join(', ');
    return prefix + ' ' + scoped + ' {';
  });
  return hdpRestoreSlotCSSKeyframes(scopedCSS, extracted.blocks);
}

function hdpEscapeSlotText(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, function(ch) {
    return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
  });
}

function hdpEscapeSlotAttribute(value) {
  return String(value == null ? '' : value).replace(/&(?!(?:amp|lt|gt|quot|#39);)|[<>"']/g, function(ch) {
    return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
  });
}

function hdpSafeSlotImageUrl(value) {
  var text = String(value || '').trim();
  if (!text) return '';
  var normalized = text.replace(/[\\r\\n)"'\\\\]/g, '');
  if (/(^|\\/)\\.\\.(\\/|$)/.test(normalized)) return '';
  if (/^data:/i.test(normalized) && !/^data:image\\//i.test(normalized)) return '';
  if (/^[a-z][a-z0-9+.-]*:/i.test(normalized) && !/^(https?:|data:image\\/)/i.test(normalized)) return '';
  return normalized;
}

function hdpClearCardSlotImageTheme(card) {
  if (!card) return;
  card.classList.remove('hdp-card-slot--theme-ready');
  card.removeAttribute('data-theme-sampled');
  card.style.removeProperty('--hdp-slot-primary');
  card.style.removeProperty('--hdp-slot-primary-light');
  card.style.removeProperty('--hdp-primary');
  card.style.removeProperty('--hdp-primary-light');
}

function hdpApplyCardSlotImageThemes(scope) {
  var root = scope && scope.matches && scope.matches('.hdp-card-slot--theme-image') ? scope : null;
  var cards = root
    ? [root]
    : Array.prototype.slice.call(hdpCardQueryAll('.hdp-card-slot--theme-image'));
  cards.forEach(function(card) {
    var raw = card.style.getPropertyValue('--hdp-slot-bg-image') || '';
    var url = raw.replace(/^url\\((.*)\\)$/i, '$1').replace(/^["']|["']$/g, '').trim();
    url = hdpSafeSlotImageUrl(url);
    if (!url || card.getAttribute('data-theme-sampled') === url) return;
    card.setAttribute('data-theme-sampled', url);
    var img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = function() {
      if (card.getAttribute('data-theme-sampled') !== url) return;
      try {
        var canvas = document.createElement('canvas');
        var size = 48;
        canvas.width = size;
        canvas.height = size;
        var ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, size, size);
        var data = ctx.getImageData(0, 0, size, size).data;
        var r = 0, g = 0, b = 0, count = 0;
        for (var i = 0; i < data.length; i += 16) {
          var alpha = data[i + 3];
          if (alpha < 32) continue;
          var pr = data[i], pg = data[i + 1], pb = data[i + 2];
          var max = Math.max(pr, pg, pb);
          var min = Math.min(pr, pg, pb);
          if (max < 36 || min > 236) continue;
          r += pr; g += pg; b += pb; count += 1;
        }
        if (!count) return;
        r = Math.round(r / count);
        g = Math.round(g / count);
        b = Math.round(b / count);
        var primary = 'rgb(' + r + ' ' + g + ' ' + b + ')';
        var primaryLight = 'rgba(' + r + ',' + g + ',' + b + ',0.16)';
        card.style.setProperty('--hdp-slot-primary', primary);
        card.style.setProperty('--hdp-slot-primary-light', primaryLight);
        card.style.setProperty('--hdp-primary', primary);
        card.style.setProperty('--hdp-primary-light', primaryLight);
        card.classList.add('hdp-card-slot--theme-ready');
      } catch(e) {
        if (card.getAttribute('data-theme-sampled') === url) card.removeAttribute('data-theme-sampled');
      }
    };
    img.onerror = function() {
      if (card.getAttribute('data-theme-sampled') === url) card.removeAttribute('data-theme-sampled');
    };
    img.src = url;
  });
}

window.hdpSaveCardEdits = function() {
  if (typeof window.hdpCommitSettings === 'function') {
    window.hdpCommitSettings();
    return;
  }
  try {
    localStorage.setItem('hdp_config', JSON.stringify(hdpGetCardEditDraft()));
    localStorage.setItem('hdp_config_pending_sync', 'true');
    localStorage.setItem('hdp_config_local_override_at', String(Date.now()));
  } catch(e) {}
  location.reload();
};

window.hdpCancelCardEdits = function() {
  var doCancel = function() {
    if (typeof window.hdpCancelSettings === 'function') {
      window.hdpCancelSettings();
    } else {
      window.hdpCardEditDraft = undefined;
    }
    location.reload();
  };
  var root = hdpCardRoot();
  var isDirty = Boolean(
    (root && root.getAttribute && root.getAttribute('data-card-dirty') === 'true') ||
    (hdpCardLayoutHistory && hdpCardLayoutHistory.undo && hdpCardLayoutHistory.undo.length > 0) ||
    window.hdpSettingsDirty
  );
  if (root && !isDirty) {
    if (typeof window.hdpToggleCardEditMode === 'function') window.hdpToggleCardEditMode(false);
    return;
  }
  if (isDirty && typeof window.hdpOpenDialog === 'function') {
    window.hdpOpenDialog({
      title: '放弃未保存的布局修改？',
      message: '当前卡片布局有未保存的改动，取消后将恢复为上次保存的状态。',
      confirmText: '放弃修改',
      cancelText: '继续编辑',
      danger: true,
      onConfirm: doCancel
    });
    return;
  }
  doCancel();
};

window.hdpRefreshFreeformHome = function(preferredView) {
  if (typeof document.getElementById !== 'function') return;
  var root = hdpCardRoot();
  var canvas = hdpGetActiveCanvas(root, preferredView);
  if (!hdpIsHomeViewVisible(canvas)) return;
  if (hdpIsMobileViewport()) {
    hdpActiveFreeformBreakpoint = null;
    canvas.style.removeProperty('--hdp-freeform-canvas-height');
    canvas.style.removeProperty('--hdp-freeform-tablet-canvas-height');
    if (root) hdpSyncCardLayoutToolbar(root);
    return;
  }
  if (hdpEnsureViewLayout(hdpGetCanvasViewId(canvas)).mode === 'freeform') {
    hdpActivateFreeformLayout(canvas);
  }
  if (root) hdpSyncCardLayoutToolbar(root);
};

function hdpInitCardSlotRuntime() {
  hdpApplyCardSlotImageThemes();
  if (typeof document.getElementById !== 'function') return;
  var root = hdpCardRoot();
  var canvas = hdpGetActiveCanvas(root);
  if (hdpIsHomeViewVisible(canvas)) hdpActivateFreeformLayout(canvas);
  if (root) hdpSyncCardLayoutToolbar(root);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', hdpInitCardSlotRuntime);
} else {
  hdpInitCardSlotRuntime();
}
if (window.addEventListener) {
  var hdpFreeformResizeTimer = null;
  window.addEventListener('resize', function() {
    clearTimeout(hdpFreeformResizeTimer);
    hdpFreeformResizeTimer = setTimeout(function() {
      window.hdpRefreshFreeformHome();
    }, 80);
  });
}
hdpInitCardSlotEditorActions();
`;
}

/**
 * Lightweight read-only runtime for non-admin users (when card editing UI is hidden).
 * Preserves freeform responsive scaling and card image accent sampling without
 * exposing any editing controls or mutation handlers.
 */
export function generateCardSlotRuntimeJS(): string {
  return `
(function() {
  function hdpCardRoot(hint) {
    if (typeof window.hdpGetRoot === 'function') {
      var r = window.hdpGetRoot(hint);
      if (r) return r;
    }
    return typeof document !== 'undefined' && document.getElementById ? document.getElementById('hdp-root') : null;
  }

  function hdpCardQueryAll(selector) {
    var root = hdpCardRoot();
    if (root && root.querySelectorAll) {
      var found = root.querySelectorAll(selector);
      if (found && found.length) return found;
    }
    return typeof document !== 'undefined' && document.querySelectorAll ? document.querySelectorAll(selector) : [];
  }

  function hdpSafeSlotImageUrl(value) {
    var text = String(value || '').trim();
    if (!text) return '';
    var normalized = text.replace(/[\\r\\n)"'\\\\]/g, '');
    if (/(^|\\/)\\.\\.(\\/|$)/.test(normalized)) return '';
    if (/^data:/i.test(normalized) && !/^data:image\\//i.test(normalized)) return '';
    if (/^[a-z][a-z0-9+.-]*:/i.test(normalized) && !/^(https?:|data:image\\/)/i.test(normalized)) return '';
    return normalized;
  }

  function hdpApplyCardSlotImageThemes() {
    var cards = Array.prototype.slice.call(hdpCardQueryAll('.hdp-card-slot--theme-image'));
    cards.forEach(function(card) {
      var raw = card.style.getPropertyValue('--hdp-slot-bg-image') || '';
      var url = hdpSafeSlotImageUrl(raw.replace(/^url\\((.*)\\)$/i, '$1').replace(/^["']|["']$/g, '').trim());
      if (!url || card.getAttribute('data-theme-sampled') === url) return;
      card.setAttribute('data-theme-sampled', url);
      var img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = function() {
        if (card.getAttribute('data-theme-sampled') !== url) return;
        try {
          var canvas = document.createElement('canvas');
          var size = 48;
          canvas.width = size;
          canvas.height = size;
          var ctx = canvas.getContext('2d', { willReadFrequently: true });
          if (!ctx) return;
          ctx.drawImage(img, 0, 0, size, size);
          var data = ctx.getImageData(0, 0, size, size).data;
          var r = 0, g = 0, b = 0, count = 0;
          for (var i = 0; i < data.length; i += 16) {
            if (data[i + 3] < 32) continue;
            var pr = data[i], pg = data[i + 1], pb = data[i + 2];
            if (Math.max(pr, pg, pb) < 36 || Math.min(pr, pg, pb) > 236) continue;
            r += pr; g += pg; b += pb; count += 1;
          }
          if (!count) return;
          r = Math.round(r / count); g = Math.round(g / count); b = Math.round(b / count);
          var primary = 'rgb(' + r + ' ' + g + ' ' + b + ')';
          var primaryLight = 'rgba(' + r + ',' + g + ',' + b + ',0.16)';
          card.style.setProperty('--hdp-slot-primary', primary);
          card.style.setProperty('--hdp-slot-primary-light', primaryLight);
          card.style.setProperty('--hdp-primary', primary);
          card.style.setProperty('--hdp-primary-light', primaryLight);
          card.classList.add('hdp-card-slot--theme-ready');
        } catch(e) {
          if (card.getAttribute('data-theme-sampled') === url) card.removeAttribute('data-theme-sampled');
        }
      };
      img.onerror = function() {
        if (card.getAttribute('data-theme-sampled') === url) card.removeAttribute('data-theme-sampled');
      };
      img.src = url;
    });
  }

  function hdpIsHomeViewVisible(home) {
    if (!home) return false;
    var view = home.closest ? home.closest('.hdp-view') : null;
    if (view && view.style && view.style.display === 'none') return false;
    var width = home.clientWidth || (home.getBoundingClientRect ? home.getBoundingClientRect().width : 0);
    return !view || width > 0;
  }

  function hdpScaleReadOnlyFreeform(preferredView) {
    var root = hdpCardRoot();
    var scope = preferredView && preferredView.querySelectorAll ? preferredView : root;
    if (!scope || !scope.querySelectorAll) return;
    var canvases = Array.prototype.slice.call(scope.querySelectorAll('[data-hdp-layout-mode="freeform"]'));
    canvases.forEach(function(home) {
      if (!hdpIsHomeViewVisible(home)) return;
      if (window.innerWidth <= 639) {
        home.style.removeProperty('--hdp-freeform-canvas-height');
        home.style.removeProperty('--hdp-freeform-tablet-canvas-height');
        return;
      }
      var bp = window.innerWidth <= 1023 ? 'tablet' : 'desktop';
      var authoredAttr = bp === 'tablet' ? 'data-hdp-authored-tablet-width' : 'data-hdp-authored-width';
      var authoredWidth = Number(home.getAttribute(authoredAttr) || 0);
      var currentWidth = Math.max(150, Math.round(home.clientWidth || (home.getBoundingClientRect ? home.getBoundingClientRect().width : 0) || 1200));
      var prefix = bp === 'tablet' ? '--hdp-ff-tablet-' : '--hdp-ff-';
      var wrappers = Array.prototype.slice.call(home.children || []).filter(function(child) {
        return child.classList && child.classList.contains('hdp-bento');
      });
      var bottom = 0;
      wrappers.forEach(function(wrapper) {
        if (!wrapper._hdpBaseFreeform) wrapper._hdpBaseFreeform = {};
        if (!wrapper._hdpBaseFreeform[bp]) {
          var bx = parseFloat(wrapper.style.getPropertyValue(prefix + 'x'));
          var by = parseFloat(wrapper.style.getPropertyValue(prefix + 'y'));
          var bw = parseFloat(wrapper.style.getPropertyValue(prefix + 'width'));
          var bh = parseFloat(wrapper.style.getPropertyValue(prefix + 'height'));
          if (isFinite(bx) && isFinite(by) && isFinite(bw) && isFinite(bh)) {
            wrapper._hdpBaseFreeform[bp] = { x: bx, y: by, width: bw, height: bh };
          }
        }
        var base = wrapper._hdpBaseFreeform[bp];
        if (!base) return;
        var scale = authoredWidth >= 320 && currentWidth < authoredWidth - 24 ? (currentWidth / authoredWidth) : 1;
        var w = Math.max(150, Math.min(currentWidth, Math.round(base.width * scale)));
        var x = Math.max(0, Math.min(currentWidth - w, Math.round(base.x * scale)));
        var y = Math.max(0, Math.round(base.y));
        var h = Math.max(96, Math.round(base.height));
        wrapper.style.setProperty(prefix + 'x', x + 'px');
        wrapper.style.setProperty(prefix + 'y', y + 'px');
        wrapper.style.setProperty(prefix + 'width', w + 'px');
        wrapper.style.setProperty(prefix + 'height', h + 'px');
        bottom = Math.max(bottom, y + h);
      });
      if (bottom > 0) {
        var prop = bp === 'tablet' ? '--hdp-freeform-tablet-canvas-height' : '--hdp-freeform-canvas-height';
        home.style.setProperty(prop, Math.max(320, Math.ceil(bottom + 12)) + 'px');
      }
    });
  }

  window.hdpRefreshFreeformHome = hdpScaleReadOnlyFreeform;

  function initReadOnlyRuntime() {
    hdpApplyCardSlotImageThemes();
    hdpScaleReadOnlyFreeform();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initReadOnlyRuntime);
  } else {
    initReadOnlyRuntime();
  }
  if (window.addEventListener) {
    var timer = null;
    window.addEventListener('resize', function() {
      clearTimeout(timer);
      timer = setTimeout(hdpScaleReadOnlyFreeform, 80);
    });
  }
})();
`;
}
