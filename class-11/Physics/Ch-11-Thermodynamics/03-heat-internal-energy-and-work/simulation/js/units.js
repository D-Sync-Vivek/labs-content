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
  C.track = (root, X0, W, z = 1.7) => { const g = C.group(root); let key = '', m = null; const t = { lo: 0, k: 1, X: x => X0 + (x - t.lo) * t.k, fit(lo, hi) { const s = pick(hi - lo, 9), a = Math.floor(lo / s + 1e-9) * s, b = Math.ceil(hi / s - 1e-9) * s, q = a + '/' + b; if (q === key) return t; key = q; if (m) free(m); t.lo = a; t.hi = b; t.k = W / (b - a); const n = Math.round((b - a) / s); const PD = .45, FW = W + 2 * PD, px = Math.min(300, 4000 / FW), tx = K.canvasTex(Math.round(FW * px), Math.round(.74 * px), (c, w, h) => { c.fillStyle = '#d9cba0'; c.fillRect(0, 0, w, h); c.fillStyle = '#1b2638'; c.textAlign = 'center'; c.font = `700 ${h * .48}px system-ui,sans-serif`; for (let i = 0; i <= n * 5; i++) { const x = (PD + i / (n * 5) * W) * px, B = i % 5 === 0; c.fillRect(x - (B ? 2.5 : 1.5), 0, B ? 5 : 3, h * (B ? .4 : .24)); if (B && !(n > 5 && i === n * 5 - 5)) c.fillText(C.num(a + i / 5 * s, s < 1 ? 1 : 0) + (i === n * 5 ? ' m' : ''), x, h * .88); } }); m = K.mesh(new T.PlaneGeometry(FW, .74), new T.MeshBasicMaterial({ map: tx }), null, null, false); g.add(m); m.rotation.x = -1.12; m.position.set(X0 + W / 2, .18, z + .3); return t; } }; return t; };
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

