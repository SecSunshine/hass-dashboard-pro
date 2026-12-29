/**
 * Lazy View & Domain Hydration Runtime
 *
 * Hydrates large `devices` domain drawers and non-initial `area` views on
 * demand using live Home Assistant state (`window.hdpFindHass()`) so that
 * large homes (1,000+ entities) stay well under 1 MB on initial load.
 */

import type { EntityInfo, Hass, StrategyConfig } from '../types';
import { buildAreaEntityMapFromModel, collectVisibleEntities, getDashboardFilters } from '../utils/dashboard-model';
import { isEntityOn } from '../utils/area-entities';
import { resolveTokens } from '../utils/visual-config';
import { sanitizeCardSkin } from '../utils/card-skin';
import {
  buildDeviceDomainCardsHTML,
  LAZY_ENTITY_BATCH_SIZE,
} from '../templates/devices-view';
import {
  buildAreaDomainCardsHTML,
  buildAreaDomainSectionsHTML,
} from '../templates/area-view';
import { findHdpRoot } from './dom-root';

interface LazyGridState {
  plan: EntityInfo[];
  rendered: number;
  scope: 'devices' | 'area';
  domain: string;
  areaId: string;
  areaName: string;
}

type LazyElement = Element & {
  __hdpLazyState?: LazyGridState;
  __hdpLazyConfigCache?: { raw: string; config: StrategyConfig };
  __hdpLazyToggleBound?: boolean;
};

interface HdpWindow extends Window {
  hdpFindHass?: () => Hass | null | undefined;
  hdpRefreshFreeformHome?: (view?: Element | null) => void;
  hdpEnsureSlotEditPanels?: (scope?: Element | null) => void;
  hdpGetSettingsDraft?: () => Record<string, unknown> | undefined;
}

function getHdpWindow(): HdpWindow | undefined {
  return typeof window !== 'undefined' ? (window as unknown as HdpWindow) : undefined;
}

function getRoot(hint?: Element | null): LazyElement | null {
  if (hint && hint.closest) {
    const scoped = hint.closest('#hdp-root');
    if (scoped) return scoped as LazyElement;
  }
  return findHdpRoot(hint) as LazyElement | null;
}

function resolveLiveHass(hint?: Element | null, explicitHass?: Hass | null): Hass | null {
  if (explicitHass && explicitHass.states) return explicitHass;
  const win = getHdpWindow();
  if (win && typeof win.hdpFindHass === 'function') {
    const found = win.hdpFindHass();
    if (found && found.states) return found;
  }
  const root = getRoot(hint);
  if (root) {
    const rootNode = root.getRootNode?.() as { host?: { hass?: Hass } } | undefined;
    if (rootNode?.host?.hass?.states) return rootNode.host.hass;
  }
  return null;
}

function resolveLazyConfig(hint?: Element | null, explicitConfig?: StrategyConfig | null): StrategyConfig {
  if (explicitConfig) return explicitConfig;
  const root = getRoot(hint);
  if (root) {
    const raw = root.getAttribute('data-hdp-lazy-config') || '';
    if (raw) {
      if (root.__hdpLazyConfigCache && root.__hdpLazyConfigCache.raw === raw) {
        return root.__hdpLazyConfigCache.config;
      }
      try {
        const parsed = JSON.parse(raw) as StrategyConfig;
        if (parsed && typeof parsed === 'object') {
          const normalized: StrategyConfig = {
            ...parsed,
            type: parsed.type || 'custom:hass-dashboard-pro',
          };
          root.__hdpLazyConfigCache = { raw, config: normalized };
          return normalized;
        }
      } catch (err) {
        console.warn('[HDP Lazy] Failed to parse lazy config:', err);
      }
    }
  }
  return { type: 'custom:hass-dashboard-pro' };
}

function maybeInjectEditPanels(container: Element | null, root: Element | null): void {
  if (!container || !root || !root.classList.contains('hdp-root--card-edit')) return;
  const win = getHdpWindow();
  if (win && typeof win.hdpEnsureSlotEditPanels === 'function') {
    win.hdpEnsureSlotEditPanels(container);
  }
}

