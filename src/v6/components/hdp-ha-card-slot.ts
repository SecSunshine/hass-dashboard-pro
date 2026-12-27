import { LitElement, css, html } from 'lit';
import { parseCardYAML } from '../../blueprints/blueprint-parser';
import type { Hass } from '../../types';
import { hdpSharedStyles } from '../styles/tokens';
import { createNativeHaCard } from '../utils/card-helpers';

/**
 * <hdp-ha-card-slot> — Native Third-Party Lovelace Card Embedder
 *
 * Mounts any HA native or community card (mini-graph-card, Bubble-Card,
 * button-card, calendar-card-pro, weather-forecast, gauge, etc.) inside
 * the HDP v6 Bento grid using `loadCardHelpers().createCardElement()`.
 */
export class HdpHaCardSlot extends LitElement {
  static properties = {
    hass: { attribute: false },
    yaml: { type: String },
    cardConfig: { attribute: false },
    cardTitle: { type: String },
    _error: { state: true },
  };

  hass?: Hass;
  yaml = '';
  cardConfig?: Record<string, unknown>;
  cardTitle = '';

  private _error = '';
  private _lastKey = '';
  private _mountedEl: (HTMLElement & { hass?: Hass }) | null = null;

  static styles = [
    hdpSharedStyles,
    css`
      :host {
        display: block;
        width: 100%;
        min-width: 0;
      }

      .slot {
        overflow: hidden;
        padding: 0;
        width: 100%;
      }

      .slot-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 68px 0 16px;
        font-size: 12px;
        font-weight: 600;
        color: var(--hdp-text-muted);
      }

      .badge {
        padding: 2px 8px;
        border-radius: 999px;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        font-size: 10.5px;
      }

      .mount {
        width: 100%;
        min-width: 0;
        --ha-card-background: transparent;
        --ha-card-box-shadow: none;
        --ha-card-border-width: 0px;
        --primary-text-color: var(--hdp-text);
        --secondary-text-color: var(--hdp-text-secondary);
        --primary-color: var(--hdp-primary);
        --divider-color: var(--hdp-border);
      }

      .error {
        padding: 16px 18px;
        font-size: 12.5px;
        color: var(--hdp-rose);
      }
    `,
  ];

  private _resolveConfig(): { config: Record<string, unknown> | null; error: string } {
    if (this.cardConfig && typeof this.cardConfig === 'object') {
      return { config: this.cardConfig, error: '' };
    }
    const raw = (this.yaml || '').trim();
    if (!raw) return { config: null, error: '卡片配置为空' };
    try {
      const parsed = raw.startsWith('{') ? JSON.parse(raw) : parseCardYAML(raw);
      if (!parsed || typeof parsed !== 'object' || !('type' in parsed) || !parsed.type) {
        return { config: null, error: 'YAML 缺少有效的 type 字段' };
      }
      return { config: parsed as Record<string, unknown>, error: '' };
    } catch (err) {
      return { config: null, error: `配置解析失败: ${err instanceof Error ? err.message : String(err)}` };
    }
  }

  override async updated(): Promise<void> {
    if (!this.hass) return;
    const key = `${this.yaml}::${this.cardConfig ? JSON.stringify(this.cardConfig) : ''}`;
    if (key !== this._lastKey) {
      this._lastKey = key;
      const mount = this.renderRoot.querySelector('.mount') as HTMLElement | null;
      if (!mount) return;
      mount.innerHTML = '';
      this._mountedEl = null;

      const resolved = this._resolveConfig();
      if (!resolved.config) {
        this._error = resolved.error;
        return;
      }
      this._error = '';
      const el = await createNativeHaCard(resolved.config, this.hass);
      if (!el) {
        this._error = `当前环境无法加载卡片「${String(resolved.config.type)}」（请确认已在 HA 资源中安装）`;
        return;
      }
      // Guard against stale async mount
      if (this._lastKey !== key) return;
      this._mountedEl = el as HTMLElement & { hass?: Hass };
      mount.appendChild(el);
      return;
    }

    if (this._mountedEl) {
      this._mountedEl.hass = this.hass;
    }
  }

  override render() {
    return html`
      <div class="card slot">
        ${this.cardTitle
          ? html`
              <div class="slot-head">
                <span>${this.cardTitle}</span>
                <span class="badge">原生卡片</span>
              </div>
            `
          : null}
        ${this._error
          ? html`<div class="error">${this._error}</div>`
          : null}
        <div class="mount"></div>
      </div>
    `;
  }
}

if (!customElements.get('hdp-ha-card-slot')) {
  customElements.define('hdp-ha-card-slot', HdpHaCardSlot);
}
