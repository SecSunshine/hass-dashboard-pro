import { canEditDashboard } from '../../utils/permissions';
import { LitElement, css, html } from 'lit';
import type { Hass, StrategyConfig } from '../../types';
import { hdpSharedStyles } from '../styles/tokens';
import {
  AI_SNIPPETS,
  AI_STYLE_LABELS,
  buildAiCardPrompt,
  extractAiCardInput,
  getEntitiesForDevice,
  listDeviceOptions,
  wrapAsHtmlProCardYaml,
  type AiCardStyleGoal,
  type DeviceEntityChoice,
} from '../utils/ai-prompt';
import {
  deleteCustomAiCard,
  saveCustomAiCard,
  type AiCardSpanMode,
} from '../utils/persistence';
import './hdp-ai-card';
import './hdp-ha-card-slot';
import { extractHtmlProCardContent } from '../utils/card-helpers';

export interface AiStudioInitialCard {
  slotId?: string;
  title?: string;
  code?: string;
  spanMode?: AiCardSpanMode;
  tab?: 'prompt' | 'edit';
}

export class HdpAiStudio extends LitElement {
  static properties = {
    hass: { attribute: false },
    config: { attribute: false },
    open: { type: Boolean },
    initialCard: { attribute: false },
    _tab: { state: true },
    _deviceQuery: { state: true },
    _selectedDeviceId: { state: true },
    _selectedEntities: { state: true },
    _styleGoal: { state: true },
    _extraNotes: { state: true },
    _title: { state: true },
    _spanMode: { state: true },
    _code: { state: true },
    _previewWidth: { state: true },
    _statusMsg: { state: true },
    _saving: { state: true },
  };

  hass?: Hass;
  config?: StrategyConfig;
  open = false;
  initialCard: AiStudioInitialCard | null = null;

  private _tab: 'prompt' | 'edit' = 'prompt';
  private _deviceQuery = '';
  private _selectedDeviceId = '';
  private _selectedEntities: string[] = [];
  private _styleGoal: AiCardStyleGoal = 'metrics_bars';
  private _extraNotes = '';
  private _title = '';
  private _titleTouched = false;
  private _spanMode: AiCardSpanMode = 'auto';
  private _code = '';
  private _previewWidth: 'full' | 'half' | 'mobile' = 'full';
  private _statusMsg = '';
  private _saving = false;
  private _lastInitialRef: AiStudioInitialCard | null = null;
  private _statusTimer: number | null = null;