/* ===== Class 11 chapter 3: maps and boards with coordinates, 3D arrows, trails, walkers and boats ===== */
(function () {
  const C = C7, { F, M, T, K, add, num } = C, UX = new T.Vector3(1, 0, 0), UY = new T.Vector3(0, 1, 0), d = new T.Vector3();
  C.D = Math.PI / 180;
  C.ij = (x, y, k = 1) => `${num(x, k)} î ${y < -1e-9 && +F(-y, k) ? '−' : '+'} ${F(Math.abs(y), k)} ĵ`;
  C.ang = (x, y) => { if (Math.hypot(x, y) < 1e-6) return '–'; const a = Math.atan2(y, x) / C.D; return num(Math.abs(a + 180) < 1e-6 ? 180 : a, 0) + '°'; };
  /* arrow and rod between any two points in space */
  C.vec3 = (root, color, r = .06) => { const a = K.arrow(color, r); root.add(a); const m = new T.MeshBasicMaterial({ color, toneMapped: false }); a.traverse(o => { if (o.isMesh) { o.material = m; o.castShadow = false; } }); a.over = () => { m.depthTest = false; m.transparent = true; a.traverse(o => { o.renderOrder = 9; }); return a; }; a.to = (p, q) => { d.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); const L = d.length(); a.setLen(Math.max(L, .01)); a.visible = L > .06; if (L > .001) a.quaternion.setFromUnitVectors(UX, d.normalize()); a.position.set(...p); return a; }; return a; };
  C.stick = (root, mat, r = .02) => { const m = add(root, K.cyl(r, r, 1, 8), mat.isMaterial ? mat : new T.MeshBasicMaterial({ color: mat })); if (!mat.isMaterial) m.castShadow = false; m.to = (p, q) => { d.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); const L = d.length(); m.visible = L > .005; if (!m.visible) return m; m.scale.y = L; m.position.set((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2); m.quaternion.setFromUnitVectors(UY, d.normalize()); return m; }; return m; };
  /* many small dots at once: set(n, i => [X, Y, Z]) */
  C.dots = (root, max, color, r = .04) => { const m = new T.InstancedMesh(new T.SphereGeometry(r, 10, 8), new T.MeshBasicMaterial({ color }), max), mt = new T.Matrix4(); m.frustumCulled = false; root.add(m); m.count = 0; m.set = (n, fn) => { m.count = Math.max(0, Math.min(max, n)); for (let i = 0; i < m.count; i++) { const p = fn(i); mt.makeTranslation(p[0], p[1], p[2]); m.setMatrixAt(i, mt); } m.instanceMatrix.needsUpdate = true; }; return m; };
  const TONE = { dark: ['#0d1729', '#2a3c5e', '#cfe0ff', '#7f93b5'], sand: ['#b59f6d', '#a08a58', '#2c2210', '#5d4c28'], water: ['#1d6a96', '#2f7fac', '#e8f6ff', '#9ad0ee'], turf: ['#4d8442', '#5f9853', '#f4ffe9', '#cfe8bd'], town: ['#5a6270', '#6d7686', '#f1f5fb', '#aab4c5'], ice: ['#4f7f9e', '#5f8eac', '#ffffff', '#cfe6f5'] };
  /* flat map with axes; floor: y runs away from the viewer. at(x, y, h) gives the scene point, h = height above the map */
  C.plane = (root, o) => {
    const { x0, x1, y0, y1, k = .6, floor = true, step = 1, big = 2, tone = 'dark', c = [0, floor ? .06 : 2.5, 0], nums = true } = o, W = (x1 - x0) * k, H = (y1 - y0) * k, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, px = Math.min(200, 2000 / Math.max(W, H)), [bg, ln, ink, ax] = TONE[tone];
    const t = K.canvasTex(Math.round(W * px), Math.round(H * px), (g, w, h) => { const X = x => (x - x0) / (x1 - x0) * w, Y = y => h - (y - y0) / (y1 - y0) * h; g.fillStyle = bg; g.fillRect(0, 0, w, h); const line = (a, b, e, f, col, q) => { g.strokeStyle = col; g.lineWidth = q; g.beginPath(); g.moveTo(a, b); g.lineTo(e, f); g.stroke(); };
      for (let x = Math.ceil(x0 / step) * step; x <= x1 + 1e-9; x += step) line(X(x), 0, X(x), h, ln, 2); for (let y = Math.ceil(y0 / step) * step; y <= y1 + 1e-9; y += step) line(0, Y(y), w, Y(y), ln, 2); const ay = K.clamp(0, y0, y1), axx = K.clamp(0, x0, x1); line(0, K.clamp(Y(ay), 3, h - 3), w, K.clamp(Y(ay), 3, h - 3), ax, 5); line(K.clamp(X(axx), 3, w - 3), 0, K.clamp(X(axx), 3, w - 3), h, ax, 5);
      if (nums) { const s = Math.max(24, (o.fs || .3) * px); g.font = `700 ${s}px system-ui,sans-serif`; g.fillStyle = ink; g.textAlign = 'center'; for (let x = Math.ceil(x0 / big) * big; x <= x1 + 1e-9; x += big) if (Math.abs(x) > 1e-9) g.fillText(num(x, 0), K.clamp(X(x), s, w - s), K.clamp(Y(ay) + s * 1.1, s, h - 8)); g.textAlign = 'right'; for (let y = Math.ceil(y0 / big) * big; y <= y1 + 1e-9; y += big) if (Math.abs(y) > 1e-9) g.fillText(num(y, 0), Math.max(X(axx) - 10, s * 1.6), K.clamp(Y(y) + s * .36, s, h - 8)); } });
    const face = K.mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: t }), floor ? [c[0], c[1], c[2]] : [c[0], c[1], c[2]], floor ? [-Math.PI / 2, 0, 0] : null, false); if (floor) { face.material = new T.MeshStandardMaterial({ map: t, color: 0xb8b8b8, roughness: .95 }); face.receiveShadow = true; } root.add(face); if (o.frame !== false) add(root, floor ? K.box(W + .16, .05, H + .16) : K.box(W + .16, H + .16, .06), M.satin(0x24334f), floor ? [c[0], c[1] - .03, c[2]] : [c[0], c[1], c[2] - .04]);
    const p = { k, W, H, at: (x, y, h = .1) => floor ? [c[0] + (x - mx) * k, c[1] + h, c[2] - (y - my) * k] : [c[0] + (x - mx) * k, c[1] + (y - my) * k, c[2] + h] };
    p.arrow = (color, r = .06) => { const a = C.vec3(root, color, r); a.set = (x, y, dx, dy, h = .14) => a.to(p.at(x, y, h), p.at(x + dx, y + dy, h)); return a; };
    p.line = (color, r = .018) => { const a = C.stick(root, color, r); a.set = (x, y, X, Y, h = .1) => a.to(p.at(x, y, h), p.at(X, Y, h)); return a; };
    p.dots = (max, color, r = .04, h = .08) => { const m = C.dots(root, max, color, r); m.put = (n, fn) => m.set(n, i => { const q = fn(i); return p.at(q[0], q[1], h); }); return m; };
    p.arc = (color, r = .03) => { const m = p.dots(60, color, r, .1); m.sweep = (x, y, R, a, b) => { const n = Math.min(60, Math.max(0, Math.round(Math.abs(b - a) * R * k / .09))); m.put(n, i => { const q = a + (b - a) * (i + .5) / n; return [x + Math.cos(q) * R, y + Math.sin(q) * R]; }); }; return m; };
    p.lab = (text, at, cls, pr = 2, lift = 8) => C.label(text, () => p.at(...at()), cls, pr, lift);
    p.walker = (kind, s = .8) => { const q = C.person(root, kind); q.g.scale.setScalar(s); let last = null; q.go = (x, y, a = 0, move = true) => { const n = p.at(x, y, 0), D = last ? Math.hypot(n[0] - last[0], n[2] - last[2]) : 0; last = n; q.put(n[0], n[1], n[2], { face: a }); q.walk(D / s, move && D > 1e-4 ? 1.1 : 0); }; return q; };
    p.set = (obj, x, y, a = 0, h = 0) => { obj.position.set(...p.at(x, y, h)); if (floor) obj.rotation.y = a; else obj.rotation.z = a; };
    return p;
  };
  C.poly = pts => { const s = [0]; pts.forEach((p, i) => i && s.push(s[i - 1] + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]))); const L = s[s.length - 1]; return { L, at(u) { u = K.clamp(u, 0, L); let i = 1; while (i < pts.length - 1 && s[i] < u) i++; const a = pts[i - 1], b = pts[i], q = s[i] > s[i - 1] ? (u - s[i - 1]) / (s[i] - s[i - 1]) : 0; return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, Math.atan2(b[1] - a[1], b[0] - a[0])]; } }; };
  C.boat = (root, color, s = 1) => { const g = C.group(root), sh = new T.Shape(); sh.moveTo(-.5, -.2); sh.lineTo(.15, -.22); sh.quadraticCurveTo(.45, -.14, .6, 0); sh.quadraticCurveTo(.45, .14, .15, .22); sh.lineTo(-.5, .2); sh.lineTo(-.5, -.2); add(g, new T.ExtrudeGeometry(sh, { depth: .2, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 2 }).rotateX(-Math.PI / 2), M.paint(color)); add(g, K.rbox(.36, .2, .26, .04), M.satin(0xf4f1ea), [-.14, .32, 0]); add(g, K.rbox(.3, .1, .27, .02), M.glass(0x24405c, .9), [-.1, .36, 0]); add(g, K.cyl(.035, .035, .22, 12), M.paint(0xe0a92e), [-.24, .5, 0]); g.scale.setScalar(s); return g; };
  C.jet = (root, color, s = 1) => { const g = C.group(root), m = M.paint(color); add(g, K.cyl(.07, .05, .7, 18), M.satin(0xf4f1ea), null, [0, 0, -Math.PI / 2]); add(g, new T.ConeGeometry(.07, .18, 18), m, [.44, 0, 0], [0, 0, -Math.PI / 2]); add(g, K.rbox(.2, .02, 1, .01), m, [.02, 0, 0]); add(g, K.rbox(.12, .02, .36, .01), m, [-.3, 0, 0]); add(g, K.rbox(.14, .18, .02, .01), m, [-.31, .1, 0]); g.scale.setScalar(s); return g; };
  C.puck = (root, color, r = .2) => { const g = C.group(root); add(g, K.cyl(r, r * 1.08, .1, 40), M.paint(color), [0, .05, 0]); add(g, K.cyl(r * .5, r * .5, .05, 32), M.satin(0xf4f1ea), [0, .12, 0]); return g; };
  C.ball = (root, color, r = .14) => add(root, new T.SphereGeometry(r, 32, 20), M.paint(color));
  C.sea = root => root.add(K.mesh(new T.CircleGeometry(60, 60).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x1b5f88, roughness: .35, metalness: .1 }), [0, -.02, 0], null, false));
  /* ruler with a fixed scale k, so heights and widths can share one scale */
  C.scale = (root, up, at) => { const g = C.group(root); g.position.set(...at); let key = '', m = null; const s = { k: 1, set(k, top) { const st = [.5, 1, 2, 5, 10, 20, 50].find(q => top / q <= 7 && q * k >= .62) || 100, n = Math.max(1, Math.ceil(top / st - 1e-9)), q = k + '/' + n + '/' + st; s.k = k; if (q === key) return s; key = q; if (m) { m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); g.remove(m); } const L = n * st * k, PD = .45, FL = L + 2 * PD, B = up ? .78 : .62, px = Math.min(200, 3500 / FL), t = K.canvasTex(Math.round((up ? B : FL) * px), Math.round((up ? FL : B) * px), (c, w, h) => { c.fillStyle = '#d9cba0'; c.fillRect(0, 0, w, h); c.fillStyle = '#1b2638'; c.font = `700 ${(up ? .25 : .27) * px}px system-ui,sans-serif`; c.textAlign = up ? 'right' : 'center'; for (let i = 0; i <= n * 5; i++) { const u = (PD + i / 5 * st * k) * px, b = i % 5 === 0, tx = F(i / 5 * st, st < 1 ? 1 : 0) + (i === n * 5 ? ' ' + (C.scaleUnit || 'm') : ''); if (up) { c.fillRect(0, h - u - 1.5, w * (b ? .28 : .15), 3); if (b) c.fillText(tx, w - 5, h - u + .1 * px); } else { c.fillRect(u - 1.5, 0, 3, h * (b ? .36 : .2)); if (b) c.fillText(tx, u, h * .8); } } });
    m = K.mesh(new T.PlaneGeometry(up ? B : FL, up ? FL : B), new T.MeshBasicMaterial({ map: t }), up ? [0, L / 2, 0] : [L / 2, .27, 0], up ? null : [-.55, 0, 0], false); g.add(m); return s; } }; return s; };
  C.TOP = [0, 1.15, 1];
})();

