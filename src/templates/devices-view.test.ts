import { describe, expect, it } from 'vitest';
import type { Hass, StrategyConfig } from '../types';
import { buildDevicesHTML, generateDevicesJS } from './devices-view';

const hass: Hass = {
  states: {
    'light.kitchen_counter': {
      entity_id: 'light.kitchen_counter',
      state: 'on',
      attributes: { friendly_name: 'Kitchen Counter Light With A Very Long Name' },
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
    'sensor.living_room_temperature': {
      entity_id: 'sensor.living_room_temperature',
      state: '72',
      attributes: {
        friendly_name: 'Living Room Temperature',
        device_class: 'temperature',
        unit_of_measurement: '\u00b0C',
      },
      last_changed: '',
      last_updated: '',
    },
    'binary_sensor.kitchen_motion': {
      entity_id: 'binary_sensor.kitchen_motion',
      state: 'off',
      attributes: { friendly_name: 'Kitchen Motion', device_class: 'motion' },
      last_changed: '',
      last_updated: '',
    },
    'switch.z_inactive': {
      entity_id: 'switch.z_inactive',
      state: 'off',
      attributes: { friendly_name: 'Z Inactive Switch' },
      last_changed: '',
      last_updated: '',
    },
    'switch.a_active': {
      entity_id: 'switch.a_active',
      state: 'on',
      attributes: { friendly_name: 'A Active Switch' },
      last_changed: '',
      last_updated: '',
    },
  },
  areas: {
    kitchen: { area_id: 'kitchen', name: 'Kitchen With A Long Area Name', picture: null },
  },
  devices: {},
  floors: {},
  entities: {
    'light.kitchen_counter': {
      entity_id: 'light.kitchen_counter',
      device_id: null,
      area_id: 'kitchen',
      platform: 'demo',
      disabled_by: null,
      hidden_by: null,
    },
    'sensor.power_meter': {
      entity_id: 'sensor.power_meter',
      device_id: null,
      area_id: 'kitchen',
      platform: 'demo',
      disabled_by: null,
      hidden_by: null,
    },
    'binary_sensor.kitchen_motion': {
      entity_id: 'binary_sensor.kitchen_motion',
      device_id: null,
      area_id: 'kitchen',
      platform: 'demo',
      disabled_by: null,
      hidden_by: null,
    },
    'sensor.living_room_temperature': {
      entity_id: 'sensor.living_room_temperature',
      device_id: null,
      area_id: 'kitchen',
      platform: 'demo',
      disabled_by: null,
      hidden_by: null,
    },
    'switch.z_inactive': {
      entity_id: 'switch.z_inactive',
      device_id: null,
      area_id: 'kitchen',
      platform: 'demo',
      disabled_by: null,
      hidden_by: null,
    },
    'switch.a_active': {
      entity_id: 'switch.a_active',
      device_id: null,
      area_id: 'kitchen',
      platform: 'demo',
      disabled_by: null,
      hidden_by: null,
    },
  },
};

describe('devices view', () => {
  it('uses overflow-safe device grids and cards', () => {
    const html = buildDevicesHTML(hass, { type: 'custom:hass-dashboard-pro' });

    expect(html).toContain('grid-template-columns: repeat(4, minmax(0, 1fr))');
    expect(html).toContain('grid-template-columns: repeat(3, minmax(0, 1fr))');
    expect(html).toContain('grid-template-columns: repeat(2, minmax(0, 1fr))');
    expect(html).toContain('grid-template-columns: minmax(0, 1fr)');
    expect(html).toContain('.dv-grid');
    expect(html).toContain('padding: 8px;');
    expect(html).toContain('.dv-grid > .hdp-card-slot');
    expect(html).toContain('.dv-grid > .hdp-card-slot[data-card-slot^="entity.media_player."]');
    expect(html).toContain('overflow: visible;');
    expect(html).toContain('min-width: 0');
    expect(html).toContain('flex: 0 1 45%');
    expect(html).toContain('overflow-wrap: anywhere');
    expect(html).toContain('<button type="button" class="dv-chip"');
    expect(html).toContain('min-width: max-content');
    expect(html).toContain('max-width: none');
    expect(html).toContain('scroll-snap-type: x proximity');
    expect(html).toContain('scrollbar-width: thin');
    expect(html).toContain(`.dv-chip-label {
    font-weight: 600;
    flex: 0 0 auto;
    overflow: visible;
    text-overflow: clip;`);
    expect(html).toContain('flex: 0 0 auto;');
    expect(html).toContain('data-action="scroll-domain"');
    expect(html).not.toContain('onclick="hdpScrollToDomain');
    expect(html).toContain('appearance: none;');
    expect(html).toContain('background: var(--hdp-surface-card, var(--hdp-card-bg));');
    expect(html).toContain('background: var(--hdp-surface-raised, var(--hdp-card-bg));');
    expect(html).toContain('background: var(--hdp-surface-card, var(--hdp-card-bg));');
    expect(html).not.toContain('background: var(--hdp-surface-card, white);');
    expect(html).toContain('box-shadow: var(--hdp-shadow-card, 0 1px 3px color-mix(in srgb, var(--hdp-text, CanvasText) 15%, transparent));');
  });

  it('renders device domains as compact native drawers', () => {
    const html = buildDevicesHTML(hass, { type: 'custom:hass-dashboard-pro' });

    expect(html).toContain('<details class="dv-section"');
    expect(html).toContain('<summary class="dv-section-hdr">');
    expect(html).toContain('dv-section-chevron');
    expect(html).toContain('aria-hidden="true">⌄</span>');
    expect(html).not.toMatch(/<details class="dv-section"[^>]* open/);
  });

  it('gives media player sections and controls enough space', () => {
    const mediaHass: Hass = {
      ...hass,
      states: {
        ...hass.states,
        'media_player.living_room': {
          entity_id: 'media_player.living_room',
          state: 'playing',
          attributes: { friendly_name: 'Living Room Player', volume_level: 0.4 },
          last_changed: '',
          last_updated: '',
        },
      },
      entities: {
        ...hass.entities,
        'media_player.living_room': {
          entity_id: 'media_player.living_room',
          device_id: null,
          area_id: 'kitchen',
          platform: 'demo',
          disabled_by: null,
          hidden_by: null,
        },
      },
    };
    const html = buildDevicesHTML(mediaHass, { type: 'custom:hass-dashboard-pro' });

    expect(html).toMatch(/hdp-bento hdp-bento--wide[^>]*>[\s\S]*data-card-slot="device\.domain\.media_player"/);
    expect(html).toContain('dvc dc-media dc-control-card');
    expect(html).toContain('data-card-slot="entity.media_player.living_room"');
  });

  it('generates status-badge navigation helpers for device domains', () => {
    const js = generateDevicesJS();

    expect(js).toContain('window.hdpShowDeviceDomain = function(domain)');
    expect(js).toContain("if (typeof window.hdpOpenDeviceDomainModal === 'function')");
    expect(js).toContain('window.hdpOpenDeviceDomainModal(domain);');
    expect(js).toContain("window.hdpShowView('devices')");
    expect(js).toContain('window.hdpScrollToDomain(domain)');
    expect(js).toContain("el.open = true");
  });

  it('applies hidden areas to the all devices view', () => {
    const config: StrategyConfig = {
      type: 'custom:hass-dashboard-pro',
      hdp_config: {
        areas: { hidden_areas: ['kitchen'] },
      } as any,
    };
    const html = buildDevicesHTML(hass, config);

    expect(html).not.toContain('Kitchen Counter Light');
    expect(html).not.toContain('Power Meter With An Extremely Long Friendly Name');
    expect(html).not.toContain('Kitchen Motion');
    expect(html).toContain('dv-empty');
  });

  it('applies hidden domains and hidden device types', () => {
    const config: StrategyConfig = {
      type: 'custom:hass-dashboard-pro',
      hdp_config: {
        devices: {
          hidden_domains: ['light'],
          hidden_device_types: ['binary_sensor.motion'],
        },
      } as any,
    };
    const html = buildDevicesHTML(hass, config);

    expect(html).not.toContain('Kitchen Counter Light');
    expect(html).not.toContain('Kitchen Motion');
    expect(html).toContain('Power Meter With An Extremely Long Friendly Name');
  });

  it('marks only controllable default cards as toggle buttons', () => {
    const html = buildDevicesHTML(hass, { type: 'custom:hass-dashboard-pro' });

    expect(html).toContain('data-entity="light.kitchen_counter" data-action="toggle" role="button" tabindex="0" aria-pressed="true"');
    expect(html).toContain('data-entity="sensor.power_meter"');
    expect(html).not.toContain('data-entity="sensor.power_meter" data-action="toggle"');
    expect(html).toContain('.dvc[role="button"]:focus-visible');
  });

  it('normalizes mislabeled Fahrenheit temperature sensors to Celsius', () => {
    const html = buildDevicesHTML(hass, { type: 'custom:hass-dashboard-pro' });

    expect(html).toContain('22.2\u00b0C');
    expect(html).not.toContain('72 \u00b0C');
  });

  it('sorts running devices before inactive devices within a domain', () => {
    const html = buildDevicesHTML(hass, { type: 'custom:hass-dashboard-pro' });

    expect(html.indexOf('A Active Switch')).toBeGreaterThan(-1);
    expect(html.indexOf('Z Inactive Switch')).toBeGreaterThan(-1);
    expect(html.indexOf('A Active Switch')).toBeLessThan(html.indexOf('Z Inactive Switch'));
  });

  it('lets device domain slots replace default domain sections', () => {
    const config: StrategyConfig = {
      type: 'custom:hass-dashboard-pro',
      hdp_config: {
        cards: {
          slots: {
            'device.domain.light': {
              yaml: [
                'type: custom:html-pro-card',
                'content: |',
                '  <div class="custom-device-light" data-view="devices" data-action="toggle">Device Light Slot</div>',
              ].join('\n'),
            },
          },
        },
      } as any,
    };

    const html = buildDevicesHTML(hass, config);
    expect(html).toContain('Device Light Slot');
    expect(html).toContain('data-card-slot="device.domain.light"');
    expect(html).toContain('data-card-custom="true"');
    expect(html).not.toContain('Kitchen Counter Light With A Very Long Name');
  });

  it('lets entity domain slots replace default device entity cards', () => {
    const config: StrategyConfig = {
      type: 'custom:hass-dashboard-pro',
      hdp_config: {
        cards: {
          slots: {
            'entity.domain.sensor': {
              yaml: [
                'type: custom:html-pro-card',
                'content: |',
                '  <button class="custom-device-sensor" data-entity="$entity$" data-action="more-info">$name$ · $state$ · $area$</button>',
              ].join('\n'),
            },
          },
        },
      } as any,
    };

    const html = buildDevicesHTML(hass, config);
    expect(html).toContain('data-entity="sensor.power_meter"');
    expect(html).toContain('Power Meter With An Extremely Long Friendly Name');
    expect(html).toContain('data-card-slot="entity.domain.sensor"');
    expect(html).toContain('data-card-custom="true"');
    expect(html).not.toContain('class="dvc-name">Power Meter With An Extremely Long Friendly Name');
  });

  it('lets one device entity override its domain card slot', () => {
    const config: StrategyConfig = {
      type: 'custom:hass-dashboard-pro',
      hdp_config: { cards: { slots: {
        'entity.switch.a_active': {
          yaml: [
            'type: custom:html-pro-card',
            'content: |',
            '  <button class="custom-switch" data-entity="$entity$" data-action="toggle">$name$：$state$</button>',
          ].join('\n'),
        },
      } } } as any,
    };

    const html = buildDevicesHTML(hass, config);
    expect(html).toContain('data-card-slot="entity.switch.a_active" data-card-custom="true"');
    expect(html).toContain('class="custom-switch"');
    expect(html).toContain('A Active Switch：开启');
    expect(html).toContain('data-card-slot="entity.switch.z_inactive"');
  });

  it('renders search, status filter, and expand-all toolbar and filters sections at runtime', () => {
    const html = buildDevicesHTML(hass, { type: 'custom:hass-dashboard-pro' });
    expect(html).toContain('data-device-search="true"');
    expect(html).toContain('data-device-filter="all"');
    expect(html).toContain('data-device-filter="active"');
    expect(html).toContain('data-device-filter="unavailable"');
    expect(html).toContain('data-device-expand-all="false"');

    const js = generateDevicesJS();
    const listeners: Record<string, Array<(e: any) => void>> = {};
    const makeSlot = (entityId: string, text: string, active: boolean, unavailable = false) => {
      const entityNode = {
        getAttribute: (name: string) => ({
          'data-entity': entityId,
          'data-entity-active': active ? 'true' : 'false',
          'data-entity-unavailable': unavailable ? 'true' : 'false',
        })[name] ?? null,
        classList: { contains: () => false },
      };
      return {
        textContent: text,
        style: { display: '' },
        querySelector: (sel: string) => sel === '[data-entity]' ? entityNode : null,
      };
    };
    const activeSlot = makeSlot('switch.a_active', 'A Active Switch Kitchen', true, false);
    const inactiveSlot = makeSlot('switch.z_inactive', 'Z Inactive Switch Kitchen', false, false);
    const sectionWrapper = { style: { display: '' } };
    const section = {
      open: false,
      style: { display: '' },
      closest: (sel: string) => sel === '.hdp-bento' ? sectionWrapper : null,
      querySelectorAll: (sel: string) => sel === '.dv-grid > .hdp-card-slot' ? [activeSlot, inactiveSlot] : [],
    };
    const searchInput = { value: '' };
    const activeFilterBtn = { getAttribute: (name: string) => name === 'data-device-filter' ? 'active' : null };
    const emptyEl = { style: { display: '' } };
    const scope = {
      querySelector: (sel: string) => {
        if (sel === '[data-device-search]') return searchInput;
        if (sel === '[data-device-filter].dv-filter-btn--active') return activeFilterBtn;
        if (sel === '[data-device-filter-empty]') return emptyEl;
        return null;
      },
      querySelectorAll: (sel: string) => sel === '.dv-section' ? [section] : [],
    };
    const windowStub: Record<string, any> = { setTimeout };
    const documentStub = {
      addEventListener: (type: string, fn: (e: any) => void) => { (listeners[type] ||= []).push(fn); },
      querySelector: () => scope,
      querySelectorAll: () => [],
      getElementById: () => null,
    };

    new Function('window', 'document', js)(windowStub, documentStub);
    windowStub.hdpApplyDeviceFilters(scope);

    expect(activeSlot.style.display).toBe('');
    expect(inactiveSlot.style.display).toBe('none');
    expect(section.open).toBe(true);
    expect(emptyEl.style.display).toBe('none');

    searchInput.value = 'no-match-xyz';
    windowStub.hdpApplyDeviceFilters(scope);
    expect(activeSlot.style.display).toBe('none');
    expect(sectionWrapper.style.display).toBe('none');
    expect(emptyEl.style.display).toBe('block');
  });
});
