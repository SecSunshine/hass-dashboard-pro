import { canEditDashboard, shouldShowSettings } from '../../utils/permissions';
import { LitElement, css, html } from 'lit';
import type { AreaSummary, BlueprintInstance, Hass, StrategyConfig } from '../../types';
import { formatFloorLabel, inferFloorLevel } from '../../scene3d/floorplan-layout';
import { hdpSharedStyles } from '../styles/tokens';
import { getInitials, safeImageUrl } from '../utils/card-helpers';

export class HdpSidebar extends LitElement {
  static properties = {
    hass: { attribute: false },
    config: { attribute: false },
    areas: { attribute: false },
    blueprints: { attribute: false },
    activeView: { type: String },
    activeAreaId: { type: String },
    activeBlueprintId: { type: String },
    themeMode: { type: String },
    fullscreen: { type: Boolean },
    _avatarFailed: { state: true },
    _collapsed: { state: true },
    _mobileAreasOpen: { state: true },
  };

  hass?: Hass;
  config?: StrategyConfig;
  areas: AreaSummary[] = [];
  blueprints: BlueprintInstance[] = [];
  activeView = 'home';
  activeAreaId = '';
  activeBlueprintId = '';
  themeMode: 'auto' | 'dark' | 'light' = 'auto';
  fullscreen = false;

  private _avatarFailed = false;
  private _lastAvatarUrl: string | null = null;
  private _collapsed = false;
  private _mobileAreasOpen = false;

  constructor() {
    super();
    try {
      this._collapsed = localStorage.getItem('hdp_v6_sidebar_collapsed') === 'true';
    } catch { /* ignore */ }
  }

