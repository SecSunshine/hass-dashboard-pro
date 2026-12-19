/**
 * Blueprint Gallery — Import UI
 *
 * Builds the HTML for the blueprint management interface:
 *   1. Gallery header — title + import buttons
 *   2. Blueprint list — installed pages with edit/remove
 *   3. Import modal — paste YAML, enter URL, or browse gallery
 *   4. Input editor — configure placeholder values
 *
 * All interactions are handled by client-side JS (from blueprint-storage.ts).
 */

import type { BlueprintInstance } from '../types';
import { escapeAttribute, escapeHTML } from '../utils/html';

// ─── Gallery HTML Builder ───────────────────────────────────────────────────

/**
 * Build the blueprint management panel HTML.
 * This is rendered inside the settings view's "Blueprints" section.
 */
export function buildBlueprintGalleryHTML(pages: BlueprintInstance[]): string {
  const pagesHTML = pages.length > 0
    ? pages.map(p => buildBlueprintItemHTML(p)).join('')
    : `<div class="bp-empty-list">暂无蓝图页面，点击上方按钮导入</div>
      <div class="bp-empty-guide">
        <span>1. 点击「模板库」或「在线库」一键安装现成页面</span>
        <span>2. 点击「复刻」粘贴好友的 HDP1. 分享码并自动适配实体</span>
        <span>3. 点击「粘贴导入」使用自定义 YAML 蓝图</span>
      </div>`;

  return `
<style>
  .bp-gallery {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .bp-gallery-hdr {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
    margin-bottom: 4px;
    min-width: 0;
  }
  .bp-gallery-title {
    font: inherit;
    font-size: 15px;
    font-weight: 700;
    color: var(--hdp-text);
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .bp-gallery-actions {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    justify-content: flex-end;
    min-width: 0;
  }
  .bp-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    border-radius: var(--hdp-radius);
    font: inherit;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    min-height: 44px;
    border: 1px solid var(--hdp-border);
    background: var(--hdp-control-bg, var(--hdp-card-bg, var(--ha-card-background, var(--card-background-color))));
    color: var(--hdp-text);
    max-width: 100%;
    min-width: 0;
    white-space: normal;
    overflow-wrap: anywhere;
    text-align: center;
  }
  .bp-btn:hover {
    transform: translateY(-2px);
    border-color: var(--hdp-primary);
    background: var(--hdp-control-bg-hover, var(--hdp-primary-light));
  }
  .bp-btn--primary {
    background: var(--hdp-primary);
    color: var(--hdp-text-inverse, var(--primary-background-color, Canvas));
    border-color: var(--hdp-primary);
  }
  .bp-btn--primary:hover {
    background: var(--hdp-primary);
    color: var(--hdp-text-inverse, var(--primary-background-color, Canvas));
    opacity: 0.9;
  }
  .bp-btn svg {
    width: 16px; height: 16px;
  }
  .bp-item {
    background: var(--hdp-surface-card, var(--hdp-card-bg, var(--ha-card-background, var(--card-background-color))));
    border-radius: var(--hdp-radius);
    padding: 14px;
    border: 1px solid var(--hdp-border);
    display: flex;
    align-items: center;
    gap: 12px;
    transition: all 0.2s ease;
    min-width: 0;
  }
  .bp-item:hover {
    border-color: var(--hdp-primary);
  }
  .bp-item-icon {
    width: 38px; height: 38px;
    border-radius: var(--hdp-radius-sm);
    display: flex; align-items: center; justify-content: center;
    background: var(--hdp-primary-light, rgba(79,110,247,0.1));
    color: var(--hdp-primary);
    flex-shrink: 0;
  }
  .bp-item-icon svg { width: 19px; height: 19px; }
  .bp-item-info {
    flex: 1;
    min-width: 0;
  }
  .bp-item-name {
    font: inherit;
    font-size: 14px;
    font-weight: 600;
    color: var(--hdp-text);
    min-width: 0;
    max-width: 100%;
    white-space: normal;
    overflow-wrap: anywhere;
  }
  .bp-item-meta {
    font: inherit;
    font-size: 12px;
    color: var(--hdp-text-secondary);
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-top: 2px;
  }
  .bp-item-actions {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    justify-content: flex-end;
    flex: 0 1 auto;
    min-width: 0;
  }
  .bp-item-btn {
    width: 34px; height: 34px;
    flex: 0 0 34px;
    border-radius: var(--hdp-radius-sm);
    display: flex; align-items: center; justify-content: center;
    cursor: pointer;
    transition: all 0.2s ease;
    border: 1px solid var(--hdp-border);
    background: var(--hdp-control-bg, color-mix(in srgb, var(--hdp-card-bg, var(--ha-card-background, var(--card-background-color))) 80%, transparent));
    color: var(--hdp-text-secondary);
  }
  .bp-item-btn:hover {
    background: var(--hdp-control-bg-hover, var(--hdp-divider, var(--divider-color)));
    color: var(--hdp-text);
  }
  .bp-item-btn--danger:hover {
    background: var(--hdp-danger-light, rgba(239,68,68,0.1));
    color: var(--hdp-danger, #EF4444);
    border-color: var(--hdp-danger, #EF4444);
  }
  .bp-item-btn svg { width: 16px; height: 16px; }
  .bp-empty-list {
    text-align: center;
    padding: 24px 20px 10px;
    color: var(--hdp-text-muted);
    font: inherit;
    font-size: 13px;
  }
  .bp-empty-guide {
    display: grid;
    gap: 6px;
    padding: 12px 16px;
    border-radius: var(--hdp-radius);
    border: 1px dashed var(--hdp-border);
    background: var(--hdp-surface-muted, var(--hdp-divider));
    color: var(--hdp-text-secondary);
    font-size: 12px;
    line-height: 1.5;
  }
  .bp-yaml-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 6px;
  }
  .bp-yaml-sample-btn {
    appearance: none;
    padding: 4px 10px;
    border-radius: 999px;
    border: 1px solid var(--hdp-border);
    background: var(--hdp-control-bg, var(--hdp-card-bg));
    color: var(--hdp-primary);
    font: inherit;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }
  .bp-yaml-sample-btn:hover {
    border-color: var(--hdp-primary);
    background: var(--hdp-primary-light);
  }
  .bp-yaml-summary {
    margin-top: 6px;
    font-size: 12px;
    color: var(--hdp-text-secondary);
    min-height: 18px;
  }
  .bp-version {
    font-size: 10px;
    padding: 2px 6px;
    border-radius: var(--hdp-radius-pill, 20px);
    background: var(--hdp-divider);
    color: var(--hdp-text-muted);
    font-weight: 600;
  }
  .bp-update-dot {
    width: 6px; height: 6px;
    border-radius: 50%;
    background: var(--hdp-success);
    display: inline-block;
    margin-left: 4px;
  }
  @media (max-width: 720px) {
    .bp-gallery-hdr {
      align-items: stretch;
      flex-direction: column;
    }
    .bp-gallery-actions {
      justify-content: stretch;
      width: 100%;
    }
    .bp-btn {
      flex: 1 1 120px;
      justify-content: center;
    }
    .bp-item {
      align-items: flex-start;
      flex-wrap: wrap;
    }
    .bp-item-actions {
      width: 100%;
      justify-content: flex-start;
    }
  }
</style>
<div class="bp-gallery" id="bp-gallery">
  <div class="bp-gallery-hdr">
    <span class="bp-gallery-title">蓝图页面</span>
    <div class="bp-gallery-actions">
      <button class="bp-btn" title="安装内置精选蓝图页面" data-action="import-built-in-template">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
        模板库
      </button>
      <button class="bp-btn" title="从在线社区模板库浏览并导入" data-action="import-online-template">在线库</button>
      <button class="bp-btn" title="根据布局截图快速生成草稿页面" data-action="import-screenshot-draft">截图复刻</button>
      <button class="bp-btn" title="生成 HDP1. 整站分享码用于备份或分享给好友" data-action="export-share-code">分享</button>
      <button class="bp-btn" title="粘贴 HDP1. 分享码一键复刻并自动适配本机实体" data-action="import-share-code">复刻</button>
      <button class="bp-btn" title="查看上次复刻导入的实体自动匹配详情" data-action="show-import-report">报告</button>
      <button class="bp-btn" data-action="show-import-modal" data-import-mode="url">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
        URL 导入
      </button>
      <button class="bp-btn bp-btn--primary" data-action="show-import-modal" data-import-mode="paste">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg>
        粘贴导入
      </button>
    </div>
  </div>
  ${pagesHTML}
</div>`;
}

