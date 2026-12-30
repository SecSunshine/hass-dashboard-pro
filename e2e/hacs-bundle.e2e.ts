import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const manifest = JSON.parse(readFileSync(resolve('hacs.json'), 'utf8'));
const bundle = readFileSync(resolve('dist', manifest.filename), 'utf8');
const native = readFileSync(resolve('dist/hass-dashboard-pro-v6.js'), 'utf8');

for (const [name, scripts] of [
  ['HACS module alone', [bundle]],
  ['native module before HACS', [native, bundle]],
  ['native module after HACS', [bundle, native]],
] as const) {
  test(name + ' registers both strategies exactly once', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('http://hdp.local/', route => route.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' }));
    await page.goto('http://hdp.local/');
    for (const [i, script] of scripts.entries()) {
      await page.addScriptTag({ type: 'module', content: script + '\nwindow.__loadedHdp = ' + (i + 1) + ';' });
      await page.waitForFunction(n => (window as any).__loadedHdp === n, i + 1);
    }
    const result = await page.evaluate(async () => {
      const strategies = (window as any).customStrategies.map((s: any) => s.type).sort();
      const types = ['hass-dashboard-pro', 'hass-dashboard-pro-v6'];
      const classes = types.map(t => customElements.get('ll-strategy-dashboard-' + t) as any);
      const config = await classes[1].generate({ type: 'custom:hass-dashboard-pro-v6' });
      const root = document.createElement(config.views[0].cards[0].type.replace('custom:', '')) as any;
      root.config = { type: 'custom:hass-dashboard-pro-v6' };
      root.hass = { states: { 'weather.home': { state: 'sunny', attributes: { temperature: 23 } } },
        areas: {}, devices: {}, entities: {}, floors: {} };
      document.body.append(root);
      await root.updateComplete;
      const weather = root.shadowRoot.querySelector('hdp-weather-card');
      await weather.updateComplete;
      return {
        strategies, registered: classes.every(c => typeof c.generate === 'function'),
        weather: weather.shadowRoot.querySelector('.now strong').textContent.trim(),
        scene: !!customElements.get('hdp-scene3d-card'),
      };
    });
    expect(result).toEqual({
      strategies: ['custom:hass-dashboard-pro', 'custom:hass-dashboard-pro-v6'],
      registered: true, weather: '23°', scene: true,
    });
    expect(errors).toEqual([]);
  });
}
