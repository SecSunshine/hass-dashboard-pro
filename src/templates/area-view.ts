/**
 * Template: Area Detail View (v3.0)
 *
 * dwains-dashboard-next inspired area page:
 *   1. Area header — name + active/total + room climate
 *   2. Domain groups — each domain gets its own section with header + entity list
 *   3. Entity cards — domain-specific icons, toggle pills for controllable, values for sensors
 *
 * html-card-pro conventions:
 *   - All colors via HA theme tokens
 *   - No inline styles for colors
 *   - do_not_parse: true on every card
 *   - Hover: translateY(-2px), transition: all 0.2s ease
 */

import type { Hass, LovelaceCardConfig, EntityInfo, StrategyConfig } from '../types';
import { generateDesignTokenCSS } from '../styles/design-tokens';
import type { ResolvedTokens } from '../utils/visual-config';
import { bentoWrap, resolveCardSize } from '../utils/bento-layout';
import { DOMAIN_GROUPS } from '../types';
import { formatState, isEntityOn, isToggleableDomain } from '../utils/area-entities';
import { buildDomainCard, getDomainCardCSS } from './entity-cards';
import { getDomainIconSVG, getEntityIconSVG } from '../utils/domain-icons';
import { getDomainLabel } from '../utils/i18n';
import { dedupeInlineStyles } from '../utils/style-dedupe';
import { escapeAttribute, escapeHTML } from '../utils/html';
import { cardSkinClass, sanitizeCardSkin } from '../utils/card-skin';
import { resolveSlottedCard, resolveSlottedCardWithFallback, sortSlottedCards, type SlottedCard } from '../utils/card-slots';
import { formatTemperatureCelsius, isAmbientTemperatureEntity, normalizeTemperatureToCelsius } from '../utils/temperature';
import { buildLoadMoreButtonHTML, LAZY_ENTITY_BATCH_SIZE, type LazyCardsBatchResult } from './devices-view';

export interface AreaViewOptions {
  /** When true, emit header card + lazy body placeholder instead of entity cards. */
  lazyBody?: boolean;
  /** When true, keep closed domain drawers empty and batch open domains. */
  lazyClosedDomains?: boolean;
  /** Number of entity cards per lazy batch. */
  batchSize?: number;
}

// ─── Area-specific Skin Resolution (Phase 6) ────────────────────────────────

/**
 * Default area skin mapping by name keywords.
 * Used when user hasn't explicitly set a skin for an area.
 */
const AREA_SKIN_KEYWORDS: Array<{ keywords: string[]; skin: string }> = [
  { keywords: ['bedroom', '卧室', '主卧', '次卧', '客房'], skin: 'soft' },      // 柔影 — 温馨
  { keywords: ['living', '客厅', '起居'], skin: 'glass' },                      // 毛玻璃 — 通透大气
  { keywords: ['kitchen', '厨房'], skin: 'classic' },                    // 经典 — 清晰实用
  { keywords: ['study', '书房', 'office', '办公室', '工作室'], skin: 'gradient' }, // 渐变 — 专注层次
  { keywords: ['bath', '卫生间', '浴室', '洗手间', 'toilet'], skin: 'glass' },   // 毛玻璃 — 干净明亮
  { keywords: ['balcony', '阳台', '露台'], skin: 'classic' },
  { keywords: ['garage', '车库'], skin: 'classic' },
  { keywords: ['dining', '餐厅', '饭厅'], skin: 'gradient' },
  { keywords: ['closet', '衣帽间', '更衣'], skin: 'soft' },
  { keywords: ['child', '儿童', '小孩', 'baby'], skin: 'soft' },
];

/**
 * Resolve the card skin for a specific area.
 * Priority: user's area_skins override → keyword-based default → global card_style.
 */
function resolveAreaSkin(areaId: string, areaName: string, areaSkins: Record<string, string> | undefined, globalSkin: string | undefined): string {
  // 1. User's explicit override for this area_id
  if (areaSkins && areaSkins[areaId]) {
    return sanitizeCardSkin(areaSkins[areaId]);
  }
  // 2. Keyword-based default (match area name)
  const lowerName = areaName.toLowerCase();
  for (const entry of AREA_SKIN_KEYWORDS) {
    if (entry.keywords.some(kw => lowerName.includes(kw.toLowerCase()))) {
      return entry.skin;
    }
  }
  // 3. Fall back to global card_style
  return sanitizeCardSkin(globalSkin);
}