/* ===== Class 11 chapter 4: named force arrows, carts, springs, ropes, space ===== */
(function () {
  const C = C7, { F, M, T, K, add, num } = C, field = C.field;
  C.G = 9.8; C.SIDE = [.03, .13, 1];
  C.field = (name, span = 18) => { if (name !== 'space') return field(name, span); const { scene, root } = LAB.engine.stage(span); root.add(K.mesh(new T.SphereGeometry(70, 24, 16), new T.MeshBasicMaterial({ color: 0x060b18, side: T.BackSide, depthWrite: false }), null, null, false)); const r = K.rng(4), d = C.dots(root, 260, 0xffffff, .09); d.set(260, () => { const a = r() * 6.283, h = r() * 1.7 - .5; return [Math.cos(a) * 55 * Math.cos(h), Math.sin(h) * 55, Math.sin(a) * 55 * Math.cos(h)]; }); return { scene, root }; };
  /* force arrow drawn on top of everything; put(x, y, z, dx, dy) in scene units */
  C.force = (root, color, name, r = .05) => { const a = C.vec3(root, color, r).over(); let tip = [0, 0, 0], L = 0, dn = false; a.put = (x, y, z, dx, dy, dz = 0) => { L = Math.hypot(dx, dy, dz); dn = dy < -.05 && -dy > Math.abs(dx); tip = [x + dx, y + dy, z + dz]; a.to([x, y, z], tip); return a; }; a.off = () => { a.visible = false; L = 0; }; a.lab = (cls, pr = 3, lift = 6) => C.label(() => L > .14 ? (typeof name === 'function' ? name() : name) : '', () => lift > 0 && dn ? [tip[0], tip[1] - .34, tip[2]] : tip, cls, pr, lift); return a; };
  C.cart = (root, color, L = 1.2, W = .7) => { const g = C.group(root), wh = []; add(g, K.rbox(L, .16, W, .04), M.paint(color), [0, .3, 0]); add(g, K.box(L * .94, .02, W * .9), M.dark(), [0, .39, 0]); for (const x of [-L * .33, L * .33]) for (const z of [-W / 2, W / 2]) { const w = C.group(g); w.position.set(x, .14, z); add(w, K.cyl(.14, .14, .07, 28), M.dark(), null, [Math.PI / 2, 0, 0]); add(w, K.cyl(.07, .07, .09, 20), M.metal(), null, [Math.PI / 2, 0, 0]); add(w, K.box(.16, .025, .1), M.satin(0xf4f1ea)); wh.push(w); } g.go = (x, z = 0, roll = x) => { g.position.set(x, 0, z); wh.forEach(w => { w.rotation.z = -roll / .14; }); return g; }; return g; };
  C.kg = (root, color, z = 0) => { const g = C.group(root), b = add(g, K.cyl(1, 1, 1, 36), M.paint(color)); add(g, K.cyl(.03, .03, .16, 10), M.metal(), [0, .08, 0]); g.size = m => { const s = .16 + .1 * Math.cbrt(m); b.scale.set(s, s * 1.5, s); b.position.y = -s * .75; g.h = s * 1.5; return g; }; g.size(1); return g; };
  C.coil = (root, color = 0x9fb0c2, r = .13, n = 11) => { const pts = []; for (let i = 0; i <= n * 14; i++) { const a = i / 14 * 6.2832, e = Math.min(1, i / 7, (n * 14 - i) / 7); pts.push(new T.Vector3(Math.cos(a) * r * e, i / (n * 14), Math.sin(a) * r * e)); } const m = add(root, new T.TubeGeometry(new T.CatmullRomCurve3(pts), n * 24, .02, 8), M.metal(color, .35)), u = new T.Vector3(0, 1, 0), d = new T.Vector3(); m.to = (p, q) => { d.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); const L = d.length() || .001; m.position.set(...p); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(u, d.normalize()); return m; }; return m; };
  C.ice = (root, w = 40, d = 3, z = 0) => root.add(K.mesh(K.box(w, .04, d), new T.MeshStandardMaterial({ color: 0x8dbdd6, roughness: .15, metalness: .1 }), [0, 0, z], null, false));
  C.floor = (root, kind, w = 40, d = 3, z = 0) => add(root, K.box(w, .05, d), C.surface(kind, [w / 3, d / 3]), [0, .0, z]);
  /* v(t) and x(t) by small steps for changing forces */
  C.ode = (f, v, T1, n = 600) => { const h = T1 / n, V = [v], X = [0]; let x = 0; for (let i = 0; i < n; i++) { const m = v + f(v) * h / 2; v += f(m) * h; x += m * h; V.push(v); X.push(x); } const at = A => t => { const q = K.clamp(t / h, 0, n), i = Math.min(n - 1, Math.floor(q)); return A[i] + (A[i + 1] - A[i]) * (q - i); }; return { v: at(V), x: at(X) }; };
  /* bars that may go below zero */
  C.barsS = (title, d = 1) => { const cv = document.createElement('canvas'); cv.width = 640; cv.height = 300; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', title); const g = cv.getContext('2d'); return { cv, title, draw(items, max) { const neg = items.some(q => q[1] < -1e-9), z = neg ? 146 : 240, H = neg ? 92 : 192, w = 600 / items.length; g.fillStyle = '#0d1729'; g.fillRect(0, 0, 640, 300); g.strokeStyle = '#5b6f92'; g.lineWidth = 2; g.beginPath(); g.moveTo(16, z); g.lineTo(624, z); g.stroke(); g.textAlign = 'center'; g.font = '20px system-ui,sans-serif'; items.forEach(([n, v, c], i) => { const x = 20 + i * w, h = K.clamp(v / max, -1, 1) * H; g.fillStyle = c; g.fillRect(x + w * .2, h > 0 ? z - h : z, w * .6, Math.abs(h)); g.fillStyle = '#e8eefb'; g.fillText(num(v, d), x + w / 2, h < 0 ? z - h + 22 : z - h - 8); g.fillStyle = '#9db0ce'; g.fillText(n, x + w / 2, 288); }); } }; };
})();

