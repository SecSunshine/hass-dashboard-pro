import { LitElement, css, html } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import type { Hass } from '../../types';
import { isEntityOn, isUnavailableState } from '../../utils/area-entities';
import { getEntityIconSVG } from '../../utils/domain-icons';
import { getDomainLabel, getStateLabelZh } from '../../utils/i18n';
import { hdpSharedStyles } from '../styles/tokens';
import {
  fireMoreInfo,
  getDomainAccentColor,
  toggleEntity,
  type HassWithServices,
} from '../utils/card-helpers';

export class HdpEntityTile extends LitElement {
  static properties = {
    hass: { attribute: false },
    entityId: { type: String },
    areaName: { type: String },
    _dragBrightness: { state: true },
    _dragPosition: { state: true },
    _dragFanPct: { state: true },
    _dragVolume: { state: true },
  };

  hass?: Hass;
  entityId = '';
  areaName = '';

  private _dragBrightness: number | null = null;
  private _dragPosition: number | null = null;
  private _dragFanPct: number | null = null;
  private _dragVolume: number | null = null;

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
    return ['light', 'switch', 'input_boolean', 'fan', 'cover', 'lock', 'media_player', 'button', 'input_button', 'scene', 'script'].includes(domain);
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

    const domain = this.entityId.split('.')[0];
    const attrs = st.attributes || {};
    const name = String(attrs.friendly_name || this.entityId);
    const unavailable = isUnavailableState(st.state);
    const active = !unavailable && isEntityOn(st.state, domain);
    const accent = getDomainAccentColor(domain);

    const unit = typeof attrs.unit_of_measurement === 'string' ? attrs.unit_of_measurement : '';
    const stateLabel = unavailable
      ? '不可用'
      : unit
        ? `${st.state} ${unit}`
        : getStateLabelZh(st.state, domain);

    const supportsBrightness = domain === 'light' && (
      typeof attrs.brightness === 'number'
      || Array.isArray(attrs.supported_color_modes)
      && attrs.supported_color_modes.some((m) => ['brightness', 'color_temp', 'hs', 'rgb', 'rgbw', 'rgbww', 'xy'].includes(String(m)))
    );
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
          <div class="info">
            <span class="name" title="${name}">${name}</span>
            <span class="meta">${this.areaName || getDomainLabel(domain, domain)}</span>
          </div>
          <span class="state-pill tabular">${stateLabel}</span>
        </div>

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

        ${hasClimateTemp && !unavailable
          ? html`
              <div class="climate-ctrl">
                <button type="button" class="step-btn" aria-label="降低温度" @click=${() => this._stepClimateTemp(-1)}>−</button>
                <span class="target-temp tabular">目标 ${Number(attrs.temperature).toFixed(1)}°C</span>
                <button type="button" class="step-btn" aria-label="升高温度" @click=${() => this._stepClimateTemp(1)}>+</button>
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
