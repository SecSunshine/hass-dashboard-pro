import { canEditDashboard } from '../../utils/permissions';
import { LitElement, css, html } from 'lit';
import type { BlueprintInstance, Hass, StrategyConfig } from '../../types';
import { parseBlueprintYAML, substitutePlaceholders } from '../../blueprints/blueprint-parser';
import { hdpSharedStyles } from '../styles/tokens';
import { saveBlueprintsConfig } from '../utils/persistence';
import './hdp-ai-card';
import './hdp-ha-card-slot';

interface StarterTemplate {
  id: string;
  name: string;
  desc: string;
  yaml: string;
}

const STARTER_TEMPLATES: StarterTemplate[] = [
  {
    id: 'env_monitor',
    name: '环境监测看板',
    desc: '选择温湿度与空气质量传感器，自动生成带实时进度条的监测卡片。',
    yaml: `meta:
  name: "环境监测看板"
  description: "实时显示温度、湿度与室内空气质量"
  version: "1.0.0"
  type: page
  inputs:
    title:
      name: "看板标题"
      type: text-field
      default: "室内环境监测"
    temp_entity:
      name: "温度传感器"
      type: entity-picker
      domain: sensor
      default: ""
    hum_entity:
      name: "湿度传感器"
      type: entity-picker
      domain: sensor
      default: ""
card:
  type: custom:html-pro-card
  content: |
    <style>
      .bp-env { width: 100%; box-sizing: border-box; display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 14px; }
      .bp-env-tile { padding: 18px; border-radius: 16px; border: 1px solid var(--divider-color, rgba(127,127,127,.18)); background: rgba(127,127,127,.06); display: grid; gap: 8px; }
      .bp-env-lbl { font-size: 12px; color: var(--secondary-text-color); font-weight: 600; }
      .bp-env-val { font-size: 28px; font-weight: 700; color: var(--primary-text-color); font-variant-numeric: tabular-nums; }
      .bp-bar { height: 6px; border-radius: 999px; background: rgba(127,127,127,.18); overflow: hidden; }
      .bp-bar-fill { height: 100%; border-radius: 999px; transition: width .5s ease; }
    </style>
    <div style="margin-bottom:10px;font-weight:700;font-size:15px;color:var(--primary-text-color);">$title$</div>
    <div class="bp-env">
      <div class="bp-env-tile">
        <span class="bp-env-lbl">温度</span>
        <span class="bp-env-val" data-entity="$temp_entity$" data-state-text data-decimals="1" data-unit="°C">--</span>
        <div class="bp-bar"><div class="bp-bar-fill" data-bar-entity="$temp_entity$" data-bar-max="40" data-bar-auto-color style="width:0%"></div></div>
      </div>
      <div class="bp-env-tile">
        <span class="bp-env-lbl">湿度</span>
        <span class="bp-env-val" data-entity="$hum_entity$" data-state-text data-decimals="0" data-unit="%">--</span>
        <div class="bp-bar"><div class="bp-bar-fill" data-bar-entity="$hum_entity$" data-bar-max="100" data-bar-auto-color style="width:0%"></div></div>
      </div>
    </div>`,
  },
  {
    id: 'quick_switch_board',
    name: '快捷控制面板',
    desc: '绑定两路常用灯光或开关，生成大尺寸一键触控面板。',
    yaml: `meta:
  name: "快捷控制面板"
  description: "常用灯光与开关快捷控制"
  version: "1.0.0"
  type: page
  inputs:
    title:
      name: "面板标题"
      type: text-field
      default: "睡前快捷控制"
    entity_1:
      name: "设备 1"
      type: entity-picker
      default: ""
    entity_2:
      name: "设备 2"
      type: entity-picker
      default: ""
card:
  type: custom:html-pro-card
  content: |
    <style>
      .bp-ctrl { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; width: 100%; box-sizing: border-box; }
      .bp-btn { appearance: none; padding: 18px 16px; border-radius: 16px; border: 1px solid var(--divider-color, rgba(127,127,127,.2)); background: rgba(127,127,127,.08); color: var(--primary-text-color); font: inherit; font-weight: 600; cursor: pointer; display: grid; gap: 6px; text-align: left; }
      .bp-btn[data-active="true"] { border-color: var(--primary-color); background: color-mix(in srgb, var(--primary-color) 18%, transparent); }
      .bp-sub { font-size: 12px; color: var(--secondary-text-color); }
    </style>
    <div style="margin-bottom:10px;font-weight:700;font-size:15px;color:var(--primary-text-color);">$title$</div>
    <div class="bp-ctrl">
      <button type="button" class="bp-btn" data-entity="$entity_1$" data-active-entity="$entity_1$" data-action="toggle">
        <span>$entity_1$</span>
        <span class="bp-sub" data-entity="$entity_1$" data-state-text>--</span>
      </button>
      <button type="button" class="bp-btn" data-entity="$entity_2$" data-active-entity="$entity_2$" data-action="toggle">
        <span>$entity_2$</span>
        <span class="bp-sub" data-entity="$entity_2$" data-state-text>--</span>
      </button>
    </div>`,
  },
];