  static styles = [
    hdpSharedStyles,
    css`
      :host {
        display: contents;
      }

      .mask {
        position: fixed;
        inset: 0;
        z-index: 60;
        background: rgba(5, 8, 16, 0.58);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 18px;
      }

      .modal {
        width: min(1240px, 100%);
        height: min(860px, 92vh);
        border-radius: 24px;
        background: var(--hdp-surface-card-strong);
        border: 1px solid var(--hdp-border-strong);
        box-shadow: 0 32px 80px rgba(0, 0, 0, 0.52);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        color: var(--hdp-text);
      }

      .head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        padding: 16px 22px;
        border-bottom: 1px solid var(--hdp-border);
        flex-wrap: wrap;
      }

      .brand {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .spark {
        width: 34px;
        height: 34px;
        border-radius: 11px;
        background: linear-gradient(135deg, var(--hdp-primary), var(--hdp-accent, #38BDF8));
        color: #FFFFFF;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 17px;
      }

      .head-title {
        margin: 0;
        font-size: 16px;
        font-weight: 700;
      }

      .head-sub {
        font-size: 11.5px;
        color: var(--hdp-text-muted);
      }

      .seg {
        display: inline-flex;
        padding: 3px;
        border-radius: 999px;
        background: var(--hdp-surface-tile);
        border: 1px solid var(--hdp-border);
      }

      .seg-btn {
        appearance: none;
        border: none;
        background: transparent;
        color: var(--hdp-text-secondary);
        font: inherit;
        font-size: 12.5px;
        font-weight: 650;
        padding: 7px 14px;
        border-radius: 999px;
        cursor: pointer;
        white-space: nowrap;
      }

      .seg-btn[data-active="true"] {
        background: var(--hdp-primary);
        color: #FFFFFF;
      }

      .close-btn {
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

      .body {
        flex: 1 1 auto;
        min-height: 0;
        overflow: hidden;
        padding: 16px 22px;
        display: grid;
        gap: 14px;
      }

      .prompt-grid {
        display: grid;
        grid-template-columns: 270px 280px minmax(0, 1fr);
        gap: 14px;
        height: 100%;
        min-height: 0;
      }

      .edit-grid {
        display: grid;
        grid-template-columns: minmax(340px, 0.92fr) minmax(0, 1.08fr);
        gap: 16px;
        height: 100%;
        min-height: 0;
      }

      .pane {
        border-radius: 16px;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        min-height: 0;
        overflow: hidden;
      }

      .pane-title {
        font-size: 12px;
        font-weight: 700;
        color: var(--hdp-text-secondary);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }

      .scroll {
        flex: 1 1 auto;
        min-height: 0;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 5px;
        padding-right: 2px;
      }

      .input,
      .select,
      .textarea {
        width: 100%;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-card);
        color: var(--hdp-text);
        border-radius: 10px;
        padding: 8px 11px;
        font: inherit;
        font-size: 12.5px;
        outline: none;
      }

      .input:focus,
      .select:focus,
      .textarea:focus {
        border-color: var(--hdp-primary);
      }

      .textarea {
        flex: 1 1 auto;
        min-height: 180px;
        resize: none;
        font-family: 'JetBrains Mono', 'Cascadia Code', Consolas, ui-monospace, monospace;
        font-size: 12px;
        line-height: 1.5;
      }

      .dev-item {
        appearance: none;
        width: 100%;
        text-align: left;
        border: 1px solid transparent;
        background: transparent;
        color: var(--hdp-text);
        padding: 9px 10px;
        border-radius: 11px;
        cursor: pointer;
        font: inherit;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .dev-item:hover { background: var(--hdp-surface-tile-hover); }
      .dev-item[data-active="true"] {
        background: color-mix(in srgb, var(--hdp-primary) 18%, transparent);
        border-color: color-mix(in srgb, var(--hdp-primary) 42%, transparent);
      }
      .dev-name { font-size: 12.5px; font-weight: 650; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .dev-meta { font-size: 11px; color: var(--hdp-text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

      .ent-row {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        padding: 7px 8px;
        border-radius: 9px;
        font-size: 12px;
        cursor: pointer;
      }
      .ent-row:hover { background: var(--hdp-surface-tile-hover); }
      .ent-info { min-width: 0; display: flex; flex-direction: column; gap: 1px; }
      .ent-name { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .ent-id { font-size: 10.5px; color: var(--hdp-text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

      .chip-row {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }

      .chip {
        appearance: none;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-card);
        color: var(--hdp-text-secondary);
        font: inherit;
        font-size: 11.5px;
        font-weight: 600;
        padding: 5px 10px;
        border-radius: 999px;
        cursor: pointer;
      }
      .chip[data-active="true"] {
        background: var(--hdp-primary);
        border-color: var(--hdp-primary);
        color: #FFFFFF;
      }

      .row-2 {
        display: grid;
        grid-template-columns: 1fr 140px;
        gap: 8px;
      }

      .preview-stage {
        flex: 1 1 auto;
        min-height: 0;
        overflow: auto;
        border-radius: 12px;
        padding: 12px;
        background: var(--hdp-bg);
        border: 1px dashed var(--hdp-border-strong);
        display: flex;
        justify-content: center;
        align-items: flex-start;
      }

      .preview-box {
        width: 100%;
        transition: width 0.25s var(--hdp-ease);
      }
      .preview-box[data-width="half"] { width: min(540px, 100%); }
      .preview-box[data-width="mobile"] { width: min(360px, 100%); }

      .foot {
        padding: 14px 22px;
        border-top: 1px solid var(--hdp-border);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
      }

      .foot-left,
      .foot-right {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .btn {
        appearance: none;
        border: 1px solid var(--hdp-border-strong);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text);
        font: inherit;
        font-size: 12.5px;
        font-weight: 650;
        padding: 9px 16px;
        border-radius: 11px;
        cursor: pointer;
      }
      .btn:hover { background: var(--hdp-surface-tile-hover); }
      .btn-primary {
        background: var(--hdp-primary);
        border-color: var(--hdp-primary);
        color: #FFFFFF;
      }
      .btn-danger {
        color: var(--hdp-rose);
        border-color: rgba(251, 113, 133, 0.35);
      }

      .status {
        font-size: 12px;
        color: var(--hdp-emerald);
        font-weight: 600;
      }

      @media (max-width: 960px) {
        .modal { height: 94vh; }
        .prompt-grid,
        .edit-grid {
          grid-template-columns: 1fr;
          overflow-y: auto;
        }
        .pane { min-height: 240px; }
      }
    `,
  ];