  static styles = [
    hdpSharedStyles,
    css`
      :host {
        display: block;
        width: 248px;
        flex-shrink: 0;
        align-self: stretch;
        transition: width 0.2s var(--hdp-ease);
      }

      :host([data-collapsed="true"]) {
        width: 72px;
      }

      :host([data-collapsed="true"]) .brand {
        justify-content: center;
        padding: 6px 0 12px;
      }

      :host([data-collapsed="true"]) .brand-meta,
      :host([data-collapsed="true"]) .nav-label,
      :host([data-collapsed="true"]) .areas-scroll,
      :host([data-collapsed="true"]) .footer,
      :host([data-collapsed="true"]) .nav-item .nav-left > span:last-child,
      :host([data-collapsed="true"]) .fs-btn {
        display: none;
      }

      :host([data-collapsed="true"]) .nav-item {
        justify-content: center;
        padding: 10px 0;
      }

      .collapse-btn {
        appearance: none;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text-secondary);
        width: 28px;
        height: 28px;
        border-radius: 9px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        flex-shrink: 0;
        font-size: 13px;
        line-height: 1;
      }
      .collapse-btn:hover {
        background: var(--hdp-surface-tile-hover);
        color: var(--hdp-text);
      }

      .m-areas-mask {
        position: fixed;
        inset: 0;
        z-index: 60;
        background: rgba(6, 10, 20, 0.54);
        backdrop-filter: blur(8px);
        display: flex;
        align-items: flex-end;
        pointer-events: auto;
      }
      .m-areas-sheet {
        width: 100%;
        max-height: 70vh;
        overflow-y: auto;
        border-radius: 22px 22px 0 0;
        background: var(--hdp-surface-card-strong);
        border-top: 1px solid var(--hdp-border-strong);
        padding: 16px 16px 26px;
        display: grid;
        gap: 8px;
      }
      .m-areas-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 15px;
        font-weight: 700;
        color: var(--hdp-text);
        padding-bottom: 6px;
        border-bottom: 1px solid var(--hdp-border);
      }
      .m-areas-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
      }

      .aside {
        position: sticky;
        top: 0;
        height: calc(100vh - 56px);
        max-height: none;
        border-radius: 0;
        background: var(--hdp-surface-sidebar);
        border: none;
        border-right: 1px solid var(--hdp-border);
        box-shadow: 4px 0 24px rgba(0, 0, 0, 0.14);
        backdrop-filter: blur(26px) saturate(160%);
        -webkit-backdrop-filter: blur(26px) saturate(160%);
        padding: 16px 12px;
        display: flex;
        flex-direction: column;
        gap: 12px;
        overflow: hidden;
      }

      :host([fullscreen]) .aside {
        height: 100vh;
      }

      .brand {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 6px 8px 12px;
        border-bottom: 1px solid var(--hdp-border);
        cursor: pointer;
        user-select: none;
      }

      .fs-btn {
        appearance: none;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text-secondary);
        width: 28px;
        height: 28px;
        border-radius: 9px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        flex-shrink: 0;
        margin-left: auto;
        transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease;
      }

      .fs-btn:hover {
        background: var(--hdp-surface-tile-hover);
        color: var(--hdp-text);
        border-color: var(--hdp-border-strong);
      }

      .fs-btn[data-active="true"] {
        background: color-mix(in srgb, var(--hdp-primary) 22%, transparent);
        border-color: var(--hdp-primary);
        color: var(--hdp-primary);
      }

      .avatar {
        width: 38px;
        height: 38px;
        border-radius: 12px;
        overflow: hidden;
        flex-shrink: 0;
        background: linear-gradient(135deg, var(--hdp-primary), var(--hdp-accent, var(--hdp-violet)));
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: #FFFFFF;
        font-size: 12.5px;
        font-weight: 700;
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.18);
      }

      .avatar img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }

      .brand-meta {
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }

      .brand-name {
        font-size: 14.5px;
        font-weight: 700;
        color: var(--hdp-text);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .brand-sub {
        font-size: 11px;
        color: var(--hdp-text-muted);
      }

      .nav-group {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .nav-label {
        padding: 4px 10px 2px;
        font-size: 10.5px;
        font-weight: 650;
        letter-spacing: 0.06em;
        color: var(--hdp-text-muted);
      }

      .areas-scroll {
        flex: 1 1 auto;
        min-height: 0;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 3px;
        padding-right: 2px;
        padding-bottom: 16px;
        -webkit-mask-image: linear-gradient(to bottom, #000 0%, #000 90%, transparent 100%);
        mask-image: linear-gradient(to bottom, #000 0%, #000 90%, transparent 100%);
      }

      .areas-scroll::-webkit-scrollbar {
        width: 4px;
      }
      .areas-scroll::-webkit-scrollbar-thumb {
        border-radius: 999px;
        background: var(--hdp-border-strong);
      }

      .nav-item {
        appearance: none;
        width: 100%;
        border: 1px solid transparent;
        background: transparent;
        color: var(--hdp-text-secondary);
        font: inherit;
        font-size: 13px;
        font-weight: 560;
        border-radius: 12px;
        padding: 9px 11px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        cursor: pointer;
        text-align: left;
        transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease;
      }

      .nav-item:hover {
        background: var(--hdp-surface-tile-hover);
        color: var(--hdp-text);
      }

      .nav-item[data-active="true"] {
        background: color-mix(in srgb, var(--hdp-primary) 16%, transparent);
        border-color: color-mix(in srgb, var(--hdp-primary) 34%, transparent);
        color: var(--hdp-text);
      }

      .nav-left {
        display: inline-flex;
        align-items: center;
        gap: 9px;
        min-width: 0;
        flex: 1 1 auto;
      }

      .area-text {
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 1px;
      }

      .area-name {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .area-sub {
        font-size: 10.5px;
        color: var(--hdp-text-muted);
      }

      .area-right {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        flex-shrink: 0;
      }

      .badge {
        padding: 2px 6px;
        border-radius: 999px;
        font-size: 10.5px;
        font-weight: 700;
        background: rgba(52, 211, 153, 0.16);
        color: var(--hdp-emerald);
      }

      .temp {
        font-size: 11px;
        color: var(--hdp-text-muted);
      }

      .footer {
        padding-top: 10px;
        border-top: 1px solid var(--hdp-border);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }

      .theme-seg {
        display: inline-flex;
        padding: 3px;
        border-radius: 999px;
        background: var(--hdp-surface-tile);
        border: 1px solid var(--hdp-border);
        width: 100%;
      }

      .theme-btn {
        appearance: none;
        flex: 1 1 0;
        border: none;
        background: transparent;
        color: var(--hdp-text-muted);
        font: inherit;
        font-size: 11px;
        font-weight: 600;
        padding: 5px 6px;
        border-radius: 999px;
        cursor: pointer;
        transition: background 0.16s ease, color 0.16s ease;
      }

      .theme-btn[data-active="true"] {
        background: var(--hdp-surface-card-strong);
        color: var(--hdp-text);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.14);
      }

      .mobile-bar {
        display: none;
      }

      @media (max-width: 980px) {
        :host {
          width: 100%;
          position: fixed;
          left: 0;
          right: 0;
          bottom: 12px;
          z-index: 40;
          padding: 0 14px;
          pointer-events: none;
        }
        .aside {
          display: none;
        }
        .mobile-bar {
          pointer-events: auto;
          display: flex;
          align-items: center;
          justify-content: space-around;
          gap: 6px;
          padding: 8px 10px;
          border-radius: 999px;
          background: var(--hdp-surface-card-strong);
          border: 1px solid var(--hdp-border-strong);
          box-shadow: 0 14px 36px rgba(0, 0, 0, 0.36);
          backdrop-filter: blur(22px) saturate(170%);
          -webkit-backdrop-filter: blur(22px) saturate(170%);
          max-width: 420px;
          margin: 0 auto;
        }
        .m-btn {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--hdp-text-secondary);
          font: inherit;
          font-size: 12px;
          font-weight: 650;
          padding: 8px 14px;
          border-radius: 999px;
          cursor: pointer;
        }
        .m-btn[data-active="true"] {
          background: var(--hdp-primary);
          color: #FFFFFF;
        }
      }
    `,
  ];

