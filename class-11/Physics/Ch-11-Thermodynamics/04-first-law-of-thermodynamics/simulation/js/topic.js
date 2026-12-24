/* Unit 4: First law of thermodynamics */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, acc = {
    nav: 'Energy account', title: 'What comes in, what goes out', env: 'lab', cam: { w: 7.2, h: 4.8, target: [.1, 1.95, 0], dir: [.1, .14, 1] },
    explain: 'Think of internal energy as money in an account. Heat Q is paid in. Work W done by the gas is paid out. What remains is the change of internal energy. Negative values mean: heat leaves, or somebody works on the gas.',
    params: [range('Q', 'Heat supplied to the gas, Q', -500, 500, 100, 500, 'J'), range('W', 'Work done by the gas, W', -500, 500, 100, 200, 'J')],
    reads: { u: 'Change of internal energy', d: 'Change of temperature', h: 'Heat', w: 'Work' },
    steps: ['Supply 500 J and let the gas do 200 J of work.', 'Keep the temperature constant while the gas works.', 'Warm the gas without any heat.'],
    remember: ['First law: ΔQ = ΔU + ΔW. It is the conservation of energy.', 'Q > 0: heat goes in. W > 0: the gas does work.', 'ΔU = Q − W, whatever the road.', 'If the gas expands without heat, it cools.'],
    note: '1 mol of a gas of single atoms, start 300 K. The movement of the piston only shows the work, its height is not to scale.',
    auto: [[{ Q: 500, W: 200 }, '500 J in, 200 J out: U grows by 300 J.'], [{ Q: 300, W: 300 }, 'All the heat becomes work: U stays the same.'], [{ Q: 0, W: 400 }, 'Work without heat: the gas cools.'], [{ Q: 0, W: -400 }, 'Work done on the gas: it gets warmer.']],
    make(root) {
      const X = -.6, o = C.gcyl(root, X, .98, .85, 2.9, 40), fl = C.burner(root, X), q = C.stream(root, 30, 0xff8a3a, .05), wa = C.vec3(root, 0x3ee08a, .08).over(), bd = C.board(root, 1.7, 1.25, { legs: 1.2 }), ch = C.barsS('Energy account (J)', 0); C.stand(root, X, .95, 1.8); bd.position.set(2.2, 1.95, 0); let S = {};
      return { chart: ch, dur: () => 5, draw(t, P) { const u = K.smooth(t / 4.4), Q = P.Q * u, W = P.W * u, U = Q - W, d = U / 12.47, go = t < 4.4; o.put({ h: 1.35 + W * .001, u: .45 + d / 180, n: 40, s: t * Math.sqrt((300 + d) / 300) * .8 }); fl.set(go && P.Q > 0 ? .4 + P.Q / 900 : 0, t); const n = go ? Math.abs(P.Q) / 25 : 0; P.Q >= 0 ? q.put(n, t, [X - 1.75, 1.35, 0], [X - .9, 1.35, 0], .5) : q.put(n, t, [X - .9, 1.35, 0], [X - 1.75, 1.35, 0], .5); const L = Math.abs(P.W) * .0016 + .1, y = o.top + .15; P.W > 0 ? wa.to([X + .45, y, 0], [X + .45, y + L, 0]) : wa.to([X + .45, y + L, 0], [X + .45, y, 0]); if (!P.W) wa.visible = false; S = { Q, W, U, d, y: y + L, n }; bd.set([['ΔU = Q − W', .24, '#9db0ce'], [num(U, 0) + ' J', .36, '#ffd24a'], [num(d, 0) + ' K', .22, '#ff9a6b']]); ch.draw([['Q in', Q, '#ff8a3a'], ['W out', W, '#3ee08a'], ['ΔU', U, '#ffd24a']], 1000); },
        read: (t, P) => [{ u: num(S.U, 0) + ' J', d: num(S.d, 1) + ' K', h: P.Q > 0 ? 'goes in' : P.Q < 0 ? 'goes out' : 'none', w: P.W > 0 ? 'done by the gas' : P.W < 0 ? 'done on the gas' : 'none' }, t < 4.4 ? 'motion' : 'rest', P.Q === P.W ? 'Internal energy stays the same' : P.Q > P.W ? 'The gas gets warmer' : 'The gas gets cooler', `ΔU = ${num(P.Q, 0)} − (${num(P.W, 0)}) = ${num(P.Q - P.W, 0)} J.`],
        labels: [C.label(() => S.n ? 'heat' : '', () => [X - 1.4, 1.65, 0], 'amber', 3, 10), C.label(() => S.W ? 'work' : '', () => [X + .5, S.y, 0], 'cyan', 3, 14)] };
    }
  };
  C.activity(acc);

  C.activity({
    nav: 'Water to steam', title: 'Where does latent heat go?', env: 'workshop', cam: { w: 6.8, h: 4.8, target: [.3, 1.95, 0], dir: [.1, .14, 1] },
    explain: 'One gram of water becomes 1671 cm³ of steam at 100 °C. It must push the air back, and that is work. But this takes only a small part of the latent heat. Most of it tears the molecules apart, so it goes into internal energy.',
    params: [range('m', 'Mass of water', 1, 5, 1, 1, 'g'), range('f', 'Part that has become steam', 0, 100, 10, 100, '%')],
    reads: { q: 'Heat supplied', w: 'Work against the air', u: 'Rise of internal energy', v: 'Volume' },
    steps: ['Evaporate 1 g completely.', 'Which part of the heat is work? Use percent.', 'Does the temperature change?'],
    remember: ['Q = m L = 2256 J for 1 g of water.', 'W = P (V₂ − V₁) = 1.013 × 10⁵ Pa × 1670 cm³ = 169 J.', 'ΔU = 2256 − 169 = 2087 J.', 'Internal energy can grow at constant temperature.'],
    note: 'At 1 atm and 100 °C. The water layer is drawn far too thick; the steam volume is to scale for the piston.',
    auto: [[{ m: 1, f: 100 }, '1 g: 2256 J in, 169 J of work.'], [{ m: 5, f: 100 }, '5 g: 11.3 kJ, 8.4 L of steam.'], [{ m: 5, f: 50 }, 'Half of it: half of everything.']],
    make(root) {
      const X = -.7, w = C.col(root, .85, C.liq(0x2f8fd8, .7)), o = C.gcyl(root, X, 1.0, .88, 3, 60), fl = C.burner(root, X), bd = C.board(root, 1.7, 1, { legs: 1.3 }), ch = C.barsS('Energy (J)', 0), ar = C.vec3(root, 0x3ee08a, .07).over(); C.stand(root, X, .97, 1.9); bd.position.set(2.05, 1.95, 0); let S = {};
      return { chart: ch, dur: () => 6, draw(t, P) { const x = P.f / 100 * K.clamp(t / 5.4, 0, 1), V = P.m * (1 + 1670 * x), Q = P.m * 2256 * x, W = 101.3e-3 * P.m * 1670 * x, y0 = P.m * .06 * (1 - x), h = .02 + V / 1e3 * .23; w.put(X, 1.01, 1.01 + y0); o.put({ h: h + y0, u: .8, n: P.m * 12 * x, s: t * .9, rodLen: 0 }); ar.to([X, o.top, 0], [X, o.top + .15 + W * .0007, 0]); if (!x) ar.visible = false; fl.set(P.f && t < 5.4 ? .9 : 0, t); S = { V, Q, W, x, y: o.top }; bd.set([[V < 1000 ? F(V, 0) + ' cm³' : F(V / 1e3, 2) + ' L', .32, '#ffd24a'], ['100 °C', .22, '#ff9a6b']]); ch.draw([['heat in', Q, '#ff8a3a'], ['work', W, '#3ee08a'], ['ΔU', Q - W, '#ffd24a']], 11300); },
        read: (t, P) => [{ q: F(S.Q, 0) + ' J', w: F(S.W, 0) + ' J', u: F(S.Q - S.W, 0) + ' J', v: F(S.V, 0) + ' cm³' }, t < 5.4 && P.f ? 'motion' : 'rest', P.f ? '92.5% stays in the steam' : 'Still water', `W = 0.1013 J/cm³ × ${F(S.V - P.m, 0)} cm³ = ${F(S.W, 0)} J; ΔU = ${F(S.Q, 0)} − ${F(S.W, 0)} J.`],
        labels: [C.label(() => S.x > 0 ? 'pushes the air back' : '', () => [X, S.y + .3 + S.W * .0007, 0], 'cyan', 2, 12), C.label(() => S.x < 1 ? 'water' : '', () => [X, 1.02, .9], undefined, 1, -14)] };
    }
  });

  const pump = P => { const T2 = P.s ? 300 : 300 * P.r ** .4, nR = 100 * .5 / 300, W = P.s ? nR * 300 * Math.log(P.r) : 2.5 * nR * (T2 - 300); return { T2, W, p: 100 * P.r * T2 / 300 }; };
  C.activity({
    nav: 'Bicycle pump', title: 'Why does it get hot?', env: 'park', cam: { w: 6.8, h: 4.6, target: [.2, 1.85, 0], dir: [.1, .14, 1] },
    explain: 'Close the nozzle and push the piston. You do work on the air. Push fast: the heat has no time to leave, so the internal energy and the temperature rise. Push very slowly: all the work leaves as heat.',
    params: [range('r', 'Compress to 1 part in', 1, 6, .5, 3, '', 1), choice('s', 'Push', [[0, 'Fast'], [1, 'Very slowly']], 0)],
    reads: { w: 'Work done on the air', q: 'Heat given off', u: 'Change of U', t: 'Temperature' },
    steps: ['Push fast to one third.', 'Repeat it very slowly.', 'Which needs more work?'],
    remember: ['Fast: Q ≈ 0, so ΔU = work done on the gas.', 'Slow in contact with the air: ΔU = 0, so all the work leaves as heat.', 'Hot air has a higher pressure, so a fast push needs more work.', 'In a diesel engine fast compression lights the fuel.'],
    note: 'Half a litre of air, 300 K, 100 kPa at the start. W counts the full work on the gas, part of it is done by the outside air.',
    auto: [[{ r: 3, s: 0 }, 'Fast: 466 K, 69 J.'], [{ r: 3, s: 1 }, 'Slowly: still 300 K, 55 J.'], [{ r: 6, s: 0 }, 'Fast to one sixth: 614 K.']],
    make(root) {
      const X = -.8, o = C.gcyl(root, X, .7, .45, 2.5, 36), hd = add(root, K.rbox(1.3, .14, .2, .06), M.dark()), st = C.stream(root, 30, 0xff8a3a, .04), s2 = C.stream(root, 30, 0xff8a3a, .04), th = C.thermo(root, 1.1, .5, .1, 2.4, 200, 700, 100, 'K').probe([X + .3, .85, .1], [[.55, .75, .3], [0, .8, .3]]), ar = C.vec3(root, 0x3ee08a, .07).over(); add(root, K.rbox(1.5, .7, 1, .06), M.satin(0x566274), [X, .33, 0]); add(root, K.rbox(1.2, .5, .7, .05), M.satin(0x566274), [1.1, .25, 0]); const ch = C.barsS('Energy (J)', 0); let S = {};
      return { chart: ch, dur: P => P.s ? 7 : 2.4, draw(t, P) { const u = K.smooth(t / (P.s ? 6.4 : .9)), r = 1 / (1 + (1 / P.r - 1) * u), q = pump({ ...P, r }); o.put({ h: 2 / r, u: (q.T2 - 200) / 450, n: 32, s: t * Math.sqrt(q.T2 / 300) * .7, rodLen: 1 }); hd.position.set(X, o.top + 1, 0); const L = .25 + .06 * q.p / 100; ar.to([X, o.top + 1.12 + L, 0], [X, o.top + 1.12, 0]); const n = P.s && t < 6.4 && P.r > 1 ? 16 : 0; st.put(n, t, [X + .5, .95, .2], [X + 1.2, .95, .2], .4); s2.put(n, t, [X - .5, .95, .2], [X - 1.2, .95, .2], .4); th.set(q.T2); S = { ...q, y: th.top(q.T2), n }; ch.draw([['work on air', q.W, '#3ee08a'], ['heat out', P.s ? q.W : 0, '#ff8a3a'], ['ΔU', P.s ? 0 : q.W, '#ffd24a']], 160); },
        read: (t, P) => { const e = pump(P); return [{ w: F(S.W, 0) + ' J', q: P.s ? F(S.W, 0) + ' J' : '0', u: P.s ? '0' : '+' + F(S.W, 0) + ' J', t: F(S.T2, 0) + ' K (' + F(S.T2 - 273, 0) + ' °C)' }, t < (P.s ? 6.4 : .9) ? 'motion' : 'rest', P.r === 1 ? 'Nothing is compressed yet' : P.s ? 'All the work leaves as heat' : `${F(e.T2 - 300, 0)} K hotter`, P.s ? `W = nRT ln ${P.r} = 50 × ${F(Math.log(P.r), 2)} = ${F(e.W, 0)} J.` : `T = 300 × ${P.r}^0.4 = ${F(e.T2, 0)} K; pressure ${F(e.p, 0)} kPa.`]; },
        labels: [C.label(() => F(S.T2, 0) + ' K', () => S.y, 'amber', 3, 0), C.label(() => S.n ? 'heat leaves' : '', () => [X - .9, 1.2, .2], undefined, 2, 14)] };
    }
  });
  C.missions(acc, [
    ['Raise U by exactly 300 J while the gas does 200 J of work.', P => P.Q === 500 && P.W === 200, { Q: 500, W: 200 }],
    ['Let the gas do 400 J of work at constant temperature.', P => P.Q === 400 && P.W === 400, { Q: 400, W: 400 }],
    ['Warm the gas although no heat goes in.', P => P.Q === 0 && P.W < 0, { Q: 0, W: -300 }],
    ['Cool the gas although heat goes in.', P => P.Q > 0 && P.W > P.Q, { Q: 100, W: 300 }],
    ['Find the greatest rise of U.', P => P.Q === 500 && P.W === -500, { Q: 500, W: -500 }]
  ], { defs: { Q: 200, W: 0 } });
})();
