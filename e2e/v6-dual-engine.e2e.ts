import { expect, test } from '@playwright/test';
import * as fs from 'node:fs';
import * as path from 'node:path';

const V6_BUNDLE = path.resolve(process.cwd(), 'dist/hass-dashboard-pro-v6.js');

async function mountV6(page: import('@playwright/test').Page) {
  const bundle = fs.readFileSync(V6_BUNDLE, 'utf8');
  await page.route('http://hdp.local/', (route) => {
    route.fulfill({
      status: 200,
      contentType: 'text/html; charset=utf-8',
      body: '<!doctype html><html><head><meta charset="utf-8" /></head><body style="margin:0;background:#090C12;"></body></html>',
    });
  });
  await page.goto('http://hdp.local/', { waitUntil: 'domcontentloaded' });
  await page.addScriptTag({ content: bundle, type: 'module' });
  await page.waitForFunction(() => Boolean(customElements.get('hdp-v6-app')));
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('hdp_v6_theme_mode', 'dark');
    const calls: Array<{ domain: string; service: string; data: unknown }> = [];
    (window as any).__CALLS__ = calls;

    const hass = {
      user: { name: 'Tester', is_admin: true },
      themes: { darkMode: true },
      areas: {
        living: { area_id: 'living', name: '客厅', picture: null },
        rack: { area_id: 'rack', name: '机柜', picture: null },
      },
      floors: {},
      devices: {
        nas_1: { id: 'nas_1', area_id: 'rack', name: 'Test NAS', manufacturer: 'UGREEN', model: 'DXP4800' },
      },
      entities: {
        'light.living_main': { entity_id: 'light.living_main', device_id: null, area_id: 'living', platform: 'hue', disabled_by: null, hidden_by: null },
        'sensor.living_temp': { entity_id: 'sensor.living_temp', device_id: null, area_id: 'living', platform: 'aqara', disabled_by: null, hidden_by: null },
        'sensor.living_hum': { entity_id: 'sensor.living_hum', device_id: null, area_id: 'living', platform: 'aqara', disabled_by: null, hidden_by: null },
        'sensor.living_power': { entity_id: 'sensor.living_power', device_id: null, area_id: 'living', platform: 'aqara', disabled_by: null, hidden_by: null },
        'sensor.nas_cpu': { entity_id: 'sensor.nas_cpu', device_id: 'nas_1', area_id: 'rack', platform: 'ugreen', disabled_by: null, hidden_by: null },
        'sensor.nas_used': { entity_id: 'sensor.nas_used', device_id: 'nas_1', area_id: 'rack', platform: 'ugreen', disabled_by: null, hidden_by: null },
        'sensor.nas_total': { entity_id: 'sensor.nas_total', device_id: 'nas_1', area_id: 'rack', platform: 'ugreen', disabled_by: null, hidden_by: null },
        'switch.nas_sync': { entity_id: 'switch.nas_sync', device_id: 'nas_1', area_id: 'rack', platform: 'ugreen', disabled_by: null, hidden_by: null },
      },
      states: {
        'sun.sun': { entity_id: 'sun.sun', state: 'below_horizon', attributes: { azimuth: 25, elevation: -30 }, last_changed: '', last_updated: '' },
        'light.living_main': { entity_id: 'light.living_main', state: 'on', attributes: { friendly_name: '客厅主灯', brightness: 128, supported_color_modes: ['brightness'] }, last_changed: '', last_updated: '' },
        'sensor.living_temp': { entity_id: 'sensor.living_temp', state: '22.5', attributes: { friendly_name: '客厅温度', device_class: 'temperature', unit_of_measurement: '°C' }, last_changed: '', last_updated: '' },
        'sensor.living_hum': { entity_id: 'sensor.living_hum', state: '48', attributes: { friendly_name: '客厅湿度', device_class: 'humidity', unit_of_measurement: '%' }, last_changed: '', last_updated: '' },
        'sensor.living_power': { entity_id: 'sensor.living_power', state: '120', attributes: { friendly_name: '客厅功率', device_class: 'power', unit_of_measurement: 'W' }, last_changed: '', last_updated: '' },
        'sensor.nas_cpu': { entity_id: 'sensor.nas_cpu', state: '35', attributes: { friendly_name: 'CPU 使用率', unit_of_measurement: '%' }, last_changed: '', last_updated: '' },
        'sensor.nas_used': { entity_id: 'sensor.nas_used', state: '2.5', attributes: { friendly_name: '已用容量', unit_of_measurement: 'TB' }, last_changed: '', last_updated: '' },
        'sensor.nas_total': { entity_id: 'sensor.nas_total', state: '10', attributes: { friendly_name: '总容量', unit_of_measurement: 'TB' }, last_changed: '', last_updated: '' },
        'switch.nas_sync': { entity_id: 'switch.nas_sync', state: 'on', attributes: { friendly_name: '同步开关' }, last_changed: '', last_updated: '' },
      },
      callService(domain: string, service: string, data: unknown) {
        calls.push({ domain, service, data });
      },
    };

    const config = {
      type: 'custom:hass-dashboard-pro-v6',
      hdp_config: {
        dashboard: { name: '测试之家', icon: 'mdi:home' },
        home: {
          section_order: ['status_badges', 'environment', 'power_usage', 'favorites', 'summary'],
          hidden_sections: ['scene_3d'],
          hidden_info_cards: [],
        },
        visual: { theme: 'dark', border_radius: 20, colors: { primary: '#10B981' } },
        cards: {
          slots: {
            'home.custom.empty_slot': { order: 5 },
            'home.custom.nas': {
              order: 5,
              kind: 'custom',
              title: 'NAS 监控',
              yaml: [
                'type: custom:html-pro-card',
                'do_not_parse: true',
                'content: |',
                '  <style>.m{width:360px}</style>',
                '  <script>window.__XSS__ = true;</script>',
                '  <div class="m" onclick="window.__XSS__=true">',
                '    <span id="cpu" data-entity="sensor.nas_cpu" data-state-text data-unit="%"></span>',
                '    <span id="ratio" data-ratio-pct data-num-entity="sensor.nas_used" data-den-entity="sensor.nas_total"></span>',
                '    <div id="bar" data-bar-entity="sensor.nas_cpu" data-bar-max="100" data-bar-auto-color style="width:0%"></div>',
                '    <div id="pool" data-bar-num-entity="sensor.nas_used" data-bar-den-entity="sensor.nas_total" style="width:0%"></div>',
                '    <button id="tgl" data-entity="switch.nas_sync" data-action="toggle">切换</button>',
                '  </div>',
              ].join('\n'),
            },
          },
        },
      },
    };

    const app = document.createElement('hdp-v6-app') as any;
    app.config = config;
    app.hass = hass;
    document.body.appendChild(app);
    (window as any).__APP__ = app;
  });
  await page.waitForTimeout(200);
}

