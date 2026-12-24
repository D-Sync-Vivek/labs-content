/* Unit 3: Ideal gas equation and absolute temperature */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, R = 8.314, near = (a, b, e = 1e-6) => Math.abs(a - b) < e, pr = P => P.n * R * P.T / P.V;
  const box = {
    nav: 'Gas in a cylinder', title: 'Three controls, one pressure', env: 'lab', cam: { w: 7.6, h: 5.7, target: [.4, 2.35, 0], dir: [.1, .12, 1] },
    explain: 'A gas is locked in a cylinder. You choose its volume, its temperature and its amount. The molecules hit the walls, and that is the pressure. Find out how each control changes it.',
    params: [range('V', 'Volume', 10, 50, 5, 25, 'L'), range('T', 'Temperature', 100, 600, 50, 300, 'K'), range('n', 'Amount of gas', .5, 2, .5, 1, 'mol', 1)],
    reads: { p: 'Pressure', c: 'Temperature', k: 'PV/T', a: 'Compared with the air' },
    steps: ['Halve the volume at the same temperature.', 'Double the absolute temperature at the same volume.', 'Change everything and watch PV/T.'],
    remember: ['Ideal gas equation: PV = μRT, R = 8.31 J/(mol K).', 'T must be in kelvin.', 'Same amount of gas: PV/T stays constant.', 'Real gases follow it well when they are thin and not too cold.'],
    note: 'Dots stand for molecules. Their speed grows with the square root of T.',
    auto: [[{ V: 25, T: 300, n: 1 }, 'Start: about 100 kPa.'], [{ V: 50, T: 300, n: 1 }, 'Twice the volume: half the pressure.'], [{ V: 25, T: 600, n: 1 }, 'Twice the kelvins: twice the pressure.'], [{ V: 25, T: 300, n: 2 }, 'Twice the gas: twice the pressure.']],
    make(root) {
      const Y = .45, rr = .95, k = .062, g = C.gas(root, 80, 0x5ab0ff, .06), pi = add(root, K.cyl(rr * .97, rr * .97, .16, 48), M.satin(0x9fb0c2)), ro = C.stick(root, M.metal(), .07), dl = C.dial(root, .72, 1000, 250, 'kPa'), f = C.vec3(root, 0x3ee08a, .07).over(); C.pipeV(root, rr, 3.4, 0, Y); add(root, K.cyl(1.15, 1.25, .45, 48), M.satin(0x566274), [0, .225, 0]); dl.position.set(2.7, 1.9, 0); add(root, K.cyl(.05, .05, 1.2, 14), M.metal(), [2.7, .6, -.1]); add(root, K.cyl(.4, .45, .08, 32), M.dark(), [2.7, .04, -.1]); C.stick(root, M.metal(), .04).to([.9, .62, 0], [2.7, .62, -.1]); let S = {};
      return { dur: () => 8, draw(t, P) { const y = Y + P.V * k, s = Math.sqrt(2) * rr / 2 * 1.15; g.put(P.n * 40, [-s, s, Y, y, -s, s], t * Math.sqrt(P.T / 300) * .9); C.heatc((P.T - 100) / 500, g.material.color); pi.position.y = y + .08; ro.to([0, y + .1, 0], [0, y + 1.1, 0]); const p = pr(P); dl.set(p); f.to([.45, y + .2 + .12 + Math.sqrt(p) * .028, 0], [.45, y + .2, 0]); S = { p, y }; },
        read: (t, P) => [{ p: F(S.p, 0) + ' kPa', c: num(P.T - 273.15, 0) + ' °C', k: F(S.p * P.V / P.T, 2) + ' J/K', a: F(S.p / 101.3, 2) + ' atm' }, 'motion', `Pressure ${F(S.p, 0)} kPa`, `μRT/V = ${F(P.n, 1)} × 8.31 × ${P.T} ÷ ${F(P.V / 1e3, 3)} m³ = ${F(S.p, 0)} 000 Pa.`],
        labels: [C.label('force that holds the piston', () => [.45, S.y + .45, 0], 'cyan', 2, 30), C.label(() => 'gas', () => [0, (Y + S.y) / 2, .9], 'amber', 1, 0)] };
    }
  };
  C.activity(box);

  C.activity({
    nav: 'Pressure and cold', title: 'All lines point to −273 °C', env: 'studio', cam: { w: 7.4, h: 4.6, target: [.2, 1.9, 0], dir: [.1, .14, 1] },
    explain: 'A closed flask keeps its volume. Cool it and the pressure falls evenly. Take more or less gas: the lines are different, but all of them meet the axis at the same temperature. There is no colder state.',
    params: [range('c', 'Temperature of the bath', -200, 200, 20, 20, '°C'), choice('p', 'Pressure at 0 °C', [[40, '40 kPa'], [80, '80 kPa'], [120, '120 kPa']], 80)],
    reads: { p: 'Pressure now', k: 'Absolute temperature', z: 'The line meets zero at', s: 'Change for each degree' },
    steps: ['Note the pressure at 0 °C and at 100 °C.', 'Change the amount of gas. Where does the new line end?', 'Why can we not reach this end with a real gas?'],
    remember: ['Constant volume: P ∝ T (in kelvin).', 'All thin gases point to −273.15 °C = 0 K: absolute zero.', 'The Kelvin scale starts there; it has no negative values.', 'Real gases turn liquid before; the line is extended by calculation.'],
    note: 'Constant volume gas thermometer with a thin gas. Bath and flask are a model for the whole range.',
    auto: [[{ c: 0, p: 80 }, '0 °C: 80 kPa.'], [{ c: 100, p: 80 }, '100 °C: 109 kPa.'], [{ c: -200, p: 80 }, '−200 °C: only 21 kPa.'], [{ c: -200, p: 120 }, 'More gas: another line, the same end.']],
    make(root) {
      C.bench(root, 6.4, .6, 1.9); const X = -1.3, dl = C.dial(root, .85, 250, 50, 'kPa'), mt = C.warm(.4); mt.transparent = true; mt.opacity = .45; mt.depthWrite = false; C.tank(root, 2.6, 1.9, 1.6, X, .6); const li = C.pool(root, mt), g = C.gas(root, 60, 0xffffff, .045), ch = C.graph('Pressure against temperature'); add(root, new T.SphereGeometry(.68, 40, 28), C.TUBE(), [X, 1.55, 0]).castShadow = false; const tb = C.stick(root, M.metal(), .05), t2 = C.stick(root, M.metal(), .05), t3 = C.stick(root, M.metal(), .05); tb.to([X, 2.2, 0], [X, 3.2, 0]); t2.to([X, 3.2, 0], [1.7, 3.2, 0]); t3.to([1.7, 3.2, 0], [1.7, 2.5, -.05]); dl.position.set(1.7, 1.75, 0); add(root, K.cyl(.05, .05, .6, 12), M.metal(), [1.7, .75, -.1]); let S = {};
      return { chart: ch, dur: () => 5, draw(t, P) { const c = 20 + (P.c - 20) * K.smooth(t / 3), p = P.p * (c + 273.15) / 273.15; li.put(X - 1.27, X + 1.27, .7, 2.35, 1.54); C.heatc((c + 200) / 400, mt.color); g.put(P.p / 2, [X - .42, X + .42, 1.13, 1.97, -.42, .42], t * Math.sqrt((c + 273) / 293) * .8); dl.set(p); S = { c, p }; ch.draw({ x0: -300, x1: 200, y0: 0, y1: 250, nx: 5, ny: 5, xl: 'temperature (°C)', yl: 'pressure (kPa)', lines: [40, 80, 120].map((q, i) => [x => q * (x + 273.15) / 273.15, ['#5ab0ff', '#ffd24a', '#ff9a6b'][i], q + ' kPa', q === P.p ? undefined : [6, 8], -273.15, 200]), dots: [[-273.15, 0, '#ff5a4a'], [c, p, '#ffffff']] }); },
        read: (t, P) => [{ p: F(S.p, 1) + ' kPa', k: F(S.c + 273.15, 1) + ' K', z: '−273.15 °C', s: F(P.p / 273.15, 3) + ' kPa' }, 'rest', `${F(P.p * (P.c + 273.15) / 273.15, 0)} kPa at ${num(P.c, 0)} °C`, `P = ${P.p} × ${F(P.c + 273.15, 0)} ÷ 273 = ${F(P.p * (P.c + 273.15) / 273.15, 1)} kPa.`],
        labels: [C.label(() => num(S.c, 0) + ' °C', () => [X - .9, 1.1, .8], 'amber', 3, 0), C.label('gas, fixed volume', () => [X, 2.15, .3], 'cyan', 2, 18)] };
    }
  });

  C.activity({
    nav: 'Free piston', title: 'Same pressure, growing volume', env: 'workshop', cam: { w: 7.4, h: 4.8, target: [.3, 1.95, 0], dir: [.1, .14, 1] },
    explain: 'Now the piston can move. A weight on it keeps the pressure constant. Warm gas needs more room, so the piston rises. Volume and absolute temperature grow together.',
    params: [range('T', 'Temperature', 100, 600, 50, 300, 'K'), choice('p', 'Pressure kept at', [[50, '50 kPa'], [100, '100 kPa'], [200, '200 kPa']], 100)],
    reads: { v: 'Volume', c: 'Temperature', r: 'V/T', d: 'Density compared with 300 K' },
    steps: ['Go from 300 K to 600 K.', 'Is it also double from 30 °C to 60 °C? Calculate.', 'Why does a hot air balloon rise?'],
    remember: ['Constant pressure: V ∝ T (Charles\' law).', 'Constant temperature: P ∝ 1/V (Boyle\'s law).', 'Both are parts of PV = μRT.', 'Always change °C into kelvin first.'],
    note: 'One mole of gas. The weight stands for the outside pressure together with the piston.',
    auto: [[{ T: 300, p: 100 }, '300 K: 25 L.'], [{ T: 600, p: 100 }, '600 K: 50 L.'], [{ T: 100, p: 100 }, '100 K: 8 L.'], [{ T: 300, p: 200 }, 'Twice the pressure: half the volume.']],
    make(root) {
      const Y = .98, rr = .85, k = .025, g = C.gas(root, 40, 0x5ab0ff, .055), pi = add(root, K.cyl(rr * .97, rr * .97, .12, 48), M.satin(0x9fb0c2)), kg = C.kg(root, 0xd9483b), fl = C.burner(root, 0), ch = C.graph('Volume against temperature'), bd = C.board(root, 1.7, 1, { legs: 1.3 }); C.stand(root, 0, .95, 1.8); C.pipeV(root, rr, 3.3, 0, Y); bd.position.set(2.6, 2, 0); let S = {};
      return { chart: ch, dur: () => 5, draw(t, P) { const T0 = 300 + (P.T - 300) * K.smooth(t / 3), v = R * T0 / P.p, y = Y + v * k, s = rr * .8; g.put(40, [-s, s, Y, y, -s, s], t * Math.sqrt(T0 / 300) * .9); C.heatc((T0 - 100) / 500, g.material.color); pi.position.y = y + .06; kg.size(P.p / 12); kg.position.set(0, y + .12 + kg.h, 0); fl.set(P.T > 300 && t < 3 ? 1 : 0, t); S = { v, T0, y }; bd.set([[F(v, 1) + ' L', .34, '#ffd24a'], [F(T0, 0) + ' K', .22, '#9db0ce']]); ch.draw({ x0: 0, x1: 600, y0: 0, y1: 100, nx: 6, ny: 4, xl: 'temperature (K)', yl: 'volume (L)', lines: [50, 100, 200].map((q, i) => [x => R * x / q, ['#5ab0ff', '#ffd24a', '#ff9a6b'][i], q + ' kPa', q === P.p ? undefined : [6, 8]]), dots: [[T0, v, '#ffffff']] }); },
        read: (t, P) => [{ v: F(S.v, 1) + ' L', c: num(S.T0 - 273.15, 0) + ' °C', r: F(S.v / S.T0, 4) + ' L/K', d: F(300 / S.T0, 2) }, 'rest', `Volume ${F(R * P.T / P.p, 1)} L`, `μRT/P = 1 × 8.31 × ${P.T} ÷ ${P.p} kPa = ${F(R * P.T / P.p, 1)} L.`],
        labels: [C.label(() => 'constant pressure', () => [0, S.y + .7, .3], 'amber', 2, 12)] };
    }
  });
  const p1 = P => pr(P);
  C.missions(box, [
    ['With 1 mol at 300 K, make about 100 kPa.', P => P.n === 1 && P.T === 300 && P.V === 25, { n: 1, T: 300, V: 25 }],
    ['With 1 mol at 300 K, make 2.5 times that pressure.', P => P.n === 1 && P.T === 300 && P.V === 10, { n: 1, T: 300, V: 10 }],
    ['With 2 mol in 50 L, make about 200 kPa.', P => P.n === 2 && P.V === 50 && P.T === 600, { n: 2, V: 50, T: 600 }],
    ['Find the greatest pressure.', P => P.n === 2 && P.V === 10 && P.T === 600, { n: 2, V: 10, T: 600 }],
    ['Find the smallest pressure.', P => P.n === .5 && P.V === 50 && P.T === 100, { n: .5, V: 50, T: 100 }]
  ], { defs: { V: 40, T: 450, n: 1.5 } });
})();
