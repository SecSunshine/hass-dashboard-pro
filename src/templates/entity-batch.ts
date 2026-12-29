import type { EntityInfo, Hass, StrategyConfig } from '../types';
import { getCardSlot, resolveSlotId, slotOrder, sortSlottedCards, type SlottedCard } from '../utils/card-slots';
import { createEntityInfo } from '../utils/dashboard-model';

// Keep the ordering snapshot stable across live updates. No YAML, HTML or
// domain-specific controls are built until an entity enters the current page.
export function planEntitySlots(entities: EntityInfo[], config?: StrategyConfig): EntityInfo[] {
  if (!config?.hdp_config?.cards?.slots) return entities;
  const slots = entities.map((entity, index) => {
    const slotId = resolveSlotId(config, `entity.${entity.entity_id}`, `entity.domain.${entity.domain}`);
    const slot = getCardSlot(config, slotId);
    return { entity, slotId, hidden: slot?.enabled === false, order: slotOrder(slot, index) };
  });
  return sortSlottedCards(slots).map(({ entity }) => entity);
}

export function renderEntityBatch(
  plan: EntityInfo[],
  offset: number,
  limit: number,
  hass: Hass | undefined,
  build: (entity: EntityInfo, index: number) => SlottedCard,
) {
  const total = plan.length;
  const start = Math.max(0, Math.min(total, offset));
  const page = plan.slice(start, start + (limit > 0 ? limit : total));
  const html = page.map((entity, i) => {
    const live = hass?.states[entity.entity_id];
    const current = live
      ? createEntityInfo(entity.entity_id, live, { name: entity.area_name })
      : hass ? { ...entity, state: 'unavailable' } : entity;
    return build(current, start + i).html;
  }).join('');
  const rendered = start + page.length;
  return { html, rendered, remaining: total - rendered, total, plan };
}