test.describe('v6 Dual-Engine Shell & AI Card Studio', () => {
  test('dashboard strategy preserves custom:hdp-v6-app card type after spreading config', async ({ page }) => {
    const bundle = fs.readFileSync(V6_BUNDLE, 'utf8');
    await page.setContent('<!doctype html><html><head><meta charset="utf-8" /></head><body></body></html>');
    await page.addScriptTag({ content: bundle, type: 'module' });
    await page.waitForFunction(() => Boolean(customElements.get('ll-strategy-dashboard-hass-dashboard-pro-v6')));
    const cardType = await page.evaluate(async () => {
      const ctor = customElements.get('ll-strategy-dashboard-hass-dashboard-pro-v6') as any;
      const result = await ctor.generate({ type: 'custom:hass-dashboard-pro-v6', hdp_config: { dashboard: { name: '测试' } } });
      return result?.views?.[0]?.cards?.[0]?.type || null;
    });
    expect(cardType).toBe('custom:hdp-v6-app');
  });

  test('renders paired Bento home, skips empty slots, and drives declarative AI card bindings safely', async ({ page }) => {
    await mountV6(page);
    const result = await page.evaluate(() => {
      const app = (window as any).__APP__;
      const sr = app.shadowRoot;
      const aiCards = sr.querySelectorAll('hdp-ai-card');
      const aiSr = aiCards[0].shadowRoot;
      const powerWrap = sr.querySelector('hdp-power-card').parentElement;
      const summaryWrap = sr.querySelector('hdp-summary-card').parentElement;
      return {
        welcomeText: sr.querySelector('hdp-welcome-card').shadowRoot.querySelector('.greeting').textContent.trim(),
        powerPaired: powerWrap.classList.contains('span-6'),
        summaryPaired: summaryWrap.classList.contains('span-6'),
        aiCount: aiCards.length,
        cpuText: aiSr.querySelector('#cpu').textContent.trim(),
        ratioText: aiSr.querySelector('#ratio').textContent.trim(),
        barWidth: aiSr.querySelector('#bar').style.width,
        poolWidth: aiSr.querySelector('#pool').style.width,
        xssRan: Boolean((window as any).__XSS__),
        hasScriptTag: Boolean(aiSr.querySelector('script')),
        hasOnclick: Boolean(aiSr.querySelector('[onclick]')),
      };
    });

    expect(result.welcomeText).toContain('测试之家');
    expect(result.powerPaired).toBe(true);
    expect(result.summaryPaired).toBe(true);
    expect(result.aiCount).toBe(1);
    expect(result.cpuText).toBe('35 %');
    expect(result.ratioText).toBe('25.0%');
    expect(result.barWidth).toBe('35%');
    expect(result.poolWidth).toBe('25%');
    expect(result.xssRan).toBe(false);
    expect(result.hasScriptTag).toBe(false);
    expect(result.hasOnclick).toBe(false);

    // Clicking AI card button invokes HA toggle service cleanly
    await page.evaluate(() => {
      const aiSr = (window as any).__APP__.shadowRoot.querySelector('hdp-ai-card').shadowRoot;
      aiSr.querySelector('#tgl').click();
    });
    const calls = await page.evaluate(() => (window as any).__CALLS__);
    expect(calls).toEqual([{ domain: 'switch', service: 'toggle', data: { entity_id: 'switch.nas_sync' } }]);
  });

  test('opens quick-control drawer, dims light, and closes with Escape', async ({ page }) => {
    await mountV6(page);
    await page.evaluate(() => {
      const pills = (window as any).__APP__.shadowRoot.querySelector('hdp-status-pills').shadowRoot.querySelectorAll('.pill');
      pills[0].click();
    });
    await page.waitForTimeout(150);

    const drawerVisible = await page.evaluate(() => Boolean((window as any).__APP__.shadowRoot.querySelector('.drawer')));
    expect(drawerVisible).toBe(true);

    await page.evaluate(() => {
      const tileSr = (window as any).__APP__.shadowRoot.querySelector('.drawer hdp-entity-tile').shadowRoot;
      const slider = tileSr.querySelector('input.slider') as HTMLInputElement;
      slider.value = '80';
      slider.dispatchEvent(new Event('change', { bubbles: true }));
    });
    const calls = await page.evaluate(() => (window as any).__CALLS__);
    expect(calls).toContainEqual({ domain: 'light', service: 'turn_on', data: { entity_id: 'light.living_main', brightness_pct: 80 } });

    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);
    const closed = await page.evaluate(() => !((window as any).__APP__.shadowRoot.querySelector('.drawer')));
    expect(closed).toBe(true);
  });

  test('AI Studio lists devices, prioritizes sensors in prompt, and saves a new HTML card live', async ({ page }) => {
    await mountV6(page);
    await page.evaluate(() => {
      const navBtns = Array.from((window as any).__APP__.shadowRoot.querySelector('hdp-sidebar').shadowRoot.querySelectorAll('.nav-item')) as HTMLElement[];
      navBtns.find((b) => b.textContent?.includes('AI 卡片工坊'))?.click();
    });
    await page.waitForTimeout(150);

    const promptText = await page.evaluate(() => {
      const studioSr = (window as any).__APP__.shadowRoot.querySelector('hdp-ai-studio').shadowRoot;
      return studioSr.querySelector('textarea').value;
    });
    expect(promptText).toContain('Test NAS');
    expect(promptText.indexOf('sensor.nas_cpu')).toBeLessThan(promptText.indexOf('switch.nas_sync'));

    // Switch to Tab 2, paste raw HTML, save
    await page.evaluate(() => {
      const studioSr = (window as any).__APP__.shadowRoot.querySelector('hdp-ai-studio').shadowRoot;
      (studioSr.querySelectorAll('.seg-btn')[1] as HTMLElement).click();
    });
    await page.waitForTimeout(100);
    await page.evaluate(() => {
      const studioSr = (window as any).__APP__.shadowRoot.querySelector('hdp-ai-studio').shadowRoot;
      const titleInput = studioSr.querySelector('input.input') as HTMLInputElement;
      titleInput.value = '新卡片';
      titleInput.dispatchEvent(new Event('input', { bubbles: true }));
      const ta = studioSr.querySelector('textarea.textarea') as HTMLTextAreaElement;
      ta.value = '<div class="new-ai" data-entity="sensor.living_temp" data-state-text data-unit="°C"></div>';
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      (studioSr.querySelector('.btn-primary') as HTMLElement).click();
    });
    await page.waitForTimeout(200);

    const aiCountAfter = await page.evaluate(() => (window as any).__APP__.shadowRoot.querySelectorAll('hdp-ai-card').length);
    expect(aiCountAfter).toBe(2);
  });

  test('Settings sheet generates themes, sets card skins/backgrounds, exports HDP1 share code, and filters Devices view', async ({ page }) => {
    await mountV6(page);
    await page.evaluate(() => {
      const navBtns = Array.from((window as any).__APP__.shadowRoot.querySelector('hdp-sidebar').shadowRoot.querySelectorAll('.nav-item')) as HTMLElement[];
      navBtns.find((b) => b.textContent?.includes('设置'))?.click();
    });
    await page.waitForTimeout(150);

    // Tab 1: Pick mood preset (极夜靛蓝 -> #6366F1 + glass) + Neon skin + custom card background
    await page.evaluate(() => {
      const s = (window as any).__APP__.shadowRoot.querySelector('hdp-settings-sheet').shadowRoot;
      const indigo = Array.from(s.querySelectorAll('.mood-card')).find((b: any) => b.textContent?.includes('极夜靛蓝')) as HTMLElement;
      indigo.click();
      const neon = Array.from(s.querySelectorAll('.pill-btn')).find((b: any) => b.textContent?.trim() === '霓虹') as HTMLElement;
      neon.click();
      const bgSelect = s.querySelector('select.select') as HTMLSelectElement;
      bgSelect.value = 'home.power_usage';
      bgSelect.dispatchEvent(new Event('change', { bubbles: true }));
      const inputs = Array.from(s.querySelectorAll('input.input')) as HTMLInputElement[];
      const bgInput = inputs.find((i) => i.placeholder.includes('独立背景图'));
      if (bgInput) {
        bgInput.value = 'https://example.com/power-bg.jpg';
        bgInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await page.waitForTimeout(100);

    // Tab 5: Export HDP1 share code then save
    const shareCode = await page.evaluate(async () => {
      const s = (window as any).__APP__.shadowRoot.querySelector('hdp-settings-sheet').shadowRoot;
      (s.querySelector('.tab-btn[data-tab="advanced"]') as HTMLElement).click();
      await new Promise((r) => setTimeout(r, 80));
      const buttons = Array.from(s.querySelectorAll('button')) as HTMLElement[];
      buttons.find((b) => b.textContent?.includes('导出分享码'))?.click();
      await new Promise((r) => setTimeout(r, 80));
      const code = (s.querySelector('textarea') as HTMLTextAreaElement).value;
      (s.querySelector('.btn-primary') as HTMLElement).click();
      return code;
    });
    await page.waitForTimeout(200);
    expect(shareCode.startsWith('HDP1.')).toBe(true);

    const applied = await page.evaluate(() => {
      const sr = (window as any).__APP__.shadowRoot;
      const appEl = sr.querySelector('.app');
      return {
        primary: appEl.style.getPropertyValue('--hdp-primary'),
        skin: appEl.getAttribute('data-card-style'),
        hasCardBg: Boolean(sr.querySelector('.slot-bg-layer')),
      };
    });
    expect(applied.primary).toBe('#6366F1');
    expect(applied.skin).toBe('neon');
    expect(applied.hasCardBg).toBe(true);

    // Switch to Devices view and search
    await page.evaluate(() => {
      const navBtns = Array.from((window as any).__APP__.shadowRoot.querySelector('hdp-sidebar').shadowRoot.querySelectorAll('.nav-item')) as HTMLElement[];
      navBtns.find((b) => b.textContent?.includes('设备'))?.click();
    });
    await page.waitForTimeout(150);
    await page.evaluate(() => {
      const sr = (window as any).__APP__.shadowRoot;
      const search = sr.querySelector('input.search-input') as HTMLInputElement;
      search.value = '客厅';
      search.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForTimeout(100);
    const matched = await page.evaluate(() => (window as any).__APP__.shadowRoot.querySelectorAll('main hdp-entity-tile').length);
    expect(matched).toBeGreaterThanOrEqual(3);
  });

  test('docks sidebar flush-left on ultrawide, localizes device chips in Chinese, and toggles fullscreen on double-click', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await mountV6(page);

    const sidebarLeft = await page.evaluate(() => {
      const sb = (window as any).__APP__.shadowRoot.querySelector('hdp-sidebar');
      return Math.round(sb.getBoundingClientRect().left);
    });
    expect(sidebarLeft).toBe(0);

    // Double-click welcome hero to enter fullscreen
    await page.evaluate(() => {
      const hero = (window as any).__APP__.shadowRoot.querySelector('hdp-welcome-card').shadowRoot.querySelector('.hero');
      hero.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, composed: true }));
    });
    await page.waitForTimeout(100);
    const fsActive = await page.evaluate(() => (window as any).__APP__.shadowRoot.querySelector('.app').getAttribute('data-fullscreen'));
    expect(fsActive).toBe('true');

    // Escape exits fullscreen
    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);
    const fsAfterEsc = await page.evaluate(() => (window as any).__APP__.shadowRoot.querySelector('.app').getAttribute('data-fullscreen'));
    expect(fsAfterEsc).toBe('false');

    // Double-click sidebar brand also enters fullscreen
    await page.evaluate(() => {
      const brand = (window as any).__APP__.shadowRoot.querySelector('hdp-sidebar').shadowRoot.querySelector('.brand');
      brand.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, composed: true }));
    });
    await page.waitForTimeout(100);
    const fsFromBrand = await page.evaluate(() => (window as any).__APP__.shadowRoot.querySelector('.app').getAttribute('data-fullscreen'));
    expect(fsFromBrand).toBe('true');

    // Switch to Devices view and verify domain filter chips are Chinese (not raw English)
    await page.keyboard.press('Escape');
    await page.evaluate(() => {
      const navBtns = Array.from((window as any).__APP__.shadowRoot.querySelector('hdp-sidebar').shadowRoot.querySelectorAll('.nav-item')) as HTMLElement[];
      navBtns.find((b) => b.textContent?.includes('设备'))?.click();
    });
    await page.waitForTimeout(150);
    const chipTexts = await page.evaluate(() => {
      return Array.from((window as any).__APP__.shadowRoot.querySelectorAll('.chip-row .chip')).map((el: any) => el.textContent.trim());
    });
    expect(chipTexts.some((t: string) => t.startsWith('传感器'))).toBe(true);
    expect(chipTexts.some((t: string) => t.startsWith('开关'))).toBe(true);
    expect(chipTexts.some((t: string) => t.startsWith('灯光'))).toBe(true);
    expect(chipTexts.some((t: string) => /^sensor\s*\(/i.test(t))).toBe(false);
    expect(chipTexts.some((t: string) => /^switch\s*\(/i.test(t))).toBe(false);
  });

  test('3D room "进入房间" opens the room drawer and customizer supports floorplan underlay tracing', async ({ page }) => {
    await mountV6(page);
    await page.evaluate(() => {
      const app = (window as any).__APP__;
      app.config = {
        ...app.config,
        hdp_config: {
          ...app.config.hdp_config,
          home: {
            ...app.config.hdp_config.home,
            section_order: ['welcome', 'scene_3d', 'status_badges'],
            hidden_sections: [],
          },
        },
      };
    });
    await page.waitForTimeout(350);

    // Click a room pill inside <hdp-scene3d-card> to open its popover
    const pillClicked = await page.evaluate(() => {
      const s3d = (window as any).__APP__.shadowRoot.querySelector('hdp-scene3d-card');
      const pill = s3d?.shadowRoot?.querySelector('[data-s3d-label]') as HTMLElement | null;
      if (!pill) return null;
      const areaId = pill.getAttribute('data-s3d-label');
      pill.click();
      return areaId;
    });
    expect(pillClicked).toBeTruthy();
    await page.waitForTimeout(150);

    // Click "进入房间" button in popover -> must open the <hdp-v6-app> room drawer
    const openClicked = await page.evaluate(() => {
      const s3d = (window as any).__APP__.shadowRoot.querySelector('hdp-scene3d-card');
      const btn = s3d?.shadowRoot?.querySelector('[data-s3d-open-area]') as HTMLElement | null;
      if (!btn) return false;
      btn.click();
      return true;
    });
    expect(openClicked).toBe(true);
    await page.waitForTimeout(180);

    const areaHeading = await page.evaluate(() => {
      return (window as any).__APP__.shadowRoot.querySelector('main h1')?.textContent?.trim() || '';
    });
    expect(areaHeading.length).toBeGreaterThan(0);

    // Return to home view
    await page.evaluate(() => {
      const navBtns = Array.from((window as any).__APP__.shadowRoot.querySelector('hdp-sidebar').shadowRoot.querySelectorAll('.nav-item')) as HTMLElement[];
      navBtns.find((b) => b.textContent?.includes('首页'))?.click();
    });
    await page.waitForTimeout(150);

    // Open 定制户型 modal and verify community search + underlay URL input + opacity
    await page.evaluate(() => {
      const s3d = (window as any).__APP__.shadowRoot.querySelector('hdp-scene3d-card');
      (s3d?.shadowRoot?.querySelector('[data-s3d-action="open-customizer"]') as HTMLElement)?.click();
    });
    await page.waitForTimeout(150);

    const modalInfo = await page.evaluate(() => {
      const modal = document.getElementById('hdp-scene3d-customizer-modal');
      if (!modal) return null;
      const urlInput = modal.querySelector('[data-s3c-underlay-url]') as HTMLInputElement;
      urlInput.value = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"></svg>';
      urlInput.dispatchEvent(new Event('change', { bubbles: true }));
      const img = modal.querySelector('.s3c-underlay-img') as HTMLImageElement | null;
      return {
        hasCommunitySearch: Boolean(modal.querySelector('[data-s3c-community]')),
        searchBtns: modal.querySelectorAll('[data-s3c-search]').length,
        hasUnderlayImg: Boolean(img),
        hasClearBtn: Boolean(modal.querySelector('[data-s3c-underlay-clear]')),
        hasDetectBtn: Boolean(modal.querySelector('[data-s3c-detect-rooms]')),
        hasFloorSelect: Boolean(modal.querySelector('[data-s3c-room-floor]')),
        hasVirtualBtn: Boolean(modal.querySelector('[data-s3c-auto-hide-virtual]')),
        hasGlbInput: Boolean(modal.querySelector('[data-s3c-glb-url]')),
        hasAiPromptBtn: Boolean(modal.querySelector('[data-s3c-copy-ai-prompt]')),
        hasJsonImportBtn: Boolean(modal.querySelector('[data-s3c-import-json]')),
        hasClosedSourceNote: modal.textContent?.includes('闭源商业接口') || false,
      };
    });
    expect(modalInfo).toEqual({
      hasCommunitySearch: true,
      searchBtns: 3,
      hasUnderlayImg: true,
      hasClearBtn: true,
      hasDetectBtn: true,
      hasFloorSelect: true,
      hasVirtualBtn: true,
      hasGlbInput: true,
      hasAiPromptBtn: true,
      hasJsonImportBtn: true,
      hasClosedSourceNote: false,
    });

    // Test importing a fenced JSON response directly in the modal
    const importResult = await page.evaluate(() => {
      const modal = document.getElementById('hdp-scene3d-customizer-modal')!;
      const ta = modal.querySelector('[data-s3c-json-input]') as HTMLTextAreaElement;
      ta.value = '```json\n{"north_angle":90,"rooms":[{"area_id":"living","room_type":"living","floor":1,"x":0,"y":0,"w":4.2,"h":3.6,"windows":["south","east"]}]}\n```';
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      (modal.querySelector('[data-s3c-import-json]') as HTMLElement).click();
      return {
        northDial: modal.querySelector('.s3c-compass-dial span:last-child')?.textContent?.trim(),
        blockMeta: modal.querySelector('[data-s3c-room="living"] small')?.textContent?.trim(),
      };
    });
    expect(importResult).toEqual({
      northDial: '90°',
      blockMeta: '4.2×3.6m · 2窗',
    });

    // v6.1: verify resize handle, floor spacing slider, entity picker, and direct drag update
    const v61Info = await page.evaluate(() => {
      const modal = document.getElementById('hdp-scene3d-customizer-modal')!;
      const spacing = modal.querySelector('[data-s3c-floor-spacing]') as HTMLInputElement;
      spacing.value = '3.6';
      spacing.dispatchEvent(new Event('input', { bubbles: true }));
      const details = modal.querySelector('[data-s3c-bind-details]') as HTMLDetailsElement;
      details.open = true;
      const checkbox = modal.querySelector('[data-s3c-bind-entity="light.living_main"]') as HTMLInputElement | null;
      if (checkbox) {
        checkbox.checked = true;
        checkbox.dispatchEvent(new Event('change', { bubbles: true }));
      }
      return {
        hasResizeHandle: Boolean(modal.querySelector('[data-s3c-resize="living"]')),
        spacingText: modal.querySelector('[data-s3c-floor-spacing-val]')?.textContent?.trim(),
        hasEntityPicker: Boolean(modal.querySelector('[data-s3c-bind-details]')),
        pinnedLightChecked: Boolean((modal.querySelector('[data-s3c-bind-entity="light.living_main"]') as HTMLInputElement | null)?.checked),
      };
    });
    expect(v61Info).toEqual({
      hasResizeHandle: true,
      spacingText: '3.6m',
      hasEntityPicker: true,
      pinnedLightChecked: true,
    });
  });

  test('Settings indicator-light toggle filters indicator LEDs from Home light pill and drawer', async ({ page }) => {
    await mountV6(page);
    await page.evaluate(() => {
      const app = (window as any).__APP__;
      app.hass = {
        ...app.hass,
        entities: {
          ...app.hass.entities,
          'light.living_socket_indicator_light': { entity_id: 'light.living_socket_indicator_light', device_id: null, area_id: 'living', platform: 'xiaomi', disabled_by: null, hidden_by: null },
        },
        states: {
          ...app.hass.states,
          'light.living_socket_indicator_light': { entity_id: 'light.living_socket_indicator_light', state: 'on', attributes: { friendly_name: '插座 指示灯' }, last_changed: '', last_updated: '' },
        },
      };
    });
    await page.waitForTimeout(150);

    // Open Settings -> 设备过滤 -> save (defaults to hiding indicator lights = true)
    await page.evaluate(async () => {
      const navBtns = Array.from((window as any).__APP__.shadowRoot.querySelector('hdp-sidebar').shadowRoot.querySelectorAll('.nav-item')) as HTMLElement[];
      navBtns.find((b) => b.textContent?.includes('设置'))?.click();
      await new Promise((r) => setTimeout(r, 100));
      const s = (window as any).__APP__.shadowRoot.querySelector('hdp-settings-sheet').shadowRoot;
      (s.querySelector('.tab-btn[data-tab="devices"]') as HTMLElement).click();
      await new Promise((r) => setTimeout(r, 80));
      (s.querySelector('.btn-primary') as HTMLElement).click();
    });
    await page.waitForTimeout(180);

    const lightCountHidden = await page.evaluate(() => {
      const pills = (window as any).__APP__.shadowRoot.querySelector('hdp-status-pills').shadowRoot.querySelectorAll('.pill');
      return pills[0]?.querySelector('.count')?.textContent?.trim();
    });
    expect(lightCountHidden).toBe('1');

    // Welcome hero must also exclude indicator light and safely call turn_off with explicit entity_id list
    const heroInfo = await page.evaluate(() => {
      const heroSr = (window as any).__APP__.shadowRoot.querySelector('hdp-welcome-card').shadowRoot;
      const btn = heroSr.querySelector('.pill-btn') as HTMLButtonElement | null;
      const text = btn?.textContent?.trim() || '';
      btn?.click();
      return { text, calls: (window as any).__CALLS__.slice(-1) };
    });
    expect(heroInfo.text).toContain('1 盏灯开启');
    expect(heroInfo.calls[0]).toEqual({
      domain: 'light',
      service: 'turn_off',
      data: { entity_id: ['light.living_main'] },
    });

    // Devices view: area select & status filter pills
    const deviceFilters = await page.evaluate(async () => {
      const navBtns = Array.from((window as any).__APP__.shadowRoot.querySelector('hdp-sidebar').shadowRoot.querySelectorAll('.nav-item')) as HTMLElement[];
      navBtns.find((b) => b.textContent?.includes('设备'))?.click();
      await new Promise((r) => setTimeout(r, 120));
      const sr = (window as any).__APP__.shadowRoot;
      const areaSelect = sr.querySelector('select[aria-label="按区域筛选"]') as HTMLSelectElement;
      areaSelect.value = 'living';
      areaSelect.dispatchEvent(new Event('change', { bubbles: true }));
      await new Promise((r) => setTimeout(r, 80));
      const livingCount = sr.querySelectorAll('main hdp-entity-tile').length;
      const activeChip = Array.from(sr.querySelectorAll('.toolbar .chip')).find((b: any) => b.textContent?.trim() === '运行中') as HTMLElement;
      activeChip.click();
      await new Promise((r) => setTimeout(r, 80));
      return { livingCount, livingActiveCount: sr.querySelectorAll('main hdp-entity-tile').length };
    });
    expect(deviceFilters.livingCount).toBeGreaterThanOrEqual(4);
    expect(deviceFilters.livingActiveCount).toBeGreaterThanOrEqual(1);
    expect(deviceFilters.livingActiveCount).toBeLessThan(deviceFilters.livingCount);
  });

  test('Blueprints view installs a starter template, persists it, and renders it as a dedicated page', async ({ page }) => {
    await mountV6(page);
    await page.evaluate(async () => {
      const navBtns = Array.from((window as any).__APP__.shadowRoot.querySelector('hdp-sidebar').shadowRoot.querySelectorAll('.nav-item')) as HTMLElement[];
      navBtns.find((b) => b.textContent?.includes('蓝图'))?.click();
      await new Promise((r) => setTimeout(r, 150));
      const bpSr = (window as any).__APP__.shadowRoot.querySelector('hdp-blueprints-view').shadowRoot;
      const useBtn = Array.from(bpSr.querySelectorAll('button')).find((b: any) => b.textContent?.includes('使用此模板')) as HTMLElement;
      useBtn.click();
      await new Promise((r) => setTimeout(r, 120));
      const saveBtn = Array.from(bpSr.querySelectorAll('button')).find((b: any) => b.textContent?.includes('保存并打开页面')) as HTMLElement;
      saveBtn.click();
    });
    await page.waitForTimeout(220);

    const bpCheck = await page.evaluate(() => {
      const sr = (window as any).__APP__.shadowRoot;
      const bpSr = sr.querySelector('hdp-blueprints-view')?.shadowRoot;
      const sidebarHasBp = Boolean(Array.from(sr.querySelector('hdp-sidebar').shadowRoot.querySelectorAll('.nav-item')).find((b: any) => b.textContent?.includes('环境监测看板')));
      return {
        pageTitle: bpSr?.querySelector('.title')?.textContent?.trim() || '',
        hasAiCard: Boolean(bpSr?.querySelector('hdp-ai-card')),
        sidebarHasBp,
      };
    });
    expect(bpCheck).toEqual({
      pageTitle: '环境监测看板',
      hasAiCard: true,
      sidebarHasBp: true,
    });
  });
});

