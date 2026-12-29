/**
 * Hass Dashboard Pro v6 — Dual-Engine Preview Entry Point
 *
 * 1. Native Lit Shell & polished default Home cards (zero html-pro-card dependency).
 * 2. Preserved & enhanced <hdp-ai-card> engine for AI-generated HTML device cards.
 * 3. Standalone custom elements usable inside HA native Sections dashboards.
 */

import './components/hdp-app';
import './components/hdp-ai-card';
import './components/hdp-ai-studio';
import './components/hdp-ha-card-slot';
import './components/hdp-settings-sheet';
import './components/hdp-welcome-card';
import './components/hdp-status-pills';
import './components/hdp-env-card';
import './components/hdp-power-card';
import './components/hdp-summary-card';
import './components/hdp-entity-tile';
import './components/hdp-scene3d-card';
import './components/hdp-sidebar';

import { VERSION } from '../version';

const STRATEGY_TYPE = 'hass-dashboard-pro-v6';
const STRATEGY_TAG = `ll-strategy-dashboard-${STRATEGY_TYPE}`;

if (!customElements.get(STRATEGY_TAG)) {
  customElements.define(
    STRATEGY_TAG,
    class extends HTMLElement {
      static async generate(config: any) {
        return {
          views: [
            {
              title: config?.hdp_config?.dashboard?.name || config?.title || '首页',
              path: 'home',
              icon: config?.hdp_config?.dashboard?.icon || 'mdi:home',
              panel: true,
              badges: [],
              cards: [
                {
                  ...config,
                  type: 'custom:hdp-v6-app',
                },
              ],
            },
          ],
        };
      }
    },
  );
}

const win = window as any;
win.customStrategies = win.customStrategies || [];
if (!win.customStrategies.some((s: any) => s?.type === `custom:${STRATEGY_TYPE}`)) {
  win.customStrategies.push({
    type: `custom:${STRATEGY_TYPE}`,
    strategyType: 'dashboard',
    name: 'Hass Dashboard Pro v6 (Preview)',
    description: 'Dual-engine Lit shell + enhanced AI HTML device cards',
    documentationURL: 'https://github.com/SecSunshine/hass-dashboard-pro',
  });
}

win.customCards = win.customCards || [];
const standaloneCards = [
  { type: 'hdp-ai-card', name: 'HDP AI HTML Card', description: 'Isolated AI-generated HTML device card with live entity/bar bindings' },
  { type: 'hdp-scene3d-card', name: 'HDP 3D Smart Home', description: 'Interactive WebGL2 3D floorplan with real-time solar lighting' },
  { type: 'hdp-welcome-card', name: 'HDP Welcome Hero', description: 'Sun-phase welcome banner with clock, weather, power & lights-off pill' },
  { type: 'hdp-env-card', name: 'HDP Environment KPIs', description: 'Indoor temperature, humidity, alarm and active automations' },
  { type: 'hdp-power-card', name: 'HDP House Power', description: 'Live per-room wattage leaderboard and total consumption' },
  { type: 'hdp-summary-card', name: 'HDP System Overview', description: 'Balanced 3x2 grid of entities, devices, areas, active, updates & automations' },
  { type: 'hdp-entity-tile', name: 'HDP Quick Entity Tile', description: 'Tactile tile with inline light/cover/fan/volume sliders and climate steppers' },
];
for (const meta of standaloneCards) {
  if (!win.customCards.some((c: any) => c?.type === meta.type)) {
    win.customCards.push(meta);
  }
}

console.info(
  `%cHass Dashboard Pro %cv${VERSION} %cDual-Engine loaded`,
  'color: #5B7CFA; font-weight: bold;',
  'color: #94A3B8;',
  'color: #34D399;',
);
