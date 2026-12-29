import type { Hass, StrategyConfig } from '../types';

export function canEditDashboard(hass?: Hass, config?: StrategyConfig): boolean {
  return !config?.hdp_config?.permissions?.restrict_non_admin || hass?.user?.is_admin === true;
}

export function shouldShowSettings(hass?: Hass, config?: StrategyConfig): boolean {
  return canEditDashboard(hass, config)
    && (!config?.hdp_config?.permissions?.restrict_settings || hass?.user?.is_admin === true);
}