function isUnavailable(state: string): boolean {
  return state === 'unavailable' || state === 'unknown';
}

function matchesEntityQuery(entity: EntityInfo, query: string): boolean {
  if (!query) return true;
  const haystack = `${entity.entity_id} ${entity.name} ${entity.area_name} ${entity.state}`.toLowerCase();
  return haystack.includes(query);
}

function getAllVisibleEntities(hass: Hass, config: StrategyConfig) {
  return collectVisibleEntities(hass, getDashboardFilters(config));
}

function getAreaEntities(hass: Hass, config: StrategyConfig, areaId: string): EntityInfo[] {
  return buildAreaEntityMapFromModel(getAllVisibleEntities(hass, config)).get(areaId) || [];
}

function renderGridBatch(
  grid: LazyElement,
  source: EntityInfo[] | LazyGridState,
  scope: 'devices' | 'area',
  domain: string,
  areaId: string,
  areaName: string,
  hass: Hass,
  config: StrategyConfig,
  offset: number,
  append: boolean,
  batchSize = LAZY_ENTITY_BATCH_SIZE,
): number {
  const tokens = resolveTokens(config, hass);
  const skin = sanitizeCardSkin(tokens.card_style);
  const batch = scope === 'devices'
    ? buildDeviceDomainCardsHTML(domain, source, skin, hass, config, offset, batchSize)
    : buildAreaDomainCardsHTML(domain, source, areaName, areaId, tokens, hass, config, offset, batchSize);

  if (append) {
    const oldMore = grid.querySelector('[data-lazy-more-wrap]');
    if (oldMore && oldMore.remove) oldMore.remove();
    grid.insertAdjacentHTML('beforeend', batch.html);
  } else {
    grid.innerHTML = batch.html;
  }
  grid.__hdpLazyState = {
    plan: batch.plan,
    rendered: batch.rendered,
    scope,
    domain,
    areaId,
    areaName,
  };
  const owner = grid.closest?.('details') || grid;
  owner.setAttribute('data-lazy-rendered', String(batch.rendered));
  maybeInjectEditPanels(grid, getRoot(grid));
  return batch.rendered;
}

export function hydrateDeviceDomain(
  sectionEl: Element | null,
  domain?: string | null,
  hassOverride?: Hass | null,
  configOverride?: StrategyConfig | null,
  batchSize = LAZY_ENTITY_BATCH_SIZE,
): number {
  if (!sectionEl) return 0;
  const sec = sectionEl as LazyElement;
  const resolvedDomain = domain || sec.getAttribute('data-lazy-domain') || '';
  if (!resolvedDomain) return 0;
  const grid = sec.querySelector('.dv-grid') as LazyElement | null;
  if (!grid) return 0;
  if (grid.__hdpLazyState && grid.__hdpLazyState.rendered > 0) {
    return grid.__hdpLazyState.rendered;
  }
  const hass = resolveLiveHass(sec, hassOverride);
  if (!hass) return 0;
  const config = resolveLazyConfig(sec, configOverride);
  const entities = getAllVisibleEntities(hass, config).filter(e => e.domain === resolvedDomain);
  return renderGridBatch(grid, entities, 'devices', resolvedDomain, '', '', hass, config, 0, false, batchSize);
}

