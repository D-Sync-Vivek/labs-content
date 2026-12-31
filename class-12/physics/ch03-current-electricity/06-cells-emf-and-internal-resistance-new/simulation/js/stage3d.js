/*
 * stage3d.js — the 3D stage: dark studio, lights, camera, HTML labels and small building blocks (needs three.js).
 * Nothing is drawn unless draw() is called.
 */
(function () {
  'use strict';
  const T = window.THREE;
  function Stage(canvas, host) {
    const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }), scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 80);
    gl.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.15;
    { /* soft boxes for reflections in metal and glass */
      const env = new T.Scene(); env.background = new T.Color(0x3a4c68); const box = (w, h, k, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(k, k, k * 1.05), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
      box(7, 3, 4, 0, 7, 3); box(2, 7, 2.6, -7, 1, 3); box(2, 7, 2, 7, 1, 2); const g = new T.PMREMGenerator(gl); scene.environment = g.fromScene(env, .04).texture; g.dispose();
    }
    scene.add(new T.HemisphereLight(0xdfeaff, 0x1a2a44, .9)); const sun = new T.DirectionalLight(0xffffff, 2.3); sun.position.set(-3.5, 9, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -4, near: 1, far: 24 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; scene.add(sun);
    { /* dark round bench top that fades into the background */
      const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.strokeStyle = 'rgba(150,190,240,.20)'; x.lineWidth = 1.5; x.fillStyle = '#1b355c'; x.fillRect(0, 0, 512, 512); for (let i = 0; i <= 512; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 512); x.moveTo(0, i); x.lineTo(512, i); x.stroke(); }
      x.globalCompositeOperation = 'destination-in'; const g = x.createRadialGradient(256, 256, 110, 256, 256, 256); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const f = new T.Mesh(new T.CircleGeometry(9, 64), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .85, envMapIntensity: .3 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; scene.add(f);
    }
    let W = 1, H = 1, view = null, root = null, tags = []; const orb = { yaw: 0, pitch: 0, zoom: 1 }, v = new T.Vector3();
    const S = {
      T, scene, orb, head: 0, foot: 0, side: 0,
      /* view: { w, h: size that must be visible, at: [x, y, z], yaw, pitch } */
      show(g, vw) { if (root) scene.remove(root); root = g; scene.add(g); view = vw; S.home(); }, home() { orb.yaw = view.yaw; orb.pitch = view.pitch; orb.zoom = 1; },
      size() { W = host.clientWidth; H = host.clientHeight; if (W && H) { gl.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); } },
      draw() {
        if (!root || !W || !H) return; const k = Math.tan(T.MathUtils.degToRad(cam.fov / 2)), top = S.head || Math.min(W < 500 ? 56 : 46, H * .4) /* room for the message box */, foot = S.foot /* and for the floating panel */, pad = Math.max(.2, 1 - (top + foot) / H), d = Math.max(view.h / pad / (2 * k), view.w / (2 * k * cam.aspect * (1 - S.side / W))) / orb.zoom + 1; const [ax, ay, az] = view.at;
        cam.position.set(ax + d * Math.sin(orb.yaw) * Math.cos(orb.pitch), ay + d * Math.sin(orb.pitch), az + d * Math.cos(orb.yaw) * Math.cos(orb.pitch)); cam.lookAt(ax, ay, az); cam.setViewOffset(W, H, S.side / 2, (foot - top) / 2, W, H); gl.render(scene, cam); place();
      },
      /* labels: [{ key, text, at: Vector3 or [x, y, z], cls, dx, dy }]; dy < 0 lifts it off the point and adds a leader line */
      labels(list) { const seen = new Set(list.map(l => l.key)); tags = tags.filter(t => seen.has(t.key) || (t.el.remove(), false)); for (const l of list) { let t = tags.find(t => t.key === l.key); if (!t) { const el = document.createElement('div'); el.append(document.createElement('span'), document.createElement('i')); host.querySelector('#labels').appendChild(el); t = { key: l.key, el }; tags.push(t); } Object.assign(t, { at: l.at, dx: l.dx || 0, dy: l.dy == null ? -26 : l.dy }); if (t.text !== l.text) { t.text = l.text; t.el.firstChild.textContent = l.text; } const cls = 'lb ' + (l.cls || ''); if (t.el.className !== cls) t.el.className = cls; } },
      webgl: gl
    };
    /* puts labels at their points, inside the stage, clear of each other, the caption and the view buttons */
    function place() {
      const R = host.getBoundingClientRect(), busy = [...host.querySelectorAll('.caption,.tools,#full,.fnav,#fdock')].map(e => { const r = e.getBoundingClientRect(); return { x: r.left - R.left, y: r.top - R.top, w: r.width, h: r.height }; });
      for (const t of tags) {
        const p = Array.isArray(t.at) ? v.set(...t.at) : v.copy(t.at); p.project(cam); const px = (p.x + 1) / 2 * W, py = (1 - p.y) / 2 * H, w = t.el.offsetWidth, h = t.el.offsetHeight; let x = Math.max(4, Math.min(W - S.side - w - 4, px + t.dx - w / 2)), y = Math.max(4, Math.min(H - h - 4, py + t.dy - h / 2));
        const hit = y => busy.find(b => x < b.x + b.w + 3 && x + w + 3 > b.x && y < b.y + b.h + 3 && y + h + 3 > b.y); const y0 = y; for (let s = 1; hit(y) && s < 40; s++) { const o = Math.ceil(s / 2) * 6 * (s % 2 ? -1 : 1), q = y0 + o; if (q > 3 && q < H - h - 3) y = q; }
        busy.push({ x, y, w, h }); t.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; const lead = t.el.lastChild, gap = py - y - h; lead.style.display = gap > 5 && t.dy < 0 && px > x + 3 && px < x + w - 3 ? '' : 'none'; lead.style.height = Math.max(0, gap - 2) + 'px'; lead.style.left = (px - x) + 'px';
      }
    }
    return S;
  }

  /* ---------- building blocks ---------- */
  const M = {
    steel: () => new T.MeshStandardMaterial({ color: 0xc9d3de, metalness: .92, roughness: .28 }), brass: () => new T.MeshStandardMaterial({ color: 0xe0b04a, metalness: .9, roughness: .3 }),
    solid: (c, r, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r == null ? .55 : r }, o)), clear: (c, a, o) => new T.MeshPhysicalMaterial(Object.assign({ color: c, transparent: true, opacity: a, roughness: .08, depthWrite: false, side: T.DoubleSide }, o))
  };
  const add = (g, geo, mat, x, y, z, shade) => { const m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.castShadow = shade !== false; m.receiveShadow = shade !== false; g.add(m); return m; };
  const cyl = (g, r, h, mat, x, y, z, r2) => add(g, new T.CylinderGeometry(r2 == null ? r : r2, r, h, 40), mat, x, y, z), box = (g, w, h, d, mat, x, y, z) => add(g, new T.BoxGeometry(w, h, d), mat, x, y, z), ball = (g, r, mat, x, y, z) => add(g, new T.SphereGeometry(r, 40, 28), mat, x, y, z);
  /* a thin rod whose two ends can be moved */
  const link = (g, r, mat) => { const m = add(g, new T.CylinderGeometry(r, r, 1, 10), mat), a = new T.Vector3(), b = new T.Vector3(), up = new T.Vector3(0, 1, 0); m.set = (p, q) => { a.set(...p); b.set(...q); m.position.copy(a).add(b).multiplyScalar(.5); b.sub(a); const L = b.length() || .001; m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(up, b.divideScalar(L)); }; return m; };
  const wire = (g, pts, mat, r) => add(g, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 60, r || .025, 8), mat);
  /* an arrow along ±x or ±y; len may be negative; hidden when very short */
  const arrow = (g, color, axis) => { const G = new T.Group(), m = new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: .45, roughness: .4 }), s = add(G, new T.CylinderGeometry(.045, .045, 1, 14), m, 0, .5, 0, false), h = add(G, new T.ConeGeometry(.13, .28, 20), m, 0, 1, 0, false); g.add(G); G.set = (x, y, z, len) => { const L = Math.abs(len); G.visible = L > .12; if (!G.visible) return; const b = Math.max(.02, L - .26); G.position.set(x, y, z); s.scale.y = b; s.position.y = b / 2; h.position.y = b + .12; G.rotation.z = axis === 'x' ? (len > 0 ? -Math.PI / 2 : Math.PI / 2) : len > 0 ? 0 : Math.PI; }; return G; };
  const paint = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.redo = (...a) => { x.clearRect(0, 0, w, h); fn(x, w, h, ...a); t.needsUpdate = true; }; return t; };
  /* + and − markers that always face the viewer */
  const glyph = {}; const sign = (g, k, size) => { if (!glyph[k]) { const t = paint(96, 96, x => { x.beginPath(); x.arc(48, 48, 42, 0, 7); x.fillStyle = k > 0 ? '#dc143c' : '#1f74d6'; x.fill(); x.lineWidth = 6; x.strokeStyle = '#fff'; x.stroke(); x.lineWidth = 11; x.beginPath(); x.moveTo(26, 48); x.lineTo(70, 48); if (k > 0) { x.moveTo(48, 26); x.lineTo(48, 70); } x.stroke(); }); t.redo(); glyph[k] = new T.SpriteMaterial({ map: t, toneMapped: false }); } const s = new T.Sprite(glyph[k]); s.scale.setScalar(size || .2); g.add(s); return s; };
  /* a meter box with a glowing screen; .set(title, value) */
  const meter = (g, x, y, z, w) => { const G = new T.Group(); G.position.set(x, y, z); g.add(G); box(G, w, w * .72, .5, M.solid(0xe8edf3, .45), 0, w * .36, 0); box(G, w * .9, w * .6, .04, M.solid(0x22344a, .5), 0, w * .37, .25); let last = ''; const t = paint(320, 200, (c, W, H, a, b) => { c.fillStyle = '#06130f'; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.fillStyle = '#a9c4e4'; c.font = '600 30px "Segoe UI",Arial'; c.fillText(a, W / 2, 48); c.fillStyle = '#5df08f'; c.font = '700 66px Consolas,monospace'; c.fillText(b, W / 2, 138, W - 16); }); const s = add(G, new T.PlaneGeometry(w * .82, w * .51), new T.MeshBasicMaterial({ map: t, toneMapped: false }), 0, w * .37, .275, false); s.receiveShadow = false; G.set = (a, b) => { if (last !== a + b) { last = a + b; t.redo(a, b); } }; return G; };
  /* an arrow in any direction: .set([x, y, z], [dx, dy, dz]); hidden when very short */
  const vec = (g, color, r) => { r = r || .045; const G = new T.Group(), m = new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: .45, roughness: .4 }), s = add(G, new T.CylinderGeometry(r, r, 1, 12), m, 0, .5, 0, false), h = add(G, new T.ConeGeometry(r * 2.9, r * 6.2, 18), m, 0, 1, 0, false), up = new T.Vector3(0, 1, 0), d = new T.Vector3(); g.add(G); G.set = (p, q) => { d.set(...q); const L = d.length(); G.visible = L > r * 2.6; if (!G.visible) return; const b = Math.max(.01, L - r * 6); G.position.set(...p); s.scale.y = b; s.position.y = b / 2; h.position.y = b + r * 2.9; G.quaternion.setFromUnitVectors(up, d.divideScalar(L)); }; return G; };
  /* a tube through points; rebuilt only when the key changes */
  const path = (g, mat, r) => { const m = add(g, new T.BufferGeometry(), mat, 0, 0, 0, false); m.set = (pts, key) => { m.visible = pts.length > 1; if (!m.visible || m.key === key) return; m.key = key; m.geometry.dispose(); m.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), Math.min(160, pts.length * 3), r || .02, 6); }; return m; };
  /* a ball whose colour and sign follow its charge: .charge(q); top: sign on the upper side, for views from above */
  const qball = (g, r, top) => { const G = new T.Group(), b = ball(G, r, new T.MeshStandardMaterial({ color: 0xcfd9e5, metalness: .35, roughness: .3 })), s = {}; for (const k of [1, -1]) { s[k] = sign(G, k, r * 1.25); s[k].position.set(0, top ? r * .82 : 0, top ? r * .72 : r * 1.08); } g.add(G); G.charge = q => { b.material.color.setHex(q > 0 ? 0xe8506a : q < 0 ? 0x4a90ea : 0xcfd9e5); s[1].visible = q > 0; s[-1].visible = q < 0; return G; }; return G.charge(0); };
  const stand = (g, x, z, h, r) => { box(g, r || .8, .14, r || .8, M.solid(0x35547f, .5), x, .07, z || 0); return cyl(g, .06, h, M.solid(0xf3f6fa, .4), x, h / 2 + .1, z || 0); };
  /* a fingertip at the origin, reaching up and to the right */
  const finger = g => { const G = new T.Group(), k = M.solid(0xd9a07a, .6), f = add(G, new T.CapsuleGeometry(.13, .8, 8, 20), k), a = add(G, new T.CapsuleGeometry(.24, .5, 8, 20), k), c = add(G, new T.CylinderGeometry(.33, .3, .6, 28), M.solid(0xf4f7fb, .7)); f.position.set(.36, .42, 0); a.position.set(1.02, 1.12, 0); c.position.set(1.5, 1.63, 0); f.rotation.z = a.rotation.z = c.rotation.z = -.78; g.add(G); return G; };
  window.Stage3D = { Stage, M, add, cyl, box, ball, link, wire, arrow, vec, path, qball, stand, finger, paint, sign, meter };

  /* ---------- numbers, text and small graphs ---------- */
  const F = window.Fmt = {
    K: 8.988e9, E: 1.602176634e-19, EPS: 8.854e-12, clamp: (v, a, b) => Math.max(a, Math.min(b, v)), mix: (a, b, t) => a + (b - a) * t, ease: t => t * t * (3 - 2 * t), to: (v, goal, d) => v < goal ? Math.min(goal, v + d) : Math.max(goal, v - d), wide: () => window.innerWidth > 640,
    num: (v, d) => { const t = Math.abs(v).toFixed(d); return (v < 0 && +t ? '−' : '') + t; }, plus: (v, d) => (+Math.abs(v).toFixed(d) && v > 0 ? '+' : '') + F.num(v, d), sup: n => String(n).replace(/./g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c] || '⁻'),
    sci: (v, d) => { if (!v) return '0'; let e = Math.floor(Math.log10(Math.abs(v))), m = v / 10 ** e; if (Math.abs(+m.toFixed(d)) >= 10) { e++; m /= 10; } return F.num(m, d) + ' × 10' + F.sup(e); },
    /* three significant figures, plain */
    fig: (v, n) => { n = n || 3; if (!v) return '0'; const e = Math.floor(Math.log10(Math.abs(v))); return F.num(+v.toPrecision(n), Math.max(0, n - 1 - e)); },
    /* moves s[a] towards s[b] at a steady speed for each [a, b, speed]; true while anything still moves */
    glide: (s, dt, list) => { let go = false; for (const [a, b, v] of list) if (s[a] !== s[b]) { s[a] = F.to(s[a], s[b], v * dt); go = go || s[a] !== s[b]; } return go; },
    table: (head, rows) => '<table><thead><tr>' + head.map(h => '<th scope="col">' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table>',
    /* { x: [min, max], y: [min, max], xl, yl, xt, yt: tick values, lines: [{ pts, color, dash }], dots: [[x, y, color]] } */
    plot(o) {
      const X = v => 44 + (v - o.x[0]) / (o.x[1] - o.x[0]) * 284, Y = v => 122 - (v - o.y[0]) / (o.y[1] - o.y[0]) * 106, t = v => String(v).replace('-', '−'), id = 'p' + (F.n = (F.n || 0) % 9 + 1); let g = '<clipPath id="' + id + '"><rect x="44" y="12" width="288" height="114"/></clipPath>';
      for (const v of o.yt || []) g += '<line x1="44" x2="328" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="#dbe5ef"/><text x="39" y="' + (Y(v) + 4) + '" text-anchor="end">' + t(v) + '</text>'; for (const v of o.xt || []) g += '<text x="' + X(v) + '" y="136" text-anchor="middle">' + t(v) + '</text>';
      g += '<path d="M44 14V122H328" fill="none" stroke="#52647a"/><text x="328" y="149" text-anchor="end">' + o.xl + '</text><text x="2" y="9">' + o.yl + '</text><g clip-path="url(#' + id + ')">'; for (const l of o.lines || []) g += '<polyline points="' + l.pts.map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' ') + '" fill="none" stroke="' + (l.color || '#1f74d6') + '" stroke-width="2"' + (l.dash ? ' stroke-dasharray="5 4"' : '') + '/>'; g += '</g>';
      for (const p of o.dots || []) g += '<circle cx="' + X(p[0]).toFixed(1) + '" cy="' + Y(p[1]).toFixed(1) + '" r="4.5" fill="' + (p[2] || '#dc143c') + '" stroke="#fff"/>'; return '<svg viewBox="0 0 340 152" role="img" aria-label="Graph of ' + o.yl + ' against ' + o.xl + '" font-size="11" fill="#52647a">' + g + '</svg>';
    }
  };
})();
