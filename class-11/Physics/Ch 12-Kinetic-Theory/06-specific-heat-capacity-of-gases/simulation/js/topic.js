/* Unit 6: Specific heat capacity of gases */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, FG = [['Helium', 'He', 3, 12.5, 0xf0b43a], ['Nitrogen', 'N2', 5, 20.8, 0x5a8cf0], ['Methane', 'CH4', 6, 27.1, 0xe8edf2], ['Carbon dioxide', 'CO2', 5, 28.5, 0xff6f6f]], pc = i => FG[i][2] / 2 * C.R, near = (a, b, e = 1e-6) => Math.abs(a - b) < e;
  C.activity({
    nav: 'Same heat, four gases', title: 'Where the heat hides', env: 'lab', cam: { w: 8, h: 4.8, target: [0, 1.95, 0], dir: [.05, .16, 1] },
    explain: 'One mole of each gas gets the same heat, in closed vessels. Helium becomes hottest: its atoms can only fly. The others must share the heat with turning and swinging, and only flying shows on the thermometer. Count the ways, and you can predict Cv.',
    params: [range('Q', 'Heat for each gas', 200, 3000, 200, 1000, 'J'), choice('k', 'Look at', FG.map((g, i) => [i, g[0]]), 1)],
    reads: { p: 'Predicted Cv = f/2 · R', m: 'Measured Cv', d: 'Rise in temperature', f: 'Heat that goes into flying' },
    steps: ['Give 1000 J. Which gas is hottest?', 'For which gases does the prediction fit?', 'Why does carbon dioxide need more than predicted?'],
    remember: ['Cv = f/2 · R, Cp = Cv + R, γ = 1 + 2/f.', 'Single atoms: 3/2 R. Two atoms: 5/2 R. Bent molecules: 3 R.', 'Swinging adds more: then the measured value is larger.', 'All values are for 1 mol.'],
    note: 'Rounded values near 300 K, taken as constant. Start at 300 K. Swinging is not counted in the prediction.',
    auto: [[{ Q: 1000, k: 0 }, 'Helium: 80 K hotter, all heat in flying.'], [{ Q: 1000, k: 1 }, 'Nitrogen: 48 K, as predicted.'], [{ Q: 1000, k: 3 }, 'Carbon dioxide: only 35 K. It also swings.'], [{ Q: 3000, k: 0 }, '3000 J: helium reaches 540 K.']],
    make(root) {
      const X = [-2.7, -.9, .9, 2.7], fl = X.map(x => { C.stand(root, x, .95, 1.4); C.pipeV(root, .58, 1.7, x, .96); add(root, K.cyl(.6, .6, .07, 40), M.metal(0x9fb0c2, .4), [x, 2.68, 0]); add(root, K.cyl(.58, .58, .03, 40), C.TUBE(), [x, .97, 0]).castShadow = false; return C.burner(root, x); }), gs = X.map(() => C.gas(root, 30, 0xffffff, .055)), ml = FG.map((g, i) => { const m = C.mol(root, g[1], .55); m.position.set(X[i], 3.15, 0); return m; }), ch = C.barsS('Molar heat capacity Cv: predicted and measured', 1); let S = {};
      return { chart: ch, dur: () => 6, draw(t, P) { const u = K.clamp(t / 5.2, 0, 1), T0 = FG.map(g => 300 + P.Q * u / g[3]); gs.forEach((g, i) => { g.put(30, [X[i] - .42, X[i] + .42, .99, 2.64, -.42, .42], t * Math.sqrt(T0[i] / 300) * [1.9, .8, 1, .65][i]); C.heatc((T0[i] - 270) / 270, g.material.color); }); fl.forEach(f => f.set(u < 1 ? .75 : 0, t)); ml.forEach((m, i) => { m.rotation.y = i ? t * 1.2 : 0; }); S = { T0, x: X[P.k] }; ch.draw(FG.flatMap((g, i) => [[g[1].replace(/\d/, d => '₂₃₄'[d - 2]), pc(i), i === P.k ? '#5ab0ff' : '#31527f'], ['real', g[3], i === P.k ? '#ffd24a' : '#7d6a35']]), 32); },
        read: (t, P) => { const g = FG[P.k]; return [{ p: F(pc(P.k), 1) + ' J/(mol K)', m: F(g[3], 1) + ' J/(mol K)', d: F(S.T0[P.k] - 300, 0) + ' K', f: F(1.5 * C.R / g[3] * 100, 0) + '%' }, t < 5.2 ? 'motion' : 'rest', `${g[0]}: ${F(P.Q / g[3], 0)} K hotter`, `f = ${g[2]}: ${g[2]}/2 × 8.314 = ${F(pc(P.k), 1)}; measured ${F(g[3], 1)}. ${P.Q} J ÷ ${F(g[3], 1)} = ${F(P.Q / g[3], 0)} K.`]; },
        labels: X.map((x, i) => C.label(() => F(S.T0[i], 0) + ' K', () => [x, 1.8, .6], i % 2 ? 'cyan' : 'amber', 3, 0)).concat(FG.map((g, i) => C.label(g[0], () => [X[i], 3.4, 0], undefined, 2, 12))) };
    }
  });

  const fm = P => (3 * P.a + P.k * P.b) / (P.a + P.b), gm = P => 1 + 2 / fm(P), tot = P => (3 * P.a + P.k * P.b) / 2, mix = {
    nav: 'Mix two gases', title: 'The heat capacity of a mixture', env: 'studio', cam: { w: 7, h: 4.6, target: [0, 1.85, 0], dir: [.12, .18, 1] },
    explain: 'Mix a gas of single atoms with a gas of molecules. The heat capacities add up mole by mole. From the sum you get Cv and γ of the mixture. This is a favourite question in entrance examinations.',
    params: [range('a', 'Helium (f = 3)', 0, 5, 1, 1, 'mol'), range('b', 'Second gas', 1, 5, 1, 1, 'mol'), choice('k', 'Second gas is', [[5, 'Nitrogen (f = 5)'], [6, 'Water vapour (f = 6)']], 5)],
    reads: { c: 'Cv of the mixture', p: 'Cp of the mixture', g: 'γ = Cp/Cv', q: 'Heat for 10 K, closed box' },
    steps: ['Mix 1 mol with 1 mol.', 'Add more helium. In which direction does γ go?', 'Which mixture has γ = 1.5?'],
    remember: ['Cv = (μ₁ Cv₁ + μ₂ Cv₂) ÷ (μ₁ + μ₂).', 'Never take the mean of the γ values: average the heat capacities.', 'Cp = Cv + R holds for the mixture too.', 'γ lies between the values of the two gases.'],
    note: 'Ideal gases without swinging. 1 mol is drawn as 3 molecules. Water vapour is taken as hot enough to stay a gas.',
    auto: [[{ a: 1, b: 1, k: 5 }, '1 + 1 mol: Cv = 2 R, γ = 1.5.'], [{ a: 5, b: 1, k: 5 }, 'Much helium: γ = 1.6.'], [{ a: 0, b: 3, k: 5 }, 'Only nitrogen: γ = 1.4.'], [{ a: 1, b: 1, k: 6 }, 'With water vapour: γ = 1.44.']],
    make(root) {
      const b = [-2.5, 2.5, .72, 3, -.9, .9], he = Array.from({ length: 15 }, () => C.mol(root, 'He', .42)), se = { 5: Array.from({ length: 15 }, () => C.mol(root, 'N2', .42)), 6: Array.from({ length: 15 }, () => C.mol(root, 'H2O', .42)) }, ch = C.graph('γ against the share of helium'); C.bench(root, 5.8, .7, 2.2); C.glass(root, b); let S = {};
      return { chart: ch, dur: () => 8, draw(t, P) { he.forEach((m, i) => { m.visible = i < P.a * 3; m.position.set(...C.flyAt(i, b, t * 1.9, .16)); }); for (const k of [5, 6]) se[k].forEach((m, i) => { m.visible = k === P.k && i < P.b * 3; if (!m.visible) return; m.position.set(...C.flyAt(i + 40, b, t * .9, .27)); m.rotation.set(k === 6 ? t * 1.7 + i : 0, t * 1.5 + i * 2, t * 1.1 + i); }); const x = P.a / (P.a + P.b) * 100; S = { x }; ch.draw({ x0: 0, x1: 100, y0: 1.2, y1: 1.7, nx: 5, ny: 5, yd: 1, xl: 'helium (% of the moles)', yl: 'γ', lines: [5, 6].map(k => [q => 1 + 2 / (k + (3 - k) * q / 100), k === 5 ? '#5a8cf0' : '#ff8a5c', k === 5 ? 'with nitrogen' : 'with water vapour', k === P.k ? null : [6, 8]]), dots: [[x, gm(P), '#ffd24a']] }); },
        read: (t, P) => { const c = fm(P) / 2; return [{ c: F(c * C.R, 2) + ' J/(mol K)', p: F((c + 1) * C.R, 2) + ' J/(mol K)', g: F(gm(P), 3), q: F(tot(P) * C.R * 10, 0) + ' J' }, 'motion', `γ = ${F(gm(P), 2)}`, `(${P.a} × 3/2 + ${P.b} × ${P.k}/2) R ÷ ${P.a + P.b} = ${F(c, 3)} R, γ = 1 + 1/${F(c, 3)}.`]; },
        labels: [C.label(() => LAB.app.sim.P.a + ' mol helium', () => [-1.2, 3, .9], 'amber', 3, 16), C.label(() => LAB.app.sim.P.b + ' mol ' + (LAB.app.sim.P.k === 5 ? 'nitrogen' : 'water vapour'), () => [1.2, 3, .9], 'cyan', 3, 16)] };
    }
  };
  C.activity(mix);

  const SN = [['Helium', 4.003, 1.667, 3, 0xf0b43a], ['Argon', 39.95, 1.667, 3, 0x9a6be0], ['Air', 28.97, 1.4, 5, 0x5a8cf0], ['Carbon dioxide', 44.01, 1.29, 6.9, 0xff6f6f]], vs = P => Math.sqrt(SN[P.g][2] * C.R * (P.T + 273) / SN[P.g][1] * 1e3);
  C.activity({
    nav: 'Listen to γ', title: 'Sound counts the ways to move', env: 'workshop', cam: { w: 7.6, h: 4.2, target: [0, 1.6, 0], dir: [.05, .16, 1] },
    explain: 'A sound wave squeezes the gas so quickly that no heat escapes: an adiabatic change. So its speed depends on γ. Send a click through a tube of 2 m, stop the time, and you can calculate γ and the number of degrees of freedom.',
    params: [choice('g', 'Gas in the tube', SN.map((g, i) => [i, g[0]]), 2), range('T', 'Temperature', -20, 100, 10, 20, '°C')],
    reads: { t: 'Travel time', v: 'Speed of sound', y: 'γ = Mv²/(RT)', f: 'Degrees of freedom, 2/(γ − 1)' },
    steps: ['Measure in air at 20 °C.', 'Compare helium and argon: same γ, different speed. Why?', 'Does γ change with the temperature here?'],
    remember: ['v = √(γRT/M).', 'γ = 5/3 shows single atoms, 7/5 two atoms.', 'Helium was found to have single atoms in this way.', 'Sound is somewhat slower than the molecules: v = √(γ/3) × v_rms.'],
    note: 'Slowed down about 700 times. γ is taken as constant in this range. The squeezed zone is drawn wide and strong.',
    auto: [[{ g: 2, T: 20 }, 'Air: 5.8 ms, 343 m/s, γ = 1.40.'], [{ g: 0, T: 20 }, 'Helium: 2.0 ms, γ = 1.67.'], [{ g: 3, T: 20 }, 'Carbon dioxide: 7.5 ms, γ = 1.29.']],
    make(root) {
      const X0 = -2.6, L = 5.2, y = 1.7, tb = add(root, K.cyl(.5, .5, L, 48), C.TUBE(), [0, y, 0], [0, 0, Math.PI / 2]), d = C.dots(root, 700, 0xffffff, .03), co = add(root, new T.CylinderGeometry(.46, .16, .3, 40, 1, true), new T.MeshStandardMaterial({ color: 0x2b3240, side: T.DoubleSide, roughness: .6 }), [X0 - .02, y, 0], [0, 0, -Math.PI / 2]), lp = add(root, new T.SphereGeometry(.09, 20, 14), new T.MeshStandardMaterial({ color: 0x5a2020, emissive: 0xff3a2a, emissiveIntensity: 0 }), [X0 + L + .25, y + .72, 0]), bd = C.board(root, 1.9, .7, { legs: 0 }), ch = C.graph('Signal of the microphone'); tb.castShadow = false; for (const s of [-1, 1]) { add(root, K.rbox(.3, 1.24, .9, .05), M.satin(0x566274), [s * 1.9, .62, 0]); add(root, K.rbox(.3, 1.2, 1.2, .05), M.dark(), [s * (L / 2 + .25), y, 0]); add(root, K.rbox(.3, 1.1, .8, .05), M.satin(0x566274), [s * (L / 2 + .25), .55, 0]); } bd.position.set(0, 2.85, -.3); let S = {};
      return { chart: ch, dur: () => 6.6, draw(t, P) { const v = vs(P), real = Math.max(0, t - .3) * 1.4e-3, tt = 2 / v, x = X0 + L * real / tt, on = t > .3 && real < tt + .0004; d.material.color.set(SN[P.g][4]); d.set(700, i => { const u = X0 + .12 + (L - .24) * C.rnd(i, 3.3), a = C.rnd(i, 7.1) * 6.283, r = .46 * Math.sqrt(C.rnd(i, 9.9)), q = u - x, s = on ? -.9 * q * Math.exp(-q * q / .16) : 0; return [K.clamp(u + s, X0 + .08, X0 + L - .08), y + r * Math.cos(a), r * Math.sin(a)]; }); co.position.x = X0 - .02 + (t < .5 && t > .2 ? .09 * Math.sin((t - .2) / .3 * Math.PI) : 0); const hit = real >= tt; lp.material.emissiveIntensity = hit ? 1.4 : 0; const sh = Math.min(real, tt) * 1e3; S = { v, tt, hit, x: Math.min(x, X0 + L), on, sh }; bd.set([[F(sh, 2) + ' ms', .42, hit ? '#3ee08a' : '#ffd24a']]); ch.draw({ x0: 0, x1: 10, y0: -1, y1: 1, nx: 5, ny: 2, xl: 'time (ms)', yl: 'signal', lines: [[m => m > real * 1e3 ? 0 : 0 + .95 * Math.exp(-(((m - tt * 1e3) / .16) ** 2)) * Math.cos((m - tt * 1e3) * 12), '#ffd24a', 'microphone', null, 0, Math.min(10, Math.max(.05, real * 1e3))]] }); },
        read: (t, P) => { const g = SN[P.g], y0 = g[1] / 1e3 * S.v * S.v / (C.R * (P.T + 273)); return [{ t: S.hit ? F(S.tt * 1e3, 2) + ' ms' : '…', v: S.hit ? F(S.v, 0) + ' m/s' : '…', y: S.hit ? F(y0, 2) : '…', f: S.hit ? F(2 / (y0 - 1), 1) : '…' }, S.hit ? 'rest' : 'motion', S.hit ? `γ = ${F(y0, 2)}` : 'The click is on its way', S.hit ? `v = 2 m ÷ ${F(S.tt * 1e3, 2)} ms = ${F(S.v, 0)} m/s. ${F(g[1] / 1e3, 4)} × ${F(S.v, 0)}² ÷ (8.314 × ${P.T + 273}) = ${F(y0, 2)}.` : 'The clock stops when the microphone hears it.']; },
        labels: [C.label('loudspeaker', () => [X0 - .25, .8, .5], undefined, 2, 0), C.label('microphone', () => [X0 + L + .25, .8, .5], undefined, 2, 0), C.label(() => S.on && !S.hit ? 'click' : '', () => [S.x, y + .5, 0], 'amber', 3, 14)] };
    }
  });
  C.missions(mix, [
    ['Make a mixture with γ = 1.5.', P => near(gm(P), 1.5), { a: 1, b: 1, k: 5 }],
    ['Reach Cv = 2.25 R.', P => near(fm(P) / 2, 2.25), { a: 1, b: 1, k: 6 }],
    ['Make γ = 1.4.', P => near(gm(P), 1.4), { a: 0, b: 1, k: 5 }],
    ['Find the mixture with the largest γ.', P => P.a === 5 && P.b === 1 && P.k === 5, { a: 5, b: 1, k: 5 }],
    ['Take 2 mol of helium. Whole heat capacity 8 R at constant volume.', P => P.a === 2 && near(tot(P), 8), { a: 2, b: 2, k: 5 }]
  ], { defs: { a: 3, b: 5, k: 6 } });
})();