function buildBlueprintItemHTML(page: BlueprintInstance): string {
  const c = 'currentColor';
  const inputCount = Object.keys(page.inputs || {}).length;

  return `<div class="bp-item" data-bp-id="${escapeAttribute(page.id)}">
    <div class="bp-item-icon">
      <svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
    </div>
    <div class="bp-item-info">
      <div class="bp-item-name">${escapeHTML(page.name)}</div>
      <div class="bp-item-meta">
        <span>${inputCount} 个输入</span>
        ${page.source ? '<span>来源: URL</span>' : '<span>本地导入</span>'}
      </div>
    </div>
    <div class="bp-item-actions">
      <button class="bp-item-btn" title="打开页面" data-action="show-view" data-view="bp-${escapeAttribute(page.id)}">
        <svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
      </button>
      <button class="bp-item-btn" title="编辑输入" data-action="edit-blueprint" data-blueprint-id="${escapeAttribute(page.id)}">
        <svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
      </button>
      ${page.source ? `<button class="bp-item-btn" title="检查更新" data-action="check-blueprint-update" data-blueprint-id="${escapeAttribute(page.id)}">
        <svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><path d="M23 4v6h-6"/><path d="M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>
      </button>` : ''}
      <button class="bp-item-btn bp-item-btn--danger" title="删除" data-action="remove-blueprint" data-blueprint-id="${escapeAttribute(page.id)}">
        <svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
      </button>
    </div>
  </div>`;
}

