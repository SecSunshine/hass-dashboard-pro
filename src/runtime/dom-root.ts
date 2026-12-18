/**
 * Shadow-DOM-aware Root & Query Helpers
 *
 * Home Assistant custom cards (including custom:html-pro-card) frequently mount
 * inside nested open Shadow DOM roots and keep hidden tab instances cached in DOM.
 * These helpers locate the active, visible `#hdp-root` across shadow boundaries
 * and scope all element lookups cleanly to that dashboard instance.
 */

const MAX_SHADOW_DEPTH = 8;
const MAX_VISITED_NODES = 600;

function isDashboardRoot(node: unknown): node is HTMLElement {
  if (!node || typeof node !== 'object') return false;
  const el = node as HTMLElement;
  return el.id === 'hdp-root' || Boolean(el.classList && el.classList.contains('hdp-root'));
}

function isVisibleElement(el: HTMLElement): boolean {
  if (typeof el.getBoundingClientRect !== 'function') return true;
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

function rootFromHint(hint: unknown): HTMLElement | null {
  if (!hint || typeof hint !== 'object') return null;
  if (isDashboardRoot(hint)) return hint;

  const maybeEvent = hint as { composedPath?: () => unknown[]; target?: unknown };
  if (typeof maybeEvent.composedPath === 'function') {
    const path = maybeEvent.composedPath();
    for (let i = 0; i < path.length; i++) {
      if (isDashboardRoot(path[i])) return path[i] as HTMLElement;
    }
  }

  const node = (maybeEvent.target ?? hint) as {
    closest?: (selector: string) => Element | null;
    getRootNode?: () => Node;
  };
  if (node && typeof node.closest === 'function') {
    const direct = node.closest('#hdp-root, .hdp-root');
    if (isDashboardRoot(direct)) return direct;
  }
  if (node && typeof node.getRootNode === 'function') {
    const rootNode = node.getRootNode() as ShadowRoot | Document | null;
    if (rootNode && typeof (rootNode as Document).getElementById === 'function') {
      const found = (rootNode as Document).getElementById('hdp-root');
      if (found) return found;
    }
    if (rootNode && typeof (rootNode as ShadowRoot).querySelector === 'function') {
      const found = (rootNode as ShadowRoot).querySelector('#hdp-root, .hdp-root');
      if (isDashboardRoot(found)) return found;
    }
  }
  return null;
}

function searchShadowTree(start: Document | ShadowRoot | Element, maxDepth = MAX_SHADOW_DEPTH): HTMLElement | null {
  const queue: Array<{ root: Document | ShadowRoot | Element; depth: number }> = [{ root: start, depth: 0 }];
  let visited = 0;
  let fallback: HTMLElement | null = null;

  while (queue.length > 0 && visited < MAX_VISITED_NODES) {
    const current = queue.shift()!;
    const { root, depth } = current;
    if (!root || typeof (root as ParentNode).querySelectorAll !== 'function') continue;

    const candidates = (root as ParentNode).querySelectorAll('#hdp-root, .hdp-root');
    for (let i = 0; i < candidates.length; i++) {
      const candidate = candidates[i] as HTMLElement;
      if (isVisibleElement(candidate)) return candidate;
      if (!fallback) fallback = candidate;
    }

    if (depth >= maxDepth) continue;
    const all = (root as ParentNode).querySelectorAll('*');
    for (let i = 0; i < all.length && visited < MAX_VISITED_NODES; i++) {
      visited += 1;
      const shadow = (all[i] as HTMLElement).shadowRoot;
      if (shadow) queue.push({ root: shadow, depth: depth + 1 });
    }
  }

  return fallback;
}

export function findHdpRoot(hint?: unknown, doc?: Document): HTMLElement | null {
  const fromHint = rootFromHint(hint);
  if (fromHint) return fromHint;

  const targetDoc = doc || (typeof document !== 'undefined' ? document : undefined);
  if (!targetDoc) return null;

  if (typeof targetDoc.querySelectorAll === 'function') {
    const directMatches = targetDoc.querySelectorAll('#hdp-root');
    let firstDirect: HTMLElement | null = null;
    for (let i = 0; i < directMatches.length; i++) {
      const el = directMatches[i] as HTMLElement;
      if (!firstDirect) firstDirect = el;
      if (isVisibleElement(el)) return el;
    }
    if (firstDirect) return firstDirect;
  }

  if (typeof targetDoc.getElementById === 'function') {
    const byId = targetDoc.getElementById('hdp-root');
    if (byId) return byId;
  }

  return searchShadowTree(targetDoc);
}

export function findHdpElementById(id: string, hint?: unknown, doc?: Document): HTMLElement | null {
  if (!id) return null;
  const root = findHdpRoot(hint, doc);
  if (root) {
    if (root.id === id) return root;
    const rootNode = typeof root.getRootNode === 'function' ? (root.getRootNode() as Document | ShadowRoot) : null;
    if (rootNode && typeof (rootNode as Document).getElementById === 'function') {
      const inShadow = (rootNode as Document).getElementById(id);
      if (inShadow) return inShadow;
    }
    if (typeof root.querySelector === 'function') {
      const escaped = id.replace(/["\\]/g, '\\$&');
      const nested = root.querySelector(`[id="${escaped}"]`);
      if (nested) return nested as HTMLElement;
    }
  }
  const targetDoc = doc || (typeof document !== 'undefined' ? document : undefined);
  if (targetDoc && typeof targetDoc.getElementById === 'function') {
    return targetDoc.getElementById(id);
  }
  return null;
}

export function findHdpQuery<T extends Element = HTMLElement>(
  selector: string,
  hint?: unknown,
  doc?: Document,
): T | null {
  const root = findHdpRoot(hint, doc);
  if (root && typeof root.querySelector === 'function') {
    const found = root.querySelector<T>(selector);
    if (found) return found;
  }
  const targetDoc = doc || (typeof document !== 'undefined' ? document : undefined);
  if (targetDoc && typeof targetDoc.querySelector === 'function') {
    return targetDoc.querySelector<T>(selector);
  }
  return null;
}

export function findHdpQueryAll<T extends Element = HTMLElement>(
  selector: string,
  hint?: unknown,
  doc?: Document,
): T[] {
  const root = findHdpRoot(hint, doc);
  if (root && typeof root.querySelectorAll === 'function') {
    const found = root.querySelectorAll<T>(selector);
    if (found && found.length > 0) return Array.from(found);
  }
  const targetDoc = doc || (typeof document !== 'undefined' ? document : undefined);
  if (targetDoc && typeof targetDoc.querySelectorAll === 'function') {
    return Array.from(targetDoc.querySelectorAll<T>(selector));
  }
  return [];
}