export function hydrateAreaView(
  viewEl: Element | null,
  areaId?: string | null,
  hassOverride?: Hass | null,
  configOverride?: StrategyConfig | null,
  batchSize = LAZY_ENTITY_BATCH_SIZE,
): boolean {
  if (!viewEl) return false;
  const placeholder = viewEl.querySelector('[data-hdp-lazy-area]') as LazyElement | null;
  if (!placeholder || placeholder.getAttribute('data-lazy-hydrated') === 'true') return false;
  const resolvedAreaId = areaId || placeholder.getAttribute('data-hdp-lazy-area') || viewEl.getAttribute('data-view') || '';
  if (!resolvedAreaId) return false;
  const hass = resolveLiveHass(viewEl, hassOverride);
  if (!hass) return false;
  const config = resolveLazyConfig(viewEl, configOverride);
  const entities = getAreaEntities(hass, config, resolvedAreaId);
  const areaName = hass.areas[resolvedAreaId]?.name || resolvedAreaId;
  const tokens = resolveTokens(config, hass);
  const bodyHTML = buildAreaDomainSectionsHTML(areaName, entities, hass, tokens, resolvedAreaId, config, {
    lazyClosedDomains: true,
    batchSize,
  });
  const parent = placeholder.parentElement;
  if (!parent) return false;
  const temp = document.createElement('div');
  temp.innerHTML = bodyHTML;
  const fragment = document.createDocumentFragment();
  while (temp.firstChild) fragment.appendChild(temp.firstChild);
  parent.insertBefore(fragment, placeholder);
  placeholder.setAttribute('data-lazy-hydrated', 'true');
  placeholder.remove();
  maybeInjectEditPanels(parent, getRoot(viewEl));
  const win = getHdpWindow();
  if (win && typeof win.hdpRefreshFreeformHome === 'function') {
    win.hdpRefreshFreeformHome(viewEl);
  }
  return true;
}

export function hydrateAreaDomain(
  sectionEl: Element | null,
  areaId?: string | null,
  domain?: string | null,
  hassOverride?: Hass | null,
  configOverride?: StrategyConfig | null,
  batchSize = LAZY_ENTITY_BATCH_SIZE,
): number {
  if (!sectionEl) return 0;
  const sec = sectionEl as LazyElement;
  const resolvedAreaId = areaId || sec.getAttribute('data-lazy-area-id') || '';
  const resolvedDomain = domain || sec.getAttribute('data-lazy-area-domain') || '';
  if (!resolvedAreaId || !resolvedDomain) return 0;
  const grid = (sec.matches?.('.ds-grid, .eg') ? sec : sec.querySelector('.ds-grid, .eg')) as LazyElement | null;
  if (!grid) return 0;
  if (grid.__hdpLazyState && grid.__hdpLazyState.rendered > 0) {
    return grid.__hdpLazyState.rendered;
  }
  const hass = resolveLiveHass(sec, hassOverride);
  if (!hass) return 0;
  const config = resolveLazyConfig(sec, configOverride);
  const areaName = hass.areas[resolvedAreaId]?.name || resolvedAreaId;
  const allAreaEntities = getAreaEntities(hass, config, resolvedAreaId);
  const entities = resolvedDomain === 'all'
    ? allAreaEntities
    : allAreaEntities.filter(e => e.domain === resolvedDomain);
  return renderGridBatch(grid, entities, 'area', resolvedDomain, resolvedAreaId, areaName, hass, config, 0, false, batchSize);
}

export function loadMoreLazyGrid(
  buttonEl: Element | null,
  hassOverride?: Hass | null,
  configOverride?: StrategyConfig | null,
  batchSize = LAZY_ENTITY_BATCH_SIZE,
): number {
  if (!buttonEl) return 0;
  const grid = buttonEl.closest('.dv-grid, .ds-grid, .eg') as LazyElement | null;
  if (!grid) return 0;
  const hass = resolveLiveHass(grid, hassOverride);
  if (!hass) return 0;
  const config = resolveLazyConfig(grid, configOverride);
  const state = grid.__hdpLazyState;
  if (state) {
    return renderGridBatch(
      grid,
      state,
      state.scope,
      state.domain,
      state.areaId,
      state.areaName,
      hass,
      config,
      state.rendered,
      true,
      batchSize,
    );
  }
  // Handle initial batched open domain whose DOM was SSR-rendered with offset = data-lazy-rendered.
  const scope = buttonEl.getAttribute('data-lazy-scope') === 'area' ? 'area' : 'devices';
  const domain = buttonEl.getAttribute('data-lazy-domain') || '';
  const areaId = buttonEl.getAttribute('data-lazy-area-id') || '';
  const owner = grid.closest('details') || grid;
  const rendered = parseInt(owner.getAttribute('data-lazy-rendered') || '0', 10) || 0;
  const entities = scope === 'area'
    ? getAreaEntities(hass, config, areaId).filter(e => domain === 'all' || e.domain === domain)
    : getAllVisibleEntities(hass, config).filter(e => e.domain === domain);
  const areaName = areaId ? (hass.areas[areaId]?.name || areaId) : '';
  return renderGridBatch(grid, entities, scope, domain, areaId, areaName, hass, config, rendered, true, batchSize);
}

