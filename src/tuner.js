/*!
 * Webflow live variable tuner — milestone 1
 * A panel for staged Webflow sites: lists Webflow variables (CSS custom properties
 * named --_<collection>---<name>) as sliders and number boxes and applies them live,
 * per breakpoint mode. Preview only: it never writes to Webflow.
 *
 * Runs ONLY on *.webflow.io with ?tune in the address, and never inside a frame.
 *
 * Config (all optional), set before the script loads:
 *   window.WFTUNE = { collection: 'tuning', extraHosts: [] }
 * or on the tag: <script src="..." data-collection="tuning"></script>
 * or in the address: ?tune=<collection>
 * extraHosts is for local development only (for example 'localhost').
 */
(function () {
  'use strict';

  // ---------- guard (S-02, D-003) ----------
  var loc = window.location;
  var CFG = {};
  var user = window.WFTUNE || {};
  var tag = document.currentScript;
  CFG.collection = user.collection || (tag && tag.getAttribute && tag.getAttribute('data-collection')) || 'tuning';
  CFG.extraHosts = user.extraHosts || [];

  var params = new URLSearchParams(loc.search);
  if (!params.has('tune')) return;
  if (params.get('tune')) CFG.collection = params.get('tune');
  var hostOk = /\.webflow\.io$/i.test(loc.hostname) || CFG.extraHosts.indexOf(loc.hostname) !== -1;
  if (!hostOk) return;
  if (window.top !== window) return;               // never inside a frame (the published-value reader uses frames)
  if (window.__wfTuneLoaded) return;
  window.__wfTuneLoaded = true;

  // ---------- modes (D-006, D-007) ----------
  // order shown in the panel; min/max are the window widths where that mode's values apply
  var MODES = [
    { key: 'base',   label: 'Base',       parent: null,     min: 992,  max: 1279.98, probe: 1100 },
    { key: 'large',  label: '1280+',      parent: 'base',   min: 1280, max: 1439.98, probe: 1360 },
    { key: 'xl',     label: '1440+',      parent: 'large',  min: 1440, max: 1919.98, probe: 1600 },
    { key: 'xxl',    label: '1920+',      parent: 'xl',     min: 1920, max: null,    probe: 1920 },
    { key: 'medium', label: 'Tablet',     parent: 'base',   min: 768,  max: 991.98,  probe: 900 },
    { key: 'small',  label: 'Mobile (L)', parent: 'medium', min: 479,  max: 767.98,  probe: 600 },
    { key: 'tiny',   label: 'Mobile',     parent: 'small',  min: null, max: 478.98,  probe: 400 }
  ];
  var MODE = {};
  MODES.forEach(function (m) { MODE[m.key] = m; });

  function modeForWidth(w) {
    for (var i = 0; i < MODES.length; i++) {
      var m = MODES[i];
      if ((m.min === null || w >= m.min) && (m.max === null || w <= m.max)) return m.key;
    }
    return 'base';
  }

  // ---------- units ----------
  var UNITS = {
    ms:      { css: 'ms', min: 0, max: 3000, step: 10 },
    s:       { css: 's',  min: 0, max: 10,   step: 0.05 },
    px:      { css: 'px', min: 0, max: 1000, step: 1 },
    vw:      { css: 'vw', min: 0, max: 100,  step: 0.5 },
    vh:      { css: 'vh', min: 0, max: 100,  step: 0.5 },
    pct:     { css: '%',  min: 0, max: 100,  step: 1 },
    screens: { css: '',   min: 0, max: 10,   step: 0.1 },
    flag:    { css: '',   min: 0, max: 1,    step: 1 },
    none:    { css: '',   min: 0, max: 1,    step: 0.01 }
  };
  function inferUnit(shortName) {
    var n = shortName.toLowerCase();
    if (/(^|[-_])1-or-0$/.test(n)) return 'flag';
    var m = n.match(/(?:^|[-_])(ms|s|px|vw|vh|pct|screens)$/);
    return m ? m[1] : 'none';
  }
  function parseValue(v) {
    var m = /^\s*(-?\d*\.?\d+)\s*([a-z%]*)\s*$/i.exec(v == null ? '' : String(v));
    return m ? { n: parseFloat(m[1]), u: m[2] } : null;
  }
  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  // ---------- state ----------
  var PREFIX = '--_' + CFG.collection + '---';
  var KEY_STATE = 'wftune:v2:' + loc.hostname + ':' + CFG.collection;   // v2: ignores values saved by the first draft, which added units
  var KEY_KEEP = 'wftune:keep';
  var state = {
    vars: [],            // {prop, short, unit}
    published: {},       // prop -> {modeKey: 'raw value'}
    overrides: {},       // prop -> {modeKey: 'raw value'}  (what the user changed)
    editMode: 'now',     // 'now' or a mode key
    keep: true,
    status: ''
  };

  function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { window.localStorage.removeItem(k); } catch (e) {} }

  var kp = lsGet(KEY_KEEP);
  state.keep = kp === null ? true : kp === '1';
  if (state.keep) {
    try { state.overrides = JSON.parse(lsGet(KEY_STATE) || '{}') || {}; } catch (e) { state.overrides = {}; }
  }
  function persist() {
    if (state.keep) lsSet(KEY_STATE, JSON.stringify(state.overrides));
  }

  // ---------- discovery (R-002) ----------
  function scanText(text, found) {
    var re = new RegExp(escRe(PREFIX) + '([A-Za-z0-9_-]+)', 'g'), m;
    while ((m = re.exec(text))) found[PREFIX + m[1]] = true;
  }
  function discover() {
    var found = {}, route = [];
    // 1. stylesheet rules we are allowed to read
    var blocked = [];
    for (var i = 0; i < document.styleSheets.length; i++) {
      var sh = document.styleSheets[i], rules = null;
      try { rules = sh.cssRules; } catch (e) { rules = null; }
      if (!rules) { if (sh.href) blocked.push(sh.href); continue; }
      var txt = [];
      for (var j = 0; j < rules.length; j++) txt.push(rules[j].cssText);
      scanText(txt.join('\n'), found);
    }
    if (Object.keys(found).length) route.push('stylesheet rules');
    // 2. computed style of body (some browsers list custom properties)
    var cs = getComputedStyle(document.body), before = Object.keys(found).length;
    for (var k = 0; k < cs.length; k++) if (cs[k].indexOf(PREFIX) === 0) found[cs[k]] = true;
    if (Object.keys(found).length > before) route.push('computed style');
    var p = Promise.resolve();
    // 3. fetch stylesheets the page can't read directly
    blocked.forEach(function (href) {
      p = p.then(function () {
        return fetch(href, { mode: 'cors' }).then(function (r) { return r.text(); }).then(function (t) {
          var b = Object.keys(found).length;
          scanText(t, found);
          if (Object.keys(found).length > b && route.indexOf('fetched CSS') === -1) route.push('fetched CSS');
        }).catch(function () { state.fetchBlocked = true; });
      });
    });
    return p.then(function () { return { names: Object.keys(found).sort(), route: route }; });
  }
  function addVars(names) {
    var have = {};
    state.vars.forEach(function (v) { have[v.prop] = true; });
    names.forEach(function (prop) {
      if (have[prop]) return;
      var short = prop.slice(PREFIX.length);
      state.vars.push({ prop: prop, short: short, unit: inferUnit(short) });
    });
    state.vars.sort(function (a, b) { return a.short < b.short ? -1 : 1; });
  }
  function readBody(doc, win) {
    var out = {}, cs = win.getComputedStyle(doc.body);
    state.vars.forEach(function (v) { out[v.prop] = cs.getPropertyValue(v.prop).trim(); });
    return out;
  }

  // ---------- published values per mode (R-004): hidden same-origin frames ----------
  var reading = false;
  function readPublished() {
    if (reading) return Promise.resolve();
    reading = true;
    var base = loc.origin + loc.pathname + stripTune(loc.search);
    var seq = Promise.resolve(), done = 0, failed = [];
    var names = {};
    MODES.forEach(function (m) {
      seq = seq.then(function () {
        setStatus('Reading published values… ' + (done + 1) + ' of ' + MODES.length + ' (' + m.label + ')');
        return new Promise(function (resolve) {
          var f = document.createElement('iframe');
          f.setAttribute('aria-hidden', 'true');
          f.tabIndex = -1;
          f.style.cssText = 'position:fixed;left:-99999px;top:0;visibility:hidden;border:0;height:800px;width:' + m.probe + 'px';
          var timer = setTimeout(finish, 20000);
          function finish(ok) {
            clearTimeout(timer);
            if (ok !== true) failed.push(m.label);
            if (f.parentNode) f.parentNode.removeChild(f);
            done++;
            resolve();
          }
          f.onload = function () {
            setTimeout(function () {
              try {
                var d = f.contentDocument, w = f.contentWindow;
                var cs = w.getComputedStyle(d.body);
                for (var i = 0; i < cs.length; i++) if (cs[i].indexOf(PREFIX) === 0) names[cs[i]] = true;
                addVars(Object.keys(names));
                var vals = readBody(d, w);
                Object.keys(vals).forEach(function (prop) {
                  (state.published[prop] = state.published[prop] || {})[m.key] = vals[prop];
                });
                finish(true);
              } catch (e) { finish(false); }
            }, 400);
          };
          f.src = base;
          document.body.appendChild(f);
        });
      });
    });
    return seq.then(function () {
      reading = false;
      setStatus(failed.length
        ? 'Could not read: ' + failed.join(', ') + '. Showing what was read; the rest is assumed to inherit.'
        : 'Read published values for all ' + MODES.length + ' modes.');
      render();
    });
  }
  function stripTune(search) {
    var p = new URLSearchParams(search); p.delete('tune');
    var s = p.toString(); return s ? '?' + s : '';
  }

  // ---------- inheritance and effective values (D-007) ----------
  function ownPublished(prop, key) {
    var pub = state.published[prop], par = MODE[key].parent;
    if (!pub || pub[key] === undefined || !par || pub[par] === undefined) return false; // unknown: assume it inherits
    return pub[key] !== pub[par];
  }
  function inherits(prop, key) { return MODE[key].parent !== null && !ownPublished(prop, key); }
  // value the user's overrides give this mode, or undefined
  function overrideFor(prop, key) {
    var o = state.overrides[prop];
    if (o && o[key] !== undefined) return o[key];
    if (inherits(prop, key)) return overrideFor(prop, MODE[key].parent);
    return undefined;
  }
  function publishedFor(prop, key) {
    var pub = state.published[prop];
    return pub && pub[key] !== undefined ? pub[key] : undefined;
  }
  function shownValue(prop, key) {
    var o = overrideFor(prop, key);
    if (o !== undefined) return o;
    var p = publishedFor(prop, key);
    return p !== undefined ? p : '';
  }
  function currentMode() { return modeForWidth(window.innerWidth); }
  function targetMode() { return state.editMode === 'now' ? currentMode() : state.editMode; }

  // ---------- applying (R-003, D-006) ----------
  var styleEl = null;
  function apply() {
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'wftune-overrides';
      document.head.appendChild(styleEl);
    }
    var css = '';
    MODES.forEach(function (m) {
      var decl = '';
      state.vars.forEach(function (v) {
        var val = overrideFor(v.prop, m.key);
        if (val !== undefined && val !== '') decl += v.prop + ':' + val + ' !important;';
      });
      if (!decl) return;
      var q = [];
      if (m.min !== null) q.push('(min-width:' + m.min + 'px)');
      if (m.max !== null) q.push('(max-width:' + m.max + 'px)');
      css += '@media ' + (q.join(' and ') || 'all') + '{html,html body{' + decl + '}}\n';
    });
    styleEl.textContent = css;
  }
  function setOverride(prop, key, raw) {
    var o = state.overrides[prop] = state.overrides[prop] || {};
    if (raw === null) { delete o[key]; if (!Object.keys(o).length) delete state.overrides[prop]; }
    else o[key] = raw;
    persist();
    apply();
  }
  // The unit comes from the variable's own published value, never from its name.
  // Webflow Number variables are plain numbers (often used inside calc(), where a unit
  // would break the whole declaration); only Size variables carry a unit.
  function formatValue(v, n) {
    var tm = targetMode(), u = null, pubs = state.published[v.prop] || {};
    var first = parseValue(pubs[tm]);
    if (first) u = first.u;
    if (u === null) for (var k in pubs) { var pp = parseValue(pubs[k]); if (pp) { u = pp.u; break; } }
    return String(Math.round(n * 1000) / 1000) + (u || '');
  }

  // ---------- copy changes (R-005) ----------
  function changes() {
    var out = {};
    state.vars.forEach(function (v) {
      var o = state.overrides[v.prop];
      if (!o) return;
      Object.keys(o).forEach(function (k) {
        (out[k] = out[k] || {})[v.prop] = o[k];
      });
    });
    return out;
  }
  function changesJson() {
    var c = changes(), ordered = {};
    MODES.forEach(function (m) { if (c[m.key]) ordered[m.key] = c[m.key]; });
    return JSON.stringify({
      tool: 'webflow-live-variable-tuner',
      collection: CFG.collection,
      site: loc.hostname,
      generated: new Date().toISOString(),
      modes: ordered,
      note: 'Values are as typed; property names are the CSS custom properties. Write each into the matching mode of the variable with the same name, then publish.'
    }, null, 2);
  }

  // ---------- panel ----------
  var host, root, outDoc = document, popWin = null;
  var CSS = [
    ':host{all:initial}',
    '*{box-sizing:border-box}',
    '.panel{font:12px/1.35 system-ui,-apple-system,Segoe UI,sans-serif;color:#e8eaf0;background:#161a22;border:1px solid #2c3342;border-radius:10px;width:340px;max-height:86vh;display:flex;flex-direction:column;box-shadow:0 10px 40px rgba(0,0,0,.45)}',
    '.panel.docked{width:100%;max-height:none;height:100vh;border:0;border-radius:0;box-shadow:none}',
    '.head{display:flex;align-items:center;gap:6px;padding:8px 10px;border-bottom:1px solid #2c3342;cursor:grab;user-select:none}',
    '.docked .head{cursor:default}',
    '.head b{flex:1;font-size:12px;letter-spacing:.02em}',
    'button{font:inherit;color:inherit;background:#232a38;border:1px solid #333c4f;border-radius:6px;padding:3px 8px;cursor:pointer}',
    'button:hover{background:#2c3548}',
    'button.on{background:#3b5bdb;border-color:#3b5bdb}',
    '.body{overflow:auto;padding:8px 10px 10px;display:flex;flex-direction:column;gap:8px}',
    '.modes{display:flex;flex-wrap:wrap;gap:4px}',
    '.modes button{padding:2px 7px}',
    '.hint{color:#9aa3b5;font-size:11px}',
    '.now{color:#8fd19e}',
    '.row{display:grid;grid-template-columns:1fr 78px 18px;gap:2px 6px;align-items:center;padding:5px 0;border-top:1px solid #242b39}',
    '.row .nm{grid-column:1/-1;display:flex;gap:6px;align-items:baseline}',
    '.row .nm span{color:#9aa3b5;font-size:10px}',
    '.row.changed .nm b{color:#ffd166}',
    'input[type=range]{width:100%;accent-color:#6c8cff}',
    'input[type=number],input[type=text]{width:100%;font:inherit;color:inherit;background:#0f1218;border:1px solid #333c4f;border-radius:5px;padding:2px 5px}',
    '.x{padding:0 4px;line-height:16px;opacity:.7}',
    '.foot{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:8px 10px;border-top:1px solid #2c3342}',
    '.foot label{display:flex;gap:4px;align-items:center;color:#9aa3b5}',
    '.status{padding:0 10px 8px;color:#9aa3b5;font-size:11px}',
    '.min .body,.min .foot,.min .status{display:none}'
  ].join('');

  function el(tagName, attrs, kids) {
    var e = outDoc.createElement(tagName);
    if (attrs) Object.keys(attrs).forEach(function (a) {
      if (a === 'text') e.textContent = attrs[a];
      else if (a === 'class') e.className = attrs[a];
      else e.setAttribute(a, attrs[a]);
    });
    (kids || []).forEach(function (k) { e.appendChild(k); });
    return e;
  }

  var panelEl, bodyEl, statusEl, modesEl, hintEl, listEl;
  function build() {
    host = document.createElement('div');
    host.id = 'wftune-host';
    host.style.cssText = 'position:fixed;right:16px;top:16px;z-index:2147483647';
    root = host.attachShadow({ mode: 'open' });
    var st = document.createElement('style'); st.textContent = CSS; root.appendChild(st);

    panelEl = el('div', { class: 'panel' });
    var head = el('div', { class: 'head' });
    head.appendChild(el('b', { text: 'Tuner · ' + CFG.collection }));
    var bPop = el('button', { text: 'Pop out', title: 'Open in its own window' });
    var bMin = el('button', { text: '–', title: 'Minimise' });
    var bX = el('button', { text: '×', title: 'Remove the panel for this page view' });
    head.appendChild(bPop); head.appendChild(bMin); head.appendChild(bX);
    panelEl.appendChild(head);

    bodyEl = el('div', { class: 'body' });
    modesEl = el('div', { class: 'modes' });
    hintEl = el('div', { class: 'hint' });
    listEl = el('div');
    bodyEl.appendChild(modesEl); bodyEl.appendChild(hintEl); bodyEl.appendChild(listEl);
    panelEl.appendChild(bodyEl);

    var foot = el('div', { class: 'foot' });
    var bCopy = el('button', { text: 'Copy changes' });
    var bRead = el('button', { text: 'Read published values' });
    var bReset = el('button', { text: 'Reset all' });
    var bReload = el('button', { text: 'Reload', title: 'Reload the page with your changes applied from the start (needs Keep changes on refresh)' });
    var keepBox = el('input', { type: 'checkbox' });
    keepBox.checked = state.keep;
    var keepLbl = el('label', {}, [keepBox, el('span', { text: 'Keep changes on refresh' })]);
    foot.appendChild(bCopy); foot.appendChild(bRead); foot.appendChild(bReset); foot.appendChild(bReload); foot.appendChild(keepLbl);
    panelEl.appendChild(foot);
    statusEl = el('div', { class: 'status' });
    panelEl.appendChild(statusEl);
    root.appendChild(panelEl);
    document.body.appendChild(host);

    bMin.onclick = function () { panelEl.classList.toggle('min'); };
    bX.onclick = function () { teardown(); };
    bPop.onclick = function () { popOut(bPop); };
    bRead.onclick = function () { readPublished(); };
    bReset.onclick = function () { state.overrides = {}; persist(); apply(); render(); setStatus('All changes cleared.'); };
    bCopy.onclick = function () { copyText(changesJson(), function (ok) {
      var n = 0, c = changes(); Object.keys(c).forEach(function (k) { n += Object.keys(c[k]).length; });
      setStatus(ok ? 'Copied ' + n + ' changed value' + (n === 1 ? '' : 's') + ' across ' + Object.keys(c).length + ' mode(s).' : 'Could not copy; check the browser console.');
      if (!ok) console.log(changesJson());
    }); };
    bReload.onclick = function () {
      if (!state.keep) { setStatus('Tick “Keep changes on refresh” first, or the reload will lose your changes.'); return; }
      persist(); loc.reload();
    };
    keepBox.onchange = function () {
      state.keep = keepBox.checked;
      lsSet(KEY_KEEP, state.keep ? '1' : '0');
      if (state.keep) persist(); else lsDel(KEY_STATE);
    };
    drag(head);
  }

  function drag(handle) {
    var sx, sy, ox, oy, on = false;
    handle.addEventListener('pointerdown', function (e) {
      if (e.target.tagName === 'BUTTON' || host.getRootNode() !== document) return;
      on = true; sx = e.clientX; sy = e.clientY;
      var r = host.getBoundingClientRect(); ox = r.left; oy = r.top;
      handle.setPointerCapture(e.pointerId);
    });
    handle.addEventListener('pointermove', function (e) {
      if (!on) return;
      host.style.left = Math.max(0, ox + e.clientX - sx) + 'px';
      host.style.top = Math.max(0, oy + e.clientY - sy) + 'px';
      host.style.right = 'auto';
    });
    handle.addEventListener('pointerup', function () { on = false; });
  }

  function copyText(text, cb) {
    function fallback() {
      try {
        var t = outDoc.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;left:-9999px';
        outDoc.body.appendChild(t); t.select();
        var ok = outDoc.execCommand('copy'); outDoc.body.removeChild(t); cb(ok);
      } catch (e) { cb(false); }
    }
    var nav = outDoc.defaultView ? outDoc.defaultView.navigator : navigator;
    if (nav.clipboard && nav.clipboard.writeText) nav.clipboard.writeText(text).then(function () { cb(true); }, fallback);
    else fallback();
  }

  function setStatus(msg) { state.status = msg; if (statusEl) statusEl.textContent = msg; }

  function render() {
    // mode buttons
    modesEl.textContent = '';
    var nowBtn = el('button', { text: 'Now: ' + MODE[currentMode()].label, title: 'Edit whichever mode the window is in right now' });
    if (state.editMode === 'now') nowBtn.className = 'on';
    nowBtn.onclick = function () { state.editMode = 'now'; render(); };
    modesEl.appendChild(nowBtn);
    MODES.forEach(function (m) {
      var b = el('button', { text: m.label });
      if (state.editMode === m.key) b.className = 'on';
      b.onclick = function () { state.editMode = m.key; render(); };
      modesEl.appendChild(b);
    });
    var tm = targetMode();
    var seen = currentMode();
    hintEl.textContent = '';
    hintEl.appendChild(el('span', { text: 'Editing ' + MODE[tm].label + '. ' }));
    hintEl.appendChild(el('span', { class: tm === seen ? 'now' : '', text: tm === seen
      ? 'The window is in this mode, so you see your edits.'
      : 'The window is in ' + MODE[seen].label + '; resize it to ' + MODE[tm].label + ' to see these edits.' }));

    // rows
    listEl.textContent = '';
    if (!state.vars.length) {
      listEl.appendChild(el('div', { class: 'hint', text: 'No variables named ' + PREFIX + '… found yet. Try “Read published values”, or check the collection name (?tune=<collection>).' }));
      return;
    }
    state.vars.forEach(function (v) {
      var u = UNITS[v.unit];
      var cur = shownValue(v.prop, tm);
      var parsed = parseValue(cur);
      var own = state.overrides[v.prop] && state.overrides[v.prop][tm] !== undefined;
      var row = el('div', { class: 'row' + (own ? ' changed' : '') });
      row.appendChild(el('div', { class: 'nm' }, [el('b', { text: label(v) }), el('span', { text: v.unit === 'none' ? '' : (v.unit === 'flag' ? '1 or 0' : v.unit) })]));
      var num = el('input', { type: parsed || !cur ? 'number' : 'text' });
      var rng = null;
      if (parsed || !cur) {
        var max = Math.max(u.max, parsed ? Math.ceil(Math.abs(parsed.n) * 2) : 0);
        var min = Math.min(u.min, parsed ? Math.floor(parsed.n) : 0);
        rng = el('input', { type: 'range', min: min, max: max, step: u.step });
        rng.value = parsed ? parsed.n : 0;
        num.step = u.step;
        num.value = parsed ? parsed.n : '';
        row.appendChild(rng);
      } else {
        row.appendChild(el('span', { class: 'hint', text: 'not a number' }));
        num.value = cur;
      }
      row.appendChild(num);
      var x = el('button', { class: 'x', text: '↺', title: 'Clear my change for this mode' });
      row.appendChild(x);
      function commit(raw) {
        var key = targetMode();
        setOverride(v.prop, key, raw);
        row.className = 'row changed';
        report(v, key, raw);
      }
      if (rng) {
        rng.oninput = function () { num.value = rng.value; commit(formatValue(v, parseFloat(rng.value))); };
        num.oninput = function () {
          var n = parseFloat(num.value);
          if (isNaN(n)) return;
          if (n > parseFloat(rng.max)) rng.max = Math.ceil(n * 2);
          rng.value = n; commit(formatValue(v, n));
        };
      } else {
        num.oninput = function () { commit(num.value); };
      }
      x.onclick = function () { setOverride(v.prop, targetMode(), null); render(); };
      listEl.appendChild(row);
    });
  }
  // after a change, say what the page itself now reports for this variable
  function report(v, key, raw) {
    if (key !== currentMode()) { setStatus('Saved for ' + MODE[key].label + '. Resize the window to that mode to see it.'); return; }
    var b = getComputedStyle(document.body).getPropertyValue(v.prop).trim();
    var h = getComputedStyle(document.documentElement).getPropertyValue(v.prop).trim();
    setStatus(label(v) + ': panel ' + raw + ' · body ' + (b || 'none') + ' · html ' + (h || 'none') +
      '. If the page doesn’t change, a script probably reads it once at load: press Reload.');
  }
  function label(v) {
    var s = v.short.replace(/-(ms|s|px|vw|vh|pct|screens)$/i, '').replace(/-1-or-0$/i, '').replace(/[-_]+/g, ' ');
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  // ---------- pop-out (R-007) ----------
  function popOut(btn) {
    if (outDoc !== document) { popIn(); return; }
    function moved(win) {
      outDoc = win.document;
      win.document.body.style.cssText = 'margin:0;background:#161a22';
      host.style.cssText = 'display:block;position:static';
      panelEl.classList.add('docked');
      win.document.body.appendChild(host);
      popWin = win;
      btn.textContent = 'Dock';
      win.addEventListener('pagehide', popIn);
      setStatus('Popped out. Resize the page window freely; this one stays full size.');
    }
    if (window.documentPictureInPicture && window.documentPictureInPicture.requestWindow) {
      window.documentPictureInPicture.requestWindow({ width: 360, height: 720 }).then(moved, function () { openPopup(moved); });
    } else openPopup(moved);
  }
  function openPopup(cb) {
    var w = window.open('', 'wftune-panel', 'popup=yes,width=360,height=720');
    if (!w) { setStatus('The browser blocked the pop-up. Allow pop-ups for this site and try again.'); return; }
    w.document.title = 'Tuner · ' + CFG.collection;
    cb(w);
  }
  function popIn() {
    if (outDoc === document) return;
    var w = popWin; popWin = null; outDoc = document;
    panelEl.classList.remove('docked');
    host.style.cssText = 'position:fixed;right:16px;top:16px;z-index:2147483647';
    document.body.appendChild(host);
    var b = root.querySelector('.head button'); if (b) b.textContent = 'Pop out';
    try { if (w && !w.closed) w.close(); } catch (e) {}
  }

  function teardown() {
    popIn();
    if (host && host.parentNode) host.parentNode.removeChild(host);
    if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
    window.removeEventListener('resize', onResize);
    window.__wfTuneLoaded = false;
  }

  var rz;
  function onResize() {
    clearTimeout(rz);
    rz = setTimeout(function () { render(); }, 120);
  }

  // ---------- start ----------
  function start() {
    discover().then(function (res) {
      addVars(res.names);
      // baseline for the mode the window is in, read before any override is applied
      var pubNow = readBody(document, window), cm = currentMode();
      Object.keys(pubNow).forEach(function (prop) {
        if (pubNow[prop] !== '') (state.published[prop] = state.published[prop] || {})[cm] = pubNow[prop];
      });
      // saved overrides may name variables the page didn't list
      Object.keys(state.overrides).forEach(function (prop) {
        if (prop.indexOf(PREFIX) === 0) addVars([prop]);
      });
      apply();
      build();
      render();
      window.addEventListener('resize', onResize);
      setStatus(res.names.length
        ? 'Found ' + res.names.length + ' variable(s) via ' + (res.route.join(' + ') || 'saved changes') + '. Press “Read published values” to fill in the other modes.'
        : (state.fetchBlocked ? 'Webflow’s stylesheet could not be read from the page (cross-origin). Press “Read published values”.' : 'No variables found. Press “Read published values”.'));
      if (state.vars.length === 0 || !res.names.length) { /* the frames can still list them */ }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();

  // small handle for debugging in the console
  window.WFTUNE_DEBUG = { state: state, modes: MODES, changes: changesJson };
})();
