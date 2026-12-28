import { escapeAttribute, escapeHTML } from '../utils/html';
import { buildFloorplanAIPrompt, parseFloorplanJSON, serializeFloorplanJSON } from './floorplan-ai-prompt';
import { applyDetectedRectsToRooms, detectRoomsFromImageUrl } from './floorplan-image-detect';
import { formatFloorLabel, isLikelyVirtualArea, isSafeModelUrl } from './floorplan-layout';
import { parseGLBArrayBuffer, type ParsedGLBMesh } from './glb-loader';
import type {
  Scene3DAreaOption,
  Scene3DAvailableEntities,
  Scene3DCameraPreset,
  Scene3DConfig,
  Scene3DRoomModel,
  Scene3DRoomType,
  Scene3DStyle,
  Scene3DWallSide,
} from './types';

type EntityPickerDomain = 'lights' | 'covers' | 'climates' | 'fans';
const ENTITY_PICKER_META: Array<{ key: EntityPickerDomain; field: 'light_entities' | 'cover_entities' | 'climate_entities' | 'fan_entities'; label: string }> = [
  { key: 'lights', field: 'light_entities', label: '灯光' },
  { key: 'covers', field: 'cover_entities', label: '窗帘' },
  { key: 'climates', field: 'climate_entities', label: '空调' },
  { key: 'fans', field: 'fan_entities', label: '风扇' },
];

const FLOOR_PRESETS = [-2, -1, 0, 1, 2, 3, 4];

const STYLE_OPTIONS: Array<{ id: Scene3DStyle; name: string; desc: string; swatch: string }> = [
  { id: 'architectural', name: '极简白模', desc: '苹果建筑沙盘质感', swatch: 'linear-gradient(135deg,#F7F6F2 0%,#DEDBD2 55%,#4F6EF7 100%)' },
  { id: 'nordic_warm', name: '原木暖居', desc: '奶油墙面与暖橡木', swatch: 'linear-gradient(135deg,#F8F0E5 0%,#C8A47B 55%,#D1783D 100%)' },
  { id: 'midnight_glass', name: '暗夜玻璃', desc: '深邃暗调霓虹灯光', swatch: 'linear-gradient(135deg,#0F172A 0%,#28354E 55%,#60A5FA 100%)' },
  { id: 'blueprint_cad', name: '蓝图极客', desc: '建筑工程线框网格', swatch: 'linear-gradient(135deg,#091933 0%,#1E497A 55%,#5CD9FF 100%)' },
];

const ROOM_TYPE_LABELS: Array<{ id: Scene3DRoomType; label: string }> = [
  { id: 'living', label: '客厅' },
  { id: 'bedroom', label: '卧室' },
  { id: 'study', label: '书房' },
  { id: 'kitchen', label: '餐厨' },
  { id: 'bathroom', label: '卫浴' },
  { id: 'balcony', label: '阳台' },
  { id: 'hallway', label: '玄关' },
];

const WALL_LABELS: Array<{ id: Scene3DWallSide; label: string }> = [
  { id: 'north', label: '北窗' },
  { id: 'south', label: '南窗' },
  { id: 'east', label: '东窗' },
  { id: 'west', label: '西窗' },
];

const MODAL_ID = 'hdp-scene3d-customizer-modal';
const UNDERLAY_STORAGE_KEY = 'hdp_s3d_underlay';

interface FloorplanUnderlayState {
  url: string;
  opacity: number;
  community: string;
}

