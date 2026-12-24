/* Unit 8: Second law of thermodynamics */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, lim = P => 1 - P.c / P.h, near = (a, b, e = 1e-6) => Math.abs(a - b) < e, eng = {
    nav: 'Perfect engine?', title: 'You cannot use all the heat', env: 'lab', cam: { w: 7, h: 4.8, target: [.4, 2, 0], dir: [.1, .14, 1] },
    explain: 'An engine takes heat from a hot store and does work. The first law would allow it to turn all the heat into work. The second law forbids it: some heat must always go to a cold store. Set the efficiency you wish and see if nature agrees.',
    params: [range('h', 'Hot store', 400, 1000, 50, 600, 'K'), range('c', 'Cold store', 250, 400, 50, 300, 'K'), range('e', 'Efficiency you wish', 5, 100, 5, 30, '%')],
    reads: { w: 'Work from 1000 J', q: 'Heat to the cold store', l: 'Highest possible efficiency', s: 'Entropy change' },
    steps: ['Wish for 100%.', 'Find the limit for 600 K and 300 K.', 'How can the limit be raised?'],
    remember: ['Kelvin–Planck: no engine can turn all the heat of one store into work in a cycle.', 'Efficiency η = W/Q₁ = 1 − Q₂/Q₁.', 'Highest value: 1 − T₂/T₁.', 'In real processes the entropy of the whole world grows.'],
    note: 'Each dot stands for 25 J, with 1000 J taken from the hot store. If the wish is impossible, the wheel stands still.',
    auto: [[{ h: 600, c: 300, e: 30 }, '30%: possible.'], [{ h: 600, c: 300, e: 50 }, '50%: exactly the limit.'], [{ h: 600, c: 300, e: 100 }, '100%: nature says no.'], [{ h: 1000, c: 250, e: 70 }, 'Hotter and colder stores: 70% is possible.']],
    make(root) {
      const m = C.mach(root), lamp = add(root, new T.SphereGeometry(.24, 28, 20), new T.MeshStandardMaterial({ color: 0x555040, emissive: 0xffd24a, emissiveIntensity: 0, roughness: .3 }), [1.75, 1.95, 0]), sg = C.board(root, 1.7, .8, { legs: 1 }), ch = C.barsS('Energy (J)', 0); add(root, K.cyl(.12, .15, .25, 20), M.metal(), [1.75, 1.63, 0]); add(root, K.rbox(.5, 1.5, .5, .05), M.satin(0x566274), [1.75, .75, 0]); sg.position.set(2.2, 3.1, -.2); let S = {};
      return { chart: ch, dur: () => 7, draw(t, P) { const e = P.e / 100, ok = e <= lim(P) + 1e-9, W = 1000 * e; m.draw(t, ok ? 40 : 0, ok ? 40 * e : 0, ok ? 40 * (1 - e) : 0); C.heatc(.6 + (P.h - 400) / 1500, m.hot.material.color); C.heatc((P.c - 250) / 700, m.cold.material.color); lamp.material.emissiveIntensity = ok ? .3 + e * 1.3 : 0; const ds = -1000 / P.h + (1000 - W) / P.c; S = { ok, W, ds }; sg.set(ok ? [[near(e, lim(P), .001) ? 'THE LIMIT' : 'POSSIBLE', .3, '#3ee08a'], [P.e + '%', .24, '#ffd24a']] : [['IMPOSSIBLE', .3, '#ff6b5c'], [P.e + '%', .24, '#ffd24a']]); ch.draw([['heat in', 1000, '#ff5a3a'], ['work', W, '#3ee08a'], ['heat out', 1000 - W, '#4aa8ff']], 1000); },
        read: (t, P) => [{ w: S.ok ? F(S.W, 0) + ' J' : 'not possible', q: S.ok ? F(1000 - S.W, 0) + ' J' : 'would be ' + F(1000 - S.W, 0) + ' J', l: F(lim(P) * 100, 1) + '%', s: num(S.ds, 2) + ' J/K' }, S.ok ? 'motion' : 'rest', P.e === 100 ? 'No engine works with one store only' : S.ok ? 'This engine is possible' : 'The second law forbids it', `1 − ${P.c}/${P.h} = ${F(lim(P) * 100, 1)}%. ${S.ds < -1e-9 ? 'The entropy would fall: never by itself.' : 'The entropy does not fall.'}`],
        labels: [C.label(() => 'hot store', () => [m.X, m.hy, .7], 'amber', 3, 0), C.label(() => 'cold store', () => [m.X, m.cy, .7], 'cyan', 3, 0), C.label(() => S.ok ? 'work' : '', () => [.5, 2.15, .2], undefined, 2, 14)] };
    }
  };
  C.activity(eng);

  const wm = P => P.q * (P.r - P.i) / (P.i + 273);
  C.activity({
    nav: 'Refrigerator', title: 'Heat uphill costs work', env: 'studio', cam: { w: 7, h: 4.8, target: [.3, 1.95, 0], dir: [.12, .14, 1] },
    explain: 'Heat flows from hot to cold by itself. A refrigerator makes it go the other way, but only if somebody works. The heat from inside and the work come out at the back. That is why the kitchen gets warmer.',
    params: [range('i', 'Temperature inside', -20, 10, 5, 5, '°C'), range('r', 'Temperature of the kitchen', 20, 45, 5, 30, '°C'), range('q', 'Heat to pump out', 200, 1000, 200, 1000, 'J'), range('w', 'Work you supply', 0, 400, 20, 200, 'J')],
    reads: { m: 'Least possible work', h: 'Heat into the kitchen', a: 'Coefficient α = Q₂/W', s: 'Result' },
    steps: ['Supply no work.', 'Find the least work for 5 °C inside and 30 °C outside.', 'Why does a freezer need more work?'],
    remember: ['Clausius: heat cannot pass from a cold to a hot body as the only result.', 'α = Q₂/W, highest value T₂/(T₁ − T₂).', 'Heat given off: Q₁ = Q₂ + W.', 'An open refrigerator warms the kitchen.'],
    note: 'Each dot stands for 25 J. Real refrigerators need two to four times the least possible work.',
    auto: [[{ i: 5, r: 30, q: 1000, w: 200 }, '200 J of work: it runs.'], [{ i: 5, r: 30, q: 1000, w: 0 }, 'Without work: never.'], [{ i: 5, r: 30, q: 1000, w: 80 }, '80 J: below the limit of 90 J.'], [{ i: -20, r: 45, q: 1000, w: 280 }, 'Freezer in summer: at least 257 J are needed.']],
    make(root) {
      const bo = new T.MeshStandardMaterial({ color: 0xe8eef4, roughness: .4 }), X = -1.1, st = [[50, 0x4aa8ff], [30, 0x3ee08a], [70, 0xff5a3a]].map(q => C.stream(root, q[0], q[1], .05)), ins = C.warm(.6), sg = C.board(root, 1.6, .8, { legs: 0 }), ch = C.barsS('Energy (J)', 0); for (const [w, h, d, x, y, z] of [[1.9, .12, 1.3, X, 3.1, 0], [1.9, .5, 1.3, X, .35, 0], [.12, 2.5, 1.3, X - .9, 1.85, 0], [.12, 2.5, 1.3, X + .9, 1.85, 0]]) add(root, K.rbox(w, h, d, .04), bo, [x, y, z]); add(root, K.box(1.7, 2.45, .06), ins, [X, 1.85, -.55]); for (const y of [1.3, 2.1]) add(root, K.box(1.68, .03, 1), C.TUBE(), [X, y, 0]); [[-.45, 1.5, 0xd9483b], [0, 1.47, 0x3fae5a], [.45, 1.5, 0xe0a92e], [-.3, 2.3, 0xf4f1ea], [.35, 2.28, 0x8a5bd6]].forEach(([x, y, c], i) => add(root, i % 2 ? new T.SphereGeometry(.15, 24, 16) : K.cyl(.13, .13, .38, 24), M.satin(c), [X + x, y, .1])); const pu = add(root, K.cyl(.28, .28, .55, 32), M.dark(), [.55, .4, 0], [0, 0, Math.PI / 2]); add(root, K.rbox(.8, .12, .6, .03), M.metal(), [.55, .07, 0]); const cu = M.satin(0xc7522c); for (let i = 0; i < 8; i++) add(root, K.cyl(.03, .03, 1, 10), cu, [-.02, 1.05 + i * .25, 0], [Math.PI / 2, 0, 0]); for (const z of [-.5, .5]) C.stick(root, cu, .035).to([-.02, 1.05, z], [-.02, 2.8, z]); C.stick(root, cu, .035).to([-.02, 1.05, 0], [.45, .6, 0]); sg.position.set(2.1, 3, -.2); let S = {};
      return { chart: ch, dur: () => 7, draw(t, P) { const L = wm(P), ok = P.w >= L - 1e-9; C.heatc((P.i + 20) / 90, ins.color); st[0].put(ok ? P.q / 25 : 0, t, [X, 1.9, .3], [-.1, 1.9, .3], 1.1); st[1].put(ok ? P.w / 25 : 0, t, [2.3, .4, .1], [.85, .4, .1], .25); st[2].put(ok ? (P.q + P.w) / 25 : 0, t, [.1, 1.9, .2], [1.9, 1.9, .2], 1.2); pu.position.y = .4 + (ok ? .012 * Math.sin(t * 40) : 0); S = { ok, L, i: P.i }; sg.set([[ok ? 'IT RUNS' : 'IMPOSSIBLE', .3, ok ? '#3ee08a' : '#ff6b5c'], ['work ' + P.w + ' J', .22, '#ffd24a']]); ch.draw([['from inside', ok ? P.q : 0, '#4aa8ff'], ['work', ok ? P.w : 0, '#3ee08a'], ['to the kitchen', ok ? P.q + P.w : 0, '#ff5a3a']], 1400); },
        read: (t, P) => [{ m: F(S.L, 0) + ' J', h: S.ok ? F(P.q + P.w, 0) + ' J' : '0', a: S.ok ? F(P.q / P.w, 1) : '–', s: S.ok ? 'cooling' : 'no cooling' }, S.ok ? 'motion' : 'rest', S.ok ? 'Heat goes from cold to hot' : P.w ? 'Too little work' : 'By itself it never happens', `Least work = ${P.q} × ${P.r - P.i} ÷ ${P.i + 273} = ${F(S.L, 0)} J.`],
        labels: [C.label(() => num(S.i, 0) + ' °C inside', () => [X, 2.9, .65], 'cyan', 3, 0), C.label(() => S.ok ? 'heat' : '', () => [1.2, 1.15, .2], 'amber', 2, 0), C.label(() => S.ok ? 'work' : '', () => [1.6, .55, .1], undefined, 2, 10)] };
    }
  });

  const NN = [1, 2, 4, 10, 50, 100];
  C.activity({
    nav: 'One-way street', title: 'Why gas never goes back', env: 'workshop', cam: { w: 7.6, h: 4.4, target: [0, 1.7, 0], dir: [.08, .14, 1] },
    explain: 'All molecules start on the left. Then the wall goes up and they spread. Could they all return to the left by chance? With two molecules you see it often. With a hundred you would wait longer than the age of the universe.',
    params: [choice('n', 'Molecules', NN.map(n => [n, '' + n]), 10)],
    reads: { l: 'On the left now', r: 'On the right now', p: 'Chance: all on the left', w: 'Average waiting time' },
    steps: ['Start with 1, then 2 molecules.', 'Go up to 100.', 'A litre of air has 10²² molecules. What does that mean?'],
    remember: ['The mechanical laws would allow the way back.', 'It is not forbidden for each molecule, only hopelessly unlikely for all.', 'Chance for N molecules: (½)^N.', 'Nature moves to the state with the most possibilities: entropy grows.'],
    note: 'Waiting time if a new arrangement appears every microsecond. The paths are drawn, not a real measurement.',
    auto: [[{ n: 2 }, '2 molecules: 1 chance in 4.'], [{ n: 10 }, '10 molecules: 1 chance in 1024.'], [{ n: 100 }, '100 molecules: practically never.']],
    make(root) {
      C.bench(root, 6.8, .7, 1.8); const g = C.gas(root, 100, 0xffb03a, .075), w = add(root, K.box(.08, 1.7, 1.36), M.satin(0xd9302b)), ch = C.graph('Part of the molecules on the left'), H = []; add(root, K.box(6, 1.7, 1.4), C.TUBE(), [0, 1.58, 0]).castShadow = false; let S = {};
      const cnt = (n, t) => { let l = 0; const o = K.smooth((t - 1.6) / 1.2); g.put(n, [-3, .0 + 3 * o, .74, 2.42, -.66, .66], t * 1.1); for (let i = 0; i < n; i++) if (g.instanceMatrix.array[i * 16 + 12] < 0) l++; return l; };
      return { chart: ch, dur: () => 10, draw(t, P) { const pt = Array.from({ length: 101 }, (_, i) => cnt(P.n, i / 10) / P.n), l = cnt(P.n, t); w.position.set(0, 1.58 + 1.75 * K.smooth((t - 1.2) / .6), 0); S = { l, r: P.n - l }; ch.draw({ x0: 0, x1: 10, y0: 0, y1: 100, nx: 5, ny: 4, xl: 'time', yl: 'left (%)', lines: [[() => 50, '#5ab0ff', 'half', [6, 8]], [x => { const q = K.clamp(x * 10, 0, 99.99), i = Math.floor(q); return (pt[i] + (pt[i + 1] - pt[i]) * (q - i)) * 100; }, '#ffd24a', 'counted']], dots: [[t, l / P.n * 100, '#ffffff']] }); },
        read: (t, P) => { const c = 2 ** P.n, s = c * 1e-6, y = s / 3.156e7; return [{ l: S.l, r: S.r, p: '1 in ' + (c < 1e6 ? F(c, 0) : C.sci(c, 1)), w: s < 1 ? F(s * 1e6, 0) + ' µs' : y < 1 ? F(s, 0) + ' s' : F(y, 0).length < 7 ? F(y, 0) + ' years' : C.sci(y, 1) + ' years' }, 'motion', P.n <= 4 ? 'The way back is easy to see' : P.n <= 10 ? 'Rare, but possible' : P.n === 50 ? 'You would wait for decades' : 'Never in the age of the universe', `(½)^${P.n} = 1/${c < 1e6 ? F(c, 0) : C.sci(c, 1)}. The universe is about 1.4 × 10¹⁰ years old.`]; },
        labels: [C.label(() => S.l + ' left', () => [-1.5, 2.45, .7], 'amber', 3, 16), C.label(() => S.r + ' right', () => [1.5, 2.45, .7], 'cyan', 3, 16)] };
    }
  });
  C.missions(eng, [
    ['Reach the limit with 600 K and 300 K.', P => P.h === 600 && P.c === 300 && P.e === 50, { h: 600, c: 300, e: 50 }],
    ['Build an engine that wastes only 250 J of 1000 J.', P => P.e === 75 && lim(P) >= .75 - 1e-9, { h: 1000, c: 250, e: 75 }],
    ['Show the engine that Kelvin and Planck forbid.', P => P.e === 100, { e: 100 }],
    ['Use stores of 500 K and 400 K as well as possible.', P => P.h === 500 && P.c === 400 && P.e === 20, { h: 500, c: 400, e: 20 }],
    ['Find stores between which no engine can run at all.', P => P.h === P.c, { h: 400, c: 400 }]
  ], { defs: { h: 700, c: 350, e: 25 } });
})();
