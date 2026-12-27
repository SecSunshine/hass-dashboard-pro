import type { Hass } from '../../types';
import { extractHtmlProCardContent } from './card-helpers';

export type AiCardStyleGoal = 'minimal' | 'hardware_svg' | 'control_panel' | 'metrics_bars';

export interface DeviceOption {
  id: string;
  name: string;
  areaName: string;
  manufacturer: string;
  model: string;
  entityCount: number;
}

export interface DeviceEntityChoice {
  entity_id: string;
  name: string;
  domain: string;
  state: string;
  unit: string;
  deviceClass: string;
  recommended: boolean;
  hasLiveState: boolean;
}

export const AI_STYLE_LABELS: Record<AiCardStyleGoal, string> = {
  minimal: 'Apple 极简状态卡',
  hardware_svg: '拟物硬件面板 (SVG)',
  control_panel: '快捷设备控制卡',
  metrics_bars: '监控与动态进度条',
};

const NOISY_ID_PATTERNS = /(_update|_firmware|_restart|_identify|_led|_indicator|_child_lock|_diagnostic)/i;

export function listDeviceOptions(hass: Hass | undefined): DeviceOption[] {
  if (!hass?.devices || !hass?.entities) return [];
  const countByDevice = new Map<string, number>();
  for (const [eid, entry] of Object.entries(hass.entities)) {
    if (!entry?.device_id || entry.disabled_by || entry.hidden_by) continue;
    if (!hass.states[eid]) continue;
    countByDevice.set(entry.device_id, (countByDevice.get(entry.device_id) || 0) + 1);
  }

  const options: DeviceOption[] = [];
  for (const [id, dev] of Object.entries(hass.devices)) {
    const count = countByDevice.get(id) || 0;
    if (count === 0) continue;
    const areaName = dev.area_id ? (hass.areas?.[dev.area_id]?.name || '') : '';
    options.push({
      id,
      name: dev.name_by_user || dev.name || id,
      areaName,
      manufacturer: dev.manufacturer || '',
      model: dev.model || '',
      entityCount: count,
    });
  }

  options.sort((a, b) => b.entityCount - a.entityCount || a.name.localeCompare(b.name));
  return options;
}

const DOMAIN_PRIORITY: Record<string, number> = {
  sensor: 0,
  binary_sensor: 1,
  climate: 2,
  light: 3,
  cover: 4,
  fan: 5,
  media_player: 6,
  switch: 7,
  select: 8,
  number: 9,
  button: 10,
};

export function getEntitiesForDevice(hass: Hass | undefined, deviceId: string): DeviceEntityChoice[] {
  if (!hass?.entities || !deviceId) return [];
  const result: DeviceEntityChoice[] = [];
  for (const [eid, entry] of Object.entries(hass.entities)) {
    if (entry?.device_id !== deviceId || entry.disabled_by || entry.hidden_by) continue;
    const st = hass.states[eid];
    if (!st) continue;
    const domain = eid.split('.')[0];
    const attrs = st.attributes || {};
    const name = String(attrs.friendly_name || entry.name_by_user || entry.original_name || eid);
    const unit = typeof attrs.unit_of_measurement === 'string' ? attrs.unit_of_measurement : '';
    const deviceClass = typeof attrs.device_class === 'string' ? attrs.device_class : '';
    const recommended = !NOISY_ID_PATTERNS.test(eid)
      && ['sensor', 'binary_sensor', 'switch', 'light', 'climate', 'fan', 'cover', 'media_player', 'button', 'number', 'select'].includes(domain);
    const hasLiveState = st.state !== 'unknown' && st.state !== 'unavailable' && st.state.trim() !== '';

    result.push({
      entity_id: eid,
      name,
      domain,
      state: st.state,
      unit,
      deviceClass,
      recommended,
      hasLiveState,
    });
  }

  result.sort((a, b) => {
    const recDiff = Number(b.recommended) - Number(a.recommended);
    if (recDiff !== 0) return recDiff;
    // Prefer entities that currently report real values over unknown/unavailable ones
    const liveDiff = Number(b.hasLiveState) - Number(a.hasLiveState);
    if (liveDiff !== 0) return liveDiff;
    const prioDiff = (DOMAIN_PRIORITY[a.domain] ?? 99) - (DOMAIN_PRIORITY[b.domain] ?? 99);
    if (prioDiff !== 0) return prioDiff;
    return a.name.localeCompare(b.name);
  });
  return result;
}

