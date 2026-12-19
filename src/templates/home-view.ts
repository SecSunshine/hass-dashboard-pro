/**
 * Template: Home Dashboard View (v3.0)
 *
 * Full dwains-dashboard-next inspired home page:
 *   1. Welcome hero 鈥?greeting, weather, alarm status
 *   2. Status domain badges 鈥?horizontal row of active device counts
 *   3. People card 鈥?person.* entities with home/away status
 *   4. Indoor climate 鈥?averaged temperature & humidity
 *   5. House power usage 鈥?total watts + per-room percentage bars
 *   6. Favorites 鈥?configurable pinned entities
 *   7. Summary 鈥?repairs, updates, entity/device counts
 *
 * html-card-pro conventions:
 *   - All colors via HA theme tokens (--hdp-* 鈫?var(--primary-color), etc.)
 *   - No inline styles for colors 鈥?all in <style> blocks
 *   - border-radius via --hdp-radius
 *   - do_not_parse: true on every card
 *   - Hover: translateY(-2px), transition: all 0.2s ease
 *   - Min touch target: 44px
 */

import type { CardSlotConfig, EntityInfo, Hass, HomeSectionKey, LovelaceCardConfig, StrategyConfig } from '../types';
import { generateDesignTokenCSS } from '../styles/design-tokens';
import type { ResolvedTokens } from '../utils/visual-config';
import { bentoWrap, resolveCardSize } from '../utils/bento-layout';
import { isToggleableDomain } from '../utils/area-entities';
import { buildHousePowerUsage } from '../utils/power-usage';
import {
  getPersons,
  getClimateSummary,
  getStatusDomains,
  getFavorites,
  getHomeSummaries,
  getWeather,
  getAlarmStatus,
  countActiveAutomations,
} from '../utils/home-data';
import type { PersonInfo, DomainStatus, FavoriteEntity } from '../utils/home-data';
import { escapeAttribute, escapeHTML, escapeInlineStyleValue, escapeURLAttribute } from '../utils/html';
import { cardSkinClass } from '../utils/card-skin';
import { collectVisibleEntities, getConfiguredHiddenPersons, getDashboardFilters } from '../utils/dashboard-model';
import { getEffectiveHDPConfig } from '../utils/effective-config';
import { resolveSlottedCard, sortSlottedCards, type SlottedCard } from '../utils/card-slots';
import { buildDomainCard, getDomainCardCSS } from './entity-cards';
import { getEntityIconSVG } from '../utils/domain-icons';
import { getDomainLabel } from '../utils/i18n';
import { dedupeInlineStyles } from '../utils/style-dedupe';
import { buildScene3DCard } from './scene-3d-card';

const DEFAULT_HOME_SECTION_ORDER: HomeSectionKey[] = ['scene_3d', 'status_badges', 'people', 'environment', 'power_usage', 'favorites', 'summary'];

type HomeCardId = 'home_welcome' | 'home_scene_3d' | 'home_status_badges' | 'home_people' | 'home_environment' | 'home_power' | 'home_favorites' | 'home_summary';
type HomeCardSizeMap = Record<HomeCardId, 'sm' | 'md' | 'lg' | 'wide' | 'tall'>;

const DEFAULT_HOME_CARD_SIZES: HomeCardSizeMap = {
  home_welcome: 'lg',
  home_scene_3d: 'wide',
  home_status_badges: 'wide',
  home_people: 'md',
  home_environment: 'lg',
  home_power: 'lg',
  home_favorites: 'wide',
  home_summary: 'lg',
};

export function buildHomeView(hass: Hass, config: StrategyConfig, tokens?: ResolvedTokens): LovelaceCardConfig[] {
  const cards: LovelaceCardConfig[] = [];

  // 1. Welcome hero (always shown)
  cards.push(buildWelcomeCard(hass, config, tokens));

  for (const section of getOrderedHomeSections(config)) {
    if (!isHomeSectionVisible(config, section)) continue;
    switch (section) {
      case 'scene_3d':
        if (getEffectiveHDPConfig(config)?.home?.scene_3d?.enabled !== false) {
          cards.push(buildScene3DCard(hass, config, tokens));
        }
        break;
      case 'status_badges': {
        const domains = getStatusDomains(hass, config);
        if (domains.length > 0) cards.push(buildStatusBadges(domains, tokens, config));
        break;
      }
      case 'people': {
        const persons = getPersons(hass, getHiddenPersons(config));
        if (persons.length > 0) cards.push(buildPeopleCard(persons, tokens, config));
        break;
      }
      case 'environment':
        cards.push(buildEnvironmentCard(hass, config, tokens));
        break;
      case 'power_usage': {
        const power = buildHousePowerUsage(hass, config);
        if (power.has_data) cards.push(buildPowerCard(power, tokens, config));
        break;
      }
      case 'favorites': {
        const favorites = getFavorites(hass, config);
        if (favorites.length > 0) cards.push(buildFavoritesCard(favorites, tokens, config));
        break;
      }
      case 'summary':
        cards.push(buildSummaryCard(hass, tokens, config));
        break;
    }
  }

  return cards;
}

/**
 * Build home page content as raw HTML string (for embedding in layout card).
 * Strips the design token <style> and card wrappers since the layout card
 * already provides them.
 */
export function buildHomeHTML(hass: Hass, config: StrategyConfig, tokens?: ResolvedTokens): string {
  const sections: SlottedCard[] = [];
  const cs = tokens?.card_sizes;
  const order = getOrderedHomeSections(config);

  sections.push(resolveSlottedCard(
    config,
    'home.welcome',
    extractCardHTML(buildWelcomeCard(hass, config, tokens)),
    resolveCardSize('home_welcome', DEFAULT_HOME_CARD_SIZES.home_welcome, cs),
    0,
  ));

  for (let index = 0; index < order.length; index++) {
    const section = order[index];
    const defaultOrder = index + 1;
    if (!isHomeSectionVisible(config, section)) continue;
    switch (section) {
      case 'scene_3d': {
        if (getEffectiveHDPConfig(config)?.home?.scene_3d?.enabled !== false) {
          const sceneCard = resolveSlottedCard(
            config,
            'home.scene_3d',
            extractCardHTML(buildScene3DCard(hass, config, tokens)),
            resolveCardSize('home_scene_3d', DEFAULT_HOME_CARD_SIZES.home_scene_3d, cs),
            defaultOrder,
          );
          if (!sceneCard.gridSpan && !cs?.home_scene_3d) sceneCard.gridSpan = { columns: 4, rows: 3 };
          sections.push(sceneCard);
        }
        break;
      }
      case 'status_badges': {
        const domains = getStatusDomains(hass, config);
        if (domains.length > 0) {
          sections.push(resolveSlottedCard(
            config,
            'home.status_badges',
            extractCardHTML(buildStatusBadges(domains, tokens, config)),
          resolveCardSize('home_status_badges', DEFAULT_HOME_CARD_SIZES.home_status_badges, cs),
            defaultOrder,
          ));
        }
        break;
      }
      case 'people': {
        const persons = getPersons(hass, getHiddenPersons(config));
        if (persons.length > 0) {
          sections.push(resolveSlottedCard(
            config,
            'home.people',
            extractCardHTML(buildPeopleCard(persons, tokens, config)),
          resolveCardSize('home_people', DEFAULT_HOME_CARD_SIZES.home_people, cs),
            defaultOrder,
          ));
        }
        break;
      }
      case 'environment':
        sections.push(resolveSlottedCard(
          config,
          'home.environment',
          extractCardHTML(buildEnvironmentCard(hass, config, tokens)),
        resolveCardSize('home_environment', DEFAULT_HOME_CARD_SIZES.home_environment, cs),
          defaultOrder,
        ));
        break;
      case 'power_usage': {
        const power = buildHousePowerUsage(hass, config);
        if (power.has_data) {
          sections.push(resolveSlottedCard(
            config,
            'home.power_usage',
            extractCardHTML(buildPowerCard(power, tokens, config)),
          resolveCardSize('home_power', DEFAULT_HOME_CARD_SIZES.home_power, cs),
            defaultOrder,
          ));
        }
        break;
      }
      case 'favorites': {
        const favorites = getFavorites(hass, config);
        if (favorites.length > 0) {
          sections.push(resolveSlottedCard(
            config,
            'home.favorites',
            extractCardHTML(buildFavoritesCard(favorites, tokens, config)),
          resolveCardSize('home_favorites', DEFAULT_HOME_CARD_SIZES.home_favorites, cs),
            defaultOrder,
          ));
        }
        break;
      }
      case 'summary':
        {
          const summary = resolveSlottedCard(
          config,
          'home.summary',
          extractCardHTML(buildSummaryCard(hass, tokens, config)),
          resolveCardSize('home_summary', DEFAULT_HOME_CARD_SIZES.home_summary, cs),
          defaultOrder,
          );
          if (!summary.gridSpan && !cs?.home_summary) summary.gridSpan = { columns: 2, rows: 3 };
          sections.push(summary);
        }
        break;
    }
  }

  const customSlots = config.hdp_config?.cards?.slots || {};
  const customSlotIds = Object.keys(customSlots)
    .filter(slotId => {
      const slot = customSlots[slotId];
      return slotId.startsWith('home.custom.') && Boolean(slot?.yaml || slot?.kind);
    })
    .sort();
  for (let index = 0; index < customSlotIds.length; index++) {
    const slotId = customSlotIds[index];
    const slot = customSlots[slotId] || {};
    const fallback = buildAddedHomeCard(hass, config, slot, tokens);
    const context = buildAddedHomeCardContext(hass, slot);
    const defaultSize = slot.kind === 'domain' || slot.kind === 'entity' ? 'lg' : 'md';
    sections.push(resolveSlottedCard(
      config,
      slotId,
      fallback,
      defaultSize,
      100 + index,
      context,
    ));
  }

  return dedupeInlineStyles(
    sortSlottedCards(sections)
      .map(card => bentoWrap(card.html, card.size, card.gridSpan, card.slotId, card.freeform))
      .join('\n'),
  );
}