export function filterLazyDevices(
  viewEl: Element | null,
  hassOverride?: Hass | null,
  configOverride?: StrategyConfig | null,
  batchSize = LAZY_ENTITY_BATCH_SIZE,
): void {
  if (!viewEl) return;
  const hass = resolveLiveHass(viewEl, hassOverride);
  if (!hass) return;
  const config = resolveLazyConfig(viewEl, configOverride);
  const searchInput = viewEl.querySelector('[data-device-search]') as HTMLInputElement | null;
  const query = searchInput ? String(searchInput.value || '').trim().toLowerCase() : '';
  const areaSelect = viewEl.querySelector('[data-device-area-filter]') as HTMLSelectElement | null;
  const areaFilter = areaSelect ? String(areaSelect.value || '').trim() : '';
  const activeBtn = viewEl.querySelector('[data-device-filter].dv-filter-btn--active');
  const mode = activeBtn ? (activeBtn.getAttribute('data-device-filter') || 'all') : 'all';
  const filtering = Boolean(query || areaFilter || mode !== 'all');

  const sections = viewEl.querySelectorAll('.dv-section[data-lazy-domain]');
  const emptyEl = viewEl.querySelector('[data-device-filter-empty]') as HTMLElement | null;

  if (!filtering) {
    for (let i = 0; i < sections.length; i++) {
      const sec = sections[i] as HTMLDetailsElement & LazyElement;
      const wrapper = (sec.closest('.hdp-bento') as HTMLElement | null) || sec;
      wrapper.style.display = '';
      if (sec.open) {
        const domain = sec.getAttribute('data-lazy-domain') || '';
        const grid = sec.querySelector('.dv-grid') as LazyElement | null;
        if (grid) {
          const allDomain = getAllVisibleEntities(hass, config).filter(e => e.domain === domain);
          renderGridBatch(grid, allDomain, 'devices', domain, '', '', hass, config, 0, false, batchSize);
        }
      } else {
        const grid = sec.querySelector('.dv-grid') as LazyElement | null;
        if (grid && grid.__hdpLazyState) {
          grid.innerHTML = '';
          delete grid.__hdpLazyState;
          sec.setAttribute('data-lazy-rendered', '0');
        }
      }
    }
    if (emptyEl) emptyEl.style.display = 'none';
    return;
  }

  const allVisible = getAllVisibleEntities(hass, config);
  const matchedByDomain = new Map<string, EntityInfo[]>();
  for (const entity of allVisible) {
    if (areaFilter && entity.area_name !== areaFilter) continue;
    if (mode === 'active' && !isEntityOn(entity.state, entity.domain)) continue;
    if (mode === 'unavailable' && !isUnavailable(entity.state)) continue;
    if (!matchesEntityQuery(entity, query)) continue;
    const list = matchedByDomain.get(entity.domain) || [];
    list.push(entity);
    matchedByDomain.set(entity.domain, list);
  }

  let visibleSections = 0;
  for (let i = 0; i < sections.length; i++) {
    const sec = sections[i] as HTMLDetailsElement & LazyElement;
    const domain = sec.getAttribute('data-lazy-domain') || '';
    const matches = matchedByDomain.get(domain) || [];
    const wrapper = (sec.closest('.hdp-bento') as HTMLElement | null) || sec;
    if (matches.length > 0) {
      wrapper.style.display = '';
      sec.open = true;
      const grid = sec.querySelector('.dv-grid') as LazyElement | null;
      if (grid) {
        renderGridBatch(grid, matches, 'devices', domain, '', '', hass, config, 0, false, batchSize);
      }
      visibleSections += 1;
    } else {
      wrapper.style.display = 'none';
    }
  }
  if (emptyEl) emptyEl.style.display = visibleSections === 0 ? 'block' : 'none';
}

