import { describe, expect, it } from 'vitest';
import { buildBottomNavHTML, getBottomNavCSS } from './bottom-nav';

describe('bottom navigation', () => {
  it('uses shared surface and control tokens for mobile navigation', () => {
    const css = getBottomNavCSS();

    expect(css).toContain('background: var(--hdp-surface-card, var(--hdp-card-bg, var(--ha-card-background, var(--card-background-color))));');
    expect(css).toContain('box-shadow: var(--hdp-shadow-elevated, 0 -4px 24px color-mix(in srgb, var(--hdp-text, CanvasText) 10%, transparent));');
    expect(css).toContain('background: var(--hdp-control-bg-hover, var(--hdp-surface-muted, var(--hdp-primary-light)));');
    expect(css).toContain('background: var(--hdp-primary-light, var(--hdp-control-bg-hover, var(--hdp-surface-muted)));');
    expect(css).toContain('background: var(--hdp-modal-bg, var(--hdp-surface-card, var(--hdp-card-bg, var(--ha-card-background, var(--card-background-color)))));');
    expect(css).toContain('background: var(--hdp-control-bg-hover, var(--hdp-surface-muted, var(--hdp-divider)));');
    expect(css).toContain('.bn-btn:focus-visible');
    expect(css).toContain('.bn-sheet-item:focus-visible');
  });

  it('renders settings and blueprint sheet navigation safely', () => {
    const html = buildBottomNavHTML({
      showSettings: true,
      blueprintPages: [
        { id: 'one', name: 'One <Page>', icon: 'mdi:puzzle', inputs: {}, card: { type: 'custom:html-pro-card' }, blueprint_yaml: '' },
        { id: 'two', name: 'Two', icon: 'mdi:puzzle', inputs: {}, card: { type: 'custom:html-pro-card' }, blueprint_yaml: '' },
      ],
    });

    expect(html).toContain('class="hdp-bottom-nav"');
    expect(html).toContain('data-view="settings"');
    expect(html).toContain('class="bn-sheet"');
    expect(html).toContain('data-action="toggle-bottom-sheet"');
    expect(html).toContain('data-close-sheet="true"');
    expect(html).toContain('data-action="toggle-ha-menu"');
    expect(html).not.toContain('onclick=');
    expect(html).toContain('One &lt;Page&gt;');
    expect(html).not.toContain('One <Page>');
  });

  it('renders an areas drawer on mobile and respects safe-area-inset-bottom', () => {
    const html = buildBottomNavHTML({
      showSettings: true,
      blueprintPages: [],
      areas: [{
        area_id: 'living',
        area_name: '客厅',
        icon: 'mdi:sofa',
        entity_count: 4,
        active_count: 1,
        temp: '23°C',
        humidity: null,
        domain_counts: {},
      }],
    });
    const css = getBottomNavCSS();

    expect(html).toContain('data-action="toggle-area-sheet"');
    expect(html).toContain('id="hdp-area-sheet"');
    expect(html).toContain('data-area="living" data-view="living" data-action="show-view" data-close-sheet="true"');
    expect(html).toContain('客厅（4 设备 · 23°C）');
    expect(css).toContain('height: calc(var(--hdp-bottom-nav-height, 64px) + env(safe-area-inset-bottom, 0px));');
  });
});