// ─── Import Modal Builder ───────────────────────────────────────────────────

/**
 * Build the import modal HTML (shown as a sheet/overlay).
 */
export function buildImportModalHTML(): string {
  return `
<style>
  .bp-modal-overlay {
    display: none;
    position: fixed;
    top: 0; left: 0; right: 0; bottom: 0;
    background: var(--hdp-overlay-bg, color-mix(in srgb, var(--hdp-text, CanvasText) 42%, transparent));
    z-index: 999;
    align-items: center;
    justify-content: center;
    padding: 16px;
    box-sizing: border-box;
  }
  .bp-modal-overlay--active { display: flex; }
  .bp-modal {
    background: var(--hdp-modal-bg, var(--hdp-bg, var(--ha-card-background, var(--card-background-color))));
    border-radius: var(--hdp-radius-lg, var(--hdp-radius, 14px));
    padding: 24px;
    width: min(560px, 100%);
    max-width: 100%;
    max-height: calc(100vh - 32px);
    min-width: 0;
    overflow-y: auto;
    overflow-x: hidden;
    border: 1px solid var(--hdp-border, var(--divider-color));
    box-shadow: var(--hdp-shadow-elevated, var(--ha-card-box-shadow, 0 20px 60px color-mix(in srgb, var(--hdp-text, CanvasText) 16%, transparent)));
    box-sizing: border-box;
    backdrop-filter: blur(18px) saturate(140%);
    -webkit-backdrop-filter: blur(18px) saturate(140%);
  }
  .bp-modal-title {
    font: inherit;
    font-size: 18px;
    font-weight: 700;
    color: var(--hdp-text);
    margin-bottom: 16px;
    overflow-wrap: anywhere;
  }
  .bp-modal-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 14px;
  }
  .bp-modal-label {
    font: inherit;
    font-size: 13px;
    font-weight: 600;
    color: var(--hdp-text);
  }
  .bp-modal-input {
    font: inherit;
    font-size: 14px;
    padding: 10px 14px;
    border-radius: var(--hdp-radius);
    border: 1px solid var(--hdp-border);
    background: var(--hdp-surface-card, var(--hdp-card-bg, var(--ha-card-background, var(--card-background-color))));
    color: var(--hdp-text);
    outline: none;
    min-height: 44px;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }
  .bp-modal-input:focus {
    border-color: var(--hdp-primary);
    box-shadow: 0 0 0 3px var(--hdp-primary-glow, rgba(79,110,247,0.15));
  }
  .bp-modal-textarea {
    font: inherit;
    font-size: 13px;
    font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
    padding: 12px 14px;
    border-radius: var(--hdp-radius);
    border: 1px solid var(--hdp-border);
    background: var(--hdp-surface-card, var(--hdp-card-bg, var(--ha-card-background, var(--card-background-color))));
    color: var(--hdp-text);
    outline: none;
    min-height: 200px;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    resize: vertical;
    box-sizing: border-box;
  }
  .bp-modal-textarea:focus {
    border-color: var(--hdp-primary);
  }
  .bp-modal-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    justify-content: flex-end;
    margin-top: 16px;
    min-width: 0;
  }
  .bp-modal-actions .bp-btn {
    flex: 0 1 auto;
    min-width: 0;
    max-width: 100%;
    white-space: normal;
    overflow-wrap: anywhere;
  }
  .bp-input-editor {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .bp-input-row {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .bp-input-label {
    font: inherit;
    font-size: 13px;
    font-weight: 600;
    color: var(--hdp-text);
  }
  .bp-input-desc {
    font: inherit;
    font-size: 12px;
    color: var(--hdp-text-muted);
    overflow-wrap: anywhere;
  }
  .bp-bool-row {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font: inherit;
    font-size: 13px;
    font-weight: 600;
    color: var(--hdp-text);
    cursor: pointer;
    min-height: 36px;
  }
  .bp-bool-row input[type="checkbox"] {
    width: 18px;
    height: 18px;
    accent-color: var(--hdp-primary);
    cursor: pointer;
  }
  @media (max-width: 480px) {
    .bp-modal-overlay { padding: 12px; }
    .bp-modal {
      padding: 16px;
      max-height: calc(100vh - 24px);
    }
    .bp-modal-actions { justify-content: stretch; }
    .bp-modal-actions .bp-btn { flex: 1 1 120px; }
  }
</style>
<div class="bp-modal-overlay" id="bp-import-modal">
  <div class="bp-modal">
    <div class="bp-modal-title" id="bp-modal-title">导入蓝图</div>

    <!-- URL Import -->
    <div id="bp-import-url" style="display:none">
      <div class="bp-modal-field">
        <label class="bp-modal-label">蓝图 YAML URL</label>
        <input class="bp-modal-input" id="bp-url-input" placeholder="https://raw.githubusercontent.com/.../page.yaml" />
      </div>
    </div>

    <!-- Paste Import -->
    <div id="bp-import-paste" style="display:none">
      <div class="bp-modal-field">
        <div class="bp-yaml-toolbar">
          <label class="bp-modal-label">粘贴蓝图 YAML</label>
          <button type="button" class="bp-yaml-sample-btn" data-action="fill-blueprint-sample">填入示例模板</button>
        </div>
        <textarea class="bp-modal-textarea" id="bp-yaml-input" placeholder="meta:&#10;  name: My Page&#10;  version: 1.0.0&#10;  inputs: ..."></textarea>
        <div class="bp-yaml-summary" id="bp-yaml-summary"></div>
      </div>
    </div>

    <!-- Input Editor (for editing existing blueprint inputs) -->
    <div id="bp-input-editor" style="display:none">
      <div class="bp-input-editor" id="bp-input-fields"></div>
    </div>

    <div class="bp-modal-actions">
      <button class="bp-btn" data-action="close-blueprint-modal">取消</button>
      <button class="bp-btn bp-btn--primary" id="bp-modal-confirm" data-action="confirm-blueprint-import">导入</button>
    </div>
  </div>
</div>`;
}

