import { hydrateAreaDomain, hydrateDeviceDomain, loadMoreLazyGrid } from './lazy-views';
import { describe, expect, it } from 'vitest';
import type { Hass, StrategyConfig } from '../types';
import { HassDashboardProViewStrategy, LARGE_HOME_LAZY_THRESHOLD } from '../strategies/view-strategy';
import { buildDeviceDomainCardsHTML, buildDevicesHTML, LAZY_ENTITY_BATCH_SIZE } from '../templates/devices-view';
import { buildAreaHTML } from '../templates/area-view';
import { resolveTokens } from '../utils/visual-config';
import { buildAreaEntityMapFromModel, collectVisibleEntities, getDashboardFilters } from '../utils/dashboard-model';

function createLargeMockHass(sensorCount = 150, lightCount = 10): Hass {
  const states: Hass['states'] = {};
  const entities: Hass['entities'] = {};
  for (let i = 0; i < sensorCount; i++) {
    const id = `sensor.temp_${String(i).padStart(3, '0')}`;
    states[id] = {
      entity_id: id,
      state: String(20 + (i % 10)),
      attributes: {
        friendly_name: `Room Sensor ${i}`,
        device_class: 'temperature',
        unit_of_measurement: '°C',
      },
      last_changed: '',
      last_updated: '',
    };
    entities[id] = {
      entity_id: id,
      device_id: null,
      area_id: i < 100 ? 'living' : 'bedroom',
      platform: 'demo',
      disabled_by: null,
      hidden_by: null,
    };
  }
  for (let i = 0; i < lightCount; i++) {
    const id = `light.lamp_${i}`;
    states[id] = {
      entity_id: id,
      state: i % 2 === 0 ? 'on' : 'off',
      attributes: { friendly_name: `Living Lamp ${i}` },
      last_changed: '',
      last_updated: '',
    };
    entities[id] = {
      entity_id: id,
      device_id: null,
      area_id: i < 6 ? 'living' : 'bedroom',
      platform: 'demo',
      disabled_by: null,
      hidden_by: null,
    };
  }
  return {
    states,
    entities,
    devices: {},
    floors: {},
    areas: {
      living: { area_id: 'living', name: '客厅', picture: null },
      bedroom: { area_id: 'bedroom', name: '卧室', picture: null },
    },
  };
}

describe('lazy rendering for large homes', () => {
  it('switches to lazy devices and area bodies above LARGE_HOME_LAZY_THRESHOLD while keeping accurate counts and CSS', async () => {
    const hass = createLargeMockHass(LARGE_HOME_LAZY_THRESHOLD + 40, 10);
    const config: StrategyConfig = { type: 'custom:hass-dashboard-pro', view_path: 'home' };

    const view = await HassDashboardProViewStrategy.generate(config, hass);
    const content = String(view.cards[0].content || '');

    // Lazy config is stored in an escaped data-* attribute, never <script type="application/json">.
    expect(content).toContain('data-hdp-lazy-config="');
    expect(content).not.toContain('<script type="application/json"');

    // Closed devices drawers emit headers + empty lazy grids instead of eager entity cards.
    const devicesStart = content.indexOf('<div class="hdp-view" data-view="devices"');
    const devicesEnd = content.indexOf('<div class="hdp-view" data-view="living"');
    const devicesSlice = content.slice(devicesStart, devicesEnd);
    expect(devicesSlice).toContain(`data-lazy-domain="sensor" data-lazy-count="${LARGE_HOME_LAZY_THRESHOLD + 40}" data-lazy-rendered="0"`);
    expect(devicesSlice).not.toContain('Room Sensor 100');

    // Non-initial area views emit headers + lazy placeholders instead of eager entity subtrees.
    const livingStart = content.indexOf('<div class="hdp-view" data-view="living"');
    const bedroomStart = content.indexOf('<div class="hdp-view" data-view="bedroom"');
    const livingSlice = content.slice(livingStart, bedroomStart);
    expect(livingSlice).toContain('data-hdp-lazy-area="living" data-lazy-hydrated="false"');
    expect(livingSlice).not.toContain('Room Sensor 0');
    expect(content).toContain('data-hdp-lazy-area="bedroom" data-lazy-hydrated="false"');

    // Shared area & domain CSS is still lifted once into the shell head for zero FOUC.
    expect(content).toContain('.ds-section {');
    expect(content).toContain('.ah {');
    expect(content).toContain('.hdp-lazy-more-btn');
  });

  it('defers edit panels on entity.* slots and slashes HTML size dramatically on large homes', async () => {
    const hass = createLargeMockHass(180, 12);
    const config: StrategyConfig = { type: 'custom:hass-dashboard-pro', view_path: 'home' };
    const tokens = resolveTokens(config, hass);

    const eagerDevices = buildDevicesHTML(hass, config, tokens);
    const lazyDevices = buildDevicesHTML(hass, config, tokens, { lazy: true });

    // Entity cards must not embed eager edit panels or resize handles.
    expect(eagerDevices).toContain('data-card-edit-deferred="true"');
    expect(eagerDevices).not.toContain('data-slot-edit-panel="entity.sensor.temp_000"');
    const stripStyles = (html: string) => html.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
    expect(stripStyles(lazyDevices).length).toBeLessThan(stripStyles(eagerDevices).length * 0.1);

    // Area view initial batch caps huge open domains cleanly with a load-more button.
    const visible = collectVisibleEntities(hass, getDashboardFilters(config));
    const livingEntities = buildAreaEntityMapFromModel(visible).get('living') || [];
    const batchedLiving = buildAreaHTML('客厅', livingEntities, hass, tokens, 'living', config, { lazyClosedDomains: true });
    expect(batchedLiving).toContain('data-lazy-area-domain="sensor"');
    expect(batchedLiving).toContain('data-lazy-rendered="0"');

    // Verify single-domain area exceeding batchSize emits load-more button.
    const sensorsOnly = livingEntities.filter(e => e.domain === 'sensor');
    expect(sensorsOnly.length).toBeGreaterThan(LAZY_ENTITY_BATCH_SIZE);
    const singleDomainBatched = buildAreaHTML('客厅', sensorsOnly, hass, tokens, 'living', config, { lazyClosedDomains: true });
    expect(singleDomainBatched).toContain('data-lazy-load-more="true"');
    expect(singleDomainBatched).toContain(`加载更多（剩余 ${sensorsOnly.length - LAZY_ENTITY_BATCH_SIZE} 项）`);
  });
});

