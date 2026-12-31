import { LitElement, css, html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { CardFreeformRect as Rect, StrategyConfig } from '../../types';
import type { LayoutEdit } from '../utils/persistence';

export interface Panel { key: string; content: unknown }
type Positions = Record<string, Rect>;

export const canvasStyles = css`
  hdp-layout-canvas { display:block; min-width:0; }
  .layout-tools { display:flex; align-items:center; flex-wrap:wrap; gap:8px; margin:10px 0; }
  .layout-tools.edit { position:sticky; top:4px; z-index:15; padding:8px; background:var(--hdp-surface-card-strong); border-radius:14px; }
  .layout-panel { display:contents; }
  .layout-free { position:relative; }
  .layout-free > .layout-panel { position:absolute; display:block; min-width:0; }
  .layout-free .layout-body { overflow:auto; width:100%; height:100%; border-radius:var(--hdp-radius); }
  .layout-free.edit > .layout-panel { outline:1px dashed var(--hdp-primary); border-radius:var(--hdp-radius); }
  .layout-grip {
    position:absolute; top:0; left:0; z-index:6; min-width:38px; min-height:32px;
    border:0; background:var(--hdp-primary); color:white; border-radius:10px;
    cursor:move; touch-action:none; user-select:none;
  }
  .layout-grip.resize { top:auto; left:auto; bottom:0; right:0; cursor:nwse-resize; }
  .layout-grip:focus-visible { outline:2px solid var(--hdp-text); }
`;

function bounds(r: Rect, width: number): Rect {
  const w = Math.min(width, Math.max(150, Math.round(r.width)));
  return { x: Math.min(width-w, Math.max(0, Math.round(r.x))), y: Math.max(0, Math.round(r.y)),
    width:w, height: Math.max(90, Math.round(r.height)) };
}

function place(rect: Rect, savedWidth: number, width: number) {
  const scale = savedWidth >= 320 && width < savedWidth - 24 ? width / savedWidth : 1;
  return bounds({ ...rect, x:rect.x * scale, width:rect.width * scale }, width);
}

// Light DOM keeps the app's container queries, card styles and focus handling intact.
class HdpLayoutCanvas extends LitElement {
  static properties = {
    panels: { attribute:false }, config: { attribute:false }, view: {}, editable: { type:Boolean },
    saveLayout: { attribute:false }, _draft: { state:true }, _width: { state:true }, _saving: { state:true },
  };
  panels: Panel[] = [];
  config?: StrategyConfig;
  view = 'home';
  editable = false;
  saveLayout?: (edit: LayoutEdit) => Promise<void>;
  private _draft?: Positions;
  private _width = 0;
  private _saving = false;
  private _undo: Positions[] = [];
  private _redo: Positions[] = [];
  private _breakpoint = this.breakpoint();
  private _observer = new ResizeObserver(() => this.measure());
  private _drag?: { id:number; x:number; y:number; rects:Positions };

  protected override createRenderRoot() { return this; }
  private breakpoint(): 'mobile' | 'desktop' | 'tablet' { return innerWidth < 640 ? 'mobile' : innerWidth < 1024 ? 'tablet' : 'desktop'; }
  private measure = () => {
    const next = this.breakpoint();
    if (this._breakpoint !== next || this._width !== this.clientWidth) {
      this.cancel();
      this._breakpoint = next;
      this._width = this.clientWidth;
      this.requestUpdate();
    }
  };
  override connectedCallback() {
    super.connectedCallback();
    this._observer.observe(this);
    window.addEventListener('resize', this.measure);
    this.measure();
  }
  override disconnectedCallback() {
    this._observer.disconnect();
    window.removeEventListener('resize', this.measure);
    super.disconnectedCallback();
  }
  protected override willUpdate(changed: Map<PropertyKey,unknown>) {
    if (!this.editable || changed.has('view')) this.cancel();
  }
  private cancel = () => {
    this._draft = undefined;
    this._drag = undefined;
    this._undo = [];
    this._redo = [];
  };
  private start = () => {
    const board = this.querySelector<HTMLElement>('[data-hdp-layout-mode]')!;
    const origin = board.getBoundingClientRect();
    const draft: Positions = {};
    for (const panel of board.querySelectorAll<HTMLElement>('.layout-panel')) {
      const el = panel.style.width ? panel : panel.firstElementChild;
      if (!el) continue;
      const r = el.getBoundingClientRect();
      draft[panel.dataset.key!] = bounds({x:r.x-origin.x,y:r.y-origin.y,width:r.width,height:r.height}, this._width);
    }
    this._draft = draft;
    this.scrollIntoView({block:'start'});
  };
  private change(key: string, base: Positions, dx: number, dy: number, resize: boolean) {
    const r = base[key];
    if (!r) return;
    const next = resize ? { ...r, width:r.width+dx, height:r.height+dy } : { ...r, x:r.x+dx, y:r.y+dy };
    this._draft = {...base, [key]:bounds(next, this._width)};
  }
  private record(previous: Positions) {
    this._undo.push(previous);
    if (this._undo.length > 50) this._undo.shift();
    this._redo = [];
    this.requestUpdate();
  }
  private grip(key: string, resize: boolean) {
    const drag = (e: PointerEvent) => {
      if (!this._drag || this._drag.id !== e.pointerId) return;
      const {rects,x,y} = this._drag;
      this.change(key, rects, e.clientX-x, e.clientY-y, resize);
    };
    return html`<button type="button" class="layout-grip ${resize?'resize':''}" ?disabled=${this._saving}
      aria-label=${(resize?'调整大小 ':'移动 ')+key} title="拖动或用方向键调整"
      @pointerdown=${(e:PointerEvent) => {
        if (e.button || this._drag || !this._draft) return;
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        this._drag = {id:e.pointerId,x:e.clientX,y:e.clientY,rects:this._draft};
      }}
      @pointermove=${drag}
      @pointerup=${(e:PointerEvent) => {
        if (this._drag?.id !== e.pointerId) return;
        drag(e);
        this.record(this._drag.rects);
        this._drag = undefined;
      }}
      @lostpointercapture=${(e:PointerEvent) => {
        if (this._drag?.id !== e.pointerId) return;
        this._draft = this._drag.rects;
        this._drag = undefined;
      }}
      @keydown=${(e:KeyboardEvent) => {
        if (!this._draft || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) return;
        e.preventDefault();
        this.record(this._draft);
        const step = e.shiftKey ? 1 : 12;
        this.change(key,this._draft, e.key==='ArrowLeft'?-step:e.key==='ArrowRight'?step:0,
          e.key==='ArrowUp'?-step:e.key==='ArrowDown'?step:0,resize);
      }}>${resize?'↘':'✥'}</button>`;
  }
  private async save(mode:'grid'|'freeform') {
    if (!this._draft || !this.editable || !this.saveLayout || this._breakpoint === 'mobile') return;
    this._saving = true;
    try {
      await this.saveLayout({ mode, view:this.view, breakpoint:this._breakpoint, width:this._width,
        positions:mode==='grid'?{}:this._draft });
      this.cancel();
    } finally { this._saving = false; }
  }
  override render() {
    const cards = this.config?.hdp_config?.cards;
    const layout = this.view === 'home' ? cards?.layout : cards?.layout?.views?.[this.view];
    const bp = this._breakpoint;
    const editing = !!this._draft;
    const free = editing || layout?.mode === 'freeform';
    const savedWidth = bp === 'tablet' ? layout?.tablet_canvas_width : layout?.canvas_width;
    const positions:Positions = {};
    let height = 0;
    const panels = [...this.panels];
    if (free) {
      for (const {key} of panels) {
        const saved = cards?.slots?.[key]?.freeform;
        const rect = bp === 'mobile' ? saved?.desktop || saved?.tablet : saved?.[bp];
        const r = this._draft?.[key] || (rect && [rect.x,rect.y,rect.width,rect.height].every(Number.isFinite)
          ? place(rect, savedWidth || 0, this._width) : null);
        if (r) {
          positions[key] = r;
          height = Math.max(height, r.y+r.height);
        }
      }
      if (bp === 'mobile') panels.sort((a,b) => {
        const l = positions[a.key], r = positions[b.key];
        if (!l || !r) return Number(!!r)-Number(!!l);
        return Math.floor(l.y/24)-Math.floor(r.y/24) || l.x-r.x;
      });
    }
    const placed = panels.filter(p => positions[p.key] && bp !== 'mobile');
    const rest = panels.filter(p => !positions[p.key] || bp === 'mobile');
    const controls = this.editable && bp !== 'mobile' && panels.length ? html`
      <div class="layout-tools ${editing?'edit':''}">
        ${editing ? html`
          <span>${bp === 'tablet'?'平板':'桌面'} · 拖动左上角移动，右下角缩放</span>
          <button class="chip" ?disabled=${this._saving || !this._undo.length} @click=${() => {this._redo.push(this._draft!);this._draft=this._undo.pop();}}>撤销</button>
          <button class="chip" ?disabled=${this._saving || !this._redo.length} @click=${() => {this._undo.push(this._draft!);this._draft=this._redo.pop();}}>重做</button>
          <button class="chip" ?disabled=${this._saving} @click=${() => this.save('grid')}>恢复网格</button>
          <button class="chip" ?disabled=${this._saving} @click=${this.cancel}>取消</button>
          <button class="chip" data-active="true" ?disabled=${this._saving} @click=${() => this.save('freeform')}>保存布局</button>
        ` : html`<button class="chip" @click=${this.start}>编辑${this.view==='home'?'首页':'区域'}布局</button>`}
      </div>` : nothing;
    return html`
      ${editing ? controls : nothing}
      <div data-hdp-layout-mode=${free?'freeform':'grid'}>
        ${placed.length ? html`<div class="layout-free ${editing?'edit':''}" style="height:${height}px">
          ${repeat(placed,p=>p.key,p=>{
            const r = positions[p.key];
            return html`<div class="layout-panel" data-key=${p.key}
              style="left:${r.x}px;top:${r.y}px;width:${r.width}px;height:${r.height}px">
              <div class="layout-body" ?inert=${editing}>${p.content}</div>
              ${editing ? [this.grip(p.key,false),this.grip(p.key,true)] : null}
            </div>`;
          })}
        </div>` : null}
        <div class="bento" style=${placed.length?'margin-top:14px':''}>
          ${repeat(rest,p=>p.key,p=>html`<div class="layout-panel" data-key=${p.key}>${p.content}</div>`)}
        </div>
      </div>
      ${editing ? nothing : controls}`;
  }
}
if (!customElements.get('hdp-layout-canvas')) customElements.define('hdp-layout-canvas', HdpLayoutCanvas);
