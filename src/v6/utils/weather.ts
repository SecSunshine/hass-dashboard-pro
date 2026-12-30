import { normalizeTemperatureToCelsius } from '../../utils/temperature';
import { formatWeatherCondition } from '../../utils/home-data';

export type Period = 'hourly' | 'daily';
export interface ForecastConnection {
  subscribeMessage(
    receive: (event: { forecast?: unknown }) => void,
    message: { type: 'weather/subscribe_forecast'; forecast_type: Period; entity_id: string },
  ): Promise<() => void>;
}

export interface Forecast {
  label: string;
  condition: string;
  high?: number;
  low?: number;
  probability?: number;
  today: boolean;
  day: string;
}

export function numberValue(raw: unknown): number | undefined {
  if ((typeof raw !== 'number' && typeof raw !== 'string') || !String(raw).trim()) return;
  const value = Number(raw);
  return Number.isFinite(value) ? value : undefined;
}

export function degrees(raw: unknown, unit: unknown) {
  const value = normalizeTemperatureToCelsius(raw, unit);
  return Number.isFinite(value) ? Math.round(value) : undefined;
}

export function windDirection(raw: unknown) {
  const bearing = numberValue(raw);
  if (bearing === undefined) return typeof raw === 'string' ? raw : '';
  return (
    ['北', '东北', '东', '东南', '南', '西南', '西', '西北'][
      Math.round((((bearing % 360) + 360) % 360) / 45) % 8
    ] + '风'
  );
}

// HA timestamps describe the home's calendar, which may differ from the browser's.
export function weatherClock(zone?: string) {
  function format(locale: string, options: Intl.DateTimeFormatOptions) {
    try {
      return new Intl.DateTimeFormat(locale, { ...options, timeZone: zone });
    } catch {
      return new Intl.DateTimeFormat(locale, options);
    }
  }
  const date = format('sv-SE', { year: 'numeric', month: '2-digit', day: '2-digit' });
  const time = format('zh-CN', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const weekday = format('zh-CN', { weekday: 'short' });
  return {
    date: (ms: number) => date.format(ms),
    time: (ms: number) => time.format(ms),
    weekday: (ms: number) => weekday.format(ms),
  };
}

export function forecastRows(
  raw: unknown,
  period: Period,
  unit: unknown,
  clock: ReturnType<typeof weatherClock>,
  now = Date.now(),
): Forecast[] {
  if (!Array.isArray(raw)) return [];
  const today = clock.date(now);
  const hourly = period === 'hourly';
  const rows: Forecast[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (typeof item?.datetime !== 'string') continue;
    const stamp = Date.parse(item.datetime);
    if (!Number.isFinite(stamp)) continue;
    // Some providers send plain calendar dates instead of instants.
    const plainDate = !hourly && /^\d{4}-\d\d-\d\d$/.test(item.datetime);
    const day = plainDate ? item.datetime : clock.date(stamp);
    if (hourly ? stamp < now : day < today || seen.has(day)) continue;
    const high = degrees(item.temperature, unit);
    const low = degrees(item.templow, unit);
    const condition = typeof item.condition === 'string' ? item.condition : '';
    const chance = numberValue(item.precipitation_probability);
    const probability = chance !== undefined && chance >= 0 && chance <= 100 ? chance : undefined;
    if (high === undefined && low === undefined && !condition && probability === undefined) continue;
    const label = hourly
      ? clock.time(stamp)
      : day === today
        ? '今天'
        : plainDate
          ? day.slice(5)
          : clock.weekday(stamp);
    rows.push({ day, label, condition, high, low, probability, today: day === today });
    seen.add(day);
    if (rows.length === (hourly ? 12 : 5)) break;
  }
  return rows;
}

export function rainHint(hours: Forecast[]) {
  const rain = hours.find(
    (row) =>
      /^(rainy|pouring|lightning-rainy|snowy-rainy|hail)$/.test(row.condition) ||
      (row.probability ?? 0) >= 60,
  );
  if (!rain) return '';
  const label = /^(rainy|pouring|lightning-rainy|snowy-rainy|hail)$/.test(rain.condition)
    ? formatWeatherCondition(rain.condition)
    : '可能降水';
  return `${rain.today ? '' : rain.day.slice(5) + ' '}${rain.label} ${label}${rain.probability === undefined ? '' : ' · 降水概率 ' + rain.probability + '%'}`;
}