describe('entity rendering budget', () => {
  function fixture() {
    const hass = createLargeMockHass(1000, 0);
    for (const [id, entry] of Object.entries(hass.entities)) {
      entry.area_id = 'living';
      hass.states[id].attributes.friendly_name = id;
    }
    let reads = 0;
    const template = {
      get yaml() {
        reads++;
        return 'type: custom:html-pro-card\ncontent: |\n  <b data-entity="$entity$">$state$</b>';
      },
    };
    const config: StrategyConfig = {
      type: 'custom:hass-dashboard-pro',
      hdp_config: { cards: { slots: { 'entity.domain.sensor': template } } },
    };
    return { hass, config, reads: () => reads };
  }

  it.each(['devices', 'area'])('only renders the current %s page and refreshes live values', (scope) => {
    const { hass, config, reads } = fixture();
    const grid = {
      innerHTML: '',
      closest: (selector: string) => selector === 'details' ? section : null,
      querySelector: () => null,
      insertAdjacentHTML(_position: string, html: string) { this.innerHTML += html; },
    };
    const section = { querySelector: () => grid, setAttribute() {} } as unknown as Element;
    const button = { closest: () => grid } as unknown as Element;
    const first = scope === 'devices'
      ? hydrateDeviceDomain(section, 'sensor', hass, config)
      : hydrateAreaDomain(section, 'living', 'sensor', hass, config);
    expect(first).toBe(60);
    expect(reads()).toBe(60);
    const id = 'sensor.temp_090';
    hass.states[id] = { ...hass.states[id], state: '37', attributes: {
      ...hass.states[id].attributes, friendly_name: 'AAA',
    } };
    expect(loadMoreLazyGrid(button, hass, config)).toBe(120);
    expect(reads()).toBe(120);
    expect(grid.innerHTML).toContain('data-entity="sensor.temp_090">37°C');
    for (let i = 120; i < 1000; i += 60) {
      expect(loadMoreLazyGrid(button, hass, config)).toBe(Math.min(i + 60, 1000));
    }
    expect(reads()).toBe(1000);
    const ids = Array.from(grid.innerHTML.matchAll(/<b data-entity="([^"]+)"/g), m => m[1]);
    expect(ids).toEqual(Object.keys(hass.states));
  });

  it('applies hidden slots, entity overrides and equal-order tie breaking before slicing', () => {
    const { hass, config, reads } = fixture();
    const slots = config.hdp_config!.cards!.slots;
    slots['entity.sensor.temp_000'] = { enabled: false };
    slots['entity.sensor.temp_999'] = { order: -1, yaml: 'type: custom:html-pro-card\ncontent: |\n  <i>last first</i>' };
    slots['entity.sensor.temp_998'] = { order: -1 };
    const entities = collectVisibleEntities(hass, getDashboardFilters(config));
    const first = buildDeviceDomainCardsHTML('sensor', entities, undefined, hass, config, 0, 1);
    expect(first.total).toBe(999);
    expect(first.html).toContain('entity.sensor.temp_998');
    const next = buildDeviceDomainCardsHTML('sensor', first, undefined, hass, config, 1, 2);
    expect(next.html).toContain('last first');
    expect(next.html).toContain('data-entity="sensor.temp_001"');
    expect(reads()).toBe(1);
  });

  it('limits both flat and grouped area first paint', () => {
    const { hass, config, reads } = fixture();
    const entities = collectVisibleEntities(hass, getDashboardFilters(config));
    const tokens = resolveTokens(config, hass);
    buildAreaHTML('客厅', entities, hass, tokens, 'living', config, { lazyClosedDomains: true });
    expect(reads()).toBe(60);
    buildAreaHTML('客厅', [...entities, { ...entities[0], entity_id: 'binary_sensor.door', domain: 'binary_sensor' }],
      hass, tokens, 'living', config, { lazyClosedDomains: true });
    expect(reads()).toBe(120);
  });
});
