import { describe, expect, it } from 'vitest';
import type { EntityInfo, HassEntity } from '../types';
import { buildDomainCard, getDomainCardCSS } from './entity-cards';

const climateEntity: EntityInfo = {
  entity_id: 'climate.living_room',
  name: 'Living Room AC',
  domain: 'climate',
  icon: null,
  state: 'cool',
  unit: null,
  area_name: 'Living Room',
};

const climateState: HassEntity = {
  entity_id: 'climate.living_room',
  state: 'cool',
  attributes: {
    current_temperature: 24.2,
    temperature: 23,
    hvac_modes: ['off', 'cool', 'heat'],
    fan_modes: ['auto', 'high'],
    fan_mode: 'auto',
    target_temp_step: 0.5,
    min_temp: 16,
    max_temp: 30,
  },
  last_changed: '',
  last_updated: '',
};

const coverEntity: EntityInfo = {
  entity_id: 'cover.bedroom_curtain',
  name: 'Bedroom Curtain',
  domain: 'cover',
  icon: null,
  state: 'open',
  unit: null,
  area_name: 'Bedroom',
};

const coverState: HassEntity = {
  entity_id: 'cover.bedroom_curtain',
  state: 'open',
  attributes: {
    current_position: 68,
  },
  last_changed: '',
  last_updated: '',
};

const numberEntity: EntityInfo = {
  entity_id: 'number.heating_target',
  name: 'Heating Target',
  domain: 'number',
  icon: null,
  state: '21.5',
  unit: '°C',
  area_name: 'Living Room',
};

const selectEntity: EntityInfo = {
  entity_id: 'select.air_purifier_mode',
  name: 'Air Purifier Mode',
  domain: 'select',
  icon: null,
  state: 'auto',
  unit: null,
  area_name: 'Living Room',
};

const textEntity: EntityInfo = {
  entity_id: 'text.guest_note',
  name: 'Guest Note',
  domain: 'text',
  icon: null,
  state: 'Welcome home',
  unit: null,
  area_name: 'Living Room',
};

const fanEntity: EntityInfo = {
  entity_id: 'fan.bedroom',
  name: 'Bedroom Fan',
  domain: 'fan',
  icon: null,
  state: 'on',
  unit: null,
  area_name: 'Bedroom',
};

const buttonEntity: EntityInfo = {
  entity_id: 'button.clean_filter',
  name: 'Clean Filter',
  domain: 'button',
  icon: null,
  state: '2026-07-15T00:00:00+00:00',
  unit: null,
  area_name: 'Living Room',
};

const dateTimeEntity: EntityInfo = {
  entity_id: 'input_datetime.overnight_mode',
  name: 'Overnight Mode',
  domain: 'input_datetime',
  icon: null,
  state: '2026-07-15 22:30:00',
  unit: null,
  area_name: 'Bedroom',
};

const counterEntity: EntityInfo = {
  entity_id: 'counter.guest_count',
  name: 'Guest Count',
  domain: 'counter',
  icon: null,
  state: '3',
  unit: null,
  area_name: 'Living Room',
};

