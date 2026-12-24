/* Unit 5: Specific heat capacity of gases and solids */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, GA = [['Helium', 1.5], ['Nitrogen', 2.5], ['Carbon dioxide', 3.43]], cv = k => GA[k][1] * C.R, cp = k => cv(k) + C.R, near = (a, b, e = 1e-6) => Math.abs(a - b) < e, dT = P => P.Q / (P.l ? cv(P.k) : cp(P.k)), lock = {
    nav: 'Locked or free', title: 'A gas has two heat capacities', env: 'lab', cam: { w: 7, h: 4.8, target: [.2, 1.95, 0], dir: [.1, .14, 1] },
    explain: 'Give the same heat to one mole of gas. If the piston is locked, all the heat makes the gas hotter. If the piston is free, the gas also lifts it and does work. So it gets less hot, and its heat capacity is larger.',
    params: [choice('l', 'Piston', [[1, 'Locked: Cv'], [0, 'Free: Cp']], 1), choice('k', 'Gas', GA.map((g, i) => [i, g[0]]), 1), range('Q', 'Heat', 200, 2000, 200, 1000, 'J')],
    reads: { d: 'Rise in temperature', c: 'Molar heat capacity', w: 'Work done', u: 'Rise of internal energy' },
    steps: ['Give 1000 J to nitrogen, locked and free.', 'Compare helium with nitrogen.', 'Which part of the heat becomes work?'],
    remember: ['Constant volume: Q = Cv ΔT, W = 0.', 'Constant pressure: Q = Cp ΔT, W = R ΔT for 1 mol.', 'Cp − Cv = R = 8.31 J/(mol K).', 'Ratio γ = Cp/Cv: 1.67 for helium, 1.40 for nitrogen.'],
    note: '1 mol, start 300 K and 100 kPa. Values for normal temperatures: Cv = 12.5, 20.8 and 28.5 J/(mol K).',
    auto: [[{ l: 1, k: 1, Q: 1000 }, 'Locked: 48 K hotter.'], [{ l: 0, k: 1, Q: 1000 }, 'Free: only 34 K hotter.'], [{ l: 1, k: 0, Q: 1000 }, 'Helium, locked: 80 K hotter.'], [{ l: 1, k: 2, Q: 1000 }, 'Carbon dioxide: 35 K hotter.']],
    make(root) {
      const X = -.8, o = C.gcyl(root, X, .98, .85, 2.9, 40), fl = C.burner(root, X), th = C.thermo(root, 1.15, .4, .1, 2.7, 300, 500, 25, 'K').probe([X + .5, 1.15, .1], [[.7, 1, .3], [.3, 1.1, .35]]), pin = [-1, 1].map(s => add(root, K.cyl(.05, .05, .5, 14), M.paint(0xd9302b), [X + s * .85, 2.35, 0], [0, 0, Math.PI / 2])), kg = C.kg(root, 0xe0a92e), ch = C.barsS('Where the heat goes (J)', 0); C.stand(root, X, .95, 1.8); kg.size(5); let S = {};
      return { chart: ch, dur: () => 5, draw(t, P) { const u = K.clamp(t / 4.4, 0, 1), d = dT(P) * u, W = P.l ? 0 : C.R * d, h = 1.24 * (P.l ? 1 : (300 + d) / 300); o.put({ h, u: .3 + d / 200, n: 40, s: t * Math.sqrt((300 + d) / 300) * .8, rodLen: 0 }); kg.position.set(X, o.top + kg.h, 0); pin.forEach(p => { p.visible = !!P.l; p.position.y = o.top + .06; }); fl.set(u < 1 ? .4 + P.Q / 3000 : 0, t); th.set(300 + d); S = { d, W, y: th.top(300 + d), h: o.top }; ch.draw([['heat in', P.Q * u, '#ff8a3a'], ['ΔU', P.Q * u - W, '#ffd24a'], ['work', W, '#3ee08a']], 2000); },
        read: (t, P) => [{ d: F(S.d, 1) + ' K', c: F(P.l ? cv(P.k) : cp(P.k), 1) + ' J/(mol K)', w: F(S.W, 0) + ' J', u: F(P.Q * K.clamp(t / 4.4, 0, 1) - S.W, 0) + ' J' }, t < 4.4 ? 'motion' : 'rest', `${F(dT(P), 1)} K hotter`, `${P.Q} J ÷ ${F(P.l ? cv(P.k) : cp(P.k), 1)} J/(mol K) = ${F(dT(P), 1)} K.`],
        labels: [C.label(() => F(300 + S.d, 0) + ' K', () => S.y, 'amber', 3, 0), C.label(() => pin[0].visible ? 'locked' : 'free', () => [X + .9, S.h + .1, .2], 'cyan', 2, 10)] };
    }
  };
  C.activity(lock);

  C.activity({
    nav: 'Cp minus Cv', title: 'The price of lifting', env: 'studio', cam: { w: 7.6, h: 4.8, target: [0, 1.95, 0], dir: [.08, .14, 1] },
    explain: 'Two cylinders with the same gas shall become equally hot. The free one needs more heat. The extra heat is exactly the work of its piston. It is the same for every gas: nRΔT.',
    params: [choice('k', 'Gas', GA.map((g, i) => [i, g[0]]), 1), range('n', 'Amount', 1, 3, 1, 1, 'mol'), range('d', 'Make them hotter by', 20, 200, 20, 100, 'K')],
    reads: { a: 'Heat, locked', b: 'Heat, free', c: 'Difference', w: 'Work of the free piston' },
    steps: ['Warm 1 mol by 100 K.', 'Change the gas. Which reading stays?', 'Double the amount.'],
    remember: ['Locked: Q = n Cv ΔT.', 'Free: Q = n Cp ΔT = n Cv ΔT + P ΔV.', 'P ΔV = n R ΔT, so Cp − Cv = R (Mayer\'s relation).', 'For solids and liquids the difference is very small: they hardly expand.'],
    note: 'Start at 300 K. The number of dots follows the heat needed for one mole and one kelvin.',
    auto: [[{ k: 1, n: 1, d: 100 }, 'Nitrogen: 2079 J and 2910 J.'], [{ k: 0, n: 1, d: 100 }, 'Helium: the difference is again 831 J.'], [{ k: 1, n: 2, d: 100 }, '2 mol: twice as much of everything.']],
    make(root) {
      const X = [-1.6, 1.3], o = X.map(x => { C.stand(root, x, .95, 1.7); return C.gcyl(root, x, .98, .78, 2.9, 40); }), fl = X.map(x => C.burner(root, x)), kg = X.map(() => C.kg(root, 0xe0a92e)), st = X.map(() => C.stream(root, 50, 0xff8a3a, .04)), pin = [-1, 1].map(s => add(root, K.cyl(.05, .05, .5, 14), M.paint(0xd9302b), [X[0] + s * .78, 2.3, 0], [0, 0, Math.PI / 2])), ch = C.barsS('Heat and work (J)', 0); kg.forEach(q => q.size(5)); let S = {};
      return { chart: ch, dur: () => 5, draw(t, P) { const u = K.clamp(t / 4.4, 0, 1), d = P.d * u, a = P.n * cv(P.k) * d, b = P.n * cp(P.k) * d, w = P.n * C.R * d; o.forEach((c, i) => { c.put({ h: 1.2 * (i ? (300 + d) / 300 : 1), u: .3 + d / 300, n: P.n * 13, s: t * Math.sqrt((300 + d) / 300) * .8, rodLen: 0 }); kg[i].position.set(X[i], c.top + kg[i].h, 0); fl[i].set(u < 1 ? (i ? .75 : .5) : 0, t); st[i].put(u < 1 ? (i ? cp : cv)(P.k) * 1.3 : 0, t, [X[i] - 1.25, 1.3, .3], [X[i] - .8, 1.3, .3], .5); }); pin.forEach(p => { p.position.y = o[0].top + .06; }); S = { a, b, w, y: o[1].top }; ch.draw([['locked', a, '#ffd24a'], ['free', b, '#ff8a3a'], ['difference', b - a, '#3ee08a']], P.n * 200 * cp(2) * .75); },
        read: (t, P) => [{ a: F(S.a, 0) + ' J', b: F(S.b, 0) + ' J', c: F(S.b - S.a, 0) + ' J', w: F(S.w, 0) + ' J' }, t < 4.4 ? 'motion' : 'rest', `Difference: ${F(P.n * C.R * P.d, 0)} J`, `nRΔT = ${P.n} × 8.314 × ${P.d} = ${F(P.n * C.R * P.d, 0)} J, for every gas.`],
        labels: [C.label('locked', () => [X[0], .95, .85], 'amber', 2, -16), C.label('free', () => [X[1], .95, .85], 'cyan', 2, -16), C.label(() => S.w > 5 ? 'lifted' : '', () => [X[1] + .5, S.y + .1, .2], 'cyan', 2, 14)] };
    }
  });

  const SO = [['Aluminium', 900, 26.98, 0xd5dde6], ['Copper', 386.4, 63.55, 0xc77a45], ['Silver', 236.1, 107.9, 0xe8edf2], ['Lead', 127.7, 207.2, 0x5f6874], ['Carbon', 506.5, 12.01, 0x2b3240]], mol = k => SO[k][1] * SO[k][2] / 1e3;
  C.activity({
    nav: 'Count the atoms', title: 'Why 3R for solids?', env: 'workshop', cam: { w: 7, h: 4.6, target: [.1, 1.85, 0], dir: [.25, .22, 1] },
    explain: 'For each kilogram metals need very different heat. But take one mole of each, the same number of atoms: now all need nearly the same, about 25 J for one kelvin. Each atom swings like a mass on springs and takes its share.',
    params: [choice('k', 'Solid', SO.map((s, i) => [i, s[0]]), 1), range('Q', 'Heat for 1 mol', 200, 2000, 200, 1000, 'J')],
    reads: { s: 'For 1 kg', m: 'Molar mass', c: 'For 1 mol', d: 'Rise in temperature' },
    steps: ['Compare the values for 1 kg.', 'Compare the values for 1 mol.', 'Which solid does not fit?'],
    remember: ['Molar heat capacity of most solids ≈ 3R = 24.9 J/(mol K).', 'Each atom swings in 3 directions with kinetic and potential energy: 3 kT.', 'Carbon needs higher temperatures: its stiff bonds are not yet fully excited.', 'At low temperature all solids fall below 3R.'],
    note: 'Values at room temperature. The swinging is drawn much too large. Atoms are shown at equal distance.',
    auto: [[{ k: 0, Q: 1000 }, 'Aluminium: 24.3 J/(mol K).'], [{ k: 3, Q: 1000 }, 'Lead: 26.5, almost the same.'], [{ k: 4, Q: 1000 }, 'Carbon: only 6.1, the exception.']],
    make(root) {
      C.bench(root, 5.6, .6, 2.2); const N = 3, d = .62, P0 = [], at = SO.map(s => M.metal(s[3], .45)), sp = new T.MeshStandardMaterial({ color: 0x8fa3bd, roughness: .5 }), X = -.7; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let l = 0; l < N; l++) P0.push([X + (i - 1) * d, 1 + j * d, (l - 1) * d]); const b = P0.map(() => add(root, new T.SphereGeometry(.17, 24, 18), at[0])), ln = []; P0.forEach((p, a) => P0.forEach((q, c) => { if (c > a && Math.abs(Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) - d) < .01) ln.push([a, c, C.stick(root, sp, .028)]); })); const th = C.thermo(root, 1.35, .6, .1, 2.3, 300, 660, 60, 'K'), ch = C.barsS('Molar heat capacity, 3R = 24.9 J/(mol K)', 1); let S = {};
      return { chart: ch, dur: () => 7, draw(t, P) { const u = K.clamp(t / 6, 0, 1), e = P.Q / mol(P.k) * u, A = .012 + .055 * Math.sqrt(Math.min(e, 340) / 340); b.forEach((m, i) => { m.material = at[P.k]; m.position.set(...P0[i].map((v, j) => v + A * Math.sin(t * (9 + 3 * C.rnd(i, 3 + j)) + 6.3 * C.rnd(i, 9 + j * 2)))); }); ln.forEach(([a, c, s]) => s.to(b[a].position.toArray(), b[c].position.toArray())); th.set(300 + e); S = { e, y: th.top(300 + e) }; ch.draw(SO.map((s, i) => [s[0], mol(i), i === P.k ? '#ffd24a' : '#40639a']), 30); },
        read: (t, P) => [{ s: F(SO[P.k][1], 0) + ' J/(kg K)', m: F(SO[P.k][2], 1) + ' g', c: F(mol(P.k), 1) + ' J/(mol K)', d: F(S.e, 0) + ' K' }, t < 6 ? 'motion' : 'rest', P.k === 4 ? 'Carbon does not fit' : 'Close to 3R', `${F(SO[P.k][1], 1)} × ${F(SO[P.k][2] / 1e3, 4)} kg = ${F(mol(P.k), 1)} J/(mol K), 3R = 24.9.`],
        labels: [C.label(() => F(300 + S.e, 0) + ' K', () => S.y, 'amber', 3, 0)] };
    }
  });
  C.missions(lock, [
    ['Give 1000 J to nitrogen at constant volume.', P => P.l === 1 && P.k === 1 && P.Q === 1000, { l: 1, k: 1, Q: 1000 }],
    ['Let helium do 400 J of work.', P => P.l === 0 && P.k === 0 && near(P.Q * C.R / cp(0), 400, 1), { l: 0, k: 0, Q: 1000 }],
    ['Find the greatest rise in temperature.', P => P.l === 1 && P.k === 0 && P.Q === 2000, { l: 1, k: 0, Q: 2000 }],
    ['Find the smallest rise in temperature.', P => P.l === 0 && P.k === 2 && P.Q === 200, { l: 0, k: 2, Q: 200 }],
    ['Nitrogen, free piston: raise U by exactly 1000 J.', P => P.l === 0 && P.k === 1 && P.Q === 1400, { l: 0, k: 1, Q: 1400 }]
  ], { defs: { l: 1, k: 2, Q: 600 } });
})();
