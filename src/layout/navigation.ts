/**
 * Client-Side Navigation Script
 *
 * Generates the <script> block that handles:
 *   - View switching (home/area/devices/settings/blueprint)
 *   - URL state management (pushState with ?hdp_area=xxx)
 *   - Sidebar resize (drag handle)
 *   - Active state highlighting
 *   - Mobile bottom nav sheet toggle
 *   - HA menu toggle
 */

/**
 * Generate the complete client-side navigation <script> content.
 */
export function buildNavigationScript(defaultView = 'home'): string {
  const defaultViewJSON = JSON.stringify(defaultView);
  return `
// HDP Navigation

(function() {
  var root = (typeof window.hdpGetRoot === 'function' ? window.hdpGetRoot() : null) || document.getElementById('hdp-root');
  if (!root) return;
  if (typeof window.hdpBindLazyViewListeners === 'function') window.hdpBindLazyViewListeners(root);
  var hdpFallbackFullscreen = false;
  var hdpBrowserFullscreenFailed = false;

  function hdpGetActiveRoot(preferredRoot) {
    if (preferredRoot) return preferredRoot;
    var roots = document.querySelectorAll ? document.querySelectorAll('[id="hdp-root"]') : [];
    for (var i = 0; i < roots.length; i++) {
      var rect = roots[i].getBoundingClientRect ? roots[i].getBoundingClientRect() : null;
      if (rect && rect.width > 0 && rect.height > 0) return roots[i];
    }
    if (typeof window.hdpGetRoot === 'function') {
      var shadowRoot = window.hdpGetRoot();
      if (shadowRoot) return shadowRoot;
    }
    return root;
  }

  function hdpSyncViewportHeight(viewRoot) {
    viewRoot = viewRoot || root;
    var rect = viewRoot.getBoundingClientRect ? viewRoot.getBoundingClientRect() : { top: 0 };
    var fullscreen = viewRoot.classList.contains('hdp-root--fullscreen');
    var available = fullscreen ? window.innerHeight : Math.max(320, window.innerHeight - Math.max(0, rect.top));
    viewRoot.style.setProperty('--hdp-available-height', available + 'px');
  }

  function hdpClampSidebarWidth(width) {
    var maxWidth = Math.min(400, Math.max(200, Math.floor(window.innerWidth * 0.42)));
    return Math.max(180, Math.min(maxWidth, width));
  }

  // Read initial view from URL
  var params = new URLSearchParams(window.location.search);
  var initialView = params.get('hdp_area') || ${defaultViewJSON};

  function findView(viewRoot, viewId) {
    var views = viewRoot.querySelectorAll('.hdp-view');
    for (var i = 0; i < views.length; i++) {
      if (views[i].getAttribute('data-view') === viewId) return views[i];
    }
    return null;
  }

  // Show a view by ID
  window.hdpShowView = function(viewId, skipHistory, preferredRoot) {
    var viewRoot = hdpGetActiveRoot(preferredRoot);
    viewId = typeof viewId === 'string' && viewId ? viewId : 'home';
    var currentVisible = null;
    // Hide all views
    var views = viewRoot.querySelectorAll('.hdp-view');
    for (var i = 0; i < views.length; i++) {
      if (views[i].style.display !== 'none') currentVisible = views[i].getAttribute('data-view');
      views[i].style.display = 'none';
    }
    // Show target view
    var target = findView(viewRoot, viewId);
    if (target) {
      if (target.querySelector && target.querySelector('[data-hdp-lazy-area]:not([data-lazy-hydrated="true"])') && typeof window.hdpHydrateAreaView === 'function') {
        window.hdpHydrateAreaView(target, viewId);
      }
      target.style.display = '';
    } else {
      // Fallback to home
      var home = viewRoot.querySelector('.hdp-view[data-view="home"]');
      if (home) home.style.display = '';
      viewId = 'home';
    }

    if (!skipHistory && viewId !== currentVisible) {
      // Keep the query parameter relative to the native top-level view.
      var url = new URL(window.location.href);
      if (viewId === ${defaultViewJSON}) {
        url.searchParams.delete('hdp_area');
      } else {
        url.searchParams.set('hdp_area', viewId);
      }
      window.history.pushState(null, '', url.toString());
    }

    // Update sidebar active states and close any open mobile sheet
    updateActiveStates(viewRoot, viewId);
    if (typeof window.hdpCloseSheet === 'function') window.hdpCloseSheet();
    var mainEl = viewRoot.querySelector ? viewRoot.querySelector('.hdp-main') : null;
    if (mainEl) mainEl.scrollTop = 0;
    hdpSyncViewportHeight(viewRoot);
    if (typeof window.hdpRefreshFreeformHome === 'function') {
      window.hdpRefreshFreeformHome(target);
    }
    if (viewId.indexOf('bp-') === 0 && typeof window.hdpMountNativeBlueprintCards === 'function') {
      window.hdpMountNativeBlueprintCards(target);
    }
  };

  // Update active button highlighting
  function updateActiveStates(viewRoot, viewId) {
    // Sidebar nav buttons
    var navBtns = viewRoot.querySelectorAll('.sb-nav-btn');
    for (var i = 0; i < navBtns.length; i++) {
      var btn = navBtns[i];
      var btnView = btn.getAttribute('data-view');
      if (btnView === viewId || (btnView === 'home' && viewId === 'home')) {
        btn.classList.add('sb-nav-btn--active');
      } else {
        btn.classList.remove('sb-nav-btn--active');
      }
    }
    // Area buttons
    var isAreaView = false;
    var areaBtns = viewRoot.querySelectorAll('.sb-area-btn');
    for (var i = 0; i < areaBtns.length; i++) {
      var btn = areaBtns[i];
      if (btn.getAttribute('data-area') === viewId) {
        btn.classList.add('sb-area-btn--active');
        isAreaView = true;
      } else {
        btn.classList.remove('sb-area-btn--active');
      }
    }
    var isBpView = typeof viewId === 'string' && viewId.indexOf('bp-') === 0;
    // Bottom nav buttons
    var bnBtns = viewRoot.querySelectorAll('.bn-btn');
    for (var i = 0; i < bnBtns.length; i++) {
      var btn = bnBtns[i];
      var btnView = btn.getAttribute('data-view');
      var btnAction = btn.getAttribute('data-action');
      var isActive = btnView === viewId
        || (btnAction === 'toggle-area-sheet' && isAreaView)
        || (btnAction === 'toggle-bottom-sheet' && isBpView);
      if (isActive) {
        btn.classList.add('bn-btn--active');
      } else {
        btn.classList.remove('bn-btn--active');
      }
    }
  }

  // Handle browser back/forward (deduplicated across multiple HA top-level tabs)
  if (window.__hdpPopstateHandler && window.removeEventListener) {
    window.removeEventListener('popstate', window.__hdpPopstateHandler);
  }
  window.__hdpPopstateHandler = function() {
    var viewRoot = hdpGetActiveRoot();
    var params = new URLSearchParams(window.location.search);
    var viewId = params.get('hdp_area') || ${defaultViewJSON};
    window.hdpShowView(viewId, true, viewRoot);
  };
  window.addEventListener('popstate', window.__hdpPopstateHandler);

  // Sidebar Resize
  var handle = root.querySelector('.hdp-resize-handle');
  var sidebar = root.querySelector('.hdp-sidebar');
  if (handle && sidebar) {
    var startX = 0, startWidth = 0;

    // Restore saved width
    try {
      var saved = localStorage.getItem('hdp_sidebar_width');
      if (saved) sidebar.style.width = hdpClampSidebarWidth(Number(saved) || sidebar.offsetWidth) + 'px';
    } catch(e) {}

    handle.addEventListener('mousedown', function(e) {
      e.preventDefault();
      startX = e.clientX;
      startWidth = sidebar.offsetWidth;

      function onMove(e) {
        var delta = e.clientX - startX;
        var newWidth = hdpClampSidebarWidth(startWidth + delta);
        sidebar.style.width = newWidth + 'px';
      }

      function onUp() {
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
        try {
          localStorage.setItem('hdp_sidebar_width', sidebar.offsetWidth);
        } catch(e) {}
        if (typeof window.hdpRefreshFreeformHome === 'function') window.hdpRefreshFreeformHome();
      }

      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
    });

    // Touch support for resize
    handle.addEventListener('touchstart', function(e) {
      if (!e.touches || !e.touches.length) return;
      if (e.preventDefault) e.preventDefault();
      startX = e.touches[0].clientX;
      startWidth = sidebar.offsetWidth;

      function onTouchMove(e) {
        if (!e.touches || !e.touches.length) return;
        if (e.preventDefault) e.preventDefault();
        var delta = e.touches[0].clientX - startX;
        var newWidth = hdpClampSidebarWidth(startWidth + delta);
        sidebar.style.width = newWidth + 'px';
      }

      function onTouchEnd() {
        document.removeEventListener('touchmove', onTouchMove);
        document.removeEventListener('touchend', onTouchEnd);
        document.removeEventListener('touchcancel', onTouchEnd);
        try {
          localStorage.setItem('hdp_sidebar_width', sidebar.offsetWidth);
        } catch(e) {}
        if (typeof window.hdpRefreshFreeformHome === 'function') window.hdpRefreshFreeformHome();
      }

      document.addEventListener('touchmove', onTouchMove, { passive: false });
      document.addEventListener('touchend', onTouchEnd);
      document.addEventListener('touchcancel', onTouchEnd);
    }, { passive: false });
  }

  function findSheetById(id) {
    var activeRoot = hdpGetActiveRoot();
    if (activeRoot && activeRoot.querySelector) {
      var scoped = activeRoot.querySelector('#' + id);
      if (scoped) return scoped;
    }
    return document.getElementById ? document.getElementById(id) : null;
  }

  function toggleSheetById(id, otherId) {
    var other = otherId ? findSheetById(otherId) : null;
    if (other) other.style.display = 'none';
    var sheet = findSheetById(id);
    if (sheet) {
      sheet.style.display = sheet.style.display === 'none' ? 'block' : 'none';
    }
  }

  // Mobile Sheet Toggle
  window.hdpToggleSheet = function() {
    toggleSheetById('hdp-sheet', 'hdp-area-sheet');
  };

  window.hdpToggleAreaSheet = function() {
    toggleSheetById('hdp-area-sheet', 'hdp-sheet');
  };

  window.hdpCloseSheet = function() {
    var sheet = findSheetById('hdp-sheet');
    if (sheet) sheet.style.display = 'none';
    var areaSheet = findSheetById('hdp-area-sheet');
    if (areaSheet) areaSheet.style.display = 'none';
  };

  // HA Menu Toggle — dispatch from inside the active dashboard root so the composed
  // event bubbles through <home-assistant-main> inside <home-assistant>'s shadowRoot.
  window.hdpToggleHAMenu = function() {
    if (typeof window.hdpCloseSheet === 'function') window.hdpCloseSheet();
    var event = new CustomEvent('hass-toggle-menu', {
      bubbles: true,
      composed: true,
    });
    var activeRoot = hdpGetActiveRoot();
    var target = (activeRoot && typeof activeRoot.dispatchEvent === 'function' ? activeRoot : null)
      || (document.querySelector && (document.querySelector('hui-root') || document.querySelector('home-assistant')))
      || window;
    if (target && typeof target.dispatchEvent === 'function') {
      target.dispatchEvent(event);
    } else if (typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(event);
    }
  };

  function closestNavigationAction(e) {
    if (e && e.target && e.target.closest) {
      var direct = e.target.closest('[data-action]');
      if (direct && root.contains(direct)) return direct;
    }
    var path = e && typeof e.composedPath === 'function' ? e.composedPath() : [];
    for (var i = 0; i < path.length; i++) {
      if (path[i] === root) break;
      if (path[i] && path[i].matches && path[i].matches('[data-action]')) return path[i];
    }
    return null;
  }

  root.addEventListener('click', function(e) {
    var control = closestNavigationAction(e);
    if (!control) {
      var raw = (e && typeof e.composedPath === 'function' && e.composedPath()[0]) || (e && e.target);
      var inSheet = raw && raw.closest && raw.closest('.bn-sheet, [data-action="toggle-bottom-sheet"], [data-action="toggle-area-sheet"]');
      if (!inSheet && typeof window.hdpCloseSheet === 'function') window.hdpCloseSheet();
      return;
    }
    var action = control.getAttribute('data-action');
    if (action === 'show-view') {
      if (root.classList.contains('hdp-root--card-edit') && control.closest && control.closest('.hdp-home-content, .hdp-area-content')) {
        return;
      }
      var viewId = control.getAttribute('data-view') || control.getAttribute('data-area');
      if (!viewId) return;
      e.preventDefault();
      window.hdpShowView(viewId, false, root);
      if (control.getAttribute('data-close-sheet') === 'true') window.hdpCloseSheet();
    } else if (action === 'toggle-bottom-sheet') {
      e.preventDefault();
      window.hdpToggleSheet();
    } else if (action === 'toggle-area-sheet') {
      e.preventDefault();
      window.hdpToggleAreaSheet();
    } else if (action === 'close-sheets') {
      e.preventDefault();
      window.hdpCloseSheet();
    } else if (action === 'toggle-ha-menu') {
      e.preventDefault();
      window.hdpToggleHAMenu();
    } else if (action === 'toggle-dashboard-fullscreen') {
      e.preventDefault();
      window.hdpToggleDashboardFullscreen();
    }
  });

  function isRootNativeFullscreen() {
    if (document.fullscreenElement === root) return true;
    var rootNode = root && root.getRootNode ? root.getRootNode() : null;
    if (rootNode && rootNode.fullscreenElement === root) return true;
    if (document.fullscreenElement && document.fullscreenElement.shadowRoot) {
      try {
        if (document.fullscreenElement.shadowRoot.contains(root)) return true;
      } catch(e) {}
    }
    return false;
  }

  function updateDashboardFullscreenUI(active) {
    root.classList.toggle('hdp-root--fullscreen', active);
    root.setAttribute('data-dashboard-fullscreen', active ? 'true' : 'false');
    var buttons = root.querySelectorAll('[data-action="toggle-dashboard-fullscreen"]');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-pressed', active ? 'true' : 'false');
      var hint = buttons[i].querySelector('.sb-profile-hint');
      if (hint) hint.textContent = active
        ? (isRootNativeFullscreen() || document.fullscreenElement === root || hdpBrowserFullscreenFailed ? '再次点击退出全屏' : '再次点击浏览器全屏')
        : '点击全屏仪表盘';
    }
    hdpSyncViewportHeight();
  }

  function isDashboardFullscreen() {
    return root.classList.contains('hdp-root--fullscreen');
  }

  window.hdpToggleDashboardFullscreen = function() {
    if (typeof window.hdpCloseSheet === 'function') window.hdpCloseSheet();
    if (!isDashboardFullscreen()) {
      hdpFallbackFullscreen = true;
      hdpBrowserFullscreenFailed = false;
      updateDashboardFullscreenUI(true);
      return;
    }

    if (isRootNativeFullscreen() && document.exitFullscreen) {
      try {
        var exitResult = document.exitFullscreen();
        if (exitResult && typeof exitResult.then === 'function') {
          exitResult.then(function() {
            hdpFallbackFullscreen = false;
            hdpBrowserFullscreenFailed = false;
            updateDashboardFullscreenUI(false);
          }).catch(function() {});
        }
      } catch(e) {}
      return;
    }

    if (hdpBrowserFullscreenFailed) {
      hdpFallbackFullscreen = false;
      hdpBrowserFullscreenFailed = false;
      updateDashboardFullscreenUI(false);
      return;
    }

    if (root.requestFullscreen) {
      try {
        var requestResult = root.requestFullscreen();
        if (requestResult && typeof requestResult.catch === 'function') requestResult.catch(function() {
          if (isDashboardFullscreen() && !isRootNativeFullscreen()) {
            hdpBrowserFullscreenFailed = true;
            updateDashboardFullscreenUI(true);
          }
        });
      } catch(e) {
        hdpBrowserFullscreenFailed = true;
        updateDashboardFullscreenUI(true);
      }
      return;
    }

    hdpFallbackFullscreen = false;
    hdpBrowserFullscreenFailed = false;
    updateDashboardFullscreenUI(false);
  };

  document.addEventListener('fullscreenchange', function() {
    if (isRootNativeFullscreen()) {
      hdpFallbackFullscreen = true;
      hdpBrowserFullscreenFailed = false;
      updateDashboardFullscreenUI(true);
    } else if (!document.fullscreenElement && isDashboardFullscreen()) {
      hdpFallbackFullscreen = false;
      hdpBrowserFullscreenFailed = false;
      updateDashboardFullscreenUI(false);
    }
  });

  document.addEventListener('keydown', function(e) {
    if (e.key !== 'Escape') return;
    if (typeof window.hdpCloseSheet === 'function') window.hdpCloseSheet();
    var hasOpenModal = Boolean(
      (document.querySelector && document.querySelector('[data-hdp-dialog="true"], .hdp-slot-editor-modal, .hdp-runtime-modal-overlay, .hdp-studio-overlay--open'))
      || (root.querySelector && root.querySelector('.hdp-studio-overlay--open, .bp-modal--open'))
    );
    if (hasOpenModal) return;
    if (hdpFallbackFullscreen) {
      hdpFallbackFullscreen = false;
      hdpBrowserFullscreenFailed = false;
      updateDashboardFullscreenUI(false);
    }
  });

  // Initialize
  hdpSyncViewportHeight();
  window.addEventListener('resize', function() { hdpSyncViewportHeight(root); });
  window.addEventListener('orientationchange', function() { hdpSyncViewportHeight(root); });
  window.hdpShowView(initialView, true, root);

  // Initialize entity click handlers (toggle entities by clicking cards)
  if (typeof hdpInitEntityClickHandlers === 'function') {
    hdpInitEntityClickHandlers();
  }
})();
`;
}