/* ===== Class 11 chapter 6: slabs, wheels, gears, turntables, turning arrows, reaching arms ===== */
(function () {
  const C = C7, { F, M, T, K, add } = C, V = (x, y, z) => new T.Vector3(x, y, z);
  /* flat body cut from corner points, lying in its own xy plane */
  C.slab = (root, pts, d, mat) => { const s = new T.Shape(); pts.forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](p[0], p[1])); return add(root, new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2), mat); };
  /* wheel in the xy plane, turning with .rotation.z */
  C.wheel = (root, R, o = {}) => { const g = C.group(root), w = o.w || .22, n = o.n || 6; add(g, new T.TorusGeometry(R - .07, .07, 16, 72), M.dark(), null, null).scale.z = w / .14; add(g, new T.TorusGeometry(R - .15, .035, 12, 64), M.metal(0xb9c4d0, .35)).scale.z = w / .09; for (let i = 0; i < n; i++) { const a = i / n * C.TAU; add(g, K.box(R - .16, .06, w * .4), i ? M.satin(0xdfe6ee) : M.paint(0xe0a92e), [Math.cos(a) * (R - .16) / 2, Math.sin(a) * (R - .16) / 2, 0], [0, 0, a]); } add(g, K.cyl(.13, .13, w * 1.3, 28), M.metal(0x8d99a6, .4), null, [Math.PI / 2, 0, 0]); return g; };
  /* round table seen from above; .rotation.y turns it */
  C.turn = (root, R, h, c1, c2 = 0xf4f1ea, n = 8) => { const g = C.group(root); for (let i = 0; i < n; i++) add(g, new T.CylinderGeometry(R, R, h, 14, 1, false, i / n * C.TAU, C.TAU / n), (i % 2 ? M.satin(c2) : M.satin(c1))); add(g, K.cyl(R * 1.012, R * 1.012, h * .6, 72), M.metal(0x8d99a6, .4), [0, -h * .1, 0]); return g; };
  C.gear = (root, N, mat, k = .04, d = .22) => { const r = N * k, pts = [], q = C.TAU / N; for (let i = 0; i < N; i++) [[-.3, r - k * 1.15], [-.13, r + k * .95], [.13, r + k * .95], [.3, r - k * 1.15]].forEach(([u, R]) => pts.push([Math.cos((i + u) * q) * R, Math.sin((i + u) * q) * R])); const g = C.group(root); C.slab(g, pts, d, mat); add(g, K.cyl(r * .72, r * .72, d + .02, 48), M.satin(0xdfe6ee), null, [Math.PI / 2, 0, 0]); add(g, K.box(r * 1.2, .07, d + .05), M.paint(0xe0a92e)); add(g, K.cyl(.09, .09, d + .12, 24), M.metal(), null, [Math.PI / 2, 0, 0]); return g; };
  C.free = o => { o.traverse(m => { if (m.geometry) m.geometry.dispose(); }); o.parent && o.parent.remove(o); };
  /* curved arrow around the local z axis: go(+1) anticlockwise, go(-1) clockwise */
  C.curl = (root, color, R, r = .035, span = 4.2) => { const g = C.group(root), i = C.group(g), m = new T.MeshBasicMaterial({ color, toneMapped: false }); add(i, new T.TorusGeometry(R, r, 10, 60, span), m).castShadow = false; add(i, new T.ConeGeometry(r * 3.4, r * 8, 14), m, [Math.cos(span) * R, Math.sin(span) * R, 0], [0, 0, span]).castShadow = false; g.go = s => { g.visible = Math.abs(s) > 1e-6; i.rotation.y = s < 0 ? Math.PI : 0; return g; }; return g; };
  /* put a hand at a point given in the chest frame (x forward, y up, z to the side) */
  C.reach = (p, i, at) => { const a = p.arms[i], S = V(-.008, .462, a.s * .2), L1 = .275, L2 = .295, n = V(...at).sub(S), d = K.clamp(n.length(), .08, L1 + L2 - .002); n.normalize(); const pole = V(-.3, -1, a.s * .7); pole.addScaledVector(n, -pole.dot(n)).normalize(); const c = K.clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), up = n.clone().multiplyScalar(c).addScaledVector(pole, Math.sqrt(1 - c * c)), fore = n.clone().multiplyScalar(d).addScaledVector(up, -L1).normalize(), DN = V(0, -1, 0); a.up.quaternion.setFromUnitVectors(DN, up); a.fo.quaternion.copy(a.up.quaternion).invert().multiply(new T.Quaternion().setFromUnitVectors(DN, fore)); return S.addScaledVector(n, d); };
  /* flat see-through quadrilateral or triangle fan through given points */
  C.sheet = (root, n, color, op = .4) => { const g = new T.BufferGeometry(), a = new T.BufferAttribute(new Float32Array(n * 3), 3), ix = []; for (let i = 1; i < n - 1; i++) ix.push(0, i, i + 1); g.setAttribute('position', a); g.setIndex(ix); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color, transparent: true, opacity: op, side: T.DoubleSide, depthWrite: false })); m.frustumCulled = false; root.add(m); m.set = pts => { pts.forEach((p, i) => a.setXYZ(i, p[0], p[1], p[2])); a.needsUpdate = true; }; return m; };
  C.wedge = (r, h) => { const g = new T.ConeGeometry(r, h, 4).toNonIndexed(); g.computeVertexNormals(); return g; };
  C.rotv = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
})();

