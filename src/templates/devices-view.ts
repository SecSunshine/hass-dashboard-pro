/**
 * Template: Devices View (v4.0)
 *
 * Shows all home entities grouped by domain.
 * Serves as the "All Devices" section in the monolithic layout card.
 *
 * Layout:
 *   1. Domain summary chips — horizontal scroll row
 *   2. Per-domain sections — each with header, count badge, entity grid
 *
 * html-card-pro conventions:
 *   - All colors via HA theme tokens (--hdp-*)
 *   - No inline styles for colors
 *   - Hover: translateY(-2px), transition: all 0.2s ease
 */

import type { Hass, EntityInfo, StrategyConfig } from '../types';
import { DOMAIN_GROUPS } from '../types';
import type { ResolvedTokens } from '../utils/visual-config';
import { bentoWrap, resolveCardSize } from '../utils/bento-layout';
import { isEntityOn, formatState, isToggleableDomain } from '../utils/area-entities';
import { buildDomainCard, getDomainCardCSS } from './entity-cards';
import { getDomainIconSVG, getEntityIconSVG } from '../utils/domain-icons';
import { collectVisibleEntities, getDashboardFilters } from '../utils/dashboard-model';
import { escapeAttribute, escapeHTML } from '../utils/html';
import { cardSkinClass, sanitizeCardSkin } from '../utils/card-skin';
import { resolveSlottedCard, resolveSlottedCardWithFallback, sortSlottedCards, type SlottedCard } from '../utils/card-slots';

// ─── Main Export ────────────────────────────────────────────────────────────

export const LAZY_ENTITY_BATCH_SIZE = 60;

export interface DevicesViewOptions {
  /** When true, emit closed domain headers with empty lazy grids instead of eager entity cards. */
  lazy?: boolean;
  /** Number of entity cards to render per batch during lazy hydration. */
  batchSize?: number;
}

export interface LazyCardsBatchResult {
  html: string;
  rendered: number;
  remaining: number;
  total: number;
}

export function buildLoadMoreButtonHTML(remaining: number, scope: 'devices' | 'area', domain: string, areaId = ''): string {
  if (remaining <= 0) return '';
  return `<div class="hdp-lazy-more-wrap" data-lazy-more-wrap="true"><button type="button" class="hdp-lazy-more-btn" data-lazy-load-more="true" data-lazy-scope="${scope}" data-lazy-domain="${escapeAttribute(domain)}"${areaId ? ` data-lazy-area-id="${escapeAttribute(areaId)}"` : ''}>加载更多（剩余 ${remaining} 项）</button></div>`;
}

/**
 * Build the "All Devices" HTML content (for embedding in the layout card).
 * Returns raw HTML string without outer <style> token block (layout card provides tokens).
 */
