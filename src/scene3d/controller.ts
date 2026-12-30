import { escapeAttribute, escapeHTML } from '../utils/html';
import { openScene3DCustomizerModal } from './customizer-modal';
import { ALL_FLOORS_LEVEL, formatFloorLabel } from './floorplan-layout';
import { fitGLBMeshToBounds, loadGLBMeshFromUrl, type ParsedGLBMesh } from './glb-loader';
import { DEFAULT_FLOOR_STACK_STEP, getPresetCameraAngles, Scene3DRenderer, type CameraState } from './renderer';
import { computeSolarLighting, formatHourToClock, lightAttributesToRGB } from './solar-math';
import type {
  Scene3DCameraPreset,
  Scene3DConfig,
  Scene3DRoomModel,
  Scene3DSnapshot,
  Scene3DStyle,
} from './types';

interface MountedSceneInstance {
  container: HTMLElement;
  renderer: Scene3DRenderer;
  snapshot: Scene3DSnapshot;
  baseRooms: Scene3DRoomModel[];
  activeFloor: number;
  style: Scene3DStyle;
  northAngle: number;
  showLabels: boolean;
  showScrubber: boolean;
  floorSpacing: number;
  cameraPreset: Scene3DCameraPreset;
  camera: CameraState;
  targetCamera: CameraState;
  selectedAreaId: string | null;
  hoveredAreaId: string | null;
  simulatedHour: number | null;
  playingTimelapse: boolean;
  animatedCovers: Record<string, number>;
  animatedLights: Record<string, number>;
  rafId: number | null;
  lastFrameMs: number;
  elapsedSec: number;
  visible: boolean;
  customModelVertices: Float32Array | null;
  loadedModelUrl: string;
  resizeObserver: ResizeObserver | null;
  intersectionObserver: IntersectionObserver | null;
  requestRender: () => void;
  applyLiveState: (entityId: string, stateObj: any) => void;
  dispose: () => void;
}

const STYLE_CYCLE: Scene3DStyle[] = ['architectural', 'nordic_warm', 'midnight_glass', 'blueprint_cad'];
const STYLE_NAMES: Record<Scene3DStyle, string> = {
  architectural: '白模',
  nordic_warm: '暖居',
  midnight_glass: '暗夜',
  blueprint_cad: '蓝图',
};

const activeInstances = new Set<MountedSceneInstance>();

function findHass(): any {
  try {
    const ha = document.querySelector('home-assistant') as any;
    if (ha?.hass) return ha.hass;
    const main = ha?.shadowRoot?.querySelector('home-assistant-main') as any;
    if (main?.hass) return main.hass;
  } catch { /* ignore */ }
  return null;
}

