import { LitElement, css, html } from 'lit';
import type { Hass, StrategyConfig } from '../../types';
import { buildHousePowerUsage } from '../../utils/power-usage';
import { hdpSharedStyles } from '../styles/tokens';

export class HdpPowerCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    config: { attribute: false },
  };

  hass?: Hass;
  config?: StrategyConfig;

  static styles = [
    hdpSharedStyles,
    css`
      :host {
        display: block;
        width: 100%;
        min-width: 0;
        height: 100%;
      }

      .wrap {
        height: 100%;
        padding: 20px 22px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }

      .head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }

      .title-wrap {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }

      .title {
        margin: 0;
        font-size: 14px;
        font-weight: 650;
        color: var(--hdp-text);
      }

      .sub {
        font-size: 11.5px;
        color: var(--hdp-text-muted);
      }

      .total-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 7px 13px;
        border-radius: 999px;
        background: color-mix(in srgb, var(--hdp-primary) 15%, transparent);
        border: 1px solid color-mix(in srgb, var(--hdp-primary) 34%, transparent);
        color: var(--hdp-primary);
        font-size: 15px;
        font-weight: 700;
      }

      .rooms {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }

      .room {
        appearance: none;
        width: 100%;
        text-align: left;
        padding: 11px 12px;
        border-radius: 14px;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text);
        font: inherit;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        gap: 8px;
        transition: background 0.18s ease, border-color 0.18s ease, transform 0.18s var(--hdp-ease);
      }

      .room:hover {
        background: var(--hdp-surface-tile-hover);
        border-color: var(--hdp-border-strong);
        transform: translateY(-1px);
      }

      .room-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }

      .room-name {
        font-size: 12.5px;
        font-weight: 600;
        color: var(--hdp-text);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .room-watts {
        font-size: 12.5px;
        font-weight: 700;
        color: var(--hdp-text-secondary);
        white-space: nowrap;
      }

      .bar-track {
        height: 6px;
        border-radius: 999px;
        background: var(--hdp-track);
        overflow: hidden;
      }

      .bar-fill {
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, var(--hdp-primary), var(--hdp-accent, var(--hdp-sky)));
        transition: width 0.55s var(--hdp-ease);
      }

      .room-pct {
        font-size: 11px;
        color: var(--hdp-text-muted);
      }

      .empty {
        padding: 20px 0;
        text-align: center;
        font-size: 13px;
        color: var(--hdp-text-muted);
      }

      @media (max-width: 560px) {
        .rooms {
          grid-template-columns: 1fr;
        }
      }
    `,
  ];

  setConfig(config: StrategyConfig): void {
    this.config = config;
  }

  getCardSize(): number {
    return 4;
  }

  private _openArea(areaId: string): void {
    if (!areaId || areaId === 'unknown') return;
    this.dispatchEvent(new CustomEvent('hdp-open-area', {
      detail: { areaId },
      bubbles: true,
      composed: true,
    }));
  }

  override render() {
    if (!this.hass) return null;
    const usage = buildHousePowerUsage(this.hass, this.config);
    const rooms = usage.rooms.slice(0, 6);

    return html`
      <section class="card wrap">
        <div class="head">
          <div class="title-wrap">
            <h2 class="title">全屋功率</h2>
            <span class="sub">
              ${usage.has_data
                ? `实时统计 ${usage.rooms.length} 个区域 · 点击区域快速查看`
                : '暂未检测到功率传感器'}
            </span>
          </div>
          <span class="total-badge tabular">
            <span>⚡</span>
            <span>${usage.total_display}</span>
          </span>
        </div>

        ${usage.has_data
          ? html`
              <div class="rooms">
                ${rooms.map((room) => html`
                  <button type="button" class="room" @click=${() => this._openArea(room.area_id)}>
                    <div class="room-top">
                      <span class="room-name">${room.area_name}</span>
                      <span class="room-watts tabular">${room.display}</span>
                    </div>
                    <div class="bar-track">
                      <div class="bar-fill" style="width:${Math.max(room.watts > 0 ? 4 : 0, room.percent)}%;"></div>
                    </div>
                    <div class="room-pct tabular">占比 ${room.percent}%</div>
                  </button>
                `)}
              </div>
            `
          : html`<div class="empty">添加 W / kW 功率传感器后自动呈现分布</div>`}
      </section>
    `;
  }
}

if (!customElements.get('hdp-power-card')) {
  customElements.define('hdp-power-card', HdpPowerCard);
}