export function buildDevicesHTML(hass: Hass, config: StrategyConfig, tokens?: ResolvedTokens, options?: DevicesViewOptions): string {
  const lazy = Boolean(options?.lazy);
  const allEntities: EntityInfo[] = collectVisibleEntities(hass, getDashboardFilters(config));

  // Group by domain
  const domainMap = new Map<string, EntityInfo[]>();
  for (const e of allEntities) {
    if (!domainMap.has(e.domain)) domainMap.set(e.domain, []);
    domainMap.get(e.domain)!.push(e);
  }
  for (const entities of domainMap.values()) sortEntitiesForDisplay(entities);

  // Sort: controllable first, then sensors
  const priority = ['light', 'switch', 'climate', 'cover', 'fan', 'lock', 'media_player', 'vacuum', 'camera', 'sensor', 'binary_sensor', 'button'];
  const sorted = Array.from(domainMap.entries()).sort((a, b) => {
    const activeDiff = b[1].filter(e => isEntityOn(e.state, e.domain)).length - a[1].filter(e => isEntityOn(e.state, e.domain)).length;
    if (activeDiff !== 0) return activeDiff;
    const ai = priority.indexOf(a[0]);
    const bi = priority.indexOf(b[0]);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });

  // Summary chips (horizontal scroll row)
  const chipsHTML = sorted.map(([domain, entities]) => {
    const label = DOMAIN_GROUPS[domain]?.label || '其他设备';
    const activeCount = entities.filter(e => isEntityOn(e.state, e.domain)).length;
    const safeDomain = escapeAttribute(domain);
    return `<button type="button" class="dv-chip" data-domain="${safeDomain}" data-action="scroll-domain">
      <span class="dv-chip-label">${escapeHTML(label)}</span>
      <span class="dv-chip-count">${activeCount}/${entities.length}</span>
    </button>`;
  }).join('');

  // Domain sections
  const skin = sanitizeCardSkin(tokens?.card_style);
  const cs = tokens?.card_sizes;
  const slottedSections: SlottedCard[] = sorted.map(([domain, entities], index) => {
    const sectionHTML = buildDomainSection(domain, entities, skin, hass, config, false, lazy);
    const defaultSize = domain === 'media_player' || entities.length > 4 ? 'wide' : 'md';
    return resolveSlottedCard(
      config,
      `device.domain.${domain}`,
      sectionHTML,
      resolveCardSize(`device_domain_${domain}`, defaultSize, cs),
      index + 1,
    );
  });
  const chipsSlot = resolveSlottedCard(
    config,
    'devices.chips',
    `<div class="dv-chips">${chipsHTML}</div>`,
    resolveCardSize('devices_chips', 'wide', cs),
    0,
  );
  const orderedBlocks = sortSlottedCards(slottedSections.length > 0 ? [chipsSlot, ...slottedSections] : [chipsSlot]);
  const hasVisibleSections = slottedSections.some(section => !section.hidden);
  const blocksHTML = orderedBlocks
    .map(block => bentoWrap(block.html, block.size, block.gridSpan, block.slotId, block.freeform))
    .join('');
  const emptyFallbackHTML = hasVisibleSections
    ? ''
    : bentoWrap('<div class="dv-empty">暂无设备</div>', resolveCardSize('devices_empty', 'wide', cs));

  const totalAll = allEntities.length;
  const totalActive = allEntities.filter(e => isEntityOn(e.state, e.domain)).length;
  const totalUnavailable = allEntities.filter(e => isUnavailable(e.state)).length;
  const uniqueAreas = Array.from(new Set(allEntities.map(e => e.area_name).filter(Boolean))).sort((a, b) => a.localeCompare(b));
  const areaSelectHTML = uniqueAreas.length > 1
    ? `<select class="dv-area-select" data-device-area-filter="true" aria-label="按区域筛选">
        <option value="">全部区域</option>
        ${uniqueAreas.map(area => `<option value="${escapeAttribute(area)}">${escapeHTML(area)}</option>`).join('')}
      </select>`
    : '';

  const toolbarHTML = allEntities.length > 0
    ? `<div class="dv-toolbar">
        <input type="search" class="dv-search-input" data-device-search="true" placeholder="搜索设备名称、实体 ID 或区域... (Esc 清空)" aria-label="搜索设备" />
        ${areaSelectHTML}
        <div class="dv-filter-group" role="group" aria-label="设备状态筛选">
          <button type="button" class="dv-filter-btn dv-filter-btn--active" data-device-filter="all" aria-pressed="true">全部 (${totalAll})</button>
          <button type="button" class="dv-filter-btn" data-device-filter="active" aria-pressed="false">运行中 (${totalActive})</button>
          <button type="button" class="dv-filter-btn" data-device-filter="unavailable" aria-pressed="false">不可用 (${totalUnavailable})</button>
        </div>
        <button type="button" class="dv-filter-btn dv-expand-btn" data-device-expand-all="false" aria-pressed="false">全部展开</button>
      </div>`
    : '';

  return `
<style>
  .dv-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-bottom: 14px;
  }
  .dv-search-input {
    flex: 1 1 220px;
    min-width: 0;
    min-height: 38px;
    padding: 0 14px;
    border-radius: var(--hdp-radius-pill, 20px);
    border: 1px solid var(--hdp-border);
    background: var(--hdp-surface-card, var(--hdp-card-bg));
    color: var(--hdp-text);
    font: inherit;
    font-size: 13px;
    transition: border-color 0.16s ease, box-shadow 0.16s ease;
  }
  .dv-search-input:focus-visible,
  .dv-area-select:focus-visible {
    outline: none;
    border-color: var(--hdp-primary);
    box-shadow: 0 0 0 3px var(--hdp-primary-light);
  }
  .dv-area-select {
    min-height: 38px;
    padding: 0 12px;
    border-radius: var(--hdp-radius-pill, 20px);
    border: 1px solid var(--hdp-border);
    background: var(--hdp-surface-card, var(--hdp-card-bg));
    color: var(--hdp-text);
    font: inherit;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    max-width: 170px;
  }
  .dv-filter-group {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 3px;
    border-radius: var(--hdp-radius-pill, 20px);
    border: 1px solid var(--hdp-border);
    background: var(--hdp-surface-muted, var(--hdp-divider));
    flex-wrap: wrap;
  }
  .dv-filter-btn {
    appearance: none;
    min-height: 32px;
    padding: 0 12px;
    border-radius: var(--hdp-radius-pill, 20px);
    border: 1px solid transparent;
    background: transparent;
    color: var(--hdp-text-secondary);
    font: inherit;
    font-size: 12px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    cursor: pointer;
    transition: all 0.16s ease;
  }
  .dv-expand-btn {
    min-height: 38px;
    border-color: var(--hdp-border);
    background: var(--hdp-surface-card, var(--hdp-card-bg));
  }
  .dv-filter-btn:hover {
    color: var(--hdp-primary);
  }
  .dv-expand-btn:hover {
    border-color: var(--hdp-primary);
    background: var(--hdp-control-bg-hover, var(--hdp-primary-light));
  }
  .dv-filter-btn--active {
    background: var(--hdp-primary);
    border-color: var(--hdp-primary);
    color: var(--hdp-text-inverse, #fff);
    box-shadow: 0 2px 6px color-mix(in srgb, var(--hdp-primary) 30%, transparent);
  }
  .dv-filter-btn--active:hover {
    color: var(--hdp-text-inverse, #fff);
  }
  .dv-filter-empty {
    display: none;
    text-align: center;
    padding: 36px 16px;
    color: var(--hdp-text-secondary);
    font-size: 13px;
  }
  .dv-filter-reset-btn {
    appearance: none;
    margin-top: 12px;
    min-height: 34px;
    padding: 0 14px;
    border-radius: var(--hdp-radius-pill, 20px);
    border: 1px solid var(--hdp-primary);
    background: var(--hdp-primary-light);
    color: var(--hdp-primary);
    font: inherit;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }
  .dv-filter-reset-btn:hover {
    background: var(--hdp-primary);
    color: var(--hdp-text-inverse, #fff);
  }
  .dv-chips {
    display: flex;
    align-items: center;
    gap: 8px;
    overflow-x: auto;
    overflow-y: hidden;
    padding: 0 2px 8px;
    margin-bottom: 16px;
    scrollbar-width: thin;
    scrollbar-color: color-mix(in srgb, var(--hdp-text-muted) 42%, transparent) transparent;
    scroll-snap-type: x proximity;
    overscroll-behavior-inline: contain;
    touch-action: pan-x;
  }
  .dv-chips::-webkit-scrollbar { height: 6px; }
  .dv-chips::-webkit-scrollbar-track { background: transparent; }
  .dv-chips::-webkit-scrollbar-thumb {
    border-radius: var(--hdp-radius-pill, 20px);
    background: color-mix(in srgb, var(--hdp-text-muted) 42%, transparent);
  }
  .dv-chip {
    display: flex;
    align-items: center;
    gap: 6px;
    flex: 0 0 auto;
    min-width: max-content;
    max-width: none;
    padding: 6px 14px;
    border-radius: var(--hdp-radius-pill, 20px);
    background: var(--hdp-surface-card, var(--hdp-card-bg));
    border: 1px solid var(--hdp-border);
    appearance: none;
    font: inherit;
    font-size: 13px;
    color: var(--hdp-text);
    cursor: pointer;
    white-space: nowrap;
    transition: all 0.2s ease;
    min-height: 44px;
    scroll-snap-align: start;
  }
  .dv-chip:hover {
    transform: translateY(-2px);
    border-color: var(--hdp-primary);
    background: var(--hdp-surface-raised, var(--hdp-card-bg));
  }
  .dv-chip--active {
    border-color: var(--hdp-primary);
    background: var(--hdp-primary-light);
    color: var(--hdp-primary);
  }
  .dv-chip-label {
    font-weight: 600;
    flex: 0 0 auto;
    overflow: visible;
    text-overflow: clip;
  }
  .dv-chip-count {
    flex: 0 0 auto;
    font-size: 11px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    padding: 2px 7px;
    border-radius: var(--hdp-radius-pill, 20px);
    background: var(--hdp-primary-light, rgba(79,110,247,0.1));
    color: var(--hdp-primary);
  }
  .dv-section {
    margin-bottom: 0;
    min-width: 0;
    padding: 8px;
    box-sizing: border-box;
    border: 1px solid var(--hdp-border);
    border-radius: var(--hdp-radius);
    background: color-mix(in srgb, var(--hdp-card-bg) 88%, transparent);
  }
  .dv-section[open] {
    background: color-mix(in srgb, var(--hdp-card-bg) 96%, var(--hdp-primary) 4%);
  }
  .dv-section > summary {
    list-style: none;
    cursor: pointer;
    user-select: none;
  }
  .dv-section > summary::-webkit-details-marker { display: none; }
  .dv-section-hdr {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    padding: 6px 8px;
    border-radius: var(--hdp-radius-sm, 8px);
    transition: background 0.16s ease;
  }
  .dv-section-hdr:hover {
    background: var(--hdp-surface-muted, var(--hdp-divider));
  }
  .dv-section[open] .dv-section-hdr { margin-bottom: 10px; }
  .dv-section-chevron {
    width: 28px;
    height: 28px;
    margin-left: auto;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
    border-radius: var(--hdp-radius-sm, 8px);
    color: var(--hdp-text-secondary);
    background: var(--hdp-control-bg, var(--hdp-card-bg));
    transition: transform .2s ease;
  }
  .dv-section[open] .dv-section-chevron { transform: rotate(180deg); }
  .dv-section-icon {
    width: 28px; height: 28px;
    border-radius: var(--hdp-radius-sm, 8px);
    display: flex; align-items: center; justify-content: center;
  }
  .dv-section-icon svg { width: 15px; height: 15px; }
  .dv-section-label {
    font: inherit;
    font-size: 14px;
    font-weight: 700;
    color: var(--hdp-text);
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .dv-section-cnt {
    font: inherit;
    font-size: 10px;
    font-weight: 700;
    padding: 2px 8px;
    border-radius: var(--hdp-radius-pill, 20px);
    background: var(--hdp-primary-light, rgba(79,110,247,0.1));
    color: var(--hdp-primary);
  }
  .dv-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr));
    align-items: start;
    gap: var(--hdp-card-gap, 12px);
    min-width: 0;
  }
  .dv-grid > .hdp-card-slot {
    height: auto;
    overflow: visible;
    padding: 2px;
  }
  .dv-grid > .hdp-card-slot[data-card-slot^="entity.media_player."] {
    grid-column: span 2;
    min-width: 0;
  }
  @media (max-width: 640px) {
    .dv-grid { grid-template-columns: minmax(0, 1fr); }
    .dv-grid > .hdp-card-slot[data-card-slot^="entity.media_player."] { grid-column: span 1; }
  }
  .dv-empty {
    text-align: center;
    padding: 60px 20px;
    color: var(--hdp-text-secondary);
    font: inherit;
    font-size: 14px;
  }
  .hdp-lazy-more-wrap {
    grid-column: 1 / -1;
    display: flex;
    justify-content: center;
    padding: 8px 0 4px;
  }
  .hdp-lazy-more-btn {
    appearance: none;
    min-height: 36px;
    padding: 0 18px;
    border-radius: var(--hdp-radius-pill, 20px);
    border: 1px solid var(--hdp-border);
    background: var(--hdp-surface-card, var(--hdp-card-bg));
    color: var(--hdp-text);
    font: inherit;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: border-color 0.16s ease, color 0.16s ease, background 0.16s ease;
  }
  .hdp-lazy-more-btn:hover {
    border-color: var(--hdp-primary);
    color: var(--hdp-primary);
    background: var(--hdp-primary-light);
  }
  .hdp-area-lazy-placeholder {
    grid-column: 1 / -1;
    text-align: center;
    padding: 36px 16px;
    color: var(--hdp-text-secondary);
    font-size: 13px;
  }
  ${getDeviceEntityCardCSS()}
</style>
<style data-hdp-style="domain-cards">
  ${getDomainCardCSS()}
</style>
${toolbarHTML}
${blocksHTML}
${emptyFallbackHTML}
<div class="dv-filter-empty" data-device-filter-empty><div>没有匹配的设备，请尝试调整搜索词或筛选条件</div><button type="button" class="dv-filter-reset-btn" data-device-reset-filters="true">重置筛选</button></div>`;
}

