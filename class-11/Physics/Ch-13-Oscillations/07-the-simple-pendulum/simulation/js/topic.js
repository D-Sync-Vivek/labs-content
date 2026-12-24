/* Unit 7: The simple pendulum */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, W = 2 * Math.PI, rd = a => a * Math.PI / 180, near = (a, b, e = 1e-3) => Math.abs(a - b) < e, PL = [['Moon', 1.62], ['Mars', 3.71], ['Earth', 9.8], ['Jupiter', 24.8]], Tp = P => W * Math.sqrt(P.L / PL[P.g][1]), clock = {
    nav: 'What sets the time?', title: 'Length and gravity, not mass', env: 'studio', cam: { w: 6.4, h: 4.7, target: [.1, 2, 0], dir: [.1, .12, 1] },
    explain: 'Your red pendulum swings beside a grey one of 1 m on Earth. Change the mass: nothing happens to the time. Make it four times as long: it needs twice the time. On the Moon everything swings slowly, on Jupiter quickly.',
    params: [range('L', 'Length', .1, 3, .1, 1, 'm', 1), range('m', 'Mass of the ball', .5, 5, .5, 1, 'kg', 1), choice('g', 'Place', PL.map((p, i) => [i, p[0]]), 2)],
    reads: { T: 'Your period', r: 'Grey: 1 m on Earth', n: 'Your full swings', f: 'Force that pulls it back' },
    steps: ['Change only the mass.', 'Compare 0.5 m with 2 m.', 'Take 1 m to the Moon.'],
    remember: ['T = 2π√(L/g), for small angles.', 'The mass does not matter: more weight, but also more inertia.', 'A pendulum of 1 m needs 2 s: one second for each way.', 'The force mg sin θ is almost −mgθ: that is why it is SHM.'],
    note: 'Start angle 12°. At this angle the formula is wrong by less than 0.3%. No air drag. The ball is drawn smaller on very short threads. The grey pendulum always swings as on Earth.',
    auto: [[{ L: 1, m: 1, g: 2 }, '1 m on Earth: 2.01 s, both in step.'], [{ L: 1, m: 5, g: 2 }, 'Five times the mass: still in step.'], [{ L: 2, m: 1, g: 2 }, '2 m: 2.84 s.'], [{ L: 1, m: 1, g: 0 }, '1 m on the Moon: 4.94 s.']],
    make(root) {
      const H = 3.75, th = rd(12); C.gantry(root, 4.6, H); const a = C.pend(root, -.9, H, 0xd9483b, .16), b = C.pend(root, 1.2, H, 0x8d99a6, .14), sp = C.span(root, 0x3ee0c4, .012), ar = C.force(root, 0xffa62e, 'pull', .035), ch = C.graph('Period against length'); let S = {};
      return { chart: ch, dur: () => 12, draw(t, P) { const p = Tp(P), q = th * Math.cos(W * t / p), r = Math.min(P.L * .8, .085 * Math.cbrt(P.m) + .03); a.size(r).swing(q, P.L); b.swing(th * Math.cos(W * t / (W * Math.sqrt(1 / 9.8))), 1); sp(-1.85, H, -1.85, H - P.L, 0); const f = -Math.sin(q) / Math.sin(th) * .6; ar.put(a.p[0], a.p[1], .2, f * Math.cos(q), f * Math.sin(q)); S = { p, n: Math.floor(t / p + 1e-6), F: P.m * PL[P.g][1] * Math.abs(Math.sin(q)), a: a.p, r }; const mx = C.nice(W * Math.sqrt(3 / PL[P.g][1])); ch.draw({ x0: 0, x1: 3, y0: 0, y1: mx, nx: 3, ny: 4, yd: C.decs(mx), xl: 'length (m)', yl: 'T (s)', lines: [[l => W * Math.sqrt(l / PL[P.g][1]), '#ffd24a', PL[P.g][0]], [l => W * Math.sqrt(l / 9.8), '#7d8ba3', P.g === 2 ? '' : 'Earth', [6, 8]]], dots: [[P.L, p, '#ffffff']] }); },
        read: (t, P) => [{ T: F(S.p, 2) + ' s', r: '2.01 s', n: '' + S.n, f: F(S.F, 2) + ' N' }, 'motion', `T = ${F(S.p, 2)} s`, `2π√(${F(P.L, 1)} ÷ ${PL[P.g][1]}) = ${F(S.p, 2)} s. The mass of ${F(P.m, 1)} kg is not in the formula.`],
        labels: [C.label(() => F(LAB.app.sim.P.L, 1) + ' m', () => [-1.95, H - LAB.app.sim.P.L / 2, 0], 'cyan', 3, 0), C.label(() => PL[LAB.app.sim.P.g][0], () => [-.9, H + .1, .2], 'amber', 3, 12), C.label('1 m, Earth', () => [1.2, H + .1, .2], undefined, 2, 12), ar.lab('amber', 2)] };
    }
  };
  C.activity(clock);

  const ratio = a => 1 / C.agm(1, Math.cos(rd(a) / 2)), G = 9.8, big = P => C.cycle('p' + P.a + '_' + P.L, x => -G / P.L * Math.sin(x), rd(P.a), W * Math.sqrt(P.L / G) * ratio(P.a), 2400), T0 = P => W * Math.sqrt(P.L / G);
  C.activity({
    nav: 'Large swings', title: 'When the simple formula fails', env: 'lab', cam: { w: 6, h: 4, target: [0, 1.85, 0], dir: [.08, .12, 1] },
    explain: 'The formula uses sin θ ≈ θ. That is fine for small angles. For large swings the pull is weaker than θ says, so the pendulum needs longer. Two pendulums of the same length: the blue one swings by 5°, the red one by your angle. How soon are they out of step?',
    params: [range('a', 'Angle of the red pendulum', 5, 170, 5, 60, '°'), range('L', 'Length of both', .4, 1, .1, .8, 'm', 1)],
    reads: { s: 'Simple formula', T: 'True period of red', d: 'Longer by', b: 'Red is behind by' },
    steps: ['Start with 10°: still in step?', 'Take 90° and count both.', 'Look at the motion near 170°.'],
    remember: ['sin θ ≈ θ (in radian) for small angles.', 'Error of the simple formula: 0.2% at 10°, 1.7% at 30°, 18% at 90°.', 'Large swings are periodic, but not SHM.', 'Good clocks therefore keep the swing small and constant.'],
    note: 'Stiff light rods, so the ball can go above the pivot. The computer solves the exact equation. No friction.',
    auto: [[{ a: 10, L: .8 }, '10°: both stay together.'], [{ a: 60, L: .8 }, '60°: 7% slower.'], [{ a: 90, L: .8 }, '90°: 18% slower.'], [{ a: 170, L: .8 }, '170°: it almost stops at the top. 2.4 times slower.']],
    make(root) {
      const k = 1.35, Y = 2, X = [-1.6, 1.6], ch = C.graph('Period: exact ÷ simple formula'); X.forEach(x => { add(root, K.cyl(.05, .07, Y, 18), M.metal(), [x, Y / 2, -.25]); add(root, K.box(.08, .08, .3), M.dark(), [x, Y, -.13]); add(root, K.rbox(1, .1, .8, .04), M.dark(), [x, .05, -.2]); }); const a = C.pend(root, X[0], Y, 0x2f7df0, .15, .02), b = C.pend(root, X[1], Y, 0xd9483b, .15, .02), arc = C.ribbon(root, 90, 0xffb08a, .025); let S = {};
      return { chart: ch, dur: () => 12, draw(t, P) { const c = big(P), t0 = T0(P) * ratio(5), x = c.x(t), y = rd(5) * Math.cos(W * t / t0), l = P.L * k; a.swing(y, l); b.swing(x, l); arc.set(P.a > 4 ? 80 : 0, i => { const q = rd(P.a) * (-1 + 2 * i / 79); return [X[1] + l * Math.sin(q), Y - l * Math.cos(q), -.05]; }); S = { x, y, na: t / t0, nb: t / c.P, T: c.P, a: a.p, b: b.p }; ch.draw({ x0: 0, x1: 180, y0: 1, y1: 3, nx: 6, ny: 4, yd: 1, xl: 'start angle (°)', yl: 'T / simple', lines: [[q => ratio(Math.min(q, 176)), '#ffd24a', 'exact', null, 0, 176], [q => 1.004, '#5ab0ff', 'simple formula', [6, 8]]], dots: [[P.a, ratio(P.a), '#ffffff']] }); },
        read: (t, P) => { const r = ratio(P.a); return [{ s: F(T0(P), 3) + ' s', T: F(S.T, 3) + ' s', d: F((r - 1) * 100, r < 1.01 ? 2 : 1) + '%', b: F(S.na - S.nb, 2) + ' swings' }, r < 1.01 ? 'rest' : 'motion', r < 1.01 ? 'Small angle: the simple formula is fine' : `Red needs ${F((r - 1) * 100, 1)}% longer`, `sin ${P.a}° = ${F(Math.sin(rd(P.a)), 3)}, but θ = ${F(rd(P.a), 3)} rad.`]; },
        labels: [C.label(() => F(Math.floor(S.na + 1e-6), 0) + ' swings', () => [X[0], .3, .2], 'cyan', 3, 0), C.label(() => F(Math.floor(S.nb + 1e-6), 0) + ' swings', () => [X[1], .3, .2], 'amber', 3, 0)] };
    }
  });

  const ge = P => { const g = G + P.a; return g < 1e-6 ? 0 : g; };
  C.activity({
    nav: 'Pendulum in a lift', title: 'The pendulum feels the acceleration', env: 'city', cam: { w: 6.4, h: 4.8, target: [0, 2.1, 0], dir: [.12, .1, 1] },
    explain: 'A lift that speeds up upwards presses you to the floor: everything feels heavier, and the pendulum swings quicker. Speeding up downwards makes it slower. And in free fall? The pendulum forgets to swing at all.',
    params: [range('a', 'Acceleration of the lift (up +)', -9.8, 9.8, .7, 4.9, 'm/s²', 1), range('L', 'Length', .5, 1.5, .25, 1, 'm', 2)],
    reads: { g: 'Felt gravity g + a', T: 'Period now', r: 'Period at rest', w: 'You feel your weight as' },
    steps: ['Set a = 0, then speed up upwards.', 'Which a makes the period √2 times shorter?', 'Set −9.8 m/s².'],
    remember: ['In a lift: T = 2π√(L/(g + a)).', 'Constant speed (a = 0) changes nothing.', 'Free fall: felt gravity 0, no swing.', 'In a car that speeds up: g is replaced by √(g² + a²).'],
    note: 'Only the acceleration counts, not the direction of motion. The lift starts from rest; its shaft is as long as needed. The picture follows the lift; the shaft moves 20 times slower than real. Start angle 12°.',
    auto: [[{ a: 0, L: 1 }, 'At rest: 2.01 s.'], [{ a: 9.8, L: 1 }, 'Up with g: 1.42 s.'], [{ a: -4.9, L: 1 }, 'Down with half g: 2.84 s.'], [{ a: -9.8, L: 1 }, 'Free fall: no swing at all.']],
    make(root) {
      const Y = 3.45, k = 1.35, m = M.metal(0x9fb0c2, .4), fl = add(root, K.rbox(2.9, .14, 1.7, .03), M.satin(0x566274), [0, .55, 0]); add(root, K.rbox(2.9, .14, 1.7, .03), M.satin(0x566274), [0, 3.55, 0]); for (const x of [-1.4, 1.4]) for (const z of [-.8, .8]) add(root, K.box(.09, 2.95, .09), m, [x, 2.05, z]); add(root, K.box(2.75, 2.9, .04), M.satin(0xd8e2ec), [0, 2.05, -.8]); C.stick(root, M.dark(), .035).to([0, 3.6, 0], [0, 6, 0]); const mk = Array.from({ length: 6 }, () => { const g = C.group(root); for (const x of [-2.1, 2.1]) add(g, K.rbox(.75, .1, 1.4, .02), M.paint(0xe0a92e), [x, 0, 0]); return g; }); for (const x of [-2.5, 2.5]) add(root, K.box(.1, 9, .5), M.satin(0x7d8896), [x, 2.2, -.5]); const p = C.pend(root, .25, Y, 0xd9483b, .15), pe = C.person(root, 'observer', 0), av = C.force(root, 0xffa62e, 'a', .06), ch = C.graph('Period against acceleration'); let S = {};
      return { chart: ch, dur: () => 12, draw(t, P) { const g = ge(P), th = rd(12), q = g ? th * Math.cos(W * t / (W * Math.sqrt(P.L / g))) : th; p.swing(q, P.L * k); pe.put(-.85, .62, .1, { face: 0 }); const d = .5 * P.a * t * t * .05, sp = 1.4; mk.forEach((o, i) => { o.position.y = ((i * sp - d) % (6 * sp) + 6 * sp) % (6 * sp) - 1.4; }); av.put(1.85, 2, .9, 0, P.a / 9.8 * 1.1); if (Math.abs(P.a) < .05) av.off(); S = { g, T: g ? W * Math.sqrt(P.L / g) : 0, r: W * Math.sqrt(P.L / G), p: p.p }; ch.draw({ x0: -10, x1: 10, y0: 0, y1: 10, nx: 4, ny: 4, yd: 1, xl: 'acceleration (m/s²)', yl: 'T (s)', lines: [[x => W * Math.sqrt(P.L / Math.max(.02, G + x)), '#ffd24a', '2π√(L/(g + a))', null, -9.75, 10]], dots: g ? [[P.a, Math.min(10, S.T), '#ffffff']] : [] }); },
        read: (t, P) => [{ g: F(S.g, 1) + ' m/s²', T: g0(S.T), r: F(S.r, 2) + ' s', w: F(S.g / G * 100, 0) + '%' }, S.g ? 'motion' : 'info', S.g ? `T = ${F(S.T, 2)} s` : 'Free fall: it does not swing', S.g ? `2π√(${F(P.L, 2)} ÷ (9.8 ${P.a < 0 ? '−' : '+'} ${F(Math.abs(P.a), 1)})) = ${F(S.T, 2)} s.` : 'Ball and lift fall together. The thread does not pull, so the ball stays where it is.'],
        labels: [av.lab('amber', 3), C.label(() => S.g ? F(S.T, 2) + ' s' : 'no swing', () => [S.p[0], S.p[1] - .34, .2], 'cyan', 3, 0)] };
    }
  });
  const g0 = t => t ? F(t, 2) + ' s' : 'none';
  C.missions(clock, [
    ['Build a pendulum on Earth that needs 2 s for a full swing.', P => P.g === 2 && P.L === 1, { L: 1, m: 1, g: 2 }],
    ['On Jupiter: also about 2 s.', P => P.g === 3 && P.L === 2.5, { L: 2.5, m: 1, g: 3 }],
    ['On Earth: twice the period of a pendulum of 0.5 m.', P => P.g === 2 && P.L === 2, { L: 2, m: 1, g: 2 }],
    ['On the Moon: the period of a 3 m pendulum on Earth, 3.5 s.', P => P.g === 0 && P.L === .5, { L: .5, m: 1, g: 0 }],
    ['Find the longest period of all.', P => P.g === 0 && P.L === 3, { L: 3, m: 1, g: 0 }]
  ], { defs: { L: 1.5, m: 2, g: 2 } });
})();
