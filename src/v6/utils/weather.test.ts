import { describe, expect, it } from 'vitest';
import type { Hass } from '../../types';
import { resolveWeatherId } from '../../utils/home-data';
import { normalizeHomeSectionOrder } from './persistence';
import { degrees, forecastRows, rainHint, weatherClock, windDirection } from './weather';

const clock = weatherClock('Asia/Shanghai');
const now = Date.parse('2026-12-30T15:30:00Z');

describe('home weather', () => {
  it('preserves zero, negative and Fahrenheit readings and rejects missing values', () => {
    expect(degrees(32, '°F')).toBe(0);
    expect(degrees('-5', '°C')).toBe(-5);
    expect(degrees(null, '°F')).toBeUndefined();
    expect(degrees(' ', '°C')).toBeUndefined();
    expect(windDirection(0)).toBe('北风');
    expect(windDirection(315)).toBe('西北风');
  });

  it('uses the home timezone and limits upcoming hourly forecasts, including zero chance', () => {
    const data = Array.from({ length: 20 }, (_, i) => ({
      datetime: new Date(now + (i - 1) * 3600000).toISOString(),
      temperature: 32,
      precipitation_probability: i === 2 ? 65 : 0,
    }));
    const rows = forecastRows([null, { datetime: 'bad' }, ...data], 'hourly', '°F', clock, now);
    expect(rows).toHaveLength(12);
    expect(rows[0]).toMatchObject({ label: '23:30', high: 0, probability: 0 });
    expect(rainHint(rows)).toBe('12-31 00:30 可能降水 · 降水概率 65%');
  });

  it('deduplicates local dates, retains today after midnight, and caps the list at five days', () => {
    const data = Array.from({ length: 9 }, (_, i) => ({
      datetime: new Date(Date.parse('2026-12-28T16:00:00Z') + i * 86400000).toISOString(),
      temperature: 50,
      templow: 32,
      precipitation_probability: 110,
    }));
    const rows = forecastRows([...data.slice(0, 2), ...data], 'daily', '°F', clock, now);
    expect(rows).toHaveLength(5);
    expect(rows[0]).toMatchObject({ label: '今天', high: 10, low: 0, probability: undefined });
    expect(rows[1].day).toBe('2026-12-31');
    expect(forecastRows(null, 'daily', '', clock, now)).toEqual([]);
    expect(
      forecastRows(
        [{ datetime: '2026-12-30', condition: 'fog' }],
        'daily',
        '',
        weatherClock('America/New_York'),
        now,
      )[0].today,
    ).toBe(true);
  });

  it('skips hidden or offline entities during discovery and does not replace a pinned location', () => {
    const hass = {
      states: {
        'weather.hidden': { state: 'sunny' },
        'weather.off': { state: 'unavailable' },
        'weather.home': { state: 'rainy' },
      },
      entities: { 'weather.hidden': { hidden_by: 'user' } },
    } as unknown as Hass;
    expect(resolveWeatherId(hass)).toBe('weather.home');
    expect(resolveWeatherId(hass, 'weather.hidden')).toBe('');
    expect(resolveWeatherId(hass, 'weather.missing')).toBe('');
    expect(resolveWeatherId(hass, 'weather.off')).toBe('weather.off');
  });

  it('keeps a custom order while positioning the default scene after the status badges', () => {
    expect(normalizeHomeSectionOrder([]).slice(2, 5)).toEqual(['status_badges', 'scene_3d', 'environment']);
    const custom = ['power_usage', 'summary', 'environment', 'welcome', 'scene_3d'];
    expect(normalizeHomeSectionOrder(custom).slice(0, 5)).toEqual(custom);
  });
});
