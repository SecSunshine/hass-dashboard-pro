import { canEditDashboard, shouldShowSettings } from '../../utils/permissions';
import { getCardSlot, renderCustomSlotHTML } from '../../utils/card-slots';
import { areaSlot, deviceList, ordered, orderTiles, tileSlot } from '../utils/legacy-slots';
import { resolveEntityAreaId } from '../../utils/dashboard-model';
import { repeat } from 'lit/directives/repeat.js';
import { LitElement, css, html } from 'lit';
import type { AreaSummary, Hass, StrategyConfig } from '../../types';
import {
  buildAreaEntityMapFromModel,
  buildAreaSummaries,
  collectVisibleEntities,
  getConfiguredAreaOrder,
  getConfiguredHiddenAreas,
  getDashboardFilters,
  type DashboardEntity,
} from '../../utils/dashboard-model';
import { getFavorites, getPersons, resolveWeatherId } from '../../utils/home-data';
import { getEffectiveStrategyConfig } from '../../utils/effective-config';
import { getDomainLabel } from '../../utils/i18n';
import { isIndicatorLightEntity } from '../../utils/light-filters';
import { buildThemeInlineVars, hdpSharedStyles, resolveCardSkin, resolveThemeMode } from '../styles/tokens';
import {
  extractHtmlProCardContent,
  isWideAiCard,
  safeImageUrl,
  type HassWithServices,
} from '../utils/card-helpers';
import './hdp-sidebar';
import './hdp-welcome-card';
import './hdp-weather-card';
import './hdp-status-pills';
import './hdp-env-card';
import './hdp-power-card';
import './hdp-summary-card';
import './hdp-entity-tile';
import './hdp-scene3d-card';
import './hdp-ai-card';
import './hdp-ai-studio';
import './hdp-ha-card-slot';
import './hdp-blueprints-view';
import './hdp-settings-sheet';
import type { AiStudioInitialCard } from './hdp-ai-studio';
import { canvasStyles, type Panel } from './hdp-layout-canvas';
import { saveLayout, type LayoutEdit, pendingStatus, restorePending, retryPending, syncScope, normalizeHomeSectionOrder, saveScene3DConfig, type AiCardSpanMode } from '../utils/persistence';

const AREA_BATCH = 60;
const DRAWER_BATCH = 120;

type DrawerState =
  | { kind: 'domain'; domain: string; label: string }
  | { kind: 'area'; areaId: string; label: string }
  | null;

const THEME_OVERRIDE_KEY = 'hdp_v6_theme_mode';
const DEVICE_BATCH = 48;

export class HdpV6App extends LitElement {
  static properties = {
    hass: { attribute: false },
    config: { attribute: false },
    _view: { state: true },
    _activeAreaId: { state: true },
    _activeBlueprintId: { state: true },
    _areaLimits: { state: true },
    _drawerLimit: { state: true },
    _areaSearch: { state: true },
    _areaStatus: { state: true },
    _drawer: { state: true },
    _drawerSearch: { state: true },
    _drawerActiveOnly: { state: true },
    _deviceSearch: { state: true },
    _deviceDomain: { state: true },
    _deviceArea: { state: true },
    _deviceStatus: { state: true },
    _deviceLimit: { state: true },
    _themeOverride: { state: true },
    _studioOpen: { state: true },
    _studioInitial: { state: true },
    _settingsOpen: { state: true },
    _fullscreen: { state: true },
    _configOverride: { state: true },
  };

  hass?: Hass;
  config?: StrategyConfig;

  private _view: 'home' | 'devices' | 'area' | 'blueprints' = 'home';
  private _activeAreaId = '';
  private _activeBlueprintId = '';
  private _areaLimits: Record<string, number> = {};
  private _drawerLimit = DRAWER_BATCH;
  private _areaSearch = '';
  private _areaStatus: 'all' | 'active' | 'unavailable' = 'all';
  private _drawer: DrawerState = null;
  private _drawerSearch = '';
  private _drawerActiveOnly = false;
  private _deviceSearch = '';
  private _deviceDomain = 'all';
  private _deviceArea = 'all';
  private _deviceStatus: 'all' | 'active' | 'unavailable' = 'all';
  private _deviceLimit = DEVICE_BATCH;
  private _themeOverride: 'auto' | 'dark' | 'light' = 'auto';
  private _studioOpen = false;
  private _studioInitial: AiStudioInitialCard | null = null;
  private _settingsOpen = false;
  private _fullscreen = false;
  private _configOverride: StrategyConfig | null = null;

  constructor() {
    super();
    try {
      const saved = localStorage.getItem(THEME_OVERRIDE_KEY);
      if (saved === 'dark' || saved === 'light' || saved === 'auto') {
        this._themeOverride = saved;
      }
    } catch { /* ignore */ }
  }