/* ===== Class 11 chapter 9: liquids, vessels, pipes, drops ===== */
(function () {
  const C = C7, { M, T, K, add } = C;
  C.GL = () => M.glass(0xcfe6ee, .24);
  let tm; C.TUBE = () => tm || (tm = new T.MeshStandardMaterial({ color: 0xbfe0ff, transparent: true, opacity: .16, side: T.DoubleSide, depthWrite: false, roughness: .25, envMapIntensity: .35 }));
  const lm = {}; C.liq = (c = 0x2f8fd8, op = .55) => lm[c + '/' + op] || (lm[c + '/' + op] = new T.MeshStandardMaterial({ color: c, transparent: op < 1, opacity: op, roughness: c === 0xb9c0c8 ? .2 : .5, metalness: c === 0xb9c0c8 ? .6 : 0, envMapIntensity: c === 0xb9c0c8 ? 1 : .3, depthWrite: op >= 1, side: T.DoubleSide }));
  C.HG = 0xb9c0c8;
  /* box of liquid: put(x0, x1, y0, y1, depth, z) */
  C.pool = (root, mat) => { const m = add(root, new T.BoxGeometry(1, 1, 1), mat); m.castShadow = false; m.put = (x0, x1, y0, y1, d, z = 0) => { m.visible = y1 - y0 > .002; m.scale.set(x1 - x0, Math.max(.001, y1 - y0), d); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); return m; }; return m; };
  /* upright round column of liquid */
  C.col = (root, r, mat) => { const m = add(root, K.cyl(1, 1, 1, 36), mat); m.castShadow = false; m.put = (x, y0, y1, z = 0, q = r) => { m.visible = y1 - y0 > .002; m.scale.set(q, Math.max(.001, y1 - y0), q); m.position.set(x, (y0 + y1) / 2, z); return m; }; return m; };
  C.pipeV = (root, r, h, x, y, z = 0) => { const m = add(root, K.cyl(r, r, h, 40, true), C.TUBE(), [x, y + h / 2, z]); m.castShadow = false; return m; };
  /* open glass tank with its foot at y */
  C.tank = (root, w, h, d, x = 0, y = 0) => { const g = C.group(root), m = C.GL(); g.position.set(x, y, 0); add(g, K.box(w + .1, .07, d + .1), M.satin(0x566274), [0, .035, 0]); for (const s of [-1, 1]) { add(g, K.box(.05, h, d), m, [s * w / 2, h / 2, 0]).castShadow = false; if (s < 0) add(g, K.box(w, h, .04), m, [0, h / 2, s * d / 2]).castShadow = false; } return g; };
  /* body of revolution round its y axis: set([[radius, y] x n]) */
  C.spin = (root, mat, n, S = 44) => { const g = new T.BufferGeometry(), a = new T.BufferAttribute(new Float32Array(n * (S + 1) * 3), 3), ix = []; for (let i = 0; i < n - 1; i++) for (let j = 0; j < S; j++) { const p = i * (S + 1) + j; ix.push(p, p + S + 1, p + 1, p + 1, p + S + 1, p + S + 2); } g.setAttribute('position', a); g.setIndex(ix); const m = K.mesh(g, mat); m.frustumCulled = false; root.add(m); m.set = q => { for (let i = 0; i < n; i++) for (let j = 0; j <= S; j++) { const w = j / S * C.TAU; a.setXYZ(i * (S + 1) + j, q[i][0] * Math.cos(w), q[i][1], q[i][0] * Math.sin(w)); } a.needsUpdate = true; g.computeVertexNormals(); return m; }; return m; };
  /* same volume passes every section: table of volume against x for a radius function */
  C.flow = (x0, x1, f, n = 300) => { const V = [0], h = (x1 - x0) / n; for (let i = 0; i < n; i++) V.push(V[i] + f(x0 + (i + .5) * h) ** 2 * h); const tot = V[n]; return { tot, x: v => { v = ((v % tot) + tot) % tot; let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; V[m] <= v ? a = m : b = m; } return x0 + (a + (v - V[a]) / (V[a + 1] - V[a])) * h; }, V: x => { const q = Math.max(0, Math.min(n - 1e-6, (x - x0) / h)), i = Math.floor(q); return V[i] + (q - i) * (V[i + 1] - V[i]); } }; };
  C.bench = (root, w, h, d = 1.4, x = 0, z = 0) => { add(root, K.rbox(w, .12, d, .03), M.wood(), [x, h - .06, z]); add(root, K.rbox(w * .94, h - .12, d * .85, .03), M.satin(0x566274), [x, (h - .12) / 2, z]); };
})();

