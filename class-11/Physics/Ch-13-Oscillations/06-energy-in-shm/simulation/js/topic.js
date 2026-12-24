/* Unit 6: Energy in SHM */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, W = 2 * Math.PI, near = (a, b, e = 1e-3) => Math.abs(a - b) < e, En = P => .5 * P.k * (P.A / 100) ** 2, vm = P => P.A / 100 * Math.sqrt(P.k / P.m), swap = {
    nav: 'Energy goes to and fro', title: 'Two tanks, one amount of energy', env: 'lab', cam: { w: 7.6, h: 4.2, target: [.2, 1.45, 0], dir: [.06, .15, 1] },
    explain: 'At the edge all the energy is in the spring. In the middle all of it is in the motion. In between it flows from one to the other, twice in every period. The sum never changes. It depends on the square of the amplitude.',
    params: [range('m', 'Mass', 1, 4, .5, 2, 'kg', 1), range('k', 'Spring constant k', 50, 400, 50, 200, 'N/m'), range('A', 'Amplitude A', 5, 30, 5, 20, 'cm')],
    reads: { k: 'Kinetic energy', u: 'Energy in the spring', e: 'Total energy ½kA²', v: 'Largest speed' },
    steps: ['Watch both tanks through one full period.', 'Double the amplitude. What happens to E?', 'Change only the mass. Does E change?'],
    remember: ['K = ½mv² = ½kA² sin² ωt, U = ½kx² = ½kA² cos² ωt.', 'E = K + U = ½kA² = ½mω²A².', 'K and U change with twice the frequency of x.', 'Averaged over a period, K and U are equal: E/2 each.'],
    note: 'No friction. Time is shown 3 times slower than real. The tanks show parts of the total energy.',
    auto: [[{ m: 2, k: 200, A: 20 }, '4 J flow between spring and motion.'], [{ m: 2, k: 200, A: 10 }, 'Half the amplitude: only 1 J.'], [{ m: 4, k: 200, A: 20 }, 'More mass: slower, but still 4 J.']],
    make(root) {
      const s = 4, y = .5, x0 = -1; C.track1(root, -3.4, 4.9, y); const c = C.scart(root, 0x2f7df0, -3.4, y), ld = C.kg(root, 0x5b6675), a = C.tube1(root, 2.3, .5, 2, 0x3ee08a), b = C.tube1(root, 3.2, .5, 2, 0x5a9cff), ch = C.graph('Energy against time'); C.stick(root, 0xffd24a, .012).to([x0, .52, .68], [x0, .8, .68]); let S = {};
      return { chart: ch, dur: () => 10, draw(t, P) { const w = Math.sqrt(P.k / P.m), r = t / 3, q = w * r, x = P.A / 100 * Math.cos(q), E = En(P), k = Math.sin(q) ** 2; ld.size(P.m); c.put(x0 + x * s); ld.position.set(x0 + x * s, y + .4 + ld.h, 0); a.set(k); b.set(1 - k); S = { x, K: E * k, U: E * (1 - k), E, w, h: ld.h }; const mx = C.nice(E * 1.05), tt = 10 / 3; ch.draw({ x0: 0, x1: 3.2, y0: 0, y1: mx, nx: 4, ny: 4, xd: 1, yd: C.decs(mx), xl: 'real time (s)', yl: 'energy (J)', lines: [[u => E * Math.sin(w * u) ** 2, '#3ee08a', 'motion'], [u => E * Math.cos(w * u) ** 2, '#5a9cff', 'spring'], [u => E, '#ffd24a', 'sum']], dots: [[r, S.K, '#3ee08a'], [r, S.U, '#5a9cff']] }); },
        read: (t, P) => [{ k: F(S.K, 2) + ' J', u: F(S.U, 2) + ' J', e: F(S.E, 2) + ' J', v: F(vm(P), 2) + ' m/s' }, 'motion', `${F(S.K, 2)} J + ${F(S.U, 2)} J = ${F(S.E, 2)} J`, `E = ½ × ${P.k} × ${F(P.A / 100, 2)}² = ${F(S.E, 2)} J. T = ${F(W / S.w, 2)} s; the energy swaps every ${F(W / S.w / 2, 2)} s.`],
        labels: [C.label(() => F(S.K, 2) + ' J', () => [2.3, 2.6, .2], 'cyan', 3, 10), C.label(() => F(S.U, 2) + ' J', () => [3.2, 2.6, .2], 'cyan', 3, 10), C.label('motion', () => [2.3, .25, .4], undefined, 2, 0), C.label('spring', () => [3.2, .25, .4], undefined, 2, 0), C.label(() => F(LAB.app.sim.P.m, 1) + ' kg', () => [x0 + S.x * s, y + .4 + S.h / 2, .35], undefined, 1, 0)] };
    }
  };
  C.activity(swap);

  const QP = [[1, 'A'], [Math.sqrt(.75), '0.87 A'], [Math.SQRT1_2, '0.71 A'], [.5, 'A/2'], [0, '0']];
  C.activity({
    nav: 'The energy valley', title: 'Where is the energy at place x?', env: 'park', cam: { w: 7.2, h: 4.6, target: [0, 1.85, 0], dir: [.06, .14, 1] },
    explain: 'The curve ½kx² is a valley. The yellow line is the total energy. The ball can go only where the valley is below the line. The blue bar is stored energy, the green bar above it is energy of motion. At A/2 only one quarter is stored!',
    params: [range('A', 'Amplitude A', 10, 50, 10, 40, 'cm'), choice('k', 'Spring constant (N/m)', [[100, '100'], [200, '200'], [400, '400']], 200), choice('q', 'Stop the ball at', QP, .5)],
    reads: { u: 'Stored energy U', k: 'Energy of motion K', e: 'Total energy', s: 'Stored part' },
    steps: ['Stop the ball at A/2.', 'Find the place where K = U.', 'Change A: does the part at A/2 change?'],
    remember: ['Stored part: (x/A)². Part in motion: 1 − (x/A)².', 'At A/2: 25% stored, 75% motion.', 'K = U at x = A/√2 = 0.71 A.', 'At ±A the ball turns back: there K = 0.'],
    note: 'The height of the valley stands for energy, not for a real hill. The ball starts at the right edge and stops at the chosen place.',
    auto: [[{ A: 40, k: 200, q: .5 }, 'At A/2: 4 J stored, 12 J motion.'], [{ A: 40, k: 200, q: Math.SQRT1_2 }, 'At 0.71 A: half and half.'], [{ A: 40, k: 200, q: 0 }, 'In the middle: all motion.'], [{ A: 40, k: 400, q: .5 }, 'Stiffer spring: steeper valley, same parts.']],
    make(root) {
      const s = 5.2, H = 2.7 / 50, B = .5, hs = [100, 200, 400].map(k => { const pts = []; for (let i = 0; i <= 80; i++) { const x = -.55 + 1.1 * i / 80, u = .5 * k * x * x; pts.push([x * s, B + Math.min(u, 54) * H]); } pts.push([.55 * s, 0], [-.55 * s, 0]); return [k, C.slab(root, pts, 1, M.satin(0x5f8f8a))]; }), ba = add(root, new T.SphereGeometry(.15, 36, 26), M.paint(0xd9483b)), el = C.stick(root, 0xffd24a, .02), ub = add(root, K.box(.1, 1, .04), new T.MeshBasicMaterial({ color: 0x4a90ff })), kb = add(root, K.box(.1, 1, .04), new T.MeshBasicMaterial({ color: 0x3ee08a })), ch = C.graph('Energy against place'); ub.castShadow = kb.castShadow = false; const bar = (m, x, a, b) => { m.visible = b - a > .005; m.scale.y = Math.max(.001, b - a); m.position.set(x, (a + b) / 2, .54); }; let S = {};
      return { chart: ch, dur: () => 6, draw(t, P) { hs.forEach(([k, m]) => { m.visible = k === P.k; }); const A = P.A / 100, th = P.q === 1 ? W : Math.acos(P.q), u = K.clamp(t / 4.5, 0, 1), x = A * Math.cos(th * u), U = .5 * P.k * x * x, E = .5 * P.k * A * A, X = x * s, sl = P.k * x * H / s, yb = B + U * H; ba.position.set(X, yb + .15 * Math.sqrt(1 + sl * sl), .3); ba.rotation.z = -X / .15; el.to([-A * s, B + E * H, .54], [A * s, B + E * H, .54]); bar(ub, X, B, yb); bar(kb, X, yb, B + E * H); S = { x, U, E, u, X, eY: B + E * H, r: U / E }; const mx = C.nice(E * 1.1); ch.draw({ x0: -50, x1: 50, y0: 0, y1: mx, nx: 4, ny: 4, yd: C.decs(mx), xl: 'x (cm)', yl: 'energy (J)', lines: [[q => .5 * P.k * (q / 100) ** 2, '#5a9cff', 'U = ½kx²'], [q => E, '#ffd24a', 'total', null, -P.A, P.A]], segs: [[x * 100, 0, x * 100, U, '#4a90ff', 7], [x * 100, U, x * 100, E, '#3ee08a', 7]], dots: [[x * 100, U, '#ffffff']] }); },
        read: (t, P) => [{ u: F(S.U, 2) + ' J', k: F(S.E - S.U, 2) + ' J', e: F(S.E, 1) + ' J', s: F(S.r * 100, 0) + '%' }, S.u < 1 ? 'motion' : 'rest', `Stored ${F(S.r * 100, 0)}%, in motion ${F(100 - S.r * 100, 0)}%`, `U = ½ × ${P.k} × ${F(Math.abs(S.x), 3)}² = ${F(S.U, 2)} J of ${F(S.E, 1)} J.`],
        labels: [C.label(() => 'total ' + F(S.E, 1) + ' J', () => [-1.2, S.eY, .55], 'amber', 3, 14), C.label(() => 'x = ' + num(S.x * 100, 0) + ' cm', () => [S.X, B - .15, .6], 'cyan', 3, -10)] };
    }
  });

  C.activity({
    nav: 'Drop a block', title: 'A block lands on the moving cart', env: 'workshop', cam: { w: 7, h: 4.6, target: [-.1, 1.7, 0], dir: [.08, .14, 1] },
    explain: 'A cart of 1 kg oscillates. Then a block drops on it and sticks. If it lands at the edge, where the cart stands still, no energy is lost: the amplitude stays. If it lands in the middle, at full speed, friction drags the block along, and the amplitude gets smaller.',
    params: [range('k', 'Spring constant k', 20, 100, 10, 40, 'N/m'), range('b', 'Mass of the block', .5, 3, .5, 1, 'kg', 1), choice('w', 'It lands', [[0, 'in the middle'], [1, 'at the edge']], 0)],
    reads: { a: 'Amplitude before / after', t: 'Period before / after', e: 'Energy before / after', l: 'Energy lost' },
    steps: ['Drop 1 kg in the middle.', 'Drop it at the edge. What is different?', 'Why does the period change in both cases?'],
    remember: ['In the middle: momentum is kept, Mv = (M + m)v′.', 'New amplitude A′ = A√(M/(M + m)).', 'At the edge: v = 0, so A and E stay.', 'In both cases T′ = 2π√((M + m)/k): longer.'],
    note: 'Cart 1 kg, amplitude 30 cm. The block sticks at once. Shown 1.5 times slower than real. Falling only adds a force downwards, which the table carries.',
    auto: [[{ k: 40, b: 1, w: 0 }, 'In the middle: 30 cm shrink to 21 cm.'], [{ k: 40, b: 1, w: 1 }, 'At the edge: still 30 cm.'], [{ k: 40, b: 3, w: 0 }, 'A heavy block in the middle: half the amplitude.']],
    make(root) {
      const s = 5, y = .5; C.track1(root, -3.2, 6.2, y); C.gantry(root, 5.8, 3.4, -.75, .5); const c = C.scart(root, 0xd9483b, -3.2, y), bl = add(root, K.rbox(1, 1, 1, .06), M.wood()), hk = C.stick(root, M.metal(), .02), rail = C.stick(root, M.satin(0x566274), .05), ch = C.graph('Place of the cart'), mk = C.stick(root, 0xffd24a, .012); mk.to([0, .52, .68], [0, .8, .68]); let S = {};
      return { chart: ch, dur: () => 12, draw(t, P) { const r = t / 1.5, w = Math.sqrt(P.k), T0 = W / w, n = Math.max(1, Math.ceil((1.4 - (P.w ? 0 : .25) * T0) / T0)), td = (n + (P.w ? 0 : .25)) * T0, w2 = Math.sqrt(P.k / (1 + P.b)), A2 = P.w ? .3 : .3 / Math.sqrt(1 + P.b), f = q => q < td ? .3 * Math.cos(w * q) : P.w ? .3 * Math.cos(w2 * (q - td)) : -A2 * Math.sin(w2 * (q - td)), x = f(r), z = .34 * Math.cbrt(P.b), xd = P.w ? 1.5 : 0, H = 2.4, on = r >= td, fall = K.clamp((r - td + .5) / .5, 0, 1), by = on ? y + .4 : y + .4 + (H - y - .4) * (1 - fall * fall); c.put(x * s); bl.scale.setScalar(z); bl.position.set(on ? xd + (x - (P.w ? .3 : 0)) * s : xd, by + z / 2, 0); rail.to([xd, 3.4, -.75], [xd, 3.4, 0]); hk.to([xd, 3.4, 0], [xd, H + z, 0]); S = { x, on, A2, T0, T2: W / w2, E: .5 * P.k * .09, E2: .5 * P.k * A2 * A2, p: bl.position, z, X: x * s }; ch.draw({ x0: 0, x1: 8, y0: -30, y1: 30, nx: 4, ny: 4, xl: 'real time (s)', yl: 'x (cm)', lines: [[q => 30 * Math.cos(w * q), '#3b5f94', 'without block', [5, 7]], [q => f(q) * 100, '#ffd24a', 'cart']], segs: [[td, -30, td, 30, '#ff8a5c', 2, [6, 6]]], dots: [[r, x * 100, '#ffffff']] }); },
        read: (t, P) => [{ a: S.on ? `30 / ${F(S.A2 * 100, 1)} cm` : '30 cm', t: S.on ? `${F(S.T0, 2)} / ${F(S.T2, 2)} s` : F(S.T0, 2) + ' s', e: S.on ? `${F(S.E, 2)} / ${F(S.E2, 2)} J` : F(S.E, 2) + ' J', l: S.on ? F((1 - S.E2 / S.E) * 100, 0) + '%' : '…' }, S.on ? 'rest' : 'motion', !S.on ? 'Before the drop' : P.w ? 'The amplitude stays 30 cm' : `The amplitude shrinks to ${F(S.A2 * 100, 1)} cm`, P.w ? 'At the edge the cart stands still for a moment: nothing is dragged along, so no energy is lost.' : `A′ = 30 × √(1 ÷ ${F(1 + P.b, 1)}) = ${F(S.A2 * 100, 1)} cm. Lost to friction: ${F(P.b / (1 + P.b) * 100, 0)}%.`],
        labels: [C.label(() => F(LAB.app.sim.P.b, 1) + ' kg', () => [S.p.x, S.p.y + S.z / 2, 0], 'amber', 3, 16), C.label('1 kg', () => [S.X, y + .3, .4], 'cyan', 2, 0)] };
    }
  });
  C.missions(swap, [
    ['Amplitude 10 cm: store exactly 1 J.', P => P.A === 10 && near(En(P), 1), { m: 2, k: 200, A: 10 }],
    ['Spring of 100 N/m: reach a total energy of 4.5 J.', P => P.k === 100 && near(En(P), 4.5), { m: 2, k: 100, A: 30 }],
    ['Mass 1 kg, amplitude 20 cm: largest speed 2 m/s.', P => P.m === 1 && P.A === 20 && near(vm(P), 2), { m: 1, k: 100, A: 20 }],
    ['Find the largest energy this machine can hold.', P => P.k === 400 && P.A === 30, { m: 2, k: 400, A: 30 }],
    ['Mass 4 kg, spring 400 N/m: largest speed 1 m/s.', P => P.m === 4 && P.k === 400 && near(vm(P), 1), { m: 4, k: 400, A: 10 }]
  ], { defs: { m: 2.5, k: 150, A: 15 } });
})();
