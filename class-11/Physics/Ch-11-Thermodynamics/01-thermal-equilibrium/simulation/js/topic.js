/* Unit 1: Thermal equilibrium */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, tf = P => (P.a * P.x + P.b * P.y) / (P.a + P.b), near = (a, b, e = 1e-6) => Math.abs(a - b) < e, wall = {
    nav: 'The wall decides', title: 'When does the change stop?', env: 'lab', cam: { w: 7.6, h: 4.6, target: [0, 1.75, 0], dir: [.1, .14, 1] },
    explain: 'Two gases stand side by side. A wall of foam lets no heat through: each gas keeps its state. A copper wall lets heat pass: both states change until the temperatures are equal. Then nothing changes any more. That is thermal equilibrium.',
    params: [choice('w', 'Wall', [[1, 'Copper (diathermic)'], [0, 'Foam (adiabatic)']], 1), range('x', 'Temperature on the left', 200, 600, 50, 500, 'K'), range('a', 'Gas on the left', 1, 3, 1, 1, 'mol'), range('y', 'Temperature on the right', 200, 600, 50, 300, 'K'), range('b', 'Gas on the right', 1, 3, 1, 1, 'mol')],
    reads: { l: 'Left now', r: 'Right now', f: 'In equilibrium', q: 'Heat that passed' },
    steps: ['Use the copper wall and wait.', 'Repeat with foam.', 'Take three times as much gas on one side.'],
    remember: ['Equilibrium: pressure, volume, temperature and amount stay constant in time.', 'Diathermic wall: heat can pass. Adiabatic wall: it cannot.', 'Two systems in thermal equilibrium have the same temperature.', 'Their pressures and volumes can still be different.'],
    note: 'Gases of single atoms in fixed volumes, no losses to the room. The clip is speeded up.',
    auto: [[{ w: 1, x: 500, a: 1, y: 300, b: 1 }, 'Copper wall: both reach 400 K.'], [{ w: 0, x: 500, a: 1, y: 300, b: 1 }, 'Foam wall: nothing changes.'], [{ w: 1, x: 500, a: 1, y: 300, b: 3 }, 'More cold gas: both reach 350 K.']],
    make(root) {
      C.bench(root, 6.8, .7, 1.9); const bx = [[-3, -.14, .72, 2.5, -.7, .7], [.14, 3, .72, 2.5, -.7, .7]], g = bx.map(b => { add(root, K.box(b[1] - b[0], b[3] - b[2], 1.4), C.TUBE(), [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2, 0]).castShadow = false; return C.gas(root, 60, 0xffffff, .065); }), wa = [add(root, K.box(.24, 1.85, 1.46), M.satin(0xf4e6b8), [0, 1.62, 0]), add(root, K.box(.12, 1.85, 1.46), M.metal(0xc77a45, .4), [0, 1.62, 0])], ar = [0, 1, 2].map(() => C.vec3(root, 0xffd24a, .06).over()), ch = C.graph('Temperatures'); let S = {};
      return { chart: ch, dur: () => 9, draw(t, P) { const f = tf(P), e = P.w ? (t > 8.9 ? 0 : Math.exp(-t / 1.7)) : 1, z = P.w ? f : 0, A = P.w ? f + (P.x - f) * e : P.x, B = P.w ? f + (P.y - f) * e : P.y; [[A, P.a], [B, P.b]].forEach(([v, n], i) => { g[i].put(n * 18, bx[i], t * Math.sqrt(v / 300) * .8); C.heatc((v - 200) / 400, g[i].material.color); }); wa[0].visible = !P.w; wa[1].visible = !!P.w; const d = P.w ? A - B : 0, L = Math.sign(d) * Math.min(.6, .12 + Math.abs(d) * .002); ar.forEach((a, i) => { a.to([-L, 1.1 + i * .5, .75], [L, 1.1 + i * .5, .75]); if (Math.abs(d) < 3) a.visible = false; }); S = { A, B, f, d, q: P.w ? 12.47 * P.a * Math.abs(P.x - A) : 0 }; ch.draw({ x0: 0, x1: 9, y0: 200, y1: 600, nx: 3, ny: 4, xl: 'time', yl: 'K', lines: [[u => P.w ? f + (P.x - f) * Math.exp(-u / 1.7) : P.x, '#ff9a6b', 'left'], [u => P.w ? f + (P.y - f) * Math.exp(-u / 1.7) : P.y, '#5ab0ff', 'right']], dots: [[t, A, '#ffffff'], [t, B, '#ffffff']] }); },
        read: (t, P) => [{ l: F(S.A, 0) + ' K', r: F(S.B, 0) + ' K', f: P.w ? F(S.f, 0) + ' K' : 'not possible', q: F(S.q / 1e3, 2) + ' kJ' }, Math.abs(S.d) > 3 ? 'motion' : 'rest', !P.w ? 'The foam keeps them apart' : Math.abs(S.d) > 3 ? 'Not yet in equilibrium' : 'Thermal equilibrium', P.w ? `(${P.a} × ${P.x} + ${P.b} × ${P.y}) ÷ ${P.a + P.b} = ${F(S.f, 0)} K.` : 'Each gas is in its own equilibrium, but not with the other one.'],
        labels: [C.label(() => F(S.A, 0) + ' K', () => [-1.6, 2.5, .7], 'amber', 3, 16), C.label(() => F(S.B, 0) + ' K', () => [1.6, 2.5, .7], 'cyan', 3, 16), C.label(() => wa[1].visible ? 'copper' : 'foam', () => [0, 2.55, .7], undefined, 2, 26)] };
    }
  };
  C.activity(wall);

  const VK = [.04, .02, .002], VT = (P, i, m) => 25 + (P.T - 25) * Math.exp(-VK[i] * m), lost = (P, m) => 60 * (P.T - 25) / 75 * (1 - Math.exp(-.04 * m));
  C.activity({
    nav: 'What can get out?', title: 'Open, closed, isolated', env: 'studio', cam: { w: 7.4, h: 4.4, target: [0, 1.65, 0], dir: [.08, .2, 1] },
    explain: 'Three vessels with the same hot water. From the open pan steam and heat escape. From the closed pot only heat escapes. The flask lets almost nothing out. Physicists call them open, closed and isolated systems.',
    params: [range('T', 'Water at the start', 50, 100, 10, 90, '°C'), range('m', 'Look after', 0, 120, 10, 60, 'min')],
    reads: { a: 'Open pan', b: 'Closed pot', c: 'Flask', w: 'Water lost from the pan' },
    steps: ['Look after 60 minutes.', 'Which of them reaches equilibrium with the room first?', 'Is the flask perfectly isolated?'],
    remember: ['Open system: matter and energy cross the boundary.', 'Closed system: only energy crosses it.', 'Isolated system: neither crosses it.', 'Everything not isolated ends in equilibrium with its surroundings.'],
    note: 'Half a kilogram of water in each, room 25 °C. Cooling rates are typical values, not measurements.',
    auto: [[{ T: 90, m: 60 }, 'After one hour the pan is almost cold, the flask still hot.'], [{ T: 90, m: 120 }, 'After two hours pan and pot are near equilibrium.'], [{ T: 90, m: 0 }, 'Start: all the same.']],
    make(root) {
      C.bench(root, 6.6, .7, 1.9); const X = [-2, 0, 2], hw = X.map(() => C.warm(.4)), st = C.steam(root, 60), ar = X.map(() => [-1, 1].map(() => C.vec3(root, 0xffa03a, .045).over())), ch = C.graph('Temperature of the water'); const w = [C.col(root, .72, hw[0]), C.col(root, .5, hw[1]), C.col(root, .3, hw[2])]; C.pipeV(root, .75, .75, X[0], .72); for (const s of [-1, 1]) add(root, K.rbox(.35, .07, .16, .03), M.dark(), [X[0] + s * .9, 1.32, 0]); C.pipeV(root, .53, 1.15, X[1], .72); add(root, K.cyl(.58, .58, .07, 44), M.satin(0xd9483b), [X[1], 1.9, 0]); add(root, new T.SphereGeometry(.08, 20, 14), M.dark(), [X[1], 1.99, 0]); C.pipeV(root, .33, 1.6, X[2], .75); C.pipeV(root, .45, 1.75, X[2], .72); for (const y of [1, 1.6, 2.2]) add(root, new T.TorusGeometry(.45, .025, 10, 44), M.metal(), [X[2], y, 0], [Math.PI / 2, 0, 0]); add(root, K.cyl(.3, .34, .3, 36), M.satin(0x2f7df0), [X[2], 2.55, 0]); let S = {};
      return { chart: ch, dur: () => 6, draw(t, P) { const m = P.m * K.clamp(t / 5.4, 0, 1), v = [0, 1, 2].map(i => VT(P, i, m)), L = lost(P, m); w[0].put(X[0], .74, .74 + .5 * (1 - L / 500 * 2)); w[1].put(X[1], .74, 1.62); w[2].put(X[2], .77, 2.2); v.forEach((q, i) => { C.heatc(q / 100, hw[i].color); const a = Math.min(.8, (q - 25) * VK[i] * .28); ar[i].forEach((r, j) => { const s = j ? 1 : -1, x = X[i] + s * [.78, .56, .5][i]; r.to([x, 1.05, .3], [x + s * a, 1.05, .3]); }); }); st.put((v[0] - 35) / 70, t, X[0], 1.3, .6, 1.3); S = { v, m, L }; ch.draw({ x0: 0, x1: 120, y0: 0, y1: 100, nx: 6, ny: 5, xl: 'time (min)', yl: '°C', lines: ['open', 'closed', 'flask'].map((l, i) => [q => VT(P, i, q), ['#ffb05c', '#ff6f6f', '#5ab0ff'][i], l]), dots: v.map(q => [m, q, '#ffffff']) }); },
        read: (t, P) => [{ a: F(S.v[0], 0) + ' °C', b: F(S.v[1], 0) + ' °C', c: F(S.v[2], 0) + ' °C', w: F(S.L, 0) + ' g' }, S.m < P.m ? 'motion' : 'rest', `After ${F(S.m, 0)} minutes`, `The pan lost ${F(S.L, 0)} g of water and much heat; the pot lost only heat.`],
        labels: [C.label('open', () => [X[0], .85, .8], 'amber', 2, -26), C.label('closed', () => [X[1], .85, .6], undefined, 2, -26), C.label('isolated (nearly)', () => [X[2], .85, .5], 'cyan', 2, -26), ...X.map((x, i) => C.label(() => F(S.v[i], 0) + ' °C', () => [x, [1.05, 1.3, 1.6][i], [.75, .55, .5][i]], 'amber', 3, 0))] };
    }
  });

  C.activity({
    nav: 'A wall that moves', title: 'Equal pressure, equal temperature', env: 'workshop', cam: { w: 7.8, h: 4.2, target: [0, 1.55, 0], dir: [.1, .16, 1] },
    explain: 'Now the copper wall can slide without friction. Two things settle: the pressures become equal and the temperatures become equal. In the end each gas takes a share of the space that fits its number of moles.',
    params: [choice('w', 'Wall', [[1, 'Free to slide'], [0, 'Locked']], 1), range('a', 'Gas on the left', 1, 4, 1, 1, 'mol'), range('x', 'Temperature on the left', 200, 600, 50, 600, 'K'), range('b', 'Gas on the right', 1, 4, 1, 2, 'mol'), range('y', 'Temperature on the right', 200, 600, 50, 300, 'K')],
    reads: { p: 'Pressure left', q: 'Pressure right', v: 'Volume left : right', t: 'Final temperature' },
    steps: ['Lock the wall. Are the pressures equal at the end?', 'Let it slide.', 'Predict where the wall stops for 1 mol and 4 mol.'],
    remember: ['Mechanical equilibrium: equal pressures, the wall does not move.', 'Thermal equilibrium: equal temperatures, no heat flows.', 'Both together: V₁/V₂ = n₁/n₂.', 'A system is in thermodynamic equilibrium only if nothing changes in any way.'],
    note: 'Box of 100 L, insulated outside, gases of single atoms. Pressure is taken to settle much faster than temperature.',
    auto: [[{ w: 0, a: 1, x: 600, b: 2, y: 300 }, 'Locked: equal temperature, unequal pressure.'], [{ w: 1, a: 1, x: 600, b: 2, y: 300 }, 'Free: the wall ends at one third.'], [{ w: 1, a: 4, x: 300, b: 1, y: 300 }, '4 mol against 1 mol: 80 L and 20 L.']],
    make(root) {
      C.bench(root, 7, .7, 1.8); const X0 = -3, W = 6, Y = [.74, 2.3], g = [0, 1].map(() => C.gas(root, 60, 0xffffff, .065)), wl = add(root, K.box(.12, 1.54, 1.36), M.metal(0xc77a45, .4)), pin = add(root, K.cyl(.05, .05, .5, 14), M.paint(0xd9302b)); add(root, K.box(W + .1, 1.6, 1.4), C.TUBE(), [0, 1.52, 0]).castShadow = false; add(root, K.box(W + .1, .05, 1.44), M.metal(), [0, .72, 0]); let S = {};
      return { dur: () => 9, draw(t, P) { const f = tf(P), e = t > 8.8 ? 0 : Math.exp(-t / 2), A = f + (P.x - f) * e, B = f + (P.y - f) * e, go = K.smooth((t - .4) / 1.2), eq = P.a * A / (P.a * A + P.b * B), u = P.w ? .5 + (eq - .5) * go : .5, x = X0 + W * u; g[0].put(P.a * 14, [X0, x - .06, ...Y, -.66, .66], t * Math.sqrt(A / 300) * .8); g[1].put(P.b * 14, [x + .06, X0 + W, ...Y, -.66, .66], t * Math.sqrt(B / 300) * .8); C.heatc((A - 200) / 400, g[0].material.color); C.heatc((B - 200) / 400, g[1].material.color); wl.position.set(x, 1.52, 0); pin.visible = !P.w; pin.position.set(x, 2.5, 0); S = { A, B, f, x, u, p: P.a * C.R * A / (100 * u), q: P.b * C.R * B / (100 * (1 - u)) }; },
        read: (t, P) => [{ p: F(S.p, 0) + ' kPa', q: F(S.q, 0) + ' kPa', v: F(S.u * 100, 0) + ' L : ' + F(100 - S.u * 100, 0) + ' L', t: F(S.f, 0) + ' K' }, t < 8.8 ? 'motion' : 'rest', P.w ? `The wall stops at ${F(100 * P.a / (P.a + P.b), 0)} L` : Math.abs(P.a - P.b) < .1 ? 'Equal pressures even with a locked wall' : 'Locked: the pressures stay different', P.w ? `V₁/V₂ = n₁/n₂ = ${P.a}/${P.b}.` : `At ${F(S.f, 0)} K: ${F(P.a * C.R * S.f / 50, 0)} kPa against ${F(P.b * C.R * S.f / 50, 0)} kPa.`],
        labels: [C.label(() => F(S.A, 0) + ' K', () => [(X0 + S.x) / 2, 2.3, .7], 'amber', 3, 14), C.label(() => F(S.B, 0) + ' K', () => [(S.x + X0 + W) / 2, 2.3, .7], 'cyan', 3, 14)] };
    }
  });
  C.missions(wall, [
    ['Let 500 K and 300 K meet with equal amounts.', P => P.w === 1 && P.a === P.b && P.x + P.y === 800 && Math.abs(P.x - P.y) === 200, { w: 1, x: 500, a: 1, y: 300, b: 1 }],
    ['Keep a gas of 600 K beside one of 200 K without any change.', P => P.w === 0 && P.x + P.y === 800 && Math.abs(P.x - P.y) === 400, { w: 0, x: 600, y: 200 }],
    ['Reach an equilibrium at 300 K from 600 K and 200 K.', P => P.w === 1 && near(tf(P), 300) && P.x + P.y === 800 && Math.abs(P.x - P.y) === 400, { w: 1, x: 600, a: 1, y: 200, b: 3 }],
    ['Have equilibrium from the very start, with a copper wall.', P => P.w === 1 && P.x === P.y, { w: 1, x: 400, y: 400 }],
    ['Reach 550 K with 600 K on the left and 400 K on the right.', P => P.w === 1 && P.x === 600 && P.y === 400 && near(tf(P), 550), { w: 1, x: 600, a: 3, y: 400, b: 1 }]
  ], { defs: { w: 1, x: 450, a: 2, y: 250, b: 1 } });
})();