/* ===== Class 11 chapter 10: flames, thermometers, moving molecules, colours of heat ===== */
(function () {
  const C = C7, { F, M, T, K, add } = C;
  C.fold = u => { const v = ((u + 1) % 4 + 4) % 4; return v < 2 ? v - 1 : 3 - v; };
  C.rnd = (i, a = 12.9898) => { const q = Math.sin(i * a + a) * 43758.5453; return q - Math.floor(q); };
  const cs = [0x1f6fe8, 0x19b3a6, 0xf0c020, 0xff8a1e, 0xf0301a].map(c => new T.Color(c));
  /* u from 0 (cold, blue) to 1 (hot, red) */
  C.heatc = (u, out = new T.Color()) => { u = K.clamp(u, 0, 1); const i = Math.min(3, Math.floor(u * 4)); return out.copy(cs[i]).lerp(cs[i + 1], u * 4 - i); };
  C.warm = (rough = .5, metal = 0) => new T.MeshStandardMaterial({ color: 0x888888, roughness: rough, metalness: metal });
  /* gas or liquid molecules in a box: put(n, [x0,x1,y0,y1,z0,z1], path) */
  C.gas = (root, max, color, r = .05) => { const m = C.dots(root, max, color, r); m.put = (n, b, s) => m.set(Math.round(n), i => [0, 1, 2].map(j => { const a = b[j * 2] + r, e = b[j * 2 + 1] - r, w = Math.max(.02, (e - a) / 2), d = C.rnd(i, 7.13 + j * 3.7) * 1.4 - .7, v = (d < 0 ? -1 : 1) * (.35 + Math.abs(d)) * (.75 + .5 * C.rnd(i, 21.7)); return (a + e) / 2 + w * C.fold(C.rnd(i, 3.1 + j * 5.3) * 4 + v * s / w); })); return m; };
  C.flame = (root, x, y, z = 0, s = 1) => { const g = C.group(root); g.position.set(x, y, z); const mk = (c, r, h, o) => { const m = new T.Mesh(new T.ConeGeometry(r, h, 24, 1, true).translate(0, h / 2, 0), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide, toneMapped: false })); g.add(m); return m; }, a = mk(0x2f7dff, .19, .46, .55), b = mk(0xff7a12, .15, .54, .9), c = mk(0xffe04a, .08, .3, 1); a.renderOrder = 1; b.renderOrder = 2; c.renderOrder = 3; g.set = (p, t = 0) => { g.visible = p > .01; const q = s * (.45 + .55 * p); g.scale.set(q, q * (1 + .06 * Math.sin(t * 17) + .04 * Math.sin(t * 29 + 1)), q); b.position.x = .01 * Math.sin(t * 13); c.position.x = -b.position.x; return g; }; return g; };
  C.burner = (root, x, y = 0, s = 1) => { const g = C.group(root); g.position.set(x, y, 0); g.scale.setScalar(s); add(g, K.cyl(.3, .36, .08, 32), M.dark(), [0, .04, 0]); add(g, K.cyl(.08, .1, .38, 24), M.metal(0xb9c4d0, .3), [0, .25, 0]); add(g, K.cyl(.11, .11, .06, 24), M.satin(0xe0a92e), [0, .43, 0]); return C.flame(root, x, y + .46 * s, 0, s); };
  C.stand = (root, x, h, w = 1.3) => { add(root, K.cyl(w / 2, w / 2, .05, 40), M.dark(), [x, h - .025, 0]); for (const a of [.6, 2.7, 4.7]) add(root, K.cyl(.03, .03, h, 10), M.dark(), [x + Math.cos(a) * w * .44, h / 2, Math.sin(a) * w * .44]); };
  /* thermometer: foot of the bulb at (x, y, z) */
  C.thermo = (root, x, y, z, H, lo, hi, step, unit = '°C') => { const g = C.group(root); g.position.set(x, y, z); const pd = .16, t = K.canvasTex(220, Math.round(220 * (H + .3) / .55), (c, w, h) => { c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#1b2638'; c.textAlign = 'left'; c.textBaseline = 'middle'; const px = h / (H + .3); c.font = '700 ' + Math.min(44, Math.round(.17 * px)) + 'px system-ui,sans-serif'; const n = Math.round((hi - lo) / step); for (let i = 0; i <= n * 2; i++) { const yy = h - (.15 + pd * 0 + i / (2 * n) * H) * px; c.fillRect(w * .36, yy - 2, w * (i % 2 ? .1 : .18), 4); if (i % 2 === 0) c.fillText(C.num(lo + i / 2 * step, 0), w * .58, yy); } c.font = '700 34px system-ui,sans-serif'; c.fillText(unit, w * .04, 28); }); g.add(K.mesh(new T.PlaneGeometry(.55, H + .3), new T.MeshBasicMaterial({ map: t }), [.1, .3 + H / 2, -.05], null, false)); add(g, K.box(.6, H + .35, .03), M.satin(0x24334f), [.1, .3 + H / 2, -.075]); const red = new T.MeshBasicMaterial({ color: 0xd9302b }); add(g, new T.SphereGeometry(.1, 24, 16), red, [-.08, .06, 0]); const cl = add(g, K.cyl(.032, .032, 1, 16), red); add(g, K.cyl(.05, .05, H + .4, 20), C.TUBE(), [-.08, .3 + H / 2, 0]).castShadow = false; g.set = v => { const h = .15 + K.clamp((v - lo) / (hi - lo), -.03, 1.05) * H; cl.scale.y = h + .1; cl.position.set(-.08, .05 + (h + .1) / 2, 0); return g; }; g.probe = (to, via) => { const p = [...(to[0] > x ? [[x + .1, y + .12, z - .1]] : [[x - .1, y + .06, z], [x - .3, y + .2, z]]), ...(via || [[(x + to[0]) / 2, Math.max(y, to[1]) + .3, (z + to[2]) / 2]]), to].map(q => new T.Vector3(...q)); add(root, new T.TubeGeometry(new T.CatmullRomCurve3(p), 40, .016, 8), M.dark()); add(root, new T.SphereGeometry(.045, 16, 12), M.metal(), to); return g; }; g.top = v => [x - .42, y + .15 + K.clamp((v - lo) / (hi - lo), 0, 1) * H, z]; return g; };
  C.beaker = (root, r, h, x, y, z = 0) => { C.pipeV(root, r, h, x, y, z); add(root, K.cyl(r, r, .03, 40), C.TUBE(), [x, y + .015, z]).castShadow = false; add(root, new T.TorusGeometry(r, .015, 8, 48), M.satin(0xdfe9f2), [x, y + h, z], [Math.PI / 2, 0, 0]); return C.col(root, r * .96, C.liq()); };
  /* steam: put(strength 0..1, t, x, y, spread) */
  C.steam = (root, max = 60, r = .035) => { const m = C.dots(root, max, 0xffffff, r * 1.5); Object.assign(m.material, { transparent: true, opacity: .45, depthWrite: false }); m.put = (p, t, x, y, w = .4, H = 1.1) => m.set(Math.round(max * K.clamp(p, 0, 1)), i => { const q = (C.rnd(i, 5.1) + t * (.25 + .15 * C.rnd(i, 9.3))) % 1; return [x + (C.rnd(i, 2.3) - .5) * w * 2 * (1 + q) * .7 + .06 * Math.sin(t * 2 + i), y + q * H, (C.rnd(i, 6.7) - .5) * w]; }); return m; };
  C.bx = (m, x0, x1, y0, y1, d, z = 0) => { m.scale.set(x1 - x0, Math.max(.001, y1 - y0), d); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); return m; };
})();