function serializeSimpleCardYaml(card: Record<string, unknown>): string {
  const lines: string[] = [];
  for (const [k, v] of Object.entries(card || {})) {
    if (v === undefined || v === null) continue;
    if (typeof v === 'string' && v.includes('\n')) {
      lines.push(`${k}: |`);
      for (const l of v.split('\n')) lines.push(`  ${l}`);
    } else if (typeof v === 'object') {
      lines.push(`${k}: ${JSON.stringify(v)}`);
    } else {
      lines.push(`${k}: ${String(v)}`);
    }
  }
  return lines.join('\n');
}

export class HdpBlueprintsView extends LitElement {
  static properties = {
    hass: { attribute: false },
    config: { attribute: false },
    activePageId: { type: String },
    _editorOpen: { state: true },
    _editingId: { state: true },
    _yamlDraft: { state: true },
    _inputValues: { state: true },
    _nameDraft: { state: true },
    _status: { state: true },
    _saving: { state: true },
  };

  hass?: Hass;
  config?: StrategyConfig;
  activePageId = '';

  private _editorOpen = false;
  private _editingId = '';
  private _yamlDraft = '';
  private _inputValues: Record<string, string | number | boolean> = {};
  private _nameDraft = '';
  private _status = '';
  private _saving = false;

  static styles = [
    hdpSharedStyles,
    css`
      :host { display: block; width: 100%; min-width: 0; }
      .wrap { display: grid; gap: 16px; }
      .head-card {
        padding: 18px 20px;
        border-radius: var(--hdp-radius, 20px);
        background: var(--hdp-surface-card);
        border: 1px solid var(--hdp-border);
        box-shadow: var(--hdp-shadow-card);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
      }
      .title { margin: 0; font-size: 20px; font-weight: 700; color: var(--hdp-text); }
      .sub { font-size: 12.5px; color: var(--hdp-text-secondary); margin-top: 2px; }
      .actions { display: flex; gap: 8px; flex-wrap: wrap; }
      .btn {
        appearance: none;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text);
        font: inherit;
        font-size: 12.5px;
        font-weight: 600;
        padding: 8px 14px;
        border-radius: 999px;
        cursor: pointer;
      }
      .btn:hover { border-color: var(--hdp-primary); }
      .btn-primary { background: var(--hdp-primary); border-color: var(--hdp-primary); color: #fff; }
      .btn-danger { color: #FB7185; border-color: rgba(251, 113, 133, 0.36); }
      .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 290px), 1fr)); gap: 14px; }
      .bp-card {
        padding: 18px;
        border-radius: var(--hdp-radius, 20px);
        background: var(--hdp-surface-card);
        border: 1px solid var(--hdp-border);
        box-shadow: var(--hdp-shadow-card);
        display: grid;
        gap: 10px;
        align-content: start;
      }
      .bp-name { font-size: 15px; font-weight: 700; color: var(--hdp-text); }
      .bp-desc { font-size: 12.5px; color: var(--hdp-text-secondary); line-height: 1.5; }
      .editor-card {
        padding: 18px 20px;
        border-radius: var(--hdp-radius, 20px);
        background: var(--hdp-surface-card-strong);
        border: 1px solid var(--hdp-border-strong);
        box-shadow: var(--hdp-shadow-card);
        display: grid;
        gap: 12px;
      }
      .field { display: grid; gap: 5px; font-size: 12px; font-weight: 600; color: var(--hdp-text-secondary); }
      .input, .select, .textarea {
        width: 100%;
        padding: 9px 12px;
        border-radius: 10px;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text);
        font: inherit;
        font-size: 12.5px;
      }
      .textarea {
        min-height: 170px;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        resize: vertical;
        line-height: 1.45;
      }
      .inputs-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 10px; }
      .status { font-size: 12px; color: var(--hdp-primary); font-weight: 600; }
      .empty {
        padding: 26px;
        text-align: center;
        border-radius: var(--hdp-radius, 20px);
        border: 1px dashed var(--hdp-border-strong);
        color: var(--hdp-text-muted);
        font-size: 13px;
      }
    `,
  ];

