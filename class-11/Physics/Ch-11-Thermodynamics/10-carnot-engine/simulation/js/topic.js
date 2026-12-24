/* Unit 10: Carnot engine */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, eta = P => 1 - P.c / P.h, near = (a, b, e = 1e-6) => Math.abs(a - b) < e, V1 = 10, st = P => { const x = (P.h / P.c) ** 1.5; return { v: [V1, V1 * P.r, V1 * P.r * x, V1 * x, V1], Q1: C.R * P.h * Math.log(P.r), Q2: C.R * P.c * Math.log(P.r) }; };
  /* w runs from 0 to 4: position in the cycle */
  const at = (P, s, w) => { const i = Math.min(3, Math.floor(w)), f = w - i, V = s.v[i] * (s.v[i + 1] / s.v[i]) ** f, T0 = i === 0 ? P.h : i === 2 ? P.c : i === 1 ? P.h * (s.v[1] / V) ** (2 / 3) : P.c * (s.v[3] / V) ** (2 / 3); return { i, f, V, T: T0, p: C.R * T0 / V }; }, SN = ['1 · Expands at T₁', '2 · Expands, no heat', '3 · Compressed at T₂', '4 · Compressed, no heat'], carnot = {
    nav: 'Four strokes', title: 'The best engine there can be', env: 'lab', cam: { w: 8.2, h: 5, target: [0, 2.05, 0], dir: [.1, .14, 1] },
    explain: 'Sadi Carnot thought of an engine without any loss. The gas expands on the hot plate, then in foam until it is cold. It is compressed on the cold plate, then in foam until it is hot again. The loop encloses the work.',
    params: [range('h', 'Hot plate T₁', 400, 700, 50, 600, 'K'), range('c', 'Cold plate T₂', 250, 350, 50, 300, 'K'), range('r', 'First expansion', 1.5, 3, .5, 2, 'times', 1)],
    reads: { s: 'Stroke', t: 'Temperature of the gas', w: 'Work in one cycle', e: 'Efficiency' },
    steps: ['Follow the four strokes on the diagram.', 'Make the first expansion larger. Does the efficiency change?', 'Change one of the temperatures.'],
    remember: ['Two isotherms and two adiabats, all reversible.', 'η = 1 − T₂/T₁, whatever the working substance.', 'Q₁/T₁ = Q₂/T₂.', 'No engine between the same two temperatures can be better (Carnot\'s theorem).'],
    note: '1 mol of a gas of single atoms, 10 L at the start. The height of the piston is drawn relative to the largest volume.',
    auto: [[{ h: 600, c: 300, r: 2 }, '600 K and 300 K: 50%.'], [{ h: 600, c: 300, r: 3 }, 'Larger loop: more work, same 50%.'], [{ h: 400, c: 350, r: 2 }, 'Close temperatures: only 12.5%.']],
    make(root) {
      const X = -.6, o = C.gcyl(root, X, .92, .72, 3, 36), ra = C.group(root), hp = add(ra, K.rbox(1.5, .4, 1.4, .05), C.warm(.5), [0, .68, 0]), cp = add(ra, K.rbox(1.5, .4, 1.4, .05), C.warm(.5), [3.4, .68, 0]), fm = [1.7, 5.1].map(x => add(ra, K.rbox(1.5, .4, 1.4, .05), M.satin(0xf4e6b8), [x, .68, 0])), wl = C.group(root), rod = C.stick(root, M.metal(), .045), sg = C.stream(root, 24, 0xff8a3a, .045), ch = C.pv('Carnot cycle'); add(root, K.rbox(7, .14, 1.5, .03), M.dark(), [0, .4, 0]); add(root, K.rbox(6.6, .33, 1.2, .03), M.satin(0x566274), [0, .165, 0]); wl.position.set(2.2, 2.9, -.3); add(wl, new T.TorusGeometry(.62, .08, 14, 56), M.satin(0xe0a92e)); for (let i = 0; i < 3; i++) add(wl, K.box(1.2, .07, .06), M.satin(0xe0a92e), null, [0, 0, i * Math.PI / 3]); add(root, K.cyl(.05, .05, 2.5, 12), M.metal(), [2.2, 1.65, -.45]); fm[1].visible = false; let S = {};
      return { chart: ch, dur: () => 12, draw(t, P) { const s = st(P), w = t >= 11.6 ? 4 : K.clamp(t / 11.6, 0, 1) * 4, a = at(P, s, w), tg = [0, -1.7, -3.4, -1.7][a.i], pv = [-1.7, 0, -1.7, -3.4][a.i], mv = a.f < .12 && w > .0 ? K.smooth(a.f / .12) : 1; ra.position.x = X + (w < .12 ? 0 : K.lerp(pv, tg, mv)); C.heatc(.62 + (P.h - 400) / 800, hp.material.color); C.heatc((P.c - 250) / 500, cp.material.color); const hh = .3 + 1.85 * a.V / s.v[2]; o.put({ h: hh, u: (a.T - 230) / 450, n: 36, s: t * Math.sqrt(a.T / 300) * .8, rodLen: 0 }); wl.rotation.z = -w * Math.PI / 2; rod.to([X, o.top, -.0], [2.2 + .5 * Math.sin(w * Math.PI / 2), 2.9 + .5 * Math.cos(w * Math.PI / 2) * -1, -.2]); const n = w < 4 ? 14 : 0; a.i === 0 ? sg.put(n, t, [X, .75, .3], [X, 1.3, .3], .8) : a.i === 2 ? sg.put(n, t, [X, 1.3, .3], [X, .75, .3], .8) : sg.put(0, 0, [0, 0], [1, 1]); S = { ...a, w, ...s }; const seg = [0, 1, 2, 3].map(k => Array.from({ length: 41 }, (_, j) => { const q = at(P, s, k + Math.min(.99999, j / 40)); return [q.V, q.p]; })), pm = C.R * P.h / V1, y1 = pm > 500 ? 600 : pm > 400 ? 500 : 400, x1 = Math.ceil(s.v[2] / 20) * 20; ch.draw({ x1, y1, nx: 4, ny: y1 / 100, paths: [[seg.flat(), null, null, 'rgba(62,224,138,.25)'], [seg[0], '#ff6b4a'], [seg[1], '#c9b98a'], [seg[2], '#4aa8ff'], [seg[3], '#c9b98a']], dots: [[a.V, a.p, '#ffffff']] }); },
        read: (t, P) => [{ s: S.w >= 4 ? 'cycle complete' : SN[S.i], t: F(S.T, 0) + ' K', w: F(S.Q1 - S.Q2, 0) + ' J', e: F(eta(P) * 100, 1) + '%' }, S.w < 4 ? 'motion' : 'rest', S.w >= 4 ? `Efficiency ${F(eta(P) * 100, 1)}%` : SN[S.i], `Q₁ = ${F(S.Q1, 0)} J, Q₂ = ${F(S.Q2, 0)} J: 1 − ${P.c}/${P.h} = ${F(eta(P) * 100, 1)}%.`],
        labels: [C.label(() => S.i === 0 ? 'hot plate' : S.i === 2 ? 'cold plate' : 'foam', () => [X, .68, .75], 'amber', 3, 0), C.label(() => F(S.T, 0) + ' K', () => [X, 1.25, .75], 'cyan', 3, 0)] };
    }
  };
  C.activity(carnot);

  const PL = [['Coal power station', 810, 300, 40], ['Nuclear power station', 570, 300, 33], ['Gas and steam turbine', 1700, 300, 60], ['Geothermal station', 450, 300, 12], ['Warm and deep sea', 298, 278, 3]], li = k => (1 - PL[k][2] / PL[k][1]) * 100;
  C.activity({
    nav: 'Real power stations', title: 'How close to the limit?', env: 'village', cam: { w: 7.6, h: 4.8, target: [.2, 1.95, 0], dir: [.1, .16, 1] },
    explain: 'Real engines have friction and work in a hurry. So they stay below the limit of Carnot. The rest of the heat goes into rivers and into the air. A hotter fire helps more than anything else.',
    params: [choice('k', 'Plant', PL.map((p, i) => [i, p[0]]), 0), range('P', 'Electric power', 100, 1000, 100, 500, 'MW')],
    reads: { l: 'Carnot limit', r: 'Real efficiency', h: 'Heat from the fuel', w: 'Waste heat' },
    steps: ['Compare coal with gas and steam.', 'Which plant comes closest to its limit?', 'Why is energy from the warm sea so difficult?'],
    remember: ['Limit = 1 − T₂/T₁ with kelvin values.', 'Waste heat = power × (1/η − 1).', 'Waste heat can warm houses: combined heat and power.', 'Good materials that stand high temperatures save fuel.'],
    note: 'Typical rounded values. Each dot stands for 2 parts of 100 parts of heat.',
    auto: [[{ k: 0, P: 500 }, 'Coal: 40% of a possible 63%.'], [{ k: 2, P: 500 }, 'Gas and steam: 60%, the best.'], [{ k: 4, P: 500 }, 'Sea: 3% of a possible 7%.']],
    make(root) {
      const m = C.mach(root), ch = C.barsS('Efficiency (%)', 0), pole = C.group(root), bd = C.board(root, 1.7, 1, {}); for (const x of [1.75, 2.9]) { add(pole, K.cyl(.04, .06, 2.1, 12), M.metal(), [x, 1.05, 0]); add(pole, K.box(.6, .05, .05), M.metal(), [x, 2, 0]); } for (const z of [-.25, .25]) C.stick(pole, M.dark(), .012).to([1.75 + z, 2.03, 0], [2.9 + z, 2.03, 0]); bd.position.set(2.3, 3.1, 0); let S = {};
      return { chart: ch, dur: () => 7, draw(t, P) { const q = PL[P.k]; m.draw(t, 50, q[3] / 2, 50 - q[3] / 2); C.heatc(K.clamp((q[1] - 250) / 800, .45, 1), m.hot.material.color); C.heatc((q[2] - 260) / 500, m.cold.material.color); bd.set([[P.P + ' MW', .34, '#ffd24a'], ['electricity', .2, '#9db0ce']]); S = { f: P.P / q[3] * 100, q }; ch.draw(PL.flatMap((p, i) => i === P.k ? [['limit', li(i), '#5ab0ff'], ['real', p[3], '#ffd24a']] : []), 100); },
        read: (t, P) => { const q = PL[P.k]; return [{ l: F(li(P.k), 1) + '%', r: q[3] + '%', h: F(S.f, 0) + ' MW', w: F(S.f - P.P, 0) + ' MW' }, 'motion', `${F(q[3] / li(P.k) * 100, 0)}% of what is possible`, `1 − ${q[2]}/${q[1]} = ${F(li(P.k), 1)}%. Fuel heat: ${P.P} ÷ ${F(q[3] / 100, 2)} = ${F(S.f, 0)} MW.`]; },
        labels: [C.label(() => S.q[1] + ' K', () => [m.X, m.hy, .7], 'amber', 3, 0), C.label(() => S.q[2] + ' K', () => [m.X, m.cy, .7], 'cyan', 3, 0)] };
    }
  });

  const cop = P => (P.i + 273) / (P.i - P.o) * P.g;
  C.activity({
    nav: 'Engine backwards', title: 'Heat a house from the cold', env: 'village', cam: { w: 7.8, h: 4.8, target: [.1, 1.9, 0], dir: [.12, .16, 1] },
    explain: 'Run the Carnot engine backwards and it becomes a heat pump. It takes heat from the cold garden and brings it into the warm house. For one unit of electricity you get several units of heat. An electric heater gives only one.',
    params: [range('o', 'Outside', -20, 15, 5, 5, '°C'), range('i', 'Inside', 18, 26, 2, 20, '°C'), range('w', 'Electric power', .5, 3, .5, 1, 'kW', 1), choice('g', 'Machine', [[1, 'Ideal (Carnot)'], [.45, 'Real']], .45)],
    reads: { h: 'Heat for the house', c: 'Heat from outside', f: 'Times the electricity', e: 'Electric heater would give' },
    steps: ['Compare the ideal and the real machine.', 'Lower the outside temperature.', 'Why do low radiator temperatures save energy?'],
    remember: ['Heat pump: Q₁/W, highest value T₁/(T₁ − T₂).', 'The smaller the temperature step, the better.', 'It works in winter too: cold air still has internal energy.', 'The same machine turned round cools the house in summer.'],
    note: 'Real machines reach about 45% of the ideal value here. Heating water for radiators must be hotter than the room, which lowers it further.',
    auto: [[{ o: 5, i: 20, w: 1, g: .45 }, '1 kW of electricity gives 8.8 kW of heat.'], [{ o: -20, i: 20, w: 1, g: .45 }, 'Hard frost: still 3.3 kW.'], [{ o: 5, i: 20, w: 1, g: 1 }, 'Ideal machine: 19.5 kW.']],
    make(root) {
      const X = 1.2, wa = M.satin(0xf0dfc0), st = [[60, 0x4aa8ff], [24, 0x3ee08a], [80, 0xff5a3a]].map(q => C.stream(root, q[0], q[1], .05)), rm = C.warm(.7), bx = add(root, K.rbox(.9, .8, .7, .05), M.satin(0xe8eef4), [-1.5, .45, 0]), fan = C.group(root), ch = C.barsS('Power (kW)', 1); for (const [w, h, d, x, y, z] of [[3.2, .12, 1.9, X, .06, 0], [.12, 2.1, 1.9, X - 1.55, 1.15, 0], [.12, 2.1, 1.9, X + 1.55, 1.15, 0]]) add(root, K.box(w, h, d), wa, [x, y, z]); add(root, K.box(3, 2.1, .08), rm, [X, 1.15, -.9]); for (const s of [-1, 1]) add(root, K.box(2.05, .1, 2.2), M.satin(0xb8483a), [X + s * .87, 2.68, 0], [0, 0, -s * .58]); add(root, K.rbox(1.2, .3, .6, .06), M.satin(0x3f7fc0), [X + .6, .4, -.3]); add(root, K.rbox(1.2, .5, .15, .06), M.satin(0x3f7fc0), [X + .6, .6, -.62]); for (let i = 0; i < 6; i++) add(root, K.rbox(.1, .7, .08, .02), M.satin(0xf4f1ea), [X - 1.1 + i * .14, .6, -.75]); fan.position.set(-1.5, .47, .37); add(fan, new T.TorusGeometry(.27, .03, 10, 36), M.dark()); for (let i = 0; i < 3; i++) add(fan, K.box(.5, .08, .02), M.metal(), null, [0, 0, i * Math.PI / 3]); C.stick(root, M.metal(0xc77a45, .4), .04).to([-1.05, .35, -.5], [X - 1.1, .35, -.6]); let S = {};
      return { chart: ch, dur: () => 7, draw(t, P) { const f = cop(P), H = f * P.w, c = H - P.w, k = Math.min(3, 60 / Math.max(H, 1)); st[0].put(c * k, t, [-3.4, .5, .2], [-1.95, .5, .2], .7); st[1].put(P.w * k, t, [-1.5, 2.4, .1], [-1.5, .9, .1], .25); st[2].put(H * k, t, [-1, .75, .2], [X - .2, 1, .2], .7); C.heatc(.35 + (P.i - 18) / 30, rm.color); fan.rotation.z = t * 9; S = { f, H, c, P }; ch.draw([['electricity', P.w, '#3ee08a'], ['from outside', c, '#4aa8ff'], ['to the house', H, '#ff5a3a']], Math.max(10, H)); },
        read: (t, P) => [{ h: F(S.H, 1) + ' kW', c: F(S.c, 1) + ' kW', f: F(S.f, 1), e: F(P.w, 1) + ' kW' }, 'motion', `${F(S.f, 1)} times the electricity`, `Ideal: ${P.i + 273} ÷ ${P.i - P.o} = ${F((P.i + 273) / (P.i - P.o), 1)}${P.g < 1 ? '; real machine: 45% of it.' : '.'}`],
        labels: [C.label(() => F(S.P.i, 0) + ' °C', () => [X + .3, 1.6, .2], 'amber', 3, 0), C.label(() => num(S.P.o, 0) + ' °C', () => [-2.8, 1.1, .2], 'cyan', 3, 0), C.label('electricity', () => [-1.5, 2.4, .1], undefined, 2, 12)] };
    }
  });
  C.missions(carnot, [
    ['Build an engine with exactly 50%.', P => near(eta(P), .5), { h: 600, c: 300 }],
    ['Find the highest efficiency that is possible here.', P => P.h === 700 && P.c === 250, { h: 700, c: 250 }],
    ['Find the lowest efficiency.', P => P.h === 400 && P.c === 350, { h: 400, c: 350 }],
    ['Get the most work in one cycle.', P => P.h === 700 && P.c === 250 && P.r === 3, { h: 700, c: 250, r: 3 }],
    ['Reach 50% with a hot plate of 500 K.', P => P.h === 500 && P.c === 250, { h: 500, c: 250 }]
  ], { defs: { h: 450, c: 300, r: 1.5 } });
})();