/* ===== Class 11 chapter 11: pressure-volume diagrams, gas cylinders, engines ===== */
(function () {
  const C = C7, { F, M, T, K, add } = C;
  /* diagram made of point lists. paths: [points, colour, dash, fill, label] */
  C.pv = title => { const cv = document.createElement('canvas'); cv.width = 640; cv.height = 300; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', title); const g = cv.getContext('2d'); return { cv, title, draw({ x1, y1, nx = 4, ny = 4, xd = 0, yd = 0, xl = 'volume (L)', yl = 'pressure (kPa)', paths = [], dots = [] }) {
    const X = v => 70 + v / x1 * 545, Y = v => 250 - v / y1 * 215; g.fillStyle = '#0d1729'; g.fillRect(0, 0, 640, 300); g.font = '18px system-ui,sans-serif'; g.lineWidth = 1; g.strokeStyle = '#263a5c'; g.fillStyle = '#9db0ce';
    for (let i = 0; i <= nx; i++) { const v = i * x1 / nx; g.beginPath(); g.moveTo(X(v), 35); g.lineTo(X(v), 250); g.stroke(); g.textAlign = 'center'; g.fillText(F(v, xd), X(v), 270); } for (let i = 0; i <= ny; i++) { const v = i * y1 / ny; g.beginPath(); g.moveTo(70, Y(v)); g.lineTo(615, Y(v)); g.stroke(); g.textAlign = 'right'; g.fillText(F(v, yd), 62, Y(v) + 6); }
    g.textAlign = 'left'; g.fillText(yl, 12, 20); g.textAlign = 'right'; g.fillText(xl, 628, 293); g.save(); g.beginPath(); g.rect(70, 30, 548, 221); g.clip();
    for (const [p, , , fill] of paths) if (fill && p.length > 1) { g.fillStyle = fill; g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](X(q[0]), Y(q[1]))); g.closePath(); g.fill(); }
    for (const [p, c, dash] of paths) if (c && p.length > 1) { g.strokeStyle = c; g.lineWidth = 4; g.lineJoin = 'round'; g.setLineDash(dash || []); g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](X(q[0]), Y(q[1]))); g.stroke(); } g.setLineDash([]); g.restore();
    let lx = 200; g.textAlign = 'left'; g.font = '700 18px system-ui,sans-serif'; for (const [, c, , , l] of paths) if (l) { g.fillStyle = c; g.fillText(l, lx, 20); lx += g.measureText(l).width + 22; }
    for (const [x, y, c, l] of dots) { g.fillStyle = c || '#ffffff'; g.beginPath(); g.arc(X(x), Y(y), 8, 0, 7); g.fill(); if (l) { g.fillStyle = '#eaf2ff'; g.textAlign = 'left'; g.fillText(l, Math.min(596, X(x) + 11), Math.max(48, Y(y) - 9)); } } } }; };
  C.curve = (f, a, b, n = 60) => Array.from({ length: n + 1 }, (_, i) => { const v = a + (b - a) * i / n; return [v, f(v)]; });
  C.under = p => [...p, [p[p.length - 1][0], 0], [p[0][0], 0]];
  /* glass cylinder with a piston; put({ h, u, n, s }) : height of the gas, colour 0..1, molecules, path of the molecules */
  C.gcyl = (root, x, y, r = .8, H = 2.8, max = 60) => { const o = { x, y, r }, g = C.gas(root, max, 0xffffff, .055), p = add(root, K.cyl(r * .97, r * .97, .13, 44), M.satin(0x9fb0c2)), rod = C.stick(root, M.metal(), .05), q = r * .74; C.pipeV(root, r, H, x, y); add(root, K.cyl(r * 1.03, r * 1.03, .05, 44), M.metal(0x9fb0c2, .4), [x, y - .025, 0]); o.piston = p; o.rod = rod; o.put = ({ h, u = .5, n = 40, s = 0, rodLen = .7 }) => { g.put(n, [x - q, x + q, y, y + h, -q, q], s); C.heatc(u, g.material.color); p.position.set(x, y + h + .065, 0); o.top = y + h + .13; if (rodLen) rod.to([x, o.top, 0], [x, o.top + rodLen, 0]); else rod.visible = false; return o; }; return o; };
  C.block = (root, w, h, d, color, at) => add(root, K.rbox(w, h, d, .05), M.satin(color), at);
  /* moving energy dots: put(n, t, from, to, width) */
  C.stream = (root, max, color, r = .05) => { const m = C.dots(root, max, color, r); m.put = (n, t, a, b, w = .25, v = .45) => m.set(Math.round(n), i => { const k = Math.round(n), u = (i / k + t * v) % 1, z = (C.rnd(i, 4.3) - .5) * w, y = (C.rnd(i, 8.9) - .5) * w, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [a[0] + dx * u - dy / L * y, a[1] + dy * u + dx / L * y, (a[2] || 0) + z]; }); return m; };
  /* hot store above, machine in the middle, cold store below, work on the right */
  C.mach = (root, o = {}) => { const hy = 3.3, cy = .5, my = 1.95, X = -.7; const hot = add(root, K.rbox(2.6, .75, 1.3, .06), C.warm(.5), [X, hy, 0]), cold = add(root, K.rbox(2.6, .75, 1.3, .06), C.warm(.5), [X, cy, 0]); for (const s of [-1, 1]) add(root, K.cyl(.05, .05, 3.6, 12), M.metal(), [X + s * 1.42, 1.85, -.5]); for (const s of [-1, 1]) for (const y of [hy, cy]) add(root, K.box(.2, .08, .08), M.metal(), [X + s * 1.36, y, -.5]); add(root, K.box(3.1, .12, 1.3), M.dark(), [X, .06, 0]);
    const w = C.group(root); w.position.set(X, my, 0); add(w, new T.TorusGeometry(.46, .07, 14, 48), M.satin(0xe0a92e)); for (let i = 0; i < 3; i++) add(w, K.box(.88, .06, .06), M.satin(0xe0a92e), null, [0, 0, i * Math.PI / 3]); add(w, K.cyl(.1, .1, .3, 20), M.metal(), null, [Math.PI / 2, 0, 0]); const s = [[60, 0xff5a3a], [60, 0x3ee08a], [60, 0x4aa8ff]].map(q => C.stream(root, q[0], q[1], .055));
    return { hot, cold, X, hy, cy, my, out: [1.75, my, 0], draw(t, n1, nw, n2, dir = 1) { w.rotation.z = -dir * t * (nw > 0 ? 1 + nw * .12 : 0); const a = [X, hy - .42, .15], m1 = [X, my + .5, .15], m2 = [X, my - .5, .15], b = [X, cy + .42, .15], r = [X + .55, my, .1], e = [1.35, my, .1]; dir > 0 ? (s[0].put(n1, t, a, m1, .7), s[1].put(nw, t, r, e, .3), s[2].put(n2, t, m2, b, .7)) : (s[0].put(n1, t, m1, a, .7), s[1].put(nw, t, e, r, .3), s[2].put(n2, t, b, m2, .7)); } }; };
  C.R = 8.314;
})();