/**
 * Generate devices view JavaScript for the main script block.
 * Includes hdpScrollToDomain for domain chip navigation and live search/filter controls.
 */
export function generateDevicesJS(): string {
  return `
window.hdpScrollToDomain = function(domain) {
  var targetDomain = String(domain || '');
  var byId = typeof window.hdpById === 'function' ? window.hdpById : function(id) { return document.getElementById ? document.getElementById(id) : null; };
  var el = byId('dv-domain-' + targetDomain);
  if (!el && targetDomain.indexOf('.') > -1) {
    el = byId('dv-domain-' + targetDomain.split('.')[0]);
  }
  if (el) {
    var devView = el.closest ? el.closest('.hdp-view') : null;
    if (devView && devView.querySelectorAll) {
      var chips = devView.querySelectorAll('.dv-chip[data-domain]');
      for (var c = 0; c < chips.length; c++) {
        chips[c].classList.toggle('dv-chip--active', chips[c].getAttribute('data-domain') === targetDomain);
      }
    }
    var wrapper = el.closest ? el.closest('.hdp-bento') : null;
    if (wrapper && wrapper.style && wrapper.style.display === 'none') {
      var search = devView && devView.querySelector ? devView.querySelector('[data-device-search]') : null;
      if (search) search.value = '';
      var areaSel = devView && devView.querySelector ? devView.querySelector('[data-device-area-filter]') : null;
      if (areaSel) areaSel.value = '';
      var allBtn = devView && devView.querySelector ? devView.querySelector('[data-device-filter="all"]') : null;
      if (allBtn && allBtn.click) allBtn.click();
    }
    if (String(el.tagName || '').toLowerCase() === 'details') {
      el.open = true;
      if (el.hasAttribute && el.hasAttribute('data-lazy-domain') && typeof window.hdpHydrateDeviceDomain === 'function') {
        window.hdpHydrateDeviceDomain(el, el.getAttribute('data-lazy-domain'));
      }
    }
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

window.hdpShowDeviceDomain = function(domain) {
  if (typeof window.hdpOpenDeviceDomainModal === 'function') {
    window.hdpOpenDeviceDomainModal(domain);
    return;
  }
  if (typeof window.hdpShowView === 'function') window.hdpShowView('devices');
  window.setTimeout(function() {
    if (typeof window.hdpScrollToDomain === 'function') window.hdpScrollToDomain(domain);
  }, 80);
};

(function() {
  if (typeof document === 'undefined' || window.hdpDevicesFilterInitialized) return;
  window.hdpDevicesFilterInitialized = true;

  function isSlotActive(slot) {
    var entityEl = slot.querySelector ? slot.querySelector('[data-entity]') : null;
    if (entityEl) {
      var explicit = entityEl.getAttribute('data-entity-active');
      if (explicit === 'true') return true;
      if (explicit === 'false') return false;
      if (entityEl.classList && (entityEl.classList.contains('dvc--on') || entityEl.classList.contains('ec--on'))) return true;
    }
    return !!(slot.querySelector && slot.querySelector('.dvc-dot--on, .ec-dot--on, .dc-fan-power--on'));
  }

  function isSlotUnavailable(slot) {
    var entityEl = slot.querySelector ? slot.querySelector('[data-entity]') : null;
    if (entityEl) {
      var explicit = entityEl.getAttribute('data-entity-unavailable');
      if (explicit === 'true') return true;
      if (explicit === 'false') return false;
    }
    var stateEl = slot.querySelector ? slot.querySelector('.dvc-state, .ec-state') : null;
    var text = stateEl ? String(stateEl.textContent || '') : '';
    return text.indexOf('不可用') !== -1 || text.indexOf('未知') !== -1 || text.indexOf('unavailable') !== -1 || text.indexOf('unknown') !== -1;
  }

  function matchesQuery(slot, query) {
    if (!query) return true;
    var entityEl = slot.querySelector ? slot.querySelector('[data-entity]') : null;
    var entityId = entityEl ? String(entityEl.getAttribute('data-entity') || '') : '';
    var text = (entityId + ' ' + String(slot.textContent || '')).toLowerCase();
    return text.indexOf(query) !== -1;
  }

  function matchesArea(slot, areaFilter) {
    if (!areaFilter) return true;
    var areaEl = slot.querySelector ? slot.querySelector('.dvc-area') : null;
    if (areaEl) return String(areaEl.textContent || '').trim() === areaFilter;
    var entityEl = slot.querySelector ? slot.querySelector('[data-entity]') : null;
    var attrArea = entityEl && entityEl.getAttribute ? entityEl.getAttribute('data-entity-area') : '';
    if (attrArea) return attrArea === areaFilter;
    return String(slot.textContent || '').indexOf(areaFilter) !== -1;
  }

  window.hdpApplyDeviceFilters = function(viewEl) {
    var scope = viewEl
      || (typeof window.hdpQuery === 'function' ? window.hdpQuery('.hdp-view[data-view="devices"]') : null)
      || (document.querySelector ? document.querySelector('.hdp-view[data-view="devices"]') : null);
    if (!scope || !scope.querySelectorAll) return;
    if (scope.querySelector && scope.querySelector('[data-lazy-domain]') && typeof window.hdpFilterLazyDevices === 'function') {
      window.hdpFilterLazyDevices(scope);
      return;
    }
    var searchInput = scope.querySelector('[data-device-search]');
    var query = searchInput ? String(searchInput.value || '').trim().toLowerCase() : '';
    var areaSelect = scope.querySelector('[data-device-area-filter]');
    var areaFilter = areaSelect ? String(areaSelect.value || '').trim() : '';
    var activeFilterBtn = scope.querySelector('[data-device-filter].dv-filter-btn--active');
    var mode = activeFilterBtn ? (activeFilterBtn.getAttribute('data-device-filter') || 'all') : 'all';
    var filtering = !!query || !!areaFilter || mode !== 'all';
    var sections = scope.querySelectorAll('.dv-section');
    var visibleSections = 0;

    for (var i = 0; i < sections.length; i++) {
      var section = sections[i];
      var slots = section.querySelectorAll('.dv-grid > .hdp-card-slot');
      var visibleCards = 0;
      for (var j = 0; j < slots.length; j++) {
        var slot = slots[j];
        var ok = matchesQuery(slot, query) && matchesArea(slot, areaFilter);
        if (ok && mode === 'active') ok = isSlotActive(slot);
        if (ok && mode === 'unavailable') ok = isSlotUnavailable(slot);
        slot.style.display = ok ? '' : 'none';
        if (ok) visibleCards += 1;
      }
      var wrapper = section.closest ? section.closest('.hdp-bento') : null;
      var container = wrapper || section;
      if (filtering) {
        container.style.display = visibleCards > 0 ? '' : 'none';
        if (visibleCards > 0) {
          section.open = true;
          visibleSections += 1;
        }
      } else {
        container.style.display = '';
        visibleSections += 1;
      }
    }
    var emptyEl = scope.querySelector('[data-device-filter-empty]');
    if (emptyEl) emptyEl.style.display = filtering && visibleSections === 0 ? 'block' : 'none';
  };

  window.hdpApplyAreaFilters = function(areaView) {
    if (!areaView || !areaView.querySelectorAll) return;
    if (areaView.querySelector && areaView.querySelector('[data-hdp-lazy-area]:not([data-lazy-hydrated="true"])') && typeof window.hdpHydrateAreaView === 'function') {
      window.hdpHydrateAreaView(areaView, areaView.getAttribute('data-view'));
    }
    if (areaView.querySelector && areaView.querySelector('[data-lazy-area-domain]') && typeof window.hdpFilterLazyArea === 'function') {
      window.hdpFilterLazyArea(areaView);
      return;
    }
    var input = areaView.querySelector('[data-area-search]');
    var query = input ? String(input.value || '').trim().toLowerCase() : '';
    var activeBtn = areaView.querySelector('[data-area-filter-active]');
    var onlyActive = !!(activeBtn && activeBtn.getAttribute('data-area-filter-active') === 'true');
    var filtering = !!query || onlyActive;
    var sections = areaView.querySelectorAll('.ds-section');
    if (sections.length) {
      var visibleTotal = 0;
      for (var i = 0; i < sections.length; i++) {
        var sec = sections[i];
        var slots = sec.querySelectorAll('.ds-grid > .hdp-card-slot');
        var visible = 0;
        for (var j = 0; j < slots.length; j++) {
          var ok = matchesQuery(slots[j], query) && (!onlyActive || isSlotActive(slots[j]));
          slots[j].style.display = ok ? '' : 'none';
          if (ok) visible += 1;
        }
        var wrapper = (sec.closest ? sec.closest('.hdp-bento') : null) || sec;
        wrapper.style.display = (!filtering || visible > 0) ? '' : 'none';
        if (filtering && visible > 0) sec.open = true;
        visibleTotal += visible;
      }
      var areaEmpty = areaView.querySelector('[data-area-search-empty]');
      if (!areaEmpty && filtering && visibleTotal === 0) {
        areaEmpty = document.createElement('div');
        areaEmpty.className = 'dv-filter-empty';
        areaEmpty.setAttribute('data-area-search-empty', 'true');
        areaEmpty.textContent = onlyActive ? '当前没有运行中的设备' : '没有找到匹配的设备';
        var content = areaView.querySelector('.hdp-area-content') || areaView;
        content.appendChild(areaEmpty);
      }
      if (areaEmpty) {
        areaEmpty.textContent = onlyActive && !query ? '当前没有运行中的设备' : '没有找到匹配的设备';
        areaEmpty.style.display = (filtering && visibleTotal === 0) ? 'block' : 'none';
      }
      return;
    }
    var flatSlots = areaView.querySelectorAll('.eg > .hdp-card-slot');
    for (var k = 0; k < flatSlots.length; k++) {
      var flatOk = matchesQuery(flatSlots[k], query) && (!onlyActive || isSlotActive(flatSlots[k]));
      flatSlots[k].style.display = flatOk ? '' : 'none';
    }
  };

  window.hdpApplyAreaSearch = function(input) {
    if (!input || !input.closest) return;
    window.hdpApplyAreaFilters(input.closest('.hdp-view'));
  };

  function hdpDeviceEventTarget(e) {
    if (e && typeof e.composedPath === 'function') {
      var path = e.composedPath();
      if (path && path.length) return path[0];
    }
    return e && e.target ? e.target : null;
  }

  document.addEventListener('input', function(e) {
    var target = hdpDeviceEventTarget(e);
    if (!target || !target.getAttribute) return;
    if (target.getAttribute('data-device-search') === 'true') {
      window.hdpApplyDeviceFilters(target.closest ? target.closest('.hdp-view') : null);
    } else if (target.getAttribute('data-area-search') === 'true') {
      window.hdpApplyAreaSearch(target);
    }
  }, true);

  document.addEventListener('change', function(e) {
    var target = hdpDeviceEventTarget(e);
    if (!target || !target.getAttribute) return;
    if (target.getAttribute('data-device-area-filter') === 'true') {
      window.hdpApplyDeviceFilters(target.closest ? target.closest('.hdp-view') : null);
    }
  }, true);

  document.addEventListener('keydown', function(e) {
    if (e.key !== 'Escape') return;
    var target = hdpDeviceEventTarget(e);
    if (!target || !target.getAttribute) return;
    if (target.getAttribute('data-device-search') === 'true' && target.value) {
      target.value = '';
      window.hdpApplyDeviceFilters(target.closest ? target.closest('.hdp-view') : null);
    } else if (target.getAttribute('data-area-search') === 'true' && target.value) {
      target.value = '';
      window.hdpApplyAreaSearch(target);
    }
  }, true);

  document.addEventListener('click', function(e) {
    var raw = hdpDeviceEventTarget(e);
    var loadMore = raw && raw.closest ? raw.closest('[data-lazy-load-more]') : null;
    if (loadMore) {
      if (typeof window.hdpLoadMoreLazyGrid === 'function') window.hdpLoadMoreLazyGrid(loadMore);
      return;
    }
    var target = raw && raw.closest ? raw.closest('[data-device-filter], [data-device-expand-all], [data-device-reset-filters], [data-area-filter-active], [data-area-expand-all]') : null;
    if (!target) return;
    var scope = target.closest ? target.closest('.hdp-view') : null;
    if (target.hasAttribute('data-device-reset-filters')) {
      if (scope) {
        var sInput = scope.querySelector('[data-device-search]');
        if (sInput) sInput.value = '';
        var aSel = scope.querySelector('[data-device-area-filter]');
        if (aSel) aSel.value = '';
        var btns = scope.querySelectorAll('[data-device-filter]');
        for (var r = 0; r < btns.length; r++) {
          var isAll = btns[r].getAttribute('data-device-filter') === 'all';
          btns[r].classList.toggle('dv-filter-btn--active', isAll);
          btns[r].setAttribute('aria-pressed', isAll ? 'true' : 'false');
        }
        window.hdpApplyDeviceFilters(scope);
      }
      return;
    }
    if (target.hasAttribute('data-area-filter-active')) {
      var nextOnly = target.getAttribute('data-area-filter-active') !== 'true';
      target.setAttribute('data-area-filter-active', nextOnly ? 'true' : 'false');
      target.setAttribute('aria-pressed', nextOnly ? 'true' : 'false');
      window.hdpApplyAreaFilters(scope);
      return;
    }
    if (target.hasAttribute('data-area-expand-all')) {
      var areaExp = target.getAttribute('data-area-expand-all') === 'true';
      var nextAreaExp = !areaExp;
      target.setAttribute('data-area-expand-all', nextAreaExp ? 'true' : 'false');
      target.setAttribute('aria-pressed', nextAreaExp ? 'true' : 'false');
      target.textContent = nextAreaExp ? '全部收起' : '全部展开';
      if (nextAreaExp && scope && scope.querySelector && scope.querySelector('[data-hdp-lazy-area]:not([data-lazy-hydrated="true"])') && typeof window.hdpHydrateAreaView === 'function') {
        window.hdpHydrateAreaView(scope, scope.getAttribute('data-view'));
      }
      var areaDetails = (scope || document).querySelectorAll('.ds-section');
      for (var ad = 0; ad < areaDetails.length; ad++) {
        areaDetails[ad].open = nextAreaExp;
        if (nextAreaExp && areaDetails[ad].hasAttribute && areaDetails[ad].hasAttribute('data-lazy-area-domain') && typeof window.hdpHydrateAreaDomain === 'function') {
          window.hdpHydrateAreaDomain(areaDetails[ad], areaDetails[ad].getAttribute('data-lazy-area-id'), areaDetails[ad].getAttribute('data-lazy-area-domain'));
        }
      }
      return;
    }
    if (target.hasAttribute('data-device-filter')) {
      var buttons = (scope || document).querySelectorAll('[data-device-filter]');
      for (var i = 0; i < buttons.length; i++) {
        var active = buttons[i] === target;
        buttons[i].classList.toggle('dv-filter-btn--active', active);
        buttons[i].setAttribute('aria-pressed', active ? 'true' : 'false');
      }
      window.hdpApplyDeviceFilters(scope);
      return;
    }
    if (target.hasAttribute('data-device-expand-all')) {
      var expanded = target.getAttribute('data-device-expand-all') === 'true';
      var nextExpanded = !expanded;
      target.setAttribute('data-device-expand-all', nextExpanded ? 'true' : 'false');
      target.setAttribute('aria-pressed', nextExpanded ? 'true' : 'false');
      target.textContent = nextExpanded ? '全部收起' : '全部展开';
      var details = (scope || document).querySelectorAll('.dv-section');
      for (var d = 0; d < details.length; d++) {
        details[d].open = nextExpanded;
        if (nextExpanded && details[d].hasAttribute && details[d].hasAttribute('data-lazy-domain') && typeof window.hdpHydrateDeviceDomain === 'function') {
          window.hdpHydrateDeviceDomain(details[d], details[d].getAttribute('data-lazy-domain'));
        }
      }
    }
  }, true);
})();`;
}

