/**
 * Sidebar — Desktop Navigation
 *
 * Generates the left sidebar HTML with:
 *   - Dashboard title/header
 *   - Home button
 *   - Floor-grouped area list with entity counts
 *   - Devices button
 *   - Settings gear (bottom)
 */

import type { Hass, AreaSummary, BlueprintInstance, StrategyConfig } from '../types';
import { groupAreasByFloor } from '../utils/area-entities';
import { getAreaIcon } from '../utils/dashboard-model';
import { safeBlueprintViewId } from '../utils/dom-id';
import { escapeAttribute, escapeHTML, escapeURLAttribute } from '../utils/html';
import { shouldShowSettings } from '../utils/permissions';

export interface SidebarOptions {
  title: string;
  areas: AreaSummary[];
  blueprintPages?: BlueprintInstance[];
  hass: Hass;
  config: StrategyConfig;
  hiddenAreas: string[];
}

/**
 * Build the sidebar HTML string.
 */
export function buildSidebarHTML(opts: SidebarOptions): string {
  const { title, areas, blueprintPages = [], hass, config, hiddenAreas } = opts;
  const visibleAreas = areas.filter(a => !hiddenAreas.includes(a.area_id));
  const floorGroups = groupAreasByFloor(hass);
  const showSettings = shouldShowSettings(hass, config);
  const avatar = buildAvatarHTML(hass, config);

  // Build floor sections
  const floorSections: string[] = [];
  const groupedAreaIds = new Set<string>();
  const floors = Array.from(floorGroups.entries()).sort((a, b) => {
    if (a[0] === null) return 1;
    if (b[0] === null) return -1;
    return 0;
  });

  for (const [floorId, { floorName, areas: floorAreaIds }] of floors) {
    const floorAreas = visibleAreas.filter(a => floorAreaIds.includes(a.area_id));
    if (floorAreas.length === 0) continue;
    floorAreas.forEach(area => groupedAreaIds.add(area.area_id));

    const areaItems = floorAreas.map(a => {
      const icon = getAreaIcon(a.area_name);
      const activeHTML = `<span class="sb-active-cnt" data-sb-active-area="${escapeAttribute(a.area_id)}" data-active="${a.active_count > 0 ? 'true' : 'false'}">${a.active_count > 0 ? `${a.active_count} 开` : ''}</span>`;
      const tempHTML = a.temp ? `<span class="sb-temp">${escapeHTML(a.temp)}</span>` : '';
      const areaId = escapeAttribute(a.area_id);
      return `<button class="sb-area-btn" data-area="${areaId}" data-view="${areaId}" data-action="show-view">
        <span class="sb-area-icon">${getAreaIconSVG(icon)}</span>
        <span class="sb-area-info">
          <span class="sb-area-name">${escapeHTML(a.area_name)}</span>
          <span class="sb-area-meta">${a.entity_count} 设备${activeHTML}${tempHTML}</span>
        </span>
      </button>`;
    }).join('');

    const sectionTitle = floorName
      ? `<div class="sb-floor-label">${escapeHTML(floorName)}</div>`
      : '';

    floorSections.push(`${sectionTitle}<div class="sb-floor-group">${areaItems}</div>`);
  }

  const ungroupedAreas = visibleAreas.filter(area => !groupedAreaIds.has(area.area_id));
  if (ungroupedAreas.length) {
    const areaItems = ungroupedAreas.map(a => {
      const icon = getAreaIcon(a.area_name);
      const activeHTML = `<span class="sb-active-cnt" data-sb-active-area="${escapeAttribute(a.area_id)}" data-active="${a.active_count > 0 ? 'true' : 'false'}">${a.active_count > 0 ? `${a.active_count} 开` : ''}</span>`;
      const tempHTML = a.temp ? `<span class="sb-temp">${escapeHTML(a.temp)}</span>` : '';
      const areaId = escapeAttribute(a.area_id);
      return `<button class="sb-area-btn" data-area="${areaId}" data-view="${areaId}" data-action="show-view">
        <span class="sb-area-icon">${getAreaIconSVG(icon)}</span>
        <span class="sb-area-info">
          <span class="sb-area-name">${escapeHTML(a.area_name)}</span>
          <span class="sb-area-meta">${a.entity_count} 设备${activeHTML}${tempHTML}</span>
        </span>
      </button>`;
    }).join('');
    floorSections.push(`<div class="sb-floor-label">其他</div><div class="sb-floor-group">${areaItems}</div>`);
  }

  const settingsFooter = showSettings
    ? `<div class="sb-footer">
      <button class="sb-nav-btn" data-view="settings" data-action="show-view">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
        <span>设置</span>
        <span class="sb-dirty-dot" data-hdp-settings-dirty-dot data-dirty="false" aria-label="有未保存更改"></span>
      </button>
      <button type="button" class="sb-studio-quick-btn" data-action="open-theme-studio" title="打开主题工作室" aria-label="打开主题工作室">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>
      </button>
    </div>`
    : '';

  const blueprintNavHTML = blueprintPages.map(page => {
    const viewId = escapeAttribute(safeBlueprintViewId(page.id));
    return `<button class="sb-nav-btn" data-view="${viewId}" data-action="show-view">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
      <span>${escapeHTML(page.name)}</span>
    </button>`;
  }).join('');

  return `<div class="sb-header">
    <div class="sb-title">${escapeHTML(title)}</div>
    ${avatar.buttonHTML}
  </div>
  <nav class="sb-nav">
    <button class="sb-nav-btn sb-nav-btn--active" data-view="home" data-action="show-view">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
      <span>首页</span>
    </button>
    <button class="sb-nav-btn" data-view="devices" data-action="show-view">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>
      <span>设备</span>
    </button>
    ${blueprintNavHTML}
  </nav>
  <div class="sb-divider"></div>
  <div class="sb-areas">
    ${floorSections.join('')}
  </div>
  ${settingsFooter}`;
}