export function isSafeUnderlayUrl(raw: string): boolean {
  const s = String(raw || '').trim();
  if (!s) return false;
  if (s.startsWith('/')) return !s.startsWith('//');
  if (s.startsWith('data:image/')) return true;
  try {
    const u = new URL(s);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export function buildCommunitySearchUrl(provider: 'baidu' | 'bing' | 'ke', query: string): string {
  const trimmed = String(query || '').trim();
  const baseQuery = trimmed ? `${trimmed} 户型图` : '小区 户型图';
  if (provider === 'baidu') {
    return `https://image.baidu.com/search/index?tn=baiduimage&word=${encodeURIComponent(baseQuery)}`;
  }
  if (provider === 'bing') {
    return `https://www.bing.com/images/search?q=${encodeURIComponent(baseQuery)}`;
  }
  return `https://www.ke.com/xiaoqu/rs${encodeURIComponent(trimmed || '户型')}/`;
}

function loadUnderlayState(): FloorplanUnderlayState {
  try {
    const raw = localStorage.getItem(UNDERLAY_STORAGE_KEY);
    if (!raw) return { url: '', opacity: 45, community: '' };
    const parsed = JSON.parse(raw) as Partial<FloorplanUnderlayState>;
    const url = typeof parsed.url === 'string' && isSafeUnderlayUrl(parsed.url) ? parsed.url : '';
    const opacity = Math.max(0, Math.min(90, Number.isFinite(Number(parsed.opacity)) ? Number(parsed.opacity) : 45));
    const community = typeof parsed.community === 'string' ? parsed.community : '';
    return { url, opacity, community };
  } catch {
    return { url: '', opacity: 45, community: '' };
  }
}

function saveUnderlayState(state: FloorplanUnderlayState): boolean {
  try {
    if (!state.url && !state.community) {
      localStorage.removeItem(UNDERLAY_STORAGE_KEY);
      return true;
    }
    localStorage.setItem(UNDERLAY_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

function findThemeHost(): Element | null {
  const hdpRoot = typeof (window as any).hdpGetRoot === 'function' ? (window as any).hdpGetRoot() : null;
  if (hdpRoot) return hdpRoot;
  const v6Host = document.querySelector('hdp-v6-app');
  if (v6Host?.shadowRoot) {
    return v6Host.shadowRoot.querySelector('.app') || v6Host;
  }
  return document.documentElement;
}

export interface Scene3DCustomizerCallbacks {
  initialConfig: Scene3DConfig;
  currentRooms: Scene3DRoomModel[];
  allAreas?: Scene3DAreaOption[];
  availableEntities?: Scene3DAvailableEntities;
  onCustomModelParsed?: (mesh: ParsedGLBMesh | null, url: string) => void;
  onPreview: (draft: Scene3DConfig) => void;
  onSave: (draft: Scene3DConfig) => void;
  onResetAuto: () => Scene3DConfig;
  onCancel: () => void;
}

function buildModalCSS(): string {
  return `
    #${MODAL_ID} {
      position: fixed;
      inset: 0;
      z-index: 10002;
      background: rgba(10, 15, 28, 0.56);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      font-family: var(--hdp-font, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
    }
    #${MODAL_ID} * { box-sizing: border-box; }
    #${MODAL_ID} .s3c-dialog {
      width: min(860px, 96vw);
      max-height: min(86dvh, 760px);
      display: flex;
      flex-direction: column;
      border-radius: 18px;
      background: var(--hdp-modal-bg, var(--hdp-card-bg, #ffffff));
      color: var(--hdp-text, #1A1D26);
      border: 1px solid var(--hdp-border, rgba(0, 0, 0, 0.1));
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.34);
      overflow: hidden;
    }
    #${MODAL_ID} .s3c-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 16px 20px;
      border-bottom: 1px solid var(--hdp-border, rgba(0, 0, 0, 0.08));
    }
    #${MODAL_ID} .s3c-title {
      font-size: 16px;
      font-weight: 800;
      letter-spacing: -0.02em;
    }
    #${MODAL_ID} .s3c-sub {
      font-size: 12px;
      color: var(--hdp-text-muted, #6B7280);
      margin-top: 2px;
    }
    #${MODAL_ID} .s3c-close {
      appearance: none;
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: 1px solid var(--hdp-border, rgba(0,0,0,0.1));
      background: var(--hdp-control-bg, rgba(127,127,127,0.08));
      color: inherit;
      font-size: 18px;
      cursor: pointer;
    }
    #${MODAL_ID} .s3c-body {
      padding: 18px 20px;
      overflow: auto;
      display: grid;
      gap: 18px;
    }
    #${MODAL_ID} .s3c-section-title {
      font-size: 12px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--hdp-text-secondary, #4B5563);
      margin-bottom: 8px;
    }
    #${MODAL_ID} .s3c-styles {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 10px;
    }
    @media (max-width: 640px) {
      #${MODAL_ID} .s3c-styles { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    #${MODAL_ID} .s3c-style-btn {
      appearance: none;
      text-align: left;
      padding: 10px;
      border-radius: 12px;
      border: 1.5px solid var(--hdp-border, rgba(0,0,0,0.1));
      background: var(--hdp-surface-card, var(--hdp-card-bg, #fff));
      color: inherit;
      cursor: pointer;
      transition: all 0.16s ease;
    }
    #${MODAL_ID} .s3c-style-btn[data-active="true"] {
      border-color: var(--hdp-primary, #4F6EF7);
      box-shadow: 0 0 0 3px var(--hdp-primary-light, rgba(79,110,247,0.16));
    }
    #${MODAL_ID} .s3c-swatch {
      height: 28px;
      border-radius: 8px;
      margin-bottom: 8px;
      border: 1px solid rgba(127,127,127,0.18);
    }
    #${MODAL_ID} .s3c-style-name { font-size: 13px; font-weight: 700; display: block; }
    #${MODAL_ID} .s3c-style-desc { font-size: 11px; color: var(--hdp-text-muted, #6B7280); display: block; margin-top: 2px; }
    #${MODAL_ID} .s3c-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
    }
    #${MODAL_ID} .s3c-compass-box {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
      padding: 12px 14px;
      border-radius: 12px;
      border: 1px solid var(--hdp-border, rgba(0,0,0,0.1));
      background: var(--hdp-surface-muted, rgba(127,127,127,0.06));
    }
    #${MODAL_ID} .s3c-compass-dial {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      border: 1.5px solid var(--hdp-primary, #4F6EF7);
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 10px;
      font-weight: 800;
      color: var(--hdp-primary, #4F6EF7);
      flex-shrink: 0;
    }
    #${MODAL_ID} .s3c-compass-needle {
      position: absolute;
      inset: 4px;
      display: flex;
      justify-content: center;
      pointer-events: none;
    }
    #${MODAL_ID} .s3c-compass-needle::before {
      content: 'N';
      font-size: 9px;
      line-height: 1;
      color: #EF4444;
      font-weight: 900;
    }
    #${MODAL_ID} .s3c-pill {
      appearance: none;
      padding: 6px 11px;
      border-radius: 999px;
      border: 1px solid var(--hdp-border, rgba(0,0,0,0.12));
      background: var(--hdp-surface-card, var(--hdp-card-bg, #fff));
      color: inherit;
      font: inherit;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    #${MODAL_ID} .s3c-pill[data-active="true"] {
      background: var(--hdp-primary, #4F6EF7);
      border-color: var(--hdp-primary, #4F6EF7);
      color: #fff;
    }
    #${MODAL_ID} .s3c-editor-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.25fr) minmax(240px, 1fr);
      gap: 14px;
    }
    @media (max-width: 720px) {
      #${MODAL_ID} .s3c-editor-grid { grid-template-columns: 1fr; }
    }
    #${MODAL_ID} .s3c-underlay-panel {
      display: grid;
      gap: 8px;
      padding: 10px 12px;
      margin-bottom: 10px;
      border-radius: 12px;
      border: 1px solid var(--hdp-border, rgba(0,0,0,0.1));
      background: var(--hdp-surface-muted, rgba(127,127,127,0.05));
    }
    #${MODAL_ID} .s3c-underlay-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }
    #${MODAL_ID} .s3c-input {
      flex: 1 1 200px;
      min-width: 0;
      padding: 7px 10px;
      border-radius: 9px;
      border: 1px solid var(--hdp-border, rgba(0,0,0,0.15));
      background: var(--hdp-surface-card, var(--hdp-card-bg, #fff));
      color: inherit;
      font: inherit;
      font-size: 12px;
    }
    #${MODAL_ID} .s3c-file-label {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      padding: 6px 11px;
      border-radius: 999px;
      border: 1px solid var(--hdp-border, rgba(0,0,0,0.14));
      background: var(--hdp-surface-card, var(--hdp-card-bg, #fff));
      color: inherit;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
    }
    #${MODAL_ID} .s3c-file-label input[type="file"] {
      display: none;
    }
    #${MODAL_ID} .s3c-underlay-note {
      font-size: 11px;
      line-height: 1.45;
      color: var(--hdp-text-muted, #6B7280);
    }
    #${MODAL_ID} .s3c-pill--accent {
      background: color-mix(in srgb, var(--hdp-primary, #4F6EF7) 14%, transparent);
      border-color: color-mix(in srgb, var(--hdp-primary, #4F6EF7) 42%, transparent);
      color: var(--hdp-primary, #4F6EF7);
    }
    #${MODAL_ID} .s3c-json-area {
      width: 100%;
      min-height: 92px;
      padding: 8px 10px;
      border-radius: 9px;
      border: 1px solid var(--hdp-border, rgba(0,0,0,0.15));
      background: var(--hdp-surface-card, var(--hdp-card-bg, #fff));
      color: inherit;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 11px;
      line-height: 1.45;
      resize: vertical;
    }
    #${MODAL_ID} .s3c-area-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    #${MODAL_ID} .s3c-area-chip {
      appearance: none;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 5px 10px;
      border-radius: 999px;
      border: 1px solid var(--hdp-border, rgba(0,0,0,0.14));
      background: var(--hdp-surface-card, var(--hdp-card-bg, #fff));
      color: inherit;
      font: inherit;
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
    }
    #${MODAL_ID} .s3c-area-chip[data-hidden="true"] {
      opacity: 0.48;
      text-decoration: line-through;
      border-style: dashed;
    }
    #${MODAL_ID} .s3c-area-chip small {
      font-size: 10px;
      color: var(--hdp-text-muted, #6B7280);
    }
    #${MODAL_ID} .s3c-underlay-img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: contain;
      pointer-events: none;
      z-index: 0;
    }
    #${MODAL_ID} .s3c-plan-canvas {
      position: relative;
      min-height: 260px;
      border-radius: 12px;
      border: 1px solid var(--hdp-border, rgba(0,0,0,0.1));
      background:
        linear-gradient(to right, rgba(127,127,127,0.08) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(127,127,127,0.08) 1px, transparent 1px),
        var(--hdp-surface-muted, rgba(127,127,127,0.05));
      background-size: 24px 24px;
      overflow: hidden;
      padding: 12px;
    }
    #${MODAL_ID} .s3c-room-block {
      position: absolute;
      z-index: 1;
      border-radius: 8px;
      border: 1.5px solid var(--hdp-border, rgba(79,110,247,0.28));
      background: var(--hdp-surface-card, rgba(255,255,255,0.9));
      color: inherit;
      font: inherit;
      font-size: 11px;
      font-weight: 700;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      padding: 4px;
      text-align: center;
      transition: border-color 0.14s ease, box-shadow 0.14s ease, background 0.14s ease;
    }
    #${MODAL_ID} .s3c-plan-canvas[data-has-underlay="true"] .s3c-room-block {
      background: color-mix(in srgb, var(--hdp-surface-card, #ffffff) 62%, transparent);
      border-color: color-mix(in srgb, var(--hdp-primary, #4F6EF7) 68%, transparent);
      backdrop-filter: blur(2px);
    }
    #${MODAL_ID} .s3c-room-block[data-selected="true"] {
      border-color: var(--hdp-primary, #4F6EF7);
      box-shadow: 0 0 0 3px var(--hdp-primary-light, rgba(79,110,247,0.2));
      z-index: 2;
    }
    #${MODAL_ID} .s3c-room-block small {
      font-size: 10px;
      font-weight: 500;
      color: var(--hdp-text-muted, #6B7280);
    }
    #${MODAL_ID} .s3c-room-block {
      touch-action: none;
      cursor: grab;
      user-select: none;
    }
    #${MODAL_ID} .s3c-room-block:active { cursor: grabbing; }
    #${MODAL_ID} .s3c-room-resize {
      position: absolute;
      right: 1px;
      bottom: 1px;
      width: 12px;
      height: 12px;
      border-radius: 3px 0 6px 0;
      background: var(--hdp-primary, #4F6EF7);
      opacity: 0.78;
      cursor: nwse-resize;
      border: 1px solid #fff;
    }
    #${MODAL_ID} .s3c-room-resize:hover { opacity: 1; }
    #${MODAL_ID} .s3c-bind-box {
      border-top: 1px dashed var(--hdp-border, rgba(0,0,0,0.12));
      padding-top: 8px;
    }
    #${MODAL_ID} .s3c-bind-box summary {
      font-size: 11px;
      font-weight: 700;
      color: var(--hdp-text-secondary, #4B5563);
      cursor: pointer;
      user-select: none;
    }
    #${MODAL_ID} .s3c-bind-list {
      max-height: 132px;
      overflow-y: auto;
      display: grid;
      gap: 4px;
      margin-top: 6px;
    }
    #${MODAL_ID} .s3c-bind-item {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 4px 6px;
      border-radius: 7px;
      border: 1px solid var(--hdp-border, rgba(0,0,0,0.1));
      background: var(--hdp-surface-card, var(--hdp-card-bg, #fff));
      font-size: 11px;
      cursor: pointer;
    }
    #${MODAL_ID} .s3c-bind-item input { margin: 0; accent-color: var(--hdp-primary, #4F6EF7); }
    #${MODAL_ID} .s3c-bind-badge {
      margin-left: auto;
      padding: 1px 5px;
      border-radius: 999px;
      font-size: 9.5px;
      font-weight: 700;
      color: var(--hdp-primary, #4F6EF7);
      background: color-mix(in srgb, var(--hdp-primary, #4F6EF7) 14%, transparent);
    }
    #${MODAL_ID} .s3c-inspector {
      padding: 12px;
      border-radius: 12px;
      border: 1px solid var(--hdp-border, rgba(0,0,0,0.1));
      background: var(--hdp-surface-muted, rgba(127,127,127,0.05));
      display: grid;
      gap: 10px;
      align-content: start;
    }
    #${MODAL_ID} .s3c-num-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
    }
    #${MODAL_ID} .s3c-field {
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: 11px;
      font-weight: 600;
      color: var(--hdp-text-secondary, #4B5563);
    }
    #${MODAL_ID} .s3c-field input,
    #${MODAL_ID} .s3c-field select {
      width: 100%;
      padding: 6px 8px;
      border-radius: 8px;
      border: 1px solid var(--hdp-border, rgba(0,0,0,0.15));
      background: var(--hdp-surface-card, var(--hdp-card-bg, #fff));
      color: inherit;
      font: inherit;
      font-size: 12px;
    }
    #${MODAL_ID} .s3c-foot {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 14px 20px;
      border-top: 1px solid var(--hdp-border, rgba(0,0,0,0.08));
    }
    #${MODAL_ID} .s3c-btn {
      appearance: none;
      padding: 9px 16px;
      border-radius: 10px;
      border: 1px solid var(--hdp-border, rgba(0,0,0,0.14));
      background: var(--hdp-control-bg, transparent);
      color: inherit;
      font: inherit;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
    }
    #${MODAL_ID} .s3c-btn--primary {
      background: var(--hdp-primary, #4F6EF7);
      border-color: var(--hdp-primary, #4F6EF7);
      color: #fff;
    }
  `;
}

export function openScene3DCustomizerModal(callbacks: Scene3DCustomizerCallbacks): void {
  const existing = document.getElementById(MODAL_ID);
  if (existing) existing.remove();

  // Clone draft from initial config + current resolved rooms
  const initialHidden = new Set(callbacks.initialConfig.hidden_areas || []);
  const roomById = new Map(callbacks.currentRooms.map(r => [r.area_id, r]));
  const allAreasList: Scene3DAreaOption[] = (callbacks.allAreas && callbacks.allAreas.length > 0)
    ? callbacks.allAreas.map(a => ({ ...a, hidden: initialHidden.has(a.area_id) || a.hidden }))
    : callbacks.currentRooms.map(r => ({
      area_id: r.area_id,
      name: r.name,
      floor: r.floor,
      hidden: initialHidden.has(r.area_id),
      virtual_hint: isLikelyVirtualArea(r.name, r.area_id),
    }));

  const initialRoomsById = new Map((callbacks.initialConfig.rooms || []).map(r => [r.area_id, r]));
  const draft: Scene3DConfig = {
    style: callbacks.initialConfig.style || 'architectural',
    north_angle: Number(callbacks.initialConfig.north_angle || 0),
    camera_preset: callbacks.initialConfig.camera_preset || 'iso',
    show_labels: callbacks.initialConfig.show_labels !== false,
    show_time_scrubber: callbacks.initialConfig.show_time_scrubber !== false,
    floor_spacing: callbacks.initialConfig.floor_spacing ?? 2.9,
    hidden_areas: Array.from(initialHidden),
    custom_model_url: callbacks.initialConfig.custom_model_url || '',
    rooms: allAreasList.map(a => {
      const existing = roomById.get(a.area_id);
      const ov = initialRoomsById.get(a.area_id);
      if (existing) {
        return {
          area_id: existing.area_id,
          label: existing.name,
          room_type: existing.room_type,
          floor: existing.floor,
          x: existing.x,
          y: existing.y,
          w: existing.w,
          h: existing.h,
          windows: [...existing.windows],
          light_entities: ov?.light_entities ? [...ov.light_entities] : undefined,
          cover_entities: ov?.cover_entities ? [...ov.cover_entities] : undefined,
          climate_entities: ov?.climate_entities ? [...ov.climate_entities] : undefined,
          fan_entities: ov?.fan_entities ? [...ov.fan_entities] : undefined,
        };
      }
      return {
        area_id: a.area_id,
        label: a.name,
        room_type: 'living' as Scene3DRoomType,
        floor: a.floor,
        x: 0,
        y: 0,
        w: 2.5,
        h: 2,
        windows: ['south'] as Scene3DWallSide[],
      };
    }),
  };

  const defaultEditFloor = (() => {
    const visibleInit = callbacks.currentRooms;
    const levels = Array.from(new Set(visibleInit.map(r => r.floor))).sort((a, b) => a - b);
    if (levels.includes(1)) return 1;
    const counts = new Map<number, number>();
    for (const r of visibleInit) counts.set(r.floor, (counts.get(r.floor) || 0) + 1);
    let best = levels[0] ?? 1;
    let bestCount = -1;
    for (const lvl of levels) {
      const c = counts.get(lvl) || 0;
      if (c > bestCount) { bestCount = c; best = lvl; }
    }
    return best;
  })();

  let editingFloor = defaultEditFloor;
  let selectedAreaId = callbacks.currentRooms.find(r => r.floor === defaultEditFloor)?.area_id || callbacks.currentRooms[0]?.area_id || draft.rooms?.[0]?.area_id || '';
  const underlay: FloorplanUnderlayState = loadUnderlayState();
  let underlayHint = '';
  let modelHint = '';
  let aiJsonHint = '';
  let aiJsonText = '';
  let detecting = false;
  let pickerOpen = false;
  let pickerDomain: EntityPickerDomain = 'lights';
  let pickerQuery = '';
  let activeCanvasScale = { padPct: 6, scaleX: 1, scaleY: 1, spanX: 4, spanY: 3 };
  let suppressNextRoomClick = false;

  const overlay = document.createElement('div');
  overlay.id = MODAL_ID;
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', '定制 3D 光影户型');

  // Copy computed HDP CSS variables from v5 #hdp-root or v6 <hdp-v6-app> shadow host
  const themeHost = findThemeHost();
  if (themeHost && typeof getComputedStyle === 'function') {
    const cs = getComputedStyle(themeHost);
    for (const token of [
      '--hdp-modal-bg', '--hdp-card-bg', '--hdp-surface-card', '--hdp-surface-muted',
      '--hdp-control-bg', '--hdp-text', '--hdp-text-secondary', '--hdp-text-muted',
      '--hdp-border', '--hdp-primary', '--hdp-primary-light', '--hdp-font',
    ]) {
      const val = cs.getPropertyValue(token).trim();
      if (val) overlay.style.setProperty(token, val);
    }
  }

  const close = (revert: boolean) => {
    document.removeEventListener('keydown', onKeyDown, true);
    overlay.remove();
    if (revert) callbacks.onCancel();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      close(true);
    }
  };

  const emitPreview = () => {
    callbacks.onPreview({
      ...draft,
      rooms: draft.rooms?.map(r => ({ ...r, windows: r.windows ? [...r.windows] : [] })),
    });
  };

  const renderModal = () => {
    const hiddenSet = new Set(draft.hidden_areas || []);
    const allDraftRooms = draft.rooms || [];
    const visibleRooms = allDraftRooms.filter(r => !hiddenSet.has(r.area_id));
    const availableFloors = Array.from(new Set(visibleRooms.map(r => r.floor ?? 1))).sort((a, b) => a - b);
    if (!availableFloors.includes(editingFloor)) {
      editingFloor = availableFloors[0] ?? 1;
    }
    const rooms = visibleRooms.filter(r => (r.floor ?? 1) === editingFloor);
    const selected = rooms.find(r => r.area_id === selectedAreaId) || rooms[0] || visibleRooms[0];
    if (selected) selectedAreaId = selected.area_id;

    // Fit rooms on the active editing floor into 2D preview canvas
    let maxX = 4;
    let maxY = 3;
    for (const r of rooms) {
      maxX = Math.max(maxX, r.x + r.w);
      maxY = Math.max(maxY, r.y + r.h);
    }
    const padPct = 6;
    const spanX = Math.max(4, maxX);
    const spanY = Math.max(3, maxY);
    const scaleX = (100 - padPct * 2) / spanX;
    const scaleY = (100 - padPct * 2) / spanY;
    activeCanvasScale = { padPct, scaleX, scaleY, spanX, spanY };

    const blocksHTML = rooms.map(r => {
      const left = padPct + r.x * scaleX;
      const top = padPct + r.y * scaleY;
      const width = Math.max(10, r.w * scaleX);
      const height = Math.max(12, r.h * scaleY);
      const wins = (r.windows || []).length;
      const isSel = r.area_id === selectedAreaId;
      const handle = isSel ? `<span class="s3c-room-resize" data-s3c-resize="${escapeAttribute(r.area_id)}" title="拖动调整房间尺寸"></span>` : '';
      return `<button type="button" class="s3c-room-block" data-s3c-room="${escapeAttribute(r.area_id)}" data-selected="${isSel ? 'true' : 'false'}" style="left:${left.toFixed(1)}%;top:${top.toFixed(1)}%;width:${width.toFixed(1)}%;height:${height.toFixed(1)}%;">
        <span>${escapeHTML(r.label || r.area_id)}</span>
        <small>${r.w}×${r.h}m · ${wins}窗</small>
        ${handle}
      </button>`;
    }).join('');

    const styleCardsHTML = STYLE_OPTIONS.map(st => `
      <button type="button" class="s3c-style-btn" data-s3c-style="${st.id}" data-active="${draft.style === st.id ? 'true' : 'false'}">
        <div class="s3c-swatch" style="background:${st.swatch}"></div>
        <span class="s3c-style-name">${st.name}</span>
        <span class="s3c-style-desc">${st.desc}</span>
      </button>
    `).join('');

    const floorFilterHTML = availableFloors.length > 0
      ? `<div class="s3c-row" style="margin-bottom:8px;">
          <span style="font-size:11px;font-weight:700;color:var(--hdp-text-secondary,#4B5563);">当前编辑楼层：</span>
          ${availableFloors.map(lvl => `<button type="button" class="s3c-pill" data-s3c-edit-floor="${lvl}" data-active="${editingFloor === lvl ? 'true' : 'false'}">${escapeHTML(formatFloorLabel(lvl))}</button>`).join('')}
        </div>`
      : '';

    const areaChipsHTML = allAreasList.map(a => {
      const isHidden = hiddenSet.has(a.area_id);
      const tag = a.virtual_hint ? '<small>· 虚拟</small>' : '';
      return `<button type="button" class="s3c-area-chip" data-s3c-toggle-area="${escapeAttribute(a.area_id)}" data-hidden="${isHidden ? 'true' : 'false'}" title="点击切换该空间是否在 3D 户型中显示">
        <span>${isHidden ? '✕' : '✓'} ${escapeHTML(a.name)}</span>${tag}
      </button>`;
    }).join('');

    const northAngle = Number(draft.north_angle || 0);
    const floorOptions = Array.from(new Set([...FLOOR_PRESETS, ...(availableFloors || [])])).sort((a, b) => a - b);
    const inspectorHTML = selected
      ? `
        <div style="font-size:13px;font-weight:800;">选中房间：${escapeHTML(selected.label || selected.area_id)}</div>
        <div class="s3c-num-grid">
          <div class="s3c-field">
            <span>房间类型（家具）</span>
            <select data-s3c-room-type>
              ${ROOM_TYPE_LABELS.map(t => `<option value="${t.id}"${selected.room_type === t.id ? ' selected' : ''}>${t.label}</option>`).join('')}
            </select>
          </div>
          <div class="s3c-field">
            <span>所属楼层</span>
            <select data-s3c-room-floor>
              ${floorOptions.map(lvl => `<option value="${lvl}"${(selected.floor ?? 1) === lvl ? ' selected' : ''}>${escapeHTML(formatFloorLabel(lvl))}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="s3c-num-grid">
          <label class="s3c-field"><span>位置 X (m)</span><input type="number" step="0.1" min="0" max="24" value="${selected.x}" data-s3c-dim="x"></label>
          <label class="s3c-field"><span>位置 Y (m)</span><input type="number" step="0.1" min="0" max="24" value="${selected.y}" data-s3c-dim="y"></label>
          <label class="s3c-field"><span>宽度 W (m)</span><input type="number" step="0.1" min="1.5" max="10" value="${selected.w}" data-s3c-dim="w"></label>
          <label class="s3c-field"><span>进深 H (m)</span><input type="number" step="0.1" min="1.5" max="10" value="${selected.h}" data-s3c-dim="h"></label>
        </div>
        <div>
          <div style="font-size:11px;font-weight:600;color:var(--hdp-text-secondary,#4B5563);margin-bottom:6px;">开窗墙面（影响阳光射入与窗帘）</div>
          <div class="s3c-row">
            ${WALL_LABELS.map(wl => {
              const on = (selected.windows || []).includes(wl.id);
              return `<button type="button" class="s3c-pill" data-s3c-wall="${wl.id}" data-active="${on ? 'true' : 'false'}">${wl.label}</button>`;
            }).join('')}
          </div>
        </div>
        ${callbacks.availableEntities ? (() => {
          const meta = ENTITY_PICKER_META.find(m => m.key === pickerDomain) || ENTITY_PICKER_META[0];
          const allOpts = callbacks.availableEntities![meta.key] || [];
          const q = pickerQuery.trim().toLowerCase();
          const filtered = allOpts
            .filter(o => !q || o.name.toLowerCase().includes(q) || o.entity_id.toLowerCase().includes(q))
            .sort((a, b) => Number(b.area_id === selected.area_id) - Number(a.area_id === selected.area_id) || a.name.localeCompare(b.name));
          const pinnedIds = selected[meta.field] || [];
          const totalPinned = ENTITY_PICKER_META.reduce((s, m) => s + ((selected[m.field] || []).length), 0);
          const listHTML = filtered.slice(0, 60).map(opt => {
            const checked = pinnedIds.includes(opt.entity_id);
            const isLocal = opt.area_id === selected.area_id;
            return `<label class="s3c-bind-item">
              <input type="checkbox" data-s3c-bind-entity="${escapeAttribute(opt.entity_id)}" data-field="${meta.field}"${checked ? ' checked' : ''}>
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHTML(opt.name)}</span>
              ${isLocal ? '<span class="s3c-bind-badge">本区</span>' : ''}
            </label>`;
          }).join('');
          return `
            <details class="s3c-bind-box" data-s3c-bind-details${pickerOpen ? ' open' : ''}>
              <summary>绑定实体（可选${totalPinned ? ` · 已自定义 ${totalPinned} 项` : ' · 自动匹配'}）</summary>
              <div style="display:grid;gap:6px;margin-top:8px;">
                <div class="s3c-row" style="gap:4px;">
                  ${ENTITY_PICKER_META.map(m => {
                    const cnt = (selected[m.field] || []).length;
                    return `<button type="button" class="s3c-pill" style="padding:3px 9px;font-size:11px;" data-s3c-picker-domain="${m.key}" data-active="${pickerDomain === m.key ? 'true' : 'false'}">${m.label}${cnt ? ` (${cnt})` : ''}</button>`;
                  }).join('')}
                  ${totalPinned ? '<button type="button" class="s3c-pill" style="padding:3px 9px;font-size:11px;margin-left:auto;" data-s3c-picker-reset>恢复自动</button>' : ''}
                </div>
                <input type="search" class="s3c-input" style="padding:5px 8px;font-size:11px;" data-s3c-picker-search placeholder="筛选${meta.label}名称或 ID…" value="${escapeAttribute(pickerQuery)}">
                <div class="s3c-bind-list">${listHTML || '<div style="font-size:11px;color:var(--hdp-text-muted);padding:4px 0;">无匹配实体</div>'}</div>
              </div>
            </details>
          `;
        })() : ''}
      `
      : '<div style="font-size:12px;color:var(--hdp-text-muted)">暂无可编辑房间</div>';

    overlay.innerHTML = `
      <style>${buildModalCSS()}</style>
      <div class="s3c-dialog">
        <div class="s3c-head">
          <div>
            <div class="s3c-title">千人千面 · 定制 3D 光影户型</div>
            <div class="s3c-sub">实时预览风格、罗盘朝向与房间开窗，保存后同步至 Lovelace 与分享码</div>
          </div>
          <button type="button" class="s3c-close" data-s3c-action="cancel" aria-label="关闭定制窗口">×</button>
        </div>
        <div class="s3c-body">
          <div>
            <div class="s3c-section-title">1. 美术风格</div>
            <div class="s3c-styles">${styleCardsHTML}</div>
          </div>
          <div>
            <div class="s3c-section-title">2. 房屋朝向罗盘（校准真实太阳入射角）</div>
            <div class="s3c-compass-box">
              <div class="s3c-compass-dial">
                <span class="s3c-compass-needle" style="transform:rotate(${northAngle}deg)"></span>
                <span>${northAngle}°</span>
              </div>
              <input type="range" min="0" max="355" step="5" value="${northAngle}" data-s3c-north style="flex:1;min-width:140px;accent-color:var(--hdp-primary,#4F6EF7);">
              <div class="s3c-row">
                ${[
                  { deg: 0, label: '坐北朝南' },
                  { deg: 90, label: '坐西朝东' },
                  { deg: 180, label: '坐南朝北' },
                  { deg: 270, label: '坐东朝西' },
                ].map(p => `<button type="button" class="s3c-pill" data-s3c-north-preset="${p.deg}" data-active="${northAngle === p.deg ? 'true' : 'false'}">${p.label}</button>`).join('')}
              </div>
            </div>
          </div>
          <div>
            <div class="s3c-section-title">3. 可视化户型编排（支持小区搜索、底图描图、自动识别生成布局与多楼层）</div>
            <div class="s3c-underlay-panel">
              <div class="s3c-underlay-row">
                <input
                  type="search"
                  class="s3c-input"
                  data-s3c-community
                  placeholder="输入小区名/户型，如：万科翡翠公园 3室2厅"
                  value="${escapeAttribute(underlay.community)}"
                >
                <button type="button" class="s3c-pill" data-s3c-search="baidu">百度图片</button>
                <button type="button" class="s3c-pill" data-s3c-search="bing">必应图片</button>
                <button type="button" class="s3c-pill" data-s3c-search="ke">贝壳找房</button>
              </div>
              <div class="s3c-underlay-row">
                <label class="s3c-file-label">
                  导入本地户型图
                  <input type="file" accept="image/*" data-s3c-underlay-file>
                </label>
                <input
                  type="url"
                  class="s3c-input"
                  data-s3c-underlay-url
                  placeholder="或粘贴图片链接（https:// 或 /local/...）"
                  value="${escapeAttribute(underlay.url.startsWith('data:') ? '' : underlay.url)}"
                >
                <label class="s3c-underlay-row" style="gap:6px;font-size:11px;font-weight:600;color:var(--hdp-text-secondary,#4B5563);">
                  <span>透明度</span>
                  <input type="range" min="0" max="90" step="5" value="${underlay.opacity}" data-s3c-underlay-opacity style="width:76px;accent-color:var(--hdp-primary,#4F6EF7);">
                  <span data-s3c-underlay-opacity-val style="min-width:28px;font-variant-numeric:tabular-nums;">${underlay.opacity}%</span>
                </label>
                ${underlay.url ? `<button type="button" class="s3c-pill s3c-pill--accent" data-s3c-detect-rooms${detecting ? ' disabled' : ''}>${detecting ? '识别中…' : '✦ 从底图生成布局'}</button>` : ''}
                ${underlay.url ? '<button type="button" class="s3c-pill" data-s3c-underlay-clear>清除底图</button>' : ''}
              </div>
              ${underlayHint ? `<div class="s3c-underlay-note">${escapeHTML(underlayHint)}</div>` : ''}
            </div>
            ${floorFilterHTML}
            <div class="s3c-editor-grid">
              <div class="s3c-plan-canvas" data-has-underlay="${underlay.url ? 'true' : 'false'}">
                ${underlay.url ? `<img class="s3c-underlay-img" src="${escapeAttribute(underlay.url)}" alt="户型底图" style="opacity:${(underlay.opacity / 100).toFixed(2)};">` : ''}
                ${blocksHTML}
              </div>
              <div class="s3c-inspector">${inspectorHTML}</div>
            </div>
            <div class="s3c-underlay-panel" style="margin-top:10px;margin-bottom:0;">
              <div class="s3c-underlay-row" style="justify-content:space-between;">
                <span style="font-size:12px;font-weight:700;">AI 读图生成精确户型 / JSON 导入导出</span>
                <div class="s3c-underlay-row" style="gap:6px;">
                  <button type="button" class="s3c-pill s3c-pill--accent" data-s3c-copy-ai-prompt>✦ 复制 AI 读图提示词</button>
                  <button type="button" class="s3c-pill" data-s3c-export-json>导出当前 JSON</button>
                  <button type="button" class="s3c-pill" data-s3c-import-json>导入并预览</button>
                </div>
              </div>
              <textarea
                class="s3c-json-area"
                data-s3c-json-input
                placeholder="将 AI 识别户型图返回的 JSON（支持直接粘贴 json 代码块）粘贴到此，点击「导入并预览」即可 1:1 还原比例与朝向…"
              >${escapeHTML(aiJsonText)}</textarea>
              <div class="s3c-underlay-note">${escapeHTML(aiJsonHint || '推荐：复制提示词后与 CAD / 贝壳户型图一并发给 Gemini、ChatGPT 或豆包，无需裁剪修图即可生成精确房间比例。')}</div>
            </div>
          </div>
          <div>
            <div class="s3c-row" style="justify-content:space-between;margin-bottom:8px;">
              <div class="s3c-section-title" style="margin-bottom:0;">4. 空间显示（可隐藏机柜/弱电等虚拟空间）</div>
              <button type="button" class="s3c-pill" data-s3c-auto-hide-virtual>一键隐藏虚拟空间</button>
            </div>
            <div class="s3c-area-grid">${areaChipsHTML}</div>
          </div>
          <div>
            <div class="s3c-section-title">5. 第三方 3D 户型模型（可选，支持 .glb 二进制格式）</div>
            <div class="s3c-underlay-panel" style="margin-bottom:0;">
              <div class="s3c-underlay-row">
                <label class="s3c-file-label">
                  本地预览 .glb
                  <input type="file" accept=".glb,model/gltf-binary" data-s3c-glb-file>
                </label>
                <input
                  type="url"
                  class="s3c-input"
                  data-s3c-glb-url
                  placeholder="填写持久化模型路径（如 /local/home.glb 或 https://...）"
                  value="${escapeAttribute(draft.custom_model_url || '')}"
                >
                ${draft.custom_model_url ? '<button type="button" class="s3c-pill" data-s3c-glb-clear>恢复程序户型</button>' : ''}
              </div>
              <div class="s3c-underlay-note">${escapeHTML(modelHint || '支持 Sweet Home 3D / Blender / 酷家乐导出的 glTF 2.0 (.glb) 文件；加载后自动接收实时太阳光影与房间灯光。')}</div>
            </div>
          </div>
          <div>
            <div class="s3c-section-title">6. 默认视角、层间距与显示项</div>
            <div class="s3c-row">
              ${([
                { id: 'iso', label: '斜45° 沙盘' },
                { id: 'top', label: '俯视平面' },
                { id: 'low', label: '低角沉浸' },
              ] as Array<{ id: Scene3DCameraPreset; label: string }>).map(cam =>
                `<button type="button" class="s3c-pill" data-s3c-cam="${cam.id}" data-active="${draft.camera_preset === cam.id ? 'true' : 'false'}">${cam.label}</button>`,
              ).join('')}
              <button type="button" class="s3c-pill" data-s3c-toggle="show_labels" data-active="${draft.show_labels !== false ? 'true' : 'false'}">房间浮动标签</button>
              <button type="button" class="s3c-pill" data-s3c-toggle="show_time_scrubber" data-active="${draft.show_time_scrubber !== false ? 'true' : 'false'}">24h 光影时间轴</button>
              <label class="s3c-underlay-row" style="gap:6px;font-size:11px;font-weight:600;color:var(--hdp-text-secondary,#4B5563);">
                <span>叠放层间距</span>
                <input type="range" min="2.0" max="5.0" step="0.1" value="${draft.floor_spacing ?? 2.9}" data-s3c-floor-spacing style="width:92px;accent-color:var(--hdp-primary,#4F6EF7);">
                <span data-s3c-floor-spacing-val style="min-width:34px;font-variant-numeric:tabular-nums;">${(draft.floor_spacing ?? 2.9).toFixed(1)}m</span>
              </label>
            </div>
          </div>
        </div>
        <div class="s3c-foot">
          <button type="button" class="s3c-btn" data-s3c-action="reset">恢复自动户型</button>
          <div class="s3c-row">
            <button type="button" class="s3c-btn" data-s3c-action="cancel">取消</button>
            <button type="button" class="s3c-btn s3c-btn--primary" data-s3c-action="save">保存并应用</button>
          </div>
        </div>
      </div>
    `;
  };

  overlay.addEventListener('click', e => {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    if (target === overlay) {
      close(true);
      return;
    }
    const actionBtn = target.closest('[data-s3c-action]') as HTMLElement | null;
    if (actionBtn) {
      const act = actionBtn.getAttribute('data-s3c-action');
      if (act === 'cancel') close(true);
      else if (act === 'save') {
        callbacks.onSave({
          ...draft,
          rooms: draft.rooms?.map(r => ({ ...r, windows: r.windows ? [...r.windows] : [] })),
        });
        close(false);
      } else if (act === 'reset') {
        const fresh = callbacks.onResetAuto();
        draft.style = fresh.style || 'architectural';
        draft.north_angle = fresh.north_angle || 0;
        draft.camera_preset = fresh.camera_preset || 'iso';
        draft.show_labels = fresh.show_labels !== false;
        draft.show_time_scrubber = fresh.show_time_scrubber !== false;
        draft.floor_spacing = fresh.floor_spacing ?? 2.9;
        draft.hidden_areas = [];
        draft.custom_model_url = '';
        draft.rooms = fresh.rooms ? fresh.rooms.map(r => ({ ...r, windows: r.windows ? [...r.windows] : [] })) : undefined;
        modelHint = '';
        renderModal();
        emitPreview();
      }
      return;
    }

    const pickerDomBtn = target.closest('[data-s3c-picker-domain]') as HTMLElement | null;
    if (pickerDomBtn) {
      pickerOpen = true;
      pickerDomain = (pickerDomBtn.getAttribute('data-s3c-picker-domain') || 'lights') as EntityPickerDomain;
      renderModal();
      return;
    }

    if (target.closest('[data-s3c-picker-reset]')) {
      const room = (draft.rooms || []).find(r => r.area_id === selectedAreaId);
      if (room) {
        delete room.light_entities;
        delete room.cover_entities;
        delete room.climate_entities;
        delete room.fan_entities;
        pickerOpen = true;
        renderModal();
        emitPreview();
      }
      return;
    }

    const editFloorBtn = target.closest('[data-s3c-edit-floor]') as HTMLElement | null;
    if (editFloorBtn) {
      editingFloor = Number(editFloorBtn.getAttribute('data-s3c-edit-floor') || 1);
      const firstOnFloor = (draft.rooms || []).find(r => !(draft.hidden_areas || []).includes(r.area_id) && (r.floor ?? 1) === editingFloor);
      if (firstOnFloor) selectedAreaId = firstOnFloor.area_id;
      renderModal();
      return;
    }

    const areaToggleBtn = target.closest('[data-s3c-toggle-area]') as HTMLElement | null;
    if (areaToggleBtn) {
      const aid = areaToggleBtn.getAttribute('data-s3c-toggle-area') || '';
      const set = new Set(draft.hidden_areas || []);
      if (set.has(aid)) set.delete(aid);
      else if (set.size < allAreasList.length - 1) set.add(aid);
      draft.hidden_areas = Array.from(set);
      renderModal();
      emitPreview();
      return;
    }

    if (target.closest('[data-s3c-auto-hide-virtual]')) {
      const set = new Set(draft.hidden_areas || []);
      for (const a of allAreasList) {
        if ((a.virtual_hint || isLikelyVirtualArea(a.name, a.area_id)) && set.size < allAreasList.length - 1) {
          set.add(a.area_id);
        }
      }
      draft.hidden_areas = Array.from(set);
      renderModal();
      emitPreview();
      return;
    }

    if (target.closest('[data-s3c-detect-rooms]') && underlay.url && !detecting) {
      detecting = true;
      underlayHint = '正在分析户型图墙体与封闭空间…';
      renderModal();
      detectRoomsFromImageUrl(underlay.url).then(result => {
        detecting = false;
        if (result.error || !result.rooms.length) {
          underlayHint = result.error || '未能从该图片识别出封闭房间。';
          renderModal();
          return;
        }
        const applied = applyDetectedRectsToRooms(draft.rooms || [], result, editingFloor);
        draft.rooms = applied.nextRooms;
        underlayHint = `已识别 ${applied.detectedCount} 个空间，并自动对齐当前楼层 ${applied.matchedCount} 个房间（可继续手动微调位置与窗户）。`;
        renderModal();
        emitPreview();
      });
      return;
    }

    if (target.closest('[data-s3c-glb-clear]')) {
      draft.custom_model_url = '';
      modelHint = '已恢复为程序化 3D 光影户型。';
      callbacks.onCustomModelParsed?.(null, '');
      renderModal();
      emitPreview();
      return;
    }

    if (target.closest('[data-s3c-copy-ai-prompt]')) {
      const prompt = buildFloorplanAIPrompt(allAreasList, editingFloor);
      aiJsonHint = '提示词已生成：请连同户型图发给多模态 AI（Gemini / ChatGPT / 豆包等），再把返回的 JSON 粘贴到上方并点击「导入并预览」。';
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(prompt)
          .then(() => {
            aiJsonHint = '已复制 AI 读图提示词！请连同户型图发给多模态 AI，再把返回的 JSON 粘贴到上方点击「导入并预览」。';
            const note = overlay.querySelector('[data-s3c-json-input]')?.nextElementSibling;
            if (note) note.textContent = aiJsonHint;
          })
          .catch(() => {
            aiJsonText = prompt;
            aiJsonHint = '当前环境无法自动写入剪贴板，已填入文本框，请全选复制（Ctrl+C）。';
            renderModal();
          });
      } else {
        aiJsonText = prompt;
        aiJsonHint = '已将提示词填入文本框，请全选复制（Ctrl+C）。';
      }
      renderModal();
      return;
    }

    if (target.closest('[data-s3c-export-json]')) {
      aiJsonText = serializeFloorplanJSON(draft);
      aiJsonHint = '已导出当前户型配置 JSON（含朝向、隐藏空间与全部房间坐标）。';
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(aiJsonText).then(() => {
          aiJsonHint = '已导出并复制当前户型 JSON 到剪贴板，可用于备份或分享。';
          const note = overlay.querySelector('[data-s3c-json-input]')?.nextElementSibling;
          if (note) note.textContent = aiJsonHint;
        }).catch(() => {});
      }
      renderModal();
      return;
    }

    if (target.closest('[data-s3c-import-json]')) {
      const ta = overlay.querySelector('[data-s3c-json-input]') as HTMLTextAreaElement | null;
      aiJsonText = ta?.value ?? aiJsonText;
      const res = parseFloorplanJSON(aiJsonText, allAreasList.map(a => a.area_id));
      if (!res.ok || !res.config) {
        aiJsonHint = res.error || '导入失败，请检查 JSON 格式。';
        renderModal();
        return;
      }
      const cfg = res.config;
      if (cfg.style) draft.style = cfg.style;
      if (cfg.north_angle !== undefined) draft.north_angle = cfg.north_angle;
      if (cfg.hidden_areas !== undefined) {
        const knownIds = new Set(allAreasList.map(a => a.area_id));
        draft.hidden_areas = cfg.hidden_areas.filter(id => knownIds.has(id));
      }
      if (cfg.rooms && cfg.rooms.length) {
        const incoming = new Map(cfg.rooms.map(r => [r.area_id, r]));
        draft.rooms = (draft.rooms || []).map(existing => {
          const hit = incoming.get(existing.area_id);
          if (!hit) return existing;
          return {
            ...existing,
            label: hit.label || existing.label,
            room_type: hit.room_type || existing.room_type,
            floor: hit.floor !== undefined ? hit.floor : existing.floor,
            x: hit.x,
            y: hit.y,
            w: hit.w,
            h: hit.h,
            windows: hit.windows !== undefined ? [...hit.windows] : existing.windows,
          };
        });
      }
      const unmatchedNote = res.unmatchedIds.length
        ? `（已忽略 ${res.unmatchedIds.length} 个未匹配区域：${res.unmatchedIds.slice(0, 3).join(', ')}）`
        : '';
      aiJsonHint = `已导入并实时预览 ${res.matchedCount} 个房间${unmatchedNote}。确认无误后点击右下角「保存并应用」。`;
      renderModal();
      emitPreview();
      return;
    }

    const styleBtn = target.closest('[data-s3c-style]') as HTMLElement | null;
    if (styleBtn) {
      draft.style = styleBtn.getAttribute('data-s3c-style') as Scene3DStyle;
      renderModal();
      emitPreview();
      return;
    }

    const northPreset = target.closest('[data-s3c-north-preset]') as HTMLElement | null;
    if (northPreset) {
      draft.north_angle = Number(northPreset.getAttribute('data-s3c-north-preset') || 0);
      renderModal();
      emitPreview();
      return;
    }

    const camBtn = target.closest('[data-s3c-cam]') as HTMLElement | null;
    if (camBtn) {
      draft.camera_preset = camBtn.getAttribute('data-s3c-cam') as Scene3DCameraPreset;
      renderModal();
      emitPreview();
      return;
    }

    const toggleBtn = target.closest('[data-s3c-toggle]') as HTMLElement | null;
    if (toggleBtn) {
      const key = toggleBtn.getAttribute('data-s3c-toggle') as 'show_labels' | 'show_time_scrubber';
      draft[key] = draft[key] === false;
      renderModal();
      emitPreview();
      return;
    }

    const roomBtn = target.closest('[data-s3c-room]') as HTMLElement | null;
    if (roomBtn) {
      if (suppressNextRoomClick) {
        suppressNextRoomClick = false;
        return;
      }
      selectedAreaId = roomBtn.getAttribute('data-s3c-room') || '';
      renderModal();
      return;
    }

    const searchBtn = target.closest('[data-s3c-search]') as HTMLElement | null;
    if (searchBtn) {
      const provider = searchBtn.getAttribute('data-s3c-search') as 'baidu' | 'bing' | 'ke';
      const inputEl = overlay.querySelector('[data-s3c-community]') as HTMLInputElement | null;
      underlay.community = (inputEl?.value || underlay.community).trim();
      saveUnderlayState(underlay);
      const url = buildCommunitySearchUrl(provider, underlay.community);
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }

    const clearUnderlayBtn = target.closest('[data-s3c-underlay-clear]') as HTMLElement | null;
    if (clearUnderlayBtn) {
      underlay.url = '';
      underlayHint = '';
      saveUnderlayState(underlay);
      renderModal();
      return;
    }

    const wallBtn = target.closest('[data-s3c-wall]') as HTMLElement | null;
    if (wallBtn) {
      const side = wallBtn.getAttribute('data-s3c-wall') as Scene3DWallSide;
      const room = (draft.rooms || []).find(r => r.area_id === selectedAreaId);
      if (room) {
        const set = new Set<Scene3DWallSide>(room.windows || []);
        if (set.has(side)) set.delete(side);
        else set.add(side);
        room.windows = Array.from(set);
        renderModal();
        emitPreview();
      }
    }
  });

  overlay.addEventListener('input', e => {
    const target = e.target as HTMLInputElement | null;
    if (!target) return;
    if (target.hasAttribute('data-s3c-north')) {
      draft.north_angle = Number(target.value || 0);
      const dial = overlay.querySelector('.s3c-compass-dial span:last-child');
      const needle = overlay.querySelector('.s3c-compass-needle') as HTMLElement | null;
      if (dial) dial.textContent = `${draft.north_angle}°`;
      if (needle) needle.style.transform = `rotate(${draft.north_angle}deg)`;
      emitPreview();
      return;
    }
    if (target.hasAttribute('data-s3c-underlay-opacity')) {
      underlay.opacity = Math.max(0, Math.min(90, Number(target.value || 45)));
      const label = overlay.querySelector('[data-s3c-underlay-opacity-val]');
      if (label) label.textContent = `${underlay.opacity}%`;
      const img = overlay.querySelector('.s3c-underlay-img') as HTMLImageElement | null;
      if (img) img.style.opacity = (underlay.opacity / 100).toFixed(2);
      saveUnderlayState(underlay);
      return;
    }
    if (target.hasAttribute('data-s3c-community')) {
      underlay.community = target.value;
      return;
    }
    if (target.hasAttribute('data-s3c-json-input')) {
      aiJsonText = target.value;
      return;
    }
    if (target.hasAttribute('data-s3c-floor-spacing')) {
      const sp = Math.max(2.0, Math.min(5.0, Math.round(Number(target.value || 2.9) * 10) / 10));
      draft.floor_spacing = sp;
      const lbl = overlay.querySelector('[data-s3c-floor-spacing-val]');
      if (lbl) lbl.textContent = `${sp.toFixed(1)}m`;
      emitPreview();
      return;
    }
    if (target.hasAttribute('data-s3c-picker-search')) {
      pickerOpen = true;
      pickerQuery = target.value;
      const list = overlay.querySelector('.s3c-bind-list');
      const selectedRoom = (draft.rooms || []).find(r => r.area_id === selectedAreaId);
      if (list && selectedRoom && callbacks.availableEntities) {
        const meta = ENTITY_PICKER_META.find(m => m.key === pickerDomain) || ENTITY_PICKER_META[0];
        const q = pickerQuery.trim().toLowerCase();
        const pinnedIds = selectedRoom[meta.field] || [];
        const filtered = (callbacks.availableEntities[meta.key] || [])
          .filter(o => !q || o.name.toLowerCase().includes(q) || o.entity_id.toLowerCase().includes(q))
          .sort((a, b) => Number(b.area_id === selectedRoom.area_id) - Number(a.area_id === selectedRoom.area_id) || a.name.localeCompare(b.name));
        list.innerHTML = filtered.slice(0, 60).map(opt => {
          const checked = pinnedIds.includes(opt.entity_id);
          const isLocal = opt.area_id === selectedRoom.area_id;
          return `<label class="s3c-bind-item">
            <input type="checkbox" data-s3c-bind-entity="${escapeAttribute(opt.entity_id)}" data-field="${meta.field}"${checked ? ' checked' : ''}>
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHTML(opt.name)}</span>
            ${isLocal ? '<span class="s3c-bind-badge">本区</span>' : ''}
          </label>`;
        }).join('') || '<div style="font-size:11px;color:var(--hdp-text-muted);padding:4px 0;">无匹配实体</div>';
      }
      return;
    }
  });

  overlay.addEventListener('change', e => {
    const target = e.target as HTMLInputElement | HTMLSelectElement | null;
    if (!target) return;
    if (target.hasAttribute('data-s3c-community')) {
      underlay.community = target.value.trim();
      saveUnderlayState(underlay);
      return;
    }
    if (target.hasAttribute('data-s3c-underlay-file')) {
      const file = (target as HTMLInputElement).files?.[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        underlayHint = '请选择图片格式的户型图（PNG / JPG / WebP 等）。';
        renderModal();
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        if (!isSafeUnderlayUrl(result)) return;
        underlay.url = result;
        const saved = saveUnderlayState(underlay);
        underlayHint = saved
          ? `已加载本地底图：${file.name}（仅保存在当前浏览器 localStorage，不会增加 HA 存储负担）`
          : `已加载本地底图：${file.name}（图片较大，仅本次编辑有效；建议压缩或使用 /local/ 链接持久化）`;
        renderModal();
      };
      reader.readAsDataURL(file);
      return;
    }
    if (target.hasAttribute('data-s3c-underlay-url')) {
      const raw = target.value.trim();
      if (!raw) {
        underlay.url = '';
        underlayHint = '';
        saveUnderlayState(underlay);
        renderModal();
        return;
      }
      if (!isSafeUnderlayUrl(raw)) {
        underlayHint = '无效的图片链接：仅支持 https://、http:// 或 /local/... 路径。';
        renderModal();
        return;
      }
      underlay.url = raw;
      underlayHint = '已应用底图链接，调节透明度即可在上方对照调整房间位置与尺寸。';
      saveUnderlayState(underlay);
      renderModal();
      return;
    }
    if (target.hasAttribute('data-s3c-glb-file')) {
      const file = (target as HTMLInputElement).files?.[0];
      if (!file) return;
      file.arrayBuffer()
        .then(buf => {
          const mesh = parseGLBArrayBuffer(buf);
          callbacks.onCustomModelParsed?.(mesh, file.name);
          modelHint = `已预览本地模型：${file.name}（${mesh.triangleCount} 三角面）。如需持久保存，请上传到 HA /config/www/ 后在右侧填入 /local/... 链接。`;
          renderModal();
        })
        .catch((err: Error) => {
          modelHint = `模型解析失败：${err.message}`;
          renderModal();
        });
      return;
    }
    if (target.hasAttribute('data-s3c-glb-url')) {
      const raw = target.value.trim();
      if (!raw) {
        draft.custom_model_url = '';
        modelHint = '';
        callbacks.onCustomModelParsed?.(null, '');
        renderModal();
        emitPreview();
        return;
      }
      if (!isSafeModelUrl(raw)) {
        modelHint = '无效的模型路径：仅支持 /local/... 或 https://... / http://...';
        renderModal();
        return;
      }
      draft.custom_model_url = raw;
      modelHint = `已关联 3D 模型：${raw}（保存后将在主卡片实时加载）。`;
      renderModal();
      emitPreview();
      return;
    }
    const room = (draft.rooms || []).find(r => r.area_id === selectedAreaId);
    if (!room) return;
    if (target.hasAttribute('data-s3c-bind-entity')) {
      const eid = target.getAttribute('data-s3c-bind-entity') || '';
      const field = target.getAttribute('data-field') as 'light_entities' | 'cover_entities' | 'climate_entities' | 'fan_entities';
      if (eid && field) {
        const set = new Set<string>(room[field] || []);
        if ((target as HTMLInputElement).checked) set.add(eid);
        else set.delete(eid);
        room[field] = set.size ? Array.from(set) : undefined;
        pickerOpen = true;
        renderModal();
        emitPreview();
      }
      return;
    }
    if (target.hasAttribute('data-s3c-room-type')) {
      room.room_type = target.value as Scene3DRoomType;
      renderModal();
      emitPreview();
      return;
    }
    if (target.hasAttribute('data-s3c-room-floor')) {
      const lvl = Math.max(-5, Math.min(20, Math.round(Number(target.value))));
      if (Number.isFinite(lvl)) {
        room.floor = lvl;
        editingFloor = lvl;
        renderModal();
        emitPreview();
      }
      return;
    }
    const dim = target.getAttribute('data-s3c-dim') as 'x' | 'y' | 'w' | 'h' | null;
    if (dim) {
      const val = Number(target.value);
      if (Number.isFinite(val)) {
        if (dim === 'w' || dim === 'h') room[dim] = Math.max(1.5, Math.min(10, Math.round(val * 10) / 10));
        else room[dim] = Math.max(0, Math.min(24, Math.round(val * 10) / 10));
        renderModal();
        emitPreview();
      }
    }
  });

  // ─── Direct 2D Pointer Drag & Resize on Floorplan Canvas ────────────────
  let dragState: {
    mode: 'move' | 'resize';
    areaId: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
    moved: boolean;
    canvasRect: DOMRect;
    blockEl: HTMLElement;
  } | null = null;

  const snapTenth = (v: number) => Math.round(v * 10) / 10;

  overlay.addEventListener('pointerdown', (e: PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const target = e.target as HTMLElement | null;
    if (!target) return;
    const resizeEl = target.closest('[data-s3c-resize]') as HTMLElement | null;
    const blockEl = target.closest('[data-s3c-room]') as HTMLElement | null;
    if (!blockEl && !resizeEl) return;
    const areaId = (resizeEl?.getAttribute('data-s3c-resize') || blockEl?.getAttribute('data-s3c-room')) || '';
    const room = (draft.rooms || []).find(r => r.area_id === areaId);
    const canvas = overlay.querySelector('.s3c-plan-canvas') as HTMLElement | null;
    if (!room || !canvas || !blockEl) return;
    e.preventDefault();
    dragState = {
      mode: resizeEl ? 'resize' : 'move',
      areaId,
      startX: e.clientX,
      startY: e.clientY,
      origX: room.x,
      origY: room.y,
      origW: room.w,
      origH: room.h,
      moved: false,
      canvasRect: canvas.getBoundingClientRect(),
      blockEl,
    };
    blockEl.setPointerCapture?.(e.pointerId);
  });

  overlay.addEventListener('pointermove', (e: PointerEvent) => {
    if (!dragState) return;
    const dxPx = e.clientX - dragState.startX;
    const dyPx = e.clientY - dragState.startY;
    if (!dragState.moved && Math.hypot(dxPx, dyPx) < 4) return;
    dragState.moved = true;
    const room = (draft.rooms || []).find(r => r.area_id === dragState!.areaId);
    if (!room) return;
    const { padPct, scaleX, scaleY, spanX, spanY } = activeCanvasScale;
    const dxMeters = (dxPx / Math.max(1, dragState.canvasRect.width)) * (100 - padPct * 2) / Math.max(0.01, scaleX);
    const dyMeters = (dyPx / Math.max(1, dragState.canvasRect.height)) * (100 - padPct * 2) / Math.max(0.01, scaleY);
    if (dragState.mode === 'move') {
      room.x = Math.max(0, Math.min(24, snapTenth(dragState.origX + dxMeters)));
      room.y = Math.max(0, Math.min(24, snapTenth(dragState.origY + dyMeters)));
    } else {
      room.w = Math.max(1.5, Math.min(10, snapTenth(dragState.origW + dxMeters)));
      room.h = Math.max(1.5, Math.min(10, snapTenth(dragState.origH + dyMeters)));
    }
    dragState.blockEl.style.left = `${(padPct + room.x * ((100 - padPct * 2) / spanX)).toFixed(1)}%`;
    dragState.blockEl.style.top = `${(padPct + room.y * ((100 - padPct * 2) / spanY)).toFixed(1)}%`;
    dragState.blockEl.style.width = `${Math.max(10, room.w * ((100 - padPct * 2) / spanX)).toFixed(1)}%`;
    dragState.blockEl.style.height = `${Math.max(12, room.h * ((100 - padPct * 2) / spanY)).toFixed(1)}%`;
    const small = dragState.blockEl.querySelector('small');
    if (small) small.textContent = `${room.w}×${room.h}m · ${(room.windows || []).length}窗`;
    if (selectedAreaId === room.area_id) {
      for (const dim of ['x', 'y', 'w', 'h'] as const) {
        const inp = overlay.querySelector(`[data-s3c-dim="${dim}"]`) as HTMLInputElement | null;
        if (inp) inp.value = String(room[dim]);
      }
    }
  });

  const endDrag = () => {
    if (!dragState) return;
    const finished = dragState;
    dragState = null;
    if (finished.moved) {
      suppressNextRoomClick = true;
      selectedAreaId = finished.areaId;
      renderModal();
      emitPreview();
    }
  };
  overlay.addEventListener('pointerup', endDrag);
  overlay.addEventListener('pointercancel', endDrag);

  overlay.addEventListener('toggle', (e: Event) => {
    const target = e.target as HTMLDetailsElement | null;
    if (target?.hasAttribute?.('data-s3c-bind-details')) {
      pickerOpen = target.open;
    }
  }, true);

  renderModal();
  document.body.appendChild(overlay);
  document.addEventListener('keydown', onKeyDown, true);
}
