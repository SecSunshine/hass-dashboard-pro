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
import {
  buildScene3DSnapshot,
  formatFloorLabel,
  inferFloorLevel,
  inferRoomType,
  isIndicatorLightEntity,
  isLikelyVirtualArea,
  isSafeModelUrl,
  sanitizeScene3DConfig,
} from './floorplan-layout';
import { buildFloorplanAIPrompt, parseFloorplanJSON, serializeFloorplanJSON } from './floorplan-ai-prompt';
import { applyDetectedRectsToRooms, detectRoomRectsFromRGBA } from './floorplan-image-detect';
import { fitGLBMeshToBounds, parseGLBArrayBuffer } from './glb-loader';
import { buildHomeHTML } from '../templates/home-view';
import { buildCommunitySearchUrl, isSafeUnderlayUrl } from './customizer-modal';
import { createShareBundle, decodeShareCode, encodeShareCode, importShareBundle } from '../utils/share-code';
import { getStatusDomains } from '../utils/home-data';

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

  it('binds the snapshot to one weather entity and respects the independent lighting switch', () => {
    const hass = createRichHass();
    hass.states['weather.backup'] = { ...hass.states['weather.home'], entity_id: 'weather.backup', state: 'rainy' };
    const config = { type: 'custom:hass-dashboard-pro', hdp_config: {
      header: { weather_entity: 'weather.backup', show_weather: false, weather_scene: true },
    } } as StrategyConfig;
    expect(buildScene3DSnapshot(hass, config)).toMatchObject({ weather_entity: 'weather.backup', weather_condition: 'rainy' });
    config.hdp_config!.header!.weather_scene = false;
    expect(buildScene3DSnapshot(hass, config)).toMatchObject({ weather_entity: '', weather_condition: '' });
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
    expect(rainyNoon.phaseLabel).toContain('阴雨');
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

  it('validates floorplan underlay URLs and builds safe community search links', () => {
    expect(isSafeUnderlayUrl('https://example.com/plan.png')).toBe(true);
    expect(isSafeUnderlayUrl('/local/floorplan.jpg')).toBe(true);
    expect(isSafeUnderlayUrl('data:image/png;base64,abc')).toBe(true);
    expect(isSafeUnderlayUrl('//evil.example.com/x.png')).toBe(false);
    expect(isSafeUnderlayUrl('javascript:alert(1)')).toBe(false);

    expect(buildCommunitySearchUrl('baidu', '万科翡翠 3室')).toContain(encodeURIComponent('万科翡翠 3室 户型图'));
    expect(buildCommunitySearchUrl('bing', '万科翡翠')).toContain('bing.com/images/search');
    expect(buildCommunitySearchUrl('ke', '万科翡翠')).toContain('ke.com/xiaoqu/rs');
  });

  it('supports basement/duplex floor overrides, floor labels, and virtual area hiding', () => {
    expect(inferFloorLevel('地下车库')).toBe(-1);
    expect(inferFloorLevel('负二层地库')).toBe(-2);
    expect(inferFloorLevel('二楼卧室')).toBe(2);
    expect(formatFloorLabel(-1)).toBe('B1 地下室');
    expect(formatFloorLabel(-2)).toBe('B2 地库');
    expect(formatFloorLabel(2)).toBe('2F 二楼');
    expect(isLikelyVirtualArea('机柜')).toBe(true);
    expect(isLikelyVirtualArea('客厅')).toBe(false);
    expect(isSafeModelUrl('/local/home.glb')).toBe(true);
    expect(isSafeModelUrl('javascript:alert(1)')).toBe(false);

    const base = createRichHass();
    const hass: Hass = {
      ...base,
      areas: {
        ...base.areas,
        garage: { area_id: 'garage', name: '地库', picture: null, floor_id: null },
        rack: { area_id: 'rack', name: '机柜', picture: null, floor_id: null },
      },
    };
    const snap = buildScene3DSnapshot(hass, {
      type: 'custom:hass-dashboard-pro',
      hdp_config: {
        home: {
          scene_3d: {
            hidden_areas: ['rack'],
            rooms: [{ area_id: 'study', floor: 2, x: 0, y: 0, w: 3, h: 2.5 }],
          },
        },
      } as any,
    });
    expect(snap.floors.map(f => f.level)).toEqual([-1, 1, 2]);
    expect(snap.rooms.some(r => r.area_id === 'rack')).toBe(false);
    expect(snap.all_areas?.find(a => a.area_id === 'rack')?.hidden).toBe(true);
    expect(snap.all_areas?.find(a => a.area_id === 'rack')?.virtual_hint).toBe(true);
  });

  it('detects enclosed room rectangles from a synthetic floorplan image', () => {
    const w = 64;
    const h = 48;
    const data = new Uint8ClampedArray(w * h * 4);
    data.fill(255); // white background
    const drawLine = (x0: number, y0: number, x1: number, y1: number) => {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = (y * w + x) * 4;
          data[i] = 20; data[i + 1] = 20; data[i + 2] = 20; data[i + 3] = 255;
        }
      }
    };
    // Outer rectangle + vertical divider + horizontal divider -> 3 rooms
    drawLine(6, 6, 57, 7);
    drawLine(6, 40, 57, 41);
    drawLine(6, 6, 7, 41);
    drawLine(56, 6, 57, 41);
    drawLine(30, 6, 31, 41);
    drawLine(30, 23, 57, 24);

    const detected = detectRoomRectsFromRGBA(data, w, h, 12);
    expect(detected.error).toBeUndefined();
    expect(detected.rooms.length).toBe(3);

    const mapped = applyDetectedRectsToRooms([
      { area_id: 'living', room_type: 'living', floor: 1, x: 0, y: 0, w: 3, h: 2 },
      { area_id: 'bed', room_type: 'bedroom', floor: 1, x: 3, y: 0, w: 3, h: 2 },
    ], detected, 1);
    expect(mapped.matchedCount).toBe(2);
    expect(mapped.nextRooms[0].w).toBeGreaterThanOrEqual(4);
  });

  it('parses and fits a minimal glTF 2.0 binary (.glb) triangle mesh', () => {
    const positions = new Float32Array([0, 0, 0, 2, 0, 0, 0, 2, 0]);
    const indices = new Uint16Array([0, 1, 2]);
    const binRaw = new Uint8Array(positions.byteLength + indices.byteLength);
    binRaw.set(new Uint8Array(positions.buffer), 0);
    binRaw.set(new Uint8Array(indices.buffer), positions.byteLength);
    const binPad = (4 - (binRaw.byteLength % 4)) % 4;
    const binLen = binRaw.byteLength + binPad;

    const gltf = JSON.stringify({
      asset: { version: '2.0' },
      scene: 0,
      scenes: [{ nodes: [0] }],
      nodes: [{ mesh: 0 }],
      meshes: [{ primitives: [{ attributes: { POSITION: 0 }, indices: 1 }] }],
      bufferViews: [
        { buffer: 0, byteOffset: 0, byteLength: positions.byteLength },
        { buffer: 0, byteOffset: positions.byteLength, byteLength: indices.byteLength },
      ],
      accessors: [
        { bufferView: 0, componentType: 5126, count: 3, type: 'VEC3' },
        { bufferView: 1, componentType: 5123, count: 3, type: 'SCALAR' },
      ],
    });
    const jsonBytes = new TextEncoder().encode(gltf);
    const jsonPad = (4 - (jsonBytes.byteLength % 4)) % 4;
    const jsonLen = jsonBytes.byteLength + jsonPad;

    const totalLen = 12 + 8 + jsonLen + 8 + binLen;
    const buf = new ArrayBuffer(totalLen);
    const dv = new DataView(buf);
    const u8 = new Uint8Array(buf);
    dv.setUint32(0, 0x46546c67, true);
    dv.setUint32(4, 2, true);
    dv.setUint32(8, totalLen, true);
    dv.setUint32(12, jsonLen, true);
    dv.setUint32(16, 0x4e4f534a, true);
    u8.set(jsonBytes, 20);
    for (let i = 0; i < jsonPad; i++) u8[20 + jsonBytes.byteLength + i] = 0x20;
    const binHeader = 20 + jsonLen;
    dv.setUint32(binHeader, binLen, true);
    dv.setUint32(binHeader + 4, 0x004e4942, true);
    u8.set(binRaw, binHeader + 8);

    const parsed = parseGLBArrayBuffer(buf);
    expect(parsed.triangleCount).toBe(1);
    expect(parsed.vertices.length).toBe(30);
    const fitted = fitGLBMeshToBounds(parsed, { minX: 0, minY: 0, maxX: 6, maxY: 4, width: 6, depth: 4 });
    expect(fitted.length).toBe(30);
    expect(fitted[1]).toBeCloseTo(0.04, 2);
  });

  it('builds AI floorplan prompt, parses fenced JSON with 0.1m precision, and serializes cleanly', () => {
    const prompt = buildFloorplanAIPrompt([
      { area_id: 'ke_ting', name: '客厅', floor: 1, hidden: false },
      { area_id: 'ji_ju', name: '机柜', floor: 1, hidden: false, virtual_hint: true },
    ], 1);
    expect(prompt).toContain('`ke_ting`');
    expect(prompt).toContain('`ji_ju`');
    expect(prompt).toContain('虚拟空间');

    const aiResponse = [
      '这是识别结果：',
      '```json',
      JSON.stringify({
        north_angle: 180,
        hidden_areas: ['ji_ju'],
        rooms: [
          { area_id: 'ke_ting', label: '客厅', room_type: 'living', floor: 1, x: 6.3, y: 1.8, w: 3.4, h: 5.2, windows: ['north'] },
          { area_id: 'unknown_room', room_type: 'study', floor: 1, x: 0, y: 0, w: 2, h: 2 },
        ],
      }),
      '```',
    ].join('\n');

    const parsed = parseFloorplanJSON(aiResponse, ['ke_ting', 'ji_ju']);
    expect(parsed.ok).toBe(true);
    expect(parsed.matchedCount).toBe(1);
    expect(parsed.unmatchedIds).toEqual(['unknown_room']);
    expect(parsed.config?.north_angle).toBe(180);
    expect(parsed.config?.hidden_areas).toEqual(['ji_ju']);
    expect(parsed.config?.rooms?.[0].x).toBe(6.3);
    expect(parsed.config?.rooms?.[0].h).toBe(5.2);

    const exported = serializeFloorplanJSON(parsed.config!);
    const roundTrip = parseFloorplanJSON(exported, ['ke_ting', 'ji_ju']);
    expect(roundTrip.ok).toBe(true);
    expect(roundTrip.config?.rooms?.[0].w).toBe(3.4);

    // Invalid JSON returns descriptive error
    expect(parseFloorplanJSON('{not valid json}').ok).toBe(false);
  });

  it('filters appliance indicator LEDs and LCD backlights out of 3D room lights', () => {
    expect(isIndicatorLightEntity('light.xiaomi_mcn003_s_4_indicator_light', { attributes: { friendly_name: '墙壁插座 指示灯' } })).toBe(true);
    expect(isIndicatorLightEntity('light.esp32_lcd_backlight', { attributes: { friendly_name: 'ESP32 LCD Backlight' } })).toBe(true);
    expect(isIndicatorLightEntity('light.hub1_status_led', { attributes: { friendly_name: '中枢网关 状态灯' } })).toBe(true);
    expect(isIndicatorLightEntity('light.lipro_living_main', { attributes: { friendly_name: '客厅吸顶灯 灯' } })).toBe(false);
    expect(isIndicatorLightEntity('light.yeelink_lamp', { attributes: { friendly_name: '梳妆台台灯 灯' } })).toBe(false);
    expect(isIndicatorLightEntity('light.midea_hood_common_light', { attributes: { friendly_name: '抽油烟机 照明' } })).toBe(false);

    const base = createRichHass();
    const now = '2026-12-27T12:00:00Z';
    const hass: Hass = {
      ...base,
      states: {
        ...base.states,
        'light.living_socket_indicator_light': {
          entity_id: 'light.living_socket_indicator_light',
          state: 'on',
          last_changed: now,
          last_updated: now,
          attributes: { friendly_name: '客厅墙壁插座 指示灯' },
        },
        'light.living_panel_lcd_backlight': {
          entity_id: 'light.living_panel_lcd_backlight',
          state: 'on',
          last_changed: now,
          last_updated: now,
          attributes: { friendly_name: '控制屏 背光' },
        },
      },
      entities: {
        ...base.entities,
        'light.living_socket_indicator_light': { entity_id: 'light.living_socket_indicator_light', device_id: null, area_id: 'living', platform: 'xiaomi', disabled_by: null, hidden_by: null },
        'light.living_panel_lcd_backlight': { entity_id: 'light.living_panel_lcd_backlight', device_id: null, area_id: 'living', platform: 'esphome', disabled_by: null, hidden_by: null },
      },
    };
    const snap = buildScene3DSnapshot(hass, { type: 'custom:hass-dashboard-pro' });
    const living = snap.rooms.find(r => r.area_id === 'living')!;
    expect(living.lights.map(l => l.entity_id)).toEqual(['light.living_main']);
    expect(snap.available_entities?.lights.map(l => l.entity_id)).toEqual(['light.living_main', 'light.bedroom_lamp']);

    // Opting out of hide_indicator_lights includes indicators consistently in Home pill & 3D
    const shownSnap = buildScene3DSnapshot(hass, {
      type: 'custom:hass-dashboard-pro',
      hdp_config: { devices: { hidden_domains: [], hidden_device_types: [], hidden_keywords: [], visible_keywords: [], hide_indicator_lights: false } } as any,
    });
    expect(shownSnap.rooms.find(r => r.area_id === 'living')!.lights.length).toBe(3);

    const hiddenPill = getStatusDomains(hass, {
      type: 'custom:hass-dashboard-pro',
      hdp_config: { devices: { hidden_domains: [], hidden_device_types: [], hidden_keywords: [], visible_keywords: [], hide_indicator_lights: true } } as any,
    }).find(d => d.domain === 'light')!;
    const shownPill = getStatusDomains(hass, {
      type: 'custom:hass-dashboard-pro',
      hdp_config: { devices: { hidden_domains: [], hidden_device_types: [], hidden_keywords: [], visible_keywords: [], hide_indicator_lights: false } } as any,
    }).find(d => d.domain === 'light')!;
    expect(hiddenPill.total).toBe(2);
    expect(hiddenPill.active).toBe(1);
    expect(shownPill.total).toBe(4);
    expect(shownPill.active).toBe(3);

    // Floor spacing sanitization & JSON round-trip with entity bindings
    expect(sanitizeScene3DConfig({ floor_spacing: 9 }).floor_spacing).toBe(5);
    expect(sanitizeScene3DConfig({ floor_spacing: 1 }).floor_spacing).toBe(2);
    const jsonOut = serializeFloorplanJSON({
      floor_spacing: 3.4,
      rooms: [{ area_id: 'living', x: 0, y: 0, w: 3, h: 3, light_entities: ['light.living_main'] }],
    });
    const rt = parseFloorplanJSON(jsonOut, ['living']);
    expect(rt.config?.floor_spacing).toBe(3.4);
    expect(rt.config?.rooms?.[0].light_entities).toEqual(['light.living_main']);
  });
});
