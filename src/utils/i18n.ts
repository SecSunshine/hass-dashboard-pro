/**
 * Canonical Chinese localization labels for Home Assistant domains and sub-types.
 * Single source of truth shared across Home, Area, Devices, Settings, and WebSocket runtime.
 */

import { DOMAIN_GROUPS } from '../types';

export const DOMAIN_LABELS_ZH: Record<string, string> = {
  ...Object.fromEntries(
    Object.entries(DOMAIN_GROUPS).map(([domain, meta]) => [domain, meta.label]),
  ),
  binary_sensor: '二进制传感器',
  number: '数字',
  'binary_sensor.window': '窗户',
  'binary_sensor.door': '门',
  'binary_sensor.motion': '人体感应',
  'binary_sensor.smoke': '烟雾',
  'binary_sensor.moisture': '漏水',
};

export function getDomainLabel(domain: string, fallback = '其他设备'): string {
  return DOMAIN_LABELS_ZH[domain] || DOMAIN_GROUPS[domain]?.label || fallback;
}
