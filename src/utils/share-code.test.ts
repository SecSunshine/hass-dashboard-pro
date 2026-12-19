import { describe, expect, it } from 'vitest';
import type { Hass } from '../types';
import { createShareBundle, decodeShareCode, encodeShareCode, importShareBundle } from './share-code';

const hass: Hass = {
  states: {
    'light.kitchen_ceiling': {
      entity_id: 'light.kitchen_ceiling',
      state: 'on',
      attributes: { friendly_name: 'Kitchen Ceiling' },
      last_changed: '',
      last_updated: '',
    },
  },
  areas: {},
  devices: {},
  floors: {},
  entities: {},
};

describe('share code', () => {
  it('round trips a dashboard bundle', () => {
    const bundle = createShareBundle({
      name: 'Demo',
      hdp_config: { dashboard: { name: 'Demo', icon: 'mdi:home' } } as any,
      visual_config: { primary: '#123456' },
      blueprints: [],
      exported_at: '2026-07-02T00:00:00.000Z',
    });

    const code = encodeShareCode(bundle);
    expect(code.startsWith('HDP1.')).toBe(true);
    expect(decodeShareCode(code)).toEqual(bundle);
  });

  it('maps imported entity references for the target home', () => {
    const bundle = createShareBundle({
      blueprints: [{
        id: 'bp_demo',
        name: 'Imported',
        icon: 'mdi:puzzle',
        blueprint_yaml: 'card:\n  entity: light.old_kitchen_ceiling',
        inputs: { main: 'light.old_kitchen_ceiling' },
        card: { type: 'custom:html-pro-card', content: '<div data-entity="light.old_kitchen_ceiling"></div>' },
      }],
      exported_at: '2026-07-02T00:00:00.000Z',
    });

    const imported = importShareBundle(bundle, hass);
    expect(imported.mapping.mapping['light.old_kitchen_ceiling']).toBe('light.kitchen_ceiling');
    expect(imported.blueprints?.[0].inputs.main).toBe('light.kitchen_ceiling');
    expect(imported.blueprints?.[0].card.content).toContain('light.kitchen_ceiling');
  });

  it('normalizes unsafe visual config and malformed blueprints on import', () => {
    const imported = importShareBundle({
      schema: 'hass-dashboard-pro.share.v1',
      version: 1,
      exported_at: '2026-07-02T00:00:00.000Z',
      hdp_config: {
        dashboard: {
          name: 'Imported Home',
          avatar_url: 'javascript:alert(1)',
          background_image_url: 'images/dashboard.jpg',
        },
        visual: {
          card_style: 'bad-style',
          layout_density: 'giant',
          card_sizes: { home_welcome: 'wide', broken: 'huge' },
          area_skins: { kitchen: 'glass', garage: 'bad' },
          time_moods: { dawn: 'coral', day: 'bad', bogus: 'neon' },
        },
        hidden_areas: ['garage', 'kitchen', 1],
        hidden_domains: ['switch', 'sensor', false],
        hidden_device_types: ['sensor.power', 'binary_sensor.motion', {}],
        hidden_keywords: ['old', 'test', 1],
        visible_keywords: ['kitchen', false, 'light'],
        hidden_persons: ['person.bob', 'person.alice', null],
        areas: { hidden_areas: ['kitchen', 1, ''], area_order: ['kitchen', null] },
        devices: {
          hidden_domains: ['sensor', false],
          hidden_device_types: ['binary_sensor.motion', {}],
          hidden_keywords: ['test', 'demo'],
          visible_keywords: ['light'],
        },
        people: { hidden_persons: ['person.alice', ''] },
        cards: {
          slots: {
            'home.summary': {
              kind: 'domain',
              domain: 'light',
              entity_id: 'light.kitchen_ceiling',
              title: `  ${'A'.repeat(90)}  `,
              enabled: false,
              order: 3,
              size: 'wide',
              grid_columns: 3,
              grid_rows: 2,
              background_image_url: '/local/card.jpg',
              theme_from_image: true,
              yaml: 'type: custom:html-pro-card\ncontent: |\n  <div data-action="toggle">Safe</div>',
            },
            bad: {
              kind: 'native',
              domain: 'bad-domain',
              entity_id: 'not-an-entity',
              size: 'huge',
              order: 'first',
              enabled: 'no',
              background_image_url: 1,
            },
            'unsafe-image': { background_image_url: 'java\nscript:alert(1)', theme_from_image: true },
          },
        },
        blueprints: {
          pages: [
            { id: 'broken' },
            {
              id: 'nested_good',
              name: 'Nested Good',
              blueprint_yaml: 'card:\n  type: custom:html-pro-card',
              inputs: null,
              card: { type: 'custom:html-pro-card', content: '<div></div>' },
            },
          ],
          replacements: [],
        },
      } as any,
      visual_config: { card_style: 'bad" onclick="evil()' } as any,
      blueprints: [
        { id: 'bad' } as any,
        {
          id: 'good',
          name: 'Good',
          icon: '',
          blueprint_yaml: 'card:\n  type: custom:html-pro-card',
          inputs: null,
          card: { type: 'custom:html-pro-card', content: '<div></div>' },
        } as any,
      ],
      source_entities: [],
    }, hass);

    expect(imported.visual_config?.card_style).toBe('classic');
    expect(imported.hdp_config?.visual?.card_style).toBe('classic');
    expect(imported.hdp_config?.visual?.layout_density).toBe('standard');
    expect(imported.hdp_config?.visual?.card_sizes).toEqual({ home_welcome: 'wide' });
    expect(imported.hdp_config?.visual?.area_skins).toEqual({ kitchen: 'glass' });
    expect(imported.hdp_config?.visual?.time_moods).toEqual({ dawn: 'coral' });
    expect(imported.hdp_config?.areas?.hidden_areas).toEqual(['kitchen', 'garage']);
    expect(imported.hdp_config?.areas?.area_order).toEqual(['kitchen']);
    expect(imported.hdp_config?.devices?.hidden_domains).toEqual(['sensor', 'switch']);
    expect(imported.hdp_config?.devices?.hidden_device_types).toEqual(['binary_sensor.motion', 'sensor.power']);
    expect(imported.hdp_config?.devices?.hidden_keywords).toEqual(['test', 'demo', 'old']);
    expect(imported.hdp_config?.devices?.visible_keywords).toEqual(['light', 'kitchen']);
    expect(imported.hdp_config?.people?.hidden_persons).toEqual(['person.alice', 'person.bob']);
    expect(imported.hdp_config?.dashboard).toEqual({
      name: 'Imported Home',
      background_image_url: '/local/images/dashboard.jpg',
    });
    expect(imported.hdp_config?.cards?.slots?.['home.summary']).toEqual({
      kind: 'domain',
      domain: 'light',
      entity_id: 'light.kitchen_ceiling',
      title: 'A'.repeat(80),
      enabled: false,
      order: 3,
      size: 'wide',
      grid_columns: 3,
      grid_rows: 2,
      background_image_url: '/local/card.jpg',
      theme_from_image: true,
      yaml: 'type: custom:html-pro-card\ncontent: |\n  <div data-action="toggle">Safe</div>',
    });
    expect(imported.hdp_config?.cards?.slots?.bad).toEqual({});
    expect(imported.hdp_config?.cards?.slots?.['unsafe-image']).toEqual({});
    expect(imported.hdp_config).not.toHaveProperty('hidden_areas');
    expect(imported.hdp_config).not.toHaveProperty('hidden_domains');
    expect(imported.hdp_config).not.toHaveProperty('hidden_device_types');
    expect(imported.hdp_config).not.toHaveProperty('hidden_keywords');
    expect(imported.hdp_config).not.toHaveProperty('visible_keywords');
    expect(imported.hdp_config).not.toHaveProperty('hidden_persons');
    expect(imported.hdp_config?.blueprints?.pages).toHaveLength(1);
    expect(imported.hdp_config?.blueprints?.pages[0].icon).toBe('mdi:puzzle');
    expect(imported.hdp_config?.blueprints?.replacements).toEqual({});
    expect(imported.blueprints).toHaveLength(1);
    expect(imported.blueprints?.[0].id).toBe('good');
    expect(imported.blueprints?.[0].inputs).toEqual({});
  });

  it('preserves freeform card layout and strips permissions on import', () => {
    const imported = importShareBundle({
      schema: 'hass-dashboard-pro.share.v1',
      version: 1,
      exported_at: '2026-07-02T00:00:00.000Z',
      hdp_config: {
        permissions: { restrict_non_admin: true, restrict_settings: true },
        cards: {
          layout: { mode: 'freeform', snap_enabled: true, snap_distance: 16, collision_push: false, canvas_width: 1600, tablet_canvas_width: 768 },
          slots: {
            'home.summary': {
              freeform: {
                desktop: { x: 24, y: 36, width: 320, height: 180 },
                tablet: { x: 12, y: 24, width: 240, height: 150 },
              },
            },
          },
        },
      } as any,
      source_entities: [],
    }, hass);

    expect(imported.hdp_config).not.toHaveProperty('permissions');
    expect(imported.hdp_config?.cards?.layout).toEqual({
      mode: 'freeform',
      snap_enabled: true,
      snap_distance: 16,
      collision_push: false,
      canvas_width: 1600,
      tablet_canvas_width: 768,
    });
    expect(imported.hdp_config?.cards?.slots?.['home.summary']?.freeform).toEqual({
      desktop: { x: 24, y: 36, width: 320, height: 180 },
      tablet: { x: 12, y: 24, width: 240, height: 150 },
    });
  });

  it('preserves and entity-maps home.favorite_entities on import', () => {
    const imported = importShareBundle({
      schema: 'hass-dashboard-pro.share.v1',
      version: 1,
      exported_at: '2026-07-02T00:00:00.000Z',
      hdp_config: {
        home: {
          section_order: ['favorites', 'environment'],
          hidden_sections: [],
          hidden_info_cards: [],
          favorite_entities: ['light.old_kitchen_ceiling', '', null],
        },
      } as any,
      source_entities: ['light.old_kitchen_ceiling'],
    }, hass);

    expect(imported.hdp_config?.home?.favorite_entities).toEqual(['light.kitchen_ceiling']);
  });

  it('preserves per-view freeform layouts under cards.layout.views on import', () => {
    const imported = importShareBundle({
      schema: 'hass-dashboard-pro.share.v1',
      version: 1,
      exported_at: '2026-07-02T00:00:00.000Z',
      hdp_config: {
        cards: {
          layout: {
            mode: 'grid',
            views: {
              living: { mode: 'freeform', canvas_width: 1120, tablet_canvas_width: 720 },
              bad: { mode: 'invalid', canvas_width: 100 },
            },
          },
          slots: {
            'area.living.domain.light': {
              freeform: { desktop: { x: 16, y: 120, width: 420, height: 220 } },
            },
          },
        },
      } as any,
      source_entities: [],
    }, hass);

    expect(imported.hdp_config?.cards?.layout?.views).toEqual({
      living: { mode: 'freeform', canvas_width: 1120, tablet_canvas_width: 720 },
    });
    expect(imported.hdp_config?.cards?.slots?.['area.living.domain.light']?.freeform?.desktop).toEqual({
      x: 16, y: 120, width: 420, height: 220,
    });
  });
});