async function replaceEntities(page: import('@playwright/test').Page, entries: [string, string][]) {
  await page.evaluate(async (items) => {
    const app = (window as any).__APP__;
    const states = Object.fromEntries(items.map(([id, state]) => [id, {
      entity_id: id, state, attributes: { friendly_name: id }, last_updated: '', last_changed: '',
    }]));
    const entities = Object.fromEntries(items.map(([id]) => [id, {
      entity_id: id, area_id: 'living', device_id: null, platform: 'test', disabled_by: null, hidden_by: null,
    }]));
    app.hass = { ...app.hass, states, entities };
    await app.updateComplete;
  }, entries);
}

test('locks require a fresh, explicit confirmation on the same entity', async ({ page }) => {
  await page.clock.install();
  await mountV6(page);
  await replaceEntities(page, [['lock.aaa', 'locked'], ['lock.bbb', 'locked']]);
  await page.locator('hdp-sidebar .nav-item').filter({ hasText: '设备' }).click();
  const tile = page.locator('main hdp-entity-tile').first();
  const action = tile.locator('.mini-pill').first();
  const calls = () => page.evaluate(() => (window as any).__CALLS__);
  await tile.locator('.icon-btn').click();
  expect(await calls()).toEqual([]);
  await action.click();
  await expect(action).toHaveText('确认解锁');
  await page.locator('main input[type=search]').fill('bbb');
  await expect(tile).toHaveJSProperty('entityId', 'lock.bbb');
  await expect(action).toHaveText('解锁');
  await action.click();
  await tile.getByText('取消').click();
  await expect(action).toHaveText('解锁');
  await action.click();
  await page.clock.fastForward(11000);
  await expect(action).toHaveText('解锁');
  await action.click();
  await replaceEntities(page, [['lock.bbb', 'unavailable']]);
  await expect(action).toHaveCount(0);
  await replaceEntities(page, [['lock.bbb', 'locked']]);
  await expect(action).toHaveText('解锁');
  await action.click();
  expect(await calls()).toEqual([]);
  await action.click();
  expect(await calls()).toEqual([{ domain: 'lock', service: 'unlock', data: { entity_id: 'lock.bbb' } }]);
});