export { shouldShowSettings };

/**
 * Generate sidebar CSS styles.
 */
export function getSidebarCSS(): string {
  return `
    .hdp-sidebar {
      width: clamp(200px, var(--hdp-sidebar-width, 256px), min(400px, 42vw));
      min-width: 180px;
      max-width: min(400px, 42vw);
      height: var(--hdp-available-height, 100dvh);
      max-height: var(--hdp-available-height, 100dvh);
      background: color-mix(in srgb, var(--hdp-surface-card, var(--hdp-card-bg)) 94%, transparent);
      backdrop-filter: blur(20px) saturate(160%);
      -webkit-backdrop-filter: blur(20px) saturate(160%);
      border-right: 1px solid var(--hdp-border);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      position: sticky;
      top: 0;
      flex-shrink: 0;
    }
    .sb-header {
      padding: 22px 16px 14px;
      flex-shrink: 0;
    }
    .sb-title {
      font: inherit;
      font-size: 19px;
      font-weight: 700;
      letter-spacing: -0.025em;
      color: var(--hdp-text);
    }
    .sb-profile-btn {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      min-width: 0;
      margin-top: 14px;
      padding: 8px;
      border: 1px solid var(--hdp-border);
      border-radius: var(--hdp-radius);
      background: var(--hdp-control-bg, var(--hdp-surface-muted, var(--hdp-bg)));
      color: var(--hdp-text);
      cursor: pointer;
      text-align: left;
      transition: border-color 0.15s ease, background 0.15s ease, transform 0.15s ease;
      font: inherit;
    }
    .sb-profile-btn:hover {
      border-color: var(--hdp-primary);
      background: var(--hdp-control-bg-hover, var(--hdp-primary-light, rgba(79,110,247,0.08)));
      transform: translateY(-1px);
    }
    .sb-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 40px;
      overflow: hidden;
      background: var(--hdp-gradient-primary, var(--hdp-primary));
      color: var(--hdp-text-inverse, var(--primary-background-color, Canvas));
      font-size: 15px;
      font-weight: 800;
      line-height: 1;
      border: 2px solid var(--hdp-surface-card, var(--hdp-card-bg));
      box-shadow: var(--hdp-shadow-card, 0 2px 8px color-mix(in srgb, var(--hdp-text, CanvasText) 12%, transparent));
    }
    .sb-avatar-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .sb-profile-meta {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .sb-profile-name {
      font-size: 13px;
      font-weight: 700;
      color: var(--hdp-text);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .sb-profile-hint {
      font-size: 11px;
      color: var(--hdp-text-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .sb-nav {
      padding: 0 8px;
      display: flex;
      flex-direction: column;
      gap: 2px;
      flex-shrink: 0;
    }
    .sb-nav-btn {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 12px;
      border-radius: var(--hdp-radius);
      border: 1px solid transparent;
      background: transparent;
      cursor: pointer;
      transition: all 0.15s ease;
      width: 100%;
      text-align: left;
      font: inherit;
      font-size: 14px;
      font-weight: 500;
      color: var(--hdp-text-secondary);
    }
    .sb-nav-btn:hover {
      background: var(--hdp-control-bg-hover, var(--hdp-surface-muted, var(--hdp-divider)));
      color: var(--hdp-text);
    }
    .sb-nav-btn--active {
      background: var(--hdp-primary-light, rgba(79,110,247,0.1));
      color: var(--hdp-primary);
      border-color: color-mix(in srgb, var(--hdp-primary) 24%, var(--hdp-border));
      font-weight: 600;
    }
    .sb-nav-btn svg {
      width: 20px; height: 20px;
      flex-shrink: 0;
    }
    .sb-divider {
      height: 1px;
      background: var(--hdp-border);
      margin: 8px 16px;
      flex-shrink: 0;
    }
    .sb-areas {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      padding: 0 8px;
    }
    .sb-floor-label {
      font: inherit;
      font-size: 11px;
      font-weight: 700;
      color: var(--hdp-text-muted);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      padding: 12px 12px 6px;
    }
    .sb-floor-group {
      display: flex;
      flex-direction: column;
      gap: 1px;
    }
    .sb-area-btn {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 12px;
      border-radius: var(--hdp-radius);
      border: 1px solid transparent;
      background: transparent;
      cursor: pointer;
      transition: all 0.15s ease;
      width: 100%;
      text-align: left;
      font: inherit;
      font-size: 13px;
      color: var(--hdp-text-secondary);
    }
    .sb-area-btn:hover {
      background: var(--hdp-control-bg-hover, var(--hdp-surface-muted, var(--hdp-divider)));
      color: var(--hdp-text);
    }
    .sb-profile-btn:focus-visible,
    .sb-nav-btn:focus-visible,
    .sb-area-btn:focus-visible {
      outline: 2px solid var(--hdp-primary);
      outline-offset: 2px;
    }
    .sb-area-btn--active {
      background: var(--hdp-primary-light, rgba(79,110,247,0.1));
      color: var(--hdp-primary);
      border-color: color-mix(in srgb, var(--hdp-primary) 24%, var(--hdp-border));
      font-weight: 600;
    }
    .sb-area-icon {
      width: 28px; height: 28px;
      border-radius: var(--hdp-radius-sm);
      background: var(--hdp-surface-muted, var(--hdp-divider));
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .sb-area-btn--active .sb-area-icon {
      background: var(--hdp-primary-light, rgba(79,110,247,0.15));
      color: var(--hdp-primary);
    }
    .sb-area-icon svg {
      width: 16px; height: 16px;
    }
    .sb-area-info {
      display: flex;
      flex-direction: column;
      min-width: 0;
      flex: 1;
    }
    .sb-area-name {
      font: inherit;
      font-size: 13px;
      font-weight: 500;
      color: inherit;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .sb-area-meta {
      font: inherit;
      font-size: 11px;
      color: var(--hdp-text-muted);
      display: flex;
      align-items: center;
      gap: 6px;
      font-variant-numeric: tabular-nums;
    }
    .sb-active-cnt {
      padding: 1px 6px;
      border-radius: 999px;
      background: var(--hdp-success-light, rgba(34, 197, 94, 0.13));
      color: var(--hdp-success);
      font-size: 10px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }
    .sb-active-cnt[data-active="false"] {
      display: none;
    }
    .sb-temp {
      margin-left: auto;
      padding: 1px 6px;
      border-radius: 999px;
      background: var(--hdp-surface-muted, var(--hdp-divider));
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      color: var(--hdp-text-secondary);
    }
    .sb-areas {
      scrollbar-width: thin;
      scrollbar-color: color-mix(in srgb, var(--hdp-text-muted) 28%, transparent) transparent;
    }
    .sb-areas::-webkit-scrollbar { width: 5px; }
    .sb-areas::-webkit-scrollbar-thumb {
      border-radius: 999px;
      background: color-mix(in srgb, var(--hdp-text-muted) 28%, transparent);
    }
    .sb-footer {
      padding: 10px;
      border-top: 1px solid var(--hdp-border);
      flex-shrink: 0;
      background: var(--hdp-surface-card, var(--hdp-card-bg));
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .sb-footer .sb-nav-btn {
      flex: 1;
      min-width: 0;
    }
    .sb-dirty-dot {
      display: none;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      margin-left: auto;
      background: var(--hdp-warning, #F59E0B);
      box-shadow: 0 0 0 3px var(--hdp-warning-light, rgba(245, 158, 11, 0.16));
      flex-shrink: 0;
    }
    .sb-dirty-dot[data-dirty="true"] {
      display: inline-block;
    }
    .sb-studio-quick-btn {
      width: 38px;
      height: 38px;
      border-radius: var(--hdp-radius-sm, 8px);
      border: 1px solid var(--hdp-border);
      background: var(--hdp-control-bg, var(--hdp-surface-muted));
      color: var(--hdp-text-secondary);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      flex-shrink: 0;
      transition: all 0.16s ease;
    }
    .sb-studio-quick-btn:hover {
      color: var(--hdp-primary);
      border-color: color-mix(in srgb, var(--hdp-primary) 40%, var(--hdp-border));
      background: var(--hdp-primary-light);
    }
    .sb-studio-quick-btn svg { width: 17px; height: 17px; }
    .hdp-resize-handle {
      width: 6px;
      cursor: col-resize;
      background: transparent;
      position: relative;
      flex-shrink: 0;
      touch-action: none;
    }
    .hdp-resize-handle::after {
      content: '';
      position: absolute;
      top: 0;
      bottom: 0;
      left: 2px;
      width: 2px;
      background: transparent;
      transition: background 0.15s ease;
    }
    .hdp-resize-handle:hover::after,
    .hdp-resize-handle:active::after {
      background: var(--hdp-primary);
    }
  `;
}

