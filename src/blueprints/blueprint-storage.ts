/**
 * Blueprint Storage — Client-Side JS Generators
 *
 * Generates <script> functions for managing blueprint pages at runtime:
 *   - hdpBlueprintLoad() — load blueprint instances from localStorage
 *   - hdpBlueprintSave(pages) — save updated blueprint list
 *   - hdpBlueprintAdd(page) — add a new blueprint instance
 *   - hdpBlueprintRemove(id) — remove a blueprint by ID
 *   - hdpBlueprintUpdateInputs(id, inputs) — update input values
 *   - hdpBlueprintImportURL(url) — fetch YAML from URL and parse
 *   - hdpBlueprintImportYAML(yaml) — parse pasted YAML
 *
 * These functions are embedded in the layout card's <script> block.
 */

/**
 * Generate all blueprint client-side JS functions.
 */
export function generateBlueprintJS(): string {
  return `
// ─── Blueprint Storage ───────────────────────────────────────────────────

(function() {
  var BP_KEY = 'hdp_blueprints';

  function hdpNormalizeBlueprintPages(pages) {
    if (!Array.isArray(pages)) return [];
    var seen = {};
    var normalized = [];
    for (var i = 0; i < pages.length; i++) {
      var page = pages[i];
      if (!page || typeof page !== 'object') continue;
      if (typeof page.id !== 'string' || typeof page.name !== 'string' || typeof page.blueprint_yaml !== 'string') continue;
      if (seen[page.id]) {
        for (var j = 0; j < normalized.length; j++) {
          if (normalized[j].id === page.id) normalized[j] = page;
        }
      } else {
        seen[page.id] = true;
        normalized.push(page);
      }
      page.icon = typeof page.icon === 'string' && page.icon ? page.icon : 'mdi:puzzle';
      page.inputs = page.inputs && typeof page.inputs === 'object' && !Array.isArray(page.inputs) ? page.inputs : {};
      page.card = page.card && typeof page.card === 'object' ? page.card : {};
    }
    return normalized;
  }

  // Load all blueprint instances (prefer local cache, fall back to Lovelace-synced config)
  var hdpBlueprintLoad = window.hdpBlueprintLoad = function() {
    try {
      var raw = localStorage.getItem(BP_KEY);
      if (raw) return hdpNormalizeBlueprintPages(JSON.parse(raw));
    } catch(e) {}
    try {
      var hasLocalCfg = false;
      try { hasLocalCfg = Boolean(localStorage.getItem('hdp_config')); } catch(err) {}
      var cfg = typeof hdpLoadConfig === 'function' ? hdpLoadConfig() : null;
      var cfgPages = cfg && cfg.blueprints && Array.isArray(cfg.blueprints.pages) ? cfg.blueprints.pages : null;
      if (cfgPages && (hasLocalCfg || cfgPages.length > 0)) {
        return hdpNormalizeBlueprintPages(cfgPages);
      }
      if (window.hdpInitialSettingsConfig && window.hdpInitialSettingsConfig.blueprints && Array.isArray(window.hdpInitialSettingsConfig.blueprints.pages)) {
        return hdpNormalizeBlueprintPages(window.hdpInitialSettingsConfig.blueprints.pages);
      }
      if (cfgPages) {
        return hdpNormalizeBlueprintPages(cfgPages);
      }
    } catch(e) {}
    return [];
  };

  // Save blueprint list
  var hdpBlueprintSave = window.hdpBlueprintSave = function(pages) {
    pages = hdpNormalizeBlueprintPages(pages);
    try {
      localStorage.setItem(BP_KEY, JSON.stringify(pages));
    } catch(e) {
      console.error('[HDP Blueprint] Save failed:', e);
    }
    // Persist into hdp_config so strategies can read it on next generate()
    var savedCfgForSync = null;
    if (typeof hdpSaveConfig === 'function') {
      var hasLocalCfg = false;
      try { hasLocalCfg = Boolean(localStorage.getItem('hdp_config')); } catch(err) {}
      var existingCfg = typeof hdpLoadConfig === 'function' ? hdpLoadConfig() : null;
      var seedCfg = (!hasLocalCfg && window.hdpInitialSettingsConfig && typeof window.hdpInitialSettingsConfig === 'object')
        ? window.hdpInitialSettingsConfig
        : null;
      var existingCfgReps = existingCfg && existingCfg.blueprints && existingCfg.blueprints.replacements && typeof existingCfg.blueprints.replacements === 'object'
        ? existingCfg.blueprints.replacements
        : null;
      var seedCfgReps = seedCfg && seedCfg.blueprints && seedCfg.blueprints.replacements && typeof seedCfg.blueprints.replacements === 'object'
        ? seedCfg.blueprints.replacements
        : null;
      var existingReplacements = (existingCfgReps && (hasLocalCfg || Object.keys(existingCfgReps).length > 0))
        ? existingCfgReps
        : (seedCfgReps || existingCfgReps || {});
      var payload = seedCfg
        ? Object.assign({}, JSON.parse(JSON.stringify(seedCfg)), { blueprints: { pages: pages, replacements: existingReplacements } })
        : { blueprints: { pages: pages, replacements: existingReplacements } };
      savedCfgForSync = hdpSaveConfig(payload);
    }
    var savePromise = Promise.resolve(pages);
    // Sync to HA Lovelace config (survives cache clear, cross-device)
    if (typeof hdpSaveToLovelace === 'function') {
      var hdpCfg = savedCfgForSync || ((typeof hdpLoadConfig === 'function') ? hdpLoadConfig() : null);
      if (hdpCfg) {
        savePromise = hdpSaveToLovelace(hdpCfg).then(function() {
          return pages;
        });
      }
    }
    window.hdpLastBlueprintSave = savePromise.catch(function(err) {
      console.warn('[HDP Blueprint] Lovelace sync failed, saved locally only', err);
      return pages;
    });
    return window.hdpLastBlueprintSave;
  };

  // Add a new blueprint instance
  var hdpBlueprintAdd = window.hdpBlueprintAdd = function(page) {
    var pages = hdpBlueprintLoad();
    pages = pages.filter(function(p) { return p.id !== page.id; });
    pages.push(page);
    return hdpBlueprintSave(pages);
  };

  // Remove a blueprint by ID
  window.hdpBlueprintRemove = function(id) {
    var pages = hdpBlueprintLoad();
    pages = pages.filter(function(p) { return p.id !== id; });
    return hdpBlueprintSave(pages);
  };

  // Update input values for a blueprint
  window.hdpBlueprintUpdateInputs = function(id, inputs) {
    var pages = hdpBlueprintLoad();
    for (var i = 0; i < pages.length; i++) {
      if (pages[i].id === id) {
        pages[i].inputs = Object.assign(pages[i].inputs || {}, inputs);
        // Re-resolve card config
        pages[i].card = hdpBlueprintResolveCard(pages[i]);
        break;
      }
    }
    return hdpBlueprintSave(pages);
  };

  function hdpReplacePlaceholdersDeep(value, inputs) {
    if (typeof value === 'string') {
      var out = value;
      for (var key in inputs) {
        if (Object.prototype.hasOwnProperty.call(inputs, key)) {
          out = out.split('$' + key + '$').join(String(inputs[key]));
        }
      }
      return out;
    }
    if (Array.isArray(value)) {
      return value.map(function(item) { return hdpReplacePlaceholdersDeep(item, inputs); });
    }
    if (value && typeof value === 'object') {
      var next = {};
      for (var prop in value) {
        if (Object.prototype.hasOwnProperty.call(value, prop)) {
          next[prop] = hdpReplacePlaceholdersDeep(value[prop], inputs);
        }
      }
      return next;
    }
    return value;
  }

  // Resolve placeholders in a card template
  var hdpBlueprintResolveCard = window.hdpBlueprintResolveCard = function(page) {
    try {
      var meta = hdpBlueprintParseMeta(page.blueprint_yaml);
      return hdpReplacePlaceholdersDeep(meta.card || {}, page.inputs || {});
    } catch(e) {
      console.error('[HDP Blueprint] Resolve failed:', e);
      return {};
    }
  };

  // Parse meta from YAML (simplified client-side parser)
  var hdpBlueprintParseMeta = window.hdpBlueprintParseMeta = function(yaml) {
    var result = {
      name: '',
      description: '',
      version: '1.0.0',
      inputs: {},
      card: {}
    };

    var lines = String(yaml || '').replace(/\\r\\n?/g, '\\n').split('\\n');
    var section = '';
    var inputsIndent = -1;
    var inputKeyIndent = -1;
    var currentInput = '';
    var cardLines = [];
    var cardBlockIndent = -1;

    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      var trimmed = line.trim();
      var lineIndent = line.length - line.replace(/^\\s+/, '').length;

      if (trimmed === '' || trimmed.indexOf('#') === 0) {
        if (section === 'card') cardLines.push(line);
        continue;
      }

      if (section === 'card') {
        if (cardBlockIndent !== -1) {
          if (lineIndent > cardBlockIndent) {
            cardLines.push(line);
            continue;
          }
          cardBlockIndent = -1;
        }
        if (lineIndent === 0 && (trimmed === 'meta:' || trimmed === 'inputs:')) {
          section = trimmed === 'meta:' ? 'meta' : 'inputs';
          if (section === 'inputs') {
            inputsIndent = 0;
            inputKeyIndent = -1;
            currentInput = '';
          }
          continue;
        }
        if (/^[^:]+:\\s*[|>][-+]?\\s*$/.test(trimmed)) {
          cardBlockIndent = lineIndent;
        }
        cardLines.push(line);
        continue;
      }

      if (lineIndent === 0 && trimmed === 'meta:') { section = 'meta'; continue; }
      if (lineIndent === 0 && trimmed === 'card:') { section = 'card'; cardBlockIndent = -1; continue; }
      if (trimmed === 'inputs:' && (lineIndent === 0 || section === 'meta')) {
        section = 'inputs';
        inputsIndent = lineIndent;
        inputKeyIndent = -1;
        currentInput = '';
        continue;
      }

      if (section === 'meta') {
        var kv = hdpParseKV(trimmed);
        if (kv) {
          if (kv[0] === 'name') result.name = kv[1];
          else if (kv[0] === 'description') result.description = kv[1];
          else if (kv[0] === 'version') result.version = kv[1];
        }
      }

      if (section === 'inputs') {
        if (lineIndent <= inputsIndent) {
          section = 'meta';
          currentInput = '';
          inputKeyIndent = -1;
          var kvMeta = hdpParseKV(trimmed);
          if (kvMeta) {
            if (kvMeta[0] === 'name') result.name = kvMeta[1];
            else if (kvMeta[0] === 'description') result.description = kvMeta[1];
            else if (kvMeta[0] === 'version') result.version = kvMeta[1];
          }
        } else {
          if (inputKeyIndent === -1 && trimmed.charAt(trimmed.length - 1) === ':' && trimmed.indexOf(':') === trimmed.length - 1) {
            inputKeyIndent = lineIndent;
          }
          if (lineIndent === inputKeyIndent && trimmed.charAt(trimmed.length - 1) === ':' && trimmed.indexOf(':') === trimmed.length - 1) {
            currentInput = trimmed.replace(/:$/, '');
            result.inputs[currentInput] = { name: currentInput, type: 'text-field' };
          } else if (inputKeyIndent !== -1 && lineIndent > inputKeyIndent && currentInput) {
            var kv2 = hdpParseKV(trimmed);
            if (kv2) {
              result.inputs[currentInput][kv2[0]] = kv2[1];
            }
          }
        }
      }
    }

    // Parse the collected card lines into an object
    result.card = hdpParseCardObject(cardLines);

    return result;
  };

  function hdpParseScalarYAML(rawVal) {
    var trimmed = String(rawVal == null ? '' : rawVal).trim();
    if (trimmed.charAt(0) === '[' && trimmed.charAt(trimmed.length - 1) === ']') {
      var inner = trimmed.slice(1, -1).trim();
      if (!inner) return [];
      return inner.split(',').map(function(item) { return hdpParseScalarYAML(item); });
    }
    if (trimmed === 'true') return true;
    if (trimmed === 'false') return false;
    if (trimmed === 'null' || trimmed === '~') return null;
    if (/^-?\\d+$/.test(trimmed)) return parseInt(trimmed, 10);
    if (/^-?\\d+\\.\\d+$/.test(trimmed)) return parseFloat(trimmed);
    return trimmed.replace(/^["']|["']$/g, '');
  }

  function hdpPeekNextCardLine(lines, startIndex) {
    for (var j = startIndex; j < lines.length; j++) {
      var t = lines[j].trim();
      if (!t || t.indexOf('#') === 0) continue;
      return { indent: lines[j].length - lines[j].replace(/^\\s+/, '').length, trimmed: t };
    }
    return null;
  }

  // Parse card YAML lines into a config object (client-side)
  function hdpParseCardObject(lines) {
    var result = {};
    var stack = [{ container: result, indent: -1, isArray: false }];

    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      if (!line.trim() || line.trim().indexOf('#') === 0) continue;

      var indent = line.length - line.replace(/^\\s+/, '').length;
      var trimmed = line.trim();
      var isListItem = trimmed === '-' || trimmed.indexOf('- ') === 0;

      // Pop stack to find parent
      while (stack.length > 1) {
        var top = stack[stack.length - 1];
        if (isListItem && top.isArray && top.indent === indent) break;
        if (top.indent >= indent) stack.pop();
        else break;
      }
      var parentFrame = stack[stack.length - 1];

      if (isListItem && parentFrame.isArray && Array.isArray(parentFrame.container)) {
        var itemText = trimmed === '-' ? '' : trimmed.slice(2).trim();
        if (!itemText) {
          var emptyItem = {};
          parentFrame.container.push(emptyItem);
          stack.push({ container: emptyItem, indent: indent, isArray: false });
          continue;
        }
        var itemColon = (itemText.charAt(0) !== '<' && itemText.charAt(0) !== '"' && itemText.charAt(0) !== "'")
          ? itemText.indexOf(':')
          : -1;
        var itemKey = itemColon > 0 ? itemText.slice(0, itemColon).trim() : '';
        if (itemKey && /^[a-zA-Z0-9_-]+$/.test(itemKey)) {
          var itemRawVal = itemText.slice(itemColon + 1).trim();
          var itemObj = {};
          parentFrame.container.push(itemObj);
          stack.push({ container: itemObj, indent: indent + 1, isArray: false });
          if (itemRawVal === '') {
            var nextAfterItem = hdpPeekNextCardLine(lines, i + 1);
            if (nextAfterItem && (nextAfterItem.trimmed === '-' || nextAfterItem.trimmed.indexOf('- ') === 0) && nextAfterItem.indent >= indent + 2) {
              var subArr = [];
              itemObj[itemKey] = subArr;
              stack.push({ container: subArr, indent: indent + 2, isArray: true });
            } else {
              var subObj = {};
              itemObj[itemKey] = subObj;
              stack.push({ container: subObj, indent: indent + 2, isArray: false });
            }
          } else {
            itemObj[itemKey] = hdpParseScalarYAML(itemRawVal);
          }
        } else {
          parentFrame.container.push(hdpParseScalarYAML(itemText));
        }
        continue;
      }

      if (parentFrame.isArray) continue;
      var parent = parentFrame.container;

      // Multi-line block string (| literal or > folded, with optional chomping indicator)
      var blockMatch = trimmed.match(/^([^:]+):\\s*([|>])[-+]?\\s*$/);
      if (blockMatch) {
        var key = blockMatch[1].trim();
        var isFolded = blockMatch[2] === '>';
        var blockLines = [];
        var blockIndent = -1;

        while (i + 1 < lines.length) {
          var nextLine = lines[i + 1];
          if (!nextLine.trim()) { blockLines.push(''); i++; continue; }
          var nextIndent = nextLine.length - nextLine.replace(/^\\s+/, '').length;
          if (blockIndent === -1) blockIndent = nextIndent;
          if (nextIndent < blockIndent) break;
          blockLines.push(nextLine.substring(blockIndent));
          i++;
        }

        parent[key] = isFolded
          ? blockLines.join(' ').replace(/\\s+/g, ' ').trim()
          : blockLines.join('\\n');
        continue;
      }

      // Key-value or nested object / list
      var colonIdx = trimmed.indexOf(':');
      if (colonIdx === -1) continue;
      var key = trimmed.substring(0, colonIdx).trim();
      var val = trimmed.substring(colonIdx + 1).trim();

      if (val === '' || val === undefined) {
        var nextLineInfo = hdpPeekNextCardLine(lines, i + 1);
        if (nextLineInfo && (nextLineInfo.trimmed === '-' || nextLineInfo.trimmed.indexOf('- ') === 0) && nextLineInfo.indent >= indent) {
          var childArr = [];
          parent[key] = childArr;
          stack.push({ container: childArr, indent: indent, isArray: true });
        } else {
          var child = {};
          parent[key] = child;
          stack.push({ container: child, indent: indent, isArray: false });
        }
      } else {
        parent[key] = hdpParseScalarYAML(val);
      }
    }

    return result;
  }

  function hdpParseKV(line) {
    var idx = line.indexOf(':');
    if (idx === -1) return null;
    var key = line.substring(0, idx).trim();
    var val = line.substring(idx + 1).trim().replace(/^["']|["']$/g, '');
    return [key, val];
  }

  // Import blueprint from URL (fetch YAML)
  window.hdpBlueprintImportURL = function(url, callback) {
    fetch(url)
      .then(function(r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      })
      .then(function(yaml) {
        var page = hdpBlueprintImportYAML(yaml);
        if (page) {
          page.source = url;
          hdpBlueprintAdd(page).then(function() {
            if (callback) callback(page);
          });
          return;
        }
        if (callback) callback(page);
      })
      .catch(function(e) {
        console.error('[HDP Blueprint] Import failed:', e);
        if (callback) callback(null, e.message);
      });
  };

  function hdpBlueprintNotify(msg, type) {
    if (typeof window.hdpNotify === 'function') { window.hdpNotify(msg, type); return; }
    if (typeof hdpShowToast === 'function') { hdpShowToast(msg, type || 'info'); return; }
    if (typeof alert === 'function') alert(msg);
  }

  function hdpBlueprintPrompt(opts, onConfirm) {
    if (typeof window.hdpOpenDialog === 'function' && window.hdpOpenDialog({
      kind: 'prompt',
      title: opts.title,
      message: opts.message,
      defaultValue: opts.defaultValue || '',
      placeholder: opts.placeholder || '',
      confirmText: opts.confirmText || '确定',
      onConfirm: onConfirm
    })) return;
    var val = typeof prompt === 'function' ? prompt(opts.message || opts.title, opts.defaultValue) : null;
    if (val !== null) onConfirm(val);
  }

  // Import blueprint from pasted YAML
  window.hdpBlueprintImportYAML = function(yaml) {
    try {
      var meta = hdpBlueprintParseMeta(yaml);
      if (!meta.name) {
        hdpBlueprintNotify('无法解析蓝图：未找到 name 字段', 'error');
        return null;
      }

      var id = 'bp_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 6);
      var inputs = {};

      // Set defaults for all inputs
      for (var key in meta.inputs) {
        if (meta.inputs.hasOwnProperty(key)) {
          var inp = meta.inputs[key];
          inputs[key] = inp['default'] !== undefined ? inp['default'] : '';
        }
      }

      var page = {
        id: id,
        name: meta.name,
        icon: 'mdi:puzzle',
        blueprint_yaml: yaml,
        inputs: inputs,
        card: {}
      };

      // Resolve card
      page.card = hdpBlueprintResolveCard(page);
      return page;
    } catch(e) {
      console.error('[HDP Blueprint] Parse failed:', e);
      hdpBlueprintNotify('蓝图解析失败: ' + e.message, 'error');
      return null;
    }
  };

  window.hdpImportBuiltInTemplate = function() {
    var yaml = [
      'meta:',
      '  name: Family Overview',
      '  description: Built-in html-card-pro overview template',
      '  version: 1.0.0',
      'inputs:',
      '    main_light:',
      '      name: Main Light',
      '      type: entity-picker',
      '      domain: light',
      '      default: light.living_room',
      '    temp_sensor:',
      '      name: Temperature Sensor',
      '      type: entity-picker',
      '      domain: sensor',
      '      default: sensor.living_temperature',
      'card:',
      '  type: custom:html-pro-card',
      '  title: Family Overview',
      '  do_not_parse: true',
      '  content: |',
      '    <section class="hdp-imported-template" data-view="template-family-overview">',
      '      <button type="button" class="dvc" data-entity="$main_light$" data-action="toggle"><span class="dvc-name">Main light</span><span class="dvc-state">点击切换</span></button>',
      '      <button type="button" class="dvc" data-entity="$temp_sensor$" data-action="more-info"><span class="dvc-name">Temperature</span><span class="dvc-state">--</span></button>',
      '    </section>'
    ].join('\\n');

    var page = hdpBlueprintImportYAML(yaml);
    if (!page) return;

    if (typeof hdpBuildEntityMapping === 'function' && typeof hdpApplyEntityMapping === 'function') {
      var sourceEntities = ['light.living_room', 'sensor.living_temperature'];
      var result = hdpBuildEntityMapping(sourceEntities);
      if (typeof hdpSaveImportReport === 'function') hdpSaveImportReport('built-in-template', result);
      page.inputs = hdpApplyEntityMapping(page.inputs || {}, result.mapping);
      page.card = hdpBlueprintResolveCard(page);
    }

    hdpBlueprintAdd(page);
    if (typeof hdpShowToast === 'function') hdpShowToast('内置模板已导入并尝试自动适配实体', 'success');
    if (typeof hdpRefreshBlueprintGallery === 'function') hdpRefreshBlueprintGallery();
  };

  window.hdpImportOnlineTemplate = function() {
    hdpBlueprintPrompt({
      title: '在线模板库',
      message: '输入模板库 JSON URL：',
      defaultValue: '/local/hass-dashboard-pro/templates/catalog.json',
      confirmText: '加载列表'
    }, function(catalogUrl) {
      catalogUrl = String(catalogUrl || '').trim();
      if (!catalogUrl) return;
      fetch(catalogUrl)
        .then(function(r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.json();
        })
        .then(function(catalog) {
          var templates = Array.isArray(catalog) ? catalog : (catalog.templates || []);
          templates = templates.filter(function(item) { return item && item.name && item.url; });
          if (!templates.length) throw new Error('模板库为空或格式不正确');

          var menu = templates.map(function(item, index) {
            return (index + 1) + '. ' + item.name + (item.description ? ' - ' + item.description : '');
          }).join('\\n');
          hdpBlueprintPrompt({
            title: '选择在线模板',
            message: '输入要导入的模板编号：\\n' + menu,
            defaultValue: '1',
            confirmText: '导入模板'
          }, function(choice) {
            var idx = parseInt(String(choice || '').trim(), 10) - 1;
            if (isNaN(idx) || idx < 0 || idx >= templates.length) return;
            fetch(templates[idx].url).then(function(r) {
              if (!r.ok) throw new Error('HTTP ' + r.status);
              return r.text();
            }).then(function(yaml) {
              var page = hdpBlueprintImportYAML(yaml);
              if (!page) return;
              page.source = templates[idx].url;

              if (typeof hdpBuildEntityMapping === 'function' && typeof hdpApplyEntityMapping === 'function') {
                var refs = typeof hdpExtractEntityIds === 'function'
                  ? hdpExtractEntityIds(yaml)
                  : [];
                var result = hdpBuildEntityMapping(refs);
                if (typeof hdpSaveImportReport === 'function') hdpSaveImportReport('online-template', result);
                page.blueprint_yaml = hdpApplyEntityMapping(page.blueprint_yaml || yaml, result.mapping);
                page.inputs = hdpApplyEntityMapping(page.inputs || {}, result.mapping);
                page.card = hdpBlueprintResolveCard(page);
              }

              hdpBlueprintAdd(page);
              hdpBlueprintNotify('在线模板已导入并尝试自动适配实体', 'success');
              if (typeof hdpRefreshBlueprintGallery === 'function') hdpRefreshBlueprintGallery();
            }).catch(function(err) {
              hdpBlueprintNotify('在线模板库导入失败: ' + (err && err.message ? err.message : err), 'error');
            });
          });
        })
        .catch(function(err) {
          hdpBlueprintNotify('在线模板库导入失败: ' + (err && err.message ? err.message : err), 'error');
        });
    });
  };

  function hdpSanitizeImageUrl(url) {
    url = String(url || '').trim();
    if (!url || /(^|\\/)\\.\\.(\\/|$)/.test(url)) return '';
    try {
      var parsed = new URL(url, window.location.origin);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') return url;
      if (parsed.protocol === 'data:' && url.indexOf('data:image/') === 0) return url;
    } catch(e) {
      if (url.indexOf('/') === 0 || url.indexOf('./') === 0) return url;
    }
    return '';
  }

  function hdpFirstEntityByDomain(domain) {
    var hass = typeof hdpFindHass === 'function' ? hdpFindHass() : null;
    var states = hass && hass.states ? hass.states : {};
    var ids = Object.keys(states).filter(function(id) { return id.split('.')[0] === domain; });
    return ids[0] || '';
  }

  window.hdpImportScreenshotDraft = function() {
    hdpBlueprintPrompt({
      title: '截图复刻草稿',
      message: '粘贴截图 URL 或 /local 图片路径：',
      placeholder: '/local/hass-dashboard-pro/reference.png',
      confirmText: '生成草稿'
    }, function(rawUrl) {
      var imageUrl = hdpSanitizeImageUrl(rawUrl);
      if (!imageUrl) {
        hdpBlueprintNotify('截图地址无效，仅支持 http(s)、data:image 或相对路径', 'error');
        return;
      }

      var detectedLight = hdpFirstEntityByDomain('light');
      var detectedSensor = hdpFirstEntityByDomain('sensor');
      var mainLight = detectedLight || 'light.living_room';
      var tempSensor = detectedSensor || 'sensor.living_temperature';
      var safeImage = imageUrl.replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

      var yaml = [
        'meta:',
        '  name: Screenshot Replication Draft',
        '  description: Screenshot-guided replication draft',
        '  version: 1.0.0',
        'inputs:',
        '    screenshot_url:',
        '      name: Screenshot URL',
        '      type: text-field',
        '      default: "' + safeImage + '"',
        '    main_light:',
        '      name: Main Light',
        '      type: entity-picker',
        '      domain: light',
        '      default: ' + mainLight,
        '    temp_sensor:',
        '      name: Temperature Sensor',
        '      type: entity-picker',
        '      domain: sensor',
        '      default: ' + tempSensor,
        'card:',
        '  type: custom:html-pro-card',
        '  title: Screenshot Draft',
        '  do_not_parse: true',
        '  content: |',
        '    <section class="hdp-screenshot-draft" data-view="screenshot-replication">',
        '      <div style="border-radius:16px; overflow:hidden; border:1px solid var(--hdp-border); margin-bottom:12px;">',
        '        <img src="$screenshot_url$" alt="dashboard reference" style="width:100%; display:block;" />',
        '      </div>',
        '      <div style="display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px;">',
        '        <button type="button" class="dvc" data-entity="$main_light$" data-action="toggle" style="min-height:72px; border-radius:14px; border:1px solid var(--hdp-border); background:var(--hdp-card-bg); color:var(--hdp-text); display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px;"><span class="dvc-name">Main light</span><span class="dvc-state">点击切换</span></button>',
        '        <button type="button" class="dvc" data-entity="$temp_sensor$" data-action="more-info" style="min-height:72px; border-radius:14px; border:1px solid var(--hdp-border); background:var(--hdp-card-bg); color:var(--hdp-text); display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px;"><span class="dvc-name">Temperature</span><span class="dvc-state">--</span></button>',
        '      </div>',
        '    </section>'
      ].join('\\n');

      var page = hdpBlueprintImportYAML(yaml);
      if (!page) return;
      if (typeof hdpSaveImportReport === 'function') {
        hdpSaveImportReport('screenshot-draft', {
          mapping: {
            'light.living_room': mainLight,
            'sensor.living_temperature': tempSensor
          },
          matches: [
            { source: 'light.living_room', target: mainLight, score: detectedLight ? 999 : 0, confidence: detectedLight ? 'exact' : 'low' },
            { source: 'sensor.living_temperature', target: tempSensor, score: detectedSensor ? 999 : 0, confidence: detectedSensor ? 'exact' : 'low' }
          ].filter(function(item) { return item.score > 0; }),
          unmapped: [
            detectedLight ? '' : 'light.living_room',
            detectedSensor ? '' : 'sensor.living_temperature'
          ].filter(Boolean)
        });
      }
      hdpBlueprintAdd(page);
      hdpBlueprintNotify('截图复刻草稿已生成', 'success');
      if (typeof hdpRefreshBlueprintGallery === 'function') hdpRefreshBlueprintGallery();
    });
  };

  // Check for blueprint updates (compare version with remote)
  window.hdpBlueprintCheckUpdate = function(page, callback) {
    if (!page.source) {
      if (callback) callback(null, 'No source URL');
      return;
    }

    fetch(page.source)
      .then(function(r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      })
      .then(function(yaml) {
        var remoteMeta = hdpBlueprintParseMeta(yaml);
        var localMeta = hdpBlueprintParseMeta(page.blueprint_yaml);
        var hasUpdate = hdpCompareVersions(remoteMeta.version, localMeta.version) > 0;
        if (callback) callback({
          hasUpdate: hasUpdate,
          remoteVersion: remoteMeta.version,
          localVersion: localMeta.version,
          remoteYaml: yaml
        });
      })
      .catch(function(e) {
        if (callback) callback(null, e.message);
      });
  };

  // Compare semver versions: -1, 0, 1
  window.hdpCompareVersions = function(a, b) {
    var pa = (a || '0.0.0').split('.').map(Number);
    var pb = (b || '0.0.0').split('.').map(Number);
    for (var i = 0; i < 3; i++) {
      if ((pa[i]||0) > (pb[i]||0)) return 1;
      if ((pa[i]||0) < (pb[i]||0)) return -1;
    }
    return 0;
  };

  // Render blueprint page content into the layout card
  window.hdpBlueprintRenderPage = function(page) {
    if (!page || !page.card) return '<div class="bp-empty">蓝图配置为空</div>';

    if (page.card.type === 'custom:html-pro-card' && page.card.content) {
      return page.card.content;
    }

    return '<div class="bp-native-hint">' +
      '<span>卡片类型: ' + page.card.type + '</span>' +
      '<span>此卡片需要在 Home Assistant 中渲染</span>' +
      '</div>';
  };

})();
`;
}