test('alarm PIN does not follow a filtered or recycled tile', async ({ page }) => {
  await mountV6(page);
  await replaceEntities(page, [['alarm_control_panel.aaa', 'disarmed'], ['alarm_control_panel.bbb', 'disarmed']]);
  await page.locator('hdp-sidebar .nav-item').filter({ hasText: '设备' }).click();
  const search = page.locator('main input[type=search]');
  const pin = page.locator('main .pin-input').first();
  await pin.fill('1234');
  await search.fill('bbb');
  await expect(pin).toHaveValue('');
  await search.fill('');
  await expect(pin).toHaveValue('');
  await pin.fill('5678');
  await page.locator('main hdp-entity-tile').first().evaluate((tile: any) => { tile.entityId = 'alarm_control_panel.bbb'; });
  await expect(pin).toHaveValue('');
  expect(await page.evaluate(() => (window as any).__CALLS__)).toEqual([]);
});

test('restricted members lose desktop and mobile editors even on permission changes', async ({ page }) => {
  await mountV6(page);
  const sidebar = page.locator('hdp-sidebar');
  await sidebar.locator('.nav-item').filter({ hasText: '设置' }).click();
  await expect(page.locator('hdp-settings-sheet [role=dialog]')).toBeVisible();
  await page.evaluate(async () => {
    const app = (window as any).__APP__;
    app.config = { ...app.config, hdp_config: { ...app.config.hdp_config,
      permissions: { restrict_non_admin: true, restrict_settings: true },
    } };
    app.hass = { ...app.hass, user: { is_admin: false, name: 'Member' } };
    await app.updateComplete;
    const nav = app.shadowRoot.querySelector('hdp-sidebar');
    for (const event of ['hdp-open-settings', 'hdp-open-studio']) nav.dispatchEvent(new CustomEvent(event));
  });
  await expect(sidebar.locator('.nav-item, .m-btn').filter({ hasText: /设置|AI 卡片工坊/ })).toHaveCount(0);
  await expect(page.locator('hdp-settings-sheet')).toHaveJSProperty('open', false);
  await expect(page.locator('hdp-ai-studio')).toHaveJSProperty('open', false);
  await expect(page.locator('main .ai-edit-btn, main .new-ai-btn')).toHaveCount(0);
  await sidebar.locator('.nav-item').filter({ hasText: '蓝图' }).first().click();
  await expect(page.locator('hdp-blueprints-view')).toBeVisible();
  await expect(page.locator('hdp-blueprints-view button')).toHaveCount(0);
});