describe('domain entity cards', () => {
  it('renders climate controls as declarative buttons', () => {
    const html = buildDomainCard(climateEntity, climateState);

    expect(html).toContain('data-no-toggle');
    expect(html).toContain('dc-control-card dc-climate');
    expect(html).toContain('dc-control-head');
    expect(html).toContain('目标温度');
    expect(html).toContain('运行模式');
    expect(html).toContain('风速');
    expect(html).toContain('<button type="button" class="dc-climate-mode');
    expect(html).toContain('data-entity="climate.living_room"');
    expect(html).toContain('data-action="climate-mode"');
    expect(html).toContain('data-mode="cool"');
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('<button type="button" class="dc-climate-fan-btn');
    expect(html).toContain('data-action="climate-fan"');
    expect(html).toContain('data-fan-mode="auto"');
    expect(html).toContain('aria-label="Decrease target temperature"');
    expect(html).toContain('aria-label="Increase target temperature"');
    expect(html).toContain('data-step="-0.5"');
    expect(html).toContain('data-step="0.5"');
    expect(html).toContain('data-min-temp="16"');
    expect(html).toContain('data-max-temp="30"');
    expect(html).not.toContain('onclick="hdpSetClimate');
    expect(html).not.toContain('<div class="' + 'dc-climate-temp-btn"');
  });

  it('normalizes string climate attributes from Home Assistant', () => {
    const html = buildDomainCard(climateEntity, {
      ...climateState,
      state: 'unavailable',
      attributes: {
        current_temperature: '24.2',
        temperature: '23',
        hvac_modes: ['off', 'cool', 'heat'],
        fan_modes: 'auto',
        target_temp_step: '1',
        min_temp: '18',
        max_temp: '28',
      },
    } as unknown as HassEntity);

    expect(html).toContain('24.2°C');
    expect(html).toContain('23°C');
    expect(html).toContain('18°C - 28°C');
    expect(html).toContain('data-step="-1"');
    expect(html).toContain('data-step="1"');
    expect(html).toContain('不可用');
    expect(html).toContain('dvc-ico dvc-ico--off');
    expect(html).not.toContain('dc-climate-fan-btn');
  });

  it('normalizes climate card temperatures to Celsius for display', () => {
    const html = buildDomainCard(climateEntity, {
      ...climateState,
      attributes: {
        current_temperature: 72,
        temperature: 70,
        temperature_unit: '°F',
        hvac_modes: ['off', 'cool', 'heat'],
        target_temp_step: 1,
        min_temp: 60,
        max_temp: 86,
      },
    } as unknown as HassEntity);

    expect(html).toContain('22.2°C');
    expect(html).toContain('21.1°C');
    expect(html).toContain('15.6°C - 30°C');
    expect(html).toContain('data-min-temp="60"');
    expect(html).toContain('data-max-temp="86"');
    expect(html).not.toContain('72&deg;');
  });

  it('renders cover controls as delegated service buttons', () => {
    const html = buildDomainCard(coverEntity, coverState);

    expect(html).toContain('data-no-toggle');
    expect(html).toContain('dc-control-card dc-cover');
    expect(html).toContain('dc-cover-visual');
    expect(html).toContain('dc-cover-curtain');
    expect(html).toContain('闭合 32%');
    expect(html).toContain('已打开');
    expect(html).toContain('class="dc-cover-slider"');
    expect(html).toContain('data-hdp-action="cover-position"');
    expect(html).toContain('value="32"');
    expect(html).toContain('aria-label="设置 Bedroom Curtain 闭合程度"');
    expect(html).toContain('data-action="cover-open"');
    expect(html).toContain('data-action="cover-stop"');
    expect(html).toContain('data-action="cover-close"');
    expect(html).toContain('data-entity="cover.bedroom_curtain"');
    expect(html).toContain('aria-label="打开 Bedroom Curtain"');
    expect(html).toContain('aria-label="停止 Bedroom Curtain"');
    expect(html).toContain('aria-label="关闭 Bedroom Curtain"');
    expect(html).not.toContain('onclick="hdpCoverAction');
  });

  it('uses current tilt position for tilt-only cover cards', () => {
    const html = buildDomainCard(coverEntity, {
      ...coverState,
      attributes: {
        current_tilt_position: 45,
        supported_features: 16 | 32 | 64 | 128,
      },
    });

    expect(html).toContain('55%');
    expect(html).toContain('value="55"');
    expect(html).toContain('data-hdp-action="cover-position"');
    expect(html).not.toContain('value="100"');
  });

  it('renders number entities as a declarative range control', () => {
    const html = buildDomainCard(numberEntity, {
      entity_id: numberEntity.entity_id,
      state: '21.5',
      attributes: { min: 16, max: 30, step: 0.5, unit_of_measurement: '°C' },
      last_changed: '',
      last_updated: '',
    });

    expect(html).toContain('dc-value-card dc-number');
    expect(html).toContain('class="dc-number-range"');
    expect(html).toContain('data-hdp-action="number-set"');
    expect(html).toContain('min="16"');
    expect(html).toContain('max="30"');
    expect(html).toContain('step="0.5"');
    expect(html).toContain('value="21.5"');
    expect(html).toContain('21.5 °C');
    expect(html).not.toContain('data-action="toggle"');
  });

  it('renders select entities as a declarative select control', () => {
    const html = buildDomainCard(selectEntity, {
      entity_id: selectEntity.entity_id,
      state: 'auto',
      attributes: { options: ['auto', 'sleep', 'turbo'] },
      last_changed: '',
      last_updated: '',
    });

    expect(html).toContain('dc-value-card dc-select');
    expect(html).toContain('class="dc-select-control"');
    expect(html).toContain('data-hdp-action="select-option"');
    expect(html).toContain('<option value="auto" selected>auto</option>');
    expect(html).toContain('<option value="sleep" >sleep</option>');
    expect(html).not.toContain('data-action="toggle"');
  });

  it('renders text entities as a declarative text input', () => {
    const html = buildDomainCard(textEntity, {
      entity_id: textEntity.entity_id,
      state: 'Welcome home',
      attributes: { max: 120 },
      last_changed: '',
      last_updated: '',
    });

    expect(html).toContain('dc-value-card dc-text');
    expect(html).toContain('class="dc-text-input"');
    expect(html).toContain('data-hdp-action="text-set"');
    expect(html).toContain('maxlength="120"');
    expect(html).toContain('value="Welcome home"');
    expect(html).not.toContain('data-action="toggle"');
  });

  it('renders fan entities with power, percentage and preset controls', () => {
    const html = buildDomainCard(fanEntity, {
      entity_id: fanEntity.entity_id,
      state: 'on',
      attributes: { percentage: 60, preset_mode: 'natural', preset_modes: ['normal', 'natural', 'sleep'] },
      last_changed: '',
      last_updated: '',
    });

    expect(html).toContain('dc-control-card dc-fan');
    expect(html).toContain('data-action="fan-toggle"');
    expect(html).toContain('data-hdp-action="fan-percentage"');
    expect(html).toContain('class="dc-number-range dc-fan-slider"');
    expect(html).toContain('value="60"');
    expect(html).toContain('data-action="fan-preset"');
    expect(html).toContain('data-preset="natural"');
    expect(html).toContain('dc-fan-preset--active');
    expect(html).not.toContain('data-action="toggle"');
  });

  it('renders button entities as one-shot press actions', () => {
    const html = buildDomainCard(buttonEntity, {
      entity_id: buttonEntity.entity_id,
      state: buttonEntity.state,
      attributes: {},
      last_changed: '',
      last_updated: '',
    });

    expect(html).toContain('dc-control-card dc-button-card');
    expect(html).toContain('class="dc-button-press"');
    expect(html).toContain('data-action="button-press"');
    expect(html).not.toContain('data-action="toggle"');
  });

  it('renders input datetimes as native date-time controls', () => {
    const html = buildDomainCard(dateTimeEntity, {
      entity_id: dateTimeEntity.entity_id,
      state: dateTimeEntity.state,
      attributes: { has_date: true, has_time: true },
      last_changed: '',
      last_updated: '',
    });

    expect(html).toContain('dc-value-card dc-datetime');
    expect(html).toContain('type="datetime-local"');
    expect(html).toContain('class="dc-text-input dc-datetime-input"');
    expect(html).toContain('value="2026-07-15T22:30"');
    expect(html).toContain('data-hdp-action="datetime-set"');
    expect(html).not.toContain('data-action="toggle"');
  });

  it('renders counters with increment and decrement actions', () => {
    const html = buildDomainCard(counterEntity, {
      entity_id: counterEntity.entity_id,
      state: counterEntity.state,
      attributes: { minimum: 0, maximum: 5, step: 1 },
      last_changed: '',
      last_updated: '',
    });

    expect(html).toContain('dc-value-card dc-counter');
    expect(html).toContain('class="dc-climate-target-val dc-counter-value">3</div>');
    expect(html).toContain('data-action="counter-change" data-delta="-1"');
    expect(html).toContain('data-action="counter-change" data-delta="1"');
    expect(html).not.toContain('data-action="toggle"');
  });

  it('keeps increment enabled for unbounded counters and parses time-only input_datetime', () => {
    const unboundedCounter = buildDomainCard(counterEntity, {
      entity_id: counterEntity.entity_id,
      state: '3',
      attributes: { minimum: 0, maximum: null, step: 1 },
      last_changed: '',
      last_updated: '',
    });
    expect(unboundedCounter).toContain('最小 0');
    expect(unboundedCounter).not.toContain('data-delta="1" aria-label="增加 Guest Count" disabled');

    const timeOnly = buildDomainCard({
      ...dateTimeEntity,
      state: '07:30:00',
    }, {
      entity_id: dateTimeEntity.entity_id,
      state: '07:30:00',
      attributes: { has_date: false, has_time: true },
      last_changed: '',
      last_updated: '',
    });
    expect(timeOnly).toContain('type="time"');
    expect(timeOnly).toContain('value="07:30"');
  });

  it('avoids null-to-zero cover closure, stacks vacuum controls, and handles unavailable media/lock states', () => {
    const nullPosCover = buildDomainCard(coverEntity, {
      ...coverState,
      state: 'open',
      attributes: { current_position: null, current_tilt_position: null },
    });
    expect(nullPosCover).toContain('已打开');
    expect(nullPosCover).not.toContain('闭合 100%');
    expect(nullPosCover).toContain('value="0"');

    const vacuumHtml = buildDomainCard({
      entity_id: 'vacuum.downstairs',
      name: 'Downstairs Vacuum',
      domain: 'vacuum',
      icon: null,
      state: 'docked',
      unit: null,
      area_name: 'Living Room',
    }, {
      entity_id: 'vacuum.downstairs',
      state: 'docked',
      attributes: {},
      last_changed: '',
      last_updated: '',
    });
    expect(vacuumHtml).toContain('dvc dc-control-card');

    const offlineMedia = buildDomainCard({
      entity_id: 'media_player.tv',
      name: 'Living Room TV',
      domain: 'media_player',
      icon: null,
      state: 'unavailable',
      unit: null,
      area_name: 'Living Room',
    }, {
      entity_id: 'media_player.tv',
      state: 'unavailable',
      attributes: {},
      last_changed: '',
      last_updated: '',
    });
    expect(offlineMedia).toContain('不可用');
    expect(offlineMedia).not.toContain('dc-media-controls');

    const offMedia = buildDomainCard({
      entity_id: 'media_player.tv',
      name: 'Living Room TV',
      domain: 'media_player',
      icon: null,
      state: 'off',
      unit: null,
      area_name: 'Living Room',
    }, {
      entity_id: 'media_player.tv',
      state: 'off',
      attributes: {},
      last_changed: '',
      last_updated: '',
    });
    expect(offMedia).toContain('data-action="media-power"');

    const offlineLock = buildDomainCard({
      entity_id: 'lock.front_door',
      name: 'Front Door',
      domain: 'lock',
      icon: null,
      state: 'unavailable',
      unit: null,
      area_name: 'Hall',
    }, {
      entity_id: 'lock.front_door',
      state: 'unavailable',
      attributes: {},
      last_changed: '',
      last_updated: '',
    });
    expect(offlineLock).toContain('不可用');
    expect(offlineLock).toContain('disabled');
    expect(offlineLock).not.toContain('已开锁');
  });

  it('renders rich light cards for dimmable/tunable/RGB lights while keeping relay-only lights compact', () => {
    const relayLight = buildDomainCard({
      entity_id: 'light.hall_relay',
      name: 'Hall Relay',
      domain: 'light',
      icon: null,
      state: 'on',
      unit: null,
      area_name: 'Hall',
    }, {
      entity_id: 'light.hall_relay',
      state: 'on',
      attributes: { supported_color_modes: ['onoff'] },
      last_changed: '',
      last_updated: '',
    });
    expect(relayLight).toBeNull();

    const smartLight = buildDomainCard({
      entity_id: 'light.living_strip',
      name: 'Living Strip',
      domain: 'light',
      icon: null,
      state: 'on',
      unit: null,
      area_name: 'Living Room',
    }, {
      entity_id: 'light.living_strip',
      state: 'on',
      attributes: {
        brightness: 128,
        color_temp_kelvin: 4000,
        min_color_temp_kelvin: 2700,
        max_color_temp_kelvin: 6500,
        supported_color_modes: ['color_temp', 'rgb'],
        rgb_color: [255, 214, 170],
        effect_list: ['none', 'rainbow'],
        effect: 'rainbow',
      },
      last_changed: '',
      last_updated: '',
    });

    expect(smartLight).toContain('dc-control-card dc-light');
    expect(smartLight).toContain('data-action="light-toggle"');
    expect(smartLight).toContain('data-hdp-action="light-brightness"');
    expect(smartLight).toContain('value="50"');
    expect(smartLight).toContain('data-hdp-action="light-color-temp"');
    expect(smartLight).toContain('4000K');
    expect(smartLight).toContain('data-action="light-color"');
    expect(smartLight).toContain('data-hdp-action="light-effect"');
    expect(smartLight).toContain('<option value="rainbow" selected>rainbow</option>');
  });

  it('renders dedicated cards for camera, alarm_control_panel, humidifier, water_heater, valve, and timer', () => {
    const camera = buildDomainCard({
      entity_id: 'camera.porch',
      name: 'Porch Cam',
      domain: 'camera',
      icon: null,
      state: 'streaming',
      unit: null,
      area_name: 'Porch',
    }, {
      entity_id: 'camera.porch',
      state: 'streaming',
      attributes: { entity_picture: '/api/camera_proxy/camera.porch?token=abc' },
      last_changed: '',
      last_updated: '',
    });
    expect(camera).toContain('dc-camera');
    expect(camera).toContain('data-action="more-info"');
    expect(camera).toContain('src="/api/camera_proxy/camera.porch?token=abc"');
    expect(camera).toContain('串流中');

    const alarm = buildDomainCard({
      entity_id: 'alarm_control_panel.home',
      name: 'Home Alarm',
      domain: 'alarm_control_panel',
      icon: null,
      state: 'armed_home',
      unit: null,
      area_name: 'Hall',
    }, {
      entity_id: 'alarm_control_panel.home',
      state: 'armed_home',
      attributes: { supported_features: 1 | 2 | 4 },
      last_changed: '',
      last_updated: '',
    });
    expect(alarm).toContain('dc-alarm');
    expect(alarm).toContain('data-action="alarm-arm-home"');
    expect(alarm).toContain('data-action="alarm-arm-away"');
    expect(alarm).toContain('data-action="alarm-disarm"');

    const humidifier = buildDomainCard({
      entity_id: 'humidifier.bedroom',
      name: 'Bedroom Humidifier',
      domain: 'humidifier',
      icon: null,
      state: 'on',
      unit: null,
      area_name: 'Bedroom',
    }, {
      entity_id: 'humidifier.bedroom',
      state: 'on',
      attributes: { humidity: 55, current_humidity: 48, min_humidity: 30, max_humidity: 80, available_modes: ['auto', 'sleep'], mode: 'sleep' },
      last_changed: '',
      last_updated: '',
    });
    expect(humidifier).toContain('dc-humidifier');
    expect(humidifier).toContain('data-action="humidifier-toggle"');
    expect(humidifier).toContain('data-hdp-action="humidifier-humidity"');
    expect(humidifier).toContain('data-action="humidifier-mode"');

    const waterHeater = buildDomainCard({
      entity_id: 'water_heater.bath',
      name: 'Bath Heater',
      domain: 'water_heater',
      icon: null,
      state: 'eco',
      unit: null,
      area_name: 'Bath',
    }, {
      entity_id: 'water_heater.bath',
      state: 'eco',
      attributes: { current_temperature: 42, temperature: 50, min_temp: 35, max_temp: 65, operation_list: ['off', 'eco', 'high_demand'] },
      last_changed: '',
      last_updated: '',
    });
    expect(waterHeater).toContain('dc-water-heater');
    expect(waterHeater).toContain('data-action="water-heater-temp"');
    expect(waterHeater).toContain('data-action="water-heater-mode"');

    const valve = buildDomainCard({
      entity_id: 'valve.water_main',
      name: 'Main Water Valve',
      domain: 'valve',
      icon: null,
      state: 'open',
      unit: null,
      area_name: 'Utility',
    }, {
      entity_id: 'valve.water_main',
      state: 'open',
      attributes: { current_position: 80 },
      last_changed: '',
      last_updated: '',
    });
    expect(valve).toContain('dc-valve');
    expect(valve).toContain('data-hdp-action="valve-position"');
    expect(valve).toContain('data-action="valve-close"');

    const timer = buildDomainCard({
      entity_id: 'timer.cooking',
      name: 'Cooking Timer',
      domain: 'timer',
      icon: null,
      state: 'active',
      unit: null,
      area_name: 'Kitchen',
    }, {
      entity_id: 'timer.cooking',
      state: 'active',
      attributes: { remaining: '0:08:30', duration: '0:10:00' },
      last_changed: '',
      last_updated: '',
    });
    expect(timer).toContain('dc-timer');
    expect(timer).toContain('0:08:30');
    expect(timer).toContain('data-action="timer-start"');
    expect(timer).toContain('data-action="timer-pause"');
    expect(timer).toContain('data-action="timer-cancel"');
  });

  it('normalizes domain-card button appearance', () => {
    const css = getDomainCardCSS();

    expect(css).toContain('.dvc button');
    expect(css).toContain('appearance: none;');
    expect(css).toContain('.dvc {');
    expect(css).toContain('.dc-control-card');
    expect(css).toContain('background: var(--hdp-surface-card, var(--hdp-card-bg));');
    expect(css).toContain('.dc-control-section');
    expect(css).toContain('background: var(--hdp-surface-muted');
    expect(css).toContain('background: var(--hdp-control-bg');
    expect(css).toContain('background: var(--hdp-control-bg-hover');
    expect(css).toContain('.dc-climate-temp-btn:focus-visible');
    expect(css).toContain('outline: 2px solid var(--hdp-primary);');
    expect(css).toContain('border-radius: var(--hdp-radius-pill, 999px);');
    expect(css).toContain('.dc-climate-target-val');
    expect(css).toContain('background: var(--hdp-surface-card, var(--hdp-card-bg));');
    expect(css).toContain('.dc-climate-mode');
    expect(css).toContain('.dc-cover-visual');
    expect(css).toContain('.dc-cover-slider');
    expect(css).toContain('.dc-cover-slider::-webkit-slider-thumb');
    expect(css).toContain('.dc-cover-slider::-moz-range-thumb');
    expect(css).toContain('linear-gradient(90deg, color-mix(in srgb, var(--hdp-surface-card) 26%, transparent), transparent)');
    expect(css).toContain('backdrop-filter: blur(8px);');
    expect(css).toContain('.dc-cover-btn--stop');
    expect(css).toContain('.dc-lock-btn');
    expect(css).toContain('border: 1px solid transparent;');
    expect(css).toContain('color: var(--hdp-text-inverse, var(--primary-background-color, Canvas));');
    expect(css).toContain('border: 2px solid var(--hdp-surface-card, var(--hdp-card-bg));');
    expect(css).toContain('box-shadow: var(--hdp-shadow-card, 0 1px 4px color-mix(in srgb, var(--hdp-text, CanvasText) 20%, transparent));');
    expect(css).toContain('.dc-media-btn');
    expect(css).toMatch(/\.dc-media\s*\{[^}]*display:\s*block;[^}]*min-height:\s*144px;/s);
    expect(css).toContain('.dc-vacuum-btn');
    expect(css).toContain('text-align: center;');
    expect(css).toContain('.dvc[data-no-toggle]');
    expect(css).toContain('min-height: 88px;');
    expect(css).toContain('display: flex;');
    expect(css).toContain('.dvc.dc-control-card');
    expect(css).toContain('.dc-number-range');
    expect(css).toContain('.dc-select-control');
    expect(css).toContain('.dc-text-input');
    expect(css).toContain('.dc-fan-power');
    expect(css).toContain('.dc-fan-presets');
    expect(css).toContain('.dc-button-press');
  });
});
