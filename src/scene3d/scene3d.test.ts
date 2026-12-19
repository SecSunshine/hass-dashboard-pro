import { describe, expect, it } from 'vitest';
import type { Hass, StrategyConfig } from '../types';
import {
  computeSolarAnglesForHour,
  computeSolarLighting,
  computeSunBeamPolygon,
  extractSunSnapshot,
  formatHourToClock,
  kelvinToRGB,
  lightAttributesToRGB,
} from './solar-math';
import { buildScene3DSnapshot, inferRoomType, sanitizeScene3DConfig } from './floorplan-layout';
import { buildHomeHTML } from '../templates/home-view';
import { createShareBundle, decodeShareCode, encodeShareCode, importShareBundle } from '../utils/share-code';

function createRichHass(): Hass {
  return {
    states: {
      'sun.sun': {
        entity_id: 'sun.sun',
        state: 'above_horizon',
        attributes: { azimuth: 205, elevation: 42 },
        last_changed: '',
        last_updated: '',
      },
      'weather.home': {
        entity_id: 'weather.home',
        state: 'sunny',
        attributes: { temperature: 25 },
        last_changed: '',
        last_updated: '',
      },
      'light.living_main': {
        entity_id: 'light.living_main',
        state: 'on',
        attributes: { friendly_name: '客厅主灯', brightness: 204, color_temp_kelvin: 3200, supported_color_modes: ['color_temp'] },
        last_changed: '',
        last_updated: '',
      },
      'cover.living_curtain': {
        entity_id: 'cover.living_curtain',
        state: 'open',
        attributes: { friendly_name: '客厅窗帘', current_position: 80 },
        last_changed: '',
        last_updated: '',
      },
      'fan.living_fan': {
        entity_id: 'fan.living_fan',
        state: 'on',
        attributes: { friendly_name: '客厅风扇', percentage: 66 },
        last_changed: '',
        last_updated: '',
      },
      'climate.bedroom_ac': {
        entity_id: 'climate.bedroom_ac',
        state: 'cool',
        attributes: { friendly_name: '卧室空调', current_temperature: 25, temperature: 23 },
        last_changed: '',
        last_updated: '',
      },
      'light.bedroom_lamp': {
        entity_id: 'light.bedroom_lamp',
        state: 'off',
        attributes: { friendly_name: '卧室床头灯' },
        last_changed: '',
        last_updated: '',
      },
      'sensor.living_temp': {
        entity_id: 'sensor.living_temp',
        state: '24.2',
        attributes: { friendly_name: '客厅温度', device_class: 'temperature', unit_of_measurement: '°C' },
        last_changed: '',
        last_updated: '',
      },
    },
    areas: {
      living: { area_id: 'living', name: '客厅', picture: null, floor_id: 'f1' },
      bedroom: { area_id: 'bedroom', name: '主卧', picture: null, floor_id: 'f1' },
      study: { area_id: 'study', name: '书房', picture: null, floor_id: 'f2' },
    },
    floors: {
      f1: { floor_id: 'f1', name: '一楼', level: 1 },
      f2: { floor_id: 'f2', name: '二楼', level: 2 },
    },
    devices: {},
    entities: {
      'light.living_main': { entity_id: 'light.living_main', device_id: null, area_id: 'living', platform: 'demo', disabled_by: null, hidden_by: null },
      'cover.living_curtain': { entity_id: 'cover.living_curtain', device_id: null, area_id: 'living', platform: 'demo', disabled_by: null, hidden_by: null },
      'fan.living_fan': { entity_id: 'fan.living_fan', device_id: null, area_id: 'living', platform: 'demo', disabled_by: null, hidden_by: null },
      'sensor.living_temp': { entity_id: 'sensor.living_temp', device_id: null, area_id: 'living', platform: 'demo', disabled_by: null, hidden_by: null },
      'climate.bedroom_ac': { entity_id: 'climate.bedroom_ac', device_id: null, area_id: 'bedroom', platform: 'demo', disabled_by: null, hidden_by: null },
      'light.bedroom_lamp': { entity_id: 'light.bedroom_lamp', device_id: null, area_id: 'bedroom', platform: 'demo', disabled_by: null, hidden_by: null },
    },
    user: { name: 'Admin', is_admin: true },
    themes: { darkMode: false },
  };
}

