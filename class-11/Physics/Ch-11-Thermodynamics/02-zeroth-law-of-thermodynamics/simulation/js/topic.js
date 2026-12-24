/* Unit 2: Zeroth law of thermodynamics */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, zero = {
    nav: 'The messenger', title: 'Compare without touching', env: 'lab', cam: { w: 7.8, h: 4.6, target: [0, 1.8, 0], dir: [.08, .16, 1] },
    explain: 'Bodies A and B never touch. A small body C visits A until both are in equilibrium, then it visits B. If C does not change at B, then A and B have the same temperature. This idea makes every thermometer possible.',
    params: [range('x', 'Temperature of A', 0, 100, 10, 60, '°C'), range('y', 'Temperature of B', 0, 100, 10, 60, '°C')],
    reads: { a: 'C after visiting A', b: 'C after visiting B', c: 'Change of C at B', r: 'A and B' },
    steps: ['Give A and B the same temperature.', 'Change B by 10 °C. How does C tell you?', 'Why must C be small?'],
    remember: ['Zeroth law: two systems in thermal equilibrium with a third one are in equilibrium with each other.', 'So there is a quantity that is equal for all of them: temperature.', 'The third system can be a thermometer.', 'The law got its number later, after the first and the second.'],
    note: 'C is so small that A and B keep their temperatures. It starts at 20 °C.',
    auto: [[{ x: 60, y: 60 }, 'C does not change at B: A and B are equally hot.'], [{ x: 60, y: 30 }, 'C cools at B: B is colder.'], [{ x: 30, y: 80 }, 'C warms at B: B is hotter.']],
    make(root) {
      C.bench(root, 7, .7, 1.9); const m = [0, 1].map(i => C.bx(add(root, new T.BoxGeometry(1, 1, 1), C.warm(.5, .1)), i ? 1.2 : -2.9, i ? 2.9 : -1.2, .7, 2.1, 1.3)), c = add(root, K.rbox(.55, .55, .55, .05), C.warm(.4, .1)), rod = C.stick(root, M.metal(), .02), ch = C.graph('Temperature of C'), D = 8.5; add(root, K.box(.16, 1.5, 1.4), M.satin(0xf4e6b8), [0, 1.45, 0]); let S = {};
      return { chart: ch, dur: () => D, draw(t, P) { const v = u => u < 1 ? 20 : u < 4 ? P.x + (20 - P.x) * Math.exp(-(u - 1) / .45) : u < 5 ? P.x : P.y + (P.x - P.y) * Math.exp(-(u - 5) / .45), T0 = v(t), a = K.smooth(t), b = K.smooth((t - 4) / 1), px = K.lerp(-2.05, 2.05, b), py = 3.3 - .925 * a + (b > 0 && b < 1 ? Math.sin(b * Math.PI) * .75 : 0); m.forEach((o, i) => C.heatc((i ? P.y : P.x) / 100, o.material.color)); c.position.set(px, py, 0); C.heatc(T0 / 100, c.material.color); rod.to([px, py + .28, 0], [px, 4.4, 0]); S = { T0, px, py, a: t > 1 ? v(Math.min(t, 4)) : null, b: t > 5 ? T0 : null }; ch.draw({ x0: 0, x1: D, y0: 0, y1: 100, nx: 4, ny: 5, xl: 'time', yl: '°C', lines: [[v, '#ffd24a', 'body C'], [() => P.x, '#ff9a6b', 'A', [6, 8], 0, 4], [() => P.y, '#5ab0ff', 'B', [6, 8], 5, D]], dots: [[t, T0, '#ffffff']] }); },
        read: (t, P) => [{ a: S.a === null ? '–' : F(S.a, 0) + ' °C', b: S.b === null ? '–' : F(S.b, 0) + ' °C', c: S.b === null ? '–' : num(S.b - P.x, 0) + ' °C', r: t < 7.5 ? '?' : P.x === P.y ? 'are in equilibrium' : 'are not in equilibrium' }, t < 7.5 ? 'motion' : 'rest', t < 4 ? 'C visits A' : t < 7.5 ? 'C visits B' : P.x === P.y ? 'A and B are equally hot' : P.y > P.x ? 'B is hotter than A' : 'A is hotter than B', P.x === P.y ? 'If A and B touched now, no heat would flow.' : `If A and B touched now, heat would flow from ${P.x > P.y ? 'A to B' : 'B to A'}.`],
        labels: [C.label('A', () => [-2.05, 1.4, .7], 'amber', 3, 0), C.label('B', () => [2.05, 1.4, .7], 'cyan', 3, 0), C.label(() => 'C ' + F(S.T0, 0) + ' °C', () => [S.px + .3, S.py, .3], undefined, 3, 26), C.label('foam', () => [0, 1, .75], undefined, 1, 0)] };
    }
  };
  C.activity(zero);

  const eq = P => (P.m * 4.186 * P.T + P.c * 20) / (P.m * 4.186 + P.c);
  C.activity({
    nav: 'Thermometer cheats', title: 'Measuring changes the sample', env: 'studio', cam: { w: 6.6, h: 4.6, target: [.2, 1.85, 0], dir: [.08, .14, 1] },
    explain: 'A thermometer never shows the temperature of the sample as it was. It shows the common temperature after both are in equilibrium. A heavy thermometer in a drop of water gives a wrong answer. In a bathtub nobody notices.',
    params: [range('m', 'Water in the test tube', 5, 100, 5, 10, 'g'), range('T', 'True temperature of the water', 0, 100, 10, 80, '°C'), choice('c', 'Thermometer', [[20, 'Thick glass'], [5, 'Thin glass'], [.1, 'Tiny sensor']], 20)],
    reads: { r: 'It shows', t: 'Water before', e: 'Error', s: 'Heat taken from the water' },
    steps: ['Measure 5 g with the thick thermometer.', 'Use the tiny sensor.', 'At which water temperature is there no error at all?'],
    remember: ['A thermometer shows its own temperature.', 'It must be small compared with the sample.', 'You must wait until equilibrium is reached.', 'No error if it already has the temperature of the sample.'],
    note: 'The thermometer starts at 20 °C. Heat capacities 20, 5 and 0.1 J/K. No losses to the room.',
    auto: [[{ m: 10, T: 80, c: 20 }, 'Thick glass in 10 g: 61 °C instead of 80 °C.'], [{ m: 100, T: 80, c: 20 }, 'In 100 g: 77 °C.'], [{ m: 10, T: 80, c: .1 }, 'Tiny sensor: 79.9 °C.']],
    make(root) {
      C.bench(root, 5.4, .6, 1.7); const X = -1, w = C.warm(.4), li = C.col(root, .4, w), bo = add(root, K.rbox(.9, .3, .9, .04), M.wood(), [X, .75, 0]), th = C.thermo(root, 1.1, .6, .1, 2.6, 0, 100, 10), tb = add(root, K.cyl(1, 1, 1, 20), C.TUBE()), bu = add(root, new T.SphereGeometry(1, 24, 16), M.paint(0xd9302b)), ch = C.graph('Reading of the thermometer'); w.transparent = true; w.opacity = .7; w.depthWrite = false; C.pipeV(root, .43, 2, X, .92); tb.castShadow = false; const wire = add(root, new T.TubeGeometry(new T.CatmullRomCurve3([[X, 3.05, 0], [X + .3, 3.5, 0], [.45, 3.3, .1], [.72, 1.1, .1], [1.02, .66, .1]].map(q => new T.Vector3(...q))), 60, .016, 8), M.dark()); let S = {};
      return { chart: ch, dur: () => 6, draw(t, P) { const f = eq(P), dn = K.smooth(t / 1), e = t > 5.9 ? 0 : Math.exp(-Math.max(0, t - 1) / .8), r = f + (20 - f) * e, wt = P.T - (r - 20) * P.c / (P.m * 4.186), h = .18 + P.m * .0135, q = P.c > 10 ? .13 : P.c > 1 ? .07 : .03, y = 1 + q + (1 - dn) * 1.4; li.put(X, .94, .94 + h); C.heatc(wt / 100, w.color); bu.scale.setScalar(q * 1.2); bu.position.set(X, y, 0); tb.scale.set(q, 2, q); tb.position.set(X, y + 1, 0); wire.position.y = y - 1.03; th.set(r); S = { r, wt, f, y: th.top(r) }; ch.draw({ x0: 0, x1: 6, y0: 0, y1: 100, nx: 6, ny: 5, xl: 'time', yl: '°C', lines: [[() => P.T, '#ff9a6b', 'true value', [6, 8]], [u => f + (20 - f) * Math.exp(-Math.max(0, u - 1) / .8), '#ffd24a', 'reading']], dots: [[t, r, '#ffffff']] }); },
        read: (t, P) => [{ r: F(S.r, 1) + ' °C', t: P.T + ' °C', e: num(S.r - P.T, 1) + ' °C', s: num((S.r - 20) * P.c, 0) + ' J' }, t < 5.9 ? 'motion' : 'rest', t < 5 ? 'Wait for equilibrium' : Math.abs(eq(P) - P.T) < .5 ? 'A good measurement' : `Wrong by ${F(Math.abs(eq(P) - P.T), 1)} °C`, `(${F(P.m * 4.186, 0)} J/K × ${P.T} + ${P.c} × 20) ÷ ${F(P.m * 4.186 + P.c, 0)} = ${F(eq(P), 1)} °C.`],
        labels: [C.label(() => F(S.r, 0) + ' °C', () => S.y, 'amber', 3, 0), C.label('sample', () => [X, 1.05, .45], 'cyan', 2, -6)] };
    }
  });

  const OB = [['Steel', 13900, 0x9fb0c2], ['Glass', 1500, 0xbfe3ea], ['Wood', 400, 0xb07a45], ['Foam', 40, 0xf4e6b8]], sk = P => (1100 * 33 + OB[P.k][1] * P.r) / (1100 + OB[P.k][1]);
  C.activity({
    nav: 'Cold metal?', title: 'Your hand is no thermometer', env: 'park', cam: { w: 7.2, h: 4.4, target: [0, 1.65, 0], dir: [.1, .2, 1] },
    explain: 'Four blocks lie in the same place for hours. They are in equilibrium with the air, so all have the same temperature. Yet steel feels cold and foam feels warm. Your skin feels how fast heat flows, not the temperature.',
    params: [choice('k', 'Touch', OB.map((o, i) => [i, o[0]]), 0), range('r', 'Temperature of the place', -10, 60, 5, 15, '°C')],
    reads: { b: 'Block', s: 'Skin at the contact', d: 'Change of the skin', f: 'It feels' },
    steps: ['Touch all four blocks at 15 °C.', 'Find the temperature at which all feel the same.', 'What happens at 60 °C?'],
    remember: ['After a long time all things in a room have the same temperature.', 'Good conductors carry heat quickly away from the skin or to it.', 'At skin temperature nothing flows, whatever the material.', 'A thermometer gives the same value on all four blocks.'],
    note: 'First moment of contact, skin 33 °C, from the usual formula for two thick bodies. Rounded material values.',
    auto: [[{ k: 0, r: 15 }, 'Steel at 15 °C: the skin falls to 16 °C.'], [{ k: 2, r: 15 }, 'Wood at 15 °C: 28 °C, much milder.'], [{ k: 3, r: 15 }, 'Foam: hardly any change.'], [{ k: 0, r: 60 }, 'Steel at 60 °C burns.']],
    make(root) {
      C.bench(root, 6.4, .8, 1.7); const X = [-2.1, -.8, .5, 1.8], b = OB.map((o, i) => add(root, K.rbox(1, .55, 1, .05), i === 2 ? M.wood() : i === 0 ? M.metal(o[2], .35) : M.satin(o[2]), [X[i], 1.08, 0])), hd = C.group(root), sm = new T.MeshStandardMaterial({ color: 0xe0a57e, roughness: .7 }), tip = new T.MeshStandardMaterial({ color: 0xe0a57e, roughness: .7 }); add(hd, K.rbox(.62, .2, .62, .09), sm, [0, .12, 0]); for (let i = 0; i < 4; i++) add(hd, K.rbox(.13, .15, .55, .06), i % 2 ? tip : tip, [-.235 + i * .157, .09, .5]); add(hd, K.rbox(.14, .15, .4, .06), sm, [.4, .1, .15], [0, .6, 0]); add(hd, K.cyl(.17, .22, 1, 24), sm, [0, .4, -.65], [-1, 0, 0]); const st = C.stream(root, 40, 0xffa03a, .035), ch = C.barsS('Skin temperature for each block (°C)', 0), c0 = new T.Color(0xe0a57e), c1 = new T.Color(); let S = {};
      return { chart: ch, dur: () => 5, draw(t, P) { const dn = K.smooth(t / 1.2), s = 33 + (sk(P) - 33) * K.smooth((t - 1.2) / .8), q = (33 - P.r) * OB[P.k][1] / (1100 + OB[P.k][1]); hd.position.set(X[P.k], 1.36 + (1 - dn) * 1.1, .1); tip.color.copy(c0).lerp(c1.set(s < 33 ? 0x4a7fff : 0xff2a10), K.clamp(Math.abs(s - 33) / 26, 0, .8)); const n = t > 1.3 ? K.clamp(Math.abs(q) * 1.6, 0, 40) : 0; q > 0 ? st.put(n, t, [X[P.k], 1.35, .55], [X[P.k], .85, .55], .8, .7) : st.put(n, t, [X[P.k], .85, .55], [X[P.k], 1.35, .55], .8, .7); S = { s, q, x: X[P.k], y: hd.position.y }; ch.draw(OB.map((o, i) => [o[0], sk({ k: i, r: P.r }), i === P.k ? '#ffd24a' : '#40639a']), 62); },
        read: (t, P) => { const d = sk(P) - 33, f = d < -12 ? 'icy cold' : d < -4 ? 'cool' : d < 4 ? 'neutral' : d < 12 ? 'warm' : 'burning hot'; return [{ b: num(P.r, 0) + ' °C, like the air', s: F(S.s, 1) + ' °C', d: num(S.s - 33, 1) + ' °C', f: t > 2 ? f : '…' }, t < 2 ? 'motion' : 'rest', `${OB[P.k][0]} feels ${f}`, 'All four blocks have the same temperature. Only the flow of heat is different.']; },
        labels: [...OB.map((o, i) => C.label(o[0], () => [X[i], .95, .52], undefined, 2, 0)), C.label(() => F(S.s, 0) + ' °C', () => [S.x + .1, S.y + .3, .5], 'amber', 3, 22)] };
    }
  });
  C.missions(zero, [
    ['Make A and B equal at 40 °C.', P => P.x === 40 && P.y === 40, { x: 40, y: 40 }],
    ['Let C cool by exactly 50 °C at B, starting from the hottest A.', P => P.x === 100 && P.y === 50, { x: 100, y: 50 }],
    ['Let C stay at 20 °C during the whole trip.', P => P.x === 20 && P.y === 20, { x: 20, y: 20 }],
    ['B is hotter than A by 70 °C, and A is at 10 °C.', P => P.x === 10 && P.y === 80, { x: 10, y: 80 }],
    ['Find the case with the largest possible warming of C at B.', P => P.x === 0 && P.y === 100, { x: 0, y: 100 }]
  ], { defs: { x: 70, y: 30 } });
})();
