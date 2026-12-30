import { weatherStyles } from '../styles/weather';
import { LitElement, html, type PropertyValues } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import type { Hass } from '../../types';
import { formatWeatherCondition, getWeatherIcon } from '../../utils/home-data';
import {
  degrees,
  forecastRows,
  numberValue,
  rainHint,
  weatherClock,
  windDirection,
  type ForecastConnection,
  type Period,
  type Forecast,
} from '../utils/weather';

type WeatherHass = Hass & {
  connection?: ForecastConnection;
  config?: { time_zone?: string; location_name?: string };
};

const pinIcon = html`<svg
  aria-hidden="true"
  width="18"
  height="18"
  fill="none"
  stroke="currentColor"
  stroke-width="1.8"
  stroke-linecap="round"
  stroke-linejoin="round"
  viewBox="0 0 24 24"
>
  <path d="M12 22S4.5 14 4.5 9.8a7.5 7.5 0 1115 0C19.5 14 12 22 12 22Z" />
  <circle cx="12" cy="9.6" r="2.7" />
</svg>`;
const chevronIcon = html`<svg
  aria-hidden="true"
  width="18"
  height="18"
  fill="none"
  stroke="currentColor"
  stroke-width="1.8"
  stroke-linecap="round"
  stroke-linejoin="round"
  viewBox="0 0 24 24"
>
  <path d="m9 5 7 7-7 7" />
</svg>`;
const dropIcon = html`<svg
  aria-hidden="true"
  width="18"
  height="18"
  fill="none"
  stroke="currentColor"
  stroke-width="1.8"
  stroke-linecap="round"
  stroke-linejoin="round"
  viewBox="0 0 24 24"
>
  <path d="M12 2C10 6 5.3 10.4 5.3 14.5a6.7 6.7 0 0 0 13.4 0C18.7 10.4 14 6 12 2z" />
  <path d="M8.5 14.8q.3 2.6 2.5 3.1" />
</svg>`;
const closeIcon = html`<svg
  aria-hidden="true"
  width="18"
  height="18"
  fill="none"
  stroke="currentColor"
  stroke-width="1.8"
  stroke-linecap="round"
  stroke-linejoin="round"
  viewBox="0 0 24 24"
>
  <path d="M5 5l14 14M19 5 5 19" />
</svg>`;