// ─── Client-Side Modal JS ───────────────────────────────────────────────────

/**
 * Generate client-side JS for the import modal and input editor.
 */
export function generateBlueprintModalJS(): string {
  return `
// ─── Blueprint Modal ─────────────────────────────────────────────────────

(function() {
  var currentMode = '';
  var editingPageId = '';

  function hdpEscapeHTML(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function(char) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[char];
    });
  }

  function hdpEscapeAttribute(value) {
    return hdpEscapeHTML(value);
  }

  function hdpSafeDomIdSegment(value) {
    return String(value || 'page').replace(/[^a-zA-Z0-9_-]/g, '-').replace(/-+/g, '-').slice(0, 64) || 'page';
  }

  function hdpBlueprintViewId(id) {
    return 'bp-' + hdpSafeDomIdSegment(id);
  }

  function hdpModalElement(id) {
    if (typeof window.hdpById === 'function') {
      var found = window.hdpById(id);
      if (found) return found;
    }
    return document.getElementById(id);
  }

  function hdpSetModalDisplay(id, value) {
    var el = hdpModalElement(id);
    if (el) el.style.display = value;
    return el;
  }

  function hdpSetModalText(id, value) {
    var el = hdpModalElement(id);
    if (el) el.textContent = value;
    return el;
  }

  function hdpModalValue(id) {
    var el = hdpModalElement(id);
    return el && typeof el.value === 'string' ? el.value : '';
  }

  function hdpShowBlueprintView(id) {
    if (typeof window.hdpShowView === 'function') window.hdpShowView(hdpBlueprintViewId(id));
  }

  window.hdpShowImportModal = function(mode) {
    currentMode = mode;
    editingPageId = '';
    var modal = hdpModalElement('bp-import-modal');
    if (!modal) return;

    // Reset all panels
    hdpSetModalDisplay('bp-import-url', 'none');
    hdpSetModalDisplay('bp-import-paste', 'none');
    hdpSetModalDisplay('bp-input-editor', 'none');


    if (mode === 'url') {
      hdpSetModalText('bp-modal-title', '从 URL 导入');
      hdpSetModalDisplay('bp-import-url', '');
      hdpSetModalText('bp-modal-confirm', '导入');
    } else if (mode === 'paste') {
      hdpSetModalText('bp-modal-title', '粘贴 YAML 导入');
      hdpSetModalDisplay('bp-import-paste', '');
      hdpSetModalText('bp-modal-confirm', '导入');
    }

    modal.classList.add('bp-modal-overlay--active');
  };

  window.hdpCloseImportModal = function() {
    var modal = hdpModalElement('bp-import-modal');
    if (modal) modal.classList.remove('bp-modal-overlay--active');
  };

  function hdpModalNotify(msg, type) {
    if (typeof window.hdpNotify === 'function') { window.hdpNotify(msg, type); return; }
    if (typeof hdpShowToast === 'function') { hdpShowToast(msg, type || 'info'); return; }
    if (typeof alert === 'function') alert(msg);
  }

  function hdpModalConfirm(opts, onConfirm) {
    if (typeof window.hdpOpenDialog === 'function' && window.hdpOpenDialog({
      kind: 'confirm',
      title: opts.title || '请确认',
      message: opts.message || '',
      confirmText: opts.confirmText || '确定',
      danger: Boolean(opts.danger),
      onConfirm: onConfirm
    })) return;
    if (typeof confirm === 'function' && confirm(opts.message || opts.title)) onConfirm();
  }

  window.hdpConfirmImport = function() {
    if (currentMode === 'url') {
      var url = hdpModalValue('bp-url-input').trim();
      if (!url) { hdpModalNotify('请输入 URL', 'error'); return; }
      hdpBlueprintImportURL(url, function(page, err) {
        if (page) {
          window.hdpCloseImportModal();
          hdpModalNotify('蓝图 "' + page.name + '" 导入成功！', 'success');
          hdpShowBlueprintView(page.id);
          // Re-render gallery in settings
          window.hdpRefreshBlueprintGallery();
        } else {
          hdpModalNotify('导入失败: ' + (err || '未知错误'), 'error');
        }
      });
    } else if (currentMode === 'paste') {
      var yaml = hdpModalValue('bp-yaml-input').trim();
      if (!yaml) { hdpModalNotify('请粘贴 YAML 内容', 'error'); return; }
      var page = hdpBlueprintImportYAML(yaml);
      if (page) {
        hdpBlueprintAdd(page);
        window.hdpCloseImportModal();
        hdpModalNotify('蓝图 "' + page.name + '" 导入成功！', 'success');
        hdpShowBlueprintView(page.id);
        window.hdpRefreshBlueprintGallery();
      }
    } else if (currentMode === 'edit') {
      window.hdpSaveInputEditor();
    }
  };

  // Input editor for existing blueprint
  window.hdpShowInputEditor = function(pageId) {
    editingPageId = pageId;
    currentMode = 'edit';
    var pages = hdpBlueprintLoad();
    var page = null;
    for (var i = 0; i < pages.length; i++) {
      if (pages[i].id === pageId) { page = pages[i]; break; }
    }
    if (!page) return;

    var modal = hdpModalElement('bp-import-modal');
    hdpSetModalDisplay('bp-import-url', 'none');
    hdpSetModalDisplay('bp-import-paste', 'none');
    hdpSetModalDisplay('bp-input-editor', '');

    hdpSetModalText('bp-modal-title', '编辑: ' + page.name);
    hdpSetModalText('bp-modal-confirm', '保存');

    // Build typed input fields (entity-picker, area-picker, boolean, number, icon-picker, text-field)
    var meta = hdpBlueprintParseMeta(page.blueprint_yaml);
    var fieldsHTML = '';
    var inputs = page.inputs || {};
    var hass = typeof hdpFindHass === 'function' ? hdpFindHass() : null;
    var states = (hass && hass.states) ? hass.states : {};
    var areas = (hass && hass.areas) ? hass.areas : {};
    var allEntityIds = Object.keys(states).sort();
    var allAreaIds = Object.keys(areas).sort(function(a, b) {
      return String((areas[a] && areas[a].name) || a).localeCompare(String((areas[b] && areas[b].name) || b));
    });
    var hasIconPicker = false;

    for (var key in meta.inputs) {
      if (!meta.inputs.hasOwnProperty(key)) continue;
      var inp = meta.inputs[key];
      var val = inputs[key] !== undefined ? inputs[key] : (inp['default'] !== undefined ? inp['default'] : '');
      var safeKey = hdpEscapeAttribute(key);
      var inputType = inp.type || 'text-field';
      var controlHTML = '';

      if (inputType === 'entity-picker') {
        var domainFilter = inp.domain ? String(inp.domain).trim().toLowerCase() : '';
        var listId = 'bp-ent-list-' + hdpSafeDomIdSegment(key);
        var optsHTML = '';
        for (var eIdx = 0; eIdx < allEntityIds.length; eIdx++) {
          var eid = allEntityIds[eIdx];
          if (domainFilter && eid.split('.')[0] !== domainFilter) continue;
          var st = states[eid];
          var fname = st && st.attributes && st.attributes.friendly_name ? String(st.attributes.friendly_name) : '';
          var labelText = fname && fname !== eid ? (fname + ' (' + eid + ')') : eid;
          optsHTML += '<option value="' + hdpEscapeAttribute(eid) + '">' + hdpEscapeHTML(labelText) + '</option>';
        }
        controlHTML = '<input type="text" name="hdp_blueprint_' + safeKey + '" class="bp-modal-input" data-input-key="' + safeKey + '" data-input-type="entity-picker" list="' + listId + '" value="' + hdpEscapeAttribute(val) + '" placeholder="' + hdpEscapeAttribute(domainFilter ? (domainFilter + '.* 实体 ID') : '搜索或输入实体 ID') + '" />' +
          '<datalist id="' + listId + '">' + optsHTML + '</datalist>';
      } else if (inputType === 'area-picker') {
        var areaOpts = '<option value="">请选择区域...</option>';
        var matchedArea = false;
        for (var aIdx = 0; aIdx < allAreaIds.length; aIdx++) {
          var aid = allAreaIds[aIdx];
          var aname = (areas[aid] && areas[aid].name) || aid;
          var sel = String(val) === aid ? ' selected' : '';
          if (sel) matchedArea = true;
          areaOpts += '<option value="' + hdpEscapeAttribute(aid) + '"' + sel + '>' + hdpEscapeHTML(aname) + '</option>';
        }
        if (val && !matchedArea) {
          areaOpts += '<option value="' + hdpEscapeAttribute(val) + '" selected>' + hdpEscapeHTML(String(val)) + '</option>';
        }
        controlHTML = '<select name="hdp_blueprint_' + safeKey + '" class="bp-modal-input" data-input-key="' + safeKey + '" data-input-type="area-picker">' + areaOpts + '</select>';
      } else if (inputType === 'boolean') {
        var isChecked = val === true || val === 'true';
        controlHTML = '<label class="bp-bool-row"><input type="checkbox" name="hdp_blueprint_' + safeKey + '" data-input-key="' + safeKey + '" data-input-type="boolean"' + (isChecked ? ' checked' : '') + ' /><span>启用</span></label>';
      } else if (inputType === 'number') {
        controlHTML = '<input type="number" step="any" name="hdp_blueprint_' + safeKey + '" class="bp-modal-input" data-input-key="' + safeKey + '" data-input-type="number" value="' + hdpEscapeAttribute(val) + '" placeholder="' + safeKey + '" />';
      } else if (inputType === 'icon-picker') {
        hasIconPicker = true;
        controlHTML = '<input type="text" name="hdp_blueprint_' + safeKey + '" class="bp-modal-input" data-input-key="' + safeKey + '" data-input-type="icon-picker" list="bp-icons-datalist" value="' + hdpEscapeAttribute(val) + '" placeholder="mdi:home" />';
      } else {
        controlHTML = '<input type="text" name="hdp_blueprint_' + safeKey + '" class="bp-modal-input" data-input-key="' + safeKey + '" data-input-type="text-field" value="' + hdpEscapeAttribute(val) + '" placeholder="' + safeKey + '" />';
      }

      fieldsHTML += '<div class="bp-input-row">' +
        '<label class="bp-input-label">' + hdpEscapeHTML(inp.name || key) + '</label>' +
        (inp.description ? '<span class="bp-input-desc">' + hdpEscapeHTML(inp.description) + '</span>' : '') +
        controlHTML +
        '</div>';
    }

    if (hasIconPicker) {
      var presetIcons = ['mdi:home', 'mdi:lightbulb', 'mdi:thermometer', 'mdi:flash', 'mdi:shield-home', 'mdi:television', 'mdi:fan', 'mdi:curtains', 'mdi:lock', 'mdi:camera', 'mdi:weather-partly-cloudy', 'mdi:puzzle'];
      fieldsHTML += '<datalist id="bp-icons-datalist">' + presetIcons.map(function(ic) { return '<option value="' + ic + '"></option>'; }).join('') + '</datalist>';
    }

    if (!fieldsHTML) {
      fieldsHTML = '<div class="bp-input-desc">此蓝图没有可配置的输入</div>';
    }

    var fieldsRoot = hdpModalElement('bp-input-fields');
    if (fieldsRoot) fieldsRoot.innerHTML = fieldsHTML;
    if (modal) modal.classList.add('bp-modal-overlay--active');
  };

  window.hdpSaveInputEditor = function() {
    if (!editingPageId) return;
    var fieldsRoot = hdpModalElement('bp-input-fields');
    var fields = (fieldsRoot && fieldsRoot.querySelectorAll)
      ? fieldsRoot.querySelectorAll('[data-input-key]')
      : document.querySelectorAll('#bp-input-fields [data-input-key]');
    var inputs = {};
    for (var i = 0; i < fields.length; i++) {
      var field = fields[i];
      var key = field.getAttribute('data-input-key');
      var type = field.getAttribute('data-input-type') || '';
      if (type === 'boolean' || field.type === 'checkbox') {
        inputs[key] = Boolean(field.checked);
      } else if (type === 'number') {
        var num = Number(field.value);
        inputs[key] = field.value !== '' && isFinite(num) ? num : field.value;
      } else {
        inputs[key] = field.value;
      }
    }
    hdpBlueprintUpdateInputs(editingPageId, inputs);
    window.hdpCloseImportModal();
    hdpShowBlueprintView(editingPageId);
    window.hdpRefreshBlueprintGallery();
  };

  // Remove blueprint
  window.hdpRemoveBlueprint = function(id) {
    hdpModalConfirm({
      title: '删除蓝图页面',
      message: '确定删除此蓝图页面？此操作不可撤销。',
      confirmText: '确认删除',
      danger: true
    }, function() {
      hdpBlueprintRemove(id);
      if (typeof window.hdpShowView === 'function') window.hdpShowView('home');
      window.hdpRefreshBlueprintGallery();
    });
  };

  // Check for updates
  window.hdpCheckBlueprintUpdate = function(id) {
    var pages = hdpBlueprintLoad();
    var page = null;
    for (var i = 0; i < pages.length; i++) {
      if (pages[i].id === id) { page = pages[i]; break; }
    }
    if (!page) return;

    hdpBlueprintCheckUpdate(page, function(result, err) {
      if (err) { hdpModalNotify('检查更新失败: ' + err, 'error'); return; }
      if (result && result.hasUpdate) {
        hdpModalConfirm({
          title: '发现蓝图更新',
          message: '发现新版本 ' + result.remoteVersion + '（当前 ' + result.localVersion + '），是否更新？',
          confirmText: '立即更新'
        }, function() {
          // Update YAML while preserving existing inputs and seeding new defaults
          var updatedMeta = typeof hdpBlueprintParseMeta === 'function' ? hdpBlueprintParseMeta(result.remoteYaml) : null;
          page.blueprint_yaml = result.remoteYaml;
          if (updatedMeta && updatedMeta.name) page.name = updatedMeta.name;
          if (!page.inputs || typeof page.inputs !== 'object' || Array.isArray(page.inputs)) page.inputs = {};
          if (updatedMeta && updatedMeta.inputs) {
            for (var inputKey in updatedMeta.inputs) {
              if (Object.prototype.hasOwnProperty.call(updatedMeta.inputs, inputKey) && page.inputs[inputKey] === undefined) {
                var defVal = updatedMeta.inputs[inputKey]['default'];
                page.inputs[inputKey] = defVal !== undefined ? defVal : '';
              }
            }
          }
          page.card = hdpBlueprintResolveCard(page);
          var allPages = hdpBlueprintLoad();
          for (var i = 0; i < allPages.length; i++) {
            if (allPages[i].id === id) { allPages[i] = page; break; }
          }
          hdpBlueprintSave(allPages);
          hdpShowBlueprintView(id);
          window.hdpRefreshBlueprintGallery();
          hdpModalNotify('蓝图已更新到 ' + result.remoteVersion, 'success');
        });
      } else {
        hdpModalNotify('当前已是最新版本 (' + (result ? result.localVersion : '未知') + ')', 'info');
      }
    });
  };

  // Refresh gallery — reload only after the latest blueprint sync has settled.
  window.hdpRefreshBlueprintGallery = function() {
    var latestSave = window.hdpLastBlueprintSave || Promise.resolve();
    Promise.resolve(latestSave).finally(function() {
      location.reload();
    });
  };

  function hdpClosestBlueprintAction(e) {
    if (e && e.target && e.target.closest) {
      var direct = e.target.closest('[data-action]');
      if (direct) return direct;
    }
    var path = e && typeof e.composedPath === 'function' ? e.composedPath() : [];
    for (var i = 0; i < path.length; i++) {
      if (path[i] && path[i].matches && path[i].matches('[data-action]')) return path[i];
    }
    return null;
  }

  if (!window.hdpBlueprintActionHandlerReady) {
    window.hdpBlueprintActionHandlerReady = true;
    document.addEventListener('input', function(e) {
      var raw = (e && typeof e.composedPath === 'function' && e.composedPath()[0]) || (e && e.target);
      if (!raw || raw.id !== 'bp-yaml-input') return;
      var sumEl = hdpModalElement('bp-yaml-summary');
      if (!sumEl) return;
      var val = String(raw.value || '').trim();
      if (!val) { sumEl.textContent = ''; return; }
      if (typeof hdpBlueprintParseMeta === 'function') {
        try {
          var m = hdpBlueprintParseMeta(val);
          var cnt = m && m.inputs ? Object.keys(m.inputs).length : 0;
          sumEl.textContent = m && m.name
            ? '已识别蓝图：' + m.name + '（' + cnt + ' 个可配置输入）'
            : '请确认 YAML 包含 meta.name 与 card 定义';
        } catch (err) {
          sumEl.textContent = 'YAML 解析中...';
        }
      }
    }, true);
    document.addEventListener('keydown', function(e) {
      if (e.key !== 'Escape') return;
      var modal = hdpModalElement('bp-import-modal');
      if (modal && modal.classList && modal.classList.contains('bp-modal-overlay--active')) {
        window.hdpCloseImportModal();
        if (e.preventDefault) e.preventDefault();
      }
    });
    document.addEventListener('click', function(e) {
      var modal = hdpModalElement('bp-import-modal');
      var rawTarget = (e && typeof e.composedPath === 'function' && e.composedPath()[0]) || (e && e.target);
      if (modal && rawTarget === modal && modal.classList && modal.classList.contains('bp-modal-overlay--active')) {
        window.hdpCloseImportModal();
        return;
      }
      var control = hdpClosestBlueprintAction(e);
      if (!control) return;
      var action = control.getAttribute('data-action') || '';
      var pageId = control.getAttribute('data-blueprint-id') || '';
      var handled = true;
      if (action === 'import-built-in-template' && typeof window.hdpImportBuiltInTemplate === 'function') window.hdpImportBuiltInTemplate();
      else if (action === 'import-online-template' && typeof window.hdpImportOnlineTemplate === 'function') window.hdpImportOnlineTemplate();
      else if (action === 'import-screenshot-draft' && typeof window.hdpImportScreenshotDraft === 'function') window.hdpImportScreenshotDraft();
      else if (action === 'export-share-code' && typeof window.hdpExportShareCode === 'function') window.hdpExportShareCode();
      else if (action === 'import-share-code' && typeof window.hdpImportShareCode === 'function') window.hdpImportShareCode();
      else if (action === 'show-import-report' && typeof window.hdpShowImportReport === 'function') window.hdpShowImportReport();
      else if (action === 'show-import-modal') window.hdpShowImportModal(control.getAttribute('data-import-mode') || 'paste');
      else if (action === 'edit-blueprint' && pageId) window.hdpShowInputEditor(pageId);
      else if (action === 'check-blueprint-update' && pageId) window.hdpCheckBlueprintUpdate(pageId);
      else if (action === 'remove-blueprint' && pageId) window.hdpRemoveBlueprint(pageId);
      else if (action === 'close-blueprint-modal') window.hdpCloseImportModal();
      else if (action === 'confirm-blueprint-import') window.hdpConfirmImport();
      else if (action === 'fill-blueprint-sample') {
        var yamlArea = hdpModalElement('bp-yaml-input');
        if (yamlArea) {
          yamlArea.value = [
            'meta:',
            '  name: 快捷状态面板',
            '  version: 1.0.0',
            '  icon: mdi:view-dashboard',
            '  inputs:',
            '    target_light:',
            '      name: 灯光实体',
            '      type: entity-picker',
            '      domain: light',
            '      default: light.living_room',
            'card:',
            '  type: custom:html-pro-card',
            '  content: |',
            '    <div style="padding:20px;border-radius:var(--hdp-radius);background:var(--hdp-card-bg);border:1px solid var(--hdp-border);">',
            '      <h3 style="margin:0 0 8px;">快捷状态面板</h3>',
            '      <button type="button" data-entity="$target_light$" data-action="toggle" style="padding:10px 16px;border-radius:10px;border:0;background:var(--hdp-primary);color:#fff;cursor:pointer;">切换灯光</button>',
            '    </div>'
          ].join('\\n');
          if (typeof hdpBlueprintParseMeta === 'function') {
            var metaPreview = hdpBlueprintParseMeta(yamlArea.value);
            var sumEl = hdpModalElement('bp-yaml-summary');
            if (sumEl && metaPreview) {
              var inputCnt = metaPreview.inputs ? Object.keys(metaPreview.inputs).length : 0;
              sumEl.textContent = '已识别蓝图：' + (metaPreview.name || '未命名') + '（' + inputCnt + ' 个可配置输入）';
            }
          }
          yamlArea.focus();
        }
      }
      else handled = false;
      if (handled) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);
  }
})();
`;
}