export function filterLazyArea(
  areaView: Element | null,
  hassOverride?: Hass | null,
  configOverride?: StrategyConfig | null,
  batchSize = LAZY_ENTITY_BATCH_SIZE,
): void {
  if (!areaView) return;
  const areaId = areaView.getAttribute('data-view') || '';
  if (!areaId) return;
  const hass = resolveLiveHass(areaView, hassOverride);
  if (!hass) return;
  const config = resolveLazyConfig(areaView, configOverride);
  const input = areaView.querySelector('[data-area-search]') as HTMLInputElement | null;
  const query = input ? String(input.value || '').trim().toLowerCase() : '';
  const activeBtn = areaView.querySelector('[data-area-filter-active]');
  const onlyActive = Boolean(activeBtn && activeBtn.getAttribute('data-area-filter-active') === 'true');
  const filtering = Boolean(query || onlyActive);
  const areaName = hass.areas[areaId]?.name || areaId;
  const areaEntities = getAreaEntities(hass, config, areaId);

  const sections = areaView.querySelectorAll('.ds-section');
  let visibleTotal = 0;
  if (sections.length === 0) {
    const flatGrid = areaView.querySelector('.eg[data-lazy-area-domain]') as LazyElement | null;
    if (flatGrid) {
      const flatDomain = flatGrid.getAttribute('data-lazy-area-domain') || 'all';
      const matches = filtering
        ? areaEntities.filter(e => matchesEntityQuery(e, query) && (!onlyActive || isEntityOn(e.state, e.domain)))
        : areaEntities;
      renderGridBatch(flatGrid, matches, 'area', flatDomain, areaId, areaName, hass, config, 0, false, batchSize);
      visibleTotal = matches.length;
    }
  }
  for (let i = 0; i < sections.length; i++) {
    const sec = sections[i] as HTMLDetailsElement & LazyElement;
    const domain = sec.getAttribute('data-lazy-area-domain') || sec.querySelector('.ds-grid')?.getAttribute('data-lazy-area-domain') || '';
    const wrapper = (sec.closest('.hdp-bento') as HTMLElement | null) || sec;
    if (!domain) {
      // Non-lazy domain section inside the same area: fall back to DOM filtering.
      const slots = sec.querySelectorAll('.ds-grid > .hdp-card-slot');
      let visible = 0;
      for (let j = 0; j < slots.length; j++) {
        const slot = slots[j] as HTMLElement;
        const entityEl = slot.querySelector('[data-entity]');
        const entityId = entityEl?.getAttribute('data-entity') || '';
        const textOk = !query || `${entityId} ${slot.textContent || ''}`.toLowerCase().includes(query);
        const activeOk = !onlyActive || entityEl?.getAttribute('data-entity-active') === 'true';
        const ok = textOk && activeOk;
        slot.style.display = ok ? '' : 'none';
        if (ok) visible += 1;
      }
      wrapper.style.display = (!filtering || visible > 0) ? '' : 'none';
      if (filtering && visible > 0) sec.open = true;
      visibleTotal += visible;
      continue;
    }

    const domainEntities = areaEntities.filter(e => e.domain === domain);
    const matches = filtering
      ? domainEntities.filter(e => matchesEntityQuery(e, query) && (!onlyActive || isEntityOn(e.state, e.domain)))
      : domainEntities;
    if (!filtering) {
      wrapper.style.display = '';
      visibleTotal += domainEntities.length;
      if (sec.open) {
        const grid = sec.querySelector('.ds-grid') as LazyElement | null;
        if (grid) renderGridBatch(grid, domainEntities, 'area', domain, areaId, areaName, hass, config, 0, false, batchSize);
      }
    } else if (matches.length > 0) {
      wrapper.style.display = '';
      sec.open = true;
      const grid = sec.querySelector('.ds-grid') as LazyElement | null;
      if (grid) renderGridBatch(grid, matches, 'area', domain, areaId, areaName, hass, config, 0, false, batchSize);
      visibleTotal += matches.length;
    } else {
      wrapper.style.display = 'none';
    }
  }

  let emptyEl = areaView.querySelector('[data-area-search-empty]') as HTMLElement | null;
  if (!emptyEl && filtering && visibleTotal === 0) {
    emptyEl = document.createElement('div');
    emptyEl.className = 'dv-filter-empty';
    emptyEl.setAttribute('data-area-search-empty', 'true');
    const content = areaView.querySelector('.hdp-area-content') || areaView;
    content.appendChild(emptyEl);
  }
  if (emptyEl) {
    emptyEl.textContent = onlyActive && !query ? '当前没有运行中的设备' : '没有找到匹配的设备';
    emptyEl.style.display = (filtering && visibleTotal === 0) ? 'block' : 'none';
  }
}

