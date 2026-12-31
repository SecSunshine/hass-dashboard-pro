import { compileDeviceTemplate, devicePrompt, deviceTypeKey, DEVICE_EXAMPLE, type DeviceTemplates } from '../utils/device-template';
import './hdp-entity-tile';
import { renderCustomSlotHTML } from '../../utils/card-slots';
import { resolveEntityAreaId } from '../../utils/dashboard-model';
import type { EntityEdit } from '../utils/persistence';
import { VERSION } from '../../version';
import { shouldShowSettings } from '../../utils/permissions';
import { LitElement, css, html } from 'lit';
import type { Hass, StrategyConfig } from '../../types';
import {
  collectVisibleEntities,
  getConfiguredAreaOrder,
  getConfiguredHiddenAreas,
  getConfiguredHiddenDomains,
  getConfiguredHiddenDeviceTypes,
  getConfiguredHiddenKeywords,
  getConfiguredHiddenPersons,
  getConfiguredVisibleKeywords,
  getDashboardFilters,
} from '../../utils/dashboard-model';
import {
  createShareBundle,
  decodeShareCode,
  encodeShareCode,
  importShareBundle,
} from '../../utils/share-code';
import { getDomainLabel } from '../../utils/i18n';
import {
  V6_CARD_SKINS,
  V6_MOOD_PRESETS,
  extractAccentColorFromImage,
  generateRandomThemeSeed,
  hdpSharedStyles,
  resolveCardSkin,
  resolveDensity,
  type CardSkinId,
  type DensityId,
  type MoodPreset,
} from '../styles/tokens';
import {
  V6_CARD_BG_SLOTS,
  V6_HOME_SECTIONS,
  normalizeHomeSectionOrder,
  saveHdpSettings,
} from '../utils/persistence';

type SettingsTab = 'appearance' | 'home' | 'areas' | 'devices' | 'advanced';

const FAVORITE_DOMAINS = new Set(['light', 'switch', 'climate', 'cover', 'fan', 'media_player', 'scene', 'script', 'lock']);

export class HdpSettingsSheet extends LitElement {
  static properties = {
    hass: { attribute: false },
    config: { attribute: false },
    open: { type: Boolean },
    themeMode: { type: String },
    _tab: { state: true },
    _homeName: { state: true },
    _avatarUrl: { state: true },
    _primaryColor: { state: true },
    _cardStyle: { state: true },
    _layoutDensity: { state: true },
    _borderRadius: { state: true },
    _showWallpaper: { state: true },
    _backgroundImageUrl: { state: true },
    _wallpaperBlur: { state: true },
    _wallpaperScrim: { state: true },
    _selectedBgSlot: { state: true },
    _cardBackgrounds: { state: true },
    _themePreset: { state: true },
    _sectionOrder: { state: true },
    _hiddenSections: { state: true },
    _favorites: { state: true },
    _favQuery: { state: true },
    _showTime: { state: true },
    _showWeather: { state: true },
    _weatherAnimation: { state: true },
    _weatherScene: { state: true },
    _weatherLayout: { state: true },
    _weatherEntity: { state: true },
    _alarmEntity: { state: true },
    _hiddenAreas: { state: true },
    _areaOrder: { state: true },
    _hideUnavailable: { state: true },
    _hiddenPersons: { state: true },
    _templateKey: { state: true },
    _sampleId: { state: true },
    _entityEdits: { state: true },
    _templateChanges: { state: true },
    _hiddenDeviceTypes: { state: true },
    _hiddenDomains: { state: true },
    _hiddenKeywordsText: { state: true },
    _visibleKeywordsText: { state: true },
    _hideIndicatorLights: { state: true },
    _restrictNonAdmin: { state: true },
    _restrictSettings: { state: true },
    _shareInput: { state: true },
    _confirmReset: { state: true },
    _saving: { state: true },
    _status: { state: true },
  };

  hass?: Hass;
  config?: StrategyConfig;
  open = false;
  themeMode: 'auto' | 'dark' | 'light' = 'auto';