// ─── Domain Section ─────────────────────────────────────────────────────────

export function buildDeviceDomainCardsHTML(
  domain: string,
  entities: EntityInfo[],
  skin?: string,
  hass?: Hass,
  config?: StrategyConfig,
  offset = 0,
  limit = LAZY_ENTITY_BATCH_SIZE,
): LazyCardsBatchResult {
  const sortedEntities = [...entities];
  sortEntitiesForDisplay(sortedEntities);
  const slotted = sortSlottedCards(
    sortedEntities.map((e, index) => buildDeviceEntityCardSlot(e, skin, hass, config, index)),
  );
  const total = slotted.length;
  const safeOffset = Math.max(0, Math.min(total, offset));
  const safeLimit = limit > 0 ? limit : total;
  const slice = slotted.slice(safeOffset, safeOffset + safeLimit);
  const rendered = safeOffset + slice.length;
  const remaining = Math.max(0, total - rendered);
  return {
    html: `${slice.map(slot => slot.html).join('')}${buildLoadMoreButtonHTML(remaining, 'devices', domain)}`,
    rendered,
    remaining,
    total,
  };
}

function buildDomainSection(domain: string, entities: EntityInfo[], skin?: string, hass?: Hass, config?: StrategyConfig, expanded = false, lazy = false): string {
  const label = DOMAIN_GROUPS[domain]?.label || '其他设备';
  const activeCount = entities.filter(e => isEntityOn(e.state, e.domain)).length;
  const iconColor = getDomainColor(domain);

  const cardsHTML = lazy
    ? ''
    : sortSlottedCards(entities.map((e, index) => buildDeviceEntityCardSlot(e, skin, hass, config, index)))
      .map(slot => slot.html)
      .join('');

  const safeDomain = escapeAttribute(domain);
  const lazyAttrs = lazy
    ? ` data-lazy-domain="${safeDomain}" data-lazy-count="${entities.length}" data-lazy-rendered="0"`
    : '';

  return `<details class="dv-section" id="dv-domain-${safeDomain}"${lazyAttrs}${expanded ? ' open' : ''}>
    <summary class="dv-section-hdr">
      <span class="dv-section-icon" style="background: ${iconColor.bg}; color: ${iconColor.fg};">
        ${getDomainIconSVG(domain)}
      </span>
      <span class="dv-section-label">${escapeHTML(label)}</span>
      <span class="dv-section-cnt">${activeCount}/${entities.length}</span>
      <span class="dv-section-chevron" aria-hidden="true">⌄</span>
    </summary>
    <div class="dv-grid"${lazy ? ' data-lazy-grid="true"' : ''}>${cardsHTML}</div>
  </details>`;
}

