/**
 * HA Websocket Service
 *
 * Provides access to the Home Assistant websocket connection from within
 * html-pro-card script contexts. Used for Lovelace config CRUD operations.
 *
 * IMPORTANT: This module generates <script> code strings that run client-side.
 * The functions here return JavaScript code as strings, not execute it directly.
 */

import { DOMAIN_LABELS_ZH } from '../utils/i18n';

/**
 * Generate client-side JS code to discover the HA websocket connection.
 * Walks the DOM to find the home-assistant element's connection.
 */
export function generateConnectionDiscoveryJS(): string {
  return `
function hdpFindHassConnection() {
  var hass = typeof hdpFindHass === 'function' ? hdpFindHass() : null;
  if (hass && hass.connection) return hass.connection;
  // Method 1: Look for home-assistant custom element
  var ha = document.querySelector('home-assistant');
  if (ha && ha.hass && ha.hass.connection) {
    return ha.hass.connection;
  }
  // Method 2: Walk shadow roots
  var root = document.querySelector('home-assistant');
  if (root && root.shadowRoot) {
    var panel = root.shadowRoot.querySelector('ha-panel-lovelace');
    if (panel && panel.hass && panel.hass.connection) {
      return panel.hass.connection;
    }
  }
  // Method 3: Search all custom elements
  var els = document.querySelectorAll('*');
  for (var i = 0; i < els.length; i++) {
    if (els[i].hass && els[i].hass.connection) {
      return els[i].hass.connection;
    }
  }
  return null;
}

function hdpFindHass() {
  // Method 1: Direct lookup on home-assistant element (light DOM)
  var ha = document.querySelector('home-assistant');
  if (ha && ha.hass && typeof ha.hass.callService === 'function') return ha.hass;
  // Method 2: Walk shadow roots of home-assistant
  if (ha && ha.shadowRoot) {
    var panel = ha.shadowRoot.querySelector('ha-panel-lovelace');
    if (panel && panel.hass && typeof panel.hass.callService === 'function') return panel.hass;
    // Search deeper in shadow roots
    var deep = hdpSearchShadowRoots(ha.shadowRoot, 3);
    if (deep) return deep;
  }
  // Method 3: Search all custom elements with shadow roots
  var els = document.querySelectorAll('*');
  for (var i = 0; i < els.length; i++) {
    var el = els[i];
    if (el.hass && typeof el.hass.callService === 'function') return el.hass;
    if (el.shadowRoot) {
      var found = hdpSearchShadowRoots(el.shadowRoot, 2);
      if (found) return found;
    }
  }
  return null;
}

function hdpSearchShadowRoots(root, depth) {
  if (depth <= 0 || !root) return null;
  var els = root.querySelectorAll('*');
  for (var i = 0; i < els.length; i++) {
    var el = els[i];
    if (el.hass && typeof el.hass.callService === 'function') return el.hass;
    if (el.shadowRoot) {
      var found = hdpSearchShadowRoots(el.shadowRoot, depth - 1);
      if (found) return found;
    }
  }
  return null;
}

function hdpShowToast(msg, type) {
  type = type || 'info';
  var toast = document.createElement('div');
  toast.className = 'hdp-toast hdp-toast--' + (type === 'error' || type === 'success' ? type : 'info');
  toast.style.cssText = hdpToastStyle(type);
  hdpApplyThemeVarsToOverlay(toast);
  toast.textContent = msg;
  document.body.appendChild(toast);
  requestAnimationFrame(function() {
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(-4px)';
  });
  setTimeout(function() {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(4px)';
    setTimeout(function() { toast.remove(); }, 300);
  }, 2500);
}

function hdpToastStyle(type) {
  var bg = type === 'error'
    ? 'var(--hdp-danger,var(--error-color,#ef4444))'
    : type === 'success'
      ? 'var(--hdp-success,var(--success-color,#22c55e))'
      : 'var(--hdp-surface-raised,var(--hdp-card-bg,var(--ha-card-background,var(--card-background-color))))';
  var color = type === 'info'
    ? 'var(--hdp-text,var(--primary-text-color,CanvasText))'
    : 'var(--hdp-text-inverse,var(--primary-background-color,Canvas))';
  var border = type === 'info'
    ? '1px solid var(--hdp-border,var(--divider-color,color-mix(in srgb,var(--hdp-text,CanvasText) 16%,transparent)))'
    : '1px solid color-mix(in srgb, ' + bg + ' 72%, Canvas 28%)';
  return 'position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:' + bg +
    ';color:' + color + ';border:' + border + ';padding:12px 24px;border-radius:var(--hdp-radius,10px);' +
    'font:inherit;font-size:14px;font-weight:700;z-index:999999;box-shadow:var(--hdp-shadow-elevated,0 8px 28px color-mix(in srgb,var(--hdp-text,CanvasText) 18%,transparent));' +
    'opacity:0;transition:opacity 0.3s ease,transform 0.3s ease;max-width:min(90vw,520px);text-align:center;';
}

function hdpFindDashboardRoot(hint) {
  if (window.__HDP_RUNTIME__ && typeof window.__HDP_RUNTIME__.findRoot === 'function') {
    var typedRoot = window.__HDP_RUNTIME__.findRoot(hint);
    if (typedRoot) return typedRoot;
  }
  if (hint && typeof hint === 'object') {
    var path = typeof hint.composedPath === 'function' ? hint.composedPath() : [];
    for (var p = 0; p < path.length; p++) {
      if (path[p] && (path[p].id === 'hdp-root' || (path[p].classList && path[p].classList.contains('hdp-root')))) {
        return path[p];
      }
    }
    var targetNode = hint.target || hint;
    if (targetNode && targetNode.closest) {
      var closestRoot = targetNode.closest('#hdp-root, .hdp-root');
      if (closestRoot) return closestRoot;
    }
  }
  var direct = document.getElementById ? document.getElementById('hdp-root') : null;
  if (direct) return direct;
  function search(root, depth) {
    if (!root || depth < 0) return null;
    if (root.querySelector) {
      var found = root.querySelector('#hdp-root');
      if (found) return found;
      var elements = root.querySelectorAll('*');
      for (var i = 0; i < elements.length; i++) {
        if (!elements[i].shadowRoot) continue;
        var nested = search(elements[i].shadowRoot, depth - 1);
        if (nested) return nested;
      }
    }
    return null;
  }
  return search(document, 6);
}

window.hdpGetRoot = window.hdpGetRoot || hdpFindDashboardRoot;
window.hdpById = window.hdpById || function(id, hint) {
  if (!id) return null;
  var root = hdpFindDashboardRoot(hint);
  if (root) {
    if (root.id === id) return root;
    var rootNode = root.getRootNode ? root.getRootNode() : null;
    if (rootNode && rootNode.getElementById) {
      var inShadow = rootNode.getElementById(id);
      if (inShadow) return inShadow;
    }
    if (root.querySelector) {
      var scoped = root.querySelector('[id="' + String(id).replace(/["\\\\]/g, '\\\\$&') + '"]');
      if (scoped) return scoped;
    }
  }
  return document.getElementById ? document.getElementById(id) : null;
};
window.hdpQuery = window.hdpQuery || function(selector, hint) {
  var root = hdpFindDashboardRoot(hint);
  if (root && root.querySelector) {
    var found = root.querySelector(selector);
    if (found) return found;
  }
  return document.querySelector ? document.querySelector(selector) : null;
};
window.hdpQueryAll = window.hdpQueryAll || function(selector, hint) {
  var root = hdpFindDashboardRoot(hint);
  if (root && root.querySelectorAll) {
    var found = root.querySelectorAll(selector);
    if (found && found.length) return found;
  }
  return document.querySelectorAll ? document.querySelectorAll(selector) : [];
};

function hdpApplyThemeVarsToOverlay(overlay) {
  var root = hdpFindDashboardRoot();
  if (!overlay || !root || !window.getComputedStyle) return;
  var styles = window.getComputedStyle(root);
  [
    '--hdp-bg', '--hdp-card-bg', '--hdp-surface-card', '--hdp-surface-muted',
    '--hdp-surface-raised', '--hdp-control-bg', '--hdp-control-bg-hover',
    '--hdp-modal-bg', '--hdp-overlay-bg', '--hdp-text', '--hdp-text-inverse', '--hdp-text-secondary',
    '--hdp-text-muted', '--hdp-border', '--hdp-primary', '--hdp-primary-light',
    '--hdp-success', '--hdp-success-light', '--hdp-info', '--hdp-info-light',
    '--hdp-warning', '--hdp-warning-light', '--hdp-danger', '--hdp-danger-light',
    '--hdp-radius', '--hdp-radius-sm', '--hdp-radius-lg', '--hdp-radius-pill',
    '--hdp-shadow-card', '--hdp-shadow-elevated', '--hdp-card-gap', '--hdp-font',
    '--hdp-motion-fast', '--hdp-motion-base', '--hdp-motion-easing'
  ].forEach(function(name) {
    var value = styles.getPropertyValue(name);
    if (value) overlay.style.setProperty(name, value);
  });
}

function hdpCallEntityService(hass, domain, service, data, entityId, errorMessage, options) {
  options = options || {};
  function onSuccess() {
    if (options.pulse !== false) hdpPulseCard(entityId);
    if (typeof options.onSuccess === 'function') options.onSuccess();
  }
  function onFailure(err) {
    if (typeof options.onFailure === 'function') options.onFailure(err);
    if (options.silent) return;
    console.error('[HDP] Service call failed:', err);
    hdpShowToast(errorMessage, 'error');
  }
  try {
    var result = hass.callService(domain, service, data);
    if (result && typeof result.then === 'function') {
      result.then(onSuccess).catch(onFailure);
      return;
    }
    onSuccess();
  } catch(e) {
    onFailure(e);
  }
}

var hdpOptimisticStates = {};

function hdpGetEffectiveEntityState(hass, entityId) {
  var stateObj = hass && hass.states && hass.states[entityId];
  var optimistic = hdpOptimisticStates[entityId];
  if (optimistic && stateObj && optimistic.lastUpdated === stateObj.last_updated) {
    return optimistic.state;
  }
  return stateObj ? stateObj.state : undefined;
}

function hdpSetOptimisticEntityState(hass, entityId, nextState) {
  var stateObj = hass && hass.states && hass.states[entityId];
  hdpOptimisticStates[entityId] = {
    state: nextState,
    lastUpdated: stateObj ? stateObj.last_updated : undefined
  };
}

function hdpToggleEntity(entityId) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) {
    console.warn('[HDP] No HA connection available to toggle', entityId);
    hdpShowToast('无法连接到 Home Assistant，设备控制不可用', 'error');
    return;
  }
  var domain = entityId.split('.')[0];
  var service = 'toggle';
  var currentState = hdpGetEffectiveEntityState(hass, entityId);
  // Some domains need specific services
  if (domain === 'cover') service = 'toggle';
  else if (domain === 'lock') {
    service = currentState === 'locked' ? 'unlock' : 'lock';
  } else if (domain === 'climate') {
    // Climate: toggle between 'off' and first non-off HVAC mode
    var climateState = hass.states[entityId];
    if (!climateState) return;
    var currentMode = currentState != null ? currentState : climateState.state;
    if (currentMode === 'off') {
      var modes = climateState.attributes && climateState.attributes.hvac_modes;
      var targetMode = 'auto';
      if (Array.isArray(modes)) {
        for (var m = 0; m < modes.length; m++) {
          if (modes[m] && modes[m] !== 'off') { targetMode = modes[m]; break; }
        }
      }
      service = 'set_hvac_mode';
      hdpCallEntityService(hass, 'climate', service, { entity_id: entityId, hvac_mode: targetMode }, entityId, '\u7a7a\u8c03\u6a21\u5f0f\u5207\u6362\u5931\u8d25', {
        onSuccess: function() { hdpSetOptimisticEntityState(hass, entityId, targetMode); }
      });
    } else {
      hdpCallEntityService(hass, 'climate', 'set_hvac_mode', { entity_id: entityId, hvac_mode: 'off' }, entityId, '\u7a7a\u8c03\u6a21\u5f0f\u5207\u6362\u5931\u8d25', {
        onSuccess: function() { hdpSetOptimisticEntityState(hass, entityId, 'off'); }
      });
    }
    // Service feedback is applied after the asynchronous call succeeds.
    return;
  } else if (domain === 'button' || domain === 'input_button') {
    service = 'press';
    hdpCallEntityService(hass, domain, service, { entity_id: entityId }, entityId, '设备控制失败');
    return;
  }
  hdpCallEntityService(hass, domain, service, { entity_id: entityId }, entityId, '\u8bbe\u5907\u63a7\u5236\u5931\u8d25', {
    onSuccess: function() { hdpApplyOptimisticToggle(hass, entityId); }
  });
}

function hdpApplyOptimisticToggle(hass, entityId) {
  var stateObj = hass && hass.states && hass.states[entityId];
  if (!stateObj) return;
  var domain = entityId.split('.')[0];
  var current = String(hdpGetEffectiveEntityState(hass, entityId) || '').toLowerCase();
  if (domain === 'lock') {
    var nextLockState = current === 'locked' ? 'unlocked' : 'locked';
    hdpSetOptimisticEntityState(hass, entityId, nextLockState);
    return;
  }
  if (domain === 'cover') {
    var nextCoverState = (current === 'open' || current === 'opening') ? 'closed' : 'open';
    hdpSetOptimisticEntityState(hass, entityId, nextCoverState);
    return;
  }
  var nextOn = current !== 'on';
  hdpSetOptimisticEntityState(hass, entityId, nextOn ? 'on' : 'off');
  var cards = window.hdpQueryAll ? window.hdpQueryAll('[data-entity="' + entityId + '"]') : document.querySelectorAll('[data-entity="' + entityId + '"]');
  for (var i = 0; i < cards.length; i++) {
    var card = cards[i];
    if (!card || !card.classList) continue;
    var isRoot = card.classList.contains('dvc')
      || card.classList.contains('ec')
      || card.classList.contains('fav-item')
      || card.classList.contains('hdp-added-entity-row');
    if (!isRoot) continue;
    if (card.classList.contains('fav-item')) {
      card.classList.toggle('fav-item--active', nextOn);
      card.classList.toggle('fav--active', nextOn);
      card.setAttribute('aria-pressed', nextOn ? 'true' : 'false');
      var favState = card.querySelector('.fav-state');
      if (favState) favState.textContent = nextOn ? '开启' : '关闭';
      continue;
    }
    if (card.classList.contains('hdp-added-entity-row')) {
      var small = card.querySelector('small');
      if (small) small.textContent = nextOn ? '开启' : '关闭';
      continue;
    }
    var isDomainNoToggle = card.hasAttribute && card.hasAttribute('data-no-toggle');
    if (!isDomainNoToggle) {
      card.setAttribute('aria-pressed', nextOn ? 'true' : 'false');
      card.classList.toggle('dvc--on', nextOn);
      card.classList.toggle('ec--on', nextOn);
      var toggle = card.querySelector('.dvc-tg, .tg');
      if (toggle) { toggle.classList.toggle('dvc-tg--on', nextOn); toggle.classList.toggle('dvc-tg--off', !nextOn); toggle.classList.toggle('tg--on', nextOn); toggle.classList.toggle('tg--off', !nextOn); }
    }
    var dot = card.querySelector('.dvc-dot, .ec-dot');
    if (dot) { dot.classList.toggle('dvc-dot--on', nextOn); dot.classList.toggle('dvc-dot--off', !nextOn); dot.classList.toggle('ec-dot--on', nextOn); dot.classList.toggle('ec-dot--off', !nextOn); }
    var icon = card.querySelector('.dvc-ico, .ec-ico');
    if (icon) { icon.classList.toggle('dvc-ico--on', nextOn); icon.classList.toggle('dvc-ico--off', !nextOn); icon.classList.toggle('ec-ico--on', nextOn); icon.classList.toggle('ec-ico--off', !nextOn); }
    if (domain === 'fan') {
      var power = card.querySelector('.dc-fan-power');
      if (power) {
        power.classList.toggle('dc-fan-power--on', nextOn);
        power.setAttribute('aria-pressed', nextOn ? 'true' : 'false');
        power.textContent = nextOn ? '关闭风扇' : '开启风扇';
      }
      var stateLabel = card.querySelector('.dvc-state');
      if (stateLabel) hdpSetTrailingText(stateLabel, nextOn ? '运行中' : '已关闭');
    } else if (domain === 'light') {
      var lightPower = card.querySelector('.dc-light-power');
      if (lightPower) {
        lightPower.classList.toggle('dc-fan-power--on', nextOn);
        lightPower.setAttribute('aria-pressed', nextOn ? 'true' : 'false');
        lightPower.textContent = nextOn ? '关闭灯光' : '开启灯光';
      }
    } else if (domain === 'humidifier') {
      var humPower = card.querySelector('.dc-humidifier-power');
      if (humPower) {
        humPower.classList.toggle('dc-fan-power--on', nextOn);
        humPower.setAttribute('aria-pressed', nextOn ? 'true' : 'false');
        humPower.textContent = nextOn ? '关闭加湿' : '开启加湿';
      }
    }
  }
}

function hdpPulseCard(entityId) {
  var card = window.hdpQuery ? window.hdpQuery('[data-entity="' + entityId + '"]') : document.querySelector('[data-entity="' + entityId + '"]');
  if (card) {
    card.style.opacity = '0.6';
    setTimeout(function() { card.style.opacity = '1'; }, 300);
  }
}

// ── Climate Controls ──
function hdpSetClimateMode(entityId, mode) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) { hdpShowToast('无法连接到 Home Assistant', 'error'); return; }
  hdpCallEntityService(hass, 'climate', 'set_hvac_mode', { entity_id: entityId, hvac_mode: mode }, entityId, '\u7a7a\u8c03\u6a21\u5f0f\u5207\u6362\u5931\u8d25');
}

var hdpOptimisticTemps = Object.create(null);

function hdpSetClimateTemp(entityId, delta, minTemp, maxTemp) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) { hdpShowToast('无法连接到 Home Assistant', 'error'); return; }
  var stateObj = hass.states[entityId];
  if (!stateObj) return;
  var current = parseFloat(stateObj.attributes && stateObj.attributes.temperature);
  if (typeof hdpOptimisticTemps[entityId] === 'number') current = hdpOptimisticTemps[entityId];
  var step = parseFloat(delta);
  var min = minTemp == null ? null : parseFloat(minTemp);
  var max = maxTemp == null ? null : parseFloat(maxTemp);
  if (isNaN(current)) current = 24;
  if (isNaN(step)) step = 0;
  var newTemp = Math.round((current + step) * 2) / 2; // round to 0.5
  if (min !== null && !isNaN(min) && newTemp < min) newTemp = min;
  if (max !== null && !isNaN(max) && newTemp > max) newTemp = max;
  hdpOptimisticTemps[entityId] = newTemp;
  var cards = window.hdpQueryAll ? window.hdpQueryAll('[data-entity="' + entityId + '"]') : [];
  for (var i = 0; i < cards.length; i++) {
    var tv = cards[i].querySelector && cards[i].querySelector('.dc-climate-target-val');
    if (tv) tv.textContent = newTemp + '°C';
  }
  hdpCallEntityService(hass, 'climate', 'set_temperature', { entity_id: entityId, temperature: newTemp }, entityId, '\u6e29\u5ea6\u8c03\u8282\u5931\u8d25');
}

function hdpSetClimateFanMode(entityId, fanMode) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) { hdpShowToast('无法连接到 Home Assistant', 'error'); return; }
  hdpCallEntityService(hass, 'climate', 'set_fan_mode', { entity_id: entityId, fan_mode: fanMode }, entityId, '\u98ce\u901f\u5207\u6362\u5931\u8d25');
}

function hdpSetFanPercentage(entityId, rawPercentage) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) { hdpShowToast('无法连接到 Home Assistant', 'error'); return; }
  var value = Math.max(0, Math.min(100, Math.round(parseFloat(rawPercentage))));
  if (isNaN(value)) return;
  hdpCallEntityService(hass, 'fan', 'set_percentage', { entity_id: entityId, percentage: value }, entityId, '风扇风速设置失败', {
    onSuccess: function() { hdpApplyFanPercentage(hass, entityId, value); }
  });
}

function hdpApplyFanPercentage(hass, entityId, percentage) {
  hdpSetOptimisticEntityState(hass, entityId, percentage > 0 ? 'on' : 'off');
  var cards = window.hdpQueryAll ? window.hdpQueryAll('[data-entity="' + entityId + '"]') : document.querySelectorAll('[data-entity="' + entityId + '"]');
  for (var i = 0; i < cards.length; i++) {
    var card = cards[i];
    var slider = card.querySelector('.dc-fan-slider');
    if (slider) slider.value = String(percentage);
    var valueLabel = card.querySelector('.dc-control-chip-value');
    if (valueLabel) valueLabel.textContent = percentage + '%';
  }
}

function hdpSetFanPreset(entityId, preset) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) { hdpShowToast('无法连接到 Home Assistant', 'error'); return; }
  hdpCallEntityService(hass, 'fan', 'set_preset_mode', { entity_id: entityId, preset_mode: preset }, entityId, '风扇预设模式设置失败', {
    onSuccess: function() { hdpApplyFanPreset(hass, entityId, preset); }
  });
}

function hdpApplyFanPreset(hass, entityId, preset) {
  var cards = window.hdpQueryAll ? window.hdpQueryAll('[data-entity="' + entityId + '"]') : document.querySelectorAll('[data-entity="' + entityId + '"]');
  for (var i = 0; i < cards.length; i++) {
    var buttons = cards[i].querySelectorAll('.dc-fan-preset');
    for (var j = 0; j < buttons.length; j++) {
      var active = buttons[j].getAttribute('data-preset') === preset;
      buttons[j].classList.toggle('dc-fan-preset--active', active);
      buttons[j].setAttribute('aria-pressed', active ? 'true' : 'false');
    }
  }
}

// ── Cover Controls ──
function hdpSetNumberValue(entityId, rawValue) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) { hdpShowToast('无法连接到 Home Assistant', 'error'); return; }
  var domain = entityId.split('.')[0];
  if (domain !== 'number' && domain !== 'input_number') return;
  if ((typeof rawValue !== 'number' && typeof rawValue !== 'string') || String(rawValue).trim() === '') {
    hdpShowToast('请输入有效数值', 'error');
    return;
  }
  var value = Number(rawValue);
  if (!isFinite(value)) { hdpShowToast('请输入有效数值', 'error'); return; }
  var stateObj = hass.states && hass.states[entityId];
  var attrs = stateObj && stateObj.attributes || {};
  var min = parseFloat(attrs.min);
  var max = parseFloat(attrs.max);
  if (isFinite(min)) value = Math.max(min, value);
  if (isFinite(max)) value = Math.min(max, value);
  hdpCallEntityService(hass, domain, 'set_value', { entity_id: entityId, value: value }, entityId, '数值设置失败，请重试', {
    onSuccess: function() { hdpApplyNumberValue(hass, entityId, value); },
    onFailure: function() {
      var current = hass.states && hass.states[entityId];
      if (current && String(current.state).trim() !== '' && isFinite(Number(current.state))) hdpApplyNumberValue(hass, entityId, Number(current.state));
    }
  });
}

function hdpApplyNumberValue(hass, entityId, value) {
  hdpSetOptimisticEntityState(hass, entityId, String(value));
  var stateObj = hass && hass.states && hass.states[entityId];
  var unit = stateObj && stateObj.attributes && stateObj.attributes.unit_of_measurement || '';
  var cards = window.hdpQueryAll ? window.hdpQueryAll('[data-entity="' + entityId + '"]') : document.querySelectorAll('[data-entity="' + entityId + '"]');
  for (var i = 0; i < cards.length; i++) {
    var card = cards[i];
    var range = card.querySelector('.dc-number-range');
    if (range) range.value = String(value);
    var valueLabel = card.querySelector('.dc-control-chip-value');
    if (valueLabel) valueLabel.textContent = String(value) + (unit ? ' ' + unit : '');
  }
}

function hdpSetSelectOption(entityId, option) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) { hdpShowToast('无法连接到 Home Assistant', 'error'); return; }
  var domain = entityId.split('.')[0];
  if (domain !== 'select' && domain !== 'input_select') return;
  var stateObj = hass.states && hass.states[entityId];
  var options = stateObj && stateObj.attributes && stateObj.attributes.options;
  if (typeof option !== 'string' || !Array.isArray(options) || options.indexOf(option) === -1) {
    if (stateObj) hdpApplySelectOption(hass, entityId, stateObj.state);
    hdpShowToast('选项已失效，请重新选择', 'error');
    return;
  }
  hdpCallEntityService(hass, domain, 'select_option', { entity_id: entityId, option: option }, entityId, '选项设置失败，请重试', {
    onSuccess: function() { hdpApplySelectOption(hass, entityId, option); },
    onFailure: function() {
      var current = hass.states && hass.states[entityId];
      if (current) hdpApplySelectOption(hass, entityId, current.state);
    }
  });
}

function hdpApplySelectOption(hass, entityId, option) {
  hdpSetOptimisticEntityState(hass, entityId, option);
  var cards = window.hdpQueryAll ? window.hdpQueryAll('[data-entity="' + entityId + '"]') : document.querySelectorAll('[data-entity="' + entityId + '"]');
  for (var i = 0; i < cards.length; i++) {
    var card = cards[i];
    var select = card.querySelector('.dc-select-control');
    if (select) select.value = option;
    var valueLabel = card.querySelector('.dc-control-chip-value');
    if (valueLabel) valueLabel.textContent = option;
  }
}

function hdpSetTextValue(entityId, value) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) { hdpShowToast('无法连接到 Home Assistant', 'error'); return; }
  var domain = entityId.split('.')[0];
  if (domain !== 'text' && domain !== 'input_text') return;
  var nextValue = String(value == null ? '' : value);
  var stateObj = hass.states && hass.states[entityId];
  var attrs = stateObj && stateObj.attributes || {};
  var maxLength = parseInt(attrs.max != null ? attrs.max : attrs.max_length, 10);
  if (!isNaN(maxLength) && maxLength > 0) nextValue = nextValue.slice(0, maxLength);
  hdpCallEntityService(hass, domain, 'set_value', { entity_id: entityId, value: nextValue }, entityId, '文本设置失败', {
    onSuccess: function() { hdpApplyTextValue(hass, entityId, nextValue); }
  });
}

function hdpApplyTextValue(hass, entityId, value) {
  hdpSetOptimisticEntityState(hass, entityId, value);
  var cards = window.hdpQueryAll ? window.hdpQueryAll('[data-entity="' + entityId + '"]') : document.querySelectorAll('[data-entity="' + entityId + '"]');
  for (var i = 0; i < cards.length; i++) {
    var input = cards[i].querySelector('.dc-text-input');
    if (input) input.value = value;
  }
}

function hdpSetDateTimeValue(entityId, value, hasDate, hasTime) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) { hdpShowToast('无法连接到 Home Assistant', 'error'); return; }
  if (entityId.split('.')[0] !== 'input_datetime') return;
  var rawValue = String(value || '').trim();
  if (!rawValue) return;
  var data = { entity_id: entityId };
  if (hasDate && hasTime) {
    data.datetime = rawValue.replace('T', ' ') + (rawValue.length === 16 ? ':00' : '');
  } else if (hasDate) {
    data.date = rawValue;
  } else if (hasTime) {
    data.time = rawValue + (rawValue.length === 5 ? ':00' : '');
  } else return;
  hdpCallEntityService(hass, 'input_datetime', 'set_datetime', data, entityId, '日期时间设置失败', {
    onSuccess: function() { hdpApplyDateTimeValue(hass, entityId, rawValue); }
  });
}

function hdpApplyDateTimeValue(hass, entityId, value) {
  hdpSetOptimisticEntityState(hass, entityId, String(value || '').replace('T', ' '));
  var cards = window.hdpQueryAll ? window.hdpQueryAll('[data-entity="' + entityId + '"]') : document.querySelectorAll('[data-entity="' + entityId + '"]');
  for (var i = 0; i < cards.length; i++) {
    var input = cards[i].querySelector('.dc-datetime-input');
    if (input) input.value = value;
  }
}

function hdpChangeCounter(entityId, delta) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) { hdpShowToast('无法连接到 Home Assistant', 'error'); return; }
  if (entityId.split('.')[0] !== 'counter') return;
  var stateObj = hass.states && hass.states[entityId];
  var attrs = stateObj && stateObj.attributes || {};
  var current = parseFloat(hdpGetEffectiveEntityState(hass, entityId));
  var minimum = parseFloat(attrs.minimum != null ? attrs.minimum : attrs.min);
  var maximum = parseFloat(attrs.maximum != null ? attrs.maximum : attrs.max);
  var step = parseFloat(attrs.step);
  if (isNaN(current)) return;
  if (isNaN(step) || step <= 0) step = 1;
  var direction = Number(delta) < 0 ? -1 : 1;
  var nextValue = current + direction * step;
  if (!isNaN(minimum)) nextValue = Math.max(minimum, nextValue);
  if (!isNaN(maximum)) nextValue = Math.min(maximum, nextValue);
  if (nextValue === current) return;
  var service = direction < 0 ? 'decrement' : 'increment';
  hdpCallEntityService(hass, 'counter', service, { entity_id: entityId }, entityId, '计数器更新失败', {
    onSuccess: function() { hdpApplyCounterValue(hass, entityId, nextValue, minimum, maximum); }
  });
}

function hdpApplyCounterValue(hass, entityId, value, minimum, maximum) {
  hdpSetOptimisticEntityState(hass, entityId, String(value));
  var cards = window.hdpQueryAll ? window.hdpQueryAll('[data-entity="' + entityId + '"]') : document.querySelectorAll('[data-entity="' + entityId + '"]');
  for (var i = 0; i < cards.length; i++) {
    var card = cards[i];
    var valueLabel = card.querySelector('.dc-counter-value');
    if (valueLabel) valueLabel.textContent = String(value);
    var decrement = card.querySelector('[data-action="counter-change"][data-delta="-1"]');
    var increment = card.querySelector('[data-action="counter-change"][data-delta="1"]');
    if (decrement) decrement.disabled = !isNaN(minimum) && value <= minimum;
    if (increment) increment.disabled = !isNaN(maximum) && value >= maximum;
  }
}

function hdpCoverAction(entityId, action) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) { hdpShowToast('无法连接到 Home Assistant', 'error'); return; }
  var serviceMap = { open: 'open_cover', close: 'close_cover', stop: 'stop_cover' };
  var tiltServiceMap = { open: 'open_cover_tilt', close: 'close_cover_tilt', stop: 'stop_cover_tilt' };
  var standardService = serviceMap[action] || 'stop_cover';
  var tiltService = tiltServiceMap[action] || 'stop_cover_tilt';
  var supported = hdpCoverSupportedFeatures(hass, entityId);
  var preferTilt =
    (action === 'open' && !hdpCoverSupports(supported, 1) && hdpCoverSupports(supported, 16)) ||
    (action === 'close' && !hdpCoverSupports(supported, 2) && hdpCoverSupports(supported, 32)) ||
    (action === 'stop' && !hdpCoverSupports(supported, 8) && hdpCoverSupports(supported, 64));
  hdpCallCoverService(hass, entityId, preferTilt ? tiltService : standardService, preferTilt ? standardService : tiltService);
}

function hdpSetCoverPosition(entityId, position, inverted) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) { hdpShowToast('无法连接到 Home Assistant', 'error'); return; }
  var value = Math.round(parseFloat(position));
  if (isNaN(value)) return;
  value = Math.max(0, Math.min(100, value));
  if (inverted) value = 100 - value;
  var supported = hdpCoverSupportedFeatures(hass, entityId);
  var preferTilt = !hdpCoverSupports(supported, 4) && hdpCoverSupports(supported, 128);
  hdpCallCoverService(
    hass,
    entityId,
    preferTilt ? 'set_cover_tilt_position' : 'set_cover_position',
    preferTilt ? 'set_cover_position' : 'set_cover_tilt_position',
    preferTilt ? { entity_id: entityId, tilt_position: value } : { entity_id: entityId, position: value },
    preferTilt ? { entity_id: entityId, position: value } : { entity_id: entityId, tilt_position: value }
  );
}

// Cover feature helpers: supports standard and tilt-only blinds/curtains.
function hdpCoverSupportedFeatures(hass, entityId) {
  var stateObj = hass && hass.states && hass.states[entityId];
  var raw = stateObj && stateObj.attributes && stateObj.attributes.supported_features;
  var supported = typeof raw === 'number' ? raw : parseInt(raw, 10);
  return isNaN(supported) ? 0 : supported;
}

function hdpCoverSupports(supported, flag) {
  return (supported & flag) === flag;
}

function hdpCallCoverService(hass, entityId, service, fallbackService, data, fallbackData) {
  var payload = data || { entity_id: entityId };
  var fallbackPayload = fallbackData || { entity_id: entityId };
  try {
    var result = hass.callService('cover', service, payload);
    if (result && typeof result.then === 'function') {
      if (fallbackService && fallbackService !== service) {
        result.catch(function() {
          return hass.callService('cover', fallbackService, fallbackPayload);
        }).then(function() {
          hdpPulseCard(entityId);
        }).catch(function() {
          hdpShowToast('窗帘控制失败', 'error');
        });
      } else {
        result.then(function() {
          hdpPulseCard(entityId);
        }).catch(function() {
          hdpShowToast('窗帘控制失败', 'error');
        });
      }
      return;
    }
    hdpPulseCard(entityId);
  } catch(e) {
    if (fallbackService && fallbackService !== service) {
      try {
        hass.callService('cover', fallbackService, fallbackPayload);
        hdpPulseCard(entityId);
        return;
      } catch(fallbackErr) {}
    }
    hdpShowToast('窗帘控制失败', 'error');
  }
}

// ── Lock Controls ──
function hdpLockAction(entityId, action) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) { hdpShowToast('无法连接到 Home Assistant', 'error'); return; }
  hdpCallEntityService(hass, 'lock', action, { entity_id: entityId }, entityId, '\u95e8\u9501\u63a7\u5236\u5931\u8d25');
}

// ── Media Player Controls ──
function hdpMediaAction(entityId, action) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) { hdpShowToast('无法连接到 Home Assistant', 'error'); return; }
  var serviceMap = { play_pause: 'media_play_pause', next: 'media_next_track', previous: 'media_previous_track', power: 'turn_on' };
  var service = serviceMap[action] || 'media_play_pause';
  hdpCallEntityService(hass, 'media_player', service, { entity_id: entityId }, entityId, '\u5a92\u4f53\u63a7\u5236\u5931\u8d25');
}

function hdpSetMediaVolume(entityId, volumeLevel) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) return;
  var v = parseFloat(volumeLevel);
  if (isNaN(v)) return;
  v = Math.max(0, Math.min(1, v));
  hdpCallEntityService(hass, 'media_player', 'volume_set', { entity_id: entityId, volume_level: v }, entityId, '', { pulse: false, silent: true });
}

// ── Vacuum Controls ──
function hdpVacuumAction(entityId, action) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) { hdpShowToast('无法连接到 Home Assistant', 'error'); return; }
  var serviceMap = { start: 'start', pause: 'pause', dock: 'return_to_base' };
  var service = serviceMap[action] || 'start';
  hdpCallEntityService(hass, 'vacuum', service, { entity_id: entityId }, entityId, '\u626b\u5730\u673a\u63a7\u5236\u5931\u8d25');
}

// ── Light Controls (brightness / color_temp / rgb / effect) ──
function hdpSetLightBrightness(entityId, rawPct) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) { hdpShowToast('无法连接到 Home Assistant', 'error'); return; }
  var pct = Math.max(0, Math.min(100, Math.round(parseFloat(rawPct))));
  if (isNaN(pct)) return;
  if (pct <= 0) {
    hdpCallEntityService(hass, 'light', 'turn_off', { entity_id: entityId }, entityId, '灯光关闭失败');
    return;
  }
  hdpCallEntityService(hass, 'light', 'turn_on', { entity_id: entityId, brightness_pct: pct }, entityId, '灯光亮度调节失败');
}

function hdpSetLightColorTemp(entityId, rawKelvin) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) { hdpShowToast('无法连接到 Home Assistant', 'error'); return; }
  var kelvin = Math.round(parseFloat(rawKelvin));
  if (isNaN(kelvin) || kelvin <= 0) return;
  hdpCallEntityService(hass, 'light', 'turn_on', { entity_id: entityId, color_temp_kelvin: kelvin }, entityId, '灯光色温调节失败');
}

function hdpSetLightColor(entityId, rgbStr) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) { hdpShowToast('无法连接到 Home Assistant', 'error'); return; }
  var parts = String(rgbStr || '').split(',').map(function(v) { return Math.max(0, Math.min(255, Math.round(parseFloat(v)))); });
  if (parts.length !== 3 || parts.some(isNaN)) return;
  hdpCallEntityService(hass, 'light', 'turn_on', { entity_id: entityId, rgb_color: parts }, entityId, '灯光色彩设置失败');
}

function hdpSetLightEffect(entityId, effect) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) { hdpShowToast('无法连接到 Home Assistant', 'error'); return; }
  if (!effect) return;
  hdpCallEntityService(hass, 'light', 'turn_on', { entity_id: entityId, effect: effect }, entityId, '灯光灯效设置失败');
}

// ── Alarm / Humidifier / Water Heater / Valve / Timer Controls ──
function hdpAlarmAction(entityId, action, control) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) { hdpShowToast('无法连接到 Home Assistant', 'error'); return; }
  var serviceMap = {
    'arm-home': 'alarm_arm_home',
    'arm-away': 'alarm_arm_away',
    'arm-night': 'alarm_arm_night',
    disarm: 'alarm_disarm'
  };
  var service = serviceMap[action];
  if (!service) return;
  var payload = { entity_id: entityId };
  var card = control && control.closest ? control.closest('.dc-alarm') : null;
  var codeInput = card && card.querySelector ? card.querySelector('[data-alarm-code]') : null;
  if (codeInput && String(codeInput.value || '').trim()) {
    payload.code = String(codeInput.value).trim();
  }
  hdpCallEntityService(hass, 'alarm_control_panel', service, payload, entityId, '安防面板控制失败', {
    onSuccess: function() { if (codeInput) codeInput.value = ''; }
  });
}

function hdpRefreshCameraCard(entityId, control) {
  var card = (control && control.closest ? control.closest('.dc-camera') : null)
    || (window.hdpQuery ? window.hdpQuery('.dc-camera[data-entity="' + entityId + '"]') : null);
  var img = card && card.querySelector ? card.querySelector('.dc-camera-img') : null;
  if (!img) return;
  var base = img.getAttribute('data-camera-src') || img.getAttribute('src') || '';
  if (!base) return;
  var cleaned = base.replace(/([?&])_hdp_ts=\d+/g, '$1').replace(/[?&]$/, '');
  img.src = cleaned + (cleaned.indexOf('?') !== -1 ? '&' : '?') + '_hdp_ts=' + Date.now();
}

function hdpSetHumidifierHumidity(entityId, rawValue) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) { hdpShowToast('无法连接到 Home Assistant', 'error'); return; }
  var humidity = Math.round(parseFloat(rawValue));
  if (isNaN(humidity)) return;
  hdpCallEntityService(hass, 'humidifier', 'set_humidity', { entity_id: entityId, humidity: humidity }, entityId, '加湿器湿度设置失败');
}

function hdpSetHumidifierMode(entityId, mode) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) { hdpShowToast('无法连接到 Home Assistant', 'error'); return; }
  if (!mode) return;
  hdpCallEntityService(hass, 'humidifier', 'set_mode', { entity_id: entityId, mode: mode }, entityId, '加湿器模式切换失败');
}

function hdpSetWaterHeaterTemp(entityId, delta, minTemp, maxTemp) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) { hdpShowToast('无法连接到 Home Assistant', 'error'); return; }
  var stateObj = hass.states && hass.states[entityId];
  var current = typeof hdpOptimisticTemps[entityId] === 'number'
    ? hdpOptimisticTemps[entityId]
    : parseFloat(stateObj && stateObj.attributes && stateObj.attributes.temperature);
  if (isNaN(current)) current = 45;
  var step = parseFloat(delta);
  if (isNaN(step)) step = 0;
  var nextTemp = Math.round((current + step) * 2) / 2;
  var min = minTemp == null ? null : parseFloat(minTemp);
  var max = maxTemp == null ? null : parseFloat(maxTemp);
  if (min !== null && !isNaN(min) && nextTemp < min) nextTemp = min;
  if (max !== null && !isNaN(max) && nextTemp > max) nextTemp = max;
  hdpOptimisticTemps[entityId] = nextTemp;
  var cards = window.hdpQueryAll ? window.hdpQueryAll('[data-entity="' + entityId + '"]') : [];
  for (var i = 0; i < cards.length; i++) {
    var tv = cards[i].querySelector && cards[i].querySelector('.dc-water-heater-target-val');
    if (tv) tv.textContent = nextTemp + '°C';
  }
  hdpCallEntityService(hass, 'water_heater', 'set_temperature', { entity_id: entityId, temperature: nextTemp }, entityId, '热水器温度调节失败');
}

function hdpSetWaterHeaterMode(entityId, mode) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) { hdpShowToast('无法连接到 Home Assistant', 'error'); return; }
  if (!mode) return;
  hdpCallEntityService(hass, 'water_heater', 'set_operation_mode', { entity_id: entityId, operation_mode: mode }, entityId, '热水器模式切换失败');
}

function hdpValveAction(entityId, action) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) { hdpShowToast('无法连接到 Home Assistant', 'error'); return; }
  var serviceMap = { open: 'open_valve', close: 'close_valve', stop: 'stop_valve' };
  var service = serviceMap[action];
  if (!service) return;
  hdpCallEntityService(hass, 'valve', service, { entity_id: entityId }, entityId, '阀门控制失败');
}

function hdpSetValvePosition(entityId, rawPosition) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) { hdpShowToast('无法连接到 Home Assistant', 'error'); return; }
  var pos = Math.max(0, Math.min(100, Math.round(parseFloat(rawPosition))));
  if (isNaN(pos)) return;
  hdpCallEntityService(hass, 'valve', 'set_valve_position', { entity_id: entityId, position: pos }, entityId, '阀门开度设置失败');
}

function hdpTimerAction(entityId, action) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) { hdpShowToast('无法连接到 Home Assistant', 'error'); return; }
  var serviceMap = { start: 'start', pause: 'pause', cancel: 'cancel' };
  var service = serviceMap[action];
  if (!service) return;
  hdpCallEntityService(hass, 'timer', service, { entity_id: entityId }, entityId, '计时器控制失败');
}

function hdpTurnOffAreaLights(entityIdsCsv) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService) { hdpShowToast('无法连接到 Home Assistant', 'error'); return; }
  var ids = String(entityIdsCsv || '').split(',').map(function(id) { return id.trim(); }).filter(Boolean);
  if (!ids.length) return;
  hdpCallEntityService(hass, 'light', 'turn_off', { entity_id: ids }, ids[0], '关闭本区灯光失败', {
    onSuccess: function() { hdpShowToast('已关闭本区 ' + ids.length + ' 盏灯光', 'success'); }
  });
}

// ── Environment History ──
var hdpEnvironmentHistoryRequestId = 0;

function hdpShowEnvironmentHistory(metric) {
  metric = metric === 'humidity' ? 'humidity' : 'temperature';
  var hass = hdpFindHass();
  var connection = hdpFindHassConnection();
  if (!hass || !hass.states || !hdpHasHistoryTransport(hass, connection)) {
    hdpShowToast('无法读取 Home Assistant 历史数据', 'error');
    return;
  }

  var sensors = hdpFindEnvironmentSensors(hass, metric);
  if (!sensors.length) {
    hdpShowToast(metric === 'humidity' ? '未找到湿度传感器' : '未找到温度传感器', 'error');
    return;
  }

  var requestId = ++hdpEnvironmentHistoryRequestId;
  hdpOpenEnvironmentHistoryModal(metric, sensors, null, true, requestId);
  var end = new Date();
  var start = new Date(end.getTime() - 24 * 60 * 60 * 1000);
  hdpFetchEnvironmentHistory(hass, connection, hdpBuildEnvironmentHistoryRequest(start, end, sensors)).then(function(history) {
    if (!hdpIsEnvironmentHistoryRequestCurrent(requestId)) return;
    hdpOpenEnvironmentHistoryModal(metric, sensors, hdpBuildEnvironmentSeries(hass, sensors, history), false, requestId);
  }).catch(function(err) {
    if (!hdpIsEnvironmentHistoryRequestCurrent(requestId)) return;
    console.warn('[HDP] Failed to load environment history', err);
    hdpShowToast('历史曲线加载失败', 'error');
    hdpOpenEnvironmentHistoryModal(metric, sensors, hdpBuildEnvironmentSeries(hass, sensors, null), false, requestId);
  });
}

window.hdpShowEnvironmentHistory = hdpShowEnvironmentHistory;

function hdpHasHistoryTransport(hass, connection) {
  return !!((hass && typeof hass.callWS === 'function') || (connection && typeof connection.sendMessagePromise === 'function'));
}

function hdpBuildEnvironmentHistoryRequest(start, end, sensors) {
  return {
    type: 'history/history_during_period',
    start_time: start.toISOString(),
    end_time: end.toISOString(),
    entity_ids: sensors.map(function(sensor) { return sensor.entity_id; }),
    minimal_response: true,
    no_attributes: true,
    significant_changes_only: false
  };
}

function hdpFetchEnvironmentHistory(hass, connection, message) {
  if (hass && typeof hass.callWS === 'function') return hass.callWS(message);
  if (connection && typeof connection.sendMessagePromise === 'function') return connection.sendMessagePromise(message);
  return Promise.reject(new Error('No Home Assistant history transport available'));
}

function hdpFindEnvironmentSensors(hass, metric) {
  var result = [];
  var filters = hdpGetRuntimeDashboardFilters();
  Object.keys(hass.states || {}).forEach(function(entityId) {
    if (entityId.indexOf('sensor.') !== 0) return;
    if (!hdpRuntimeEntityVisible(hass, entityId, filters)) return;
    var stateObj = hass.states[entityId];
    if (!stateObj || !stateObj.attributes) return;
    var attrs = stateObj.attributes;
    var deviceClass = String(attrs.device_class || '').toLowerCase();
    var unit = attrs.unit_of_measurement || '';
    var lowerId = entityId.toLowerCase();
    var semanticName = lowerId + ' ' + String(attrs.friendly_name || '').toLowerCase();
    var isMetric = metric === 'humidity'
      ? (deviceClass === 'humidity' || (!deviceClass && (semanticName.indexOf('humidity') >= 0 || semanticName.indexOf('humid') >= 0 || semanticName.indexOf('湿度') >= 0)))
      : (deviceClass === 'temperature' || (!deviceClass && (hdpIsTemperatureUnit(unit) || semanticName.indexOf('temperature') >= 0 || semanticName.indexOf('temp') >= 0 || semanticName.indexOf('温度') >= 0)));
    if (!isMetric) return;
    if (lowerId.indexOf('outdoor') >= 0 || lowerId.indexOf('weather') >= 0 || lowerId.indexOf('external') >= 0) return;
    if (metric === 'temperature' && /(?:^|[._\s-])(cpu|gpu|soc|processor|core|motherboard|disk|nvme|ssd|hdd|battery|water_?temp|boiler|heater|fridge|freezer|oven)(?:$|[._\s-])/.test(semanticName)) return;
    var area = hdpResolveEntityArea(hass, entityId);
    result.push({
      entity_id: entityId,
      name: attrs.friendly_name || entityId.replace('sensor.', '').replace(/_/g, ' '),
      area_id: area.id,
      area_name: area.name,
      metric: metric,
      source_unit: unit,
      unit: metric === 'humidity' ? (unit || '%') : '°C'
    });
  });
  return result.sort(function(a, b) {
    return a.area_name.localeCompare(b.area_name) || a.name.localeCompare(b.name);
  });
}

function hdpResolveEntityArea(hass, entityId) {
  var registry = hass.entities && hass.entities[entityId];
  var areaId = registry && registry.area_id;
  if (!areaId && registry && registry.device_id && hass.devices && hass.devices[registry.device_id]) {
    areaId = hass.devices[registry.device_id].area_id;
  }
  if (!areaId && hass.states[entityId] && hass.states[entityId].attributes) {
    areaId = hass.states[entityId].attributes.area_id;
  }
  var area = areaId && hass.areas && hass.areas[areaId] ? hass.areas[areaId] : null;
  return {
    id: areaId || '__unassigned',
    name: area && area.name ? area.name : (areaId || '未分配区域')
  };
}

function hdpGetRuntimeDashboardFilters() {
  var root = hdpFindDashboardRoot();
  var raw = root && root.getAttribute('data-dashboard-filters');
  var parsed = {};
  if (raw) {
    try { parsed = JSON.parse(raw); } catch(e) { parsed = {}; }
  }
  return {
    hiddenAreas: hdpCleanRuntimeList(parsed.hiddenAreas || parsed.hidden_areas),
    hiddenDomains: hdpCleanRuntimeList(parsed.hiddenDomains || parsed.hidden_domains),
    hideUnavailable: parsed.hideUnavailable === true || parsed.hide_unavailable === true,
    hiddenDeviceTypes: hdpCleanRuntimeList(parsed.hiddenDeviceTypes || parsed.hidden_device_types),
    hiddenKeywords: hdpCleanRuntimeList(parsed.hiddenKeywords || parsed.hidden_keywords),
    visibleKeywords: hdpCleanRuntimeList(parsed.visibleKeywords || parsed.visible_keywords)
  };
}

function hdpCleanRuntimeList(value) {
  if (!Array.isArray(value)) return [];
  return value.map(function(item) { return String(item || '').trim().toLowerCase(); })
    .filter(function(item) { return item.length > 0; });
}

function hdpRuntimeEntityVisible(hass, entityId, filters) {
  var stateObj = hass.states && hass.states[entityId];
  if (!stateObj) return false;
  var domain = entityId.split('.')[0];
  if (filters.hiddenDomains.indexOf(domain.toLowerCase()) >= 0) return false;
  var registry = hass.entities && hass.entities[entityId];
  if (registry && (registry.disabled_by || registry.hidden_by)) return false;
  var state = String(stateObj.state == null ? 'unknown' : stateObj.state);
  if (filters.hideUnavailable && !hdpIsDomainEntityAvailable(state)) return false;
  var deviceType = hdpGetRuntimeEntityDeviceType(entityId, stateObj.attributes || {});
  if (filters.hiddenDeviceTypes.indexOf(deviceType.toLowerCase()) >= 0) return false;
  var area = hdpResolveEntityArea(hass, entityId);
  if (filters.hiddenAreas.indexOf(String(area.id || '').toLowerCase()) >= 0) return false;
  return hdpMatchesRuntimeKeywordVisibility(hass, entityId, area, deviceType, filters);
}

function hdpGetRuntimeEntityDeviceType(entityId, attrs) {
  var domain = entityId.split('.')[0];
  var deviceClass = attrs && attrs.device_class;
  return typeof deviceClass === 'string' && deviceClass ? domain + '.' + deviceClass : domain;
}

function hdpMatchesRuntimeKeywordVisibility(hass, entityId, area, deviceType, filters) {
  if (!filters.visibleKeywords.length && !filters.hiddenKeywords.length) return true;
  var stateObj = hass.states && hass.states[entityId];
  var registry = hass.entities && hass.entities[entityId];
  var device = registry && registry.device_id && hass.devices ? hass.devices[registry.device_id] : null;
  var values = [
    entityId,
    stateObj && stateObj.attributes && stateObj.attributes.friendly_name,
    registry && registry.name_by_user,
    registry && registry.name,
    registry && registry.original_name,
    device && device.name_by_user,
    device && device.name,
    area && area.name,
    deviceType
  ];
  var haystack = values.filter(function(value) {
    return typeof value === 'string' && value.length > 0;
  }).join(' ').toLowerCase();
  if (filters.visibleKeywords.length && !filters.visibleKeywords.some(function(keyword) { return haystack.indexOf(keyword) >= 0; })) return false;
  if (filters.hiddenKeywords.some(function(keyword) { return haystack.indexOf(keyword) >= 0; })) return false;
  return true;
}

function hdpBuildEnvironmentSeries(hass, sensors, history) {
  var byEntity = hdpNormalizeHistoryByEntity(history, sensors);

  var now = Date.now();
  var start = now - 24 * 60 * 60 * 1000;
  var buckets = [];
  for (var i = 0; i < 24; i++) {
    buckets.push({ time: start + i * 60 * 60 * 1000, values: [] });
  }

  var areas = {};
  sensors.forEach(function(sensor) {
    if (!areas[sensor.area_id]) {
      areas[sensor.area_id] = {
        area_id: sensor.area_id,
        area_name: sensor.area_name,
        unit: sensor.unit,
        sensor_ids: {},
        sample_count: 0,
        buckets: buckets.map(function(bucket) { return { time: bucket.time, values: [] }; })
      };
    }
    areas[sensor.area_id].sensor_ids[sensor.entity_id] = true;
    var points = byEntity[sensor.entity_id];
    var currentValue = hdpReadCurrentSensorValue(hass, sensor);
    if (!Array.isArray(points) || !points.length) {
      if (!isNaN(currentValue)) areas[sensor.area_id].buckets[23].values.push(currentValue);
      return;
    }
    points.forEach(function(point) {
      var value = hdpNormalizeEnvironmentValue(point.state != null ? point.state : point.s, sensor);
      var changed = hdpParseHistoryTimestamp(point);
      if (isNaN(value) || isNaN(changed)) return;
      var index = Math.floor((changed - start) / (60 * 60 * 1000));
      if (index < 0 || index > 23) return;
      areas[sensor.area_id].sample_count += 1;
      if (index === 23 && !isNaN(currentValue)) return;
      areas[sensor.area_id].buckets[index].values.push(value);
    });
    if (!isNaN(currentValue)) {
      areas[sensor.area_id].buckets[23].values.push(currentValue);
    }
  });

  return Object.keys(areas).map(function(areaId) {
    var area = areas[areaId];
    var lastValue = null;
    var values = area.buckets.map(function(bucket) {
      if (bucket.values.length) {
        lastValue = bucket.values.reduce(function(sum, value) { return sum + value; }, 0) / bucket.values.length;
      }
      return lastValue;
    });
    return {
      area_id: area.area_id,
      area_name: area.area_name,
      unit: area.unit,
      values: values,
      sensor_count: Object.keys(area.sensor_ids).length,
      sample_count: area.sample_count,
      current_only: area.sample_count === 0
    };
  }).filter(function(area) {
    return area.values.some(function(value) { return value != null; });
  }).sort(function(a, b) {
    return a.area_name.localeCompare(b.area_name);
  });
}

function hdpReadCurrentSensorValue(hass, sensor) {
  var stateObj = hass.states && hass.states[sensor.entity_id];
  return stateObj ? hdpNormalizeEnvironmentValue(stateObj.state, sensor) : NaN;
}

function hdpNormalizeEnvironmentValue(raw, sensor) {
  if ((typeof raw !== 'number' && typeof raw !== 'string') || String(raw).trim() === '') return NaN;
  var value = Number(raw);
  if (!isFinite(value)) return NaN;
  if (!sensor || sensor.metric !== 'temperature') return value;
  if (hdpShouldConvertFahrenheit(value, sensor.source_unit)) {
    return Math.round(((value - 32) * 5 / 9) * 10) / 10;
  }
  return value;
}

function hdpShouldConvertFahrenheit(value, unit) {
  var normalizedUnit = String(unit || '').trim().toLowerCase();
  return isFinite(value) && ['°f', 'f', 'fahrenheit', '℉', 'degrees fahrenheit', 'degf'].indexOf(normalizedUnit) >= 0;
}

function hdpIsTemperatureUnit(unit) {
  var normalizedUnit = String(unit || '').trim().toLowerCase();
  return ['°c', '℃', 'c', 'celsius', 'degrees celsius', 'degc', '°f', '℉', 'f', 'fahrenheit', 'degrees fahrenheit', 'degf'].indexOf(normalizedUnit) >= 0;
}

function hdpNormalizeHistoryByEntity(history, sensors) {
  var byEntity = {};
  history = hdpUnwrapHistoryResult(history);
  if (Array.isArray(history)) {
    var flatPoints = history.length && history.every(function(item) {
      return item && !Array.isArray(item) && typeof item === 'object' && (item.state != null || item.s != null);
    });
    if (flatPoints) {
      var currentEntityId = sensors.length === 1 ? sensors[0].entity_id : '';
      history.forEach(function(point) {
        var explicitEntityId = point.entity_id || point.entityId;
        if (explicitEntityId) currentEntityId = explicitEntityId;
        if (!currentEntityId) return;
        if (!byEntity[currentEntityId]) byEntity[currentEntityId] = [];
        byEntity[currentEntityId].push(point);
      });
      return byEntity;
    }
    history.forEach(function(item, index) {
      item = hdpUnwrapHistoryResult(item);
      if (item && !Array.isArray(item) && typeof item === 'object') {
        var entityKeys = Object.keys(item).filter(function(key) { return Array.isArray(item[key]); });
        if (entityKeys.length && !Array.isArray(item.states) && !Array.isArray(item.history) && !Array.isArray(item.points)) {
          entityKeys.forEach(function(entityId) { byEntity[entityId] = item[entityId]; });
          return;
        }
      }
      var points = Array.isArray(item) ? item : (item && (item.states || item.history || item.points));
      if (!Array.isArray(points) || !points.length) return;
      var first = points[0];
      var entityId = first && (first.entity_id || first.entityId);
      if (!entityId && item && !Array.isArray(item)) entityId = item.entity_id || item.entityId;
      if (!entityId && sensors[index]) entityId = sensors[index].entity_id;
      if (entityId) byEntity[entityId] = points;
    });
  } else if (history && typeof history === 'object') {
    var wrappedPoints = history.states || history.history || history.points;
    if (Array.isArray(wrappedPoints)) {
      var wrappedFirst = wrappedPoints[0];
      var wrappedEntityId = history.entity_id || history.entityId ||
        (wrappedFirst && (wrappedFirst.entity_id || wrappedFirst.entityId)) ||
        (sensors.length === 1 ? sensors[0].entity_id : '');
      if (wrappedEntityId) byEntity[wrappedEntityId] = wrappedPoints;
      return byEntity;
    }
    Object.keys(history).forEach(function(entityId) {
      var value = history[entityId];
      if (Array.isArray(value)) byEntity[entityId] = value;
      else if (value && Array.isArray(value.states)) byEntity[entityId] = value.states;
      else if (value && Array.isArray(value.history)) byEntity[entityId] = value.history;
      else if (value && Array.isArray(value.points)) byEntity[entityId] = value.points;
    });
  }
  return byEntity;
}

function hdpUnwrapHistoryResult(value) {
  var current = value;
  for (var i = 0; i < 3; i++) {
    if (!current || typeof current !== 'object' || Array.isArray(current)) return current;
    if (current.result != null) {
      current = current.result;
      continue;
    }
    if (current.data != null) {
      current = current.data;
      continue;
    }
    return current;
  }
  return current;
}

function hdpParseHistoryTimestamp(point) {
  var raw = point.last_changed || point.last_updated || point.lastChanged || point.lastUpdated ||
    point.last_changed_ts || point.last_updated_ts || point.last_changed_timestamp || point.last_updated_timestamp ||
    point.time || point.ts || point.t;
  if (raw == null) raw = point.lc != null ? point.lc : point.lu;
  if (raw == null) return NaN;
  if (typeof raw === 'number') return raw > 1000000000000 ? raw : raw * 1000;
  if (typeof raw === 'string' && /^\\d+(\\.\\d+)?$/.test(raw)) {
    var parsed = parseFloat(raw);
    return parsed > 1000000000000 ? parsed : parsed * 1000;
  }
  return Date.parse(raw);
}

function hdpOpenEnvironmentHistoryModal(metric, sensors, series, loading, requestId) {
  hdpCloseOtherRuntimeModals('hdp-env-history-modal');
  var existing = document.getElementById('hdp-env-history-modal');
  if (existing) existing.remove();
  var overlay = document.createElement('div');
  overlay.id = 'hdp-env-history-modal';
  overlay.className = 'hdp-env-history-modal';
  overlay.setAttribute('data-history-request', String(requestId || hdpEnvironmentHistoryRequestId));
  hdpApplyThemeVarsToOverlay(overlay);
  var title = metric === 'humidity' ? '各区域湿度 24 小时曲线' : '各区域温度 24 小时曲线';
  var body = loading
    ? '<div class="hdp-env-history-loading">正在读取历史数据...</div>'
    : hdpRenderEnvironmentCharts(series || [], metric, sensors);
  overlay.innerHTML =
    '<div class="hdp-env-history-dialog" role="dialog" aria-modal="true" aria-label="' + title + '">' +
      '<div class="hdp-env-history-head">' +
        '<div><div class="hdp-env-history-title">' + title + '</div>' +
        '<div class="hdp-env-history-sub">按区域聚合可见传感器，展示最近 24 小时趋势</div></div>' +
        '<button type="button" class="hdp-env-history-close" aria-label="关闭">×</button>' +
      '</div>' +
      '<div class="hdp-env-history-body">' + body + '</div>' +
    '</div>' +
    '<style>' + hdpEnvironmentHistoryCSS() + '</style>';
  overlay.addEventListener('click', function(e) {
    if (e.target === overlay || e.target.closest('.hdp-env-history-close')) hdpCloseRuntimeModal(overlay);
  });
  hdpBindRuntimeModalEscClose();
  document.body.appendChild(overlay);
}

function hdpRuntimeModalIds() {
  return ['hdp-env-history-modal', 'hdp-automation-config-modal', 'hdp-device-domain-modal'];
}

function hdpCloseOtherRuntimeModals(keepId) {
  hdpRuntimeModalIds().forEach(function(id) {
    if (id === keepId) return;
    var modal = document.getElementById(id);
    if (!modal) return;
    if (id === 'hdp-env-history-modal') hdpEnvironmentHistoryRequestId++;
    modal.remove();
  });
  document.removeEventListener('keydown', hdpCloseRuntimeModalOnEsc);
}

function hdpIsEnvironmentHistoryRequestCurrent(requestId) {
  var modal = document.getElementById('hdp-env-history-modal');
  return !!(modal && Number(modal.getAttribute('data-history-request')) === Number(requestId));
}

function hdpCloseRuntimeModal(overlay) {
  if (overlay && overlay.id === 'hdp-env-history-modal') hdpEnvironmentHistoryRequestId++;
  if (overlay) overlay.remove();
  document.removeEventListener('keydown', hdpCloseRuntimeModalOnEsc);
}

function hdpBindRuntimeModalEscClose() {
  document.removeEventListener('keydown', hdpCloseRuntimeModalOnEsc);
  document.addEventListener('keydown', hdpCloseRuntimeModalOnEsc);
}

function hdpCloseRuntimeModalOnEsc(e) {
  if (e.key !== 'Escape') return;
  var ids = hdpRuntimeModalIds();
  for (var i = 0; i < ids.length; i++) {
    var modal = document.getElementById(ids[i]);
    if (modal) {
      hdpCloseRuntimeModal(modal);
      return;
    }
  }
  document.removeEventListener('keydown', hdpCloseRuntimeModalOnEsc);
}

function hdpRenderEnvironmentCharts(series, metric, sensors) {
  if (!series.length) {
    return '<div class="hdp-env-history-empty">暂无可用历史数据，已识别 ' + sensors.length + ' 个传感器。</div>';
  }
  return series.map(function(area) {
    var values = area.values.filter(function(value) { return value != null; });
    var min = Math.min.apply(Math, values);
    var max = Math.max.apply(Math, values);
    var latest = values.length ? values[values.length - 1] : null;
    var unit = area.unit || (metric === 'humidity' ? '%' : '°C');
    var source = hdpFormatEnvironmentSource(area);
    return '<section class="hdp-env-chart">' +
      '<div class="hdp-env-chart-top"><span>' + hdpEscapeText(area.area_name) + '</span><strong>' + hdpEscapeText(hdpFormatEnvValue(latest, unit)) + '</strong></div>' +
      '<div class="hdp-env-chart-source">' + hdpEscapeText(source) + '</div>' +
      hdpBuildSparkline(area.values, min, max) +
      '<div class="hdp-env-chart-meta"><span>' + hdpEscapeText(hdpFormatEnvValue(min, unit)) + '</span><span>24h</span><span>' + hdpEscapeText(hdpFormatEnvValue(max, unit)) + '</span></div>' +
    '</section>';
  }).join('');
}

function hdpFormatEnvironmentSource(area) {
  var sensorCount = area.sensor_count || 0;
  var sampleCount = area.sample_count || 0;
  var sensorText = sensorCount + ' 个传感器';
  var sampleText = sampleCount > 0 ? sampleCount + ' 个历史点' : '仅当前值';
  return sensorText + ' · ' + sampleText;
}

function hdpBuildSparkline(values, min, max) {
  var width = 320;
  var height = 96;
  var pad = 10;
  var clean = values.map(function(value, index) { return value == null ? null : { value: value, index: index }; })
    .filter(function(point) { return point; });
  if (!clean.length) return '<div class="hdp-env-sparkline hdp-env-sparkline--empty"></div>';
  if (clean.length === 1) {
    var singleX = pad + (clean[0].index / 23) * (width - pad * 2);
    var singleY = height / 2;
    return '<svg class="hdp-env-sparkline hdp-env-sparkline--single" viewBox="0 0 ' + width + ' ' + height + '" preserveAspectRatio="none">' +
      '<path class="hdp-env-sparkline-guide" d="M' + pad + ' ' + singleY + ' L ' + (width - pad) + ' ' + singleY + '"></path>' +
      '<circle class="hdp-env-sparkline-point" cx="' + (Math.round(singleX * 10) / 10) + '" cy="' + singleY + '" r="5"></circle>' +
    '</svg>';
  }
  var range = Math.max(0.1, max - min);
  var points = clean.map(function(point) {
    var x = pad + (point.index / 23) * (width - pad * 2);
    var y = height - pad - ((point.value - min) / range) * (height - pad * 2);
    return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
  });
  var d = points.map(function(point, index) { return (index === 0 ? 'M' : 'L') + point[0] + ' ' + point[1]; }).join(' ');
  var fill = d + ' L ' + points[points.length - 1][0] + ' ' + (height - pad) + ' L ' + points[0][0] + ' ' + (height - pad) + ' Z';
  return '<svg class="hdp-env-sparkline" viewBox="0 0 ' + width + ' ' + height + '" preserveAspectRatio="none">' +
    '<path class="hdp-env-sparkline-fill" d="' + fill + '"></path>' +
    '<path class="hdp-env-sparkline-line" d="' + d + '"></path>' +
  '</svg>';
}

function hdpFormatEnvValue(value, unit) {
  if (value == null || isNaN(value)) return '--';
  return (Math.round(value * 10) / 10) + unit;
}

function hdpEscapeText(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, function(ch) {
    return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
  });
}

function hdpEnvironmentHistoryCSS() {
  return '.hdp-env-history-modal{position:fixed;inset:0;z-index:1000000;background:var(--hdp-overlay-bg,color-mix(in srgb,var(--hdp-text,CanvasText) 46%,transparent));color:var(--hdp-text,var(--primary-text-color,CanvasText));font-family:var(--hdp-font,inherit);display:flex;align-items:center;justify-content:center;padding:18px;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}' +
    '.hdp-env-history-modal *{box-sizing:border-box}' +
    '.hdp-env-history-dialog{width:min(920px,96vw);max-height:min(760px,90dvh);overflow:hidden;border-radius:var(--hdp-radius-lg,18px);background:var(--hdp-modal-bg,var(--hdp-bg,var(--ha-card-background,var(--card-background-color))));color:var(--hdp-text,var(--primary-text-color,CanvasText));border:1px solid var(--hdp-border,var(--divider-color,color-mix(in srgb,var(--hdp-text,CanvasText) 8%,transparent)));box-shadow:var(--hdp-shadow-elevated,0 24px 80px color-mix(in srgb,var(--hdp-text,CanvasText) 28%,transparent));display:flex;flex-direction:column;backdrop-filter:blur(18px) saturate(140%);-webkit-backdrop-filter:blur(18px) saturate(140%)}' +
    '.hdp-env-history-head{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:18px 20px;border-bottom:1px solid var(--hdp-border,color-mix(in srgb,var(--hdp-text,CanvasText) 8%,transparent));min-width:0}.hdp-env-history-head>div{min-width:0}' +
    '.hdp-env-history-title{font:inherit;font-size:18px;font-weight:800;color:var(--hdp-text,var(--primary-text-color,CanvasText));overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hdp-env-history-sub{margin-top:4px;font:inherit;font-size:12px;color:var(--hdp-text-muted,var(--disabled-text-color,var(--secondary-text-color,CanvasText)));overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.hdp-env-history-close{appearance:none;width:40px;height:40px;flex:0 0 auto;border-radius:999px;border:1px solid var(--hdp-border,color-mix(in srgb,var(--hdp-text,CanvasText) 8%,transparent));background:var(--hdp-control-bg,var(--hdp-surface-card,var(--hdp-card-bg)));color:var(--hdp-text,var(--primary-text-color,CanvasText));font-size:24px;line-height:1;cursor:pointer}' +
    '.hdp-env-history-close:hover{background:var(--hdp-control-bg-hover,var(--hdp-primary-light,rgba(79,110,247,.12)));border-color:var(--hdp-primary,#4f6ef7)}.hdp-env-history-close:focus-visible{outline:2px solid var(--hdp-primary,#4f6ef7);outline-offset:2px}' +
    '.hdp-env-history-body{padding:16px;overflow:auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px}' +
    '.hdp-env-chart{min-width:0;padding:14px;border-radius:var(--hdp-radius,14px);border:1px solid var(--hdp-border,color-mix(in srgb,var(--hdp-text,CanvasText) 8%,transparent));background:var(--hdp-surface-card,var(--hdp-card-bg));box-shadow:var(--hdp-shadow-card,none)}' +
    '.hdp-env-chart-top,.hdp-env-chart-meta{display:flex;align-items:center;justify-content:space-between;gap:10px}.hdp-env-chart-top span{font-size:13px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hdp-env-chart-top strong{font-size:18px}.hdp-env-chart-source{margin-top:4px;font-size:11px;color:var(--hdp-text-muted,var(--disabled-text-color,var(--secondary-text-color,CanvasText)));overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hdp-env-chart-meta{font-size:11px;color:var(--hdp-text-muted,var(--disabled-text-color,var(--secondary-text-color,CanvasText)))}' +
    '.hdp-env-sparkline{width:100%;height:112px;margin:10px 0;display:block}.hdp-env-sparkline-fill{fill:var(--hdp-primary-light,color-mix(in srgb,var(--hdp-primary,#4f6ef7) 14%,transparent))}.hdp-env-sparkline-line{fill:none;stroke:var(--hdp-primary,#4f6ef7);stroke-width:3;stroke-linecap:round;stroke-linejoin:round}.hdp-env-sparkline-guide{fill:none;stroke:var(--hdp-border,color-mix(in srgb,var(--hdp-text,CanvasText) 10%,transparent));stroke-width:2;stroke-dasharray:5 6}.hdp-env-sparkline-point{fill:var(--hdp-primary,#4f6ef7);stroke:var(--hdp-surface-card,var(--hdp-card-bg));stroke-width:3}' +
    '.hdp-env-history-loading,.hdp-env-history-empty{grid-column:1/-1;padding:28px;text-align:center;color:var(--hdp-text-muted,var(--disabled-text-color,var(--secondary-text-color,CanvasText)));border:1px dashed var(--hdp-border,color-mix(in srgb,var(--hdp-text,CanvasText) 8%,transparent));border-radius:var(--hdp-radius,14px);background:var(--hdp-surface-muted,transparent)}' +
    '@media (max-width:520px){.hdp-env-history-modal{padding:10px;align-items:stretch}.hdp-env-history-dialog{width:100%;max-height:calc(100dvh - 20px)}.hdp-env-history-head{padding:14px 16px}.hdp-env-history-body{grid-template-columns:1fr;padding:12px}}';
}

function hdpOpenAutomationConfig() {
  hdpCloseOtherRuntimeModals('hdp-automation-config-modal');
  var existing = document.getElementById('hdp-automation-config-modal');
  if (existing) existing.remove();
  var overlay = document.createElement('div');
  overlay.id = 'hdp-automation-config-modal';
  overlay.className = 'hdp-env-history-modal hdp-automation-config-modal';
  hdpApplyThemeVarsToOverlay(overlay);
  overlay.innerHTML =
    '<div class="hdp-env-history-dialog hdp-automation-config-dialog" role="dialog" aria-modal="true" aria-label="自动化配置">' +
      '<div class="hdp-env-history-head">' +
        '<div><div class="hdp-env-history-title">自动化配置</div>' +
        '<div class="hdp-env-history-sub">在 Home Assistant 自动化页面中查看和编辑规则</div></div>' +
        '<button type="button" class="hdp-env-history-close" aria-label="关闭">×</button>' +
      '</div>' +
      '<iframe class="hdp-automation-config-frame" src="/config/automation/dashboard" title="自动化配置"></iframe>' +
    '</div>' +
    '<style>' + hdpEnvironmentHistoryCSS() +
      '.hdp-automation-config-dialog{width:min(1120px,96vw);height:min(820px,92dvh)}' +
      '.hdp-automation-config-frame{width:100%;height:100%;border:0;background:var(--hdp-bg,var(--primary-background-color,Canvas));color:var(--hdp-text,var(--primary-text-color,CanvasText))}' +
    '</style>';
  overlay.addEventListener('click', function(e) {
    if (e.target === overlay || e.target.closest('.hdp-env-history-close')) hdpCloseRuntimeModal(overlay);
  });
  hdpBindRuntimeModalEscClose();
  document.body.appendChild(overlay);
}

window.hdpOpenAutomationConfig = hdpOpenAutomationConfig;

function hdpIsDomainModalControllable(domain) {
  return domain === 'light' || domain === 'switch' || domain === 'fan'
    || domain === 'climate' || domain === 'cover' || domain === 'lock'
    || domain === 'media_player' || domain === 'vacuum' || domain === 'humidifier'
    || domain === 'input_boolean' || domain === 'valve' || domain === 'water_heater';
}

function hdpTurnOffDomainEntities(domain, entityIds) {
  var hass = hdpFindHass();
  if (!hass || !hass.callService || !entityIds.length) return;
  var serviceDomain = domain;
  var service = 'turn_off';
  if (domain === 'cover') service = 'close_cover';
  else if (domain === 'lock') service = 'lock';
  else if (domain === 'valve') service = 'close_valve';
  else if (domain === 'vacuum') service = 'return_to_base';
  try {
    var result = hass.callService(serviceDomain, service, { entity_id: entityIds });
    if (result && typeof result.catch === 'function') {
      result.catch(function(err) {
        console.warn('[HDP] Bulk off failed:', err);
        hdpShowToast('批量操作失败', 'error');
      });
    }
    hdpShowToast('已向 ' + entityIds.length + ' 台设备发送关闭指令', 'success');
  } catch (err) {
    console.warn('[HDP] Bulk off error:', err);
    hdpShowToast('批量操作失败', 'error');
  }
}

function hdpOpenDeviceDomainModal(domain) {
  var hass = hdpFindHass();
  if (!hass || !hass.states) {
    hdpShowToast('无法读取 Home Assistant 设备状态', 'error');
    return;
  }
  var scope = hdpParseDomainScope(domain);
  var entities = hdpCollectDomainEntities(hass, scope.key);
  var controllable = hdpIsDomainModalControllable(scope.domain);
  var activeEntities = controllable ? entities.filter(function(item) { return item.active && item.available; }) : [];
  hdpCloseOtherRuntimeModals('hdp-device-domain-modal');
  var existing = document.getElementById('hdp-device-domain-modal');
  if (existing) existing.remove();
  var overlay = document.createElement('div');
  overlay.id = 'hdp-device-domain-modal';
  overlay.className = 'hdp-env-history-modal hdp-device-domain-modal';
  hdpApplyThemeVarsToOverlay(overlay);
  var label = hdpDomainLabel(scope.key);
  var allOffLabel = scope.domain === 'lock' ? '全部上锁' : (scope.domain === 'cover' || scope.domain === 'valve') ? '全部关闭' : '全部关闭';
  var allOffBtn = activeEntities.length > 0
    ? '<button type="button" class="hdp-domain-modal-alloff" data-domain-modal-all-off="' + hdpEscapeText(scope.domain) + '">' + allOffLabel + ' (' + activeEntities.length + ')</button>'
    : '';
  overlay.innerHTML =
    '<div class="hdp-env-history-dialog hdp-device-domain-dialog" role="dialog" aria-modal="true" aria-label="' + hdpEscapeText(label) + '">' +
      '<div class="hdp-env-history-head">' +
        '<div><div class="hdp-env-history-title">' + hdpEscapeText(label) + '</div>' +
        '<div class="hdp-env-history-sub">' + (controllable ? '可直接切换开关，点击设备行查看完整详情' : '优先显示运行中的设备，点击条目打开设备详情') + '</div></div>' +
        '<div class="hdp-domain-modal-head-actions">' + allOffBtn + '<button type="button" class="hdp-env-history-close" aria-label="关闭">×</button></div>' +
      '</div>' +
      '<div class="hdp-domain-modal-body">' + hdpRenderDomainEntityList(entities, domain) + '</div>' +
    '</div>' +
    '<style>' + hdpEnvironmentHistoryCSS() + hdpDeviceDomainModalCSS() + '</style>';
  overlay.addEventListener('click', function(e) {
    if (e.target === overlay || (e.target && e.target.closest && e.target.closest('.hdp-env-history-close'))) {
      hdpCloseRuntimeModal(overlay);
      return;
    }
    var allOff = e.target && e.target.closest && e.target.closest('[data-domain-modal-all-off]');
    if (allOff) {
      var targetDomain = allOff.getAttribute('data-domain-modal-all-off');
      var activeToggles = overlay.querySelectorAll ? overlay.querySelectorAll('[data-domain-modal-toggle][aria-pressed="true"]') : [];
      var ids = [];
      for (var i = 0; i < activeToggles.length; i++) {
        var tid = activeToggles[i].getAttribute('data-domain-modal-toggle');
        if (tid) ids.push(tid);
      }
      if (ids.length) {
        hdpTurnOffDomainEntities(targetDomain, ids);
        for (var j = 0; j < activeToggles.length; j++) {
          activeToggles[j].setAttribute('aria-pressed', 'false');
          activeToggles[j].classList.remove('hdp-domain-modal-toggle--on');
          activeToggles[j].textContent = targetDomain === 'lock' ? '解锁' : '开启';
          var parentItem = activeToggles[j].closest && activeToggles[j].closest('.hdp-domain-modal-item');
          var rowEl = parentItem && parentItem.querySelector && parentItem.querySelector('.hdp-domain-modal-row');
          if (rowEl) rowEl.classList.remove('hdp-domain-modal-row--active');
          var stateEl = rowEl && rowEl.querySelector && rowEl.querySelector('.hdp-domain-modal-state');
          if (stateEl) stateEl.textContent = targetDomain === 'lock' ? '已锁' : '关闭';
        }
        allOff.style.display = 'none';
      }
      return;
    }
    var toggleBtn = e.target && e.target.closest && e.target.closest('[data-domain-modal-toggle]');
    if (toggleBtn) {
      var toggleEid = toggleBtn.getAttribute('data-domain-modal-toggle');
      if (!toggleEid) return;
      hdpToggleEntity(toggleEid);
      var wasOn = toggleBtn.getAttribute('aria-pressed') === 'true';
      var nextOn = !wasOn;
      var dom = toggleEid.split('.')[0];
      toggleBtn.setAttribute('aria-pressed', nextOn ? 'true' : 'false');
      toggleBtn.classList.toggle('hdp-domain-modal-toggle--on', nextOn);
      toggleBtn.textContent = dom === 'lock' ? (nextOn ? '上锁' : '解锁') : (nextOn ? '关闭' : '开启');
      var itemWrap = toggleBtn.closest && toggleBtn.closest('.hdp-domain-modal-item');
      var siblingRow = itemWrap && itemWrap.querySelector && itemWrap.querySelector('.hdp-domain-modal-row');
      if (siblingRow) {
        siblingRow.classList.toggle('hdp-domain-modal-row--active', nextOn);
        var stateBadge = siblingRow.querySelector && siblingRow.querySelector('.hdp-domain-modal-state');
        if (stateBadge) stateBadge.textContent = dom === 'lock' ? (nextOn ? '未锁' : '已锁') : (nextOn ? '开启' : '关闭');
      }
      var allOffEl = overlay.querySelector && overlay.querySelector('[data-domain-modal-all-off]');
      if (allOffEl && overlay.querySelectorAll) {
        var remActive = overlay.querySelectorAll('[data-domain-modal-toggle][aria-pressed="true"]').length;
        allOffEl.textContent = allOffLabel + ' (' + remActive + ')';
        allOffEl.style.display = remActive > 0 ? '' : 'none';
      }
      return;
    }
    var row = e.target && e.target.closest && e.target.closest('[data-domain-modal-entity]');
    if (!row) return;
    var entityId = row.getAttribute('data-domain-modal-entity');
    if (!entityId) return;
    hdpCloseRuntimeModal(overlay);
    hdpOpenMoreInfo(entityId);
  });
  hdpBindRuntimeModalEscClose();
  document.body.appendChild(overlay);
}

window.hdpOpenDeviceDomainModal = hdpOpenDeviceDomainModal;
window.hdpShowDeviceDomain = function(domain) {
  hdpOpenDeviceDomainModal(domain);
};

function hdpParseDomainScope(domainKey, deviceClass) {
  var raw = String(domainKey || '').toLowerCase();
  var parts = raw.split('.');
  var domain = parts[0] || '';
  var scopedDeviceClass = deviceClass || (domain === 'binary_sensor' && parts.length > 1 ? parts.slice(1).join('.') : '');
  return {
    key: scopedDeviceClass ? domain + '.' + scopedDeviceClass : domain,
    domain: domain,
    device_class: scopedDeviceClass
  };
}

function hdpCollectDomainEntities(hass, domainKey, deviceClass) {
  var scope = hdpParseDomainScope(domainKey, deviceClass);
  var rows = [];
  var filters = hdpGetRuntimeDashboardFilters();
  Object.keys(hass.states || {}).forEach(function(entityId) {
    if (entityId.split('.')[0] !== scope.domain) return;
    if (!hdpRuntimeEntityVisible(hass, entityId, filters)) return;
    var stateObj = hass.states[entityId];
    var attrs = stateObj.attributes || {};
    if (scope.device_class && String(attrs.device_class || '').toLowerCase() !== scope.device_class) return;
    var area = hdpResolveEntityArea(hass, entityId);
    var state = String(stateObj.state == null ? 'unknown' : stateObj.state);
    rows.push({
      entity_id: entityId,
      name: String(attrs.friendly_name || entityId.replace(scope.domain + '.', '').replace(/_/g, ' ')),
      state: state,
      unit: attrs.unit_of_measurement == null ? '' : String(attrs.unit_of_measurement),
      device_class: attrs.device_class == null ? '' : String(attrs.device_class),
      area_name: String(area.name || '未分配区域'),
      active: hdpIsEntityRunning(state, scope.domain),
      available: hdpIsDomainEntityAvailable(state)
    });
  });
  return rows.sort(function(a, b) {
    if (a.active !== b.active) return a.active ? -1 : 1;
    if (a.available !== b.available) return a.available ? -1 : 1;
    return a.area_name.localeCompare(b.area_name) || a.name.localeCompare(b.name);
  });
}

function hdpIsDomainEntityAvailable(state) {
  return state !== 'unavailable' && state !== 'unknown';
}

function hdpIsEntityRunning(state, domain) {
  if (!hdpIsDomainEntityAvailable(state)) return false;
  if (domain === 'climate' || domain === 'water_heater') return state !== 'off';
  if (domain === 'cover' || domain === 'valve') return state === 'open' || state === 'opening';
  if (domain === 'lock') return state === 'unlocked';
  if (domain === 'media_player') return state === 'playing' || state === 'on';
  if (domain === 'vacuum') return state === 'cleaning' || state === 'returning';
  if (domain === 'camera') return state === 'recording' || state === 'streaming';
  if (domain === 'alarm_control_panel') return state.indexOf('armed_') === 0 || state === 'triggered';
  if (domain === 'timer') return state === 'active';
  return state === 'on';
}

function hdpRenderDomainEntityList(entities, domain) {
  if (!entities.length) return '<div class="hdp-env-history-empty">暂无可显示设备</div>';
  var scope = hdpParseDomainScope(domain);
  var controllable = hdpIsDomainModalControllable(scope.domain);
  return entities.map(function(entity) {
    var rowClass = 'hdp-domain-modal-row ' +
      (entity.active ? 'hdp-domain-modal-row--active ' : '') +
      (!entity.available ? 'hdp-domain-modal-row--unavailable' : '');
    var toggleHtml = controllable && entity.available
      ? '<button type="button" class="hdp-domain-modal-toggle' + (entity.active ? ' hdp-domain-modal-toggle--on' : '') + '" data-domain-modal-toggle="' + hdpEscapeText(entity.entity_id) + '" aria-pressed="' + (entity.active ? 'true' : 'false') + '" aria-label="切换 ' + hdpEscapeText(entity.name) + '">' +
          (scope.domain === 'lock' ? (entity.active ? '上锁' : '解锁') : (entity.active ? '关闭' : '开启')) +
        '</button>'
      : '';
    return '<div class="hdp-domain-modal-item">' +
      '<button type="button" class="' + rowClass.trim() + '" data-domain-modal-entity="' + hdpEscapeText(entity.entity_id) + '">' +
        '<span class="hdp-domain-modal-dot"></span>' +
        '<span class="hdp-domain-modal-main"><strong>' + hdpEscapeText(entity.name) + '</strong><small>' + hdpEscapeText(entity.area_name) + '</small></span>' +
        '<span class="hdp-domain-modal-state">' + hdpEscapeText(hdpFormatDomainState(entity.state, domain, entity.unit, entity.device_class)) + '</span>' +
      '</button>' + toggleHtml +
    '</div>';
  }).join('');
}

function hdpOpenMoreInfo(entityId) {
  var event = new CustomEvent('hass-more-info', {
    bubbles: true,
    composed: true,
    detail: { entityId: entityId }
  });
  var target = document.querySelector('home-assistant') || document.querySelector('hui-root') || document.body;
  if (target && target.dispatchEvent) {
    target.dispatchEvent(event);
    return;
  }
  if (window.dispatchEvent) window.dispatchEvent(event);
}

function hdpDomainLabel(domain) {
  var labels = ${JSON.stringify(DOMAIN_LABELS_ZH)};
  return labels[domain] || domain;
}

function hdpFormatDomainState(state, domain, unit, deviceClass) {
  if ((domain === 'sensor' || domain === 'number') && hdpIsDomainEntityAvailable(state)) {
    if (deviceClass === 'temperature' || hdpIsTemperatureUnit(unit)) {
      var celsius = hdpNormalizeEnvironmentValue(state, { metric: 'temperature', source_unit: unit });
      if (!isNaN(celsius)) return celsius + ' °C';
    }
    if (!unit) return state;
    return state + ' ' + unit;
  }
  var labels = {
    on: '开启', off: '关闭', open: '开启', closed: '关闭', opening: '开启中',
    closing: '关闭中', stopped: '已停止', locked: '已锁', unlocked: '未锁', playing: '播放中',
    paused: '暂停', idle: '待机', unavailable: '不可用', unknown: '未知',
    heat: '制热', cool: '制冷', auto: '自动', dry: '除湿', fan_only: '送风',
    cleaning: '清扫中', docked: '已回充', returning: '回充中',
    recording: '录制中', streaming: '串流中',
    disarmed: '已撤防', armed_home: '在家布防', armed_away: '离家布防', armed_night: '夜间布防', triggered: '报警中',
    active: '计时中'
  };
  return labels[state] || state;
}

function hdpDeviceDomainModalCSS() {
  return '.hdp-device-domain-dialog{width:min(860px,96vw);max-height:min(760px,90dvh)}' +
    '.hdp-domain-modal-head-actions{display:flex;align-items:center;gap:8px;flex:0 0 auto}' +
    '.hdp-domain-modal-alloff{appearance:none;min-height:36px;padding:6px 12px;border-radius:999px;border:1px solid color-mix(in srgb,var(--hdp-danger,#ef4444) 35%,var(--hdp-border,transparent));background:var(--hdp-danger-light,rgba(239,68,68,.14));color:var(--hdp-danger,#ef4444);font:inherit;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;transition:all .16s ease}' +
    '.hdp-domain-modal-alloff:hover{background:var(--hdp-danger,#ef4444);color:#fff}' +
    '.hdp-domain-modal-body{padding:14px;overflow:auto;display:grid;gap:10px}' +
    '.hdp-domain-modal-item{display:flex;align-items:stretch;gap:8px;min-width:0}' +
    '.hdp-domain-modal-row{appearance:none;flex:1 1 auto;width:100%;min-width:0;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:12px;padding:12px 14px;border-radius:var(--hdp-radius,14px);border:1px solid var(--hdp-border,color-mix(in srgb,var(--hdp-text,CanvasText) 8%,transparent));background:var(--hdp-surface-card,var(--hdp-card-bg));color:var(--hdp-text,var(--primary-text-color,CanvasText));text-align:left;font:inherit;cursor:pointer;box-shadow:var(--hdp-shadow-card,none);transition:all .2s ease}' +
    '.hdp-domain-modal-row:hover{background:var(--hdp-surface-raised,var(--hdp-card-bg));border-color:var(--hdp-primary,#4f6ef7);transform:translateY(-1px)}.hdp-domain-modal-row:focus-visible{outline:2px solid var(--hdp-primary,#4f6ef7);outline-offset:2px}' +
    '.hdp-domain-modal-toggle{appearance:none;flex:0 0 auto;min-width:64px;min-height:44px;padding:0 14px;border-radius:var(--hdp-radius,14px);border:1px solid var(--hdp-border,color-mix(in srgb,var(--hdp-text,CanvasText) 12%,transparent));background:var(--hdp-control-bg,var(--hdp-surface-card,var(--hdp-card-bg)));color:var(--hdp-text);font:inherit;font-size:12px;font-weight:700;cursor:pointer;transition:all .16s ease}' +
    '.hdp-domain-modal-toggle:hover{border-color:var(--hdp-primary,#4f6ef7);color:var(--hdp-primary,#4f6ef7)}' +
    '.hdp-domain-modal-toggle--on{background:var(--hdp-primary,#4f6ef7);border-color:var(--hdp-primary,#4f6ef7);color:var(--hdp-text-inverse,#fff)}' +
    '.hdp-domain-modal-toggle--on:hover{filter:brightness(1.08);color:var(--hdp-text-inverse,#fff)}' +
    '.hdp-domain-modal-dot{width:10px;height:10px;border-radius:999px;background:var(--hdp-text-muted,#94a3b8)}' +
    '.hdp-domain-modal-row--active .hdp-domain-modal-dot{background:var(--hdp-success,#22c55e);box-shadow:0 0 0 4px var(--hdp-success-light,rgba(34,197,94,.14))}' +
    '.hdp-domain-modal-row--unavailable{opacity:.62}.hdp-domain-modal-row--unavailable .hdp-domain-modal-dot{background:var(--hdp-danger,#ef4444)}' +
    '.hdp-domain-modal-main{min-width:0;display:grid;gap:2px}.hdp-domain-modal-main strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px}.hdp-domain-modal-main small{color:var(--hdp-text-muted,#64748b);font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.hdp-domain-modal-state{font-size:12px;font-weight:800;color:var(--hdp-primary,#4f6ef7);background:var(--hdp-primary-light,rgba(79,110,247,.12));border-radius:999px;padding:5px 10px;white-space:nowrap;max-width:min(180px,38vw);overflow:hidden;text-overflow:ellipsis}' +
    '@media (max-width:520px){.hdp-device-domain-dialog{width:100%}.hdp-domain-modal-row{grid-template-columns:auto minmax(0,1fr);align-items:start}.hdp-domain-modal-state{grid-column:2;justify-self:start;max-width:100%}}';
}

function hdpClosestFromEvent(e, selector) {
  if (e && e.target && e.target.closest) {
    var direct = e.target.closest(selector);
    if (direct) return direct;
  }
  var path = e && typeof e.composedPath === 'function' ? e.composedPath() : [];
  for (var i = 0; i < path.length; i++) {
    var node = path[i];
    if (node && node.matches && node.matches(selector)) return node;
    if (node && node.closest) {
      var found = node.closest(selector);
      if (found) return found;
    }
  }
  return null;
}

function hdpEntityIdFromControl(control) {
  if (!control || !control.getAttribute) return '';
  var direct = control.getAttribute('data-entity') || '';
  if (direct) return direct;
  var owner = control.closest ? control.closest('[data-entity]') : null;
  return owner && owner.getAttribute ? (owner.getAttribute('data-entity') || '') : '';
}

function hdpIsNativeInteractiveControl(control) {
  var tag = String(control && control.tagName || '').toLowerCase();
  if (tag === 'a') return !!(control.getAttribute && control.getAttribute('href'));
  if (tag === 'button' || tag === 'input' || tag === 'select' || tag === 'textarea' || tag === 'summary') return true;
  if (!control || !control.getAttribute) return false;
  var action = control.getAttribute('data-hdp-action') || control.getAttribute('data-action') || '';
  return action === 'cover-position'
    || action === 'media-volume'
    || action === 'number-set'
    || action === 'select-option'
    || action === 'text-set'
    || action === 'datetime-set'
    || action === 'fan-percentage'
    || action === 'light-brightness'
    || action === 'light-color-temp'
    || action === 'light-effect'
    || action === 'humidifier-humidity'
    || action === 'valve-position';
}

function hdpDomainActionAllowed(namespace, action) {
  var allowed = {
    cover: { open: true, stop: true, close: true },
    lock: { lock: true, unlock: true },
    media: { previous: true, 'play-pause': true, next: true, power: true },
    vacuum: { start: true, pause: true, dock: true },
    alarm: { 'arm-home': true, 'arm-away': true, 'arm-night': true, disarm: true },
    valve: { open: true, stop: true, close: true },
    timer: { start: true, pause: true, cancel: true }
  };
  return !!(allowed[namespace] && allowed[namespace][action] === true);
}

function hdpHandleDomainControl(control) {
  if (!control || !control.getAttribute) return false;
  var action = control.getAttribute('data-action') || '';
  var entityId = hdpEntityIdFromControl(control);
  if (!entityId || !action) return false;

  if (action === 'toggle') {
    hdpToggleEntity(entityId);
    return true;
  }
  if (action === 'camera-refresh') {
    hdpRefreshCameraCard(entityId, control);
    return true;
  }
  if (action === 'more-info') {
    hdpOpenMoreInfo(entityId);
    return true;
  }
  if (action === 'climate-mode') {
    hdpSetClimateMode(entityId, control.getAttribute('data-mode') || 'auto');
    return true;
  }
  if (action === 'climate-temp') {
    hdpSetClimateTemp(
      entityId,
      parseFloat(control.getAttribute('data-step') || '0'),
      parseFloat(control.getAttribute('data-min-temp') || '16'),
      parseFloat(control.getAttribute('data-max-temp') || '30')
    );
    return true;
  }
  if (action === 'climate-fan') {
    hdpSetClimateFanMode(entityId, control.getAttribute('data-fan-mode') || 'auto');
    return true;
  }
  if (action === 'fan-toggle' || action === 'light-toggle' || action === 'humidifier-toggle') {
    hdpToggleEntity(entityId);
    return true;
  }
  if (action === 'light-color') {
    hdpSetLightColor(entityId, control.getAttribute('data-rgb') || '');
    return true;
  }
  if (action === 'humidifier-mode') {
    hdpSetHumidifierMode(entityId, control.getAttribute('data-mode') || '');
    return true;
  }
  if (action === 'water-heater-temp') {
    hdpSetWaterHeaterTemp(
      entityId,
      parseFloat(control.getAttribute('data-step') || '0'),
      parseFloat(control.getAttribute('data-min-temp') || '30'),
      parseFloat(control.getAttribute('data-max-temp') || '65')
    );
    return true;
  }
  if (action === 'water-heater-mode') {
    hdpSetWaterHeaterMode(entityId, control.getAttribute('data-mode') || '');
    return true;
  }
  if (action === 'fan-preset') {
    hdpSetFanPreset(entityId, control.getAttribute('data-preset') || '');
    return true;
  }
  if (action === 'button-press') {
    hdpToggleEntity(entityId);
    return true;
  }
  if (action === 'counter-change') {
    hdpChangeCounter(entityId, Number(control.getAttribute('data-delta') || 0));
    return true;
  }
  if (action === 'cover-position' || action === 'media-volume' || action === 'number-set' || action === 'select-option' || action === 'text-set' || action === 'datetime-set' || action === 'fan-percentage') return false;
  if (action === 'light-brightness' || action === 'light-color-temp' || action === 'light-effect' || action === 'humidifier-humidity' || action === 'valve-position') return false;
  var domainAction = '';
  if (action.indexOf('alarm-') === 0) {
    domainAction = action.substring('alarm-'.length);
    if (!hdpDomainActionAllowed('alarm', domainAction)) return true;
    hdpAlarmAction(entityId, domainAction, control);
    return true;
  }
  if (action.indexOf('valve-') === 0) {
    domainAction = action.substring('valve-'.length);
    if (!hdpDomainActionAllowed('valve', domainAction)) return true;
    hdpValveAction(entityId, domainAction);
    return true;
  }
  if (action.indexOf('timer-') === 0) {
    domainAction = action.substring('timer-'.length);
    if (!hdpDomainActionAllowed('timer', domainAction)) return true;
    hdpTimerAction(entityId, domainAction);
    return true;
  }
  if (action.indexOf('cover-') === 0) {
    domainAction = action.substring('cover-'.length);
    if (!hdpDomainActionAllowed('cover', domainAction)) return true;
    hdpCoverAction(entityId, domainAction);
    return true;
  }
  if (action.indexOf('lock-') === 0) {
    domainAction = action.substring('lock-'.length);
    if (!hdpDomainActionAllowed('lock', domainAction)) return true;
    hdpLockAction(entityId, domainAction);
    return true;
  }
  if (action.indexOf('media-') === 0 && action !== 'media-volume') {
    domainAction = action.substring('media-'.length);
    if (!hdpDomainActionAllowed('media', domainAction)) return true;
    hdpMediaAction(entityId, domainAction.replace('play-pause', 'play_pause'));
    return true;
  }
  if (action.indexOf('vacuum-') === 0) {
    domainAction = action.substring('vacuum-'.length);
    if (!hdpDomainActionAllowed('vacuum', domainAction)) return true;
    hdpVacuumAction(entityId, domainAction);
    return true;
  }
  return false;
}

function hdpHandleDashboardAction(control) {
  if (!control || !control.getAttribute) return false;
  var action = control.getAttribute('data-action') || '';
  if (action === 'show-device-domain') {
    var domain = control.getAttribute('data-domain') || '';
    if (!domain || typeof window.hdpShowDeviceDomain !== 'function') return false;
    window.hdpShowDeviceDomain(domain);
    return true;
  }
  if (action === 'scroll-domain') {
    var targetDomain = control.getAttribute('data-domain') || '';
    if (!targetDomain || typeof window.hdpScrollToDomain !== 'function') return false;
    window.hdpScrollToDomain(targetDomain);
    return true;
  }
  if (action === 'show-environment-history') {
    if (typeof window.hdpShowEnvironmentHistory !== 'function') return false;
    window.hdpShowEnvironmentHistory(control.getAttribute('data-metric') || 'temperature');
    return true;
  }
  if (action === 'open-automation-config') {
    if (typeof window.hdpOpenAutomationConfig !== 'function') return false;
    window.hdpOpenAutomationConfig();
    return true;
  }
  if (action === 'area-lights-off') {
    hdpTurnOffAreaLights(control.getAttribute('data-entity-ids') || '');
    return true;
  }
  if (action === 'show-devices-active') {
    if (typeof window.hdpShowView === 'function') window.hdpShowView('devices');
    var rootEl = hdpFindDashboardRoot();
    var devViewEl = rootEl && rootEl.querySelector ? rootEl.querySelector('.hdp-view[data-view="devices"]') : null;
    var activeFilterBtn = devViewEl && devViewEl.querySelector ? devViewEl.querySelector('[data-device-filter="active"]') : null;
    if (activeFilterBtn && typeof activeFilterBtn.click === 'function') activeFilterBtn.click();
    return true;
  }
  if (action === 'focus-areas') {
    if (typeof window !== 'undefined' && window.innerWidth <= 1024 && typeof window.hdpToggleAreaSheet === 'function') {
      window.hdpToggleAreaSheet();
      return true;
    }
    var dashRoot = hdpFindDashboardRoot();
    var firstAreaBtn = dashRoot && dashRoot.querySelector ? dashRoot.querySelector('.sb-area-btn[data-view]') : null;
    if (firstAreaBtn) {
      if (typeof firstAreaBtn.scrollIntoView === 'function') firstAreaBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      if (typeof firstAreaBtn.click === 'function') firstAreaBtn.click();
      return true;
    }
    return false;
  }
  if (action === 'open-theme-studio') {
    if (typeof window.hdpOpenThemeStudio === 'function') {
      window.hdpOpenThemeStudio();
      return true;
    }
    return false;
  }
  return false;
}

function hdpInitEntityClickHandlers() {
  if (window.hdpEntityClickHandlersInitialized) return;
  window.hdpEntityClickHandlersInitialized = true;

  // Event delegation on the main content area
  document.addEventListener('click', function(e) {
    if (hdpClosestFromEvent(e, '.hdp-root--card-edit, #hdp-studio-overlay')) return;
    var dashboardControl = hdpClosestFromEvent(e, '[data-action]');
    if (hdpHandleDashboardAction(dashboardControl)) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    var domainControl = dashboardControl;
    if (domainControl && hdpHandleDomainControl(domainControl)) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (domainControl && hdpIsNativeInteractiveControl(domainControl) &&
        (hdpClosestFromEvent(e, '[data-entity]') || hdpClosestFromEvent(e, '[data-no-toggle]'))) {
      e.stopPropagation();
      return;
    }
    // Domain-specific cards own their inner buttons and service calls.
    if (hdpClosestFromEvent(e, '[data-no-toggle]')) return;
    // Check if click is on an entity card or its toggle
    var card = hdpClosestFromEvent(e, '[data-entity]');
    if (!card) return;
    // Domain-specific cards (climate, cover, lock, etc.) have their own buttons
    if (card.hasAttribute && card.hasAttribute('data-no-toggle')) return;
    var entityId = card.getAttribute('data-entity');
    if (!entityId) return;
    // Don't toggle sensors or binary_sensors
    var domain = entityId.split('.')[0];
    if (domain === 'sensor' || domain === 'binary_sensor' || domain === 'camera') return;
    hdpToggleEntity(entityId);
  }, true);
  document.addEventListener('keydown', function(e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (hdpClosestFromEvent(e, '.hdp-root--card-edit, #hdp-studio-overlay')) return;
    var card = hdpClosestFromEvent(e, '[data-action]');
    if (!card || !hdpEntityIdFromControl(card) || hdpIsNativeInteractiveControl(card)) return;
    var action = card.getAttribute ? card.getAttribute('data-action') : '';
    if (action !== 'more-info' && hdpClosestFromEvent(e, '[data-no-toggle]')) return;
    e.preventDefault();
    card.click();
  });
  var hdpMediaVolLastCall = Object.create(null);
  var hdpMediaVolTimers = Object.create(null);
  document.addEventListener('input', function(e) {
    if (hdpClosestFromEvent(e, '.hdp-root--card-edit, #hdp-studio-overlay')) return;
    var control = hdpClosestFromEvent(e, '[data-hdp-action="media-volume"],[data-action="media-volume"]');
    var entityId = hdpEntityIdFromControl(control);
    if (control && entityId) {
      var mediaCard = control.closest ? control.closest('[data-entity]') : null;
      var volLabel = mediaCard && mediaCard.querySelector ? mediaCard.querySelector('.dc-media-vol-val') : null;
      if (volLabel) volLabel.textContent = String(Math.round(Number(control.value) || 0)) + '%';
      var nextVol = Number(control.value) / 100;
      var now = Date.now();
      if (!hdpMediaVolLastCall[entityId] || now - hdpMediaVolLastCall[entityId] >= 120) {
        hdpMediaVolLastCall[entityId] = now;
        hdpSetMediaVolume(entityId, nextVol);
      } else {
        if (hdpMediaVolTimers[entityId]) clearTimeout(hdpMediaVolTimers[entityId]);
        hdpMediaVolTimers[entityId] = setTimeout(function() {
          hdpMediaVolLastCall[entityId] = Date.now();
          hdpSetMediaVolume(entityId, nextVol);
        }, 120);
      }
      return;
    }
    control = hdpClosestFromEvent(e, '[data-hdp-action="cover-position"],[data-action="cover-position"]');
    entityId = hdpEntityIdFromControl(control);
    if (control && entityId) {
      var coverCard = control.closest ? control.closest('[data-entity]') : null;
      var closureVal = Math.max(0, Math.min(100, Math.round(Number(control.value) || 0)));
      var cChip = coverCard && coverCard.querySelector ? coverCard.querySelector('.dc-control-chip-value') : null;
      if (cChip) cChip.textContent = closureVal + '%';
      var cCurtain = coverCard && coverCard.querySelector ? coverCard.querySelector('.dc-cover-curtain') : null;
      if (cCurtain) cCurtain.style.width = closureVal + '%';
      var cFill = coverCard && coverCard.querySelector ? coverCard.querySelector('.dc-cover-bar-fill') : null;
      if (cFill) cFill.style.width = closureVal + '%';
      var cPct = coverCard && coverCard.querySelector ? coverCard.querySelector('.dc-cover-percent') : null;
      if (cPct) cPct.textContent = closureVal + '%';
      return;
    }
    control = hdpClosestFromEvent(e, '[data-hdp-action="number-set"],[data-action="number-set"]');
    entityId = hdpEntityIdFromControl(control);
    if (control && entityId) {
      var card = control.closest ? control.closest('[data-entity]') : null;
      var valueLabel = card && card.querySelector ? card.querySelector('.dc-control-chip-value') : null;
      if (valueLabel) {
        var hass = hdpFindHass();
        var stateObj = hass && hass.states && hass.states[entityId];
        var unit = stateObj && stateObj.attributes && stateObj.attributes.unit_of_measurement || '';
        valueLabel.textContent = String(control.value) + (unit ? ' ' + unit : '');
      }
      return;
    }
    control = hdpClosestFromEvent(e, '[data-hdp-action="fan-percentage"],[data-action="fan-percentage"]');
    entityId = hdpEntityIdFromControl(control);
    if (control && entityId) {
      card = control.closest ? control.closest('[data-entity]') : null;
      valueLabel = card && card.querySelector ? card.querySelector('.dc-control-chip-value') : null;
      if (valueLabel) valueLabel.textContent = String(control.value) + '%';
      return;
    }
    control = hdpClosestFromEvent(e, '[data-hdp-action="light-brightness"],[data-hdp-action="humidifier-humidity"],[data-hdp-action="valve-position"]');
    entityId = hdpEntityIdFromControl(control);
    if (control && entityId) {
      card = control.closest ? control.closest('[data-entity]') : null;
      valueLabel = card && card.querySelector ? card.querySelector('.dc-control-chip-value') : null;
      if (valueLabel) valueLabel.textContent = String(control.value) + '%';
      if (control.getAttribute('data-hdp-action') === 'valve-position' && card && card.querySelector) {
        var vLbl = card.querySelector('.dc-control-section-label span:last-child');
        if (vLbl) vLbl.textContent = String(control.value) + '%';
      }
      return;
    }
    control = hdpClosestFromEvent(e, '[data-hdp-action="light-color-temp"]');
    entityId = hdpEntityIdFromControl(control);
    if (!control || !entityId) return;
    card = control.closest ? control.closest('[data-entity]') : null;
    valueLabel = card && card.querySelector ? card.querySelector('.dc-light-ct-val') : null;
    if (valueLabel) valueLabel.textContent = String(control.value) + 'K';
  }, true);
  document.addEventListener('change', function(e) {
    if (hdpClosestFromEvent(e, '.hdp-root--card-edit, #hdp-studio-overlay')) return;
    var control = hdpClosestFromEvent(e, '[data-hdp-action="cover-position"],[data-action="cover-position"]');
    var entityId = hdpEntityIdFromControl(control);
    if (control && entityId) {
      hdpSetCoverPosition(entityId, control.value, control.getAttribute('data-cover-position-inverted') === 'true');
      return;
    }
    control = hdpClosestFromEvent(e, '[data-hdp-action="light-brightness"],[data-action="light-brightness"]');
    entityId = hdpEntityIdFromControl(control);
    if (control && entityId) {
      hdpSetLightBrightness(entityId, control.value);
      return;
    }
    control = hdpClosestFromEvent(e, '[data-hdp-action="light-color-temp"],[data-action="light-color-temp"]');
    entityId = hdpEntityIdFromControl(control);
    if (control && entityId) {
      hdpSetLightColorTemp(entityId, control.value);
      return;
    }
    control = hdpClosestFromEvent(e, '[data-hdp-action="light-effect"],[data-action="light-effect"]');
    entityId = hdpEntityIdFromControl(control);
    if (control && entityId) {
      hdpSetLightEffect(entityId, control.value);
      return;
    }
    control = hdpClosestFromEvent(e, '[data-hdp-action="humidifier-humidity"],[data-action="humidifier-humidity"]');
    entityId = hdpEntityIdFromControl(control);
    if (control && entityId) {
      hdpSetHumidifierHumidity(entityId, control.value);
      return;
    }
    control = hdpClosestFromEvent(e, '[data-hdp-action="valve-position"],[data-action="valve-position"]');
    entityId = hdpEntityIdFromControl(control);
    if (control && entityId) {
      hdpSetValvePosition(entityId, control.value);
      return;
    }
    control = hdpClosestFromEvent(e, '[data-hdp-action="number-set"],[data-action="number-set"]');
    entityId = hdpEntityIdFromControl(control);
    if (control && entityId) {
      hdpSetNumberValue(entityId, control.value);
      return;
    }
    control = hdpClosestFromEvent(e, '[data-hdp-action="select-option"],[data-action="select-option"]');
    entityId = hdpEntityIdFromControl(control);
    if (control && entityId) {
      hdpSetSelectOption(entityId, control.value);
      return;
    }
    control = hdpClosestFromEvent(e, '[data-hdp-action="text-set"],[data-action="text-set"]');
    entityId = hdpEntityIdFromControl(control);
    if (control && entityId) {
      hdpSetTextValue(entityId, control.value);
      return;
    }
    control = hdpClosestFromEvent(e, '[data-hdp-action="fan-percentage"],[data-action="fan-percentage"]');
    entityId = hdpEntityIdFromControl(control);
    if (control && entityId) {
      hdpSetFanPercentage(entityId, control.value);
      return;
    }
    control = hdpClosestFromEvent(e, '[data-hdp-action="datetime-set"],[data-action="datetime-set"]');
    entityId = hdpEntityIdFromControl(control);
    if (!control || !entityId) return;
    hdpSetDateTimeValue(entityId, control.value, control.getAttribute('data-has-date') === 'true', control.getAttribute('data-has-time') === 'true');
  }, true);

  hdpInitLiveStateSync();
}

// ── Live State Synchronization (WebSocket state_changed) ──
function hdpFindEntityNodes(entityId) {
  var results = [];
  var scopes = [];
  var root = hdpFindDashboardRoot();
  if (root && root.querySelectorAll) scopes.push(root);
  if (document && document.querySelectorAll && (!root || root !== document)) scopes.push(document);
  for (var s = 0; s < scopes.length; s++) {
    var nodes = scopes[s].querySelectorAll('[data-entity]');
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (!node || !node.getAttribute) continue;
      if (node.getAttribute('data-entity') !== entityId) continue;
      if (results.indexOf(node) === -1) results.push(node);
    }
  }
  return results;
}

function hdpIsElementFocused(el) {
  if (!el) return false;
  if (document.activeElement === el) return true;
  var rootNode = el.getRootNode ? el.getRootNode() : null;
  return Boolean(rootNode && rootNode.activeElement === el);
}

function hdpIsLiveStateActive(state, domain) {
  var s = String(state || '').toLowerCase();
  if (s === 'unavailable' || s === 'unknown') return false;
  if (domain === 'light' || domain === 'switch' || domain === 'input_boolean' || domain === 'fan' || domain === 'humidifier' || domain === 'siren' || domain === 'binary_sensor' || domain === 'remote' || domain === 'automation') return s === 'on';
  if (domain === 'climate' || domain === 'water_heater') return s !== 'off';
  if (domain === 'cover' || domain === 'valve') return s === 'open' || s === 'opening';
  if (domain === 'media_player') return s !== 'off' && s !== 'standby';
  if (domain === 'lock') return s === 'unlocked';
  if (domain === 'alarm_control_panel') return s.indexOf('armed_') === 0 || s === 'triggered';
  if (domain === 'vacuum') return s === 'cleaning' || s === 'returning';
  if (domain === 'camera') return s === 'recording' || s === 'streaming';
  if (domain === 'timer') return s === 'active';
  if (domain === 'lawn_mower') return s === 'mowing' || s === 'returning';
  return false;
}

function hdpFormatLiveStateText(state, domain, attrs) {
  var s = String(state == null ? '' : state);
  var lower = s.toLowerCase();
  if (lower === 'unavailable') return '不可用';
  if (lower === 'unknown') return '未知';
  if (domain === 'climate') {
    var climateMap = { heat: '制热', cool: '制冷', heat_cool: '自动冷暖', auto: '自动', dry: '除湿', fan_only: '送风', off: '关闭' };
    return climateMap[lower] || s;
  }
  if (domain === 'cover' || domain === 'valve') {
    var coverMap = { open: '已打开', closed: '已关闭', opening: '打开中', closing: '关闭中', stopped: '已停止' };
    return coverMap[lower] || s;
  }
  if (domain === 'lock') {
    var lockMap = { locked: '已锁', unlocked: '已开锁', locking: '上锁中', unlocking: '开锁中', jammed: '卡住' };
    return lockMap[lower] || s;
  }
  if (domain === 'vacuum') {
    var vacMap = { cleaning: '清扫中', docked: '已回充', returning: '回充中', idle: '待机', paused: '已暂停', error: '错误', off: '关闭' };
    return vacMap[lower] || s;
  }
  if (domain === 'media_player') {
    var mediaMap = { playing: '正在播放', paused: '已暂停', idle: '待机', buffering: '缓冲中', on: '已开启', standby: '待机', off: '已关闭' };
    return mediaMap[lower] || s;
  }
  if (domain === 'alarm_control_panel') {
    var alarmMap = {
      disarmed: '已撤防',
      armed_home: '在家布防',
      armed_away: '离家布防',
      armed_night: '夜间布防',
      armed_vacation: '度假布防',
      armed_custom_bypass: '自定义布防',
      arming: '布防中',
      pending: '等待中',
      triggered: '报警中'
    };
    return alarmMap[lower] || s;
  }
  if (domain === 'timer') {
    var timerMap = { active: '计时中', paused: '已暂停', idle: '空闲' };
    return timerMap[lower] || s;
  }
  if (domain === 'camera') {
    var camMap = { streaming: '串流中', recording: '录制中', idle: '待机' };
    return camMap[lower] || s;
  }
  if (domain === 'person') {
    if (lower === 'home') return '在家';
    if (lower === 'not_home') return '不在家';
    return s;
  }
  if (domain === 'sensor' || domain === 'number') {
    var unit = attrs && attrs.unit_of_measurement ? String(attrs.unit_of_measurement) : '';
    var dc = attrs && attrs.device_class ? String(attrs.device_class) : '';
    if (domain === 'sensor' && (dc === 'temperature' || hdpIsTemperatureUnit(unit))) {
      var celsius = hdpNormalizeEnvironmentValue(s, { metric: 'temperature', source_unit: unit });
      if (!isNaN(celsius)) return celsius + ' °C';
    }
    return unit ? (s + ' ' + unit) : s;
  }
  return lower === 'on' ? '开启' : lower === 'off' ? '关闭' : s;
}

function hdpSetTrailingText(el, text) {
  if (!el) return;
  if (el.childNodes && el.childNodes.length) {
    var last = el.childNodes[el.childNodes.length - 1];
    if (last && last.nodeType === 3) {
      last.nodeValue = text;
      return;
    }
  }
  el.textContent = text;
}

function hdpSyncCardControlsDisabled(card, disabled) {
  if (!card || !card.querySelectorAll) return;
  var controls = card.querySelectorAll('button, input, select');
  for (var c = 0; c < controls.length; c++) {
    if (controls[c].getAttribute('data-action') === 'more-info') continue;
    controls[c].disabled = disabled;
  }
}

function hdpFormatRemainingSeconds(totalSec) {
  var sec = Math.max(0, Math.floor(totalSec));
  var h = Math.floor(sec / 3600);
  var m = Math.floor((sec % 3600) / 60);
  var s = sec % 60;
  return h + ':' + (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
}

function hdpStartLiveTimersAndClock() {
  if (window.hdpLiveClockTickerStarted) return;
  window.hdpLiveClockTickerStarted = true;
  if (typeof setInterval !== 'function') return;
  setInterval(function() {
    var timers = window.hdpQueryAll ? window.hdpQueryAll('.dc-timer[data-entity-active="true"][data-finishes-at]') : [];
    var nowMs = Date.now();
    for (var i = 0; i < timers.length; i++) {
      var finishes = timers[i].getAttribute('data-finishes-at');
      if (!finishes) continue;
      var endMs = Date.parse(finishes);
      if (isNaN(endMs)) continue;
      var rem = Math.max(0, (endMs - nowMs) / 1000);
      var chip = timers[i].querySelector && timers[i].querySelector('.dc-control-chip-value');
      if (chip) chip.textContent = hdpFormatRemainingSeconds(rem);
    }
    var clocks = window.hdpQueryAll ? window.hdpQueryAll('[data-hdp-live-clock="true"]') : [];
    if (clocks.length) {
      var d = new Date();
      var hh = (d.getHours() < 10 ? '0' : '') + d.getHours();
      var mm = (d.getMinutes() < 10 ? '0' : '') + d.getMinutes();
      var timeStr = hh + ':' + mm;
      for (var c = 0; c < clocks.length; c++) {
        if (clocks[c].textContent !== timeStr) clocks[c].textContent = timeStr;
      }
    }
  }, 1000);
}

var hdpAggregateSyncTimer = null;
function hdpScheduleAggregateSync() {
  if (hdpAggregateSyncTimer) return;
  hdpAggregateSyncTimer = setTimeout(function() {
    hdpAggregateSyncTimer = null;
    try { hdpPatchAggregateSections(); } catch(e) {}
  }, 120);
}

function hdpPatchAggregateSections() {
  var root = hdpFindDashboardRoot();
  if (!root || !root.querySelectorAll) return;
  var hass = hdpFindHass();

  // 1. Home People count
  var homeView = root.querySelector('.hdp-view[data-view="home"]');
  if (homeView) {
    var ppItems = homeView.querySelectorAll('.pp-item[data-entity]');
    if (ppItems.length) {
      var homePeople = 0;
      for (var p = 0; p < ppItems.length; p++) {
        if (ppItems[p].querySelector('.pp-state--home')) homePeople += 1;
      }
      var ppCount = homeView.querySelector('.pp-count');
      if (ppCount) ppCount.textContent = homePeople + ' 人在家';
    }
    // Welcome persistent notification count
    if (hass && hass.states) {
      var notifCount = 0;
      var activeTotal = 0;
      var updatesCount = 0;
      var autoOn = 0;
      var keys = Object.keys(hass.states);
      for (var k = 0; k < keys.length; k++) {
        var eid = keys[k];
        var st = hass.states[eid];
        if (!st) continue;
        var dom = eid.split('.')[0];
        if (dom === 'persistent_notification') notifCount += 1;
        else if (dom === 'update' && st.state === 'on') updatesCount += 1;
        else if (dom === 'automation' && st.state === 'on') autoOn += 1;
        if (hdpIsLiveStateActive(st.state, dom)) activeTotal += 1;
      }
      var notifEl = homeView.querySelector('[data-hdp-notif-badge="true"]');
      if (notifEl) {
        notifEl.textContent = notifCount + ' 条通知';
        notifEl.style.display = notifCount > 0 ? '' : 'none';
      }
      var sumActive = homeView.querySelector('.sum-item[data-info-card="active"] .sum-val');
      if (sumActive) sumActive.textContent = String(activeTotal);
      var sumUpdates = homeView.querySelector('.sum-item[data-info-card="updates"] .sum-val');
      if (sumUpdates) sumUpdates.textContent = String(updatesCount);
      var sumAuto = homeView.querySelector('.sum-item[data-info-card="automations"] .sum-val');
      if (sumAuto) sumAuto.textContent = String(autoOn);
      // Status Domain Badges
      var badges = homeView.querySelectorAll('.sd-badge[data-domain]');
      for (var b = 0; b < badges.length; b++) {
        var domKey = badges[b].getAttribute('data-domain');
        if (!domKey) continue;
        var list = hdpCollectDomainEntities(hass, domKey);
        var running = 0;
        for (var li = 0; li < list.length; li++) if (list[li].active) running += 1;
        var cnt = badges[b].querySelector('.sd-cnt');
        if (cnt) cnt.textContent = String(running);
      }
    }
  }

  // Compute live aggregate counts from hass when any lazy view/drawer is present
  // so unrendered entity cards never overwrite badges or filter counters with 0.
  var hasLazyShell = Boolean(root.querySelector('[data-hdp-lazy-area], [data-lazy-area-domain], [data-lazy-domain]'));
  var liveCounts = (hasLazyShell && window.__HDP_RUNTIME__ && typeof window.__HDP_RUNTIME__.computeLiveAggregateCounts === 'function')
    ? window.__HDP_RUNTIME__.computeLiveAggregateCounts(root)
    : null;

  // 2. Area views: active count, area-lights-off dynamic IDs, per-section active counts
  var views = root.querySelectorAll('.hdp-view[data-view]');
  for (var v = 0; v < views.length; v++) {
    var view = views[v];
    var viewId = view.getAttribute('data-view');
    if (!viewId || viewId === 'home' || viewId === 'devices' || viewId === 'settings' || viewId.indexOf('bp-') === 0) continue;
    var viewIsLazy = Boolean(view.querySelector('[data-hdp-lazy-area], [data-lazy-area-domain]'));
    var areaLive = (viewIsLazy && liveCounts && liveCounts.byArea) ? liveCounts.byArea[viewId] : null;
    if (viewIsLazy && !areaLive) continue;
    var areaActiveCount = areaLive ? areaLive.active : view.querySelectorAll('[data-entity][data-entity-active="true"]').length;
    var statPill = view.querySelector('.ah-stat--active');
    if (statPill) {
      var statText = statPill.querySelector('.ah-stat-text') || statPill;
      hdpSetTrailingText(statText, areaActiveCount + ' 运行中');
    }
    var sbBadge = root.querySelector('[data-sb-active-area="' + viewId + '"]');
    if (sbBadge) {
      sbBadge.textContent = areaActiveCount > 0 ? (areaActiveCount + ' 开') : '';
      sbBadge.setAttribute('data-active', areaActiveCount > 0 ? 'true' : 'false');
    }
    var activeLights = [];
    if (areaLive) {
      activeLights = areaLive.activeLightIds || [];
    } else {
      var lightCards = view.querySelectorAll('[data-entity^="light."][data-entity-active="true"]');
      for (var l = 0; l < lightCards.length; l++) {
        var lid = lightCards[l].getAttribute('data-entity');
        if (lid && activeLights.indexOf(lid) === -1) activeLights.push(lid);
      }
    }
    var lightsOffBtn = view.querySelector('[data-action="area-lights-off"]');
    if (lightsOffBtn) {
      lightsOffBtn.setAttribute('data-entity-ids', activeLights.join(','));
      lightsOffBtn.textContent = '关闭本区灯光 (' + activeLights.length + ')';
      lightsOffBtn.style.display = activeLights.length > 0 ? '' : 'none';
    }
    var areaSections = view.querySelectorAll('.ds-section');
    for (var s = 0; s < areaSections.length; s++) {
      var secEl = areaSections[s];
      var secDomain = secEl.getAttribute('data-lazy-area-domain') || secEl.getAttribute('data-area-domain') || '';
      var secLive = (areaLive && secDomain && areaLive.byDomain) ? areaLive.byDomain[secDomain] : null;
      if (secEl.hasAttribute('data-lazy-area-domain') && !secLive) continue;
      var secTotal = secLive ? secLive.total : secEl.querySelectorAll('.ds-grid [data-entity]').length;
      var secActive = secLive ? secLive.active : secEl.querySelectorAll('.ds-grid [data-entity][data-entity-active="true"]').length;
      var secCnt = secEl.querySelector('.ds-cnt');
      if (secCnt) secCnt.textContent = secActive > 0 ? (secActive + '/' + secTotal) : String(secTotal);
    }
  }

  // 3. Devices view: per-domain chip/section counts + segmented filter counts + re-apply active filter if needed
  var devView = root.querySelector('.hdp-view[data-view="devices"]');
  if (devView) {
    var dvIsLazy = Boolean(devView.querySelector('[data-lazy-domain]'));
    if (!dvIsLazy || liveCounts) {
      var dvSections = devView.querySelectorAll('.dv-section[id^="dv-domain-"]');
      var grandTotal = 0;
      var grandActive = 0;
      var grandUnavailable = 0;
      for (var d = 0; d < dvSections.length; d++) {
        var dvDom = dvSections[d].id.substring('dv-domain-'.length);
        var dvLive = (dvIsLazy && liveCounts && liveCounts.byDomain) ? liveCounts.byDomain[dvDom] : null;
        var dvTotal = dvLive ? dvLive.total : dvSections[d].querySelectorAll('.dv-grid [data-entity]').length;
        var dvActive = dvLive ? dvLive.active : dvSections[d].querySelectorAll('.dv-grid [data-entity][data-entity-active="true"]').length;
        var dvUnavail = dvLive ? dvLive.unavailable : dvSections[d].querySelectorAll('.dv-grid [data-entity][data-entity-unavailable="true"]').length;
        grandTotal += dvTotal;
        grandActive += dvActive;
        grandUnavailable += dvUnavail;
        var dvCnt = dvSections[d].querySelector('.dv-section-cnt');
        if (dvCnt) dvCnt.textContent = dvActive > 0 ? (dvActive + '/' + dvTotal) : String(dvTotal);
        var chipCnt = devView.querySelector('.dv-chip[data-domain="' + dvDom + '"] .dv-chip-count');
        if (chipCnt) chipCnt.textContent = dvActive > 0 ? (dvActive + '/' + dvTotal) : String(dvTotal);
      }
      var btnAll = devView.querySelector('[data-device-filter="all"]');
      if (btnAll) btnAll.textContent = '全部 (' + (dvIsLazy && liveCounts ? liveCounts.total : grandTotal) + ')';
      var btnAct = devView.querySelector('[data-device-filter="active"]');
      if (btnAct) btnAct.textContent = '运行中 (' + (dvIsLazy && liveCounts ? liveCounts.active : grandActive) + ')';
      var btnUnavail = devView.querySelector('[data-device-filter="unavailable"]');
      if (btnUnavail) btnUnavail.textContent = '不可用 (' + (dvIsLazy && liveCounts ? liveCounts.unavailable : grandUnavailable) + ')';
    }
    var activeFilter = devView.querySelector('[data-device-filter].dv-filter-btn--active');
    var mode = activeFilter ? activeFilter.getAttribute('data-device-filter') : 'all';
    if (mode && mode !== 'all' && typeof window.hdpApplyDeviceFilters === 'function') {
      window.hdpApplyDeviceFilters(devView);
    }
  }
}

function hdpPatchEntityDOM(entityId, stateObj) {
  if (!entityId || !stateObj) return;
  if (typeof window.hdpNotifyScene3DState === 'function') {
    window.hdpNotifyScene3DState(entityId, stateObj);
  }
  delete hdpOptimisticStates[entityId];
  delete hdpOptimisticTemps[entityId];
  var domain = entityId.split('.')[0];
  var rawState = String(stateObj.state == null ? '' : stateObj.state);
  var lowerState = rawState.toLowerCase();
  var available = lowerState !== 'unavailable' && lowerState !== 'unknown';
  var active = hdpIsLiveStateActive(rawState, domain);
  var attrs = stateObj.attributes || {};
  var stateText = hdpFormatLiveStateText(rawState, domain, attrs);
  var nodes = hdpFindEntityNodes(entityId);

  for (var i = 0; i < nodes.length; i++) {
    var card = nodes[i];
    if (!card || !card.classList) continue;
    var isCardRoot = card.classList.contains('dvc')
      || card.classList.contains('ec')
      || card.classList.contains('fav-item')
      || card.classList.contains('pp-item')
      || card.classList.contains('pp-chip')
      || card.classList.contains('hdp-added-entity-row');
    if (!isCardRoot) continue;

    card.setAttribute('data-entity-active', active ? 'true' : 'false');
    card.setAttribute('data-entity-unavailable', available ? 'false' : 'true');

    if (card.classList.contains('pp-item') || card.classList.contains('pp-chip')) {
      var isHome = lowerState === 'home';
      card.classList.toggle('pp-chip--home', isHome);
      var ppState = card.querySelector ? card.querySelector('.pp-state') : null;
      if (ppState) {
        ppState.classList.toggle('pp-state--home', isHome);
        ppState.classList.toggle('pp-state--away', !isHome);
        hdpSetTrailingText(ppState, stateText);
      }
      var ppStatus = card.querySelector ? card.querySelector('.pp-status') : null;
      if (ppStatus) ppStatus.textContent = stateText;
      var ppDot = card.querySelector ? card.querySelector('.pp-dot') : null;
      if (ppDot && ppDot.classList) {
        ppDot.classList.toggle('pp-dot--home', isHome);
        ppDot.classList.toggle('pp-dot--away', !isHome);
      }
      continue;
    }

    if (card.classList.contains('hdp-added-entity-row')) {
      var rowSmall = card.querySelector ? card.querySelector('small') : null;
      if (rowSmall) rowSmall.textContent = stateText;
      continue;
    }

    if (card.classList.contains('fav-item')) {
      card.classList.toggle('fav-item--active', active);
      card.classList.toggle('fav--active', active);
      if (card.getAttribute('data-action') === 'toggle') {
        card.setAttribute('aria-pressed', active ? 'true' : 'false');
      }
      var favState = card.querySelector ? card.querySelector('.fav-state') : null;
      if (favState) favState.textContent = stateText;
      continue;
    }

    if (!card.hasAttribute('data-no-toggle')) {
      card.classList.toggle('dvc--on', active);
      card.classList.toggle('ec--on', active);
      if (card.getAttribute('data-action') === 'toggle') {
        card.setAttribute('aria-pressed', active ? 'true' : 'false');
      }
      var dot = card.querySelector ? card.querySelector('.dvc-dot, .ec-dot') : null;
      if (dot && dot.classList) {
        dot.classList.toggle('dvc-dot--on', active);
        dot.classList.toggle('dvc-dot--off', !active);
        dot.classList.toggle('ec-dot--on', active);
        dot.classList.toggle('ec-dot--off', !active);
      }
      var tg = card.querySelector ? card.querySelector('.dvc-tg, .tg') : null;
      if (tg && tg.classList) {
        tg.classList.toggle('dvc-tg--on', active);
        tg.classList.toggle('dvc-tg--off', !active);
        tg.classList.toggle('tg--on', active);
        tg.classList.toggle('tg--off', !active);
      }
      var knob = card.querySelector ? card.querySelector('.dvc-tg-knob, .tg-knob') : null;
      if (knob && knob.classList) {
        knob.classList.toggle('dvc-tg-knob--off', !active);
        knob.classList.toggle('tg-knob--off', !active);
      }
      var ico = card.querySelector ? card.querySelector('.dvc-ico, .ec-ico') : null;
      if (ico && ico.classList) {
        ico.classList.toggle('dvc-ico--on', active);
        ico.classList.toggle('dvc-ico--off', !active);
        ico.classList.toggle('ec-ico--on', active);
        ico.classList.toggle('ec-ico--off', !active);
      }
      var label = card.querySelector ? card.querySelector('.dvc-state, .ec-state') : null;
      if (label) hdpSetTrailingText(label, stateText);
      var valEl = card.querySelector ? card.querySelector('.dvc-val, .ec-val') : null;
      if (valEl) valEl.textContent = stateText;
      continue;
    }

    // Domain control cards (data-no-toggle)
    if (card.classList.remove) card.classList.remove('dvc--on');
    else if (card.classList.toggle) card.classList.toggle('dvc--on', false);
    var dIco = card.querySelector ? card.querySelector('.dvc-ico') : null;
    var dDot = card.querySelector ? card.querySelector('.dvc-dot') : null;
    var dState = card.querySelector ? card.querySelector('.dvc-state') : null;
    var isValueCard = card.classList.contains('dc-value-card') || card.classList.contains('dc-button-card');
    var iconActive = isValueCard ? available : (domain === 'lock' ? (lowerState === 'unlocked' || lowerState === 'jammed') : active);
    if (dIco && dIco.classList) {
      dIco.classList.toggle('dvc-ico--on', iconActive);
      dIco.classList.toggle('dvc-ico--off', !iconActive);
    }
    if (dDot && dDot.classList) {
      dDot.classList.toggle('dvc-dot--on', iconActive);
      dDot.classList.toggle('dvc-dot--off', !iconActive);
    }
    hdpSyncCardControlsDisabled(card, !available);

    if (card.classList.contains('dc-light')) {
      var briRaw = attrs.brightness != null ? Number(attrs.brightness) : (active ? 255 : 0);
      var briPct = active && isFinite(briRaw) ? Math.max(1, Math.min(100, Math.round((briRaw / 255) * 100))) : 0;
      if (dState) hdpSetTrailingText(dState, active ? ('开启 · ' + briPct + '%') : (available ? '已关闭' : stateText));
      var lightChip = card.querySelector('.dc-control-chip-value');
      if (lightChip) lightChip.textContent = briPct + '%';
      var lightPower = card.querySelector('.dc-light-power');
      if (lightPower) {
        lightPower.classList.toggle('dc-fan-power--on', active);
        lightPower.setAttribute('aria-pressed', active ? 'true' : 'false');
        lightPower.textContent = active ? '关闭灯光' : '开启灯光';
      }
      var lightBri = card.querySelector('.dc-light-brightness');
      if (lightBri && !hdpIsElementFocused(lightBri)) lightBri.value = String(briPct);
      var lightCt = card.querySelector('.dc-light-ct');
      if (attrs.color_temp_kelvin != null) {
        var kelvin = Math.round(Number(attrs.color_temp_kelvin));
        if (lightCt && !hdpIsElementFocused(lightCt)) lightCt.value = String(kelvin);
        var lightCtVal = card.querySelector('.dc-light-ct-val');
        if (lightCtVal && isFinite(kelvin)) lightCtVal.textContent = kelvin + 'K';
      }
      if (Array.isArray(attrs.rgb_color) && attrs.rgb_color.length === 3) {
        var swatches = card.querySelectorAll('.dc-light-swatch');
        for (var sw = 0; sw < swatches.length; sw++) {
          var parts = String(swatches[sw].getAttribute('data-rgb') || '').split(',').map(Number);
          var match = parts.length === 3
            && Math.abs(Number(attrs.rgb_color[0]) - parts[0]) <= 20
            && Math.abs(Number(attrs.rgb_color[1]) - parts[1]) <= 20
            && Math.abs(Number(attrs.rgb_color[2]) - parts[2]) <= 20;
          swatches[sw].classList.toggle('dc-light-swatch--active', match);
        }
      }
      var lightEffect = card.querySelector('.dc-light-effect');
      if (lightEffect && typeof attrs.effect === 'string' && !hdpIsElementFocused(lightEffect)) {
        lightEffect.value = attrs.effect;
      }
    } else if (card.classList.contains('dc-climate')) {
      if (dState) hdpSetTrailingText(dState, stateText);
      var targetVal = card.querySelector('.dc-climate-target-val');
      if (targetVal && attrs.temperature != null) {
        var normT = hdpNormalizeEnvironmentValue(attrs.temperature, { source_unit: attrs.temperature_unit || '°C', metric: 'temperature' });
        if (!isNaN(normT)) targetVal.textContent = (Math.round(normT * 10) / 10) + '°C';
      }
      var curChip = card.querySelector('.dc-control-chip-value');
      if (curChip && attrs.current_temperature != null) {
        var normCur = hdpNormalizeEnvironmentValue(attrs.current_temperature, { source_unit: attrs.temperature_unit || '°C', metric: 'temperature' });
        if (!isNaN(normCur)) curChip.textContent = (Math.round(normCur * 10) / 10) + '°C';
      }
      var modeBtns = card.querySelectorAll('.dc-climate-mode');
      for (var cm = 0; cm < modeBtns.length; cm++) {
        var cmActive = modeBtns[cm].getAttribute('data-mode') === rawState;
        modeBtns[cm].classList.toggle('dc-climate-mode--active', cmActive);
        modeBtns[cm].setAttribute('aria-pressed', cmActive ? 'true' : 'false');
      }
      var fanBtns = card.querySelectorAll('.dc-climate-fan-btn');
      for (var cf = 0; cf < fanBtns.length; cf++) {
        var cfActive = fanBtns[cf].getAttribute('data-fan-mode') === attrs.fan_mode;
        fanBtns[cf].classList.toggle('dc-climate-fan-btn--active', cfActive);
        fanBtns[cf].setAttribute('aria-pressed', cfActive ? 'true' : 'false');
      }
    } else if (card.classList.contains('dc-fan')) {
      var fanPct = attrs.percentage != null ? Math.max(0, Math.min(100, Math.round(Number(attrs.percentage)))) : (active ? 100 : 0);
      if (dState) hdpSetTrailingText(dState, active ? '运行中' : (available ? '已关闭' : stateText));
      var fanPower = card.querySelector('.dc-fan-power');
      if (fanPower) {
        fanPower.classList.toggle('dc-fan-power--on', active);
        fanPower.setAttribute('aria-pressed', active ? 'true' : 'false');
        fanPower.textContent = active ? '关闭风扇' : '开启风扇';
      }
      var fanSlider = card.querySelector('.dc-fan-slider');
      if (fanSlider && !hdpIsElementFocused(fanSlider)) fanSlider.value = String(fanPct);
      var fanChip = card.querySelector('.dc-control-chip-value');
      if (fanChip) fanChip.textContent = fanPct + '%';
      var presets = card.querySelectorAll('.dc-fan-preset');
      for (var fp = 0; fp < presets.length; fp++) {
        var fpActive = presets[fp].getAttribute('data-preset') === attrs.preset_mode;
        presets[fp].classList.toggle('dc-fan-preset--active', fpActive);
        presets[fp].setAttribute('aria-pressed', fpActive ? 'true' : 'false');
      }
    } else if (card.classList.contains('dc-cover')) {
      var pos = attrs.current_position != null ? Number(attrs.current_position) : (attrs.current_tilt_position != null ? Number(attrs.current_tilt_position) : null);
      var hasPos = pos !== null && isFinite(pos);
      var closure = hasPos ? (100 - Math.max(0, Math.min(100, Math.round(pos)))) : (active ? 0 : 100);
      if (dState) hdpSetTrailingText(dState, hasPos ? ('闭合 ' + closure + '%') : stateText);
      var coverChip = card.querySelector('.dc-control-chip-value');
      if (coverChip) coverChip.textContent = hasPos ? (closure + '%') : '--';
      var coverChipLbl = card.querySelector('.dc-control-chip-label');
      if (coverChipLbl) coverChipLbl.textContent = stateText;
      var coverSecLbl = card.querySelector('.dc-control-section-label span:last-child');
      if (coverSecLbl) coverSecLbl.textContent = stateText;
      var coverSlider = card.querySelector('.dc-cover-slider');
      if (coverSlider && !hdpIsElementFocused(coverSlider)) coverSlider.value = String(closure);
      var curtain = card.querySelector('.dc-cover-curtain');
      if (curtain) curtain.style.width = closure + '%';
      var fill = card.querySelector('.dc-cover-bar-fill');
      if (fill) fill.style.width = closure + '%';
      var pctText = card.querySelector('.dc-cover-percent');
      if (pctText) pctText.textContent = closure + '%';
    } else if (card.classList.contains('dc-humidifier')) {
      var targetHum = attrs.humidity != null ? Math.round(Number(attrs.humidity)) : null;
      var curHum = attrs.current_humidity != null && isFinite(Number(attrs.current_humidity)) ? Math.round(Number(attrs.current_humidity)) : null;
      var humText = (active ? '运行中' : (available ? '已关闭' : stateText)) + (curHum !== null ? (' · 当前 ' + curHum + '%') : '');
      if (dState) hdpSetTrailingText(dState, humText);
      var humPower = card.querySelector('.dc-humidifier-power');
      if (humPower) {
        humPower.classList.toggle('dc-fan-power--on', active);
        humPower.setAttribute('aria-pressed', active ? 'true' : 'false');
        humPower.textContent = active ? '关闭加湿' : '开启加湿';
      }
      var humSlider = card.querySelector('.dc-humidifier-slider');
      if (humSlider && targetHum !== null && !hdpIsElementFocused(humSlider)) humSlider.value = String(targetHum);
      var humChip = card.querySelector('.dc-control-chip-value');
      if (humChip && targetHum !== null) humChip.textContent = targetHum + '%';
      var humModes = card.querySelectorAll('.dc-humidifier-mode');
      for (var hm = 0; hm < humModes.length; hm++) {
        var hmActive = humModes[hm].getAttribute('data-mode') === attrs.mode;
        humModes[hm].classList.toggle('dc-fan-preset--active', hmActive);
        humModes[hm].setAttribute('aria-pressed', hmActive ? 'true' : 'false');
      }
    } else if (card.classList.contains('dc-water-heater')) {
      if (dState) hdpSetTrailingText(dState, stateText);
      var whTarget = card.querySelector('.dc-water-heater-target-val');
      if (whTarget && attrs.temperature != null) whTarget.textContent = attrs.temperature + '°C';
      var whCurChip = card.querySelector('.dc-control-chip-value');
      if (whCurChip && attrs.current_temperature != null && isFinite(Number(attrs.current_temperature))) {
        whCurChip.textContent = Math.round(Number(attrs.current_temperature)) + '°C';
      }
      var whModes = card.querySelectorAll('.dc-water-heater-mode');
      for (var wm = 0; wm < whModes.length; wm++) {
        var wmActive = whModes[wm].getAttribute('data-mode') === rawState;
        whModes[wm].classList.toggle('dc-climate-mode--active', wmActive);
        whModes[wm].setAttribute('aria-pressed', wmActive ? 'true' : 'false');
      }
    } else if (card.classList.contains('dc-valve')) {
      var vPos = attrs.current_position != null ? Math.max(0, Math.min(100, Math.round(Number(attrs.current_position)))) : null;
      if (dState) hdpSetTrailingText(dState, vPos !== null ? ('开度 ' + vPos + '%') : stateText);
      var vSlider = card.querySelector('.dc-valve-slider');
      if (vSlider && vPos !== null && !hdpIsElementFocused(vSlider)) vSlider.value = String(vPos);
      var vChip = card.querySelector('.dc-control-chip-value');
      if (vChip && vPos !== null) vChip.textContent = vPos + '%';
      var vChipLbl = card.querySelector('.dc-control-chip-label');
      if (vChipLbl) vChipLbl.textContent = stateText;
      var vSecLbl = card.querySelector('.dc-control-section-label span:last-child');
      if (vSecLbl && vPos !== null) vSecLbl.textContent = vPos + '%';
    } else if (card.classList.contains('dc-alarm')) {
      if (dState) hdpSetTrailingText(dState, stateText);
      var alarmChip = card.querySelector('.dc-control-chip-value');
      if (alarmChip) alarmChip.textContent = stateText;
      var alarmActionMap = {
        'alarm-arm-home': 'armed_home',
        'alarm-arm-away': 'armed_away',
        'alarm-arm-night': 'armed_night',
        'alarm-disarm': 'disarmed'
      };
      var alarmBtns = card.querySelectorAll('[data-action^="alarm-"]');
      for (var ab = 0; ab < alarmBtns.length; ab++) {
        var expected = alarmActionMap[alarmBtns[ab].getAttribute('data-action')];
        var abActive = expected === lowerState;
        alarmBtns[ab].classList.toggle('dc-climate-mode--active', abActive);
        alarmBtns[ab].setAttribute('aria-pressed', abActive ? 'true' : 'false');
      }
    } else if (card.classList.contains('dc-timer')) {
      if (dState) hdpSetTrailingText(dState, stateText);
      card.setAttribute('data-finishes-at', typeof attrs.finishes_at === 'string' ? attrs.finishes_at : '');
      var timerChip = card.querySelector('.dc-control-chip-value');
      if (timerChip) timerChip.textContent = String(attrs.remaining || attrs.duration || '--');
    } else if (card.classList.contains('dc-camera')) {
      if (dState) hdpSetTrailingText(dState, stateText + ' · 点击查看实况');
      var camBadge = card.querySelector('.dc-camera-badge');
      if (camBadge) camBadge.textContent = stateText;
      var camImg = card.querySelector('.dc-camera-img');
      if (camImg && typeof attrs.entity_picture === 'string' && attrs.entity_picture) {
        camImg.setAttribute('data-camera-src', attrs.entity_picture);
        camImg.src = attrs.entity_picture;
      }
    } else if (card.classList.contains('dc-media')) {
      var mTitle = attrs.media_title || '';
      var mArtist = attrs.media_artist || '';
      if (dState) dState.textContent = (active && mTitle) ? ((mArtist ? mArtist + ' - ' : '') + mTitle) : stateText;
      var volPct = attrs.volume_level != null ? Math.max(0, Math.min(100, Math.round(Number(attrs.volume_level) * 100))) : 0;
      var volWrap = card.querySelector('.dc-media-volume');
      var ctrlWrap = card.querySelector('.dc-media-controls');
      var powerBtn = card.querySelector('[data-action="media-power"]');
      if (active) {
        if (powerBtn && powerBtn.parentNode) powerBtn.parentNode.style.display = 'none';
        if (!volWrap && document.createElement) {
          var tmp = document.createElement('div');
          tmp.innerHTML = '<div class="dc-media-volume"><div class="dc-media-vol-icon">🔊</div>'
            + '<input type="range" class="dc-media-vol-slider" min="0" max="100" value="' + volPct + '" data-entity="' + hdpEscapeText(entityId) + '" data-hdp-action="media-volume" aria-label="调整音量" />'
            + '<span class="dc-media-vol-val">' + volPct + '%</span></div>'
            + '<div class="dc-media-controls">'
            + '<button type="button" class="dc-media-btn" data-entity="' + hdpEscapeText(entityId) + '" data-action="media-previous" aria-label="上一曲"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/></svg></button>'
            + '<button type="button" class="dc-media-btn dc-media-btn--play" data-entity="' + hdpEscapeText(entityId) + '" data-action="media-play-pause" aria-label="播放"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></button>'
            + '<button type="button" class="dc-media-btn" data-entity="' + hdpEscapeText(entityId) + '" data-action="media-next" aria-label="下一曲"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 6h2v12h-2zm-9.5 6l8.5-6v12z"/></svg></button>'
            + '</div>';
          while (tmp.firstChild) card.appendChild(tmp.firstChild);
          volWrap = card.querySelector('.dc-media-volume');
          ctrlWrap = card.querySelector('.dc-media-controls');
        }
        if (volWrap) volWrap.style.display = '';
        if (ctrlWrap) ctrlWrap.style.display = '';
      } else {
        if (volWrap) volWrap.style.display = 'none';
        if (ctrlWrap) ctrlWrap.style.display = 'none';
        if (powerBtn && powerBtn.parentNode) powerBtn.parentNode.style.display = available ? '' : 'none';
      }
      var playBtn = card.querySelector('.dc-media-btn--play');
      if (playBtn) {
        var isPlaying = lowerState === 'playing';
        playBtn.setAttribute('aria-label', isPlaying ? '暂停' : '播放');
        playBtn.innerHTML = isPlaying
          ? '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>'
          : '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
      }
      if (attrs.volume_level != null) {
        var volSlider = card.querySelector('.dc-media-vol-slider');
        if (volSlider && !hdpIsElementFocused(volSlider)) volSlider.value = String(volPct);
        var volVal = card.querySelector('.dc-media-vol-val');
        if (volVal) volVal.textContent = volPct + '%';
      }
    } else if (card.classList.contains('dc-button-card')) {
      if (dState) dState.textContent = available ? '按下执行操作' : stateText;
    } else if (card.classList.contains('dc-datetime')) {
      var dtInput = card.querySelector('.dc-datetime-input');
      if (dtInput) {
        var hasD = dtInput.getAttribute('data-has-date') === 'true';
        var hasT = dtInput.getAttribute('data-has-time') === 'true';
        if (dState) dState.textContent = available ? (hasD && hasT ? '日期与时间' : (hasD ? '日期' : '时间')) : stateText;
        if (available && !hdpIsElementFocused(dtInput)) {
          var normDt = rawState.replace(' ', 'T');
          var dPart = /^\\d{4}-\\d{2}-\\d{2}/.test(normDt) ? normDt.slice(0, 10) : '';
          var tMatch = normDt.match(/(?:^|[T\\s])(\\d{2}:\\d{2})/);
          var tPart = tMatch ? tMatch[1] : '';
          dtInput.value = hasD && hasT ? (dPart && tPart ? dPart + 'T' + tPart : '') : (hasD ? dPart : tPart);
        }
      }
    } else if (card.classList.contains('dc-number')) {
      if (dState) dState.textContent = available ? '数值控制' : stateText;
      var nUnit = attrs.unit_of_measurement || '';
      var nRange = card.querySelector('.dc-number-range');
      if (nRange && !hdpIsElementFocused(nRange)) nRange.value = rawState;
      var nChip = card.querySelector('.dc-control-chip-value');
      if (nChip) nChip.textContent = rawState + (nUnit ? ' ' + nUnit : '');
    } else if (card.classList.contains('dc-select')) {
      if (dState) dState.textContent = available ? '选项控制' : stateText;
      var sel = card.querySelector('.dc-select-control');
      if (sel && !hdpIsElementFocused(sel)) sel.value = rawState;
      var selChip = card.querySelector('.dc-control-chip-value');
      if (selChip) selChip.textContent = rawState;
    } else if (card.classList.contains('dc-text')) {
      if (dState) dState.textContent = available ? '文本输入' : stateText;
      var txt = card.querySelector('.dc-text-input');
      if (txt && !hdpIsElementFocused(txt)) txt.value = rawState;
    } else if (card.classList.contains('dc-counter')) {
      var cntVal = card.querySelector('.dc-counter-value');
      if (cntVal) cntVal.textContent = rawState;
      var cNum = parseFloat(rawState);
      var cMin = parseFloat(attrs.minimum != null ? attrs.minimum : attrs.min);
      var cMax = parseFloat(attrs.maximum != null ? attrs.maximum : attrs.max);
      var decBtn = card.querySelector('[data-action="counter-change"][data-delta="-1"]');
      var incBtn = card.querySelector('[data-action="counter-change"][data-delta="1"]');
      if (decBtn) decBtn.disabled = !available || (!isNaN(cMin) && !isNaN(cNum) && cNum <= cMin);
      if (incBtn) incBtn.disabled = !available || (!isNaN(cMax) && !isNaN(cNum) && cNum >= cMax);
    } else if (domain === 'lock') {
      if (dState) hdpSetTrailingText(dState, stateText);
      var lockBtn = card.querySelector('.dc-lock-btn');
      if (lockBtn) {
        var locked = lowerState === 'locked';
        lockBtn.disabled = !available;
        lockBtn.setAttribute('data-action', locked ? 'lock-unlock' : 'lock-lock');
        lockBtn.classList.toggle('dc-lock-btn--locked', !iconActive);
        lockBtn.classList.toggle('dc-lock-btn--unlocked', iconActive);
        hdpSetTrailingText(lockBtn, !available ? '不可用' : (locked ? '解锁' : '上锁'));
      }
    } else if (dState) {
      hdpSetTrailingText(dState, stateText);
    }
  }
  hdpScheduleAggregateSync();
}

var hdpLiveSyncRetryCount = 0;
function hdpInitLiveStateSync() {
  hdpStartLiveTimersAndClock();
  if (window.hdpLiveStateSyncInitialized) return;
  var conn = hdpFindHassConnection();
  if (!conn || typeof conn.subscribeEvents !== 'function') {
    if (hdpLiveSyncRetryCount < 10 && typeof setTimeout === 'function') {
      hdpLiveSyncRetryCount += 1;
      setTimeout(hdpInitLiveStateSync, Math.min(3000, 300 * hdpLiveSyncRetryCount));
    }
    return;
  }
  window.hdpLiveStateSyncInitialized = true;
  hdpLiveSyncRetryCount = 0;
  try {
    var sub = conn.subscribeEvents(function(event) {
      var data = event && event.data;
      if (!data || !data.entity_id || !data.new_state) return;
      hdpPatchEntityDOM(data.entity_id, data.new_state);
      if (typeof window.hdpSyncNativeBlueprintCardsHass === 'function') {
        var liveHass = hdpFindHass();
        if (liveHass) window.hdpSyncNativeBlueprintCardsHass(liveHass);
      }
    }, 'state_changed');
    if (sub && typeof sub.then === 'function') {
      sub.then(function(unsub) {
        window.hdpUnsubscribeStateChanged = unsub;
      }).catch(function() {
        window.hdpLiveStateSyncInitialized = false;
      });
    } else if (typeof sub === 'function') {
      window.hdpUnsubscribeStateChanged = sub;
    }
  } catch(e) {
    window.hdpLiveStateSyncInitialized = false;
  }
}
window.hdpPatchEntityDOM = hdpPatchEntityDOM;
window.hdpPatchAggregateSections = hdpPatchAggregateSections;
window.hdpInitLiveStateSync = hdpInitLiveStateSync;
`;
}