  static styles = [
    hdpSharedStyles,
    canvasStyles,
    css`
      :host {
        display: block;
        width: 100%;
        min-height: 100vh;
      }

      .app {
        position: relative;
        min-height: calc(100vh - 56px);
        width: 100%;
        background: var(--hdp-bg);
        color: var(--hdp-text);
        overflow-x: clip;
      }

      .app.is-fullscreen {
        position: fixed;
        inset: 0;
        z-index: 9999;
        width: 100vw;
        height: 100vh;
        min-height: 100vh;
        overflow-y: auto;
        overflow-x: hidden;
      }

      .fs-exit-pill {
        position: fixed;
        right: 18px;
        bottom: 18px;
        z-index: 10000;
        appearance: none;
        border: 1px solid var(--hdp-border-strong);
        background: var(--hdp-surface-card-strong);
        color: var(--hdp-text);
        font: inherit;
        font-size: 12px;
        font-weight: 600;
        padding: 7px 14px;
        border-radius: 999px;
        cursor: pointer;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.32);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        opacity: 0.72;
        transition: opacity 0.16s ease, transform 0.16s ease;
      }
      .fs-exit-pill:hover {
        opacity: 1;
        transform: translateY(-1px);
      }

      .backdrop-img {
        position: fixed;
        inset: 0;
        background-size: cover;
        background-position: center;
        z-index: 0;
        pointer-events: none;
      }

      .backdrop-scrim {
        position: fixed;
        inset: 0;
        z-index: 1;
        pointer-events: none;
        background:
          radial-gradient(900px 600px at 14% 8%, color-mix(in srgb, var(--hdp-primary) 18%, transparent), transparent 62%),
          radial-gradient(800px 560px at 88% 14%, color-mix(in srgb, var(--hdp-violet) 16%, transparent), transparent 60%),
          var(--hdp-scrim);
        backdrop-filter: blur(var(--hdp-bg-blur, 28px)) saturate(140%);
        -webkit-backdrop-filter: blur(var(--hdp-bg-blur, 28px)) saturate(140%);
      }

      .shell {
        position: relative;
        z-index: 2;
        width: 100%;
        max-width: none;
        margin: 0;
        padding: 0;
        min-height: calc(100vh - 56px);
        display: flex;
        align-items: stretch;
        gap: 0;
      }

      .app.is-fullscreen .shell {
        min-height: 100vh;
      }

      .main {
        flex: 1 1 auto;
        min-width: 0;
        padding: 20px 24px 48px;
        display: flex;
        flex-direction: column;
        gap: var(--hdp-gap, 16px);
      }

      .weather-row {
        position: relative;
        display: grid;
        gap: var(--hdp-gap, 14px);
        grid-template-columns: minmax(0, 1fr);
      }
      .bento .weather-row > .span-12 { grid-column: auto; min-width: 0; }
      .weather-row > hdp-weather-card { min-width: 0; }
      .weather-row[data-layout="floating"] > hdp-weather-card { order: -1; }
      @container (width > 920px) {
        .weather-row[data-layout="card"] { grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); }
        .weather-row[data-layout="floating"] > hdp-weather-card {
          position: absolute;
          left: 16px;
          bottom: 74px;
          z-index: 5;
          width: 190px;
        }
      }

      .main-inner {
        container-type: inline-size;
        width: 100%;
        max-width: 1640px;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        gap: var(--hdp-gap, 16px);
      }

      .bento {
        display: grid;
        grid-template-columns: repeat(12, minmax(0, 1fr));
        gap: var(--hdp-gap, 14px);
        align-items: stretch;
      }

      .slot-bg-wrap {
        position: relative;
        border-radius: calc(var(--hdp-radius, 20px) + 2px);
        overflow: hidden;
        height: 100%;
      }
      .slot-bg-layer {
        position: absolute;
        inset: 0;
        background-size: cover;
        background-position: center;
        pointer-events: none;
        z-index: 0;
      }
      .slot-bg-layer::after {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(155deg, rgba(10, 14, 24, 0.56), rgba(10, 14, 24, 0.78));
      }
      .slot-bg-wrap[data-theme="light"] .slot-bg-layer::after {
        background: linear-gradient(155deg, rgba(255, 255, 255, 0.74), rgba(244, 247, 252, 0.88));
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
      }
      .slot-bg-content {
        position: relative;
        z-index: 1;
        height: 100%;
        --hdp-surface-card: rgba(15, 20, 32, 0.42);
        --hdp-surface-tile: rgba(255, 255, 255, 0.10);
        --hdp-surface-tile-hover: rgba(255, 255, 255, 0.16);
        --hdp-border: rgba(255, 255, 255, 0.16);
        --hdp-border-strong: rgba(255, 255, 255, 0.28);
        --hdp-text: #F8FAFC;
        --hdp-text-secondary: rgba(241, 245, 249, 0.86);
        --hdp-text-muted: rgba(226, 232, 240, 0.78);
        --hdp-track: rgba(255, 255, 255, 0.16);
        color: #F8FAFC;
      }
      .slot-bg-wrap[data-theme="light"] .slot-bg-content {
        --hdp-surface-card: rgba(255, 255, 255, 0.52);
        --hdp-surface-tile: rgba(255, 255, 255, 0.62);
        --hdp-surface-tile-hover: rgba(255, 255, 255, 0.84);
        --hdp-border: rgba(15, 23, 42, 0.08);
        --hdp-border-strong: rgba(15, 23, 42, 0.14);
        --hdp-text: #0F172A;
        --hdp-text-secondary: rgba(15, 23, 42, 0.72);
        --hdp-text-muted: rgba(71, 85, 105, 0.80);
        --hdp-track: rgba(15, 23, 42, 0.09);
        color: #0F172A;
      }

      .people-row {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
      }
      .person-pill {
        display: inline-flex;
        align-items: center;
        gap: 9px;
        padding: 7px 13px 7px 8px;
        border-radius: 999px;
        background: var(--hdp-surface-card);
        border: 1px solid var(--hdp-border);
        box-shadow: var(--hdp-shadow-card);
        font-size: 12.5px;
        font-weight: 600;
        color: var(--hdp-text);
      }
      .person-avatar {
        width: 26px;
        height: 26px;
        border-radius: 999px;
        background: color-mix(in srgb, var(--hdp-primary) 30%, transparent);
        color: #FFFFFF;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 11px;
        overflow: hidden;
      }
      .person-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .person-dot {
        width: 7px;
        height: 7px;
        border-radius: 999px;
        background: var(--hdp-text-muted);
      }
      .person-pill[data-home="true"] .person-dot {
        background: var(--hdp-emerald);
        box-shadow: 0 0 8px var(--hdp-emerald);
      }

      .span-12 { grid-column: span 12; min-width: 0; }
      .span-6 { grid-column: span 6; min-width: 0; }

      .section-block {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .section-heading {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 0 2px;
      }

      .section-heading h2 {
        margin: 0;
        font-size: 13.5px;
        font-weight: 650;
        color: var(--hdp-text-secondary);
        letter-spacing: 0.01em;
      }

      .section-heading .hint {
        font-size: 11.5px;
        color: var(--hdp-text-muted);
      }

      .tile-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr));
        gap: 12px;
      }

      /* ── Devices View ── */
      .toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
        padding: 14px 16px;
      }

      .search-input {
        flex: 1 1 220px;
        min-width: 180px;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text);
        border-radius: 12px;
        padding: 9px 13px;
        font: inherit;
        font-size: 13px;
        outline: none;
        transition: border-color 0.16s ease;
      }
      .search-input:focus {
        border-color: var(--hdp-primary);
      }

      .chip-row {
        display: flex;
        flex-wrap: wrap;
        gap: 7px;
      }

      .chip {
        appearance: none;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text-secondary);
        font: inherit;
        font-size: 12px;
        font-weight: 600;
        border-radius: 999px;
        padding: 6px 12px;
        cursor: pointer;
        transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease;
      }
      .chip[data-active="true"] {
        background: var(--hdp-primary);
        border-color: var(--hdp-primary);
        color: #FFFFFF;
      }

      .load-more {
        appearance: none;
        align-self: center;
        margin-top: 6px;
        padding: 10px 22px;
        border-radius: 999px;
        border: 1px solid var(--hdp-border-strong);
        background: var(--hdp-surface-card);
        color: var(--hdp-text);
        font: inherit;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
      }

      /* ── Slide-over Quick Control Drawer ── */
      .drawer-mask {
        position: fixed;
        inset: 0;
        z-index: 50;
        background: rgba(5, 8, 16, 0.45);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        display: flex;
        justify-content: flex-end;
      }

      .drawer {
        width: min(520px, 100%);
        height: 100%;
        background: var(--hdp-surface-card-strong);
        border-left: 1px solid var(--hdp-border-strong);
        box-shadow: -20px 0 60px rgba(0, 0, 0, 0.36);
        backdrop-filter: blur(26px) saturate(160%);
        -webkit-backdrop-filter: blur(26px) saturate(160%);
        padding: 20px;
        display: flex;
        flex-direction: column;
        gap: 14px;
        animation: slideIn 0.24s var(--hdp-ease);
      }

      @keyframes slideIn {
        from { transform: translateX(32px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }

      .drawer-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }

      .drawer-title {
        margin: 0;
        font-size: 18px;
        font-weight: 700;
        color: var(--hdp-text);
      }

      .drawer-sub {
        font-size: 12px;
        color: var(--hdp-text-muted);
      }

      .drawer-actions {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .icon-close {
        appearance: none;
        width: 34px;
        height: 34px;
        border-radius: 999px;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text);
        font-size: 18px;
        line-height: 1;
        cursor: pointer;
      }

      .drawer-controls {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }

      .drawer-scroll {
        flex: 1 1 auto;
        min-height: 0;
        overflow-y: auto;
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 215px), 1fr));
        gap: 10px;
        align-content: start;
        padding-right: 4px;
      }

      .ai-wrap {
        position: relative;
      }

      .ai-edit-btn {
        position: absolute;
        top: 12px;
        right: 12px;
        z-index: 4;
        appearance: none;
        border: 1px solid var(--hdp-border-strong);
        background: var(--hdp-surface-card-strong);
        color: var(--hdp-text);
        font: inherit;
        font-size: 11.5px;
        font-weight: 650;
        padding: 5px 11px;
        border-radius: 999px;
        cursor: pointer;
        opacity: 0.78;
        backdrop-filter: blur(12px);
        transition: opacity 0.16s ease, transform 0.16s var(--hdp-ease), border-color 0.16s ease;
      }

      .ai-wrap:hover .ai-edit-btn,
      .ai-edit-btn:focus-visible {
        opacity: 1;
        border-color: var(--hdp-primary);
        transform: translateY(-1px);
      }

      .new-ai-btn {
        appearance: none;
        border: 1px solid color-mix(in srgb, var(--hdp-primary) 42%, transparent);
        background: color-mix(in srgb, var(--hdp-primary) 16%, transparent);
        color: var(--hdp-text);
        font: inherit;
        font-size: 12px;
        font-weight: 650;
        padding: 6px 12px;
        border-radius: 999px;
        cursor: pointer;
      }
      .new-ai-btn:hover {
        background: var(--hdp-primary);
        color: #FFFFFF;
      }

      @media (max-width: 1120px) {
        .span-6 { grid-column: span 12; }
      }

      @media (max-width: 980px) {
        .shell {
          flex-direction: column;
          padding: 0;
        }
        .main {
          padding: 12px 12px 92px;
        }
        .drawer-mask {
          align-items: flex-end;
        }
        .drawer {
          width: 100%;
          height: min(82vh, 680px);
          border-left: none;
          border-top: 1px solid var(--hdp-border-strong);
          border-radius: 24px 24px 0 0;
        }
      }
    `,
  ];