function sortEntitiesForDisplay(entities: EntityInfo[]): void {
  entities.sort((a, b) => {
    const activeDiff = Number(isEntityOn(b.state, b.domain)) - Number(isEntityOn(a.state, a.domain));
    if (activeDiff !== 0) return activeDiff;
    const unavailableDiff = Number(isUnavailable(a.state)) - Number(isUnavailable(b.state));
    if (unavailableDiff !== 0) return unavailableDiff;
    return a.name.localeCompare(b.name);
  });
}

function isUnavailable(state: string): boolean {
  return state === 'unavailable' || state === 'unknown';
}

// ─── Entity Card CSS (shared) ───────────────────────────────────────────────

function getDeviceEntityCardCSS(): string {
  return `
  .dvc {
    background: var(--hdp-surface-card, var(--hdp-card-bg));
    border-radius: var(--hdp-radius);
    padding: var(--hdp-density-entity-padding, 14px);
    border: 1px solid var(--hdp-border);
    box-shadow: var(--hdp-shadow-card);
    transition: all 0.2s ease;
    position: relative;
    overflow: hidden;
    cursor: pointer;
    min-width: 0;
  }
  .dvc:hover {
    transform: translateY(-2px);
    box-shadow: var(--hdp-shadow-elevated);
  }
  .dvc:active {
    transform: scale(0.985);
  }
  .dvc[role="button"]:focus-visible {
    outline: 2px solid var(--hdp-primary);
    outline-offset: 2px;
  }
  .dvc--on {
    border-color: color-mix(in srgb, var(--hdp-primary) 48%, var(--hdp-border));
    background: color-mix(in srgb, var(--hdp-surface-card, var(--hdp-card-bg)) 94%, var(--hdp-primary) 6%);
  }
  .dvc-more-btn {
    appearance: none;
    flex: 0 0 auto;
    width: 26px;
    height: 26px;
    padding: 0;
    border-radius: 999px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--hdp-text-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    line-height: 1;
    cursor: pointer;
    opacity: 0.68;
    transition: opacity 0.16s ease, background 0.16s ease, color 0.16s ease;
  }
  .dvc:hover .dvc-more-btn,
  .dvc-more-btn:focus-visible { opacity: 1; }
  .dvc-more-btn:hover {
    background: var(--hdp-control-bg-hover, var(--hdp-primary-light));
    color: var(--hdp-primary);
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
    min-width: 72px;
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
    white-space: nowrap;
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
  .dvc-area {
    font: inherit;
    font-size: 11px;
    color: var(--hdp-text-muted);
    margin-top: 2px;
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .dvc-val {
    font: inherit;
    font-size: 17px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--hdp-primary);
    margin-left: auto;
    flex: 0 1 45%;
    min-width: 0;
    max-width: 45%;
    overflow-wrap: anywhere;
    text-align: right;
  }
  .dvc-toggle { flex-shrink: 0; }
  .dvc-tg {
    width: 44px; height: 24px;
    border-radius: 12px;
    display: flex; align-items: center;
    padding: 2px;
    transition: background 0.2s ease;
    cursor: pointer;
  }
  .dvc-tg--on { background: var(--hdp-primary); justify-content: flex-end; }
  .dvc-tg--off { background: color-mix(in srgb, var(--hdp-text-muted) 32%, transparent); border: 1px solid var(--hdp-border); justify-content: flex-start; }
  .dvc-tg-knob {
    width: 20px; height: 20px;
    border-radius: 50%;
    background: var(--hdp-surface-card, var(--hdp-card-bg));
    box-shadow: var(--hdp-shadow-card, 0 1px 3px color-mix(in srgb, var(--hdp-text, CanvasText) 15%, transparent));
  }
  .dvc-tg-knob--off { border: 1px solid var(--hdp-border); }`;
}

