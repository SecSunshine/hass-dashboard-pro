import { describe, expect, it } from 'vitest';
import { getDomainLabel, getStateLabelZh } from '../../utils/i18n';
import {
  extractHtmlProCardContent,
  getGreeting,
  getInitials,
  isWideAiCard,
  safeImageUrl,
  sanitizeAiCardHTML,
} from './card-helpers';

describe('v6 card helpers', () => {
  it('formats greetings accurately across day phases', () => {
    expect(getGreeting(new Date('2026-12-20T01:00:00'))).toBe('夜深了');
    expect(getGreeting(new Date('2026-12-20T07:30:00'))).toBe('早上好');
    expect(getGreeting(new Date('2026-12-20T10:30:00'))).toBe('上午好');
    expect(getGreeting(new Date('2026-12-20T13:00:00'))).toBe('中午好');
    expect(getGreeting(new Date('2026-12-20T16:00:00'))).toBe('下午好');
    expect(getGreeting(new Date('2026-12-20T19:00:00'))).toBe('晚上好');
    expect(getGreeting(new Date('2026-12-20T23:00:00'))).toBe('夜深了');
  });

  it('validates safe image URLs and rejects unsafe schemes', () => {
    expect(safeImageUrl('https://example.com/a.jpg')).toBe('https://example.com/a.jpg');
    expect(safeImageUrl('/local/bg.png')).toBe('/local/bg.png');
    expect(safeImageUrl('javascript:alert(1)')).toBeNull();
    expect(safeImageUrl('data:text/html,hi')).toBeNull();
    expect(safeImageUrl('')).toBeNull();
  });

  it('extracts initials for CJK and Latin home names', () => {
    expect(getInitials('米兰之家')).toBe('米兰');
    expect(getInitials('Smart Home')).toBe('SH');
    expect(getInitials('')).toBe('家');
  });

  it('extracts html-pro-card block content from YAML', () => {
    const yaml = [
      'type: custom:html-pro-card',
      'do_not_parse: true',
      'content: |',
      '  <style>.c { color: red; }</style>',
      '  <div class="c" data-entity="sensor.temp" data-state-text></div>',
    ].join('\n');
    const parsed = extractHtmlProCardContent(yaml);
    expect(parsed.isHtmlProCard).toBe(true);
    expect(parsed.html).toContain('<style>.c { color: red; }</style>');
    expect(parsed.html).toContain('data-entity="sensor.temp"');
  });

  it('sanitizes scripts and inline handlers while preserving styles and data bindings', () => {
    const raw = '<style>.box{padding:8px}</style><script>alert(1)</script><div onclick="evil()" data-bar-entity="sensor.cpu"></div>';
    const clean = sanitizeAiCardHTML(raw);
    expect(clean).toContain('<style>.box{padding:8px}</style>');
    expect(clean).toContain('data-bar-entity="sensor.cpu"');
    expect(clean).not.toContain('<script');
    expect(clean).not.toContain('onclick');
  });

  it('detects wide SVG / multi-column AI cards so they auto-span full width', () => {
    expect(isWideAiCard('<style>.dev { width: 360px; }</style>')).toBe(true);
    expect(isWideAiCard('<svg viewBox="0 0 420 300"></svg>')).toBe(true);
    expect(isWideAiCard('<div style="grid-template-columns: repeat(3, 1fr)"></div>')).toBe(true);
    expect(isWideAiCard('<div class="mini">Hello</div>')).toBe(false);
  });

  it('localizes common HA domains and entity states into Chinese', () => {
    expect(getDomainLabel('sensor')).toBe('传感器');
    expect(getDomainLabel('update')).toBe('系统更新');
    expect(getDomainLabel('notify')).toBe('通知');
    expect(getDomainLabel('conversation')).toBe('对话助手');
    expect(getStateLabelZh('cool', 'climate')).toBe('制冷');
    expect(getStateLabelZh('heat', 'climate')).toBe('制热');
    expect(getStateLabelZh('playing', 'media_player')).toBe('播放中');
    expect(getStateLabelZh('on', 'binary_sensor')).toBe('触发');
    expect(getStateLabelZh('off', 'binary_sensor')).toBe('正常');
    expect(getStateLabelZh('unavailable')).toBe('不可用');
  });
});