  private _boundKeyDown = (ev: KeyboardEvent) => {
    if (ev.key !== 'Escape' || ev.composedPath().some(el => el instanceof HTMLDialogElement)) return;
    if (this._studioOpen) {
      this._studioOpen = false;
      ev.stopPropagation();
    } else if (this._settingsOpen) {
      this._settingsOpen = false;
      ev.stopPropagation();
    } else if (this._drawer) {
      this._drawer = null;
      ev.stopPropagation();
    } else if (this._fullscreen) {
      this._exitFullscreen();
      ev.stopPropagation();
    }
  };

  private _boundFullscreenChange = () => {
    if (!document.fullscreenElement && this._fullscreen && this._enteredNativeFullscreen) {
      this._enteredNativeFullscreen = false;
      this._fullscreen = false;
    }
  };

  private _enteredNativeFullscreen = false;

  private _toggleFullscreen(): void {
    if (this._fullscreen) {
      this._exitFullscreen();
      return;
    }
    this._fullscreen = true;
    try {
      const target = document.documentElement;
      if (typeof target?.requestFullscreen === 'function' && !document.fullscreenElement) {
        const res = target.requestFullscreen();
        if (res && typeof res.then === 'function') {
          res.then(() => {
            this._enteredNativeFullscreen = true;
          }).catch(() => {
            this._enteredNativeFullscreen = false;
          });
        }
      }
    } catch {
      this._enteredNativeFullscreen = false;
    }
  }

  private _exitFullscreen(): void {
    this._fullscreen = false;
    this._enteredNativeFullscreen = false;
    try {
      if (document.fullscreenElement && typeof document.exitFullscreen === 'function') {
        const res = document.exitFullscreen();
        if (res && typeof res.catch === 'function') res.catch(() => {});
      }
    } catch { /* ignore */ }
  }

  private _scope = '';
  private _syncing = false;
  private _hadConnection = false;
  private _retryTimer?: ReturnType<typeof setTimeout>;
  private _retryDelay = 5000;

  override updated(): void {
    if (!pendingStatus(this.hass) || !this.isConnected) {
      clearTimeout(this._retryTimer);
      this._retryTimer = undefined;
      this._retryDelay = 5000;
    } else if (!this._retryTimer && !this._syncing && this._hadConnection) {
      this._retryTimer = setTimeout(() => {
        this._retryTimer = undefined;
        this._retryDelay = Math.min(120000, this._retryDelay * 2);
        void this._retryDraft();
      }, this._retryDelay);
    }
  }

  private _retryDraft = async () => {
    const scope = this._scope;
    if (!this.isConnected || !this.config || !this.hass || this._syncing || !pendingStatus(this.hass)) return;
    this._syncing = true;
    this.requestUpdate();
    try {
      if (await retryPending(this.hass, this.config) && scope === this._scope) {
        this._configOverride = restorePending(this.hass, this.config);
      }
    } finally {
      this._syncing = false;
      this.requestUpdate();
    }
  };

