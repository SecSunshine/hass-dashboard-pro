import { LitElement, css, html } from 'lit';
import { renderDeviceControls } from './device-controls';
import { guard } from 'lit/directives/guard.js';
import { resolveEntityAreaId } from '../../utils/dashboard-model';
import { bindDeviceTemplate, compileDeviceTemplate, deviceTemplateFor, type DeviceTemplates } from '../utils/device-template';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import type { Hass } from '../../types';
import { isEntityOn, isUnavailableState } from '../../utils/area-entities';
import { getEntityIconSVG } from '../../utils/domain-icons';
import { getDomainLabel, getStateLabelZh } from '../../utils/i18n';
import { hdpSharedStyles } from '../styles/tokens';
import {
  fireMoreInfo,
  getDomainAccentColor,
  safeImageUrl,
  toggleEntity,
  type HassWithServices,
} from '../utils/card-helpers';

const LIGHT_COLOR_PRESETS: Array<{ label: string; rgb: [number, number, number]; hex: string }> = [
  { label: '暖白', rgb: [255, 224, 178], hex: '#FFE0B2' },
  { label: '日光', rgb: [255, 250, 240], hex: '#FFFAF0' },
  { label: '琥珀', rgb: [255, 171, 64], hex: '#FFAB40' },
  { label: '冰蓝', rgb: [128, 216, 255], hex: '#80D8FF' },
  { label: '柔紫', rgb: [206, 147, 216], hex: '#CE93D8' },
];

const CLIMATE_MODE_LABELS: Record<string, string> = {
  cool: '制冷',
  heat: '制热',
  auto: '自动',
  heat_cool: '冷暖',
  dry: '除湿',
  fan_only: '送风',
  off: '关',
};

export class HdpEntityTile extends LitElement {
  static properties = {
    hass: { attribute: false },
    entityId: { type: String },
    areaName: { type: String },
    templates: { attribute: false },
    _dragBrightness: { state: true },
    _dragKelvin: { state: true },
    _dragPosition: { state: true },
    _dragFanPct: { state: true },
    _dragVolume: { state: true },
    _alarmPin: { state: true },
    _confirmUnlock: { state: true },
  };

  hass?: Hass;
  entityId = '';
  areaName = '';
  templates?: DeviceTemplates;

  private _dragBrightness: number | null = null;
  private _dragKelvin: number | null = null;
  private _dragPosition: number | null = null;
  private _dragFanPct: number | null = null;
  private _dragVolume: number | null = null;
  private _alarmPin = '';
  private _confirmUnlock = false;
  private _sensitiveEntity = '';
  private _expiresAt = 0;
  private _expiryTimer?: ReturnType<typeof setTimeout>;

  private _resetSensitive(): void {
    clearTimeout(this._expiryTimer);
    this._confirmUnlock = false;
    this._alarmPin = '';
    this._sensitiveEntity = '';
    this._expiresAt = 0;
  }

  private _expireAfter(ms: number): void {
    clearTimeout(this._expiryTimer);
    this._sensitiveEntity = this.entityId;
    this._expiresAt = Date.now() + ms;
    this._expiryTimer = setTimeout(() => this._resetSensitive(), ms);
  }

  private _tick?: ReturnType<typeof setInterval>;
  private _controlError = '';

  private _updateCountdown() {
    const st = this.hass?.states[this.entityId];
    const active = this.isConnected && this.entityId.startsWith('timer.') && st?.state === 'active'
      && Date.parse(String(st.attributes.finishes_at)) > Date.now();
    if (active && !this._tick) this._tick = setInterval(() => this.requestUpdate(), 1000);
    if (!active && this._tick) {
      clearInterval(this._tick);
      this._tick = undefined;
    }
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this._updateCountdown();
  }

