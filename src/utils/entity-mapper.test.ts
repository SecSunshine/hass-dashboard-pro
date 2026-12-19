import { describe, expect, it } from 'vitest';
import type { Hass } from '../types';
import { applyEntityMapping, buildEntityMapping, extractEntityIds } from './entity-mapper';

const hass: Hass = {
  states: {
    'light.kitchen_ceiling': {
      entity_id: 'light.kitchen_ceiling',
      state: 'off',
      attributes: { friendly_name: 'Kitchen Ceiling' },
      last_changed: '',
      last_updated: '',
    },
    'sensor.living_temperature': {
      entity_id: 'sensor.living_temperature',
      state: '22',
      attributes: { friendly_name: 'Living Temperature' },
      last_changed: '',
      last_updated: '',
    },
    'light.ceiling': {
      entity_id: 'light.ceiling',
      state: 'off',
      attributes: { friendly_name: 'Ceiling' },
      last_changed: '',
      last_updated: '',
    },
    'light.hidden_kitchen_ceiling': {
      entity_id: 'light.hidden_kitchen_ceiling',
      state: 'off',
      attributes: { friendly_name: 'Old Kitchen Ceiling' },
      last_changed: '',
      last_updated: '',
    },
    'sensor.hidden_exact': {
      entity_id: 'sensor.hidden_exact',
      state: '1',
      attributes: { friendly_name: 'Hidden Exact' },
      last_changed: '',
      last_updated: '',
    },
  },
  areas: {
    kitchen: { area_id: 'kitchen', name: 'Kitchen', picture: null },
  },
  devices: {
    dev_ceiling: { id: 'dev_ceiling', area_id: 'kitchen', name: 'Main Light' },
  },
  floors: {},
  entities: {
    'light.kitchen_ceiling': {
      entity_id: 'light.kitchen_ceiling',
      device_id: null,
      area_id: null,
      platform: 'demo',
      disabled_by: null,
      hidden_by: null,
    },
    'sensor.living_temperature': {
      entity_id: 'sensor.living_temperature',
      device_id: null,
      area_id: null,
      platform: 'demo',
      disabled_by: null,
      hidden_by: null,
    },
    'light.ceiling': {
      entity_id: 'light.ceiling',
      device_id: 'dev_ceiling',
      area_id: null,
      platform: 'demo',
      disabled_by: null,
      hidden_by: null,
    },
    'light.hidden_kitchen_ceiling': {
      entity_id: 'light.hidden_kitchen_ceiling',
      device_id: null,
      area_id: null,
      platform: 'demo',
      disabled_by: null,
      hidden_by: 'user',
    },
    'sensor.hidden_exact': {
      entity_id: 'sensor.hidden_exact',
      device_id: null,
      area_id: null,
      platform: 'demo',
      disabled_by: 'user',
      hidden_by: null,
    },
  },
};

describe('entity mapper', () => {
  it('extracts entity ids from nested cards and html strings', () => {
    expect(extractEntityIds({
      entity: 'light.old_kitchen',
      content: '<div data-entity="sensor.old_temp"></div>',
    })).toEqual(['light.old_kitchen', 'sensor.old_temp']);
  });

  it('maps imported entities by domain and token similarity', () => {
    const result = buildEntityMapping(['light.old_kitchen_ceiling', 'sensor.living_temp'], hass);
    expect(result.mapping['light.old_kitchen_ceiling']).toBe('light.kitchen_ceiling');
    expect(result.mapping['sensor.living_temp']).toBe('sensor.living_temperature');
    expect(result.matches).toEqual(expect.arrayContaining([
      expect.objectContaining({ source: 'light.old_kitchen_ceiling', target: 'light.kitchen_ceiling' }),
      expect.objectContaining({ source: 'sensor.living_temp', target: 'sensor.living_temperature' }),
    ]));
  });

  it('uses area and device registry names when matching renamed entities', () => {
    const result = buildEntityMapping(['light.kitchen_main_light'], hass);

    expect(result.mapping['light.kitchen_main_light']).toBe('light.ceiling');
    expect(result.matches[0]).toEqual(expect.objectContaining({
      source: 'light.kitchen_main_light',
      target: 'light.ceiling',
      confidence: 'high',
    }));
  });

  it('does not map imported entities to registry-hidden or disabled entities', () => {
    const result = buildEntityMapping(['light.old_kitchen_ceiling', 'sensor.hidden_exact'], hass);

    expect(result.mapping['light.old_kitchen_ceiling']).toBe('light.kitchen_ceiling');
    expect(result.mapping).not.toHaveProperty('sensor.hidden_exact');
    expect(result.unmapped).toContain('sensor.hidden_exact');
    expect(result.matches).not.toEqual(expect.arrayContaining([
      expect.objectContaining({ target: 'light.hidden_kitchen_ceiling' }),
      expect.objectContaining({ target: 'sensor.hidden_exact' }),
    ]));
  });

  it('applies mappings deeply', () => {
    const mapped = applyEntityMapping(
      { entity: 'light.old_kitchen_ceiling', content: 'sensor.living_temp' },
      { 'light.old_kitchen_ceiling': 'light.kitchen_ceiling', 'sensor.living_temp': 'sensor.living_temperature' },
    );
    expect(mapped).toEqual({ entity: 'light.kitchen_ceiling', content: 'sensor.living_temperature' });
  });

  it('does not replace entity ids embedded inside longer ids', () => {
    const mapped = applyEntityMapping(
      {
        exact: 'sensor.old_temp',
        longer: 'sensor.old_temp_extra',
        html: 'data-entity="sensor.old_temp" data-other="sensor.old_temp_extra"',
      },
      { 'sensor.old_temp': 'sensor.new_temp' },
    );

    expect(mapped).toEqual({
      exact: 'sensor.new_temp',
      longer: 'sensor.old_temp_extra',
      html: 'data-entity="sensor.new_temp" data-other="sensor.old_temp_extra"',
    });
  });

  it('ignores non-HA dotted strings, skips hidden_device_types, and remaps entity-keyed card slots', () => {
    const payload = {
      dashboard: { background_image_url: '/local/bg.jpg', site: 'example.com' },
      devices: { hidden_device_types: ['sensor.temperature', 'binary_sensor.motion'] },
      cards: {
        slots: {
          'home.welcome': { size: 'wide' },
          'entity.light.old_kitchen_ceiling': { size: 'lg' },
          'home.favorites.sensor.living_temp': { order: 0 },
        },
      },
    };

    const extracted = extractEntityIds(payload);
    expect(extracted).toEqual(['light.old_kitchen_ceiling', 'sensor.living_temp']);

    const mapped = applyEntityMapping(payload, {
      'light.old_kitchen_ceiling': 'light.kitchen_ceiling',
      'sensor.living_temp': 'sensor.living_temperature',
      'sensor.temperature': 'sensor.living_temperature',
    });
    expect(mapped.devices.hidden_device_types).toEqual(['sensor.temperature', 'binary_sensor.motion']);
    expect(mapped.cards.slots).toHaveProperty('entity.light.kitchen_ceiling');
    expect(mapped.cards.slots).toHaveProperty('home.favorites.sensor.living_temperature');
    expect(mapped.cards.slots).not.toHaveProperty('entity.light.old_kitchen_ceiling');
  });
});