export function buildAreaView(areaName: string, entities: EntityInfo[], hass: Hass, tokens?: ResolvedTokens): LovelaceCardConfig[] {
  const groups = groupByDomain(entities);

  const cards: LovelaceCardConfig[] = [];

  // 1. Area header
  cards.push(buildAreaHeader(areaName, entities, hass, tokens, groups.length));

  // 2. One card per domain group (only if >1 group, else single flat grid)
  if (groups.length <= 1) {
    // Single domain — just show entity grid
    cards.push(buildEntityGrid(entities, tokens, undefined, hass));
  } else {
    // Multiple domains — show each as a grouped section
    for (let index = 0; index < groups.length; index++) {
      cards.push(buildDomainSection(groups[index], tokens, undefined, hass, undefined, index === 0));
    }
  }

  return cards;
}

/**
 * Build area content as raw HTML string (for embedding in layout card).
 * Phase 6: now accepts areaId and areaSkins for per-area skin resolution.
 */
export function buildAreaHTML(
  areaName: string,
  entities: EntityInfo[],
  hass: Hass,
  tokens?: ResolvedTokens,
  areaId?: string,
  config?: StrategyConfig,
  options?: AreaViewOptions,
): string {
  const groups = groupByDomain(entities);
  const cs = tokens?.card_sizes;
  const slotConfig = config || { type: 'custom:hass-dashboard-pro' };
  const headerSlotId = areaId ? `area.${areaId}.header` : 'area.header';
  const headerCard = resolveSlottedCardWithFallback(
    slotConfig,
    headerSlotId,
    'area.header',
    extractAreaHTML(buildAreaHeader(areaName, entities, hass, tokens, groups.length)),
    resolveCardSize('area_header', 'wide', cs),
    0,
  );
  if (options?.lazyBody && areaId) {
    const headerWrapped = bentoWrap(headerCard.html, headerCard.size, headerCard.gridSpan, headerCard.slotId, headerCard.freeform);
    const placeholder = `<div class="hdp-area-lazy-placeholder" data-hdp-lazy-area="${escapeAttribute(areaId)}" data-lazy-hydrated="false">正在加载 ${escapeHTML(areaName)} 的 ${entities.length} 个设备…</div>`;
    return `${headerWrapped}\n${placeholder}`;
  }
  const bodySections = buildAreaDomainSectionSlots(areaName, entities, hass, tokens, areaId, config, {
    lazyClosedDomains: options?.lazyClosedDomains,
    batchSize: options?.batchSize,
  });
  return dedupeInlineStyles(
    sortSlottedCards([headerCard, ...bodySections])
      .map(section => bentoWrap(section.html, section.size, section.gridSpan, section.slotId, section.freeform))
      .join('\n'),
  );
}

export function buildAreaDomainSectionsHTML(
  areaName: string,
  entities: EntityInfo[],
  hass: Hass,
  tokens?: ResolvedTokens,
  areaId?: string,
  config?: StrategyConfig,
  options?: { lazyClosedDomains?: boolean; batchSize?: number },
): string {
  const sections = buildAreaDomainSectionSlots(areaName, entities, hass, tokens, areaId, config, options);
  return sortSlottedCards(sections)
    .map(section => bentoWrap(section.html, section.size, section.gridSpan, section.slotId, section.freeform))
    .join('\n')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
}

