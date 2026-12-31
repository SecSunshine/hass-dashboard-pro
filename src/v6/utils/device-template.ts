import type { HassEntity } from '../../types';
import { extractAiCardInput } from './ai-prompt';

export type DeviceTemplates = Record<string, string>;

export function deviceTypeKey(domain: string, deviceClass: unknown): string {
  return typeof deviceClass === 'string' && /^[a-z0-9_]+$/.test(deviceClass)
    ? `${domain}.${deviceClass}` : domain;
}

export function deviceTemplateFor(templates: DeviceTemplates | undefined, domain: string, deviceClass: unknown): string {
  if (!templates) return '';
  const key = deviceTypeKey(domain, deviceClass);
  const value = templates[key] || templates[domain];
  return typeof value === 'string' ? value : '';
}

export const DEVICE_EXAMPLE = `<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap">
  <strong>{{name}}</strong>
  <b style="color:var(--hdp-primary)">{{state}}</b>
</div>
<small style="opacity:0.75">{{area}}</small>`;

const tags = 'div span strong b em small p br';
const styles = 'display flex-direction flex-wrap align-items justify-content gap padding margin font-size font-weight line-height text-align color background-color border-radius opacity';
// CSSOM expands gap, margin, padding and border-radius into longhands.
const allowedStyles = new Set([...styles.split(' '), 'row-gap', 'column-gap',
  ...['top', 'right', 'bottom', 'left'].flatMap(side => [`padding-${side}`, `margin-${side}`]),
  ...['top-left', 'top-right', 'bottom-left', 'bottom-right'].map(corner => `border-${corner}-radius`),
]);
const fields = /{{\s*(name|state|raw_state|area|unit|entity_id|attr\.[a-zA-Z0-9_]+)\s*}}/g;

export function devicePrompt(type: string, attributes: Record<string, unknown>): string {
  const keys = Object.keys(attributes).filter(k => /^[a-zA-Z0-9_]+$/.test(k)
    && ['number','string','boolean'].includes(typeof attributes[k]));
  return [
    `为 Home Assistant 的 ${type} 类设备设计一张紧凑的自适应信息卡片，只输出 HTML 片段。`,
    '图标、详情、控制按钮由系统提供。不要写死设备名、实体 ID 或数值，不要生成脚本、事件或外部资源。',
    '只在文本中使用 {{name}} 名称、{{state}} 状态（含单位）、{{area}} 区域、{{raw_state}} 原始状态、{{unit}} 单位、{{entity_id}} 实体 ID。',
    `可选属性用 {{attr.属性名}}，缺失时显示 —。参考属性有 ${keys.join('、') || '无'}。`,
    `只允许标签 ${tags}，只允许内联 style 属性，可用属性为 ${styles}。颜色可用 var(--hdp-primary)。`,
    '参考结构', DEVICE_EXAMPLE,
  ].join('\n');
}

// Parse once per design in an inert document. Only clone approved markup;
// entity data is inserted into text nodes and never reparsed as HTML.
type Design = { content?: DocumentFragment; error?: string };
const cache = new Map<string, Design>();
export function compileDeviceTemplate(source: string): Design {
  if (source.length > 8192) return { error: '模板最多支持 8192 个字符' };
  const cached = cache.get(source);
  if (cached) return cached;
  const design = parseDesign(source);
  if (cache.size >= 64) cache.delete(cache.keys().next().value!);
  cache.set(source, design);
  return design;
}

function parseDesign(source: string): Design {
  const template = document.createElement('template');
  template.innerHTML = extractAiCardInput(source);
  const content = template.content;
  const nodes = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
  const parts: string[] = [];
  while (nodes.nextNode()) parts.push(nodes.currentNode.textContent || '');
  const text = parts.join('\u0000');
  if (!text.match(fields) || /{{|}}/.test(text.replace(fields, ''))) {
    return { error: '请在文本中使用有效变量，例如 {{name}} 和 {{state}}' };
  }
  for (const el of content.querySelectorAll('*')) {
    if (!tags.split(' ').includes(el.localName) || el.namespaceURI !== 'http://www.w3.org/1999/xhtml'
      || el.getAttributeNames().some(name => name !== 'style')) {
      return { error: '只允许基础排版标签和内联 style，请参考提示词' };
    }
    const style = el.getAttribute('style') || '';
    if (/[{}\\@]|url\s*\(|\/\*/i.test(style)
      || Array.from((el as HTMLElement).style).some(key => !allowedStyles.has(key))) {
      return { error: '样式包含不支持的属性，请参考提示词' };
    }
  }
  return { content };
}

export function bindDeviceTemplate(content: DocumentFragment, entity: HassEntity, labels: Record<string, string>): DocumentFragment {
  const copy = content.cloneNode(true) as DocumentFragment;
  const walker = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    node.textContent = (node.textContent || '').replace(fields, (_, key: string) => {
      const value = key.startsWith('attr.') ? entity.attributes?.[key.slice(5)] : labels[key];
      return ['string', 'number', 'boolean'].includes(typeof value) ? String(value) : '—';
    });
  }
  return copy;
}
