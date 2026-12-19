import { escapeAttribute, escapeHTML } from '../utils/html';
import type {
  Scene3DCameraPreset,
  Scene3DConfig,
  Scene3DRoomLayout,
  Scene3DRoomModel,
  Scene3DRoomType,
  Scene3DStyle,
  Scene3DWallSide,
} from './types';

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

export interface Scene3DCustomizerCallbacks {
  initialConfig: Scene3DConfig;
  currentRooms: Scene3DRoomModel[];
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
    #${MODAL_ID} .s3c-plan-canvas {
      position: relative;
      min-height: 220px;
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
      transition: border-color 0.14s ease, box-shadow 0.14s ease;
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
  const draft: Scene3DConfig = {
    style: callbacks.initialConfig.style || 'architectural',
    north_angle: Number(callbacks.initialConfig.north_angle || 0),
    camera_preset: callbacks.initialConfig.camera_preset || 'iso',
    show_labels: callbacks.initialConfig.show_labels !== false,
    show_time_scrubber: callbacks.initialConfig.show_time_scrubber !== false,
    rooms: callbacks.currentRooms.map(r => ({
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

  let selectedAreaId = draft.rooms?.[0]?.area_id || '';

  const overlay = document.createElement('div');
  overlay.id = MODAL_ID;
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', '定制 3D 光影户型');

  // Copy computed HDP CSS variables from #hdp-root so modal matches user's active theme (light/dark/custom)
  const hdpRoot = typeof (window as any).hdpGetRoot === 'function' ? (window as any).hdpGetRoot() : null;
  if (hdpRoot && typeof getComputedStyle === 'function') {
    const cs = getComputedStyle(hdpRoot);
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
    const rooms = draft.rooms || [];
    const selected = rooms.find(r => r.area_id === selectedAreaId) || rooms[0];
    if (selected) selectedAreaId = selected.area_id;

    // Fit rooms into 2D preview canvas
    let maxX = 4;
    let maxY = 3;
    for (const r of rooms) {
      maxX = Math.max(maxX, r.x + r.w);
      maxY = Math.max(maxY, r.y + r.h);
    }
    const padPct = 6;
    const scaleX = (100 - padPct * 2) / Math.max(4, maxX);
    const scaleY = (100 - padPct * 2) / Math.max(3, maxY);

    const blocksHTML = rooms.map(r => {
      const left = padPct + r.x * scaleX;
      const top = padPct + r.y * scaleY;
      const width = Math.max(10, r.w * scaleX);
      const height = Math.max(12, r.h * scaleY);
      const wins = (r.windows || []).length;
      return `<button type="button" class="s3c-room-block" data-s3c-room="${escapeAttribute(r.area_id)}" data-selected="${r.area_id === selectedAreaId ? 'true' : 'false'}" style="left:${left.toFixed(1)}%;top:${top.toFixed(1)}%;width:${width.toFixed(1)}%;height:${height.toFixed(1)}%;">
        <span>${escapeHTML(r.label || r.area_id)}</span>
        <small>${r.w}×${r.h}m · ${wins}窗</small>
      </button>`;
    }).join('');

    const styleCardsHTML = STYLE_OPTIONS.map(st => `
      <button type="button" class="s3c-style-btn" data-s3c-style="${st.id}" data-active="${draft.style === st.id ? 'true' : 'false'}">
        <div class="s3c-swatch" style="background:${st.swatch}"></div>
        <span class="s3c-style-name">${st.name}</span>
        <span class="s3c-style-desc">${st.desc}</span>
      </button>
    `).join('');

    const northAngle = Number(draft.north_angle || 0);
    const inspectorHTML = selected
      ? `
        <div style="font-size:13px;font-weight:800;">选中房间：${escapeHTML(selected.label || selected.area_id)}</div>
        <div class="s3c-field">
          <span>房间类型（自动匹配 3D 家具）</span>
          <select data-s3c-room-type>
            ${ROOM_TYPE_LABELS.map(t => `<option value="${t.id}"${selected.room_type === t.id ? ' selected' : ''}>${t.label}</option>`).join('')}
          </select>
        </div>
        <div class="s3c-num-grid">
          <label class="s3c-field"><span>位置 X (m)</span><input type="number" step="0.5" min="0" max="20" value="${selected.x}" data-s3c-dim="x"></label>
          <label class="s3c-field"><span>位置 Y (m)</span><input type="number" step="0.5" min="0" max="20" value="${selected.y}" data-s3c-dim="y"></label>
          <label class="s3c-field"><span>宽度 W (m)</span><input type="number" step="0.5" min="1.5" max="10" value="${selected.w}" data-s3c-dim="w"></label>
          <label class="s3c-field"><span>进深 H (m)</span><input type="number" step="0.5" min="1.5" max="10" value="${selected.h}" data-s3c-dim="h"></label>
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
      `
      : '<div style="font-size:12px;color:var(--hdp-text-muted)">暂无房间可编辑</div>';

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
            <div class="s3c-section-title">3. 可视化户型编排（点击房间调整位置、尺寸、家具与窗户）</div>
            <div class="s3c-editor-grid">
              <div class="s3c-plan-canvas">${blocksHTML}</div>
              <div class="s3c-inspector">${inspectorHTML}</div>
            </div>
          </div>
          <div>
            <div class="s3c-section-title">4. 默认视角与显示项</div>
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
        draft.rooms = fresh.rooms ? fresh.rooms.map(r => ({ ...r, windows: r.windows ? [...r.windows] : [] })) : undefined;
        renderModal();
        emitPreview();
      }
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
      selectedAreaId = roomBtn.getAttribute('data-s3c-room') || '';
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
    }
  });

  overlay.addEventListener('change', e => {
    const target = e.target as HTMLInputElement | HTMLSelectElement | null;
    if (!target) return;
    const room = (draft.rooms || []).find(r => r.area_id === selectedAreaId);
    if (!room) return;
    if (target.hasAttribute('data-s3c-room-type')) {
      room.room_type = target.value as Scene3DRoomType;
      renderModal();
      emitPreview();
      return;
    }
    const dim = target.getAttribute('data-s3c-dim') as 'x' | 'y' | 'w' | 'h' | null;
    if (dim) {
      const val = Number(target.value);
      if (Number.isFinite(val)) {
        if (dim === 'w' || dim === 'h') room[dim] = Math.max(1.5, Math.min(10, Math.round(val * 2) / 2));
        else room[dim] = Math.max(0, Math.min(20, Math.round(val * 2) / 2));
        renderModal();
        emitPreview();
      }
    }
  });

  renderModal();
  document.body.appendChild(overlay);
  document.addEventListener('keydown', onKeyDown, true);
}
