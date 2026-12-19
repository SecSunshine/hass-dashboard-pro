/**
 * Strongly-Typed Shared Client Runtime
 *
 * Installed onto `window.__HDP_RUNTIME__` by `src/index.ts` when the dashboard
 * resource loads in Home Assistant. Inline card scripts delegate to this typed
 * runtime whenever present, ensuring a single source of truth for Shadow DOM
 * root discovery, HTML/URL sanitization, temperature conversion, and YAML parsing.
 */

import {
  findHdpElementById,
  findHdpQuery,
  findHdpQueryAll,
  findHdpRoot,
} from './dom-root';
import { escapeAttribute, escapeHTML, sanitizeImageURL } from '../utils/html';
import {
  formatTemperatureCelsius,
  isTemperatureLikeEntity,
  normalizeTemperatureToCelsius,
} from '../utils/temperature';
import { parseBlueprintYAML, parseCardYAML } from '../blueprints/blueprint-parser';
import { mountAllScene3D, mountScene3D, notifyScene3DState } from '../scene3d/controller';
import {
  bindLazyViewListeners,
  computeLiveAggregateCounts,
  filterLazyArea,
  filterLazyDevices,
  hydrateAreaDomain,
  hydrateAreaView,
  hydrateDeviceDomain,
  loadMoreLazyGrid,
} from './lazy-views';

export interface HdpSharedRuntime {
  version: string;
  findRoot: typeof findHdpRoot;
  byId: typeof findHdpElementById;
  query: typeof findHdpQuery;
  queryAll: typeof findHdpQueryAll;
  escapeHTML: typeof escapeHTML;
  escapeAttribute: typeof escapeAttribute;
  sanitizeImageURL: typeof sanitizeImageURL;
  isTemperatureLikeEntity: typeof isTemperatureLikeEntity;
  normalizeTemperatureToCelsius: typeof normalizeTemperatureToCelsius;
  formatTemperatureCelsius: typeof formatTemperatureCelsius;
  parseBlueprintYAML: typeof parseBlueprintYAML;
  parseCardYAML: typeof parseCardYAML;
  mountScene3D: typeof mountScene3D;
  mountAllScene3D: typeof mountAllScene3D;
  notifyScene3DState: typeof notifyScene3DState;
  hydrateDeviceDomain: typeof hydrateDeviceDomain;
  hydrateAreaView: typeof hydrateAreaView;
  hydrateAreaDomain: typeof hydrateAreaDomain;
  loadMoreLazyGrid: typeof loadMoreLazyGrid;
  filterLazyDevices: typeof filterLazyDevices;
  filterLazyArea: typeof filterLazyArea;
  bindLazyViewListeners: typeof bindLazyViewListeners;
  computeLiveAggregateCounts: typeof computeLiveAggregateCounts;
}

export function createHdpRuntime(version: string): HdpSharedRuntime {
  return {
    version,
    findRoot: findHdpRoot,
    byId: findHdpElementById,
    query: findHdpQuery,
    queryAll: findHdpQueryAll,
    escapeHTML,
    escapeAttribute,
    sanitizeImageURL,
    isTemperatureLikeEntity,
    normalizeTemperatureToCelsius,
    formatTemperatureCelsius,
    parseBlueprintYAML,
    parseCardYAML,
    mountScene3D,
    mountAllScene3D,
    notifyScene3DState,
    hydrateDeviceDomain,
    hydrateAreaView,
    hydrateAreaDomain,
    loadMoreLazyGrid,
    filterLazyDevices,
    filterLazyArea,
    bindLazyViewListeners,
    computeLiveAggregateCounts,
  };
}

export function installHdpRuntime(version: string, targetWindow?: Record<string, unknown>): HdpSharedRuntime {
  const runtime = createHdpRuntime(version);
  const win = targetWindow || (typeof window !== 'undefined' ? (window as unknown as Record<string, unknown>) : undefined);
  if (win) {
    win.__HDP_RUNTIME__ = runtime;
    win.hdpGetRoot = (hint?: unknown) => runtime.findRoot(hint);
    win.hdpById = (id: string, hint?: unknown) => runtime.byId(id, hint);
    win.hdpQuery = (selector: string, hint?: unknown) => runtime.query(selector, hint);
    win.hdpQueryAll = (selector: string, hint?: unknown) => runtime.queryAll(selector, hint);
    win.hdpMountScene3D = (root?: ParentNode | null) => runtime.mountAllScene3D(root);
    win.hdpNotifyScene3DState = (entityId: string, stateObj: unknown) => runtime.notifyScene3DState(entityId, stateObj);
    win.hdpHydrateDeviceDomain = runtime.hydrateDeviceDomain;
    win.hdpHydrateAreaView = runtime.hydrateAreaView;
    win.hdpHydrateAreaDomain = runtime.hydrateAreaDomain;
    win.hdpLoadMoreLazyGrid = runtime.loadMoreLazyGrid;
    win.hdpFilterLazyDevices = runtime.filterLazyDevices;
    win.hdpFilterLazyArea = runtime.filterLazyArea;
    win.hdpBindLazyViewListeners = runtime.bindLazyViewListeners;
  }
  return runtime;
}
