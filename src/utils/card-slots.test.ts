import { describe, expect, it } from 'vitest';
import type { StrategyConfig } from '../types';
import { generateCardSlotEditorJS, getCardSlotCSS, resolveSlottedCard, resolveSlottedCardWithFallback, sortSlottedCards } from './card-slots';

describe('card slots', () => {
  it('wraps default cards with stable slot metadata', () => {
    const card = resolveSlottedCard({ type: 'custom:hass-dashboard-pro' }, 'home.summary', '<div>Default</div>', 'md', 2);

    expect(card.slotId).toBe('home.summary');
    expect(card.size).toBe('md');
    expect(card.order).toBe(2);
    expect(card.custom).toBe(false);
    expect(card.hidden).toBe(false);
    expect(card.html).toContain('data-card-slot="home.summary"');
    expect(card.html).toContain('data-card-slot-size="md"');
    expect(card.html).toContain('data-card-edit-action="yaml"');
    expect(card.html).toContain('data-slot-id="home.summary"');
    expect(card.html).toContain('aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight"');
    expect(card.html).not.toContain('onclick=');
    expect(card.html).not.toContain('onchange=');
    expect(card.html).toContain('<div>Default</div>');
  });

  it('prefers an entity slot and falls back to a legacy domain slot', () => {
    const domainConfig: StrategyConfig = {
      type: 'custom:hass-dashboard-pro',
      hdp_config: { cards: { slots: { 'entity.domain.light': { enabled: false } } } } as any,
    };
    const domainCard = resolveSlottedCardWithFallback(
      domainConfig,
      'entity.light.kitchen_counter',
      'entity.domain.light',
      '<div>Default</div>',
      'md',
    );
    expect(domainCard.slotId).toBe('entity.domain.light');
    expect(domainCard.hidden).toBe(true);

    const entityConfig: StrategyConfig = {
      type: 'custom:hass-dashboard-pro',
      hdp_config: { cards: { slots: {
        'entity.light.kitchen_counter': { enabled: true },
        'entity.domain.light': { enabled: false },
      } } } as any,
    };
    const entityCard = resolveSlottedCardWithFallback(
      entityConfig,
      'entity.light.kitchen_counter',
      'entity.domain.light',
      '<div>Default</div>',
      'md',
    );
    expect(entityCard.slotId).toBe('entity.light.kitchen_counter');
    expect(entityCard.hidden).toBe(false);
  });

  it('honors hidden, size and order slot settings', () => {
    const config: StrategyConfig = {
      type: 'custom:hass-dashboard-pro',
      hdp_config: {
        cards: {
          slots: {
            'home.summary': { enabled: false, size: 'wide', order: 9 },
          },
        },
      } as any,
    };

    const card = resolveSlottedCard(config, 'home.summary', '<div>Default</div>', 'md', 2);
    expect(card.hidden).toBe(true);
    expect(card.html).toBe('');
    expect(card.size).toBe('wide');
    expect(card.order).toBe(9);
  });

  it('resolves explicit card grid spans while preserving legacy size presets', () => {
    const card = resolveSlottedCard({
      type: 'custom:hass-dashboard-pro',
      hdp_config: { cards: { slots: {
        'home.summary': { size: 'wide', grid_columns: 3, grid_rows: 4 },
      } } } as any,
    }, 'home.summary', '<div>Default</div>', 'md');

    expect(card.size).toBe('wide');
    expect(card.gridSpan).toEqual({ columns: 3, rows: 4 });
  });

  it('exposes the resolved size to nested card slot layouts', () => {
    const card = resolveSlottedCard({ type: 'custom:hass-dashboard-pro' }, 'home.environment.temperature', '<div>Temperature</div>', 'sm');

    expect(card.html).toContain('data-card-slot="home.environment.temperature"');
    expect(card.html).toContain('data-card-slot-size="sm"');
    expect(card.html).toContain('<option value="sm" selected>sm</option>');
  });

  it('renders safe custom html-pro-card YAML and preserves declarative bindings', () => {
    const config: StrategyConfig = {
      type: 'custom:hass-dashboard-pro',
      hdp_config: {
        cards: {
          slots: {
            'home.summary': {
              yaml: [
                'type: custom:html-pro-card',
                'content: |',
                '  <section class="custom-card" data-entity="light.kitchen" data-action="toggle">Custom</section>',
              ].join('\n'),
            },
          },
        },
      } as any,
    };

    const card = resolveSlottedCard(config, 'home.summary', '<div>Default</div>', 'md');
    expect(card.custom).toBe(true);
    expect(card.html).toContain('data-card-custom="true"');
    expect(card.html).toContain('class="custom-card"');
    expect(card.html).toContain('data-entity="light.kitchen"');
    expect(card.html).toContain('data-action="toggle"');
    expect(card.html).not.toContain('<div>Default</div>');
  });

  it('binds entity slot placeholders to escaped render context', () => {
    const config: StrategyConfig = {
      type: 'custom:hass-dashboard-pro',
      hdp_config: {
        cards: {
          slots: {
            'entity.domain.sensor': {
              yaml: [
                'type: custom:html-pro-card',
                'content: |',
                '  <button data-entity="$entity$" data-action="more-info" aria-label="$name$" title="$area$">',
                '    $name$ · $state$ · $area$ · $domain$',
                '  </button>',
              ].join('\n'),
            },
          },
        },
      } as any,
    };

    const card = resolveSlottedCard(
      config,
      'entity.domain.sensor',
      '<div>Default</div>',
      'md',
      0,
      {
        entity: 'sensor.kitchen_temperature',
        name: '<img src=x onerror=alert(1)>',
        state: '22.2°C',
        area: 'Kitchen & Dining',
        domain: 'sensor',
      },
    );

    expect(card.html).toContain('data-entity="sensor.kitchen_temperature"');
    expect(card.html).toContain('data-action="more-info"');
    expect(card.html).toContain('aria-label="&lt;img src=x onerror=alert(1)&gt;"');
    expect(card.html).toContain('title="Kitchen &amp; Dining"');
    expect(card.html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(card.html).toContain('22.2°C');
    expect(card.html).toContain('Kitchen &amp; Dining');
    expect(card.html).not.toContain('<img src=x');
  });

  it('sanitizes unsafe custom YAML content before rendering', () => {
    const config: StrategyConfig = {
      type: 'custom:hass-dashboard-pro',
      hdp_config: {
        cards: {
          slots: {
            'home.summary': {
              yaml: [
                'type: custom:html-pro-card',
                'content: |',
                '  <div onclick="alert(1)" style="background-image:url(javascript:alert(1))">',
                '    <script>alert(1)</script>',
                '    <img src="javascript:alert(1)" onerror="alert(1)">',
                '  </div>',
              ].join('\n'),
            },
          },
        },
      } as any,
    };

    const card = resolveSlottedCard(config, 'home.summary', '<div>Default</div>', 'md');
    expect(card.html).not.toContain('<script>');
    expect(card.html).not.toContain('onclick="alert');
    expect(card.html).not.toContain('onerror=');
    expect(card.html).not.toContain('javascript:');
  });

  it('falls back to the default card when custom YAML is invalid or unsupported', () => {
    const config: StrategyConfig = {
      type: 'custom:hass-dashboard-pro',
      hdp_config: {
        cards: {
          slots: {
            'home.summary': {
              yaml: 'type: entities\nentities:\n  - light.kitchen',
            },
          },
        },
      } as any,
    };

    const card = resolveSlottedCard(config, 'home.summary', '<div>Default</div>', 'md');
    expect(card.custom).toBe(false);
    expect(card.html).toContain('自定义卡片解析失败：仅支持 type: custom:html-pro-card');
    expect(card.html).toContain('data-card-slot-error="home.summary"');
    expect(card.html).toContain('data-card-edit-action="reset"');
    expect(card.html).toContain('data-slot-id="home.summary"');
    expect(card.html).toContain('<div>Default</div>');
  });

  it('explains missing custom content and keeps a default fallback', () => {
    const config: StrategyConfig = {
      type: 'custom:hass-dashboard-pro',
      hdp_config: {
        cards: {
          slots: {
            'home.environment': {
              yaml: 'type: custom:html-pro-card\nname: Missing content',
            },
          },
        },
      } as any,
    };

    const card = resolveSlottedCard(config, 'home.environment', '<div>Environment</div>', 'md');
    expect(card.custom).toBe(false);
    expect(card.html).toContain('自定义卡片解析失败：需要 content: | 多行内容');
    expect(card.html).toContain('恢复默认');
    expect(card.html).toContain('<div>Environment</div>');
  });

  it('filters unsafe background URLs and marks image theme slots', () => {
    const unsafe = resolveSlottedCard({
      type: 'custom:hass-dashboard-pro',
      hdp_config: { cards: { slots: { 'home.summary': { background_image_url: 'javascript:alert(1)' } } } } as any,
    }, 'home.summary', '<div>Default</div>', 'md');
    const safe = resolveSlottedCard({
      type: 'custom:hass-dashboard-pro',
      hdp_config: { cards: { slots: { 'home.summary': { background_image_url: '/local/bg.jpg', theme_from_image: true } } } } as any,
    }, 'home.summary', '<div>Default</div>', 'md');

    expect(unsafe.html).not.toContain('javascript:alert');
    expect(unsafe.html).not.toContain('hdp-card-slot--image');
    expect(safe.html).toContain('hdp-card-slot--image');
    expect(safe.html).toContain('hdp-card-slot--theme-image');
    expect(safe.html).toContain('--hdp-slot-bg-image: url(/local/bg.jpg)');
  });

  it('sorts visible slots by order then slot id', () => {
    const cards = sortSlottedCards([
      { slotId: 'home.c', html: '', size: 'md', order: 2, hidden: false, custom: false },
      { slotId: 'home.a', html: '', size: 'md', order: 1, hidden: false, custom: false },
      { slotId: 'home.b', html: '', size: 'md', order: 1, hidden: false, custom: false },
      { slotId: 'home.hidden', html: '', size: 'md', order: 0, hidden: true, custom: false },
    ]);

    expect(cards.map(card => card.slotId)).toEqual(['home.a', 'home.b', 'home.c']);
  });

  it('delegates a single-card YAML action to the matching slot', () => {
    const listeners: Record<string, Array<(event: any) => void>> = {};
    const documentStub = {
      readyState: 'loading',
      addEventListener: (type: string, listener: (event: any) => void) => {
        (listeners[type] ||= []).push(listener);
      },
    };
    const windowStub: Record<string, any> = {};
    new Function(
      'window',
      'document',
      'localStorage',
      'Image',
      'prompt',
      'confirm',
      'location',
      'setTimeout',
      'clearTimeout',
      generateCardSlotEditorJS(),
    )(
      windowStub,
      documentStub,
      { getItem: () => null, setItem: () => {} },
      function ImageStub() {},
      () => null,
      () => false,
      { reload: () => {} },
      setTimeout,
      clearTimeout,
    );

    let openedSlot = '';
    windowStub.hdpEditCardSlotYAML = (slotId: string) => { openedSlot = slotId; };
    const control = {
      getAttribute: (name: string) => name === 'data-card-edit-action'
        ? 'yaml'
        : name === 'data-slot-id' ? 'home.environment' : null,
    };
    let prevented = false;
    let stopped = false;
    listeners.click[0]({
      target: { closest: () => control },
      preventDefault: () => { prevented = true; },
      stopPropagation: () => { stopped = true; },
    });

    expect(openedSlot).toBe('home.environment');
    expect(prevented).toBe(true);
    expect(stopped).toBe(true);
  });

  it('delegates every home edit toolbar command without inline handlers', () => {
    const listeners: Record<string, Array<(event: any) => void>> = {};
    const documentStub = {
      readyState: 'loading',
      addEventListener: (type: string, listener: (event: any) => void) => {
        (listeners[type] ||= []).push(listener);
      },
    };
    const windowStub: Record<string, any> = {};
    new Function(
      'window',
      'document',
      'localStorage',
      'Image',
      'prompt',
      'confirm',
      'location',
      'setTimeout',
      'clearTimeout',
      generateCardSlotEditorJS(),
    )(
      windowStub,
      documentStub,
      { getItem: () => null, setItem: () => {} },
      function ImageStub() {},
      () => null,
      () => false,
      { reload: () => {} },
      setTimeout,
      clearTimeout,
    );

    const calls: string[] = [];
    windowStub.hdpToggleCardEditMode = (force: boolean) => calls.push(`edit:${force}`);
    windowStub.hdpOpenAddCard = () => calls.push('add');
    windowStub.hdpOpenHiddenCardSlots = () => calls.push('hidden');
    windowStub.hdpToggleFreeformLayout = () => calls.push('freeform');
    windowStub.hdpToggleCardSnap = () => calls.push('snap');
    windowStub.hdpToggleCardCollisionPush = () => calls.push('collision-push');
    windowStub.hdpAlignCardsToGrid = () => calls.push('align');
    windowStub.hdpAutoArrangeCards = () => calls.push('arrange');
    windowStub.hdpUndoCardLayout = () => calls.push('undo');
    windowStub.hdpRedoCardLayout = () => calls.push('redo');
    windowStub.hdpSaveCardEdits = () => calls.push('save');
    windowStub.hdpCancelCardEdits = () => calls.push('cancel');

    [
      'enter-card-edit',
      'add-card',
      'manage-hidden-cards',
      'toggle-freeform-layout',
      'toggle-card-snap',
      'toggle-card-collision-push',
      'align-card-grid',
      'auto-arrange-cards',
      'undo-card-layout',
      'redo-card-layout',
      'save-card-edits',
      'cancel-card-edits',
    ].forEach(action => {
      const control = { getAttribute: (name: string) => name === 'data-action' ? action : null };
      listeners.click[0]({
        target: { closest: (selector: string) => selector.includes('hdp-home-edit-bar') ? control : null },
        preventDefault: () => {},
        stopPropagation: () => {},
      });
    });

    expect(calls).toEqual([
      'edit:true',
      'add',
      'hidden',
      'freeform',
      'snap',
      'collision-push',
      'align',
      'arrange',
      'undo',
      'redo',
      'save',
      'cancel',
    ]);
  });

  it('reloads the dashboard after canceling card edit drafts', () => {
    const documentStub = {
      readyState: 'loading',
      addEventListener: () => {},
    };
    const calls: string[] = [];
    const windowStub: Record<string, any> = {
      hdpCancelSettings: () => calls.push('cancel-settings'),
    };
    new Function(
      'window',
      'document',
      'localStorage',
      'Image',
      'prompt',
      'confirm',
      'location',
      'setTimeout',
      'clearTimeout',
      generateCardSlotEditorJS(),
    )(
      windowStub,
      documentStub,
      { getItem: () => null, setItem: () => {} },
      function ImageStub() {},
      () => null,
      () => false,
      { reload: () => calls.push('reload') },
      setTimeout,
      clearTimeout,
    );

    windowStub.hdpCancelCardEdits();

    expect(calls).toEqual(['cancel-settings', 'reload']);
  });

  it('binds dragging once per dashboard root after Home Assistant rebuilds it', () => {
    const documentStub = {
      readyState: 'loading',
      addEventListener: () => {},
    };
    const windowStub: Record<string, any> = {};
    new Function(
      'window',
      'document',
      'localStorage',
      'Image',
      'prompt',
      'confirm',
      'location',
      'setTimeout',
      'clearTimeout',
      `${generateCardSlotEditorJS()}\nwindow.testInitCardSlotDragging = hdpInitCardSlotDragging;`,
    )(
      windowStub,
      documentStub,
      { getItem: () => null, setItem: () => {} },
      function ImageStub() {},
      () => null,
      () => false,
      { reload: () => {} },
      setTimeout,
      clearTimeout,
    );

    const createRoot = () => {
      const listeners: Record<string, Array<(event: any) => void>> = {};
      return {
        listeners,
        classList: { contains: () => true },
        addEventListener: (type: string, listener: (event: any) => void) => {
          (listeners[type] ||= []).push(listener);
        },
      };
    };
    const firstRoot = createRoot();
    const rebuiltRoot = createRoot();

    windowStub.testInitCardSlotDragging(firstRoot);
    windowStub.testInitCardSlotDragging(firstRoot);
    windowStub.testInitCardSlotDragging(rebuiltRoot);

    ['dragstart', 'dragover', 'drop', 'dragend', 'pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'keydown'].forEach(type => {
      expect(firstRoot.listeners[type]).toHaveLength(1);
      expect(rebuiltRoot.listeners[type]).toHaveLength(1);
    });
    expect(windowStub.hdpCardSlotDragReady).toBe(true);
  });

  it('migrates a legacy home grid into desktop and tablet freeform drafts without discarding spans', () => {
    const draft: any = {
      cards: {
        slots: {
          'home.welcome': { grid_columns: 2, grid_rows: 2 },
          'home.summary': { grid_columns: 2, grid_rows: 2 },
        },
        layout: { mode: 'grid' },
      },
    };
    const createStyle = () => {
      const values: Record<string, string> = {};
      return {
        values,
        setProperty: (name: string, value: string) => { values[name] = value; },
        removeProperty: (name: string) => { delete values[name]; },
      };
    };
    const homeAttrs: Record<string, string> = { 'data-hdp-layout-mode': 'grid' };
    const home: any = {
      children: [] as any[],
      clientWidth: 1200,
      style: createStyle(),
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 1200, height: 500 }),
      getAttribute: (name: string) => homeAttrs[name] || null,
      setAttribute: (name: string, value: string) => { homeAttrs[name] = value; },
      querySelector: () => null,
    };
    const createWrapper = (slotId: string, left: number, top: number, width: number, height: number) => {
      const attrs: Record<string, string> = {};
      const card = { getAttribute: (name: string) => name === 'data-card-slot' ? slotId : null };
      return {
        parentNode: home,
        classList: { contains: (name: string) => name === 'hdp-bento' },
        style: createStyle(),
        getBoundingClientRect: () => ({ left, top, width, height }),
        getAttribute: (name: string) => attrs[name] || null,
        setAttribute: (name: string, value: string) => { attrs[name] = value; },
        querySelector: (selector: string) => selector === '[data-card-slot]' ? card : null,
      };
    };
    home.children = [
      createWrapper('home.welcome', 0, 0, 580, 220),
      createWrapper('home.summary', 592, 0, 580, 220),
    ];
    const documentStub: any = {
      readyState: 'loading',
      addEventListener: () => {},
      querySelector: (selector: string) => selector === '.hdp-home-content' ? home : null,
      querySelectorAll: () => [],
      getElementById: () => null,
    };
    const windowStub: Record<string, any> = {
      innerWidth: 1280,
      hdpGetSettingsDraft: () => draft,
    };
    new Function(
      'window',
      'document',
      'localStorage',
      'Image',
      'prompt',
      'confirm',
      'location',
      'setTimeout',
      'clearTimeout',
      `${generateCardSlotEditorJS()}
window.testMigrateHomeToFreeform = hdpMigrateHomeToFreeform;
window.testResizeFreeformRect = hdpResizeFreeformRect;
window.testSanitizeFreeformRect = hdpSanitizeFreeformRect;
window.testPackFreeformItems = hdpPackFreeformItems;`,
    )(
      windowStub,
      documentStub,
      { getItem: () => null, setItem: () => {} },
      function ImageStub() {},
      () => null,
      () => false,
      { reload: () => {} },
      setTimeout,
      clearTimeout,
    );

    windowStub.testMigrateHomeToFreeform(home);

    expect(draft.cards.layout.mode).toBe('freeform');
    expect(draft.cards.slots['home.welcome'].freeform.desktop).toEqual({ x: 0, y: 0, width: 580, height: 220 });
    expect(draft.cards.slots['home.welcome'].freeform.tablet).toBeDefined();
    expect(draft.cards.slots['home.summary'].freeform.tablet.width).toBeLessThanOrEqual(864);
    expect(draft.cards.slots['home.welcome'].grid_columns).toBe(2);
    expect(draft.cards.slots['home.welcome'].grid_rows).toBe(2);
    expect(homeAttrs['data-hdp-layout-mode']).toBe('freeform');
    expect(home.style.values['--hdp-freeform-canvas-height']).toBe('320px');
    const tabletRects = Object.values(draft.cards.slots).map((slot: any) => slot.freeform.tablet);
    expect(tabletRects[0].x + tabletRects[0].width + 12).toBeLessThanOrEqual(tabletRects[1].x);
    expect(windowStub.testSanitizeFreeformRect(
      { x: 1100, y: -20, width: 360.4, height: 70 },
      1200,
    )).toEqual({ x: 840, y: 0, width: 360, height: 96 });
    const packed = windowStub.testPackFreeformItems([
      { slotId: 'welcome', rect: { width: 580, height: 220 } },
      { slotId: 'environment', rect: { width: 280, height: 180 } },
      { slotId: 'summary', rect: { width: 280, height: 180 } },
    ], 1200, 1200);
    expect(packed).toEqual({
      welcome: { x: 0, y: 0, width: 580, height: 220 },
      environment: { x: 592, y: 0, width: 280, height: 180 },
      summary: { x: 884, y: 0, width: 280, height: 180 },
    });
    const startRect = { x: 100, y: 80, width: 300, height: 200 };
    const expectedByEdge = {
      n: { x: 100, y: 120, width: 300, height: 160 },
      ne: { x: 100, y: 120, width: 350, height: 160 },
      e: { x: 100, y: 80, width: 350, height: 200 },
      se: { x: 100, y: 80, width: 350, height: 240 },
      s: { x: 100, y: 80, width: 300, height: 240 },
      sw: { x: 150, y: 80, width: 250, height: 240 },
      w: { x: 150, y: 80, width: 250, height: 200 },
      nw: { x: 150, y: 120, width: 250, height: 160 },
    };
    Object.entries(expectedByEdge).forEach(([edge, expected]) => {
      expect(windowStub.testResizeFreeformRect(startRect, 50, 40, edge, 1000)).toEqual(expected);
    });
  });

  it('moves the active card out of overlap when pushing peers is disabled', () => {
    const windowStub: Record<string, any> = {};
    new Function(
      'window',
      'document',
      'localStorage',
      'Image',
      'prompt',
      'confirm',
      'location',
      'setTimeout',
      'clearTimeout',
      `${generateCardSlotEditorJS()}\nwindow.testResolveFreeformDrop = hdpResolveFreeformDrop;`,
    )(
      windowStub,
      { readyState: 'loading', addEventListener: () => {} },
      { getItem: () => null, setItem: () => {} },
      function ImageStub() {},
      () => null,
      () => false,
      { reload: () => {} },
      setTimeout,
      clearTimeout,
    );

    const active = { x: 100, y: 80, width: 300, height: 180 };
    const peers = [
      { x: 280, y: 40, width: 320, height: 200 },
      { x: 100, y: 252, width: 280, height: 160 },
    ];

    expect(windowStub.testResolveFreeformDrop(active, peers, 1000, 12, false))
      .toEqual({ x: 100, y: 424, width: 300, height: 180 });
    expect(windowStub.testResolveFreeformDrop(active, peers, 1000, 12, true)).toEqual(active);
  });

  it('snaps movement and resizing to the vertical canvas center and bottom edge', () => {
    const windowStub: Record<string, any> = {};
    new Function(
      'window',
      'document',
      'localStorage',
      'Image',
      'prompt',
      'confirm',
      'location',
      'setTimeout',
      'clearTimeout',
      `${generateCardSlotEditorJS()}
window.testSnapFreeformRect = hdpSnapFreeformRect;
window.testSnapFreeformResizeRect = hdpSnapFreeformResizeRect;`,
    )(
      windowStub,
      { readyState: 'loading', addEventListener: () => {} },
      { getItem: () => null, setItem: () => {} },
      function ImageStub() {},
      () => null,
      () => false,
      { reload: () => {} },
      setTimeout,
      clearTimeout,
    );

    expect(windowStub.testSnapFreeformRect(
      { x: 100, y: 242, width: 200, height: 100 },
      [],
      1000,
      true,
      10,
      600,
    )).toMatchObject({
      rect: { x: 100, y: 244, width: 200, height: 100 },
      guideY: 294,
    });
    expect(windowStub.testSnapFreeformResizeRect(
      { x: 100, y: 300, width: 200, height: 285 },
      [],
      1000,
      true,
      10,
      's',
      600,
    )).toMatchObject({
      rect: { x: 100, y: 300, width: 200, height: 288 },
      guideY: 588,
    });
    expect(windowStub.testSnapFreeformRect(
      { x: 305, y: 195, width: 290, height: 180 },
      [{ x: 0, y: 0, width: 300, height: 190 }],
      1200,
      true,
      10,
      600,
    )).toMatchObject({
      rect: { x: 300, y: 190, width: 290, height: 180 },
      guideX: 300,
      guideY: 190,
    });
  });

  it('keeps zero snap distance and clamps invalid runtime values', () => {
    const windowStub: Record<string, any> = {};
    new Function(
      'window',
      'document',
      'localStorage',
      'Image',
      'prompt',
      'confirm',
      'location',
      'setTimeout',
      'clearTimeout',
      `${generateCardSlotEditorJS()}\nwindow.testNormalizeSnapDistance = hdpNormalizeSnapDistance;`,
    )(
      windowStub,
      { readyState: 'loading', addEventListener: () => {} },
      { getItem: () => null, setItem: () => {} },
      function ImageStub() {},
      () => null,
      () => false,
      { reload: () => {} },
      setTimeout,
      clearTimeout,
    );

    expect(windowStub.testNormalizeSnapDistance(0)).toBe(0);
    expect(windowStub.testNormalizeSnapDistance(-4)).toBe(0);
    expect(windowStub.testNormalizeSnapDistance(100)).toBe(40);
    expect(windowStub.testNormalizeSnapDistance('invalid')).toBe(10);
  });

  it('aligns cards to a 12px grid without introducing overlap', () => {
    const windowStub: Record<string, any> = {};
    new Function(
      'window',
      'document',
      'localStorage',
      'Image',
      'prompt',
      'confirm',
      'location',
      'setTimeout',
      'clearTimeout',
      `${generateCardSlotEditorJS()}\nwindow.testAlignFreeformRectsToGrid = hdpAlignFreeformRectsToGrid;`,
    )(
      windowStub,
      { readyState: 'loading', addEventListener: () => {} },
      { getItem: () => null, setItem: () => {} },
      function ImageStub() {},
      () => null,
      () => false,
      { reload: () => {} },
      setTimeout,
      clearTimeout,
    );

    const aligned = windowStub.testAlignFreeformRectsToGrid([
      { slotId: 'first', rect: { x: 7, y: 0, width: 151, height: 100 } },
      { slotId: 'second', rect: { x: 159, y: 0, width: 150, height: 100 } },
    ], 1000, 12);

    expect(aligned.first).toEqual({ x: 12, y: 0, width: 156, height: 96 });
    expect(aligned.second).toEqual({ x: 156, y: 108, width: 156, height: 96 });
    Object.values(aligned).forEach((rect: any) => {
      expect([rect.x, rect.y, rect.width, rect.height].every(value => value % 12 === 0)).toBe(true);
    });
  });

  it('persists arbitrary pixel movement and southeast resizing in the draft', () => {
    const draft: any = {
      cards: {
        slots: {
          'home.summary': {
            freeform: {
              desktop: { x: 20, y: 30, width: 300, height: 180 },
            },
          },
        },
        layout: { mode: 'freeform', snap_enabled: false, collision_push: false },
      },
    };
    const rect = { x: 20, y: 30, width: 300, height: 180 };
    const style = {
      setProperty(name: string, value: string) {
        const numeric = Number.parseFloat(value);
        if (name === '--hdp-ff-x') rect.x = numeric;
        if (name === '--hdp-ff-y') rect.y = numeric;
        if (name === '--hdp-ff-width') rect.width = numeric;
        if (name === '--hdp-ff-height') rect.height = numeric;
      },
      removeProperty: () => {},
    };
    const card: any = {
      parentNode: null,
      getAttribute: (name: string) => name === 'data-card-slot' ? 'home.summary' : null,
    };
    const wrapper: any = {
      parentNode: null,
      style,
      classList: { contains: (name: string) => name === 'hdp-bento', add: () => {}, remove: () => {} },
      getAttribute: () => null,
      setAttribute: () => {},
      removeAttribute: () => {},
      querySelector: (selector: string) => selector === '[data-card-slot]' ? card : null,
      getBoundingClientRect: () => ({ left: rect.x, top: rect.y, width: rect.width, height: rect.height }),
    };
    card.parentNode = wrapper;
    const homeAttrs: Record<string, string> = { 'data-hdp-layout-mode': 'freeform' };
    const home: any = {
      children: [wrapper],
      clientWidth: 1000,
      classList: { contains: (name: string) => name === 'hdp-home-content' },
      style: { setProperty: () => {}, removeProperty: () => {} },
      getAttribute: (name: string) => homeAttrs[name] || null,
      setAttribute: (name: string, value: string) => { homeAttrs[name] = value; },
      querySelector: () => null,
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 1000, height: 600 }),
    };
    wrapper.parentNode = home;
    const listeners: Record<string, Array<(event: any) => void>> = {};
    const root: any = {
      classList: { contains: (name: string) => name === 'hdp-root--card-edit' },
      addEventListener: (type: string, listener: (event: any) => void) => { (listeners[type] ||= []).push(listener); },
    };
    const createHandle = (action: 'drag' | 'resize') => {
      const handle: any = {
        getAttribute: (name: string) => name === 'data-card-edit-action'
          ? action
          : name === 'data-slot-id'
            ? 'home.summary'
            : name === 'data-resize-edge' && action === 'resize' ? 'se' : null,
        setPointerCapture: () => {},
        releasePointerCapture: () => {},
      };
      handle.closest = (selector: string) => selector === '[data-card-edit-action]'
        ? handle
        : selector === '[data-card-slot]' ? card : null;
      return handle;
    };
    const documentStub: any = {
      readyState: 'loading',
      addEventListener: () => {},
      querySelector: (selector: string) => selector === '.hdp-home-content' ? home : null,
      querySelectorAll: () => [],
      getElementById: () => null,
    };
    const windowStub: Record<string, any> = {
      innerWidth: 1280,
      hdpGetSettingsDraft: () => draft,
    };
    new Function(
      'window', 'document', 'localStorage', 'Image', 'prompt', 'confirm', 'location', 'setTimeout', 'clearTimeout',
      `${generateCardSlotEditorJS()}
window.testInitCardSlotDragging = hdpInitCardSlotDragging;`,
    )(
      windowStub,
      documentStub,
      { getItem: () => null, setItem: () => {} },
      function ImageStub() {},
      () => null,
      () => false,
      { reload: () => {} },
      setTimeout,
      clearTimeout,
    );
    windowStub.testInitCardSlotDragging(root);
    const event = (target: any, clientX: number, clientY: number) => ({
      target,
      clientX,
      clientY,
      pointerId: 1,
      preventDefault: () => {},
      stopPropagation: () => {},
    });

    const dragHandle = createHandle('drag');
    listeners.pointerdown[0](event(dragHandle, 100, 100));
    listeners.pointerdown[0]({ ...event(dragHandle, 500, 500), pointerId: 2 });
    listeners.pointermove[0]({ ...event(dragHandle, 600, 600), pointerId: 2 });
    listeners.pointerup[0]({ ...event(dragHandle, 600, 600), pointerId: 2 });
    listeners.pointercancel[0]({ ...event(dragHandle, 600, 600), pointerId: 2, type: 'pointercancel' });
    listeners.pointermove[0](event(dragHandle, 157, 143));
    listeners.pointerup[0](event(dragHandle, 157, 143));
    expect(draft.cards.slots['home.summary'].freeform.desktop).toEqual({ x: 77, y: 73, width: 300, height: 180 });

    const resizeHandle = createHandle('resize');
    listeners.pointerdown[0](event(resizeHandle, 377, 253));
    listeners.pointermove[0](event(resizeHandle, 450, 294));
    listeners.pointerup[0](event(resizeHandle, 450, 294));
    expect(draft.cards.slots['home.summary'].freeform.desktop).toEqual({ x: 77, y: 73, width: 373, height: 221 });

    listeners.keydown[0]({
      ...event(dragHandle, 0, 0),
      key: 'ArrowRight',
      shiftKey: true,
    });
    expect(draft.cards.slots['home.summary'].freeform.desktop).toEqual({ x: 87, y: 73, width: 373, height: 221 });

    listeners.keydown[0]({
      ...event(resizeHandle, 0, 0),
      key: 'ArrowDown',
      shiftKey: false,
    });
    expect(draft.cards.slots['home.summary'].freeform.desktop).toEqual({ x: 87, y: 73, width: 373, height: 222 });
    const savedGeometry = JSON.parse(JSON.stringify(draft.cards.slots['home.summary'].freeform));
    for (const handle of [dragHandle, resizeHandle]) {
      listeners.pointerdown[0](event(handle, 100, 100));
      listeners.pointermove[0](event(handle, 180, 160));
      expect(draft.cards.slots['home.summary'].freeform).not.toEqual(savedGeometry);
      listeners.pointercancel[0]({ ...event(handle, 180, 160), type: 'pointercancel' });
      expect(draft.cards.slots['home.summary'].freeform).toEqual(savedGeometry);
      listeners.pointerup[0](event(handle, 180, 160));
      expect(draft.cards.slots['home.summary'].freeform).toEqual(savedGeometry);
    }
  });

  it('moves and resizes a nested environment slot without touching its parent section', () => {
    const slots = ['temperature', 'humidity', 'security'].map(name => ({
      attrs: { 'data-card-slot': `home.environment.${name}`, 'data-card-slot-size': 'sm' } as Record<string, string>,
      style: {
        order: undefined as number | undefined,
        values: {} as Record<string, number>,
        setProperty(property: string, value: number) { this.values[property] = value; },
      },
      parentNode: null as any,
      classList: { contains: (value: string) => value === 'hdp-card-slot' },
      getAttribute(name: string) { return this.attrs[name] || null; },
      setAttribute(name: string, value: string) { this.attrs[name] = value; },
      querySelector: () => null,
    }));
    const envGrid: any = {
      children: slots,
      insertBefore(current: any, reference: any) {
        const currentIndex = this.children.indexOf(current);
        if (currentIndex >= 0) this.children.splice(currentIndex, 1);
        const referenceIndex = reference ? this.children.indexOf(reference) : -1;
        if (referenceIndex < 0) this.children.push(current);
        else this.children.splice(referenceIndex, 0, current);
      },
    };
    slots.forEach(slot => { slot.parentNode = envGrid; });

    const documentStub: any = {
      readyState: 'loading',
      addEventListener: () => {},
      querySelectorAll: (selector: string) => selector === '[data-card-slot]' ? slots : [],
      getElementById: () => null,
    };
    const listeners: Record<string, Array<(event: any) => void>> = {};
    const root: any = {
      classList: { contains: (name: string) => name === 'hdp-root--card-edit' },
      addEventListener: (type: string, listener: (event: any) => void) => { (listeners[type] ||= []).push(listener); },
      querySelectorAll: () => [],
    };
    const windowStub: Record<string, any> = { innerWidth: 1280 };
    new Function(
      'window',
      'document',
      'localStorage',
      'Image',
      'prompt',
      'confirm',
      'location',
      'setTimeout',
      'clearTimeout',
      `${generateCardSlotEditorJS()}
window.testInitCardSlotDragging = hdpInitCardSlotDragging;`,
    )(
      windowStub,
      documentStub,
      { getItem: () => null, setItem: () => {} },
      function ImageStub() {},
      () => null,
      () => false,
      { reload: () => {} },
      setTimeout,
      clearTimeout,
    );

    windowStub.hdpMoveCardSlot('home.environment.humidity', 1);
    windowStub.hdpSetCardSlotSize('home.environment.humidity', 'wide');

    expect(slots.map(slot => slot.getAttribute('data-card-slot'))).toEqual([
      'home.environment.temperature',
      'home.environment.security',
      'home.environment.humidity',
    ]);
    expect(slots[2].getAttribute('data-card-slot-size')).toBe('wide');
    expect(slots[0].getAttribute('data-card-slot-size')).toBe('sm');
    expect(windowStub.hdpCardEditDraft.cards.slots['home.environment.humidity'].order).toBe(2);

    windowStub.testInitCardSlotDragging(root);
    const createHandle = (action: 'drag' | 'resize') => {
      const handle: any = {
        getAttribute: (name: string) => name === 'data-card-edit-action'
          ? action
          : name === 'data-slot-id'
            ? 'home.environment.humidity'
            : name === 'data-resize-edge' && action === 'resize' ? 'se' : null,
      };
      handle.closest = (selector: string) => selector === '[data-card-edit-action]'
        ? handle
        : selector === '[data-card-slot]' ? slots[2] : null;
      return handle;
    };
    const keyboardEvent = (target: any, key: string) => ({
      target,
      key,
      shiftKey: false,
      preventDefault: () => {},
      stopPropagation: () => {},
    });

    listeners.keydown[0](keyboardEvent(createHandle('drag'), 'ArrowLeft'));
    expect(slots.map(slot => slot.getAttribute('data-card-slot'))).toEqual([
      'home.environment.temperature',
      'home.environment.humidity',
      'home.environment.security',
    ]);

    const resizeHandle = createHandle('resize');
    resizeHandle.closest = (selector: string) => selector === '[data-card-edit-action]'
      ? resizeHandle
      : selector === '[data-card-slot]' ? slots[1] : null;
    listeners.keydown[0](keyboardEvent(resizeHandle, 'ArrowRight'));
    listeners.keydown[0](keyboardEvent(resizeHandle, 'ArrowDown'));
    expect(windowStub.hdpCardEditDraft.cards.slots['home.environment.humidity']).toMatchObject({
      grid_columns: 3,
      grid_rows: 2,
    });
    expect(slots[1].style.values).toMatchObject({
      '--hdp-bento-column-span': 3,
      '--hdp-bento-row-span': 2,
    });
  });

  it('lists dynamically hidden favorite slots for restoration', () => {
    const windowStub: Record<string, any> = {};
    new Function(
      'window',
      'document',
      'localStorage',
      'Image',
      'prompt',
      'confirm',
      'location',
      'setTimeout',
      'clearTimeout',
      `${generateCardSlotEditorJS()}\nwindow.testGetHiddenHomeSlots = hdpGetHiddenHomeSlots;`,
    )(
      windowStub,
      { readyState: 'loading', addEventListener: () => {} },
      { getItem: () => null, setItem: () => {} },
      function ImageStub() {},
      () => null,
      () => false,
      { reload: () => {} },
      setTimeout,
      clearTimeout,
    );

    expect(windowStub.testGetHiddenHomeSlots({
      'home.favorites.light.kitchen': { enabled: false },
    })).toEqual(expect.arrayContaining([
      { id: 'home.favorites.light.kitchen', label: '收藏设备：light.kitchen' },
    ]));
  });

  it('lists dynamically hidden person slots for restoration', () => {
    const windowStub: Record<string, any> = {};
    new Function(
      'window',
      'document',
      'localStorage',
      'Image',
      'prompt',
      'confirm',
      'location',
      'setTimeout',
      'clearTimeout',
      `${generateCardSlotEditorJS()}\nwindow.testGetHiddenHomeSlots = hdpGetHiddenHomeSlots;`,
    )(
      windowStub,
      { readyState: 'loading', addEventListener: () => {} },
      { getItem: () => null, setItem: () => {} },
      function ImageStub() {},
      () => null,
      () => false,
      { reload: () => {} },
      setTimeout,
      clearTimeout,
    );

    expect(windowStub.testGetHiddenHomeSlots({
      'home.people.person.alice': { enabled: false },
    })).toEqual(expect.arrayContaining([
      { id: 'home.people.person.alice', label: '家庭成员：alice' },
    ]));
  });

  it('lists dynamically hidden area power slots for restoration', () => {
    const windowStub: Record<string, any> = {};
    new Function(
      'window',
      'document',
      'localStorage',
      'Image',
      'prompt',
      'confirm',
      'location',
      'setTimeout',
      'clearTimeout',
      `${generateCardSlotEditorJS()}\nwindow.testGetHiddenHomeSlots = hdpGetHiddenHomeSlots;`,
    )(
      windowStub,
      { readyState: 'loading', addEventListener: () => {} },
      { getItem: () => null, setItem: () => {} },
      function ImageStub() {},
      () => null,
      () => false,
      { reload: () => {} },
      setTimeout,
      clearTimeout,
    );

    expect(windowStub.testGetHiddenHomeSlots({
      'home.power_usage.kitchen': { enabled: false },
    })).toEqual(expect.arrayContaining([
      { id: 'home.power_usage.kitchen', label: '区域功率：kitchen' },
    ]));
  });

  it('cancels pending YAML previews when the owning editor closes', () => {
    const textareaListeners: Record<string, () => void> = {};
    const documentListeners: Record<string, Array<(event: any) => void>> = {};
    let focusCount = 0;
    const textarea = {
      value: '',
      addEventListener: (type: string, listener: () => void) => { textareaListeners[type] = listener; },
      focus: () => { focusCount += 1; },
    };
    const createOutput = () => ({
      textContent: '',
      innerHTML: '',
      disabled: false,
      setAttribute: () => {},
    });
    const error = createOutput();
    const preview = createOutput();
    const save = createOutput();
    let modalClick: ((event: any) => void) | undefined;
    let removed = false;
    const modal: any = {
      id: '',
      className: '',
      innerHTML: '',
      querySelector: (selector: string) => {
        if (selector === '#hdp-slot-yaml') return textarea;
        if (selector === '#hdp-slot-editor-error') return error;
        if (selector === '#hdp-slot-preview') return preview;
        if (selector === '[data-action="save"]') return save;
        return null;
      },
      addEventListener: (type: string, listener: (event: any) => void) => {
        if (type === 'click') modalClick = listener;
      },
      remove: () => { removed = true; },
    };
    const clearedTimers: number[] = [];
    const timers = new Map<number, () => void>();
    let nextTimer = 0;
    const setTimeoutStub = (callback: () => void) => {
      nextTimer += 1;
      timers.set(nextTimer, callback);
      return nextTimer;
    };
    const clearTimeoutStub = (timer: number | null) => {
      if (timer == null) return;
      clearedTimers.push(timer);
      timers.delete(timer);
    };
    const documentStub = {
      readyState: 'loading',
      addEventListener: (type: string, listener: (event: any) => void) => {
        (documentListeners[type] ||= []).push(listener);
      },
      removeEventListener: (type: string, listener: (event: any) => void) => {
        documentListeners[type] = (documentListeners[type] || []).filter(item => item !== listener);
      },
      getElementById: () => null,
      querySelector: () => { throw new Error('preview escaped its modal scope'); },
      body: { appendChild: () => {} },
      createElement: () => modal,
    };
    const windowStub: Record<string, any> = {};
    new Function(
      'window',
      'document',
      'localStorage',
      'Image',
      'prompt',
      'confirm',
      'location',
      'setTimeout',
      'clearTimeout',
      `${generateCardSlotEditorJS()}\nwindow.testOpenSlotEditor = hdpOpenSlotEditor;`,
    )(
      windowStub,
      documentStub,
      { getItem: () => null, setItem: () => {} },
      function ImageStub() {},
      () => null,
      () => false,
      { reload: () => {} },
      setTimeoutStub,
      clearTimeoutStub,
    );

    windowStub.testOpenSlotEditor('home.summary', 'invalid yaml');
    expect(focusCount).toBe(1);
    textareaListeners.input();
    expect(timers.size).toBe(1);
    expect(modalClick).toBeTypeOf('function');

    let prevented = false;
    documentListeners.keydown[0]({
      key: 'Escape',
      preventDefault: () => { prevented = true; },
    });

    expect(prevented).toBe(true);
    expect(removed).toBe(true);
    expect(clearedTimers).toEqual([1]);
    expect(timers.size).toBe(0);
    expect(documentListeners.keydown).toHaveLength(0);
  });

  it('rejects unsafe background drafts and accepts relative image paths', () => {
    const draft = {
      cards: {
        slots: {
          'home.summary': { background_image_url: '/local/original.jpg', theme_from_image: true },
        },
      },
    };
    const toastCalls: string[] = [];
    const promptValues = ['javascript:alert(1)', 'java\nscript:alert(1)', 'images/summary.jpg'];
    const card = {
      classList: { add: () => {}, toggle: () => {}, remove: () => {} },
      style: { setProperty: () => {}, removeProperty: () => {} },
      removeAttribute: () => {},
      matches: () => false,
      querySelectorAll: () => [],
    };
    const documentStub = {
      readyState: 'loading',
      addEventListener: () => {},
      getElementById: () => null,
      querySelector: (selector: string) => selector.includes('data-card-slot') ? card : null,
      querySelectorAll: () => [],
    };
    const windowStub: Record<string, any> = {
      hdpGetSettingsDraft: () => draft,
    };
    new Function(
      'window',
      'document',
      'localStorage',
      'Image',
      'prompt',
      'confirm',
      'location',
      'setTimeout',
      'clearTimeout',
      'hdpShowToast',
      generateCardSlotEditorJS(),
    )(
      windowStub,
      documentStub,
      { getItem: () => null, setItem: () => {} },
      function ImageStub() {},
      () => promptValues.shift() ?? null,
      () => false,
      { reload: () => {} },
      setTimeout,
      clearTimeout,
      (message: string) => toastCalls.push(message),
    );

    windowStub.hdpEditCardSlotBackground('home.summary');
    expect(draft.cards.slots['home.summary'].background_image_url).toBe('/local/original.jpg');
    expect(draft.cards.slots['home.summary'].theme_from_image).toBe(true);
    expect(toastCalls).toEqual(['背景图片地址无效，请使用 HTTP(S)、/local/ 或相对路径']);

    windowStub.hdpEditCardSlotBackground('home.summary');
    expect(draft.cards.slots['home.summary'].background_image_url).toBe('/local/original.jpg');
    expect(toastCalls).toHaveLength(2);

    windowStub.hdpEditCardSlotBackground('home.summary');
    expect(draft.cards.slots['home.summary'].background_image_url).toBe('images/summary.jpg');
    expect(draft.cards.slots['home.summary'].theme_from_image).toBe(false);
  });

  it('ignores stale image theme callbacks and clears sampled colors', () => {
    const classes = new Set(['hdp-card-slot--theme-image']);
    const attrs = new Map<string, string>();
    const styles = new Map<string, string>();
    const images: any[] = [];
    let drawnSource = '';
    let drawCount = 0;
    function ImageStub(this: any) {
      images.push(this);
    }
    const context = {
      drawImage: (image: any) => {
        drawnSource = image.src;
        drawCount += 1;
      },
      getImageData: () => ({
        data: drawnSource.includes('second')
          ? new Uint8ClampedArray([100, 150, 200, 255, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0])
          : new Uint8ClampedArray([200, 80, 40, 255, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
      }),
    };
    const card = {
      matches: (selector: string) => selector === '.hdp-card-slot--theme-image' && classes.has('hdp-card-slot--theme-image'),
      querySelectorAll: () => [],
      classList: {
        add: (name: string) => classes.add(name),
        remove: (name: string) => classes.delete(name),
      },
      getAttribute: (name: string) => attrs.get(name) ?? null,
      setAttribute: (name: string, value: string) => attrs.set(name, value),
      removeAttribute: (name: string) => attrs.delete(name),
      style: {
        getPropertyValue: (name: string) => styles.get(name) || '',
        setProperty: (name: string, value: string) => styles.set(name, value),
        removeProperty: (name: string) => styles.delete(name),
      },
    };
    const documentStub = {
      readyState: 'loading',
      addEventListener: () => {},
      createElement: (tag: string) => tag === 'canvas'
        ? { width: 0, height: 0, getContext: () => context }
        : null,
      querySelectorAll: () => [],
    };
    const windowStub: Record<string, any> = {};
    new Function(
      'window',
      'document',
      'localStorage',
      'Image',
      'prompt',
      'confirm',
      'location',
      'setTimeout',
      'clearTimeout',
      `${generateCardSlotEditorJS()}
window.testApplyCardSlotImageThemes = hdpApplyCardSlotImageThemes;
window.testClearCardSlotImageTheme = hdpClearCardSlotImageTheme;`,
    )(
      windowStub,
      documentStub,
      { getItem: () => null, setItem: () => {} },
      ImageStub,
      () => null,
      () => false,
      { reload: () => {} },
      setTimeout,
      clearTimeout,
    );

    styles.set('--hdp-slot-bg-image', 'url(images/first.jpg)');
    windowStub.testApplyCardSlotImageThemes(card);
    styles.set('--hdp-slot-bg-image', 'url(images/second.jpg)');
    windowStub.testApplyCardSlotImageThemes(card);
    expect(images).toHaveLength(2);

    images[0].onload();
    expect(drawCount).toBe(0);
    expect(styles.has('--hdp-primary')).toBe(false);

    images[1].onload();
    expect(drawCount).toBe(1);
    expect(styles.get('--hdp-primary')).toBe('rgb(100 150 200)');
    expect(classes.has('hdp-card-slot--theme-ready')).toBe(true);

    windowStub.testClearCardSlotImageTheme(card);
    expect(attrs.has('data-theme-sampled')).toBe(false);
    expect(styles.has('--hdp-primary')).toBe(false);
    expect(styles.has('--hdp-slot-primary')).toBe(false);
    expect(classes.has('hdp-card-slot--theme-ready')).toBe(false);
  });

  it('sanitizes custom-card previews with the production safety boundary', () => {
    const windowStub: Record<string, any> = {};
    const documentStub = {
      readyState: 'loading',
      addEventListener: () => {},
    };
    new Function(
      'window',
      'document',
      'localStorage',
      'Image',
      'prompt',
      'confirm',
      'location',
      'setTimeout',
      'clearTimeout',
      `${generateCardSlotEditorJS()}\nwindow.testSanitizeSlotHTML = hdpSanitizeSlotHTML;`,
    )(
      windowStub,
      documentStub,
      { getItem: () => null, setItem: () => {} },
      function ImageStub() {},
      () => null,
      () => false,
      { reload: () => {} },
      setTimeout,
      clearTimeout,
    );

    const sanitized = windowStub.testSanitizeSlotHTML([
      '<!-- Layout notes that must not render -->',
      '<style>@import "evil.css"; @font-face { font-family: Tracker; src: url(https://tracker.test/font.woff2) } @keyframes pulse { from { opacity:.5 } 50% { opacity:1 } to { opacity:.5 } } :host { color: red } .safe { display: grid; animation: pulse 1s ease infinite; animation-name: pulse; background-image: url(https://tracker.test/pixel) } .mask { mask-image: image-set(url(https://tracker.test/mask.png) 1x); padding: 4px } @media (max-width:600px) { .responsive-preview, :host.compact { display:flex } } .bad { width: expression(alert(1)) }</style>',
      '<section class="safe" data-entity="light.kitchen" data-action="toggle" role="button" tabindex="0" aria-label="Kitchen &amp; Dining" onclick="evil()" style="color:red;background:url(evil);padding:8px">',
      '<script>alert(1)</script>',
      '<img src="javascript:alert(1)" onerror="evil()">',
      '<a href="https://example.com/path">Safe</a>',
      '<a href="https://example.com/first" href="https://example.com/second">First link wins</a>',
      '<a href="data:image/svg+xml,%3Csvg%3E">Unsafe data link</a>',
      '<a href="https://example.com/\npath">Control link</a>',
      '<img src="images/status.png" alt="Relative">',
      '<img src="data:image/png;base64,abc" alt="Data image">',
      '<input type="range" name="safe_cover_position" min="0" max="100" step="5" value="45" data-action="cover-position" data-entity="cover.bed_blind" onchange="evil()">',
      '<input type="text" value="Guest note" data-action="text-set" data-entity="text.guest_note">',
      '<input type="datetime-local" value="2026-07-15T22:30" data-action="datetime-set" data-entity="input_datetime.sleep">',
      '<input type="file" type="range" data-entity="sensor.unsafe_file">',
      '<input type="range" type="file" value="30" data-entity="cover.safe_duplicate">',
      '<div tabindex="9">Bad focus order</div>',
      '</section>',
    ].join(''));

    expect(sanitized).not.toContain('<script');
    expect(sanitized).not.toContain('Layout notes');
    expect(sanitized).not.toContain('&lt;!--');
    expect(sanitized).not.toContain('onclick');
    expect(sanitized).not.toContain('onerror');
    expect(sanitized).not.toContain('javascript:');
    expect(sanitized).not.toContain('@import');
    expect(sanitized).not.toContain('expression(');
    expect(sanitized).not.toContain('tracker.test');
    expect(sanitized).not.toContain('@font-face');
    expect(sanitized).not.toContain('background-image');
    expect(sanitized).not.toContain('mask-image');
    expect(sanitized).toContain('padding: 4px');
    expect(sanitized).toContain('@media (max-width:600px)');
    expect(sanitized).toContain('#hdp-slot-preview .bp-html-card .responsive-preview');
    expect(sanitized).toContain('#hdp-slot-preview .bp-html-card.compact');
    expect(sanitized).not.toMatch(/\{\s*\.responsive-preview\b/);
    expect(sanitized).not.toContain('.bp-html-card :host');
    expect(sanitized).toContain('@keyframes hdp-preview-pulse');
    expect(sanitized).toContain('animation: hdp-preview-pulse 1s ease infinite');
    expect(sanitized).toContain('animation-name: hdp-preview-pulse');
    expect(sanitized).not.toContain('#hdp-slot-preview .bp-html-card from');
    expect(sanitized).not.toContain('background:');
    expect(sanitized).toContain('data-entity="light.kitchen"');
    expect(sanitized).toContain('data-action="toggle"');
    expect(sanitized).toContain('aria-label="Kitchen &amp; Dining"');
    expect(sanitized).not.toContain('Kitchen &amp;amp; Dining');
    expect(sanitized).toContain('tabindex="0"');
    expect(sanitized).not.toContain('tabindex="9"');
    expect(sanitized).toContain('style="color: red; padding: 8px"');
    expect(sanitized).toContain('#hdp-slot-preview .bp-html-card .safe {');
    expect(sanitized).toContain('href="https://example.com/path"');
    expect(sanitized).toContain('<a href="https://example.com/first">First link wins</a>');
    expect(sanitized).not.toContain('https://example.com/second');
    expect(sanitized).not.toContain('href="data:image/');
    expect(sanitized).toContain('<a>Control link</a>');
    expect(sanitized).toContain('src="images/status.png"');
    expect(sanitized).toContain('src="data:image/png;base64,abc"');
    expect(sanitized).toContain('<input type="range" name="safe_cover_position" min="0" max="100" step="5" value="45" data-action="cover-position" data-entity="cover.bed_blind">');
    expect(sanitized.match(/<input type="range"/g)).toHaveLength(2);
    expect(sanitized).toContain('<input type="text" value="Guest note" data-action="text-set" data-entity="text.guest_note">');
    expect(sanitized).toContain('<input type="datetime-local" value="2026-07-15T22:30" data-action="datetime-set" data-entity="input_datetime.sleep">');
    expect(sanitized).not.toContain('<input type="file"');
    expect(sanitized).not.toContain('type="file"');
    expect(sanitized).not.toContain('data-entity="sensor.unsafe_file"');
  });

  it('parses only the indented YAML content block for editor previews', () => {
    const windowStub: Record<string, any> = {};
    new Function(
      'window',
      'document',
      'localStorage',
      'Image',
      'prompt',
      'confirm',
      'location',
      'setTimeout',
      'clearTimeout',
      `${generateCardSlotEditorJS()}\nwindow.testParseSafeHtmlProYaml = hdpParseSafeHtmlProYaml;`,
    )(
      windowStub,
      { readyState: 'loading', addEventListener: () => {} },
      { getItem: () => null, setItem: () => {} },
      function ImageStub() {},
      () => null,
      () => false,
      { reload: () => {} },
      setTimeout,
      clearTimeout,
    );

    const parsed = windowStub.testParseSafeHtmlProYaml([
      'type: custom:html-pro-card',
      'content: |',
      '  <section class="metric">',
      '    <strong>24.6 C</strong>',
      '  </section>',
      'title: Room climate',
      'do_not_parse: true',
    ].join('\n'));

    expect(parsed).toEqual({
      ok: true,
      content: '<section class="metric">\n  <strong>24.6 C</strong>\n</section>',
    });
    expect(parsed.content).not.toContain('title:');
    expect(parsed.content).not.toContain('do_not_parse:');

    const spoofedType = windowStub.testParseSafeHtmlProYaml([
      'type: entities',
      'content: |',
      '  type: custom:html-pro-card',
      '  <div>Not an html-pro card</div>',
    ].join('\n'));
    const wrappedCard = windowStub.testParseSafeHtmlProYaml([
      'card:',
      '  type: custom:html-pro-card',
      '  content: |',
      '    <div>Wrapped card</div>',
    ].join('\n'));

    expect(spoofedType).toEqual({ ok: false, error: '仅支持 type: custom:html-pro-card' });
    expect(wrappedCard).toEqual({ ok: true, content: '<div>Wrapped card</div>' });
  });

  it('emits editor CSS and JS for draft-only editing and image theme extraction', () => {
    const css = getCardSlotCSS();
    const js = generateCardSlotEditorJS();

    expect(css).toContain('.hdp-root--card-edit .hdp-view .hdp-slot-edit-panel');
    expect(css).toContain('.hdp-bento--dragging');
    expect(css).toContain('.hdp-card-slot--draft-hidden');
    expect(css).toContain('opacity: 0;\n    pointer-events: none;');
    expect(css).toContain('opacity: 1;\n    pointer-events: auto;');
    expect(css).toContain('.hdp-card-slot--theme-ready');
    expect(css).toContain('.hdp-card-slot--custom > .bp-html-card');
    expect(css).toContain('overscroll-behavior: contain;');
    expect(css).toContain('.hdp-slot-template-bar');
    expect(css).toContain('.hdp-slot-editor-preview[data-state="error"]');
    expect(css).toContain('.hdp-slot-editor-actions button:disabled');
    expect(css).toContain('background: var(--hdp-overlay-bg');
    expect(css).toContain('background: var(--hdp-modal-bg, var(--hdp-bg))');
    expect(css).toContain('background: var(--hdp-control-bg, var(--hdp-card-bg))');
    expect(css).toContain('background: var(--hdp-control-bg-hover, var(--hdp-primary-light))');
    expect(css).toContain('.hdp-add-card-grid');
    expect(css).toContain('grid-template-columns: repeat(2, minmax(0, 1fr))');
    expect(css).toContain('color-mix(in srgb, var(--hdp-card-bg) 88%, transparent)');
    expect(css).not.toContain('rgba(255,255,255,0.84)');
    expect(css).toContain('[data-card-edit-action="drag"]');
    expect(css).toContain('.hdp-slot-resize-handle');
    expect(css).toMatch(/\.hdp-slot-edit-panel\s*\{[^}]*z-index:\s*22;/s);
    expect(css).toMatch(/\.hdp-slot-resize-handle\s*\{[^}]*z-index:\s*21;/s);
    expect(css).toContain('.hdp-slot-grid-input');
    expect(css).toContain('touch-action: none;');
    expect(js).toContain('window.hdpToggleCardEditMode = function');
    expect(js).toContain('window.hdpSetCardSlotGridSpan = function(slotId, columns, rows)');
    expect(js).toContain("action !== 'drag' && action !== 'resize'");
    expect(js).not.toContain('layout_preset');
    expect(js).toContain("if (typeof hdpApplyThemeVarsToOverlay === 'function') hdpApplyThemeVarsToOverlay(modal);");
    expect(js).toContain('function hdpInitCardSlotEditorActions');
    expect(js).toContain("document.addEventListener('click'");
    expect(js).toContain("else if (action === 'yaml') window.hdpEditCardSlotYAML(slotId);");
    expect(js).toContain('hdpInitCardSlotEditorActions();');
    expect(js).toContain('function hdpInitCardSlotDragging');
    expect(js).toContain("root.addEventListener('dragstart'");
    expect(js).toContain("closest('[data-card-edit-action=\"drag\"]')");
    expect(js).toContain("closest('.hdp-slot-edit-panel') && !dragHandle");
    expect(js).toContain("root.addEventListener('drop'");
    expect(js).toContain("root.addEventListener('pointerdown'");
    expect(js).toContain("root.addEventListener('pointermove'");
    expect(js).toContain('document.elementFromPoint(e.clientX, e.clientY)');
    expect(js).toContain("root.addEventListener('pointercancel', finishPointerDrag)");
    expect(js).toContain('function hdpPersistHomeSlotDomOrder');
    expect(js).toContain('window.hdpOpenHiddenCardSlots = function');
    expect(js).toContain('window.hdpSaveCardEdits = function');
    expect(js).toContain('window.hdpCancelCardEdits = function');
    expect(js).toContain('function hdpApplyCardSlotImageThemes');
    expect(js).toContain('new Image()');
    expect(js).toContain('data-template="entity-control"');
    expect(js).toContain('function hdpGetSlotTemplate(template, slotId)');
    expect(js).toContain("if (String(slotId || '').indexOf('entity.domain.') === 0) entityBinding = '$entity$';");
    expect(js).toContain("else if (String(slotId || '').indexOf('entity.') === 0) entityBinding = String(slotId).slice('entity.'.length);");
    expect(js).toContain('function hdpBuildAddCardEntities()');
    expect(js).toContain('function hdpSlotEditorOverlayCSS()');
    expect(js).toContain('height:min(66dvh,720px)');
    expect(js).toContain(".replace(/<!--[\\s\\S]*?-->/g, '')");
    const openEditorIndex = js.indexOf('function hdpOpenSlotEditor(slotId, yaml)');
    const editorStyleIndex = js.indexOf("'<style>' + hdpSlotEditorOverlayCSS() + '</style>'", openEditorIndex);
    expect(editorStyleIndex).toBeGreaterThan(openEditorIndex);
    expect(js).toContain('function hdpAppendDraftAddedHomeCard(slotId, slot)');
    expect(js).toContain("window.hdpEditCardSlotYAML(slotId);");
    expect(js).toContain("String(slotId).indexOf('home.custom.') === 0");
    expect(js).toContain('data-card-edit-action="reset" data-slot-id="' + "' + id + '" + '">删除</button>');
    expect(js).toContain('list="hdp-add-card-entities"');
    expect(js).toContain('name="hdp_add_card_kind"');
    expect(js).toContain('name="hdp_add_card_title"');
    expect(js).toContain('name="hdp_add_card_domain"');
    expect(js).toContain('name="hdp_add_card_entity"');
    expect(js).toContain('name="hdp_add_card_columns"');
    expect(js).toContain('name="hdp_add_card_rows"');
    expect(js).toContain('name="hdp_slot_yaml"');
    expect(js).toContain('textarea.addEventListener(\'input\', schedulePreview)');
    expect(js).toContain('function hdpFindUnsafeSlotLine(text)');
    expect(js).toContain("if (save) save.disabled = true;");
    expect(js).toContain("if (typeof window.hdpCommitSettings === 'function')");
    expect(js).toContain("if (typeof window.hdpCancelSettings === 'function')");
    expect(() => new Function(
      'window',
      'document',
      'localStorage',
      'Image',
      'prompt',
      'confirm',
      'location',
      'setTimeout',
      'clearTimeout',
      js,
    )).not.toThrow();
  });

  it('resolves modal actions through the composed event path', () => {
    const windowStub: Record<string, any> = {};
    new Function(
      'window',
      'document',
      'localStorage',
      'Image',
      'prompt',
      'confirm',
      'location',
      'setTimeout',
      'clearTimeout',
      `${generateCardSlotEditorJS()}\nwindow.testClosestCardSlotModalAction = hdpClosestCardSlotModalAction;`,
    )(
      windowStub,
      { readyState: 'loading', addEventListener: () => {} },
      { getItem: () => null, setItem: () => {} },
      function ImageStub() {},
      () => null,
      () => false,
      { reload: () => {} },
      setTimeout,
      clearTimeout,
    );
    const modal = { contains: (node: unknown) => node === control };
    const control = {
      matches: (selector: string) => selector === '[data-action]',
      getAttribute: (name: string) => name === 'data-action' ? 'close' : null,
    };
    const resolved = windowStub.testClosestCardSlotModalAction({
      target: { closest: () => null },
      composedPath: () => [{}, control, modal],
    }, modal);

    expect(resolved).toBe(control);
  });

  it('does not migrate or overwrite the hidden home layout when editing another page', () => {
    const draft: any = {
      cards: {
        layout: { mode: 'grid' },
        slots: {
          'home.summary': { grid_columns: 2, grid_rows: 2 },
        },
      },
    };
    let dirtyCalls = 0;
    const hiddenHomeView = { style: { display: 'none' } };
    const home = {
      clientWidth: 0,
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0 }),
      closest: (selector: string) => selector === '.hdp-view' ? hiddenHomeView : null,
      setAttribute: () => {},
      style: { setProperty: () => {}, removeProperty: () => {} },
      children: [],
    };
    const rootClasses = new Set<string>();
    const root = {
      classList: {
        contains: (name: string) => rootClasses.has(name),
        toggle: (name: string, force?: boolean) => {
          const enabled = force == null ? !rootClasses.has(name) : force;
          if (enabled) rootClasses.add(name); else rootClasses.delete(name);
        },
      },
      querySelector: (selector: string) => selector === '.hdp-home-content' ? home : null,
      querySelectorAll: () => [],
      addEventListener: () => {},
    };
    const documentStub = {
      readyState: 'loading',
      addEventListener: () => {},
      getElementById: (id: string) => id === 'hdp-root' ? root : null,
      querySelector: (selector: string) => selector === '.hdp-home-content' ? home : null,
      querySelectorAll: () => [],
    };
    const windowStub: Record<string, any> = {
      innerWidth: 1440,
      hdpGetSettingsDraft: () => draft,
      hdpMarkSettingsDirty: () => { dirtyCalls += 1; },
    };
    new Function(
      'window',
      'document',
      'localStorage',
      'Image',
      'prompt',
      'confirm',
      'location',
      'setTimeout',
      'clearTimeout',
      generateCardSlotEditorJS(),
    )(
      windowStub,
      documentStub,
      { getItem: () => null, setItem: () => {} },
      function ImageStub() {},
      () => null,
      () => false,
      { reload: () => {} },
      setTimeout,
      clearTimeout,
    );

    windowStub.hdpToggleCardEditMode(true);

    expect(draft.cards.layout.mode).toBe('grid');
    expect(draft.cards.slots['home.summary'].freeform).toBeUndefined();
    expect(dirtyCalls).toBe(0);
  });

  it('supports full undo and redo across grid spans, hiding, background changes, and custom card deletion', () => {
    const draft: any = {
      cards: {
        layout: { mode: 'grid', snap_enabled: true, snap_distance: 10, collision_push: true },
        slots: {
          'home.summary': { size: 'lg' },
          'home.custom.demo': { kind: 'domain', domain: 'light', title: 'Lights', grid_columns: 2, grid_rows: 2, order: 1 },
        },
      },
    };
    const createMockNode = (slotId: string, sizeClass = 'lg') => {
      const cardClasses = new Set<string>(['hdp-card-slot']);
      const wrapperClasses = new Set<string>(['hdp-bento', `hdp-bento--${sizeClass}`]);
      const styleMap = new Map<string, string>();
      const wrapperAttrs = new Map<string, string>();
      const card: any = {
        slotId,
        classList: {
          add: (c: string) => cardClasses.add(c),
          remove: (c: string) => cardClasses.delete(c),
          toggle: (c: string, force?: boolean) => { const on = force ?? !cardClasses.has(c); if (on) cardClasses.add(c); else cardClasses.delete(c); },
          contains: (c: string) => cardClasses.has(c),
        },
        style: {
          setProperty: (k: string, v: string) => styleMap.set(k, v),
          removeProperty: (k: string) => styleMap.delete(k),
        },
        getAttribute: (name: string) => name === 'data-card-slot' ? slotId : null,
        removeAttribute: () => {},
        matches: (sel: string) => sel === '[data-card-slot]',
        querySelectorAll: () => [],
      };
      const wrapper: any = {
        slotId,
        card,
        parentNode: null as any,
        classList: {
          add: (c: string) => wrapperClasses.add(c),
          remove: (c: string) => wrapperClasses.delete(c),
          contains: (c: string) => wrapperClasses.has(c),
        },
        style: {
          order: '',
          setProperty: (k: string, v: string) => styleMap.set(k, String(v)),
          removeProperty: (k: string) => styleMap.delete(k),
        },
        setAttribute: (k: string, v: string) => wrapperAttrs.set(k, v),
        removeAttribute: (k: string) => wrapperAttrs.delete(k),
        getAttribute: (k: string) => wrapperAttrs.get(k) ?? null,
        querySelector: (sel: string) => sel === '[data-card-slot]' ? card : null,
        closest: () => null,
        remove: () => {
          const idx = home.children.indexOf(wrapper);
          if (idx >= 0) home.children.splice(idx, 1);
          wrapper.parentNode = null;
        },
      };
      card.parentNode = wrapper;
      card.closest = (sel: string) => sel === '.hdp-bento' ? wrapper : null;
      return { wrapper, card, cardClasses, wrapperClasses, styleMap };
    };

    const summary = createMockNode('home.summary', 'lg');
    const custom = createMockNode('home.custom.demo', 'lg');
    const home: any = {
      children: [summary.wrapper, custom.wrapper],
      getAttribute: (name: string) => name === 'data-hdp-layout-mode' ? 'grid' : null,
      setAttribute: () => {},
      style: { setProperty: () => {}, removeProperty: () => {} },
      querySelector: () => null,
      appendChild: (node: any) => {
        node.parentNode = home;
        if (!home.children.includes(node)) home.children.push(node);
        return node;
      },
      insertBefore: (node: any) => {
        const idx = home.children.indexOf(node);
        if (idx >= 0) home.children.splice(idx, 1);
        node.parentNode = home;
        home.children.push(node);
        return node;
      },
    };
    summary.wrapper.parentNode = home;
    custom.wrapper.parentNode = home;

    const createdNodes: any[] = [];
    const root = {
      classList: { contains: () => true, toggle: () => {} },
      setAttribute: () => {},
      querySelector: (sel: string) => sel === '.hdp-home-content' ? home : null,
      querySelectorAll: () => [],
      addEventListener: () => {},
    };
    const allCards = () => home.children.map((w: any) => w.card || w.querySelector('[data-card-slot]')).filter(Boolean);
    const documentStub: any = {
      readyState: 'loading',
      addEventListener: () => {},
      getElementById: (id: string) => id === 'hdp-root' ? root : null,
      querySelector: (sel: string) => {
        if (sel === '.hdp-home-content') return home;
        const m = sel.match(/\[data-card-slot="([^"]+)"\]/);
        if (m) return allCards().find((c: any) => c.getAttribute('data-card-slot') === m[1]) || null;
        return null;
      },
      querySelectorAll: (sel: string) => {
        if (sel === '[data-card-slot]' || sel === '.hdp-home-content [data-card-slot]') return allCards();
        return [];
      },
      createElement: () => {
        const created = createMockNode('home.custom.demo', 'lg');
        createdNodes.push(created);
        return created.wrapper;
      },
    };
    const windowStub: Record<string, any> = {
      innerWidth: 1440,
      hdpGetSettingsDraft: () => draft,
    };
    new Function(
      'window',
      'document',
      'localStorage',
      'Image',
      'prompt',
      'confirm',
      'location',
      'setTimeout',
      'clearTimeout',
      generateCardSlotEditorJS(),
    )(
      windowStub,
      documentStub,
      { getItem: () => null, setItem: () => {} },
      function ImageStub() {},
      () => '/local/bg.jpg',
      () => false,
      { reload: () => {} },
      setTimeout,
      clearTimeout,
    );

    // 1. Grid span change -> undo restores
    windowStub.hdpSetCardSlotGridSpan('home.summary', 4, 3);
    expect(draft.cards.slots['home.summary'].grid_columns).toBe(4);
    expect(draft.cards.slots['home.summary'].grid_rows).toBe(3);

    // 2. Hide card -> undo unhides
    windowStub.hdpHideCardSlot('home.summary');
    expect(draft.cards.slots['home.summary'].enabled).toBe(false);
    expect(summary.cardClasses.has('hdp-card-slot--draft-hidden')).toBe(true);

    // 3. Background change -> undo removes background
    windowStub.hdpEditCardSlotBackground('home.summary');
    expect(draft.cards.slots['home.summary'].background_image_url).toBe('/local/bg.jpg');
    expect(summary.cardClasses.has('hdp-card-slot--image')).toBe(true);

    // 4. Delete custom card -> undo restores custom slot & DOM wrapper, redo removes cleanly
    windowStub.hdpResetCardSlot('home.custom.demo');
    expect(draft.cards.slots['home.custom.demo']).toBeUndefined();
    expect(home.children).toHaveLength(1);

    windowStub.hdpUndoCardLayout();
    expect(draft.cards.slots['home.custom.demo']).toBeDefined();
    expect(home.children).toHaveLength(2);
    expect(createdNodes).toHaveLength(1);

    windowStub.hdpRedoCardLayout();
    expect(draft.cards.slots['home.custom.demo']).toBeUndefined();
    expect(home.children).toHaveLength(1);

    // Undo back through delete -> background -> hide -> span
    windowStub.hdpUndoCardLayout();
    windowStub.hdpUndoCardLayout();
    expect(draft.cards.slots['home.summary'].background_image_url).toBeUndefined();
    expect(summary.cardClasses.has('hdp-card-slot--image')).toBe(false);

    windowStub.hdpUndoCardLayout();
    expect(draft.cards.slots['home.summary'].enabled).toBeUndefined();
    expect(summary.cardClasses.has('hdp-card-slot--draft-hidden')).toBe(false);

    windowStub.hdpUndoCardLayout();
    expect(draft.cards.slots['home.summary'].grid_columns).toBeUndefined();
    expect(draft.cards.slots['home.summary'].grid_rows).toBeUndefined();
  });

  it('scales freeform rects proportionally on narrower screens, syncs mobile reading order, and switches preview viewports', () => {
    const css = getCardSlotCSS();
    expect(css).toContain('.hdp-bento--selected > .hdp-card-slot > .hdp-slot-edit-panel');
    expect(css).toContain('.hdp-bento--selected > .hdp-card-slot > .hdp-slot-resize-handle');

    const draft: any = {
      cards: {
        layout: { mode: 'freeform', snap_enabled: true, snap_distance: 10, collision_push: true, canvas_width: 1600 },
        slots: {
          a: { freeform: { desktop: { x: 800, y: 200, width: 400, height: 180 }, tablet: { x: 0, y: 0, width: 320, height: 160 } } },
          b: { freeform: { desktop: { x: 0, y: 20, width: 400, height: 180 }, tablet: { x: 340, y: 0, width: 320, height: 160 } } },
        },
      },
    };
    const makeWrapper = (slotId: string) => {
      const styles = new Map<string, string>();
      const attrs = new Map<string, string>();
      const card: any = {
        getAttribute: (name: string) => name === 'data-card-slot' ? slotId : null,
      };
      const wrapper: any = {
        slotId,
        styles,
        attrs,
        classList: { contains: (c: string) => c === 'hdp-bento', add: () => {}, remove: () => {} },
        style: {
          order: '',
          setProperty: (k: string, v: string) => styles.set(k, v),
          removeProperty: (k: string) => styles.delete(k),
        },
        setAttribute: (k: string, v: string) => attrs.set(k, v),
        getAttribute: (k: string) => attrs.get(k) ?? null,
        querySelector: (sel: string) => sel === '[data-card-slot]' ? card : null,
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 300, height: 180 }),
      };
      card.parentNode = wrapper;
      return wrapper;
    };
    const wA = makeWrapper('a');
    const wB = makeWrapper('b');
    const homeAttrs = new Map<string, string>([['data-hdp-layout-mode', 'freeform']]);
    const home: any = {
      clientWidth: 1000,
      children: [wA, wB],
      setAttribute: (k: string, v: string) => homeAttrs.set(k, v),
      getAttribute: (k: string) => homeAttrs.get(k) ?? null,
      removeAttribute: (k: string) => homeAttrs.delete(k),
      style: { setProperty: () => {}, removeProperty: () => {} },
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 1000, height: 600 }),
    };
    wA.parentNode = home;
    wB.parentNode = home;
    const vpBtns = ['desktop', 'tablet', 'mobile'].map(mode => {
      const attrs: Record<string, string> = { 'data-viewport': mode, 'aria-pressed': mode === 'desktop' ? 'true' : 'false' };
      return {
        mode,
        attrs,
        getAttribute: (k: string) => attrs[k] ?? null,
        setAttribute: (k: string, v: string) => { attrs[k] = v; },
      };
    });
    const root: any = {
      classList: { contains: () => true, toggle: () => {} },
      querySelector: (sel: string) => sel === '.hdp-home-content' ? home : null,
      querySelectorAll: (sel: string) => sel === '[data-action="preview-viewport"]' ? vpBtns : [],
      addEventListener: () => {},
    };
    const documentStub: any = {
      readyState: 'complete',
      addEventListener: () => {},
      getElementById: (id: string) => id === 'hdp-root' ? root : null,
      querySelector: (sel: string) => sel === '.hdp-home-content' ? home : null,
      querySelectorAll: () => [],
    };
    const windowStub: Record<string, any> = {
      innerWidth: 1200,
      hdpGetSettingsDraft: () => draft,
    };
    new Function(
      'window',
      'document',
      'localStorage',
      'Image',
      'prompt',
      'confirm',
      'location',
      'setTimeout',
      'clearTimeout',
      generateCardSlotEditorJS(),
    )(
      windowStub,
      documentStub,
      { getItem: () => null, setItem: () => {} },
      function ImageStub() {},
      () => null,
      () => false,
      { reload: () => {} },
      setTimeout,
      clearTimeout,
    );

    // 1000 / 1600 = 0.625 scale: a.x 800->500, a.width 400->250; stored draft remains untouched!
    expect(wA.styles.get('--hdp-ff-x')).toBe('500px');
    expect(wA.styles.get('--hdp-ff-width')).toBe('250px');
    expect(draft.cards.slots.a.freeform.desktop).toEqual({ x: 800, y: 200, width: 400, height: 180 });

    // Switch preview to tablet -> sets attribute and updates button aria-pressed
    windowStub.hdpSetPreviewViewport('tablet');
    expect(homeAttrs.get('data-hdp-preview-viewport')).toBe('tablet');
    expect(vpBtns[1].attrs['aria-pressed']).toBe('true');

    // Switch preview to mobile -> syncs reading order (b is at y=20 before a at y=200)
    windowStub.hdpSetPreviewViewport('mobile');
    expect(homeAttrs.get('data-hdp-preview-viewport')).toBe('mobile');
    expect(draft.cards.slots.b.order).toBe(0);
    expect(draft.cards.slots.a.order).toBe(1);
    expect(wB.style.order).toBe(0);
    expect(wA.style.order).toBe(1);
  });

  it('supports 12px gap snapping on drag and equal-width/equal-height snapping on resize', () => {
    const windowStub: Record<string, any> = {};
    new Function(
      'window',
      'document',
      'localStorage',
      'Image',
      'prompt',
      'confirm',
      'location',
      'setTimeout',
      'clearTimeout',
      `${generateCardSlotEditorJS()}
window.testSnapFreeformRect = hdpSnapFreeformRect;
window.testSnapFreeformResizeRect = hdpSnapFreeformResizeRect;`,
    )(
      windowStub,
      { readyState: 'loading', addEventListener: () => {} },
      { getItem: () => null, setItem: () => {} },
      function ImageStub() {},
      () => null,
      () => false,
      { reload: () => {} },
      setTimeout,
      clearTimeout,
    );

    const peer = { x: 0, y: 0, width: 300, height: 180 };
    // Drag near peer.right + 12 (312): direct edge 300 is 15px away (>10), gap anchor 312 is 3px away (<=8)
    const gapDrag = windowStub.testSnapFreeformRect(
      { x: 315, y: 196, width: 220, height: 140 },
      [peer],
      1200,
      true,
      10,
      800,
    );
    expect(gapDrag).toMatchObject({
      rect: { x: 312, y: 192, width: 220, height: 140 },
      guideX: 312,
      guideY: 192,
      guideXKind: 'gap',
      guideYKind: 'gap',
      guideXLabel: '12px',
      guideYLabel: '12px',
    });

    // Resize width near peer.width (300) and height near peer.height (180) far from peer coordinates
    const sizeResize = windowStub.testSnapFreeformResizeRect(
      { x: 400, y: 260, width: 296, height: 184 },
      [peer],
      1200,
      true,
      10,
      'se',
      800,
    );
    expect(sizeResize).toMatchObject({
      rect: { x: 400, y: 260, width: 300, height: 180 },
      guideXKind: 'size',
      guideYKind: 'size',
      guideXLabel: '等宽',
      guideYLabel: '等高',
    });
  });
});