  override willUpdate(changed: Map<PropertyKey, unknown>): void {
    this._updateCountdown();
    if (changed.has('entityId')) this._controlError = '';
    if (!this._sensitiveEntity) return;
    const state = this.hass?.states[this.entityId]?.state;
    if (this._sensitiveEntity !== this.entityId || !state || state === 'unavailable'
      || state === 'unknown' || (this._confirmUnlock && state !== 'locked')) {
      this._resetSensitive();
    }
  }

  override disconnectedCallback(): void {
    this._resetSensitive();
    clearInterval(this._tick);
    this._tick = undefined;
    super.disconnectedCallback();
  }

  static styles = [
    hdpSharedStyles,
    css`
      :host {
        display: block;
        width: 100%;
        min-width: 0;
      }

      .tile {
        position: relative;
        overflow: hidden;
        padding: 13px 14px;
        border-radius: 16px;
        background: var(--hdp-surface-tile);
        border: 1px solid var(--hdp-border);
        display: flex;
        flex-direction: column;
        gap: 10px;
        transition: background 0.2s ease, border-color 0.2s ease, transform 0.2s var(--hdp-ease), box-shadow 0.2s ease;
      }

      .tile:hover {
        background: var(--hdp-surface-tile-hover);
        border-color: var(--hdp-border-strong);
      }

      .tile[data-active="true"] {
        border-color: color-mix(in srgb, var(--tile-accent, var(--hdp-primary)) 45%, transparent);
        background: color-mix(in srgb, var(--tile-accent, var(--hdp-primary)) 12%, var(--hdp-surface-card));
        box-shadow: 0 8px 24px color-mix(in srgb, var(--tile-accent, var(--hdp-primary)) 14%, transparent);
      }

      .tile[data-unavailable="true"] {
        opacity: 0.56;
      }

      .top {
        display: flex;
        align-items: center;
        gap: 11px;
        min-width: 0;
        cursor: pointer;
      }

      .icon-btn {
        appearance: none;
        border: none;
        width: 38px;
        height: 38px;
        border-radius: 12px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        cursor: pointer;
        background: var(--hdp-surface-tile-hover);
        color: var(--hdp-text-secondary);
        transition: transform 0.16s var(--hdp-ease), background 0.2s ease, color 0.2s ease;
      }

      .icon-btn:active {
        transform: scale(0.92);
      }

      .tile[data-active="true"] .icon-btn {
        background: var(--tile-accent, var(--hdp-primary));
        color: #0B1120;
        box-shadow: 0 4px 14px color-mix(in srgb, var(--tile-accent, var(--hdp-primary)) 45%, transparent);
      }

      .info {
        min-width: 0;
        flex: 1 1 auto;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }

      .template-info {
        overflow-wrap: anywhere;
        overflow: hidden;
        font-size: 13px;
        color: var(--hdp-text);
      }

      .name {
        font-size: 13px;
        font-weight: 600;
        color: var(--hdp-text);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .meta {
        font-size: 11.5px;
        color: var(--hdp-text-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .state-pill {
        font-size: 11.5px;
        font-weight: 650;
        color: var(--hdp-text-secondary);
        white-space: nowrap;
        flex-shrink: 0;
      }

      .tile[data-active="true"] .state-pill {
        color: var(--tile-accent, var(--hdp-primary));
      }

      .mini-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
      }

      .mini-pill {
        appearance: none;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-card);
        color: var(--hdp-text-secondary);
        font: inherit;
        font-size: 11px;
        font-weight: 600;
        padding: 4px 9px;
        border-radius: 999px;
        cursor: pointer;
        transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease;
      }

      .mini-pill:hover {
        border-color: var(--hdp-border-strong);
        color: var(--hdp-text);
      }

      .mini-pill[data-active="true"] {
        background: var(--tile-accent, var(--hdp-primary));
        border-color: var(--tile-accent, var(--hdp-primary));
        color: #0B1120;
      }

      .mini-pill--danger {
        color: #FB7185;
        border-color: rgba(251, 113, 133, 0.42);
      }

      .swatch-row {
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .swatch-dot {
        appearance: none;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        border: 1.5px solid rgba(255, 255, 255, 0.45);
        cursor: pointer;
        padding: 0;
        transition: transform 0.15s ease;
      }

      .swatch-dot:hover {
        transform: scale(1.18);
      }

      .pin-input {
        flex: 1 1 68px;
        min-width: 0;
        padding: 4px 8px;
        border-radius: 8px;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-card);
        color: var(--hdp-text);
        font: inherit;
        font-size: 11.5px;
      }

      .cam-preview {
        width: 100%;
        aspect-ratio: 16 / 9;
        object-fit: cover;
        border-radius: 10px;
        border: 1px solid var(--hdp-border);
        cursor: pointer;
        background: rgba(0, 0, 0, 0.2);
      }

      .select-ctrl {
        width: 100%;
        padding: 6px 9px;
        border-radius: 9px;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-card);
        color: var(--hdp-text);
        font: inherit;
        font-size: 12px;
        cursor: pointer;
      }

      .slider-wrap {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .slider {
        -webkit-appearance: none;
        appearance: none;
        flex: 1 1 auto;
        height: 8px;
        border-radius: 999px;
        background: linear-gradient(
          90deg,
          var(--tile-accent, var(--hdp-primary)) 0%,
          var(--tile-accent, var(--hdp-primary)) var(--pct, 0%),
          var(--hdp-track) var(--pct, 0%),
          var(--hdp-track) 100%
        );
        outline: none;
        cursor: pointer;
      }

      .slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 14px;
        height: 14px;
        border-radius: 999px;
        background: #FFFFFF;
        border: 2px solid var(--tile-accent, var(--hdp-primary));
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.28);
      }

      .slider-val {
        min-width: 34px;
        text-align: right;
        font-size: 11px;
        font-weight: 650;
        color: var(--hdp-text-secondary);
      }

      .climate-ctrl {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }

      .step-btn {
        appearance: none;
        width: 30px;
        height: 28px;
        border-radius: 9px;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-card);
        color: var(--hdp-text);
        font: inherit;
        font-size: 16px;
        line-height: 1;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .step-btn:hover {
        border-color: var(--hdp-border-strong);
      }

      .target-temp {
        font-size: 13.5px;
        font-weight: 700;
        color: var(--hdp-text);
      }
    `,
  ];

