import { expect, test, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { HassDashboardProViewStrategy } from '../src/strategies/view-strategy';
import type { Hass, StrategyConfig } from '../src/types';

function createMockHass(): Hass {
  return {
    states: {
      'person.alice': {
        entity_id: 'person.alice',
        state: 'home',
        attributes: { friendly_name: 'Alice' },
        last_changed: '',
        last_updated: '',
      },
      'light.living': {
        entity_id: 'light.living',
        state: 'on',
        attributes: { friendly_name: '客厅主灯', brightness: 204, color_temp_kelvin: 3200, supported_color_modes: ['color_temp'] },
        last_changed: '',
        last_updated: '',
      },
      'cover.living_curtain': {
        entity_id: 'cover.living_curtain',
        state: 'open',
        attributes: { friendly_name: '客厅窗帘', current_position: 75 },
        last_changed: '',
        last_updated: '',
      },
      'fan.living_fan': {
        entity_id: 'fan.living_fan',
        state: 'on',
        attributes: { friendly_name: '客厅风扇', percentage: 65 },
        last_changed: '',
        last_updated: '',
      },
      'sun.sun': {
        entity_id: 'sun.sun',
        state: 'above_horizon',
        attributes: { azimuth: 210, elevation: 38 },
        last_changed: '',
        last_updated: '',
      },
      'switch.living_tv': {
        entity_id: 'switch.living_tv',
        state: 'off',
        attributes: { friendly_name: '客厅电视插座' },
        last_changed: '',
        last_updated: '',
      },
      'sensor.living_temp': {
        entity_id: 'sensor.living_temp',
        state: '23.5',
        attributes: { friendly_name: '客厅温度', device_class: 'temperature', unit_of_measurement: '°C' },
        last_changed: '',
        last_updated: '',
      },
      'light.bedroom': {
        entity_id: 'light.bedroom',
        state: 'off',
        attributes: { friendly_name: 'Bedroom Lamp' },
        last_changed: '',
        last_updated: '',
      },
      'climate.bedroom': {
        entity_id: 'climate.bedroom',
        state: 'cool',
        attributes: {
          friendly_name: 'Bedroom AC',
          current_temperature: 25,
          temperature: 23,
          hvac_modes: ['off', 'cool', 'heat', 'auto'],
        },
        last_changed: '',
        last_updated: '',
      },
      'alarm_control_panel.home': {
        entity_id: 'alarm_control_panel.home',
        state: 'disarmed',
        attributes: {
          friendly_name: '全屋安防',
          code_format: 'number',
          code_arm_required: true,
        },
        last_changed: '',
        last_updated: '',
      },
      'timer.kitchen': {
        entity_id: 'timer.kitchen',
        state: 'active',
        attributes: {
          friendly_name: '厨房倒计时',
          duration: '0:05:00',
          remaining: '0:01:30',
          finishes_at: new Date(Date.now() + 90_000).toISOString(),
        },
        last_changed: '',
        last_updated: '',
      },
    },
    areas: {
      living: { area_id: 'living', name: '客厅', picture: null },
      bedroom: { area_id: 'bedroom', name: '卧室', picture: null },
    },
    devices: {
      dev_living: { id: 'dev_living', area_id: 'living', name: 'Living Hub' },
      dev_bedroom: { id: 'dev_bedroom', area_id: 'bedroom', name: 'Bedroom Hub' },
    },
    floors: {},
    entities: {
      'light.living': { entity_id: 'light.living', device_id: 'dev_living', area_id: 'living', platform: 'test', disabled_by: null, hidden_by: null },
      'cover.living_curtain': { entity_id: 'cover.living_curtain', device_id: 'dev_living', area_id: 'living', platform: 'test', disabled_by: null, hidden_by: null },
      'fan.living_fan': { entity_id: 'fan.living_fan', device_id: 'dev_living', area_id: 'living', platform: 'test', disabled_by: null, hidden_by: null },
      'switch.living_tv': { entity_id: 'switch.living_tv', device_id: 'dev_living', area_id: 'living', platform: 'test', disabled_by: null, hidden_by: null },
      'sensor.living_temp': { entity_id: 'sensor.living_temp', device_id: 'dev_living', area_id: 'living', platform: 'test', disabled_by: null, hidden_by: null },
      'alarm_control_panel.home': { entity_id: 'alarm_control_panel.home', device_id: 'dev_living', area_id: 'living', platform: 'test', disabled_by: null, hidden_by: null },
      'timer.kitchen': { entity_id: 'timer.kitchen', device_id: 'dev_living', area_id: 'living', platform: 'test', disabled_by: null, hidden_by: null },
      'light.bedroom': { entity_id: 'light.bedroom', device_id: 'dev_bedroom', area_id: 'bedroom', platform: 'test', disabled_by: null, hidden_by: null },
      'climate.bedroom': { entity_id: 'climate.bedroom', device_id: 'dev_bedroom', area_id: 'bedroom', platform: 'test', disabled_by: null, hidden_by: null },
    },
    user: { name: 'Admin', is_admin: true },
    themes: { darkMode: false },
  };
}

function splitHtmlAndScripts(content: string): { markup: string; scripts: string[] } {
  const scripts: string[] = [];
  const markup = content.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gi, (_, code: string) => {
    scripts.push(code);
    return '';
  });
  return { markup, scripts };
}

