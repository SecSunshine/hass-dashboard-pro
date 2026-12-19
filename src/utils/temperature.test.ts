import { describe, expect, it } from 'vitest';
import {
  formatTemperatureCelsius,
  isAmbientTemperatureEntity,
  isTemperatureLikeEntity,
  isTemperatureUnit,
  normalizeTemperatureToCelsius,
  shouldConvertFahrenheitToCelsius,
} from './temperature';

describe('temperature utilities', () => {
  it('rejects missing or malformed values but keeps a real zero', () => {
    for (const raw of ['', ' ', null, undefined, true, '24abc', Infinity, 'Infinity', NaN]) {
      expect(normalizeTemperatureToCelsius(raw, '°C')).toBeNaN();
    }
    expect(normalizeTemperatureToCelsius('0', '°C')).toBe(0);
    expect(normalizeTemperatureToCelsius('32', '°F')).toBe(0);
    expect(formatTemperatureCelsius(Infinity)).toBe('--');
    expect(formatTemperatureCelsius(-Infinity)).toBe('--');
  });
  it('normalizes explicit Fahrenheit values to Celsius', () => {
    expect(isTemperatureUnit('°F')).toBe(true);
    expect(isTemperatureUnit('℉')).toBe(true);
    expect(normalizeTemperatureToCelsius('72', '°F')).toBe(22.2);
    expect(formatTemperatureCelsius(22.2)).toBe('22.2°C');
  });

  it('preserves explicit Celsius values regardless of their magnitude', () => {
    expect(isTemperatureUnit('℃')).toBe(true);
    expect(shouldConvertFahrenheitToCelsius(72, '°C')).toBe(false);
    expect(normalizeTemperatureToCelsius('72', '°C')).toBe(72);
    expect(normalizeTemperatureToCelsius('22', '°C')).toBe(22);
  });

  it('does not infer Fahrenheit from a high or unitless reading', () => {
    expect(shouldConvertFahrenheitToCelsius(47, '°C')).toBe(false);
    expect(normalizeTemperatureToCelsius('47', '°C')).toBe(47);
    expect(shouldConvertFahrenheitToCelsius(72, undefined)).toBe(false);
  });

  it('excludes device diagnostic temperatures from ambient room summaries', () => {
    expect(isAmbientTemperatureEntity(
      'sensor.lumi_cn_578723965_acn05_chip_temperature_p_17_1',
      null,
      '°C',
      'Aqara 空调伴侣 P3 芯片温度',
    )).toBe(false);
    expect(isAmbientTemperatureEntity('sensor.nas_cpu_temperature', 'temperature', '°C', 'CPU 温度')).toBe(false);
    expect(isAmbientTemperatureEntity('sensor.master_bedroom_temperature', 'temperature', '°C', '主卧温度')).toBe(true);
  });

  it('avoids false temperature matches on unrelated identifiers, units, or negative zero', () => {
    expect(isTemperatureLikeEntity('sensor.login_attempts', null, null)).toBe(false);
    expect(isTemperatureLikeEntity('sensor.temporary_power', 'power', 'W')).toBe(false);
    expect(isTemperatureLikeEntity('sensor.temp_counter', null, '次')).toBe(false);
    expect(isTemperatureLikeEntity('sensor.room_temp', null, null)).toBe(true);
    expect(formatTemperatureCelsius(-0.04)).toBe('0°C');
  });
});