test('area and drawer paginate all 125 lights and reset limits on search', async ({ page }) => {
  await mountV6(page);
  await replaceEntities(page, Array.from({ length: 125 }, (_, i) => ['light.lamp_' + i, 'on']));
  await page.locator('hdp-status-pills .pill').first().click();
  const drawer = page.locator('.drawer');
  await expect(drawer.locator('hdp-entity-tile')).toHaveCount(120);
  await drawer.locator('.load-more').click();
  await expect(drawer.locator('hdp-entity-tile')).toHaveCount(125);
  await drawer.locator('input').fill('lamp_124');
  await expect(drawer.locator('hdp-entity-tile')).toHaveCount(1);
  await drawer.locator('input').fill('');
  await expect(drawer.locator('hdp-entity-tile')).toHaveCount(120);
  await drawer.locator('.icon-close').click();
  await page.locator('hdp-sidebar .nav-item').filter({ hasText: '客厅' }).first().click();
  const tiles = page.locator('main hdp-entity-tile');
  await expect(tiles).toHaveCount(60);
  await page.locator('main .load-more').click();
  await expect(tiles).toHaveCount(120);
  await page.locator('main .load-more').click();
  await expect(tiles).toHaveCount(125);
  expect(await tiles.evaluateAll(nodes => new Set(nodes.map((n: any) => n.entityId)).size)).toBe(125);
  await expect(page.locator('main .load-more')).toHaveCount(0);
  await page.locator('main input[type=search]').fill('lamp_124');
  await expect(tiles).toHaveCount(1);
  await page.locator('main input[type=search]').fill('');
  await expect(tiles).toHaveCount(60);
});

test('mounted 3D scene rebuilds when indicator visibility changes without a state update', async ({ page }) => {
  await mountV6(page);
  await replaceEntities(page, [['light.main', 'on'], ['light.lcd_backlight', 'on']]);
  const counts = await page.evaluate(async () => {
    const scene = document.createElement('hdp-scene3d-card') as any;
    scene.hass = (window as any).__APP__.hass;
    const counts = [];
    for (const hide of [true, false, true]) {
      scene.config = { type: 'custom:hass-dashboard-pro-v6', hdp_config: { devices: { hide_indicator_lights: hide } } };
      if (!scene.isConnected) document.body.appendChild(scene);
      await scene.updateComplete;
      const data = scene.shadowRoot.querySelector('[data-scene3d-payload]').getAttribute('data-scene3d-payload');
      counts.push(JSON.parse(data).available_entities.lights.length);
    }
    return counts;
  });
  expect(counts).toEqual([1, 2, 1]);
});

