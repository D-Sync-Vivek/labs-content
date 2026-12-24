/* Unit 2: Centre of mass */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, D } = C;
  const X = P => 2 * P.b / (P.a + P.b), bal = {
    nav: 'Balance point', title: 'Where does the rod balance?', env: 'workshop', cam: { w: 9, h: 4.6, target: [0, 1.4, 0], dir: C.SIDE },
    explain: 'Two masses sit at the ends of a light rod 2 m long. There is one point where a support holds everything in balance: the centre of mass. Calculate it and put the support there.',
    params: [range('a', 'Left mass', 1, 5, 1, 1, 'kg'), range('b', 'Right mass', 1, 5, 1, 3, 'kg'), range('p', 'Support, distance from the left mass', .2, 1.8, .1, 1, 'm', 1)],
    reads: { x: 'Centre of mass from the left', d: 'Support is off by', l: 'Left mass × distance', r: 'Right mass × distance' },
    steps: ['Try equal masses first.', 'Make the right mass three times as large. Where is the balance point now?', 'Compare mass × distance on both sides.'],
    remember: ['Two particles: X = (m₁x₁ + m₂x₂)/(m₁ + m₂).', 'Equal masses: halfway between them.', 'The centre of mass is nearer to the heavier mass: m₁d₁ = m₂d₂.', 'It is a weighted average of positions. No matter needs to be there.'],
    note: 'The mass of the rod is ignored. A support within 5 cm of the right point still holds because of friction.',
    auto: [[{ a: 1, b: 3, p: 1 }, 'Support in the middle: it tips to the heavy side.'], [{ a: 1, b: 3, p: 1.5 }, 'At 1.5 m: 1 × 1.5 = 3 × 0.5. Balanced.'], [{ a: 4, b: 1, p: .4 }, 'Heavy left mass: 0.4 m from it.']],
    make(root) {
      const k = 2.6, H = 1.25, g = C.group(root), r = C.group(g), ws = [0xd9483b, 0x2f7df0].map((c, i) => { const q = C.group(r); q.b = add(q, new T.SphereGeometry(1, 36, 24), M.paint(c)); q.position.x = i * 2 * k; return q; }), cm = add(r, new T.SphereGeometry(.09, 20, 14), new T.MeshBasicMaterial({ color: 0xffd24a, depthTest: false, transparent: true })), sp = C.group(root), tr = C.track(root, -k, 2 * k, .9); cm.renderOrder = 9; add(r, K.cyl(.05, .05, 2 * k, 16), M.metal(), [k, 0, 0], [0, 0, Math.PI / 2]); add(sp, C.wedge(.32, H - .05), M.satin(0xe0a92e), [0, (H - .05) / 2, 0], [0, Math.PI / 4, 0]); add(root, K.rbox(7.4, .06, 1.2, .02), M.wood(), [0, .02, 0]); let S = {}, an = 0;
      return { dur: () => 2.6, draw(t, P) { tr.fit(0, 2); const x = X(P), d = P.p - x, ok = Math.abs(d) <= .05 + 1e-9, far = d < 0 ? 2 - P.p : P.p, m = d < 0 ? P.b : P.a, R = v => .16 + .13 * Math.cbrt(v), end = Math.asin(K.clamp((H - .06 - R(m)) / (far * k), 0, .8)); an = ok ? .05 * Math.exp(-2 * t) * Math.sin(5 * t) : Math.sign(d) * end * Math.min(1, (t / 1.5) ** 2); S = { x, d, ok }; g.position.set(-k + P.p * k, H, 0); g.rotation.z = an; r.position.x = -P.p * k; ws[0].b.scale.setScalar(R(P.a)); ws[1].b.scale.setScalar(R(P.b)); cm.position.x = x * k; sp.position.x = -k + P.p * k; },
        read: (t, P) => [{ x: F(S.x, 2) + ' m', d: S.ok ? F(Math.abs(S.d) * 100, 0) + ' cm' : F(Math.abs(S.d), 2) + ' m', l: F(P.a * P.p, 1) + ' kg m', r: F(P.b * (2 - P.p), 1) + ' kg m' }, S.ok ? 'rest' : 'motion', S.ok ? 'Balanced' : 'It tips to the ' + (S.d < 0 ? 'right' : 'left'), S.ok ? 'The support is under the centre of mass.' : `X = ${P.b} × 2 ÷ ${P.a + P.b} = ${F(S.x, 2)} m, but the support is at ${F(P.p, 1)} m.`],
        labels: [C.label('centre of mass', () => { const q = C.rotv((S.x - (g.position.x + k) / k) * k, 0, an); return [g.position.x + q[0], H + q[1], .2]; }, 'amber', 3, 16)] };
    }
  };
  C.activity(bal);

  const Q = [[0, 0], [50, 0], [25, 43.3]];
  C.activity({
    nav: 'Three particles', title: 'The centre of mass of a triangle of masses', env: 'studio', cam: { w: 9, h: 6.2, target: [0, .2, .3], dir: C.TOP },
    explain: 'Three particles sit at the corners of a triangle with 50 cm sides. Step 1: find the centre of mass of A and B. Step 2: combine it with C. The order does not matter.',
    params: [range('a', 'Mass A at (0, 0)', 50, 300, 50, 100, 'g'), range('b', 'Mass B at (50, 0)', 50, 300, 50, 150, 'g'), range('c', 'Mass C at (25, 43.3)', 50, 300, 50, 200, 'g')],
    reads: { x: 'X of the centre of mass', y: 'Y of the centre of mass', m: 'Total mass', d: 'Distance from the geometric centre' },
    steps: ['Make all three masses equal. Where is the point?', 'Raise only C. Along which line does the point move?', 'Check X and Y for one case on paper.'],
    remember: ['X = Σmx/Σm and Y = Σmy/Σm.', 'Three equal particles: the centre of mass is the centroid of the triangle.', 'Textbook case 100 g, 150 g, 200 g: X = 5/18 m, Y = 1/(3√3) m.', 'Large body: split it into parts and treat each part as a particle at its own centre of mass.'],
    note: 'Coordinates in cm.',
    auto: [[{ a: 100, b: 150, c: 200 }, 'Textbook case: (27.8, 19.2) cm.'], [{ a: 100, b: 100, c: 100 }, 'Equal masses: the centroid.'], [{ a: 50, b: 50, c: 300 }, 'Heavy C: the point moves towards C.']],
    make(root) {
      const p = C.plane(root, { x0: -10, x1: 60, y0: -8, y1: 52, k: .098, step: 10, big: 10, tone: 'dark', fs: .24 }), b = [0xd9483b, 0x2f7df0, 0x2f9e58].map(c => C.ball(root, c, 1)), ln = [0, 1, 2].map(() => p.line(0x9db0ce, .012)), l3 = p.line(0xffd24a, .016), cm = C.ball(root, 0xffd24a, .11), gx = p.line(0xffffff, .008), gy = p.line(0xffffff, .008); let S = {}, o = [0, 0], W = [0, 0, 0];
      return { dur: () => 4, draw(t, P) { W = [P.a, P.b, P.c]; const M3 = P.a + P.b + P.c, x = (50 * P.b + 25 * P.c) / M3, y = 43.3 * P.c / M3, x1 = 50 * P.b / (P.a + P.b); S = { x, y, M: M3 }; [P.a, P.b, P.c].forEach((m, i) => { const r = .1 + .017 * Math.cbrt(m); b[i].scale.setScalar(r); b[i].position.set(...p.at(...Q[i], r)); }); ln.forEach((l, i) => l.set(...Q[i], ...Q[(i + 1) % 3], .06)); const u1 = K.smooth(t / 1.4), u2 = K.smooth((t - 1.9) / 1.4); o = [x1 * u1 + (x - x1) * u2, y * u2]; cm.position.set(...p.at(o[0], o[1], .16)); l3.set(x1, 0, ...Q[2], .1); l3.visible = u1 > .99; const e = u2 > .99; gx.set(x, 0, x, y, .08); gy.set(0, y, x, y, .08); gx.visible = gy.visible = e; },
        read: (t, P, done) => [{ x: F(S.x, 1) + ' cm', y: F(S.y, 1) + ' cm', m: S.M + ' g', d: F(Math.hypot(S.x - 25, S.y - 14.43), 1) + ' cm' }, done ? 'rest' : 'info', t < 1.9 ? 'Step 1: A and B' : t < 3.4 ? 'Step 2: add C' : `Centre of mass at (${F(S.x, 1)}, ${F(S.y, 1)}) cm`, t < 1.9 ? `A and B together act like ${P.a + P.b} g at x = ${F(50 * P.b / (P.a + P.b), 1)} cm.` : `X = (50 × ${P.b} + 25 × ${P.c}) ÷ ${S.M} = ${F(S.x, 1)} cm.`],
        labels: [...['A', 'B', 'C'].map((n, i) => p.lab(() => n + ' ' + W[i] + ' g', () => [...Q[i], .2], i ? i === 1 ? 'cyan' : undefined : 'amber', 2, i === 2 ? 20 : -30)), p.lab('centre of mass', () => [...o, .3], undefined, 3, 16)] };
    }
  });

  const SH = [['L shape', [[0, 0], [2, 0], [2, 1], [1, 1], [1, 2], [0, 2]], [[.12, 1.88], [1.88, .88], [.12, .12]]], ['Triangle', [[0, 0], [2.4, 0], [0, 2]], [[.12, 1.7], [2, .12], [.12, .12]]], ['C shape', [[0, 0], [2, 0], [2, .5], [.5, .5], [.5, 1.5], [2, 1.5], [2, 2], [0, 2]], [[.12, 1.88], [1.88, 1.88], [1.88, .38]]], ['T shape', [[.7, 0], [1.3, 0], [1.3, 1.4], [2, 1.4], [2, 2], [0, 2], [0, 1.4], [.7, 1.4]], [[.12, 1.88], [1.88, 1.88], [1, .12]]]];
  const cen = p => { let A = 0, x = 0, y = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length], c = a[0] * b[1] - b[0] * a[1]; A += c / 2; x += (a[0] + b[0]) * c / 6; y += (a[1] + b[1]) * c / 6; }); return [x / A, y / A]; }; SH.forEach(s => s.push(cen(s[1])));
  C.activity({
    nav: 'Hang it up', title: 'Find it with a thread', env: 'lab', cam: { w: 7.6, h: 4.8, target: [0, 2.05, 0], dir: [.05, .06, 1] },
    explain: 'Hang a flat plate from any hole. It comes to rest with its centre of mass straight below the pin. Draw the plumb line, hang it from another hole and draw again. The lines cross at the centre of mass.',
    params: [choice('s', 'Plate', SH.map((q, i) => [i, q[0]]), 0), choice('h', 'Second hole', [[1, 'Hole 2'], [2, 'Hole 3']], 1)],
    reads: { x: 'X from the left edge', y: 'Y from the lower edge', i: 'Is there material at that point?', n: 'Lines drawn' },
    steps: ['Guess the point before you start.', 'Use hole 3 instead. Do you get the same point?', 'For which plate is the point outside the material?'],
    remember: ['A hanging body rests with its centre of mass vertically below the support.', 'Regular bodies (ring, disc, sphere, rod): the centre of mass is the geometric centre.', 'Textbook L plate of three 1 m squares: X = Y = 5/6 m.', 'The centre of mass may lie outside the material, as in a ring or a C shape.'],
    note: 'Uniform plates; coordinates are measured on the upright plate in metres.',
    auto: [[{ s: 0, h: 1 }, 'L plate: (0.83, 0.83) m.'], [{ s: 2, h: 1 }, 'C plate: the point lies in the gap.'], [{ s: 1, h: 2 }, 'Triangle: one third of the way up.']],
    make(root) {
      const s = 1.05, PY = 3.75, gs = SH.map(q => { const g = C.group(root); C.slab(g, q[1].map(v => v.map(u => u * s)), .1, M.paint(0x3aa7a0)); q[2].forEach(h => add(g, K.cyl(.05, .05, .13, 18), M.dark(), [h[0] * s, h[1] * s, 0], [Math.PI / 2, 0, 0])); return g; }), l1 = C.stick(root, 0xff5a4a, .016), l2 = C.stick(root, 0xffd24a, .016), th = C.stick(root, 0xffffff, .008), bob = add(root, new T.ConeGeometry(.08, .2, 16), M.metal(0xe0a92e, .3), null, [Math.PI, 0, 0]), dot = C.ball(root, 0xffffff, .07); add(root, K.cyl(.05, .05, .7, 16), M.metal(), [0, PY, -.1], [Math.PI / 2, 0, 0]); add(root, K.box(.2, 4.2, .12), M.metal(0x6b7785, .4), [0, 2.05, -.45]); add(root, K.rbox(1.8, .1, 1.1, .02), M.dark(), [0, .05, -.3]); let S = {}, G = {};
      const pose = (q, h) => { const c = q[3], a = -Math.PI / 2 - Math.atan2(c[1] - h[1], c[0] - h[0]); return a; }, W3 = (h, a, q) => { const r = C.rotv((q[0] - h[0]) * s, (q[1] - h[1]) * s, a); return [r[0], PY + r[1]]; };
      return { dur: () => 7.4, draw(t, P) { const q = SH[P.s], hs = [q[2][0], q[2][P.h]], n = t < 3.4 ? 0 : 1, u = n ? t - 3.9 : t, h = hs[n]; let a = pose(q, h) + (u < 0 ? .5 : .5 * Math.exp(-1.5 * u) * Math.cos(6 * u)); gs.forEach((g, i) => { g.visible = i === P.s; }); const o = W3(h, a, [0, 0]); gs[P.s].position.set(o[0], o[1], 0); gs[P.s].rotation.z = a; const ext = i => { const c = q[3], v = [c[0] - hs[i][0], c[1] - hs[i][1]], L = Math.hypot(...v), e = Math.max(L + .55, 1.5) / L; return [hs[i], [hs[i][0] + v[0] * e, hs[i][1] + v[1] * e]]; }, dr = (l, i, on) => { const [A, B] = ext(i); l.to([...W3(h, a, A), .08], [...W3(h, a, B), .08]); l.visible = on; }; dr(l1, 0, t > 2.6); dr(l2, 1, t > 6.6); th.to([0, PY, .16], [0, .75, .16]); bob.position.set(0, .68, .16); const c = W3(h, a, q[3]); dot.position.set(c[0], c[1], .12); dot.visible = t > 6.6; const inn = P.s !== 2; S = { q, inn, n: (t > 2.6) + (t > 6.6) }; G = { c, show: t > 6.6 }; },
        read: (t, P, done) => { const e = t > 6.6; return [{ x: e ? F(S.q[3][0], 2) + ' m' : '?', y: e ? F(S.q[3][1], 2) + ' m' : '?', i: e ? (S.inn ? 'yes' : 'no, it is in the gap') : '?', n: S.n + ' of 2' }, e ? 'rest' : 'info', e ? 'The lines cross at the centre of mass' : t < 2.6 ? 'Hanging from hole 1' : t < 3.4 ? 'First line drawn' : 'Hanging from hole ' + (P.h + 1), e ? `${S.q[0]}: (${F(S.q[3][0], 2)}, ${F(S.q[3][1], 2)}) m.` : 'Wait until the plate is at rest, then mark the thread on it.']; },
        labels: [C.label(() => G.show ? 'centre of mass' : '', () => [G.c[0], G.c[1], .15], 'amber', 3, 14), C.label('pin', () => [0, PY, .2], undefined, 1, 14)] };
    }
  });
  C.missions(bal, [
    ['Balance 1 kg on the left and 3 kg on the right.', P => P.a === 1 && P.b === 3 && P.p === 1.5, { a: 1, b: 3, p: 1.5 }],
    ['Balance 4 kg on the left and 1 kg on the right.', P => P.a === 4 && P.b === 1 && P.p === .4, { a: 4, b: 1, p: .4 }],
    ['Balance the rod with a total of 10 kg.', P => P.a === 5 && P.b === 5 && P.p === 1, { a: 5, b: 5, p: 1 }],
    ['Balance the rod 1.2 m from the left with 5 kg in all.', P => P.a === 2 && P.b === 3 && P.p === 1.2, { a: 2, b: 3, p: 1.2 }],
    ['Balance it with the support 0.5 m from the left mass.', P => P.p === .5 && Math.abs(X(P) - .5) < 1e-9, { a: 3, b: 1, p: .5 }]
  ], { defs: { a: 2, b: 5, p: .8 } });
})();
