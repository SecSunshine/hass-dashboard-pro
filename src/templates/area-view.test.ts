import { describe, expect, it } from 'vitest';
import type { EntityInfo, Hass, StrategyConfig } from '../types';
import { buildAreaHTML } from './area-view';

const hass: Hass = {
  states: {
    'light.kitchen_counter': {
      entity_id: 'light.kitchen_counter',
      state: 'on',
      attributes: {
        friendly_name: 'Kitchen Counter',
      },
      last_changed: '',
      last_updated: '',
    },
    'sensor.power_meter': {
      entity_id: 'sensor.power_meter',
      state: '12345678901234567890',
      attributes: {
        friendly_name: 'Power Meter With An Extremely Long Friendly Name',
        device_class: 'power',
        unit_of_measurement: 'W',
      },
      last_changed: '',
      last_updated: '',
    },
    'sensor.kitchen_temperature': {
      entity_id: 'sensor.kitchen_temperature',
      state: '72',
      attributes: {
        friendly_name: 'Kitchen Temperature',
        device_class: 'temperature',
        unit_of_measurement: '°F',
      },
      last_changed: '',
      last_updated: '',
    },
  },
  areas: {},
  devices: {},
  floors: {},
  entities: {},
};

const entities: EntityInfo[] = [
  {
    entity_id: 'light.kitchen_counter',
    name: 'Kitchen Counter',
    domain: 'light',
    icon: null,
    state: 'on',
    unit: null,
    area_name: 'Kitchen With A Very Long Area Name',
  },
  {
    entity_id: 'sensor.power_meter',
    name: 'Power Meter With An Extremely Long Friendly Name',
    domain: 'sensor',
    icon: null,
    state: '12345678901234567890',
    unit: 'W',
    area_name: 'Kitchen With A Very Long Area Name',
  },
  {
    entity_id: 'sensor.kitchen_temperature',
    name: 'Kitchen Temperature',
    domain: 'sensor',
    icon: null,
    state: '72',
    unit: '°F',
    area_name: 'Kitchen With A Very Long Area Name',
  },
];

