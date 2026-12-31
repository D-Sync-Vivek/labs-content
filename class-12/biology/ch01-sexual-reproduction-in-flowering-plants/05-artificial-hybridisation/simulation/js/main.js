/*
 * main.js — tabs, panel UI, controls ↔ simulation sync and the single animation loop.
 * Each lab's sim.js registers its experiments with LAB.experiment({...}).
 */
(function () {
  'use strict';
  var L = window.LAB3D, LAB = window.LAB;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function h(tag, attrs, html) { var e = document.createElement(tag); if (attrs) Object.keys(attrs).forEach(function (k) { if (k === 'class') e.className = attrs[k]; else e.setAttribute(k, attrs[k]); }); if (html != null) e.innerHTML = html; return e; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }


  /* ---------------- experiment UI ---------------- */
  var EXPS = LAB.experiments || [], X = {}, active = null;

  function buildExperiment(def, idx) {
    var sec = document.getElementById(def.id); if (!sec) return;
    var vis = $('.visual', sec), panel = $('.panel', sec);
    var x = { def: def, sec: sec, vis: vis, panel: panel, built: false, idx: idx };
    X[def.id] = x;
    /* ---- overlay controls inside the visual ---- */
    vis.setAttribute('aria-label', def.title + ' – interactive 3D experiment');
    var bar = h('div', { class: 'viewbar', role: 'toolbar', 'aria-label': 'View controls' });
    bar.innerHTML = '<button class="btn" data-a="spin" aria-pressed="false" title="Spin the camera around the experiment">⟳ Spin</button>' +
      '<button class="btn" data-a="home" title="Reset the camera">⌂ Reset view</button>' +
      '<button class="btn" data-a="labels" aria-pressed="true" title="Show or hide labels">🏷 Labels</button>' +
      '<button class="btn" data-a="zin" aria-label="Zoom in">＋</button><button class="btn" data-a="zout" aria-label="Zoom out">－</button><button class="btn" data-a="full" aria-pressed="false">⛶ Full screen</button>' +
      (def.particle ? '<span class="seg" role="group" aria-label="View mode"><button class="btn" data-a="macro" aria-pressed="true">Macroscopic</button><button class="btn" data-a="particle" aria-pressed="false">' + esc(def.particleName || 'Section view') + '</button></span>' : '');
    vis.appendChild(bar);
    var pill = h('div', { class: 'stagepill', 'aria-live': 'polite' }); vis.appendChild(pill);
    var legend = h('div', { class: 'legend' }); vis.appendChild(legend);
    var note = h('div', { class: 'scalenote' }, esc(def.note || 'Simplified educational model · not to scale')); vis.appendChild(note);
    var tr = h('div', { class: 'transport', role: 'group', 'aria-label': 'Experiment controls' });
    tr.innerHTML = '<button class="btn primary" data-a="play">▶ Play</button><button class="btn" data-a="pause">❚❚ Pause</button><button class="btn" data-a="step">⏭ Step</button><button class="btn" data-a="reset">↺ Reset</button><div class="prog" aria-hidden="true"><i></i></div><span class="st"></span>';
    vis.appendChild(tr);
    /* experiments the student carries out by hand: their own buttons replace the Play bar */
    var acts = null;
    if (def.actions) {
      acts = h('div', { class: 'transport actions', role: 'group', 'aria-label': 'Carry out the experiment' });
      def.actions.forEach(function (a) { acts.appendChild(h('button', { class: 'btn', type: 'button', 'data-act': a.id }, esc(a.label))); });
      acts.appendChild(h('button', { class: 'btn again', type: 'button', 'data-act': '_reset' }, def.againLabel || '↺ Start again'));
      vis.insertBefore(acts, tr); tr.style.display = 'none';
      acts.addEventListener('click', function (e) { var b = e.target.closest('[data-act]'); if (b && !b.disabled) act(x, b.dataset.act); });
    }
    var tip = h('div', { class: 'kit-tip', hidden: '' }); vis.appendChild(tip);
    var srDesc = h('p', { class: 'sr-only', 'aria-live': 'polite' }); vis.appendChild(srDesc);
    /* ---- panel cards ---- */
    var c1 = h('section', { class: 'card c-aim' });
    c1.innerHTML = '<h2>' + esc(def.title) + '</h2><p class="objective"><b>Aim:</b> ' + def.objective + '</p>';
    if (def.select) {
      c1.innerHTML += '<p style="margin-top:10px;font-weight:700;color:var(--navy)">' + esc(def.select.label) + '</p>';
      var row = h('div', { class: 'selrow', role: 'group', 'aria-label': def.select.label });
      def.select.options.forEach(function (o) { var b = h('button', { class: 'btn', 'data-sel': o.id, 'aria-pressed': 'false' }, o.label); row.appendChild(b); });
      c1.appendChild(row);
    }
    panel.appendChild(c1);
    var cc = null;
    if (def.controls && def.controls.length) {
      cc = h('section', { class: 'card c-ctl' }, '<h2>Experimental controls</h2>');
      def.controls.forEach(function (c) {
        var id = def.id + '-' + c.id;
        if (c.type === 'toggle') {
          var d = h('div', { class: 'switch' }); d.innerHTML = '<span id="' + id + '-l">' + esc(c.label) + '</span><button role="switch" aria-checked="false" aria-labelledby="' + id + '-l" data-c="' + c.id + '"></button>'; cc.appendChild(d);
        } else if (c.type === 'seg') {
          var s = h('div', { class: 'control' }); s.innerHTML = '<div class="control-head"><span>' + esc(c.label) + '</span></div>';
          var r = h('div', { class: 'selrow', role: 'group', 'aria-label': c.label });
          c.options.forEach(function (o) { r.appendChild(h('button', { class: 'btn', 'data-seg': c.id, 'data-v': o.id, 'aria-pressed': 'false' }, o.label)); });
          s.appendChild(r); cc.appendChild(s);
        } else {
          var e = h('div', { class: 'control' });
          e.innerHTML = '<div class="control-head"><label for="' + id + '">' + esc(c.label) + '</label><output id="' + id + '-o" for="' + id + '"></output></div><input id="' + id + '" data-c="' + c.id + '" type="range" min="' + c.min + '" max="' + c.max + '" step="' + (c.step || 1) + '">';
          cc.appendChild(e);
        }
      });
      panel.appendChild(cc);
    }
    var ci = null;
    if (def.investigation) { ci = h('section', { class: 'card c-inv' }); panel.appendChild(ci); }
    var co = h('section', { class: 'card' }, '<h2>Live observation</h2><p class="obs-stage"></p><p class="obs-text" aria-live="polite"></p><div class="readings live"></div>');
    panel.appendChild(co);
    var ce = h('section', { class: 'card' }, '<h2>' + esc(def.explainTitle || 'Structure & explanation') + '</h2><div class="equation"></div><p class="why"></p>');
    panel.appendChild(ce);
    var cg = null;
    if (def.graph) { cg = h('section', { class: 'card graph wide' }, '<h2>' + esc(def.graph.title) + '</h2><canvas aria-label="' + esc(def.graph.title) + '"></canvas><p class="cap">' + (def.graph.caption || '') + '</p>'); panel.appendChild(cg); }
    var cn = h('section', { class: 'card insight wide' }, '<h2>What to notice</h2><p class="notice"></p>'); panel.appendChild(cn);
    if (def.mistakes && def.mistakes.length) {
      var cm = h('section', { class: 'card wide' }, '<h2>Common mistakes</h2>');
      var ul = h('ul', { class: 'mistakes' }); def.mistakes.forEach(function (m) { ul.appendChild(h('li', null, '<b>' + m[0] + '</b><span>' + m[1] + '</span>')); }); cm.appendChild(ul); panel.appendChild(cm);
    }
    x.ui = { bar: bar, pill: pill, legend: legend, note: note, tr: tr, acts: acts, tip: tip, sr: srDesc, c1: c1, cc: cc, obsStage: $('.obs-stage', co), obsText: $('.obs-text', co), readings: $('.readings', co), eq: $('.equation', ce), why: $('.why', ce), notice: $('.notice', cn), graph: cg && $('canvas', cg), prog: $('.prog i', tr), st: $('.st', tr) };
    /* ---- state ---- */
    x.S = { sel: def.select ? def.select.value || def.select.options[0].id : null, c: {}, view: 'macro', t: 0 };
    x.eng = new L.Engine(def.stages);
    resetControls(x);
    x.S.refresh = function () { refresh(x, true); };
    if (ci) x.inv = LabKit.investigation(ci, def.investigation(x.S, function () { return x.impl; }));
    bindPicking(x);
    /* ---- events ---- */
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b || !x.stage) return; var a = b.dataset.a, st = x.stage;
      if (a === 'full') { toggleFull(); return; }
      if (a === 'spin') { st.spin = !st.spin; }
      else if (a === 'home') st.resetView();
      else if (a === 'labels') { st.labelsOn = !st.labelsOn; }
      else if (a === 'zin') st.zoom(0.8); else if (a === 'zout') st.zoom(1.25);
      else if (a === 'macro' || a === 'particle') { x.S.view = a; st.setView(viewFor(x)); x.impl.view && x.impl.view(a, x.S); }
      syncBar(x); refresh(x, true);
    });
    tr.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b || !x.stage) return; var a = b.dataset.a;
      if (a === 'play') x.eng.play(); else if (a === 'pause') x.eng.pause(); else if (a === 'step') { x.eng.step(); settle(x); }
      else if (a === 'reset') { fullReset(x, true); }
      if (a === 'play' && x.eng.s === 0 && x.eng.p === 0) { x.impl.reset && x.impl.reset(x.S); }
      syncTransport(x); refresh(x, true);
    });
    c1.addEventListener('click', function (e) {
      var b = e.target.closest('[data-sel]'); if (!b || !x.stage) return;
      if (x.S.sel === b.dataset.sel) return;
      x.S.sel = b.dataset.sel; x.eng.reset(); x.impl.select && x.impl.select(x.S.sel, x.S); if (!def.actions && x.impl.reset) x.impl.reset(x.S);
      syncSel(x); syncTransport(x); refresh(x, true);
    });
    if (cc) {
      cc.addEventListener('input', function (e) { var c = e.target.dataset.c; if (!c) return; x.S.c[c] = +e.target.value; onControl(x, c); });
      cc.addEventListener('click', function (e) {
        var b = e.target.closest('[role=switch]'); if (b) { var c = b.dataset.c; x.S.c[c] = !x.S.c[c]; onControl(x, c); return; }
        var s = e.target.closest('[data-seg]'); if (s) { x.S.c[s.dataset.seg] = s.dataset.v; onControl(x, s.dataset.seg); }
      });
    }
  }
  function act(x, id) {
    if (!x.stage) return;
    if (id === '_reset') fullReset(x, true); else x.impl.act(id, x.S);
    refresh(x, true);
  }
  /* clicking or tapping the apparatus: impl.hot(S) lists { obj, act, tip } for what can be used now */
  function bindPicking(x) {
    var ray = new THREE.Raycaster(), at = new THREE.Vector2(), down = null;
    function find(e) {
      if (!x.impl || !x.impl.hot || !e.target.classList || !e.target.classList.contains('gl')) return null;
      var r = x.vis.getBoundingClientRect(), list = x.impl.hot(x.S).filter(function (q) { for (var o = q.obj; o; o = o.parent) if (!o.visible) return false; return true; });
      at.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
      ray.setFromCamera(at, x.stage.camera);
      var hit = ray.intersectObjects(list.map(function (q) { return q.obj; }), true)[0]; if (!hit) return null;
      for (var o = hit.object; o; o = o.parent) for (var i = 0; i < list.length; i++) if (list[i].obj === o) return list[i];
      return null;
    }
    function clearTip(cv) { x.ui.tip.hidden = true; if (cv && cv.classList) cv.classList.remove('hot'); }
    x.vis.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY }; });
    x.vis.addEventListener('pointerup', function (e) {
      if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 7) { down = null; return; }
      down = null; var q = find(e); if (q) { clearTip(e.target); act(x, q.act); }
    });
    x.vis.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch' || e.buttons) { clearTip(e.target); return; }
      var q = find(e); if (!q) { clearTip(e.target); return; }
      var r = x.vis.getBoundingClientRect(); e.target.classList.add('hot'); x.ui.tip.hidden = false; x.ui.tip.textContent = q.tip;
      x.ui.tip.style.left = (e.clientX - r.left) + 'px'; x.ui.tip.style.top = (e.clientY - r.top) + 'px';
    });
    x.vis.addEventListener('pointerleave', function (e) { clearTip(e.target.querySelector ? e.target.querySelector('canvas.gl') : null); });
  }
  /* after a Step the simulation is paused, but moving parts (particles, bubbles…) are advanced briefly
     so that the scene shows the new stage instead of the old arrangement */
  function settle(x) {
    var S = x.S; S.s = x.eng.s; S.p = x.eng.p; S.status = 'SETTLE';
    if (x.impl.tick) {
      for (var i = 0; i < 60; i++) { x.impl.apply && x.impl.apply(S); x.impl.tick(1 / 24, S); }
    } else if (x.impl.apply) x.impl.apply(S);
    S.status = x.eng.status;
  }
  function viewFor(x) { var d = x.def; return (d.views && d.views[x.S.view]) || d.view || {}; }
  function resetControls(x) { (x.def.controls || []).forEach(function (c) { x.S.c[c.id] = c.value; }); }
  /* a control changes the running experiment; it does not send it back to the start */
  function onControl(x, id) {
    if (x.impl && x.impl.control) x.impl.control(id, x.S.c[id], x.S);
    syncControls(x);
    refresh(x, true);
  }
  function fullReset(x, resetCtl) {
    x.eng.reset(); if (resetCtl) resetControls(x);
    x.impl.reset && x.impl.reset(x.S);
    syncControls(x); syncTransport(x);
  }
  function syncBar(x) {
    var b = x.ui.bar, st = x.stage;
    $('[data-a=spin]', b).setAttribute('aria-pressed', !!st.spin);
    $('[data-a=labels]', b).setAttribute('aria-pressed', !!st.labelsOn);
    if (x.def.particle) { $('[data-a=macro]', b).setAttribute('aria-pressed', x.S.view === 'macro'); $('[data-a=particle]', b).setAttribute('aria-pressed', x.S.view === 'particle'); }
  }
  function syncSel(x) { $$('[data-sel]', x.ui.c1).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.sel === x.S.sel); }); }
  function syncControls(x) {
    (x.def.controls || []).forEach(function (c) {
      var v = x.S.c[c.id], dis = x.impl && x.impl.disabled ? x.impl.disabled(c.id, x.S) : false;
      if (c.type === 'toggle') { var b = $('[role=switch][data-c="' + c.id + '"]', x.ui.cc); b.setAttribute('aria-checked', !!v); b.disabled = !!dis; }
      else if (c.type === 'seg') $$('[data-seg="' + c.id + '"]', x.ui.cc).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === String(v)); b.disabled = !!dis; });
      else { var i = $('input[data-c="' + c.id + '"]', x.ui.cc); if (+i.value !== v) i.value = v; i.disabled = !!dis; var o = document.getElementById(x.def.id + '-' + c.id + '-o'); o.textContent = c.fmt ? c.fmt(v, x.S) : v + (c.unit ? ' ' + c.unit : ''); }
    });
  }
  var STATUS = { IDLE: 'Ready', RUNNING: 'Running', PAUSED: 'Paused', COMPLETED: 'Completed' };
  function syncTransport(x) {
    var e = x.eng, t = x.ui.tr;
    $('[data-a=play]', t).disabled = e.status === 'RUNNING';
    $('[data-a=play]', t).innerHTML = e.status === 'COMPLETED' ? '▶ Replay' : e.status === 'PAUSED' ? '▶ Resume' : '▶ Play';
    $('[data-a=pause]', t).disabled = e.status !== 'RUNNING';
    $('[data-a=step]', t).disabled = e.status === 'COMPLETED';
    var defaults = (x.def.controls || []).every(function (control) { return x.S.c[control.id] === control.value; });
    $('[data-a=reset]', t).disabled = e.status === 'IDLE' && defaults;
  }
  function setHTML(el, v) { if (el._v !== v) { el._v = v; el.innerHTML = v; } }
  function refresh(x, force, readoutOnly) {
    if (!readoutOnly) x.dirty = true;
    var e = x.eng, S = x.S; S.s = e.s; S.p = e.p; S.status = e.status; S.stageName = x.def.stages[e.s].name;
    var info = (x.impl && x.impl.info ? x.impl.info(S) : x.def.info ? x.def.info(S) : null) || {};
    var n = x.def.stages.length, stg = 'Stage ' + (e.s + 1) + ' of ' + n + ' — ' + x.def.stages[e.s].name;
    if (x.def.actions) stg = info.status || x.def.title;
    setHTML(x.ui.pill, x.def.actions ? esc(stg) + (info.short ? '<small>' + info.short + '</small>' : '') : esc(stg) + '<small>' + STATUS[e.status] + (info.short ? ' · ' + info.short : '') + '</small>');
    setHTML(x.ui.obsStage, x.def.actions ? esc(stg) : esc(stg) + ' · ' + STATUS[e.status]);
    setHTML(x.ui.obsText, info.obs || '');
    if (x.ui.sr._v !== stg) { x.ui.sr._v = stg; x.ui.sr.textContent = stg + '. ' + (info.obs || '').replace(/<[^>]+>/g, ''); }
    setHTML(x.ui.readings, (info.readings || []).map(function (r) { return '<div class="reading"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>'; }).join(''));
    setHTML(x.ui.eq, info.eq || '');
    setHTML(x.ui.why, info.why ? '<b>Why it happens:</b> ' + info.why : '');
    setHTML(x.ui.notice, info.notice || '');
    var lg = info.legend || (typeof x.def.legend === 'function' ? x.def.legend(S) : x.def.legend);
    if (lg && x.def.legendView && x.def.legendView !== S.view) lg = null;
    setHTML(x.ui.legend, lg ? lg.map(function (q) { return '<span><i style="background:' + q[0] + '"></i>' + q[1] + '</span>'; }).join('') : '');
    x.ui.legend.style.display = lg ? '' : 'none';
    x.ui.prog.style.width = (e.progress() * 100).toFixed(1) + '%';
    setHTML(x.ui.st, STATUS[e.status]);
    if (x.ui.graph && info.plot) L.plot(x.ui.graph, info.plot);
    // stage pill sits just under the (possibly wrapped) toolbar
    x.ui.pill.style.top = (x.ui.bar.offsetTop + x.ui.bar.offsetHeight + 6) + 'px';
    // position legend / note above the transport bar
    if (x.ui.acts) x.def.actions.forEach(function (a) {
      var b = $('[data-act=' + a.id + ']', x.ui.acts), st = x.impl && x.impl.action ? x.impl.action(a.id, S) : {};
      setHTML(b, esc(st.label || a.label)); b.disabled = !!st.disabled; b.classList.toggle('next', !!st.next);
    });
    if (x.inv && !readoutOnly) x.inv.update();
    var th = room(x) || (x.ui.acts || x.ui.tr).offsetHeight + 16;
    x.ui.legend.style.bottom = th + 'px'; x.ui.note.style.bottom = th + 'px';
    if (force) syncTransport(x);
  }
  function ensureBuilt(x) {
    if (x.built) return; x.built = true;
    x.stage = new L.Stage(x.vis, { view: x.def.view, fov: x.def.fov });
    x.stage.viewFor = function () { return viewFor(x); };
    x.stage.onInteract = function () { syncBar(x); };
    x.impl = x.def.build(x.stage, x.S, L) || {};
    x.impl.select && x.S.sel && x.impl.select(x.S.sel, x.S);
    fullReset(x, false);
    x.impl.view && x.impl.view(x.S.view, x.S);
    x.stage.setView(viewFor(x), true);
    syncSel(x); syncBar(x); syncControls(x); syncTransport(x);
    refresh(x, true);
  }

  /* ---------------- tabs ---------------- */
  var tabs = $$('.tabs [role=tab]');
  function show(page, focus, updateAddress) {
    tabs.forEach(function (b) { var on = b.dataset.page === page; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; var s = document.getElementById(b.dataset.page); if (s) s.hidden = !on; if (on && focus) b.focus(); });
    active = X[page] || null;
    if (isFull) { putBack(); if (active) pickUp(active); }
    if (active) { ensureBuilt(active); var cv = L.renderer().domElement; if (cv.parentNode !== active.vis) active.vis.insertBefore(cv, active.vis.firstChild); syncTransport(active); refresh(active, true); }
    if (updateAddress !== false) {
      try { history.replaceState(null, '', '#' + page); } catch (e) {}
    }
  }
  tabs.forEach(function (b, i) {
    b.addEventListener('click', function () { show(b.dataset.page); });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); var n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; show(n.dataset.page, true); }
      if (e.key === 'Home') { e.preventDefault(); show(tabs[0].dataset.page, true); } if (e.key === 'End') { e.preventDefault(); show(tabs[tabs.length - 1].dataset.page, true); }
    });
  });
  /* keyboard shortcuts inside a visual: space = play/pause, → = step, R = reset */
  document.addEventListener('keydown', function (e) {
    if (!active || !active.vis.contains(document.activeElement) || e.target.tagName === 'BUTTON') return;
    if (e.key === ' ') {
      e.preventDefault();
      $('[data-a=' + (active.eng.status === 'RUNNING' ? 'pause' : 'play') + ']', active.ui.tr).click();
    }
  });

  /* ---------------- full screen ---------------- */
  /* the Play bar, choices and controls of the open experiment move into a floating panel. Where the browser or portal refuses real full screen, the lab fills its own frame */
  var isFull = false, held = null, float = h('div', { class: 'float' });
  float.innerHTML = '<div class="fnav" role="group" aria-label="Experiments"><button class="btn prev" type="button"></button><button class="btn exp" type="button" aria-expanded="true">Hide controls</button><button class="btn next" type="button"></button></div><div class="fdock"></div>';
  var dock = $('.fdock', float), expBtn = $('.exp', float);
  function room(x) { /* space the picture must leave free for the panel; returns the height below the legend */
    if (!isFull || x !== held) { if (x.stage) x.stage.foot = x.stage.side = 0; return 0; }
    var split = innerHeight <= 520 && innerWidth > 640 && !dock.hidden && !!dock.children.length; document.body.classList.toggle('split', split);
    var side = split ? float.offsetWidth + 8 : 0, foot = split ? 0 : float.offsetHeight + 8;
    x.vis.style.setProperty('--side', side + 'px'); if (x.stage) { x.stage.side = side; x.stage.foot = foot; }
    return foot + 8;
  }
  function putBack() {
    if (!held) return; var x = held, u = x.ui; held = null;
    if (u.cc) x.panel.insertBefore(u.cc, x.panel.firstChild); x.panel.insertBefore(u.c1, x.panel.firstChild);
    if (u.acts) x.vis.insertBefore(u.acts, u.tr); else x.vis.insertBefore(u.tr, u.sr);
    float.remove(); x.vis.style.removeProperty('--side'); room(x);
  }
  function pickUp(x) {
    var u = x.ui, bar = u.acts || u.tr; held = x;
    if (bar.style.display !== 'none') dock.appendChild(bar);
    if (x.def.select) dock.appendChild(u.c1);
    if (u.cc) { u.cc.classList.add('c-ctl'); dock.appendChild(u.cc); }
    expBtn.hidden = !dock.children.length;
    var i = tabs.findIndex(function (t) { return t.dataset.page === x.def.id; });
    [['.prev', -1, 'Previous'], ['.next', 1, 'Next']].forEach(function (q) {
      var b = $(q[0], float), t = tabs[i + q[1]], name = t ? t.lastChild.textContent.trim() : ''; b.disabled = !t;
      b.innerHTML = (q[1] < 0 ? '‹ ' : '') + q[2] + '<span>' + (t ? ': ' + esc(name) : '') + '</span>' + (q[1] > 0 ? ' ›' : '');
      b.setAttribute('aria-label', t ? q[2] + ' experiment: ' + name : 'No ' + q[2].toLowerCase() + ' experiment');
      b.onclick = function () { show(t.dataset.page); };
    });
    x.vis.appendChild(float);
  }
  function setFull(on) {
    if (on === isFull || !active) return; isFull = on; document.body.classList.toggle('full', on); putBack(); if (on) { pickUp(active); } else document.body.classList.remove('split');
    $$('[data-a=full]').forEach(function (b) { b.textContent = on ? 'Exit full screen' : '⛶ Full screen'; b.setAttribute('aria-pressed', String(on)); });
    refresh(active, true);
  }
  function toggleFull() {
    var on = !isFull; setFull(on);
    if (on && document.fullscreenEnabled) document.documentElement.requestFullscreen().catch(function () {}); else if (!on && document.fullscreenElement) document.exitFullscreen();
  }
  expBtn.addEventListener('click', function () { dock.hidden = !dock.hidden; expBtn.textContent = dock.hidden ? 'Perform experiment' : 'Hide controls'; expBtn.setAttribute('aria-expanded', String(!dock.hidden)); refresh(active, true); });
  document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement) setFull(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isFull) { if (document.fullscreenElement) document.exitFullscreen(); else setFull(false); } });

  /* ---------------- animation loop (single) ---------------- */
  var lastT = 0;
  document.addEventListener('visibilitychange', function () {
    lastT = 0;
    if (active) active.dirty = true;
  });
  function loop(ts) {
    requestAnimationFrame(loop);
    var dt = lastT ? Math.max(0, (ts - lastT) / 1000) : 0.016; lastT = ts;
    if (!active || !active.built || document.hidden) return;
    var x = active, e = x.eng, s0 = e.s, st0 = e.status, stage = x.stage;
    var wasRunning = st0 === 'RUNNING';
    if (wasRunning) e.tick(Math.min(dt, 0.50));
    x.S.s = e.s; x.S.p = e.p; x.S.status = e.status;
    var busy = !!(x.impl.busy && x.impl.busy(x.S));
    if (busy) x.impl.tick(Math.min(dt, 0.1), x.S);
    if (x.wasBusy && !(x.impl.busy && x.impl.busy(x.S))) refresh(x, true);
    x.wasBusy = busy;
    if (e.s !== s0 || e.status !== st0) refresh(x, true);
    else if ((wasRunning || busy) && x.def.liveReadout !== false && ts - (x.lastReadout || 0) > 200) {
      x.lastReadout = ts;
      refresh(x, false, true);
    }
    if (wasRunning) x.ui.prog.style.width = (e.progress() * 100).toFixed(1) + '%';
    var sceneMoves = busy || wasRunning && (!x.impl.animateFrame || x.impl.animateFrame(x.S));
    if (!x.dirty && !sceneMoves && !stage.cameraIsMoving()) return;
    if (x.dirty) stage.shadowDirty = true;
    if (wasRunning && x.impl.tick) x.impl.tick(Math.min(dt, 0.05), x.S);
    x.impl.apply && x.impl.apply(x.S);
    stage.render(Math.min(dt, 0.05), x.S.view);
    x.dirty = false;
  }

  /* ---------------- start ---------------- */
  EXPS.forEach(buildExperiment);
  var start = (location.hash || '').slice(1);
  if (!document.getElementById(start) || !tabs.some(function (t) { return t.dataset.page === start; })) start = tabs[0].dataset.page;
  show(start, false, false);
  LabKit.fitStage('.lab>.visual');
  requestAnimationFrame(loop);
  window.addEventListener('resize', function () { if (active) refresh(active, true); });
  if (window.ResizeObserver) {
    var resize = new ResizeObserver(function (entries) {
      if (active && entries.some(function (entry) { return entry.target === active.vis; })) refresh(active, true);
    });
    Object.values(X).forEach(function (x) { resize.observe(x.vis); });
  }
  LAB._debug = { X: X, show: show };
})();

