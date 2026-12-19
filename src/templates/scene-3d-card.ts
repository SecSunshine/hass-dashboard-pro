import type { Hass, LovelaceCardConfig, StrategyConfig } from '../types';
import { generateDesignTokenCSS } from '../styles/design-tokens';
import type { ResolvedTokens } from '../utils/visual-config';
import { cardSkinClass } from '../utils/card-skin';
import { escapeAttribute, escapeHTML } from '../utils/html';
import { shouldShowSettings } from '../utils/permissions';
import { buildScene3DSnapshot } from '../scene3d/floorplan-layout';
import { computeSolarLighting, formatHourToClock } from '../scene3d/solar-math';

const STYLE_LABELS: Record<string, string> = {
  architectural: '白模',
  nordic_warm: '暖居',
  midnight_glass: '暗夜',
  blueprint_cad: '蓝图',
};

function buildSafeScenePayloadAttr(value: unknown): string {
  return escapeAttribute(JSON.stringify(value));
}

export function buildScene3DCard(
  hass: Hass,
  config: StrategyConfig,
  tokens?: ResolvedTokens,
): LovelaceCardConfig {
  const canCustomize = shouldShowSettings(hass, config);
  const darkMode = Boolean(hass.themes?.darkMode);
  const snapshot = buildScene3DSnapshot(hass, config, { canCustomize, darkMode });
  const solar = computeSolarLighting({
    sun: snapshot.sun,
    northAngle: snapshot.config.north_angle,
    weatherCondition: snapshot.weather_condition,
    darkMode: darkMode || snapshot.config.style === 'midnight_glass' || snapshot.config.style === 'blueprint_cad',
  });

  const activeFloor = snapshot.floors[0]?.level ?? 1;
  const floorRooms = snapshot.rooms.filter(r => r.floor === activeFloor);
  const lightsOn = floorRooms.reduce((s, r) => s + r.lights.filter(l => l.on).length, 0);
  const totalLights = floorRooms.reduce((s, r) => s + r.lights.length, 0);
  const coversCount = floorRooms.reduce((s, r) => s + r.covers.length, 0);
  const summaryParts: string[] = [];
  if (totalLights > 0) summaryParts.push(`灯光 ${lightsOn}/${totalLights}`);
  if (coversCount > 0) summaryParts.push(`窗帘 ${coversCount}`);
  const summaryText = summaryParts.length ? summaryParts.join(' · ') : `${floorRooms.length} 个空间`;

  const floorTabsHTML = snapshot.floors.length > 1
    ? `<div class="s3d-floor-tabs" role="tablist" aria-label="楼层切换">
        ${snapshot.floors.map(f =>
          `<button type="button" class="s3d-hud-btn" data-s3d-floor="${f.level}" data-active="${f.level === activeFloor ? 'true' : 'false'}">${escapeHTML(f.name)}</button>`,
        ).join('')}
      </div>`
    : '';

  const customizeBtnHTML = canCustomize
    ? `<button type="button" class="s3d-hud-btn s3d-hud-btn--accent" data-s3d-action="open-customizer" title="定制 3D 户型、朝向与风格" aria-label="定制 3D 户型">定制户型</button>`
    : '';

  const styleBgTop = snapshot.config.style === 'midnight_glass'
    ? '#090E1A'
    : snapshot.config.style === 'blueprint_cad'
      ? '#071326'
      : solar.skyTop;
  const styleBgBot = snapshot.config.style === 'midnight_glass'
    ? '#172033'
    : snapshot.config.style === 'blueprint_cad'
      ? '#102A4C'
      : solar.skyBottom;

  const skin = cardSkinClass(tokens?.card_style);
  const payloadAttr = buildSafeScenePayloadAttr(snapshot);

  return {
    type: 'custom:html-pro-card',
    title: '',
    do_not_parse: true,
    content: `
${generateDesignTokenCSS(tokens)}
<style>
  .s3d-card {
    position: relative;
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    min-height: 360px;
    border-radius: var(--hdp-radius, 16px);
    overflow: hidden;
    border: 1px solid var(--hdp-border);
    box-shadow: var(--hdp-shadow-card);
    background: var(--hdp-surface-card, var(--hdp-card-bg));
    user-select: none;
    -webkit-user-select: none;
    container-type: inline-size;
  }
  .s3d-stage {
    position: relative;
    flex: 1 1 auto;
    width: 100%;
    min-height: 360px;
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
    background: rgba(15, 23, 42, 0.62);
    backdrop-filter: blur(10px) saturate(150%);
    -webkit-backdrop-filter: blur(10px) saturate(150%);
    color: #F8FAFC;
    font: inherit;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.01em;
    white-space: nowrap;
    cursor: pointer;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.22);
    transition: border-color 0.16s ease, background 0.16s ease, box-shadow 0.16s ease;
  }
  .s3d-room-pill:hover {
    background: rgba(15, 23, 42, 0.80);
    border-color: rgba(255, 255, 255, 0.55);
  }
  .s3d-room-pill[data-selected="true"] {
    background: var(--hdp-primary, #4F6EF7);
    border-color: rgba(255, 255, 255, 0.82);
    box-shadow: 0 6px 20px rgba(79, 110, 247, 0.45);
  }
  .s3d-room-pill[data-lit="true"]:not([data-selected="true"]) {
    border-color: rgba(251, 191, 36, 0.62);
  }
  .s3d-pill-meta {
    font-size: 10px;
    font-weight: 600;
    opacity: 0.84;
    font-variant-numeric: tabular-nums;
  }
  .s3d-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex-shrink: 0;
  }
  .s3d-dot--light { background: #FBBF24; box-shadow: 0 0 8px #FBBF24; }
  .s3d-dot--ac { background: #38BDF8; box-shadow: 0 0 8px #38BDF8; }
  .s3d-dot--fan { background: #34D399; box-shadow: 0 0 8px #34D399; }

  .s3d-hud-top {
    position: absolute;
    top: 12px;
    left: 12px;
    right: 12px;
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
    padding: 7px 12px;
    border-radius: 12px;
    background: rgba(15, 23, 42, 0.56);
    border: 1px solid rgba(255, 255, 255, 0.22);
    backdrop-filter: blur(14px) saturate(160%);
    -webkit-backdrop-filter: blur(14px) saturate(160%);
    color: #F8FAFC;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.16);
  }
  .s3d-solar-title {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 800;
    letter-spacing: -0.01em;
  }
  .s3d-solar-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: linear-gradient(135deg, #FDE047, #F97316);
    box-shadow: 0 0 10px rgba(251, 191, 36, 0.85);
    flex-shrink: 0;
  }
  .s3d-solar-meta {
    font-size: 10.5px;
    color: rgba(241, 245, 249, 0.82);
    font-variant-numeric: tabular-nums;
  }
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
    -webkit-backdrop-filter: blur(12px);
  }
  .s3d-hud-btn {
    appearance: none;
    border: 1px solid transparent;
    border-radius: 999px;
    padding: 5px 10px;
    min-height: 28px;
    background: rgba(15, 23, 42, 0.54);
    color: rgba(248, 250, 252, 0.92);
    font: inherit;
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border-color: rgba(255, 255, 255, 0.18);
    transition: all 0.15s ease;
    white-space: nowrap;
  }
  .s3d-cam-group .s3d-hud-btn,
  .s3d-floor-tabs .s3d-hud-btn {
    background: transparent;
    border-color: transparent;
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
    min-height: 24px;
    padding: 3px 9px;
  }
  .s3d-hud-btn:hover {
    background: rgba(255, 255, 255, 0.18);
    color: #fff;
  }
  .s3d-hud-btn[data-active="true"] {
    background: var(--hdp-primary, #4F6EF7);
    border-color: rgba(255, 255, 255, 0.35);
    color: #fff;
  }
  .s3d-hud-btn--accent {
    background: color-mix(in srgb, var(--hdp-primary, #4F6EF7) 82%, rgba(15, 23, 42, 0.5));
    border-color: rgba(255, 255, 255, 0.32);
    color: #fff;
  }
  .s3d-hud-btn--accent:hover {
    filter: brightness(1.1);
  }

  /* ── Bottom 24h Solar Time Scrubber ── */
  .s3d-scrubber {
    position: absolute;
    left: 12px;
    right: 12px;
    bottom: 12px;
    z-index: 5;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 7px 12px;
    border-radius: 14px;
    background: rgba(15, 23, 42, 0.60);
    border: 1px solid rgba(255, 255, 255, 0.20);
    backdrop-filter: blur(14px) saturate(160%);
    -webkit-backdrop-filter: blur(14px) saturate(160%);
    color: #F8FAFC;
    max-width: 480px;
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
  .s3d-play-btn:hover { background: rgba(255, 255, 255, 0.25); }
  .s3d-time-slider {
    flex: 1 1 auto;
    min-width: 90px;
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
    width: 15px;
    height: 15px;
    border-radius: 50%;
    background: #fff;
    border: 2px solid var(--hdp-primary, #4F6EF7);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
    cursor: pointer;
  }
  .s3d-time-val {
    font-size: 11.5px;
    font-weight: 800;
    font-variant-numeric: tabular-nums;
    min-width: 38px;
    text-align: center;
  }

  /* ── Interactive Room Control Popover ── */
  .s3d-popover {
    position: absolute;
    top: 54px;
    right: 12px;
    bottom: 12px;
    z-index: 6;
    width: min(300px, calc(100% - 24px));
    overflow-y: auto;
    padding: 13px 14px;
    border-radius: 15px;
    background: color-mix(in srgb, var(--hdp-modal-bg, var(--hdp-card-bg, #ffffff)) 94%, transparent);
    border: 1px solid var(--hdp-border, rgba(127, 127, 127, 0.22));
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.28);
    backdrop-filter: blur(18px) saturate(160%);
    -webkit-backdrop-filter: blur(18px) saturate(160%);
    color: var(--hdp-text, #1A1D26);
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .s3d-pop-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding-bottom: 8px;
    border-bottom: 1px solid var(--hdp-divider, var(--hdp-border));
  }
  .s3d-pop-head strong { font-size: 14px; font-weight: 800; }
  .s3d-pop-temp {
    margin-left: 6px;
    font-size: 11px;
    font-weight: 700;
    color: var(--hdp-primary, #4F6EF7);
  }
  .s3d-pop-head-actions {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .s3d-pop-close {
    appearance: none;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    border: 1px solid var(--hdp-border);
    background: var(--hdp-control-bg, transparent);
    color: var(--hdp-text-secondary);
    font-size: 15px;
    cursor: pointer;
  }
  .s3d-pop-group {
    display: grid;
    gap: 7px;
  }
  .s3d-pop-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .s3d-pop-label {
    font-size: 11px;
    font-weight: 800;
    color: var(--hdp-text-secondary);
  }
  .s3d-sub-name {
    font-size: 12px;
    font-weight: 600;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .s3d-val-pill {
    font-size: 11px;
    font-weight: 700;
    color: var(--hdp-primary);
    font-variant-numeric: tabular-nums;
  }
  .s3d-chip-wrap {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
  }
  .s3d-chip-btn {
    appearance: none;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 5px 9px;
    border-radius: 999px;
    border: 1px solid var(--hdp-border);
    background: var(--hdp-control-bg, var(--hdp-surface-muted));
    color: var(--hdp-text);
    font: inherit;
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.14s ease;
  }
  .s3d-chip-btn[data-active="true"] {
    background: var(--hdp-primary, #4F6EF7);
    border-color: var(--hdp-primary, #4F6EF7);
    color: #fff;
  }
  .s3d-chip-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
    opacity: 0.72;
  }
  .s3d-mini-btn {
    appearance: none;
    padding: 4px 8px;
    border-radius: 8px;
    border: 1px solid var(--hdp-border);
    background: var(--hdp-control-bg, var(--hdp-surface-muted));
    color: var(--hdp-text);
    font: inherit;
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
  }
  .s3d-mini-btn[data-active="true"] {
    background: var(--hdp-primary, #4F6EF7);
    border-color: var(--hdp-primary, #4F6EF7);
    color: #fff;
  }
  .s3d-slider-row {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 11px;
    font-weight: 600;
    color: var(--hdp-text-secondary);
  }
  .s3d-slider-row input[type="range"] {
    flex: 1 1 auto;
    min-width: 72px;
    accent-color: var(--hdp-primary, #4F6EF7);
    cursor: pointer;
  }
  .s3d-cover-row {
    display: grid;
    gap: 4px;
  }
  .s3d-pop-empty {
    font-size: 12px;
    color: var(--hdp-text-muted);
    padding: 4px 0;
  }

  @container (max-width: 580px) {
    .s3d-cam-group { display: none; }
    .s3d-solar-meta { display: none; }
    .s3d-solar-badge { padding: 5px 10px; }
    .s3d-room-pill { padding: 2px 6px; font-size: 10px; }
    .s3d-pill-meta { display: none; }
    .s3d-scrubber { left: 10px; right: 10px; bottom: 10px; max-width: none; gap: 6px; padding: 5px 9px; }
  }
  @media (max-width: 640px) {
    .s3d-card,
    .s3d-stage { min-height: 310px; }
    .s3d-cam-group { display: none; }
    .s3d-scrubber { max-width: none; gap: 7px; padding: 6px 10px; }
    .s3d-popover { left: 10px; right: 10px; width: auto; bottom: 56px; }
  }
  .hdp-root--card-edit .s3d-stage,
  .hdp-root--card-edit .s3d-canvas,
  .hdp-root--card-edit .s3d-labels,
  .hdp-root--card-edit .s3d-hud-top,
  .hdp-root--card-edit .s3d-scrubber,
  .hdp-root--card-edit .s3d-popover {
    pointer-events: none;
  }
</style>
<div class="s3d-card hdp-card ${skin}" data-hdp-scene3d="true" data-component="home-scene-3d">
  <div class="s3d-stage" style="background:linear-gradient(180deg, ${escapeAttribute(styleBgTop)} 0%, ${escapeAttribute(styleBgBot)} 100%);">
    <canvas class="s3d-canvas" aria-label="3D 交互光影智能家居模型"></canvas>
    <div class="s3d-labels"></div>
    <div class="s3d-hud-top">
      <div class="s3d-hud-left">
        <div class="s3d-solar-badge">
          <div class="s3d-solar-title">
            <span class="s3d-solar-dot" aria-hidden="true"></span>
            <span data-s3d-solar-phase>${escapeHTML(solar.phaseLabel)}</span>
          </div>
          <div class="s3d-solar-meta">
            <span data-s3d-solar-meta>实时太阳 · 方位 ${Math.round(solar.azimuth)}° · 仰角 ${solar.elevation >= 0 ? '+' : ''}${Math.round(solar.elevation)}°</span>
            <span> · </span>
            <span data-s3d-summary>${escapeHTML(summaryText)}</span>
          </div>
        </div>
        ${floorTabsHTML}
      </div>
      <div class="s3d-hud-right">
        <div class="s3d-cam-group" role="group" aria-label="3D 视角预设">
          <button type="button" class="s3d-hud-btn" data-s3d-cam="iso" data-active="${snapshot.config.camera_preset === 'iso' ? 'true' : 'false'}">沙盘</button>
          <button type="button" class="s3d-hud-btn" data-s3d-cam="top" data-active="${snapshot.config.camera_preset === 'top' ? 'true' : 'false'}">俯视</button>
          <button type="button" class="s3d-hud-btn" data-s3d-cam="low" data-active="${snapshot.config.camera_preset === 'low' ? 'true' : 'false'}">沉浸</button>
        </div>
        <button type="button" class="s3d-hud-btn" data-s3d-action="cycle-style" title="快速切换 3D 风格">风格：${escapeHTML(STYLE_LABELS[snapshot.config.style] || '白模')}</button>
        ${customizeBtnHTML}
      </div>
    </div>
    <div class="s3d-popover" style="display:none" role="region" aria-label="房间实时控制"></div>
    <div class="s3d-scrubber"${snapshot.config.show_time_scrubber ? '' : ' style="display:none"'}>
      <button type="button" class="s3d-play-btn" data-s3d-action="toggle-play" aria-label="播放24小时光影变化" aria-pressed="false">▶</button>
      <input type="range" class="s3d-time-slider" min="0" max="24" step="0.1" value="${solar.hour.toFixed(1)}" data-s3d-time-slider aria-label="模拟24小时太阳光影">
      <span class="s3d-time-val" data-s3d-time-label>${escapeHTML(formatHourToClock(solar.hour))}</span>
      <button type="button" class="s3d-hud-btn" data-s3d-action="live-sun" data-active="true">实时太阳</button>
    </div>
  </div>
  <div class="s3d-payload" data-scene3d-payload="${payloadAttr}" hidden></div>
</div>`,
  };
}