  setConfig(config: { entity: string; area_name?: string }): void {
    this.entityId = config.entity || '';
    this.areaName = config.area_name || '';
  }

  getCardSize(): number {
    return 1;
  }

  private _isToggleable(domain: string): boolean {
    return ['light', 'switch', 'input_boolean', 'fan', 'cover', 'media_player', 'button', 'input_button', 'scene', 'script'].includes(domain);
  }

  private _onIconClick(ev: Event, domain: string): void {
    ev.stopPropagation();
    if (this._isToggleable(domain)) {
      toggleEntity(this.hass, this.entityId);
    } else {
      fireMoreInfo(this, this.entityId);
    }
  }

  private _onRowClick(): void {
    fireMoreInfo(this, this.entityId);
  }

  private _onLightBrightnessCommit(val: number): void {
    const h = this.hass as HassWithServices | undefined;
    this._dragBrightness = null;
    if (!h?.callService) return;
    if (val <= 0) {
      h.callService('light', 'turn_off', { entity_id: this.entityId });
    } else {
      h.callService('light', 'turn_on', { entity_id: this.entityId, brightness_pct: val });
    }
  }

  private _onCoverPositionCommit(val: number): void {
    const h = this.hass as HassWithServices | undefined;
    this._dragPosition = null;
    if (!h?.callService) return;
    h.callService('cover', 'set_cover_position', { entity_id: this.entityId, position: val });
  }

