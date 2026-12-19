import { describe, expect, it } from 'vitest';
import { generateBlueprintJS } from './blueprint-storage';
import { generateBlueprintRuntimeJS } from './blueprint-page';

describe('blueprint storage runtime', () => {
  it('normalizes stored blueprint pages and replaces duplicates by id', () => {
    const js = generateBlueprintJS();

    expect(js).toContain('function hdpNormalizeBlueprintPages(pages)');
    expect(js).toContain('if (!Array.isArray(pages)) return [];');
    expect(js).toContain("typeof page.id !== 'string'");
    expect(js).toContain('pages = hdpNormalizeBlueprintPages(pages);');
    expect(js).toContain('pages = pages.filter(function(p) { return p.id !== page.id; });');
  });

  it('returns a promise for blueprint saves so refresh can wait for Lovelace sync', () => {
    const js = generateBlueprintJS();

    expect(js).toContain('var savePromise = Promise.resolve(pages);');
    expect(js).toContain('savePromise = hdpSaveToLovelace(hdpCfg).then(function()');
    expect(js).toContain('window.hdpLastBlueprintSave = savePromise.catch(function(err)');
    expect(js).toContain('return window.hdpLastBlueprintSave;');
    expect(js).toContain('return hdpBlueprintSave(pages);');
    expect(js).toContain('hdpBlueprintAdd(page).then(function()');
  });

  it('hydrates blueprints from synced hdp_config, resolves special characters safely, and respects cancel', async () => {
    const store = new Map<string, string>();
    const savedConfigs: any[] = [];
    const windowStub: Record<string, any> = {
      location: { origin: 'http://localhost' },
    };
    const hdpLoadConfig = () => ({
      blueprints: {
        pages: [{
          id: 'synced_page',
          name: 'Synced Page',
          icon: 'mdi:puzzle',
          blueprint_yaml: 'meta:\n  name: Synced\ncard:\n  type: custom:html-pro-card\n  content: |\n    <div>$label$</div>',
          inputs: { label: 'Init' },
          card: { type: 'custom:html-pro-card', content: '<div>Init</div>' },
        }],
        replacements: { 'home.summary': 'synced_page' },
      },
    });
    const hdpSaveConfig = (partial: any) => { savedConfigs.push(partial); };
    let fetchedUrls: string[] = [];
    const fetchStub = (url: string) => {
      fetchedUrls.push(url);
      if (url.includes('404')) return Promise.resolve({ ok: false, status: 404, text: () => Promise.resolve('Not Found') });
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve([{ name: 'Template 1', url: 'https://example.com/t1.yaml' }]),
        text: () => Promise.resolve('meta:\n  name: T1'),
      });
    };

    new Function(
      'window',
      'localStorage',
      'hdpLoadConfig',
      'hdpSaveConfig',
      'fetch',
      'prompt',
      'alert',
      generateBlueprintJS(),
    )(
      windowStub,
      {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => { store.set(key, value); },
      },
      hdpLoadConfig,
      hdpSaveConfig,
      fetchStub,
      () => null,
      () => { throw new Error('alert should not be called on cancel'); },
    );

    // 1. Cross-device fallback reads synced pages when localStorage hdp_blueprints is empty
    const loaded = windowStub.hdpBlueprintLoad();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].id).toBe('synced_page');

    // 2. Saving preserves existing replacements instead of wiping them
    await windowStub.hdpBlueprintSave(loaded);
    expect(savedConfigs[0].blueprints.replacements).toEqual({ 'home.summary': 'synced_page' });

    // 3. Special characters in inputs do not corrupt resolved card object
    const resolved = windowStub.hdpBlueprintResolveCard({
      blueprint_yaml: 'meta:\n  name: Test\ncard:\n  type: custom:html-pro-card\n  content: |\n    <div>$label$</div>',
      inputs: { label: 'Quote "A" \\ Line\nBreak' },
    });
    expect(resolved.type).toBe('custom:html-pro-card');
    expect(resolved.content).toContain('Quote "A" \\ Line\nBreak');

    // 4. Canceling screenshot draft exits silently without alert
    expect(() => windowStub.hdpImportScreenshotDraft()).not.toThrow();

    // 5. HTTP error status rejects URL import cleanly
    const importError = await new Promise<string | undefined>(resolve => {
      windowStub.hdpBlueprintImportURL('https://example.com/404.yaml', (_page: any, err?: string) => resolve(err));
    });
    expect(importError).toBe('HTTP 404');
    expect(fetchedUrls).toContain('https://example.com/404.yaml');

    // 6. Client YAML parser supports block lists, inline arrays, and 2-space inputs
    const parsedMeta = windowStub.hdpBlueprintParseMeta([
      'meta:',
      '  name: Room Pack',
      'inputs:',
      '  lamp:',
      '    name: Lamp',
      '    type: entity-picker',
      '    domain: light',
      'card:',
      '  type: entities',
      '  tags: [alpha, 2, true]',
      '  entities:',
      '    - light.living',
      '    - entity: sensor.temp',
      '      name: Indoor',
    ].join('\n'));
    expect(parsedMeta.name).toBe('Room Pack');
    expect(parsedMeta.inputs.lamp).toMatchObject({ name: 'Lamp', type: 'entity-picker', domain: 'light' });
    expect(parsedMeta.card.tags).toEqual(['alpha', 2, true]);
    expect(parsedMeta.card.entities).toEqual([
      'light.living',
      { entity: 'sensor.temp', name: 'Indoor' },
    ]);
  });

  it('hydrates blueprints from hdpInitialSettingsConfig on fresh devices, preserves config on save, parses nested card YAML, and mounts native HA cards', async () => {
    const store = new Map<string, string>();
    const savedConfigs: any[] = [];
    const initialConfig = {
      dashboard: { name: 'My Synced Home', icon: 'mdi:home' },
      blueprints: {
        pages: [{
          id: 'bp_remote',
          name: 'Remote Page',
          icon: 'mdi:puzzle',
          blueprint_yaml: 'meta:\n  name: Remote Page\ncard:\n  type: entities',
          inputs: {},
          card: { type: 'entities' },
        }],
        replacements: { 'home.welcome': 'bp_remote' },
      },
    };
    const windowStub: Record<string, any> = {
      location: { origin: 'http://localhost' },
      hdpInitialSettingsConfig: initialConfig,
    };
    // Simulate default hdpLoadConfig returning empty blueprints when localStorage is empty
    const hdpLoadConfig = () => ({ blueprints: { pages: [], replacements: {} } });
    const hdpSaveConfig = (partial: any) => { savedConfigs.push(partial); return partial; };

    new Function(
      'window',
      'localStorage',
      'hdpLoadConfig',
      'hdpSaveConfig',
      'fetch',
      'prompt',
      'alert',
      generateBlueprintJS(),
    )(
      windowStub,
      {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => { store.set(key, value); },
      },
      hdpLoadConfig,
      hdpSaveConfig,
      () => Promise.resolve({ ok: true, text: () => Promise.resolve('') }),
      () => null,
      () => {},
    );

    const loaded = windowStub.hdpBlueprintLoad();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].id).toBe('bp_remote');

    await windowStub.hdpBlueprintSave(loaded);
    expect(savedConfigs[0].dashboard).toEqual({ name: 'My Synced Home', icon: 'mdi:home' });
    expect(savedConfigs[0].blueprints.replacements).toEqual({ 'home.welcome': 'bp_remote' });

    const nestedCard = windowStub.hdpBlueprintParseMeta([
      'meta:',
      '  name: Nested Card',
      'card:',
      '  type: custom:mod-card',
      '  card:',
      '    type: entities',
      '    title: Inner',
    ].join('\n'));
    expect(nestedCard.card.type).toBe('custom:mod-card');
    expect(nestedCard.card.card).toEqual({ type: 'entities', title: 'Inner' });

    // Native HA card mounting runtime
    const mountedEl: Record<string, any> = {};
    const hostAttrs = new Map<string, string>([
      ['data-card-config', JSON.stringify({ type: 'entities', entities: ['light.living'] })],
    ]);
    const hostChildren: any[] = [];
    const nativeHost: any = {
      innerHTML: '<div class="bp-card-placeholder"></div>',
      getAttribute: (k: string) => hostAttrs.get(k) ?? null,
      setAttribute: (k: string, v: string) => hostAttrs.set(k, v),
      removeAttribute: (k: string) => hostAttrs.delete(k),
      appendChild: (el: any) => { hostChildren.push(el); },
    };
    const rtWin: Record<string, any> = {
      hdpFindHass: () => ({ states: { 'light.living': { state: 'on' } } }),
      loadCardHelpers: () => Promise.resolve({
        createCardElement: (cfg: any) => {
          mountedEl.config = cfg;
          return mountedEl;
        },
      }),
    };
    const rtDoc = {
      readyState: 'loading',
      addEventListener: () => {},
      getElementById: () => ({
        querySelectorAll: (sel: string) => sel.includes('data-hdp-mounted')
          ? (hostAttrs.get('data-hdp-mounted') === 'true' ? [nativeHost] : [])
          : [nativeHost],
      }),
    };
    new Function('window', 'document', 'setTimeout', generateBlueprintRuntimeJS())(rtWin, rtDoc, setTimeout);
    const count = await rtWin.hdpMountNativeBlueprintCards();
    expect(count).toBe(1);
    expect(hostAttrs.get('data-hdp-mounted')).toBe('true');
    expect(mountedEl.config).toEqual({ type: 'entities', entities: ['light.living'] });
    expect(mountedEl.hass).toEqual({ states: { 'light.living': { state: 'on' } } });

    const nextHass = { states: { 'light.living': { state: 'off' } } };
    rtWin.hdpSyncNativeBlueprintCardsHass(nextHass);
    expect(mountedEl.hass).toEqual(nextHass);
  });
});