function buildAreaDomainSectionSlots(
  areaName: string,
  entities: EntityInfo[],
  hass: Hass,
  tokens?: ResolvedTokens,
  areaId?: string,
  config?: StrategyConfig,
  options?: { lazyClosedDomains?: boolean; batchSize?: number },
): SlottedCard[] {
  const groups = groupByDomain(entities);
  const sections: SlottedCard[] = [];
  const globalSkin = tokens?.card_style;
  const areaSkin = areaId ? resolveAreaSkin(areaId, areaName, tokens?.area_skins, globalSkin) : sanitizeCardSkin(globalSkin);
  const cs = tokens?.card_sizes;
  const slotConfig = config || { type: 'custom:hass-dashboard-pro' };
  const lazyClosed = Boolean(options?.lazyClosedDomains);
  const batchSize = options?.batchSize && options.batchSize > 0 ? options.batchSize : LAZY_ENTITY_BATCH_SIZE;

  if (groups.length <= 1) {
    const fallbackSlotId = groups.length === 1 ? `area.domain.${groups[0].domain}` : 'area.grid';
    const slotId = areaId
      ? (groups.length === 1 ? `area.${areaId}.domain.${groups[0].domain}` : `area.${areaId}.grid`)
      : fallbackSlotId;
    const sizeKey = groups.length === 1 ? `area_domain_${groups[0].domain}` : 'area_grid';
    sections.push(resolveSlottedCardWithFallback(
      slotConfig,
      slotId,
      fallbackSlotId,
      extractAreaHTML(buildEntityGrid(entities, tokens, areaSkin, hass, slotConfig, lazyClosed, batchSize, areaId || '', groups[0]?.domain || 'all')),
      resolveCardSize(sizeKey, 'wide', cs),
      1,
    ));
  } else {
    for (let index = 0; index < groups.length; index++) {
      const group = groups[index];
      const defaultSize = group.entities.length <= 4 ? 'md' : 'wide';
      const fallbackSlotId = `area.domain.${group.domain}`;
      const slotId = areaId ? `area.${areaId}.domain.${group.domain}` : fallbackSlotId;
      const isExpanded = index === 0;
      sections.push(resolveSlottedCardWithFallback(
        slotConfig,
        slotId,
        fallbackSlotId,
        extractAreaHTML(buildDomainSection(group, tokens, areaSkin, hass, slotConfig, isExpanded, lazyClosed && !isExpanded, lazyClosed && isExpanded, batchSize, areaId || '')),
        resolveCardSize(`area_domain_${group.domain}`, defaultSize, cs),
        index + 1,
      ));
    }
  }
  return sections;
}

export function getAreaViewCSS(): string {
  return `${AREA_HEADER_CSS}\n${DOMAIN_SECTION_CSS}\n${ENTITY_GRID_CSS}\n${ENTITY_CARD_CSS}`;
}

export function buildAreaDomainCardsHTML(
  domain: string,
  entities: EntityInfo[],
  areaName: string,
  areaId: string,
  tokens?: ResolvedTokens,
  hass?: Hass,
  config?: StrategyConfig,
  offset = 0,
  limit = LAZY_ENTITY_BATCH_SIZE,
): LazyCardsBatchResult {
  const globalSkin = tokens?.card_style;
  const areaSkin = areaId ? resolveAreaSkin(areaId, areaName, tokens?.area_skins, globalSkin) : sanitizeCardSkin(globalSkin);
  const slotted = sortSlottedCards(
    entities.map((e, index) => buildEntityCardSlot(e, areaSkin, hass, config, index)),
  );
  const total = slotted.length;
  const safeOffset = Math.max(0, Math.min(total, offset));
  const safeLimit = limit > 0 ? limit : total;
  const slice = slotted.slice(safeOffset, safeOffset + safeLimit);
  const rendered = safeOffset + slice.length;
  const remaining = Math.max(0, total - rendered);
  return {
    html: `${slice.map(slot => slot.html).join('')}${buildLoadMoreButtonHTML(remaining, 'area', domain, areaId)}`,
    rendered,
    remaining,
    total,
  };
}

function extractAreaHTML(card: LovelaceCardConfig): string {
  const content = (card.content as string) || '';
  return content.replace(/<style>[\s\S]*?<\/style>/, '').trim();
}

// ─── Domain Grouping ───────────────────────────────────────────────────────

interface DomainSection {
  domain: string;
  label: string;
  entities: EntityInfo[];
  active_count: number;
  total: number;
  color_class: string;
}

function groupByDomain(entities: EntityInfo[]): DomainSection[] {
  const map = new Map<string, EntityInfo[]>();
  for (const e of entities) {
    if (!map.has(e.domain)) map.set(e.domain, []);
    map.get(e.domain)!.push(e);
  }

  // Sort by priority (controllable first, then sensors)
  const priority = ['light', 'switch', 'climate', 'cover', 'fan', 'lock', 'media_player', 'vacuum', 'camera', 'sensor', 'binary_sensor', 'button'];
  const sorted = Array.from(map.entries()).sort((a, b) => {
    const ai = priority.indexOf(a[0]);
    const bi = priority.indexOf(b[0]);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });

  return sorted.map(([domain, ents]) => ({
    domain,
    label: getDomainLabel(domain, DOMAIN_GROUPS[domain]?.label || '其他设备'),
    entities: ents,
    active_count: ents.filter(e => isEntityOn(e.state, e.domain)).length,
    total: ents.length,
    color_class: getDomainColorClass(domain),
  }));
}

