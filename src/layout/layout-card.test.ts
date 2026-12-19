import { describe, expect, it } from 'vitest';
import type { Hass, StrategyConfig } from '../types';
import { buildLayoutCard } from './layout-card';
import { buildAreaHTML } from '../templates/area-view';
import { buildDevicesHTML } from '../templates/devices-view';

const hass: Hass = {
  states: {},
  areas: {},
  devices: {},
  floors: {},
  entities: {},
};

describe('layout card', () => {
  it('uses the persisted dashboard name for the sidebar title', () => {
    const config: StrategyConfig = {
      type: 'custom:hass-dashboard-pro',
      title: 'Fallback',
      hdp_config: {
        dashboard: { name: 'My <Home>', icon: 'mdi:home' },
      } as any,
    };

    const card = buildLayoutCard({
      hass,
      config,
      homeHTML: '',
      areaSections: [],
      devicesHTML: '',
      settingsHTML: '',
      areaSummaries: [],
      blueprintPages: [],
    });

    expect(card.content).toContain('<div class="sb-title">My &lt;Home&gt;</div>');
    expect(card.content).not.toContain('<div class="sb-title">Fallback</div>');
  });

  it('shows settings in mobile navigation when allowed', () => {
    const config: StrategyConfig = { type: 'custom:hass-dashboard-pro' };

    const card = buildLayoutCard({
      hass,
      config,
      homeHTML: '',
      areaSections: [],
      devicesHTML: '',
      settingsHTML: '',
      areaSummaries: [],
      blueprintPages: [],
    });

    expect(card.content).toContain('data-view="settings" data-action="show-view"');
    expect(card.content).toContain('<span>设置</span>');
    expect(card.content).toContain('id="bp-import-modal"');
    expect(card.content).toContain('window.hdpBlueprintSave');
    expect(card.content).toContain('window.hdpShowImportModal');
  });

  it('hides settings in mobile navigation when restricted', () => {
    const config: StrategyConfig = {
      type: 'custom:hass-dashboard-pro',
      hdp_config: {
        permissions: { restrict_settings: true },
      } as any,
    };

    const card = buildLayoutCard({
      hass,
      config,
      homeHTML: '',
      areaSections: [],
      devicesHTML: '',
      settingsHTML: 'SECRET_SETTINGS_HTML',
      settingsJS: 'SECRET_SETTINGS_JS',
      areaSummaries: [],
      blueprintPages: [],
    });

    expect(card.content).not.toContain('data-view="settings" data-action="show-view"');
    expect(card.content).not.toContain('<div class="hdp-view" data-view="settings"');
    expect(card.content).not.toContain('SECRET_SETTINGS_HTML');
    expect(card.content).not.toContain('SECRET_SETTINGS_JS');
    expect(card.content).not.toContain('id="bp-import-modal"');
    expect(card.content).not.toContain('window.hdpBlueprintSave');
    expect(card.content).not.toContain('window.hdpShowImportModal');
    expect(card.content).not.toContain('window.hdpOpenStudio');
    expect(card.content).not.toContain('id="hdp-studio-overlay"');
  });

  it('uses safe view arguments for area navigation', () => {
    const areaId = "kitchen'bad";
    const card = buildLayoutCard({
      hass: {
        ...hass,
        areas: {
          [areaId]: { area_id: areaId, name: 'Kitchen', picture: null },
        },
      },
      config: { type: 'custom:hass-dashboard-pro' },
      homeHTML: '',
      areaSections: [{ area_id: areaId, area_name: 'Kitchen', html: '' }],
      devicesHTML: '',
      settingsHTML: '',
      areaSummaries: [{
        area_id: areaId,
        area_name: 'Kitchen',
        icon: 'mdi:home-outline',
        entity_count: 0,
        active_count: 0,
        temp: null,
        humidity: null,
        domain_counts: {},
      }],
      blueprintPages: [],
    });

    expect(card.content).toContain('data-area="kitchen&#39;bad" data-view="kitchen&#39;bad" data-action="show-view"');
    expect(card.content).not.toContain("hdpShowView('kitchen'bad')");
    expect(card.content).toContain('function findView(viewRoot, viewId)');
    expect(card.content).toContain('hdpShowView(initialView, true, root);');
    expect(card.content).toContain('window.hdpShowView = function(viewId, skipHistory, preferredRoot)');
  });

  it('uses one editable home grid and ignores legacy layout presets', () => {
    const card = buildLayoutCard({
      hass,
      config: {
        type: 'custom:hass-dashboard-pro',
        hdp_config: {
          home: { layout_preset: 'l_shape' },
        } as any,
      },
      homeHTML: '',
      areaSections: [],
      devicesHTML: '',
      settingsHTML: '',
      areaSummaries: [],
      blueprintPages: [],
    });

    expect(card.content).toContain('<div class="hdp-home-content" data-hdp-layout-mode="grid">');
    expect(card.content).not.toContain('hdp-home-content--l_shape');
    expect(card.content).not.toContain('data-layout-preset');
  });

  it('renders persisted freeform canvas heights before runtime initialization', () => {
    const card = buildLayoutCard({
      hass,
      config: {
        type: 'custom:hass-dashboard-pro',
        hdp_config: {
          cards: {
            layout: { mode: 'freeform' },
            slots: {
              'home.welcome': {
                freeform: {
                  desktop: { x: 20, y: 40, width: 500, height: 240 },
                  tablet: { x: 10, y: 300, width: 420, height: 180 },
                },
              },
            },
          },
        } as any,
      },
      homeHTML: '',
      areaSections: [],
      devicesHTML: '',
      settingsHTML: '',
      areaSummaries: [],
      blueprintPages: [],
    });

    expect(card.content).toContain('data-hdp-layout-mode="freeform"');
    expect(card.content).toContain('--hdp-freeform-canvas-height:320px');
    expect(card.content).toContain('--hdp-freeform-tablet-canvas-height:492px');
  });

  it('exports dashboard filters for runtime popups', () => {
    const card = buildLayoutCard({
      hass,
      config: {
        type: 'custom:hass-dashboard-pro',
        hdp_config: {
          areas: { hidden_areas: ['garage'], hide_unavailable: true },
          devices: {
            hidden_domains: ['camera'],
            hidden_device_types: ['sensor.power'],
            hidden_keywords: ['guest'],
            visible_keywords: ['main'],
          },
        } as any,
      },
      homeHTML: '',
      areaSections: [],
      devicesHTML: '',
      settingsHTML: '',
      areaSummaries: [],
      blueprintPages: [],
    });

    expect(card.content).toContain('data-dashboard-filters="');
    expect(card.content).toContain('&quot;hiddenAreas&quot;:[&quot;garage&quot;]');
    expect(card.content).toContain('&quot;hiddenDomains&quot;:[&quot;camera&quot;]');
    expect(card.content).toContain('&quot;hideUnavailable&quot;:true');
    expect(card.content).toContain('&quot;hiddenDeviceTypes&quot;:[&quot;sensor.power&quot;]');
    expect(card.content).toContain('&quot;hiddenKeywords&quot;:[&quot;guest&quot;]');
    expect(card.content).toContain('&quot;visibleKeywords&quot;:[&quot;main&quot;]');
  });

  it('uses the configurable sidebar avatar to toggle dashboard fullscreen', () => {
    const card = buildLayoutCard({
      hass: {
        ...hass,
        user: { name: 'Alice Admin', is_admin: true },
      },
      config: {
        type: 'custom:hass-dashboard-pro',
        hdp_config: {
          dashboard: { name: 'Home', icon: 'mdi:home', avatar_url: '/local/avatar.png' },
        } as any,
      },
      homeHTML: '',
      areaSections: [],
      devicesHTML: '',
      settingsHTML: '',
      areaSummaries: [],
      blueprintPages: [],
    });

    expect(card.content).toContain('class="sb-profile-btn"');
    expect(card.content).toContain('src="/local/avatar.png"');
    expect(card.content).toContain('data-action="toggle-dashboard-fullscreen"');
    expect(card.content).not.toContain('onclick="hdpToggleDashboardFullscreen()"');
    expect(card.content).toContain("action === 'toggle-dashboard-fullscreen'");
    expect(card.content).toContain('window.hdpToggleDashboardFullscreen = function()');
    expect(card.content).toContain('.hdp-root--fullscreen');
    expect(card.content).toContain("document.fullscreenElement === root || hdpBrowserFullscreenFailed ? '再次点击退出全屏' : '再次点击浏览器全屏'");
    expect(card.content).toContain('hdpBrowserFullscreenFailed = true');
    expect(card.content).toContain('root.requestFullscreen');
    expect(card.content).toContain('document.exitFullscreen');
    expect(card.content).not.toContain('id="hdp-avatar-overlay"');
    expect(card.content).not.toContain('hdpOpenAvatarOverlay');
    expect(card.content).toContain('Alice Admin');
  });

  it('renders an external image URL with a double slash for avatar and dashboard background', () => {
    const imageUrl = 'https://haowallpaper.com/link//common/file/previewFileImg/19285714629383040';
    const card = buildLayoutCard({
      hass: {
        ...hass,
        user: { name: 'Alice Admin', is_admin: true },
      },
      config: {
        type: 'custom:hass-dashboard-pro',
        hdp_config: {
          dashboard: {
            name: 'Home',
            icon: 'mdi:home',
            avatar_url: imageUrl,
            background_image_url: imageUrl,
          },
        } as any,
      },
      homeHTML: '',
      areaSections: [],
      devicesHTML: '',
      settingsHTML: '',
      areaSummaries: [],
      blueprintPages: [],
    });

    expect(card.content).toContain(`src="${imageUrl}"`);
    expect(card.content).toContain(`--hdp-dashboard-bg-image: url(${imageUrl})`);
    expect(card.content).toContain('hdp-root hdp-root--image-bg');
  });

  it('falls back to user initials and rejects unsafe avatar URLs', () => {
    const card = buildLayoutCard({
      hass: {
        ...hass,
        user: { name: 'Bob Builder', is_admin: true },
      },
      config: {
        type: 'custom:hass-dashboard-pro',
        hdp_config: {
          dashboard: { name: 'Home', icon: 'mdi:home', avatar_url: 'javascript:alert(1)' },
        } as any,
      },
      homeHTML: '',
      areaSections: [],
      devicesHTML: '',
      settingsHTML: '',
      areaSummaries: [],
      blueprintPages: [],
    });

    expect(card.content).toContain('<span class="sb-avatar" data-avatar-fallback="BB">BB</span>');
    expect(card.content).not.toContain('javascript:alert');
  });

  it('renders dashboard background and home card edit controls when settings are allowed', () => {
    const card = buildLayoutCard({
      hass: {
        ...hass,
        user: { name: 'Alice Admin', is_admin: true },
      },
      config: {
        type: 'custom:hass-dashboard-pro',
        hdp_config: {
          dashboard: { name: 'Home', icon: 'mdi:home', background_image_url: '/local/dashboard.jpg' },
        } as any,
      },
      homeHTML: '<div data-card-slot="home.summary"></div>',
      areaSections: [],
      devicesHTML: '',
      settingsHTML: '',
      areaSummaries: [],
      blueprintPages: [],
    });

    expect(card.content).toContain('hdp-root hdp-root--image-bg');
    expect(card.content).toContain('--hdp-dashboard-bg-image: url(/local/dashboard.jpg)');
    expect(card.content).toContain('class="hdp-home-edit-bar hdp-card-edit-bar"');
    expect(card.content).toContain('data-action="enter-card-edit"');
    expect(card.content).toContain('data-action="add-card"');
    expect(card.content).toContain('data-action="manage-hidden-cards"');
    expect(card.content).toContain('data-action="toggle-card-snap"');
    expect(card.content).toContain('data-action="toggle-card-collision-push"');
    expect(card.content).toContain('data-action="align-card-grid"');
    expect(card.content).toContain('data-action="auto-arrange-cards"');
    expect(card.content).toContain('data-action="undo-card-layout"');
    expect(card.content).toContain('data-action="redo-card-layout"');
    expect(card.content).toContain('aria-keyshortcuts="Control+Z Meta+Z"');
    expect(card.content).toContain('data-card-layout-input="snap-distance"');
    expect(card.content).toContain('data-card-geometry-editor');
    expect(card.content).toContain('data-card-geometry-field="x"');
    expect(card.content).toContain('data-card-geometry-field="height"');
    expect(card.content).toContain('data-action="save-card-edits"');
    expect(card.content).toContain('data-action="cancel-card-edits"');
    expect(card.content).toContain('class="hdp-card-layout-status" aria-live="polite"');
    expect(card.content).not.toContain('onclick="hdpToggleCardEditMode(true)"');
    expect(card.content).not.toContain('onclick="hdpOpenHiddenCardSlots()"');
    expect(card.content).not.toContain('onclick="hdpSaveCardEdits()"');
    expect(card.content).not.toContain('onclick="hdpCancelCardEdits()"');
    expect(card.content).toContain('编辑首页</button>');
    expect(card.content).toContain('保存并应用</button>');
    expect(card.content).not.toContain('淇濆瓨骞跺簲鐢?/button>');
    expect(card.content).toContain('window.hdpToggleCardEditMode = function');
    expect(card.content).toContain('window.hdpOpenHiddenCardSlots = function');
    expect(card.content).toContain('window.hdpOpenAddCard = function');
    expect(card.content).toContain('function hdpApplyCardSlotImageThemes');
  });

  it('does not render card edit controls when settings are restricted', () => {
    const card = buildLayoutCard({
      hass,
      config: {
        type: 'custom:hass-dashboard-pro',
        hdp_config: {
          permissions: { restrict_settings: true },
        } as any,
      },
      homeHTML: '',
      areaSections: [],
      devicesHTML: '',
      settingsHTML: '',
      areaSummaries: [],
      blueprintPages: [],
    });

    expect(card.content).not.toContain('class="hdp-home-edit-bar"');
    expect(card.content).not.toContain('window.hdpToggleCardEditMode = function');
    expect(card.content).toContain('window.hdpRefreshFreeformHome = hdpScaleReadOnlyFreeform');
  });

  it('allows admins to access settings even when restrict_settings is enabled and emits blueprint runtime for non-admins', () => {
    const adminCard = buildLayoutCard({
      hass: { ...hass, user: { name: 'Admin', is_admin: true } },
      config: {
        type: 'custom:hass-dashboard-pro',
        hdp_config: { permissions: { restrict_settings: true } } as any,
      },
      homeHTML: '',
      areaSections: [],
      devicesHTML: '',
      settingsHTML: '<div>Settings</div>',
      areaSummaries: [],
      blueprintPages: [],
    });
    expect(adminCard.content).toContain('window.hdpToggleCardEditMode = function');
    expect(adminCard.content).toContain('data-view="settings"');

    const nonAdminWithBp = buildLayoutCard({
      hass: { ...hass, user: { name: 'Guest', is_admin: false } },
      config: {
        type: 'custom:hass-dashboard-pro',
        hdp_config: { permissions: { restrict_settings: true } } as any,
      },
      homeHTML: '',
      areaSections: [],
      devicesHTML: '',
      settingsHTML: '',
      areaSummaries: [],
      blueprintPages: [{
        id: 'bp_native',
        name: 'Native Page',
        icon: 'mdi:puzzle',
        blueprint_yaml: 'meta:\n  name: Native Page',
        inputs: {},
        card: { type: 'entities', entities: ['light.living'] },
      }],
    });
    expect(nonAdminWithBp.content).not.toContain('window.hdpToggleCardEditMode = function');
    expect(nonAdminWithBp.content).toContain('window.hdpMountNativeBlueprintCards = function');
  });

  it('lifts and deduplicates shared domain/entity/area CSS once across all rooms and devices', () => {
    const richHass: Hass = {
      states: {
        'light.living': { entity_id: 'light.living', state: 'on', attributes: { friendly_name: 'Living Light', brightness: 180 }, last_changed: '', last_updated: '' },
        'sensor.living_temp': { entity_id: 'sensor.living_temp', state: '22', attributes: { friendly_name: 'Living Temp', device_class: 'temperature', unit_of_measurement: '°C' }, last_changed: '', last_updated: '' },
        'light.bedroom': { entity_id: 'light.bedroom', state: 'off', attributes: { friendly_name: 'Bedroom Light', brightness: 120 }, last_changed: '', last_updated: '' },
        'switch.bedroom_fan': { entity_id: 'switch.bedroom_fan', state: 'on', attributes: { friendly_name: 'Bedroom Fan' }, last_changed: '', last_updated: '' },
        'climate.study': { entity_id: 'climate.study', state: 'cool', attributes: { friendly_name: 'Study AC', temperature: 24, current_temperature: 25, hvac_modes: ['off', 'cool'] }, last_changed: '', last_updated: '' },
        'cover.study': { entity_id: 'cover.study', state: 'open', attributes: { friendly_name: 'Study Blind', current_position: 80 }, last_changed: '', last_updated: '' },
      },
      areas: {
        living: { area_id: 'living', name: '客厅', picture: null },
        bedroom: { area_id: 'bedroom', name: '卧室', picture: null },
        study: { area_id: 'study', name: '书房', picture: null },
      },
      devices: {},
      floors: {},
      entities: {},
    };
    const livingEntities = [
      { entity_id: 'light.living', name: 'Living Light', domain: 'light', icon: null, state: 'on', unit: null, area_name: '客厅' },
      { entity_id: 'sensor.living_temp', name: 'Living Temp', domain: 'sensor', icon: null, state: '22', unit: '°C', area_name: '客厅' },
    ];
    const bedroomEntities = [
      { entity_id: 'light.bedroom', name: 'Bedroom Light', domain: 'light', icon: null, state: 'off', unit: null, area_name: '卧室' },
      { entity_id: 'switch.bedroom_fan', name: 'Bedroom Fan', domain: 'switch', icon: null, state: 'on', unit: null, area_name: '卧室' },
    ];
    const studyEntities = [
      { entity_id: 'climate.study', name: 'Study AC', domain: 'climate', icon: null, state: 'cool', unit: null, area_name: '书房' },
      { entity_id: 'cover.study', name: 'Study Blind', domain: 'cover', icon: null, state: 'open', unit: null, area_name: '书房' },
    ];
    const config: StrategyConfig = { type: 'custom:hass-dashboard-pro' };
    const card = buildLayoutCard({
      hass: richHass,
      config,
      homeHTML: '',
      areaSections: [
        { area_id: 'living', area_name: '客厅', html: buildAreaHTML('客厅', livingEntities, richHass, undefined, 'living', config) },
        { area_id: 'bedroom', area_name: '卧室', html: buildAreaHTML('卧室', bedroomEntities, richHass, undefined, 'bedroom', config) },
        { area_id: 'study', area_name: '书房', html: buildAreaHTML('书房', studyEntities, richHass, undefined, 'study', config) },
      ],
      devicesHTML: buildDevicesHTML(richHass, config),
      settingsHTML: '',
      areaSummaries: [],
      blueprintPages: [],
    });

    const content = card.content as string;
    expect(content.match(/^\s*\.dc-control-card\s*\{/gm)?.length).toBe(1);
    expect(content.match(/^\s*\.ec\s*\{/gm)?.length).toBe(1);
    expect(content.match(/^\s*\.ds-section\s*\{/gm)?.length).toBe(1);
    // Only the design-token <style> and the single top-level shell <style> remain across home/areas/devices
    const mainBody = content.slice(content.indexOf('<main class="hdp-main">'), content.indexOf('</main>'));
    expect(mainBody).not.toContain('<style');
  });

  it('renders persisted per-area freeform canvas attributes, snap guides, and freeform edit controls', () => {
    const areaConfig: StrategyConfig = {
      type: 'custom:hass-dashboard-pro',
      hdp_config: {
        cards: {
          layout: {
            mode: 'grid',
            views: {
              living: { mode: 'freeform', canvas_width: 1180, tablet_canvas_width: 740 },
            },
          },
          slots: {
            'area.living.header': {
              freeform: { desktop: { x: 0, y: 0, width: 520, height: 180 } },
            },
            'area.living.domain.light': {
              freeform: { desktop: { x: 0, y: 200, width: 520, height: 300 } },
            },
          },
        },
      } as any,
    };
    const card = buildLayoutCard({
      hass,
      config: areaConfig,
      homeHTML: '',
      areaSections: [
        { area_id: 'living', area_name: '客厅', html: '<div class="hdp-bento"></div>' },
      ],
      devicesHTML: '',
      settingsHTML: '',
      areaSummaries: [],
      blueprintPages: [],
    });

    const content = card.content as string;
    expect(content).toContain('data-hdp-layout-mode="freeform" data-hdp-canvas="living" data-hdp-authored-width="1180" data-hdp-authored-tablet-width="740" style="--hdp-freeform-canvas-height:512px;');
    expect(content).toContain('<div class="hdp-snap-guide hdp-snap-guide--x"');
  });
});
