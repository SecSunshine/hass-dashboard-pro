import { describe, expect, it } from 'vitest';
import {
  findHdpElementById,
  findHdpQuery,
  findHdpQueryAll,
  findHdpRoot,
} from './dom-root';
import { installHdpRuntime } from './index';

describe('runtime Shadow DOM root discovery', () => {
  it('finds #hdp-root across nested open shadow roots and resolves scoped IDs/queries', () => {
    const innerModal = { id: 'bp-import-modal' } as any;
    const entityCard = { id: 'card-1', matches: () => true } as any;
    const hdpRoot: any = {
      id: 'hdp-root',
      classList: { contains: (c: string) => c === 'hdp-root' },
      getBoundingClientRect: () => ({ width: 1200, height: 800 }),
      querySelector: (sel: string) => {
        if (sel === '[id="bp-import-modal"]') return innerModal;
        if (sel === '.hdp-home-content') return entityCard;
        return null;
      },
      querySelectorAll: (sel: string) => (sel === '[data-entity="light.a"]' ? [entityCard] : []),
    };
    const cardShadow: any = {
      getElementById: (id: string) => (id === 'hdp-root' ? hdpRoot : id === 'bp-import-modal' ? innerModal : null),
      querySelector: (sel: string) => (sel.includes('#hdp-root') ? hdpRoot : null),
      querySelectorAll: (sel: string) => (sel.includes('#hdp-root') ? [hdpRoot] : []),
    };
    hdpRoot.getRootNode = () => cardShadow;
    const hostCard = { shadowRoot: cardShadow };
    const outerShadow: any = {
      querySelectorAll: (sel: string) => (sel === '*' ? [hostCard] : []),
    };
    const haHost = { shadowRoot: outerShadow };
    const docStub: any = {
      getElementById: () => null,
      querySelector: () => null,
      querySelectorAll: (sel: string) => (sel === '*' ? [haHost] : []),
    };

    expect(findHdpRoot(undefined, docStub)).toBe(hdpRoot);
    expect(findHdpElementById('bp-import-modal', undefined, docStub)).toBe(innerModal);
    expect(findHdpQuery('.hdp-home-content', undefined, docStub)).toBe(entityCard);
    expect(findHdpQueryAll('[data-entity="light.a"]', undefined, docStub)).toEqual([entityCard]);

    // Hint via composedPath resolves immediately without traversing document
    const fromEvent = findHdpRoot({ composedPath: () => [entityCard, hdpRoot, cardShadow] }, { getElementById: () => null } as any);
    expect(fromEvent).toBe(hdpRoot);
  });

  it('installs typed runtime helpers onto the window object', () => {
    const win: Record<string, any> = {};
    const rt = installHdpRuntime('5.0.0', win);

    expect(win.__HDP_RUNTIME__).toBe(rt);
    expect(rt.version).toBe('5.0.0');
    expect(typeof win.hdpGetRoot).toBe('function');
    expect(typeof win.hdpById).toBe('function');
    expect(rt.escapeHTML('<b>hi</b>')).toBe('&lt;b&gt;hi&lt;/b&gt;');
    expect(rt.sanitizeImageURL('javascript:alert(1)')).toBe('');
    expect(rt.sanitizeImageURL('/local/bg.png')).toBe('/local/bg.png');
  });
});