describe('Scene3D solar math & lighting physics', () => {
  it('extracts live sun.sun angles and falls back cleanly to clock trajectory', () => {
    const hass = createRichHass();
    const liveSun = extractSunSnapshot(hass);
    expect(liveSun.source).toBe('sun.sun');
    expect(liveSun.azimuth).toBe(205);
    expect(liveSun.elevation).toBe(42);

    const noSunHass: Hass = { ...hass, states: {} };
    const clockSun = extractSunSnapshot(noSunHass, new Date(2026, 5, 21, 12, 30));
    expect(clockSun.source).toBe('clock');
    expect(clockSun.elevation).toBeGreaterThan(40);
  });

  it('produces distinct solar phases, colors, and weather attenuation across 24 hours', () => {
    const sun = { source: 'sun.sun' as const, azimuth: 180, elevation: 50, state: 'above_horizon' as const };
    const noon = computeSolarLighting({ sun, northAngle: 0, weatherCondition: 'sunny', simulatedHour: 12.5 });
    const sunset = computeSolarLighting({ sun, northAngle: 0, weatherCondition: 'sunny', simulatedHour: 18.2 });
    const night = computeSolarLighting({ sun, northAngle: 0, weatherCondition: 'sunny', simulatedHour: 23.0 });
    const rainyNoon = computeSolarLighting({ sun, northAngle: 0, weatherCondition: 'rainy', simulatedHour: 12.5 });

    expect(noon.phase).toBe('noon');
    expect(noon.dayFactor).toBeGreaterThan(0.9);
    expect(sunset.sunColor[0]).toBeGreaterThan(sunset.sunColor[2]); // warm golden sunset
    expect(night.phase).toBe('night');
    expect(night.beamStrength).toBe(0);
    expect(rainyNoon.sunIntensity).toBeLessThan(noon.sunIntensity * 0.6);

    // Compass north rotation rotates scene light direction
    const rotated = computeSolarLighting({ sun, northAngle: 90, simulatedHour: 12.5 });
    expect(Math.abs(rotated.lightDir[0] - noon.lightDir[0])).toBeGreaterThan(0.2);

    expect(formatHourToClock(14.5)).toBe('14:30');
    expect(computeSolarAnglesForHour(12.5).elevation).toBeGreaterThan(50);
  });

  it('clips floor sunbeam polygon smoothly by curtain openness and wall orientation', () => {
    const room = { x: 0, y: 0, w: 3.4, h: 2.6 };
    // Sun coming from South (+Z) at ~45 deg elevation
    const southSunDir: [number, number, number] = [0.1, 0.65, 0.75];

    const openBeam = computeSunBeamPolygon(room, 'south', southSunDir, 1.0);
    const halfBeam = computeSunBeamPolygon(room, 'south', southSunDir, 0.5);
    const closedBeam = computeSunBeamPolygon(room, 'south', southSunDir, 0.0);
    const northWallBeam = computeSunBeamPolygon(room, 'north', southSunDir, 1.0);

    expect(openBeam).not.toBeNull();
    expect(halfBeam).not.toBeNull();
    expect(closedBeam).toBeNull();
    expect(northWallBeam).toBeNull();

    // Opening curtain produces wider floor beam than half-open curtain
    const openSpan = Math.abs(openBeam!.points[1][0] - openBeam!.points[0][0]);
    const halfSpan = Math.abs(halfBeam!.points[1][0] - halfBeam!.points[0][0]);
    expect(openSpan).toBeGreaterThan(halfSpan * 1.6);
    expect(openBeam!.intensity).toBeGreaterThan(halfBeam!.intensity);
  });

  it('converts Kelvin, HS, and RGB light attributes to normalized RGB', () => {
    const warm = kelvinToRGB(2400);
    const cool = kelvinToRGB(6500);
    expect(warm[0]).toBeGreaterThan(warm[2]);
    expect(cool[2]).toBeGreaterThan(warm[2]);

    expect(lightAttributesToRGB({ rgb_color: [255, 0, 128] })).toEqual([1, 0, 128 / 255]);
    const cyan = lightAttributesToRGB({ hs_color: [180, 100] });
    expect(cyan[1]).toBeGreaterThan(0.9);
    expect(cyan[2]).toBeGreaterThan(0.9);
  });
});

