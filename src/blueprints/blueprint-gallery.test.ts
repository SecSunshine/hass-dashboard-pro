import { describe, expect, it } from 'vitest';
import { buildBlueprintGalleryHTML, buildImportModalHTML, generateBlueprintModalJS } from './blueprint-gallery';

describe('blueprint gallery rendering', () => {
  it('renders stable management markup for empty and sourced blueprints', () => {
    const emptyHTML = buildBlueprintGalleryHTML([]);
    expect(emptyHTML).toContain('<span class="bp-gallery-title">蓝图页面</span>');
    expect(emptyHTML).toContain('<div class="bp-empty-list">暂无蓝图页面，点击上方按钮导入</div>');
    expect(emptyHTML).toContain('data-action="import-online-template">在线库</button>');
    expect(emptyHTML).toContain('data-action="show-import-modal" data-import-mode="url"');
    expect(emptyHTML).not.toContain('onclick=');
    expect(emptyHTML).toContain('URL 导入');
    expect(emptyHTML).toContain('.bp-gallery-actions');
    expect(emptyHTML).toContain('flex-wrap: wrap');
    expect(emptyHTML).toContain('background: var(--hdp-control-bg, var(--hdp-card-bg, var(--ha-card-background, var(--card-background-color))));');
    expect(emptyHTML).toContain('background: var(--hdp-control-bg-hover, var(--hdp-primary-light));');
    expect(emptyHTML).toContain('background: var(--hdp-surface-card, var(--hdp-card-bg, var(--ha-card-background, var(--card-background-color))));');
    expect(emptyHTML).toContain('color: var(--hdp-text-inverse, var(--primary-background-color, Canvas));');
    expect(emptyHTML).toContain('@media (max-width: 720px)');
    expect(emptyHTML).toContain('flex: 1 1 120px');
    expect(emptyHTML).toContain('.bp-gallery-title {');
    expect(emptyHTML).toContain('min-width: 0;\n    overflow-wrap: anywhere;');
    expect(emptyHTML).toContain('.bp-item-name {');
    expect(emptyHTML).toContain('white-space: normal;\n    overflow-wrap: anywhere;');
    expect(emptyHTML).toContain('flex: 0 1 auto;\n    min-width: 0;');
    expect(emptyHTML).toContain('flex: 0 0 34px;');
    expect(emptyHTML).not.toContain('?/button>');
    expect(emptyHTML).not.toContain('?/div>');
    expect(emptyHTML).not.toMatch(/[^<]\/(div|span|button|option|a|textarea|label|select|input)>/);

    const sourcedHTML = buildBlueprintGalleryHTML([{
      id: 'weather',
      name: '天气',
      icon: 'mdi:weather-partly-cloudy',
      inputs: { entity: 'weather.home' },
      card: { type: 'custom:html-pro-card', content: '<div></div>' },
      blueprint_yaml: '',
      source: 'https://example.com/weather.yaml',
    }]);

    expect(sourcedHTML).toContain('<span>1 个输入</span>');
    expect(sourcedHTML).toContain('title="检查更新" data-action="check-blueprint-update"');
    expect(sourcedHTML).toContain('title="编辑输入" data-action="edit-blueprint"');
    expect(sourcedHTML).toContain('title="删除" data-action="remove-blueprint"');
    expect(sourcedHTML).toContain('data-blueprint-id="weather"');
    expect(sourcedHTML).not.toContain('onclick=');
  });

  it('uses overflow-safe import modal layout css', () => {
    const html = buildImportModalHTML();

    expect(html).toContain('padding: 16px;');
    expect(html).toContain('background: var(--hdp-overlay-bg, color-mix(in srgb, var(--hdp-text, CanvasText) 42%, transparent));');
    expect(html).toContain('background: var(--hdp-modal-bg, var(--hdp-bg, var(--ha-card-background, var(--card-background-color))));');
    expect(html).toContain('border-radius: var(--hdp-radius-lg, var(--hdp-radius, 14px));');
    expect(html).toContain('box-shadow: var(--hdp-shadow-elevated, var(--ha-card-box-shadow, 0 20px 60px color-mix(in srgb, var(--hdp-text, CanvasText) 16%, transparent)));');
    expect(html).toContain('background: var(--hdp-surface-card, var(--hdp-card-bg, var(--ha-card-background, var(--card-background-color))));');
    expect(html).toContain('backdrop-filter: blur(18px) saturate(140%);');
    expect(html).toContain('width: min(560px, 100%)');
    expect(html).toContain('max-height: calc(100vh - 32px)');
    expect(html).toContain('overflow-x: hidden');
    expect(html).toContain('box-sizing: border-box');
    expect(html).toContain('.bp-modal-input {');
    expect(html).toContain('width: 100%;\n    max-width: 100%;\n    min-width: 0;');
    expect(html).toContain('.bp-modal-actions {\n    display: flex;\n    flex-wrap: wrap;');
    expect(html).toContain('.bp-modal-actions .bp-btn {\n    flex: 0 1 auto;');
    expect(html).toContain('@media (max-width: 480px)');
    expect(html).toContain('.bp-modal-actions .bp-btn { flex: 1 1 120px; }');
  });

  it('does not abort when blueprint modal DOM nodes are missing', () => {
    const window = {} as any;
    const document = {
      getElementById: () => null,
      querySelectorAll: () => [],
      addEventListener: () => undefined,
    };
    const alerts: string[] = [];
    const code = generateBlueprintModalJS() + '\nreturn window;';
    const runtime = new Function(
      'window',
      'document',
      'alert',
      'confirm',
      'location',
      'Promise',
      'hdpShowView',
      'hdpBlueprintLoad',
      'hdpBlueprintParseMeta',
      'hdpBlueprintImportURL',
      'hdpBlueprintImportYAML',
      'hdpBlueprintAdd',
      'hdpBlueprintUpdateInputs',
      'hdpBlueprintRemove',
      'hdpBlueprintCheckUpdate',
      'hdpBlueprintResolveCard',
      'hdpBlueprintSave',
      code,
    )(
      window,
      document,
      (msg: string) => alerts.push(msg),
      () => true,
      { reload: () => undefined },
      Promise,
      () => undefined,
      () => [{ id: 'weather', name: 'Weather', inputs: {}, blueprint_yaml: 'meta:\n  inputs: {}' }],
      () => ({ inputs: {} }),
      () => undefined,
      () => null,
      () => undefined,
      () => undefined,
      () => undefined,
      () => undefined,
      (page: any) => page.card || {},
      () => Promise.resolve([]),
    );

    expect(() => runtime.hdpShowImportModal('url')).not.toThrow();
    expect(() => runtime.hdpConfirmImport()).not.toThrow();
    expect(() => runtime.hdpShowInputEditor('weather')).not.toThrow();
    expect(alerts.length).toBeGreaterThan(0);
  });

  it('waits for the latest blueprint save before reloading the gallery', () => {
    const js = generateBlueprintModalJS();

    expect(js).toContain('var latestSave = window.hdpLastBlueprintSave || Promise.resolve();');
    expect(js).toContain('Promise.resolve(latestSave).finally(function()');
    expect(js).not.toContain('setTimeout(function() {\n      location.reload();\n    }, 500);');
  });

  it('delegates blueprint management actions from declarative controls', () => {
    const listeners: Record<string, Array<(event: any) => void>> = {};
    const window = {} as any;
    const document = {
      getElementById: () => null,
      querySelectorAll: () => [],
      addEventListener: (type: string, listener: (event: any) => void) => {
        (listeners[type] ||= []).push(listener);
      },
    };
    const code = generateBlueprintModalJS() + '\nreturn window;';
    const runtime = new Function(
      'window', 'document', 'alert', 'confirm', 'location', 'Promise',
      'hdpBlueprintLoad', 'hdpBlueprintParseMeta', 'hdpBlueprintImportURL', 'hdpBlueprintImportYAML',
      'hdpBlueprintAdd', 'hdpBlueprintUpdateInputs', 'hdpBlueprintRemove', 'hdpBlueprintCheckUpdate',
      'hdpBlueprintResolveCard', 'hdpBlueprintSave', code,
    )(
      window, document, () => {}, () => true, { reload: () => {} }, Promise,
      () => [], () => ({ inputs: {} }), () => {}, () => null, () => {}, () => {}, () => {},
      () => {}, () => ({}), () => Promise.resolve([]),
    );
    const calls: string[] = [];
    runtime.hdpImportBuiltInTemplate = () => calls.push('built-in');
    runtime.hdpShowImportModal = (mode: string) => calls.push(`modal:${mode}`);
    runtime.hdpShowInputEditor = (id: string) => calls.push(`edit:${id}`);
    runtime.hdpCheckBlueprintUpdate = (id: string) => calls.push(`check:${id}`);
    runtime.hdpRemoveBlueprint = (id: string) => calls.push(`remove:${id}`);
    runtime.hdpCloseImportModal = () => calls.push('close');
    runtime.hdpConfirmImport = () => calls.push('confirm');
    const click = (attrs: Record<string, string>) => {
      const control = { getAttribute: (name: string) => attrs[name] ?? null };
      listeners.click[0]({
        target: { closest: () => control },
        preventDefault: () => {},
        stopPropagation: () => {},
      });
    };
    click({ 'data-action': 'import-built-in-template' });
    click({ 'data-action': 'show-import-modal', 'data-import-mode': 'url' });
    click({ 'data-action': 'edit-blueprint', 'data-blueprint-id': 'weather' });
    click({ 'data-action': 'check-blueprint-update', 'data-blueprint-id': 'weather' });
    click({ 'data-action': 'remove-blueprint', 'data-blueprint-id': 'weather' });
    click({ 'data-action': 'close-blueprint-modal' });
    click({ 'data-action': 'confirm-blueprint-import' });

    expect(calls).toEqual(['built-in', 'modal:url', 'edit:weather', 'check:weather', 'remove:weather', 'close', 'confirm']);
  });

  it('renders typed entity/area/boolean/number/icon pickers in input editor and saves typed values', () => {
    const fieldsRoot = { innerHTML: '' };
    const modal = { classList: { add: () => {}, remove: () => {} } };
    const savedUpdates: Array<{ id: string; inputs: Record<string, unknown> }> = [];
    const mockFields = [
      { type: 'text', value: 'light.living', getAttribute: (k: string) => ({ 'data-input-key': 'lamp', 'data-input-type': 'entity-picker' })[k] ?? null },
      { type: 'select-one', value: 'living', getAttribute: (k: string) => ({ 'data-input-key': 'room', 'data-input-type': 'area-picker' })[k] ?? null },
      { type: 'checkbox', checked: true, value: 'on', getAttribute: (k: string) => ({ 'data-input-key': 'enabled', 'data-input-type': 'boolean' })[k] ?? null },
      { type: 'number', value: '24.5', getAttribute: (k: string) => ({ 'data-input-key': 'target', 'data-input-type': 'number' })[k] ?? null },
    ];
    const windowStub = {} as any;
    const documentStub = {
      getElementById: (id: string) => {
        if (id === 'bp-import-modal') return modal;
        if (id === 'bp-input-fields') return fieldsRoot;
        return { style: {}, textContent: '', value: '' };
      },
      querySelectorAll: (sel: string) => sel === '#bp-input-fields [data-input-key]' ? mockFields : [],
      addEventListener: () => {},
    };
    const hassStub = {
      states: {
        'light.living': { entity_id: 'light.living', state: 'on', attributes: { friendly_name: 'Living Light' } },
        'switch.fan': { entity_id: 'switch.fan', state: 'off', attributes: { friendly_name: 'Fan' } },
      },
      areas: {
        living: { area_id: 'living', name: '客厅' },
        bedroom: { area_id: 'bedroom', name: '卧室' },
      },
    };
    const code = generateBlueprintModalJS() + '\nreturn window;';
    const runtime = new Function(
      'window', 'document', 'alert', 'confirm', 'location', 'Promise',
      'hdpFindHass', 'hdpBlueprintLoad', 'hdpBlueprintParseMeta', 'hdpBlueprintImportURL', 'hdpBlueprintImportYAML',
      'hdpBlueprintAdd', 'hdpBlueprintUpdateInputs', 'hdpBlueprintRemove', 'hdpBlueprintCheckUpdate',
      'hdpBlueprintResolveCard', 'hdpBlueprintSave', code,
    )(
      windowStub, documentStub, () => {}, () => true, { reload: () => {} }, Promise,
      () => hassStub,
      () => [{ id: 'bp1', name: 'Demo', blueprint_yaml: 'meta:\n  name: Demo', inputs: { lamp: 'light.living', room: 'living', enabled: true, target: 22 } }],
      () => ({
        inputs: {
          lamp: { name: 'Main Light', type: 'entity-picker', domain: 'light' },
          room: { name: 'Room', type: 'area-picker' },
          enabled: { name: 'Enable', type: 'boolean' },
          target: { name: 'Target', type: 'number' },
          icon: { name: 'Icon', type: 'icon-picker' },
        },
      }),
      () => {}, () => null, () => {},
      (id: string, inputs: Record<string, unknown>) => { savedUpdates.push({ id, inputs }); },
      () => {}, () => {}, () => ({}), () => Promise.resolve([]),
    );

    runtime.hdpShowInputEditor('bp1');

    expect(fieldsRoot.innerHTML).toContain('data-input-type="entity-picker" list="bp-ent-list-lamp"');
    expect(fieldsRoot.innerHTML).toContain('<option value="light.living">Living Light (light.living)</option>');
    expect(fieldsRoot.innerHTML).not.toContain('switch.fan');
    expect(fieldsRoot.innerHTML).toContain('<select name="hdp_blueprint_room" class="bp-modal-input" data-input-key="room" data-input-type="area-picker">');
    expect(fieldsRoot.innerHTML).toContain('<option value="living" selected>客厅</option>');
    expect(fieldsRoot.innerHTML).toContain('type="checkbox" name="hdp_blueprint_enabled" data-input-key="enabled" data-input-type="boolean" checked');
    expect(fieldsRoot.innerHTML).toContain('type="number" step="any" name="hdp_blueprint_target"');
    expect(fieldsRoot.innerHTML).toContain('id="bp-icons-datalist"');

    runtime.hdpSaveInputEditor();
    expect(savedUpdates).toEqual([{
      id: 'bp1',
      inputs: {
        lamp: 'light.living',
        room: 'living',
        enabled: true,
        target: 24.5,
      },
    }]);
  });
});