function getDomainColorClass(domain: string): string {
  const map: Record<string, string> = {
    light: 'warning',
    switch: 'accent',
    climate: 'info',
    cover: 'accent',
    fan: 'info',
    lock: 'danger',
    media_player: 'info',
    vacuum: 'success',
    camera: 'info',
    sensor: 'muted',
    binary_sensor: 'muted',
  };
  return map[domain] || 'muted';
}

function isAreaViewTemperatureSensor(hass: Hass, entity: EntityInfo): boolean {
  const attrs = hass.states[entity.entity_id]?.attributes || {};
  return isAmbientTemperatureEntity(
    entity.entity_id,
    attrs.device_class,
    entity.unit,
    attrs.friendly_name || entity.name,
  );
}

// ─── Area Header ───────────────────────────────────────────────────────────

function buildAreaHeader(areaName: string, entities: EntityInfo[], hass: Hass, tokens?: ResolvedTokens, groupCount = 1): LovelaceCardConfig {
  const activeCount = entities.filter(e => isEntityOn(e.state, e.domain)).length;
  const totalCount = entities.length;

  // Find room-level climate (temp/humidity sensors in this area)
  let roomTemp = '', roomHum = '';
  for (const e of entities) {
    if (e.domain !== 'sensor') continue;
    if (!roomTemp && isAreaViewTemperatureSensor(hass, e)) {
      const celsius = normalizeTemperatureToCelsius(e.state, e.unit);
      if (!isNaN(celsius)) roomTemp = formatTemperatureCelsius(celsius);
    }
    if (!roomHum) {
      const attrs = hass.states[e.entity_id]?.attributes || {};
      const isHumidity = attrs.device_class === 'humidity'
        || e.device_class === 'humidity'
        || (e.unit === '%' && (e.entity_id.includes('humidity') || e.entity_id.includes('humid')));
      if (isHumidity && !isNaN(parseFloat(e.state))) roomHum = `${e.state}%`;
    }
  }

  // Find room power usage
  let roomPower = '';
  for (const e of entities) {
    if (e.domain !== 'sensor') continue;
    if (e.unit === 'W' || e.unit === 'kW') {
      const v = parseFloat(e.state);
      if (!isNaN(v)) {
        const w = e.unit === 'kW' ? v * 1000 : v;
        roomPower = w >= 1000 ? `${(w / 1000).toFixed(1)} kW` : `${Math.round(w)} W`;
        break;
      }
    }
  }

  const metaItems: string[] = [];
  metaItems.push(`<span class="ah-stat ah-stat--active"><span class="ah-dot ah-dot--on"></span><span class="ah-stat-text">${activeCount} 运行中</span></span>`);
  metaItems.push(`<span class="ah-stat"><span class="ah-dot ah-dot--off"></span>${totalCount} 设备</span>`);

  const hasLights = entities.some(e => e.domain === 'light');
  const activeLightIds = entities
    .filter(e => e.domain === 'light' && isEntityOn(e.state, e.domain))
    .map(e => e.entity_id);
  const allLightsOffHTML = hasLights
    ? `<button type="button" class="ah-action-btn ah-action-btn--danger" data-action="area-lights-off" data-entity-ids="${escapeAttribute(activeLightIds.join(','))}"${activeLightIds.length === 0 ? ' style="display:none"' : ''}>关闭本区灯光 (${activeLightIds.length})</button>`
    : '';
  const activeFilterHTML = entities.length > 0
    ? `<button type="button" class="ah-action-btn" data-area-filter-active="false" aria-pressed="false">仅看运行中</button>`
    : '';
  const expandAllHTML = groupCount > 1
    ? `<button type="button" class="ah-action-btn" data-area-expand-all="false" aria-pressed="false">全部展开</button>`
    : '';
  const areaSearchHTML = entities.length >= 6
    ? `<input type="search" class="ah-search" data-area-search="true" placeholder="筛选本区域设备..." aria-label="筛选本区域设备" />`
    : '';

  const envItems: string[] = [];
  if (roomTemp) envItems.push(`<span class="ah-env">${escapeHTML(roomTemp)}</span>`);
  if (roomHum) envItems.push(`<span class="ah-env">${escapeHTML(roomHum)}</span>`);
  if (roomPower) envItems.push(`<span class="ah-env ah-env--power">${escapeHTML(roomPower)}</span>`);

  return {
    type: 'custom:html-pro-card',
    title: '',
    do_not_parse: true,
    content: /* html */ `
${generateDesignTokenCSS(tokens)}
<style>
${AREA_HEADER_CSS}
</style>
<div class="ah">
  <div class="ah-top">
    <div class="ah-name">${escapeHTML(areaName)}</div>
    <div class="ah-stats">${metaItems.join('')}</div>
  </div>
  ${envItems.length > 0 ? `<div class="ah-env-row">${envItems.join('')}</div>` : ''}
  ${(allLightsOffHTML || activeFilterHTML || expandAllHTML || areaSearchHTML) ? `<div class="ah-actions">${activeFilterHTML}${expandAllHTML}${allLightsOffHTML}${areaSearchHTML}</div>` : ''}
</div>`,
  };
}