  override connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener('online', this._retryDraft);
    if (this.hasUpdated) void this._retryDraft();
    window.addEventListener('keydown', this._boundKeyDown);
    document.addEventListener('fullscreenchange', this._boundFullscreenChange);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this._retryTimer);
    this._retryTimer = undefined;
    window.removeEventListener('online', this._retryDraft);
    window.removeEventListener('keydown', this._boundKeyDown);
    document.removeEventListener('fullscreenchange', this._boundFullscreenChange);
  }

  setConfig(config: StrategyConfig): void {
    this.config = config;
  }

  getCardSize(): number {
    return 12;
  }

  private _getEffectiveConfig(): StrategyConfig {
    const base = this._configOverride || this.config || { type: 'custom:hass-dashboard-pro' };
    return this._configOverride || getEffectiveStrategyConfig(base);
  }

  private _canEdit(): boolean {
    return canEditDashboard(this.hass, this._getEffectiveConfig());
  }

  private _canConfigure(): boolean {
    return shouldShowSettings(this.hass, this._getEffectiveConfig());
  }

  override willUpdate(changed: Map<PropertyKey, unknown>): void {
    const scope = syncScope(this.hass);
    const connected = !!(this.hass as { callWS?: unknown } | undefined)?.callWS
      && (this.hass as { connected?: boolean } | undefined)?.connected !== false;
    if (changed.has('config') || this._scope !== scope || (connected && !this._hadConnection)) {
      if (this._scope !== scope) {
        clearTimeout(this._retryTimer);
        this._retryTimer = undefined;
        this._retryDelay = 5000;
      }
      this._scope = scope;
      this._configOverride = null;
      if (this.config && scope) {
        const draft = restorePending(this.hass, this.config);
        if (draft !== this.config) this._configOverride = draft;
        if (connected && pendingStatus(this.hass)) void this._retryDraft();
      }
    }
    this._hadConnection = connected;
    if (this._settingsOpen && !this._canConfigure()) this._settingsOpen = false;
    if (this._studioOpen && !this._canEdit()) {
      this._studioOpen = false;
      this._studioInitial = null;
    }
  }

  private _openStudio(initial: AiStudioInitialCard | null = null): void {
    if (!this._canEdit()) return;
    this._studioInitial = initial || { tab: 'prompt' };
    this._studioOpen = true;
  }

  private _setThemeMode(mode: 'auto' | 'dark' | 'light'): void {
    this._themeOverride = mode;
    try { localStorage.setItem(THEME_OVERRIDE_KEY, mode); } catch { /* ignore */ }
  }

  private _openDomain(domain: string, label: string): void {
    this._drawer = { kind: 'domain', domain, label };
    this._drawerLimit = DRAWER_BATCH;
    this._drawerSearch = '';
    this._drawerActiveOnly = false;
  }

  private _openArea(areaId: string, _areas: AreaSummary[]): void {
    this._drawer = null;
    this._activeAreaId = areaId;
    this._areaLimits = {};
    this._areaSearch = '';
    this._areaStatus = 'all';
    this._view = 'area';
  }

  private _closeDrawer(): void {
    this._drawer = null;
  }

  private _turnOffDrawerEntities(entities: DashboardEntity[]): void {
    const h = this.hass as HassWithServices | undefined;
    if (!h?.callService) return;
    for (const e of entities) {
      if (!e.active) continue;
      if (e.domain === 'light' || e.domain === 'switch' || e.domain === 'fan' || e.domain === 'input_boolean') {
        h.callService(e.domain, 'turn_off', { entity_id: e.entity_id });
      }
    }
  }

  private _renderTile(config: StrategyConfig, entity: { entity_id: string; domain: string; name: string }, areaName = '') {
    const id = entity.entity_id;
    const slot = tileSlot(config, entity);
    const state = this.hass?.states[id];
    if (!state || slot?.enabled === false) return null;
    if (typeof slot?.yaml === 'string' && state.attributes?.mode !== 'password') {
      const area = this.hass?.areas?.[resolveEntityAreaId(this.hass!, id) || '']?.name;
      const override = renderCustomSlotHTML('entity.' + id, slot, {
        entity: id, name: entity.name, domain: entity.domain, state: state.state, area,
      });
      if (override.html) return html`<hdp-ai-card .hass=${this.hass} .htmlContent=${override.html}></hdp-ai-card>`;
    }
    return html`<hdp-entity-tile .templates=${config.hdp_config?.devices?.card_templates}
      .hass=${this.hass} .entityId=${id} .areaName=${areaName}></hdp-entity-tile>`;
  }

  private _canvas(view: string, panels: Panel[], config: StrategyConfig) {
    return html`<hdp-layout-canvas .config=${config} .view=${view} .panels=${panels}
      .editable=${canEditDashboard(this.hass, config)}
      .saveLayout=${async (edit: LayoutEdit) => {
        const scope = this._scope;
        const result = await saveLayout(this.hass, this._getEffectiveConfig(), edit);
        if (scope === this._scope && this._canEdit()) this._configOverride = result.nextConfig;
      }}></hdp-layout-canvas>`;
  }

  private _getCustomCards(effectiveConfig: StrategyConfig, prefix = 'home.custom.'): Array<{
    id: string;
    kind: 'ai' | 'ha';
    title: string;
    html: string;
    yaml: string;
    wide: boolean;
    spanMode: AiCardSpanMode;
  }> {
    const slots = effectiveConfig.hdp_config?.cards?.slots || {};
    const items: Array<{
      id: string;
      kind: 'ai' | 'ha';
      title: string;
      html: string;
      yaml: string;
      wide: boolean;
      spanMode: AiCardSpanMode;
    }> = [];
    for (const [id, slot] of Object.entries(slots)) {
      if (!id.startsWith(prefix)) continue;
      if (!slot || typeof slot !== 'object' || slot.enabled === false) continue;
      const yaml = typeof (slot as any).yaml === 'string' ? (slot as any).yaml.trim() : '';
      if (!yaml) continue;
      const parsed = extractHtmlProCardContent(yaml);
      const savedSpan = (slot as any).v6_span as AiCardSpanMode | undefined;
      const spanMode: AiCardSpanMode = savedSpan === 'full' || savedSpan === 'half' ? savedSpan : 'auto';
      if (parsed.isHtmlProCard) {
        if (!parsed.html) continue;
        const wide = spanMode === 'full' ? true : spanMode === 'half' ? false : isWideAiCard(parsed.html);
        items.push({
          id,
          kind: 'ai',
          title: typeof (slot as any).title === 'string' ? (slot as any).title : '',
          html: parsed.html,
          yaml,
          wide,
          spanMode,
        });
      } else if (parsed.cardType) {
        items.push({
          id,
          kind: 'ha',
          title: typeof (slot as any).title === 'string' ? (slot as any).title : '',
          html: '',
          yaml,
          wide: spanMode === 'full' ? true : spanMode === 'half' ? false : false,
          spanMode,
        });
      }
    }
    return ordered(items, card => slots[card.id].order, card => card.id);
  }

  private _wrapWithCardBg(slotKey: string, effectiveConfig: StrategyConfig, mode: 'dark' | 'light', content: unknown) {
    const raw = (effectiveConfig.hdp_config?.cards?.slots?.[slotKey] as { background_image_url?: string } | undefined)?.background_image_url;
    const bgUrl = safeImageUrl(raw);
    if (!bgUrl) return content;
    return html`
      <div class="slot-bg-wrap" data-theme="${mode}">
        <div class="slot-bg-layer" style="background-image:url('${bgUrl}');"></div>
        <div class="slot-bg-content">${content}</div>
      </div>
    `;
  }

  private _renderHomeSection(
    id: string,
    spanClass: 'span-12' | 'span-6',
    effectiveConfig: StrategyConfig,
    mode: 'dark' | 'light',
    areas: AreaSummary[],
    favorites: ReturnType<typeof getFavorites>,
    customCards: ReturnType<HdpV6App['_getCustomCards']>,
  ) {
    const activeDomain = this._drawer?.kind === 'domain' ? this._drawer.domain : '';
    switch (id) {
      case 'welcome':
        return html`<div class="span-12">${this._wrapWithCardBg('home.welcome', effectiveConfig, mode, html`<hdp-welcome-card .hass=${this.hass} .config=${effectiveConfig} .themeMode=${mode}></hdp-welcome-card>`)}</div>`;
      case 'people': {
        const persons = this.hass ? getPersons(this.hass, effectiveConfig.hdp_config?.people?.hidden_persons || []) : [];
        if (!persons.length) return null;
        return html`
          <div class="span-12 people-row">
            ${persons.map((p) => {
              const pic = safeImageUrl(p.picture);
              return html`
                <div class="person-pill" data-home="${p.is_home ? 'true' : 'false'}">
                  <span class="person-avatar">${pic ? html`<img src="${pic}" alt="${p.name}" />` : p.name.slice(0, 1)}</span>
                  <span>${p.name}</span>
                  <span class="person-dot"></span>
                  <span style="font-size:11px;color:var(--hdp-text-muted);">${p.display}</span>
                </div>
              `;
            })}
          </div>
        `;
      }
      case 'status_badges':
        return html`
          <div class="span-12">
            <hdp-status-pills
              .hass=${this.hass}
              .config=${effectiveConfig}
              .activeDomain=${activeDomain}
              @hdp-open-domain=${(e: CustomEvent) => this._openDomain(e.detail.domain, e.detail.label)}
            ></hdp-status-pills>
          </div>
        `;
      case 'environment':
        return html`<div class="span-12">${this._wrapWithCardBg('home.environment', effectiveConfig, mode, html`<hdp-env-card .hass=${this.hass} .config=${effectiveConfig}></hdp-env-card>`)}</div>`;
      case 'power_usage':
        return html`
          <div class="${spanClass}">
            ${this._wrapWithCardBg('home.power_usage', effectiveConfig, mode, html`
              <hdp-power-card
                .hass=${this.hass}
                .config=${effectiveConfig}
                @hdp-open-area=${(e: CustomEvent) => this._openArea(e.detail.areaId, areas)}
              ></hdp-power-card>
            `)}
          </div>
        `;
      case 'summary':
        return html`
          <div class="${spanClass}">
            ${this._wrapWithCardBg('home.summary', effectiveConfig, mode, html`
              <hdp-summary-card
                .hass=${this.hass}
                .config=${effectiveConfig}
                @hdp-summary-click=${(e: CustomEvent) => {
                  const target = e.detail?.target;
                  if (target === 'devices' || target === 'active') {
                    this._view = 'devices';
                    this._deviceDomain = 'all';
                    this._deviceSearch = '';
                  } else if (target === 'automations') {
                    this._view = 'devices';
                    this._deviceDomain = 'automation';
                  } else if (target === 'updates') {
                    this._view = 'devices';
                    this._deviceDomain = 'update';
                  }
                }}
              ></hdp-summary-card>
            `)}
          </div>
        `;
      case 'scene_3d':
        if (!areas.length) return null;
        return html`
          <div class="span-12">
            ${this._wrapWithCardBg('home.scene_3d', effectiveConfig, mode, html`
              <hdp-scene3d-card
                .hass=${this.hass}
                .config=${effectiveConfig}
                .themeMode=${mode}
                @hdp-open-area=${(e: CustomEvent) => {
                  const areaId = e.detail?.areaId;
                  if (areaId) this._openArea(areaId, areas);
                }}
                @hdp-scene3d-save=${async (e: CustomEvent) => {
                  const next3d = e.detail;
                  if (!this._canConfigure() || !next3d || typeof next3d !== 'object') return;
                  const res = await saveScene3DConfig(this.hass, this._getEffectiveConfig(), next3d);
                  this._configOverride = res.nextConfig;
                }}
              ></hdp-scene3d-card>
            `)}
          </div>
        `;
      case 'favorites':
        if (!favorites.length) return null;
        return html`
          <div class="span-12 section-block">
            <div class="section-heading">
              <h2>常用设备</h2>
              <span class="hint tabular">${favorites.length} 项</span>
            </div>
            <div class="tile-grid">
              ${repeat(favorites, (fav) => fav.entity_id, (fav) => this._renderTile(effectiveConfig, fav))}
            </div>
          </div>
        `;
      case 'custom_ai':
        if (!customCards.length && !canEditDashboard(this.hass, effectiveConfig)) return null;
        return html`
          <div class="span-12 section-heading">
            <h2>自定义与 AI 卡片</h2>
            ${canEditDashboard(this.hass, effectiveConfig) ? html`<button type="button" class="new-ai-btn" @click=${() => this._openStudio({ tab: 'prompt' })}>✦ 新建卡片</button>` : null}
          </div>
          ${customCards.length > 0
            ? null
            : html`
                <div class="span-12 card" style="padding:20px 22px;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;">
                  <span style="font-size:13px;color:var(--hdp-text-secondary);">支持粘贴 AI 生成的 HTML 卡片，或任意第三方 Lovelace 卡片 YAML（如 mini-graph-card / Bubble-Card）。</span>
                  ${canEditDashboard(this.hass, effectiveConfig) ? html`<button type="button" class="new-ai-btn" @click=${() => this._openStudio({ tab: 'prompt' })}>打开 AI 卡片工坊</button>` : null}
                </div>
              `}
        `;
      default:
        return null;
    }
  }

  private _customPanel(card: ReturnType<HdpV6App['_getCustomCards']>[number], effectiveConfig: StrategyConfig): Panel {
    return { key: card.id, content: html`
      <div class="${card.wide ? 'span-12' : 'span-6'} ai-wrap">
        ${canEditDashboard(this.hass, effectiveConfig) ? html`<button
          type="button" class="ai-edit-btn" @click=${() => this._openStudio({
            slotId: card.id, title: card.title, code: card.kind === 'ai' ? card.html : card.yaml,
            spanMode: card.spanMode, tab: 'edit',
          })}>编辑</button>` : null}
        ${card.kind === 'ai'
          ? html`<hdp-ai-card .hass=${this.hass} .htmlContent=${card.html} .cardTitle=${card.title}></hdp-ai-card>`
          : html`<hdp-ha-card-slot .hass=${this.hass} .yaml=${card.yaml} .cardTitle=${card.title}></hdp-ha-card-slot>`}
      </div>
    ` };
  }

  private _renderHome(effectiveConfig: StrategyConfig, mode: 'dark' | 'light', _visible: DashboardEntity[], areas: AreaSummary[]) {
    const favorites = orderTiles(effectiveConfig, this.hass ? getFavorites(this.hass, effectiveConfig)
      .filter(fav => tileSlot(effectiveConfig, fav)?.enabled !== false) : []);
    const customCards = this._getCustomCards(effectiveConfig);
    const hidden = new Set(effectiveConfig.hdp_config?.home?.hidden_sections || []);
    const sections = normalizeHomeSectionOrder(effectiveConfig.hdp_config?.home?.section_order)
      .filter((id) => {
        if (hidden.has(id) || getCardSlot(effectiveConfig, 'home.' + id)?.enabled === false) return false;
        if (id === 'scene_3d' && effectiveConfig.hdp_config?.home?.scene_3d?.enabled === false) return false;
        if (id === 'favorites' && favorites.length === 0) return false;
        if (id === 'scene_3d' && areas.length === 0) return false;
        return true;
      });

    const order = ordered(sections, id => getCardSlot(effectiveConfig, 'home.' + id)?.order, id => id);
    const header = effectiveConfig.hdp_config?.header;
    const entityId = this.hass && header?.show_weather !== false && getCardSlot(effectiveConfig, 'home.welcome.weather')?.enabled !== false
      ? resolveWeatherId(this.hass, header?.weather_entity ?? effectiveConfig.weather_entity) : '';
    const floating = header?.weather_layout === 'floating' && order.includes('scene_3d');
    const anchor = floating ? 'scene_3d' : 'welcome';
    const besideWelcome = order.includes('welcome') && (header?.weather_layout ?? 'card') === 'card';
    const layout = floating ? 'floating' : besideWelcome ? 'card' : 'compact';
    const weather = entityId ? html`<hdp-weather-card .hass=${this.hass} .entityId=${entityId}
      layout=${layout} .motion=${header?.weather_animation !== false}></hdp-weather-card>` : null;

    const nodes: Panel[] = [];
    if (weather && !order.includes(anchor)) nodes.push({key: 'home.welcome.weather', content:html`<div class="span-12">${weather}</div>`});
    for (let i = 0; i < order.length; i++) {
      const id = order[i];
      const next = order[i + 1];
      const isPaired = (id === 'power_usage' && next === 'summary')
        || (id === 'summary' && next === 'power_usage')
        || (id === 'power_usage' && order[i - 1] === 'summary')
        || (id === 'summary' && order[i - 1] === 'power_usage');
      const key = 'home.' + id;
      const slot = getCardSlot(effectiveConfig, key);
      const override = slot?.yaml && renderCustomSlotHTML(key, slot).html;
      const section = override
        ? html`<div class="span-12"><hdp-ai-card .hass=${this.hass} .htmlContent=${override}></hdp-ai-card></div>`
        : this._renderHomeSection(id, isPaired ? 'span-6' : 'span-12', effectiveConfig, mode, areas, favorites, customCards);
      if (section != null) nodes.push({key, content: weather && id === anchor
        ? html`<div class="span-12 weather-row" data-layout=${layout}>${section}${weather}</div>`
        : section});
      if (id === 'custom_ai' && !override) nodes.push(...customCards.map(card => this._customPanel(card, effectiveConfig)));
    }

    return this._canvas('home', nodes, effectiveConfig);
  }

  private _renderAreaView(effectiveConfig: StrategyConfig, visible: DashboardEntity[], areas: AreaSummary[]) {
    const areaId = this._activeAreaId;
    const summary = areas.find((a) => a.area_id === areaId);
    const areaName = summary?.area_name || this.hass?.areas?.[areaId]?.name || areaId;
    const hideIndicators = effectiveConfig.hdp_config?.devices?.hide_indicator_lights !== false;

    const sectionKey = (domain: string) => areaSlot(effectiveConfig, areaId, domain);
    const areaEntities = visible.filter((e) => e.area_id === areaId
      && getCardSlot(effectiveConfig, sectionKey(e.domain))?.enabled !== false && !(e.domain === 'light' && hideIndicators && isIndicatorLightEntity(e.entity_id, this.hass?.states?.[e.entity_id])));
    const onLightIds = areaEntities
      .filter((e) => e.domain === 'light' && e.active)
      .map((e) => e.entity_id);

    const q = this._areaSearch.trim().toLowerCase();
    const filtered = areaEntities.filter((e) => {
      if (this._areaStatus === 'active' && !e.active) return false;
      if (this._areaStatus === 'unavailable' && e.state !== 'unavailable' && e.state !== 'unknown') return false;
      if (!q) return true;
      return e.name.toLowerCase().includes(q)
        || e.entity_id.toLowerCase().includes(q)
        || getDomainLabel(e.domain, e.domain).toLowerCase().includes(q);
    });

    const priority = ['light', 'cover', 'climate', 'fan', 'switch', 'media_player', 'vacuum', 'lock', 'camera', 'sensor', 'binary_sensor'];
    const byDomain = new Map<string, DashboardEntity[]>();
    for (const e of filtered) {
      const list = byDomain.get(e.domain) || [];
      list.push(e);
      byDomain.set(e.domain, list);
    }
    const domains = Array.from(byDomain.entries()).sort((a, b) => {
      const ia = priority.indexOf(a[0]);
      const ib = priority.indexOf(b[0]);
      if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      return b[1].length - a[1].length;
    });

    const sortedDomains = ordered(domains, ([domain]) => getCardSlot(effectiveConfig, sectionKey(domain))?.order, ([domain]) => domain);
    const areaCustomCards = this._getCustomCards(effectiveConfig, `area.${areaId}.custom.`);

    const domainPanels = sortedDomains.map(([domain, items]): Panel => {
        const panelId = `area.${areaId}.domain.${domain}`;
        const limit = this._areaLimits[domain] ?? AREA_BATCH;
        const key = sectionKey(domain);
        const section = getCardSlot(effectiveConfig, key);
        const override = section?.yaml && renderCustomSlotHTML(key, section, { domain, area: areaName }).html;
        if (override) return { key: panelId, content: html`<div class="span-12"><hdp-ai-card .hass=${this.hass} .htmlContent=${override}></hdp-ai-card></div>` };
        items.sort((a, b) => Number(b.active) - Number(a.active) || a.name.localeCompare(b.name));
        const page = orderTiles(effectiveConfig, items).slice(0, limit);
        return { key: panelId, content: html`
          <div class="span-12 section-block">
            <div class="section-heading">
              <h2>${getDomainLabel(domain, domain)}</h2>
              <span class="hint tabular">${items.filter((e) => e.active).length} 开 / ${items.length}</span>
            </div>
            <div class="tile-grid">
              ${repeat(page, (entity) => entity.entity_id, (entity) => this._renderTile(effectiveConfig, entity))}
            </div>
            ${items.length > limit ? html`
              <button type="button" class="load-more tabular"
                @click=${() => { this._areaLimits = { ...this._areaLimits, [domain]: limit + AREA_BATCH }; }}>
                加载更多（${limit} / ${items.length}）
              </button>` : null}
          </div>
        ` };
    });

    return html`
      <section class="card" style="padding:18px 22px;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:14px;">
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
          <button type="button" class="chip" @click=${() => { this._view = 'home'; }}>← 首页</button>
          <div>
            <h1 style="margin:0;font-size:22px;font-weight:750;color:var(--hdp-text);">${areaName}</h1>
            <div style="font-size:12.5px;color:var(--hdp-text-secondary);margin-top:2px;" class="tabular">
              ${areaEntities.filter((e) => e.active).length} 运行中 / 共 ${areaEntities.length} 项
              ${summary?.temp ? html` · 温度 ${summary.temp}` : null}
              ${summary?.humidity ? html` · 湿度 ${summary.humidity}` : null}
            </div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          ${onLightIds.length > 0
            ? html`<button type="button" class="chip" data-active="true" @click=${() => {
                const h = this.hass as HassWithServices | undefined;
                h?.callService?.('light', 'turn_off', { entity_id: onLightIds });
              }}>关闭本区灯光 (${onLightIds.length})</button>`
            : null}
          ${canEditDashboard(this.hass, effectiveConfig) ? html`<button type="button" class="new-ai-btn" @click=${() => this._openStudio({
            slotId: `area.${areaId}.custom.${Date.now().toString(36)}`,
            tab: 'prompt',
          })}>✦ 新建本区卡片</button>` : null}
        </div>
      </section>

      <div class="card toolbar" style="flex-wrap:wrap;margin-bottom:14px;">
        <input
          type="search"
          class="search-input"
          placeholder="搜索${areaName}内设备…"
          .value=${this._areaSearch}
          @input=${(ev: Event) => { this._areaLimits = {}; this._areaSearch = (ev.target as HTMLInputElement).value; }}
        />
        <div class="chip-row" style="gap:6px;">
          ${([
            { id: 'all', label: '全部' },
            { id: 'active', label: '运行中' },
            { id: 'unavailable', label: '不可用' },
          ] as const).map((s) => html`
            <button type="button" class="chip" data-active="${this._areaStatus === s.id ? 'true' : 'false'}" @click=${() => { this._areaLimits = {}; this._areaStatus = s.id; }}>${s.label}</button>
          `)}
        </div>
      </div>

      ${this._canvas(areaId, [...areaCustomCards.map(card => this._customPanel(card, effectiveConfig)), ...domainPanels], effectiveConfig)}
    `;
  }

  private _renderDevices(effectiveConfig: StrategyConfig, visible: DashboardEntity[], areas: AreaSummary[]) {
    visible = deviceList(effectiveConfig, visible);
    const domainCounts = new Map<string, number>();
    for (const e of visible) {
      domainCounts.set(e.domain, (domainCounts.get(e.domain) || 0) + 1);
    }
    const topDomains = Array.from(domainCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12);

    const q = this._deviceSearch.trim().toLowerCase();
    const filtered = visible.filter((e) => {
      if (this._deviceDomain !== 'all' && e.domain !== this._deviceDomain) return false;
      if (this._deviceArea !== 'all' && e.area_id !== this._deviceArea) return false;
      if (this._deviceStatus === 'active' && !e.active) return false;
      if (this._deviceStatus === 'unavailable' && e.state !== 'unavailable' && e.state !== 'unknown') return false;
      if (!q) return true;
      return e.name.toLowerCase().includes(q)
        || e.entity_id.toLowerCase().includes(q)
        || getDomainLabel(e.domain, e.domain).toLowerCase().includes(q)
        || (e.area_name || '').toLowerCase().includes(q);
    });
    const slice = filtered.slice(0, this._deviceLimit);

    return html`
      <div class="card toolbar" style="flex-wrap:wrap;">
        <input
          type="search"
          class="search-input"
          placeholder="搜索设备名称、类型、实体 ID 或区域…"
          .value=${this._deviceSearch}
          @input=${(ev: Event) => {
            this._deviceSearch = (ev.target as HTMLInputElement).value;
            this._deviceLimit = DEVICE_BATCH;
          }}
        />
        <select
          class="search-input"
          style="flex:0 0 auto;width:auto;min-width:112px;cursor:pointer;"
          aria-label="按区域筛选"
          .value=${this._deviceArea}
          @change=${(ev: Event) => {
            this._deviceArea = (ev.target as HTMLSelectElement).value;
            this._deviceLimit = DEVICE_BATCH;
          }}
        >
          <option value="all">全部区域</option>
          ${areas.map((a) => html`<option value="${a.area_id}">${a.area_name}</option>`)}
        </select>
        <div class="chip-row" style="gap:6px;">
          ${([
            { id: 'all', label: '全部' },
            { id: 'active', label: '运行中' },
            { id: 'unavailable', label: '不可用' },
          ] as const).map((s) => html`
            <button
              type="button"
              class="chip"
              data-active="${this._deviceStatus === s.id ? 'true' : 'false'}"
              @click=${() => { this._deviceStatus = s.id; this._deviceLimit = DEVICE_BATCH; }}
            >${s.label}</button>
          `)}
        </div>
        <span class="section-heading" style="padding:0;">
          <span class="hint tabular">${filtered.length} 个匹配实体</span>
        </span>
      </div>

      <div class="chip-row">
        <button
          type="button"
          class="chip tabular"
          data-active="${this._deviceDomain === 'all' ? 'true' : 'false'}"
          @click=${() => { this._deviceDomain = 'all'; this._deviceLimit = DEVICE_BATCH; }}
        >全部 (${visible.length})</button>
        ${topDomains.map(([domain, count]) => html`
          <button
            type="button"
            class="chip tabular"
            data-active="${this._deviceDomain === domain ? 'true' : 'false'}"
            title="${domain}"
            @click=${() => { this._deviceDomain = domain; this._deviceLimit = DEVICE_BATCH; }}
          >${getDomainLabel(domain, domain)} (${count})</button>
        `)}
      </div>

      <div class="tile-grid">
        ${repeat(slice, (entity) => entity.entity_id, (entity) => this._renderTile(effectiveConfig, entity, entity.area_name || ''))}
      </div>

      ${filtered.length > slice.length
        ? html`
            <button
              type="button"
              class="load-more tabular"
              @click=${() => { this._deviceLimit += DEVICE_BATCH; }}
            >加载更多 (${filtered.length - slice.length})</button>
          `
        : null}
    `;
  }

  private _renderDrawer(effectiveConfig: StrategyConfig, visible: DashboardEntity[]) {
    if (!this._drawer) return null;
    const d = this._drawer;
    const q = this._drawerSearch.trim().toLowerCase();

    const hideIndicators = effectiveConfig.hdp_config?.devices?.hide_indicator_lights !== false;
    const pool = visible.filter((e) => {
      if (d.kind === 'area') return e.area_id === d.areaId;
      if (d.domain.startsWith('binary_sensor.')) {
        const cls = d.domain.split('.')[1];
        const dc = this.hass?.states?.[e.entity_id]?.attributes?.device_class;
        return e.domain === 'binary_sensor' && dc === cls;
      }
      if (d.domain === 'light' && hideIndicators && isIndicatorLightEntity(e.entity_id, this.hass?.states?.[e.entity_id])) {
        return false;
      }
      return e.domain === d.domain;
    });

    const matches = pool.filter((e) => {
      if (this._drawerActiveOnly && !e.active) return false;
      if (!q) return true;
      return e.name.toLowerCase().includes(q)
        || e.entity_id.toLowerCase().includes(q)
        || (e.area_name || '').toLowerCase().includes(q);
    });

    // Active entities first for effortless control
    matches.sort((a, b) => Number(b.active) - Number(a.active) || a.name.localeCompare(b.name));
    const filtered = orderTiles(effectiveConfig, matches);
    const activeTurnOffable = pool.filter((e) => e.active && ['light', 'switch', 'fan', 'input_boolean'].includes(e.domain));

    return html`
      <div class="drawer-mask" @click=${(ev: Event) => { if (ev.target === ev.currentTarget) this._closeDrawer(); }}>
        <section class="drawer" role="dialog" aria-modal="true" aria-label="${d.label}">
          <div class="drawer-head">
            <div>
              <h2 class="drawer-title">${d.label}</h2>
              <div class="drawer-sub tabular">
                ${pool.filter((e) => e.active).length} 运行中 / 共 ${pool.length} 项
              </div>
            </div>
            <div class="drawer-actions">
              ${activeTurnOffable.length > 0
                ? html`
                    <button
                      type="button"
                      class="chip"
                      @click=${() => this._turnOffDrawerEntities(activeTurnOffable)}
                    >全关 (${activeTurnOffable.length})${filtered.length < pool.length || filtered.length > this._drawerLimit ? ' · 含未显示设备' : ''}</button>
                  `
                : null}
              <button type="button" class="icon-close" aria-label="关闭" @click=${this._closeDrawer}>×</button>
            </div>
          </div>

          <div class="drawer-controls">
            <input
              type="search"
              class="search-input"
              style="padding:7px 12px;"
              placeholder="快速筛选…"
              .value=${this._drawerSearch}
              @input=${(ev: Event) => { this._drawerLimit = DRAWER_BATCH; this._drawerSearch = (ev.target as HTMLInputElement).value; }}
            />
            <button
              type="button"
              class="chip"
              data-active="${this._drawerActiveOnly ? 'true' : 'false'}"
              @click=${() => { this._drawerLimit = DRAWER_BATCH; this._drawerActiveOnly = !this._drawerActiveOnly; }}
            >仅看开启</button>
          </div>

          <div class="drawer-scroll">
            ${repeat(filtered.slice(0, this._drawerLimit), (entity) => entity.entity_id, (entity) => this._renderTile(effectiveConfig, entity, d.kind === 'domain' ? entity.area_name || '' : getDomainLabel(entity.domain, entity.domain)))}
            ${filtered.length > this._drawerLimit ? html`
              <button type="button" class="load-more tabular" @click=${() => { this._drawerLimit += DRAWER_BATCH; }}>
                加载更多（${this._drawerLimit} / ${filtered.length}）
              </button>` : null}
          </div>
        </section>
      </div>
    `;
  }

  override render() {
    if (!this.hass) return html`<div class="app"></div>`;
    const effectiveConfig = this._getEffectiveConfig();
    const pending = pendingStatus(this.hass);
    const mode = resolveThemeMode(effectiveConfig, Boolean(this.hass.themes?.darkMode), this._themeOverride);
    const themeVars = buildThemeInlineVars(mode, effectiveConfig);
    const showWallpaper = (effectiveConfig.hdp_config?.visual as { show_wallpaper?: boolean } | undefined)?.show_wallpaper !== false;
    const bgUrl = showWallpaper ? safeImageUrl(effectiveConfig.hdp_config?.dashboard?.background_image_url) : null;

    const visible = collectVisibleEntities(this.hass, getDashboardFilters(effectiveConfig))
      .filter(entity => tileSlot(effectiveConfig, entity)?.enabled !== false);
    const areaMap = buildAreaEntityMapFromModel(visible);
    const areas = buildAreaSummaries(
      this.hass,
      areaMap,
      getConfiguredHiddenAreas(effectiveConfig),
      getConfiguredAreaOrder(effectiveConfig),
    );

    const cardStyle = resolveCardSkin(effectiveConfig);
    return html`
      <div
        class="app ${this._fullscreen ? 'is-fullscreen' : ''}"
        style="${themeVars}"
        data-theme="${mode}"
        data-card-style="${cardStyle}"
        data-fullscreen="${this._fullscreen ? 'true' : 'false'}"
        @hdp-toggle-fullscreen=${() => this._toggleFullscreen()}
      >
        ${bgUrl ? html`<div class="backdrop-img" style="background-image:url('${bgUrl}');"></div>` : null}
        <div class="backdrop-scrim"></div>

        <div class="shell">
          <hdp-sidebar
            ?fullscreen=${this._fullscreen}
            .hass=${this.hass}
            .config=${effectiveConfig}
            .areas=${areas}
            .blueprints=${effectiveConfig.hdp_config?.blueprints?.pages || []}
            .activeView=${this._view}
            .activeAreaId=${this._view === 'area' ? this._activeAreaId : (this._drawer?.kind === 'area' ? this._drawer.areaId : '')}
            .activeBlueprintId=${this._view === 'blueprints' ? this._activeBlueprintId : ''}
            .themeMode=${this._themeOverride}
            @hdp-nav=${(e: CustomEvent) => {
              const v = e.detail.view;
              this._view = v === 'devices' ? 'devices' : v === 'blueprints' ? 'blueprints' : 'home';
              if (v === 'blueprints') this._activeBlueprintId = '';
              this._drawer = null;
            }}
            @hdp-open-area=${(e: CustomEvent) => this._openArea(e.detail.areaId, areas)}
            @hdp-open-blueprint=${(e: CustomEvent) => {
              this._drawer = null;
              this._activeBlueprintId = e.detail?.pageId || '';
              this._view = 'blueprints';
            }}
            @hdp-theme-mode=${(e: CustomEvent) => this._setThemeMode(e.detail.mode)}
            @hdp-open-studio=${() => this._openStudio({ tab: 'prompt' })}
            @hdp-open-settings=${() => { if (this._canConfigure()) this._settingsOpen = true; }}
          ></hdp-sidebar>

          <main class="main">
            <div class="main-inner">
              ${pending ? html`
                <div role="status" class="section-heading">
                  <span>${pending}</span>
                  <button class="chip" ?disabled=${this._syncing} @click=${this._retryDraft}>
                    ${this._syncing ? '同步中…' : '立即重试'}
                  </button>
                </div>` : null}
              ${this._view === 'home'
                ? this._renderHome(effectiveConfig, mode, visible, areas)
                : this._view === 'area'
                  ? this._renderAreaView(effectiveConfig, visible, areas)
                  : this._view === 'blueprints'
                    ? html`
                        <hdp-blueprints-view
                          .hass=${this.hass}
                          .config=${effectiveConfig}
                          .activePageId=${this._activeBlueprintId}
                          @hdp-open-blueprint=${(e: CustomEvent) => {
                            this._activeBlueprintId = e.detail?.pageId || '';
                          }}
                          @hdp-config-changed=${(e: CustomEvent) => {
                            if (this._canEdit() && e.detail?.nextConfig) this._configOverride = e.detail.nextConfig;
                          }}
                        ></hdp-blueprints-view>
                      `
                    : this._renderDevices(effectiveConfig, visible, areas)}
            </div>
          </main>
        </div>

        ${this._fullscreen
          ? html`<button type="button" class="fs-exit-pill" @click=${() => this._exitFullscreen()}>退出全屏 · Esc</button>`
          : null}

        ${this._renderDrawer(effectiveConfig, visible)}

        <hdp-ai-studio
          .hass=${this.hass}
          .config=${effectiveConfig}
          .open=${this._studioOpen}
          .initialCard=${this._studioInitial}
          @hdp-studio-close=${() => { this._studioOpen = false; }}
          @hdp-config-changed=${(e: CustomEvent) => {
            if (this._canEdit() && e.detail?.nextConfig) this._configOverride = e.detail.nextConfig;
          }}
        ></hdp-ai-studio>

        <hdp-settings-sheet
          .hass=${this.hass}
          .config=${effectiveConfig}
          .open=${this._settingsOpen}
          .themeMode=${this._themeOverride}
          @hdp-settings-close=${() => { this._settingsOpen = false; }}
          @hdp-theme-mode=${(e: CustomEvent) => this._setThemeMode(e.detail.mode)}
          @hdp-config-changed=${(e: CustomEvent) => {
            if (this._canConfigure() && e.detail?.nextConfig) this._configOverride = e.detail.nextConfig;
          }}
        ></hdp-settings-sheet>
      </div>
    `;
  }
}

if (!customElements.get('hdp-v6-app')) {
  customElements.define('hdp-v6-app', HdpV6App);
}
