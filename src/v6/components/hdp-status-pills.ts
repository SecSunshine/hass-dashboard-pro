import { LitElement, css, html } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import type { Hass, StrategyConfig } from '../../types';
import { getStatusDomains, type DomainStatus } from '../../utils/home-data';
import { hdpSharedStyles } from '../styles/tokens';
import { getDomainAccentColor } from '../utils/card-helpers';

export class HdpStatusPills extends LitElement {
  static properties = {
    hass: { attribute: false },
    config: { attribute: false },
    activeDomain: { type: String },
  };

  hass?: Hass;
  config?: StrategyConfig;
  activeDomain = '';

  static styles = [
    hdpSharedStyles,
    css`
      :host {
        display: block;
        width: 100%;
        min-width: 0;
      }

      .strip {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        align-items: center;
      }

      .pill {
        appearance: none;
        display: inline-flex;
        align-items: center;
        gap: 9px;
        padding: 9px 14px 9px 11px;
        border-radius: 999px;
        background: var(--hdp-surface-card);
        border: 1px solid var(--hdp-border);
        box-shadow: var(--hdp-shadow-card);
        backdrop-filter: blur(18px) saturate(150%);
        -webkit-backdrop-filter: blur(18px) saturate(150%);
        color: var(--hdp-text);
        font: inherit;
        font-size: 13px;
        font-weight: 560;
        cursor: pointer;
        white-space: nowrap;
        transition: transform 0.2s var(--hdp-ease), border-color 0.2s ease, background 0.2s ease;
      }

      .pill:hover {
        transform: translateY(-2px);
        border-color: var(--hdp-border-strong);
        background: var(--hdp-surface-card-strong);
      }

      .pill:active {
        transform: scale(0.97);
      }

      .pill[data-selected="true"] {
        border-color: var(--hdp-primary);
        box-shadow: 0 0 0 1px var(--hdp-primary), var(--hdp-shadow-card);
      }

      .pill[data-active="false"] {
        opacity: 0.72;
      }

      .icon-well {
        width: 26px;
        height: 26px;
        border-radius: 999px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        transition: background 0.2s ease;
      }

      .count {
        min-width: 22px;
        height: 20px;
        padding: 0 7px;
        border-radius: 999px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 11.5px;
        font-weight: 700;
        color: var(--hdp-text-secondary);
        background: var(--hdp-surface-tile);
      }

      .pill[data-active="true"] .count {
        color: #0F172A;
      }

      @media (max-width: 640px) {
        .strip {
          flex-wrap: nowrap;
          overflow-x: auto;
          scrollbar-width: none;
          padding-bottom: 4px;
        }
        .strip::-webkit-scrollbar {
          display: none;
        }
      }
    `,
  ];

  setConfig(config: StrategyConfig): void {
    this.config = config;
  }

  getCardSize(): number {
    return 1;
  }

  private _select(item: DomainStatus): void {
    this.dispatchEvent(new CustomEvent('hdp-open-domain', {
      detail: { domain: item.domain, label: item.label },
      bubbles: true,
      composed: true,
    }));
  }

  override render() {
    if (!this.hass) return null;
    const domains = getStatusDomains(this.hass, this.config);
    if (!domains.length) return null;

    return html`
      <div class="strip" role="list" aria-label="设备域快捷状态">
        ${domains.map((item) => {
          const isActive = item.active > 0;
          const accent = getDomainAccentColor(item.domain);
          const selected = this.activeDomain === item.domain;
          return html`
            <button
              type="button"
              class="pill"
              role="listitem"
              data-active="${isActive ? 'true' : 'false'}"
              data-selected="${selected ? 'true' : 'false'}"
              title="点击打开 ${item.label} 快捷控制 (${item.active}/${item.total})"
              @click=${() => this._select(item)}
            >
              <span
                class="icon-well"
                style="background:${isActive ? `${accent}28` : 'var(--hdp-surface-tile)'};color:${isActive ? accent : 'var(--hdp-text-muted)'};"
              >
                <span class="icon-svg" style="width:15px;height:15px;">${unsafeHTML(item.icon_svg)}</span>
              </span>
              <span>${item.label}</span>
              <span
                class="count tabular"
                style="${isActive ? `background:${accent};color:#0B1120;` : ''}"
              >${item.active}</span>
            </button>
          `;
        })}
      </div>
    `;
  }
}

if (!customElements.get('hdp-status-pills')) {
  customElements.define('hdp-status-pills', HdpStatusPills);
}