function callHassService(domain: string, service: string, data: Record<string, unknown>): void {
  const hass = findHass();
  if (hass && typeof hass.callService === 'function') {
    try {
      hass.callService(domain, service, data);
    } catch (err) {
      console.warn('[HDP Scene3D] service call failed:', err);
    }
  }
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function isCardEditActive(container: HTMLElement): boolean {
  const root = container.closest ? container.closest('#hdp-root, .hdp-root') : null;
  return Boolean(root && root.classList && root.classList.contains('hdp-root--card-edit'));
}

function canUseLocalStorage(): boolean {
  try {
    if (typeof localStorage === 'undefined') return false;
    const probe = '__hdp_probe__';
    localStorage.setItem(probe, '1');
    localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

function persistScene3DConfig(nextCfg: Scene3DConfig, container?: HTMLElement): void {
  const win = window as any;
  if (container) {
    container.dispatchEvent(new CustomEvent('hdp-scene3d-save', {
      detail: JSON.parse(JSON.stringify(nextCfg)),
      bubbles: true,
      composed: true,
    }));
  }
  try {
    if (typeof win.hdpGetSettingsDraft === 'function') {
      const draft = win.hdpGetSettingsDraft();
      if (!draft.home || typeof draft.home !== 'object') draft.home = {};
      draft.home.scene_3d = JSON.parse(JSON.stringify(nextCfg));
    }
    if (canUseLocalStorage()) {
      if (typeof win.hdpSaveConfig === 'function' && typeof win.hdpLoadConfig === 'function') {
        const full = win.hdpLoadConfig();
        if (!full.home || typeof full.home !== 'object') full.home = {};
        full.home.scene_3d = JSON.parse(JSON.stringify(nextCfg));
        win.hdpSaveConfig(full);
        localStorage.setItem('hdp_config_local_override_at', String(Date.now()));
        if (typeof win.hdpSaveToLovelace === 'function') {
          win.hdpSaveToLovelace(full).catch(() => {});
        }
      } else {
        const raw = localStorage.getItem('hdp_config');
        const parsed = raw ? JSON.parse(raw) : {};
        if (!parsed.home || typeof parsed.home !== 'object') parsed.home = {};
        parsed.home.scene_3d = nextCfg;
        localStorage.setItem('hdp_config', JSON.stringify(parsed));
        localStorage.setItem('hdp_config_local_override_at', String(Date.now()));
      }
    }
    if (typeof win.hdpShowToast === 'function') {
      win.hdpShowToast('3D 户型与风格已保存', 'success');
    }
  } catch (err) {
    console.warn('[HDP Scene3D] failed to save config:', err);
  }
}

function computeBounds(rooms: Scene3DRoomModel[]): Scene3DSnapshot['bounds'] {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const r of rooms) {
    minX = Math.min(minX, r.x);
    minY = Math.min(minY, r.y);
    maxX = Math.max(maxX, r.x + r.w);
    maxY = Math.max(maxY, r.y + r.h);
  }
  if (!Number.isFinite(minX)) return { minX: 0, minY: 0, maxX: 4, maxY: 3, width: 4, depth: 3 };
  return {
    minX,
    minY,
    maxX,
    maxY,
    width: Math.max(2, maxX - minX),
    depth: Math.max(2, maxY - minY),
  };
}

function cloneRooms(rooms: Scene3DRoomModel[]): Scene3DRoomModel[] {
  return rooms.map(r => ({
    ...r,
    windows: [...r.windows],
    lights: r.lights.map(l => ({ ...l, rgb: [...l.rgb] as [number, number, number] })),
    covers: r.covers.map(c => ({ ...c })),
    climates: r.climates.map(c => ({ ...c })),
    fans: r.fans.map(f => ({ ...f })),
  }));
}

export function mountScene3D(container: HTMLElement, fitOverview = false): (() => void) | null {
  if (!container || (container as any).__hdpScene3DMounted) return null;

  const payloadNode = container.querySelector('[data-scene3d-payload]');
  const rawPayload = payloadNode?.getAttribute('data-scene3d-payload') || payloadNode?.textContent || '';
  if (!rawPayload) return null;

  let snapshot: Scene3DSnapshot;
  try {
    snapshot = JSON.parse(rawPayload) as Scene3DSnapshot;
  } catch {
    return null;
  }

  const canvas = container.querySelector('canvas.s3d-canvas') as HTMLCanvasElement | null;
  const stage = container.querySelector('.s3d-stage') as HTMLElement | null;
  const labelsLayer = container.querySelector('.s3d-labels') as HTMLElement | null;
  const popoverEl = container.querySelector('.s3d-popover') as HTMLElement | null;
  const solarPhaseEl = container.querySelector('[data-s3d-solar-phase]') as HTMLElement | null;
  const solarMetaEl = container.querySelector('[data-s3d-solar-meta]') as HTMLElement | null;
  const summaryEl = container.querySelector('[data-s3d-summary]') as HTMLElement | null;
  const scrubberWrap = container.querySelector('.s3d-scrubber') as HTMLElement | null;
  const timeInput = container.querySelector('[data-s3d-time-slider]') as HTMLInputElement | null;
  const timeLabel = container.querySelector('[data-s3d-time-label]') as HTMLElement | null;
  const liveBtn = container.querySelector('[data-s3d-action="live-sun"]') as HTMLButtonElement | null;
  const playBtn = container.querySelector('[data-s3d-action="toggle-play"]') as HTMLButtonElement | null;
  const styleBtn = container.querySelector('[data-s3d-action="cycle-style"]') as HTMLButtonElement | null;
  if (!canvas || !stage) return null;

  const renderer = new Scene3DRenderer(canvas);
  let overviewScale = 1;
  container.setAttribute('data-s3d-backend', renderer.backend);

  const initialPreset = snapshot.config.camera_preset || 'iso';
  const initialCam = getPresetCameraAngles(initialPreset, snapshot.bounds);

  const animatedCovers: Record<string, number> = {};
  const animatedLights: Record<string, number> = {};
  for (const r of snapshot.rooms) {
    animatedCovers[r.area_id] = r.covers.length
      ? r.covers.reduce((s, c) => s + c.position, 0) / r.covers.length / 100
      : 1;
    const activePower = r.lights.filter(l => l.on).reduce((s, l) => s + Math.max(0.15, l.brightness), 0);
    animatedLights[r.area_id] = activePower > 0 ? Math.min(1.2, 0.45 + activePower * 0.45) : 0;
  }

  const defaultActiveFloor = (() => {
    const levels = snapshot.floors.map(f => f.level);
    if (levels.includes(1)) return 1;
    // Otherwise pick the floor with the most rooms
    const counts = new Map<number, number>();
    for (const r of snapshot.rooms) counts.set(r.floor, (counts.get(r.floor) || 0) + 1);
    let best = levels[0] ?? 1;
    let bestCount = -1;
    for (const lvl of levels) {
      const c = counts.get(lvl) || 0;
      if (c > bestCount) { bestCount = c; best = lvl; }
    }
    return best;
  })();

  const inst: MountedSceneInstance = {
    container,
    renderer,
    snapshot,
    baseRooms: cloneRooms(snapshot.rooms),
    activeFloor: defaultActiveFloor,
    style: snapshot.config.style || 'architectural',
    northAngle: snapshot.config.north_angle || 0,
    showLabels: snapshot.config.show_labels !== false,
    showScrubber: snapshot.config.show_time_scrubber !== false,
    floorSpacing: snapshot.config.floor_spacing ?? DEFAULT_FLOOR_STACK_STEP,
    cameraPreset: initialPreset,
    camera: { ...initialCam },
    targetCamera: { ...initialCam },
    selectedAreaId: null,
    hoveredAreaId: null,
    simulatedHour: null,
    playingTimelapse: false,
    animatedCovers,
    animatedLights,
    rafId: null,
    lastFrameMs: 0,
    elapsedSec: 0,
    visible: true,
    customModelVertices: null,
    loadedModelUrl: '',
    resizeObserver: null,
    intersectionObserver: null,
    requestRender: () => {},
    applyLiveState: () => {},
    dispose: () => {},
  };

  const floorTabsWrap = container.querySelector('[data-s3d-floor-tabs]') as HTMLElement | null;

  const getFloorRooms = () => {
    if (inst.activeFloor === ALL_FLOORS_LEVEL) return inst.snapshot.rooms;
    const list = inst.snapshot.rooms.filter(r => r.floor === inst.activeFloor);
    return list.length ? list : inst.snapshot.rooms;
  };

  const syncFloorTabs = () => {
    if (!floorTabsWrap) return;
    const floorMap = new Map<number, string>();
    for (const r of inst.snapshot.rooms) {
      if (!floorMap.has(r.floor)) floorMap.set(r.floor, formatFloorLabel(r.floor, r.floor_name));
    }
    const levels = Array.from(floorMap.keys()).sort((a, b) => a - b);
    inst.snapshot.floors = levels.map(level => ({ level, name: floorMap.get(level) || formatFloorLabel(level) }));
    if (levels.length <= 1) {
      floorTabsWrap.style.display = 'none';
      floorTabsWrap.innerHTML = '';
      if (levels.length === 1 && inst.activeFloor !== levels[0]) {
        inst.activeFloor = levels[0];
      }
      return;
    }
    floorTabsWrap.style.display = '';
    const tabsMarkup = [
      `<button type="button" class="s3d-hud-btn" data-s3d-floor="${ALL_FLOORS_LEVEL}" data-active="${inst.activeFloor === ALL_FLOORS_LEVEL ? 'true' : 'false'}">全部</button>`,
      ...levels.map(lvl => {
        const label = formatFloorLabel(lvl, floorMap.get(lvl));
        const short = label.replace(/\s.*$/, '');
        return `<button type="button" class="s3d-hud-btn" data-s3d-floor="${lvl}" data-active="${inst.activeFloor === lvl ? 'true' : 'false'}" title="${escapeAttribute(label)}">${escapeHTML(short)}</button>`;
      }),
    ].join('');
    if (floorTabsWrap.innerHTML !== tabsMarkup) floorTabsWrap.innerHTML = tabsMarkup;
  };

  const syncCustomModel = (url?: string, preParsed?: ParsedGLBMesh | null) => {
    const cleanUrl = (url || '').trim();
    if (preParsed) {
      inst.customModelVertices = fitGLBMeshToBounds(preParsed, inst.snapshot.bounds);
      inst.loadedModelUrl = cleanUrl || '__local_glb__';
      inst.requestRender();
      return;
    }
    if (!cleanUrl) {
      inst.customModelVertices = null;
      inst.loadedModelUrl = '';
      inst.requestRender();
      return;
    }
    if (cleanUrl === inst.loadedModelUrl) return;
    inst.loadedModelUrl = cleanUrl;
    loadGLBMeshFromUrl(cleanUrl)
      .then(mesh => {
        if (inst.loadedModelUrl !== cleanUrl) return;
        inst.customModelVertices = fitGLBMeshToBounds(mesh, inst.snapshot.bounds);
        inst.requestRender();
      })
      .catch(err => {
        console.warn('[HDP Scene3D] failed to load GLB model:', err);
        if (inst.loadedModelUrl === cleanUrl) {
          inst.customModelVertices = null;
          inst.requestRender();
        }
      });
  };

  const computeCurrentSolar = () =>
    computeSolarLighting({
      sun: inst.snapshot.sun,
      northAngle: inst.northAngle,
      weatherCondition: inst.snapshot.weather_condition,
      simulatedHour: inst.simulatedHour,
      darkMode: inst.snapshot.dark_mode || inst.style === 'midnight_glass' || inst.style === 'blueprint_cad',
    });

  const syncHeaderHUD = () => {
    const solar = computeCurrentSolar();
    if (stage) {
      const isLightStudio = !inst.snapshot.dark_mode && inst.style !== 'midnight_glass' && inst.style !== 'blueprint_cad';
      const skyTop = inst.style === 'midnight_glass'
        ? '#090E1A'
        : inst.style === 'blueprint_cad'
          ? '#071326'
          : isLightStudio
            ? (solar.elevation < 0 ? '#E8EFF8' : solar.skyTop)
            : solar.skyTop;
      const skyBot = inst.style === 'midnight_glass'
        ? '#172033'
        : inst.style === 'blueprint_cad'
          ? '#102A4C'
          : isLightStudio
            ? (solar.elevation < 0 ? '#D4DFEE' : solar.skyBottom)
            : solar.skyBottom;
      stage.style.background = `linear-gradient(180deg, ${skyTop} 0%, ${skyBot} 100%)`;
    }
    if (solarPhaseEl) solarPhaseEl.textContent = solar.phaseLabel;
    if (solarMetaEl) {
      const elStr = `${solar.elevation >= 0 ? '+' : ''}${Math.round(solar.elevation)}°`;
      const azStr = `${Math.round(solar.azimuth)}°`;
      solarMetaEl.textContent = solar.simulated
        ? `模拟 ${formatHourToClock(solar.hour)} · 仰角 ${elStr}`
        : `实时太阳 · 方位 ${azStr} · 仰角 ${elStr}`;
    }
    if (summaryEl) {
      const rooms = getFloorRooms();
      const lightsOn = rooms.reduce((s, r) => s + r.lights.filter(l => l.on).length, 0);
      const totalLights = rooms.reduce((s, r) => s + r.lights.length, 0);
      const coversCount = rooms.reduce((s, r) => s + r.covers.length, 0);
      const acOn = rooms.reduce((s, r) => s + r.climates.filter(c => c.active).length, 0);
      const fansOn = rooms.reduce((s, r) => s + r.fans.filter(f => f.on).length, 0);
      const parts: string[] = [];
      if (totalLights > 0) parts.push(`灯光 ${lightsOn}/${totalLights}`);
      if (coversCount > 0) parts.push(`窗帘 ${coversCount}`);
      if (acOn > 0) parts.push(`空调 ${acOn} 开`);
      if (fansOn > 0) parts.push(`风扇 ${fansOn} 开`);
      summaryEl.textContent = parts.length ? parts.join(' · ') : `${rooms.length} 个空间`;
    }
    if (styleBtn) styleBtn.textContent = `风格：${STYLE_NAMES[inst.style]}`;
    if (scrubberWrap) scrubberWrap.style.display = inst.showScrubber ? '' : 'none';
    if (timeInput && !timeInput.matches(':active')) {
      timeInput.value = solar.hour.toFixed(1);
    }
    if (timeLabel) timeLabel.textContent = formatHourToClock(solar.hour);
    if (liveBtn) {
      const isLive = inst.simulatedHour === null;
      liveBtn.setAttribute('data-active', isLive ? 'true' : 'false');
      liveBtn.textContent = isLive ? '实时太阳' : '恢复实时';
    }
    if (playBtn) {
      playBtn.setAttribute('aria-pressed', inst.playingTimelapse ? 'true' : 'false');
      playBtn.textContent = inst.playingTimelapse ? '⏸' : '▶';
    }

    // Sync camera preset active buttons
    container.querySelectorAll('[data-s3d-cam]').forEach(btn => {
      btn.setAttribute('data-active', btn.getAttribute('data-s3d-cam') === inst.cameraPreset ? 'true' : 'false');
    });
    // Sync dynamic multi-floor tabs
    syncFloorTabs();
    container.querySelectorAll('[data-s3d-floor]').forEach(btn => {
      btn.setAttribute('data-active', Number(btn.getAttribute('data-s3d-floor')) === inst.activeFloor ? 'true' : 'false');
    });
  };

  const renderRoomLabels = (projections: Array<{ area_id: string; x: number; y: number; visible: boolean }>) => {
    if (!labelsLayer) return;
    if (!inst.showLabels) {
      labelsLayer.innerHTML = '';
      return;
    }
    const rooms = getFloorRooms();
    const byId = new Map(rooms.map(r => [r.area_id, r]));

    // Reuse existing pill nodes for butter-smooth 60fps positioning without DOM churn
    const existingPills = new Map<string, HTMLElement>();
    labelsLayer.querySelectorAll<HTMLElement>('[data-s3d-label]').forEach(el => {
      const id = el.getAttribute('data-s3d-label');
      if (id) existingPills.set(id, el);
    });

    const seen = new Set<string>();
    for (const proj of projections) {
      const room = byId.get(proj.area_id);
      if (!room) continue;
      seen.add(proj.area_id);
      let pill = existingPills.get(proj.area_id);
      if (!pill) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 's3d-room-pill';
        btn.setAttribute('data-s3d-label', proj.area_id);
        labelsLayer.appendChild(btn);
        pill = btn;
      }
      const lightsOn = room.lights.filter(l => l.on).length;
      const acActive = room.climates.some(c => c.active);
      const fanActive = room.fans.some(f => f.on);
      pill.setAttribute('data-selected', inst.selectedAreaId === room.area_id ? 'true' : 'false');
      pill.setAttribute('data-lit', lightsOn > 0 ? 'true' : 'false');
      pill.style.display = proj.visible ? '' : 'none';
      pill.style.transform = `translate(-50%, -50%) translate(${Math.round(proj.x)}px, ${Math.round(proj.y)}px)`;

      const badges: string[] = [];
      if (lightsOn > 0) badges.push('<span class="s3d-dot s3d-dot--light" title="灯光开启"></span>');
      if (room.covers.length > 0) {
        const avgCover = Math.round(room.covers.reduce((s, c) => s + c.position, 0) / room.covers.length);
        badges.push(`<span class="s3d-pill-meta">${avgCover}%</span>`);
      }
      if (acActive) badges.push('<span class="s3d-dot s3d-dot--ac" title="空调运行中"></span>');
      if (fanActive) badges.push('<span class="s3d-dot s3d-dot--fan" title="风扇运行中"></span>');
      if (room.temp) badges.push(`<span class="s3d-pill-meta">${escapeHTML(room.temp)}</span>`);

      const showFloorPrefix = inst.activeFloor === ALL_FLOORS_LEVEL && inst.snapshot.floors.length > 1;
      const floorPrefix = showFloorPrefix
        ? `<span class="s3d-pill-meta" style="opacity:0.78;font-weight:700;">${escapeHTML(formatFloorLabel(room.floor, room.floor_name).replace(/\s.*$/, ''))} ·</span>`
        : '';
      const nextMarkup = `${floorPrefix}<span class="s3d-pill-name">${escapeHTML(room.name)}</span>${badges.join('')}`;
      if (pill.innerHTML !== nextMarkup) pill.innerHTML = nextMarkup;
    }

    existingPills.forEach((el, id) => {
      if (!seen.has(id)) el.remove();
    });
  };

  const renderRoomPopover = () => {
    if (!popoverEl) return;
    if (!inst.selectedAreaId) {
      popoverEl.style.display = 'none';
      popoverEl.innerHTML = '';
      return;
    }
    const room = inst.snapshot.rooms.find(r => r.area_id === inst.selectedAreaId);
    if (!room) {
      popoverEl.style.display = 'none';
      return;
    }

    const anyLightOn = room.lights.some(l => l.on);
    const primaryLight = room.lights.find(l => l.on) || room.lights[0];

    const lightsHTML = room.lights.length > 0
      ? `<div class="s3d-pop-group">
          <div class="s3d-pop-row">
            <span class="s3d-pop-label">灯光 (${room.lights.filter(l => l.on).length}/${room.lights.length})</span>
            <button type="button" class="s3d-chip-btn" data-s3d-room-all-lights="${escapeAttribute(room.area_id)}" data-target-state="${anyLightOn ? 'off' : 'on'}">${anyLightOn ? '全部关闭' : '全部打开'}</button>
          </div>
          <div class="s3d-chip-wrap">
            ${room.lights.map(l => `
              <button type="button" class="s3d-chip-btn" data-s3d-toggle-light="${escapeAttribute(l.entity_id)}" data-active="${l.on ? 'true' : 'false'}">
                <span class="s3d-chip-dot"></span>${escapeHTML(l.name)}
              </button>
            `).join('')}
          </div>
          ${primaryLight && primaryLight.supports_brightness ? `
            <label class="s3d-slider-row">
              <span>亮度</span>
              <input type="range" min="1" max="100" value="${Math.max(1, Math.round((primaryLight.on ? primaryLight.brightness : 0.7) * 100))}" data-s3d-light-bri="${escapeAttribute(primaryLight.entity_id)}">
              <span data-s3d-bri-val>${Math.round((primaryLight.on ? primaryLight.brightness : 0) * 100)}%</span>
            </label>
          ` : ''}
          ${primaryLight && primaryLight.supports_color_temp ? `
            <label class="s3d-slider-row">
              <span>色温</span>
              <input type="range" min="${primaryLight.min_kelvin || 2700}" max="${primaryLight.max_kelvin || 6500}" step="100" value="${primaryLight.kelvin || 3500}" data-s3d-light-ct="${escapeAttribute(primaryLight.entity_id)}">
              <span data-s3d-ct-val>${primaryLight.kelvin || 3500}K</span>
            </label>
          ` : ''}
        </div>`
      : '';

    const coversHTML = room.covers.length > 0
      ? `<div class="s3d-pop-group">
          <div class="s3d-pop-label">窗帘与采光</div>
          ${room.covers.map(c => `
            <div class="s3d-cover-row">
              <div class="s3d-pop-row">
                <span class="s3d-sub-name">${escapeHTML(c.name)}</span>
                <span class="s3d-val-pill" data-s3d-cover-val="${escapeAttribute(c.entity_id)}">${c.position}%</span>
              </div>
              <div class="s3d-slider-row">
                <button type="button" class="s3d-mini-btn" data-s3d-cover-preset="${escapeAttribute(c.entity_id)}" data-pos="0">关</button>
                <input type="range" min="0" max="100" value="${c.position}" data-s3d-cover-slider="${escapeAttribute(c.entity_id)}" data-area-id="${escapeAttribute(room.area_id)}">
                <button type="button" class="s3d-mini-btn" data-s3d-cover-preset="${escapeAttribute(c.entity_id)}" data-pos="100">开</button>
              </div>
            </div>
          `).join('')}
        </div>`
      : '';

    const climateHTML = room.climates.length > 0
      ? `<div class="s3d-pop-group">
          <div class="s3d-pop-label">空调气流</div>
          ${room.climates.map(ac => `
            <div class="s3d-pop-row">
              <span class="s3d-sub-name">${escapeHTML(ac.name)}${ac.target_temp != null ? ` · ${ac.target_temp}°C` : ''}</span>
              <div class="s3d-chip-wrap">
                <button type="button" class="s3d-mini-btn" data-s3d-climate-mode="${escapeAttribute(ac.entity_id)}" data-mode="cool" data-active="${ac.mode === 'cool' ? 'true' : 'false'}">制冷</button>
                <button type="button" class="s3d-mini-btn" data-s3d-climate-mode="${escapeAttribute(ac.entity_id)}" data-mode="heat" data-active="${ac.mode === 'heat' ? 'true' : 'false'}">制热</button>
                <button type="button" class="s3d-mini-btn" data-s3d-climate-mode="${escapeAttribute(ac.entity_id)}" data-mode="off" data-active="${!ac.active ? 'true' : 'false'}">关</button>
              </div>
            </div>
          `).join('')}
        </div>`
      : '';

    const fansHTML = room.fans.length > 0
      ? `<div class="s3d-pop-group">
          <div class="s3d-pop-label">风扇</div>
          <div class="s3d-chip-wrap">
            ${room.fans.map(f => `
              <button type="button" class="s3d-chip-btn" data-s3d-toggle-fan="${escapeAttribute(f.entity_id)}" data-active="${f.on ? 'true' : 'false'}">
                <span class="s3d-chip-dot"></span>${escapeHTML(f.name)}${f.on && f.percentage ? ` (${f.percentage}%)` : ''}
              </button>
            `).join('')}
          </div>
        </div>`
      : '';

    const emptyHTML = (!lightsHTML && !coversHTML && !climateHTML && !fansHTML)
      ? '<div class="s3d-pop-empty">该空间暂未绑定灯光、窗帘、空调或风扇实体</div>'
      : '';

    const enterAreaBtn = room.area_id !== '_default'
      ? `<button type="button" class="s3d-mini-btn" data-s3d-open-area="${escapeAttribute(room.area_id)}">进入房间 →</button>`
      : '';

    popoverEl.innerHTML = `
      <div class="s3d-pop-head">
        <div>
          <strong>${escapeHTML(room.name)}</strong>
          ${room.temp ? `<span class="s3d-pop-temp">${escapeHTML(room.temp)}</span>` : ''}
        </div>
        <div class="s3d-pop-head-actions">
          ${enterAreaBtn}
          <button type="button" class="s3d-pop-close" data-s3d-action="close-popover" aria-label="关闭房间控制">×</button>
        </div>
      </div>
      ${lightsHTML}
      ${coversHTML}
      ${climateHTML}
      ${fansHTML}
      ${emptyHTML}
    `;
    popoverEl.style.display = '';
  };

  const hasContinuousMotion = (): boolean => {
    if (inst.playingTimelapse) return true;
    const rooms = getFloorRooms();
    for (const r of rooms) {
      if (r.fans.some(f => f.on)) return true;
      if (r.climates.some(c => c.active)) return true;
    }
    return false;
  };

  const stepFrame = (nowMs: number) => {
    inst.rafId = null;
    if (!inst.visible || (typeof document !== 'undefined' && document.hidden)) return;

    const dt = inst.lastFrameMs ? Math.min(0.05, (nowMs - inst.lastFrameMs) / 1000) : 0.016;
    inst.lastFrameMs = nowMs;
    inst.elapsedSec += dt;

    let needsMoreFrames = false;

    // 24h Timelapse playback
    if (inst.playingTimelapse) {
      const base = inst.simulatedHour ?? computeCurrentSolar().hour;
      inst.simulatedHour = (base + dt * 2.2) % 24;
      needsMoreFrames = true;
    }

    // Smooth camera damping
    const damp = 1 - Math.exp(-10 * dt);
    const camDiff =
      Math.abs(inst.targetCamera.yaw - inst.camera.yaw) +
      Math.abs(inst.targetCamera.pitch - inst.camera.pitch) +
      Math.abs(inst.targetCamera.distance - inst.camera.distance) +
      Math.abs(inst.targetCamera.targetX - inst.camera.targetX) +
      Math.abs(inst.targetCamera.targetZ - inst.camera.targetZ);
    if (camDiff > 0.0015) {
      inst.camera.yaw += (inst.targetCamera.yaw - inst.camera.yaw) * damp;
      inst.camera.pitch += (inst.targetCamera.pitch - inst.camera.pitch) * damp;
      inst.camera.distance += (inst.targetCamera.distance - inst.camera.distance) * damp;
      inst.camera.targetX += (inst.targetCamera.targetX - inst.camera.targetX) * damp;
      inst.camera.targetZ += (inst.targetCamera.targetZ - inst.camera.targetZ) * damp;
      needsMoreFrames = true;
    } else {
      inst.camera = { ...inst.targetCamera };
    }

    // Smooth curtain & light transitions
    const stateDamp = 1 - Math.exp(-8 * dt);
    for (const r of inst.snapshot.rooms) {
      const targetCover = r.covers.length
        ? r.covers.reduce((s, c) => s + c.position, 0) / r.covers.length / 100
        : 1;
      const curCover = inst.animatedCovers[r.area_id] ?? targetCover;
      if (Math.abs(targetCover - curCover) > 0.003) {
        inst.animatedCovers[r.area_id] = curCover + (targetCover - curCover) * stateDamp;
        needsMoreFrames = true;
      } else {
        inst.animatedCovers[r.area_id] = targetCover;
      }

      const activePower = r.lights.filter(l => l.on).reduce((s, l) => s + Math.max(0.15, l.brightness), 0);
      const targetLight = activePower > 0 ? Math.min(1.25, 0.45 + activePower * 0.48) : 0;
      const curLight = inst.animatedLights[r.area_id] ?? targetLight;
      if (Math.abs(targetLight - curLight) > 0.004) {
        inst.animatedLights[r.area_id] = curLight + (targetLight - curLight) * stateDamp;
        needsMoreFrames = true;
      } else {
        inst.animatedLights[r.area_id] = targetLight;
      }
    }

    const solar = computeCurrentSolar();
    syncHeaderHUD();

    const projections = inst.renderer.render({
      snapshot: inst.snapshot,
      activeFloor: inst.activeFloor,
      style: inst.style,
      solar,
      camera: inst.cameraPreset === 'iso' && overviewScale !== 1
        ? { ...inst.camera, distance: inst.camera.distance * overviewScale } : inst.camera,
      selectedAreaId: inst.selectedAreaId,
      hoveredAreaId: inst.hoveredAreaId,
      animatedCovers: inst.animatedCovers,
      animatedLights: inst.animatedLights,
      elapsedSec: inst.elapsedSec,
      floorSpacing: inst.floorSpacing,
      customModelVertices: inst.customModelVertices,
    });
    renderRoomLabels(projections);

    if (needsMoreFrames || hasContinuousMotion()) {
      inst.rafId = requestAnimationFrame(stepFrame);
    } else {
      inst.lastFrameMs = 0;
    }
  };

  inst.requestRender = () => {
    if (inst.rafId != null) return;
    inst.rafId = requestAnimationFrame(stepFrame);
  };

  // ─── Pointer Orbit, Zoom & Room Picking ──────────────────────────────────

  let dragging = false;
  let movedPx = 0;
  let lastX = 0;
  let lastY = 0;

  const onPointerDown = (e: PointerEvent) => {
    if (isCardEditActive(container)) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragging = true;
    movedPx = 0;
    lastX = e.clientX;
    lastY = e.clientY;
    if (canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    }
  };

  const getCurrentFloorOffsets = () => {
    const map = new Map<number, number>();
    if (inst.activeFloor !== ALL_FLOORS_LEVEL) {
      map.set(inst.activeFloor, 0);
      return map;
    }
    const levels = Array.from(new Set(inst.snapshot.rooms.map(r => r.floor))).sort((a, b) => a - b);
    levels.forEach((lvl, idx) => map.set(lvl, idx * inst.floorSpacing));
    return map;
  };

  const onPointerMove = (e: PointerEvent) => {
    if (isCardEditActive(container)) return;
    if (dragging) {
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      movedPx += Math.hypot(dx, dy);
      inst.targetCamera.yaw -= dx * 0.0085;
      inst.targetCamera.pitch = clamp(inst.targetCamera.pitch + dy * 0.0065, 0.28, 1.48);
      inst.requestRender();
      return;
    }
    const hovered = inst.renderer.pickRoomAt(e.clientX, e.clientY, getFloorRooms(), getCurrentFloorOffsets());
    if (hovered !== inst.hoveredAreaId) {
      inst.hoveredAreaId = hovered;
      canvas.style.cursor = hovered ? 'pointer' : 'grab';
      inst.requestRender();
    }
  };

  const onPointerUp = (e: PointerEvent) => {
    if (!dragging) return;
    dragging = false;
    if (canvas.releasePointerCapture) {
      try { canvas.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    }
    if (movedPx < 6) {
      const picked = inst.renderer.pickRoomAt(e.clientX, e.clientY, getFloorRooms(), getCurrentFloorOffsets());
      inst.selectedAreaId = picked === inst.selectedAreaId ? null : picked;
      renderRoomPopover();
      inst.requestRender();
    }
  };

  const onWheel = (e: WheelEvent) => {
    if (isCardEditActive(container)) return;
    e.preventDefault();
    const span = Math.max(inst.snapshot.bounds.width, inst.snapshot.bounds.depth, 3.6);
    inst.targetCamera.distance = clamp(inst.targetCamera.distance * (1 + e.deltaY * 0.001), span * 0.72, span * 2.4);
    inst.requestRender();
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });

  // ─── Container Delegated UI Interactions ─────────────────────────────────

  const applyConfigDraft = (draft: Scene3DConfig) => {
    if (draft.style) inst.style = draft.style;
    if (draft.north_angle != null) inst.northAngle = draft.north_angle;
    if (draft.camera_preset) {
      inst.cameraPreset = draft.camera_preset;
      inst.targetCamera = getPresetCameraAngles(draft.camera_preset, inst.snapshot.bounds);
    }
    if (draft.show_labels != null) inst.showLabels = draft.show_labels;
    if (draft.show_time_scrubber != null) inst.showScrubber = draft.show_time_scrubber;
    if (draft.floor_spacing != null && Number.isFinite(Number(draft.floor_spacing))) {
      inst.floorSpacing = clamp(Number(draft.floor_spacing), 2.0, 5.0);
    }
    if (draft.custom_model_url !== undefined) {
      inst.snapshot.config.custom_model_url = draft.custom_model_url || undefined;
      syncCustomModel(draft.custom_model_url);
    }
    const hiddenSet = new Set(draft.hidden_areas || []);
    inst.snapshot.config.hidden_areas = hiddenSet.size ? Array.from(hiddenSet) : undefined;

    if (Array.isArray(draft.rooms) && draft.rooms.length) {
      const map = new Map(draft.rooms.map(r => [r.area_id, r]));
      const visibleBase = inst.baseRooms.filter(r => !hiddenSet.has(r.area_id));
      const pool = visibleBase.length ? visibleBase : inst.baseRooms;
      const allLightsById = new Map(inst.baseRooms.flatMap(r => r.lights.map(l => [l.entity_id, l] as const)));
      const allCoversById = new Map(inst.baseRooms.flatMap(r => r.covers.map(c => [c.entity_id, c] as const)));
      const allClimatesById = new Map(inst.baseRooms.flatMap(r => r.climates.map(c => [c.entity_id, c] as const)));
      const allFansById = new Map(inst.baseRooms.flatMap(r => r.fans.map(f => [f.entity_id, f] as const)));
      const pickByIds = <T>(ids: string[] | undefined, lookup: Map<string, T>, fallback: T[]): T[] => {
        if (!Array.isArray(ids) || !ids.length) return fallback;
        const out: T[] = [];
        for (const id of ids) {
          const item = lookup.get(id);
          if (item) out.push(item);
        }
        return out;
      };
      inst.snapshot.rooms = pool.map(r => {
        const over = map.get(r.area_id);
        if (!over) return r;
        const floor = over.floor !== undefined ? over.floor : r.floor;
        return {
          ...r,
          room_type: over.room_type || r.room_type,
          floor,
          floor_name: formatFloorLabel(floor, floor === r.floor ? r.floor_name : undefined),
          x: over.x,
          y: over.y,
          w: over.w,
          h: over.h,
          windows: over.windows ? [...over.windows] : r.windows,
          lights: pickByIds(over.light_entities, allLightsById, r.lights),
          covers: pickByIds(over.cover_entities, allCoversById, r.covers),
          climates: pickByIds(over.climate_entities, allClimatesById, r.climates),
          fans: pickByIds(over.fan_entities, allFansById, r.fans),
        };
      });
      inst.snapshot.bounds = computeBounds(inst.snapshot.rooms);
      const nextCam = getPresetCameraAngles(inst.cameraPreset, inst.snapshot.bounds);
      inst.targetCamera.targetX = nextCam.targetX;
      inst.targetCamera.targetZ = nextCam.targetZ;
    }
    syncHeaderHUD();
    inst.requestRender();
  };

  const onContainerClick = (e: Event) => {
    if (isCardEditActive(container)) return;
    const target = e.target as HTMLElement | null;
    if (!target) return;

    // Room floating label click
    const labelBtn = target.closest('[data-s3d-label]') as HTMLElement | null;
    if (labelBtn) {
      const areaId = labelBtn.getAttribute('data-s3d-label');
      inst.selectedAreaId = areaId === inst.selectedAreaId ? null : areaId;
      renderRoomPopover();
      inst.requestRender();
      return;
    }

    // Camera preset buttons
    const camBtn = target.closest('[data-s3d-cam]') as HTMLElement | null;
    if (camBtn) {
      const preset = (camBtn.getAttribute('data-s3d-cam') || 'iso') as Scene3DCameraPreset;
      inst.cameraPreset = preset;
      inst.targetCamera = getPresetCameraAngles(preset, inst.snapshot.bounds);
      syncHeaderHUD();
      inst.requestRender();
      return;
    }

    // Floor switcher
    const floorBtn = target.closest('[data-s3d-floor]') as HTMLElement | null;
    if (floorBtn) {
      inst.activeFloor = Number(floorBtn.getAttribute('data-s3d-floor') || 1);
      inst.selectedAreaId = null;
      renderRoomPopover();
      syncHeaderHUD();
      inst.requestRender();
      return;
    }

    // Top toolbar actions
    const actionBtn = target.closest('[data-s3d-action]') as HTMLElement | null;
    if (actionBtn) {
      const act = actionBtn.getAttribute('data-s3d-action');
      if (act === 'close-popover') {
        inst.selectedAreaId = null;
        renderRoomPopover();
        inst.requestRender();
      } else if (act === 'live-sun') {
        inst.simulatedHour = null;
        inst.playingTimelapse = false;
        syncHeaderHUD();
        inst.requestRender();
      } else if (act === 'toggle-play') {
        inst.playingTimelapse = !inst.playingTimelapse;
        if (inst.playingTimelapse && inst.simulatedHour === null) {
          inst.simulatedHour = computeCurrentSolar().hour;
        }
        syncHeaderHUD();
        inst.requestRender();
      } else if (act === 'cycle-style') {
        const idx = STYLE_CYCLE.indexOf(inst.style);
        inst.style = STYLE_CYCLE[(idx + 1) % STYLE_CYCLE.length];
        syncHeaderHUD();
        inst.requestRender();
      } else if (act === 'open-customizer') {
        const roomOverrides = new Map((inst.snapshot.config.rooms || []).map(r => [r.area_id, r]));
        const snapshotBefore: Scene3DConfig = {
          style: inst.style,
          north_angle: inst.northAngle,
          camera_preset: inst.cameraPreset,
          show_labels: inst.showLabels,
          show_time_scrubber: inst.showScrubber,
          floor_spacing: inst.floorSpacing,
          hidden_areas: inst.snapshot.config.hidden_areas ? [...inst.snapshot.config.hidden_areas] : undefined,
          custom_model_url: inst.snapshot.config.custom_model_url,
          rooms: inst.snapshot.rooms.map(r => {
            const ov = roomOverrides.get(r.area_id);
            return {
              area_id: r.area_id,
              label: r.name,
              room_type: r.room_type,
              floor: r.floor,
              x: r.x,
              y: r.y,
              w: r.w,
              h: r.h,
              windows: [...r.windows],
              light_entities: ov?.light_entities ? [...ov.light_entities] : undefined,
              cover_entities: ov?.cover_entities ? [...ov.cover_entities] : undefined,
              climate_entities: ov?.climate_entities ? [...ov.climate_entities] : undefined,
              fan_entities: ov?.fan_entities ? [...ov.fan_entities] : undefined,
            };
          }),
        };
        openScene3DCustomizerModal({
          initialConfig: snapshotBefore,
          currentRooms: inst.snapshot.rooms,
          allAreas: inst.snapshot.all_areas,
          availableEntities: inst.snapshot.available_entities,
          onCustomModelParsed: (mesh, url) => syncCustomModel(url, mesh),
          onPreview: draft => applyConfigDraft(draft),
          onSave: draft => {
            applyConfigDraft(draft);
            inst.snapshot.config.rooms = draft.rooms;
            persistScene3DConfig(draft, container);
          },
          onResetAuto: () => {
            inst.snapshot.rooms = cloneRooms(inst.baseRooms);
            inst.snapshot.bounds = computeBounds(inst.snapshot.rooms);
            inst.snapshot.config.rooms = undefined;
            inst.floorSpacing = DEFAULT_FLOOR_STACK_STEP;
            syncCustomModel('');
            return {
              style: 'architectural',
              north_angle: 0,
              camera_preset: 'iso',
              show_labels: true,
              show_time_scrubber: true,
              floor_spacing: DEFAULT_FLOOR_STACK_STEP,
              hidden_areas: [],
              custom_model_url: '',
              rooms: inst.baseRooms.map(r => ({
                area_id: r.area_id,
                label: r.name,
                room_type: r.room_type,
                floor: r.floor,
                x: r.x,
                y: r.y,
                w: r.w,
                h: r.h,
                windows: [...r.windows],
              })),
            };
          },
          onCancel: () => applyConfigDraft(snapshotBefore),
        });
      }
      return;
    }

    // Enter area view shortcut
    const openArea = target.closest('[data-s3d-open-area]') as HTMLElement | null;
    if (openArea) {
      const areaId = openArea.getAttribute('data-s3d-open-area');
      if (areaId) {
        const win = window as any;
        openArea.dispatchEvent(new CustomEvent('hdp-open-area', {
          detail: { areaId },
          bubbles: true,
          composed: true,
        }));
        if (typeof win.hdpShowView === 'function') {
          win.hdpShowView(areaId, false);
        } else {
          inst.selectedAreaId = null;
          renderRoomPopover();
          inst.requestRender();
        }
      }
      return;
    }

    // Room all-lights button
    const allLightsBtn = target.closest('[data-s3d-room-all-lights]') as HTMLElement | null;
    if (allLightsBtn) {
      const areaId = allLightsBtn.getAttribute('data-s3d-room-all-lights');
      const turnOn = allLightsBtn.getAttribute('data-target-state') === 'on';
      const room = inst.snapshot.rooms.find(r => r.area_id === areaId);
      if (room && room.lights.length) {
        const ids = room.lights.map(l => l.entity_id);
        for (const l of room.lights) {
          l.on = turnOn;
          if (turnOn && l.brightness <= 0.05) l.brightness = 0.85;
        }
        callHassService('light', turnOn ? 'turn_on' : 'turn_off', { entity_id: ids });
        renderRoomPopover();
        syncHeaderHUD();
        inst.requestRender();
      }
      return;
    }

    // Single light toggle
    const lightBtn = target.closest('[data-s3d-toggle-light]') as HTMLElement | null;
    if (lightBtn) {
      const eid = lightBtn.getAttribute('data-s3d-toggle-light') || '';
      for (const r of inst.snapshot.rooms) {
        const l = r.lights.find(item => item.entity_id === eid);
        if (l) {
          l.on = !l.on;
          if (l.on && l.brightness <= 0.05) l.brightness = 0.85;
          callHassService('light', 'toggle', { entity_id: eid });
          renderRoomPopover();
          syncHeaderHUD();
          inst.requestRender();
          break;
        }
      }
      return;
    }

    // Cover quick open/close preset
    const coverPreset = target.closest('[data-s3d-cover-preset]') as HTMLElement | null;
    if (coverPreset) {
      const eid = coverPreset.getAttribute('data-s3d-cover-preset') || '';
      const pos = clamp(Number(coverPreset.getAttribute('data-pos') || 0), 0, 100);
      for (const r of inst.snapshot.rooms) {
        const c = r.covers.find(item => item.entity_id === eid);
        if (c) {
          c.position = pos;
          c.state = pos === 0 ? 'closed' : 'open';
          callHassService('cover', 'set_cover_position', { entity_id: eid, position: pos });
          renderRoomPopover();
          syncHeaderHUD();
          inst.requestRender();
          break;
        }
      }
      return;
    }

    // Climate quick mode
    const climateBtn = target.closest('[data-s3d-climate-mode]') as HTMLElement | null;
    if (climateBtn) {
      const eid = climateBtn.getAttribute('data-s3d-climate-mode') || '';
      const mode = climateBtn.getAttribute('data-mode') || 'off';
      for (const r of inst.snapshot.rooms) {
        const ac = r.climates.find(item => item.entity_id === eid);
        if (ac) {
          ac.mode = mode;
          ac.active = mode !== 'off';
          callHassService('climate', 'set_hvac_mode', { entity_id: eid, hvac_mode: mode });
          renderRoomPopover();
          syncHeaderHUD();
          inst.requestRender();
          break;
        }
      }
      return;
    }

    // Fan toggle
    const fanBtn = target.closest('[data-s3d-toggle-fan]') as HTMLElement | null;
    if (fanBtn) {
      const eid = fanBtn.getAttribute('data-s3d-toggle-fan') || '';
      for (const r of inst.snapshot.rooms) {
        const f = r.fans.find(item => item.entity_id === eid);
        if (f) {
          f.on = !f.on;
          if (f.on && f.percentage <= 0) f.percentage = 60;
          callHassService('fan', 'toggle', { entity_id: eid });
          renderRoomPopover();
          syncHeaderHUD();
          inst.requestRender();
          break;
        }
      }
    }
  };

  const onContainerInput = (e: Event) => {
    const input = e.target as HTMLInputElement | null;
    if (!input) return;

    // 24h Solar time scrubber
    if (input.hasAttribute('data-s3d-time-slider')) {
      inst.playingTimelapse = false;
      inst.simulatedHour = clamp(Number(input.value || 12), 0, 24);
      syncHeaderHUD();
      inst.requestRender();
      return;
    }

    // Live cover slider: real-time 3D curtain & sunbeam response while dragging
    const coverId = input.getAttribute('data-s3d-cover-slider');
    if (coverId) {
      const pos = clamp(Math.round(Number(input.value || 0)), 0, 100);
      for (const r of inst.snapshot.rooms) {
        const c = r.covers.find(item => item.entity_id === coverId);
        if (c) {
          c.position = pos;
          c.state = pos === 0 ? 'closed' : 'open';
          const lbl = popoverEl?.querySelector(`[data-s3d-cover-val="${coverId}"]`);
          if (lbl) lbl.textContent = `${pos}%`;
          inst.requestRender();
          break;
        }
      }
      return;
    }

    // Live light brightness slider
    const briId = input.getAttribute('data-s3d-light-bri');
    if (briId) {
      const pct = clamp(Math.round(Number(input.value || 0)), 1, 100);
      for (const r of inst.snapshot.rooms) {
        const l = r.lights.find(item => item.entity_id === briId);
        if (l) {
          l.on = true;
          l.brightness = pct / 100;
          const lbl = popoverEl?.querySelector('[data-s3d-bri-val]');
          if (lbl) lbl.textContent = `${pct}%`;
          inst.requestRender();
          break;
        }
      }
      return;
    }

    // Live color temp slider
    const ctId = input.getAttribute('data-s3d-light-ct');
    if (ctId) {
      const kelvin = clamp(Math.round(Number(input.value || 3500)), 1800, 6500);
      for (const r of inst.snapshot.rooms) {
        const l = r.lights.find(item => item.entity_id === ctId);
        if (l) {
          l.on = true;
          l.kelvin = kelvin;
          l.rgb = lightAttributesToRGB({ color_temp_kelvin: kelvin });
          const lbl = popoverEl?.querySelector('[data-s3d-ct-val]');
          if (lbl) lbl.textContent = `${kelvin}K`;
          inst.requestRender();
          break;
        }
      }
    }
  };

  const onContainerChange = (e: Event) => {
    const input = e.target as HTMLInputElement | null;
    if (!input) return;

    const coverId = input.getAttribute('data-s3d-cover-slider');
    if (coverId) {
      const pos = clamp(Math.round(Number(input.value || 0)), 0, 100);
      callHassService('cover', 'set_cover_position', { entity_id: coverId, position: pos });
      return;
    }

    const briId = input.getAttribute('data-s3d-light-bri');
    if (briId) {
      const pct = clamp(Math.round(Number(input.value || 0)), 1, 100);
      callHassService('light', 'turn_on', { entity_id: briId, brightness_pct: pct });
      return;
    }

    const ctId = input.getAttribute('data-s3d-light-ct');
    if (ctId) {
      const kelvin = clamp(Math.round(Number(input.value || 3500)), 1800, 6500);
      callHassService('light', 'turn_on', { entity_id: ctId, color_temp_kelvin: kelvin });
    }
  };

  container.addEventListener('click', onContainerClick);
  container.addEventListener('input', onContainerInput);
  container.addEventListener('change', onContainerChange);

  // ─── Live HA WebSocket State Handler ─────────────────────────────────────

  inst.applyLiveState = (entityId: string, stateObj: any) => {
    if (!entityId || !stateObj) return;
    const attrs = stateObj.attributes || {};
    let dirty = false;

    if (entityId === 'sun.sun') {
      const az = Number(attrs.azimuth);
      const el = Number(attrs.elevation);
      if (Number.isFinite(az) && Number.isFinite(el)) {
        inst.snapshot.sun = {
          source: 'sun.sun',
          azimuth: ((az % 360) + 360) % 360,
          elevation: clamp(el, -90, 90),
          state: el >= 0 ? 'above_horizon' : 'below_horizon',
        };
        dirty = true;
      }
    } else if (entityId === inst.snapshot.weather_entity) {
      const condition = String(stateObj.state || '');
      inst.snapshot.weather_condition = ['unknown', 'unavailable'].includes(condition) ? '' : condition;
      dirty = true;
    } else if (entityId.startsWith('light.')) {
      for (const r of inst.snapshot.rooms) {
        const l = r.lights.find(item => item.entity_id === entityId);
        if (!l) continue;
        l.on = stateObj.state === 'on';
        const bri = Number(attrs.brightness);
        l.brightness = l.on ? (Number.isFinite(bri) ? clamp(bri / 255, 0.05, 1) : 0.85) : 0;
        l.rgb = lightAttributesToRGB(attrs);
        const kv = Number(attrs.color_temp_kelvin) || (Number(attrs.color_temp) ? Math.round(1_000_000 / Number(attrs.color_temp)) : undefined);
        if (kv) l.kelvin = kv;
        dirty = true;
      }
    } else if (entityId.startsWith('cover.')) {
      for (const r of inst.snapshot.rooms) {
        const c = r.covers.find(item => item.entity_id === entityId);
        if (!c) continue;
        const pos = Number(attrs.current_position);
        c.position = Number.isFinite(pos) ? clamp(Math.round(pos), 0, 100) : (stateObj.state === 'closed' ? 0 : 100);
        c.state = String(stateObj.state || 'open');
        dirty = true;
      }
    } else if (entityId.startsWith('climate.')) {
      for (const r of inst.snapshot.rooms) {
        const ac = r.climates.find(item => item.entity_id === entityId);
        if (!ac) continue;
        ac.mode = String(stateObj.state || 'off').toLowerCase();
        ac.active = !['off', 'unavailable', 'unknown', 'idle'].includes(ac.mode);
        if (Number.isFinite(Number(attrs.temperature))) ac.target_temp = Number(attrs.temperature);
        dirty = true;
      }
    } else if (entityId.startsWith('fan.')) {
      for (const r of inst.snapshot.rooms) {
        const f = r.fans.find(item => item.entity_id === entityId);
        if (!f) continue;
        f.on = stateObj.state === 'on';
        const pct = Number(attrs.percentage);
        f.percentage = Number.isFinite(pct) ? clamp(Math.round(pct), 0, 100) : (f.on ? 60 : 0);
        dirty = true;
      }
    }

    if (dirty) {
      if (inst.selectedAreaId) renderRoomPopover();
      syncHeaderHUD();
      inst.requestRender();
    }
  };

  // ─── Resize & Visibility Observers ───────────────────────────────────────

  const syncSize = () => {
    const rect = stage.getBoundingClientRect();
    const w = rect.width || stage.clientWidth || 640;
    const h = rect.height || stage.clientHeight || 360;
    // Keep the floor plan clear of the HUD without changing the user's zoom on resize.
    if (fitOverview) overviewScale = clamp(1.6 * h / w, 1.14, 1.9);
    inst.renderer.resize(w, h);
    inst.requestRender();
  };

  if (typeof ResizeObserver !== 'undefined') {
    inst.resizeObserver = new ResizeObserver(syncSize);
    inst.resizeObserver.observe(stage);
  }
  if (typeof IntersectionObserver !== 'undefined') {
    inst.intersectionObserver = new IntersectionObserver(entries => {
      const entry = entries[0];
      if (!entry) return;
      inst.visible = entry.isIntersecting;
      if (inst.visible) inst.requestRender();
    }, { threshold: 0.05 });
    inst.intersectionObserver.observe(container);
  }

  const onVisibilityChange = () => {
    if (!document.hidden && inst.visible) inst.requestRender();
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  inst.dispose = () => {
    if (inst.rafId != null) cancelAnimationFrame(inst.rafId);
    if (inst.resizeObserver) inst.resizeObserver.disconnect();
    if (inst.intersectionObserver) inst.intersectionObserver.disconnect();
    document.removeEventListener('visibilitychange', onVisibilityChange);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointercancel', onPointerUp);
    canvas.removeEventListener('wheel', onWheel);
    container.removeEventListener('click', onContainerClick);
    container.removeEventListener('input', onContainerInput);
    container.removeEventListener('change', onContainerChange);
    inst.renderer.dispose();
    activeInstances.delete(inst);
    delete (container as any).__hdpScene3DMounted;
  };

  (container as any).__hdpScene3DMounted = inst;
  activeInstances.add(inst);
  syncSize();
  syncHeaderHUD();
  if (snapshot.config.custom_model_url) syncCustomModel(snapshot.config.custom_model_url);
  inst.requestRender();

  return inst.dispose;
}

export function mountAllScene3D(root?: ParentNode | null): number {
  const scope = root || (typeof (window as any).hdpGetRoot === 'function' ? (window as any).hdpGetRoot() : document);
  if (!scope || !scope.querySelectorAll) return 0;
  // Prune any detached instances from previous strategy renders
  for (const inst of Array.from(activeInstances)) {
    if (!inst.container.isConnected) inst.dispose();
  }
  let count = 0;
  const nodes = scope.querySelectorAll('[data-hdp-scene3d="true"]') as NodeListOf<HTMLElement>;
  nodes.forEach((el: HTMLElement) => {
    if (!(el as any).__hdpScene3DMounted) {
      if (mountScene3D(el)) count += 1;
    } else {
      count += 1;
    }
  });
  return count;
}

export function notifyScene3DState(entityId: string, stateObj: unknown): void {
  for (const inst of Array.from(activeInstances)) {
    if (!inst.container.isConnected) {
      inst.dispose();
      continue;
    }
    inst.applyLiveState(entityId, stateObj);
  }
}
