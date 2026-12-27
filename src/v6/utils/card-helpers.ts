import type { Hass } from '../../types';

export interface HassWithServices extends Hass {
  callService?: (
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: Record<string, unknown>,
  ) => Promise<unknown> | void;
}

export function getGreeting(date = new Date()): string {
  const hour = date.getHours();
  if (hour < 5) return '夜深了';
  if (hour < 9) return '早上好';
  if (hour < 12) return '上午好';
  if (hour < 14) return '中午好';
  if (hour < 18) return '下午好';
  if (hour < 22) return '晚上好';
  return '夜深了';
}

export function formatClock(date = new Date()): string {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

export function formatDateLabel(date = new Date()): string {
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return `${date.getMonth() + 1}月${date.getDate()}日 ${weekdays[date.getDay()]}`;
}

export function safeImageUrl(url: unknown): string | null {
  if (typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (
    trimmed.startsWith('https://')
    || trimmed.startsWith('http://')
    || trimmed.startsWith('/')
    || trimmed.startsWith('data:image/')
  ) {
    return trimmed;
  }
  return null;
}

export function getInitials(name: string): string {
  const clean = (name || '家').trim();
  if (!clean) return '家';
  // Use up to 2 visible code points for CJK or initials for Latin
  if (/^[\u4e00-\u9fa5]/.test(clean)) return clean.slice(0, 2);
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return clean.slice(0, 2).toUpperCase();
}

export function getSunHeroGradient(hass: Hass | undefined): string {
  const elevation = Number(hass?.states?.['sun.sun']?.attributes?.elevation);
  const hour = new Date().getHours();
  if (Number.isFinite(elevation)) {
    if (elevation < -8) {
      // Deep calm night — rich slate/indigo aurora, high-contrast white text
      return 'linear-gradient(135deg, #161C33 0%, #24234A 48%, #342B5E 100%)';
    }
    if (elevation < 8) {
      // Golden / twilight hour
      return 'linear-gradient(135deg, #2B2449 0%, #6D3B68 48%, #B46055 100%)';
    }
    if (elevation < 28) {
      // Crisp morning / late afternoon sky
      return 'linear-gradient(135deg, #1B3B6F 0%, #2B65A3 55%, #3B82B8 100%)';
    }
    // Bright midday sky
    return 'linear-gradient(135deg, #1D4ED8 0%, #2563EB 52%, #0284C7 100%)';
  }
  if (hour >= 20 || hour < 6) {
    return 'linear-gradient(135deg, #161C33 0%, #24234A 48%, #342B5E 100%)';
  }
  if (hour < 9 || hour >= 17) {
    return 'linear-gradient(135deg, #2B2449 0%, #6D3B68 48%, #B46055 100%)';
  }
  return 'linear-gradient(135deg, #1D4ED8 0%, #2563EB 52%, #0284C7 100%)';
}

export function fireMoreInfo(host: HTMLElement, entityId: string): void {
  if (!entityId) return;
  host.dispatchEvent(new CustomEvent('hass-more-info', {
    detail: { entityId },
    bubbles: true,
    composed: true,
  }));
}

export function toggleEntity(hass: Hass | undefined, entityId: string): void {
  const h = hass as HassWithServices | undefined;
  if (!h?.callService || !entityId) return;
  const domain = entityId.split('.')[0];
  if (domain === 'button' || domain === 'input_button') {
    h.callService(domain, 'press', { entity_id: entityId });
    return;
  }
  if (domain === 'scene' || domain === 'script') {
    h.callService(domain, 'turn_on', { entity_id: entityId });
    return;
  }
  if (domain === 'lock') {
    const locked = h.states[entityId]?.state === 'locked';
    h.callService('lock', locked ? 'unlock' : 'lock', { entity_id: entityId });
    return;
  }
  if (domain === 'cover') {
    const st = h.states[entityId]?.state;
    const svc = st === 'open' || st === 'opening' ? 'close_cover' : 'open_cover';
    h.callService('cover', svc, { entity_id: entityId });
    return;
  }
  h.callService(domain, 'toggle', { entity_id: entityId });
}

export function extractHtmlProCardContent(yaml: string): {
  isHtmlProCard: boolean;
  html: string;
  cardType: string | null;
} {
  if (!yaml || typeof yaml !== 'string') {
    return { isHtmlProCard: false, html: '', cardType: null };
  }
  const typeMatch = yaml.match(/^\s*type\s*:\s*['"]?([^\r\n'"]+)['"]?/m);
  const cardType = typeMatch ? typeMatch[1].trim() : null;
  const isHtmlProCard = cardType === 'custom:html-pro-card' || cardType === 'custom:hdp-ai-card';
  if (!isHtmlProCard) return { isHtmlProCard: false, html: '', cardType };

  const lines = yaml.split(/\r?\n/);
  const contentIdx = lines.findIndex((line) => /^\s*content\s*:\s*(\|[-+]?|>[-+]?)/.test(line));
  if (contentIdx < 0) return { isHtmlProCard: true, html: '', cardType };

  const baseIndent = lines[contentIdx].match(/^(\s*)/)?.[1].length ?? 0;
  let blockIndent: number | null = null;
  const collected: string[] = [];

  for (let i = contentIdx + 1; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === '') {
      collected.push('');
      continue;
    }
    const indent = line.match(/^(\s*)/)?.[1].length ?? 0;
    if (blockIndent === null) {
      if (indent <= baseIndent) break;
      blockIndent = indent;
    } else if (indent < blockIndent) {
      break;
    }
    collected.push(line.slice(blockIndent));
  }

  return { isHtmlProCard: true, html: collected.join('\n').trim(), cardType };
}

export function sanitizeAiCardHTML(rawHtml: string): string {
  if (!rawHtml) return '';
  // Remove <script> blocks and inline on* event handlers while preserving <style>, <svg>, data-* attributes.
  return rawHtml
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<script\b[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
}

export function isWideAiCard(html: string): boolean {
  if (!html) return false;
  // Detect fixed-width dashboard SVGs or multi-column metrics so they never get crammed into a 1/4 slot.
  const widthMatches = Array.from(html.matchAll(/width\s*:\s*(\d+)px/gi))
    .map((m) => Number(m[1]))
    .filter((w) => Number.isFinite(w));
  if (widthMatches.some((w) => w >= 300)) return true;
  if (/grid-template-columns\s*:\s*repeat\(\s*[3-9]/i.test(html)) return true;
  if (/viewBox\s*=\s*["']0\s+0\s+([3-9]\d\d|\d{4,})/i.test(html)) return true;
  return false;
}

export async function createNativeHaCard(cardConfig: Record<string, unknown>, hass: Hass): Promise<HTMLElement | null> {
  const win = window as any;
  if (typeof win.loadCardHelpers !== 'function') return null;
  try {
    const helpers = await win.loadCardHelpers();
    if (!helpers?.createCardElement) return null;
    const el = helpers.createCardElement(cardConfig);
    if (el) el.hass = hass;
    return el;
  } catch {
    return null;
  }
}

export function getDomainAccentColor(domain: string): string {
  switch (domain) {
    case 'light': return '#FBBF24';
    case 'switch':
    case 'input_boolean': return '#60A5FA';
    case 'climate': return '#38BDF8';
    case 'cover': return '#A78BFA';
    case 'fan': return '#34D399';
    case 'media_player': return '#F472B6';
    case 'lock': return '#FB7185';
    case 'vacuum': return '#2DD4BF';
    case 'camera': return '#818CF8';
    case 'binary_sensor.motion': return '#FBBF24';
    case 'binary_sensor.smoke':
    case 'binary_sensor.moisture': return '#FB7185';
    default: return '#94A3B8';
  }
}
