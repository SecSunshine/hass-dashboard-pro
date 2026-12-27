import { LitElement, css, html } from 'lit';
import type { Hass, StrategyConfig } from '../../types';
import { getHomeSummaries } from '../../utils/home-data';
import { hdpSharedStyles } from '../styles/tokens';

export class HdpSummaryCard extends LitElement {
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
        gap: 10px;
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

      .grid {
        flex: 1 1 auto;
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 10px;
      }

      .cell {
        appearance: none;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        border-radius: 14px;
        padding: 14px 12px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 5px;
        color: var(--hdp-text);
        font: inherit;
        cursor: pointer;
        min-height: 82px;
        transition: background 0.18s ease, border-color 0.18s ease, transform 0.18s var(--hdp-ease);
      }

      .cell:hover {
        background: var(--hdp-surface-tile-hover);
        border-color: var(--hdp-border-strong);
        transform: translateY(-2px);
      }

      .dot {
        width: 7px;
        height: 7px;
        border-radius: 999px;
      }

      .num {
        font-size: 24px;
        font-weight: 700;
        line-height: 1.05;
        letter-spacing: -0.03em;
        color: var(--hdp-text);
      }

      .lbl {
        font-size: 11.5px;
        font-weight: 500;
        color: var(--hdp-text-secondary);
      }

      @media (max-width: 520px) {
        .grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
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

  private _navigate(target: string): void {
    this.dispatchEvent(new CustomEvent('hdp-summary-click', {
      detail: { target },
      bubbles: true,
      composed: true,
    }));
  }

  override render() {
    if (!this.hass) return null;
    const s = getHomeSummaries(this.hass, this.config);

    const cells = [
      { key: 'entities', label: '实体', value: s.total_entities, color: '#60A5FA', target: 'devices' },
      { key: 'devices', label: '设备', value: s.total_devices, color: '#A78BFA', target: 'devices' },
      { key: 'areas', label: '区域', value: s.total_areas, color: '#38BDF8', target: 'areas' },
      { key: 'active', label: '运行中', value: s.active_entities, color: '#34D399', target: 'active' },
      { key: 'updates', label: '待更新', value: s.updates_count, color: s.updates_count > 0 ? '#FBBF24' : '#94A3B8', target: 'updates' },
      { key: 'automations', label: '自动化', value: s.automations_count, color: '#FB7185', target: 'automations' },
    ];

    return html`
      <section class="card wrap">
        <div class="head">
          <div style="display:flex;flex-direction:column;gap:2px;">
            <h2 class="title">系统概览</h2>
            <span class="sub">全屋规模与活跃状态一览</span>
          </div>
        </div>
        <div class="grid">
          ${cells.map((cell) => html`
            <button type="button" class="cell" @click=${() => this._navigate(cell.target)}>
              <span class="dot" style="background:${cell.color};box-shadow:0 0 8px ${cell.color}88;"></span>
              <span class="num tabular">${cell.value}</span>
              <span class="lbl">${cell.label}</span>
            </button>
          `)}
        </div>
      </section>
    `;
  }
}

if (!customElements.get('hdp-summary-card')) {
  customElements.define('hdp-summary-card', HdpSummaryCard);
}
