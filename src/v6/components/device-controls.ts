import { html, nothing } from 'lit';
import type { HassEntity } from '../../types';

type Send = (service: string, data?: Record<string, unknown>) => void;

function options(label: string, values: unknown, current: unknown, change: (value: string) => void) {
  if (!Array.isArray(values) || !values.length) return nothing;
  return html`<select class="select-ctrl" aria-label=${label}
    @change=${(event: Event) => change((event.target as HTMLSelectElement).value)}>
    ${!values.includes(current) ? html`<option disabled selected>${label}</option>` : null}
    ${values.map(value => html`<option .value=${String(value)} ?selected=${current === value}>${value}</option>`)}
  </select>`;
}

function slider(label: string, value: unknown, min: number, max: number, change: (value: number) => void) {
  if (typeof value !== 'number' || !Number.isFinite(value) || !(max > min)) return nothing;
  return html`<div class="slider-wrap">
    <input type="range" class="slider" aria-label=${label} min=${min} max=${max} .value=${String(value)}
      style="--pct:${100 * (value - min) / (max - min)}%"
      @change=${(event: Event) => change((event.target as HTMLInputElement).valueAsNumber)} />
    <span class="slider-val tabular">${value}%</span>
  </div>`;
}

export function renderDeviceControls(domain: string, entity: HassEntity, send: Send) {
  const { state, attributes: a } = entity;
  const name = String(a.friendly_name || entity.entity_id);
  const action = (label: string, service: string, disabled = false) => html`
    <button type="button" class="mini-pill" ?disabled=${disabled}
      @click=${() => send(service)}>${label}</button>`;
  switch (domain) {
    case 'light':
      return options('灯光效果', a.effect_list, a.effect, effect => send('turn_on', { effect }));
    case 'fan':
      return options('风扇预设', a.preset_modes, a.preset_mode, preset_mode => send('set_preset_mode', { preset_mode }));
    case 'humidifier':
      return html`
        ${slider('目标湿度', a.humidity, Number(a.min_humidity ?? 0), Number(a.max_humidity ?? 100),
          humidity => send('set_humidity', { humidity }))}
        <div class="mini-row">
          ${state === 'off' ? action('开启加湿', 'turn_on') : action('关闭加湿', 'turn_off')}
          ${options('加湿模式', a.available_modes, a.mode, mode => send('set_mode', { mode }))}
        </div>`;
    case 'valve': {
      const supports = (flag: number) => a.supported_features == null || (Number(a.supported_features) & flag) !== 0;
      return html`
        ${supports(4) ? slider('阀门开度', a.current_position, 0, 100, position => send('set_valve_position', { position })) : null}
        <div class="mini-row">
          ${supports(1) ? action('打开', 'open_valve') : null}
          ${supports(8) ? action('停止', 'stop_valve') : null}
          ${supports(2) ? action('关闭', 'close_valve') : null}
        </div>`;
    }
    case 'water_heater': {
      const temp = a.temperature;
      const min = Number(a.min_temp ?? -Infinity);
      const max = Number(a.max_temp ?? Infinity);
      const step = Number(a.target_temp_step ?? a.precision ?? 1);
      const button = (delta: number) => {
        const target = Math.max(min, Math.min(max, Number((Number(temp) + step * delta).toFixed(2))));
        return html`<button type="button" class="step-btn" aria-label=${delta < 0 ? '降低水温' : '升高水温'}
          ?disabled=${!Number.isFinite(target) || target === temp || !(step > 0)}
          @click=${() => send('set_temperature', { temperature: target })}>${delta < 0 ? '−' : '+'}</button>`;
      };
      return html`
        ${typeof temp === 'number' ? html`<div class="climate-ctrl">
          ${button(-1)}<span class="target-temp tabular">目标 ${temp}${a.temperature_unit || '°'}</span>${button(1)}
        </div>` : null}
        ${options('热水器模式', a.operation_list, a.operation_mode || state,
          operation_mode => send('set_operation_mode', { operation_mode }))}`;
    }
    case 'counter':
      return html`<div class="climate-ctrl">
        ${action('减一', 'decrement', Number(state) <= Number(a.minimum ?? a.min ?? -Infinity))}
        <span class="tabular">${state}</span>
        ${action('加一', 'increment', Number(state) >= Number(a.maximum ?? a.max ?? Infinity))}
      </div>`;
    case 'timer': {
      const end = Date.parse(String(a.finishes_at));
      const seconds = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      const remaining = state === 'active' && Number.isFinite(end)
        ? [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(n => String(n).padStart(2, '0')).join(':')
        : a.remaining || a.duration;
      return html`<div class="mini-row"><span class="tabular">${remaining}</span>
        ${action(state === 'paused' ? '继续' : '开始', 'start')}${action('暂停', 'pause', state !== 'active')}
        ${action('取消', 'cancel', state === 'idle')}</div>`;
    }
    case 'input_text':
    case 'text': {
      if (a.mode === 'password') return nothing;
      const commit = (e: Event) => {
        const input = e.target as HTMLInputElement;
        if (input.value !== state && input.reportValidity() && input.value.length >= input.minLength) {
          send('set_value', { value: input.value });
        }
      };
      return html`<input type="text" class="select-ctrl" aria-label=${name + ' 文本'} .value=${state}
        minlength=${a.min ?? a.min_length ?? 0} maxlength=${a.max ?? a.max_length ?? nothing}
        pattern=${a.pattern || nothing} @change=${commit} />`;
    }
    case 'input_datetime': {
      const date = a.has_date ?? state.includes('-');
      const time = a.has_time ?? state.includes(':');
      if (!date && !time) return nothing;
      const key = date && time ? 'datetime' : date ? 'date' : 'time';
      const commit = (e: Event) => {
        const input = e.target as HTMLInputElement;
        if (!input.value || !input.reportValidity()) return;
        const value = input.value.replace('T', ' ');
        send('set_datetime', { [key]: time && /(^| )\d\d:\d\d$/.test(value) ? value + ':00' : value });
      };
      return html`<input class="select-ctrl" type=${key === 'datetime' ? 'datetime-local' : key}
        step="1" aria-label=${name + ' 日期时间'} .value=${state.replace(' ', 'T')} @change=${commit} />`;
    }
    default: return nothing;
  }
}