async function mountDashboardInShadowDom(page: Page) {
  const browserErrors: string[] = [];
  page.on('console', message => {
    if (message.type() === 'error') browserErrors.push(message.text());
  });
  page.on('pageerror', error => browserErrors.push(error.message));

  const mockHass = createMockHass();
  const config: StrategyConfig = {
    type: 'custom:hass-dashboard-pro',
    title: 'Shadow Home',
    hdp_config: {
      dashboard: { name: 'Shadow Home', icon: 'mdi:home' },
      home: {
        section_order: ['scene_3d', 'status_badges', 'people', 'environment', 'power_usage', 'favorites', 'summary'],
        hidden_sections: [],
        hidden_info_cards: [],
        favorite_entities: ['light.living', 'switch.living_tv'],
      },
      header: { show_time: true, show_weather: false, show_notifications: false, weather_entity: '', alarm_entity: '' },
      people: { hidden_persons: [] },
      areas: { hidden_areas: [], area_order: ['living', 'bedroom'], hide_unavailable: false },
      devices: { hidden_domains: [], hidden_device_types: [], hidden_keywords: [], visible_keywords: [] },
      blueprints: {
        pages: [{
          id: 'bp_native_demo',
          name: '原生测试页',
          icon: 'mdi:puzzle',
          blueprint_yaml: 'meta:\n  name: 原生测试页\ncard:\n  type: entities\n  entities:\n    - light.living',
          inputs: {},
          card: { type: 'entities', entities: ['light.living'] },
        }],
        replacements: {},
      },
      cards: { slots: {}, layout: { mode: 'grid', snap_enabled: true, snap_distance: 8, collision_push: true } },
      visual: {
        theme_id: 'light',
        card_style: 'classic',
        colors: {},
        border_radius: 16,
        card_padding: 20,
        card_gap: 16,
        font_family: 'system',
        shadows: true,
      },
      permissions: { restrict_non_admin: false, restrict_settings: false },
    },
  };

  const result = await HassDashboardProViewStrategy.generate(config, mockHass);
  const content = String(result.cards[0].content || '');
  const { markup, scripts } = splitHtmlAndScripts(content);

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.setContent(`
    <!doctype html>
    <html lang="zh-CN">
      <head><meta charset="utf-8"></head>
      <body style="margin:0;">
        <home-assistant id="mock-ha"></home-assistant>
        <div id="shadow-host"></div>
      </body>
    </html>
  `);

  await page.evaluate(({ initialStates, shadowMarkup }) => {
    const ha = document.getElementById('mock-ha') as any;
    const stateListeners: Array<(ev: any) => void> = [];
    const serviceCalls: Array<{ domain: string; service: string; data: any }> = [];

    ha.hass = {
      states: initialStates,
      user: { name: 'Admin', is_admin: true },
      themes: { darkMode: false },
      callService(domain: string, service: string, data: any) {
        serviceCalls.push({ domain, service, data });
        return Promise.resolve();
      },
      connection: {
        sendMessagePromise() {
          return Promise.resolve({});
        },
        subscribeEvents(cb: (ev: any) => void, eventType: string) {
          if (eventType === 'state_changed') stateListeners.push(cb);
          return Promise.resolve(() => {});
        },
      },
    };

    (window as any).__hdpTest = {
      serviceCalls,
      toggleMenuEvents: 0,
      nativeMounts: 0,
      emitStateChanged(entityId: string, newStateObj: any) {
        ha.hass.states[entityId] = newStateObj;
        for (const cb of stateListeners) {
          cb({ data: { entity_id: entityId, new_state: newStateObj } });
        }
      },
    };
    window.addEventListener('hass-toggle-menu', () => {
      (window as any).__hdpTest.toggleMenuEvents += 1;
    });
    (window as any).loadCardHelpers = () => Promise.resolve({
      createCardElement(cfg: any) {
        (window as any).__hdpTest.nativeMounts += 1;
        const el = document.createElement('div') as any;
        el.className = 'mock-native-ha-card';
        el.setAttribute('data-native-type', String(cfg.type || ''));
        el.textContent = 'Native HA Card: ' + String(cfg.type || '');
        return el;
      },
    });

    const host = document.getElementById('shadow-host')!;
    const shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML = shadowMarkup;
  }, { initialStates: mockHass.states, shadowMarkup: markup });

  const bundlePath = path.resolve(process.cwd(), 'dist/hass-dashboard-pro.js');
  if (fs.existsSync(bundlePath)) {
    await page.addScriptTag({ content: fs.readFileSync(bundlePath, 'utf8'), type: 'module' });
  }

  for (const script of scripts) {
    await page.addScriptTag({ content: script });
  }

  return { browserErrors, content };
}

async function getVisibleViewId(page: Page): Promise<string | null> {
  return page.evaluate(() => {
    const shadow = document.getElementById('shadow-host')!.shadowRoot!;
    const views = Array.from(shadow.querySelectorAll('.hdp-view')) as HTMLElement[];
    const visible = views.find(v => v.style.display !== 'none');
    return visible ? visible.getAttribute('data-view') : null;
  });
}

