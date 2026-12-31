import { afterEach, expect, it, vi } from 'vitest';
import type { StrategyConfig } from '../../types';
import { devicePrompt, deviceTemplateFor, deviceTypeKey } from './device-template';
import { restorePending, saveHdpSettings } from './persistence';

afterEach(() => vi.unstubAllGlobals());

it('supports unknown domains and gives the matching device class priority', () => {
  const designs = { sensor: 'general', 'sensor.power': 'watts', custom_hvac: 'third party' };
  expect(deviceTemplateFor(designs, 'sensor', 'power')).toBe('watts');
  expect(deviceTemplateFor(designs, 'sensor', 'humidity')).toBe('general');
  expect(deviceTemplateFor(designs, 'custom_hvac', undefined)).toBe('third party');
  expect(deviceTypeKey('sensor', 'invalid.key')).toBe('sensor');
  expect(deviceTemplateFor(designs, 'lock', '')).toBe('');
});

it('includes attribute names in a reusable prompt without sending device values', () => {
  const prompt = devicePrompt('climate', { friendly_name: '私人名称', temperature: 23.456, hvac_modes: ['cool'] });
  expect(prompt).toContain('temperature');
  expect(prompt).not.toMatch(/私人名称|23\.456|cool/);
});

it('patches only changed types in Lovelace and retains resets across a stale refresh', async () => {
  const config: StrategyConfig = {
    type: 'custom:hass-dashboard-pro-v6',
    hdp_config: { devices: {
      hidden_domains: ['switch'], hidden_device_types: [], hidden_keywords: [], visible_keywords: [],
      card_templates: { light: '{{state}}', sensor: '{{name}}' },
    } },
  };
  const remote = structuredClone(config);
  remote.hdp_config!.devices!.card_templates!.fan = '{{unit}}';
  const storage = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: (k: string) => storage.get(k) ?? null,
    setItem: (k: string, v: string) => storage.set(k, v), removeItem: (k: string) => storage.delete(k) });
  vi.stubGlobal('window', { location: { pathname: '/home-panel/home' } });
  const callWS = vi.fn().mockResolvedValueOnce({ strategy: remote, title: '保留' }).mockResolvedValueOnce(null);
  const hass = { user: { name: 'Admin', is_admin: true }, states: {}, entities: {}, devices: {}, areas: {}, floors: {}, callWS };
  const result = await saveHdpSettings(hass, config, { templateChanges: { light: '', climate: '{{area}}' } });
  expect(result.persistedToLovelace).toBe(true);
  expect(callWS.mock.calls[1][0]).toMatchObject({
    type: 'lovelace/config/save', url_path: 'home-panel',
    config: { title: '保留', strategy: { hdp_config: { devices: { hidden_domains: ['switch'] } } } },
  });
  expect(callWS.mock.calls[1][0].config.strategy.hdp_config.devices.card_templates)
    .toEqual({ fan: '{{unit}}', sensor: '{{name}}', climate: '{{area}}' });
  expect(restorePending(hass, config).hdp_config?.devices?.card_templates)
    .toEqual({ fan: '{{unit}}', sensor: '{{name}}', climate: '{{area}}' });
  expect(config.hdp_config?.devices?.card_templates?.light).toBe('{{state}}');
});
