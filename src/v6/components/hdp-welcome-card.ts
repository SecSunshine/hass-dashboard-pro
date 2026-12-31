import { LitElement, css, html } from 'lit';
import type { Hass, StrategyConfig } from '../../types';
import { getClimateSummary } from '../../utils/home-data';
import { isIndicatorLightEntity } from '../../utils/light-filters';
import { buildHousePowerUsage } from '../../utils/power-usage';
import { collectVisibleEntities, getDashboardFilters } from '../../utils/dashboard-model';
import { hdpSharedStyles } from '../styles/tokens';
import {
  formatClock,
  formatDateLabel,
  getGreeting,
  getInitials,
  safeImageUrl,
  type HassWithServices,
} from '../utils/card-helpers';

export class HdpWelcomeCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    config: { attribute: false },
    themeMode: { type: String },
    _nowMs: { state: true },
    _avatarFailed: { state: true },
  };

  hass?: Hass;
  config?: StrategyConfig;
  themeMode: 'dark' | 'light' = 'dark';

  private _nowMs = Date.now();
  private _avatarFailed = false;
  private _lastAvatarUrl: string | null = null;
  private _clockTimer: number | null = null;

  static styles = [
    hdpSharedStyles,
    css`
      :host {
        display: block;
        width: 100%;
        min-width: 0;
      }

      .hero {
        position: relative;
        overflow: hidden;
        padding: 26px 28px;
        border-radius: calc(var(--hdp-radius, 20px) + 4px);
        color: #F8FAFC;
        border: 1px solid rgba(255, 255, 255, 0.14);
        background:
          radial-gradient(520px 260px at 8% -10%, color-mix(in srgb, var(--hdp-primary, #6366F1) 34%, transparent), transparent 72%),
          radial-gradient(480px 260px at 94% 110%, color-mix(in srgb, var(--hdp-accent, #38BDF8) 26%, transparent), transparent 72%),
          linear-gradient(135deg, color-mix(in srgb, var(--hdp-primary, #6366F1) 20%, #101624) 0%, #131A29 55%, color-mix(in srgb, var(--hdp-accent, #38BDF8) 12%, #0F1522) 100%);
        box-shadow: var(--hdp-shadow-card);
        backdrop-filter: blur(22px) saturate(160%);
        -webkit-backdrop-filter: blur(22px) saturate(160%);
      }

      .hero[data-theme="light"] {
        color: var(--hdp-text, #0F172A);
        border: 1px solid color-mix(in srgb, var(--hdp-primary, #6366F1) 18%, var(--hdp-border, rgba(15, 23, 42, 0.08)));
        background:
          radial-gradient(560px 280px at 6% -12%, color-mix(in srgb, var(--hdp-primary, #6366F1) 20%, transparent), transparent 70%),
          radial-gradient(520px 280px at 96% 112%, color-mix(in srgb, var(--hdp-accent, #38BDF8) 18%, transparent), transparent 72%),
          var(--hdp-surface-card-strong, rgba(255, 255, 255, 0.92));
      }

      .hero::before,
      .hero::after {
        content: '';
        position: absolute;
        border-radius: 999px;
        filter: blur(42px);
        pointer-events: none;
        opacity: 0.40;
      }

      .hero::before {
        width: 280px;
        height: 280px;
        right: -70px;
        top: -90px;
        background: radial-gradient(circle, color-mix(in srgb, var(--hdp-primary, #6366F1) 58%, transparent), transparent 70%);
      }

      .hero::after {
        width: 240px;
        height: 240px;
        left: 18%;
        bottom: -120px;
        background: radial-gradient(circle, color-mix(in srgb, var(--hdp-accent, #38BDF8) 42%, transparent), transparent 72%);
      }

      .inner {
        position: relative;
        z-index: 1;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
      }

      .left {
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .date-row {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 12.5px;
        font-weight: 500;
        color: rgba(241, 245, 249, 0.78);
        letter-spacing: 0.02em;
      }

      .hero[data-theme="light"] .date-row {
        color: var(--hdp-text-secondary);
      }

      .dot-sep {
        width: 3px;
        height: 3px;
        border-radius: 999px;
        background: currentColor;
        opacity: 0.45;
      }

      .greeting {
        margin: 0;
        font-size: clamp(24px, 3vw, 34px);
        font-weight: 700;
        line-height: 1.15;
        letter-spacing: -0.025em;
        color: inherit;
      }

      .greeting span {
        font-weight: 450;
        opacity: 0.86;
      }

      .chips {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        margin-top: 2px;
      }

      .pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 12px;
        border-radius: 999px;
        font-size: 12.5px;
        font-weight: 550;
        color: #F8FAFC;
        background: rgba(255, 255, 255, 0.11);
        border: 1px solid rgba(255, 255, 255, 0.16);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
      }

      .hero[data-theme="light"] .pill {
        color: var(--hdp-text);
        background: rgba(255, 255, 255, 0.74);
        border-color: var(--hdp-border-strong);
      }

      .pill-btn {
        appearance: none;
        cursor: pointer;
        font-family: inherit;
        transition: background 0.18s ease, transform 0.18s var(--hdp-ease), border-color 0.18s ease;
      }

      .pill-btn:hover {
        background: color-mix(in srgb, var(--hdp-primary) 26%, rgba(255, 255, 255, 0.16));
        border-color: color-mix(in srgb, var(--hdp-primary) 55%, transparent);
        transform: translateY(-1px);
      }

      .hero[data-theme="light"] .pill-btn:hover {
        background: color-mix(in srgb, var(--hdp-primary) 14%, #FFFFFF);
        border-color: color-mix(in srgb, var(--hdp-primary) 42%, transparent);
      }

      .pill-btn:active {
        transform: scale(0.97);
      }

      .pill-dot {
        width: 7px;
        height: 7px;
        border-radius: 999px;
        background: var(--hdp-amber, #FBBF24);
        box-shadow: 0 0 8px var(--hdp-amber, #FBBF24);
      }

      .right {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 10px;
        flex-shrink: 0;
      }

      .clock {
        font-size: clamp(32px, 4vw, 46px);
        font-weight: 650;
        line-height: 1;
        letter-spacing: -0.04em;
        color: inherit;
      }

      .avatar-wrap {
        width: 44px;
        height: 44px;
        border-radius: 999px;
        overflow: hidden;
        border: 1.5px solid rgba(255, 255, 255, 0.30);
        background: linear-gradient(135deg, var(--hdp-primary), var(--hdp-accent));
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 13px;
        font-weight: 700;
        color: #FFFFFF;
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.18);
      }

      .avatar-wrap img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }

      .hero-top-right {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      @media (max-width: 640px) {
        .hero {
          padding: 20px 20px;
        }
        .inner {
          flex-direction: column;
          align-items: flex-start;
        }
        .right {
          width: 100%;
          flex-direction: row;
          align-items: center;
          justify-content: space-between;
        }
      }

      :host { height: 100%; container-type: inline-size; }
      .hero { box-sizing: border-box; display: grid; align-content: center; height: 100%; }
      @container (max-width: 645px) {
        .avatar-wrap { display: none; }
        .hero { padding: 20px; }
        .clock { font-size: 35px; }
      }
      @container (max-width: 510px) {
        .hero {
          padding: 17px 16px;
          grid-template-columns: minmax(0, 1fr) auto;
          align-items: center;
          row-gap: 7px;
        }
        .inner, .left { display: contents; }
        .date-row, .chips { grid-column: 1/3; }
        .date-row { grid-row: 1; font-size: 11.5px; gap: 7px; }
        .greeting { grid-row: 2; grid-column: 1; font-size: clamp(20px, 6vw, 25px); overflow-wrap: anywhere; }
        .right { grid-row: 2; grid-column: 2; width: auto; }
        .clock { font-size: 26px; }
        .chips { grid-row: 3; gap: 6px; }
        .pill { font-size: 11px; padding: 5px 8px; }
        .hero > * { position: relative; }
        .hero::before, .hero::after { display: none; }
      }
      @container (max-width: 320px) {
        .pill { font-size: 10px; padding: 5px 6px; }
        .date-row { font-size: 10.5px; }
        .clock { font-size: 22px; }
      }
    `,
  ];

  override connectedCallback(): void {
    super.connectedCallback();
    this._nowMs = Date.now();
    this._clockTimer = window.setInterval(() => {
      this._nowMs = Date.now();
    }, 30_000);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this._clockTimer !== null) {
      window.clearInterval(this._clockTimer);
      this._clockTimer = null;
    }
  }

  setConfig(config: StrategyConfig): void {
    this.config = config;
  }

  getCardSize(): number {
    return 3;
  }

  private _getActiveLightIds(): string[] {
    if (!this.hass) return [];
    const cfg = this.config || { type: 'custom:hass-dashboard-pro' };
    const hideIndicators = cfg.hdp_config?.devices?.hide_indicator_lights !== false;
    return collectVisibleEntities(this.hass, getDashboardFilters(cfg))
      .filter((e) => e.domain === 'light' && e.state === 'on')
      .filter((e) => !hideIndicators || !isIndicatorLightEntity(e.entity_id, this.hass?.states?.[e.entity_id]))
      .map((e) => e.entity_id);
  }

  private _turnOffAllLights(): void {
    const h = this.hass as HassWithServices | undefined;
    if (!h?.callService) return;
    const ids = this._getActiveLightIds();
    if (!ids.length) return;
    h.callService('light', 'turn_off', { entity_id: ids });
  }

  override render() {
    const now = new Date(this._nowMs);
    const showTime = this.config?.hdp_config?.header?.show_time !== false;
    const homeName = this.config?.hdp_config?.dashboard?.name || this.config?.title || '我的家';
    const rawAvatar = safeImageUrl(this.config?.hdp_config?.dashboard?.avatar_url);
    if (rawAvatar !== this._lastAvatarUrl) {
      this._lastAvatarUrl = rawAvatar;
      this._avatarFailed = false;
    }

    const climate = this.hass ? getClimateSummary(this.hass, this.config) : null;
    const power = this.hass ? buildHousePowerUsage(this.hass, this.config) : null;
    const lightsOn = this._getActiveLightIds().length;

    return html`
      <section
        class="hero"
        data-theme="${this.themeMode}"
        title="双击切换全屏仪表盘"
        @dblclick=${() => this.dispatchEvent(new CustomEvent('hdp-toggle-fullscreen', { bubbles: true, composed: true }))}
      >
        <div class="inner">
          <div class="left">
            <div class="date-row">
              ${showTime ? html`<span>${formatDateLabel(now)}</span>` : null}
              ${climate?.has_data
                ? html`${showTime ? html`<span class="dot-sep"></span>` : null}<span class="tabular">室内 ${climate.avg_temp} · ${climate.avg_humidity}</span>`
                : null}
            </div>
            <h1 class="greeting">
              ${getGreeting(now)}<span>，${homeName}</span>
            </h1>
            <div class="chips">
              ${power?.has_data
                ? html`
                    <span class="pill tabular">
                      <span style="color:#FBBF24;">⚡</span>
                      <span>实时 ${power.total_display}</span>
                    </span>
                  `
                : null}
              ${lightsOn > 0
                ? html`
                    <button
                      type="button"
                      class="pill pill-btn tabular"
                      @click=${this._turnOffAllLights}
                      title="关闭全部已开启灯光"
                    >
                      <span class="pill-dot"></span>
                      <span>${lightsOn} 盏灯开启 · 一键全关</span>
                    </button>
                  `
                : html`<span class="pill" style="opacity:.8;">全屋灯光已关闭</span>`}
            </div>
          </div>

          <div class="right">
            <div class="hero-top-right">
              ${showTime ? html`<div class="clock tabular">${formatClock(now)}</div>` : null}
              <div class="avatar-wrap" aria-label="${homeName}">
                ${rawAvatar && !this._avatarFailed
                  ? html`<img src="${rawAvatar}" alt="${homeName}" @error=${() => { this._avatarFailed = true; }} />`
                  : html`<span>${getInitials(homeName)}</span>`}
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }
}

if (!customElements.get('hdp-welcome-card')) {
  customElements.define('hdp-welcome-card', HdpWelcomeCard);
}