// ─── Entity Card CSS (shared, injected into each card) ─────────────────────

const ENTITY_CARD_CSS = /* css */ `
  .ec {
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
  .ec:hover {
    transform: translateY(-2px);
    box-shadow: var(--hdp-shadow-elevated);
  }
  .ec:active {
    transform: scale(0.985);
  }
  .ec[role="button"]:focus-visible {
    outline: 2px solid var(--hdp-primary);
    outline-offset: 2px;
  }
  .ec--on {
    border-color: color-mix(in srgb, var(--hdp-primary) 48%, var(--hdp-border));
    background: color-mix(in srgb, var(--hdp-surface-card, var(--hdp-card-bg)) 94%, var(--hdp-primary) 6%);
  }
  .ec-more-btn {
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
  .ec:hover .ec-more-btn,
  .ec-more-btn:focus-visible {
    opacity: 1;
  }
  .ec-more-btn:hover {
    background: var(--hdp-control-bg-hover, var(--hdp-primary-light));
    color: var(--hdp-primary);
  }
  .ec-bar {
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 3px;
    background: var(--hdp-gradient-primary);
    opacity: 0;
    transition: opacity 0.2s ease;
  }
  .ec--on .ec-bar { opacity: 1; }
  .ec-row {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
  }
  .ec-ico {
    width: 38px; height: 38px;
    border-radius: var(--hdp-radius-sm);
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
    transition: background 0.2s ease;
  }
  .ec-ico svg { width: 19px; height: 19px; }
  .ec-ico--off { background: var(--hdp-divider); color: var(--hdp-text-muted); }
  .ec-ico--on { background: var(--hdp-primary-light); color: var(--hdp-primary); }
  .ec-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .ec-name {
    font: inherit;
    font-size: 13px;
    font-weight: 600;
    color: var(--hdp-text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .ec-state {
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
  .ec-dot {
    width: 6px; height: 6px;
    border-radius: 50%;
    flex-shrink: 0;
  }
  .ec-dot--on { background: var(--hdp-success); }
  .ec-dot--off { background: var(--hdp-text-muted); }
  .ec-toggle { flex-shrink: 0; }
  .tg {
    width: 44px; height: 24px;
    border-radius: 12px;
    display: flex; align-items: center;
    padding: 2px;
    transition: background 0.2s ease;
    cursor: pointer;
  }
  .tg--on { background: var(--hdp-primary); justify-content: flex-end; }
  .tg--off { background: color-mix(in srgb, var(--hdp-text-muted) 32%, transparent); border: 1px solid var(--hdp-border); justify-content: flex-start; }
  .tg-knob {
    width: 20px; height: 20px;
    border-radius: 50%;
    background: var(--hdp-surface-card, var(--hdp-card-bg));
    box-shadow: var(--hdp-shadow-card, 0 1px 3px color-mix(in srgb, var(--hdp-text, CanvasText) 15%, transparent));
  }
  .tg-knob--off { border: 1px solid var(--hdp-border); }
  .ec-val {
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
`;

// ─── Entity Card ───────────────────────────────────────────────────────────

