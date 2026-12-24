/* Unit 1: Need for measurement */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, TAU } = C;
  const WHO = [['Child', .36, 'student', .78], ['Adult', .45, 'observer', 1], ['Tall adult', .54, 'friend', 1.12], ['Metre rod', 1, null, 1]], UC = [0xe0a92e, 0x2f9db5, 0xd9483b, 0x7a4fa3], HEX = ['#e0a92e', '#2f9db5', '#ff6b5c', '#a67bd8'];
  C.activity({
    nav: 'Body units', title: 'One cloth, many answers', env: 'lab', cam: { w: 4.6, h: 2.9, target: [0, 1.12, 0], dir: [.05, .42, 1] },
    explain: 'A cubit is the length from elbow to fingertip. Measure the same cloth with three different arms, then with a metre rod.',
    params: [choice('u', 'Measure with', WHO.map((w, i) => [i, w[0]]), 1), range('L', 'Length of the cloth', 1.5, 3, .1, 2.7, 'm')],
    reads: { n: 'Number found, n', u: 'Size of the unit, u', p: 'n × u', c: 'Change of unit' },
    steps: ['Measure with the child\'s cubit. Write down n.', 'Measure again with the tall adult\'s cubit.', 'Multiply n by u each time. What stays the same?'],
    remember: ['A measurement = number × unit, Q = n u.', 'The quantity does not change when the unit does: n₁u₁ = n₂u₂.', 'A bigger unit gives a smaller number.', 'A good unit is the same for everybody, everywhere, at all times.'],
    note: 'Cubit lengths are typical values.',
    auto: [[{ u: 0, L: 2.7 }, 'Child: 7.5 cubits.'], [{ u: 1, L: 2.7 }, 'Adult: 6 cubits, for the same cloth.'], [{ u: 2, L: 2.7 }, 'Tall adult: only 5 cubits.'], [{ u: 3, L: 2.7 }, 'Metre rod: 2.7 m for everybody.']],
    make(root) {
      C.table(root, 0, .9, 3.5, .9); const cloth = add(root, K.rbox(1, .02, .3, .008), M.cloth(0x3a8f5b), [0, .912, -.17]);
      const rods = Array.from({ length: 10 }, (_, i) => { const g = C.group(root), m = new T.MeshStandardMaterial({ roughness: .5 }), b = add(g, K.rbox(1, .05, .1, .02), m), tip = add(g, K.rbox(1, .052, .1, .02), M.satin(0xffffff)); g.b = b; g.tip = tip; g.m = m; return g; });
      const rule = C.rule(root, 3, .24, 30, 5, i => F(i / 10, 1), { fs: .46 }); rule.rotation.x = -Math.PI / 2; rule.position.set(0, .903, .33);
      const men = [0, 1, 2].map(i => { const p = C.person(root, WHO[i][2]); p.g.scale.setScalar(WHO[i][3]); p.put([-1.15, 0, 1.15][i], 0, -.95, { face: -Math.PI / 2 }); return p; });
      const chart = C.barsD('Number of units in the same cloth', 1); let P0 = { u: 1, L: 2.7 }, seen = 0;
      const n = P => P.L / WHO[P.u][1];
      return { chart, dur: P => n(P) * .45 + .4,
        draw(t, P) { P0 = P; const u = WHO[P.u][1], x0 = -1.5; cloth.scale.x = P.L; cloth.position.x = x0 + P.L / 2; seen = Math.min(n(P), t / .45);
          rods.forEach((g, i) => { const full = K.clamp(n(P) - i, 0, 1), part = K.clamp((seen - i) / Math.max(full, 1e-6), 0, 1), w = u * full; g.visible = part > 0 && full > 1e-6; if (!g.visible) return; g.m.color.setHex(UC[P.u]); if (i % 2) g.m.color.multiplyScalar(.62); g.b.scale.x = w * .985; g.tip.scale.x = .012; g.tip.position.x = w / 2 - .006; g.position.set(x0 + i * u + w / 2, .945 + (1 - K.smooth(part)) * .5, .12); });
          men.forEach((p, i) => { p.arms.forEach(a => { a.up.rotation.z = P.u === i ? .55 : 0; a.fo.rotation.z = P.u === i ? 1.35 : .16; }); });
          chart.draw(WHO.map((w, i) => [w[0], P.L / w[1], HEX[i], i === P.u]), 9); },
        read: (t, P, done) => [{ n: F(done ? n(P) : seen, 1), u: F(WHO[P.u][1] * 100, 0) + ' cm', p: F(P.L, 1) + ' m', c: P.u === 3 ? 'standard unit' : `n × ${F(WHO[P.u][1], 2)} m` }, done ? (P.u === 3 ? 'rest' : 'motion') : 'info', done ? F(n(P), 1) + (P.u === 3 ? ' metres' : ' cubits') : 'Laying units end to end', P.u === 3 ? 'The metre is the same for everyone, so everyone reports the same number.' : `${F(n(P), 1)} × ${F(WHO[P.u][1], 2)} m = ${F(P.L, 1)} m. The number depends on whose arm is used.`],
        labels: [0, 1, 2].map(i => C.label(() => WHO[i][0] + ' · ' + F(WHO[i][1] * 100, 0) + ' cm', () => [[-1.15, 0, 1.15][i], 1.78 * WHO[i][3], -.95], i === 1 ? 'cyan' : undefined, 2, 4)).concat([C.label(() => 'Cloth ' + F(P0.L, 1) + ' m', () => [-1.5 + P0.L - .2, .95, -.17], 'amber', 3, 16)]) };
    }
  });

  C.activity({
    nav: 'Accuracy', title: 'Accuracy and precision', env: 'park', cam: { w: 4.2, h: 2.9, target: [0, 1.45, 0], dir: [.16, .1, 1] },
    explain: 'Each arrow is one reading; the centre is the true value. Steady readings are precise. Readings centred on the truth are accurate.',
    params: [range('b', 'Systematic error (sight is off)', 0, 45, 5, 30, 'cm'), range('s', 'Random error (shaky hand)', 2, 20, 2, 4, 'cm')],
    reads: { m: 'Average is off by', d: 'Spread of readings', a: 'Accuracy', p: 'Precision' },
    steps: ['Set the systematic error to 30 cm and the random error to 4 cm.', 'Remove the systematic error. What improves?', 'Now make the hand shaky. Does the average still land near the centre?'],
    remember: ['Accuracy: how close a reading is to the true value.', 'Precision: how close readings are to each other (resolution of the instrument).', 'Systematic errors shift all readings one way. Averaging does not remove them.', 'Random errors scatter readings. Averaging reduces them.'],
    note: 'Twelve arrows are shot each time with the same pattern of luck.',
    auto: [[{ b: 30, s: 4 }, 'Precise but not accurate.'], [{ b: 0, s: 20 }, 'Accurate on average, not precise.'], [{ b: 0, s: 4 }, 'Accurate and precise.'], [{ b: 35, s: 18 }, 'Neither.']],
    make(root) {
      const N = 12, cy = 1.45, tg = C.group(root); tg.position.set(0, cy, 0);
      [[.95, 0xf4f1ea], [.76, 0x22262e], [.57, 0x2f7df0], [.38, 0xd9483b], [.19, 0xf2c230]].forEach(([r, c], i) => add(tg, K.cyl(r, r, .16 + i * .012, 64), M.satin(c), [0, 0, 0], [Math.PI / 2, 0, 0]));
      add(tg, new T.TorusGeometry(.97, .05, 12, 72), C.surface('wood', [6, 1])); for (const x of [-.75, .75]) add(root, K.cyl(.045, .055, 2.6, 10), M.wood(), [x, 1.2, -.35], [.16, 0, -x * .12]); add(root, K.cyl(.045, .055, 2.5, 10), M.wood(), [0, 1.2, -.75], [-.3, 0, 0]);
      const g = K.rng(23), gs = () => Math.sqrt(-2 * Math.log(1 - g() * .98)) * Math.cos(TAU * g()); let raw = Array.from({ length: N }, () => [gs(), gs()]);
      const mean = k => raw.reduce((s, q) => s + q[k], 0) / N, m0 = mean(0), m1 = mean(1), sd = Math.sqrt(raw.reduce((s, q) => s + (q[0] - m0) ** 2 + (q[1] - m1) ** 2, 0) / (2 * (N - 1))); raw = raw.map(q => [(q[0] - m0 * .8) / sd, (q[1] - m1 * .8) / sd]);
      const arrows = raw.map((_, i) => { const a = C.group(root); add(a, K.cyl(.011, .011, .3, 8), M.wood(), [0, 0, .15], [Math.PI / 2, 0, 0]); for (let k = 0; k < 3; k++) add(a, K.box(.004, .055, .13), M.paint([0xff6b5c, 0x3ee0c4][i % 2]), [Math.sin(k * TAU / 3) * .03, Math.cos(k * TAU / 3) * .03, .23], [0, 0, -k * TAU / 3]); return a; });
      const cross = C.group(root); for (const r of [0, Math.PI / 2]) add(cross, K.box(.3, .035, .02), new T.MeshBasicMaterial({ color: 0x0fd6b0, depthTest: false, transparent: true }), null, [0, 0, r]).renderOrder = 5;
      const graph = C.graph('Each reading compared with the true value'), at = (P, i) => [P.b * Math.cos(.5) + raw[i][0] * P.s, P.b * Math.sin(.5) + raw[i][1] * P.s]; let P0 = { b: 30, s: 4 }, av = [0, 0];
      const stat = (P, n) => { const q = Array.from({ length: n }, (_, i) => at(P, i)), a = [0, 1].map(k => q.reduce((s, v) => s + v[k], 0) / Math.max(1, n)); return { a, off: Math.hypot(a[0], a[1]), sd: n > 1 ? Math.sqrt(q.reduce((s, v) => s + (v[0] - a[0]) ** 2 + (v[1] - a[1]) ** 2, 0) / (2 * (n - 1))) : 0 }; };
      const shown = t => Math.min(N, Math.floor(t / .32 + 1e-6));
      return { chart: graph, dur: () => N * .32 + .9,
        draw(t, P) { P0 = P; arrows.forEach((a, i) => { const u = (t - (i * .32 - .3 + .32)) / .3 + 0, q = at(P, i); a.visible = u > 0; const k = K.clamp(u, 0, 1); a.position.set(q[0] / 100, cy + q[1] / 100 + Math.sin(k * Math.PI) * .12, .1 + (1 - k) * 3.2); });
          const n = shown(t), s = stat(P, n); av = s.a; cross.visible = n > 0; cross.position.set(s.a[0] / 100, cy + s.a[1] / 100, .13);
          graph.draw({ x0: 0, x1: 12, y0: -40, y1: 80, xl: 'reading number', yl: 'sideways error (cm)', lines: [[() => 0, '#ffc857', 'true value'], [() => n ? s.a[0] : 0, '#3ee0c4', 'average', [10, 8]]], dots: Array.from({ length: n }, (_, i) => [i + 1, at(P, i)[0], '#ff7d6e']) }); },
        read: (t, P, done) => { const n = shown(t), s = stat(P, n), A = s.off < 8, B = s.sd <= 8; return [{ m: n ? F(s.off, 0) + ' cm' : '–', d: n > 1 ? '± ' + F(s.sd, 0) + ' cm' : '–', a: n < 3 ? '–' : A ? 'good' : 'poor', p: n < 3 ? '–' : B ? 'good' : 'poor' }, done ? (A && B ? 'rest' : 'motion') : 'info', done ? (A ? 'Accurate' : 'Not accurate') + (B ? (A ? ' and precise' : ', but precise') : (A ? ', but not precise' : ', not precise')) : 'Taking readings', P.b >= 10 ? 'The average is shifted. More arrows will not fix this; correcting the sight will.' : 'With no shift, the average of many readings lies close to the true value.']; },
        labels: [C.label(() => 'Average of readings', () => [av[0] / 100, cy + av[1] / 100, .13], 'cyan', 3, 42), C.label(() => 'True value', () => [0, cy, .1], 'amber', 2, -64)] };
    }
  });

  const DT = .2, G = 9.8, per = l => TAU * Math.sqrt(l / G), err = n => .15 * Math.sin(n * 2.4 + 1);
  const swing = {
    nav: 'Better timing', title: 'Time many swings, not one', env: 'lab', cam: { w: 4.7, h: 3, target: [.35, 1.3, 0], dir: [.12, .16, 1] },
    explain: 'Your thumb is late or early by up to 0.2 s. That error is made once, however many swings you time, so it is shared between them.',
    params: [range('n', 'Swings timed, n', 1, 20, 1, 5, ''), range('l', 'Length of the pendulum', .5, 1.5, .25, 1, 'm', 2)],
    reads: { t: 'Stopwatch', p: 'Period T = t ÷ n', g: 'g = 4π²l ÷ T²', e: 'Uncertainty in g' },
    steps: ['Time a single swing. Look at the uncertainty in g.', 'Time 10 swings, then 20.', 'Which matters more here: the error in l or in T?'],
    remember: ['ΔT = Δt ÷ n: timing n swings divides the error by n.', 'For g = 4π²l/T²: Δg/g = Δl/l + 2ΔT/T.', 'The quantity with the highest power needs the most careful measurement.'],
    note: 'Δt = 0.2 s, Δl = 1 mm. Long runs are speeded up.',
    auto: [[{ n: 1, l: 1 }, 'One swing: a poor value of g.'], [{ n: 5, l: 1 }, 'Five swings: five times better.'], [{ n: 20, l: 1 }, 'Twenty swings: a good value.']],
    make(root) {
      add(root, K.rbox(1.3, .08, .7, .03), M.dark(), [-.55, .04, -.25]); add(root, K.cyl(.035, .035, 2.45, 16), M.metal(), [-1, 1.25, -.25]); add(root, K.cyl(.022, .022, .8, 12), M.metal(), [-.68, 2.35, -.12], [0, .32, Math.PI / 2]); add(root, K.rbox(.12, .12, .12, .02), M.dark(), [-1, 2.35, -.25]); add(root, K.rbox(.1, .12, .1, .02), M.paint(0xd9483b), [-.35, 2.35, 0]);
      const string = C.rod(root, M.satin(0xf4f1ea), .008), bob = add(root, new T.SphereGeometry(.085, 32, 20), M.metal(0xe3b64a, .25)), arc = add(root, new T.TorusGeometry(1, .006, 6, 40, .5), new T.MeshBasicMaterial({ color: 0x3ee0c4, transparent: true, opacity: .5 })); arc.castShadow = false;
      const watch = C.board(root, 1.2, .72, { legs: .98 }); watch.position.set(.92, 1.36, -.55); const man = C.person(root, 'observer'); man.g.scale.setScalar(.98); man.put(2.2, 0, .05, { face: Math.PI }); man.arms.forEach(a => { a.up.rotation.z = .5; a.fo.rotation.z = 1.2; }); add(root, K.cyl(.05, .05, .02, 24), M.paint(0xf2c230), [1.77, 1.16, .05], [0, 0, Math.PI / 2]);
      const graph = C.graph('Uncertainty in g against number of swings'), pct = (n, l) => (.001 / l + 2 * DT / n / per(l)) * 100, fast = P => Math.max(1, P.n * per(P.l) / 8); let P0 = { n: 5, l: 1 }, pos = [0, 0];
      return { chart: graph, dur: P => P.n * per(P.l) / fast(P) + .4,
        draw(t, P) { P0 = P; const real = Math.min(t * fast(P), P.n * per(P.l)), a = .22 * Math.cos(real * TAU / per(P.l)), px = -.35, py = 2.29; pos = [px + Math.sin(a) * P.l, py - Math.cos(a) * P.l]; string.join(px, py, pos[0], pos[1]); bob.position.set(pos[0], pos[1], 0); arc.scale.setScalar(P.l); arc.position.set(px, py, -.02); arc.rotation.z = -Math.PI / 2 - .25;
          const end = real >= P.n * per(P.l) - 1e-6; watch.set([[F(end ? P.n * per(P.l) + err(P.n) : real, 1) + ' s', .34, '#7ff0c8'], ['swing ' + Math.min(P.n, Math.floor(real / per(P.l) + 1e-6) + (end ? 0 : 1)) + ' of ' + P.n, .13, '#a9ceff']]);
          graph.draw({ x0: 1, x1: 21, y0: 0, y1: 40, xl: 'swings timed, n', yl: 'uncertainty in g (%)', lines: [[x => pct(x, P.l), '#3ee0c4']], dots: [[P.n, pct(P.n, P.l), '#ffc857']] }); },
        read: (t, P, done) => { const tot = P.n * per(P.l) + err(P.n), Tm = tot / P.n, g = 4 * Math.PI ** 2 * P.l / Tm ** 2, e = pct(P.n, P.l), dg = g * e / 100; return [{ t: done ? F(tot, 1) + ' ± 0.2 s' : '…', p: done ? F(Tm, 2) + ' ± ' + F(DT / P.n, P.n > 9 ? 3 : 2) + ' s' : '…', g: done ? F(g, dg >= 1 ? 0 : 1) + ' ± ' + (dg >= 1 ? F(dg, 0) : F(dg, 1)) + ' m/s²' : '…', e: F(e, 1) + ' %' }, done ? (e < 3 ? 'rest' : 'motion') : 'info', done ? 'g known to ' + F(e, 1) + ' %' : 'Timing ' + P.n + (P.n > 1 ? ' swings' : ' swing'), `Δl/l = ${F(.1 / P.l, 2)} %, 2ΔT/T = ${F(e - .1 / P.l, 1)} %. Timing is the weak link.`]; },
        labels: [C.label(() => 'l = ' + F(P0.l, 2) + ' m', () => [(-.35 + pos[0]) / 2, (2.29 + pos[1]) / 2], 'cyan', 2, 0), C.label(() => fast(P0) > 1.05 ? 'shown ' + F(fast(P0), 1) + '× faster' : '', () => [.92, 1.8, -.5], undefined, 1, 4)] };
    }
  };
  C.activity(swing);
  C.missions(swing, [
    ['Bring the uncertainty in the period down to exactly 0.02 s.', P => P.n === 10, { n: 10 }],
    ['Fewest swings that make ΔT 0.05 s or less.', P => P.n === 4, { n: 4 }],
    ['With l = 1 m, fewest swings that give g to better than 2 %.', P => P.n === 11 && P.l === 1, { n: 11, l: 1 }],
    ['Make a pendulum whose period is about 2.24 s.', P => P.l === 1.25, { l: 1.25 }],
    ['Get the smallest possible uncertainty in g with these controls.', P => P.n === 20 && P.l === 1.5, { n: 20, l: 1.5 }]
  ], { defs: { n: 2, l: 1 } });
})();
