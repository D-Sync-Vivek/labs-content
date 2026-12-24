/* Unit 3: Atmospheric and gauge pressure */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, G = 9.8, D = Math.PI / 180, near = (a, b, e = 1e-6) => Math.abs(a - b) < e, air = h => 101.3 * Math.exp(-h / 8);
  C.activity({
    nav: 'Barometer', title: 'How air holds up mercury', env: 'lab', cam: { w: 7.6, h: 5.5, target: [.5, 2.3, 0], dir: [.08, .1, 1] },
    explain: 'A tube full of mercury is turned over into a dish. The mercury sinks a little and then stops: the air pressing on the dish holds the column. Carry the barometer up a mountain, or tilt the tube.',
    params: [range('h', 'Height above the sea', 0, 8, 1, 0, 'km'), range('q', 'Tilt of the tube', 0, 40, 10, 0, '°')],
    reads: { l: 'Height of the column', p: 'Pressure of the air', s: 'Length along the tube', w: 'Water would stand at' },
    steps: ['Read the height at the sea and on Mount Everest.', 'Tilt the tube. What stays, what changes?', 'What is in the space above the mercury?'],
    remember: ['Atmospheric pressure Pa = ρgh of the column.', 'At sea level: 76 cm of mercury = 1.013 × 10⁵ Pa = 1 atm.', '1 torr = 1 mm of mercury. 1 bar = 10⁵ Pa.', 'The space at the top is almost empty: Torricelli\'s vacuum.'],
    note: 'Pressure at height h calculated as 101.3 kPa × e^(−h/8 km), a simple model. Tube 1 m long.',
    auto: [[{ h: 0, q: 0 }, 'Sea level: 760 mm.'], [{ h: 0, q: 40 }, 'Tilted: more tube is filled, the height stays.'], [{ h: 5, q: 0 }, '5 km up: little more than half.'], [{ h: 8, q: 0 }, '8 km up: 280 mm.']],
    make(root) {
      const k = 3.2, Y = .95, hg = C.liq(C.HG, 1), tb = add(root, K.cyl(.085, .085, k, 32), C.GL()), me = add(root, K.cyl(.065, .065, 1, 32), hg), sc = C.scale(root, true, [-1.5, Y, 0]), ln = C.dots(root, 50, 0xffd24a, .02), graph = C.graph('Air pressure against height'), bd = C.board(root, 1.8, 1, { legs: 1.3 }), ar = [-.55, .55].map(() => C.vec3(root, 0x3ee08a, .05)); C.bench(root, 4.4, .7, 1.8); add(root, K.cyl(.9, .8, .36, 48, true), C.GL(), [0, .9, 0]); add(root, K.cyl(.82, .78, .25, 48), hg, [0, Y - .125, 0]); C.scaleUnit = 'm'; sc.set(k, 1); bd.position.set(3, 2.2, 0); tb.castShadow = false; let S = {};
      return { chart: graph, dur: () => 2.8, draw(t, P) { const u = K.smooth(t / 2), p = air(P.h), H = p / 101.3 * .76, q = P.q * D, l = Math.min(1, H / Math.cos(q)), now = 1 + (l - 1) * u, dir = [Math.sin(q), Math.cos(q)]; tb.position.set(dir[0] * (k / 2 - .1), Y + dir[1] * (k / 2 - .1), 0); tb.rotation.z = -q; const L = now * k; me.scale.y = L + .1; me.position.set(dir[0] * (L / 2 - .05), Y + dir[1] * (L / 2 - .05), 0); me.rotation.z = -q; ln.set(50, i => [-1.1 + i * .053, Y + H * k, .1]); const a = p * .0085; ar.forEach((v, i) => { const x = i ? .55 : -.55; v.to([x, Y + .05 + a, .2], [x, Y + .05, .2]); }); S = { p, H, l, a, d: dir }; bd.set([[F(H * 1e3, 0) + ' mm', .32, '#ffd24a'], [F(p, 1) + ' kPa', .2, '#9db0ce']]); graph.draw({ x0: 0, x1: 10, y0: 0, y1: 120, nx: 5, ny: 4, xl: 'height (km)', yl: 'pressure (kPa)', lines: [[air, '#3ee0c4', 'air']], dots: [[P.h, p, '#ffd24a']] }); },
        read: (t, P) => [{ l: F(S.H * 1e3, 0) + ' mm', p: F(S.p, 1) + ' kPa', s: F(S.l * 1e3, 0) + ' mm', w: F(S.p / G, 1) + ' m' }, 'rest', `${F(S.p / 101.3, 2)} atm`, `ρgh = 13 600 × 9.8 × ${F(S.H, 3)} = ${F(13.6 * G * S.H, 1)} kPa.` + (P.q ? ' The height counts, not the length along the tube.' : '')],
        labels: [C.label('air pushes', () => [-.55, Y + .1 + S.a, .2], 'cyan', 2, 14), C.label(() => S.l < .96 ? 'empty space' : '', () => [S.d[0] * (S.l + 1) / 2 * k, Y + S.d[1] * (S.l + 1) / 2 * k, .1], undefined, 1, 20)] };
    }
  });

  const LQ = [['Oil', 800, 0xe0a92e], ['Water', 1000, 0x2f8fd8], ['Mercury', 13600, C.HG]], dh = P => P.p * 1e3 / LQ[P.k][1] / G, man = {
    nav: 'Manometer', title: 'Measure a gas with a bent tube', env: 'lab', cam: { w: 7.4, h: 4.8, target: [.3, 2, 0], dir: [.08, .1, 1] },
    explain: 'One arm of the bent tube is joined to a flask of gas, the other is open to the air. If the gas presses harder than the air, the liquid moves towards the open side. The difference of the levels gives the gauge pressure.',
    params: [range('p', 'Gauge pressure of the gas', -4, 4, .5, 2, 'kPa', 1), choice('k', 'Liquid in the tube', LQ.map((l, i) => [i, l[0]]), 1)],
    reads: { h: 'Difference of the levels', g: 'Gauge pressure P − Pa', a: 'Absolute pressure P', w: 'The gas presses' },
    steps: ['Set the pressure to zero. What do the levels do?', 'Go below zero. Which side rises now?', 'Why is mercury a poor choice for such small pressures?'],
    remember: ['P − Pa = ρgh is the gauge pressure.', 'Absolute pressure P = Pa + ρgh.', 'Tyre and blood pressure gauges show gauge pressure.', 'Light liquids are sensitive, heavy ones measure high pressures.'],
    note: 'Outside air 101.3 kPa. The width of the tube does not matter.',
    auto: [[{ p: 2, k: 1 }, 'Water, 2 kPa: 20 cm.'], [{ p: 0, k: 1 }, 'Same as the air: equal levels.'], [{ p: -3, k: 1 }, 'Below the air pressure: the liquid is drawn in.'], [{ p: 4, k: 2 }, 'Mercury: only 3 cm.']],
    make(root) {
      const k = 3, X = [-.1, .9], Y0 = 1, Y = 1.95, r = .13, wh = LQ.map(l => { const q = C.liq(l[2], l[1] > 5e3 ? 1 : .8), g = C.group(root); g.a = C.col(g, r * .85, q); g.b = C.col(g, r * .85, q); add(g, new T.TorusGeometry(.5, r * .85, 20, 40, Math.PI), q, [.4, Y0, 0], [0, 0, Math.PI]).castShadow = false; return g; }); C.pipeV(root, r, 2.2, X[0], Y0); C.pipeV(root, r, 2.2, X[1], Y0); add(root, new T.TorusGeometry(.5, r, 20, 40, Math.PI), C.TUBE(), [.4, Y0, 0], [0, 0, Math.PI]).castShadow = false; const pts = [[-.1, 3.15], [-.1, 3.4], [-.2, 3.55], [-.45, 3.6], [-1.6, 3.6], [-1.9, 3.5], [-2, 3.25], [-2, 2.6]].map(p => new T.Vector3(p[0], p[1], 0)); add(root, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, .1, 16), C.TUBE()).castShadow = false; add(root, new T.SphereGeometry(.75, 40, 28), C.GL(), [-2, 1.95, 0]); add(root, K.cyl(.5, .6, 1.2, 40), M.satin(0x566274), [-2, .6, 0]); add(root, K.rbox(1.8, .4, .7, .04), M.wood(), [.4, .2, 0]); add(root, K.box(1.6, 2.9, .05), M.satin(0xf4f1ea), [.4, 1.85, -.22]); const gas = C.dots(root, 70, 0xff9a5e, .025), z1 = C.dots(root, 40, 0xffffff, .014), up = C.stick(root, 0xd9302b, .015), bd = C.board(root, 1.7, 1, { legs: 1.3 }); bd.position.set(2.75, 2.2, 0); let S = {};
      return { dur: () => 2.6, draw(t, P) { const u = K.smooth(t / 1.8), h = dh(P) * u, y1 = Y - h * k / 2, y2 = Y + h * k / 2; wh.forEach((g, i) => { g.visible = i === P.k; }); wh[P.k].a.put(X[0], Y0, y1); wh[P.k].b.put(X[1], Y0, y2); const n = Math.round(40 + P.p * 7); gas.set(n, i => { const a = i * 2.4 + t * (i % 2 ? .5 : -.4), z = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - z * z), w = .62 * Math.cbrt((i * .618) % 1); return [-2 + w * q * Math.cos(a), 1.95 + w * z, w * q * Math.sin(a)]; }); z1.set(Math.abs(h) > .01 ? 40 : 0, i => [X[0] + i / 39 * 1.35, y1, .15]); up.to([1.25, y1, .15], [1.25, y2, .15]); S = { h, y: (y1 + y2) / 2 }; bd.set([[F(Math.abs(h) * 100, 1) + ' cm', .32, '#ffd24a'], [LQ[P.k][0].toLowerCase(), .2, '#9db0ce']]); },
        read: (t, P) => [{ h: F(Math.abs(S.h) * 100, 1) + ' cm', g: num(P.p, 1) + ' kPa', a: F(101.3 + P.p, 1) + ' kPa', w: P.p > 0 ? 'harder than the air' : P.p < 0 ? 'less than the air' : 'like the air' }, 'rest', P.p ? `Gauge pressure ${num(P.p, 1)} kPa` : 'No gauge pressure', `ρgh = ${LQ[P.k][1]} × 9.8 × ${F(Math.abs(dh(P)), 3)} = ${F(Math.abs(P.p) * 1e3, 0)} Pa.`],
        labels: [C.label('gas', () => [-2, 2.1, .75], 'amber', 2, 0), C.label('open to the air', () => [.9, 3.2, 0], 'cyan', 2, 14), C.label(() => Math.abs(S.h) > .06 ? 'h' : '', () => [1.33, S.y, .15], 'amber', 3, 0)] };
    }
  };
  C.activity(man);

  const need = P => 101.3e3 * (1 - P.a / 100) * Math.PI * (P.R / 100) ** 2 / 1e3;
  C.activity({
    nav: 'Pull them apart', title: 'The hemispheres of Magdeburg', env: 'park', cam: { w: 8.6, h: 4.6, target: [0, 1.75, 0], dir: [.18, .14, 1] },
    explain: 'Two hollow half balls are put together and the air is pumped out. Nothing glues them, yet they hold. The air outside presses them together. In 1654 teams of horses could not pull such a ball apart.',
    params: [range('R', 'Radius of the ball', 10, 30, 5, 25, 'cm'), range('a', 'Air left inside', 0, 100, 20, 0, '%'), range('F', 'Pull on each side', 2, 30, 2, 10, 'kN')],
    reads: { d: 'Difference of pressure', n: 'Force needed', w: 'Like the weight of', s: 'Your pull' },
    steps: ['Find the pull that opens the 25 cm ball.', 'Let some air back in. How does the needed force change?', 'Double the radius from 10 to 20 cm.'],
    remember: ['F = (P outside − P inside) × πR².', 'The area is the circle, not the surface of the half ball.', 'We do not feel the air: the pressure inside our body balances it.', 'Suction cups and drinking straws work with the same air pressure.'],
    note: 'Outside 101.3 kPa. Each side pulls with the same force; one side could also be a wall.',
    auto: [[{ R: 25, a: 0, F: 10 }, '10 kN: the ball holds.'], [{ R: 25, a: 0, F: 20 }, '20 kN: just enough to open it.'], [{ R: 25, a: 60, F: 10 }, 'Some air inside: 8 kN is enough.']],
    make(root) {
      const k = 3, Y = 1.75, hs = [-1, 1].map(s => { const g = C.group(root), b = C.group(g); add(b, new T.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({ color: 0xc98a3a, metalness: .55, roughness: .35, side: T.DoubleSide }), null, [0, 0, -s * Math.PI / 2]); add(b, new T.TorusGeometry(1.02, .06, 14, 60), M.satin(0x8a5a22), [s * .05, 0, 0], [0, Math.PI / 2, 0]); add(b, new T.TorusGeometry(.13, .035, 12, 30), M.dark(), [s * 1.1, 0, 0]); g.b = b; g.s = s; return g; }), ro = [0, 1].map(() => C.stick(root, M.wood(), .03)), f = [0, 1].map(i => C.force(root, 0x3ee08a, () => P0.F + ' kN', .07)), ar = Array.from({ length: 10 }, () => C.vec3(root, 0x8fd0ff, .035)); for (const x of [-.0]) { add(root, K.rbox(1, .8, .8, .04), M.wood(), [x, .4, 0]); } let P0 = { F: 0 }, S = {};
      return { dur: () => 3, draw(t, P) { P0 = P; const u = K.smooth(t / 1.6), r = P.R / 100 * k, n = need(P), op = P.F >= n - 1e-9, g = op && t > 1.7 ? .75 * K.smooth((t - 1.7) / .6) : 0, y = .85 + r; hs.forEach((h, i) => { h.b.scale.setScalar(r); h.position.set(h.s * g, y, 0); const e = h.s * (g + 1.22 * r); ro[i].to([e, y, 0], [h.s * 2.4, y, 0]); f[i].put(h.s * 2.45, y, 0, h.s * (.15 + P.F * .04) * Math.max(.3, u), 0); }); const L = (1 - P.a / 100) * .42; ar.forEach((a, i) => { const w = (36 + i % 5 * 27) * Math.PI / 180, s = i < 5 ? 1 : -1, c = [s * Math.sin(w), Math.cos(w)]; a.to([c[0] * (r * 1.06 + L), y + c[1] * (r * 1.06 + L), 0], [c[0] * r * 1.06, y + c[1] * r * 1.06, 0]); if (g > .01 || L < .06) a.visible = false; }); S = { n, op, g, y, r }; },
        read: (t, P) => [{ d: F(101.3 * (1 - P.a / 100), 1) + ' kPa', n: F(S.n, 1) + ' kN', w: F(S.n * 1e3 / G, 0) + ' kg', s: P.F + ' kN' }, S.g > 0 ? 'motion' : 'rest', S.g > 0 ? 'They come apart' : S.op ? 'Pull is strong enough' : 'They hold together', `${F(101.3 * (1 - P.a / 100), 1)} kPa × ${F(Math.PI * (P.R / 100) ** 2, 4)} m² = ${F(S.n, 1)} kN.`],
        labels: [f[0].lab('cyan', 3, 10), f[1].lab('cyan', 3, 10), C.label(() => P0.a < 100 && !S.g ? 'air presses' : '', () => [0, S.y + S.r + .1, 0], undefined, 1, 34)] };
    }
  });
  C.missions(man, [
    ['With water, get a level difference of 20.4 cm on the open side.', P => P.k === 1 && P.p === 2, { k: 1, p: 2 }],
    ['Set the gas 3 kPa below the air pressure and measure with oil.', P => P.k === 0 && P.p === -3, { k: 0, p: -3 }],
    ['Make the levels equal.', P => P.p === 0, { p: 0 }],
    ['Reach an absolute pressure of 104.3 kPa and use mercury.', P => P.k === 2 && P.p === 3, { k: 2, p: 3 }],
    ['Find the greatest difference of the levels.', P => P.k === 0 && Math.abs(P.p) === 4, { k: 0, p: 4 }]
  ], { defs: { p: 1, k: 1 } });
})();