test.describe('monolithic dashboard shell inside Shadow DOM', () => {
  test('deduplicates all view styles and resolves #hdp-root strictly inside open Shadow DOM', async ({ page }) => {
    const { browserErrors, content } = await mountDashboardInShadowDom(page);

    expect(content.match(/^\s*\.dc-control-card\s*\{/gm)?.length).toBe(1);
    expect(content.match(/^\s*\.ds-section\s*\{/gm)?.length).toBe(1);

    const domCheck = await page.evaluate(() => {
      const host = document.getElementById('shadow-host')!;
      const shadow = host.shadowRoot!;
      const main = shadow.querySelector('main.hdp-main');
      const rootInDocument = document.getElementById('hdp-root');
      const rootViaHelper = (window as any).hdpGetRoot ? (window as any).hdpGetRoot() : null;
      return {
        stylesInsideMain: main ? main.querySelectorAll('style').length : -1,
        rootInDocumentIsNull: rootInDocument === null,
        helperFoundShadowRoot: rootViaHelper === shadow.getElementById('hdp-root'),
      };
    });

    expect(domCheck).toEqual({
      stylesInsideMain: 0,
      rootInDocumentIsNull: true,
      helperFoundShadowRoot: true,
    });
    expect(await getVisibleViewId(page)).toBe('home');
    expect(browserErrors).toEqual([]);
  });

  test('navigates across Home, Area, Devices, and Settings inside Shadow DOM', async ({ page }) => {
    const { browserErrors } = await mountDashboardInShadowDom(page);

    await page.locator('#shadow-host .sb-area-btn[data-view="living"]').first().click();
    expect(await getVisibleViewId(page)).toBe('living');

    await page.locator('#shadow-host .sb-nav-btn[data-view="devices"]').first().click();
    expect(await getVisibleViewId(page)).toBe('devices');

    await page.locator('#shadow-host .sb-nav-btn[data-view="settings"]').first().click();
    expect(await getVisibleViewId(page)).toBe('settings');

    await page.locator('#shadow-host .sb-nav-btn[data-view="home"]').first().click();
    expect(await getVisibleViewId(page)).toBe('home');

    expect(browserErrors).toEqual([]);
  });

  test('filters devices by search query and active status inside Shadow DOM', async ({ page }) => {
    const { browserErrors } = await mountDashboardInShadowDom(page);

    await page.locator('#shadow-host .sb-nav-btn[data-view="devices"]').first().click();
    const searchInput = page.locator('#shadow-host .hdp-view[data-view="devices"] [data-device-search="true"]');
    await searchInput.fill('Bedroom');

    const visibleEntities = () => page.evaluate(() => {
      const shadow = document.getElementById('shadow-host')!.shadowRoot!;
      const slots = Array.from(shadow.querySelectorAll('.hdp-view[data-view="devices"] .dv-grid > .hdp-card-slot')) as HTMLElement[];
      return slots
        .filter(slot => slot.style.display !== 'none')
        .map(slot => slot.querySelector('[data-entity]')?.getAttribute('data-entity') || '')
        .filter(Boolean);
    });

    const afterSearch = await visibleEntities();
    expect(afterSearch).toContain('light.bedroom');
    expect(afterSearch).toContain('climate.bedroom');
    expect(afterSearch).not.toContain('light.living');
    expect(afterSearch).not.toContain('switch.living_tv');

    await searchInput.fill('');
    await page.locator('#shadow-host .hdp-view[data-view="devices"] [data-device-filter="active"]').first().click();

    const activeOnly = await visibleEntities();
    expect(activeOnly).toContain('light.living');
    expect(activeOnly).toContain('climate.bedroom');
    expect(activeOnly).not.toContain('light.bedroom');
    expect(activeOnly).not.toContain('switch.living_tv');
    expect(browserErrors).toEqual([]);
  });

  test('applies live state_changed events and dispatches HA service toggles inside Shadow DOM', async ({ page }) => {
    const { browserErrors } = await mountDashboardInShadowDom(page);

    await page.locator('#shadow-host .sb-area-btn[data-view="living"]').first().click();

    const before = await page.evaluate(() => {
      const shadow = document.getElementById('shadow-host')!.shadowRoot!;
      const card = shadow.querySelector('.hdp-view[data-view="living"] [data-entity="light.living"]');
      const powerBtn = card?.querySelector('.dc-light-power');
      const chipVal = card?.querySelector('.dc-control-chip-value')?.textContent?.trim();
      const dotOn = Boolean(card?.querySelector('.dvc-dot')?.classList.contains('dvc-dot--on'));
      return {
        exists: Boolean(card),
        powerPressed: powerBtn?.getAttribute('aria-pressed') || null,
        chipVal: chipVal || null,
        dotOn,
      };
    });
    expect(before).toEqual({ exists: true, powerPressed: 'true', chipVal: '80%', dotOn: true });

    await page.evaluate(() => {
      (window as any).__hdpTest.emitStateChanged('light.living', {
        entity_id: 'light.living',
        state: 'off',
        attributes: { friendly_name: '客厅主灯', brightness: 0, supported_color_modes: ['brightness'] },
        last_changed: '',
        last_updated: '',
      });
    });

    const afterLiveSync = await page.evaluate(() => {
      const shadow = document.getElementById('shadow-host')!.shadowRoot!;
      const card = shadow.querySelector('.hdp-view[data-view="living"] [data-entity="light.living"]');
      const powerBtn = card?.querySelector('.dc-light-power');
      const chipVal = card?.querySelector('.dc-control-chip-value')?.textContent?.trim();
      const dotOn = Boolean(card?.querySelector('.dvc-dot')?.classList.contains('dvc-dot--on'));
      return {
        powerPressed: powerBtn?.getAttribute('aria-pressed') || null,
        chipVal: chipVal || null,
        dotOn,
      };
    });
    expect(afterLiveSync).toEqual({ powerPressed: 'false', chipVal: '0%', dotOn: false });

    // Expand the collapsed switch domain section, then click toggleable switch inside Shadow DOM
    await page.locator('#shadow-host .hdp-view[data-view="living"] summary', { hasText: '开关' }).first().click();
    await page.locator('#shadow-host .hdp-view[data-view="living"] [data-entity="switch.living_tv"]').first().click();

    const serviceState = await page.evaluate(() => {
      const shadow = document.getElementById('shadow-host')!.shadowRoot!;
      const swCard = shadow.querySelector('.hdp-view[data-view="living"] [data-entity="switch.living_tv"]');
      return {
        calls: (window as any).__hdpTest.serviceCalls,
        optimisticOn: Boolean(swCard && (swCard.classList.contains('ec--on') || swCard.classList.contains('dvc--on'))),
      };
    });
    expect(serviceState.calls).toContainEqual({
      domain: 'switch',
      service: 'toggle',
      data: { entity_id: 'switch.living_tv' },
    });
    expect(serviceState.optimisticOn).toBe(true);
    expect(browserErrors).toEqual([]);
  });

  test('toggles settings accordions and enters home card edit mode inside Shadow DOM', async ({ page }) => {
    const { browserErrors } = await mountDashboardInShadowDom(page);

    await page.locator('#shadow-host .sb-nav-btn[data-view="settings"]').first().click();
    const dashboardHeader = page.locator('#shadow-host [data-action="toggle-section"][data-section="st-dashboard"]');
    await expect(dashboardHeader).toHaveAttribute('aria-expanded', 'false');
    await dashboardHeader.click();
    await expect(dashboardHeader).toHaveAttribute('aria-expanded', 'true');

    await page.locator('#shadow-host .sb-nav-btn[data-view="home"]').first().click();
    await page.locator('#shadow-host .hdp-view[data-view="home"] [data-action="enter-card-edit"]').first().click();

    const editActive = await page.evaluate(() => {
      const shadow = document.getElementById('shadow-host')!.shadowRoot!;
      const root = shadow.getElementById('hdp-root');
      return Boolean(root && root.classList.contains('hdp-root--card-edit'));
    });
    expect(editActive).toBe(true);
    expect(browserErrors).toEqual([]);
  });

  test('applies visual settings, Theme Studio, and themed modals live inside Shadow DOM', async ({ page }) => {
    const { browserErrors } = await mountDashboardInShadowDom(page);

    await page.locator('#shadow-host .sb-nav-btn[data-view="settings"]').first().click();
    await page.locator('#shadow-host .theme-card[data-preset="dark"]').first().click();

    const afterPreset = await page.evaluate(() => {
      const shadow = document.getElementById('shadow-host')!.shadowRoot!;
      const root = shadow.getElementById('hdp-root')!;
      return {
        bgVar: root.style.getPropertyValue('--hdp-bg').trim(),
        draftTheme: (window as any).hdpSettingsDraft?.visual?.theme,
      };
    });
    expect(afterPreset.bgVar).toBe('#0C0E14');
    expect(afterPreset.draftTheme).toBe('dark');

    // Open Theme Studio inside Shadow DOM, change skin, verify Shadow DOM scoping
    await page.locator('#shadow-host [data-action="open-theme-studio"]').first().click();
    const studioResult = await page.evaluate(() => {
      const shadow = document.getElementById('shadow-host')!.shadowRoot!;
      const overlay = shadow.getElementById('hdp-studio-overlay');
      const softBtn = overlay?.querySelector('.ts-skin-btn[data-skin="soft-data"]') as HTMLElement | null;
      softBtn?.click();
      return {
        open: Boolean(overlay && overlay.classList.contains('hdp-studio-overlay--open')),
        hasSoftDataSkin: Boolean(softBtn && softBtn.classList.contains('ts-skin-btn--active')),
      };
    });
    expect(studioResult).toEqual({ open: true, hasSoftDataSkin: true });

    // Open themed dialog and verify modal CSS injected into document.head
    const dialogVisible = await page.evaluate(() => {
      (window as any).hdpOpenDialog({ kind: 'alert', title: '测试弹窗', message: 'Shadow DOM 弹窗样式正常' });
      const overlay = document.querySelector('.hdp-dlg-overlay');
      const style = document.getElementById('hdp-dlg-global-style');
      const ok = Boolean(overlay && style);
      overlay?.remove();
      return ok;
    });
    expect(dialogVisible).toBe(true);
    expect(browserErrors).toEqual([]);
  });

  test('syncs people, area aggregates, alarm PIN submit, HA menu event, and native blueprint cards inside Shadow DOM', async ({ page }) => {
    const { browserErrors } = await mountDashboardInShadowDom(page);

    // 1. HA menu toggle event dispatches from Shadow DOM root and bubbles to window
    await page.evaluate(() => (window as any).hdpToggleHAMenu());
    expect(await page.evaluate(() => (window as any).__hdpTest.toggleMenuEvents)).toBe(1);

    // 2. Live People update updates both person item and home count badge
    await page.evaluate(() => {
      (window as any).__hdpTest.emitStateChanged('person.alice', {
        entity_id: 'person.alice',
        state: 'not_home',
        attributes: { friendly_name: 'Alice' },
        last_changed: '',
        last_updated: '',
      });
    });
    await page.waitForTimeout(160);
    const peopleState = await page.evaluate(() => {
      const shadow = document.getElementById('shadow-host')!.shadowRoot!;
      const item = shadow.querySelector('.pp-item[data-entity="person.alice"]');
      return {
        stateText: item?.querySelector('.pp-state')?.textContent?.trim(),
        countText: shadow.querySelector('.pp-count')?.textContent?.trim(),
      };
    });
    expect(peopleState).toEqual({ stateText: '不在家', countText: '0 人在家' });

    // 3. Alarm PIN submission inside Living Room Area + area-lights-off live update
    await page.locator('#shadow-host .sb-area-btn[data-view="living"]').first().click();
    await page.locator('#shadow-host .hdp-view[data-view="living"] summary', { hasText: '安防' }).first().click();
    await page.locator('#shadow-host .hdp-view[data-view="living"] [data-alarm-code="true"]').fill('4321');
    await page.locator('#shadow-host .hdp-view[data-view="living"] [data-action="alarm-arm-away"]').click();
    const alarmCall = await page.evaluate(() => (window as any).__hdpTest.serviceCalls);
    expect(alarmCall).toContainEqual({
      domain: 'alarm_control_panel',
      service: 'alarm_arm_away',
      data: { entity_id: 'alarm_control_panel.home', code: '4321' },
    });

    // Turning off light.living hides area-lights-off button via aggregate live sync
    await page.evaluate(() => {
      (window as any).__hdpTest.emitStateChanged('light.living', {
        entity_id: 'light.living',
        state: 'off',
        attributes: { friendly_name: '客厅主灯', brightness: 0, supported_color_modes: ['brightness'] },
        last_changed: '',
        last_updated: '',
      });
    });
    await page.waitForTimeout(180);
    const lightsOffHidden = await page.evaluate(() => {
      const shadow = document.getElementById('shadow-host')!.shadowRoot!;
      const btn = shadow.querySelector('.hdp-view[data-view="living"] [data-action="area-lights-off"]') as HTMLElement | null;
      return !btn || btn.style.display === 'none';
    });
    expect(lightsOffHidden).toBe(true);

    // 4. Switch to native Blueprint page and verify loadCardHelpers mounted the real HA card
    await page.locator('#shadow-host .sb-nav-btn[data-view="bp-bp_native_demo"]').first().click();
    await page.waitForTimeout(100);
    const nativeCard = await page.evaluate(() => {
      const shadow = document.getElementById('shadow-host')!.shadowRoot!;
      const host = shadow.querySelector('.hdp-view[data-view="bp-bp_native_demo"] .bp-native-card');
      const child = host?.querySelector('.mock-native-ha-card');
      return {
        mounted: host?.getAttribute('data-hdp-mounted'),
        childText: child?.textContent?.trim() || '',
        mountCount: (window as any).__hdpTest.nativeMounts,
      };
    });
    expect(nativeCard).toEqual({
      mounted: 'true',
      childText: 'Native HA Card: entities',
      mountCount: 1,
    });
    expect(browserErrors).toEqual([]);
  });

  test('supports direct card-body dragging, live HUD, 8-edge resize, overflow scroll, and area freeform canvas inside Shadow DOM', async ({ page }) => {
    const { browserErrors } = await mountDashboardInShadowDom(page);

    // 1. Enter Home edit mode -> stays in grid mode until user toggles Freeform
    await page.locator('#shadow-host .hdp-view[data-view="home"] [data-action="enter-card-edit"]').first().click();
    const initialMode = await page.evaluate(() => {
      const shadow = document.getElementById('shadow-host')!.shadowRoot!;
      return shadow.querySelector('.hdp-home-content')?.getAttribute('data-hdp-layout-mode');
    });
    expect(initialMode).toBe('grid');

    // Toggle Freeform layout on Home
    await page.locator('#shadow-host .hdp-view[data-view="home"] [data-action="toggle-freeform-layout"]').first().click();
    const afterFreeform = await page.evaluate(() => {
      const shadow = document.getElementById('shadow-host')!.shadowRoot!;
      const canvas = shadow.querySelector('.hdp-home-content') as HTMLElement;
      const welcomeCard = shadow.querySelector('.hdp-view[data-view="home"] [data-card-slot="home.welcome"]') as HTMLElement;
      const innerCard = welcomeCard?.querySelector('.hw') as HTMLElement | null;
      return {
        mode: canvas.getAttribute('data-hdp-layout-mode'),
        hasDotGrid: getComputedStyle(canvas).backgroundImage.includes('radial-gradient'),
        innerOverflow: innerCard ? getComputedStyle(innerCard).overflow : '',
        startRect: (window as any).hdpSettingsDraft?.cards?.slots?.['home.welcome']?.freeform?.desktop,
      };
    });
    expect(afterFreeform.mode).toBe('freeform');
    expect(afterFreeform.hasDotGrid).toBe(true);
    expect(afterFreeform.innerOverflow).toBe('auto');
    expect(afterFreeform.startRect).toBeTruthy();

    // Disable snap so mouse delta maps predictably
    await page.locator('#shadow-host .hdp-view[data-view="home"] [data-action="toggle-card-snap"]').first().click();

    // 2. Short tap (<4px) selects the card without moving it
    await page.evaluate(() => {
      const main = document.getElementById('shadow-host')?.shadowRoot?.querySelector('.hdp-main') as HTMLElement | null;
      if (main) main.scrollTop = 0;
    });
    const welcomeLocator = page.locator('#shadow-host .hdp-view[data-view="home"] [data-card-slot="home.welcome"]').first();
    const box = await welcomeLocator.boundingBox();
    expect(box).not.toBeNull();
    const dragX = box!.x + 40;
    const dragY = box!.y + box!.height - 20;
    await page.mouse.click(dragX, dragY);
    const afterClickRect = await page.evaluate(() => (window as any).hdpSettingsDraft.cards.slots['home.welcome'].freeform.desktop);
    expect(afterClickRect).toEqual(afterFreeform.startRect);

    // 3. Direct card-body drag inside Shadow DOM (without touching the "拖" button) shows live HUD and moves card
    await page.mouse.move(dragX, dragY);
    await page.mouse.down();
    await page.mouse.move(dragX + 48, dragY + 36, { steps: 5 });
    const hudDuringDrag = await page.evaluate(() => {
      const shadow = document.getElementById('shadow-host')!.shadowRoot!;
      return shadow.querySelector('.hdp-freeform-hud')?.textContent || '';
    });
    expect(hudDuringDrag).toContain('×');
    await page.mouse.up();

    const afterBodyDrag = await page.evaluate(() => {
      const shadow = document.getElementById('shadow-host')!.shadowRoot!;
      return {
        rect: (window as any).hdpSettingsDraft.cards.slots['home.welcome'].freeform.desktop,
        hudGone: shadow.querySelector('.hdp-freeform-hud') === null,
      };
    });
    expect(afterBodyDrag.hudGone).toBe(true);
    expect(afterBodyDrag.rect.y).toBeGreaterThan(afterFreeform.startRect.y + 20);

    // Undo restores original position
    await page.locator('#shadow-host .hdp-view[data-view="home"] [data-action="undo-card-layout"]').first().click();
    const afterUndoRect = await page.evaluate(() => (window as any).hdpSettingsDraft.cards.slots['home.welcome'].freeform.desktop);
    expect(afterUndoRect).toEqual(afterFreeform.startRect);

    // 4. Resize via SE handle inside Shadow DOM
    const seHandle = page.locator('#shadow-host .hdp-view[data-view="home"] [data-card-slot="home.welcome"] [data-resize-edge="se"]').first();
    const seBox = await seHandle.boundingBox();
    expect(seBox).not.toBeNull();
    await page.mouse.move(seBox!.x + seBox!.width / 2, seBox!.y + seBox!.height / 2);
    await page.mouse.down();
    await page.mouse.move(seBox!.x + seBox!.width / 2 - 40, seBox!.y + seBox!.height / 2 + 44, { steps: 4 });
    await page.mouse.up();
    const afterResizeRect = await page.evaluate(() => (window as any).hdpSettingsDraft.cards.slots['home.welcome'].freeform.desktop);
    expect(afterResizeRect.height).toBeGreaterThan(afterFreeform.startRect.height + 20);

    // 5. Switch to Living Room area view and enable independent Area freeform canvas!
    await page.locator('#shadow-host .sb-area-btn[data-view="living"]').first().click();
    await page.locator('#shadow-host .hdp-view[data-view="living"] [data-action="toggle-freeform-layout"]').first().click();
    const areaFreeformStart = await page.evaluate(() => {
      const shadow = document.getElementById('shadow-host')!.shadowRoot!;
      const canvas = shadow.querySelector('.hdp-view[data-view="living"] .hdp-area-content') as HTMLElement;
      return {
        mode: canvas.getAttribute('data-hdp-layout-mode'),
        viewMode: (window as any).hdpSettingsDraft?.cards?.layout?.views?.living?.mode,
        lightRect: (window as any).hdpSettingsDraft?.cards?.slots?.['area.living.domain.light']?.freeform?.desktop,
      };
    });
    expect(areaFreeformStart.mode).toBe('freeform');
    expect(areaFreeformStart.viewMode).toBe('freeform');
    expect(areaFreeformStart.lightRect).toBeTruthy();

    // Drag the Living Room light section card directly by its body inside Shadow DOM
    const areaLightCard = page.locator('#shadow-host .hdp-view[data-view="living"] [data-card-slot="area.living.domain.light"]').first();
    const areaBox = await areaLightCard.boundingBox();
    expect(areaBox).not.toBeNull();
    await page.mouse.move(areaBox!.x + 36, areaBox!.y + 24);
    await page.mouse.down();
    await page.mouse.move(areaBox!.x + 36 + 50, areaBox!.y + 24 + 40, { steps: 4 });
    await page.mouse.up();

    const areaLightAfterDrag = await page.evaluate(() => (window as any).hdpSettingsDraft.cards.slots['area.living.domain.light'].freeform.desktop);
    expect(areaLightAfterDrag.y).toBeGreaterThan(areaFreeformStart.lightRect.y + 20);

    // Undo in Area view restores the Living Room card position
    await page.locator('#shadow-host .hdp-view[data-view="living"] [data-action="undo-card-layout"]').first().click();
    const areaLightAfterUndo = await page.evaluate(() => (window as any).hdpSettingsDraft.cards.slots['area.living.domain.light'].freeform.desktop);
    expect(areaLightAfterUndo).toEqual(areaFreeformStart.lightRect);
    expect(browserErrors).toEqual([]);
  });

  test('supports inline status modal control, area live active sync + filter, devices area filter, settings search, and Theme Studio hex editing inside Shadow DOM', async ({ page }) => {
    const { browserErrors } = await mountDashboardInShadowDom(page);

    // 1. Home Status Domain Badge popup -> inline quick-toggle without closing modal + All Off button
    await page.locator('#shadow-host .sd-badge[data-domain="light"]').first().click();
    const domainModal = page.locator('#hdp-device-domain-modal');
    await expect(domainModal).toBeVisible();
    await expect(domainModal.locator('[data-domain-modal-all-off="light"]')).toBeVisible();
    const inlineToggle = domainModal.locator('[data-domain-modal-toggle="light.living"]');
    await expect(inlineToggle).toHaveAttribute('aria-pressed', 'true');
    await inlineToggle.click();
    await expect(domainModal).toBeVisible();
    await expect(inlineToggle).toHaveAttribute('aria-pressed', 'false');
    await domainModal.locator('.hdp-env-history-close').click();
    await expect(domainModal).toHaveCount(0);

    // 2. Actionable Home Summary "运行中" KPI navigates to Devices filtered by active
    await page.locator('#shadow-host .sum-item[data-info-card="active"]').first().click();
    expect(await getVisibleViewId(page)).toBe('devices');
    await expect(page.locator('#shadow-host .hdp-view[data-view="devices"] [data-device-filter="active"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#shadow-host .hdp-view[data-view="devices"] [data-device-filter="all"]')).toContainText('全部 (');

    // 3. Devices area dropdown filter & Reset Filters button
    const areaSelect = page.locator('#shadow-host .hdp-view[data-view="devices"] [data-device-area-filter="true"]');
    await areaSelect.selectOption('卧室');
    await page.locator('#shadow-host .hdp-view[data-view="devices"] [data-device-search="true"]').fill('NonExistentXYZ');
    const resetFiltersBtn = page.locator('#shadow-host .hdp-view[data-view="devices"] [data-device-reset-filters="true"]');
    await expect(resetFiltersBtn).toBeVisible();
    await resetFiltersBtn.click();
    await expect(areaSelect).toHaveValue('');
    await expect(page.locator('#shadow-host .hdp-view[data-view="devices"] [data-device-filter="all"]')).toHaveAttribute('aria-pressed', 'true');

    // 4. Area view live .ah-stat--active sync + sidebar active badge + "仅看运行中" filter
    await page.locator('#shadow-host .sb-area-btn[data-view="living"]').first().click();
    expect(await getVisibleViewId(page)).toBe('living');
    const initialActiveText = await page.locator('#shadow-host .hdp-view[data-view="living"] .ah-stat--active').textContent();
    const initialActiveCount = parseInt(String(initialActiveText || '').replace(/\D+/g, ''), 10);
    expect(initialActiveCount).toBeGreaterThanOrEqual(1);
    await page.evaluate(() => {
      (window as any).__hdpTest.emitStateChanged('switch.living_tv', {
        entity_id: 'switch.living_tv',
        state: 'on',
        attributes: { friendly_name: 'Living TV' },
        last_changed: '',
        last_updated: '',
      });
    });
    await page.waitForTimeout(220);
    await expect(page.locator('#shadow-host .hdp-view[data-view="living"] .ah-stat--active')).toContainText(`${initialActiveCount + 1} 运行中`);
    await expect(page.locator('#shadow-host [data-sb-active-area="living"]')).toBeVisible();
    await expect(page.locator('#shadow-host [data-sb-active-area="living"]')).toHaveText(`${initialActiveCount + 1} 开`);

    const areaActiveBtn = page.locator('#shadow-host .hdp-view[data-view="living"] [data-area-filter-active]');
    await areaActiveBtn.click();
    await expect(areaActiveBtn).toHaveAttribute('aria-pressed', 'true');

    // 4b. Area with initially-off light reveals "关闭本区灯光" live when turned on, and sidebar badge toggles 0 <-> N visibility
    await page.locator('#shadow-host .sb-area-btn[data-view="bedroom"]').first().click();
    expect(await getVisibleViewId(page)).toBe('bedroom');
    const bedroomLightsOffBtn = page.locator('#shadow-host .hdp-view[data-view="bedroom"] [data-action="area-lights-off"]');
    await expect(bedroomLightsOffBtn).toBeHidden();
    await page.evaluate(() => {
      (window as any).__hdpTest.emitStateChanged('climate.bedroom', {
        entity_id: 'climate.bedroom',
        state: 'off',
        attributes: { friendly_name: 'Bedroom AC', current_temperature: 25, temperature: 23, hvac_modes: ['off', 'cool', 'heat', 'auto'] },
        last_changed: '',
        last_updated: '',
      });
    });
    await page.waitForTimeout(220);
    await expect(page.locator('#shadow-host [data-sb-active-area="bedroom"]')).toBeHidden();
    await page.evaluate(() => {
      (window as any).__hdpTest.emitStateChanged('light.bedroom', {
        entity_id: 'light.bedroom',
        state: 'on',
        attributes: { friendly_name: 'Bedroom Lamp' },
        last_changed: '',
        last_updated: '',
      });
    });
    await page.waitForTimeout(220);
    await expect(bedroomLightsOffBtn).toBeVisible();
    await expect(bedroomLightsOffBtn).toContainText('关闭本区灯光 (1)');
    await expect(page.locator('#shadow-host [data-sb-active-area="bedroom"]')).toBeVisible();
    await expect(page.locator('#shadow-host [data-sb-active-area="bedroom"]')).toHaveText('1 开');

    // 4c. Card-edit mode blocks clicking Home Summary KPIs from navigating away
    await page.locator('#shadow-host .sb-nav-btn[data-view="home"]').first().click();
    expect(await getVisibleViewId(page)).toBe('home');
    await page.locator('#shadow-host .hdp-view[data-view="home"] [data-action="enter-card-edit"]').first().click();
    await page.locator('#shadow-host .sum-item[data-info-card="entities"]').first().click({ force: true });
    expect(await getVisibleViewId(page)).toBe('home');
    await page.locator('#shadow-host .hdp-view[data-view="home"] [data-action="cancel-card-edits"]').first().click();

    // 5. Settings search auto-opens matching sections & sidebar dirty indicator becomes visible
    await page.locator('#shadow-host .sb-nav-btn[data-view="settings"]').first().click();
    expect(await getVisibleViewId(page)).toBe('settings');
    await page.locator('#shadow-host [data-settings-search="true"]').fill('分享码');
    const resetSectionOpen = await page.evaluate(() => {
      const shadow = document.getElementById('shadow-host')!.shadowRoot!;
      const resetSec = shadow.getElementById('st-reset');
      const dashSec = shadow.getElementById('st-dashboard');
      return {
        resetVisible: Boolean(resetSec && !resetSec.classList.contains('st-section--filtered-out')),
        resetOpen: Boolean(resetSec && resetSec.classList.contains('st-section--open')),
        dashHidden: Boolean(dashSec && dashSec.classList.contains('st-section--filtered-out')),
      };
    });
    expect(resetSectionOpen).toEqual({ resetVisible: true, resetOpen: true, dashHidden: true });
    await page.locator('#shadow-host [data-settings-search="true"]').fill('');

    // 6. Theme Studio quick-launch from sidebar footer + editable Hex input + mobile preview toggle + visible dirty dot
    await page.locator('#shadow-host [data-action="open-theme-studio"]').first().click();
    const studioOverlay = page.locator('#shadow-host #hdp-studio-overlay');
    await expect(studioOverlay).toHaveClass(/hdp-studio-overlay--open/);
    const hexInput = studioOverlay.locator('#ts-color-hex');
    await hexInput.fill('#10B981');
    await hexInput.dispatchEvent('change');
    await expect(hexInput).toHaveValue('#10B981');
    await studioOverlay.locator('[data-ts-vp="mobile"]').click();
    await expect(studioOverlay.locator('#ts-preview-grid')).toHaveAttribute('data-preview-vp', 'mobile');
    await studioOverlay.locator('#ts-save-btn').click();
    await expect(studioOverlay).not.toHaveClass(/hdp-studio-overlay--open/);
    await expect(page.locator('#shadow-host [data-hdp-settings-dirty-dot]')).toHaveAttribute('data-dirty', 'true');
    await expect(page.locator('#shadow-host [data-hdp-settings-dirty-dot]')).toBeVisible();

    // 7. Mobile bottom-nav area sheet close ("×") button closes the sheet cleanly
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('#shadow-host .hdp-bottom-nav [data-action="toggle-area-sheet"]').first().click();
    const areaSheet = page.locator('#shadow-host #hdp-area-sheet');
    await expect(areaSheet).toBeVisible();
    await areaSheet.locator('.bn-sheet-close').click();
    await expect(areaSheet).toBeHidden();

    expect(browserErrors).toEqual([]);
  });

  test('renders interactive 3D smart home card with sun shadows, lights, curtains, climate/fan accents, and customizer modal inside Shadow DOM', async ({ page }) => {
    const { browserErrors } = await mountDashboardInShadowDom(page);

    const card3d = page.locator('#shadow-host [data-hdp-scene3d="true"]').first();
    await expect(card3d).toBeVisible();
    await page.waitForTimeout(240);

    // 1. Mounted with active WebGL2 or Canvas2D backend + floating 3D room pills
    const backend = await card3d.getAttribute('data-s3d-backend');
    expect(['webgl2', 'canvas2d']).toContain(backend);
    const livingPill = card3d.locator('[data-s3d-label="living"]');
    await expect(livingPill).toBeVisible();
    await expect(card3d.locator('[data-s3d-label="bedroom"]')).toBeVisible();

    // 2. Click room pill -> opens room control popover with light, curtain, and fan controls
    await livingPill.click();
    const popover = card3d.locator('.s3d-popover');
    await expect(popover).toBeVisible();
    await expect(popover).toContainText('客厅');
    await expect(popover.locator('[data-s3d-cover-val="cover.living_curtain"]')).toHaveText('75%');

    // Toggle light and drag curtain slider -> dispatches HA services cleanly
    await popover.locator('[data-s3d-toggle-light="light.living"]').click();
    const coverSlider = popover.locator('[data-s3d-cover-slider="cover.living_curtain"]');
    await coverSlider.fill('20');
    await coverSlider.dispatchEvent('input');
    await expect(popover.locator('[data-s3d-cover-val="cover.living_curtain"]')).toHaveText('20%');
    await coverSlider.dispatchEvent('change');

    const serviceCalls = await page.evaluate(() => (window as any).__hdpTest.serviceCalls);
    expect(serviceCalls.some((c: any) => c.domain === 'light' && c.service === 'toggle' && c.data.entity_id === 'light.living')).toBe(true);
    expect(serviceCalls.some((c: any) => c.domain === 'cover' && c.service === 'set_cover_position' && c.data.entity_id === 'cover.living_curtain' && c.data.position === 20)).toBe(true);
    await popover.locator('[data-s3d-action="close-popover"]').click();
    await expect(popover).toBeHidden();

    // 3. 24h Solar time scrubber previews sunset and restores live sun.sun
    const timeSlider = card3d.locator('[data-s3d-time-slider]');
    await timeSlider.fill('18.5');
    await timeSlider.dispatchEvent('input');
    await expect(card3d.locator('[data-s3d-time-label]')).toHaveText('18:30');
    await expect(card3d.locator('[data-s3d-solar-meta]')).toContainText('模拟 18:30');
    await card3d.locator('[data-s3d-action="live-sun"]').click();
    await expect(card3d.locator('[data-s3d-solar-meta]')).toContainText('实时太阳');

    // 4. Live sun.sun state_changed updates HUD azimuth/elevation immediately
    await page.evaluate(() => {
      (window as any).__hdpTest.emitStateChanged('sun.sun', {
        entity_id: 'sun.sun',
        state: 'above_horizon',
        attributes: { azimuth: 268, elevation: 11 },
        last_changed: '',
        last_updated: '',
      });
    });
    await page.waitForTimeout(180);
    await expect(card3d.locator('[data-s3d-solar-meta]')).toContainText('方位 268°');
    await expect(card3d.locator('[data-s3d-solar-phase]')).toContainText('黄昏');

    // 5. Visual Floorplan & Style Customizer Modal saves style & compass orientation live
    await card3d.locator('[data-s3d-action="open-customizer"]').click();
    const modal = page.locator('#hdp-scene3d-customizer-modal');
    await expect(modal).toBeVisible();
    await modal.locator('[data-s3c-style="nordic_warm"]').click();
    await modal.locator('[data-s3c-north-preset="90"]').click();
    await modal.locator('[data-s3c-action="save"]').click();
    await expect(modal).toHaveCount(0);
    await expect(card3d.locator('[data-s3d-action="cycle-style"]')).toHaveText('风格：暖居');

    const persisted = await page.evaluate(() => (window as any).hdpSettingsDraft?.home?.scene_3d);
    expect(persisted?.style).toBe('nordic_warm');
    expect(persisted?.north_angle).toBe(90);
    expect(browserErrors).toEqual([]);
  });

  test('lazily hydrates devices drawers, load-more batches, searches across unloaded entities, lazy area views, and deferred edit panels inside Shadow DOM', async ({ page }) => {
    const browserErrors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') browserErrors.push(msg.text());
    });
    page.on('pageerror', err => browserErrors.push(err.message));

    const baseHass = createMockHass();
    const states: Hass['states'] = { ...baseHass.states };
    const entities: Hass['entities'] = { ...baseHass.entities };
    for (let i = 0; i < 130; i++) {
      const id = `sensor.bulk_temp_${String(i).padStart(3, '0')}`;
      states[id] = {
        entity_id: id,
        state: String(18 + (i % 12)),
        attributes: { friendly_name: `Bulk Sensor ${String(i).padStart(3, '0')}`, device_class: 'temperature', unit_of_measurement: '°C' },
        last_changed: '',
        last_updated: '',
      };
      entities[id] = {
        entity_id: id,
        device_id: null,
        area_id: i < 85 ? 'living' : 'bedroom',
        platform: 'test',
        disabled_by: null,
        hidden_by: null,
      };
    }
    const largeHass: Hass = { ...baseHass, states, entities };
    const config: StrategyConfig = {
      type: 'custom:hass-dashboard-pro',
      title: 'Large Shadow Home',
      hdp_config: {
        areas: { hidden_areas: [], area_order: ['living', 'bedroom'], hide_unavailable: false },
      } as any,
    };

    const result = await HassDashboardProViewStrategy.generate(config, largeHass);
    const content = String(result.cards[0].content || '');
    expect(content).toContain('data-hdp-lazy-config="');
    expect(content).toContain('data-lazy-domain="sensor"');
    expect(content).toContain('data-hdp-lazy-area="living" data-lazy-hydrated="false"');

    const { markup, scripts } = splitHtmlAndScripts(content);
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.setContent('<!doctype html><html><body style="margin:0;"><home-assistant id="mock-ha"></home-assistant><div id="shadow-host"></div></body></html>');
    await page.evaluate(({ hassSnapshot, shadowMarkup }) => {
      const ha = document.getElementById('mock-ha') as any;
      ha.hass = {
        ...hassSnapshot,
        user: { name: 'Admin', is_admin: true },
        themes: { darkMode: false },
        callService: async () => {},
        callWS: async () => ({}),
      };
      const host = document.getElementById('shadow-host') as any;
      host.hass = ha.hass;
      host.attachShadow({ mode: 'open' }).innerHTML = shadowMarkup;
    }, { hassSnapshot: largeHass, shadowMarkup: markup });

    const bundlePath = path.resolve(process.cwd(), 'dist/hass-dashboard-pro.js');
    if (fs.existsSync(bundlePath)) {
      await page.addScriptTag({ content: fs.readFileSync(bundlePath, 'utf8') });
    }
    await page.evaluate((inlineScripts) => {
      for (const code of inlineScripts) new Function(code)();
    }, scripts);

    // 1. Navigate to devices: sensor drawer starts empty (0 cards pre-rendered).
    await page.locator('#shadow-host .sb-nav-btn[data-view="devices"]').first().click();
    const initialSensorCards = await page.evaluate(() => {
      const shadow = document.getElementById('shadow-host')!.shadowRoot!;
      return shadow.querySelectorAll('#dv-domain-sensor .dv-grid > .hdp-card-slot').length;
    });
    expect(initialSensorCards).toBe(0);

    // 2. Open sensor drawer: hydrates first batch of 60 cards + Load More button.
    await page.locator('#shadow-host #dv-domain-sensor > summary').click();
    await page.waitForTimeout(80);
    const afterOpen = await page.evaluate(() => {
      const shadow = document.getElementById('shadow-host')!.shadowRoot!;
      const btn = shadow.querySelector('#dv-domain-sensor [data-lazy-load-more="true"]');
      return {
        cards: shadow.querySelectorAll('#dv-domain-sensor .dv-grid > .hdp-card-slot').length,
        btnText: btn?.textContent?.trim() || '',
      };
    });
    expect(afterOpen.cards).toBe(60);
    expect(afterOpen.btnText).toContain('加载更多');

    // 3. Click Load More: appends next batch of 60 (total 120).
    await page.locator('#shadow-host #dv-domain-sensor [data-lazy-load-more="true"]').click();
    const afterMore = await page.evaluate(() => {
      const shadow = document.getElementById('shadow-host')!.shadowRoot!;
      return shadow.querySelectorAll('#dv-domain-sensor .dv-grid > .hdp-card-slot').length;
    });
    expect(afterMore).toBe(120);

    // 4. Search for an entity beyond index 120: finds & renders Bulk Sensor 125 immediately.
    const searchInput = page.locator('#shadow-host .hdp-view[data-view="devices"] [data-device-search="true"]');
    await searchInput.fill('Bulk Sensor 125');
    const searchResult = await page.evaluate(() => {
      const shadow = document.getElementById('shadow-host')!.shadowRoot!;
      return Array.from(shadow.querySelectorAll('#dv-domain-sensor .dv-grid > .hdp-card-slot'))
        .map(el => el.getAttribute('data-card-slot'));
    });
    expect(searchResult).toEqual(['entity.sensor.bulk_temp_125']);

    // 5. Navigate to lazy area view (living): hydrates on demand with zero inline <style> inside main,
    //    and entering edit mode injects deferred .hdp-slot-edit-panel onto rendered entity cards.
    await page.locator('#shadow-host .sb-area-btn[data-view="living"]').first().click();
    await page.waitForTimeout(80);
    const areaCheck = await page.evaluate(() => {
      const shadow = document.getElementById('shadow-host')!.shadowRoot!;
      const view = shadow.querySelector('.hdp-view[data-view="living"]')!;
      return {
        hasPlaceholder: Boolean(view.querySelector('[data-hdp-lazy-area]')),
        hasLightCard: Boolean(view.querySelector('[data-entity="light.living"]')),
        stylesInsideMain: shadow.querySelector('main.hdp-main')!.querySelectorAll('style').length,
        panelsBeforeEdit: view.querySelectorAll('[data-card-edit-deferred="true"] .hdp-slot-edit-panel').length,
      };
    });
    expect(areaCheck).toEqual({
      hasPlaceholder: false,
      hasLightCard: true,
      stylesInsideMain: 0,
      panelsBeforeEdit: 0,
    });

    await page.locator('#shadow-host .hdp-view[data-view="living"] [data-action="enter-card-edit"]').first().click();
    const panelsAfterEdit = await page.evaluate(() => {
      const shadow = document.getElementById('shadow-host')!.shadowRoot!;
      return shadow.querySelectorAll('.hdp-view[data-view="living"] [data-card-edit-deferred="true"] .hdp-slot-edit-panel').length;
    });
    expect(panelsAfterEdit).toBeGreaterThan(0);
    expect(browserErrors).toEqual([]);
  });
});
