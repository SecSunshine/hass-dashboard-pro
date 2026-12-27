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
  update: '系统更新',
  notify: '通知',
  weather: '天气',
  person: '人员',
  sun: '太阳',
  zone: '地理围栏',
  script: '脚本',
  tts: '语音合成',
  stt: '语音识别',
  conversation: '对话助手',
  assist_satellite: '语音卫星',
  todo: '待办清单',
  group: '分组',
  schedule: '日程计划',
  tag: '标签',
  date: '日期',
  time: '时间',
  datetime: '日期时间',
  image: '图像',
  backup: '备份',
  ai_task: 'AI 任务',
  'binary_sensor.window': '窗户',
  'binary_sensor.door': '门',
  'binary_sensor.motion': '人体感应',
  'binary_sensor.smoke': '烟雾',
  'binary_sensor.moisture': '漏水',
};

const STATE_LABELS_ZH: Record<string, string> = {
  on: '开启',
  off: '关闭',
  unavailable: '不可用',
  unknown: '未知',
  open: '已打开',
  opening: '打开中',
  closed: '已关闭',
  closing: '关闭中',
  stopped: '已停止',
  locked: '已上锁',
  unlocked: '未上锁',
  locking: '上锁中',
  unlocking: '解锁中',
  jammed: '卡住',
  home: '在家',
  not_home: '不在家',
  heat: '制热',
  cool: '制冷',
  heat_cool: '冷暖自动',
  auto: '自动',
  dry: '除湿',
  fan_only: '送风',
  playing: '播放中',
  paused: '已暂停',
  idle: '空闲',
  buffering: '缓冲中',
  standby: '待机',
  cleaning: '清扫中',
  docked: '已回充',
  returning: '回充中',
  error: '故障',
  armed_home: '在家布防',
  armed_away: '离家布防',
  armed_night: '夜间布防',
  armed_vacation: '度假布防',
  armed_custom_bypass: '自定义布防',
  disarmed: '已撤防',
  arming: '布防中',
  pending: '等待中',
  triggered: '报警中',
  recording: '录制中',
  streaming: '推流中',
  above_horizon: '昼间',
  below_horizon: '夜间',
  active: '运行中',
  inactive: '未运行',
  ok: '正常',
  problem: '异常',
  normal: '正常',
  Normal: '正常',
  clear: '正常',
  detected: '检测到',
  wet: '潮湿',
  connected: '已连接',
  disconnected: '已断开',
  pressed: '已触发',
  // Weather conditions
  sunny: '晴',
  'clear-night': '晴夜',
  cloudy: '多云',
  partlycloudy: '局部多云',
  rainy: '雨',
  pouring: '大雨',
  'lightning-rainy': '雷阵雨',
  lightning: '雷电',
  snowy: '雪',
  'snowy-rainy': '雨夹雪',
  fog: '雾',
  hail: '冰雹',
  windy: '大风',
  'windy-variant': '大风',
  exceptional: '异常',
};

export function getDomainLabel(domain: string, fallback = '其他设备'): string {
  return DOMAIN_LABELS_ZH[domain] || DOMAIN_GROUPS[domain]?.label || fallback;
}

export function getStateLabelZh(state: string, domain?: string): string {
  if (!state) return '未知';
  if (domain === 'binary_sensor') {
    if (state === 'on') return '触发';
    if (state === 'off') return '正常';
  }
  if (domain === 'person') {
    if (state === 'home') return '在家';
    if (state === 'not_home') return '不在家';
  }
  return STATE_LABELS_ZH[state] || STATE_LABELS_ZH[state.toLowerCase()] || state;
}
