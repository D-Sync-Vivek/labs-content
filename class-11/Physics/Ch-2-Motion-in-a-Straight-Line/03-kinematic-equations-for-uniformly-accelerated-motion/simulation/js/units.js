/* ===== Class 11 shared tools: dimension maths, text boards, tokens, rulers and graphs ===== */
(function () {
  const C = C7, { F, M, T, K, add } = C;
  C.TAU = Math.PI * 2;
  const DIG = '⁰¹²³⁴⁵⁶⁷⁸⁹', near = (a, b) => Math.abs(a - b) < 1e-9; C.near = near;
  C.sup = n => { if (near(n, 1)) return ''; const s = n < 0 ? '⁻' : '', a = Math.abs(n); return s + (near(a % 1, .5) ? (Math.round(a * 2) + '').replace(/\d/g, d => DIG[d]) + 'ᐟ²' : (Math.round(a) + '').replace(/\d/g, d => DIG[d])); };
  /* exponents in the order M, L, T, K */
  C.dim = q => { const s = 'MLTK'.split('').map((l, i) => q[i] ? l + C.sup(q[i]) : '').filter(Boolean).join(' '); return s ? '[' + s + ']' : '[M⁰ L⁰ T⁰]'; };
  C.sci = (v, d = 2) => { if (v === 0) return '0'; let e = Math.floor(Math.log10(Math.abs(v)) + 1e-9), m = v / Math.pow(10, e); if (+m.toFixed(d) >= 10) { m /= 10; e++; } return e === 0 ? F(m, d) : F(m, d) + ' × 10' + (e === 1 ? '' : C.sup(e)); };
  const COL = C.COL = { M: 0xd9483b, L: 0x2f7df0, T: 0xe0a92e, K: 0x8a5bd6 };

  /* board that shows text. set([[text, size, colour], ...]) redraws only when something changed */
  C.board = (root, w, h, o = {}) => {
    const g = C.group(root), cv = document.createElement('canvas'), px = Math.min(420, 1500 / w); cv.width = Math.round(w * px); cv.height = Math.round(h * px);
    const x = cv.getContext('2d'), tx = new T.CanvasTexture(cv); tx.encoding = T.sRGBEncoding; tx.anisotropy = 8;
    add(g, K.rbox(w + .1, h + .1, .08, .03), M.satin(o.frame || 0x24334f), [0, 0, -.045]);
    const face = K.mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tx }), [0, 0, .003], null, false); g.add(face);
    if (o.legs) for (const s of [-1, 1]) add(g, K.cyl(.035, .035, o.legs, 10), M.metal(), [s * w * .42, -h / 2 - o.legs / 2, -.05]);
    let key = null;
    g.set = lines => {
      const k = JSON.stringify(lines); if (k === key) return; key = k; x.fillStyle = o.bg || '#0d1c33'; x.fillRect(0, 0, cv.width, cv.height); x.textAlign = 'center'; x.textBaseline = 'middle';
      const tot = lines.reduce((s, l) => s + l[1] * 1.3, 0); let y = (h - tot) / 2;
      lines.forEach(([t, size, col]) => { let s = size * px; x.font = `700 ${s}px "Segoe UI",system-ui,sans-serif`; const m = x.measureText(t).width; if (m > cv.width * .94) { s *= cv.width * .94 / m; x.font = `700 ${s}px "Segoe UI",system-ui,sans-serif`; } x.fillStyle = col || '#eaf2ff'; x.fillText(t, cv.width / 2, (y + size * .65) * px); y += size * 1.3; });
      tx.needsUpdate = true;
    };
    g.set([]); return g;
  };
  const glyph = (t, col) => K.once('glyph' + t + col, () => new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: K.canvasTex(256, 256, (g, w) => { let s = 170; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; do { g.font = `800 ${s}px "Segoe UI",system-ui,sans-serif`; s -= 6; } while (g.measureText(t).width > w * .86); g.fillText(t, w / 2, w * .53); }) }));
  C.glyph = glyph;
  /* rounded cube with a letter on the front, back and top */
  C.token = (root, text, color, s = .55) => {
    const g = C.group(root); g.body = add(g, K.rbox(s, s, s, s * .12), M.paint(color)); const p = new T.PlaneGeometry(s * .84, s * .84), m = glyph(text, '#ffffff');
    [[[0, 0, s / 2 + .004], [0, 0, 0]], [[0, 0, -s / 2 - .004], [0, Math.PI, 0]], [[0, s / 2 + .004, 0], [-Math.PI / 2, 0, 0]]].forEach(([q, r]) => g.add(K.mesh(p, m, q, r, false)));
    return g;
  };
  /* fraction machine: letters above the bar multiply, letters below divide; equal letters cancel in pairs */
  C.fraction = (root, y = 1.75) => {
    const S = .56, GAP = .66, pool = {}, bar = add(root, K.rbox(1, .09, .5, .04), M.metal(0xdfe6ee, .3), [0, y, 0]);
    const take = (l, i) => { const k = l + i; return pool[k] || (pool[k] = C.token(root, l, COL[l], S)); };
    const plan = q => { if (q._p) return q._p; const n = q.num.split(''), d = q.den.split(''), used = new Set(), pair = []; n.forEach((l, i) => { const j = d.findIndex((m, k) => m === l && !used.has(k)); if (j >= 0) { used.add(j); pair.push([i, j]); } }); return q._p = { n, d, pair, t1: (n.length + d.length) * .32 + .7, w: Math.max(n.length, d.length, 1) }; };
    const f = (q, t) => {
      const p = plan(q), cnt = {}; for (const k in pool) pool[k].visible = false; bar.scale.x = p.w * GAP + .3;
      const put = (arr, up, off) => arr.forEach((l, i) => {
        cnt[l] = (cnt[l] || 0) + 1; const g = take(l, cnt[l]), u = K.smooth((t - (i + off) * .32) / .6), hx = (i - (arr.length - 1) / 2) * GAP, hy = y + (up ? .42 : -.42), side = { M: -2.3, L: 0, T: 2.3, K: 2.3 }[l];
        const pi = p.pair.findIndex(q => q[up ? 0 : 1] === i), c = pi < 0 ? 0 : K.smooth((t - p.t1 - pi * .55) / .8);
        g.visible = u > 0 && c < 1; g.position.set(K.lerp(side, hx, u), K.lerp(.5, hy, u) + Math.sin(u * Math.PI) * .5, K.lerp(1, 0, u) + Math.sin(c * Math.PI / 2) * .9);
        if (c > 0) { const o = p.pair[pi], ox = (o[0] - (p.n.length - 1) / 2) * GAP, oz = (o[1] - (p.d.length - 1) / 2) * GAP; g.position.x = K.lerp(hx, (ox + oz) / 2, c); g.position.y = K.lerp(hy, y, c); }
        g.scale.setScalar(Math.max(.001, 1 - c * c)); g.rotation.y = (1 - u) * 2.5;
      });
      put(p.n, true, 0); put(p.d, false, p.n.length); return p;
    };
    f.dur = q => { const p = plan(q); return p.t1 + p.pair.length * .55 + (p.pair.length ? 1 : .4); }; f.plan = plan; return f;
  };
  C.bins = root => [['M', -2.3, 'Mass'], ['L', 0, 'Length'], ['T', 2.3, 'Time']].forEach(([l, x]) => { const g = C.group(root); g.position.set(x, 0, 1); add(g, K.rbox(.95, .5, .8, .05), M.paint(COL[l]), [0, .25, 0]); g.add(K.mesh(new T.PlaneGeometry(.4, .4), glyph(l, '#ffffff'), [0, .26, .405], null, false)); });

  /* strip ruler: len in scene units, n divisions, numbers every `big` divisions */
  C.rule = (root, len, h, n, big, fmt, o = {}) => {
    const px = Math.min(420, 4096 / len), t = K.canvasTex(Math.round(len * px), Math.round(h * px), (g, w, H) => { g.fillStyle = o.bg || '#f3e3b3'; g.fillRect(0, 0, w, H); g.fillStyle = o.ink || '#1b2638'; g.textAlign = 'center'; g.font = `700 ${H * (o.fs || .36)}px system-ui,sans-serif`;
      for (let i = 0; i <= n; i++) { const x = K.clamp(i / n * w, 1.5, w - 1.5), B = i % big === 0, mid = i % 5 === 0, l = H * (B ? .46 : mid ? .36 : .24), top = o.down ? H - l : 0; g.fillRect(x - (B ? 2 : 1.2), top, B ? 4 : 2.4, l); if (B) { const s = fmt(i), q = g.measureText(s).width / 2 + 3; g.fillText(s, K.clamp(x, q, w - q), o.down ? H * .4 : H * .88); } } });
    const m = K.mesh(new T.PlaneGeometry(len, h), new T.MeshStandardMaterial({ map: t, roughness: .7 }), null, null, false); root.add(m); return m;
  };
  C.table = (root, x, y, w = 1.6, d = .9, z = 0) => { const g = C.group(root); g.position.set(x, 0, z); add(g, K.rbox(w, .1, d, .03), C.surface('wood', [2, 1]), [0, y - .05, 0]); for (const dx of [-w / 2 + .1, w / 2 - .1]) for (const dz of [-d / 2 + .1, d / 2 - .1]) add(g, K.box(.09, y - .1, .09), M.wood(), [dx, (y - .1) / 2, dz]); return g; };

  /* graph with free axis limits and decimals */
  C.graph = title => { const cv = document.createElement('canvas'); cv.width = 640; cv.height = 300; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', title); const g = cv.getContext('2d');
    return { cv, title, draw({ x0 = 0, x1, y0 = 0, y1, xd = 0, yd = 0, xl, yl, lines = [], dots = [] }) {
      g.fillStyle = '#0d1729'; g.fillRect(0, 0, 640, 300); g.font = '19px system-ui,sans-serif'; const X = x => 72 + (x - x0) / (x1 - x0) * 540, Y = y => 246 - (y - y0) / (y1 - y0) * 196; g.lineWidth = 1;
      for (let i = 0; i <= 4; i++) { const y = y0 + (y1 - y0) * i / 4, x = x0 + (x1 - x0) * i / 4; g.strokeStyle = '#24334f'; g.beginPath(); g.moveTo(72, Y(y)); g.lineTo(612, Y(y)); g.stroke(); g.fillStyle = '#9db0ce'; g.textAlign = 'right'; g.fillText(F(y, yd), 64, Y(y) + 6); g.textAlign = 'center'; g.fillText(F(x, xd), X(x), 270); }
      g.textAlign = 'left'; g.fillText(yl, 72, 24); g.textAlign = 'right'; g.fillText(xl, 632, 294); let kx = 300;
      g.save(); g.beginPath(); g.rect(70, 34, 546, 216); g.clip(); lines.forEach(([fn, col, , dash]) => { g.strokeStyle = col; g.lineWidth = 4; g.setLineDash(dash || []); g.beginPath(); for (let i = 0; i <= 270; i++) { const x = x0 + (x1 - x0) * i / 270; g[i ? 'lineTo' : 'moveTo'](X(x), Y(fn(x))); } g.stroke(); }); g.setLineDash([]); g.restore();
      dots.forEach(([x, y, col]) => { g.fillStyle = col; g.beginPath(); g.arc(X(x), Y(K.clamp(y, y0, y1)), 7, 0, C.TAU); g.fill(); });
      g.textAlign = 'left'; lines.forEach(([, col, name]) => { if (!name) return; g.fillStyle = col; g.fillText(name, kx, 24); kx += g.measureText(name).width + 22; }); } }; };
  C.barsD = (title, d = 1) => { const cv = document.createElement('canvas'); cv.width = 640; cv.height = 300; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', title); const g = cv.getContext('2d');
    return { cv, title, draw(items, max) { g.fillStyle = '#0d1729'; g.fillRect(0, 0, 640, 300); g.font = '20px system-ui,sans-serif'; g.textAlign = 'center'; const w = 600 / items.length; items.forEach(([name, v, col, on]) => { const i = items.findIndex(q => q[0] === name), x = 20 + i * w, h = K.clamp(v / max, 0, 1) * 195; g.globalAlpha = on ? 1 : .45; g.fillStyle = col; g.fillRect(x + 18, 245 - h, w - 36, h); g.globalAlpha = 1; g.fillStyle = '#e8eefb'; g.fillText(F(v, d), x + w / 2, 236 - h); g.fillStyle = '#9db0ce'; g.fillText(name, x + w / 2, 276); }); } }; };
  /* double-headed measuring line between two points */
  C.span = (root, color = 0x3ee0c4, r = .015) => { const m = new T.MeshBasicMaterial({ color }), rod = C.rod(root, m, r), a = add(root, new T.ConeGeometry(r * 3.4, r * 9, 12), m), b = add(root, new T.ConeGeometry(r * 3.4, r * 9, 12), m); [rod, a, b].forEach(o => { o.castShadow = false; }); return (x0, y0, x1, y1, z = 0) => { const an = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), h = r * 4.5; rod.join(x0, y0, x1, y1, z); [rod, a, b].forEach(o => { o.visible = L > .02; }); a.position.set(x0 + Math.cos(an) * h, y0 + Math.sin(an) * h, z); a.rotation.z = an + Math.PI / 2; b.position.set(x1 - Math.cos(an) * h, y1 - Math.sin(an) * h, z); b.rotation.z = an - Math.PI / 2; }; };
})();

