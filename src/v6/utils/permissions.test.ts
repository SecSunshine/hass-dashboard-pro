import { expect, it, vi } from 'vitest';
import type { Hass, StrategyConfig } from '../../types';
import { canEditDashboard, shouldShowSettings } from '../../utils/permissions';
import { toggleEntity } from './card-helpers';
import { deleteCustomAiCard, saveBlueprintsConfig, saveCustomAiCard, saveHdpSettings, saveScene3DConfig } from './persistence';

function fixture(restrict_non_admin: boolean, restrict_settings: boolean) {
  const config: StrategyConfig = {
    type: 'custom:hass-dashboard-pro-v6',
    hdp_config: { permissions: { restrict_non_admin, restrict_settings } },
  };
  const hass = {
    states: {}, entities: {}, devices: {}, floors: {}, areas: {},
    user: { name: 'Member', is_admin: false }, callWS: vi.fn(), callService: vi.fn(),
  };
  return { hass, config };
}

it.each([[true, false], [false, true], [true, true]])('checks flags separately (%s, %s)', async (edit, settings) => {
  const { hass, config } = fixture(edit, settings);
  expect(shouldShowSettings(hass, config)).toBe(false);
  expect(shouldShowSettings({ ...hass, user: undefined }, config)).toBe(false);
  expect(canEditDashboard(hass, config)).toBe(!edit);
  await expect(saveHdpSettings(hass, config, {})).rejects.toThrow('无权');
  await expect(saveScene3DConfig(hass, config, {})).rejects.toThrow('无权');
  if (edit) {
    await expect(saveCustomAiCard(hass, config, { title: '', yaml: '', spanMode: 'auto' })).rejects.toThrow('无权');
    await expect(deleteCustomAiCard(hass, config, 'home.custom.a')).rejects.toThrow('无权');
    await expect(saveBlueprintsConfig(hass, config, [])).rejects.toThrow('无权');
  }
  expect(hass.callWS).not.toHaveBeenCalled();
  hass.user.is_admin = true;
  expect(shouldShowSettings(hass, config)).toBe(true);
  expect(canEditDashboard(hass, config)).toBe(true);
});

it('does not route locks through generic toggles', () => {
  const { hass } = fixture(false, false);
  const states: Hass['states'] = {
    'lock.front': { entity_id: 'lock.front', state: 'locked', attributes: {}, last_changed: '', last_updated: '' },
  };
  toggleEntity({ ...hass, states }, 'lock.front');
  expect(hass.callService).not.toHaveBeenCalled();
});