  override willUpdate(): void {
    if (this.open && this.initialCard !== this._lastInitialRef) {
      this._lastInitialRef = this.initialCard;
      this._tab = this.initialCard?.tab || (this.initialCard?.slotId ? 'edit' : 'prompt');
      this._title = this.initialCard?.title || '';
      this._titleTouched = Boolean(this.initialCard?.title);
      this._code = this.initialCard?.code || '';
      this._spanMode = this.initialCard?.spanMode || 'auto';
      this._statusMsg = '';
    }
    if (!this.open) {
      this._lastInitialRef = null;
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this._statusTimer !== null) {
      window.clearTimeout(this._statusTimer);
      this._statusTimer = null;
    }
  }

  private _flash(msg: string): void {
    this._statusMsg = msg;
    if (this._statusTimer !== null) window.clearTimeout(this._statusTimer);
    this._statusTimer = window.setTimeout(() => {
      this._statusMsg = '';
    }, 2800);
  }

  private _selectDevice(deviceId: string, deviceName: string): void {
    this._selectedDeviceId = deviceId;
    const entities = getEntitiesForDevice(this.hass, deviceId);
    this._selectedEntities = entities.filter((e) => e.recommended).slice(0, 24).map((e) => e.entity_id);
    if (!this._titleTouched) this._title = deviceName;
  }

  private _toggleEntity(eid: string): void {
    if (this._selectedEntities.includes(eid)) {
      this._selectedEntities = this._selectedEntities.filter((id) => id !== eid);
    } else {
      this._selectedEntities = [...this._selectedEntities, eid];
    }
  }

  private _buildCurrentPrompt(allDeviceEntities: DeviceEntityChoice[], fallbackTitle = ''): string {
    const chosen = allDeviceEntities.filter((e) => this._selectedEntities.includes(e.entity_id));
    return buildAiCardPrompt({
      title: this._title.trim() || fallbackTitle || '我的设备卡片',
      styleGoal: this._styleGoal,
      entities: chosen,
      extraNotes: this._extraNotes,
    });
  }