/**
 * Generate client-side JS for Lovelace config read/write.
 * Depends on hdpFindHassConnection() being defined first.
 */
export function generateLovelaceConfigJS(): string {
  return `
function hdpFindLovelacePanel() {
  var ha = document.querySelector('home-assistant');
  if (ha && ha.shadowRoot) {
    var panel = ha.shadowRoot.querySelector('ha-panel-lovelace');
    if (panel) return panel;
  }
  var els = document.querySelectorAll('*');
  for (var i = 0; i < els.length; i++) {
    if (els[i].tagName && String(els[i].tagName).toLowerCase() === 'ha-panel-lovelace') return els[i];
    if (els[i].shadowRoot) {
      var nested = els[i].shadowRoot.querySelector && els[i].shadowRoot.querySelector('ha-panel-lovelace');
      if (nested) return nested;
    }
  }
  return null;
}

function hdpNormalizeLovelaceUrlPath(value) {
  if (typeof value !== 'string') return undefined;
  var cleaned = value.replace(/^\\/+|\\/+$/g, '');
  if (!cleaned || cleaned === 'lovelace') return undefined;
  return cleaned;
}

function hdpGetCurrentUrlPath() {
  var panel = hdpFindLovelacePanel();
  var panelPath = hdpNormalizeLovelaceUrlPath(
    panel && (panel.urlPath || panel.url_path || (panel.lovelace && panel.lovelace.urlPath) || (panel.lovelace && panel.lovelace.url_path))
  );
  if (panelPath) return panelPath;

  var path = window.location.pathname.replace(/^\\/+|\\/+$/g, '');
  var parts = path.split('/').filter(Boolean);
  if (!parts.length) return undefined;

  var dashboardPath = parts[0];
  if (dashboardPath === 'lovelace') return undefined;
  return hdpNormalizeLovelaceUrlPath(dashboardPath);
}

function hdpLovelaceMessage(type, urlPath, extra) {
  var msg = Object.assign({ type: type }, extra || {});
  if (urlPath) msg.url_path = urlPath;
  return msg;
}

function hdpLoadHDPConfig() {
  return new Promise(function(resolve) {
    // Try localStorage first (fast, works offline)
    try {
      var cached = localStorage.getItem('hdp_config');
      if (cached) {
        resolve(JSON.parse(cached));
        return;
      }
    } catch(e) {}
    resolve(null);
  });
}

function hdpSaveHDPConfig(data, pendingSync) {
  try {
    var existing = {};
    try {
      var cached = localStorage.getItem('hdp_config');
      if (cached) existing = JSON.parse(cached);
    } catch(e) {}
    var merged = typeof hdpDeepMerge === 'function'
      ? hdpDeepMerge(existing, data)
      : Object.assign({}, existing, data);
    if (data && data.cards && typeof data.cards === 'object' && 'slots' in data.cards) {
      merged.cards = Object.assign({}, merged.cards || {}, {
        slots: Object.assign({}, data.cards.slots || {})
      });
    }
    localStorage.setItem('hdp_config', JSON.stringify(merged));
    localStorage.setItem('hdp_config_pending_sync', pendingSync ? 'true' : 'false');
    localStorage.setItem('hdp_config_local_override_at', String(Date.now()));
    hdpUpdatePendingSyncBanner(!!pendingSync);
    return Promise.resolve(merged);
  } catch(e) {
    console.error('[HDP] Failed to save config:', e);
    return Promise.reject(e);
  }
}

var hdpLovelaceSaveChain = Promise.resolve();

function hdpSaveToLovelace(hdpConfig) {
  var runSave = function() {
    var conn = hdpFindHassConnection();
    if (!conn) {
      console.warn('[HDP] No HA connection, config saved to localStorage only');
      return hdpSaveHDPConfig(hdpConfig, true).then(function() {
        throw new Error('No Home Assistant connection');
      });
    }
    var urlPath = hdpGetCurrentUrlPath();
    return conn.sendMessagePromise(hdpLovelaceMessage('lovelace/config', urlPath, {
      force: false
    })).then(function(lovelaceConfig) {
      var strategy = lovelaceConfig.strategy || {};
      strategy.hdp_config = hdpConfig;
      return conn.sendMessagePromise(hdpLovelaceMessage('lovelace/config/save', urlPath, {
        config: Object.assign({}, lovelaceConfig, { strategy: strategy })
      }));
    }).then(function() {
      return hdpSaveHDPConfig(hdpConfig, false);
    }).catch(function(err) {
      console.error('[HDP] Lovelace save failed:', err);
      return hdpSaveHDPConfig(hdpConfig, true).then(function() {
        throw err;
      });
    });
  };
  var next = hdpLovelaceSaveChain.then(runSave, runSave);
  hdpLovelaceSaveChain = next.catch(function() {});
  return next;
}

function hdpUpdatePendingSyncBanner(pending) {
  if (typeof document === 'undefined' || !document.getElementById) return;
  var existing = document.getElementById('hdp-pending-sync-banner');
  if (!pending) {
    if (existing && existing.remove) existing.remove();
    return;
  }
  if (existing) return;
  if (!document.createElement || !document.body) return;
  var banner = document.createElement('div');
  banner.id = 'hdp-pending-sync-banner';
  banner.setAttribute('role', 'status');
  banner.style.cssText = 'position:fixed;bottom:76px;right:16px;z-index:999998;display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:12px;background:var(--hdp-modal-bg,var(--hdp-card-bg,#1e293b));color:var(--hdp-text,#f8fafc);border:1px solid var(--hdp-warning,#f59e0b);box-shadow:0 8px 28px rgba(0,0,0,0.22);font-size:13px;font-weight:600;max-width:min(420px,calc(100vw - 32px));';
  banner.innerHTML = '<span>本地更改尚未同步到 Home Assistant</span>' +
    '<button type="button" data-hdp-sync-action="retry" style="appearance:none;border:0;border-radius:8px;padding:6px 10px;background:var(--hdp-primary,#4f6ef7);color:#fff;font:inherit;font-size:12px;font-weight:700;cursor:pointer;">立即重试</button>' +
    '<button type="button" data-hdp-sync-action="dismiss" aria-label="关闭同步提示" style="appearance:none;border:0;background:transparent;color:inherit;font-size:16px;cursor:pointer;padding:2px 6px;">×</button>';
  if (banner.addEventListener) {
    banner.addEventListener('click', function(e) {
      var btn = e && e.target && e.target.closest ? e.target.closest('[data-hdp-sync-action]') : null;
      if (!btn) return;
      var act = btn.getAttribute('data-hdp-sync-action');
      if (act === 'retry') hdpRetryPendingSync();
      else if (act === 'dismiss' && banner.remove) banner.remove();
    });
  }
  document.body.appendChild(banner);
}

function hdpRetryPendingSync(silent) {
  try {
    if (localStorage.getItem('hdp_config_pending_sync') !== 'true') {
      hdpUpdatePendingSyncBanner(false);
      return Promise.resolve(false);
    }
    var raw = localStorage.getItem('hdp_config');
    if (!raw) {
      localStorage.setItem('hdp_config_pending_sync', 'false');
      hdpUpdatePendingSyncBanner(false);
      return Promise.resolve(false);
    }
    var parsed = JSON.parse(raw);
    return hdpSaveToLovelace(parsed).then(function() {
      if (!silent && typeof hdpShowToast === 'function') hdpShowToast('配置已同步到 Home Assistant', 'success');
      return true;
    }).catch(function() {
      hdpUpdatePendingSyncBanner(true);
      if (!silent && typeof hdpShowToast === 'function') hdpShowToast('同步失败，稍后将自动重试', 'error');
      return false;
    });
  } catch(e) {
    return Promise.resolve(false);
  }
}

function hdpInitPendingSyncRecovery() {
  if (window.hdpPendingSyncRecoveryInitialized) return;
  window.hdpPendingSyncRecoveryInitialized = true;
  try {
    if (typeof localStorage !== 'undefined' && localStorage.getItem('hdp_config_pending_sync') === 'true') {
      hdpRetryPendingSync(true);
    }
  } catch(e) {}
  if (window.addEventListener) {
    window.addEventListener('online', function() {
      hdpRetryPendingSync(true);
    });
  }
}
window.hdpRetryPendingSync = hdpRetryPendingSync;
window.hdpInitPendingSyncRecovery = hdpInitPendingSyncRecovery;
hdpInitPendingSyncRecovery();
`;
}

/**
 * Generate the complete client-side service script.
 * Includes connection discovery + config CRUD.
 */
export function generateServiceScript(): string {
  return generateConnectionDiscoveryJS() + generateLovelaceConfigJS();
}
