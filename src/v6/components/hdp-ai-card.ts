import { LitElement, css, html } from 'lit';
import type { Hass } from '../../types';
import { hdpSharedStyles } from '../styles/tokens';
import {
  extractHtmlProCardContent,
  fireMoreInfo,
  sanitizeAiCardHTML,
  toggleEntity,
} from '../utils/card-helpers';

/**
 * <hdp-ai-card> — Isolated AI-Generated HTML Card Engine
 *
 * Preserves full compatibility with `custom:html-pro-card` YAML/HTML cards
 * (`data-entity`, `data-state-text`, `data-action="toggle"`) while removing
 * the monolithic shell bottleneck and adding safe declarative bindings for
 * dynamic AI cards:
 *   - `data-bar-entity` (+ optional `data-bar-max`, default 100): live width %
 *   - `data-bar-color-entity`: automatic green / amber / red threshold color
 *   - `data-active-entity`: sets `data-active="true|false"` for LED indicators
 *   - `data-unit` / `data-decimals`: crisp numeric formatting
 *   - `container-type: inline-size` so fixed SVGs gracefully fit any Bento slot
 */
export class HdpAiCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    yaml: { type: String },
    htmlContent: { type: String },
    cardTitle: { type: String },
  };

  hass?: Hass;
  yaml = '';
  htmlContent = '';
  cardTitle = '';

  private _lastRenderedHtml = '';
  private _boundClick = (ev: Event) => this._handleClick(ev);

  static styles = [
    hdpSharedStyles,
    css`
      :host {
        display: block;
        width: 100%;
        min-width: 0;
        container-type: inline-size;
      }

      .ai-shell {
        overflow: hidden;
        padding: 0;
        width: 100%;
        /* Map HA CSS variables to HDP v6 tokens so third-party html-pro-card CSS stays legible */
        --primary-text-color: var(--hdp-text);
        --secondary-text-color: var(--hdp-text-secondary);
        --disabled-text-color: var(--hdp-text-muted);
        --primary-color: var(--hdp-primary);
        --success-color: var(--hdp-emerald);
        --error-color: var(--hdp-rose);
        --teal-color: #14b8a6;
        --orange-color: #f59e0b;
        --amber-color: #fbbf24;
        --divider-color: var(--hdp-border);
        --card-background-color: transparent;
        --ha-card-background: transparent;
        --rgb-primary-color: 111, 142, 255;
        --rgb-success-color: 52, 211, 153;
        --rgb-error-color: 251, 113, 133;
        --rgb-primary-text-color: 248, 250, 252;
        --rgb-divider-color: 255, 255, 255;
      }

      .ai-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 68px 0 18px;
        font-size: 12px;
        font-weight: 600;
        color: var(--hdp-text-muted);
      }

      .ai-badge {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 8px;
        border-radius: 999px;
        background: var(--hdp-surface-tile);
        border: 1px solid var(--hdp-border);
        font-size: 10.5px;
        letter-spacing: 0.02em;
      }

      .ai-canvas {
        width: 100%;
        min-width: 0;
        overflow-x: auto;
      }

      .ai-canvas svg {
        max-width: 100%;
        height: auto;
      }

      .empty {
        padding: 20px;
        font-size: 13px;
        color: var(--hdp-text-muted);
        text-align: center;
      }
    `,
  ];

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('click', this._boundClick);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('click', this._boundClick);
  }

  setConfig(config: { content?: string; yaml?: string; title?: string }): void {
    this.htmlContent = config.content || '';
    this.yaml = config.yaml || '';
    this.cardTitle = config.title || '';
  }

  getCardSize(): number {
    return 4;
  }

  private _resolveHtml(): string {
    if (this.htmlContent) return sanitizeAiCardHTML(this.htmlContent);
    if (this.yaml) {
      const parsed = extractHtmlProCardContent(this.yaml);
      return sanitizeAiCardHTML(parsed.html);
    }
    return '';
  }

  override updated(): void {
    const mount = this.renderRoot.querySelector('.ai-canvas') as HTMLElement | null;
    if (!mount) return;
    const nextHtml = this._resolveHtml();
    if (nextHtml !== this._lastRenderedHtml) {
      mount.innerHTML = nextHtml;
      this._lastRenderedHtml = nextHtml;
    }
    this._syncLiveEntities(mount);
  }

  private _syncLiveEntities(mount: HTMLElement): void {
    if (!this.hass) return;
    const states = this.hass.states;

    mount.querySelectorAll<HTMLElement>('[data-state-text]').forEach((el) => {
      const entityId = el.getAttribute('data-entity') || el.closest('[data-entity]')?.getAttribute('data-entity');
      if (!entityId) return;
      const st = states[entityId];
      if (!st) {
        el.textContent = '--';
        return;
      }
      const raw = st.state;
      const decimalsAttr = el.getAttribute('data-decimals');
      const unitAttr = el.getAttribute('data-unit');
      let display = raw;
      if (decimalsAttr !== null && raw.trim() !== '' && Number.isFinite(Number(raw))) {
        display = Number(raw).toFixed(Math.max(0, Math.min(4, Number(decimalsAttr))));
      }
      if (unitAttr) display = `${display} ${unitAttr}`;
      el.textContent = display;
    });

    mount.querySelectorAll<HTMLElement>('[data-bar-entity]').forEach((el) => {
      const entityId = el.getAttribute('data-bar-entity');
      if (!entityId) return;
      const st = states[entityId];
      const max = Number(el.getAttribute('data-bar-max')) || 100;
      const value = st ? Number(st.state) : NaN;
      const pct = Number.isFinite(value) && max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
      el.style.width = `${pct.toFixed(1)}%`;
      if (el.hasAttribute('data-bar-auto-color')) {
        el.style.background = pct >= 85 ? '#fb7185' : pct >= 60 ? '#fbbf24' : '#34d399';
      }
    });

    // Ratio progress bars (e.g. storage pool used / total) — zero JS required!
    mount.querySelectorAll<HTMLElement>('[data-bar-num-entity][data-bar-den-entity]').forEach((el) => {
      const numId = el.getAttribute('data-bar-num-entity');
      const denId = el.getAttribute('data-bar-den-entity');
      if (!numId || !denId) return;
      const num = Number(states[numId]?.state);
      const den = Number(states[denId]?.state);
      const pct = Number.isFinite(num) && Number.isFinite(den) && den > 0
        ? Math.max(0, Math.min(100, (num / den) * 100))
        : 0;
      el.style.width = `${pct.toFixed(1)}%`;
      if (el.hasAttribute('data-bar-auto-color')) {
        el.style.background = pct >= 85 ? '#fb7185' : pct >= 60 ? '#fbbf24' : '#34d399';
      }
    });

    mount.querySelectorAll<HTMLElement>('[data-ratio-pct][data-num-entity][data-den-entity]').forEach((el) => {
      const numId = el.getAttribute('data-num-entity');
      const denId = el.getAttribute('data-den-entity');
      if (!numId || !denId) return;
      const num = Number(states[numId]?.state);
      const den = Number(states[denId]?.state);
      el.textContent = Number.isFinite(num) && Number.isFinite(den) && den > 0
        ? `${Math.max(0, Math.min(100, (num / den) * 100)).toFixed(1)}%`
        : '--';
    });

    mount.querySelectorAll<HTMLElement>('[data-active-entity]').forEach((el) => {
      const entityId = el.getAttribute('data-active-entity');
      if (!entityId) return;
      const st = states[entityId];
      const active = Boolean(st && st.state !== 'off' && st.state !== 'unavailable' && st.state !== 'unknown' && st.state !== '0');
      el.setAttribute('data-active', active ? 'true' : 'false');
    });
  }

  private _handleClick(ev: Event): void {
    const path = ev.composedPath();
    for (const node of path) {
      if (!(node instanceof HTMLElement)) continue;
      const action = node.getAttribute('data-action');
      if (!action) continue;
      const entityId = node.getAttribute('data-entity') || node.closest('[data-entity]')?.getAttribute('data-entity') || '';
      if (!entityId) return;
      ev.stopPropagation();
      if (action === 'toggle') {
        if (entityId.startsWith('lock.')) fireMoreInfo(this, entityId);
        else toggleEntity(this.hass, entityId);
        return;
      }
      if (action === 'more-info') {
        fireMoreInfo(this, entityId);
        return;
      }
    }
  }

  override render() {
    const hasContent = Boolean(this._resolveHtml());
    return html`
      <div class="card ai-shell">
        ${this.cardTitle
          ? html`
              <div class="ai-head">
                <span>${this.cardTitle}</span>
                <span class="ai-badge">AI 卡片</span>
              </div>
            `
          : null}
        ${hasContent
          ? html`<div class="ai-canvas"></div>`
          : html`<div class="empty">暂未配置 HTML 卡片内容</div>`}
      </div>
    `;
  }
}

if (!customElements.get('hdp-ai-card')) {
  customElements.define('hdp-ai-card', HdpAiCard);
}