export class HdpWeatherCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    entityId: { attribute: false },
    motion: { attribute: false },
    _open: { state: true },
    _forecasts: { state: true },
  };
  hass?: WeatherHass;
  entityId = '';
  motion = true;
  private _open = false;
  private _forecasts: Partial<Record<Period, unknown>> = {};
  private _connection?: ForecastConnection;
  private _key = '';
  private _cleanup: (() => void)[] = [];
  private _clock = weatherClock();
  private _zone?: string;

  static styles = weatherStyles;

  private _landscape(condition: string) {
    const sun = this.hass?.states['sun.sun'];
    const elevation = numberValue(sun?.attributes.elevation);
    const night = condition === 'clear-night' || sun?.state === 'below_horizon';
    const dusk = !night && elevation !== undefined && elevation < 10;
    const clear = condition === 'sunny' || condition === 'clear-night';
    const rain = /rainy|pouring/.test(condition);
    const snow = /snowy|hail/.test(condition);
    const wet = rain || snow || ['cloudy', 'lightning', 'fog', 'unknown', 'unavailable'].includes(condition);
    return html`<svg
      aria-hidden="true"
      class="vista ${night ? 'night' : wet ? 'wet' : dusk ? 'dusk' : ''}"
      viewBox="0 0 400 176"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="sky" x2=".2" y2="1">
          <stop stop-color="#476eac" />
          <stop offset=".5" stop-color="${night ? '#364582' : dusk ? '#e7978d' : '#74abd6'}" />
          <stop offset=".82" stop-color="${night ? '#786c99' : '#f4ccb0'}" />
          <stop offset="1" stop-color="#b79db5" />
        </linearGradient>
        <radialGradient id="haze">
          <stop stop-color="#fff8d4" />
          <stop offset=".38" stop-color="#ffdfaa" stop-opacity=".6" />
          <stop offset="1" stop-color="#ffcb88" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="tint">
          <stop stop-color="#1b345d" />
          <stop offset=".4" stop-color="#223d68" stop-opacity=".8" />
          <stop offset=".76" stop-color="#223d68" stop-opacity="0" />
        </linearGradient>
        <linearGradient id="cloud" x2="0" y2="1">
          <stop stop-color="#fffafa" />
          <stop offset="1" stop-color="#c5d8f3" />
        </linearGradient>
        <linearGradient id="base" x2="0" y2="1">
          <stop stop-color="#425d91" />
          <stop offset="1" stop-color="#203156" />
        </linearGradient>
      </defs>
      <path fill="url(#sky)" d="M0 0H400V176H0z" />
      <g style="display:${wet ? 'none' : 'inline'}">
        <g style="display:${night ? 'none' : 'inline'}" transform="translate(0 ${dusk ? 32 : 0})">
          <circle fill="url(#haze)" cx="310" cy="62" r="86" />
          <circle fill="#ffdc85" cx="310" cy="62" r="26" />
          <circle fill="#fff3ca" cx="310" cy="62" r="24" />
        </g>
        <g style="display:${night ? 'inline' : 'none'}" fill="#fffbd4">
          <path d="M306 36a23 23 0 1 0 27 29a22 22 0 0 1-27-29" />
          <circle cx="246" cy="40" r="2" />
          <circle cx="369" cy="25" r="1.6" />
          <circle cx="286" cy="16" r="1.3" />
          <circle cx="192" cy="26" r="1.9" />
        </g>
      </g>
      <path
        fill="#fff"
        opacity=".49"
        d="M334 54q7-5 15-5q9-11 22-7 8-11 29-10v22zM172 36q6-5 16-5 12-12 24-1 16-2 25 6z"
      />
      <path
        class="cloud"
        style="display:${clear ? 'none' : 'inline'}"
        fill="url(#cloud)"
        opacity=".9"
        d="M221 89q7-5 17-6 4-7 16-6 7-18 22-13 19-22 37 5 12-3 20 7 16-2 25 5 8-1 26 8Z"
      />
      <path
        class="drops"
        style="display:${rain ? 'inline' : 'none'}"
        stroke="#c8efff"
        stroke-width="2.5"
        stroke-linecap="round"
        d="M256 94l-4 9m29-8-5 9m29-11-5 9m31-6-4 9m28-13-5 9"
      />
      <path
        class="snow"
        style="display:${snow ? 'inline' : 'none'}"
        stroke="white"
        stroke-width="5"
        stroke-linecap="round"
        d="M255 91h0m22 8h0m21-6h0m27 2h0m22-7h0"
      />
      <path
        fill="#788fbb"
        d="M0 129L165 118 194 107 221 111 248 99 282 106 319 94 335 99 351 91 380 85 400 77V176H0Z"
      />
      <path
        fill="#5876a7"
        d="M0 176V123L180 126 216 118 235 107 254 110 288 122 312 116 337 112 364 99 383 97 400 92V176Z"
      />
      <path
        fill="url(#base)"
        d="M0 125L159 135 222 126 273 139 312 130 331 121 346 118 365 113 379 112 400 103V176H0Z"
      />
      <path fill="#1b2e51" d="M0 176V124L121 130Q160 131 218 148T320 153Q350 140 400 134V176Z" />
      <path fill="url(#tint)" d="M0 0H400V176H0z" />
    </svg>`;
  }

  override connectedCallback() {
    super.connectedCallback();
    this.requestUpdate();
  }

  override disconnectedCallback() {
    this._release();
    super.disconnectedCallback();
  }

  protected override shouldUpdate(changed: PropertyValues) {
    if (changed.size !== 1 || !changed.has('hass')) return true;
    const prev = changed.get('hass') as WeatherHass | undefined;
    return (
      prev?.connection !== this.hass?.connection ||
      prev?.config !== this.hass?.config ||
      prev?.states[this.entityId] !== this.hass?.states[this.entityId] ||
      prev?.states['sun.sun'] !== this.hass?.states['sun.sun']
    );
  }

  private _release() {
    this._key = '';
    this._connection = undefined;
    const previous = this._cleanup;
    this._cleanup = [];
    previous.forEach((stop) => stop());
  }

  protected override willUpdate() {
    const zone = this.hass?.config?.time_zone;
    if (zone !== this._zone) {
      this._zone = zone;
      this._clock = weatherClock(zone);
    }
    if (!this.isConnected) return;
    const entity = this.hass?.states[this.entityId];
    const connection = this.hass?.connection;
    const features =
      !entity || ['unknown', 'unavailable'].includes(entity.state)
        ? 0
        : Number(entity.attributes.supported_features) & 3;
    const key = this.entityId + ':' + features;
    if (key === this._key && connection === this._connection) return;
    this._release();
    this._forecasts = {};
    this._key = key;
    this._connection = connection;
    if (!connection?.subscribeMessage) return;
    if (features & 1) void this._subscribe(connection, 'daily');
    if (features & 2) void this._subscribe(connection, 'hourly');
  }

  private async _subscribe(connection: ForecastConnection, period: Period) {
    // Each binding owns a separate list, even for rapid A → B → A switches.
    const owner = this._cleanup;
    try {
      const stop = await connection.subscribeMessage(
        (event) => {
          if (owner === this._cleanup) this._forecasts = { ...this._forecasts, [period]: event?.forecast };
        },
        { type: 'weather/subscribe_forecast', forecast_type: period, entity_id: this.entityId },
      );
      if (owner === this._cleanup) owner.push(stop);
      else stop();
    } catch {
      // A provider may expose only current observations or reject one stream.
      if (owner === this._cleanup) this._forecasts = { ...this._forecasts, [period]: null };
    }
  }

  private _icon(row: Forecast) {
    const label = formatWeatherCondition(row.condition);
    // getWeatherIcon returns only static, built-in SVGs.
    return html`<span title=${label} aria-label=${label}
      >${row.condition ? unsafeHTML(getWeatherIcon(row.condition)) : '–'}</span
    >`;
  }

  private _days(days: Forecast[]) {
    const values = days.flatMap((d) => [d.low, d.high]).filter((n): n is number => n !== undefined);
    const min = Math.min(...values);
    const range = Math.max(1, Math.max(...values) - min);
    return html`<h3>每日预报</h3>
      <div class="days">
        ${days.map(
          (day) =>
            html` <div>
              <span>${day.label}</span><span>${this._icon(day)}${formatWeatherCondition(day.condition)}</span>
              <small>${day.low === undefined ? '–' : day.low + '°'}</small>
              <span class="bar"
                >${
                  day.low !== undefined && day.high !== undefined
                    ? html`<i
                        style="left:${((day.low - min) / range) * 100}%;width:${(Math.max(0, day.high - day.low) / range) * 100}%"
                      ></i>`
                    : null
                }</span
              >
              <b>${day.high === undefined ? '–' : day.high + '°'}</b>
            </div>`,
        )}
      </div>`;
  }

  override render() {
    const entity = this.hass?.states[this.entityId];
    if (!entity) return null;
    const a = entity.attributes;
    const place = String(a.friendly_name || this.hass?.config?.location_name || '室外天气');
    const available = !['unknown', 'unavailable'].includes(entity.state);
    const condition = available ? formatWeatherCondition(entity.state) : '暂无数据';
    const unit = a.temperature_unit || a.unit_of_measurement || a.unit;
    const temperature = available ? degrees(a.temperature, unit) : undefined;
    const feels = degrees(a.apparent_temperature, unit);
    const humidity = numberValue(a.humidity);
    const speed = numberValue(a.wind_speed);
    const uv = numberValue(a.uv_index);
    const sun = this.hass?.states['sun.sun']?.attributes;
    const sunrise = Date.parse(String(sun?.next_rising));
    const sunset = Date.parse(String(sun?.next_setting));
    const metrics = available
      ? [
          feels !== undefined && `体感 ${feels}°`,
          humidity !== undefined && `湿度 ${humidity}%`,
          speed !== undefined &&
            `${windDirection(a.wind_bearing) || '风速'} ${speed} ${a.wind_speed_unit || ''}`,
          uv !== undefined && `紫外线指数 ${uv}`,
          Number.isFinite(sunrise) && `下次日出 ${this._clock.time(sunrise)}`,
          Number.isFinite(sunset) && `下次日落 ${this._clock.time(sunset)}`,
        ].filter(Boolean)
      : [];
    const now = Date.now();
    const hours = forecastRows(this._forecasts.hourly, 'hourly', unit, this._clock, now);
    const days = forecastRows(this._forecasts.daily, 'daily', unit, this._clock, now);
    const today = days.find((d) => d.today);
    const hint = rainHint(hours);
    const label = temperature === undefined ? '–' : temperature + '°';
    return html` <button
        type="button"
        class="weather ${this.motion ? 'move' : ''}"
        aria-haspopup="dialog"
        aria-label="${place}，${label} ${condition}，查看天气详情"
        @click=${() => {
          this._open = true;
          this.renderRoot.querySelector('dialog')?.showModal();
        }}
      >
        ${this._landscape(entity.state)}
        <span class="place">${pinIcon}<span>${place}</span></span>
        <span class="now"
          ><strong>${temperature ?? '–'}<span>${temperature === undefined ? '' : '°'}</span></strong>
          <span class="desc"
            ><b>${condition}</b
            ><span
              >${
                today?.low !== undefined && today.high !== undefined
                  ? `${today.low}° – ${today.high}°`
                  : '室外天气'
              }</span
            ></span
          ></span
        >
        <span class="rain"
          >${hint ? dropIcon : null}<span
            >${hint || metrics.slice(0, 2).join(' · ') || (available ? '查看天气详情' : '等待天气实体恢复')}</span
          ></span
        >
        <span class="arr">${chevronIcon}</span>
      </button>
      <dialog
        aria-label="天气详情"
        @close=${() => {
          this._open = false;
        }}
        @click=${(event: MouseEvent) => {
          const dialog = event.currentTarget as HTMLDialogElement;
          if (event.target !== dialog) return;
          const r = dialog.getBoundingClientRect();
          if (
            event.clientX < r.left ||
            event.clientX > r.right ||
            event.clientY < r.top ||
            event.clientY > r.bottom
          )
            dialog.close();
        }}
      >
        <header>
          ${pinIcon}<span>${place} · 室外天气</span>
          <button
            type="button"
            aria-label="关闭天气详情"
            @click=${() => this.renderRoot.querySelector('dialog')?.close()}
          >
            ${closeIcon}
          </button>
        </header>
        ${
          this._open
            ? html`
                <div class="obs">
                  <b>${label}</b> ${condition} ${metrics.map((metric) => html`<span>${metric}</span>`)}
                </div>
                ${hint ? html`<div class="tip">${dropIcon} ${hint}，出门记得带伞。</div>` : null}
                ${
                  hours.length
                    ? html`<h3>逐小时预报</h3>
                        <div class="hours" tabindex="0">
                          ${hours.map(
                            (row) =>
                              html`<div>
                                ${row.label}${this._icon(row)}
                                <b>${row.high === undefined ? '–' : row.high + '°'}</b>
                                <em>${row.probability !== undefined ? row.probability + '%' : ''}</em>
                              </div>`,
                          )}
                        </div>`
                    : null
                }
                ${days.length ? this._days(days) : null}
                ${!hours.length && !days.length ? html`<p class="empty">暂无预报数据</p>` : null}
              `
            : null
        }
      </dialog>`;
  }
}

if (!customElements.get('hdp-weather-card')) customElements.define('hdp-weather-card', HdpWeatherCard);