  private _renderAreaItem(area: AreaSummary) {
    return html`
      <button
        type="button"
        class="nav-item"
        data-active="${this.activeAreaId === area.area_id ? 'true' : 'false'}"
        @click=${() => this._emitArea(area.area_id)}
      >
        <span class="area-text">
          <span class="area-name">${area.area_name}</span>
          <span class="area-sub tabular">${area.entity_count} 实体</span>
        </span>
        <span class="area-right">
          ${area.active_count > 0 ? html`<span class="badge tabular">${area.active_count} 开</span>` : null}
          ${area.temp ? html`<span class="temp tabular">${area.temp}</span>` : null}
        </span>
      </button>
    `;
  }

  private _renderAreaGroups() {
    const customFloors = new Map<string, number>();
    for (const r of this.config?.hdp_config?.home?.scene_3d?.rooms || []) {
      if (typeof r.floor === 'number' && Number.isFinite(r.floor)) {
        customFloors.set(r.area_id, Math.round(r.floor));
      }
    }
    const groups = new Map<number, { label: string; items: AreaSummary[] }>();
    for (const area of this.areas) {
      const haArea = this.hass?.areas?.[area.area_id];
      const haFloor = haArea?.floor_id ? this.hass?.floors?.[haArea.floor_id] : undefined;
      const level = customFloors.get(area.area_id)
        ?? inferFloorLevel(area.area_name, area.area_id, typeof haFloor?.level === 'number' ? haFloor.level : undefined);
      const label = formatFloorLabel(level, haFloor?.name && haFloor.level === level ? haFloor.name : undefined);
      const g = groups.get(level) || { label, items: [] };
      g.items.push(area);
      groups.set(level, g);
    }
    if (groups.size <= 1) {
      return this.areas.map((a) => this._renderAreaItem(a));
    }
    // Sort main floor first (1F -> 2F -> ... -> B1), or descending top-to-bottom architectural order
    const ordered = Array.from(groups.entries()).sort((a, b) => b[0] - a[0]);
    return ordered.map(([, group]) => html`
      <div class="nav-label" style="padding:8px 8px 3px;font-size:10px;opacity:0.78;">${group.label}</div>
      ${group.items.map((a) => this._renderAreaItem(a))}
    `);
  }

  private _emitView(view: string): void {
    this.dispatchEvent(new CustomEvent('hdp-nav', {
      detail: { view },
      bubbles: true,
      composed: true,
    }));
  }

  private _emitArea(areaId: string): void {
    this.dispatchEvent(new CustomEvent('hdp-open-area', {
      detail: { areaId },
      bubbles: true,
      composed: true,
    }));
  }

  private _emitTheme(mode: 'auto' | 'dark' | 'light'): void {
    this.dispatchEvent(new CustomEvent('hdp-theme-mode', {
      detail: { mode },
      bubbles: true,
      composed: true,
    }));
  }