test.describe('v6 home weather', () => {
  test('subscribes once per stream, ignores stale callbacks and cleans up late subscriptions', async ({page}) => {
    await mountV6(page);
    await expect(page.locator('hdp-weather-card')).toHaveCount(0);
    await page.evaluate(() => {
      const w = window as any;
      const app = w.__APP__;
      w.streams = [];
      w.stops = [];
      const connection = {
        subscribeMessage(callback: any, message: any) {
          const id = w.streams.length;
          const stop = () => w.stops.push(id);
          return new Promise(resolve => {
            w.streams.push({ callback, message, ready: () => resolve(stop) });
            if (id !== 1) resolve(stop);
          });
        },
      };
      app.hass = { ...app.hass, connection, states: { ...app.hass.states,
        'weather.a': { state:'sunny', attributes:{friendly_name:'A 城', supported_features:3, temperature:32, temperature_unit:'°F'} },
        'weather.b': { state:'cloudy', attributes:{friendly_name:'B 城', supported_features:1, temperature:12} },
      } };
    });
    const card = page.locator('hdp-weather-card');
    await expect(card.locator('.now strong')).toHaveText('0°');
    const messages = await page.evaluate(() => (window as any).streams.map((s:any) => s.message));
    expect(messages).toEqual(['daily','hourly'].map(forecast_type => ({
      type:'weather/subscribe_forecast', entity_id:'weather.a', forecast_type,
    })));
    await page.evaluate(() => {
      const w = window as any;
      const app = w.__APP__;
      const datetime = new Date(Date.now() + 3600000).toISOString();
      w.streams[1].callback({ forecast:[{ datetime, temperature:50, condition:'rainy', precipitation_probability:70 }] });
      app.hass = { ...app.hass, states:{...app.hass.states, 'weather.a': {
        ...app.hass.states['weather.a'], state:'rainy',
      } } };
    });
    await expect(card.locator('.rain')).toContainText('70%');
    await card.locator('.weather').click();
    await expect(card.locator('.hours b')).toHaveText('10°');
    expect(await page.evaluate(() => (window as any).streams.length)).toBe(2);
    await page.evaluate(() => {
      const app = (window as any).__APP__;
      app.config = {...app.config, hdp_config:{...app.config.hdp_config, header:{weather_entity:'weather.b'}}};
    });
    await expect(card.locator('.place')).toContainText('B 城');
    await page.evaluate(() => {
      const w = window as any;
      w.streams[1].ready();
      const datetime = new Date(Date.now()+600000).toISOString();
      w.streams[1].callback({forecast:[{datetime,condition:'rainy',temperature:99}]});
      w.streams[2].callback({forecast:[{datetime,temperature:16,templow:0,condition:'sunny'}]});
    });
    await expect(card.locator('.hours')).toHaveCount(0);
    await expect(card.locator('.days small')).toHaveText('0°');
    await page.keyboard.press('Escape');
    await expect(card.locator('dialog')).not.toBeVisible();
    await page.evaluate(() => {
      const app = (window as any).__APP__;
      app.config = {...app.config, hdp_config:{...app.config.hdp_config,header:{show_weather:false}}};
    });
    await expect(card).toHaveCount(0);
    expect(await page.evaluate(() => (window as any).stops.sort())).toEqual([0,1,2]);
  });

  test('saves compact layout, keeps live observations without forecasts and fits narrow screens', async ({page}) => {
    await page.setViewportSize({width:1440,height:960});
    await mountV6(page);
    await page.evaluate(() => {
      const app = (window as any).__APP__;
      app.hass = {...app.hass, connection:{subscribeMessage:async()=>{throw Error('not supported');}},
        states:{...app.hass.states,'weather.home':{state:'snowy',attributes:{
          friendly_name:'家庭天气站', supported_features:3, temperature:-3, humidity:0,
        }}}};
    });
    const weather = page.locator('hdp-weather-card');
    const position = () => page.evaluate(() => {
      const root = (window as any).__APP__.shadowRoot;
      const card = root.querySelector('hdp-weather-card').getBoundingClientRect();
      const welcome = root.querySelector('hdp-welcome-card').getBoundingClientRect();
      return { beside:card.left >= welcome.right, below:card.top >= welcome.bottom, fits:card.right <= innerWidth };
    });
    await expect(weather).toBeVisible();
    expect((await position()).beside).toBe(true);
    // Only the two cards should paint surfaces. The gap must show the dashboard.
    const row = page.locator('.weather-row');
    await expect(row).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(row).toHaveCSS('background-image', 'none');
    await expect(row).toHaveCSS('border-width', '0px');
    await expect(row).toHaveCSS('box-shadow', 'none');
    await expect(row).toHaveCSS('backdrop-filter', 'none');
    await page.locator('hdp-sidebar .nav-item').filter({hasText:'设置'}).click();
    const settings = page.locator('hdp-settings-sheet');
    await settings.locator('[data-tab="home"]').click();
    await settings.getByLabel('天气实体').selectOption('weather.home');
    await settings.getByLabel('天气布局').selectOption('compact');
    await settings.getByRole('switch',{name:'天气背景动效'}).click();
    await settings.getByRole('switch',{name:'天气联动 3D 光影'}).click();
    await settings.locator('.btn-primary').click();
    await expect(weather).toHaveAttribute('layout','compact');
    await expect(weather.locator('.move')).toHaveCount(0);
    expect((await position()).below).toBe(true);
    const header = await page.evaluate(() => JSON.parse(localStorage.getItem('hdp_config') || '{}').header);
    expect(header).toMatchObject({weather_entity:'weather.home', weather_scene:false, weather_animation:false, weather_layout:'compact'});
    await page.setViewportSize({width:320,height:720});
    expect(await position()).toMatchObject({fits:true,below:true});
    await weather.locator('.weather').click();
    await expect(weather.locator('.obs')).toContainText('湿度 0%');
    await expect(weather.locator('.empty')).toHaveText('暂无预报数据');
    expect(await weather.locator('dialog').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await weather.locator('dialog button').click();
    await page.evaluate(() => {
      const app = (window as any).__APP__;
      app.hass = {...app.hass,states:{...app.hass.states,'weather.home':{state:'unavailable',attributes:{temperature:33}}}};
    });
    await expect(weather.locator('.now')).toContainText('暂无数据');
    await expect(weather.locator('.now')).not.toContainText('33');
  });

  test('floating weather follows only the selected station and clears the model on mobile', async ({page}) => {
    await page.setViewportSize({width:1440,height:960});
    await mountV6(page);
    await page.evaluate(() => {
      const app = (window as any).__APP__;
      app.config = {...app.config,hdp_config:{...app.config.hdp_config,
        header:{weather_layout:'floating',weather_entity:'weather.chosen'},
        home:{section_order:['scene_3d','welcome'],hidden_sections:[]}}};
      app.hass = {...app.hass,states:{...app.hass.states,
        'sun.sun':{state:'above_horizon',attributes:{azimuth:180,elevation:55}},
        'weather.chosen':{state:'sunny',attributes:{temperature:22}},
        'weather.other':{state:'cloudy',attributes:{temperature:15}},
      }};
    });
    const phase = page.locator('[data-s3d-solar-phase]');
    await expect(phase).toContainText('晴空');
    const weather = page.locator('hdp-weather-card');
    await expect(weather).toHaveCSS('position','absolute');
    await page.evaluate(() => {
      const app = (window as any).__APP__;
      app.hass = {...app.hass,states:{...app.hass.states,
        'weather.chosen':{state:'rainy',attributes:{temperature:19}},
        'weather.other':{state:'sunny',attributes:{temperature:23}},
      }};
    });
    await expect(phase).toContainText('阴雨');
    await expect(weather.locator('.now strong')).toHaveText('19°');
    await page.setViewportSize({width:390,height:844});
    await expect(weather).toHaveCSS('position','static');
    const rect = await weather.boundingBox();
    const scene = await page.locator('hdp-scene3d-card').boundingBox();
    expect(rect!.y + rect!.height).toBeLessThanOrEqual(scene!.y);
  });
});

test('shared device templates follow each room, preserve controls and reset by type', async ({page}) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await mountV6(page);
  await page.evaluate(() => {
    const app = (window as any).__APP__;
    const copy = 'light.living_main';
    const other = 'light.rack';
    app.hass = { ...app.hass,
      entities: { ...app.hass.entities, [other]: { ...app.hass.entities[copy], entity_id: other, area_id: 'rack' } },
      states: { ...app.hass.states, [other]: { ...app.hass.states[copy], entity_id: other,
        attributes: { friendly_name: '机柜灯', brightness: 42 } } },
    };
    app.config = { ...app.config, hdp_config: { ...app.config.hdp_config,
      home: { ...app.config.hdp_config.home, favorite_entities: [copy] },
    } };
  });
  const nav = page.locator('hdp-sidebar .nav-item');
  const sheet = page.locator('hdp-settings-sheet');
  const types = sheet.getByLabel('卡片设备类型');
  const editor = sheet.getByLabel('设备卡片模板', { exact: true });
  const open = async () => {
    await nav.filter({ hasText: '设置' }).click();
    await sheet.locator('[data-tab="devices"]').click();
    await types.selectOption('light');
  };
  const save = sheet.getByRole('button', { name: '保存并应用' });
  await open();
  await sheet.getByRole('button', { name: '使用示例' }).click();
  await expect(sheet.locator('.template-info')).toContainText('客厅主灯');
  await editor.fill('<b onclick="alert(1)">{{name}}</b>');
  await save.click();
  await expect(sheet).toContainText('请先修正');
  await editor.fill('<strong>{{area}} / {{name}}</strong><small>亮度 {{attr.brightness}}</small>');
  await sheet.getByLabel('预览设备').selectOption('light.rack');
  await expect(sheet.locator('.template-info')).toContainText('机柜 / 机柜灯');
  await types.selectOption('sensor');
  await editor.fill('<b>读数 {{state}}</b>');
  await types.selectOption('sensor.temperature');
  await editor.fill('<b>温度 {{state}}</b>');
  await save.click();
  const tiles = page.locator('main .template-info');
  await expect(tiles).toContainText('客厅 / 客厅主灯');
  await page.locator('hdp-status-pills .pill').filter({hasText:'灯光'}).click();
  await expect(page.locator('.drawer-scroll .template-info')).toHaveCount(2);
  await page.locator('.icon-close').click();
  await nav.filter({ hasText: '客厅' }).click();
  await expect(tiles.filter({hasText:'客厅主灯'})).toContainText('亮度 128');
  await expect(tiles.filter({hasText:'温度 22.5'})).toHaveCount(1);
  await expect(tiles.filter({hasText:'读数 48'})).toHaveCount(1);
  await nav.filter({ hasText: '机柜' }).click();
  await expect(tiles.filter({hasText:'机柜灯'})).toContainText('亮度 42');
  await page.locator('main .icon-btn[aria-label="切换 机柜灯"]').click();
  expect(await page.evaluate(() => (window as any).__CALLS__)).toEqual([
    { domain: 'light', service: 'toggle', data: { entity_id: 'light.rack' } },
  ]);
  await page.evaluate(() => {
    const app = (window as any).__APP__;
    const id = 'light.rack';
    app.hass = { ...app.hass, states: { ...app.hass.states, [id]: { ...app.hass.states[id],
      attributes: { friendly_name: '<img src=x>', brightness: 0 } } } };
  });
  await expect(tiles.filter({hasText:'<img src=x>'})).toContainText('亮度 0');
  await expect(tiles.locator('img')).toHaveCount(0);
  await nav.filter({hasText:'设备'}).first().click();
  await expect(tiles.filter({hasText:'亮度'})).toHaveCount(2);
  await page.evaluate(() => {
    const app = (window as any).__APP__;
    const id = 'light.new';
    app.hass = { ...app.hass,
      entities: { ...app.hass.entities, [id]: { ...app.hass.entities['light.rack'], entity_id: id } },
      states: { ...app.hass.states, [id]: { ...app.hass.states['light.rack'], entity_id: id,
        attributes: { friendly_name: '新增灯' } } },
    };
  });
  await expect(tiles.filter({hasText:'机柜 / 新增灯'})).toContainText('亮度 —');
  await open();
  await sheet.getByRole('button', {name:'恢复默认',exact:true}).click();
  await save.click();
  await expect(tiles.filter({hasText:'亮度'})).toHaveCount(0);
  await expect(tiles.filter({hasText:'温度 22.5'})).toHaveCount(1);
});