function buildAddedHomeCard(
  hass: Hass,
  config: StrategyConfig,
  slot: CardSlotConfig,
  tokens?: ResolvedTokens,
): string {
  if (slot.kind === 'domain' && slot.domain) {
    const entities = collectVisibleEntities(hass, getDashboardFilters(config))
      .filter(entity => entity.domain === slot.domain)
      .sort((a, b) => Number(b.active) - Number(a.active) || a.name.localeCompare(b.name));
    const title = slot.title || getAddedDomainLabel(slot.domain);
    const cards = entities.length
      ? entities.map(entity => buildAddedEntityCard(entity, hass, tokens)).join('')
      : '<div class="hdp-added-card-empty">当前筛选条件下没有可显示的设备</div>';
    return `${getAddedHomeCardStyles()}
      <section class="hdp-added-card hdp-added-domain-card">
        <header class="hdp-added-card-head"><strong>${escapeHTML(title)}</strong><span>${entities.length}</span></header>
        <div class="hdp-added-card-grid">${cards}</div>
      </section>`;
  }

  if (slot.kind === 'entity' && slot.entity_id) {
    const entity = buildAddedEntityInfo(hass, slot.entity_id);
    if (!entity) {
      return `${getAddedHomeCardStyles()}<div class="hdp-added-card-empty">实体 ${escapeHTML(slot.entity_id)} 不存在或暂不可用</div>`;
    }
    return `${getAddedHomeCardStyles()}
      <section class="hdp-added-card hdp-added-entity-card">
        <header class="hdp-added-card-head"><strong>${escapeHTML(slot.title || entity.name)}</strong><span>${escapeHTML(entity.area_name || entity.domain)}</span></header>
        <div class="hdp-added-card-entity">${buildAddedEntityCard(entity, hass, tokens)}</div>
      </section>`;
  }

  return `${getAddedHomeCardStyles()}
    <div class="hdp-custom-card-placeholder">
      <strong>${escapeHTML(slot.title || '自定义卡片')}</strong>
      <span>进入编辑模式后可使用 YAML 替换内容</span>
    </div>`;
}

function buildAddedHomeCardContext(hass: Hass, slot: CardSlotConfig) {
  if (slot.kind === 'entity' && slot.entity_id) {
    const entity = buildAddedEntityInfo(hass, slot.entity_id);
    return entity ? {
      entity: entity.entity_id,
      name: entity.name,
      state: entity.state,
      area: entity.area_name,
      domain: entity.domain,
    } : undefined;
  }
  if (slot.kind === 'domain' && slot.domain) {
    return { domain: slot.domain, name: slot.title || getAddedDomainLabel(slot.domain) };
  }
  return { name: slot.title || '自定义卡片' };
}

function buildAddedEntityInfo(hass: Hass, entityId: string): EntityInfo | null {
  const stateObj = hass.states[entityId];
  if (!stateObj) return null;
  const attrs = stateObj.attributes || {};
  const registry = hass.entities?.[entityId];
  const areaId = registry?.area_id || (registry?.device_id ? hass.devices?.[registry.device_id]?.area_id : undefined);
  return {
    entity_id: entityId,
    name: String(attrs.friendly_name || entityId.split('.').slice(1).join(' ').replace(/_/g, ' ')),
    domain: entityId.split('.')[0],
    icon: typeof attrs.icon === 'string' ? attrs.icon : null,
    state: String(stateObj.state == null ? 'unknown' : stateObj.state),
    unit: typeof attrs.unit_of_measurement === 'string' ? attrs.unit_of_measurement : null,
    device_class: typeof attrs.device_class === 'string' ? attrs.device_class : null,
    area_name: areaId ? String(hass.areas?.[areaId]?.name || '') : '',
  };
}

function buildAddedEntityCard(entity: EntityInfo, hass: Hass, tokens?: ResolvedTokens): string {
  const specialized = buildDomainCard(entity, hass.states[entity.entity_id], tokens?.card_style);
  if (specialized) return specialized;
  const action = isToggleableDomain(entity.domain) ? 'toggle' : 'more-info';
  const active = ['on', 'open', 'playing', 'unlocked', 'cleaning', 'active'].includes(entity.state);
  const state = entity.unit ? `${entity.state} ${entity.unit}` : entity.state;
  return `<button type="button" class="hdp-added-entity-row" data-entity="${escapeAttribute(entity.entity_id)}" data-action="${action}">
    <span class="hdp-added-entity-ico">${getEntityIconSVG(entity.domain, active)}</span>
    <span><strong>${escapeHTML(entity.name)}</strong><small>${escapeHTML(state)}</small></span>
  </button>`;
}

function getAddedDomainLabel(domain: string): string {
  return getDomainLabel(domain, domain);
}

function getAddedHomeCardStyles(): string {
  return `<style data-hdp-style="domain-cards">${getDomainCardCSS()}</style><style data-hdp-style="home-added">
    .hdp-added-card{height:100%;min-height:0;display:flex;flex-direction:column;gap:12px;padding:var(--hdp-card-padding);border:1px solid var(--hdp-border);border-radius:var(--hdp-radius);background:var(--hdp-surface-card,var(--hdp-card-bg));box-shadow:var(--hdp-shadow-card);color:var(--hdp-text)}
    .hdp-added-card-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex:0 0 auto}.hdp-added-card-head strong{font-size:15px}.hdp-added-card-head span{padding:3px 8px;border-radius:999px;background:var(--hdp-primary-light);color:var(--hdp-primary);font-size:12px;font-weight:800}
    .hdp-added-card-grid{min-height:0;overflow:auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px}.hdp-added-card-entity{min-height:0;overflow:auto}.hdp-added-card-entity>.hdp-card{height:100%}
    .hdp-added-entity-row{appearance:none;width:100%;min-width:0;min-height:64px;display:flex;align-items:center;gap:12px;padding:12px;border:1px solid var(--hdp-border);border-radius:var(--hdp-radius-sm);background:var(--hdp-control-bg,var(--hdp-card-bg));color:var(--hdp-text);font:inherit;text-align:left;cursor:pointer}.hdp-added-entity-row:hover{border-color:var(--hdp-primary);background:var(--hdp-control-bg-hover,var(--hdp-primary-light))}.hdp-added-entity-row ha-state-icon,.hdp-added-entity-ico{flex:0 0 auto;width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;color:var(--hdp-primary)}.hdp-added-entity-ico svg{width:20px;height:20px}.hdp-added-entity-row span{min-width:0;display:grid;gap:2px}.hdp-added-entity-row strong,.hdp-added-entity-row small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hdp-added-entity-row small{color:var(--hdp-text-secondary)}
    .hdp-added-card-empty,.hdp-custom-card-placeholder{height:100%;min-height:96px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:18px;border:1px dashed var(--hdp-border);border-radius:var(--hdp-radius);background:var(--hdp-surface-muted,var(--hdp-card-bg));color:var(--hdp-text-secondary);text-align:center}.hdp-custom-card-placeholder strong{color:var(--hdp-text)}
  </style>`;
}
/**
 * Extract the inner HTML content from a card config, stripping
 * the design token <style> block (the layout card provides tokens globally).
 */