  private _onFanPctCommit(val: number): void {
    const h = this.hass as HassWithServices | undefined;
    this._dragFanPct = null;
    if (!h?.callService) return;
    if (val <= 0) {
      h.callService('fan', 'turn_off', { entity_id: this.entityId });
    } else {
      h.callService('fan', 'set_percentage', { entity_id: this.entityId, percentage: val });
    }
  }

  private _onVolumeCommit(val: number): void {
    const h = this.hass as HassWithServices | undefined;
    this._dragVolume = null;
    if (!h?.callService) return;
    h.callService('media_player', 'volume_set', { entity_id: this.entityId, volume_level: Math.max(0, Math.min(1, val / 100)) });
  }

  private _onLightKelvinCommit(kelvin: number): void {
    const h = this.hass as HassWithServices | undefined;
    this._dragKelvin = null;
    if (!h?.callService) return;
    h.callService('light', 'turn_on', { entity_id: this.entityId, color_temp_kelvin: kelvin });
  }

  private _onLightColorPreset(rgb: [number, number, number]): void {
    const h = this.hass as HassWithServices | undefined;
    if (!h?.callService) return;
    h.callService('light', 'turn_on', { entity_id: this.entityId, rgb_color: rgb });
  }

  private _setClimateMode(mode: string): void {
    const h = this.hass as HassWithServices | undefined;
    if (!h?.callService) return;
    h.callService('climate', 'set_hvac_mode', { entity_id: this.entityId, hvac_mode: mode });
  }

  private _callVacuum(service: 'start' | 'pause' | 'return_to_base'): void {
    const h = this.hass as HassWithServices | undefined;
    if (!h?.callService) return;
    h.callService('vacuum', service, { entity_id: this.entityId });
  }

  private _onLockAction(isLocked: boolean): void {
    const h = this.hass as HassWithServices | undefined;
    if (!this.isConnected || !h?.callService || !this.entityId.startsWith('lock.')
      || h.states[this.entityId]?.state !== (isLocked ? 'locked' : 'unlocked')) {
      this._resetSensitive();
      return;
    }
    if (!isLocked) {
      this._resetSensitive();
      h.callService('lock', 'lock', { entity_id: this.entityId });
      return;
    }
    if (!this._confirmUnlock || this._sensitiveEntity !== this.entityId || Date.now() >= this._expiresAt) {
      this._confirmUnlock = true;
      this._expireAfter(10_000);
      return;
    }
    this._resetSensitive();
    h.callService('lock', 'unlock', { entity_id: this.entityId });
  }

  private _callAlarm(service: 'alarm_arm_away' | 'alarm_arm_home' | 'alarm_disarm'): void {
    const h = this.hass as HassWithServices | undefined;
    const state = h?.states[this.entityId]?.state;
    const pin = this._alarmPin.trim();
    const valid = !pin || (this._sensitiveEntity === this.entityId && Date.now() < this._expiresAt);
    this._resetSensitive();
    if (!this.isConnected || !valid || !h?.callService || !this.entityId.startsWith('alarm_control_panel.')
      || !state || state === 'unknown' || state === 'unavailable') return;
    h.callService('alarm_control_panel', service, { entity_id: this.entityId, ...(pin ? { code: pin } : {}) });
  }

  private _selectOption(domain: string, option: string): void {
    const h = this.hass as HassWithServices | undefined;
    if (!h?.callService) return;
    h.callService(domain, 'select_option', { entity_id: this.entityId, option });
  }

  private _setNumberValue(domain: string, value: number): void {
    const h = this.hass as HassWithServices | undefined;
    if (!h?.callService || !Number.isFinite(value)) return;
    h.callService(domain, 'set_value', { entity_id: this.entityId, value });
  }

