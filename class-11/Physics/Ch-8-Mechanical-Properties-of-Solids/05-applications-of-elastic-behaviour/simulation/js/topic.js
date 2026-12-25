/* Unit 5: Applications of elastic behaviour */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, G = 9.8;
  const sg = P => P.m * 1e3 * G / (Math.PI * P.r * P.r), sf = P => 300 / sg(P), thin = (P, n) => sf(P) >= n && 300 / sg({ m: P.m, r: P.r - 1 }) < n, crane = {
    nav: 'Crane rope', title: 'How thick must the rope be?', env: 'site', cam: { w: 9, h: 5.6, target: [.3, 2.4, 0], dir: [.14, .08, 1] },
    explain: 'A crane must lift heavy loads without stretching its steel rope for good. The stress has to stay below the yield strength, and in practice far below it. Choose the load and the thickness of the rope.',
    params: [range('m', 'Load', 1, 20, 1, 10, 'tonnes'), range('r', 'Radius of the rope', 5, 40, 1, 20, 'mm')],
    reads: { s: 'Stress in the rope', f: 'Safety factor', e: 'Stretch of a 50 m rope', w: 'Mass of 50 m of rope' },
    steps: ['Find the thinnest rope that just carries 10 tonnes.', 'Now ask for a safety factor of 10.', 'Double the load. Must the radius double too?'],
    remember: ['Needed area A = Mg/σ(yield).', '10 tonnes and 300 MPa: A = 3.3 cm², radius about 1 cm.', 'With a safety factor of 10 the radius is about 3 cm.', 'Such ropes are made of many thin wires: easier to bend and safer.'],
    note: 'Yield strength 300 MPa, breaking stress 400 MPa. The rope is drawn thicker than real. Its own weight is left out of the stress.',
    auto: [[{ m: 10, r: 33 }, 'Radius 33 mm: ten times safe.'], [{ m: 10, r: 11 }, 'Radius 11 mm: just enough, but dangerous.'], [{ m: 10, r: 10 }, '10 mm: the rope is stretched for good.'], [{ m: 10, r: 8 }, '8 mm: it breaks.']],
    make(root) {
      const X = .9, Y = 4.55, y = M.paint(0xe0a92e), rp = C.bar(root, M.satin(0x9fb0c2), true), r2 = C.bar(root, M.satin(0x9fb0c2), true), cr = C.crate(root, 1), bd = C.board(root, 1.9, 1, { legs: 1.4 }), W = C.force(root, 0xffc22e, () => P0.m + ' t', .055), hk = add(root, K.box(.3, .12, .3), M.dark()); for (const x of [-1.9, -1.5]) for (const z of [-.2, .2]) add(root, K.box(.07, Y + .4, .07), y, [x, (Y + .4) / 2, z]); for (let i = 0; i < 9; i++) for (const z of [-.2, .2]) add(root, K.box(.045, .66, .045), y, [-1.7, .3 + i * .54, z], [0, 0, i % 2 ? .65 : -.65]); add(root, K.box(5, .1, .1), y, [.2, Y + .32, .12]); add(root, K.box(5, .1, .1), y, [.2, Y + .32, -.12]); add(root, K.rbox(.7, .5, .6, .04), M.satin(0x566274), [-2.6, Y + .1, 0]); add(root, K.rbox(.4, .16, .4, .03), M.dark(), [X, Y + .2, 0]); add(root, K.rbox(1.6, .14, 1.4, .03), M.satin(0x566274), [-1.7, .07, 0]); bd.position.set(3.2, 2.1, 0); let S = {}, P0 = { m: 0 };
      return { dur: () => 3.8, draw(t, P) { P0 = P; const s = sg(P), br = s >= 400, pl = s >= 300 && !br, sz = .42 + .2 * Math.cbrt(P.m / 4), u = K.smooth((t - .4) / 2.6), tb = 1.3, up = br ? K.smooth((Math.min(t, tb) - .4) / 2.6) : u, h0 = 1.3 * up, fall = br && t > tb ? Math.max(0, h0 - 4.9 * (t - tb) ** 2) : h0, by = .08 + (br && t > tb ? fall : h0), top = by + sz, hang = .08 + h0 + sz + .15, R = P.r * .0022, neck = pl ? 1 : br ? 1.6 : 0; cr.scale.setScalar(sz); cr.position.set(X, by, 0); hk.position.set(X, top + .06, 0); const L = Y + .15 - hang, broken = br && t > tb; rp.shape(broken ? L * .45 : L, q => R * (1 - .12 * neck)); rp.position.set(X, broken ? Y + .15 - L * .225 : hang + L / 2, 0); r2.visible = broken; if (broken) { r2.shape(L * .3, () => R); r2.position.set(X + .15, top + .12 + L * .15 * .9, 0); r2.rotation.z = -.25; } W.put(X, by + sz / 2, sz / 2 + .1, 0, -.25 - P.m * .02); S = { s, br, pl, broken, by, sz }; bd.set([[F(s, 0) + ' MPa', .32, s >= 300 ? '#ff7d6e' : '#ffd24a'], ['safety ' + F(300 / s, s > 250 ? 2 : 1), .2, '#9db0ce']]); },
        read: (t, P) => [{ s: F(S.s, 1) + ' MPa', f: F(300 / S.s, 2), e: S.s < 300 ? F(S.s / 2e5 * 5e4, 0) + ' mm' : 'permanent', w: F(Math.PI * P.r * P.r * 1e-6 * 50 * 7860, 0) + ' kg' }, S.s >= 300 ? 'motion' : 'rest', S.br ? (S.broken ? 'The rope is broken!' : 'Far too much stress') : S.pl ? 'Stretched for good: throw it away' : 300 / S.s >= 10 ? 'Safe for daily use' : 300 / S.s >= 4 ? 'It holds, with some reserve' : 'It holds, but the reserve is small', `${P.m} 000 kg × 9.8 ÷ ${F(Math.PI * P.r * P.r, 0)} mm² = ${F(S.s, 1)} MPa. Yield at 300 MPa.`],
        labels: [W.lab('amber', 3, 6)] };
    }
  };
  C.activity(crane);

  const BE = [['Steel', 200, 0x9fb0c2], ['Aluminium', 70, 0xd5dde6]], sag = P => P.W * P.l ** 3 / (4 * P.b / 100 * (P.d / 100) ** 3 * BE[P.k][1] * 1e9) * 1e3;
  C.activity({
    nav: 'Beam of a bridge', title: 'Depth counts three times', env: 'park', cam: { w: 9, h: 4.8, target: [0, 1.7, 0], dir: [.2, .16, 1] },
    explain: 'A beam lies on two supports and carries a load in the middle. It sags. You can make it wider or deeper. Try both and see why the beams of a bridge are placed on edge and look like the letter I.',
    params: [choice('k', 'Beam of', BE.map((b, i) => [i, b[0]]), 0), range('W', 'Load in the middle', 500, 2000, 500, 1000, 'N'), range('l', 'Distance of the supports', 2, 4, 1, 3, 'm'), range('b', 'Width', 4, 12, 2, 6, 'cm'), range('d', 'Depth', 4, 12, 2, 6, 'cm')],
    reads: { s: 'Sag in the middle', b: 'With twice the width', d: 'With twice the depth', m: 'Mass of the beam' },
    steps: ['Double the width from 6 to 12 cm, then the depth.', 'Lay a 4 × 12 cm beam flat, then on edge.', 'Double the distance of the supports.'],
    remember: ['Sag δ = W l³/(4 b d³ Y).', 'Twice the depth: one eighth of the sag, with only twice the mass.', 'But a deep thin plate may buckle. The I shape gives depth without buckling and saves metal.', 'Long bridges need several supports, since l³ grows fast.'],
    note: 'Sag drawn 2.5 times and the section 2 times too large. The weight of the beam itself is left out.',
    auto: [[{ k: 0, W: 1000, l: 3, b: 12, d: 4 }, 'Laid flat, 12 wide and 4 deep: 4.4 mm.'], [{ k: 0, W: 1000, l: 3, b: 4, d: 12 }, 'On edge: nine times less.'], [{ k: 0, W: 2000, l: 4, b: 4, d: 4 }, 'Long and thin: 63 mm.']],
    make(root) {
      const k = 1.6, Y = 1.9, bm = BE.map(b => C.beam(root, M.satin(b[2]))), su = [-1, 1].map(() => { const g = C.group(root); add(g, K.rbox(.4, Y - .15, 1, .04), M.satin(0x7a6a55), [0, (Y - .15) / 2, 0]); add(g, K.cyl(.08, .08, .9, 20), M.dark(), [0, Y - .08, 0], [Math.PI / 2, 0, 0]); return g; }), kg = C.kg(root, 0xd9483b), st = C.stick(root, M.dark(), .02), ln = C.dots(root, 60, 0xffffff, .014), f = C.force(root, 0xffc22e, () => P0.W + ' N', .055), ch = C.barsS('Sag (mm)', 2); let S = {}, P0 = { W: 0 };
      return { chart: ch, dur: () => 2.8, draw(t, P) { P0 = P; const u = K.smooth(t / 1.8), s = sag(P), L = P.l * k, dd = P.d / 100 * 2 * k, D0 = s / 1e3 * k * 2.5 * u, y = Y + dd / 2, w = x => { const z = Math.min(1, Math.abs(x) / (L / 2)), a = (1 - z) / 2; return Math.abs(x) > L / 2 ? -D0 * 3 / L * (Math.abs(x) - L / 2) : D0 * (3 * a - 4 * a ** 3); }; bm.forEach((b, i) => { b.visible = i === P.k; }); bm[P.k].position.y = y; bm[P.k].bend(L + .4, dd, P.b / 100 * 2 * k, w); su.forEach((g, i) => { g.position.x = (i ? 1 : -1) * L / 2; }); const yb = y - D0 - dd / 2; kg.size(P.W / 250); st.to([0, yb, 0], [0, yb - .2, 0]); kg.position.set(0, yb - .2, 0); f.put(.55, yb - .15, .3, 0, -.18 - P.W * .00022); ln.set(60, i => [(i / 59 - .5) * L, y, P.b / 100 * k + .03]); S = { s, now: s * u }; ch.draw([['now', s, '#ffd24a'], ['2 × width', s / 2, '#5ab0ff'], ['2 × depth', s / 8, '#3ee0c4']], s); },
        read: (t, P) => [{ s: F(S.now, 2) + ' mm', b: F(S.s / 2, 2) + ' mm', d: F(S.s / 8, 2) + ' mm', m: F(P.b * P.d * 1e-4 * P.l * (P.k ? 2700 : 7860), 1) + ' kg' }, 'rest', `It sags by ${F(S.s, 2)} mm`, `${P.W} × ${P.l}³ ÷ (4 × ${F(P.b / 100, 2)} × ${F(P.d / 100, 2)}³ × ${BE[P.k][1]} × 10⁹) = ${C.sci(S.s / 1e3, 2)} m.`],
        labels: [f.lab('amber', 3, 6)] };
    }
  });

  const WO = [['Earth', 9.8, 0x7d7466], ['Venus', 8.87, 0xb08a55], ['Mars', 3.72, 0xb0593a]], top = i => 3e8 / 2700 / WO[i][1] / 1e3;
  C.activity({
    nav: 'Highest mountain', title: 'Why no mountain is 20 km high', env: 'lab', cam: { w: 9.4, h: 5.2, target: [0, 1.9, 0], dir: [.05, .16, 1] },
    explain: 'The foot of a mountain carries all the rock above it. If the mountain is too high, the rock at the foot can no longer resist and slowly flows sideways. Then the mountain sinks. How high can it be?',
    params: [choice('k', 'World', WO.map((w, i) => [i, w[0]]), 0), range('h', 'Height you want to build', 2, 30, 1, 9, 'km')],
    reads: { s: 'Stress at the foot hρg', l: 'Rock resists up to', m: 'Greatest height here', n: 'Real record' },
    steps: ['Build 9 km on the Earth, like Mount Everest.', 'Try 15 km.', 'Do the same on Mars. Why does it work there?'],
    remember: ['At the foot the rock is not held at the sides, so it is under shear.', 'Limit: hρg = 3 × 10⁸ N/m², the elastic limit of typical rock.', 'With ρ = 2700 kg/m³ this gives about 11 km on the Earth.', 'Smaller g allows higher mountains.'],
    note: 'A small model; the ruler shows kilometres. Rough estimate as in the textbook. The sinking takes millions of years.',
    auto: [[{ k: 0, h: 9 }, 'Earth, 9 km: it stands.'], [{ k: 0, h: 20 }, '20 km: the foot flows and it sinks to 11 km.'], [{ k: 2, h: 22 }, 'Mars, 22 km: like Olympus Mons.']],
    make(root) {
      const k = .115, sn = [], N = 40, R = 26, mt = WO.map(w => { const g = new T.PlaneGeometry(1, 1, 56, N), m = add(root, g, new T.MeshStandardMaterial({ color: w[2], roughness: 1, flatShading: true, side: T.DoubleSide })); m.g = g; m.frustumCulled = false; return m; }), sc = C.scale(root, true, [3.3, .05, .4]), a1 = C.vec3(root, 0xff7d6e, .06).over(), a2 = C.vec3(root, 0xff7d6e, .06).over(), lim = C.dots(root, 70, 0xffd24a, .025), ch = C.barsS('Stress at the foot (MPa)', 0); C.scaleUnit = 'km'; sc.set(k, 30); C.scaleUnit = ''; const rz = (i, j) => { const x = Math.sin(i * 12.9 + j * 78.2) * 43758.5; return x - Math.floor(x); }; let S = {};
      return { chart: ch, dur: () => 5, draw(t, P) { const H = top(P.k), over = P.h > H, q = over ? K.smooth((t - 1) / 3.4) : 0, h = P.h + (H - P.h) * q, w0 = .9 + P.h * .055, w = w0 * Math.sqrt(P.h / h) * (1 + .1 * q); mt.forEach((m, i) => { m.visible = i === P.k; }); const p = mt[P.k].g.attributes.position; for (let j = 0; j <= N; j++) for (let i = 0; i <= 56; i++) { const a = i / 56 * Math.PI * 2, u = j / N, ii = i % 56, r = u * w * (1 + .16 * Math.sin(3 * a) * u + .08 * Math.sin(7 * a + 1) * u), y = h * k * Math.pow(1 - u, 1.25) * (1 + (j && j < N ? .16 * (rz(ii, j) - .5) : 0)); p.setXYZ(j * 57 + i, Math.cos(a) * r, .04 + y, Math.sin(a) * r); } p.needsUpdate = true; mt[P.k].g.computeVertexNormals(); const s = h * 1e3 * 2700 * WO[P.k][1] / 1e6, fl = over && q < .98; a1.to([w * .75, .25, w * .7], [w * .75 + .9, .25, w * .7]); a2.to([-w * .75, .25, w * .7], [-w * .75 - .9, .25, w * .7]); a1.visible = a2.visible = !!fl; lim.set(70, i => [-3 + i * .09, .04 + H * k, .2]); S = { H, over, h, s, q }; ch.draw([['now', s, s > 300.5 ? '#ff7d6e' : '#ffd24a'], ['limit', 300, '#5ab0ff']], Math.max(400, P.h * 2.7 * WO[P.k][1])); },
        read: (t, P) => [{ s: F(S.s, 0) + ' MPa', l: '300 MPa', m: F(S.H, 1) + ' km', n: ['Mount Everest, 8.8 km', 'Maxwell Montes, 11 km', 'Olympus Mons, 22 km'][P.k] }, S.over && S.q < .98 ? 'motion' : 'rest', !S.over ? 'The mountain stands' : S.q < .02 ? 'Too high for its foot' : S.q < .98 ? 'The foot flows, the mountain sinks' : `It has sunk to ${F(S.H, 1)} km`, `h = 3 × 10⁸ ÷ (2700 × ${F(WO[P.k][1], 2)}) = ${F(S.H * 1e3, 0)} m.`],
        labels: [C.label('greatest height', () => [-2.6, .04 + S.H * k, .2], 'amber', 2, 10), C.label(() => F(S.h, 1) + ' km', () => [0, .04 + S.h * k, 0], 'cyan', 3, 10)] };
    }
  });
  C.missions(crane, [
    ['Find the thinnest rope that carries 10 tonnes without yielding.', P => P.m === 10 && thin(P, 1), { m: 10, r: 11 }],
    ['Find the thinnest rope for 10 tonnes with a safety factor of at least 10.', P => P.m === 10 && thin(P, 10), { m: 10, r: 33 }],
    ['Find the thinnest rope for 5 tonnes with a safety factor of at least 10.', P => P.m === 5 && thin(P, 10), { m: 5, r: 23 }],
    ['With a 20 mm rope and a safety factor of at least 10, lift as many whole tonnes as you can.', P => P.r === 20 && P.m === 3, { r: 20, m: 3 }],
    ['Find the thinnest rope for 20 tonnes with a safety factor of at least 5.', P => P.m === 20 && thin(P, 5), { m: 20, r: 33 }]
  ], { defs: { m: 8, r: 15 } });
})();