function extractCardHTML(card: LovelaceCardConfig): string {
  const content = (card.content as string) || '';
  // Remove the design token style block (first <style>...</style> generated by generateDesignTokenCSS)
  return content.replace(/<style>[\s\S]*?<\/style>/, '').trim();
}

function isHomeSectionVisible(config: StrategyConfig, key: HomeSectionKey): boolean {
  return !getHiddenHomeSections(config).includes(key);
}

function getHiddenHomeSections(config: StrategyConfig): HomeSectionKey[] {
  return (getEffectiveHDPConfig(config)?.home?.hidden_sections || []) as HomeSectionKey[];
}

function getOrderedHomeSections(config: StrategyConfig): HomeSectionKey[] {
  const configured = getEffectiveHDPConfig(config)?.home?.section_order || [];
  const order = configured.filter((key): key is HomeSectionKey =>
    DEFAULT_HOME_SECTION_ORDER.includes(key as HomeSectionKey));

  for (const key of DEFAULT_HOME_SECTION_ORDER) {
    if (!order.includes(key)) order.push(key);
  }

  return order;
}

function getHiddenInfoCards(config?: StrategyConfig): string[] {
  return config?.hdp_config?.home?.hidden_info_cards || [];
}

function getHiddenPersons(config: StrategyConfig): string[] {
  return getConfiguredHiddenPersons(config);
}

function getHeaderConfig(config: StrategyConfig): {
  showWeather: boolean;
  showNotifications: boolean;
  showTime: boolean;
  weatherEntity: string | undefined;
  alarmEntity: string | undefined;
} {
  const header = config.hdp_config?.header;
  return {
    showWeather: header?.show_weather !== false,
    showNotifications: header?.show_notifications !== false,
    showTime: header?.show_time !== false,
    weatherEntity: header?.weather_entity || config.weather_entity,
    alarmEntity: header?.alarm_entity || config.alarm_entity,
  };
}

// 鈹€鈹€鈹€ Greeting 鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 6) return '夜深了';
  if (hour < 12) return '早上好';
  if (hour < 14) return '中午好';
  if (hour < 18) return '下午好';
  if (hour < 22) return '晚上好';
  return '夜深了';
}

function getDateString(): string {
  const now = new Date();
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return `${now.getMonth() + 1}月${now.getDate()}日 ${weekdays[now.getDay()]}`;
}