export function buildAiCardPrompt(options: {
  title: string;
  styleGoal: AiCardStyleGoal;
  entities: DeviceEntityChoice[];
  extraNotes?: string;
}): string {
  const { title, styleGoal, entities, extraNotes } = options;
  const styleDesc = AI_STYLE_LABELS[styleGoal] || AI_STYLE_LABELS.minimal;
  const entityLines = entities.length
    ? entities.map((e) => {
        const unitPart = e.unit ? ` (单位: ${e.unit})` : '';
        const classPart = e.deviceClass ? ` [${e.deviceClass}]` : '';
        return `- \`${e.entity_id}\` — ${e.name}${classPart} · 当前值: \`${e.state}\`${unitPart}`;
      }).join('\n')
    : '- (请替换为你的真实 Home Assistant entity_id)';

  return [
    `请为 Home Assistant 的 **Hass Dashboard Pro (v6 <hdp-ai-card>)** 生成一张美观、自适应的 HTML 设备卡片。`,
    '',
    `## 卡片信息`,
    `- 标题：${title || '我的设备卡片'}`,
    `- 视觉风格：${styleDesc}（Apple HIG · Dieter Rams 克制极简，圆角统一，高对比留白，适配深色与浅色主题）`,
    extraNotes?.trim() ? `- 补充需求：${extraNotes.trim()}` : '',
    '',
    `## 可绑定实体清单（请只使用下列真实 entity_id）`,
    entityLines,
    '',
    `## 必须遵守的渲染与动态绑定规范`,
    `1. **只输出纯 \`<style>...</style>\` + HTML/SVG 代码**（不要输出 \`<script>\` 标签，也不要写 \`onclick=\` / \`onchange=\` 内联事件）。`,
    `2. **自适应宽度**：最外层容器请使用 \`width: 100%; box-sizing: border-box;\`，如包含 SVG 请使用 \`viewBox\` 并保证 \`max-width: 100%; height: auto;\`，配合 \`@container (max-width: 600px)\` 做窄屏适配。`,
    `3. **颜色优先使用 CSS 变量**：\`var(--primary-text-color)\`、\`var(--secondary-text-color)\`、\`var(--disabled-text-color)\`、\`var(--primary-color)\`、\`var(--success-color)\`、\`var(--error-color)\`、\`var(--divider-color)\`。`,
    `4. **动态数据绑定属性（渲染器会自动实时更新，无需任何 JS）**：`,
    `   - 实时文本：\`<span data-entity="sensor.xxx" data-state-text data-decimals="1" data-unit="%"></span>\``,
    `   - 进度条宽度（单值）：\`<div class="bar-fill" data-bar-entity="sensor.cpu" data-bar-max="100" data-bar-auto-color style="width:0%;transition:width .6s ease;"></div>\``,
    `   - 进度条宽度（已用/总量比例）：\`<div class="bar-fill" data-bar-num-entity="sensor.used" data-bar-den-entity="sensor.total" style="width:0%;transition:width .6s ease;"></div>\``,
    `   - 容量百分比文本：\`<span data-ratio-pct data-num-entity="sensor.used" data-den-entity="sensor.total"></span>\``,
    `   - 状态指示灯/高亮态：\`<div data-active-entity="switch.xxx"></div>\`（开启时自动设置 \`data-active="true"\`）`,
    `   - 点击交互：\`<button data-entity="button.xxx" data-action="toggle">...</button>\` 或 \`data-action="more-info"\``,
    `5. 请直接给出完整、可直接粘贴进 **AI 卡片工作台** 的 \`<style> + HTML\` 代码块，不要省略任何部分。`,
  ].filter((line) => line !== '').join('\n');
}

export function extractAiCardInput(raw: string): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  // Strip markdown fenced code blocks if user pasted directly from AI chat
  const fenceMatch = trimmed.match(/^```(?:html|yaml|yml)?\s*\r?\n([\s\S]*?)\r?\n```$/i);
  const unwrapped = fenceMatch ? fenceMatch[1].trim() : trimmed;
  if (/^\s*type\s*:/m.test(unwrapped)) {
    const parsed = extractHtmlProCardContent(unwrapped);
    return parsed.html || '';
  }
  return unwrapped;
}

export function wrapAsHtmlProCardYaml(htmlContent: string, title = ''): string {
  const cleanHtml = extractAiCardInput(htmlContent);
  const indented = cleanHtml
    .split(/\r?\n/)
    .map((line) => (line ? `  ${line}` : ''))
    .join('\n');
  const lines = [
    'type: custom:html-pro-card',
    'do_not_parse: true',
  ];
  if (title.trim()) {
    lines.push(`# ${title.trim()}`);
  }
  lines.push('content: |', indented);
  return lines.join('\n');
}

export const AI_SNIPPETS = {
  stateText: `<span data-entity="sensor.example" data-state-text data-decimals="1" data-unit="°C">--</span>`,
  barSingle: `<div style="height:6px;border-radius:999px;background:rgba(128,128,128,.2);overflow:hidden;"><div data-bar-entity="sensor.cpu_usage" data-bar-max="100" data-bar-auto-color style="height:100%;width:0%;border-radius:999px;transition:width .6s ease;"></div></div>`,
  barRatio: `<div style="height:6px;border-radius:999px;background:rgba(128,128,128,.2);overflow:hidden;"><div data-bar-num-entity="sensor.used" data-bar-den-entity="sensor.total" style="height:100%;width:0%;border-radius:999px;background:var(--primary-color);transition:width .6s ease;"></div></div>`,
  actionBtn: `<button type="button" data-entity="switch.example" data-action="toggle" style="padding:8px 14px;border-radius:10px;border:1px solid var(--divider-color);background:transparent;color:var(--primary-text-color);cursor:pointer;">切换开关</button>`,
};
