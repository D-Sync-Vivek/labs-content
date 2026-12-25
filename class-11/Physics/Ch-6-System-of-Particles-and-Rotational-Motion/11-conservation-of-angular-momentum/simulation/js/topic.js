/* Unit 11: Conservation of angular momentum */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, D, TAU } = C;
  const In = (m, r) => 1.8 + 2 * m * r * r, fac = P => In(P.m, .9) / In(P.m, P.r), end = P => P.n * fac(P), chair = {
    nav: 'Pull in your arms', title: 'Smaller I, larger ω', env: 'studio', cam: { w: 6.8, h: 4.8, target: [0, 1.5, 0], dir: [0, .16, 1] },
    explain: 'A student stands on a turntable with arms stretched out, holding two dumbbells. Then the arms are pulled in. Nobody pushes from outside, so L = Iω must stay the same.',
    params: [range('n', 'Speed at the start', 10, 40, 5, 25, 'rpm'), range('m', 'Each dumbbell', 1, 5, 1, 4, 'kg'), range('r', 'Dumbbells end at this distance from the axis', .1, .9, .1, .2, 'm', 1)],
    reads: { w: 'Speed now', i: 'Moment of inertia now', l: 'Angular momentum', k: 'Kinetic energy now' },
    steps: ['Calculate I with arms out and arms in.', 'Predict the new speed, then start.', 'The kinetic energy grows. Where does it come from?'],
    remember: ['No external torque: L = Iω = constant, so I₁ω₁ = I₂ω₂.', 'Pulling in the arms makes I smaller and ω larger.', 'Textbook case: I falls to 2/5, so 40 rpm becomes 100 rpm and K becomes 2.5 times larger.', 'The extra energy comes from the work of the arm muscles. Skaters and divers use this.'],
    note: 'Student and table: 1.8 kg m², taken as constant. Dumbbells start at 0.9 m. Frictionless turntable.',
    auto: [[{ n: 25, m: 4, r: .2 }, 'Arms in: from 25 to 98 rpm.'], [{ n: 25, m: 1, r: .2 }, 'Light dumbbells: little effect.'], [{ n: 25, m: 4, r: .9 }, 'Arms stay out: nothing changes.']],
    make(root) {
      const tb = C.turn(root, 1.05, .14, 0x2f7df0), man = C.person(root, 'student'), DB = [0, 1].map(() => { const g = C.group(man.chest), M1 = M.dark(); g.p = [-1, 1].map(s => add(g, K.cyl(.1, .1, .1, 28), M1, [s * .11, 0, 0], [0, 0, Math.PI / 2])); add(g, K.cyl(.025, .025, .24, 14), M.metal(), null, [0, 0, Math.PI / 2]); return g; }), cl = C.curl(root, 0x3ee08a, .5, .03), ch = C.barsS('Compared with the start (= 1)', 2); tb.position.y = .32; add(root, K.cyl(.45, .6, .24, 48), M.dark(), [0, .12, 0]); cl.position.y = 2.75; cl.rotation.x = -Math.PI / 2; let S = {};
      const t1 = 2.2, dt = 1.2, rr = (P, t) => .9 + (P.r - .9) * K.smooth((t - t1) / dt), th = (P, t) => { const L = In(P.m, .9) * P.n * TAU / 60, n = 80; let s = 0; for (let i = 0; i < n; i++) s += L / In(P.m, rr(P, (i + .5) * t / n)) * t / n; return s; };
      return { chart: ch, dur: () => 6.4, draw(t, P) { const r = rr(P, t), I = In(P.m, r), f = In(P.m, .9) / I, q = th(P, t); S = { r, I, f }; tb.rotation.y = q; man.put(0, .39, 0, { face: q - Math.PI / 2 }); man.walk(0, 0); man.g.scale.setScalar(1.2); const u = r / 1.2, z = Math.max(.07, u); man.arms.forEach((a, i) => { const c = C.reach(man, i, [.06 + .22 * (1 - (r - .1) / .8), .42 - .1 * (1 - (r - .1) / .8), a.s * z]); DB[i].position.copy(c); DB[i].scale.setScalar(.62 + .12 * P.m); }); cl.go(1); ch.draw([['I', 1 / f, '#5ab0ff'], ['ω', f, '#ffd24a'], ['L', 1, '#3ee0c4'], ['K', f, '#ff7d6e']], 5); },
        read: (t, P, done) => { const w = P.n * S.f, W = w * TAU / 60; return [{ w: F(w, 1) + ' rpm', i: F(S.I, 2) + ' kg m²', l: F(S.I * W, 2) + ' J s', k: F(S.I * W * W / 2, 1) + ' J' }, done ? 'rest' : 'info', t < t1 ? 'Arms stretched out' : done ? `${P.n} rpm became ${F(end(P), 0)} rpm` : 'Pulling in', `I₁ω₁ = I₂ω₂: ${F(In(P.m, .9), 2)} × ${P.n} = ${F(In(P.m, P.r), 2)} × ${F(end(P), 1)}.`]; },
        labels: [C.label(() => F(S.r, 1) + ' m', () => { const v = new T.Vector3(); DB[0].getWorldPosition(v); return [v.x, v.y, v.z]; }, 'amber', 3, 18)] };
    }
  };
  C.activity(chair);

  C.activity({
    nav: 'Drop a disc', title: 'A turning collision', env: 'lab', cam: { w: 7.6, h: 4.8, target: [0, 1.7, 0], dir: [.1, .3, 1] },
    explain: 'A disc spins freely. A second disc at rest is dropped onto it. They rub against each other until they turn together. The friction between them is internal, so the total L does not change.',
    params: [range('a', 'I of the lower disc', 1, 6, 1, 4, 'kg m²'), range('b', 'I of the dropped disc', 1, 6, 1, 2, 'kg m²'), range('w', 'ω of the lower disc', 2, 10, 1, 6, 'rad/s')],
    reads: { w: 'Common ω at the end', l: 'L before, after', k: 'K before, after', h: 'Turned into heat' },
    steps: ['Predict the common ω.', 'Compare with a trolley that picks up a load.', 'Which part of the energy is lost if both discs are equal?'],
    remember: ['I₁ω₁ = (I₁ + I₂)ω.', 'Angular momentum is conserved, kinetic energy is not: rubbing makes heat.', 'It is the turning version of a completely inelastic collision.', 'The clutch of a car joins two discs in this way.'],
    note: 'Smooth bearing. The discs rub for one second.',
    auto: [[{ a: 4, b: 2, w: 6 }, '24 = 6 × 4: they end at 4 rad/s.'], [{ a: 4, b: 4, w: 6 }, 'Equal discs: half the speed, half the energy lost.'], [{ a: 6, b: 1, w: 6 }, 'Small disc: little change.']],
    make(root) {
      const mk = (c, h) => C.turn(root, 1, h, c), A = mk(0x2f7df0, .24), B = mk(0xd9483b, .24), graph = C.graph('Angular velocity against time'), sp = C.dots(root, 40, 0xffb347, .03); add(root, K.cyl(.06, .06, 3.3, 18), M.metal(), [0, 1.65, 0]); add(root, K.cyl(.7, .85, .5, 48), M.dark(), [0, .25, 0]); let S = {}; const t0 = 1.5, t1 = 2.1, t2 = 3.1;
      const R = I => .85 + .32 * Math.sqrt(I / 2), f = P => { const w = P.a * P.w / (P.a + P.b), u = t => K.clamp((t - t1) / (t2 - t1), 0, 1), wa = t => P.w + (w - P.w) * u(t), wb = t => w * u(t), I = t => { const x = K.clamp(t - t1, 0, 1); return x * x / 2 + Math.max(0, t - t2); }; return { w, wa, wb, qa: t => P.w * t + (w - P.w) * I(t), qb: t => w * I(t) }; };
      return { chart: graph, dur: () => 5, draw(t, P) { const c = f(P), y0 = .72, y = y0 + .25 + 1.6 * (1 - K.clamp((t - t0) / (t1 - t0), 0, 1) ** 2); A.scale.set(R(P.a), 1, R(P.a)); B.scale.set(R(P.b), 1, R(P.b)); A.position.y = y0; B.position.y = y; A.rotation.y = c.qa(t); B.rotation.y = c.qb(t); const k0 = P.a * P.w * P.w / 2, k1 = (P.a + P.b) * c.w * c.w / 2; S = { ...c, k0, k1, a: c.wa(t), b: c.wb(t), y, y0 }; const rub = t > t1 && t < t2, rm = Math.min(R(P.a), R(P.b)); sp.set(rub ? 40 : 0, i => { const q = i * 2.4 + t * 9; return [Math.cos(q) * (rm + .05 + (i % 5) * .04), y0 + .13 + (i % 3) * .05, Math.sin(q) * (rm + .05 + (i % 5) * .04)]; }); graph.draw({ x0: 0, x1: 5, y0: 0, y1: 10, nx: 5, ny: 5, xl: 't (s)', yl: 'ω (rad/s)', lines: [[c.wa, '#5ab0ff', 'lower'], [c.wb, '#ff7d6e', 'dropped']], dots: [[t, S.a, '#5ab0ff'], [t, S.b, '#ff7d6e']] }); },
        read: (t, P) => [{ w: F(S.w, 2) + ' rad/s', l: `${P.a * P.w}, ${F((P.a + P.b) * S.w, 0)} J s`, k: `${F(S.k0, 1)}, ${F(S.k1, 1)} J`, h: `${F(S.k0 - S.k1, 1)} J (${F((1 - S.k1 / S.k0) * 100, 0)}%)` }, t >= t2 ? 'rest' : 'info', t < t1 ? 'Before the contact' : t < t2 ? 'Rubbing' : `Together at ${F(S.w, 2)} rad/s`, `${P.a} × ${P.w} = (${P.a} + ${P.b}) × ${F(S.w, 2)} = ${P.a * P.w} J s.`],
        labels: [C.label(() => F(S.a, 1) + ' rad/s', () => [0, S.y0 - .15, 1.6], 'cyan', 3, -26), C.label(() => F(S.b, 1) + ' rad/s', () => [0, S.y + .12, 0], 'amber', 3, 22)] };
    }
  });

  C.activity({
    nav: 'Hit the door', title: 'A straight-moving ball has angular momentum too', env: 'workshop', cam: { w: 8.6, h: 5.4, target: [0, .7, .2], dir: [.1, .75, 1] },
    explain: 'A small steel ball flies into a heavy door and gets stuck. The door can turn freely on its hinge. The ball moves in a straight line, yet it brings the angular momentum m v d about the hinge.',
    params: [range('m', 'Mass of the ball', 5, 20, 5, 10, 'g'), range('v', 'Speed of the ball', 100, 500, 100, 500, 'm/s'), range('d', 'Hit at this distance from the hinge', .1, 1, .1, .5, 'm', 1)],
    reads: { l: 'Angular momentum m v d', i: 'I of the door with the ball', w: 'ω of the door', k: 'Kinetic energy kept' },
    steps: ['Hit the door near the hinge, then near the handle.', 'Work out the textbook case: 10 g, 500 m/s, 0.5 m.', 'Why is ordinary momentum not conserved here?'],
    remember: ['Before: L = m v d about the hinge. After: L = Iω.', 'The hinge pushes on the door, but its force has no torque about itself.', 'Door: I = ML²/3 about the hinge. For 12 kg and 1 m that is 4 kg m².', 'Textbook case: ω = 2.5 ÷ 4 = 0.625 rad/s.'],
    note: 'Door 1 m wide, 12 kg, seen from above at a slant. The ball is drawn larger and its flight much slower than real.',
    auto: [[{ m: 10, v: 500, d: .5 }, 'Textbook case: 0.625 rad/s.'], [{ m: 10, v: 500, d: 1 }, 'At the edge: twice as fast.'], [{ m: 10, v: 500, d: .1 }, 'Near the hinge: it hardly moves.']],
    make(root) {
      const k = 3, X0 = -1.6, H = 1.7, Z = .35, dr = C.group(root), b = C.ball(root, 0xd9302b, .1), v = C.force(root, 0xffc22e, () => vv + ' m/s', .055), dl = C.dots(root, 40, 0x3ee0c4, .025), ar = C.dots(root, 60, 0xffd24a, .03); add(dr, K.rbox(k, H, .12, .02), C.surface('wood', [2, 1]), [k / 2, H / 2 + .05, 0]); add(dr, K.cyl(.05, .05, .25, 16), M.metal(0xe0a92e, .3), [k - .25, H * .5, .1], [Math.PI / 2, 0, 0]); add(root, K.cyl(.09, .09, H + .3, 24), M.metal(), [X0, H / 2 + .1, Z]); add(root, K.box(1.6, H + .2, .2), C.surface('brick', [1, 1]), [X0 - .9, H / 2 + .1, Z]); dr.position.set(X0, 0, Z); let S = {}, vv = 0;
      return { dur: () => 3.6, draw(t, P) { const m = P.m / 1000, L = m * P.v * P.d, I = 4 + m * P.d * P.d, w = L / I; vv = P.v; const q = Math.max(0, t - 1), a = Math.min(1.45, w * q), h = t >= 1, y = 1; S = { L, I, w, a, h, k: I * w * w / 2 / (m * P.v * P.v / 2) * 100 }; dr.rotation.y = a; const p = h ? [X0 + Math.cos(a) * P.d * k + Math.sin(a) * .1, y, Z - Math.sin(a) * P.d * k + Math.cos(a) * .1] : [X0 + P.d * k, y, Z + .16 + (1 - t) * 2]; b.position.set(...p); if (h) v.off(); else v.put(p[0], y, p[2], 0, 0, -.3 - P.v * .0012); dl.set(Math.round(P.d * k / .09) + 1, i => [X0 + i * .09, .06, Z + .3]); ar.set(Math.floor(a * P.d * k / .07), i => { const c = i * .07 / P.d / k; return [X0 + Math.cos(c) * P.d * k, .06, Z - Math.sin(c) * P.d * k]; }); },
        read: (t, P) => [{ l: F(S.L, 2) + ' J s', i: F(S.I, 3) + ' kg m²', w: F(S.w, 3) + ' rad/s', k: F(S.k, 2) + '%' }, S.h ? 'rest' : 'info', S.h ? `The door swings at ${F(S.w, 2)} rad/s` : 'The ball flies straight', `${F(P.m / 1000, 3)} × ${P.v} × ${F(P.d, 1)} = ${F(S.L, 2)} J s. Divided by ${F(S.I, 2)}: ${F(S.w, 3)} rad/s.`],
        labels: [v.lab('amber', 3, 10), C.label('hinge', () => [X0, H + .3, Z], undefined, 1, 8), C.label('d', () => [X0 + dl.count * .045, .06, Z + .3], 'cyan', 2, -22)] };
    }
  });
  C.missions(chair, [
    ['Start at 25 rpm and end above 100 rpm.', P => P.n === 25 && end(P) > 100, { n: 25, m: 5, r: .1 }],
    ['Pull in 5 kg dumbbells without any change of speed.', P => P.m === 5 && Math.abs(P.r - .9) < 1e-9, { m: 5, r: .9 }],
    ['With 2 kg dumbbells, at least double the speed.', P => P.m === 2 && fac(P) >= 2, { m: 2, r: .3 }],
    ['Triple the speed with the dumbbells no closer than 0.3 m.', P => P.r > .29 && fac(P) >= 3, { m: 5, r: .3 }],
    ['Reach the greatest final speed.', P => P.n === 40 && P.m === 5 && Math.abs(P.r - .1) < 1e-9, { n: 40, m: 5, r: .1 }]
  ], { defs: { n: 20, m: 3, r: .6 } });
})();