function buildEntityCardSlot(entity: EntityInfo, skin?: string, hass?: Hass, config?: StrategyConfig, defaultOrder = 0): SlottedCard {
  let generated = '';
  const slotContext = {
    entity: entity.entity_id,
    name: entity.name,
    state: formatState(entity),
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
  const stateText = escapeHTML(formatState(entity));
  const iconSVG = getEntityIconSVG(entity.domain, active);
  const toggleable = isToggleableDomain(entity.domain);
  const skinCls = skin ? cardSkinClass(skin) : '';
  const cardCls = active ? `ec ec--on ${skinCls}` : `ec ${skinCls}`;
  const entityId = escapeAttribute(entity.entity_id);
  const unavailable = entity.state === 'unavailable' || entity.state === 'unknown';
  const stateAttrs = `data-entity-active="${active ? 'true' : 'false'}" data-entity-unavailable="${unavailable ? 'true' : 'false'}"`;
  const cardAttrs = toggleable
    ? `data-entity="${entityId}" data-action="toggle" role="button" tabindex="0" aria-pressed="${active ? 'true' : 'false'}" ${stateAttrs}`
    : `data-entity="${entityId}" data-action="more-info" role="button" tabindex="0" ${stateAttrs}`;

  const rightHTML = toggleable
    ? `<button type="button" class="ec-more-btn" data-entity="${entityId}" data-action="more-info" aria-label="查看 ${escapeAttribute(entity.name)} 详情" title="查看详情">⋯</button>
      <div class="ec-toggle">
        <div class="tg ${active ? 'tg--on' : 'tg--off'}">
          <div class="tg-knob ${active ? '' : 'tg-knob--off'}"></div>
        </div>
      </div>`
    : `<span class="ec-val">${stateText}</span>`;

  generated = `<div class="${cardCls}" ${cardAttrs}>
    <div class="ec-bar"></div>
    <div class="ec-row">
      <div class="ec-ico ${active ? 'ec-ico--on' : 'ec-ico--off'}">${iconSVG}</div>
      <div class="ec-info">
        <div class="ec-name">${escapeHTML(entity.name)}</div>
        <div class="ec-state">
          <span class="ec-dot ${active ? 'ec-dot--on' : 'ec-dot--off'}"></span>
          ${stateText}
        </div>
      </div>
      ${rightHTML}
    </div>
  </div>`;
  return resolveSlottedCardWithFallback(config || { type: 'custom:hass-dashboard-pro' }, `entity.${entity.entity_id}`, `entity.domain.${entity.domain}`, generated, 'md', defaultOrder, slotContext);
}

const AREA_HEADER_CSS = /* css */ `
  .ah {
    padding: 16px 20px;
    border-radius: var(--hdp-radius);
    border: 1px solid var(--hdp-border);
    background: var(--hdp-surface-card, var(--hdp-card-bg));
    box-shadow: var(--hdp-shadow-card);
    min-width: 0;
  }
  .ah-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }
  .ah-name {
    font: inherit;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: -0.01em;
    color: var(--hdp-text);
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .ah-stats {
    display: flex;
    gap: 14px;
    align-items: center;
    flex-wrap: wrap;
  }
  .ah-stat {
    font: inherit;
    font-size: 13px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--hdp-text-secondary);
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .ah-dot {
    width: 7px; height: 7px;
    border-radius: 50%;
  }
  .ah-dot--on { background: var(--hdp-success); box-shadow: 0 0 0 3px var(--hdp-success-light); }
  .ah-dot--off { background: var(--hdp-text-muted); }
  .ah-env-row {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-top: 10px;
  }
  .ah-env {
    font: inherit;
    font-size: 12px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--hdp-text-secondary);
    background: var(--hdp-surface-muted, var(--hdp-divider));
    border: 1px solid var(--hdp-border);
    padding: 4px 12px;
    border-radius: var(--hdp-radius-pill);
  }
  .ah-env--power {
    color: var(--hdp-warning);
    background: var(--hdp-warning-light);
    border-color: color-mix(in srgb, var(--hdp-warning) 28%, transparent);
  }
  .ah-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid var(--hdp-divider);
  }
  .ah-action-btn {
    appearance: none;
    min-height: 34px;
    padding: 0 13px;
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
  .ah-action-btn:hover {
    border-color: var(--hdp-primary);
    color: var(--hdp-primary);
    background: var(--hdp-control-bg-hover, var(--hdp-primary-light));
  }
  .ah-action-btn[aria-pressed="true"] {
    background: var(--hdp-primary);
    border-color: var(--hdp-primary);
    color: var(--hdp-text-inverse, #fff);
  }
  .ah-action-btn--danger {
    color: var(--hdp-danger);
    border-color: color-mix(in srgb, var(--hdp-danger) 32%, var(--hdp-border));
    background: var(--hdp-danger-light);
  }
  .ah-action-btn--danger:hover {
    background: var(--hdp-danger);
    border-color: var(--hdp-danger);
    color: #fff;
  }
  .ah-search {
    flex: 1 1 180px;
    max-width: 280px;
    min-height: 34px;
    padding: 0 12px;
    border-radius: var(--hdp-radius-pill, 20px);
    border: 1px solid var(--hdp-border);
    background: var(--hdp-surface-muted, var(--hdp-surface-card, var(--hdp-card-bg)));
    color: var(--hdp-text);
    font: inherit;
    font-size: 12px;
    transition: border-color 0.16s ease, box-shadow 0.16s ease;
  }
  .ah-search:focus {
    outline: none;
    border-color: var(--hdp-primary);
    box-shadow: 0 0 0 3px var(--hdp-primary-light);
  }
`;

const DOMAIN_SECTION_CSS = /* css */ `
  .ds-section {
    min-width: 0;
    padding: 8px;
    box-sizing: border-box;
    border: 1px solid var(--hdp-border);
    border-radius: var(--hdp-radius);
    background: color-mix(in srgb, var(--hdp-card-bg) 88%, transparent);
  }
  .ds-section[open] {
    background: color-mix(in srgb, var(--hdp-card-bg) 96%, var(--hdp-primary) 4%);
  }
  .ds-section > summary {
    list-style: none;
    cursor: pointer;
    user-select: none;
  }
  .ds-section > summary::-webkit-details-marker { display: none; }
  .ds-hdr {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    padding: 6px 8px;
    border-radius: var(--hdp-radius-sm);
    transition: background 0.16s ease;
  }
  .ds-hdr:hover {
    background: var(--hdp-surface-muted, var(--hdp-divider));
  }
  .ds-section[open] .ds-hdr { margin-bottom: 10px; }
  .ds-chevron {
    width: 28px;
    height: 28px;
    margin-left: auto;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: var(--hdp-radius-sm);
    color: var(--hdp-text-secondary);
    background: var(--hdp-control-bg, var(--hdp-card-bg));
    line-height: 1;
    transition: transform .2s ease;
  }
  .ds-section[open] .ds-chevron { transform: rotate(180deg); }
  .ds-icon {
    width: 28px; height: 28px;
    border-radius: var(--hdp-radius-sm);
    display: flex; align-items: center; justify-content: center;
  }
  .ds-icon svg { width: 15px; height: 15px; }
  .ds-icon--warning { background: var(--hdp-warning-light); color: var(--hdp-warning); }
  .ds-icon--info { background: var(--hdp-info-light); color: var(--hdp-info); }
  .ds-icon--success { background: var(--hdp-success-light); color: var(--hdp-success); }
  .ds-icon--danger { background: var(--hdp-danger-light); color: var(--hdp-danger); }
  .ds-icon--accent { background: rgba(124,110,247,0.1); color: var(--hdp-accent); }
  .ds-icon--muted { background: var(--hdp-divider); color: var(--hdp-text-muted); }
  .ds-label {
    font: inherit;
    font-size: 14px;
    font-weight: 700;
    color: var(--hdp-text);
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .ds-cnt {
    font: inherit;
    font-size: 10px;
    font-weight: 700;
    padding: 2px 8px;
    border-radius: var(--hdp-radius-pill);
  }
  .ds-cnt--warning { background: var(--hdp-warning-light); color: var(--hdp-warning); }
  .ds-cnt--info { background: var(--hdp-info-light); color: var(--hdp-info); }
  .ds-cnt--success { background: var(--hdp-success-light); color: var(--hdp-success); }
  .ds-cnt--danger { background: var(--hdp-danger-light); color: var(--hdp-danger); }
  .ds-cnt--accent { background: rgba(124,110,247,0.1); color: var(--hdp-accent); }
  .ds-cnt--off { background: var(--hdp-divider); color: var(--hdp-text-muted); }
  .ds-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr));
    align-items: start;
    gap: var(--hdp-card-gap);
    min-width: 0;
  }
  .ds-grid > .hdp-card-slot {
    height: auto;
  }
  @media (max-width: 600px) {
    .ds-grid { grid-template-columns: minmax(0, 1fr); }
  }
`;

const ENTITY_GRID_CSS = /* css */ `
  .eg {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr));
    align-items: start;
    gap: var(--hdp-card-gap);
    min-width: 0;
    padding: 8px;
    box-sizing: border-box;
  }
  .eg > .hdp-card-slot {
    height: auto;
  }
  @media (max-width: 600px) {
    .eg { grid-template-columns: minmax(0, 1fr); }
  }
`;

// ─── Domain Section (with entity card CSS) ─────────────────────────────────

function buildDomainSection(
  group: DomainSection,
  tokens?: ResolvedTokens,
  areaSkin?: string,
  hass?: Hass,
  config?: StrategyConfig,
  expanded = false,
  lazyBody = false,
  batched = false,
  batchSize = LAZY_ENTITY_BATCH_SIZE,
  areaId = '',
): LovelaceCardConfig {
  const skin = areaSkin || tokens?.card_style;
  let cards = '';
  let renderedCount = group.total;
  if (!lazyBody) {
    const slotted = sortSlottedCards(group.entities.map((e, index) => buildEntityCardSlot(e, skin, hass, config, index)));
    const slice = batched && slotted.length > batchSize ? slotted.slice(0, batchSize) : slotted;
    renderedCount = slice.length;
    const remaining = Math.max(0, slotted.length - slice.length);
    cards = `${slice.map(slot => slot.html).join('')}${remaining > 0 ? buildLoadMoreButtonHTML(remaining, 'area', group.domain, areaId) : ''}`;
  }
  const countBadge = group.active_count > 0
    ? `<span class="ds-cnt ds-cnt--${group.color_class}">${group.active_count}/${group.total}</span>`
    : `<span class="ds-cnt ds-cnt--off">${group.total}</span>`;
  const lazyAttrs = (lazyBody || (batched && group.total > batchSize)) && areaId
    ? ` data-lazy-area-domain="${escapeAttribute(group.domain)}" data-lazy-area-id="${escapeAttribute(areaId)}" data-lazy-count="${group.total}" data-lazy-rendered="${lazyBody ? 0 : renderedCount}"`
    : '';

  return {
    type: 'custom:html-pro-card',
    title: '',
    do_not_parse: true,
    content: /* html */ `
${generateDesignTokenCSS(tokens)}
<style>
${DOMAIN_SECTION_CSS}
</style>
<style data-hdp-style="area-entity-cards">
  ${ENTITY_CARD_CSS}
</style>
<style data-hdp-style="domain-cards">
  ${getDomainCardCSS()}
</style>
<details class="ds-section" data-area-domain="${escapeAttribute(group.domain)}"${lazyAttrs}${expanded ? ' open' : ''}>
  <summary class="ds-hdr">
    <span class="ds-icon ds-icon--${group.color_class}">${getDomainIconSVG(group.domain)}</span>
    <span class="ds-label">${escapeHTML(group.label)}</span>
    ${countBadge}
    <span class="ds-chevron" aria-hidden="true">⌄</span>
  </summary>
  <div class="ds-grid"${lazyAttrs ? ' data-lazy-grid="true"' : ''}>${cards}</div>
</details>`,
  };
}

function buildEntityGrid(
  entities: EntityInfo[],
  tokens?: ResolvedTokens,
  areaSkin?: string,
  hass?: Hass,
  config?: StrategyConfig,
  batched = false,
  batchSize = LAZY_ENTITY_BATCH_SIZE,
  areaId = '',
  domain = 'all',
): LovelaceCardConfig {
  const skin = areaSkin || tokens?.card_style;
  const slotted = sortSlottedCards(entities.map((e, index) => buildEntityCardSlot(e, skin, hass, config, index)));
  const slice = batched && slotted.length > batchSize ? slotted.slice(0, batchSize) : slotted;
  const remaining = Math.max(0, slotted.length - slice.length);
  const cards = `${slice.map(slot => slot.html).join('')}${remaining > 0 ? buildLoadMoreButtonHTML(remaining, 'area', domain, areaId) : ''}`;
  const lazyAttrs = batched && remaining > 0 && areaId
    ? ` data-lazy-area-domain="${escapeAttribute(domain)}" data-lazy-area-id="${escapeAttribute(areaId)}" data-lazy-count="${slotted.length}" data-lazy-rendered="${slice.length}" data-lazy-grid="true"`
    : '';

  return {
    type: 'custom:html-pro-card',
    title: '',
    do_not_parse: true,
    content: /* html */ `
${generateDesignTokenCSS(tokens)}
<style>
${ENTITY_GRID_CSS}
</style>
<style data-hdp-style="area-entity-cards">
  ${ENTITY_CARD_CSS}
</style>
<style data-hdp-style="domain-cards">
  ${getDomainCardCSS()}
</style>
<div class="eg"${lazyAttrs}>${cards}</div>`,
  };
}
