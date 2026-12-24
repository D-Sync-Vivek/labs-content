/* ===== Class 11 chapter 1: dimension maths, text boards, tokens, rulers and graphs ===== */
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
