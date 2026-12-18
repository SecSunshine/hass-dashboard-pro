/**
 * Shared inline SVG icons for Home Assistant domains and entities.
 * Single source of truth used by Home, Area, and Devices views.
 */

const STROKE = 'currentColor';

export function getDomainIconSVG(domain: string): string {
  switch (domain) {
    case 'light':
      return `<svg viewBox="0 0 24 24" fill="${STROKE}"><path d="M12 2C8.13 2 5 5.13 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.87-3.13-7-7-7z"/></svg>`;
    case 'switch':
    case 'input_boolean':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="${STROKE}" stroke-width="2"><rect x="1" y="5" width="22" height="14" rx="7"/><circle cx="16" cy="12" r="3" fill="${STROKE}" opacity="0.4"/></svg>`;
    case 'climate':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="${STROKE}" stroke-width="2"><path d="M15 13V5a3 3 0 0 0-6 0v8a5 5 0 1 0 6 0z"/></svg>`;
    case 'cover':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="${STROKE}" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="12" x2="21" y2="12"/></svg>`;
    case 'fan':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="${STROKE}" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>`;
    case 'lock':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="${STROKE}" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;
    case 'media_player':
      return `<svg viewBox="0 0 24 24" fill="${STROKE}"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>`;
    case 'vacuum':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="${STROKE}" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg>`;
    case 'camera':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="${STROKE}" stroke-width="2"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>`;
    case 'alarm_control_panel':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="${STROKE}" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;
    case 'humidifier':
    case 'water_heater':
    case 'valve':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="${STROKE}" stroke-width="2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`;
    case 'timer':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="${STROKE}" stroke-width="2"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5"/><path d="M9 2h6"/></svg>`;
    case 'sensor':
    case 'binary_sensor':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="${STROKE}" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" fill="${STROKE}" opacity="0.3"/></svg>`;
    case 'button':
    case 'input_button':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="${STROKE}" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3" fill="${STROKE}"/></svg>`;
    default:
      return `<svg viewBox="0 0 24 24" fill="none" stroke="${STROKE}" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="12" cy="12" r="3" fill="${STROKE}" opacity="0.3"/></svg>`;
  }
}

export function getEntityIconSVG(domain: string, active = false): string {
  switch (domain) {
    case 'cover':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="${STROKE}" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9" opacity="0.5"/><line x1="3" y1="15" x2="21" y2="15" opacity="0.3"/><line x1="12" y1="3" x2="12" y2="21"/></svg>`;
    case 'switch':
    case 'input_boolean':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="${STROKE}" stroke-width="2"><rect x="1" y="5" width="22" height="14" rx="7"/><circle cx="${active ? 16 : 8}" cy="12" r="4" fill="${STROKE}" opacity="0.5"/></svg>`;
    case 'lock':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="${STROKE}" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/><circle cx="12" cy="16" r="1" fill="${STROKE}"/></svg>`;
    case 'sensor':
    case 'binary_sensor':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="${STROKE}" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" fill="${STROKE}" opacity="0.4"/></svg>`;
    default:
      return getDomainIconSVG(domain);
  }
}