/* ===== Class 11 chapter 2: graph painter, 3D screens, rescaling rulers, roads, cars and dials ===== */
(function () {
  const C = C7, { F, M, T, K, add } = C;
  C.sgn = (v, d = 1) => { const s = F(Math.abs(v), d); return +s === 0 ? s : (v < 0 ? '−' : '+') + s; };
  C.num = (v, d = 1) => { const s = F(Math.abs(v), d); return +s === 0 ? s : (v < 0 ? '−' : '') + s; };
  /* one painter for the side-panel graph and for the screens inside the scene */
  const paint = (g, W, H, w0, { x0 = 0, x1, y0 = 0, y1, xd = 0, yd = 0, nx = 4, ny = 4, xl, yl, lines = [], dots = [], areas = [], segs = [] }) => {
    const k = W / w0, h = H / k, B = h - 54, TP = 42; g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = '#0d1729'; g.fillRect(0, 0, w0, h); g.font = '19px system-ui,sans-serif';
    const X = x => 72 + (x - x0) / (x1 - x0) * (w0 - 100), Y = y => B - (y - y0) / (y1 - y0) * (B - TP); g.setLineDash([]);
    for (let i = 0; i <= ny; i++) { const y = y0 + (y1 - y0) * i / ny; g.strokeStyle = Math.abs(y) < 1e-9 && y0 < 0 ? '#7f93b5' : '#24334f'; g.lineWidth = Math.abs(y) < 1e-9 && y0 < 0 ? 2 : 1; g.beginPath(); g.moveTo(72, Y(y)); g.lineTo(w0 - 28, Y(y)); g.stroke(); g.fillStyle = '#9db0ce'; g.textAlign = 'right'; g.fillText(C.num(y, yd), 64, Y(y) + 6); }
    g.lineWidth = 1; for (let i = 0; i <= nx; i++) { const x = x0 + (x1 - x0) * i / nx; g.strokeStyle = '#1b2943'; g.beginPath(); g.moveTo(X(x), TP); g.lineTo(X(x), B); g.stroke(); g.fillStyle = '#9db0ce'; g.textAlign = 'center'; g.fillText(C.num(x, xd), X(x), B + 24); }
    g.textAlign = 'left'; g.fillText(yl, 72, 26); let kx = Math.max(w0 * .47, 72 + g.measureText(yl).width + 24); g.textAlign = 'right'; g.fillText(xl, w0 - 8, B + 48);
    g.save(); g.beginPath(); g.rect(70, TP - 6, w0 - 94, B - TP + 12); g.clip();
    areas.forEach(([fn, a, b, col]) => { if (b <= a) return; g.fillStyle = col; g.beginPath(); g.moveTo(X(a), Y(0)); for (let i = 0; i <= 60; i++) { const x = a + (b - a) * i / 60; g.lineTo(X(x), Y(fn(x))); } g.lineTo(X(b), Y(0)); g.fill(); });
    lines.forEach(([fn, col, , dash, a = x0, b = x1]) => { g.strokeStyle = col; g.lineWidth = 4; g.lineJoin = 'round'; g.setLineDash(dash || []); g.beginPath(); if (Array.isArray(fn)) fn.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](X(x), Y(y))); else if (b > a) for (let i = 0; i <= 200; i++) { const x = a + (b - a) * i / 200; g[i ? 'lineTo' : 'moveTo'](X(x), Y(fn(x))); } g.stroke(); });
    segs.forEach(([a, b, c, d, col, w = 3, dash]) => { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); g.moveTo(X(a), Y(b)); g.lineTo(X(c), Y(d)); g.stroke(); }); g.setLineDash([]);
    dots.forEach(([x, y, col]) => { g.fillStyle = col; g.beginPath(); g.arc(X(x), Y(y), 8, 0, C.TAU); g.fill(); }); g.restore();
    g.textAlign = 'left'; lines.forEach(([, col, name]) => { if (!name) return; g.fillStyle = col; g.fillText(name, kx, 26); kx += g.measureText(name).width + 22; });
  };
  C.graph = title => { const cv = document.createElement('canvas'); cv.width = 640; cv.height = 300; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', title); const g = cv.getContext('2d'); return { cv, title, draw: o => paint(g, 640, 300, 640, o) }; };
  C.screen = (root, w, h, legs) => { const g = C.group(root), cv = document.createElement('canvas'); cv.width = 1024; cv.height = Math.round(1024 * h / w); const x = cv.getContext('2d'), tx = new T.CanvasTexture(cv); tx.encoding = T.sRGBEncoding; tx.anisotropy = 8; tx.generateMipmaps = false; tx.minFilter = T.LinearFilter;
    add(g, K.rbox(w + .1, h + .1, .08, .03), M.satin(0x24334f), [0, 0, -.045]); g.add(K.mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tx }), [0, 0, .003], null, false)); if (legs) for (const s of [-1, 1]) add(g, K.cyl(.035, .035, legs, 10), M.metal(), [s * w * .42, -h / 2 - legs / 2, -.05]);
    g.draw = o => { paint(x, cv.width, cv.height, o.w0 || 440, o); tx.needsUpdate = true; }; return g; };
  const free = m => { m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); m.parent.remove(m); };
  const pick = (R, n) => [.5, 1, 2, 5, 10, 20, 50, 100].find(s => R / s <= n + 1e-9) || 200;
  /* ruler along the road: fit(lo, hi) rescales it, X(metres) gives the scene position */
  C.track = (root, X0, W, z = 1.7) => { const g = C.group(root); let key = '', m = null; const t = { lo: 0, k: 1, X: x => X0 + (x - t.lo) * t.k, fit(lo, hi) { const s = pick(hi - lo, 9), a = Math.floor(lo / s + 1e-9) * s, b = Math.ceil(hi / s - 1e-9) * s, q = a + '/' + b; if (q === key) return t; key = q; if (m) free(m); t.lo = a; t.hi = b; t.k = W / (b - a); const n = Math.round((b - a) / s); const PD = .45, FW = W + 2 * PD, px = Math.min(300, 4000 / FW), tx = K.canvasTex(Math.round(FW * px), Math.round(.74 * px), (c, w, h) => { c.fillStyle = '#d9cba0'; c.fillRect(0, 0, w, h); c.fillStyle = '#1b2638'; c.textAlign = 'center'; c.font = `700 ${h * .48}px system-ui,sans-serif`; for (let i = 0; i <= n * 5; i++) { const x = (PD + i / (n * 5) * W) * px, B = i % 5 === 0; c.fillRect(x - (B ? 2.5 : 1.5), 0, B ? 5 : 3, h * (B ? .4 : .24)); if (B) c.fillText(C.num(a + i / 5 * s, s < 1 ? 1 : 0) + (i === n * 5 ? ' m' : ''), x, h * .88); } }); m = K.mesh(new T.PlaneGeometry(FW, .74), new T.MeshBasicMaterial({ map: tx }), null, null, false); g.add(m); m.rotation.x = -1.12; m.position.set(X0 + W / 2, .18, z + .3); return t; } }; return t; };
  /* upright ruler */
  C.pole = (root, x, H, z = 0) => { const g = C.group(root); g.position.set(x, 0, z); let key = 0, m = null; const p = { k: 1, Y: v => v * p.k, fit(top) { const s = pick(top, 6), b = Math.ceil(top / s - 1e-9) * s; if (b === key) return p; key = b; p.k = H / b; if (m) free(m); const n = Math.round(b / s), px = 220, t = K.canvasTex(Math.round(.62 * px), Math.round(H * px), (c, w, h) => { c.fillStyle = '#f3e3b3'; c.fillRect(0, 0, w, h); c.fillStyle = '#1b2638'; c.font = '700 40px system-ui,sans-serif'; c.textAlign = 'right'; for (let i = 0; i <= n * 5; i++) { const y = K.clamp(h - i / (n * 5) * h, 2, h - 2), B = i % 5 === 0; c.fillRect(0, y - 1.5, w * (B ? .3 : .16), 3); if (B) c.fillText(F(i / 5 * s, 0), w - 6, K.clamp(y + 14, 34, h - 4)); } }); m = K.mesh(new T.PlaneGeometry(.62, H), new T.MeshStandardMaterial({ map: t, roughness: .7 }), [0, H / 2, 0], null, false); g.add(m); return p; } }; return p; };
  /* long road; slide(d) moves the lane marks so the road can run past a moving observer */
  C.road = (root, w = 2.2, len = 40, z = 0) => { add(root, K.box(len, .05, w), M.asphalt(), [0, .02, z]); for (const s of [-1, 1]) add(root, K.box(len, .012, .05), M.satin(0xf4f1ea), [0, .05, z + s * (w / 2 - .1)]); const g = C.group(root), n = Math.floor(len / 1.2 / 2); for (let i = -n; i <= n; i++) add(g, K.box(.55, .012, .06), M.satin(0xf4f1ea), [i * 1.2, .05, z]); return { slide: d => { g.position.x = ((d % 1.2) + 1.2) % 1.2; } }; };
  /* car whose front bumper sits at x */
  C.auto = (root, color, s = .34, who) => { const c = LAB.car(color, who && LAB.cast[who]), g = C.group(root); g.add(c.g); g.scale.setScalar(s); c.put = (x, z = 0, face = 1, o) => { g.position.set(x - (o && o.mid ? 0 : face * 2.08 * s), .045, z); g.rotation.y = face < 0 ? Math.PI : 0; c.roll(x / s * face); }; c.len = 4.18 * s; c.box = g; return c; };
  /* round meter: set(value) turns the needle */
  C.dial = (root, R, max, step, unit) => { const g = C.group(root), A = v => (225 - 270 * v / max) * Math.PI / 180; add(g, K.cyl(R * 1.06, R * 1.06, .1, 64), M.metal(0x8d99a6, .35), [0, 0, -.06], [Math.PI / 2, 0, 0]);
    const t = K.canvasTex(512, 512, (c, w) => { c.fillStyle = '#0d1729'; c.fillRect(0, 0, w, w); c.translate(w / 2, w / 2); c.strokeStyle = '#eaf2ff'; c.fillStyle = '#eaf2ff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 46px system-ui,sans-serif'; for (let v = 0; v <= max + 1e-9; v += step / 2) { const a = A(v), B = Math.abs(v / step - Math.round(v / step)) < 1e-6; c.lineWidth = B ? 8 : 4; c.beginPath(); c.moveTo(Math.cos(a) * 236, -Math.sin(a) * 236); c.lineTo(Math.cos(a) * (B ? 200 : 216), -Math.sin(a) * (B ? 200 : 216)); c.stroke(); if (B) c.fillText(F(v, 0), Math.cos(a) * 162, -Math.sin(a) * 162); } c.font = '600 40px system-ui,sans-serif'; c.fillStyle = '#9cc8ff'; c.fillText(unit, 0, 150); });
    g.add(K.mesh(new T.CircleGeometry(R, 64), new T.MeshBasicMaterial({ map: t }), [0, 0, .003], null, false)); const n = C.group(g); add(n, K.box(R * .78, .035, .02), new T.MeshBasicMaterial({ color: 0xff6b5c }), [R * .33, 0, .03]); add(g, K.cyl(.07, .07, .06, 24), M.metal(), [0, 0, .03], [Math.PI / 2, 0, 0]); g.set = v => { n.rotation.z = A(K.clamp(v, 0, max)); }; return g; };
  C.flag = (root, color, h = 1) => { const g = C.group(root); add(g, K.cyl(.02, .02, h, 8), M.metal(), [0, h / 2, 0]); add(g, K.box(.34, .2, .02), M.paint(color), [.18, h - .1, 0]); return g; };
  C.fast = (T0, most = 8) => Math.max(1, T0 / most);
})();
