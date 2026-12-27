import { describe, expect, it } from 'vitest';
import type { Hass } from '../../types';
import {
  buildAiCardPrompt,
  extractAiCardInput,
  getEntitiesForDevice,
  listDeviceOptions,
  wrapAsHtmlProCardYaml,
} from './ai-prompt';
import { detectLovelaceUrlPath, normalizeHomeSectionOrder } from './persistence';

const mockHass: Hass = {
  areas: {
    rack: { area_id: 'rack', name: '机柜', picture: null },
  },
  floors: {},
  devices: {
    nas_1: {
      id: 'nas_1',
      area_id: 'rack',
      name: 'DXP4800 PLUS',
      manufacturer: 'UGREEN',
      model: 'DXP4800 Plus',
    },
    empty_dev: {
      id: 'empty_dev',
      area_id: null,
      name: 'Empty',
    },
  },
  entities: {
    'sensor.nas_cpu': {
      entity_id: 'sensor.nas_cpu',
      device_id: 'nas_1',
      area_id: 'rack',
      platform: 'ugreen',
      disabled_by: null,
      hidden_by: null,
    },
    'sensor.nas_unknown': {
      entity_id: 'sensor.nas_unknown',
      device_id: 'nas_1',
      area_id: 'rack',
      platform: 'ugreen',
      disabled_by: null,
      hidden_by: null,
    },
    'button.nas_restart': {
      entity_id: 'button.nas_restart',
      device_id: 'nas_1',
      area_id: 'rack',
      platform: 'ugreen',
      disabled_by: null,
      hidden_by: null,
    },
  },
  states: {
    'sensor.nas_cpu': {
      entity_id: 'sensor.nas_cpu',
      state: '15',
      attributes: { friendly_name: 'CPU 使用率', unit_of_measurement: '%' },
      last_changed: '',
      last_updated: '',
    },
    'sensor.nas_unknown': {
      entity_id: 'sensor.nas_unknown',
      state: 'unknown',
      attributes: { friendly_name: 'AA 未知传感器' },
      last_changed: '',
      last_updated: '',
    },
    'button.nas_restart': {
      entity_id: 'button.nas_restart',
      state: 'unknown',
      attributes: { friendly_name: '重启设备' },
      last_changed: '',
      last_updated: '',
    },
  },
};

describe('v6 AI prompt studio helpers', () => {
  it('lists HA devices with visible entities only and sorts by entity count', () => {
    const list = listDeviceOptions(mockHass);
    expect(list).toHaveLength(1);
    expect(list[0].name).toBe('DXP4800 PLUS');
    expect(list[0].areaName).toBe('机柜');
    expect(list[0].entityCount).toBe(3);
  });

  it('prioritizes live-state sensors ahead of unknown sensors and buttons', () => {
    const ents = getEntitiesForDevice(mockHass, 'nas_1');
    expect(ents[0].entity_id).toBe('sensor.nas_cpu');
    expect(ents[0].hasLiveState).toBe(true);
    expect(ents[1].entity_id).toBe('sensor.nas_unknown');
    expect(ents[1].hasLiveState).toBe(false);
    const restart = ents.find((e) => e.entity_id === 'button.nas_restart');
    expect(restart?.recommended).toBe(false);
  });

  it('builds structured prompt with declarative dynamic bar bindings', () => {
    const ents = getEntitiesForDevice(mockHass, 'nas_1');
    const prompt = buildAiCardPrompt({
      title: 'DXP4800 PLUS',
      styleGoal: 'hardware_svg',
      entities: ents.filter((e) => e.recommended),
      extraNotes: '突出 CPU 与存储池进度条',
    });
    expect(prompt).toContain('sensor.nas_cpu');
    expect(prompt).toContain('data-bar-entity');
    expect(prompt).toContain('data-bar-num-entity');
    expect(prompt).toContain('突出 CPU 与存储池进度条');
  });

  it('unwraps markdown fenced HTML and wraps cleanly into html-pro-card YAML', () => {
    const fenced = '```html\n<style>.x{color:red}</style>\n<div class="x" data-entity="sensor.nas_cpu"></div>\n```';
    const rawHtml = extractAiCardInput(fenced);
    expect(rawHtml).toBe('<style>.x{color:red}</style>\n<div class="x" data-entity="sensor.nas_cpu"></div>');

    const yaml = wrapAsHtmlProCardYaml(rawHtml, 'NAS 面板');
    expect(yaml).toContain('type: custom:html-pro-card');
    expect(yaml).toContain('content: |');
    expect(extractAiCardInput(yaml)).toBe(rawHtml);
  });

  it('detects named Lovelace dashboard url_path from location pathname', () => {
    expect(detectLovelaceUrlPath('/dashboard-12345/home')).toBe('dashboard-12345');
    expect(detectLovelaceUrlPath('/dashboard-v6/devices')).toBe('dashboard-v6');
    expect(detectLovelaceUrlPath('/lovelace/0')).toBeNull();
    expect(detectLovelaceUrlPath('/config/dashboard')).toBeNull();
  });

  it('pins welcome first and preserves people while dropping unknown sections when migrating v5.1 configs', () => {
    const order = normalizeHomeSectionOrder(['status_badges', 'people', 'legacy_unknown', 'environment', 'power_usage', 'favorites', 'summary']);
    expect(order[0]).toBe('welcome');
    expect(order).toContain('people');
    expect(order).not.toContain('legacy_unknown');
    expect(order).toContain('scene_3d');
    expect(order).toContain('custom_ai');
  });
});