// ─── Entity Card ────────────────────────────────────────────────────────────

function buildDeviceEntityCardSlot(entity: EntityInfo, skin?: string, hass?: Hass, config?: StrategyConfig, defaultOrder = 0): SlottedCard {
  let generated = '';
  const slotContext = {
    entity: entity.entity_id,
    name: entity.name,
    state: formatDeviceState(entity, hass),
    area: entity.area_name,
    domain: entity.domain,
  };
  // Try domain-specific card first (climate, cover, lock, media_player, vacuum)
  if (hass) {
    const stateObj = hass.states[entity.entity_id];
    if (stateObj) {
      const domainCard = buildDomainCard(entity, stateObj, skin);
      if (domainCard) generated = domainCard;
    }
  }

  if (generated) {
    return resolveSlottedCardWithFallback(config || { type: 'custom:hass-dashboard-pro' }, `entity.${entity.entity_id}`, `entity.domain.${entity.domain}`, generated, 'md', defaultOrder, slotContext);
  }

  // Default card for light, switch, sensor, camera, etc.
  const active = isEntityOn(entity.state, entity.domain);
  const stateText = escapeHTML(formatDeviceState(entity, hass));
  const iconSVG = getEntityIconSVG(entity.domain, active);
  const toggleable = isToggleableDomain(entity.domain);
  const skinCls = cardSkinClass(skin);
  const cardCls = active ? `dvc dvc--on ${skinCls}` : `dvc ${skinCls}`;
  const entityId = escapeAttribute(entity.entity_id);
  const unavailable = entity.state === 'unavailable' || entity.state === 'unknown';
  const stateAttrs = `data-entity-active="${active ? 'true' : 'false'}" data-entity-unavailable="${unavailable ? 'true' : 'false'}" data-entity-area="${escapeAttribute(entity.area_name)}"`;
  const cardAttrs = toggleable
    ? `data-entity="${entityId}" data-action="toggle" role="button" tabindex="0" aria-pressed="${active ? 'true' : 'false'}" ${stateAttrs}`
    : `data-entity="${entityId}" data-action="more-info" role="button" tabindex="0" ${stateAttrs}`;

  const rightHTML = toggleable
    ? `<button type="button" class="dvc-more-btn" data-entity="${entityId}" data-action="more-info" aria-label="查看 ${escapeAttribute(entity.name)} 详情" title="查看详情">⋯</button>
      <div class="dvc-toggle">
        <div class="dvc-tg ${active ? 'dvc-tg--on' : 'dvc-tg--off'}">
          <div class="dvc-tg-knob ${active ? '' : 'dvc-tg-knob--off'}"></div>
        </div>
      </div>`
    : `<span class="dvc-val">${stateText}</span>`;

  generated = `<div class="${cardCls}" ${cardAttrs}>
    <div class="dvc-bar"></div>
    <div class="dvc-row">
      <div class="dvc-ico ${active ? 'dvc-ico--on' : 'dvc-ico--off'}">${iconSVG}</div>
      <div class="dvc-info">
        <div class="dvc-name">${escapeHTML(entity.name)}</div>
        <div class="dvc-state">
          <span class="dvc-dot ${active ? 'dvc-dot--on' : 'dvc-dot--off'}"></span>
          ${stateText}
        </div>
        <div class="dvc-area">${escapeHTML(entity.area_name)}</div>
      </div>
      ${rightHTML}
    </div>
  </div>`;
  return resolveSlottedCardWithFallback(config || { type: 'custom:hass-dashboard-pro' }, `entity.${entity.entity_id}`, `entity.domain.${entity.domain}`, generated, 'md', defaultOrder, slotContext);
}

