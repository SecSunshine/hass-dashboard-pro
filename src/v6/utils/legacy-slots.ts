import type { StrategyConfig } from '../../types';
import { getCardSlot, resolveSlotId, slotOrder } from '../../utils/card-slots';

type Tile = { entity_id: string; domain: string };

export function tileSlot(config: StrategyConfig, tile: Tile) {
  const key = 'entity.' + tile.entity_id;
  return getCardSlot(config, key) || getCardSlot(config, 'entity.domain.' + tile.domain);
}

export function areaSlot(config: StrategyConfig, area: string, domain: string) {
  return resolveSlotId(config, `area.${area}.domain.${domain}`, `area.domain.${domain}`);
}

// Compare lightweight metadata only. YAML and Lit nodes belong to the visible page.
export function ordered<T>(items: T[], order: (item: T) => number | undefined, id: (item: T) => string): T[] {
  if (!items.some(item => Number.isFinite(order(item)))) return items;
  return items.map((item, index) => ({ item, index: slotOrder({ order: order(item) }, index) }))
    .sort((a, b) => a.index - b.index || id(a.item).localeCompare(id(b.item)))
    .map(entry => entry.item);
}

export function orderTiles<T extends Tile>(config: StrategyConfig, items: T[]): T[] {
  if (!config.hdp_config?.cards?.slots) return items;
  return ordered(items, item => tileSlot(config, item)?.order, item => item.entity_id);
}

// v5 orders are relative to the entity's own domain, even in the flat devices view.
export function deviceList<T extends Tile>(config: StrategyConfig, items: T[]): T[] {
  const slots = config.hdp_config?.cards?.slots;
  if (!slots || !Object.keys(slots).some(k => k.startsWith('entity.') || k.startsWith('device.domain.'))) return items;
  const groups = new Map<string, T[]>();
  const visible: T[] = [];
  for (const item of items) {
    if (slots['device.domain.' + item.domain]?.enabled === false) continue;
    if (!groups.has(item.domain)) groups.set(item.domain, []);
    groups.get(item.domain)!.push(item);
    visible.push(item);
  }
  const domains = [...groups.keys()];
  const sorted = ordered(domains, domain => slots['device.domain.' + domain]?.order, domain => domain);
  if (sorted !== domains) return sorted.flatMap(domain => orderTiles(config, groups.get(domain)!));
  const offsets = new Map<string, number>();
  for (const [domain, group] of groups) groups.set(domain, orderTiles(config, group));
  return visible.map(item => {
    const index = offsets.get(item.domain) || 0;
    offsets.set(item.domain, index + 1);
    return groups.get(item.domain)![index];
  });
}