  private _getPages(): BlueprintInstance[] {
    const pages = this.config?.hdp_config?.blueprints?.pages;
    return Array.isArray(pages) ? pages : [];
  }

  private _openTemplate(tpl: StarterTemplate): void {
    const parsed = parseBlueprintYAML(tpl.yaml);
    const values: Record<string, string | number | boolean> = {};
    for (const [k, def] of Object.entries(parsed.meta.inputs || {})) {
      values[k] = def.default ?? '';
    }
    this._editingId = '';
    this._nameDraft = tpl.name;
    this._yamlDraft = tpl.yaml;
    this._inputValues = values;
    this._editorOpen = true;
    this._status = `已载入模板「${tpl.name}」，请选择绑定的实体后保存。`;
  }

  private _openNewBlank(): void {
    this._editingId = '';
    this._nameDraft = '';
    this._yamlDraft = STARTER_TEMPLATES[0].yaml;
    this._inputValues = { title: '我的蓝图页面' };
    this._editorOpen = true;
    this._status = '';
  }

  private _editPage(page: BlueprintInstance): void {
    this._editingId = page.id;
    this._nameDraft = page.name;
    this._yamlDraft = page.blueprint_yaml;
    this._inputValues = { ...(page.inputs || {}) };
    this._editorOpen = true;
    this._status = '';
  }

