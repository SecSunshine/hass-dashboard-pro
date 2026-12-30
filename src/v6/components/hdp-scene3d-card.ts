import { LitElement, css, html } from 'lit';
import type { Hass, StrategyConfig } from '../../types';
import { resolveWeatherId } from '../../utils/home-data';
import { buildScene3DSnapshot } from '../../scene3d/floorplan-layout';
import { mountScene3D, notifyScene3DState } from '../../scene3d/controller';
import { computeSolarLighting, formatHourToClock } from '../../scene3d/solar-math';
import { shouldShowSettings } from '../../utils/permissions';
import { hdpSharedStyles } from '../styles/tokens';

const STYLE_LABELS: Record<string, string> = {
  architectural: '白模',
  nordic_warm: '暖居',
  midnight_glass: '暗夜',
  blueprint_cad: '蓝图',
};

/**
 * <hdp-scene3d-card> — Standalone native Lit wrapper around `src/scene3d/`.
 * Can be rendered inside `<hdp-v6-app>` OR dropped directly into any HA Sections dashboard.
 */
export class HdpScene3dCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    config: { attribute: false },
    themeMode: { type: String },
  };

  hass?: Hass;
  config?: StrategyConfig;
  themeMode: 'dark' | 'light' = 'dark';

  private _disposeScene: (() => void) | null = null;
  private _lastStatesRef: Record<string, any> | null = null;
  private _lastThemeMode: 'dark' | 'light' | null = null;
  private _lastSceneCfgKey = '';
  private _mountedOnce = false;

  static styles = [
    hdpSharedStyles,
    css`
      :host {
        display: block;
        width: 100%;
        min-width: 0;
        container-type: inline-size;
      }

      .s3d-card {
        position: relative;
        display: flex;
        flex-direction: column;
        width: 100%;
        min-height: clamp(500px, 62vh, 680px);
        border-radius: calc(var(--hdp-radius, 20px) + 2px);
        overflow: hidden;
        border: 1px solid var(--hdp-border);
        box-shadow: var(--hdp-shadow-card);
        background: var(--hdp-surface-card);
        user-select: none;
        -webkit-user-select: none;
      }

      .s3d-stage {
        position: relative;
        flex: 1 1 auto;
        width: 100%;
        min-height: clamp(500px, 62vh, 680px);
        overflow: hidden;
        transition: background 0.45s ease;
      }

      .s3d-canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        display: block;
        touch-action: none;
        cursor: grab;
      }
      .s3d-canvas:active { cursor: grabbing; }

      .s3d-labels {
        position: absolute;
        inset: 0;
        pointer-events: none;
        overflow: hidden;
        z-index: 3;
      }

      .s3d-room-pill {
        position: absolute;
        left: 0;
        top: 0;
        pointer-events: auto;
        appearance: none;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 10px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.28);
        background: rgba(15, 23, 42, 0.66);
        backdrop-filter: blur(10px) saturate(150%);
        -webkit-backdrop-filter: blur(10px) saturate(150%);
        color: #F8FAFC;
        font: inherit;
        font-size: 11px;
        font-weight: 650;
        white-space: nowrap;
        cursor: pointer;
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.24);
        transition: border-color 0.16s ease, background 0.16s ease;
      }
      .s3d-room-pill:hover {
        background: rgba(15, 23, 42, 0.84);
        border-color: rgba(255, 255, 255, 0.55);
      }
      .s3d-room-pill[data-selected="true"] {
        background: var(--hdp-primary, #5B7CFA);
        border-color: rgba(255, 255, 255, 0.85);
      }
      .s3d-room-pill[data-lit="true"]:not([data-selected="true"]) {
        border-color: rgba(251, 191, 36, 0.68);
      }
      .s3d-pill-meta { font-size: 10px; opacity: 0.85; font-variant-numeric: tabular-nums; }
      .s3d-dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }
      .s3d-dot--light { background: #FBBF24; box-shadow: 0 0 8px #FBBF24; }
      .s3d-dot--ac { background: #38BDF8; box-shadow: 0 0 8px #38BDF8; }
      .s3d-dot--fan { background: #34D399; box-shadow: 0 0 8px #34D399; }

      .s3d-hud-top {
        position: absolute;
        top: 14px;
        left: 14px;
        right: 14px;
        z-index: 5;
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 10px;
        pointer-events: none;
      }
      .s3d-hud-left,
      .s3d-hud-right {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        pointer-events: auto;
      }
      .s3d-solar-badge {
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding: 8px 13px;
        border-radius: 14px;
        background: rgba(15, 23, 42, 0.56);
        border: 1px solid rgba(255, 255, 255, 0.22);
        backdrop-filter: blur(14px) saturate(160%);
        -webkit-backdrop-filter: blur(14px) saturate(160%);
        color: #F8FAFC;
      }
      .s3d-solar-title { display: flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 700; }
      .s3d-solar-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: linear-gradient(135deg, #FDE047, #F97316);
        box-shadow: 0 0 10px rgba(251, 191, 36, 0.85);
      }
      .s3d-solar-meta { font-size: 10.5px; color: rgba(241, 245, 249, 0.82); font-variant-numeric: tabular-nums; }

      .s3d-floor-tabs,
      .s3d-cam-group {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        padding: 3px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.54);
        border: 1px solid rgba(255, 255, 255, 0.20);
        backdrop-filter: blur(12px);
      }
      .s3d-hud-btn {
        appearance: none;
        border: 1px solid rgba(255, 255, 255, 0.18);
        border-radius: 999px;
        padding: 5px 11px;
        min-height: 28px;
        background: rgba(15, 23, 42, 0.56);
        color: rgba(248, 250, 252, 0.94);
        font: inherit;
        font-size: 11px;
        font-weight: 650;
        cursor: pointer;
        backdrop-filter: blur(12px);
        white-space: nowrap;
        transition: background 0.16s ease;
      }
      .s3d-cam-group .s3d-hud-btn,
      .s3d-floor-tabs .s3d-hud-btn {
        background: transparent;
        border-color: transparent;
        backdrop-filter: none;
        min-height: 24px;
        padding: 3px 9px;
      }
      .s3d-hud-btn:hover { background: rgba(255, 255, 255, 0.18); color: #fff; }
      .s3d-hud-btn[data-active="true"] {
        background: var(--hdp-primary, #5B7CFA);
        border-color: rgba(255, 255, 255, 0.35);
        color: #fff;
      }
      .s3d-hud-btn--accent {
        background: var(--hdp-primary, #5B7CFA);
        border-color: rgba(255, 255, 255, 0.32);
        color: #fff;
      }

      .s3d-scrubber {
        position: absolute;
        left: 14px;
        bottom: 14px;
        z-index: 5;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 7px 12px;
        border-radius: 14px;
        background: rgba(15, 23, 42, 0.62);
        border: 1px solid rgba(255, 255, 255, 0.20);
        backdrop-filter: blur(14px) saturate(160%);
        color: #F8FAFC;
        width: min(460px, calc(100% - 28px));
      }
      .s3d-play-btn {
        appearance: none;
        width: 28px;
        height: 28px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.28);
        background: rgba(255, 255, 255, 0.14);
        color: #fff;
        font-size: 11px;
        cursor: pointer;
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .s3d-time-slider {
        flex: 1 1 auto;
        min-width: 80px;
        height: 6px;
        appearance: none;
        -webkit-appearance: none;
        border-radius: 999px;
        background: linear-gradient(90deg, #1E293B 0%, #312E81 18%, #F59E0B 28%, #38BDF8 50%, #F97316 76%, #1E1B4B 90%, #0F172A 100%);
        outline: none;
        cursor: pointer;
      }
      .s3d-time-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: #fff;
        border: 2px solid var(--hdp-primary, #5B7CFA);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
      }
      .s3d-time-val { font-size: 11.5px; font-weight: 700; font-variant-numeric: tabular-nums; min-width: 38px; text-align: center; }

      .s3d-popover {
        position: absolute;
        top: 58px;
        right: 14px;
        bottom: 14px;
        z-index: 6;
        width: min(300px, calc(100% - 28px));
        overflow-y: auto;
        padding: 14px;
        border-radius: 16px;
        background: var(--hdp-surface-card-strong);
        border: 1px solid var(--hdp-border-strong);
        box-shadow: 0 18px 42px rgba(0, 0, 0, 0.34);
        backdrop-filter: blur(20px) saturate(160%);
        color: var(--hdp-text);
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .s3d-pop-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-bottom: 8px; border-bottom: 1px solid var(--hdp-border); }
      .s3d-pop-head strong { font-size: 14px; font-weight: 700; }
      .s3d-pop-temp { margin-left: 6px; font-size: 11px; font-weight: 700; color: var(--hdp-primary); }
      .s3d-pop-head-actions { display: flex; align-items: center; gap: 6px; }
      .s3d-pop-close {
        appearance: none;
        width: 26px;
        height: 26px;
        border-radius: 50%;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text-secondary);
        font-size: 15px;
        cursor: pointer;
      }
      .s3d-pop-group { display: grid; gap: 7px; }
      .s3d-pop-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .s3d-pop-label { font-size: 11px; font-weight: 700; color: var(--hdp-text-secondary); }
      .s3d-sub-name { font-size: 12px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .s3d-val-pill { font-size: 11px; font-weight: 700; color: var(--hdp-primary); font-variant-numeric: tabular-nums; }
      .s3d-chip-wrap { display: flex; flex-wrap: wrap; gap: 5px; }
      .s3d-chip-btn,
      .s3d-mini-btn {
        appearance: none;
        padding: 5px 9px;
        border-radius: 999px;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text);
        font: inherit;
        font-size: 11px;
        font-weight: 650;
        cursor: pointer;
      }
      .s3d-chip-btn[data-active="true"],
      .s3d-mini-btn[data-active="true"] {
        background: var(--hdp-primary);
        border-color: var(--hdp-primary);
        color: #fff;
      }
      .s3d-slider-row { display: flex; align-items: center; gap: 8px; font-size: 11px; color: var(--hdp-text-secondary); }
      .s3d-slider-row input[type="range"] { flex: 1 1 auto; accent-color: var(--hdp-primary); cursor: pointer; }
      .s3d-cover-row { display: grid; gap: 4px; }
      .s3d-pop-empty { font-size: 12px; color: var(--hdp-text-muted); padding: 4px 0; }

      @container (max-width: 580px) {
        .s3d-card,
        .s3d-stage { min-height: 380px; }
        .s3d-cam-group, .s3d-solar-meta, .s3d-pill-meta { display: none; }
        .s3d-scrubber { width: calc(100% - 20px); left: 10px; bottom: 10px; }
      }

      /* Light-mode harmonized frosted studio HUD */
      .s3d-card[data-theme="light"] .s3d-solar-badge,
      .s3d-card[data-theme="light"] .s3d-floor-tabs,
      .s3d-card[data-theme="light"] .s3d-cam-group,
      .s3d-card[data-theme="light"] .s3d-scrubber,
      .s3d-card[data-theme="light"] .s3d-hud-btn:not([data-active="true"]):not(.s3d-hud-btn--accent) {
        background: rgba(255, 255, 255, 0.78);
        border-color: rgba(15, 23, 42, 0.12);
        color: #0F172A;
        box-shadow: 0 6px 20px rgba(15, 23, 42, 0.08);
      }
      .s3d-card[data-theme="light"] .s3d-solar-meta {
        color: rgba(30, 41, 59, 0.72);
      }
      .s3d-card[data-theme="light"] .s3d-cam-group .s3d-hud-btn:not([data-active="true"]),
      .s3d-card[data-theme="light"] .s3d-floor-tabs .s3d-hud-btn:not([data-active="true"]) {
        background: transparent;
        border-color: transparent;
        box-shadow: none;
        color: rgba(15, 23, 42, 0.78);
      }
      .s3d-card[data-theme="light"] .s3d-hud-btn:not([data-active="true"]):not(.s3d-hud-btn--accent):hover {
        background: rgba(255, 255, 255, 0.94);
        color: #0F172A;
      }
      .s3d-card[data-theme="light"] .s3d-play-btn {
        background: rgba(15, 23, 42, 0.08);
        border-color: rgba(15, 23, 42, 0.14);
        color: #0F172A;
      }
      .s3d-card[data-theme="light"] .s3d-room-pill:not([data-selected="true"]) {
        background: rgba(255, 255, 255, 0.84);
        border-color: rgba(15, 23, 42, 0.14);
        color: #0F172A;
        box-shadow: 0 4px 14px rgba(15, 23, 42, 0.10);
      }
      .s3d-card[data-theme="light"] .s3d-room-pill[data-lit="true"]:not([data-selected="true"]) {
        border-color: rgba(217, 119, 6, 0.60);
      }
    `,
  ];

  setConfig(config: StrategyConfig): void {
    this.config = config;
  }

  getCardSize(): number {
    return 6;
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this._disposeScene) {
      this._disposeScene();
      this._disposeScene = null;
    }
    this._mountedOnce = false;
  }

  override firstUpdated(): void {
    this._mountIfNeeded();
  }

  private _sceneConfigKey(): string {
    const cfg = this.config;
    return JSON.stringify([
      cfg?.hdp_config?.home?.scene_3d || null,
      this.hass && cfg?.hdp_config?.header?.weather_scene !== false
        ? resolveWeatherId(this.hass, cfg?.hdp_config?.header?.weather_entity ?? cfg?.weather_entity) : '',
      cfg?.hdp_config?.devices?.hide_indicator_lights !== false,
      this.hass && shouldShowSettings(this.hass, cfg || { type: 'custom:hass-dashboard-pro' }),
    ]);
  }

  override updated(): void {
    const cfgKey = this._sceneConfigKey();
    const themeChanged = this._lastThemeMode !== null && this._lastThemeMode !== this.themeMode;
    const cfgChanged = this._lastSceneCfgKey !== '' && this._lastSceneCfgKey !== cfgKey;
    if (this._mountedOnce && (themeChanged || cfgChanged)) {
      if (this._disposeScene) {
        this._disposeScene();
        this._disposeScene = null;
      }
      this._mountedOnce = false;
    }
    if (!this._mountedOnce) {
      this._mountIfNeeded();
      return;
    }
    if (!this.hass?.states || this.hass.states === this._lastStatesRef) return;
    const prev = this._lastStatesRef || {};
    const next = this.hass.states;
    this._lastStatesRef = next;
    for (const eid of Object.keys(next)) {
      if (prev[eid] !== next[eid]) {
        notifyScene3DState(eid, next[eid]);
      }
    }
  }

  private _mountIfNeeded(): void {
    if (!this.hass || this._mountedOnce) return;
    const container = this.renderRoot.querySelector('[data-hdp-scene3d="true"]') as HTMLElement | null;
    if (!container) return;
    const cfg = this.config || { type: 'custom:hass-dashboard-pro' };
    const darkMode = this.themeMode === 'dark';
    this._lastThemeMode = this.themeMode;
    const snapshot = buildScene3DSnapshot(this.hass, cfg, {
      canCustomize: shouldShowSettings(this.hass, cfg),
      darkMode,
    });
    const payloadNode = container.querySelector('[data-scene3d-payload]') as HTMLElement | null;
    if (!payloadNode) return;
    payloadNode.setAttribute('data-scene3d-payload', JSON.stringify(snapshot));

    const solar = computeSolarLighting({
      sun: snapshot.sun,
      northAngle: snapshot.config.north_angle,
      weatherCondition: snapshot.weather_condition,
      darkMode: darkMode || snapshot.config.style === 'midnight_glass' || snapshot.config.style === 'blueprint_cad',
    });
    const phaseEl = container.querySelector('[data-s3d-solar-phase]');
    if (phaseEl) phaseEl.textContent = solar.phaseLabel;
    const metaEl = container.querySelector('[data-s3d-solar-meta]');
    if (metaEl) metaEl.textContent = `实时太阳 · 方位 ${Math.round(solar.azimuth)}° · 仰角 ${solar.elevation >= 0 ? '+' : ''}${Math.round(solar.elevation)}°`;
    const timeLabel = container.querySelector('[data-s3d-time-label]');
    if (timeLabel) timeLabel.textContent = formatHourToClock(solar.hour);
    const styleBtn = container.querySelector('[data-s3d-action="cycle-style"]');
    if (styleBtn) styleBtn.textContent = `风格：${STYLE_LABELS[snapshot.config.style] || '白模'}`;

    const stage = container.querySelector('.s3d-stage') as HTMLElement | null;
    if (stage) {
      const isLightStudio = !darkMode && snapshot.config.style !== 'midnight_glass' && snapshot.config.style !== 'blueprint_cad';
      const top = snapshot.config.style === 'midnight_glass' ? '#090E1A' : snapshot.config.style === 'blueprint_cad' ? '#071326' : isLightStudio && solar.elevation < 0 ? '#E8EFF8' : solar.skyTop;
      const bot = snapshot.config.style === 'midnight_glass' ? '#172033' : snapshot.config.style === 'blueprint_cad' ? '#102A4C' : isLightStudio && solar.elevation < 0 ? '#D4DFEE' : solar.skyBottom;
      stage.style.background = `linear-gradient(180deg, ${top} 0%, ${bot} 100%)`;
    }

    this._disposeScene = mountScene3D(container, true);
    this._mountedOnce = Boolean(this._disposeScene);
    this._lastStatesRef = this.hass.states;
    this._lastSceneCfgKey = this._sceneConfigKey();
  }

  override render() {
    return html`
      <div class="s3d-card" data-hdp-scene3d="true" data-theme="${this.themeMode}">
        <div class="s3d-stage">
          <canvas class="s3d-canvas" aria-label="3D 交互光影智能家居模型"></canvas>
          <div class="s3d-labels"></div>
          <div class="s3d-hud-top">
            <div class="s3d-hud-left">
              <div class="s3d-solar-badge">
                <div class="s3d-solar-title">
                  <span class="s3d-solar-dot" aria-hidden="true"></span>
                  <span data-s3d-solar-phase>实时光影</span>
                </div>
                <div class="s3d-solar-meta">
                  <span data-s3d-solar-meta>实时太阳</span>
                  <span> · </span>
                  <span data-s3d-summary>加载中</span>
                </div>
              </div>
              <div class="s3d-floor-tabs" data-s3d-floor-tabs style="display:none" role="tablist" aria-label="楼层切换"></div>
            </div>
            <div class="s3d-hud-right">
              <div class="s3d-cam-group" role="group" aria-label="3D 视角预设">
                <button type="button" class="s3d-hud-btn" data-s3d-cam="iso" data-active="true">沙盘</button>
                <button type="button" class="s3d-hud-btn" data-s3d-cam="top" data-active="false">俯视</button>
                <button type="button" class="s3d-hud-btn" data-s3d-cam="low" data-active="false">沉浸</button>
              </div>
              <button type="button" class="s3d-hud-btn" data-s3d-action="cycle-style" title="切换 3D 风格">风格：白模</button>
              <button type="button" class="s3d-hud-btn s3d-hud-btn--accent" data-s3d-action="open-customizer">定制户型</button>
            </div>
          </div>
          <div class="s3d-popover" style="display:none" role="region" aria-label="房间实时控制"></div>
          <div class="s3d-scrubber">
            <button type="button" class="s3d-play-btn" data-s3d-action="toggle-play" aria-label="播放24小时光影变化" aria-pressed="false">▶</button>
            <input type="range" class="s3d-time-slider" min="0" max="24" step="0.1" value="12" data-s3d-time-slider aria-label="模拟24小时太阳光影" />
            <span class="s3d-time-val" data-s3d-time-label>12:00</span>
            <button type="button" class="s3d-hud-btn" data-s3d-action="live-sun" data-active="true">实时太阳</button>
          </div>
        </div>
        <div class="s3d-payload" data-scene3d-payload="" hidden></div>
      </div>
    `;
  }
}

if (!customElements.get('hdp-scene3d-card')) {
  customElements.define('hdp-scene3d-card', HdpScene3dCard);
}