export interface LiveAggregateCounts {
  total: number;
  active: number;
  unavailable: number;
  byDomain: Record<string, { total: number; active: number; unavailable: number }>;
  byArea: Record<string, {
    active: number;
    activeLightIds: string[];
    byDomain: Record<string, { total: number; active: number }>;
  }>;
}

/**
 * Compute accurate live device & area aggregate counts directly from `hass`
 * so lazy-rendered views and closed drawers never overwrite sidebar badges,
 * area headers, or devices filter counters with 0.
 */
export function computeLiveAggregateCounts(
  rootEl?: Element | null,
  hassOverride?: Hass | null,
  configOverride?: StrategyConfig | null,
): LiveAggregateCounts | null {
  const hass = resolveLiveHass(rootEl, hassOverride);
  if (!hass) return null;
  const config = resolveLazyConfig(rootEl, configOverride);
  const visible = getAllVisibleEntities(hass, config);
  const byDomain: LiveAggregateCounts['byDomain'] = {};
  let active = 0;
  let unavailable = 0;
  for (const e of visible) {
    const isOn = isEntityOn(e.state, e.domain);
    const isUnavail = isUnavailable(e.state);
    if (isOn) active += 1;
    if (isUnavail) unavailable += 1;
    const d = byDomain[e.domain] || (byDomain[e.domain] = { total: 0, active: 0, unavailable: 0 });
    d.total += 1;
    if (isOn) d.active += 1;
    if (isUnavail) d.unavailable += 1;
  }
  const areaMap = buildAreaEntityMapFromModel(visible);
  const byArea: LiveAggregateCounts['byArea'] = {};
  for (const [areaId, entities] of areaMap.entries()) {
    let areaActive = 0;
    const activeLightIds: string[] = [];
    const areaDomains: Record<string, { total: number; active: number }> = {};
    for (const e of entities) {
      const isOn = isEntityOn(e.state, e.domain);
      if (isOn) areaActive += 1;
      if (e.domain === 'light' && isOn) activeLightIds.push(e.entity_id);
      const ad = areaDomains[e.domain] || (areaDomains[e.domain] = { total: 0, active: 0 });
      ad.total += 1;
      if (isOn) ad.active += 1;
    }
    byArea[areaId] = { active: areaActive, activeLightIds, byDomain: areaDomains };
  }
  return { total: visible.length, active, unavailable, byDomain, byArea };
}

/**
 * Bind capture-phase `toggle` listener strictly on the dashboard root so that
 * `<details>` open events (which do not bubble or compose past Shadow DOM)
 * trigger lazy domain hydration reliably inside HA's Shadow DOM.
 */
export function bindLazyViewListeners(rootEl: Element | null): void {
  const root = rootEl as LazyElement | null;
  if (!root || root.__hdpLazyToggleBound || typeof root.addEventListener !== 'function') return;
  root.__hdpLazyToggleBound = true;
  root.addEventListener('toggle', (event) => {
    const target = event.target as (HTMLDetailsElement & LazyElement) | null;
    if (!target || !target.open || !target.hasAttribute) return;
    if (target.hasAttribute('data-lazy-domain')) {
      hydrateDeviceDomain(target, target.getAttribute('data-lazy-domain'));
    } else if (target.hasAttribute('data-lazy-area-domain')) {
      hydrateAreaDomain(target, target.getAttribute('data-lazy-area-id'), target.getAttribute('data-lazy-area-domain'));
    }
  }, true);
}