// ─── Domain Color Map ───────────────────────────────────────────────────────

function formatDeviceState(entity: EntityInfo, hass?: Hass): string {
  const attrs = hass?.states[entity.entity_id]?.attributes;
  const deviceClass = entity.device_class ?? (attrs?.device_class as string | null) ?? null;
  return formatState(deviceClass === entity.device_class ? entity : { ...entity, device_class: deviceClass });
}

function getDomainColor(domain: string): { bg: string; fg: string } {
  const map: Record<string, { bg: string; fg: string }> = {
    light:        { bg: 'var(--hdp-warning-light, rgba(254,243,199,0.5))', fg: 'var(--hdp-warning, #D97706)' },
    switch:       { bg: 'rgba(124,110,247,0.1)', fg: 'var(--hdp-accent, #7C6EF7)' },
    climate:      { bg: 'var(--hdp-info-light, rgba(219,234,254,0.5))', fg: 'var(--hdp-info, #3B82F6)' },
    fan:          { bg: 'var(--hdp-success-light, rgba(236,253,245,0.5))', fg: 'var(--hdp-success, #16A34A)' },
    cover:        { bg: 'rgba(124,110,247,0.1)', fg: 'var(--hdp-accent, #7C6EF7)' },
    lock:         { bg: 'var(--hdp-danger-light, rgba(254,226,226,0.5))', fg: 'var(--hdp-danger, #EF4444)' },
    media_player: { bg: 'var(--hdp-info-light, rgba(219,234,254,0.5))', fg: 'var(--hdp-info, #3B82F6)' },
    vacuum:       { bg: 'var(--hdp-success-light, rgba(236,253,245,0.5))', fg: 'var(--hdp-success, #16A34A)' },
    camera:       { bg: 'var(--hdp-divider, color-mix(in srgb, var(--hdp-text, CanvasText) 6%, transparent))', fg: 'var(--hdp-text-muted)' },
    sensor:       { bg: 'var(--hdp-divider, color-mix(in srgb, var(--hdp-text, CanvasText) 6%, transparent))', fg: 'var(--hdp-text-muted)' },
    binary_sensor:{ bg: 'var(--hdp-divider, color-mix(in srgb, var(--hdp-text, CanvasText) 6%, transparent))', fg: 'var(--hdp-text-muted)' },
    button:       { bg: 'rgba(124,110,247,0.1)', fg: 'var(--hdp-accent, #7C6EF7)' },
  };
  return map[domain] || { bg: 'var(--hdp-divider, color-mix(in srgb, var(--hdp-text, CanvasText) 6%, transparent))', fg: 'var(--hdp-text-muted)' };
}
