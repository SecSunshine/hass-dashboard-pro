import type { HassEntity } from '../types';

const INDICATOR_LIGHT_PATTERN = /(?:^|[\s._-])(indicator[_-]?light|indicator|status[_-]?light|status[_-]?led|led[_-]?indicator|power[_-]?led|wifi[_-]?led|network[_-]?led|lcd[_-]?backlight|screen[_-]?backlight|backlight|panel[_-]?light|button[_-]?light|key[_-]?light)(?:$|[\s._-])|(指示灯|状态灯|屏幕背光|背光灯|背光|面板灯|按键灯|电源灯|信号灯|网络灯|wifi灯|呼吸灯)/i;

/**
 * Identify appliance indicator LEDs and screen backlights that should be
 * excluded from room lighting counts, glow pools, and optional Home light pills.
 */
export function isIndicatorLightEntity(
  entityId: string,
  stateObj?: Pick<HassEntity, 'attributes'>,
): boolean {
  const friendly = String(stateObj?.attributes?.friendly_name || '');
  return INDICATOR_LIGHT_PATTERN.test(`${entityId} ${friendly}`);
}
