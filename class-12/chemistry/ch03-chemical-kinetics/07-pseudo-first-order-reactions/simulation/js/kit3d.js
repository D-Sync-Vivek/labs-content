/*
 * common.js — shared Three.js lab kit (classic script, works from file://).
 * One WebGL renderer is shared by every experiment tab; only the visible tab renders.
 *
 *   LAB3D.Stage      scene + camera + lights + orbit/zoom/spin + leader-line labels for one experiment
 *   LAB3D.Engine     IDLE / RUNNING / PAUSED / COMPLETED state machine with a stage index
 *   LAB3D.M          model library: bench, glassware (any lathe profile) with liquid, thermometer,
 *                    hot plate, stand, balance, manometer, piston, particles, bubbles, vapour …
 *   LAB3D.plot       small 2D graph helper for the panel
 */
(function () {
  'use strict';
  var L = (window.LAB3D = {});
  /* registry filled by each lab's sim.js and read by main.js */
  window.LAB = { id: '', experiments: [], experiment: function (d) { this.experiments.push(d); return d; } };
  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  L.RM = RM;
  var TAU = Math.PI * 2;
  L.clamp = function (x, a, b) { return x < a ? a : x > b ? b : x; };
  L.lerp = function (a, b, t) { return a + (b - a) * t; };
  L.smooth = function (t) { t = L.clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  L.fmt = function (x, d) { if (!isFinite(x)) return '—'; return Number(x.toFixed(d == null ? 0 : d)).toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };
  /* seeded random so Reset reproduces the same arrangement */
  L.rng = function (seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };

  /* ---------------- shared renderer + environment ---------------- */
  var R = null, ENV = null;
  L.renderer = function () {
    if (R) return R;
    R = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    // performance: cap resolution (1.5x looks sharp; 2x costs ~78 % more pixels); lowered further on slow devices
    L.maxDPR = Math.min(window.devicePixelRatio || 1, 1.5); L.dpr = L.maxDPR;
    R.setPixelRatio(L.dpr);
    R.outputColorSpace = THREE.SRGBColorSpace;
    R.toneMapping = THREE.ACESFilmicToneMapping;
    R.toneMappingExposure = 1.05;
    R.shadowMap.enabled = true;
    R.shadowMap.type = THREE.PCFSoftShadowMap;
    R.domElement.className = 'gl';
    R.domElement.setAttribute('aria-hidden', 'true');
    return R;
  };
  L.env = function () {
    if (ENV) return ENV;
    var r = L.renderer(), env = new THREE.Scene();
    env.background = new THREE.Color(0xa9b6c8);
    function panel(w, h, c, x, y, z) { var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); }
    panel(8, 4, new THREE.Color(3.2, 3.1, 3.0), 0, 7, 3);        // ceiling softbox
    panel(4, 7, new THREE.Color(1.6, 1.8, 2.2), -8, 1, 2);       // cool window
    panel(4, 7, new THREE.Color(2.2, 2.0, 1.7), 8, 1, 1);        // warm side
    panel(10, 3, new THREE.Color(0.55, 0.6, 0.7), 0, -6, 0);     // bench bounce
    var pm = new THREE.PMREMGenerator(r);
    ENV = pm.fromScene(env, 0.04).texture; pm.dispose();
    return ENV;
  };

  /* ---------------- materials ---------------- */
  var MAT = (L.MAT = {});
  MAT.glass = function (o) {
    o = o || {};
    return new THREE.MeshPhysicalMaterial({ color: o.color || 0xeaf5ff, metalness: 0, roughness: 0.04, transparent: true, opacity: o.opacity || 0.3, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.5, side: THREE.DoubleSide, depthWrite: false, ior: 1.5 });
  };
  MAT.liquid = function (color, opacity) {
    return new THREE.MeshPhysicalMaterial({ color: color == null ? 0xcfe8ff : color, metalness: 0, roughness: 0.08, transparent: true, opacity: opacity == null ? 0.5 : opacity, clearcoat: 0.6, envMapIntensity: 1, side: THREE.DoubleSide, depthWrite: false });
  };
  MAT.metal = function (c, r) { return new THREE.MeshStandardMaterial({ color: c || 0xb9c0c8, metalness: 0.9, roughness: r == null ? 0.3 : r, envMapIntensity: 1.2 }); };
  MAT.plastic = function (c, r) { return new THREE.MeshStandardMaterial({ color: c, metalness: 0, roughness: r == null ? 0.45 : r }); };
  MAT.rubber = function (c) { return new THREE.MeshStandardMaterial({ color: c || 0x2b2b30, metalness: 0, roughness: 0.85 }); };

  /* ---------------- canvas textures ---------------- */
  L.canvasTex = function (w, h, draw, color) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var g = c.getContext('2d'); draw(g, w, h);
    var t = new THREE.CanvasTexture(c); if (color !== false) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4; t.userData = { canvas: c, g: g, draw: draw };
    return t;
  };

  /* ================= Stage ================= */
  function Stage(vis, opt) {
    opt = opt || {};
    var self = this;
    this.vis = vis; this.opt = opt;
    this.scene = new THREE.Scene();
    this.scene.environment = L.env();
    this.camera = new THREE.PerspectiveCamera(opt.fov || 36, 1, 0.02, 120);
    this.root = new THREE.Group(); this.scene.add(this.root);
    this.labels = []; this.labelsOn = true; this.spin = false; this.frameFns = [];
    // lights
    var hemi = new THREE.HemisphereLight(0xffffff, 0x8792a6, 0.7); this.scene.add(hemi);
    var key = new THREE.DirectionalLight(0xffffff, 1.55); key.position.set(3, 7, 4.5); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024); var sc = key.shadow.camera; sc.left = -5; sc.right = 5; sc.top = 5; sc.bottom = -5; sc.near = 0.5; sc.far = 25;
    key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02; key.shadow.radius = 4; this.scene.add(key); this.key = key;
    var fill = new THREE.DirectionalLight(0xcfe0ff, 0.45); fill.position.set(-4, 3, -3); this.scene.add(fill);
    // view
    this.home = Object.assign({ target: [0, 0.8, 0], dist: 6, theta: 0.45, phi: 1.12, minDist: 1.5, maxDist: 14, minPhi: 0.2, maxPhi: 1.48 }, opt.view || {});
    this.goal = {}; this.cur = {}; this.setView(this.home, true);
    // overlay for labels
    this.lblLayer = document.createElement('div'); this.lblLayer.className = 'lbls';
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); this.lblLayer.appendChild(this.svg);
    vis.appendChild(this.lblLayer);
    this._bindInput();
    this._t = 0;
  }
  L.Stage = Stage;
  Stage.prototype.setView = function (v, snap) {
    var h = this.home, g = this.goal;
    g.target = new THREE.Vector3().fromArray(v.target || h.target);
    g.dist = v.dist != null ? v.dist : h.dist; g.theta = v.theta != null ? v.theta : h.theta; g.phi = v.phi != null ? v.phi : h.phi;
    if (v.minDist != null) h.minDist = v.minDist; if (v.maxDist != null) h.maxDist = v.maxDist;
    if (snap || !this.cur.target) { this.cur.target = g.target.clone(); this.cur.dist = g.dist; this.cur.theta = g.theta; this.cur.phi = g.phi; }
  };
  Stage.prototype.resetView = function () { this.spin = false; this.setView(this.viewFor ? this.viewFor() : this.home); };
  Stage.prototype.zoom = function (f) { this.goal.dist = L.clamp(this.goal.dist * f, this.home.minDist, this.home.maxDist); };
  Stage.prototype._bindInput = function () {
    var self = this, vis = this.vis, ptrs = {}, last = null, pinch = 0;
    function isCanvas(e) { return e.target && e.target.tagName === 'CANVAS' && e.target.classList.contains('gl'); }
    vis.addEventListener('pointerdown', function (e) {
      if (!isCanvas(e)) return; ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      try { e.target.setPointerCapture(e.pointerId); } catch (_) {}
      self.spin = false; self.onInteract && self.onInteract();
      var k = Object.keys(ptrs); if (k.length === 2) { var a = ptrs[k[0]], b = ptrs[k[1]]; pinch = Math.hypot(a.x - b.x, a.y - b.y); }
    });
    vis.addEventListener('pointermove', function (e) {
      var p = ptrs[e.pointerId]; if (!p) return;
      var dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      var k = Object.keys(ptrs);
      if (k.length >= 2) { var a = ptrs[k[0]], b = ptrs[k[1]], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch > 0) self.zoom(pinch / d); pinch = d; return; }
      self.goal.theta -= dx * 0.008;
      if (e.pointerType === 'mouse' || e.pointerType === 'pen') self.goal.phi = L.clamp(self.goal.phi - dy * 0.006, self.home.minPhi, self.home.maxPhi);
    });
    function up(e) { delete ptrs[e.pointerId]; pinch = 0; }
    vis.addEventListener('pointerup', up); vis.addEventListener('pointercancel', up);
    vis.addEventListener('wheel', function (e) { if (!isCanvas(e)) return; e.preventDefault(); self.zoom(1 + L.clamp(e.deltaY, -100, 100) * 0.0012); }, { passive: false });
  };
  /* labels: at = Object3D | Vector3 | [x,y,z] | function()->Vector3 (world coords). opt: {prio, side:'L'|'R', view:'macro'|'particle'} */
  Stage.prototype.label = function (text, at, opt) {
    opt = opt || {};
    var el = document.createElement('div'); el.className = 'lbl'; el.innerHTML = text;
    this.lblLayer.appendChild(el);
    var line = document.createElementNS('http://www.w3.org/2000/svg', 'line'); line.setAttribute('stroke', '#6b7f95'); line.setAttribute('stroke-width', '1.3');
    var dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); dot.setAttribute('r', '3.2'); dot.setAttribute('fill', '#002147'); dot.setAttribute('stroke', '#fff'); dot.setAttribute('stroke-width', '1.2');
    this.svg.appendChild(line); this.svg.appendChild(dot);
    var lb = { el: el, line: line, dot: dot, at: at, prio: opt.prio || 1, side: opt.side, view: opt.view, offset: opt.offset, show: true, text: text, hot: false };
    lb.set = function (t) { if (t !== lb.text) { lb.text = t; el.innerHTML = t; } };
    lb.setHot = function (h) { if (h !== lb.hot) { lb.hot = h; el.classList.toggle('hot', h); } };
    this.labels.push(lb); return lb;
  };
  var _v = new THREE.Vector3();
  Stage.prototype._anchor = function (lb) {
    var a = lb.at;
    if (typeof a === 'function') { var r = a(); if (!r) return null; _v.copy(r); }
    else if (a && a.isObject3D) { if (!a.visible) return null; var vis = true; a.traverseAncestors(function (p) { if (!p.visible) vis = false; }); if (!vis) return null; a.getWorldPosition(_v); }
    else if (a && a.isVector3) _v.copy(a);
    else if (Array.isArray(a)) _v.fromArray(a);
    else return null;
    if (lb.offset) { _v.x += lb.offset[0]; _v.y += lb.offset[1]; _v.z += lb.offset[2]; }
    return _v;
  };
  Stage.prototype.layoutLabels = function (w, h, view) {
    var self = this, layer = this.lblLayer;
    layer.classList.toggle('off', !this.labelsOn);
    if (!this.labelsOn) return;
    var vr = this.vis.getBoundingClientRect();
    function rectTop(sel, fb) { var e = self.vis.querySelector(sel); if (!e || !e.offsetParent) return fb; var r = e.getBoundingClientRect(); return r; }
    var vb = rectTop('.viewbar', null), tr = rectTop('.transport', null), lg = rectTop('.legend', null), pill = rectTop('.stagepill', null);
    var top = vb ? vb.bottom - vr.top + 8 : 56;
    var botBase = tr ? tr.top - vr.top - 8 : h - 70;
    var items = { L: [], R: [] };
    this.camera.updateMatrixWorld();
    this.labels.forEach(function (lb) {
      var ok = lb.show && (!lb.view || lb.view === view);
      var p = ok ? self._anchor(lb) : null;
      if (p) { p = p.clone().project(self.camera); if (p.z > 1 || p.x < -1.05 || p.x > 1.05 || p.y < -1.05 || p.y > 1.05) p = null; }
      if (!p) { lb.el.style.display = 'none'; lb.line.style.display = 'none'; lb.dot.style.display = 'none'; return; }
      var x = (p.x + 1) / 2 * w, y = (1 - p.y) / 2 * h;
      var side = lb.side || (x < w / 2 ? 'L' : 'R');
      items[side].push({ lb: lb, x: x, y: y });
    });
    ['L', 'R'].forEach(function (sd) {
      var list = items[sd], lh = w < 520 ? 22 : 25, gap = 5;
      var t0 = top, b0 = botBase;
      if (sd === 'L' && lg) b0 = Math.min(b0, lg.top - vr.top - 6);
      if (sd === 'R' && pill) { var pt = pill.top - vr.top, pb = pill.bottom - vr.top; if (pt < h / 2) t0 = Math.max(t0, pb + 6); else b0 = Math.min(b0, pt - 6); }
      var cap = Math.max(0, Math.floor((b0 - t0 + gap) / (lh + gap)));
      if (list.length > cap) { list.sort(function (a, b) { return b.lb.prio - a.lb.prio; }); list.slice(cap).forEach(function (q) { q.lb.el.style.display = 'none'; q.lb.line.style.display = 'none'; q.lb.dot.style.display = 'none'; }); list = list.slice(0, cap); }
      list.sort(function (a, b) { return a.y - b.y; });
      var y = t0;
      list.forEach(function (q) { q.ty = Math.max(q.y - lh / 2, y); y = q.ty + lh + gap; });
      var over = y - gap - b0;
      if (over > 0) { var lim = b0 - lh; for (var i = list.length - 1; i >= 0; i--) { list[i].ty = Math.min(list[i].ty, lim); lim = list[i].ty - lh - gap; } }
      list.forEach(function (q) {
        var el = q.lb.el; el.style.display = ''; el.classList.toggle('r', sd === 'R');
        var ew = el.offsetWidth, ex = sd === 'L' ? 10 : w - 10 - ew;
        el.style.transform = 'translate(' + Math.round(ex) + 'px,' + Math.round(q.ty) + 'px)';
        var lx = sd === 'L' ? ex + ew : ex, ly = q.ty + lh / 2 - 1;
        var ln = q.lb.line, dt = q.lb.dot;
        ln.style.display = ''; dt.style.display = '';
        ln.setAttribute('x1', lx); ln.setAttribute('y1', ly); ln.setAttribute('x2', q.x); ln.setAttribute('y2', q.y);
        ln.setAttribute('stroke', q.lb.hot ? '#dc143c' : '#6b7f95');
        dt.setAttribute('cx', q.x); dt.setAttribute('cy', q.y); dt.setAttribute('fill', q.lb.hot ? '#dc143c' : '#002147');
      });
    });
  };
  /* performance: skip drawing while the 3D view is scrolled off-screen, and adapt resolution to the device */
  var perf = { t: 0, n: 0, slow: 0, fast: 0 };
  function adaptQuality(dt) {
    var r = L.renderer();
    perf.t += dt; perf.n++;
    if (perf.t < 1.5) return;                      // judge every ~1.5 s
    var avg = perf.t / perf.n; perf.t = 0; perf.n = 0;
    if (avg > 1 / 40) { perf.slow++; perf.fast = 0; } else if (avg < 1 / 57) { perf.fast++; perf.slow = 0; } else { perf.slow = perf.fast = 0; }
    var d = L.dpr;
    if (perf.slow >= 2 && d > 0.75) { d = Math.max(0.75, d - 0.25); perf.slow = 0; if (d <= 1 && r.shadowMap.type !== THREE.BasicShadowMap) { r.shadowMap.type = THREE.BasicShadowMap; r.shadowMap.needsUpdate = true; } }
    else if (perf.fast >= 4 && d < L.maxDPR) { d = Math.min(L.maxDPR, d + 0.25); perf.fast = 0; }
    if (d !== L.dpr) { L.dpr = d; r.setPixelRatio(d); var cv = r.domElement; cv._w = cv._h = 0; }
  }
  Stage.prototype.render = function (dt, view) {
    var r = L.renderer(), cv = r.domElement, w = this.vis.clientWidth, h = this.vis.clientHeight;
    if (!w || !h) return;
    var self = this;
    if (!this._io && window.IntersectionObserver) {
      this._io = new IntersectionObserver(function (en) { self._offscreen = !en[0].isIntersecting; });
      this._io.observe(this.vis);
    }
    if (this._offscreen) return;
    adaptQuality(dt);
    if (cv._w !== w || cv._h !== h) { r.setSize(w, h, false); cv._w = w; cv._h = h; }
    this.camera.aspect = w / h;
    // narrow screens: pull the camera back so the apparatus still fits
    var fit = w / h < 0.95 ? Math.min(1.6, 0.95 / (w / h)) : 1;
    this.camera.updateProjectionMatrix();
    if (this.spin && !RM) this.goal.theta += dt * 0.35;
    var c = this.cur, g = this.goal, k = 1 - Math.exp(-dt * 9);
    c.target.lerp(g.target, k); c.dist += (g.dist - c.dist) * k; c.theta += (g.theta - c.theta) * k; c.phi += (g.phi - c.phi) * k;
    var d = c.dist * fit, sp = Math.sin(c.phi);
    this.camera.position.set(c.target.x + d * sp * Math.sin(c.theta), c.target.y + d * Math.cos(c.phi), c.target.z + d * sp * Math.cos(c.theta));
    if (this.camera.position.y < 0.08) this.camera.position.y = 0.08;  // never below the bench top
    this.camera.lookAt(c.target);
    r.render(this.scene, this.camera);
    this.layoutLabels(w, h, view);
  };
  Stage.prototype.shadows = function (obj) {
    obj.traverse(function (m) { if (m.isMesh && !(m.material && m.material.transparent)) { m.castShadow = true; m.receiveShadow = true; } });
    return obj;
  };
  Stage.prototype.add = function (obj, shadow) { this.root.add(obj); if (shadow !== false) this.shadows(obj); return obj; };

  /* ================= Engine (animation state machine) ================= */
  function Engine(stages) { this.stages = stages; this.reset(); }
  L.Engine = Engine;
  Engine.prototype.reset = function () { this.status = 'IDLE'; this.s = 0; this.p = 0; this.t = 0; };
  Engine.prototype.play = function () { if (this.status === 'COMPLETED') this.reset(); this.status = 'RUNNING'; };
  Engine.prototype.pause = function () { if (this.status === 'RUNNING') this.status = 'PAUSED'; };
  Engine.prototype.step = function () {
    var n = this.stages.length;
    if (this.status === 'COMPLETED') return;
    if (this.s < n - 1) { this.s++; this.p = 0; this.status = 'PAUSED'; }
    else { this.p = 1; this.status = 'COMPLETED'; }
  };
  Engine.prototype.tick = function (dt) {
    if (this.status !== 'RUNNING') return false;
    var n = this.stages.length; this.t += dt;
    this.p += dt / (this.stages[this.s].dur || 2);
    while (this.p >= 1) {
      if (this.s < n - 1) { this.p -= 1; this.s++; }
      else { this.p = 1; this.status = 'COMPLETED'; break; }
    }
    return true;
  };
  /* overall progress 0..1 */
  Engine.prototype.progress = function () { var n = this.stages.length; return (this.s + this.p) / n; };

  /* ================= Models ================= */
  var M = (L.M = {});
  /* lab bench with a soft, slightly textured worktop */
  M.bench = function (o) {
    o = o || {};
    var w = o.w || 16, d = o.d || 10, g = new THREE.Group();
    var tex = L.canvasTex(512, 512, function (c, W, H) {
      c.fillStyle = '#cfd8e3'; c.fillRect(0, 0, W, H);
      var r = L.rng(7); for (var i = 0; i < 2600; i++) { c.fillStyle = 'rgba(' + (r() < .5 ? '255,255,255' : '90,110,140') + ',' + (0.03 + r() * 0.05) + ')'; c.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
    });
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(5, 3);
    var top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, metalness: 0.05 }));
    top.position.y = -0.06; top.receiveShadow = true; g.add(top);
    var edge = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.05, 0.05), MAT.plastic(0x7d8da3, 0.5)); edge.position.set(0, -0.03, d / 2); g.add(edge);
    return g;
  };
  /* profile helpers -------------------------------------------------- */
  function interp(prof, y) { // radius of a lathe profile at height y (profile listed bottom → top)
    for (var i = 1; i < prof.length; i++) {
      var a = prof[i - 1], b = prof[i];
      if (b[1] - a[1] < 1e-6) continue;
      if (y <= b[1] || i === prof.length - 1) { var t = L.clamp((y - a[1]) / (b[1] - a[1]), 0, 1); return a[0] + (b[0] - a[0]) * t; }
    }
    return prof[prof.length - 1][0];
  }
  M.interp = interp;
  /* glass vessel from a profile [[r,y],...] with a liquid that follows the inside */
  M.vessel = function (o) {
    var g = new THREE.Group(), prof = o.profile, wall = o.wall || 0.012;
    var pts = prof.map(function (p) { return new THREE.Vector2(p[0], p[1]); });
    var glass = new THREE.Mesh(new THREE.LatheGeometry(pts, o.seg || 64), MAT.glass(o.glass)); glass.renderOrder = 5; g.add(glass);
    // thicker glass base
    var base = new THREE.Mesh(new THREE.CylinderGeometry(Math.max(0.01, interp(prof, wall) - 0.004), Math.max(0.01, interp(prof, 0) - 0.004), wall, 48), MAT.glass({ opacity: 0.32 })); base.position.y = wall / 2; base.renderOrder = 5; g.add(base);
    var inner = o.inner || function (y) { return Math.max(0, interp(prof, y) - wall * 0.9); };
    var liq = new THREE.Mesh(new THREE.BufferGeometry(), MAT.liquid(o.liquidColor, o.liquidOpacity)); liq.renderOrder = 3; g.add(liq);
    var top = prof[prof.length - 1][1], bottom = o.bottom != null ? o.bottom : wall;
    g.glass = glass; g.liquid = liq; g.inner = inner; g.rimY = top; g.bottomY = bottom; g.level = -1;
    g.setLevel = function (y) {
      y = L.clamp(y, bottom, top - 0.01);
      if (Math.abs(y - g.level) < 1e-4) return; g.level = y;
      liq.visible = y > bottom + 0.002;
      var p = [new THREE.Vector2(0, bottom)], n = 18;
      for (var i = 0; i <= n; i++) { var yy = bottom + (y - bottom) * i / n; p.push(new THREE.Vector2(Math.max(0.001, inner(yy)), yy)); }
      p.push(new THREE.Vector2(0, y));
      liq.geometry.dispose(); liq.geometry = new THREE.LatheGeometry(p, 48);
    };
    /* extra liquid layer (e.g. an upper immiscible layer): layer.set(y0, y1) */
    g.addLayer = function (color, opacity) {
      var m = new THREE.Mesh(new THREE.BufferGeometry(), MAT.liquid(color, opacity)); m.renderOrder = 3; g.add(m); var a = -1, b = -1;
      m.set = function (y0, y1) {
        y0 = L.clamp(y0, bottom, top - 0.01); y1 = L.clamp(y1, y0, top - 0.01);
        if (Math.abs(y0 - a) < 1e-4 && Math.abs(y1 - b) < 1e-4) return; a = y0; b = y1; m.visible = y1 > y0 + 0.002;
        var p = [new THREE.Vector2(0, y0)], n = 14; for (var i = 0; i <= n; i++) { var yy = y0 + (y1 - y0) * i / n; p.push(new THREE.Vector2(Math.max(0.001, inner(yy) - 0.002), yy)); } p.push(new THREE.Vector2(0, y1));
        m.geometry.dispose(); m.geometry = new THREE.LatheGeometry(p, 48);
      };
      return m;
    };
    g.setLiquid = function (color, opacity) { if (color != null) liq.material.color.set(color); if (opacity != null) liq.material.opacity = opacity; };
    g.surfaceR = function () { return inner(g.level); };
    /* volume (in scene units³) up to y, for converting volumes ↔ heights */
    g.volumeTo = function (y) { var v = 0, n = 60; for (var i = 0; i < n; i++) { var a = bottom + (y - bottom) * i / n, b = bottom + (y - bottom) * (i + 1) / n, r = inner((a + b) / 2); v += Math.PI * r * r * (b - a); } return v; };
    g.levelForFraction = function (f) { var vt = g.volumeTo(top - 0.02), lo = bottom, hi = top - 0.02; for (var i = 0; i < 30; i++) { var m = (lo + hi) / 2; if (g.volumeTo(m) < f * vt) lo = m; else hi = m; } return (lo + hi) / 2; };
    if (o.level != null) g.setLevel(o.level);
    return g;
  };
  /* white graduation marks on the front of a vessel */
  M.grad = function (vessel, o) {
    var y0 = o.y0, y1 = o.y1, n = o.n || 10, h = y1 - y0, r = interp(vessel.userData.prof || o.prof, (y0 + y1) / 2) + 0.003;
    if (o.r) r = o.r;
    var tex = L.canvasTex(256, 512, function (c, W, H) {
      c.clearRect(0, 0, W, H); c.strokeStyle = '#ffffff'; c.fillStyle = '#ffffff'; c.lineWidth = 4; c.font = '700 34px system-ui'; c.textAlign = 'left';
      for (var i = 0; i <= n * 2; i++) {
        var y = H - 6 - (H - 12) * i / (n * 2), big = i % 2 === 0; c.beginPath(); c.moveTo(W * 0.38, y); c.lineTo(W * (big ? 0.62 : 0.52), y); c.stroke();
        if (big && o.labels && i > 0) c.fillText(o.labels(i / 2), W * 0.66, y + 11);
      }
    });
    var m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24, 1, true, -0.32, 0.64), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.9 }));
    m.position.y = y0 + h / 2; m.renderOrder = 6; vessel.add(m); return m;
  };
  /* ready-made glassware profiles (units ≈ decimetres) */
  M.beaker = function (o) {
    o = o || {}; var r = o.r || 0.5, h = o.h || 0.9;
    var prof = [[0, 0], [r - 0.03, 0], [r, 0.03], [r, h], [r + 0.035, h + 0.02]];
    var v = M.vessel(Object.assign({ profile: prof }, o)); v.userData.prof = prof; v.r = r; v.h = h;
    if (o.grad !== false) M.grad(v, { prof: prof, y0: h * 0.12, y1: h * 0.82, n: 5, labels: o.gradLabels || function (i) { return (i * (o.cap || 100) / 5) + ''; } });
    return v;
  };
  M.testTube = function (o) {
    o = o || {}; var r = o.r || 0.11, h = o.h || 1.1, prof = [];
    for (var i = 0; i <= 8; i++) { var a = -Math.PI / 2 + (Math.PI / 2) * i / 8; prof.push([r * Math.cos(a), r + r * Math.sin(a)]); }
    prof.push([r, h]); prof.push([r + 0.018, h + 0.012]);
    var v = M.vessel(Object.assign({ profile: prof, wall: 0.008, bottom: 0.008 }, o)); v.userData.prof = prof; v.r = r; v.h = h; return v;
  };
  M.conical = function (o) {
    o = o || {}; var R0 = o.r || 0.5, h = o.h || 0.95, rn = o.neck || 0.13, hb = h * 0.68;
    var prof = [[0, 0], [R0 - 0.04, 0], [R0, 0.04], [rn + 0.02, hb], [rn, hb + 0.06], [rn, h], [rn + 0.03, h + 0.02]];
    var v = M.vessel(Object.assign({ profile: prof }, o)); v.userData.prof = prof; v.r = R0; v.h = h; return v;
  };
  M.volumetric = function (o) {
    o = o || {}; var R0 = o.r || 0.42, h = o.h || 1.7, rn = o.neck || 0.07, prof = [[0, 0], [R0 * 0.55, 0]];
    for (var i = 1; i <= 12; i++) { var a = -Math.PI / 2 + Math.PI * 0.86 * i / 12; prof.push([R0 * Math.cos(a) + (i === 12 ? 0 : 0), R0 + R0 * Math.sin(a)]); }
    var yb = prof[prof.length - 1][1]; prof.push([rn, yb + 0.08]); prof.push([rn, h]); prof.push([rn + 0.025, h + 0.015]);
    prof[prof.length - 4][0] = Math.max(rn + 0.02, prof[prof.length - 4][0]);
    var v = M.vessel(Object.assign({ profile: prof }, o)); v.userData.prof = prof; v.r = R0; v.h = h;
    var markY = o.markY || (yb + 0.08 + (h - yb - 0.08) * 0.55);
    var mark = new THREE.Mesh(new THREE.TorusGeometry(rn + 0.004, 0.004, 6, 40), new THREE.MeshBasicMaterial({ color: 0xffffff })); mark.rotation.x = Math.PI / 2; mark.position.y = markY; v.add(mark);
    v.markY = markY; return v;
  };
  M.cylinder = function (o) { // measuring cylinder
    o = o || {}; var r = o.r || 0.18, h = o.h || 1.6;
    var prof = [[0, 0.06], [r - 0.01, 0.06], [r, 0.08], [r, h], [r + 0.03, h + 0.02]];
    var v = M.vessel(Object.assign({ profile: prof, bottom: 0.07 }, o)); v.userData.prof = prof; v.r = r; v.h = h;
    var foot = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.9, r * 2.1, 0.06, 6), MAT.glass({ opacity: 0.35 })); foot.position.y = 0.03; foot.renderOrder = 5; v.add(foot);
    M.grad(v, { prof: prof, y0: 0.15, y1: h * 0.95, n: 10, labels: o.gradLabels || function (i) { return (i * (o.cap || 100) / 10) + ''; } });
    return v;
  };
  /* rubber stopper / cap */
  M.stopper = function (r, h, color) { var m = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.08, r * 0.9, h || 0.12, 32), MAT.rubber(color)); return m; };
  /* thermometer: setT(°C) */
  M.thermometer = function (o) {
    o = o || {}; var len = o.len || 1.5, tMin = o.min != null ? o.min : -10, tMax = o.max != null ? o.max : 110, g = new THREE.Group();
    var tube = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, len, 20), MAT.glass({ opacity: 0.35 })); tube.position.y = len / 2 + 0.04; tube.renderOrder = 5; g.add(tube);
    var cap = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 8, 0, TAU, 0, Math.PI / 2), MAT.glass({ opacity: 0.35 })); cap.position.y = len + 0.04; g.add(cap);
    var col = o.color || 0xd3263b;
    var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 14), new THREE.MeshStandardMaterial({ color: col, roughness: 0.2, metalness: 0.1 })); bulb.position.y = 0.04; g.add(bulb);
    var colm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 10), new THREE.MeshStandardMaterial({ color: col, roughness: 0.25 })); g.add(colm);
    var scaleTex = L.canvasTex(128, 1024, function (c, W, H) {
      c.clearRect(0, 0, W, H); c.fillStyle = '#ffffffe8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1b2b40'; c.fillStyle = '#1b2b40'; c.font = '700 26px system-ui';
      var step = (tMax - tMin) > 60 ? 10 : 5;
      for (var T = Math.ceil(tMin / step) * step; T <= tMax; T += step) { var y = H - 20 - (H - 40) * (T - tMin) / (tMax - tMin); c.lineWidth = 3; c.beginPath(); c.moveTo(0, y); c.lineTo(36, y); c.stroke(); c.fillText(String(T), 42, y + 9); }
    });
    var plate = new THREE.Mesh(new THREE.PlaneGeometry(0.075, len * 0.9), new THREE.MeshBasicMaterial({ map: scaleTex, transparent: true })); plate.position.set(0.06, 0.04 + len * 0.05 + len * 0.45, 0); g.add(plate);
    var y0 = 0.04 + len * 0.05, span = len * 0.9;
    g.setT = function (T) { var f = L.clamp((T - tMin) / (tMax - tMin), 0.005, 1); colm.scale.y = f * span + 0.03; colm.position.y = 0.04 + (f * span + 0.03) / 2; g.T = T; };
    g.tipY = function () { return 0.04; }; g.topAt = function () { return new THREE.Vector3(0, y0 + span, 0); };
    g.setT(o.T != null ? o.T : 25);
    return g;
  };
  /* hot plate / magnetic stirrer: setHeat(0..1) */
  M.hotPlate = function (o) {
    o = o || {}; var g = new THREE.Group(), w = o.w || 1.2;
    var body = new THREE.Mesh(new THREE.BoxGeometry(w, 0.22, w * 1.05), MAT.plastic(0xeef1f5, 0.4)); body.position.y = 0.11; g.add(body);
    var front = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, 0.16, 0.02), MAT.plastic(0x2e3a4c, 0.5)); front.position.set(0, 0.11, w * 0.525 + 0.005); g.add(front);
    var plate = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.42, w * 0.42, 0.03, 48), new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.6, roughness: 0.35, emissive: 0x000000 })); plate.position.y = 0.235; g.add(plate);
    var ring = new THREE.Mesh(new THREE.TorusGeometry(w * 0.3, 0.012, 8, 48), new THREE.MeshStandardMaterial({ color: 0x552222, emissive: 0xff3a10, emissiveIntensity: 0 })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.252; g.add(ring);
    [-0.25, 0.25].forEach(function (x, i) { var k = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 20), MAT.plastic(i ? 0x1f74d6 : 0xdc143c, 0.4)); k.rotation.x = Math.PI / 2; k.position.set(x * w, 0.11, w * 0.525 + 0.04); g.add(k); g['knob' + i] = k; });
    var led = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), new THREE.MeshStandardMaterial({ color: 0x330000, emissive: 0xff2020, emissiveIntensity: 0 })); led.position.set(0, 0.15, w * 0.525 + 0.02); g.add(led);
    g.topY = 0.25;
    g.setHeat = function (f) { f = L.clamp(f, 0, 1); ring.material.emissiveIntensity = f * 2.2; plate.material.emissive.setRGB(0.45 * f, 0.08 * f, 0.02 * f); led.material.emissiveIntensity = f > 0.01 ? 2 : 0; g.knob0.rotation.z = -f * 4; };
    g.setStir = function (f) { g.knob1.rotation.z = -f * 4; };
    return g;
  };
  /* retort stand with a clamp at height y */
  M.stand = function (o) {
    o = o || {}; var g = new THREE.Group(), h = o.h || 2.2, m = MAT.metal(0x9aa3ad, 0.35);
    var base = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.06, 1.0), MAT.plastic(0x33404f, 0.6)); base.position.y = 0.03; g.add(base);
    var rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, h, 16), m); rod.position.set(0, h / 2, -0.3); g.add(rod);
    g.clamp = function (y, reach) { var c = new THREE.Group(); var arm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, reach || 0.5), m); arm.position.set(0, y, -0.3 + (reach || 0.5) / 2); c.add(arm); var boss = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 0.08), MAT.metal(0x5d6773, 0.4)); boss.position.set(0, y, -0.3); c.add(boss); var jaw = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.015, 8, 20, Math.PI * 1.5), MAT.rubber(0x8b2b2b)); jaw.rotation.x = Math.PI / 2; jaw.position.set(0, y, -0.3 + (reach || 0.5) + 0.05); c.add(jaw); g.add(c); return c; };
    return g;
  };
  /* digital balance: setText('12.50 g') */
  M.balance = function (o) {
    o = o || {}; var g = new THREE.Group();
    var body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.2, 1.2), MAT.plastic(0xf2f4f7, 0.35)); body.position.y = 0.1; g.add(body);
    var pan = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.025, 48), MAT.metal(0xd8dde3, 0.25)); pan.position.set(0, 0.215, -0.08); g.add(pan);
    var lcdTex = L.canvasTex(256, 64, function (c, W, H) { c.fillStyle = '#b9d8a6'; c.fillRect(0, 0, W, H); });
    var draw = function (t) { var c = lcdTex.userData.g, W = 256, H = 64; c.fillStyle = '#b9d8a6'; c.fillRect(0, 0, W, H); c.fillStyle = '#1c2a12'; c.font = '700 42px ui-monospace,monospace'; c.textAlign = 'right'; c.fillText(t, W - 12, 47); lcdTex.needsUpdate = true; };
    var lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.115), new THREE.MeshBasicMaterial({ map: lcdTex })); lcd.position.set(0, 0.12, 0.601); g.add(lcd);
    var last = ''; g.setText = function (t) { if (t !== last) { last = t; draw(t); } }; g.setText('0.00 g');
    g.panY = 0.23; g.panZ = -0.08; g.lcd = lcd; return g;
  };
  /* U-tube manometer filled with mercury; setDiff(h) raises the open arm by h (scene units) */
  M.manometer = function (o) {
    o = o || {}; var g = new THREE.Group(), w = o.w || 0.34, h = o.h || 1.3, r = 0.035;
    var path = new THREE.CurvePath();
    path.add(new THREE.LineCurve3(new THREE.Vector3(-w / 2, h, 0), new THREE.Vector3(-w / 2, 0.15, 0)));
    path.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-w / 2, 0.15, 0), new THREE.Vector3(-w / 2, 0, 0), new THREE.Vector3(0, 0, 0)));
    path.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(w / 2, 0, 0), new THREE.Vector3(w / 2, 0.15, 0)));
    path.add(new THREE.LineCurve3(new THREE.Vector3(w / 2, 0.15, 0), new THREE.Vector3(w / 2, h, 0)));
    var tube = new THREE.Mesh(new THREE.TubeGeometry(path, 80, r, 16, false), MAT.glass({ opacity: 0.3 })); tube.renderOrder = 5; g.add(tube);
    var hg = MAT.metal(0xc9ced6, 0.12);
    var bottomU = new THREE.Mesh(new THREE.TubeGeometry(path, 80, r * 0.78, 12, false), hg);
    // only show the U part of the inner tube as mercury: clip with drawRange of the curved section
    var idx = bottomU.geometry.index.count; bottomU.geometry.setDrawRange(Math.floor(idx * 0.33), Math.floor(idx * 0.34)); g.add(bottomU);
    var colL = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.78, r * 0.78, 1, 14), hg), colR = colL.clone();
    g.add(colL); g.add(colR);
    var scaleTex = L.canvasTex(64, 512, function (c, W, H) { c.fillStyle = '#ffffffee'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1b2b40'; c.lineWidth = 2; for (var i = 0; i <= 40; i++) { var y = H - 4 - (H - 8) * i / 40; c.beginPath(); c.moveTo(0, y); c.lineTo(i % 5 ? 18 : 34, y); c.stroke(); } });
    var plate = new THREE.Mesh(new THREE.PlaneGeometry(0.12, h - 0.15), new THREE.MeshStandardMaterial({ map: scaleTex, roughness: 0.6 })); plate.position.set(0, 0.15 + (h - 0.15) / 2, -0.06); g.add(plate);
    var base0 = o.base || h * 0.42;
    g.setDiff = function (d) { d = L.clamp(d, -base0 + 0.17, h - base0 - 0.05); var yl = base0 - d / 2, yr = base0 + d / 2; colL.scale.y = yl - 0.12; colL.position.set(-w / 2, 0.12 + (yl - 0.12) / 2, 0); colR.scale.y = yr - 0.12; colR.position.set(w / 2, 0.12 + (yr - 0.12) / 2, 0); g.diff = d; g.yl = yl; g.yr = yr; };
    g.setDiff(0); g.w = w; g.h = h; return g;
  };
  /* tube following points (rubber tubing, glass delivery tube…) */
  M.tube = function (pts, r, mat) { var c = new THREE.CatmullRomCurve3(pts.map(function (p) { return new THREE.Vector3().fromArray(p); })); var m = new THREE.Mesh(new THREE.TubeGeometry(c, Math.max(20, pts.length * 12), r || 0.03, 12, false), mat || MAT.rubber(0x6b3a2a)); return m; };
  /* gas syringe / piston-cylinder: setPiston(y) */
  M.piston = function (o) {
    o = o || {}; var g = new THREE.Group(), r = o.r || 0.42, h = o.h || 1.5;
    var v = M.vessel({ profile: [[0, 0], [r - 0.02, 0], [r, 0.02], [r, h], [r + 0.03, h + 0.02]], liquidColor: o.liquidColor, level: o.level || 0.4 }); g.add(v); g.vessel = v;
    var pist = new THREE.Group();
    var disk = new THREE.Mesh(new THREE.CylinderGeometry(r - 0.012, r - 0.012, 0.09, 48), MAT.metal(0x9aa6b4, 0.35)); pist.add(disk);
    var seal = new THREE.Mesh(new THREE.TorusGeometry(r - 0.015, 0.014, 8, 48), MAT.rubber(0x1d1d22)); seal.rotation.x = Math.PI / 2; seal.position.y = -0.03; pist.add(seal);
    var rod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.7, 16), MAT.metal(0xc4ccd6, 0.25)); rod.position.y = 0.4; pist.add(rod);
    var plat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 32), MAT.metal(0x6f7a87, 0.4)); plat.position.y = 0.76; pist.add(plat);
    g.add(pist); g.pist = pist; g.platY = 0.78;
    var weights = []; g.setWeights = function (n) { while (weights.length < n) { var wt = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.09, 32), MAT.metal(0x3b4552, 0.45)); wt.castShadow = true; pist.add(wt); weights.push(wt); } weights.forEach(function (w, i) { w.visible = i < n; w.position.y = 0.8 + 0.045 + i * 0.095; }); };
    g.setPiston = function (y) { pist.position.y = y; g.py = y; };
    g.setPiston(o.y || h * 0.8); g.r = r; g.h = h; return g;
  };
  /* bottle (lathe) with optional cap */
  M.bottle = function (o) {
    o = o || {}; var r = o.r || 0.32, h = o.h || 1.4, rn = o.neck || 0.1;
    var prof = [[0, 0], [r * 0.85, 0], [r, 0.06], [r, h * 0.6], [r * 0.9, h * 0.68], [rn + 0.03, h * 0.84], [rn, h * 0.92], [rn, h], [rn + 0.015, h + 0.01]];
    var v = M.vessel(Object.assign({ profile: prof, glass: { color: o.tint || 0xd9f2e2, opacity: 0.26 } }, o)); v.userData.prof = prof; v.r = r; v.h = h;
    var cap = new THREE.Mesh(new THREE.CylinderGeometry(rn + 0.03, rn + 0.03, 0.1, 24), MAT.plastic(o.capColor || 0xdc143c, 0.35)); cap.position.y = h + 0.04; v.add(cap); v.cap = cap;
    return v;
  };
  M.spatula = function () { var g = new THREE.Group(), m = MAT.metal(0xcfd5dc, 0.2); var s = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.012, 0.05), m); g.add(s); var b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 8, 0, TAU, 0, Math.PI / 2), m); b.scale.set(1, 0.35, 0.8); b.rotation.x = Math.PI; b.position.x = 0.5; g.add(b); return g; };
  M.rod = function (len) { var m = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, len || 1.2, 12), MAT.glass({ opacity: 0.5 })); m.renderOrder = 6; return m; };
  /* watch glass with a heap of crystals */
  M.watchGlass = function (o) {
    o = o || {}; var g = new THREE.Group();
    var wg = new THREE.Mesh(new THREE.SphereGeometry(0.4, 32, 10, 0, TAU, Math.PI * 0.78, Math.PI * 0.22), MAT.glass({ opacity: 0.3 })); wg.position.y = 0.33; g.add(wg);
    g.heap = M.crystals({ n: o.n || 60, color: o.color || 0xffffff, size: o.size || 0.035, r: 0.22, y: 0.03, seed: o.seed || 3 }); g.add(g.heap);
    return g;
  };
  /* crystal heap (instanced little cubes); setAmount(0..1) */
  M.crystals = function (o) {
    o = o || {}; var n = o.n || 80, rnd = L.rng(o.seed || 11), s = o.size || 0.03;
    var mat = new THREE.MeshPhysicalMaterial({ color: o.color || 0xffffff, roughness: 0.25, metalness: 0, transmission: 0, clearcoat: 0.8, transparent: !!o.opacity, opacity: o.opacity || 1 });
    var im = new THREE.InstancedMesh(new THREE.BoxGeometry(s, s, s), mat, n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    var pos = [];
    for (var i = 0; i < n; i++) { var a = rnd() * TAU, rr = Math.sqrt(rnd()) * (o.r || 0.2), hh = (1 - rr / (o.r || 0.2)) * (o.heap || 0.12) * rnd(); pos.push([Math.cos(a) * rr, (o.y || 0) + hh + s / 2, Math.sin(a) * rr, rnd() * 3, rnd() * 3, 0.6 + rnd() * 0.8]); }
    im.setAmount = function (f) { var k = Math.round(L.clamp(f, 0, 1) * n); im.count = k; };
    pos.forEach(function (p, i) { e.set(p[3], p[4], 0); q.setFromEuler(e); m4.compose(new THREE.Vector3(p[0], p[1], p[2]), q, new THREE.Vector3(p[5], p[5], p[5])); im.setMatrixAt(i, m4); });
    im.castShadow = true; im.pos = pos; return im;
  };

  /* ---------------- particles (atoms / ions / molecules as spheres) ----------------
     sw = M.swarm({types:[{color,r}], max:300})
     p = sw.add(type, [x,y,z], {region, target:[x,y,z], k})   region = {cyl:[cx,cz,r,y0,y1]} | {box:[x0,y0,z0,x1,y1,z1]}
     sw.tick(dt, speed)  — free particles jiggle/bounce; particles with a target glide to it */
  var SPH = null;
  M.swarm = function (o) {
    var g = new THREE.Group(), types = o.types, max = o.max || 400, parts = [], meshes = [];
    SPH = SPH || new THREE.SphereGeometry(1, 18, 12);
    types.forEach(function (t, i) {
      var mat = new THREE.MeshStandardMaterial({ color: t.color, roughness: 0.32, metalness: 0.05, emissive: t.emissive || 0x000000, transparent: t.opacity != null, opacity: t.opacity == null ? 1 : t.opacity });
      var im = new THREE.InstancedMesh(SPH, mat, max); im.count = 0; im.frustumCulled = false; im.castShadow = false; g.add(im); meshes.push(im);
    });
    var rnd = L.rng(o.seed || 5), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pv = new THREE.Vector3();
    g.parts = parts; g.meshes = meshes; g.rnd = rnd;
    g.addP = function (type, pos, opt) {
      opt = opt || {};
      var p = { type: type, p: new THREE.Vector3().fromArray(pos), v: new THREE.Vector3((rnd() - 0.5), (rnd() - 0.5), (rnd() - 0.5)).multiplyScalar(opt.v0 == null ? 0.3 : opt.v0), region: opt.region || null, target: opt.target ? new THREE.Vector3().fromArray(opt.target) : null, k: opt.k || 3, s: opt.s || 1, visible: true, data: opt.data || {} };
      parts.push(p); return p;
    };
    g.clear = function () { parts.length = 0; meshes.forEach(function (m) { m.count = 0; }); };
    function bounce(p) {
      var r = p.region; if (!r) return;
      if (r.cyl) { var c = r.cyl, dx = p.p.x - c[0], dz = p.p.z - c[1], d = Math.sqrt(dx * dx + dz * dz), rad = c[2]; if (d > rad) { var nx = dx / d, nz = dz / d; p.p.x = c[0] + nx * rad; p.p.z = c[1] + nz * rad; var vn = p.v.x * nx + p.v.z * nz; if (vn > 0) { p.v.x -= 2 * vn * nx; p.v.z -= 2 * vn * nz; } } if (p.p.y < c[3]) { p.p.y = c[3]; p.v.y = Math.abs(p.v.y); } if (p.p.y > c[4]) { p.p.y = c[4]; p.v.y = -Math.abs(p.v.y); } }
      else if (r.box) { var b = r.box; ['x', 'y', 'z'].forEach(function (ax, i) { if (p.p[ax] < b[i]) { p.p[ax] = b[i]; p.v[ax] = Math.abs(p.v[ax]); } if (p.p[ax] > b[i + 3]) { p.p[ax] = b[i + 3]; p.v[ax] = -Math.abs(p.v[ax]); } }); }
    }
    g.tick = function (dt, speed) {
      speed = speed == null ? 1 : speed;
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        if (p.target) { var k = 1 - Math.exp(-dt * p.k); p.p.lerp(p.target, k); if (p.jit) { p.p.x += (rnd() - 0.5) * p.jit * dt * 60 * 0.02; p.p.y += (rnd() - 0.5) * p.jit * dt * 60 * 0.02; p.p.z += (rnd() - 0.5) * p.jit * dt * 60 * 0.02; } continue; }
        // random-walk velocity (Brownian-like), speed scales with temperature
        p.v.x += (rnd() - 0.5) * 2.2 * dt * speed; p.v.y += (rnd() - 0.5) * 2.2 * dt * speed; p.v.z += (rnd() - 0.5) * 2.2 * dt * speed;
        var vm = p.v.length(), vmax = 0.35 * speed + 0.02; if (vm > vmax) p.v.multiplyScalar(vmax / vm);
        if (p.g) p.v.y -= p.g * dt;
        p.p.addScaledVector(p.v, dt);
        bounce(p);
      }
    };
    g.sync = function () {
      var cnt = types.map(function () { return 0; });
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i]; if (!p.visible) continue; var t = p.type, im = meshes[t], rr = (types[t].r || 0.05) * p.s;
        sc.set(rr, rr, rr); m4.compose(p.p, q, sc); im.setMatrixAt(cnt[t]++, m4);
      }
      meshes.forEach(function (im, t) { im.count = cnt[t]; im.instanceMatrix.needsUpdate = true; });
    };
    g.byType = function (t) { return parts.filter(function (p) { return p.type === t; }); };
    return g;
  };
  /* rising bubbles inside a liquid column: b.tick(dt, rate, surfaceY) with spawn(fn)->[x,y,z] */
  M.bubbles = function (o) {
    var max = o.max || 160, g = new THREE.Group(), list = [], rnd = L.rng(o.seed || 9);
    var mat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.55, clearcoat: 1, envMapIntensity: 2, depthWrite: false });
    var im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), mat, max); im.count = 0; im.frustumCulled = false; im.renderOrder = 4; g.add(im);
    var m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), acc = 0;
    g.clear = function () { list.length = 0; im.count = 0; acc = 0; };
    g.tick = function (dt, rate, top) {
      acc += dt * rate;
      while (acc >= 1 && list.length < max) { acc -= 1; var s = o.spawn(rnd); list.push({ p: new THREE.Vector3().fromArray(s), r: (o.size || 0.02) * (0.6 + rnd() * 0.8), v: (o.speed || 0.5) * (0.7 + rnd() * 0.6), w: rnd() * TAU }); }
      if (acc > 1) acc = 1;
      for (var i = list.length - 1; i >= 0; i--) { var b = list[i]; b.p.y += b.v * dt; b.w += dt * 6; b.p.x += Math.sin(b.w) * 0.0015; b.r *= 1 + dt * 0.25; if (b.p.y > (typeof top === 'function' ? top(b.p) : top)) list.splice(i, 1); }
      for (i = 0; i < list.length; i++) { sc.set(list[i].r, list[i].r, list[i].r); m4.compose(list[i].p, q, sc); im.setMatrixAt(i, m4); }
      im.count = list.length; im.instanceMatrix.needsUpdate = true;
    };
    g.count = function () { return list.length; };
    return g;
  };
  /* soft vapour / steam puffs: v.tick(dt, rate) */
  var PUFF = null;
  M.vapor = function (o) {
    PUFF = PUFF || L.canvasTex(64, 64, function (c) { var r = c.createRadialGradient(32, 32, 2, 32, 32, 30); r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); });
    var g = new THREE.Group(), list = [], rnd = L.rng(o.seed || 21), acc = 0, max = o.max || 40;
    for (var i = 0; i < max; i++) { var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF, color: o.color || 0xffffff, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; g.add(s); list.push({ s: s, life: 0, alive: false }); }
    g.clear = function () { list.forEach(function (q) { q.alive = false; q.s.visible = false; }); acc = 0; };
    g.tick = function (dt, rate) {
      acc += dt * rate;
      list.forEach(function (q) {
        if (!q.alive && acc >= 1) { acc -= 1; var p = o.spawn(rnd); q.alive = true; q.life = 0; q.s.position.fromArray(p); q.vx = (rnd() - 0.5) * 0.08; q.s.visible = true; }
        if (!q.alive) return; q.life += dt / (o.life || 2.5);
        if (q.life >= 1) { q.alive = false; q.s.visible = false; return; }
        q.s.position.y += dt * (o.rise || 0.25); q.s.position.x += q.vx * dt; var sz = (o.size || 0.25) * (0.5 + q.life * 1.4); q.s.scale.set(sz, sz, sz); q.s.material.opacity = (o.opacity || 0.5) * Math.sin(q.life * Math.PI);
      });
      if (acc > 2) acc = 2;
    };
    return g;
  };
  /* flame for a burner: f.set(0..1) and f.tick(t) */
  M.flame = function () {
    var g = new THREE.Group();
    var outer = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.42, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0x4c8dff, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    var inner = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.2, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0x9fd0ff, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    outer.position.y = 0.21; inner.position.y = 0.1; g.add(outer); g.add(inner);
    g.level = 1; g.set = function (f) { g.level = f; g.visible = f > 0.01; };
    g.tick = function (t) { var f = g.level * (1 + 0.07 * Math.sin(t * 31) + 0.05 * Math.sin(t * 17)); g.scale.set(0.7 + 0.3 * g.level, f, 0.7 + 0.3 * g.level); };
    return g;
  };
  M.burner = function () {
    var g = new THREE.Group(), m = MAT.metal(0x8f99a5, 0.35);
    var base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.08, 32), MAT.metal(0x3b4552, 0.5)); base.position.y = 0.04; g.add(base);
    var barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.6, 24), m); barrel.position.y = 0.38; g.add(barrel);
    var collar = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.08, 24), MAT.metal(0xb08d3a, 0.3)); collar.position.y = 0.16; g.add(collar);
    var fl = M.flame(); fl.position.y = 0.68; g.add(fl); g.flame = fl; return g;
  };
  /* text plate (signs, bottle labels) */
  M.textPlate = function (text, o) {
    o = o || {}; var W = o.W || 512, H = o.H || 128;
    var tex = L.canvasTex(W, H, function (c) { c.fillStyle = o.bg || '#ffffff'; c.fillRect(0, 0, W, H); c.strokeStyle = o.border || '#002147'; c.lineWidth = 8; c.strokeRect(4, 4, W - 8, H - 8); c.fillStyle = o.color || '#002147'; c.font = '800 ' + (o.size || 52) + 'px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W / 2, H / 2 + 2); });
    var m = new THREE.Mesh(new THREE.PlaneGeometry(o.w || 0.6, (o.w || 0.6) * H / W), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, side: THREE.DoubleSide }));
    m.setText = function (t) { var c = tex.userData.g; c.fillStyle = o.bg || '#ffffff'; c.fillRect(0, 0, W, H); c.strokeStyle = o.border || '#002147'; c.lineWidth = 8; c.strokeRect(4, 4, W - 8, H - 8); c.fillStyle = o.color || '#002147'; c.font = '800 ' + (o.size || 52) + 'px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, W / 2, H / 2 + 2); tex.needsUpdate = true; };
    return m;
  };
  /* translucent "magnifier" sphere for particle views */
  M.zoomBubble = function (r) {
    var g = new THREE.Group();
    var s = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshPhysicalMaterial({ color: 0xeaf4ff, transparent: true, opacity: 0.12, roughness: 0.05, clearcoat: 1, depthWrite: false, side: THREE.BackSide }));
    var rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 8, 96), new THREE.MeshBasicMaterial({ color: 0x8aa0b8 }));
    g.add(s); g.add(rim); g.rim = rim; return g;
  };

  /* glass "magnified view" box with edges, for particle views */
  M.zoomBox = function (w, h, d) {
    var g = new THREE.Group();
    var box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshPhysicalMaterial({ color: 0xeaf4ff, transparent: true, opacity: 0.08, roughness: 0.05, clearcoat: 1, depthWrite: false, side: THREE.BackSide }));
    var edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)), new THREE.LineBasicMaterial({ color: 0x5f7896, transparent: true, opacity: 0.7 }));
    g.add(box); g.add(edges); g.position.y = h / 2; g.box = box; return g;
  };

  /* ================= 2D graph for the panel ================= */
  /* cfg: {x:[min,max], y:[min,max], xl, yl, series:[{pts:[[x,y]..], color, dash, w, label}], points:[{x,y,color,label}], vlines:[{x,color,label}], hlines:[...], xt, yt}*/
  L.plot = function (cv, cfg) {
    var d = Math.min(window.devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    var g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    var pl = 46, pr = 12, pt = 12, pb = 34, W = w - pl - pr, H = h - pt - pb;
    var X = function (x) { return pl + (x - cfg.x[0]) / (cfg.x[1] - cfg.x[0]) * W; }, Y = function (y) { return pt + H - (y - cfg.y[0]) / (cfg.y[1] - cfg.y[0]) * H; };
    g.fillStyle = '#f7f9fc'; g.fillRect(pl, pt, W, H);
    g.strokeStyle = '#e2e8f0'; g.lineWidth = 1; g.font = '600 10.5px system-ui'; g.fillStyle = '#63758b';
    var nx = cfg.xt || 5, ny = cfg.yt || 4;
    for (var i = 0; i <= nx; i++) { var xv = cfg.x[0] + (cfg.x[1] - cfg.x[0]) * i / nx; g.beginPath(); g.moveTo(X(xv), pt); g.lineTo(X(xv), pt + H); g.stroke(); g.textAlign = 'center'; g.fillText(cfg.xf ? cfg.xf(xv) : +xv.toFixed(2) + '', X(xv), pt + H + 13); }
    for (i = 0; i <= ny; i++) { var yv = cfg.y[0] + (cfg.y[1] - cfg.y[0]) * i / ny; g.beginPath(); g.moveTo(pl, Y(yv)); g.lineTo(pl + W, Y(yv)); g.stroke(); g.textAlign = 'right'; g.fillText(cfg.yf ? cfg.yf(yv) : +yv.toFixed(2) + '', pl - 5, Y(yv) + 3.5); }
    g.strokeStyle = '#9fb0c4'; g.strokeRect(pl, pt, W, H);
    g.fillStyle = '#33465c'; g.font = '700 11px system-ui'; g.textAlign = 'center'; g.fillText(cfg.xl || '', pl + W / 2, h - 4);
    g.save(); g.translate(11, pt + H / 2); g.rotate(-Math.PI / 2); g.fillText(cfg.yl || '', 0, 0); g.restore();
    g.save(); g.beginPath(); g.rect(pl, pt, W, H); g.clip();
    (cfg.fills || []).forEach(function (f) { g.beginPath(); f.pts.forEach(function (p, i) { i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1])); }); g.closePath(); g.fillStyle = f.color; g.fill(); });
    (cfg.series || []).forEach(function (s) { if (!s.pts || s.pts.length < 2) return; g.beginPath(); g.strokeStyle = s.color || '#002147'; g.lineWidth = s.w || 2.2; g.setLineDash(s.dash || []); s.pts.forEach(function (p, i) { i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1])); }); g.stroke(); g.setLineDash([]); });
    (cfg.vlines || []).forEach(function (v) { g.strokeStyle = v.color || '#dc143c'; g.setLineDash([4, 3]); g.lineWidth = 1.3; g.beginPath(); g.moveTo(X(v.x), pt); g.lineTo(X(v.x), pt + H); g.stroke(); g.setLineDash([]); });
    (cfg.hlines || []).forEach(function (v) { g.strokeStyle = v.color || '#dc143c'; g.setLineDash([4, 3]); g.lineWidth = 1.3; g.beginPath(); g.moveTo(pl, Y(v.y)); g.lineTo(pl + W, Y(v.y)); g.stroke(); g.setLineDash([]); if (v.label) { g.fillStyle = v.color || '#dc143c'; g.font = '700 10px system-ui'; g.textAlign = 'right'; g.fillText(v.label, pl + W - 4, Y(v.y) - 4); } });
    (cfg.points || []).forEach(function (p) { g.fillStyle = p.color || '#dc143c'; g.beginPath(); g.arc(X(p.x), Y(p.y), p.r || 5, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke(); if (p.label) { g.font = '700 10.5px system-ui'; var right = X(p.x) > pl + W * 0.7; g.textAlign = right ? 'right' : 'left'; g.fillStyle = p.color || '#dc143c'; g.fillText(p.label, X(p.x) + (right ? -8 : 8), Y(p.y) - 7); } });
    g.restore();
    // legend
    var lx = pl + 8, ly = pt + 14; g.font = '700 10.5px system-ui'; g.textAlign = 'left';
    (cfg.series || []).forEach(function (s) { if (!s.label) return; g.strokeStyle = s.color; g.lineWidth = 2.5; g.setLineDash(s.dash || []); g.beginPath(); g.moveTo(lx, ly - 3); g.lineTo(lx + 16, ly - 3); g.stroke(); g.setLineDash([]); g.fillStyle = '#33465c'; g.fillText(s.label, lx + 20, ly); ly += 14; });
  };
})();