  private _emitFullscreen(): void {
    this.dispatchEvent(new CustomEvent('hdp-toggle-fullscreen', {
      bubbles: true,
      composed: true,
    }));
  }

  private _toggleCollapse(): void {
    this._collapsed = !this._collapsed;
    if (this._collapsed) this.setAttribute('data-collapsed', 'true');
    else this.removeAttribute('data-collapsed');
    try { localStorage.setItem('hdp_v6_sidebar_collapsed', String(this._collapsed)); } catch { /* ignore */ }
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this._collapsed) this.setAttribute('data-collapsed', 'true');
  }

  override render() {
    const name = this.config?.hdp_config?.dashboard?.name || this.config?.title || '我的家';
    const rawAvatar = safeImageUrl(this.config?.hdp_config?.dashboard?.avatar_url);
    if (rawAvatar !== this._lastAvatarUrl) {
      this._lastAvatarUrl = rawAvatar;
      this._avatarFailed = false;
    }

    return html`
      <aside class="aside" aria-label="主导航">
        <div
          class="brand"
          title="${this.fullscreen ? '双击或点击按钮退出全屏' : '双击此处或点击按钮切换全屏'}"
          @dblclick=${this._emitFullscreen}
        >
          <div class="avatar">
            ${rawAvatar && !this._avatarFailed
              ? html`<img src="${rawAvatar}" alt="${name}" @error=${() => { this._avatarFailed = true; }} />`
              : html`<span>${getInitials(name)}</span>`}
          </div>
          <div class="brand-meta">
            <span class="brand-name">${name}</span>
            <span class="brand-sub">${this.fullscreen ? '全屏模式 · 双击退出' : '智能家居 · 双击全屏'}</span>
          </div>
          <button
            type="button"
            class="collapse-btn"
            aria-label="${this._collapsed ? '展开侧边栏' : '折叠侧边栏'}"
            title="${this._collapsed ? '展开侧边栏' : '折叠侧边栏'}"
            @click=${(ev: Event) => { ev.stopPropagation(); this._toggleCollapse(); }}
          >${this._collapsed ? '»' : '«'}</button>
          <button
            type="button"
            class="fs-btn"
            data-active="${this.fullscreen ? 'true' : 'false'}"
            aria-label="${this.fullscreen ? '退出全屏' : '切换全屏'}"
            title="${this.fullscreen ? '退出全屏 (Esc)' : '切换全屏仪表盘'}"
            @click=${(ev: Event) => { ev.stopPropagation(); this._emitFullscreen(); }}
          >
            <span class="icon-svg" style="width:15px;height:15px;">
              ${this.fullscreen
                ? html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>`
                : html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>`}
            </span>
          </button>
        </div>

        <nav class="nav-group">
          <button type="button" class="nav-item" data-active="${this.activeView === 'home' ? 'true' : 'false'}" @click=${() => this._emitView('home')}>
            <span class="nav-left">
              <span class="icon-svg" style="width:17px;height:17px;">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>
              </span>
              <span>首页</span>
            </span>
          </button>
          <button type="button" class="nav-item" data-active="${this.activeView === 'devices' ? 'true' : 'false'}" @click=${() => this._emitView('devices')}>
            <span class="nav-left">
              <span class="icon-svg" style="width:17px;height:17px;">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
              </span>
              <span>设备</span>
            </span>
          </button>
          <button type="button" class="nav-item" data-active="${this.activeView === 'blueprints' && !this.activeBlueprintId ? 'true' : 'false'}" @click=${() => this._emitView('blueprints')}>
            <span class="nav-left">
              <span class="icon-svg" style="width:17px;height:17px;">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
              </span>
              <span>蓝图${this.blueprints.length ? ` (${this.blueprints.length})` : ''}</span>
            </span>
          </button>
          ${canEditDashboard(this.hass, this.config) ? html`
            <button
              type="button"
              class="nav-item"
              @click=${() => this.dispatchEvent(new CustomEvent('hdp-open-studio', { bubbles: true, composed: true }))}
            >
              <span class="nav-left">
                <span class="icon-svg" style="width:17px;height:17px;color:var(--hdp-primary);">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/></svg>
                </span>
                <span>AI 卡片工坊</span>
              </span>
            </button>
          ` : null}
          ${shouldShowSettings(this.hass, this.config) ? html`
            <button
              type="button"
              class="nav-item"
              @click=${() => this.dispatchEvent(new CustomEvent('hdp-open-settings', { bubbles: true, composed: true }))}
            >
              <span class="nav-left">
                <span class="icon-svg" style="width:17px;height:17px;">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
                </span>
                <span>设置</span>
              </span>
            </button>
          ` : null}
        </nav>

        ${this.blueprints.length > 0
          ? html`
              <div class="nav-label">蓝图页面 (${this.blueprints.length})</div>
              <div style="display:grid;gap:2px;">
                ${this.blueprints.map((bp) => html`
                  <button
                    type="button"
                    class="nav-item"
                    data-active="${this.activeView === 'blueprints' && this.activeBlueprintId === bp.id ? 'true' : 'false'}"
                    @click=${() => this.dispatchEvent(new CustomEvent('hdp-open-blueprint', { detail: { pageId: bp.id }, bubbles: true, composed: true }))}
                  >
                    <span class="nav-left"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${bp.name}</span></span>
                  </button>
                `)}
              </div>
            `
          : null}

        <div class="nav-label">区域 (${this.areas.length})</div>
        <div class="areas-scroll">
          ${this._renderAreaGroups()}
        </div>

        <div class="footer">
          <div class="theme-seg" role="group" aria-label="外观模式">
            <button type="button" class="theme-btn" data-active="${this.themeMode === 'light' ? 'true' : 'false'}" @click=${() => this._emitTheme('light')}>浅色</button>
            <button type="button" class="theme-btn" data-active="${this.themeMode === 'dark' ? 'true' : 'false'}" @click=${() => this._emitTheme('dark')}>深色</button>
            <button type="button" class="theme-btn" data-active="${this.themeMode === 'auto' ? 'true' : 'false'}" @click=${() => this._emitTheme('auto')}>自动</button>
          </div>
        </div>
      </aside>

      <nav class="mobile-bar" aria-label="底部导航">
        <button type="button" class="m-btn" data-active="${this.activeView === 'home' ? 'true' : 'false'}" @click=${() => this._emitView('home')}>首页</button>
        <button type="button" class="m-btn" data-active="${this.activeView === 'area' ? 'true' : 'false'}" @click=${() => { this._mobileAreasOpen = true; }}>区域</button>
        <button type="button" class="m-btn" data-active="${this.activeView === 'devices' ? 'true' : 'false'}" @click=${() => this._emitView('devices')}>设备</button>
        <button type="button" class="m-btn" data-active="${this.activeView === 'blueprints' ? 'true' : 'false'}" @click=${() => this._emitView('blueprints')}>蓝图</button>
        ${shouldShowSettings(this.hass, this.config) ? html`<button type="button" class="m-btn" @click=${() => this.dispatchEvent(new CustomEvent('hdp-open-settings', { bubbles: true, composed: true }))}>设置</button>` : null}
      </nav>

      ${this._mobileAreasOpen
        ? html`
            <div class="m-areas-mask" @click=${(e: Event) => { if (e.target === e.currentTarget) this._mobileAreasOpen = false; }}>
              <div class="m-areas-sheet" role="dialog" aria-label="选择区域">
                <div class="m-areas-head">
                  <span>选择区域 (${this.areas.length})</span>
                  <button type="button" class="collapse-btn" aria-label="关闭" @click=${() => { this._mobileAreasOpen = false; }}>×</button>
                </div>
                <div class="m-areas-grid">
                  ${this.areas.map((a) => html`
                    <button
                      type="button"
                      class="nav-item"
                      data-active="${this.activeAreaId === a.area_id ? 'true' : 'false'}"
                      @click=${() => {
                        this._mobileAreasOpen = false;
                        this._emitArea(a.area_id);
                      }}
                    >
                      <span class="area-name">${a.area_name}</span>
                      ${a.temp ? html`<span class="temp tabular">${a.temp}</span>` : null}
                    </button>
                  `)}
                </div>
              </div>
            </div>
          `
        : null}
    `;
  }
}

if (!customElements.get('hdp-sidebar')) {
  customElements.define('hdp-sidebar', HdpSidebar);
}