describe('area view', () => {
  it('uses overflow-safe grids and entity values', () => {
    const html = buildAreaHTML('Kitchen With A Very Long Area Name', entities, hass);

    expect(html).toContain('grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr))');
    expect(html).toContain('align-items: start;');
    expect(html).toContain('grid-template-columns: minmax(0, 1fr)');
    expect(html).toContain('min-width: 0');
    expect(html).toContain('overflow-wrap: anywhere');
    expect(html).toContain('flex: 0 1 45%');
    expect(html).toContain('text-overflow: ellipsis');
    expect(html).toContain('background: var(--hdp-surface-card, var(--hdp-card-bg));');
    expect(html).not.toContain('background: var(--hdp-surface-card, white);');
    expect(html).toContain('box-shadow: var(--hdp-shadow-card, 0 1px 3px color-mix(in srgb, var(--hdp-text, CanvasText) 15%, transparent));');
    expect(html).toContain('22.2°C');
    expect(html).not.toContain('72°F');
  });

  it('marks only controllable default cards as toggle buttons', () => {
    const html = buildAreaHTML('Kitchen With A Very Long Area Name', entities, hass);

    expect(html).toContain('data-entity="light.kitchen_counter" data-action="toggle" role="button" tabindex="0" aria-pressed="true"');
    expect(html).toContain('data-entity="sensor.power_meter"');
    expect(html).not.toContain('data-entity="sensor.power_meter" data-action="toggle"');
    expect(html).toContain('.ec[role="button"]:focus-visible');
  });

  it('renders multi-domain area sections as drawers', () => {
    const html = buildAreaHTML('Kitchen', entities, hass);

    expect(html).toContain('<details class="ds-section" data-area-domain="light" open>');
    expect(html).toContain('aria-hidden="true">⌄</span>');
    expect(html).toContain('<summary class="ds-hdr">');
    expect(html).toContain('ds-chevron');
    expect(html.match(/<details class="ds-section"/g)?.length).toBe(2);
  });

  it('lets area domain slots replace default domain sections', () => {
    const config: StrategyConfig = {
      type: 'custom:hass-dashboard-pro',
      hdp_config: {
        cards: {
          slots: {
            'area.domain.light': {
              yaml: [
                'type: custom:html-pro-card',
                'content: |',
                '  <div class="custom-area-light" data-view="area" data-action="toggle">Area Light Slot</div>',
              ].join('\n'),
            },
          },
        },
      } as any,
    };

    const html = buildAreaHTML('Kitchen With A Very Long Area Name', entities, hass, undefined, undefined, config);
    expect(html).toContain('Area Light Slot');
    expect(html).toContain('data-card-slot="area.domain.light"');
    expect(html).toContain('data-card-custom="true"');
    expect(html).not.toContain('Kitchen Counter');
    expect(html).toContain('Power Meter With An Extremely Long Friendly Name');
  });

  it('keeps area domain slot overrides active for single-domain areas', () => {
    const config: StrategyConfig = {
      type: 'custom:hass-dashboard-pro',
      hdp_config: {
        cards: {
          slots: {
            'area.domain.light': {
              yaml: [
                'type: custom:html-pro-card',
                'content: |',
                '  <div class="single-domain-light">Single Domain Light Slot</div>',
              ].join('\n'),
            },
          },
        },
      } as any,
    };

    const html = buildAreaHTML(
      'Light Only Room',
      [entities[0]],
      hass,
      { card_sizes: { area_domain_light: 'sm' } } as any,
      undefined,
      config,
    );

    expect(html).toContain('Single Domain Light Slot');
    expect(html).toContain('data-card-slot="area.domain.light"');
    expect(html).toContain('data-card-custom="true"');
    expect(html).not.toContain('Kitchen Counter');
    expect(html).not.toContain('data-card-slot="area.grid"');
    expect(html).toContain('hdp-bento--sm');
  });

  it('lets entity domain slots replace area entity cards', () => {
    const config: StrategyConfig = {
      type: 'custom:hass-dashboard-pro',
      hdp_config: {
        cards: {
          slots: {
            'entity.domain.sensor': {
              yaml: [
                'type: custom:html-pro-card',
                'content: |',
                '  <button class="custom-sensor" data-entity="$entity$" data-action="more-info">$name$ · $state$ · $area$</button>',
              ].join('\n'),
            },
          },
        },
      } as any,
    };

    const html = buildAreaHTML('Kitchen With A Very Long Area Name', entities, hass, undefined, undefined, config);
    expect(html).toContain('data-entity="sensor.power_meter"');
    expect(html).toContain('data-entity="sensor.kitchen_temperature"');
    expect(html).toContain('Power Meter With An Extremely Long Friendly Name');
    expect(html).toContain('Kitchen Temperature');
    expect(html).toContain('22.2°C');
    expect(html).toContain('data-card-slot="entity.domain.sensor"');
    expect(html).toContain('data-card-custom="true"');
    expect(html).not.toContain('class="ec-name">Power Meter With An Extremely Long Friendly Name');
  });

  it('lets one area entity override its domain card slot', () => {
    const config: StrategyConfig = {
      type: 'custom:hass-dashboard-pro',
      hdp_config: { cards: { slots: {
        'entity.sensor.kitchen_temperature': {
          yaml: [
            'type: custom:html-pro-card',
            'content: |',
            '  <button class="custom-temperature" data-entity="$entity$" data-action="more-info">$name$：$state$</button>',
          ].join('\n'),
        },
      } } } as any,
    };

    const html = buildAreaHTML('Kitchen With A Very Long Area Name', entities, hass, undefined, undefined, config);
    expect(html).toContain('data-card-slot="entity.sensor.kitchen_temperature" data-card-custom="true"');
    expect(html).toContain('class="custom-temperature"');
    expect(html).toContain('Kitchen Temperature：22.2°C');
    expect(html).toContain('data-card-slot="entity.sensor.power_meter"');
    expect(html).not.toContain('data-card-custom="true" data-card-slot="entity.sensor.power_meter"');
  });

  it('uses more-info instead of toggle switches for non-toggleable domains like camera', () => {
    const cameraEntity: EntityInfo = {
      entity_id: 'camera.porch',
      name: 'Porch Camera',
      domain: 'camera',
      icon: null,
      state: 'idle',
      unit: null,
      area_name: 'Porch',
    };
    const html = buildAreaHTML('Porch', [cameraEntity], {
      ...hass,
      states: {
        ...hass.states,
        'camera.porch': {
          entity_id: 'camera.porch',
          state: 'idle',
          attributes: { friendly_name: 'Porch Camera' },
          last_changed: '',
          last_updated: '',
        },
      },
    });
    expect(html).toContain('data-entity="camera.porch" data-action="more-info"');
    expect(html).not.toContain('data-entity="camera.porch" data-action="toggle"');
  });

  it('renders room all-lights-off action when lights are active and search input for larger areas', () => {
    const html = buildAreaHTML('Kitchen', entities, hass);
    expect(html).toContain('data-action="area-lights-off"');
    expect(html).toContain('data-entity-ids="light.kitchen_counter"');
    expect(html).toContain('关闭本区灯光 (1)');

    const manyEntities = Array.from({ length: 6 }, (_, idx) => ({
      ...entities[0],
      entity_id: `light.k_${idx}`,
      name: `Light ${idx}`,
    }));
    const largeAreaHtml = buildAreaHTML('Large Room', manyEntities, hass);
    expect(largeAreaHtml).toContain('data-area-search="true"');
  });

  it('scopes area slots by areaId while preserving legacy area.* fallback and sorts entity slots by order', () => {
    const config: StrategyConfig = {
      type: 'custom:hass-dashboard-pro',
      hdp_config: {
        cards: {
          slots: {
            'area.living.domain.light': {
              yaml: 'type: custom:html-pro-card\ncontent: |\n  <div>Living Custom Lights</div>',
            },
            'entity.light.k_b': { order: 0 },
            'entity.light.k_a': { order: 1 },
          },
        },
      } as any,
    };

    const livingHtml = buildAreaHTML('客厅', entities, hass, undefined, 'living', config);
    const bedroomHtml = buildAreaHTML('卧室', entities, hass, undefined, 'bedroom', config);
    expect(livingHtml).toContain('Living Custom Lights');
    expect(livingHtml).toContain('data-card-slot="area.living.domain.light"');
    expect(bedroomHtml).not.toContain('Living Custom Lights');
    expect(bedroomHtml).toContain('data-card-slot="area.bedroom.domain.light"');

    const twoLights: EntityInfo[] = [
      { ...entities[0], entity_id: 'light.k_a', name: 'Lamp A' },
      { ...entities[0], entity_id: 'light.k_b', name: 'Lamp B' },
    ];
    const orderedHtml = buildAreaHTML('Ordered Room', twoLights, hass, undefined, 'ordered', config);
    expect(orderedHtml.indexOf('data-card-slot="entity.light.k_b"')).toBeLessThan(
      orderedHtml.indexOf('data-card-slot="entity.light.k_a"'),
    );
  });
});