  private _stepClimateTemp(delta: number): void {
    const h = this.hass as HassWithServices | undefined;
    const st = h?.states[this.entityId];
    if (!h?.callService || !st) return;
    const current = Number(st.attributes.temperature ?? 24);
    if (!Number.isFinite(current)) return;
    const min = Number(st.attributes.min_temp ?? 16);
    const max = Number(st.attributes.max_temp ?? 30);
    const step = Number(st.attributes.target_temp_step ?? 0.5) || 0.5;
    const next = Math.max(min, Math.min(max, Math.round((current + delta * step) * 2) / 2));
    h.callService('climate', 'set_temperature', { entity_id: this.entityId, temperature: next });
  }

  override render() {
    if (!this.hass || !this.entityId) return null;
    const st = this.hass.states[this.entityId];
    if (!st) return null;

    const id = this.entityId;
    const domain = id.split('.')[0];
    const send = async (service: string, data?: Record<string, unknown>) => {
      const h = this.hass as HassWithServices;
      const current = h?.states[id];
      if (this.entityId !== id || !current || isUnavailableState(current.state)) return;
      try {
        if (!h.callService) throw new Error();
        await h.callService(domain, service, { ...data, entity_id: id });
        if (this.entityId === id) this._controlError = '';
      } catch {
        if (this.entityId === id) this._controlError = '操作失败，请检查设备连接或权限';
      }
      this.requestUpdate();
    };
    const attrs = st.attributes || {};
    const name = String(attrs.friendly_name || this.entityId);
    const unavailable = isUnavailableState(st.state);
    const active = !unavailable && isEntityOn(st.state, domain);
    const accent = getDomainAccentColor(domain);

    const unit = typeof attrs.unit_of_measurement === 'string' ? attrs.unit_of_measurement : '';
    const secret = (domain === 'text' || domain === 'input_text') && attrs.mode === 'password';
    const stateLabel = secret ? '••••' : unavailable
      ? '不可用'
      : unit
        ? `${st.state} ${unit}`
        : getStateLabelZh(st.state, domain);

    const source = deviceTemplateFor(this.templates, domain, attrs.device_class);
    const design = source && !secret ? compileDeviceTemplate(source).content : undefined;
    const area = design ? this.hass.areas?.[resolveEntityAreaId(this.hass, this.entityId) || '']?.name || '未分区' : '';

    const supportedModes = Array.isArray(attrs.supported_color_modes) ? attrs.supported_color_modes.map(String) : [];
    const supportsBrightness = domain === 'light' && (
      typeof attrs.brightness === 'number'
      || supportedModes.some((m) => ['brightness', 'color_temp', 'hs', 'rgb', 'rgbw', 'rgbww', 'xy'].includes(m))
    );
    const supportsColorTemp = domain === 'light' && (
      typeof attrs.color_temp_kelvin === 'number' || supportedModes.includes('color_temp')
    );
    const supportsColor = domain === 'light' && (
      Array.isArray(attrs.rgb_color) || supportedModes.some((m) => ['hs', 'rgb', 'rgbw', 'rgbww', 'xy'].includes(m))
    );
    const minKelvin = Number(attrs.min_color_temp_kelvin ?? 2700);
    const maxKelvin = Number(attrs.max_color_temp_kelvin ?? 6500);
    const curKelvin = this._dragKelvin !== null
      ? this._dragKelvin
      : Math.round(Number(attrs.color_temp_kelvin) || Math.round((minKelvin + maxKelvin) / 2));
    const hvacModes = domain === 'climate' && Array.isArray(attrs.hvac_modes) && attrs.hvac_modes.length
      ? attrs.hvac_modes.map(String).filter((m) => m in CLIMATE_MODE_LABELS)
      : domain === 'climate'
        ? ['cool', 'heat', 'auto', 'off']
        : [];
    const brightnessPct = this._dragBrightness !== null
      ? this._dragBrightness
      : active && typeof attrs.brightness === 'number'
        ? Math.round((attrs.brightness / 255) * 100)
        : 0;

    const hasCoverPos = domain === 'cover' && typeof attrs.current_position === 'number';
    const coverPos = this._dragPosition !== null
      ? this._dragPosition
      : hasCoverPos
        ? Math.round(Number(attrs.current_position))
        : 0;

    const hasClimateTemp = domain === 'climate' && typeof attrs.temperature === 'number';
    const hasFanPct = domain === 'fan' && typeof attrs.percentage === 'number';
    const fanPct = this._dragFanPct !== null ? this._dragFanPct : Math.round(Number(attrs.percentage) || 0);
    const hasVolume = domain === 'media_player' && typeof attrs.volume_level === 'number';
    const volumePct = this._dragVolume !== null ? this._dragVolume : Math.round((Number(attrs.volume_level) || 0) * 100);

    return html`
      <article
        class="tile"
        style="--tile-accent:${accent};"
        data-active="${active ? 'true' : 'false'}"
        data-unavailable="${unavailable ? 'true' : 'false'}"
      >
        <div class="top" @click=${this._onRowClick}>
          <button
            type="button"
            class="icon-btn"
            aria-label="${this._isToggleable(domain) ? '切换' : '详情'} ${name}"
            @click=${(ev: Event) => this._onIconClick(ev, domain)}
          >
            <span class="icon-svg" style="width:19px;height:19px;">${unsafeHTML(getEntityIconSVG(domain, active))}</span>
          </button>
          ${design ? html`
            <div class="info template-info">
              ${guard([design, st, area, this.entityId], () => bindDeviceTemplate(design, st, {
                name, state: stateLabel, raw_state: st.state, unit, area, entity_id: this.entityId,
              }))}
            </div>
          ` : html`
            <div class="info">
              <span class="name" title="${name}">${name}</span>
              <span class="meta">${this.areaName || getDomainLabel(domain, domain)}</span>
            </div>
            <span class="state-pill tabular">${stateLabel}</span>
          `}
        </div>

        ${!unavailable ? renderDeviceControls(domain, st, send) : null}
        ${this._controlError ? html`<span role="alert">${this._controlError}</span>` : null}

        ${supportsBrightness && !unavailable
          ? html`
              <div class="slider-wrap">
                <input
                  type="range"
                  class="slider"
                  style="--pct:${brightnessPct}%;"
                  min="0"
                  max="100"
                  .value=${String(brightnessPct)}
                  aria-label="${name} 亮度"
                  @input=${(ev: Event) => { this._dragBrightness = Number((ev.target as HTMLInputElement).value); }}
                  @change=${(ev: Event) => this._onLightBrightnessCommit(Number((ev.target as HTMLInputElement).value))}
                />
                <span class="slider-val tabular">${brightnessPct}%</span>
              </div>
            `
          : null}

        ${hasCoverPos && !unavailable
          ? html`
              <div class="slider-wrap">
                <input
                  type="range"
                  class="slider"
                  style="--pct:${coverPos}%;"
                  min="0"
                  max="100"
                  .value=${String(coverPos)}
                  aria-label="${name} 开合度"
                  @input=${(ev: Event) => { this._dragPosition = Number((ev.target as HTMLInputElement).value); }}
                  @change=${(ev: Event) => this._onCoverPositionCommit(Number((ev.target as HTMLInputElement).value))}
                />
                <span class="slider-val tabular">${coverPos}%</span>
              </div>
            `
          : null}

        ${supportsColorTemp && active && !unavailable
          ? html`
              <div class="slider-wrap">
                <input
                  type="range"
                  class="slider"
                  style="background:linear-gradient(90deg,#F59E0B 0%,#FEF3C7 50%,#93C5FD 100%);"
                  min="${minKelvin}"
                  max="${maxKelvin}"
                  step="100"
                  .value=${String(curKelvin)}
                  aria-label="${name} 色温"
                  @input=${(ev: Event) => { this._dragKelvin = Number((ev.target as HTMLInputElement).value); }}
                  @change=${(ev: Event) => this._onLightKelvinCommit(Number((ev.target as HTMLInputElement).value))}
                />
                <span class="slider-val tabular" style="min-width:44px;">${curKelvin}K</span>
              </div>
            `
          : null}

        ${supportsColor && active && !unavailable
          ? html`
              <div class="swatch-row" aria-label="${name} 预设色盘">
                ${LIGHT_COLOR_PRESETS.map((p) => html`
                  <button
                    type="button"
                    class="swatch-dot"
                    title="${p.label}"
                    style="background:${p.hex};"
                    @click=${() => this._onLightColorPreset(p.rgb)}
                  ></button>
                `)}
              </div>
            `
          : null}

        ${hasClimateTemp && !unavailable
          ? html`
              <div class="climate-ctrl">
                <button type="button" class="step-btn" aria-label="降低温度" @click=${() => this._stepClimateTemp(-1)}>−</button>
                <span class="target-temp tabular">目标 ${Number(attrs.temperature).toFixed(1)}°C</span>
                <button type="button" class="step-btn" aria-label="升高温度" @click=${() => this._stepClimateTemp(1)}>+</button>
              </div>
            `
          : null}

        ${hvacModes.length > 0 && !unavailable
          ? html`
              <div class="mini-row" role="group" aria-label="${name} 模式">
                ${hvacModes.slice(0, 6).map((m) => html`
                  <button
                    type="button"
                    class="mini-pill"
                    data-active="${st.state === m ? 'true' : 'false'}"
                    @click=${() => this._setClimateMode(m)}
                  >${CLIMATE_MODE_LABELS[m] || m}</button>
                `)}
              </div>
            `
          : null}

        ${domain === 'vacuum' && !unavailable
          ? html`
              <div class="mini-row">
                <button type="button" class="mini-pill" data-active="${st.state === 'cleaning' ? 'true' : 'false'}" @click=${() => this._callVacuum('start')}>清扫</button>
                <button type="button" class="mini-pill" data-active="${st.state === 'paused' ? 'true' : 'false'}" @click=${() => this._callVacuum('pause')}>暂停</button>
                <button type="button" class="mini-pill" data-active="${st.state === 'returning' ? 'true' : 'false'}" @click=${() => this._callVacuum('return_to_base')}>回充</button>
              </div>
            `
          : null}

        ${domain === 'lock' && (st.state === 'locked' || st.state === 'unlocked')
          ? html`
              <div class="mini-row">
                ${st.state === 'locked'
                  ? html`
                      <button type="button" class="mini-pill ${this._confirmUnlock ? 'mini-pill--danger' : ''}" @click=${() => this._onLockAction(true)}>
                        ${this._confirmUnlock ? '确认解锁' : '解锁'}
                      </button>
                      ${this._confirmUnlock ? html`<button type="button" class="mini-pill" @click=${this._resetSensitive}>取消</button>` : null}
                    `
                  : html`<button type="button" class="mini-pill" data-active="true" @click=${() => this._onLockAction(false)}>立即上锁</button>`}
              </div>
            `
          : null}

        ${domain === 'alarm_control_panel' && !unavailable
          ? html`
              <div class="mini-row">
                <input
                  type="password"
                  class="pin-input"
                  inputmode="numeric"
                  placeholder="PIN"
                  .value=${this._alarmPin}
                  @input=${(ev: Event) => {
                    this._alarmPin = (ev.target as HTMLInputElement).value;
                    this._expireAfter(60_000);
                  }}
                />
                <button type="button" class="mini-pill" data-active="${st.state === 'armed_away' ? 'true' : 'false'}" @click=${() => this._callAlarm('alarm_arm_away')}>离家</button>
                <button type="button" class="mini-pill" data-active="${st.state === 'armed_home' ? 'true' : 'false'}" @click=${() => this._callAlarm('alarm_arm_home')}>在家</button>
                <button type="button" class="mini-pill" data-active="${st.state === 'disarmed' ? 'true' : 'false'}" @click=${() => this._callAlarm('alarm_disarm')}>撤防</button>
              </div>
            `
          : null}

        ${domain === 'camera' && !unavailable && safeImageUrl(attrs.entity_picture)
          ? html`
              <img
                class="cam-preview"
                src="${safeImageUrl(attrs.entity_picture)!}"
                alt="${name}"
                loading="lazy"
                @click=${() => fireMoreInfo(this, this.entityId)}
                @error=${(ev: Event) => { (ev.target as HTMLImageElement).style.display = 'none'; }}
              />
            `
          : null}

        ${(domain === 'select' || domain === 'input_select') && !unavailable && Array.isArray(attrs.options) && attrs.options.length > 0
          ? html`
              <select
                class="select-ctrl"
                aria-label="${name}"
                .value=${st.state}
                @change=${(ev: Event) => this._selectOption(domain, (ev.target as HTMLSelectElement).value)}
              >
                ${attrs.options.map((opt) => html`<option value="${String(opt)}" ?selected=${st.state === String(opt)}>${String(opt)}</option>`)}
              </select>
            `
          : null}

        ${(domain === 'number' || domain === 'input_number') && !unavailable
          ? html`
              <div class="climate-ctrl">
                <button
                  type="button"
                  class="step-btn"
                  aria-label="减小"
                  @click=${() => {
                    const step = Number(attrs.step ?? 1) || 1;
                    const min = Number(attrs.min ?? -Infinity);
                    const next = Math.max(min, Math.round(((Number(st.state) || 0) - step) * 100) / 100);
                    this._setNumberValue(domain, next);
                  }}
                >−</button>
                <input
                  type="number"
                  class="pin-input tabular"
                  style="text-align:center;"
                  min="${attrs.min ?? ''}"
                  max="${attrs.max ?? ''}"
                  step="${attrs.step ?? 1}"
                  .value=${st.state}
                  @change=${(ev: Event) => this._setNumberValue(domain, Number((ev.target as HTMLInputElement).value))}
                />
                <button
                  type="button"
                  class="step-btn"
                  aria-label="增大"
                  @click=${() => {
                    const step = Number(attrs.step ?? 1) || 1;
                    const max = Number(attrs.max ?? Infinity);
                    const next = Math.min(max, Math.round(((Number(st.state) || 0) + step) * 100) / 100);
                    this._setNumberValue(domain, next);
                  }}
                >+</button>
              </div>
            `
          : null}

        ${hasFanPct && !unavailable
          ? html`
              <div class="slider-wrap">
                <input
                  type="range"
                  class="slider"
                  style="--pct:${fanPct}%;"
                  min="0"
                  max="100"
                  .value=${String(fanPct)}
                  aria-label="${name} 风速"
                  @input=${(ev: Event) => { this._dragFanPct = Number((ev.target as HTMLInputElement).value); }}
                  @change=${(ev: Event) => this._onFanPctCommit(Number((ev.target as HTMLInputElement).value))}
                />
                <span class="slider-val tabular">${fanPct}%</span>
              </div>
            `
          : null}

        ${hasVolume && !unavailable
          ? html`
              <div class="slider-wrap">
                <input
                  type="range"
                  class="slider"
                  style="--pct:${volumePct}%;"
                  min="0"
                  max="100"
                  .value=${String(volumePct)}
                  aria-label="${name} 音量"
                  @input=${(ev: Event) => { this._dragVolume = Number((ev.target as HTMLInputElement).value); }}
                  @change=${(ev: Event) => this._onVolumeCommit(Number((ev.target as HTMLInputElement).value))}
                />
                <span class="slider-val tabular">${volumePct}%</span>
              </div>
            `
          : null}
      </article>
    `;
  }
}

if (!customElements.get('hdp-entity-tile')) {
  customElements.define('hdp-entity-tile', HdpEntityTile);
}