test('v5 slots hide and sort before paging and render live per-entity YAML', async ({page}) => {
  await mountV6(page);
  await replaceEntities(page, Array.from({length: 67}, (_, i) => ['light.lamp_' + i, 'on']));
  await page.evaluate(() => {
    const app = (window as any).__APP__;
    const card = (html: string, order = 0) => ({
      order, yaml: 'type: custom:html-pro-card\ncontent: |\n  <b class="marker">' + html + '</b>',
    });
    app.config = {...app.config, hdp_config: {...app.config.hdp_config,
      header: {show_time: false},
      cards: { slots: {
        'home.custom.last': card('last', 20),
        'home.custom.off': {...card('hidden'), enabled: false},
        'home.custom.first': card('first', 2),
        'entity.light.lamp_0': { enabled: false },
        'entity.light.lamp_66': card('$entity$ / $state$ / $area$', -2),
        'entity.light.lamp_65': {order: -1},
      }},
    }};
  });
  await expect(page.locator('main .marker')).toHaveText(['first', 'last']);
  await expect(page.locator('hdp-welcome-card .clock')).toHaveCount(0);
  for (const label of ['客厅', '设备']) {
    await page.locator('hdp-sidebar .nav-item').filter({hasText: label}).first().click();
    const grid = page.locator('main .tile-grid');
    await expect(grid.locator('.marker')).toHaveText('light.lamp_66 / on / 客厅');
    const tiles = grid.locator('hdp-entity-tile');
    await expect(tiles).toHaveCount(label === '客厅' ? 59 : 47);
    await expect(tiles.first()).toHaveJSProperty('entityId', 'light.lamp_65');
    await page.locator('main .load-more').click();
    await expect(tiles).toHaveCount(65);
    expect(await tiles.evaluateAll(els => els.some((el: any) => el.entityId === 'light.lamp_0'))).toBe(false);
  }
  await page.evaluate(() => {
    const app = (window as any).__APP__;
    const id = 'light.lamp_66';
    app.hass = {...app.hass, states: {...app.hass.states, [id]: {...app.hass.states[id], state:'off'}}};
  });
  await expect(page.locator('main .marker')).toHaveText('light.lamp_66 / off / 客厅');
});

