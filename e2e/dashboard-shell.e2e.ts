import { expect, test, type Page } from '@playwright/test';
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
        attributes: { friendly_name: '客厅主灯', brightness: 204, supported_color_modes: ['brightness'] },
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
      'switch.living_tv': { entity_id: 'switch.living_tv', device_id: 'dev_living', area_id: 'living', platform: 'test', disabled_by: null, hidden_by: null },
      'sensor.living_temp': { entity_id: 'sensor.living_temp', device_id: 'dev_living', area_id: 'living', platform: 'test', disabled_by: null, hidden_by: null },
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
        section_order: ['status_badges', 'people', 'environment', 'power_usage', 'favorites', 'summary'],
        hidden_sections: [],
        hidden_info_cards: [],
        favorite_entities: ['light.living', 'switch.living_tv'],
      },
      header: { show_time: true, show_weather: false, show_notifications: false, weather_entity: '', alarm_entity: '' },
      people: { hidden_persons: [] },
      areas: { hidden_areas: [], area_order: ['living', 'bedroom'], hide_unavailable: false },
      devices: { hidden_domains: [], hidden_device_types: [], hidden_keywords: [], visible_keywords: [] },
      blueprints: { pages: [], replacements: {} },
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
      emitStateChanged(entityId: string, newStateObj: any) {
        ha.hass.states[entityId] = newStateObj;
        for (const cb of stateListeners) {
          cb({ data: { entity_id: entityId, new_state: newStateObj } });
        }
      },
    };

    const host = document.getElementById('shadow-host')!;
    const shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML = shadowMarkup;
  }, { initialStates: mockHass.states, shadowMarkup: markup });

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
});