  private _templateKey = '';
  private _sampleId = '';
  private _entityEdits: Record<string, EntityEdit> = {};
  private _templateChanges: DeviceTemplates = {};
  private _tab: SettingsTab = 'appearance';
  private _homeName = '';
  private _avatarUrl = '';
  private _primaryColor = '#6366F1';
  private _cardStyle: CardSkinId = 'glass';
  private _layoutDensity: DensityId = 'standard';
  private _borderRadius = 20;
  private _showWallpaper = true;
  private _backgroundImageUrl = '';
  private _wallpaperBlur = 28;
  private _wallpaperScrim = 0.72;
  private _selectedBgSlot = 'home.welcome';
  private _cardBackgrounds: Record<string, string> = {};
  private _themePreset: 'auto' | 'dark' | 'light' = 'auto';
  private _sectionOrder: string[] = V6_HOME_SECTIONS.map((s) => s.id);
  private _hiddenSections: string[] = [];
  private _favorites: string[] = [];
  private _favQuery = '';
  private _showTime = true;
  private _showWeather = true;
  private _weatherAnimation = true;
  private _weatherScene = true;
  private _weatherLayout: 'card' | 'compact' | 'floating' = 'card';
  private _weatherEntity = '';
  private _alarmEntity = '';
  private _hiddenAreas: string[] = [];
  private _areaOrder: string[] = [];
  private _hideUnavailable = false;
  private _hiddenPersons: string[] = [];
  private _hiddenDeviceTypes: string[] = [];
  private _hiddenDomains: string[] = [];
  private _hiddenKeywordsText = '';
  private _visibleKeywordsText = '';
  private _hideIndicatorLights = true;
  private _restrictNonAdmin = false;
  private _restrictSettings = false;
  private _shareInput = '';
  private _confirmReset = false;
  private _saving = false;
  private _status = '';
  private _wasOpen = false;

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
        background: rgba(5, 8, 16, 0.52);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        display: flex;
        justify-content: flex-end;
      }

      .sheet {
        width: min(560px, 100%);
        height: 100%;
        background: var(--hdp-surface-card-strong);
        border-left: 1px solid var(--hdp-border-strong);
        box-shadow: -20px 0 60px rgba(0, 0, 0, 0.38);
        display: flex;
        flex-direction: column;
        color: var(--hdp-text);
      }

      .head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 16px 20px 12px;
        border-bottom: 1px solid var(--hdp-border);
      }

      .title { margin: 0; font-size: 17px; font-weight: 700; }
      .sub { font-size: 11.5px; color: var(--hdp-text-muted); margin-top: 2px; }

      .close-btn {
        appearance: none;
        width: 34px;
        height: 34px;
        border-radius: 999px;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text);
        font-size: 18px;
        cursor: pointer;
      }

      .tabs {
        flex-shrink: 0;
        display: flex;
        gap: 4px;
        padding: 10px 18px;
        border-bottom: 1px solid var(--hdp-border);
        overflow-x: auto;
        scrollbar-width: none;
      }
      .tabs::-webkit-scrollbar { display: none; }

      .tab-btn {
        appearance: none;
        border: 1px solid transparent;
        background: transparent;
        color: var(--hdp-text-secondary);
        font: inherit;
        font-size: 12px;
        font-weight: 650;
        padding: 6px 12px;
        border-radius: 999px;
        cursor: pointer;
        white-space: nowrap;
      }
      .tab-btn:hover { background: var(--hdp-surface-tile-hover); }
      .tab-btn[data-active="true"] {
        background: color-mix(in srgb, var(--hdp-primary) 20%, transparent);
        border-color: color-mix(in srgb, var(--hdp-primary) 45%, transparent);
        color: var(--hdp-text);
      }

      .scroll {
        flex: 1 1 auto;
        min-height: 0;
        overflow-y: auto;
        padding: 16px 20px;
        display: flex;
        flex-direction: column;
        gap: 18px;
      }

      .group {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .group-title {
        font-size: 11.5px;
        font-weight: 700;
        letter-spacing: 0.04em;
        color: var(--hdp-text-muted);
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .field {
        display: flex;
        flex-direction: column;
        gap: 6px;
        font-size: 12.5px;
        color: var(--hdp-text-secondary);
      }

      .input,
      .select,
      .textarea {
        width: 100%;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text);
        border-radius: 11px;
        padding: 8px 11px;
        font: inherit;
        font-size: 12.5px;
        outline: none;
      }
      .input:focus, .select:focus, .textarea:focus { border-color: var(--hdp-primary); }

      .mood-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
      }

      .mood-card {
        appearance: none;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text);
        border-radius: 12px;
        padding: 9px 10px;
        font: inherit;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 8px;
        transition: border-color 0.16s ease, transform 0.16s var(--hdp-ease);
      }
      .mood-card:hover { border-color: var(--hdp-border-strong); transform: translateY(-1px); }
      .mood-card[data-active="true"] {
        border-color: var(--hdp-primary);
        box-shadow: 0 0 0 1px var(--hdp-primary);
      }
      .swatch-dot { width: 14px; height: 14px; border-radius: 999px; flex-shrink: 0; }

      .gen-row {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        align-items: center;
      }

      .pill-btn {
        appearance: none;
        border: 1px solid var(--hdp-border-strong);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text);
        font: inherit;
        font-size: 12px;
        font-weight: 600;
        padding: 7px 12px;
        border-radius: 999px;
        cursor: pointer;
      }
      .pill-btn:hover { background: var(--hdp-surface-tile-hover); border-color: var(--hdp-primary); }
      .pill-btn[data-active="true"] {
        background: var(--hdp-primary);
        border-color: var(--hdp-primary);
        color: #FFFFFF;
      }

      .color-picker {
        width: 34px;
        height: 30px;
        border: 1px solid var(--hdp-border);
        border-radius: 8px;
        padding: 2px;
        background: transparent;
        cursor: pointer;
      }

      .seg {
        display: inline-flex;
        padding: 3px;
        border-radius: 999px;
        background: var(--hdp-surface-tile);
        border: 1px solid var(--hdp-border);
        width: fit-content;
      }
      .seg-btn {
        appearance: none;
        border: none;
        background: transparent;
        color: var(--hdp-text-secondary);
        font: inherit;
        font-size: 12px;
        font-weight: 600;
        padding: 5px 13px;
        border-radius: 999px;
        cursor: pointer;
      }
      .seg-btn[data-active="true"] { background: var(--hdp-primary); color: #FFFFFF; }

      .sec-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 9px 12px;
        border-radius: 12px;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
      }
      .sec-meta { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
      .sec-name { font-size: 12.5px; font-weight: 650; }
      .sec-desc { font-size: 11px; color: var(--hdp-text-muted); }
      .sec-actions { display: inline-flex; align-items: center; gap: 5px; flex-shrink: 0; }

      .mini-btn {
        appearance: none;
        width: 27px;
        height: 27px;
        border-radius: 8px;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-card);
        color: var(--hdp-text);
        font: inherit;
        font-size: 12px;
        cursor: pointer;
      }
      .mini-btn:disabled { opacity: 0.35; cursor: not-allowed; }

      .switch {
        appearance: none;
        width: 38px;
        height: 21px;
        border-radius: 999px;
        background: var(--hdp-track);
        border: none;
        position: relative;
        cursor: pointer;
        transition: background 0.18s ease;
        flex-shrink: 0;
      }
      .switch::after {
        content: '';
        position: absolute;
        width: 15px;
        height: 15px;
        border-radius: 999px;
        background: #FFFFFF;
        top: 3px;
        left: 3px;
        transition: transform 0.18s var(--hdp-ease);
      }
      .switch[data-on="true"] { background: var(--hdp-primary); }
      .switch[data-on="true"]::after { transform: translateX(17px); }

      .fav-list {
        max-height: 220px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .fav-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 7px 10px;
        border-radius: 10px;
        background: var(--hdp-surface-tile);
        font-size: 12.5px;
        cursor: pointer;
      }

      .chip-wrap { display: flex; flex-wrap: wrap; gap: 6px; }

      .bg-preview {
        height: 76px;
        border-radius: 12px;
        border: 1px solid var(--hdp-border);
        background-size: cover;
        background-position: center;
        position: relative;
        overflow: hidden;
        display: flex;
        align-items: flex-end;
        padding: 8px 10px;
        font-size: 11px;
        color: #FFFFFF;
      }
      .bg-preview::before {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(180deg, rgba(10, 14, 24, 0.25), rgba(10, 14, 24, 0.72));
      }
      .bg-preview span { position: relative; z-index: 1; }

      .foot {
        padding: 12px 20px;
        border-top: 1px solid var(--hdp-border);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }

      .btn {
        appearance: none;
        border: 1px solid var(--hdp-border-strong);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text);
        font: inherit;
        font-size: 12.5px;
        font-weight: 650;
        padding: 9px 15px;
        border-radius: 11px;
        cursor: pointer;
      }
      .btn-primary { background: var(--hdp-primary); border-color: var(--hdp-primary); color: #FFFFFF; }
      .btn-danger { color: var(--hdp-rose); border-color: rgba(251, 113, 133, 0.40); }
      .status { font-size: 11.5px; color: var(--hdp-emerald); font-weight: 600; }

      @media (max-width: 640px) {
        .mask { align-items: flex-end; }
        .sheet { width: 100%; height: 92vh; border-left: none; border-radius: 22px 22px 0 0; }
        .mood-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
    `,
  ];

  override willUpdate(): void {
    if (this.open && !this._wasOpen) {
      const cfg = this.config || { type: 'custom:hass-dashboard-pro' };
      const vis = (cfg.hdp_config?.visual || {}) as Record<string, any>;
      this._homeName = cfg.hdp_config?.dashboard?.name || cfg.title || '我的家';
      this._avatarUrl = cfg.hdp_config?.dashboard?.avatar_url || '';
      this._backgroundImageUrl = cfg.hdp_config?.dashboard?.background_image_url || '';
      this._primaryColor = vis.colors?.primary || (vis.theme === 'forest' ? '#10B981' : vis.theme === 'warm' ? '#D97736' : '#6366F1');
      this._cardStyle = resolveCardSkin(cfg);
      this._layoutDensity = resolveDensity(cfg);
      this._borderRadius = Number(vis.border_radius) || 20;
      this._showWallpaper = vis.show_wallpaper !== false;
      this._wallpaperBlur = Number.isFinite(Number(vis.wallpaper_blur)) ? Number(vis.wallpaper_blur) : 28;
      this._wallpaperScrim = Number.isFinite(Number(vis.wallpaper_scrim)) ? Number(vis.wallpaper_scrim) : 0.72;
      this._themePreset = this.themeMode;
      this._sectionOrder = normalizeHomeSectionOrder(cfg.hdp_config?.home?.section_order);
      this._hiddenSections = Array.isArray(cfg.hdp_config?.home?.hidden_sections) ? [...cfg.hdp_config!.home!.hidden_sections!] : [];
      this._favorites = Array.isArray(cfg.hdp_config?.home?.favorite_entities) ? [...cfg.hdp_config!.home!.favorite_entities!] : [];
      this._showTime = cfg.hdp_config?.header?.show_time !== false;
      this._showWeather = cfg.hdp_config?.header?.show_weather !== false;
      this._weatherAnimation = cfg.hdp_config?.header?.weather_animation !== false;
      this._weatherScene = cfg.hdp_config?.header?.weather_scene !== false;
      this._weatherLayout = cfg.hdp_config?.header?.weather_layout || 'card';
      this._weatherEntity = cfg.hdp_config?.header?.weather_entity ?? cfg.weather_entity ?? '';
      this._alarmEntity = cfg.hdp_config?.header?.alarm_entity || '';
      this._hiddenAreas = getConfiguredHiddenAreas(cfg);
      this._areaOrder = this._buildNormalizedAreaOrder(cfg);
      this._hideUnavailable = Boolean(cfg.hdp_config?.areas?.hide_unavailable);
      this._hiddenPersons = getConfiguredHiddenPersons(cfg);
      this._entityEdits = {};
      this._templateChanges = {};
      this._hiddenDeviceTypes = getConfiguredHiddenDeviceTypes(cfg);
      this._hiddenDomains = getConfiguredHiddenDomains(cfg);
      this._hiddenKeywordsText = getConfiguredHiddenKeywords(cfg).join(', ');
      this._visibleKeywordsText = getConfiguredVisibleKeywords(cfg).join(', ');
      this._hideIndicatorLights = cfg.hdp_config?.devices?.hide_indicator_lights !== false;
      this._restrictNonAdmin = Boolean(cfg.hdp_config?.permissions?.restrict_non_admin);
      this._restrictSettings = Boolean(cfg.hdp_config?.permissions?.restrict_settings);
      const bgs: Record<string, string> = {};
      const slots = cfg.hdp_config?.cards?.slots || {};
      for (const def of V6_CARD_BG_SLOTS) {
        const u = (slots[def.key] as any)?.background_image_url;
        if (typeof u === 'string' && u) bgs[def.key] = u;
      }
      this._cardBackgrounds = bgs;
      this._confirmReset = false;
      this._status = '';
    }
    this._wasOpen = this.open;
  }

  private _buildNormalizedAreaOrder(cfg: StrategyConfig): string[] {
    const existing = Object.keys(this.hass?.areas || {});
    const saved = getConfiguredAreaOrder(cfg);
    const out: string[] = [];
    for (const id of saved) if (existing.includes(id) && !out.includes(id)) out.push(id);
    for (const id of existing) if (!out.includes(id)) out.push(id);
    return out;
  }

  private _splitKeywords(text: string): string[] {
    return Array.from(new Set(text.split(/[,，\n]/).map((s) => s.trim().toLowerCase()).filter(Boolean)));
  }

  private _close(): void {
    this.dispatchEvent(new CustomEvent('hdp-settings-close', { bubbles: true, composed: true }));
  }

  private _applyMood(preset: MoodPreset): void {
    this._primaryColor = preset.primary;
    this._themePreset = preset.theme;
    this._cardStyle = preset.cardStyle;
    this._borderRadius = preset.radius;
    this._layoutDensity = preset.density;
    this._status = `已应用「${preset.name}」，点击保存生效`;
  }

  private _randomTheme(): void {
    const mode = this._themePreset === 'auto' ? (this.hass?.themes?.darkMode ? 'dark' : 'light') : this._themePreset;
    const gen = generateRandomThemeSeed(mode);
    this._primaryColor = gen.primary;
    this._cardStyle = gen.cardStyle;
    this._borderRadius = gen.radius;
    this._status = `已生成灵感主题 (${gen.primary})`;
  }

  private async _extractFromWallpaper(): Promise<void> {
    if (!this._backgroundImageUrl.trim()) {
      this._status = '请先填写背景壁纸 URL';
      return;
    }
    this._status = '正在提取壁纸主色…';
    const color = await extractAccentColorFromImage(this._backgroundImageUrl.trim());
    if (color) {
      this._primaryColor = color;
      this._status = `已提取壁纸主色 ${color}`;
    } else {
      this._status = '跨域受限无法自动取色，可改用本地 /local/ 壁纸或手动选色';
    }
  }

  private _moveItem(list: string[], index: number, delta: -1 | 1): string[] {
    const next = [...list];
    const target = index + delta;
    if (target < 0 || target >= next.length) return next;
    [next[index], next[target]] = [next[target], next[index]];
    return next;
  }

  private _toggleInList(list: string[], item: string): string[] {
    return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
  }

  private _setCardBg(slotKey: string, url: string): void {
    this._cardBackgrounds = { ...this._cardBackgrounds, [slotKey]: url };
  }

  private async _exportShareCode(): Promise<void> {
    const hdp = this.config?.hdp_config || {};
    const bundle = createShareBundle({
      name: this._homeName || 'Hass Dashboard Pro',
      hdp_config: {
        ...hdp,
        header: {
          ...hdp.header,
          show_time: this._showTime,
          show_weather: this._showWeather,
          weather_entity: this._weatherEntity,
          weather_layout: this._weatherLayout,
          weather_animation: this._weatherAnimation,
          weather_scene: this._weatherScene,
        },
        home: {
          ...(hdp.home || { hidden_info_cards: [] }),
          section_order: this._sectionOrder,
          hidden_sections: this._hiddenSections,
          favorite_entities: this._favorites,
        },
        visual: {
          ...(hdp.visual || {}),
          card_style: this._cardStyle,
          layout_density: this._layoutDensity,
          border_radius: this._borderRadius,
          colors: { ...(hdp.visual?.colors || {}), primary: this._primaryColor },
        },
      } as any,
    });
    const code = encodeShareCode(bundle);
    this._shareInput = code;
    try {
      await navigator.clipboard.writeText(code);
      this._status = '已复制 HDP1 分享码';
    } catch {
      this._status = '已生成分享码，请手动复制';
    }
  }

  private _applyShareCode(): void {
    if (!this.hass || !this._shareInput.trim()) {
      this._status = '请先粘贴 HDP1 分享码';
      return;
    }
    try {
      const bundle = decodeShareCode(this._shareInput.trim());
      const imported = importShareBundle(bundle, this.hass);
      const nextCfg: StrategyConfig = {
        ...(this.config || { type: 'custom:hass-dashboard-pro' }),
        hdp_config: imported.hdp_config,
      };
      this.dispatchEvent(new CustomEvent('hdp-config-changed', {
        detail: { nextConfig: nextCfg, persistedToLovelace: false },
        bubbles: true,
        composed: true,
      }));
      this._status = `已导入「${bundle.name || '方案'}」并匹配 ${Object.keys(imported.mapping.mapping).length} 个实体`;
    } catch (err) {
      this._status = `分享码无效: ${err instanceof Error ? err.message : String(err)}`;
    }
  }

  private async _resetVisualAndLayout(): Promise<void> {
    if (!this._confirmReset) {
      this._confirmReset = true;
      this._status = '再次点击「确认重置」恢复默认外观与布局（保留 AI 自定义卡片）';
      return;
    }
    this._confirmReset = false;
    this._primaryColor = '#6366F1';
    this._cardStyle = 'glass';
    this._layoutDensity = 'standard';
    this._borderRadius = 20;
    this._showWallpaper = true;
    this._wallpaperBlur = 28;
    this._wallpaperScrim = 0.72;
    this._themePreset = 'dark';
    this._sectionOrder = V6_HOME_SECTIONS.map((s) => s.id);
    this._hiddenSections = ['people'];
    this._cardBackgrounds = {};
    this._hideUnavailable = false;
    this._hiddenAreas = [];
    this._hiddenDeviceTypes = [];
    this._hiddenDomains = [];
    this._hiddenKeywordsText = '';
    this._visibleKeywordsText = '';
    this._hideIndicatorLights = true;
    await this._save();
  }

  private async _save(): Promise<void> {
    for (const [id, edit] of Object.entries(this._entityEdits)) {
      if (edit.yaml?.trim() && !renderCustomSlotHTML('entity.' + id, {yaml: edit.yaml}).html) {
        this._tab = 'devices';
        this._templateKey = id.split('.')[0];
        this._sampleId = id;
        this._status = `请先修正 ${id} 的 YAML`;
        return;
      }
    }
    for (const [key, code] of Object.entries(this._templateChanges)) {
      if (code.trim() && compileDeviceTemplate(code).error) {
        this._tab = 'devices';
        this._templateKey = key;
        this._status = `请先修正 ${key} 卡片模板`;
        return;
      }
    }
    this._saving = true;
    try {
      const res = await saveHdpSettings(this.hass, this.config || { type: 'custom:hass-dashboard-pro' }, {
        homeName: this._homeName,
        avatarUrl: this._avatarUrl,
        backgroundImageUrl: this._backgroundImageUrl,
        primaryColor: this._primaryColor,
        cardStyle: this._cardStyle,
        layoutDensity: this._layoutDensity,
        borderRadius: this._borderRadius,
        showWallpaper: this._showWallpaper,
        wallpaperBlur: this._wallpaperBlur,
        wallpaperScrim: this._wallpaperScrim,
        themePreset: this._themePreset,
        sectionOrder: this._sectionOrder,
        hiddenSections: this._hiddenSections,
        favoriteEntities: this._favorites,
        showTime: this._showTime,
        showWeather: this._showWeather,
        weatherAnimation: this._weatherAnimation,
        weatherScene: this._weatherScene,
        weatherLayout: this._weatherLayout,
        weatherEntity: this._weatherEntity,
        alarmEntity: this._alarmEntity,
        hiddenPersons: this._hiddenPersons,
        hiddenAreas: this._hiddenAreas,
        areaOrder: this._areaOrder,
        hideUnavailable: this._hideUnavailable,
        hiddenDeviceTypes: this._hiddenDeviceTypes,
        hiddenDomains: this._hiddenDomains,
        hiddenKeywords: this._splitKeywords(this._hiddenKeywordsText),
        visibleKeywords: this._splitKeywords(this._visibleKeywordsText),
        hideIndicatorLights: this._hideIndicatorLights,
        restrictNonAdmin: this._restrictNonAdmin,
        restrictSettings: this._restrictSettings,
        entityEdits: this._entityEdits,
        templateChanges: this._templateChanges,
        cardBackgrounds: this._cardBackgrounds,
      });
      this.dispatchEvent(new CustomEvent('hdp-theme-mode', {
        detail: { mode: this._themePreset },
        bubbles: true,
        composed: true,
      }));
      this.dispatchEvent(new CustomEvent('hdp-config-changed', {
        detail: { nextConfig: res.nextConfig, persistedToLovelace: res.persistedToLovelace },
        bubbles: true,
        composed: true,
      }));
      this._status = res.persistedToLovelace ? '已保存至 Home Assistant' : '已应用到预览';
      this._close();
    } finally {
      this._saving = false;
    }
  }

  private _renderAppearanceTab() {
    const activeBg = this._cardBackgrounds[this._selectedBgSlot] || '';
    return html`
      <div class="group">
        <div class="group-title">
          <span>一键生成主题</span>
          <div style="display:flex;gap:6px;">
            <button type="button" class="pill-btn" style="padding:4px 10px;font-size:11px;" @click=${this._randomTheme}>🎲 随机灵感</button>
            <button type="button" class="pill-btn" style="padding:4px 10px;font-size:11px;" @click=${this._extractFromWallpaper}>🎨 壁纸取色</button>
          </div>
        </div>
        <div class="mood-grid">
          ${V6_MOOD_PRESETS.map((p) => html`
            <button
              type="button"
              class="mood-card"
              data-active="${this._primaryColor.toLowerCase() === p.primary.toLowerCase() && this._cardStyle === p.cardStyle ? 'true' : 'false'}"
              @click=${() => this._applyMood(p)}
            >
              <span class="swatch-dot" style="background:${p.primary};"></span>
              <span>${p.name}</span>
            </button>
          `)}
        </div>
      </div>

      <div class="group">
        <div class="group-title">卡片皮肤与排版</div>
        <div class="chip-wrap">
          ${V6_CARD_SKINS.map((s) => html`
            <button
              type="button"
              class="pill-btn"
              data-active="${this._cardStyle === s.id ? 'true' : 'false'}"
              @click=${() => { this._cardStyle = s.id; }}
            >${s.label}</button>
          `)}
        </div>

        <div class="gen-row" style="justify-content:space-between;">
          <div class="seg">
            <button type="button" class="seg-btn" data-active="${this._themePreset === 'light' ? 'true' : 'false'}" @click=${() => { this._themePreset = 'light'; }}>浅色</button>
            <button type="button" class="seg-btn" data-active="${this._themePreset === 'dark' ? 'true' : 'false'}" @click=${() => { this._themePreset = 'dark'; }}>深色</button>
            <button type="button" class="seg-btn" data-active="${this._themePreset === 'auto' ? 'true' : 'false'}" @click=${() => { this._themePreset = 'auto'; }}>自动</button>
          </div>
          <div style="display:flex;align-items:center;gap:8px;font-size:12px;color:var(--hdp-text-secondary);">
            <span>主色</span>
            <input type="color" class="color-picker" .value=${this._primaryColor} @input=${(e: Event) => { this._primaryColor = (e.target as HTMLInputElement).value; }} />
            <span class="tabular">${this._primaryColor}</span>
          </div>
        </div>

        <div class="gen-row" style="justify-content:space-between;">
          <span style="font-size:12.5px;color:var(--hdp-text-secondary);">布局密度</span>
          <div class="seg">
            <button type="button" class="seg-btn" data-active="${this._layoutDensity === 'compact' ? 'true' : 'false'}" @click=${() => { this._layoutDensity = 'compact'; }}>紧凑</button>
            <button type="button" class="seg-btn" data-active="${this._layoutDensity === 'standard' ? 'true' : 'false'}" @click=${() => { this._layoutDensity = 'standard'; }}>标准</button>
            <button type="button" class="seg-btn" data-active="${this._layoutDensity === 'spacious' ? 'true' : 'false'}" @click=${() => { this._layoutDensity = 'spacious'; }}>宽松</button>
          </div>
        </div>

        <label class="field">
          <span>卡片圆角：${this._borderRadius}px</span>
          <input type="range" min="10" max="28" step="1" .value=${String(this._borderRadius)} @input=${(e: Event) => { this._borderRadius = Number((e.target as HTMLInputElement).value); }} />
        </label>
      </div>

      <div class="group">
        <div class="group-title">全局背景壁纸与品牌</div>
        <label class="field">
          <span>首页名称</span>
          <input class="input" type="text" .value=${this._homeName} @input=${(e: Event) => { this._homeName = (e.target as HTMLInputElement).value; }} />
        </label>
        <label class="field">
          <span>头像 URL（留空使用名称首字）</span>
          <input class="input" type="text" placeholder="/local/avatar.jpg 或 https://..." .value=${this._avatarUrl} @input=${(e: Event) => { this._avatarUrl = (e.target as HTMLInputElement).value; }} />
        </label>
        <div class="sec-row">
          <div class="sec-meta">
            <span class="sec-name">启用全局壁纸</span>
            <span class="sec-desc">关闭后使用纯净极光底色</span>
          </div>
          <button type="button" class="switch" data-on="${this._showWallpaper ? 'true' : 'false'}" @click=${() => { this._showWallpaper = !this._showWallpaper; }}></button>
        </div>
        <label class="field">
          <span>壁纸 URL</span>
          <input class="input" type="text" placeholder="/local/wallpaper.jpg 或 https://..." .value=${this._backgroundImageUrl} @input=${(e: Event) => { this._backgroundImageUrl = (e.target as HTMLInputElement).value; }} />
        </label>
        <label class="field">
          <span>壁纸模糊度：${this._wallpaperBlur}px</span>
          <input type="range" min="0" max="40" step="1" .value=${String(this._wallpaperBlur)} @input=${(e: Event) => { this._wallpaperBlur = Number((e.target as HTMLInputElement).value); }} />
        </label>
        <label class="field">
          <span>遮罩浓度：${Math.round(this._wallpaperScrim * 100)}%</span>
          <input type="range" min="25" max="92" step="1" .value=${String(Math.round(this._wallpaperScrim * 100))} @input=${(e: Event) => { this._wallpaperScrim = Number((e.target as HTMLInputElement).value) / 100; }} />
        </label>
      </div>

      <div class="group">
        <div class="group-title">单卡片专属背景</div>
        <div class="gen-row">
          <select class="select" style="flex:1 1 auto;" .value=${this._selectedBgSlot} @change=${(e: Event) => { this._selectedBgSlot = (e.target as HTMLSelectElement).value; }}>
            ${V6_CARD_BG_SLOTS.map((s) => html`<option value="${s.key}">${s.label}${this._cardBackgrounds[s.key] ? ' · 已设置' : ''}</option>`)}
          </select>
          ${activeBg ? html`<button type="button" class="pill-btn" @click=${() => this._setCardBg(this._selectedBgSlot, '')}>清除</button>` : null}
        </div>
        <input class="input" type="text" placeholder="为所选卡片设置独立背景图 URL（自动叠加暗角保证文字清晰）" .value=${activeBg} @input=${(e: Event) => this._setCardBg(this._selectedBgSlot, (e.target as HTMLInputElement).value)} />
        ${activeBg ? html`<div class="bg-preview" style="background-image:url('${activeBg}');"><span>${V6_CARD_BG_SLOTS.find((s) => s.key === this._selectedBgSlot)?.label} 背景预览</span></div>` : null}
      </div>
    `;
  }

  private _renderHomeTab() {
    const defMap = new Map(V6_HOME_SECTIONS.map((s) => [s.id, s]));
    const weatherIds = Object.keys(this.hass?.states || {}).filter((id) => id.startsWith('weather.'));
    const alarmIds = Object.keys(this.hass?.states || {}).filter((id) => id.startsWith('alarm_control_panel.') || id.startsWith('lock.'));
    const visibleFavPool = this.hass
      ? collectVisibleEntities(this.hass, getDashboardFilters(this.config || { type: 'custom:hass-dashboard-pro' }))
        .filter((e) => FAVORITE_DOMAINS.has(e.domain))
      : [];
    const q = this._favQuery.trim().toLowerCase();
    const favCandidates = visibleFavPool.filter((e) => !q || e.name.toLowerCase().includes(q) || e.entity_id.toLowerCase().includes(q));
    favCandidates.sort((a, b) => Number(this._favorites.includes(b.entity_id)) - Number(this._favorites.includes(a.entity_id)) || a.name.localeCompare(b.name));

    return html`
      <div class="group">
        <div class="group-title">首页天气与安防</div>
        <label class="field">
          <span>天气实体</span>
          <select class="select" aria-label="天气实体" @change=${(e: Event) => { this._weatherEntity = (e.target as HTMLSelectElement).value; }}>
            <option value="">自动检测</option>
            ${this._weatherEntity && !weatherIds.includes(this._weatherEntity)
              ? html`<option selected value="${this._weatherEntity}">${this._weatherEntity}（不可用）</option>` : null}
            ${weatherIds.map((id) => html`<option value="${id}" ?selected=${this._weatherEntity === id}>${this.hass?.states[id]?.attributes?.friendly_name || id}</option>`)}
          </select>
        </label>
        <label class="field">
          <span>天气布局</span>
          <select class="select" aria-label="天气布局"
            @change=${(e: Event) => { this._weatherLayout = (e.target as HTMLSelectElement).value as typeof this._weatherLayout; }}>
            <option value="card" ?selected=${this._weatherLayout === 'card'}>欢迎卡旁 · 小屏自动紧凑</option>
            <option value="compact" ?selected=${this._weatherLayout === 'compact'}>紧凑横条</option>
            <option value="floating" ?selected=${this._weatherLayout === 'floating'}>3D 卡片内悬浮 · 小屏移至上方</option>
          </select>
        </label>
        <label class="field">
          <span>显示首页时间</span>
          <button type="button" class="switch" role="switch" aria-label="显示首页时间"
            aria-checked="${this._showTime}" data-on="${this._showTime}"
            @click=${() => { this._showTime = !this._showTime; }}></button>
        </label>
        <label class="field">
          <span>显示首页天气</span>
          <button type="button" class="switch" role="switch" aria-label="显示首页天气"
            aria-checked="${this._showWeather}" data-on="${this._showWeather}"
            @click=${() => { this._showWeather = !this._showWeather; }}></button>
        </label>
        <label class="field">
          <span>天气背景动效</span>
          <button type="button" class="switch" role="switch" aria-label="天气背景动效"
            aria-checked="${this._weatherAnimation}" data-on="${this._weatherAnimation}"
            @click=${() => { this._weatherAnimation = !this._weatherAnimation; }}></button>
        </label>
        <label class="field">
          <span>天气联动 3D 光影</span>
          <button type="button" class="switch" role="switch" aria-label="天气联动 3D 光影"
            aria-checked="${this._weatherScene}" data-on="${this._weatherScene}"
            @click=${() => { this._weatherScene = !this._weatherScene; }}></button>
        </label>
        <label class="field">
          <span>安防 / 门锁实体</span>
          <select class="select" .value=${this._alarmEntity} @change=${(e: Event) => { this._alarmEntity = (e.target as HTMLSelectElement).value; }}>
            <option value="">自动检测</option>
            ${alarmIds.map((id) => html`<option value="${id}">${this.hass?.states[id]?.attributes?.friendly_name || id}</option>`)}
          </select>
        </label>
      </div>

      <div class="group">
        <div class="group-title">首页模块显隐与排序</div>
        ${this._sectionOrder.map((id, idx) => {
          const def = defMap.get(id);
          if (!def) return null;
          const enabled = !this._hiddenSections.includes(id);
          return html`
            <div class="sec-row">
              <div class="sec-meta">
                <span class="sec-name">${def.label}</span>
                <span class="sec-desc">${def.description}</span>
              </div>
              <div class="sec-actions">
                <button type="button" class="mini-btn" ?disabled=${idx === 0} @click=${() => { this._sectionOrder = this._moveItem(this._sectionOrder, idx, -1); }}>↑</button>
                <button type="button" class="mini-btn" ?disabled=${idx === this._sectionOrder.length - 1} @click=${() => { this._sectionOrder = this._moveItem(this._sectionOrder, idx, 1); }}>↓</button>
                <button type="button" class="switch" data-on="${enabled ? 'true' : 'false'}" @click=${() => { this._hiddenSections = this._toggleInList(this._hiddenSections, id); }}></button>
              </div>
            </div>
          `;
        })}
      </div>

      <div class="group">
        <div class="group-title">常用设备收藏 (${this._favorites.length})</div>
        <input type="search" class="input" placeholder="搜索灯光、开关、空调、窗帘、场景…" .value=${this._favQuery} @input=${(e: Event) => { this._favQuery = (e.target as HTMLInputElement).value; }} />
        <div class="fav-list">
          ${favCandidates.slice(0, 40).map((e) => html`
            <label class="fav-row">
              <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${e.name}</span>
              <input type="checkbox" .checked=${this._favorites.includes(e.entity_id)} @change=${() => { this._favorites = this._toggleInList(this._favorites, e.entity_id); }} />
            </label>
          `)}
        </div>
      </div>
    `;
  }

  private _renderAreasTab() {
    const personIds = Object.keys(this.hass?.states || {}).filter((id) => id.startsWith('person.'));
    return html`
      <div class="group">
        <div class="sec-row">
          <div class="sec-meta">
            <span class="sec-name">隐藏离线 / 不可用实体</span>
            <span class="sec-desc">过滤状态为 不可用 / 未知 的实体</span>
          </div>
          <button type="button" class="switch" data-on="${this._hideUnavailable ? 'true' : 'false'}" @click=${() => { this._hideUnavailable = !this._hideUnavailable; }}></button>
        </div>
      </div>

      <div class="group">
        <div class="group-title">区域排序与显隐 (${this._areaOrder.length})</div>
        ${this._areaOrder.map((areaId, idx) => {
          const area = this.hass?.areas?.[areaId];
          const enabled = !this._hiddenAreas.includes(areaId);
          return html`
            <div class="sec-row">
              <div class="sec-meta">
                <span class="sec-name">${area?.name || areaId}</span>
                <span class="sec-desc">${areaId}</span>
              </div>
              <div class="sec-actions">
                <button type="button" class="mini-btn" ?disabled=${idx === 0} @click=${() => { this._areaOrder = this._moveItem(this._areaOrder, idx, -1); }}>↑</button>
                <button type="button" class="mini-btn" ?disabled=${idx === this._areaOrder.length - 1} @click=${() => { this._areaOrder = this._moveItem(this._areaOrder, idx, 1); }}>↓</button>
                <button type="button" class="switch" data-on="${enabled ? 'true' : 'false'}" @click=${() => { this._hiddenAreas = this._toggleInList(this._hiddenAreas, areaId); }}></button>
              </div>
            </div>
          `;
        })}
      </div>

      <div class="group">
        <div class="group-title">家庭成员显示 (${personIds.length})</div>
        ${personIds.length
          ? personIds.map((pid) => {
              const st = this.hass!.states[pid];
              const visible = !this._hiddenPersons.includes(pid);
              return html`
                <div class="sec-row">
                  <div class="sec-meta">
                    <span class="sec-name">${st.attributes?.friendly_name || pid}</span>
                    <span class="sec-desc">${pid} · ${st.state === 'home' ? '在家' : st.state === 'not_home' ? '离开' : st.state}</span>
                  </div>
                  <button type="button" class="switch" data-on="${visible ? 'true' : 'false'}" @click=${() => { this._hiddenPersons = this._toggleInList(this._hiddenPersons, pid); }}></button>
                </div>
              `;
            })
          : html`<div class="sec-desc">未检测到 person.* 实体</div>`}
      </div>
    `;
  }

  private _renderEntityEditor(id: string) {
    const state = this.hass?.states[id];
    if (!state || !this.hass) return null;
    const key = 'entity.' + id;
    const edits = this._entityEdits[id] || {};
    const slot = { ...this.config?.hdp_config?.cards?.slots?.[key], ...edits };
    const update = (fields: EntityEdit) => {
      this._entityEdits = { ...this._entityEdits, [id]: { ...edits, ...fields } };
      this._status = '';
    };
    const yaml = typeof slot.yaml === 'string' ? slot.yaml : '';
    const preview = yaml.trim() && state.attributes.mode !== 'password'
      ? renderCustomSlotHTML(key, {yaml}, {
          entity:id, name:String(state.attributes.friendly_name || id), state:state.state,
          domain:id.split('.')[0], area:this.hass.areas[resolveEntityAreaId(this.hass, id) || '']?.name,
        }) : null;
    return html`<details>
      <summary>仅设置当前设备 · ${id}</summary>
      <div class="group">
        <label class="sec-row">
          <span>显示此设备卡片</span>
          <input type="checkbox" .checked=${slot.enabled !== false}
            @change=${(e: Event) => update({enabled:(e.target as HTMLInputElement).checked})} />
        </label>
        <label class="field">同类设备排序（数字越小越靠前）
          <input class="input" type="number" placeholder="默认" .value=${String(slot.order ?? '')}
            @input=${(e:Event) => update({order:(e.target as HTMLInputElement).value === '' ? null : (e.target as HTMLInputElement).valueAsNumber})} />
        </label>
        <label class="field">单台设备 YAML
          <textarea class="textarea" rows="5" spellcheck="false" placeholder="type: custom:html-pro-card"
            .value=${yaml} @input=${(e:Event) => update({yaml:(e.target as HTMLTextAreaElement).value})}></textarea>
        </label>
        <span class="sec-desc">可用 $entity$、$name$、$area$、$state$。填写后替换整张卡片，清空后恢复默认渲染。</span>
        ${preview?.error ? html`<span role="alert">${preview.error}</span>` : null}
        ${preview?.html ? html`<div inert><hdp-ai-card .hass=${this.hass} .htmlContent=${preview.html}></hdp-ai-card></div>` : null}
      </div>
    </details>`;
  }

  private _renderDeviceTemplates(types: Map<string, string[]>) {
    const saved = this.config?.hdp_config?.devices?.card_templates || {};
    const drafts = { ...saved, ...this._templateChanges };
    for (const key of Object.keys(drafts)) if (!types.has(key)) types.set(key, []);
    const key = this._templateKey;
    const ids = types.get(key) || [];
    const sample = ids.includes(this._sampleId) ? this._sampleId : ids[0];
    const states = this.hass?.states || {};
    const code = typeof drafts[key] === 'string' ? drafts[key] : '';
    const domain = key.split('.')[0];
    const preview = code.trim() || (domain !== key ? drafts[domain] : '');
    const error = code.trim() ? compileDeviceTemplate(code).error : '';
    const setCode = (value: string) => {
      this._templateChanges = { ...this._templateChanges, [key]: value };
      this._status = '';
    };
    const prompt = key ? devicePrompt(key, states[sample]?.attributes || {}) : '';
    return html`
      <div class="group">
        <div class="group-title">设备卡片模板</div>
        <span class="sec-desc">同类设备在所有区域、设备页、常用设备和快捷抽屉中共享设计。子类型优先，原有控制按钮保留。</span>
        <select class="select" aria-label="卡片设备类型" @change=${(e: Event) => {
          this._templateKey = (e.target as HTMLSelectElement).value;
          this._sampleId = '';
          this._status = '';
        }}>
          <option value="" .selected=${!key}>选择要自定义的设备类型</option>
          ${[...types.keys()].sort().map(type => {
            const domain = type.split('.')[0];
            return html`<option value=${type} .selected=${type === key}>
              ${getDomainLabel(domain, domain)} · ${type} (${types.get(type)?.length})${type in this._templateChanges ? ' · 待保存' : drafts[type] ? ' · 已定制' : ''}
            </option>`;
          })}
        </select>
        ${key ? html`
          ${sample ? html`
            <select class="select" aria-label="预览设备" @change=${(e: Event) => { this._sampleId = (e.target as HTMLSelectElement).value; }}>
              ${ids.map(id => html`<option value=${id} .selected=${id === sample}>${states[id]?.attributes?.friendly_name || id} · ${id}</option>`)}
            </select>
            <div inert>
              <hdp-entity-tile .hass=${this.hass} .entityId=${sample}
                .templates=${{ [domain]: preview }}></hdp-entity-tile>
            </div>
          ` : html`<span class="sec-desc">暂无可预览设备，可编辑或恢复模板。</span>`}
          <div class="chip-wrap">
            <button type="button" class="pill-btn" ?disabled=${!!code.trim()} @click=${() => setCode(DEVICE_EXAMPLE)}>使用示例</button>
            <button type="button" class="pill-btn" @click=${async () => {
              try {
                await navigator.clipboard.writeText(prompt);
                this._status = '已复制提示词，请将 AI 返回的 HTML 粘贴到模板中';
              } catch {
                this._status = '请展开提示词并手动复制';
              }
            }}>复制 AI 提示词</button>
            <button type="button" class="pill-btn" ?disabled=${!code} @click=${() => setCode('')}>恢复默认</button>
          </div>
          <details>
            <summary class="sec-desc">查看提示词和可用变量</summary>
            <textarea class="textarea" aria-label="设备卡片提示词" rows="6" readonly .value=${prompt}></textarea>
          </details>
          <textarea class="textarea" aria-label="设备卡片模板" rows="6" spellcheck="false"
            placeholder="粘贴 AI 生成的 HTML，例如 <b>{{name}}</b> {{state}}"
            .value=${code} @input=${(e: Event) => setCode((e.target as HTMLTextAreaElement).value)}></textarea>
          <span class="sec-desc" role="status">${error || '预览不可操作。清空后保存将恢复上级模板或系统默认卡片。'}</span>
          ${sample ? this._renderEntityEditor(sample) : null}
        ` : null}
      </div>
    `;
  }

  private _renderDevicesTab() {
    const types = new Map<string, string[]>();
    for (const [eid, state] of Object.entries(this.hass?.states || {})) {
      const domain = eid.split('.')[0];
      const subtype = deviceTypeKey(domain, state.attributes?.device_class);
      for (const type of subtype === domain ? [domain] : [domain, subtype]) {
        if (!types.has(type)) types.set(type, []);
        types.get(type)!.push(eid);
      }
    }
    const subtypes = [...new Set([...types.keys()].filter(k => k.includes('.')).concat(this._hiddenDeviceTypes))];
    const domains = [...types].filter(([type]) => !type.includes('.'))
      .map(([type, ids]) => [type, ids.length] as const).sort((a, b) => b[1] - a[1]);

    return html`
      ${this._renderDeviceTemplates(types)}
      <div class="group">
        <div class="sec-row">
          <div class="sec-meta">
            <span class="sec-name">隐藏指示灯与屏幕背光</span>
            <span class="sec-desc">从首页「灯光」徽章、快速控制抽屉与 3D 灯光统计中过滤插座/网关指示灯及屏幕背光</span>
          </div>
          <button
            type="button"
            class="switch"
            data-testid="toggle-indicator-lights"
            data-on="${this._hideIndicatorLights ? 'true' : 'false'}"
            @click=${() => { this._hideIndicatorLights = !this._hideIndicatorLights; }}
          ></button>
        </div>
      </div>

      <div class="group">
        <div class="group-title">隐藏实体域（点击切换隐藏）</div>
        <div class="chip-wrap">
          ${domains.map(([domain, count]) => {
            const hidden = this._hiddenDomains.includes(domain);
            return html`
              <button
                type="button"
                class="pill-btn tabular"
                title="${domain}"
                data-active="${hidden ? 'true' : 'false'}"
                @click=${() => { this._hiddenDomains = this._toggleInList(this._hiddenDomains, domain); }}
              >${hidden ? '已隐藏 · ' : ''}${getDomainLabel(domain, domain)} (${count})</button>
            `;
          })}
        </div>
      </div>

      ${subtypes.length ? html`<div class="group">
        <div class="group-title">隐藏设备子类型</div>
        <div class="chip-wrap">${subtypes.sort().map(type => html`
          <button class="pill-btn" type="button" data-active=${this._hiddenDeviceTypes.includes(type)}
            aria-pressed=${this._hiddenDeviceTypes.includes(type)}
            @click=${() => { this._hiddenDeviceTypes = this._toggleInList(this._hiddenDeviceTypes, type); }}>
            ${this._hiddenDeviceTypes.includes(type) ? '已隐藏 · ' : ''}${type}
          </button>`)}</div>
      </div>` : null}

      <div class="group">
        <div class="group-title">关键词过滤（逗号分隔）</div>
        <label class="field">
          <span>隐藏包含以下关键词的实体</span>
          <input class="input" type="text" placeholder="例如：指示灯, led, debug" .value=${this._hiddenKeywordsText} @input=${(e: Event) => { this._hiddenKeywordsText = (e.target as HTMLInputElement).value; }} />
        </label>
        <label class="field">
          <span>仅显示包含以下关键词的实体（留空不限制）</span>
          <input class="input" type="text" placeholder="例如：客厅, 主卧, 空调" .value=${this._visibleKeywordsText} @input=${(e: Event) => { this._visibleKeywordsText = (e.target as HTMLInputElement).value; }} />
        </label>
      </div>
    `;
  }

  private _renderAdvancedTab() {
    return html`
      <div class="group">
        <div class="group-title">权限控制</div>
        <div class="sec-row">
          <div class="sec-meta">
            <span class="sec-name">限制非管理员编辑</span>
            <span class="sec-desc">禁止普通成员修改仪表盘布局与卡片</span>
          </div>
          <button type="button" class="switch" data-on="${this._restrictNonAdmin ? 'true' : 'false'}" @click=${() => { this._restrictNonAdmin = !this._restrictNonAdmin; }}></button>
        </div>
        <div class="sec-row">
          <div class="sec-meta">
            <span class="sec-name">对非管理员隐藏设置入口</span>
            <span class="sec-desc">仅管理员可见并打开设置抽屉</span>
          </div>
          <button type="button" class="switch" data-on="${this._restrictSettings ? 'true' : 'false'}" @click=${() => { this._restrictSettings = !this._restrictSettings; }}></button>
        </div>
      </div>

      <div class="group">
        <div class="group-title">HDP1 分享码（跨家庭迁移）</div>
        <textarea
          class="textarea"
          rows="4"
          style="font-family:ui-monospace,Consolas,monospace;font-size:11.5px;"
          placeholder="粘贴 HDP1. 开头的分享码，或点击下方导出当前配置…"
          .value=${this._shareInput}
          @input=${(e: Event) => { this._shareInput = (e.target as HTMLTextAreaElement).value; }}
        ></textarea>
        <div class="gen-row">
          <button type="button" class="btn" @click=${this._exportShareCode}>导出分享码</button>
          <button type="button" class="btn" @click=${this._applyShareCode}>导入并匹配实体</button>
        </div>
      </div>

      <div class="group">
        <div class="group-title">重置与关于</div>
        <div class="sec-row">
          <div class="sec-meta">
            <span class="sec-name">恢复默认外观与布局</span>
            <span class="sec-desc">会保留你的 AI 自定义设备卡片</span>
          </div>
          <button type="button" class="btn btn-danger" style="padding:7px 12px;font-size:12px;" @click=${this._resetVisualAndLayout}>
            ${this._confirmReset ? '确认重置' : '重置设置'}
          </button>
        </div>
        <div class="sec-desc" style="padding:4px 2px;">Hass Dashboard Pro v${VERSION} · 双引擎原生组件 + AI 卡片工作台</div>
      </div>
    `;
  }

  override render() {
    if (!this.open || !shouldShowSettings(this.hass, this.config)) return null;
    const tabs: Array<{ id: SettingsTab; label: string }> = [
      { id: 'appearance', label: '外观与主题' },
      { id: 'home', label: '首页与收藏' },
      { id: 'areas', label: '区域与人员' },
      { id: 'devices', label: '设备与卡片' },
      { id: 'advanced', label: '高级与迁移' },
    ];

    return html`
      <div class="mask" @click=${(ev: Event) => { if (ev.target === ev.currentTarget) this._close(); }}>
        <section class="sheet" role="dialog" aria-modal="true" aria-label="仪表盘设置">
          <header class="head">
            <div>
              <h2 class="title">仪表盘设置</h2>
              <div class="sub">主题与背景、首页布局、区域、设备卡片与过滤</div>
            </div>
            <button type="button" class="close-btn" aria-label="关闭" @click=${this._close}>×</button>
          </header>

          <nav class="tabs" role="tablist">
            ${tabs.map((t) => html`
              <button
                type="button"
                class="tab-btn"
                data-tab="${t.id}"
                data-active="${this._tab === t.id ? 'true' : 'false'}"
                @click=${() => { this._tab = t.id; }}
              >${t.label}</button>
            `)}
          </nav>

          <div class="scroll">
            ${this._tab === 'appearance' ? this._renderAppearanceTab() : null}
            ${this._tab === 'home' ? this._renderHomeTab() : null}
            ${this._tab === 'areas' ? this._renderAreasTab() : null}
            ${this._tab === 'devices' ? this._renderDevicesTab() : null}
            ${this._tab === 'advanced' ? this._renderAdvancedTab() : null}
          </div>

          <footer class="foot">
            <span class="status">${this._status}</span>
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn" @click=${this._close}>取消</button>
              <button type="button" class="btn btn-primary" ?disabled=${this._saving} @click=${this._save}>保存并应用</button>
            </div>
          </footer>
        </section>
      </div>
    `;
  }
}

if (!customElements.get('hdp-settings-sheet')) {
  customElements.define('hdp-settings-sheet', HdpSettingsSheet);
}