function buildAvatarHTML(hass: Hass, config: StrategyConfig): { buttonHTML: string } {
  const dashboard = config.hdp_config?.dashboard as { avatar_url?: string; avatar?: string } | undefined;
  const rawAvatarUrl = dashboard?.avatar_url || dashboard?.avatar || '';
  const avatarUrl = escapeURLAttribute(rawAvatarUrl);
  const userName = hass.user?.name || config.hdp_config?.dashboard?.name || 'Home';
  const initials = getInitials(userName);
  const avatarInner = avatarUrl
    ? `<img class="sb-avatar-img" src="${avatarUrl}" alt="${escapeAttribute(userName)}" loading="lazy" />`
    : escapeHTML(initials);

  return {
    buttonHTML: `<button type="button" class="sb-profile-btn" data-action="toggle-dashboard-fullscreen" aria-label="切换仪表盘全屏" aria-pressed="false">
      <span class="sb-avatar" data-avatar-fallback="${escapeAttribute(initials)}">${avatarInner}</span>
      <span class="sb-profile-meta">
        <span class="sb-profile-name">${escapeHTML(userName)}</span>
        <span class="sb-profile-hint">点击全屏仪表盘</span>
      </span>
    </button>`,
  };
}

function getInitials(name: string): string {
  const parts = String(name || 'Home').trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1
    ? `${parts[0][0] || ''}${parts[1][0] || ''}`
    : (parts[0] || 'H').slice(0, 2);
  return letters.toUpperCase();
}