describe('Scene3D auto-floorplan, customization, and Home integration', () => {
  it('infers bilingual room archetypes and generates multi-floor 3D snapshot zero-config', () => {
    expect(inferRoomType('客厅')).toBe('living');
    expect(inferRoomType('Master Bedroom')).toBe('bedroom');
    expect(inferRoomType('阳台')).toBe('balcony');
    expect(inferRoomType('书房')).toBe('study');

    const hass = createRichHass();
    const snap = buildScene3DSnapshot(hass, { type: 'custom:hass-dashboard-pro' });

    expect(snap.floors.map(f => f.name)).toEqual(['一楼', '二楼']);
    expect(snap.rooms.length).toBe(3);

    const living = snap.rooms.find(r => r.area_id === 'living')!;
    expect(living.room_type).toBe('living');
    expect(living.lights.length).toBe(1);
    expect(living.covers[0].position).toBe(80);
    expect(living.fans[0].on).toBe(true);
    expect(living.temp).toBe('24.2°C');
    expect(living.windows.length).toBeGreaterThan(0);

    const bedroom = snap.rooms.find(r => r.area_id === 'bedroom')!;
    expect(bedroom.climates[0].mode).toBe('cool');
    expect(bedroom.climates[0].active).toBe(true);
  });

  it('merges user custom room geometry, orientation, and style overrides safely', () => {
    const hass = createRichHass();
    const config: StrategyConfig = {
      type: 'custom:hass-dashboard-pro',
      hdp_config: {
        home: {
          scene_3d: {
            style: 'nordic_warm',
            north_angle: 135,
            camera_preset: 'low',
            rooms: [
              { area_id: 'living', room_type: 'living', x: 1, y: 2, w: 4.5, h: 3.0, windows: ['south', 'east'] },
            ],
          },
        },
      } as any,
    };

    const snap = buildScene3DSnapshot(hass, config);
    expect(snap.config.style).toBe('nordic_warm');
    expect(snap.config.north_angle).toBe(135);
    expect(snap.config.camera_preset).toBe('low');

    const living = snap.rooms.find(r => r.area_id === 'living')!;
    expect(living.x).toBe(1);
    expect(living.y).toBe(2);
    expect(living.w).toBe(4.5);
    expect(living.windows).toEqual(['south', 'east']);

    // Sanitizer rejects invalid styles and clamps dimensions
    const clean = sanitizeScene3DConfig({ style: 'hacked' as any, north_angle: -45, rooms: [{ area_id: 'a', x: -5, y: 99, w: 0.2, h: 50 }] });
    expect(clean.style).toBe('architectural');
    expect(clean.north_angle).toBe(315);
    expect(clean.rooms![0].x).toBe(0);
    expect(clean.rooms![0].w).toBe(1.5);
    expect(clean.rooms![0].h).toBe(10);
  });

  it('places home.scene_3d immediately after Welcome hero by default and preserves config in share codes', () => {
    const hass = createRichHass();
    const html = buildHomeHTML(hass, { type: 'custom:hass-dashboard-pro' });

    const welcomeIdx = html.indexOf('data-card-slot="home.welcome"');
    const sceneIdx = html.indexOf('data-card-slot="home.scene_3d"');
    const badgesIdx = html.indexOf('data-card-slot="home.status_badges"');

    expect(welcomeIdx).toBeGreaterThan(-1);
    expect(sceneIdx).toBeGreaterThan(welcomeIdx);
    expect(badgesIdx).toBeGreaterThan(sceneIdx);
    expect(html).toContain('data-hdp-scene3d="true"');
    expect(html).toContain('data-scene3d-payload="');
    expect(html).not.toContain('<script type="application/json"');

    // Hidden section toggle hides 3D card cleanly
    const hiddenHtml = buildHomeHTML(hass, {
      type: 'custom:hass-dashboard-pro',
      hdp_config: { home: { hidden_sections: ['scene_3d'] } } as any,
    });
    expect(hiddenHtml).not.toContain('data-card-slot="home.scene_3d"');

    // Share code round-trip preserves sanitized scene_3d customization
    const bundle = createShareBundle({
      name: '3D Test',
      hdp_config: {
        home: {
          section_order: ['scene_3d', 'status_badges'],
          hidden_sections: [],
          hidden_info_cards: [],
          scene_3d: { style: 'midnight_glass', north_angle: 90 },
        },
      },
    });
    const decoded = decodeShareCode(encodeShareCode(bundle));
    const imported = importShareBundle(decoded, hass);
    expect(imported.hdp_config?.home?.scene_3d?.style).toBe('midnight_glass');
    expect(imported.hdp_config?.home?.scene_3d?.north_angle).toBe(90);
  });

  it('excludes non-HVAC appliances from 3D AC units and keeps null current_temperature undefined', () => {
    const base = createRichHass();
    const now = '2026-12-19T12:00:00Z';
    const regBase = { device_id: null, platform: 'test', disabled_by: null, hidden_by: null };
    const hass: Hass = {
      ...base,
      states: {
        ...base.states,
        'climate.kitchen_fridge': {
          entity_id: 'climate.kitchen_fridge',
          state: 'cool',
          last_changed: now,
          last_updated: now,
          attributes: { friendly_name: '法式四门冰箱 冷藏区', current_temperature: 6, temperature: 4 },
        },
        'climate.bath_towel': {
          entity_id: 'climate.bath_towel',
          state: 'cool',
          last_changed: now,
          last_updated: now,
          attributes: { friendly_name: '智能毛巾架', current_temperature: 25, temperature: 50 },
        },
        'climate.living_ac_real': {
          entity_id: 'climate.living_ac_real',
          state: 'off',
          last_changed: now,
          last_updated: now,
          attributes: { friendly_name: '客厅空调', current_temperature: null, temperature: 26 },
        },
      },
      entities: {
        ...base.entities,
        'climate.kitchen_fridge': { entity_id: 'climate.kitchen_fridge', area_id: 'living', ...regBase },
        'climate.bath_towel': { entity_id: 'climate.bath_towel', area_id: 'living', ...regBase },
        'climate.living_ac_real': { entity_id: 'climate.living_ac_real', area_id: 'living', ...regBase },
      },
    };
    const snapshot = buildScene3DSnapshot(hass, { type: 'custom:hass-dashboard-pro' });
    const living = snapshot.rooms.find(r => r.area_id === 'living')!;
    const climateIds = living.climates.map(c => c.entity_id);
    expect(climateIds).not.toContain('climate.kitchen_fridge');
    expect(climateIds).not.toContain('climate.bath_towel');
    const realAc = living.climates.find(c => c.entity_id === 'climate.living_ac_real')!;
    expect(realAc.current_temp).toBeUndefined();
    expect(realAc.target_temp).toBe(26);
  });
});