  private async _saveBlueprint(): Promise<void> {
    const trimmed = this._yamlDraft.trim();
    if (!trimmed) {
      this._status = '请先输入蓝图 YAML 内容。';
      return;
    }
    let parsed;
    try {
      parsed = parseBlueprintYAML(trimmed);
    } catch (err) {
      this._status = `YAML 解析失败：${err instanceof Error ? err.message : '格式错误'}`;
      return;
    }
    const mergedInputs: Record<string, string | number | boolean> = {};
    for (const [k, def] of Object.entries(parsed.meta.inputs || {})) {
      mergedInputs[k] = this._inputValues[k] !== undefined ? this._inputValues[k] : (def.default ?? '');
    }
    const resolvedCard = substitutePlaceholders(parsed.card, mergedInputs);
    const id = this._editingId || `bp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const nextPage: BlueprintInstance = {
      id,
      name: (this._nameDraft || parsed.meta.name || '未命名蓝图').trim(),
      icon: 'mdi:puzzle',
      blueprint_yaml: trimmed,
      inputs: mergedInputs,
      card: resolvedCard,
    };
    const pages = this._getPages().filter((p) => p.id !== id);
    pages.push(nextPage);

    this._saving = true;
    try {
      const res = await saveBlueprintsConfig(this.hass, this.config || { type: 'custom:hass-dashboard-pro' }, pages as any);
      this._editorOpen = false;
      this._status = res.persistedToLovelace ? '蓝图已保存至 Home Assistant' : '蓝图已保存到本地预览';
      this.dispatchEvent(new CustomEvent('hdp-config-changed', {
        detail: { nextConfig: res.nextConfig },
        bubbles: true,
        composed: true,
      }));
      this.dispatchEvent(new CustomEvent('hdp-open-blueprint', {
        detail: { pageId: id },
        bubbles: true,
        composed: true,
      }));
    } finally {
      this._saving = false;
    }
  }

  private async _deletePage(id: string): Promise<void> {
    const pages = this._getPages().filter((p) => p.id !== id);
    const res = await saveBlueprintsConfig(this.hass, this.config || { type: 'custom:hass-dashboard-pro' }, pages as any);
    this.dispatchEvent(new CustomEvent('hdp-config-changed', {
      detail: { nextConfig: res.nextConfig },
      bubbles: true,
      composed: true,
    }));
    if (this.activePageId === id) {
      this.dispatchEvent(new CustomEvent('hdp-open-blueprint', {
        detail: { pageId: '' },
        bubbles: true,
        composed: true,
      }));
    }
  }

  private _renderEntitySelect(key: string, domain: string | undefined, value: string) {
    const ids = Object.keys(this.hass?.states || {})
      .filter((eid) => !domain || eid.startsWith(`${domain}.`))
      .sort((a, b) => a.localeCompare(b))
      .slice(0, 400);
    return html`
      <select
        class="select"
        .value=${value}
        @change=${(e: Event) => {
          this._inputValues = { ...this._inputValues, [key]: (e.target as HTMLSelectElement).value };
        }}
      >
        <option value="">请选择实体…</option>
        ${ids.map((eid) => html`<option value="${eid}" ?selected=${value === eid}>${this.hass?.states?.[eid]?.attributes?.friendly_name || eid}</option>`)}
      </select>
    `;
  }

  private _renderEditor() {
    let inputs: Record<string, any> = {};
    try {
      inputs = parseBlueprintYAML(this._yamlDraft).meta.inputs || {};
    } catch { /* ignore while typing */ }
    const inputEntries = Object.entries(inputs);
    return html`
      <section class="editor-card">
        <div class="head-card" style="padding:0;background:transparent;border:none;box-shadow:none;">
          <div>
            <h3 class="bp-name" style="margin:0;">${this._editingId ? '编辑蓝图页面' : '新建 / 导入蓝图页面'}</h3>
            <div class="sub">完全兼容 v5 蓝图 YAML 格式（meta / inputs / card）</div>
          </div>
          <button type="button" class="btn" @click=${() => { this._editorOpen = false; }}>取消</button>
        </div>

        <label class="field">
          <span>页面名称</span>
          <input class="input" type="text" placeholder="例如：卧室环境看板" .value=${this._nameDraft} @input=${(e: Event) => { this._nameDraft = (e.target as HTMLInputElement).value; }} />
        </label>

        ${inputEntries.length > 0
          ? html`
              <div class="inputs-grid">
                ${inputEntries.map(([key, def]) => {
                  const val = this._inputValues[key] ?? def.default ?? '';
                  return html`
                    <label class="field">
                      <span>${def.name || key}</span>
                      ${def.type === 'entity-picker'
                        ? this._renderEntitySelect(key, def.domain, String(val))
                        : def.type === 'area-picker'
                          ? html`
                              <select class="select" .value=${String(val)} @change=${(e: Event) => { this._inputValues = { ...this._inputValues, [key]: (e.target as HTMLSelectElement).value }; }}>
                                <option value="">请选择区域…</option>
                                ${Object.values(this.hass?.areas || {}).map((a) => html`<option value="${a.area_id}" ?selected=${String(val) === a.area_id}>${a.name}</option>`)}
                              </select>
                            `
                          : html`
                              <input
                                class="input"
                                type="${def.type === 'number' ? 'number' : 'text'}"
                                .value=${String(val)}
                                @input=${(e: Event) => { this._inputValues = { ...this._inputValues, [key]: (e.target as HTMLInputElement).value }; }}
                              />
                            `}
                    </label>
                  `;
                })}
              </div>
            `
          : null}

        <label class="field">
          <span>蓝图 YAML 源码</span>
          <textarea class="textarea" .value=${this._yamlDraft} @input=${(e: Event) => { this._yamlDraft = (e.target as HTMLTextAreaElement).value; }}></textarea>
        </label>

        <div class="actions" style="justify-content:space-between;align-items:center;">
          <span class="status">${this._status}</span>
          <button type="button" class="btn btn-primary" ?disabled=${this._saving} @click=${this._saveBlueprint}>
            ${this._saving ? '保存中…' : '保存并打开页面'}
          </button>
        </div>
      </section>
    `;
  }

  private get _canEdit(): boolean {
    return canEditDashboard(this.hass, this.config);
  }

  private _renderActivePage(page: BlueprintInstance) {
    const card = (page.card || {}) as Record<string, unknown>;
    const isHtmlPro = card.type === 'custom:html-pro-card' && typeof card.content === 'string';
    return html`
      <div class="wrap">
        <div class="head-card">
          <div>
            <h2 class="title">${page.name}</h2>
            <div class="sub">蓝图页面 · 实时联动 Home Assistant</div>
          </div>
          <div class="actions">
            <button type="button" class="btn" @click=${() => this.dispatchEvent(new CustomEvent('hdp-open-blueprint', { detail: { pageId: '' }, bubbles: true, composed: true }))}>返回蓝图库</button>
            ${this._canEdit ? html`<button type="button" class="btn" @click=${() => this._editPage(page)}>编辑参数</button>` : null}
            ${this._canEdit ? html`<button type="button" class="btn btn-danger" @click=${() => this._deletePage(page.id)}>删除</button>` : null}
          </div>
        </div>
        ${this._canEdit && this._editorOpen ? this._renderEditor() : null}
        ${isHtmlPro
          ? html`<hdp-ai-card .hass=${this.hass} .htmlContent=${String(card.content)} .cardTitle=${page.name}></hdp-ai-card>`
          : html`<hdp-ha-card-slot .hass=${this.hass} .yaml=${serializeSimpleCardYaml(card)} .cardTitle=${page.name}></hdp-ha-card-slot>`}
      </div>
    `;
  }

  override render() {
    const pages = this._getPages();
    if (this.activePageId) {
      const target = pages.find((p) => p.id === this.activePageId);
      if (target) return this._renderActivePage(target);
    }

    return html`
      <div class="wrap">
        <div class="head-card">
          <div>
            <h2 class="title">蓝图页面</h2>
            <div class="sub">一键安装内置模板或粘贴 v5 蓝图 YAML，生成独立可复用的仪表盘页面</div>
          </div>
          <div class="actions">
            ${this._canEdit ? html`<button type="button" class="btn btn-primary" @click=${this._openNewBlank}>+ 导入蓝图 YAML</button>` : null}
          </div>
        </div>

        ${this._canEdit && this._editorOpen ? this._renderEditor() : null}

        <div class="bp-name" style="margin-top:4px;">已安装 (${pages.length})</div>
        ${pages.length
          ? html`
              <div class="grid">
                ${pages.map((p) => html`
                  <article class="bp-card">
                    <div class="bp-name">${p.name}</div>
                    <div class="bp-desc">ID: ${p.id} · ${Object.keys(p.inputs || {}).length} 个变量参数</div>
                    <div class="actions">
                      <button type="button" class="btn btn-primary" @click=${() => this.dispatchEvent(new CustomEvent('hdp-open-blueprint', { detail: { pageId: p.id }, bubbles: true, composed: true }))}>打开页面</button>
                      ${this._canEdit ? html`<button type="button" class="btn" @click=${() => this._editPage(p)}>编辑</button>` : null}
                      ${this._canEdit ? html`<button type="button" class="btn btn-danger" @click=${() => this._deletePage(p.id)}>删除</button>` : null}
                    </div>
                  </article>
                `)}
              </div>
            `
          : html`<div class="empty">暂未安装蓝图页面，可从下方内置模板一键体验</div>`}

        <div class="bp-name" style="margin-top:6px;">内置蓝图模板</div>
        <div class="grid">
          ${STARTER_TEMPLATES.map((tpl) => html`
            <article class="bp-card">
              <div class="bp-name">${tpl.name}</div>
              <div class="bp-desc">${tpl.desc}</div>
              <div class="actions">
                ${this._canEdit ? html`<button type="button" class="btn" @click=${() => this._openTemplate(tpl)}>使用此模板</button>` : null}
              </div>
            </article>
          `)}
        </div>
      </div>
    `;
  }
}

if (!customElements.get('hdp-blueprints-view')) {
  customElements.define('hdp-blueprints-view', HdpBlueprintsView);
}