// ─── Area Icon SVGs ────────────────────────────────────────────────────────

function getAreaIconSVG(mdiName: string): string {
  const c = 'currentColor';
  const icons: Record<string, string> = {
    'mdi:sofa': `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><path d="M4 11v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/><path d="M6 11V7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4"/><path d="M4 15v2M20 15v2"/></svg>`,
    'mdi:chef-hat': `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6z"/><line x1="6" y1="17" x2="18" y2="17"/></svg>`,
    'mdi:bed-king': `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/></svg>`,
    'mdi:bed': `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/></svg>`,
    'mdi:shower': `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><path d="M4 4l16 0"/><path d="M4 12l16 0"/><path d="M8 4l0 8"/><path d="M16 4l0 8"/></svg>`,
    'mdi:door': `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><path d="M5 2h14a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z"/><circle cx="15" cy="12" r="1" fill="${c}"/></svg>`,
    'mdi:car': `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><path d="M5 17h14M5 17a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1l2-3h8l2 3h1a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2M5 17v2M19 17v2"/><circle cx="7.5" cy="14.5" r="1.5" fill="${c}"/><circle cx="16.5" cy="14.5" r="1.5" fill="${c}"/></svg>`,
    'mdi:flower': `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>`,
    'mdi:desk': `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><rect x="2" y="6" width="20" height="4" rx="1"/><path d="M4 10v8M20 10v8M8 14h8"/></svg>`,
    'mdi:home-outline': `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
  };
  return icons[mdiName] || icons['mdi:home-outline'];
}
