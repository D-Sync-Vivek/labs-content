/* Unit 2: Measurement of temperature */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, fr = c => c * 1.8 + 32, near = (a, b, e = 1e-6) => Math.abs(a - b) < e, three = {
    nav: 'Three scales', title: 'One bath, three numbers', env: 'lab', cam: { w: 7.4, h: 5, target: [.2, 2.15, 0], dir: [.08, .1, 1] },
    explain: 'Three thermometers stand in the same bath. They show the same temperature with different numbers: Celsius, Fahrenheit and kelvin. The columns are equally high; only the marks differ.',
    params: [range('c', 'Temperature of the bath', -40, 120, 5, 25, '°C')],
    reads: { c: 'Celsius', f: 'Fahrenheit', k: 'Kelvin', e: 'Known from' },
    steps: ['Find the freezing and boiling point of water on all scales.', 'Where do Celsius and Fahrenheit show the same number?', 'Compare a step of 10 °C with a step of 10 K.'],
    remember: ['t(F) = 9/5 t(C) + 32.', 'T(K) = t(C) + 273.15.', 'Water: 0 °C = 32 °F = 273.15 K; 100 °C = 212 °F = 373.15 K.', 'A step of 1 °C is as large as a step of 1 K and as 1.8 °F.'],
    note: 'The bath is a liquid that neither freezes nor boils in this range.',
    auto: [[{ c: 0 }, 'Melting ice: 0 °C, 32 °F, 273 K.'], [{ c: 100 }, 'Boiling water: 100 °C, 212 °F, 373 K.'], [{ c: -40 }, '−40: Celsius and Fahrenheit agree.'], [{ c: 35 }, 'Hot day: 35 °C, 95 °F, 308 K.']],
    make(root) {
      C.bench(root, 6.4, .6, 1.8); const mt = C.warm(.4); mt.transparent = true; mt.opacity = .5; mt.depthWrite = false; const li = C.pool(root, mt); C.tank(root, 5.2, 1.1, 1.3, 0, .6); const th = [[-1.75, -40, 120, 20, '°C'], [0, -40, 248, 36, '°F'], [1.75, 233.15, 393.15, 20, 'K']].map(q => C.thermo(root, q[0], .85, .2, 2.6, q[1], q[2], q[3], q[4])), ln = C.dots(root, 90, 0xffd24a, .014), bl = C.steam(root, 40); let S = {};
      return { dur: () => 3, draw(t, P) { const u = K.smooth(t / 2.4), c = 20 + (P.c - 20) * u; li.put(-2.57, 2.57, .7, 1.35, 1.24); C.heatc((c + 40) / 160, mt.color); th[0].set(c); th[1].set(fr(c)); th[2].set(c + 273.15); const y = th[0].top(c)[1]; ln.set(90, i => [-2.4 + i * .052, y, .36]); bl.put((c - 80) / 80, t, 0, 1.4, 1.8); S = { c, y }; },
        read: (t, P) => [{ c: num(S.c, 1) + ' °C', f: num(fr(S.c), 1) + ' °F', k: F(S.c + 273.15, 2) + ' K', e: P.c === 0 ? 'melting ice' : P.c === 100 ? 'boiling water' : P.c === 35 ? 'hot day, near body heat' : P.c === -40 ? 'polar winter' : P.c < 0 ? 'freezer or frost' : P.c < 35 ? 'a room or a garden' : P.c < 100 ? 'hot water' : 'above boiling water' }, 'rest', P.c === -40 ? 'Celsius and Fahrenheit agree' : `${num(P.c, 0)} °C = ${num(fr(P.c), 0)} °F = ${F(P.c + 273.15, 0)} K`, `9/5 × ${num(P.c, 0)} + 32 = ${num(fr(P.c), 0)}; ${num(P.c, 0)} + 273.15 = ${F(P.c + 273.15, 2)}.`],
        labels: [C.label(() => num(S.c, 0) + ' °C', () => [-2.17, S.y, .3], 'amber', 3, 0), C.label(() => num(fr(S.c), 0) + ' °F', () => [-.42, S.y, .3], 'amber', 3, 0), C.label(() => F(S.c + 273.15, 0) + ' K', () => [1.33, S.y, .3], 'amber', 3, 0)] };
    }
  };
  C.activity(three);

  const rd = P => P.i + P.t / 100 * (P.s - P.i);
  C.activity({
    nav: 'A wrong thermometer', title: 'Test it with ice and steam', env: 'studio', cam: { w: 7.2, h: 4.8, target: [.15, 2, 0], dir: [.1, .12, 1] },
    explain: 'Every thermometer needs two fixed points: melting ice and steam. This one has wrong marks. Find out what it shows in ice and in steam. Then you can still calculate the true temperature.',
    params: [range('i', 'It shows in melting ice', -10, 10, 5, 5, '°'), range('s', 'It shows in steam', 90, 110, 5, 95, '°'), range('t', 'True temperature of the bath', 0, 100, 10, 50, '°C')],
    reads: { r: 'The wrong one shows', t: 'True temperature', e: 'Error', d: 'One true degree is' },
    steps: ['Set 5° in ice and 95° in steam. Where is it right?', 'Can a thermometer be wrong everywhere by the same amount?', 'The wrong one shows 41° (5° and 95°). What is the true value?'],
    remember: ['Fixed points: ice point and steam point at 1 atm.', '(reading − ice) ÷ (steam − ice) is the same on every scale.', 'Between the points equal steps are marked.', 'So a wrong scale can be corrected by calculation.'],
    note: 'Left: correct thermometer. Right: the thermometer under test, in the same bath.',
    auto: [[{ i: 5, s: 95, t: 0 }, 'In ice it shows 5°.'], [{ i: 5, s: 95, t: 100 }, 'In steam it shows 95°.'], [{ i: 5, s: 95, t: 50 }, 'At 50 °C it is right by chance.'], [{ i: 5, s: 95, t: 40 }, 'It shows 41°: true is 40 °C.']],
    make(root) {
      C.bench(root, 5.6, .6, 1.8); C.tank(root, 3.8, 1.1, 1.3, 0, .6); const mt = C.warm(.4); mt.transparent = true; mt.opacity = .5; mt.depthWrite = false; const li = C.pool(root, mt), a = C.thermo(root, -1, .85, .2, 2.4, -10, 110, 20), b = C.thermo(root, 1, .85, .2, 2.4, -10, 110, 20), ice = Array.from({ length: 12 }, (_, i) => add(root, K.rbox(.26, .22, .24, .04), new T.MeshStandardMaterial({ color: 0xe8f6ff, transparent: true, opacity: .85, roughness: .15 }), [-1.6 + (i % 6) * .62 + (i > 5 ? .2 : 0), 1.38 + (i > 5 ? .1 : 0), i > 5 ? -.35 : .45], [i, i * 2, i * .7])), st = C.steam(root, 70), ch = C.graph('Reading against true temperature'); let S = {};
      return { chart: ch, dur: () => 3, draw(t, P) { const u = K.smooth(t / 2.4), c = 20 + (P.t - 20) * u, r = P.i + c / 100 * (P.s - P.i); li.put(-1.87, 1.87, .7, 1.38, 1.24); C.heatc(c / 100, mt.color); a.set(c); b.set(r); ice.forEach(o => { o.visible = c < 3; }); st.put((c - 70) / 30, t, 0, 1.4, 1.3); S = { r, c, a: a.top(c), b: b.top(r) }; ch.draw({ x0: 0, x1: 100, y0: -10, y1: 110, nx: 5, ny: 6, xl: 'true (°C)', yl: 'reading', lines: [[x => x, '#5ab0ff', 'correct', [7, 8]], [x => P.i + x / 100 * (P.s - P.i), '#ffd24a', 'this one']], dots: [[c, r, '#ffffff']] }); },
        read: (t, P) => [{ r: num(S.r, 1) + '°', t: F(S.c, 1) + ' °C', e: num(S.r - S.c, 1) + '°', d: F((P.s - P.i) / 100, 2) + '° on its scale' }, 'rest', Math.abs(rd(P) - P.t) < .01 ? 'Right at this point' : rd(P) > P.t ? `Shows ${F(rd(P) - P.t, 1)}° too much` : `Shows ${F(P.t - rd(P), 1)}° too little`, `True = (${num(rd(P), 1)} − ${num(P.i, 0)}) ÷ (${P.s} − ${num(P.i, 0)}) × 100 = ${P.t} °C.`],
        labels: [C.label(() => F(S.c, 0) + '° true', () => S.a, 'cyan', 3, 0), C.label(() => num(S.r, 0) + '° shown', () => S.b, 'amber', 3, 0)] };
    }
  });

  const R = t => 5 + t * .0023;
  C.activity({
    nav: 'Platinum wire', title: 'Measure heat with electricity', env: 'workshop', cam: { w: 7.6, h: 4.6, target: [.1, 1.85, 0], dir: [.1, .14, 1] },
    explain: 'A mercury thermometer fails in a furnace. The electrical resistance of a platinum wire grows evenly with the temperature. So you can calculate the temperature from a resistance. Two known points are enough.',
    params: [range('t', 'Temperature of the furnace', 0, 500, 25, 350, '°C')],
    reads: { r: 'Resistance of the wire', d: 'More than in ice', t: 'Calculated temperature', m: 'A mercury thermometer' },
    steps: ['Read the resistance in ice and at 100 °C.', 'Find the furnace temperature for 5.805 Ω.', 'Why must the resistance be measured so exactly?'],
    remember: ['Many properties can measure temperature: length, volume, pressure, resistance, colour of light.', 't = (R − R₀)/(R₁₀₀ − R₀) × 100 °C.', 'Textbook case: 5 Ω in ice, 5.23 Ω in steam, 5.795 Ω in the bath: 345.65 °C.', 'Mercury freezes at −39 °C and boils at 357 °C.'],
    note: 'Wire with 5.000 Ω in ice and 5.230 Ω in steam, taken as exactly linear.',
    auto: [[{ t: 0 }, 'Ice: 5.000 Ω.'], [{ t: 100 }, 'Steam: 5.230 Ω.'], [{ t: 350 }, 'Furnace: 5.805 Ω.']],
    make(root) {
      C.bench(root, 6.6, .6, 1.8); const X = -1.4, fu = add(root, K.rbox(2.1, 2, 1.4, .08), M.satin(0x566274), [X, 1.6, -.15]), ho = new T.MeshBasicMaterial({ color: 0x000000 }), h = add(root, K.rbox(1.35, 1.3, .1, .05), ho, [X, 1.6, .53]), pt = C.warm(.3, .3), co = C.coil(root, 0xf0f4f8, .16, 9), bd = C.board(root, 2, 1.15, {}), wr = [0, 1].map(i => C.stick(root, M.paint(i ? 0x1b6fd0 : 0xd9302b), .025)), w2 = [0, 1].map(i => C.stick(root, M.paint(i ? 0x1b6fd0 : 0xd9302b), .025)), ch = C.graph('Resistance against temperature'), gl = new T.Color(); fu.receiveShadow = true; bd.position.set(1.75, 1.65, .1); add(root, K.rbox(2.3, 1.45, .5, .05), M.satin(0x24334f), [1.75, 1.65, -.25]); co.to([X - .4, 1.55, .72], [X + .4, 1.55, .72]); wr[0].to([X - .4, 1.55, .72], [X - .4, 2.85, .5]); wr[1].to([X + .4, 1.55, .72], [X + .4, 2.85, .5]); w2[0].to([X - .4, 2.85, .5], [1.3, 2.85, -.1]); w2[1].to([X + .4, 2.85, .5], [2.1, 2.7, -.1]); C.stick(root, M.paint(0xd9302b), .025).to([1.3, 2.85, -.1], [1.3, 2.35, -.1]); C.stick(root, M.paint(0x1b6fd0), .025).to([2.1, 2.7, -.1], [2.1, 2.35, -.1]); let S = {};
      return { chart: ch, dur: () => 3.4, draw(t, P) { const c = 20 + (P.t - 20) * K.smooth(t / 2.8); ho.color.copy(gl.set(0x101624)).lerp(new T.Color(0xff5a1e), K.clamp((c - 60) / 500, 0, 1)); const r = R(c); bd.set([[F(r, 3) + ' Ω', .36, '#ffd24a'], ['resistance', .2, '#9db0ce']]); S = { c, r }; ch.draw({ x0: 0, x1: 500, y0: 4.8, y1: 6.4, nx: 5, ny: 4, yd: 1, xl: 'temperature (°C)', yl: 'resistance (Ω)', lines: [[R, '#3ee0c4', 'platinum']], dots: [[0, 5, '#5ab0ff'], [100, 5.23, '#5ab0ff'], [c, r, '#ffd24a']] }); },
        read: (t, P) => [{ r: F(S.r, 4) + ' Ω', d: F(S.r - 5, 4) + ' Ω', t: F((S.r - 5) / .23 * 100, 1) + ' °C', m: P.t > 356 ? 'would boil' : 'would still work' }, 'rest', `${F(P.t, 0)} °C`, `(${F(R(P.t), 4)} − 5) ÷ (5.23 − 5) × 100 = ${F(P.t, 1)} °C.`],
        labels: [C.label('platinum wire', () => [X, 1.4, .8], 'cyan', 2, -16), C.label(() => F(S.c, 0) + ' °C', () => [X, 2.1, .6], 'amber', 3, 0)] };
    }
  });
  C.missions(three, [
    ['Set the freezing point of water.', P => P.c === 0, { c: 0 }],
    ['Set 212 °F.', P => P.c === 100, { c: 100 }],
    ['Find the point where °C and °F show the same number.', P => P.c === -40, { c: -40 }],
    ['Set 95 °F, a hot day.', P => P.c === 35, { c: 35 }],
    ['Set 293.15 K.', P => P.c === 20, { c: 20 }]
  ], { defs: { c: 60 } });
})();
