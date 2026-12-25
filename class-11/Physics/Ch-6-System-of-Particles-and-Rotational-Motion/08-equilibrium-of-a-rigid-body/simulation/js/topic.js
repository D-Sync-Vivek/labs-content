/* Unit 8: Equilibrium of a rigid body */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, G, D } = C;
  const net = P => P.b * P.e - P.a * P.d, see = {
    nav: 'Seesaw', title: 'Principle of moments', env: 'park', cam: { w: 9.4, h: 4.8, target: [0, 1.4, 0], dir: [.04, .14, 1] },
    explain: 'Two friends stand on a seesaw. Each one\'s weight tries to turn the plank about the pivot. It stays level only if the two turning effects are equal and opposite.',
    params: [range('a', 'Mass of the left friend', 20, 50, 5, 40, 'kg'), range('d', 'Distance on the left', .5, 2, .25, 1, 'm', 2), range('b', 'Mass of the right friend', 20, 50, 5, 20, 'kg'), range('e', 'Distance on the right', .5, 2, .25, 1, 'm', 2)],
    reads: { l: 'Left moment', r: 'Right moment', n: 'Net torque', f: 'Force of the pivot' },
    steps: ['Balance 40 kg at 1 m with 20 kg.', 'Move the heavier friend. Who has to move farther?', 'How large is the upward force of the pivot?'],
    remember: ['A rigid body is in equilibrium if ΣF = 0 and Στ = 0.', 'Principle of moments: load × load arm = effort × effort arm.', 'Mechanical advantage = effort arm ÷ load arm.', 'If ΣF = 0, the net torque is the same about every point.'],
    note: 'The plank has a mass of 20 kg and is supported at its middle. g = 9.8 m/s².',
    auto: [[{ a: 40, d: 1, b: 20, e: 1 }, 'Same distance: the heavier side goes down.'], [{ a: 40, d: 1, b: 20, e: 2 }, 'Half the mass, twice the distance: level.'], [{ a: 30, d: 2, b: 40, e: 1.5 }, '30 × 2 = 40 × 1.5: level.']],
    make(root) {
      const k = 1.85, H = .85, g = C.group(root), ps = [C.person(root, 'student'), C.person(root, 'friend')], fa = C.force(root, 0xffc22e, () => F(w[0], 0) + ' N', .055), fb = C.force(root, 0x5ab0ff, () => F(w[1], 0) + ' N', .055), n = C.force(root, 0x3ee08a, 'pivot', .05); let w = [0, 0], an = 0; add(g, K.rbox(4.5 * k, .1, .8, .03), M.wood()); for (let i = -8; i <= 8; i++) if (i) add(g, K.box(.03, .012, .8), i % 4 ? M.satin(0xf4f1ea) : M.paint(0xd9483b), [i * .25 * k, .056, 0]); add(root, C.wedge(.45, H - .05), M.paint(0x566274), [0, (H - .05) / 2, 0], [0, Math.PI / 4, 0]); g.position.y = H;
      return { dur: () => 2.6, draw(t, P) { const q = net(P), end = Math.asin((H - .08) / (2.25 * k)), sz = m => .55 + .008 * m; an = q ? -Math.sign(q) * end * Math.min(1, (t / 1.4) ** 2) : .025 * Math.exp(-2 * t) * Math.sin(5 * t); g.rotation.z = an; w = [P.a * G, P.b * G]; [[-P.d, P.a], [P.e, P.b]].forEach(([x, m], i) => { const r = C.rotv(x * k, .05, an), s = sz(m); ps[i].put(r[0], H + r[1], 0, { face: i ? Math.PI : 0 }); ps[i].walk(0, 0); ps[i].g.scale.setScalar(s); [fa, fb][i].put(r[0], H + r[1], .5, 0, -m * G * .0016); }); n.put(0, .1, .6, 0, (P.a + P.b + 20) * G * .0009); },
        read: (t, P) => [{ l: F(w[0] * P.d, 0) + ' N m', r: F(w[1] * P.e, 0) + ' N m', n: F(Math.abs(net(P)) * G, 0) + ' N m', f: F((P.a + P.b + 20) * G, 0) + ' N' }, net(P) ? 'motion' : 'rest', net(P) ? `The ${net(P) > 0 ? 'right' : 'left'} side goes down` : 'In equilibrium', `${P.a} × ${F(P.d, 2)} = ${F(P.a * P.d, 1)} and ${P.b} × ${F(P.e, 2)} = ${F(P.b * P.e, 1)} kg m.`],
        labels: [fa.lab('amber', 3, 6), fb.lab('cyan', 3, 6), n.lab(undefined, 1, 4)] };
    }
  };
  C.activity(see);

  const R2 = P => (4 * 25 + P.M * (P.x - 10)) / 50 * G, R1 = P => (4 + P.M) * G - R2(P);
  C.activity({
    nav: 'Bar on two edges', title: 'How do two supports share a load?', env: 'lab', cam: { w: 9, h: 4.6, target: [0, 1.7, 0], dir: [.04, .1, 1] },
    explain: 'A 70 cm steel bar of 4 kg rests on two edges, each 10 cm from an end. Hang a load anywhere along the bar. The supports share the weight, but not always equally.',
    params: [range('M', 'Load', 0, 10, 1, 6, 'kg'), range('x', 'Position of the load from the left end', 0, 70, 5, 30, 'cm')],
    reads: { a: 'Left support R₁', b: 'Right support R₂', s: 'R₁ + R₂', w: 'Total weight' },
    steps: ['Hang the load in the middle. What are R₁ and R₂?', 'Move it to the left support.', 'Take torques about the left edge to check R₂.'],
    remember: ['Two equations are enough: ΣF = 0 and Στ = 0.', 'Take torques about one support: its own force drops out.', 'Textbook case: 6 kg at 30 cm gives R₁ = 54.9 N and R₂ = 43.1 N.', 'The weight of a uniform bar acts at its centre of gravity, the middle.'],
    note: 'g = 9.8 m/s². With 10 kg at the very end, the far support carries nothing: the bar is about to tip.',
    auto: [[{ M: 6, x: 30 }, 'Textbook case: 54.9 N and 43.1 N.'], [{ M: 6, x: 35 }, 'Middle: 49 N each.'], [{ M: 6, x: 60 }, 'Over the right edge: it carries the whole load plus half the bar.'], [{ M: 10, x: 70 }, 'Far end: the left support carries nothing.']],
    make(root) {
      const k = .1, X = c => -3.5 + c * k, Y = 1.95, bar = add(root, K.rbox(7, .16, .4, .02), M.metal(0x9aa7b5, .4), [0, Y + .08, 0]), ld = C.kg(root, 0xd9483b), st = C.stick(root, M.dark(), .018), a = C.force(root, 0x3ee08a, () => F(S.a, 1) + ' N', .06), b = C.force(root, 0x3ee08a, () => F(S.b, 1) + ' N', .06), wb = C.force(root, 0xffc22e, 'bar 39.2 N', .045), wl = C.force(root, 0xff7d6e, () => F(S.w, 0) + ' N', .05); for (const c of [10, 60]) { add(root, C.wedge(.24, .5), M.paint(0x2f7df0), [X(c), Y - .25, 0], [0, Math.PI / 4, 0]); add(root, K.rbox(.8, Y - .5, .9, .03), M.satin(0x566274), [X(c), (Y - .5) / 2, 0]); } for (let c = 0; c <= 70; c += 10) add(root, K.box(.02, .1, .02), M.dark(), [X(c), Y + .1, .2]); let S = {}, xx = 0;
      return { dur: () => 2, draw(t, P) { xx = P.x * K.smooth(t / 1.4); const Q = { M: P.M, x: xx }; S = { a: Math.max(0, R1(Q)), b: Math.max(0, R2(Q)), w: P.M * G }; ld.visible = st.visible = P.M > 0; if (P.M) { ld.size(P.M); st.to([X(xx), Y, .32], [X(xx), Y - .5, .32]); ld.position.set(X(xx), Y - .5, .32); } const s = .011; a.put(X(10), Y + .2, .3, 0, S.a * s || .001); b.put(X(60), Y + .2, .3, 0, S.b * s || .001); wb.put(X(35), Y + .08, .45, 0, -39.2 * s); wl.put(X(xx), Y - .5 - (ld.h || 0), .5, 0, -S.w * s * .8 || .001); },
        read: (t, P) => [{ a: F(S.a, 1) + ' N', b: F(S.b, 1) + ' N', s: F(S.a + S.b, 1) + ' N', w: F((4 + P.M) * G, 1) + ' N' }, 'rest', Math.abs(S.a - S.b) < .05 ? 'Shared equally' : S.a < .05 || S.b < .05 ? 'About to tip!' : S.a > S.b ? 'The left support carries more' : 'The right support carries more', `About the left edge: R₂ × 0.50 = 39.2 × 0.25 ${xx >= 10 ? '+' : '−'} ${F(S.w, 1)} × ${F(Math.abs(xx - 10) / 100, 2)}.`],
        labels: [a.lab('cyan', 3, 6), b.lab('cyan', 3, 6), wb.lab('amber', 1, 4), wl.lab(undefined, 2, 4)] };
    }
  });

  const lad = P => { const h = Math.sqrt(9 - P.a * P.a), N = (20 + P.m) * G, w = G * (20 * P.a / 2 + P.m * P.u / 100 * P.a) / h; return { h, N, w, need: w / N, ok: w / N <= P.k + 1e-9 }; };
  C.activity({
    nav: 'Leaning ladder', title: 'When does the ladder slip?', env: 'village', cam: { w: 7.6, h: 4.8, target: [0, 1.9, 0], dir: [.05, .08, 1] },
    explain: 'A 3 m ladder of 20 kg leans against a smooth wall. Only friction at the foot keeps it from sliding. Move the foot out or put a load high up, and more friction is needed.',
    params: [range('a', 'Foot to wall', .5, 2.5, .25, 1, 'm', 2), range('m', 'Load on the ladder', 0, 60, 10, 0, 'kg'), range('u', 'Load position along the ladder', 0, 100, 25, 75, '%'), choice('k', 'Grip of the ground', [[.2, 'μs = 0.2'], [.4, 'μs = 0.4'], [.6, 'μs = 0.6']], .4)],
    reads: { w: 'Push of the wall F₁', n: 'Normal force of the ground', f: 'Friction needed', g: 'Friction available' },
    steps: ['Pull the foot out until the ladder slips.', 'Find a safe distance for 60 kg at the top.', 'Why is the lower part of a ladder safer?'],
    remember: ['Forces: N = W and friction = push of the wall.', 'Torques about the foot: F₁ × h = W × (a/2).', 'Textbook case, 20 kg, 1 m: wall 34.6 N, ground 199 N in all.', 'Friction must not exceed μs N. A steep ladder needs less friction.'],
    note: 'Smooth wall: it pushes only sideways. Sideways forces are drawn at a larger scale. g = 9.8 m/s².',
    auto: [[{ a: 1, m: 0, u: 75, k: .4 }, 'Textbook case: the wall pushes with 34.6 N.'], [{ a: 1.5, m: 60, u: 100, k: .4 }, 'Load at the top, foot far out: it slips.'], [{ a: 1.5, m: 60, u: 25, k: .4 }, 'The same load low down: safe.']],
    make(root) {
      const s = 1.12, XW = 1.7, wall = add(root, K.box(.4, 4.6, 2.6), C.surface('brick', [2, 4]), [XW + .2, 2.3, -.2]), rl = [-.26, .26].map(() => C.stick(root, M.wood(), .045)), rg = Array.from({ length: 9 }, () => C.stick(root, M.wood(), .028)), ld = C.kg(root, 0x2f7df0), hk = C.stick(root, M.dark(), .015), f1 = C.force(root, 0x5ab0ff, () => 'wall ' + F(S.w, 0) + ' N', .055), N = C.force(root, 0x3ee08a, () => 'ground ' + F(S.N, 0) + ' N', .055), fr = C.force(root, 0xff5a4a, 'friction', .05), W = C.force(root, 0xffc22e, 'weight', .045); let S = {};
      return { dur: () => 3, draw(t, P) { const c = lad(P), u = c.ok ? 0 : K.clamp((t - .9) / 1.3, 0, 1) ** 2, a = P.a + (2.94 - P.a) * u, h = Math.sqrt(9 - a * a), A = [XW - a * s, .03], B = [XW - .03, h * s + .03], at = q => [A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q]; S = { ...c, u, slid: u > .02 }; rl.forEach((r, i) => { const z = i ? .26 : -.26; r.to([...A, z], [...B, z]); }); rg.forEach((r, i) => { const q = at((i + .7) / 9.4); r.to([...q, -.26], [...q, .26]); }); const q = at(.02 + P.u / 100 * .94); ld.visible = hk.visible = P.m > 0; if (P.m) { ld.size(P.m / 6); const y = Math.max(ld.h + .03, q[1] - .25); hk.to([...q, .34], [q[0], y, .34]); ld.position.set(q[0], y, .34); } const k = .0021; f1.put(B[0], B[1], .3, c.ok || !u ? -c.w * .0048 : .001, 0); N.put(A[0], .05, .4, 0, c.N * k * .8); fr.put(A[0], .08, .5, (c.ok ? c.w : P.k * c.N) * .0048, 0); const m = at(.5); W.put(m[0], m[1], .4, 0, -196 * k * 1.6); },
        read: (t, P) => [{ w: F(S.w, 1) + ' N', n: F(S.N, 0) + ' N', f: F(S.w, 1) + ' N', g: F(P.k * S.N, 0) + ' N' }, S.ok ? 'rest' : 'motion', S.ok ? 'The ladder stands' : S.slid ? 'It slips!' : 'Too little friction', `Friction needed is ${F(S.need, 2)} of the normal force; the ground can give ${F(P.k, 1)}.`],
        labels: [f1.lab('cyan', 3, 12), N.lab(undefined, 2, 8), fr.lab('amber', 2, -26), W.lab(undefined, 1, 4)] };
    }
  });
  C.missions(see, [
    ['Balance 50 kg on the left at 1 m using 25 kg.', P => P.a === 50 && P.d === 1 && P.b === 25 && P.e === 2, { a: 50, d: 1, b: 25, e: 2 }],
    ['Balance 30 kg at 2 m with 40 kg.', P => (P.a === 30 && P.d === 2 && P.b === 40 && P.e === 1.5) || (P.b === 30 && P.e === 2 && P.a === 40 && P.d === 1.5), { a: 30, d: 2, b: 40, e: 1.5 }],
    ['Balance it with a pivot force of exactly 980 N.', P => net(P) === 0 && P.a + P.b === 80, { a: 40, d: 1, b: 40, e: 1 }],
    ['Balance it with a moment of exactly 294 N m on each side.', P => net(P) === 0 && P.a * P.d === 30, { a: 30, d: 1, b: 20, e: 1.5 }],
    ['Balance two friends of different mass with the lighter one at 1.25 m.', P => net(P) === 0 && P.a !== P.b && (P.a < P.b ? P.d : P.e) === 1.25, { a: 30, d: 1.25, b: 50, e: .75 }]
  ], { defs: { a: 45, d: 1.25, b: 20, e: 1 } });
})();