function getTimeString(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function countPersistentNotifications(hass: Hass): number {
  let count = 0;
  for (const id of Object.keys(hass.states || {})) {
    if (id.startsWith('persistent_notification.')) count++;
  }
  return count;
}

// ─── 1. Welcome Card ────────────────────────────────────────────────────────

function buildWelcomeCard(hass: Hass, config: StrategyConfig, tokens?: ResolvedTokens): LovelaceCardConfig {
  const header = getHeaderConfig(config);
  const greeting = getGreeting();
  const userName = hass.user?.name || '';
  const dateStr = header.showTime ? getDateString() : '';
  const timeStr = header.showTime ? getTimeString() : '';
  const weather = header.showWeather ? getWeather(hass, header.weatherEntity) : null;
  const alarm = header.showNotifications ? getAlarmStatus(hass, header.alarmEntity, config) : null;
  const notifCount = header.showNotifications ? countPersistentNotifications(hass) : 0;
  const alarmDisplay = alarm ? escapeHTML(alarm.display) : '';

  const dateHTML = dateStr
    ? `<span class="hw-date">${dateStr}</span><span class="hw-clock" data-hdp-live-clock="true">${timeStr}</span>`
    : '';
  const notifHTML = notifCount > 0
    ? `<span class="hw-notif" data-hdp-notif-badge="true" title="Home Assistant 通知">${notifCount} 条通知</span>`
    : '';
  const weatherEntityId = weather?.entity_id || header.weatherEntity;
  const alarmEntityId = alarm?.entity_id || header.alarmEntity;
  const weatherAttrs = weatherEntityId
    ? ` data-entity="${escapeAttribute(weatherEntityId)}" data-action="more-info" role="button" tabindex="0"`
    : '';
  const alarmAttrs = alarmEntityId
    ? ` data-entity="${escapeAttribute(alarmEntityId)}" data-action="more-info" role="button" tabindex="0"`
    : '';
  const weatherHTML = weather?.has_data
    ? `<div class="hw-weather"${weatherAttrs}>
        <span class="hw-w-icon">${weather.icon_svg}</span>
        <span class="hw-w-temp">${escapeHTML(weather.temp)}</span>
        <span class="hw-w-cond">${escapeHTML(weather.condition_display)}</span>
      </div>`
    : '';

  const alarmHTML = alarm?.has_alarm
    ? `<div class="hw-alarm hw-alarm--${alarm.badge_class}"${alarmAttrs}>
        <span class="hw-a-dot"></span>
        <span class="hw-a-text">${alarmDisplay}</span>
      </div>`
    : '';
  const metaSlots: SlottedCard[] = [];
  if (weatherHTML) {
    metaSlots.push(resolveSlottedCard(config, 'home.welcome.weather', weatherHTML, 'sm', 0, {
      entity: weatherEntityId,
      name: weather?.condition_display,
      state: weather?.temp,
      domain: 'weather',
    }));
  }
  if (alarmHTML) {
    metaSlots.push(resolveSlottedCard(config, 'home.welcome.alarm', alarmHTML, 'sm', 1, {
      entity: alarmEntityId,
      name: alarm?.display,
      state: alarm?.display,
      domain: 'alarm_control_panel',
    }));
  }
  if (notifHTML) {
    metaSlots.push(resolveSlottedCard(config, 'home.welcome.notifications', notifHTML, 'sm', 2));
  }
  const metaHTML = sortSlottedCards(metaSlots).map(slot => slot.html).join('');

  return {
    type: 'custom:html-pro-card',
    title: '',
    do_not_parse: true,
    content: /* html */ `
${generateDesignTokenCSS(tokens)}
<style>
  .hw {
    background: var(--hdp-gradient-primary);
    border-radius: var(--hdp-radius-lg);
    padding: 26px 28px;
    height: 100%;
    min-height: 0;
    box-sizing: border-box;
    position: relative;
    overflow: hidden;
    border: 1px solid rgba(255,255,255,0.16);
    box-shadow: 0 14px 36px -12px color-mix(in srgb, var(--hdp-primary) 42%, transparent), inset 0 1px 0 rgba(255,255,255,0.22);
  }
  .hw::before {
    content: '';
    position: absolute;
    inset: 0;
    background:
      radial-gradient(64% 90% at 92% 10%, rgba(255,255,255,0.22) 0%, transparent 62%),
      radial-gradient(45% 65% at 8% 100%, rgba(0,0,0,0.14) 0%, transparent 70%);
    pointer-events: none;
  }
  .hw::after {
    content: '';
    position: absolute;
    bottom: -44px; right: -28px;
    width: 190px; height: 190px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(255,255,255,0.12) 0%, transparent 72%);
    pointer-events: none;
  }
  .hw-body { position: relative; z-index: 1; display: flex; flex-direction: column; height: 100%; justify-content: space-between; }
  .hw-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 10px;
  }
  .hw-date {
    font: inherit;
    font-size: 12px;
    font-weight: 600;
    color: rgba(255,255,255,0.78);
    letter-spacing: 0.04em;
  }
  .hw-clock {
    font: inherit;
    font-size: 14px;
    font-weight: 700;
    color: rgba(255,255,255,0.92);
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.02em;
  }
  .hw-notif {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: rgba(245, 158, 11, 0.24);
    border: 1px solid rgba(255,255,255,0.24);
    border-radius: var(--hdp-radius-pill);
    padding: 5px 12px;
    font-size: 12px;
    font-weight: 600;
    color: var(--hdp-text-inverse, #fff);
  }
  .hw-greeting {
    font: inherit;
    font-size: clamp(24px, 2.2vw, 30px);
    font-weight: 700;
    letter-spacing: -0.025em;
    color: var(--hdp-text-inverse, var(--primary-background-color, Canvas));
    margin-bottom: 18px;
    line-height: 1.18;
  }
  .hw-greeting-name {
    font-weight: 400;
    font-size: clamp(17px, 1.5vw, 20px);
    opacity: 0.88;
  }
  .hw-meta {
    display: flex;
    gap: 10px;
    align-items: center;
    flex-wrap: wrap;
  }
  .hw-meta > .hdp-card-slot {
    flex: 0 1 auto;
    min-width: 0;
    height: auto;
  }
  .hw-meta > .hdp-card-slot[data-card-slot-size="md"],
  .hw-meta > .hdp-card-slot[data-card-slot-size="lg"],
  .hw-meta > .hdp-card-slot[data-card-slot-size="tall"],
  .hw-meta > .hdp-card-slot[data-card-slot-size="wide"] {
    flex: 1 1 100%;
  }
  .hw-weather {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: rgba(255,255,255,0.14);
    border: 1px solid rgba(255,255,255,0.2);
    border-radius: var(--hdp-radius-pill);
    padding: 7px 14px;
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    transition: background 0.18s ease, transform 0.18s ease;
  }
  .hw-weather[data-action],
  .hw-alarm[data-action] {
    cursor: pointer;
  }
  .hw-weather[data-action]:hover,
  .hw-alarm[data-action]:hover {
    background: rgba(255,255,255,0.22);
    transform: translateY(-1px);
  }
  .hw-weather[data-action]:focus-visible,
  .hw-alarm[data-action]:focus-visible {
    outline: 2px solid rgba(255,255,255,0.85);
    outline-offset: 2px;
  }
  .hw-w-icon {
    width: 18px; height: 18px;
    display: flex; align-items: center;
    color: var(--hdp-text-inverse, var(--primary-background-color, Canvas));
  }
  .hw-w-icon svg { width: 18px; height: 18px; }
  .hw-w-temp {
    font: inherit;
    font-size: 15px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--hdp-text-inverse, var(--primary-background-color, Canvas));
  }
  .hw-w-cond {
    font: inherit;
    font-size: 12px;
    color: rgba(255,255,255,0.82);
  }
  .hw-alarm {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 14px;
    border-radius: var(--hdp-radius-pill);
    border: 1px solid rgba(255,255,255,0.18);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    font: inherit;
    font-size: 12px;
    font-weight: 600;
    transition: background 0.18s ease, transform 0.18s ease;
  }
  .hw-a-dot {
    width: 7px; height: 7px;
    border-radius: 50%;
  }
  .hw-alarm--ok { background: rgba(34,197,94,0.2); color: #86EFAC; }
  .hw-alarm--ok .hw-a-dot { background: #22C55E; }
  .hw-alarm--warn { background: rgba(245,158,11,0.2); color: #FCD34D; }
  .hw-alarm--warn .hw-a-dot { background: #F59E0B; }
  .hw-alarm--danger { background: rgba(239,68,68,0.2); color: #FCA5A5; }
  .hw-alarm--danger .hw-a-dot { background: #EF4444; }
  .hw-alarm--info { background: rgba(255,255,255,0.12); color: rgba(255,255,255,0.8); }
  .hw-alarm--info .hw-a-dot { background: rgba(255,255,255,0.5); }
  @media (max-width: 480px) {
    .hw { padding: 18px; }
    .hw-greeting { font-size: 20px; }
    .hw-greeting-name { font-size: 15px; }
  }
</style>
<div class="hw">
  <div class="hw-body">
    <div class="hw-top">
      ${dateHTML}
    </div>
    <div class="hw-greeting">${escapeHTML(greeting)}<span class="hw-greeting-name">${userName ? '，' + escapeHTML(userName) : ''}</span></div>
    <div class="hw-meta">
      ${metaHTML}
    </div>
  </div>
</div>`,
  };
}

// 鈹€鈹€鈹€ 2. Status Domain Badges 鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€

function buildStatusBadges(domains: DomainStatus[], tokens?: ResolvedTokens, config?: StrategyConfig): LovelaceCardConfig {
  const badges = config
    ? sortSlottedCards(domains.map((d, index) => {
      const countText = d.active > 0 ? `<span class="sd-cnt">${d.active}</span>` : '';
      const badgeHTML = `<button type="button" class="sd-badge sd-badge--${d.color_class}" data-domain="${escapeAttribute(d.domain)}" data-action="show-device-domain">
        <span class="sd-icon">${d.icon_svg}</span>
        <span class="sd-label">${d.label}</span>
        ${countText}
      </button>`;
      return resolveSlottedCard(config, `home.status_badges.${d.domain}`, badgeHTML, 'sm', index);
    })).map(slot => slot.html)
    : domains.map((d) => {
      const countText = d.active > 0 ? `<span class="sd-cnt">${d.active}</span>` : '';
      return `<button type="button" class="sd-badge sd-badge--${d.color_class}" data-domain="${escapeAttribute(d.domain)}" data-action="show-device-domain">
        <span class="sd-icon">${d.icon_svg}</span>
        <span class="sd-label">${d.label}</span>
        ${countText}
      </button>`;
    });

  return {
    type: 'custom:html-pro-card',
    title: '',
    do_not_parse: true,
    content: /* html */ `
${generateDesignTokenCSS(tokens)}
<style>
  .sd-wrap {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    padding: 2px 0;
  }
  .sd-wrap > .hdp-card-slot {
    min-width: 0;
    flex: 0 1 auto;
    height: auto;
  }
  .sd-wrap > .hdp-card-slot[data-card-slot-size="md"] {
    flex: 1 1 calc(50% - 8px);
  }
  .sd-wrap > .hdp-card-slot[data-card-slot-size="lg"],
  .sd-wrap > .hdp-card-slot[data-card-slot-size="tall"],
  .sd-wrap > .hdp-card-slot[data-card-slot-size="wide"] {
    flex: 1 1 100%;
  }
  .sd-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    padding: 6px 14px 6px 8px;
    border-radius: var(--hdp-radius-pill);
    background: var(--hdp-surface-card, var(--hdp-card-bg));
    border: 1px solid var(--hdp-border);
    box-shadow: var(--hdp-shadow-card);
    transition: all 0.2s cubic-bezier(0.22, 1, 0.36, 1);
    cursor: pointer;
    appearance: none;
    font: inherit;
  }
  .sd-badge:hover {
    transform: translateY(-1.5px);
    box-shadow: var(--hdp-shadow-elevated);
    border-color: color-mix(in srgb, var(--hdp-primary) 55%, var(--hdp-border));
    background: var(--hdp-surface-raised, var(--hdp-card-bg));
  }
  .sd-badge:active {
    transform: scale(0.97);
  }
  .sd-badge:focus-visible {
    outline: 2px solid var(--hdp-primary);
    outline-offset: 2px;
  }
  .sd-icon {
    width: 26px; height: 26px;
    border-radius: 50%;
    display: inline-flex; align-items: center; justify-content: center;
    background: var(--hdp-surface-muted, var(--hdp-divider));
    flex-shrink: 0;
  }
  .sd-icon svg { width: 14px; height: 14px; }
  .sd-label {
    font: inherit;
    font-size: 13px;
    font-weight: 600;
    color: var(--hdp-text);
  }
  .sd-cnt {
    font: inherit;
    font-size: 11px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--hdp-text-inverse, var(--primary-background-color, Canvas));
    background: var(--hdp-primary);
    border-radius: 999px;
    padding: 1px 7px;
    min-width: 18px;
    text-align: center;
    line-height: 16px;
  }
  .sd-badge--warning .sd-icon { color: var(--hdp-warning); background: var(--hdp-warning-light); }
  .sd-badge--info .sd-icon { color: var(--hdp-info); background: var(--hdp-info-light); }
  .sd-badge--success .sd-icon { color: var(--hdp-success); background: var(--hdp-success-light); }
  .sd-badge--danger .sd-icon { color: var(--hdp-danger); background: var(--hdp-danger-light); }
  .sd-badge--accent .sd-icon { color: var(--hdp-accent); background: var(--hdp-primary-light); }
</style>
<div class="sd-wrap">${badges.join('')}</div>`,
  };
}

// 鈹€鈹€鈹€ 3. People Card 鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€

function buildPeopleCard(persons: PersonInfo[], tokens?: ResolvedTokens, config?: StrategyConfig): LovelaceCardConfig {
  const homeCount = persons.filter(p => p.is_home).length;
  const people: Array<string | SlottedCard> = persons.map((p, index) => {
    const avatarHTML = p.picture
      ? `<div class="pp-avatar" style="background-image: url('${escapeInlineStyleValue(escapeURLAttribute(p.picture))}')"></div>`
      : `<div class="pp-avatar pp-avatar--fallback">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
        </div>`;
    const stateCls = p.is_home ? 'pp-state--home' : 'pp-state--away';
    const personHTML = `<button type="button" class="pp-item" data-entity="${escapeAttribute(p.entity_id)}" data-action="more-info">
      ${avatarHTML}
      <div class="pp-name">${escapeHTML(p.name)}</div>
      <div class="pp-state ${stateCls}">${escapeHTML(p.display)}</div>
    </button>`;
    return config
      ? resolveSlottedCard(config, `home.people.${p.entity_id}`, personHTML, 'sm', index, {
        entity: p.entity_id,
        name: p.name,
        state: p.state,
        domain: 'person',
      })
      : personHTML;
  });
  const renderedPeople = config
    ? sortSlottedCards(people.filter((person): person is SlottedCard => typeof person !== 'string')).map(person => person.html).join('')
    : people.join('');
  const emptyHTML = config && !renderedPeople
    ? '<div class="pp-empty">家庭成员已隐藏，可在管理隐藏中恢复</div>'
    : '';

  return {
    type: 'custom:html-pro-card',
    title: '',
    do_not_parse: true,
    content: /* html */ `
${generateDesignTokenCSS(tokens)}
<style>
  [data-card-slot="home.people"] {
    background: var(--hdp-surface-card, var(--hdp-card-bg));
    border: 1px solid var(--hdp-border);
    border-radius: var(--hdp-radius);
    box-shadow: var(--hdp-shadow-card);
    padding: 18px 20px;
    box-sizing: border-box;
  }
  .pp-hdr {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 14px;
  }
  .pp-title {
    font: inherit;
    font-size: 15px;
    font-weight: 700;
    letter-spacing: -0.01em;
    color: var(--hdp-text);
  }
  .pp-count {
    font: inherit;
    font-size: 11px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--hdp-success);
    background: var(--hdp-success-light);
    padding: 3px 10px;
    border-radius: var(--hdp-radius-pill);
  }
  .pp-grid {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
    min-width: 0;
  }
  .pp-grid > .hdp-card-slot {
    display: flex;
    flex: 1 1 64px;
    max-width: 96px;
    min-width: 0;
    height: auto;
  }
  .pp-grid > .hdp-card-slot[data-card-slot-size="md"],
  .pp-grid > .hdp-card-slot[data-card-slot-size="lg"],
  .pp-grid > .hdp-card-slot[data-card-slot-size="tall"],
  .pp-grid > .hdp-card-slot[data-card-slot-size="wide"] {
    flex-basis: min(100%, 220px);
    max-width: min(100%, 220px);
  }
  .pp-item {
    display: flex;
    flex: 1 1 64px;
    max-width: 96px;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    min-width: 0;
    text-align: center;
    appearance: none;
    border: 0;
    background: transparent;
    font: inherit;
    color: inherit;
    cursor: pointer;
  }
  .pp-item:hover .pp-avatar { box-shadow: 0 0 0 2px var(--hdp-primary); }
  .pp-item:focus-visible { outline: 2px solid var(--hdp-primary); outline-offset: 3px; border-radius: var(--hdp-radius-sm); }
  .pp-avatar {
    width: 48px; height: 48px;
    border-radius: 50%;
    background-size: cover;
    background-position: center;
    background-color: var(--hdp-divider);
    border: 2px solid var(--hdp-border);
    transition: box-shadow 0.2s ease, transform 0.2s ease;
  }
  .pp-item:hover .pp-avatar { transform: scale(1.04); }
  .pp-avatar--fallback {
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--hdp-text-muted);
    background: var(--hdp-divider);
  }
  .pp-avatar--fallback svg { width: 22px; height: 22px; }
  .pp-name {
    font: inherit;
    font-size: 12px;
    font-weight: 600;
    color: var(--hdp-text);
    width: 100%;
    max-width: 96px;
    min-width: 0;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    white-space: normal;
    overflow-wrap: anywhere;
    line-height: 1.2;
  }
  .pp-state {
    font: inherit;
    font-size: 10px;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: var(--hdp-radius-pill);
  }
  .pp-state--home { background: var(--hdp-success-light); color: var(--hdp-success); }
  .pp-state--away { background: var(--hdp-divider); color: var(--hdp-text-muted); }
</style>
<div class="pp-hdr">
  <span class="pp-title">家庭成员</span>
  <span class="pp-count">${homeCount} 人在家</span>
</div>
<div class="pp-grid">${renderedPeople}${emptyHTML}</div>`,
  };
}

// 鈹€鈹€鈹€ 4. Environment Card (Climate + Security) 鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€

function buildEnvironmentCard(hass: Hass, config: StrategyConfig, tokens?: ResolvedTokens): LovelaceCardConfig {
  const header = getHeaderConfig(config);
  const climate = getClimateSummary(hass, config);
  const alarm = header.showNotifications ? getAlarmStatus(hass, header.alarmEntity, config) : null;
  const alarmDisplay = alarm ? escapeHTML(alarm.display) : '';
  const skinCls = cardSkinClass(tokens?.card_style);

  // Each metric is its own slot so users can customize one card without replacing the whole section.
  const items: SlottedCard[] = [];

  if (climate.has_data) {
    items.push(resolveSlottedCard(config, 'home.environment.temperature', `<button type="button" class="env-item ${skinCls}" data-action="show-environment-history" data-metric="temperature">
      <div class="env-icon env-icon--temp">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/></svg>
      </div>
      <div class="env-data">
        <div class="env-val">${climate.avg_temp}</div>
        <div class="env-lbl">室内温度</div>
      </div>
    </button>`, 'sm', 0));
  }

  if (climate.has_data && climate.avg_humidity !== '--') {
    items.push(resolveSlottedCard(config, 'home.environment.humidity', `<button type="button" class="env-item ${skinCls}" data-action="show-environment-history" data-metric="humidity">
      <div class="env-icon env-icon--hum">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2C8 8 4 12 4 16a8 8 0 0 0 16 0c0-4-4-8-8-14z"/></svg>
      </div>
      <div class="env-data">
        <div class="env-val">${climate.avg_humidity}</div>
        <div class="env-lbl">室内湿度</div>
      </div>
    </button>`, 'sm', 1));
  }

  // Security summary
  if (alarm) {
    const secIcon = alarm.has_alarm
      ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`
      : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;
    const secEntityId = alarm.entity_id || header.alarmEntity;
    const secActionAttrs = secEntityId
      ? ` data-entity="${escapeAttribute(secEntityId)}" data-action="more-info" role="button" tabindex="0"`
      : '';

    items.push(resolveSlottedCard(config, 'home.environment.security', `<div class="env-item ${skinCls}"${secActionAttrs}>
      <div class="env-icon env-icon--sec">
        ${secIcon}
      </div>
      <div class="env-data">
        <div class="env-val">${alarmDisplay}</div>
        <div class="env-lbl">安防状态</div>
      </div>
    </div>`, 'sm', 2));
  }

  // Active automations count
  const autoCount = countActiveAutomations(hass);
  if (autoCount > 0) {
    items.push(resolveSlottedCard(config, 'home.environment.automations', `<button type="button" class="env-item ${skinCls}" data-action="open-automation-config">
      <div class="env-icon env-icon--auto">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>
      </div>
      <div class="env-data">
        <div class="env-val">${autoCount}</div>
        <div class="env-lbl">自动化运行</div>
      </div>
    </button>`, 'sm', 3));
  }

  const renderedItems = sortSlottedCards(items).map(item => item.html).join('');

  return {
    type: 'custom:html-pro-card',
    title: '',
    do_not_parse: true,
    content: /* html */ `
${generateDesignTokenCSS(tokens)}
<style>
  .env-card {
    height: 100%;
    min-height: 0;
    display: flex;
    flex-direction: column;
    padding: 12px;
    box-sizing: border-box;
  }
  .env-hdr {
    position: relative;
    z-index: 2;
    display: flex;
    align-items: center;
    margin-bottom: 8px;
  }
  .env-title {
    font: inherit;
    font-size: 15px;
    font-weight: 700;
    color: var(--hdp-text);
  }
  .env-grid {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(150px, 100%), 180px));
    grid-auto-rows: minmax(68px, 1fr);
    justify-content: start;
    align-content: start;
    gap: 10px;
  }
  .env-grid > .hdp-card-slot {
    min-width: 0;
    height: 100%;
  }
  .env-grid > .hdp-card-slot[data-card-slot-size="sm"] { grid-column: span 1; }
  .env-grid > .hdp-card-slot[data-card-slot-size="md"],
  .env-grid > .hdp-card-slot[data-card-slot-size="lg"],
  .env-grid > .hdp-card-slot[data-card-slot-size="tall"] { grid-column: span 2; }
  .env-grid > .hdp-card-slot[data-card-slot-size="wide"] { grid-column: 1 / -1; }
  .env-item {
    appearance: none;
    font: inherit;
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    text-align: left;
    gap: 12px;
    background: var(--hdp-surface-card, var(--hdp-card-bg));
    color: inherit;
    border-radius: var(--hdp-radius);
    padding: 12px;
    border: 1px solid var(--hdp-border);
    transition: all 0.2s ease;
    cursor: default;
  }
  button.env-item,
  .env-item[data-action] { cursor: pointer; }
  button.env-item:hover,
  .env-item[data-action]:hover {
    background: var(--hdp-surface-raised, var(--hdp-card-bg));
    transform: translateY(-2px);
    box-shadow: var(--hdp-shadow-elevated);
    border-color: color-mix(in srgb, var(--hdp-primary) 42%, var(--hdp-border));
  }
  button.env-item:active,
  .env-item[data-action]:active {
    transform: scale(0.985);
  }
  button.env-item:focus-visible,
  .env-item[data-action]:focus-visible {
    outline: 2px solid var(--hdp-primary);
    outline-offset: 2px;
  }
  .env-icon {
    width: 42px; height: 42px;
    border-radius: var(--hdp-radius-sm);
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .env-icon svg { width: 21px; height: 21px; }
  .env-icon--temp { background: var(--hdp-danger-light); color: var(--hdp-danger); }
  .env-icon--hum { background: var(--hdp-info-light); color: var(--hdp-info); }
  .env-icon--sec { background: var(--hdp-success-light); color: var(--hdp-success); }
  .env-icon--auto { background: var(--hdp-primary-light); color: var(--hdp-accent); }
  .env-data {
    min-width: 0;
    flex: 1;
    overflow: hidden;
  }
  .env-val {
    font: inherit;
    font-size: 21px;
    font-weight: 700;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
    color: var(--hdp-text);
    line-height: 1.2;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .env-lbl {
    font: inherit;
    font-size: 11px;
    font-weight: 500;
    color: var(--hdp-text-secondary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  @media (max-width: 720px) {
    .env-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .env-grid > .hdp-card-slot[data-card-slot-size="wide"] { grid-column: 1 / -1; }
  }
  @media (max-width: 420px) {
    .env-grid { grid-template-columns: minmax(0, 1fr); }
    .env-grid > .hdp-card-slot[data-card-slot-size="sm"],
    .env-grid > .hdp-card-slot[data-card-slot-size="md"],
    .env-grid > .hdp-card-slot[data-card-slot-size="lg"],
    .env-grid > .hdp-card-slot[data-card-slot-size="tall"],
    .env-grid > .hdp-card-slot[data-card-slot-size="wide"] { grid-column: 1 / -1; }
  }
</style>
<div class="env-card">
  <div class="env-hdr">
    <span class="env-title">家居环境</span>
  </div>
  <div class="env-grid">${renderedItems}</div>
</div>`,
  };
}

// 鈹€鈹€鈹€ 5. Power Usage Card 鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€

function buildPowerCard(power: ReturnType<typeof buildHousePowerUsage>, tokens?: ResolvedTokens, config?: StrategyConfig): LovelaceCardConfig {
  const roomRows: Array<string | SlottedCard> = power.rooms.slice(0, 6).map((r, index) => {
    const percent = Number.isFinite(Number(r.percent)) ? Math.max(0, Math.min(100, Number(r.percent))) : 0;
    const roomHTML = `
      <div class="pw-room">
        <div class="pw-room-top">
          <span class="pw-room-name">${escapeHTML(r.area_name)}</span>
          <span class="pw-room-val">${escapeHTML(r.display)}</span>
        </div>
        <div class="pw-bar">
          <div class="pw-bar-fill" style="width: ${Math.max(percent, 2)}%"></div>
        </div>
        <div class="pw-room-pct">${percent}%</div>
      </div>
    `;
    return config
      ? resolveSlottedCard(config, `home.power_usage.${r.area_id}`, roomHTML, 'sm', index, {
        name: r.area_name,
        state: r.display,
        area: r.area_name,
        domain: 'sensor',
      })
      : roomHTML;
  });
  const renderedRoomRows = config
    ? sortSlottedCards(roomRows.filter((room): room is SlottedCard => typeof room !== 'string')).map(room => room.html).join('')
    : roomRows.join('');
  const emptyHTML = config && !renderedRoomRows
    ? '<div class="pw-empty">区域功率已隐藏，可在管理隐藏中恢复</div>'
    : '';

  return {
    type: 'custom:html-pro-card',
    title: '',
    do_not_parse: true,
    content: /* html */ `
${generateDesignTokenCSS(tokens)}
<style>
  .pw-card {
    height: 100%;
    min-height: 0;
    display: flex;
    flex-direction: column;
    padding: 18px 20px;
    box-sizing: border-box;
    background: var(--hdp-surface-card, var(--hdp-card-bg));
    border: 1px solid var(--hdp-border);
    border-radius: var(--hdp-radius);
    box-shadow: var(--hdp-shadow-card);
  }
  .pw-hdr {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 14px;
  }
  .pw-title {
    font: inherit;
    font-size: 15px;
    font-weight: 700;
    letter-spacing: -0.01em;
    color: var(--hdp-text);
  }
  .pw-total {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .pw-total-icon {
    width: 28px; height: 28px;
    border-radius: var(--hdp-radius-sm);
    background: var(--hdp-warning-light);
    color: var(--hdp-warning);
    display: flex; align-items: center; justify-content: center;
  }
  .pw-total-icon svg { width: 15px; height: 15px; }
  .pw-total-val {
    font: inherit;
    font-size: 22px;
    font-weight: 700;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
    color: var(--hdp-text);
  }
  .pw-room {
    margin-bottom: 12px;
    min-width: 0;
    padding-inline: 4px;
  }
  .pw-room:last-child { margin-bottom: 0; }
  .pw-grid {
    flex: 1;
    min-height: 0;
    overflow: auto;
    overscroll-behavior: contain;
    align-content: start;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px 14px;
    min-width: 0;
  }
  .pw-grid > .hdp-card-slot {
    display: block;
    min-width: 0;
    height: auto;
  }
  .pw-grid > .hdp-card-slot[data-card-slot-size="md"],
  .pw-grid > .hdp-card-slot[data-card-slot-size="lg"],
  .pw-grid > .hdp-card-slot[data-card-slot-size="tall"],
  .pw-grid > .hdp-card-slot[data-card-slot-size="wide"] {
    padding: 8px;
    border: 1px solid var(--hdp-border);
    border-radius: var(--hdp-radius);
    background: var(--hdp-surface-card, var(--hdp-card-bg));
  }
  .pw-room-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    margin-bottom: 5px;
  }
  .pw-room-name {
    font: inherit;
    font-size: 13px;
    font-weight: 600;
    color: var(--hdp-text);
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .pw-room-val {
    font: inherit;
    font-size: 12px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--hdp-text-secondary);
    flex: 0 0 auto;
    max-width: 46%;
    padding-inline-end: 2px;
    white-space: nowrap;
  }
  .pw-bar {
    height: 7px;
    border-radius: 999px;
    background: var(--hdp-divider);
    overflow: hidden;
  }
  .pw-bar-fill {
    height: 100%;
    border-radius: 999px;
    background: var(--hdp-gradient-primary);
    transition: width 0.8s cubic-bezier(0.22, 1, 0.36, 1);
    min-width: 2px;
  }
  .pw-room-pct {
    font: inherit;
    font-size: 10px;
    font-variant-numeric: tabular-nums;
    color: var(--hdp-text-muted);
    text-align: right;
    margin-top: 3px;
  }
  .pw-empty {
    padding: 12px 14px;
    border: 1px dashed var(--hdp-border);
    border-radius: var(--hdp-radius);
    color: var(--hdp-text-muted);
    font: inherit;
    font-size: 12px;
  }
  @media (max-width: 720px) {
    .pw-grid { grid-template-columns: minmax(0, 1fr); }
  }
</style>
<div class="pw-card">
  <div class="pw-hdr">
    <span class="pw-title">全屋功率</span>
    <div class="pw-total">
      <div class="pw-total-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 2v11h3v9l7-12h-4l4-8z"/></svg>
      </div>
      <span class="pw-total-val">${power.total_display}</span>
    </div>
  </div>
  <div class="pw-grid">${renderedRoomRows}</div>${emptyHTML}
</div>`,
  };
}

// 鈹€鈹€鈹€ 6. Favorites Card 鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€

const FAVORITE_DIRECT_TOGGLE_DOMAINS = new Set(['cover', 'lock', 'climate', 'button', 'input_button']);

function getFavoriteAction(domain: string): 'toggle' | 'more-info' {
  return isToggleableDomain(domain) || FAVORITE_DIRECT_TOGGLE_DOMAINS.has(domain) ? 'toggle' : 'more-info';
}

function buildFavoritesCard(favorites: FavoriteEntity[], tokens?: ResolvedTokens, config?: StrategyConfig): LovelaceCardConfig {
  const skinCls = cardSkinClass(tokens?.card_style);
  const items = favorites.map((f, index) => {
    const iconSVG = getEntityIconSVG(f.domain, f.is_active);
    const stateCls = f.is_active ? 'fav-item--active fav--active' : '';
    const action = getFavoriteAction(f.domain);
    const ariaPressed = action === 'toggle' ? ` aria-pressed="${f.is_active ? 'true' : 'false'}"` : '';
    const itemHTML = `<div class="fav-item ${stateCls} ${skinCls}" data-entity="${escapeAttribute(f.entity_id)}" data-action="${action}" role="button" tabindex="0"${ariaPressed}>
      <div class="fav-icon">${iconSVG}</div>
      <div class="fav-info">
        <div class="fav-name">${escapeHTML(f.name)}</div>
        <div class="fav-state">${escapeHTML(f.display)}</div>
      </div>
    </div>`;
    return config
      ? resolveSlottedCard(config, `home.favorites.${f.entity_id}`, itemHTML, 'sm', index, {
        entity: f.entity_id,
        name: f.name,
        state: f.state,
        domain: f.domain,
      })
      : null;
  });
  const renderedItems = config
    ? sortSlottedCards(items.filter((item): item is SlottedCard => item !== null)).map(item => item.html).join('')
    : items.map((_, index) => {
      const favorite = favorites[index];
      const iconSVG = getEntityIconSVG(favorite.domain, favorite.is_active);
      const stateCls = favorite.is_active ? 'fav-item--active fav--active' : '';
      const action = getFavoriteAction(favorite.domain);
      const ariaPressed = action === 'toggle' ? ` aria-pressed="${favorite.is_active ? 'true' : 'false'}"` : '';
      return `<div class="fav-item ${stateCls} ${skinCls}" data-entity="${escapeAttribute(favorite.entity_id)}" data-action="${action}" role="button" tabindex="0"${ariaPressed}>
        <div class="fav-icon">${iconSVG}</div>
        <div class="fav-info">
          <div class="fav-name">${escapeHTML(favorite.name)}</div>
          <div class="fav-state">${escapeHTML(favorite.display)}</div>
        </div>
      </div>`;
    }).join('');
  const emptyHTML = config && !renderedItems
    ? '<div class="fav-empty">收藏设备已隐藏，可在管理隐藏中恢复</div>'
    : '';

  return {
    type: 'custom:html-pro-card',
    title: '',
    do_not_parse: true,
    content: /* html */ `
${generateDesignTokenCSS(tokens)}
<style>
  .fav-hdr {
    display: flex;
    align-items: center;
    margin-bottom: 12px;
  }
  .fav-title {
    font: inherit;
    font-size: 15px;
    font-weight: 700;
    color: var(--hdp-text);
  }
  .fav-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .fav-list > .hdp-card-slot {
    min-width: 0;
    height: auto;
  }
  .fav-list > .hdp-card-slot[data-card-slot-size="md"],
  .fav-list > .hdp-card-slot[data-card-slot-size="lg"],
  .fav-list > .hdp-card-slot[data-card-slot-size="tall"],
  .fav-list > .hdp-card-slot[data-card-slot-size="wide"] {
    min-height: 72px;
  }
  .fav-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 14px;
    border-radius: var(--hdp-radius);
    background: var(--hdp-surface-card, var(--hdp-card-bg));
    border: 1px solid var(--hdp-border);
    transition: all 0.2s ease;
    cursor: pointer;
  }
  .fav-item:hover {
    transform: translateY(-1px);
    box-shadow: var(--hdp-shadow-card);
    background: var(--hdp-surface-raised, var(--hdp-card-bg));
  }
  .fav-item--active {
    border-color: var(--hdp-primary);
  }
  .fav-icon {
    width: 36px; height: 36px;
    border-radius: var(--hdp-radius-sm);
    display: flex; align-items: center; justify-content: center;
    background: var(--hdp-surface-muted, var(--hdp-divider));
    color: var(--hdp-text-muted);
    flex-shrink: 0;
  }
  .fav-icon svg { width: 18px; height: 18px; }
  .fav--active .fav-icon {
    background: var(--hdp-primary-light);
    color: var(--hdp-primary);
  }
  .fav-info { min-width: 0; flex: 1; }
  .fav-name {
    font: inherit;
    font-size: 13px;
    font-weight: 600;
    color: var(--hdp-text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .fav-state {
    font: inherit;
    font-size: 12px;
    color: var(--hdp-text-secondary);
  }
  .fav-empty {
    padding: 12px 14px;
    border: 1px dashed var(--hdp-border);
    border-radius: var(--hdp-radius);
    color: var(--hdp-text-muted);
    font: inherit;
    font-size: 12px;
  }
</style>
<div class="fav-hdr">
  <span class="fav-title">收藏设备</span>
</div>
<div class="fav-list">${renderedItems}${emptyHTML}</div>`,
  };
}

// 鈹€鈹€鈹€ 7. Summary Card 鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€

function buildSummaryCard(hass: Hass, tokens?: ResolvedTokens, config?: StrategyConfig): LovelaceCardConfig {
  const summaries = getHomeSummaries(hass, config);
  const skinCls = cardSkinClass(tokens?.card_style);
  const hiddenInfoCards = new Set(getHiddenInfoCards(config));
  const isInfoCardVisible = (key: string): boolean => !hiddenInfoCards.has(key);
  const summaryConfig: StrategyConfig = config || { type: 'custom:hass-dashboard-pro' };
  const items: SlottedCard[] = [];
  const addSummaryItem = (key: string, html: string, order: number): void => {
    items.push(resolveSlottedCard(summaryConfig, `home.summary.${key}`, html, 'sm', order));
  };

  if (summaries.updates_count > 0 && isInfoCardVisible('updates')) {
    addSummaryItem('updates', `<div class="sum-item sum-item--info ${skinCls}" data-info-card="updates">
      <div class="sum-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
      </div>
      <div class="sum-val">${summaries.updates_count}</div>
      <div class="sum-lbl">可用更新</div>
    </div>`, 0);
  }

  if (summaries.repairs_count > 0 && isInfoCardVisible('repairs')) {
    addSummaryItem('repairs', `<div class="sum-item sum-item--warn ${skinCls}" data-info-card="repairs">
      <div class="sum-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
      </div>
      <div class="sum-val">${summaries.repairs_count}</div>
      <div class="sum-lbl">待维修</div>
    </div>`, 1);
  }

  if (isInfoCardVisible('entities')) {
    addSummaryItem('entities', `<button type="button" class="sum-item ${skinCls}" data-info-card="entities" data-action="show-view" data-view="devices">
    <div class="sum-icon">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="12" cy="12" r="3"/></svg>
    </div>
    <div class="sum-val">${summaries.total_entities}</div>
    <div class="sum-lbl">实体</div>
  </button>`, 2);
  }

  if (isInfoCardVisible('devices')) {
    addSummaryItem('devices', `<button type="button" class="sum-item ${skinCls}" data-info-card="devices" data-action="show-view" data-view="devices">
      <div class="sum-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
      </div>
      <div class="sum-val">${summaries.total_devices}</div>
      <div class="sum-lbl">设备</div>
    </button>`, 3);
  }

  if (isInfoCardVisible('areas')) {
    addSummaryItem('areas', `<button type="button" class="sum-item ${skinCls}" data-info-card="areas" data-action="focus-areas">
      <div class="sum-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7l9-4 9 4-9 4-9-4z"/><path d="M3 12l9 4 9-4"/><path d="M3 17l9 4 9-4"/></svg>
      </div>
      <div class="sum-val">${summaries.total_areas}</div>
      <div class="sum-lbl">区域</div>
    </button>`, 4);
  }

  if (isInfoCardVisible('active')) {
    addSummaryItem('active', `<button type="button" class="sum-item ${skinCls}" data-info-card="active" data-action="show-devices-active">
      <div class="sum-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2L3 14h8l-1 8 11-13h-8l1-7z"/></svg>
      </div>
      <div class="sum-val">${summaries.active_entities}</div>
      <div class="sum-lbl">运行中</div>
    </button>`, 5);
  }

  if (summaries.automations_count > 0 && isInfoCardVisible('automations')) {
    addSummaryItem('automations', `<button type="button" class="sum-item ${skinCls}" data-info-card="automations" data-action="open-automation-config">
      <div class="sum-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4"/></svg>
      </div>
      <div class="sum-val">${summaries.automations_count}</div>
      <div class="sum-lbl">自动化</div>
    </button>`, 6);
  }

  const renderedItems = sortSlottedCards(items);
  const emptyHTML = !renderedItems.length ? `<div class="sum-empty ${skinCls}">
      <div class="sum-empty-title">暂无概览信息</div>
      <div class="sum-empty-desc">可以在设置中重新显示系统概览项目</div>
    </div>` : '';

  return {
    type: 'custom:html-pro-card',
    title: '',
    do_not_parse: true,
    content: /* html */ `
${generateDesignTokenCSS(tokens)}
<style>
  .sum-card {
    height: 100%;
    min-height: 0;
    padding: 12px;
    box-sizing: border-box;
    overflow: visible;
  }
  .sum-hdr {
    display: flex;
    align-items: center;
    margin-bottom: 10px;
  }
  .sum-title {
    font: inherit;
    font-size: 15px;
    font-weight: 700;
    color: var(--hdp-text);
  }
  .sum-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    grid-auto-rows: minmax(82px, 1fr);
    gap: 10px;
  }
  .sum-grid > .hdp-card-slot {
    min-width: 0;
    height: 100%;
  }
  .sum-grid > .hdp-card-slot[data-card-slot-size="sm"] { grid-column: span 1; }
  .sum-grid > .hdp-card-slot[data-card-slot-size="md"],
  .sum-grid > .hdp-card-slot[data-card-slot-size="lg"],
  .sum-grid > .hdp-card-slot[data-card-slot-size="tall"] { grid-column: span 2; }
  .sum-grid > .hdp-card-slot[data-card-slot-size="wide"] { grid-column: 1 / -1; }
  .sum-item {
    appearance: none;
    width: 100%;
    min-width: 0;
    color: inherit;
    font: inherit;
    cursor: default;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 10px 8px;
    border-radius: var(--hdp-radius);
    background: var(--hdp-surface-card, var(--hdp-card-bg));
    border: 1px solid var(--hdp-border);
    text-align: center;
    transition: all 0.2s ease;
  }
  button.sum-item {
    cursor: pointer;
  }
  button.sum-item:hover {
    transform: translateY(-2px);
    box-shadow: var(--hdp-shadow-elevated);
    border-color: color-mix(in srgb, var(--hdp-primary) 42%, var(--hdp-border));
    background: var(--hdp-surface-raised, var(--hdp-card-bg));
  }
  button.sum-item:active {
    transform: scale(0.98);
  }
  button.sum-item:focus-visible {
    outline: 2px solid var(--hdp-primary);
    outline-offset: 2px;
  }
  .sum-icon {
    width: 28px; height: 28px;
    display: flex; align-items: center; justify-content: center;
    color: var(--hdp-text-muted);
  }
  .sum-icon svg { width: 19px; height: 19px; }
  .sum-val {
    font: inherit;
    font-size: 22px;
    font-weight: 700;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
    color: var(--hdp-text);
    line-height: 1;
  }
  .sum-lbl {
    font: inherit;
    font-size: 11px;
    font-weight: 500;
    color: var(--hdp-text-secondary);
  }
  .sum-item--info .sum-icon { color: var(--hdp-info); }
  .sum-item--warn .sum-icon { color: var(--hdp-warning); }
  .sum-item--info .sum-val { color: var(--hdp-info); }
  .sum-item--warn .sum-val { color: var(--hdp-warning); }
  .sum-empty {
    grid-column: 1 / -1;
    padding: 18px;
    border-radius: var(--hdp-radius);
    border: 1px dashed var(--hdp-border);
    background: var(--hdp-surface-muted, var(--hdp-card-bg));
  }
  .sum-empty-title {
    font: inherit;
    font-size: 13px;
    font-weight: 700;
    color: var(--hdp-text);
  }
  .sum-empty-desc {
    margin-top: 4px;
    font: inherit;
    font-size: 12px;
    color: var(--hdp-text-muted);
  }
  @media (max-width: 420px) {
    .sum-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
</style>
<div class="sum-card">
  <div class="sum-hdr">
    <span class="sum-title">系统概览</span>
  </div>
  <div class="sum-grid">${renderedItems.map(item => item.html).join('')}${emptyHTML}</div>
</div>`,
  };
}
