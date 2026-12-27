import { LitElement, css, html } from 'lit';
import type { Hass, StrategyConfig } from '../../types';
import { countActiveAutomations, getAlarmStatus, getClimateSummary } from '../../utils/home-data';
import { hdpSharedStyles } from '../styles/tokens';

export class HdpEnvCard extends LitElement {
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
      }

      .grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 12px;
      }

      .kpi {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 18px 18px;
        min-width: 0;
      }

      .kpi:hover {
        transform: translateY(-2px);
        box-shadow: var(--hdp-shadow-hover);
      }

      .well {
        width: 44px;
        height: 44px;
        border-radius: 14px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .well svg {
        width: 21px;
        height: 21px;
      }

      .meta {
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 3px;
      }

      .val {
        font-size: 23px;
        font-weight: 700;
        line-height: 1.1;
        letter-spacing: -0.025em;
        color: var(--hdp-text);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .lbl {
        font-size: 12px;
        font-weight: 500;
        color: var(--hdp-text-secondary);
        white-space: nowrap;
      }

      .sub {
        font-size: 11px;
        color: var(--hdp-text-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      @media (max-width: 960px) {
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
    return 2;
  }

  override render() {
    if (!this.hass) return null;
    const climate = getClimateSummary(this.hass, this.config);
    const alarmEntity = this.config?.hdp_config?.header?.alarm_entity || '';
    const alarm = getAlarmStatus(this.hass, alarmEntity, this.config);
    const autoActive = countActiveAutomations(this.hass);

    const alarmColor = alarm.badge_class === 'danger'
      ? '#FB7185'
      : alarm.badge_class === 'warn'
        ? '#FBBF24'
        : alarm.badge_class === 'ok'
          ? '#34D399'
          : '#94A3B8';

    const items = [
      {
        label: '室内温度',
        value: climate.avg_temp,
        sub: climate.temp_sensors > 0 ? `${climate.temp_sensors} 路均值` : '暂无温度计',
        color: '#FB7185',
        icon: html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/></svg>`,
      },
      {
        label: '室内湿度',
        value: climate.avg_humidity,
        sub: climate.humidity_sensors > 0 ? `${climate.humidity_sensors} 路均值` : '暂无湿度计',
        color: '#38BDF8',
        icon: html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,
      },
      {
        label: '安防状态',
        value: alarm.display,
        sub: alarm.has_alarm ? alarm.badge : '未接入安防',
        color: alarmColor,
        icon: html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
      },
      {
        label: '自动化运行',
        value: String(autoActive),
        sub: autoActive > 0 ? '已启用' : '未启用',
        color: '#A78BFA',
        icon: html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>`,
      },
    ];

    return html`
      <div class="grid">
        ${items.map((item) => html`
          <article class="card kpi">
            <div class="well" style="background:${item.color}22;color:${item.color};">
              ${item.icon}
            </div>
            <div class="meta">
              <div class="lbl">${item.label}</div>
              <div class="val tabular">${item.value}</div>
              <div class="sub">${item.sub}</div>
            </div>
          </article>
        `)}
      </div>
    `;
  }
}

if (!customElements.get('hdp-env-card')) {
  customElements.define('hdp-env-card', HdpEnvCard);
}
