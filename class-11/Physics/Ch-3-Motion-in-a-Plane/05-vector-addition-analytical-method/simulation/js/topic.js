/* Unit 5: Vector addition, analytical method */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, TAU, D, num, sgn } = C, cs = q => Math.cos(q * D), sn = q => Math.sin(q * D);
  C.activity({
    nav: 'Add the parts', title: 'x with x, y with y', env: 'studio', cam: { w: 9.6, h: 6.7, target: [0, .2, .4], dir: C.TOP },
    explain: 'Split each arrow into its x and y parts. The x parts line up on the x-axis and add. The y parts add on the y-axis. The two totals build R.',
    params: [range('a', 'Aₓ', -4, 4, 1, 4, ''), range('b', 'Aᵧ', -3, 3, 1, 1, ''), range('c', 'Bₓ', -4, 4, 1, -1, ''), range('d', 'Bᵧ', -3, 3, 1, 3, '')],
    reads: { x: 'Rₓ = Aₓ + Bₓ', y: 'Rᵧ = Aᵧ + Bᵧ', r: '|R|', d: 'Direction of R' },
    steps: ['Predict Rₓ and Rᵧ, then run.', 'Find |R| with Pythagoras and θ with tan θ = Rᵧ ÷ Rₓ.', 'Choose B so that R is zero.'],
    remember: ['R = (Aₓ + Bₓ) î + (Aᵧ + Bᵧ) ĵ. For A − B, subtract the parts.', '|R| = √(Rₓ² + Rᵧ²), tan θ = Rᵧ/Rₓ.', 'Check the signs of Rₓ and Rᵧ to pick the correct quarter for θ.', 'The method works for any number of vectors, and in three dimensions.'],
    note: 'Red and blue bars are the parts of A and B.',
    auto: [[{ a: 4, b: 1, c: -1, d: 3 }, '4 − 1 = 3 and 1 + 3 = 4, so |R| = 5.'], [{ a: 3, b: 2, c: 1, d: 1 }, 'All parts positive.'], [{ a: -2, b: 3, c: -2, d: -1 }, 'R in the second quarter.'], [{ a: 2, b: -3, c: -2, d: 3 }, 'Opposite vectors: R = 0.']],
    make(root) {
      const p = C.plane(root, { x0: -9, x1: 9, y0: -7.5, y1: 7.5, k: .48, fs: .34 }), A = p.arrow(0xff7d6e, .065), B = p.arrow(0x5ab0ff, .065), R = p.arrow(0xffd24a, .085), ax = p.arrow(0xff7d6e, .04), bx = p.arrow(0x5ab0ff, .04), ay = p.arrow(0xff7d6e, .04), by = p.arrow(0x5ab0ff, .04), e1 = p.dots(40, 0xffffff, .025), e2 = p.dots(40, 0xffffff, .025); let P0 = null, X = 0, Y = 0, z = 0;
      return { dur: () => 6, draw(t, P) { P0 = P; X = P.a + P.c; Y = P.b + P.d; const s = i => K.smooth((t - i) / .7), g = s(.7); A.set(0, 0, P.a * s(0), P.b * s(0), .16); B.set(P.a, P.b, P.c * g, P.d * g, .16); ax.set(0, 0, P.a * s(1.5), 0, .1); bx.set(P.a, 0, P.c * s(2.1), 0, .24); ay.set(0, 0, 0, P.b * s(2.9), .1); by.set(0, P.b, 0, P.d * s(3.5), .24); z = s(4.5); const n = Math.round(40 * s(4.2)); e1.put(n, i => [X, Y * i / 40]); e2.put(n, i => [X * i / 40, Y]); R.set(0, 0, X * z, Y * z, .34); },
        read: (t, P, done) => { const m = Math.hypot(P.a + P.c, P.b + P.d); return [{ x: t > 2.8 ? `${num(P.a, 0)} + (${num(P.c, 0)}) = ${num(X, 0)}` : '…', y: t > 4.2 ? `${num(P.b, 0)} + (${num(P.d, 0)}) = ${num(Y, 0)}` : '…', r: done ? F(m, 2) : '…', d: done ? C.ang(X, Y) : '…' }, done ? 'rest' : 'info', done ? 'R = ' + C.ij(X, Y, 0) : t < 1.5 ? 'Drawing A and B' : t < 2.9 ? 'Adding the x parts' : t < 4.2 ? 'Adding the y parts' : 'Building R', done ? (m < .01 ? 'B = −A, so the sum is the null vector.' : `|R| = √(${num(X, 0)}² + ${num(Y, 0)}²) = ${F(m, 2)}.`) : 'No drawing to scale is needed: the numbers do the work.']; },
        labels: [p.lab('A', () => [P0.a / 2, P0.b / 2, .2], 'amber', 3, 10), p.lab('B', () => [P0.a + P0.c / 2, P0.b + P0.d / 2, .2], 'cyan', 3, 10), p.lab(() => z > .9 && Math.hypot(X, Y) > .5 ? 'R' : '', () => [X / 2, Y / 2, .35], undefined, 3, -26)] };
    }
  });

  const RW = 40, river = {
    nav: 'Cross a river', title: 'The boat goes where the sum points', env: 'village', cam: { w: 12.4, h: 6.6, target: [0, .2, .1], dir: [0, 1.05, 1] },
    explain: 'The engine gives a velocity along the bow. The current adds its own velocity to the right. The boat follows the sum of the two.',
    params: [range('v', 'Speed in still water', 4, 8, 1, 4, 'm/s'), range('q', 'Bow turned upstream (+) or down (−)', -30, 45, 5, 0, '°'), range('c', 'Speed of the current', 0, 3, 1, 2, 'm/s')],
    reads: { x: 'Along the river, vₓ', y: 'Across the river, vᵧ', t: 'Time to cross', d: 'Drift downstream' },
    steps: ['Point straight across. How far does the boat drift?', 'Turn upstream until the drift is zero.', 'Which heading gives the shortest crossing time?'],
    remember: ['vₓ = current − v sin φ, vᵧ = v cos φ (φ = angle turned upstream).', 'Crossing time = width ÷ vᵧ. The current does not change it.', 'To land exactly opposite: v sin φ = speed of the current.', 'Least time: point straight across and accept the drift.'],
    note: 'River 40 m wide. The current is the same everywhere.',
    auto: [[{ v: 4, q: 0, c: 2 }, 'Straight across: 10 s, 20 m of drift.'], [{ v: 4, q: 30, c: 2 }, '30° upstream: it lands exactly opposite.'], [{ v: 4, q: -30, c: 2 }, 'Turned downstream: far more drift.'], [{ v: 8, q: 0, c: 2 }, 'Faster boat: half the time, half the drift.']],
    make(root) {
      const p = C.plane(root, { x0: -44, x1: 62, y0: 0, y1: RW, k: .118, step: 10, big: 20, tone: 'water', frame: false, nums: false }); for (const [y, s] of [[-4.6, 1], [RW + 4.6, -1]]) { add(root, K.rbox(12.6, .24, 1.04, .08), C.surface('grass', [8, 1]), p.at(9, y, -.02)); add(root, K.box(12.6, .1, .06), M.wood(), p.at(9, y + s * 4.4, .08)); } const bt = C.boat(root, 0xd9483b, .8), vb = p.arrow(0xffffff, .055), vc = p.arrow(0xff9d92, .055), R = p.arrow(0xffd24a, .07), tr = p.dots(120, 0xffd24a, .035), f0 = C.flag(root, 0x3a8f5b, .8), f1 = C.flag(root, 0x2f7df0, .8), ln = p.dots(20, 0xffffff, .03), st = p.dots(60, 0xbfe6ff, .045); f0.position.set(...p.at(0, -4, .1)); f1.position.set(...p.at(0, RW + 4, .1)); ln.put(20, i => [0, RW * (i + .5) / 20]); const rnd = K.rng(3), fl = Array.from({ length: 60 }, () => [rnd() * 106, rnd() * RW]); let P0 = { v: 4, q: 0, c: 2 }, w = [0, 0], pos = [0, 0], tc = 10, q = 0;
      return { dur: P => { const k = RW / (P.v * cs(P.q)); return k / C.fast(k, 7) + .5; }, draw(t, P) { P0 = P; w = [P.c - P.v * sn(P.q), P.v * cs(P.q)]; tc = RW / w[1]; q = Math.min(tc, t * C.fast(tc, 7)); pos = [w[0] * q, w[1] * q]; const a = (90 + P.q) * D; p.set(bt, pos[0], pos[1], a, .02); const s = 2.4; vb.set(pos[0], pos[1], P.v * Math.cos(a) * s, P.v * Math.sin(a) * s, .55); vc.set(pos[0] + P.v * Math.cos(a) * s, pos[1] + P.v * Math.sin(a) * s, P.c * s, 0, .55); R.set(pos[0], pos[1], w[0] * s, w[1] * s, .7); tr.put(Math.floor(q / tc * 60) + 1, i => [w[0] * tc * i / 60, w[1] * tc * i / 60]); st.put(60, i => [((fl[i][0] + P.c * q) % 106) - 44, fl[i][1]]); },
        read: (t, P, done) => [{ x: sgn(w[0], 2) + ' m/s', y: F(w[1], 2) + ' m/s', t: F(tc, 1) + ' s', d: sgn(w[0] * tc, 1) + ' m' }, done ? 'rest' : 'info', done ? (Math.abs(w[0] * tc) < .5 ? 'Lands exactly opposite' : 'Lands ' + F(Math.abs(w[0] * tc), 1) + ' m ' + (w[0] > 0 ? 'downstream' : 'upstream')) : 'Crossing', `v = ${C.ij(w[0], w[1], 2)} m/s, so the boat moves at ${F(Math.hypot(...w), 2)} m/s over the ground.`],
        labels: [p.lab('engine', () => [pos[0] - P0.v * sn(P0.q) * 1.6, pos[1] + P0.v * cs(P0.q) * 1.6, .55], undefined, 2, 12), p.lab(() => P0.c ? 'current' : '', () => [pos[0] - P0.v * sn(P0.q) * 2.4 + P0.c * 2.4, pos[1] + P0.v * cs(P0.q) * 2.4, .55], 'amber', 2, 8), p.lab('sum', () => [pos[0] + w[0] * 1.4, pos[1] + w[1] * 1.4, .7], 'cyan', 3, -26), p.lab('target', () => [0, RW + 4, .9], undefined, 1, 4), p.lab(() => C.fast(tc, 7) > 1.05 ? 'shown ' + F(C.fast(tc, 7), 1) + '× faster' : '', () => [50, -5, .1], undefined, 1, 0)] };
    }
  };
  C.activity(river);

  C.activity({
    nav: 'Force table', title: 'Find the third pull that balances', env: 'lab', cam: { w: 6.6, h: 5, target: [0, 1.1, 0], dir: [0, .95, 1] },
    explain: 'Three hanging loads pull a ring. Loads 1 and 2 are set. Choose load 3 and its direction so that the ring stays at the centre: then the three vectors add to zero.',
    params: [range('a', 'Load 1 at 0°', 1, 4, 1, 3, 'N'), range('b', 'Load 2 at 90°', 1, 4, 1, 4, 'N'), range('c', 'Load 3', 1, 6, .5, 4, 'N', 1), range('q', 'Direction of load 3', 180, 270, 1, 200, '°')],
    reads: { x: 'Sum of x parts', y: 'Sum of y parts', n: 'Net pull', r: 'Loads 1 + 2 give' },
    steps: ['Add loads 1 and 2 by components.', 'Load 3 must be equal and opposite to that sum.', 'Set it and run. Does the ring stay centred?'],
    remember: ['Balanced: ΣFₓ = 0 and ΣFᵧ = 0.', 'The balancing vector (equilibrant) is −(A + B).', 'Three balanced vectors drawn tip to tail form a closed triangle.'],
    note: 'Friction at the pulleys is left out. The ring counts as balanced if the net pull is below 0.1 N.',
    auto: [[{ a: 3, b: 4, c: 4, q: 200 }, 'Wrong size and direction: the ring moves.'], [{ a: 3, b: 4, c: 5, q: 233 }, '5 N at 233°: balanced.'], [{ a: 4, b: 3, c: 5, q: 217 }, 'Swap the loads: 217°.']],
    make(root) {
      const H = 1.3, R0 = 1.9; add(root, K.cyl(R0, R0, .1, 72), M.satin(0x98a3b0), [0, H - .05, 0]); add(root, new T.TorusGeometry(R0, .035, 10, 90), M.metal(), [0, H, 0], [Math.PI / 2, 0, 0]); add(root, K.cyl(.12, .16, H - .1, 20), M.dark(), [0, H / 2, 0]); add(root, K.cyl(.7, .8, .08, 40), M.dark(), [0, .04, 0]); for (let i = 0; i < 72; i++) { const a = i * 5 * D, l = i % 6 ? .08 : .18; add(root, K.box(l, .006, .012), M.dark(), [Math.cos(a) * (R0 - .1 - l / 2), H + .004, -Math.sin(a) * (R0 - .1 - l / 2)], [0, a, 0]); } for (let i = 0; i < 12; i++) { const a = i * 30 * D; root.add(K.mesh(new T.PlaneGeometry(.3, .3), C.glyph(String(i * 30), '#24334f'), [Math.cos(a) * 1.45, H + .008, -Math.sin(a) * 1.45], [-Math.PI / 2, 0, 0], false)); }
      add(root, K.cyl(.02, .02, .24, 10), M.dark(), [0, H + .12, 0]); const ring = add(root, new T.TorusGeometry(.16, .025, 12, 40), M.metal(0xe3b64a, .25), [0, H + .14, 0], [Math.PI / 2, 0, 0]), col = [0xff6b5c, 0x2f7df0, 0x2f9d6b], un = col.map(c => { const g = C.group(root); add(g, K.cyl(.09, .09, .05, 24), M.metal(), [0, 0, 0], [Math.PI / 2, 0, 0]); add(g, K.box(.05, .26, .1), M.dark(), [-.08, -.08, 0]); return { g, s1: C.stick(root, M.satin(0xffffff), .008), s2: C.stick(root, M.satin(0xffffff), .008), w: add(root, K.cyl(.13, .13, 1, 28), M.paint(c)), v: C.vec3(root, c, .045) }; }); let P0 = null, off = [0, 0], S = [0, 0];
      return { dur: () => 2.6, draw(t, P) { P0 = P; const L = [[P.a, 0], [P.b, 90], [P.c, P.q]]; S = [P.a + P.c * cs(P.q), P.b + P.c * sn(P.q)]; const n = Math.hypot(...S), m = n < .1 ? 0 : Math.min(1.15, .3 + n * .3) * (1 - Math.exp(-2.2 * t) * Math.cos(5 * t)) / Math.max(n, .01); off = [K.clamp(S[0] * m, -1.2, 1.2), K.clamp(S[1] * m, -1.2, 1.2)]; ring.position.set(off[0], H + .14, -off[1]); L.forEach(([f, q], i) => { const u = un[i], c = cs(q), s = sn(q), e = R0 + .12; u.g.position.set(c * e, H + .08, -s * e); u.g.rotation.y = q * D; const pull = Math.hypot(c * e - off[0], s * e - off[1]) - e; u.s1.to([off[0], H + .15, -off[1]], [c * e, H + .16, -s * e]); const y = H - .62 - pull * .45; u.s2.to([c * (e + .09), H + .08, -s * (e + .09)], [c * (e + .09), y + f * .06, -s * (e + .09)]); u.w.scale.y = f * .12; u.w.position.set(c * (e + .09), y, -s * (e + .09)); u.v.to([off[0], H + .3, -off[1]], [off[0] + c * f * .27, H + .3, -off[1] - s * f * .27]); }); },
        read: (t, P, done) => { const n = Math.hypot(...S); return [{ x: `${P.a} + (${num(P.c * cs(P.q), 2)}) = ${num(S[0], 2)}`, y: `${P.b} + (${num(P.c * sn(P.q), 2)}) = ${num(S[1], 2)}`, n: F(n, 2) + ' N', r: `${F(Math.hypot(P.a, P.b), 2)} N at ${C.ang(P.a, P.b)}` }, done ? (n < .1 ? 'rest' : 'motion') : 'info', n < .1 ? 'Balanced: the ring stays centred' : 'Net pull of ' + F(n, 2) + ' N', n < .1 ? 'The three pulls add up to zero.' : `The ring moves towards ${C.ang(...S)}. Load 3 should be opposite to loads 1 + 2.`]; },
        labels: [0, 1, 2].map(i => C.label(() => F([P0.a, P0.b, P0.c][i], i === 2 ? 1 : 0) + ' N', () => un[i].w.position.toArray(), ['amber', 'cyan', undefined][i], 3, 0)) };
    }
  });
  C.missions(river, [
    ['Boat 4 m/s, current 2 m/s: land exactly opposite the start.', P => P.v === 4 && P.c === 2 && P.q === 30, { v: 4, c: 2, q: 30 }],
    ['Cross in the shortest possible time with these controls.', P => P.v === 8 && P.q === 0, { v: 8, q: 0 }],
    ['Point straight across and drift exactly 15 m downstream.', P => P.q === 0 && P.v === 8 && P.c === 3, { v: 8, q: 0, c: 3 }],
    ['Boat 6 m/s, current 3 m/s: no drift.', P => P.v === 6 && P.c === 3 && P.q === 30, { v: 6, c: 3, q: 30 }],
    ['No current, bow at 45°: end 40 m upstream of the target.', P => P.c === 0 && P.q === 45, { c: 0, q: 45 }]
  ], { defs: { v: 5, q: -10, c: 1 } });
})();