  private async _copyText(text: string, label: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      this._flash(`已复制${label}`);
    } catch {
      this._flash(`请手动选中复制${label}`);
    }
  }

  private _insertSnippet(snippet: string): void {
    this._code = this._code ? `${this._code}\n${snippet}` : snippet;
  }

  private _close(): void {
    this.dispatchEvent(new CustomEvent('hdp-studio-close', { bubbles: true, composed: true }));
  }

  private async _save(): Promise<void> {
    const rawTrimmed = this._code.trim();
    const parsedCard = extractHtmlProCardContent(rawTrimmed);
    const isNativeHaYaml = Boolean(parsedCard.cardType && !parsedCard.isHtmlProCard);
    const cleanHtml = isNativeHaYaml ? '' : extractAiCardInput(rawTrimmed);
    if (!isNativeHaYaml && !cleanHtml) {
      this._flash('请先粘贴 HTML 或 Lovelace 卡片 YAML 内容');
      return;
    }
    this._saving = true;
    try {
      const yaml = isNativeHaYaml ? rawTrimmed : wrapAsHtmlProCardYaml(cleanHtml, this._title);
      const res = await saveCustomAiCard(this.hass, this.config || { type: 'custom:hass-dashboard-pro' }, {
        slotId: this.initialCard?.slotId,
        title: this._title,
        yaml,
        spanMode: this._spanMode,
      });
      this.dispatchEvent(new CustomEvent('hdp-config-changed', {
        detail: { nextConfig: res.nextConfig, persistedToLovelace: res.persistedToLovelace },
        bubbles: true,
        composed: true,
      }));
      this._flash(res.persistedToLovelace ? '已保存至 Home Assistant' : '已保存至本地预览');
      this._close();
    } finally {
      this._saving = false;
    }
  }

  private async _delete(): Promise<void> {
    const slotId = this.initialCard?.slotId;
    if (!slotId) return;
    this._saving = true;
    try {
      const res = await deleteCustomAiCard(this.hass, this.config || { type: 'custom:hass-dashboard-pro' }, slotId);
      this.dispatchEvent(new CustomEvent('hdp-config-changed', {
        detail: { nextConfig: res.nextConfig, persistedToLovelace: res.persistedToLovelace },
        bubbles: true,
        composed: true,
      }));
      this._close();
    } finally {
      this._saving = false;
    }
  }

  private _renderPromptTab() {
    const devices = listDeviceOptions(this.hass);
    const q = this._deviceQuery.trim().toLowerCase();
    const filteredDevices = devices.filter((d) => !q || d.name.toLowerCase().includes(q) || d.areaName.toLowerCase().includes(q) || d.model.toLowerCase().includes(q));
    if (!this._selectedDeviceId && filteredDevices.length > 0) {
      const first = filteredDevices[0];
      this._selectedDeviceId = first.id;
      this._selectedEntities = getEntitiesForDevice(this.hass, first.id)
        .filter((e) => e.recommended).slice(0, 24).map((e) => e.entity_id);
      if (!this._titleTouched) this._title = first.name;
    }
    const activeDevice = devices.find((d) => d.id === this._selectedDeviceId);
    const devEntities = getEntitiesForDevice(this.hass, this._selectedDeviceId);
    const promptText = this._buildCurrentPrompt(devEntities, activeDevice?.name || '');

    return html`
      <div class="prompt-grid">
        <div class="pane">
          <div class="pane-title">
            <span>① 选择设备 (${filteredDevices.length})</span>
          </div>
          <input
            type="search"
            class="input"
            placeholder="搜索设备、区域或型号…"
            .value=${this._deviceQuery}
            @input=${(e: Event) => { this._deviceQuery = (e.target as HTMLInputElement).value; }}
          />
          <div class="scroll">
            ${filteredDevices.slice(0, 80).map((d) => html`
              <button
                type="button"
                class="dev-item"
                data-active="${this._selectedDeviceId === d.id ? 'true' : 'false'}"
                @click=${() => this._selectDevice(d.id, d.name)}
              >
                <span class="dev-name">${d.name}</span>
                <span class="dev-meta">${[d.areaName, d.model, `${d.entityCount} 实体`].filter(Boolean).join(' · ')}</span>
              </button>
            `)}
          </div>
        </div>

        <div class="pane">
          <div class="pane-title">
            <span>② 勾选实体 (${this._selectedEntities.length}/${devEntities.length})</span>
            <button
              type="button"
              class="chip"
              style="padding:2px 8px;font-size:10.5px;"
              @click=${() => {
                this._selectedEntities = this._selectedEntities.length === devEntities.length
                  ? devEntities.filter((e) => e.recommended).slice(0, 24).map((e) => e.entity_id)
                  : devEntities.map((e) => e.entity_id);
              }}
            >${this._selectedEntities.length === devEntities.length ? '仅推荐' : '全选'}</button>
          </div>
          <div class="scroll">
            ${devEntities.map((ent) => html`
              <label class="ent-row" style="${ent.hasLiveState ? '' : 'opacity:0.55;'}">
                <input
                  type="checkbox"
                  .checked=${this._selectedEntities.includes(ent.entity_id)}
                  @change=${() => this._toggleEntity(ent.entity_id)}
                />
                <span class="ent-info">
                  <span class="ent-name">${ent.name}</span>
                  <span class="ent-id">${ent.entity_id} · ${ent.state}${ent.unit ? ` ${ent.unit}` : ''}</span>
                </span>
              </label>
            `)}
          </div>
        </div>

        <div class="pane">
          <div class="pane-title">
            <span>③ 复制 AI 提示词</span>
            <button type="button" class="chip" data-active="true" @click=${() => this._copyText(promptText, ' AI 提示词')}>复制提示词</button>
          </div>
          <div class="chip-row">
            ${(Object.keys(AI_STYLE_LABELS) as AiCardStyleGoal[]).map((goal) => html`
              <button
                type="button"
                class="chip"
                data-active="${this._styleGoal === goal ? 'true' : 'false'}"
                @click=${() => { this._styleGoal = goal; }}
              >${AI_STYLE_LABELS[goal]}</button>
            `)}
          </div>
          <input
            type="text"
            class="input"
            placeholder="可选补充需求（例如：突出 4 个硬盘位 SVG 与实时温度）"
            .value=${this._extraNotes}
            @input=${(e: Event) => { this._extraNotes = (e.target as HTMLInputElement).value; }}
          />
          <textarea class="textarea" readonly .value=${promptText}></textarea>
        </div>
      </div>
    `;
  }

  private _renderEditTab() {
    const rawTrimmed = this._code.trim();
    const parsedCard = extractHtmlProCardContent(rawTrimmed);
    const isNativeHaYaml = Boolean(parsedCard.cardType && !parsedCard.isHtmlProCard);
    const previewHtml = isNativeHaYaml ? '' : extractAiCardInput(rawTrimmed);
    return html`
      <div class="edit-grid">
        <div class="pane">
          <div class="pane-title">
            <span>粘贴 HTML、html-pro-card 或任意 Lovelace 卡片 YAML</span>
          </div>
          <div class="row-2">
            <input
              type="text"
              class="input"
              placeholder="卡片标题（可选）"
              .value=${this._title}
              @input=${(e: Event) => {
                this._title = (e.target as HTMLInputElement).value;
                this._titleTouched = Boolean(this._title.trim());
              }}
            />
            <select
              class="select"
              .value=${this._spanMode}
              @change=${(e: Event) => { this._spanMode = (e.target as HTMLSelectElement).value as AiCardSpanMode; }}
            >
              <option value="auto">宽度：自动</option>
              <option value="full">宽度：整行 (12)</option>
              <option value="half">宽度：半宽 (6)</option>
            </select>
          </div>
          <div class="chip-row">
            <button type="button" class="chip" @click=${() => this._insertSnippet(AI_SNIPPETS.stateText)}>+ 状态文本</button>
            <button type="button" class="chip" @click=${() => this._insertSnippet(AI_SNIPPETS.barSingle)}>+ 单值进度条</button>
            <button type="button" class="chip" @click=${() => this._insertSnippet(AI_SNIPPETS.barRatio)}>+ 容量比进度条</button>
            <button type="button" class="chip" @click=${() => this._insertSnippet(AI_SNIPPETS.actionBtn)}>+ 开关按钮</button>
          </div>
          <textarea
            class="textarea"
            placeholder="直接粘贴 AI 生成的 <style> + HTML（或完整 custom:html-pro-card YAML）…"
            .value=${this._code}
            @input=${(e: Event) => { this._code = (e.target as HTMLTextAreaElement).value; }}
          ></textarea>
        </div>

        <div class="pane">
          <div class="pane-title">
            <span>实时预览（已连接真实 HA 状态）</span>
            <div class="chip-row">
              <button type="button" class="chip" data-active="${this._previewWidth === 'full' ? 'true' : 'false'}" @click=${() => { this._previewWidth = 'full'; }}>桌面</button>
              <button type="button" class="chip" data-active="${this._previewWidth === 'half' ? 'true' : 'false'}" @click=${() => { this._previewWidth = 'half'; }}>半宽</button>
              <button type="button" class="chip" data-active="${this._previewWidth === 'mobile' ? 'true' : 'false'}" @click=${() => { this._previewWidth = 'mobile'; }}>手机</button>
            </div>
          </div>
          <div class="preview-stage">
            <div class="preview-box" data-width="${this._previewWidth}">
              ${isNativeHaYaml
                ? html`
                    <hdp-ha-card-slot
                      .hass=${this.hass}
                      .yaml=${rawTrimmed}
                      .cardTitle=${this._title}
                    ></hdp-ha-card-slot>
                  `
                : html`
                    <hdp-ai-card
                      .hass=${this.hass}
                      .htmlContent=${previewHtml}
                      .cardTitle=${this._title}
                    ></hdp-ai-card>
                  `}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  override render() {
    if (!this.open || !canEditDashboard(this.hass, this.config)) return null;
    const isEditingExisting = Boolean(this.initialCard?.slotId);

    return html`
      <div class="mask" @click=${(ev: Event) => { if (ev.target === ev.currentTarget) this._close(); }}>
        <section class="modal" role="dialog" aria-modal="true" aria-label="AI 卡片工作台">
          <header class="head">
            <div class="brand">
              <div class="spark" aria-hidden="true">✦</div>
              <div>
                <h2 class="head-title">AI 卡片工作台</h2>
                <div class="head-sub">选设备生成提示词 · 粘贴 HTML 实时绑定状态与动态进度条</div>
              </div>
            </div>

            <div class="seg" role="tablist">
              <button type="button" class="seg-btn" data-active="${this._tab === 'prompt' ? 'true' : 'false'}" @click=${() => { this._tab = 'prompt'; }}>1. 生成 AI 提示词</button>
              <button type="button" class="seg-btn" data-active="${this._tab === 'edit' ? 'true' : 'false'}" @click=${() => { this._tab = 'edit'; }}>2. 编辑与预览</button>
            </div>

            <button type="button" class="close-btn" aria-label="关闭" @click=${this._close}>×</button>
          </header>

          <div class="body">
            ${this._tab === 'prompt' ? this._renderPromptTab() : this._renderEditTab()}
          </div>

          <footer class="foot">
            <div class="foot-left">
              ${isEditingExisting
                ? html`<button type="button" class="btn btn-danger" ?disabled=${this._saving} @click=${this._delete}>删除卡片</button>`
                : null}
              ${this._tab === 'edit' && this._code.trim()
                ? html`<button type="button" class="btn" @click=${() => this._copyText(wrapAsHtmlProCardYaml(this._code, this._title), ' YAML')}>复制 YAML</button>`
                : null}
              ${this._statusMsg ? html`<span class="status">${this._statusMsg}</span>` : null}
            </div>
            <div class="foot-right">
              <button type="button" class="btn" @click=${this._close}>取消</button>
              ${this._tab === 'prompt'
                ? html`<button type="button" class="btn btn-primary" @click=${() => { this._tab = 'edit'; }}>去粘贴预览 →</button>`
                : html`<button type="button" class="btn btn-primary" ?disabled=${this._saving} @click=${this._save}>保存并应用</button>`}
            </div>
          </footer>
        </section>
      </div>
    `;
  }
}

if (!customElements.get('hdp-ai-studio')) {
  customElements.define('hdp-ai-studio', HdpAiStudio);
}
