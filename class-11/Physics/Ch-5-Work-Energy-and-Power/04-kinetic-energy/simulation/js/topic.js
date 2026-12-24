/* Unit 4: Kinetic energy */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, G } = C, Fb = 5000;
  const KE = (m, v) => .5 * m * v * v, brk = {
    nav: 'Braking race', title: 'Double the speed, four times the energy', env: 'city', cam: { w: 11, h: 5, target: [0, 1.4, 0], dir: C.SIDE },
    explain: 'Two cars start to brake at the same line with the same braking force of 5000 N. The one with more kinetic energy needs a longer road. Is mass or speed more important?',
    params: [range('a', 'Mass of the red car', 500, 2000, 250, 1000, 'kg'), range('u', 'Speed of the red car', 5, 30, 5, 20, 'm/s'), range('b', 'Mass of the blue car', 500, 2000, 250, 1000, 'kg'), range('w', 'Speed of the blue car', 5, 30, 5, 10, 'm/s')],
    reads: { k: 'K red, K blue', d: 'Braking distance red, blue', r: 'Energy ratio red ÷ blue', s: 'Red speed in km/h' },
    steps: ['Give both cars the same mass and double one speed.', 'Give both the same speed and double one mass.', 'Find two different cars with the same braking distance.'],
    remember: ['K = ½mv². A scalar, never negative. Unit: joule.', 'Double mass: 2 times K. Double speed: 4 times K.', 'Braking distance = K/F, so it grows with v². This is why speed limits matter.', 'K depends on the frame of the observer, just as velocity does.'],
    note: 'Same steady braking force for both. The clip is shortened when the stop takes long.',
    auto: [[{ a: 1000, u: 20, b: 1000, w: 10 }, 'Double speed: four times the distance.'], [{ a: 2000, u: 10, b: 1000, w: 10 }, 'Double mass: only twice the distance.'], [{ a: 2000, u: 10, b: 500, w: 20 }, 'Different cars, equal energy: they stop at the same mark.']],
    make(root) {
      C.road(root, 3, 60, 0); const tr = C.track(root, -2.2, 5.9, 2), A = C.auto(root, 0xd9483b, .36, 'student'), B = C.auto(root, 0x2f7df0, .36, 'observer'), chart = C.barsS('Kinetic energy (kJ)', 0), fa = C.force(root, 0xff5a4a, 'brake', .04), fb = C.force(root, 0xff5a4a, 'brake', .04), ln = add(root, K.box(.06, .02, 2.8), M.satin(0xffffff), [-2.2, .06, 0]); let ka = 0, kb = 0;
      const st = (m, v) => ({ T: m * v / Fb, d: KE(m, v) / Fb });
      return { chart, dur: () => 5, draw(t, P) { const a = st(P.a, P.u), b = st(P.b, P.w), Tm = Math.max(a.T, b.T), q = (t - .8) / 3.8 * Tm; tr.fit(0, Math.max(a.d, b.d)); const pos = (m, v, s) => q < 0 ? v * q : v * Math.min(q, s.T) - .5 * Fb / m * Math.min(q, s.T) ** 2, xa = tr.X(Math.max(-1.7 / tr.k, pos(P.a, P.u, a))), xb = tr.X(Math.max(-1.7 / tr.k, pos(P.b, P.w, b))); A.put(xa, -.75, 1); B.put(xb, .75, 1); const e = s => K.clamp(1 - Math.max(0, q) / s.T, 0, 1) ** 2; ka = KE(P.a, P.u) * e(a) / 1000; kb = KE(P.b, P.w) * e(b) / 1000; fa.put(xa - 1.5, .5, -.4, q > 0 && q < a.T ? -.7 : .001, 0); fb.put(xb - 1.5, .5, 1.2, q > 0 && q < b.T ? -.7 : .001, 0); chart.draw([['red', ka, '#ff7d6e'], ['blue', kb, '#5ab0ff']], Math.max(KE(P.a, P.u), KE(P.b, P.w)) / 1000); },
        read: (t, P, done) => { const a = KE(P.a, P.u), b = KE(P.b, P.w); return [{ k: `${F(a / 1000, 1)}, ${F(b / 1000, 1)} kJ`, d: `${F(a / Fb, 1)}, ${F(b / Fb, 1)} m`, r: F(a / b, 2), s: F(P.u * 3.6, 0) + ' km/h' }, done ? 'rest' : 'info', done ? (a === b ? 'Same energy, same distance' : `${a > b ? 'Red' : 'Blue'} needs ${F(Math.max(a / b, b / a), 1)} times the road`) : t < .8 ? 'Coming up to the line' : 'Braking', `½ × ${P.a} × ${P.u}² = ${F(a / 1000, 1)} kJ for red, ½ × ${P.b} × ${P.w}² = ${F(b / 1000, 1)} kJ for blue.`]; },
        labels: [fa.lab('amber', 1, 8), fb.lab('amber', 1, 8), C.label('brakes on', () => [-2.2, .06, 1.4], undefined, 1, -26)] };
    }
  };
  C.activity(brk);

  const OB = [['Car', 2000, 25, '2000 kg', '25 m/s'], ['Runner', 70, 10, '70 kg', '10 m/s'], ['Small fast ball', .05, 200, '50 g', '200 m/s'], ['Stone after a 10 m fall', 1, 14, '1 kg', '14 m/s'], ['Raindrop', 3.5e-5, 9, '0.035 g', '9 m/s'], ['Air molecule', 1e-26, 500, '10⁻²⁶ kg', '500 m/s']];
  C.activity({
    nav: 'Energy ladder', title: 'From an air molecule to a car', env: 'lab', cam: { w: 9.6, h: 5.6, target: [0, 2.45, 0], dir: [.06, .1, 1] },
    explain: 'Kinetic energies in nature cover an enormous range. On this ladder every step up means ten times more energy. Choose a body and change its speed.',
    params: [choice('o', 'Body', OB.map((q, i) => [i, q[0]]), 0), choice('s', 'Speed', [[.5, 'Half'], [1, 'Normal'], [2, 'Double'], [10, '10 times']], 1)],
    reads: { m: 'Mass', v: 'Speed', k: 'Kinetic energy', c: 'Compared with normal' },
    steps: ['Guess the order of the six bodies first.', 'Double a speed. How far does the marker move?', 'Make it ten times as fast. How many steps up?'],
    remember: ['Car 6 × 10⁵ J, runner 3.5 × 10³ J, small fast ball 10³ J, stone 10² J.', 'Raindrop 1.4 × 10⁻³ J, air molecule about 10⁻²¹ J.', 'Ten times the speed lifts the energy by two steps, a factor of 100.', 'One molecule has very little energy, but a room holds about 10²⁷ of them.'],
    note: 'Bodies are not drawn to one scale. Values follow the usual textbook table.',
    auto: [[{ o: 0, s: 1 }, 'Car: 625 kJ.'], [{ o: 1, s: 1 }, 'Runner: 3500 J.'], [{ o: 4, s: 1 }, 'Raindrop: about a thousandth of a joule.'], [{ o: 5, s: 1 }, 'Air molecule: about 10⁻²¹ J.'], [{ o: 5, s: 10 }, 'Ten times faster: two steps up.']],
    make(root) {
      const lo = -22, hi = 8, Y = e => .45 + (e - lo) / (hi - lo) * 4.4, X = .4; add(root, K.rbox(.1, 4.7, .1, .02), M.metal(0x8d99a6, .4), [X - .4, 2.6, 0]); add(root, K.rbox(.1, 4.7, .1, .02), M.metal(0x8d99a6, .4), [X + .4, 2.6, 0]); for (let e = lo; e <= hi; e++) add(root, K.cyl(.025, .025, .8, 10), M.satin(e % 5 ? 0x6b7785 : 0xe0a92e), [X, Y(e), 0], [0, 0, Math.PI / 2]); add(root, K.rbox(2.2, .3, 1.4, .04), M.dark(), [-2.9, .5, 0]); add(root, K.cyl(.1, .1, .35, 14), M.dark(), [-2.9, .2, 0]);
      const gs = OB.map((_, i) => { const g = C.group(root); g.position.set(-2.9, .65, 0); if (i === 0) { const c = C.auto(g, 0xd9483b, .42, 'student'); c.box.position.set(0, 0, 0); } if (i === 1) { const m = C.person(g, 'student'); m.put(0, 0, 0, { face: 0 }); m.walk(.6, 1.1); } if (i === 2) C.ball(g, 0x8fa0b3, .14).position.y = .5; if (i === 3) add(g, new T.DodecahedronGeometry(.32, 0), M.matte(0x8a7f72), [0, .4, 0]); if (i === 4) { add(g, new T.SphereGeometry(.24, 30, 20), M.glass(0x4aa3e0, .85), [0, .5, 0]); add(g, new T.ConeGeometry(.2, .42, 26), M.glass(0x4aa3e0, .85), [0, .8, 0]); } if (i === 5) for (const x of [-.18, .18]) C.ball(g, 0x3a78d8, .26).position.set(x, .5, 0); return g; }), mk = C.ball(root, 0x3ee0c4, .13), oth = OB.map((o, i) => { const b = C.ball(root, 0xffc22e, .07); b.position.set(X, Y(Math.log10(KE(o[1], o[2]))), .12); return b; }), st = C.stick(root, 0x3ee0c4, .015); let y = 0, E = 0, P0 = null;
      return { dur: () => 2.2, draw(t, P) { P0 = P; const o = OB[P.o]; E = KE(o[1], o[2] * P.s); const n = Math.log10(KE(o[1], o[2])), e = Math.log10(E); y = Y(n + (e - n) * K.smooth(t / 1.4)); mk.position.set(X, y, .16); gs.forEach((g, i) => { g.visible = i === P.o; }); st.to([-2.3, 1.2, .1], [X, y, .16]); },
        read: (t, P) => { const o = OB[P.o]; return [{ m: o[3], v: C.sci && o[2] * P.s >= 1000 ? F(o[2] * P.s, 0) + ' m/s' : F(o[2] * P.s, o[2] * P.s % 1 ? 1 : 0) + ' m/s', k: C.sci(E, 1) + ' J', c: F(P.s * P.s, P.s < 1 ? 2 : 0) + ' times' }, 'rest', `${o[0]}: ${C.sci(E, 1)} J`, P.s === 1 ? `½ × ${o[3]} × (${o[4]})².` : `Speed × ${P.s}, energy × ${F(P.s * P.s, P.s < 1 ? 2 : 0)}.`]; },
        labels: [...OB.map((o, i) => C.label(() => P0.o === i ? '' : o[0].split(' after')[0], () => [X + (i % 2 ? 1.1 : .95), oth[i].position.y, .1], undefined, 1, 0)), C.label(() => OB[P0.o][0].split(' after')[0], () => [X - 1, y, .16], 'cyan', 3, 0), C.label('1 J', () => [X - .75, Y(0), 0], 'amber', 1, 0)] };
    }
  });

  C.activity({
    nav: 'Time or distance?', title: 'Same push: equal momentum or equal energy?', env: 'park', cam: { w: 11, h: 5, target: [0, 1.4, 0], dir: C.SIDE },
    explain: 'The same constant force acts on a light and a heavy sledge on smooth ice. Compare them once after the same time, and once after the same distance.',
    params: [range('a', 'Mass of the red sledge', 1, 4, 1, 1, 'kg'), range('b', 'Mass of the blue sledge', 1, 9, 1, 4, 'kg'), choice('s', 'Compare after', [[0, 'The same time, 2 s'], [1, 'The same distance, 4 m']], 0)],
    reads: { x: 'Distance red, blue', p: 'Momentum red, blue', k: 'Kinetic energy red, blue', v: 'Speed red, blue' },
    steps: ['Compare after 2 s. Which quantity is equal?', 'Compare after 4 m. Which one is equal now?', 'Explain the result with Ft and with Fd.'],
    remember: ['Same force, same time: equal momentum, since Δp = FΔt.', 'Same force, same distance: equal kinetic energy, since ΔK = Fd.', 'K = p²/(2m). With equal momentum the lighter body has more kinetic energy.', 'Force × time gives momentum. Force × distance gives energy.'],
    note: 'Force of 4 N on each sledge, both start from rest. In the distance test each sledge is frozen at 4 m.',
    auto: [[{ a: 1, b: 4, s: 0 }, 'Same time: equal momentum, but red has 4 times the energy.'], [{ a: 1, b: 4, s: 1 }, 'Same distance: equal energy, 16 J each.'], [{ a: 1, b: 9, s: 1 }, 'Even 1 kg and 9 kg: again 16 J each.']],
    make(root) {
      C.ice(root, 40, 3.6); const tr = C.track(root, -3.2, 6.4, 2), mk = c => { const g = C.group(root); add(g, K.rbox(1.1, .08, .6, .03), M.paint(c), [0, .2, 0]); for (const z of [-.24, .24]) add(g, K.rbox(1.25, .05, .05, .02), M.metal(), [.04, .06, z]); g.b = Array.from({ length: 9 }, (_, i) => add(g, K.rbox(.24, .22, .4, .03), M.satin(0x93a1b1), [(i % 3 - 1) * .28, .36 + (i / 3 | 0) * .24, 0])); return g; }, A = mk(0xd9483b), B = mk(0x2f7df0), fa = C.force(root, 0x3ee08a, '4 N', .05), fb = C.force(root, 0x3ee08a, '4 N', .05), chart = C.barsS('Kinetic energy (J)', 1), ln = add(root, K.box(.06, .02, 3.4), M.paint(0xe0a92e), [0, .05, 0]); let S = {};
      return { chart, dur: P => .4 + (P.s ? Math.sqrt(2 * Math.max(P.a, P.b)) : 2) * 1.4 + .4, draw(t, P) { const q = Math.max(0, t - .4) / 1.4, one = m => { const T = P.s ? Math.sqrt(2 * m) : 2, u = Math.min(q, T); return { x: 2 / m * u * u, v: 4 / m * u, p: 4 * u, k: 8 * u * u / m, on: q > 0 && q < T }; }, a = one(P.a), b = one(P.b); S = { a, b }; tr.fit(0, P.s ? 4 : 8 / Math.min(P.a, P.b)); A.position.set(tr.X(a.x) - .6, .02, -.85); B.position.set(tr.X(b.x) - .6, .02, .85); A.b.forEach((o, i) => { o.visible = i < P.a; }); B.b.forEach((o, i) => { o.visible = i < P.b; }); fa.put(tr.X(a.x), .3, -.7, a.on ? .8 : .001, 0); fb.put(tr.X(b.x), .3, 1, b.on ? .8 : .001, 0); ln.visible = !!P.s; ln.position.x = tr.X(4); chart.draw([['red', a.k, '#ff7d6e'], ['blue', b.k, '#5ab0ff']], P.s ? 20 : 32 / Math.min(P.a, P.b)); },
        read: (t, P, done) => { const { a, b } = S, two = (k, u, d = 1) => `${F(a[k], d)}, ${F(b[k], d)} ${u}`; return [{ x: two('x', 'm'), p: two('p', 'kg m/s'), k: two('k', 'J'), v: two('v', 'm/s', 2) }, done ? 'rest' : 'info', done ? (P.s ? 'Equal kinetic energy: 16 J each' : 'Equal momentum: 8 kg m/s each') : 'Pulling with 4 N', P.s ? 'Each force acts over 4 m: 4 N × 4 m = 16 J.' : 'Each force acts for 2 s: 4 N × 2 s = 8 kg m/s.']; },
        labels: [fa.lab('cyan', 2, 10), fb.lab('cyan', 2, 10), C.label('red', () => [A.position.x, .2, -.85], 'amber', 1, 40), C.label('blue', () => [B.position.x, .1, .95], undefined, 1, -22)] };
    }
  });
  C.missions(brk, [
    ['Same mass for both: make red need exactly four times the road of blue.', P => P.a === P.b && P.u === 2 * P.w, { a: 1000, u: 20, b: 1000, w: 10 }],
    ['Two different masses, but the same braking distance.', P => P.a !== P.b && KE(P.a, P.u) === KE(P.b, P.w), { a: 2000, u: 10, b: 500, w: 20 }],
    ['Give red a kinetic energy of exactly 225 kJ.', P => KE(P.a, P.u) === 225000, { a: 2000, u: 15 }],
    ['Let a 500 kg red car have more energy than a 2000 kg blue car.', P => P.a === 500 && P.b === 2000 && P.u > 2 * P.w, { a: 500, u: 30, b: 2000, w: 10 }],
    ['Same speed for both: red needs exactly twice the road of blue.', P => P.u === P.w && P.a === 2 * P.b, { a: 1500, u: 15, b: 750, w: 15 }]
  ], { defs: { a: 1250, u: 10, b: 1500, w: 15 } });
})();