test('v5 controls send scoped HA services and suppress unavailable controls', async ({page}) => {
  await mountV6(page);
  await replaceEntities(page, [
    ['humidifier.h','on'], ['valve.v','open'], ['timer.t','active'], ['counter.c','1'],
    ['input_text.s','old'], ['input_datetime.d','12:00:00'], ['water_heater.w','on'],
    ['light.l','on'], ['fan.f','on'], ['counter.offline','unavailable'],
  ]);
  await page.evaluate(() => {
    const app = (window as any).__APP__;
    const states = {...app.hass.states};
    const extra = {
      'humidifier.h': {humidity:40}, 'valve.v': {current_position:10, supported_features:15},
      'water_heater.w': {temperature:48, max_temp:48.5}, 'input_datetime.d': {has_time:true, has_date:false},
      'light.l': {effect_list:['pulse','off']}, 'fan.f': {preset_modes:['eco','sleep']},
    };
    for (const [id, attrs] of Object.entries(extra)) {
      states[id] = {...states[id], attributes:{...states[id].attributes, ...attrs}};
    }
    app.hass = {...app.hass, states};
  });
  await page.locator('hdp-sidebar .nav-item').filter({hasText:'设备'}).first().click();
  const main = page.locator('main');
  await expect(main.getByRole('button',{name:'加一'})).toHaveCount(1);
  await main.getByRole('button',{name:'加一'}).click();
  await main.getByRole('button',{name:'暂停',exact:true}).click();
  await main.getByLabel('升高水温').click();
  for (const [label, value] of [['目标湿度','55'], ['阀门开度','30'], ['input_text.s 文本','ok'], ['input_datetime.d 日期时间','18:30']]) {
    const input = main.getByLabel(label, {exact:true});
    await input.evaluate((el:HTMLInputElement, v) => {
      el.value = v;
      el.dispatchEvent(new Event('change', { bubbles:true }));
    }, value);
  }
  await main.getByLabel('灯光效果').selectOption('pulse');
  await main.getByLabel('风扇预设').selectOption('sleep');
  const calls = await page.evaluate(() => (window as any).__CALLS__);
  expect(calls.map((c:any) => [c.domain, c.service, c.data])).toEqual([
    ['counter','increment',{entity_id:'counter.c'}],
    ['timer','pause',{entity_id:'timer.t'}],
    ['water_heater','set_temperature',{entity_id:'water_heater.w',temperature:48.5}],
    ['humidifier','set_humidity',{entity_id:'humidifier.h',humidity:55}],
    ['valve','set_valve_position',{entity_id:'valve.v',position:30}],
    ['input_text','set_value',{entity_id:'input_text.s',value:'ok'}],
    ['input_datetime','set_datetime',{entity_id:'input_datetime.d',time:'18:30:00'}],
    ['light','turn_on',{entity_id:'light.l',effect:'pulse'}],
    ['fan','set_preset_mode',{entity_id:'fan.f',preset_mode:'sleep'}],
  ]);
});

test('v5 offline recovery retains drafts beyond five minutes and retries on reconnect', async ({page}) => {
  await mountV6(page);
  await page.evaluate(() => {
    history.replaceState({}, '', '/hdp-test/home');
    const w = window as any;
    const app = w.__APP__;
    w.writes = [];
    app.hass = {...app.hass, callWS: async (msg:any) => {
      if (!w.online) throw Error('offline');
      if (msg.type === 'lovelace/config/save') { w.writes.push(msg); return {}; }
      return {strategy: {...app.config, hdp_config:{...app.config.hdp_config,
        cards: {slots:{'home.custom.remote': {title:'Remote'}}}}}, title:'Unrelated'};
    }};
  });
  await page.locator('hdp-sidebar .nav-item').filter({hasText:'设置'}).click();
  const sheet = page.locator('hdp-settings-sheet');
  await sheet.getByLabel('首页名称').fill('离线草稿');
  await sheet.getByRole('button',{name:'保存并应用'}).click();
  await expect(page.getByRole('button',{name:'立即重试'})).toBeVisible();
  await page.evaluate(() => {
    const w = window as any;
    const originalNow = Date.now.bind(Date);
    Date.now = () => originalNow() + 301_000;
    const prev = w.__APP__;
    const next = w.__APP__ = document.createElement('hdp-v6-app');
    next.config = prev.config;
    next.hass = prev.hass;
    prev.replaceWith(next);
  });
  await expect(page.locator('hdp-welcome-card')).toContainText('离线草稿');
  await expect(page.getByRole('button',{name:'立即重试'})).toBeEnabled();
  await page.evaluate(() => { (window as any).online = true; window.dispatchEvent(new Event('online')); });
  await expect(page.getByRole('button',{name:'立即重试'})).toHaveCount(0);
  expect(await page.evaluate(() => (window as any).writes)).toMatchObject([{
    url_path:'hdp-test', config:{title:'Unrelated', strategy:{hdp_config:{
      dashboard:{name:'离线草稿'}, cards:{slots:{'home.custom.remote':{title:'Remote'}}},
    }}},
  }]);
});

test('v5 freeform keeps separate viewports, drag edits, undo and cancel', async ({page}) => {
  await page.setViewportSize({width:1440,height:960});
  await mountV6(page);
  await page.evaluate(() => {
    const app = (window as any).__APP__;
    const slots = app.config.hdp_config.cards.slots;
    app.config = {...app.config, hdp_config:{...app.config.hdp_config, cards:{
      layout:{mode:'freeform',canvas_width:900,tablet_canvas_width:600},slots:{...slots,
        'home.welcome':{freeform:{
          desktop:{x:12,y:0,width:600,height:240}, tablet:{x:10,y:0,width:450,height:250},
        }},
      },
    }}};
  });
  const panel = page.locator('.layout-free [data-key="home.welcome"]');
  await expect(panel).toHaveCSS('width','600px');
  const button = (name:string) => page.getByRole('button',{name,exact:true});
  await button('编辑首页布局').click();
  const handle = button('移动 home.welcome');
  const box = (await handle.boundingBox())!;
  await page.mouse.move(box.x+12,box.y+10);
  await page.mouse.down();
  await page.mouse.move(box.x+72,box.y+10,{steps:4});
  await page.mouse.up();
  await expect(panel).toHaveCSS('left','72px');
  await button('撤销').click();
  await expect(panel).toHaveCSS('left','12px');
  await button('重做').click();
  await button('调整大小 home.welcome').press('ArrowRight');
  await button('保存布局').click();
  await expect(panel).toHaveCSS('left','72px');
  await expect(panel).toHaveCSS('width','612px');
  await page.setViewportSize({width:960,height:900});
  await expect(panel).toHaveCSS('width','450px');
  await button('编辑首页布局').click();
  await handle.press('ArrowRight');
  await button('取消').click();
  await expect(panel).toHaveCSS('left','10px');
  await page.setViewportSize({width:390,height:840});
  await expect(panel).toHaveCount(0);
  await expect(page.locator('hdp-welcome-card')).toBeVisible();
  await expect(button('编辑首页布局')).toHaveCount(0);
});

test('v5 single device editor previews and saves YAML into the area view', async ({page}) => {
  await mountV6(page);
  await page.locator('hdp-sidebar .nav-item').filter({hasText:'设置'}).click();
  const sheet = page.locator('hdp-settings-sheet');
  await sheet.locator('[data-tab="devices"]').click();
  await sheet.getByLabel('卡片设备类型').selectOption('light');
  await sheet.locator('summary').filter({hasText:'仅设置当前设备'}).click();
  await sheet.getByLabel('单台设备 YAML').fill('type: custom:html-pro-card\ncontent: |\n  <b class="override">$name$ / $entity$</b>');
  await expect(sheet.locator('.override')).toContainText('客厅主灯 / light.living_main');
  await sheet.getByLabel('同类设备排序').fill('-10');
  await sheet.getByRole('button',{name:'保存并应用'}).click();
  await page.locator('hdp-sidebar .nav-item').filter({hasText:'客厅'}).first().click();
  await expect(page.locator('main .override')).toContainText('客厅主灯 / light.living_main');
});

test('v5 area layout can be initialized from the grid, saved, reopened and reset', async ({page}) => {
  await page.setViewportSize({width:1440,height:960});
  await mountV6(page);
  const room = page.locator('hdp-sidebar .nav-item').filter({hasText:'客厅'}).first();
  await room.click();
  const button = (name:string) => page.getByRole('button',{name,exact:true});
  const panel = page.locator('.layout-free [data-key="area.living.domain.light"]');
  await button('编辑区域布局').click();
  await expect(panel).toBeVisible();
  const initial = (await panel.boundingBox())!.width;
  await button('调整大小 area.living.domain.light').press('ArrowLeft');
  await button('保存布局').click();
  await expect(panel).toHaveCSS('width',Math.round(initial-12)+'px');
  await button('← 首页').click();
  await expect(page.locator('.layout-free')).toHaveCount(0);
  await room.click();
  await expect(panel).toHaveCSS('width',Math.round(initial-12)+'px');
  await button('编辑区域布局').click();
  await button('恢复网格').click();
  await expect(panel).toHaveCount(0);
  await expect(page.locator('main hdp-entity-tile').filter({hasText:'客厅主灯'})).toBeVisible();
});
