/* Unit 10: Kinematics and dynamics of rotation about a fixed axis */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, G, D, TAU } = C;
  C.activity({
    nav: 'Brake a wheel', title: 'The same equations, with θ, ω and α', env: 'workshop', cam: { w: 9.6, h: 5, target: [0, 1.75, 0], dir: [.06, .1, 1] },
    explain: 'A spinning wheel and a sliding car brake together. The car obeys v = u + at. The wheel obeys the same law with angles: ω = ω₀ + αt. Replace x, v, a with θ, ω, α.',
    params: [range('w', 'Starting value ω₀ (and u)', 5, 30, 5, 20, ''), range('a', 'Slowing down by', 1, 5, 1, 4, 'per s')],
    reads: { t: 'Time to stop', q: 'Angle turned in all', n: 'Number of turns', x: 'Car: braking distance' },
    steps: ['Calculate the stopping time first.', 'Double ω₀. What happens to the number of turns?', 'Compare the numbers for the wheel and the car.'],
    remember: ['ω = ω₀ + αt', 'θ = θ₀ + ω₀t + ½αt²', 'ω² = ω₀² + 2α(θ − θ₀)', 'These hold for steady angular acceleration about a fixed axis.'],
    note: 'Wheel in rad and rad/s, car in m and m/s. Long stops are shown speeded up, very short ones slowed down.',
    auto: [[{ w: 20, a: 4 }, 'Stops in 5 s after 50 rad, about 8 turns.'], [{ w: 10, a: 4 }, 'Half the start: a quarter of the angle.'], [{ w: 20, a: 2 }, 'Gentler brake: twice the angle.']],
    make(root) {
      const w = C.wheel(root, 1.05, { n: 5 }), c = C.auto(root, 0x2f7df0, .3, 'student'), tr = C.track(root, -3.4, 6.6, 1.9), graph = C.graph('Angle and angular velocity'), cl = C.curl(root, 0x3ee0c4, 1.25, .035, 3.4), v = C.force(root, 0xffc22e, () => F(S.o, 1) + ' m/s', .05); w.position.set(0, 2.6, -.9); cl.position.set(0, 2.6, -.75); add(root, K.box(.24, 2.6, .2), M.satin(0x566274), [0, 1.3, -1.25]); add(root, K.rbox(1.2, .12, .9, .03), M.satin(0x566274), [0, .06, -1.1]); C.road(root, 1.5, 40, .95); let S = {};
      const E = P => P.w / P.a, pl = P => K.clamp(E(P), 3, 7);
      return { chart: graph, dur: P => pl(P) + .4, draw(t, P) { const e = E(P), q = Math.min(e, t * e / pl(P)), th = P.w * q - P.a * q * q / 2, o = P.w - P.a * q, tot = P.w * P.w / 2 / P.a; S = { q, th, o, tot, e }; w.rotation.z = -th; cl.rotation.z = -.4; cl.go(o > .1 ? -1 : 0); tr.fit(0, tot > 200 ? 500 : tot > 100 ? 200 : tot > 50 ? 100 : 50); c.put(tr.X(th), .95, 1, { mid: true }); v.put(tr.X(th), .95, 1.2, o * .055 || .001, 0); const X = Math.ceil(e / 4) * 4, Y = Math.ceil(tot / 50) * 50; graph.draw({ x0: 0, x1: X, y0: 0, y1: Y, nx: 4, ny: 5, xl: 't (s)', yl: 'θ (rad)', lines: [[u => P.w * u - P.a * u * u / 2, '#3ee0c4', 'θ', undefined, 0, e], [u => (P.w - P.a * u) * Y / 30, '#ffc22e', 'ω (scaled)', [8, 8], 0, e]], dots: [[q, th, '#ffffff']] }); },
        read: (t, P, done) => [{ t: F(S.e, 2) + ' s', q: F(S.tot, 1) + ' rad', n: F(S.tot / TAU, 1), x: F(S.tot, 1) + ' m' }, done ? 'rest' : 'info', done ? 'Both at rest' : `ω = ${F(S.o, 1)} rad/s, v = ${F(S.o, 1)} m/s`, `θ = ω₀² ÷ 2α = ${P.w * P.w} ÷ ${2 * P.a} = ${F(S.tot, 1)} rad.`],
        labels: [v.lab('amber', 3, 10), C.label('α against ω', () => [0, 3.85, -.7], 'cyan', 1, 8)] };
    }
  });

  const cal = P => { const a = P.k ? P.F / (P.F / G + P.M / 2) : 2 * P.F / P.M, al = a / P.R, I = P.M * P.R * P.R / 2, v = Math.sqrt(4 * a), T1 = Math.sqrt(4 / a); return { a, al, I, v, T: T1, w: v / P.R, Tn: I * al / P.R, K: I * (v / P.R) ** 2 / 2 }; }, near = (a, b) => Math.abs(a - b) < 1e-6, fly = {
    nav: 'Cord on a flywheel', title: 'τ = Iα at work', env: 'lab', cam: { w: 8.8, h: 6.6, target: [.4, 1.75, 0], dir: [.14, .08, 1] },
    explain: 'A cord is wound round a heavy flywheel. Pull it with a steady force, or hang on a weight of the same size. The cord unwinds 2 m. Are the two cases the same?',
    params: [choice('k', 'The cord is', [[0, 'Pulled by hand'], [1, 'Loaded by a weight']], 0), range('F', 'Force, or weight', 10, 50, 5, 25, 'N'), range('M', 'Mass of the flywheel', 10, 40, 10, 20, 'kg'), range('R', 'Radius', .1, .4, .1, .2, 'm', 1)],
    reads: { a: 'Angular acceleration α', t: 'Tension in the cord', w: 'ω after 2 m', e: 'Energy of the flywheel' },
    steps: ['Work out I = ½MR² and α = FR/I for the hand.', 'Compare the final energy with F × 2 m.', 'Hang a weight instead. Why is α smaller?'],
    remember: ['τ = Iα, the rotational form of F = ma.', 'Textbook case: 25 N, 20 kg, 0.2 m gives α = 12.5 rad/s².', 'Work = τθ = F × 2 m = 50 J = ½Iω².', 'A hanging weight also speeds itself up, so the cord pulls with less than its weight.'],
    note: 'Solid disc, smooth bearings, light cord. The wheel is drawn larger than real; playback is adjusted to 3 s.',
    auto: [[{ k: 0, F: 25, M: 20, R: .2 }, 'Textbook case: 12.5 rad/s² and 50 J.'], [{ k: 1, F: 25, M: 20, R: .2 }, 'A 25 N weight: only 10 rad/s².'], [{ k: 0, F: 25, M: 20, R: .4 }, 'Larger radius: half α, the same energy.']],
    make(root) {
      const Y = 3.3, g = C.group(root), w = C.group(g), cd = C.stick(root, 0xf4f1ea, .018), kg = C.kg(root, 0xd9483b), f = C.force(root, 0x3ee08a, () => 'hand ' + S.F + ' N', .06), tn = C.force(root, 0x5ab0ff, () => 'cord ' + F(S.Tn, 1) + ' N', .05), wt = C.force(root, 0xffc22e, () => 'weight ' + S.F + ' N', .05), ring = add(root, new T.TorusGeometry(.1, .025, 12, 30), M.metal(0xe0a92e, .3)), ch = C.barsS('Energy (J)', 1), ru = C.scale(root, true, [2.1, .1, -.2]); ru.set(1.1, 2); add(w, K.cyl(1, 1, .4, 72), M.satin(0x9fb0c2), null, [Math.PI / 2, 0, 0]); add(w, K.box(1.7, .14, .42), M.paint(0xe0a92e)); add(w, K.cyl(.12, .12, .5, 24), M.dark(), null, [Math.PI / 2, 0, 0]); g.position.set(-.6, Y, 0); add(root, K.box(.26, Y, .2), M.satin(0x566274), [-.6, Y / 2, -.45]); add(root, K.rbox(1.6, .14, 1.1, .03), M.satin(0x566274), [-.6, .07, -.3]); let S = {};
      return { chart: ch, dur: () => 3.4, draw(t, P) { const c = cal(P), q = Math.min(1, t / 3), x = 2 * q * q, r = .5 + P.R * 1.4; w.scale.set(r, r, 1); w.rotation.z = -x * 1.1 / r; const X = -.6 + r, y = Y - .55 - x * 1.1 + (P.R > .3 ? .1 : 0); S = { ...c, x, F: P.F, y, X }; ring.visible = !P.k; ring.position.set(X, y, .1); kg.visible = !!P.k; cd.to([X, Y, .1], [X, y + (P.k ? .12 : .1), .1]); if (P.k) { kg.size(P.F / G); kg.position.set(X, y, .1); } const s = .018; if (P.k) { f.off(); wt.put(X, y - kg.h, .3, 0, -P.F * s); tn.put(X + .02, y + .1, .3, 0, c.Tn * s); } else { wt.off(); tn.off(); f.put(X, y - .1, .3, 0, -P.F * s); } const u = P.F * x, k = c.K * x / 2; ch.draw([['work done', u, '#5ab0ff'], ['flywheel', k, '#ffd24a'], ['weight', u - k, '#ff7d6e']], 100); },
        read: (t, P) => [{ a: F(S.al, 2) + ' rad/s²', t: F(S.Tn, 1) + ' N', w: F(S.w, 1) + ' rad/s', e: F(S.K, 1) + ' J' }, 'rest', `α = ${F(S.al, 2)} rad/s²`, P.k ? `The cord pulls with ${F(S.Tn, 1)} N, less than the weight of ${P.F} N.` : `I = ${F(S.I, 2)} kg m², τ = ${F(P.F * P.R, 1)} N m. Energy after 2 m: ${F(S.K, 0)} J.`],
        labels: [f.lab('cyan', 3, 6), tn.lab('cyan', 3, 6), wt.lab('amber', 3, 6)] };
    }
  };
  C.activity(fly);

  C.activity({
    nav: 'Winch motor', title: 'Power = torque × angular velocity', env: 'city', cam: { w: 8.6, h: 5.4, target: [0, 2.2, 0], dir: [.1, .1, 1] },
    explain: 'A motor turns a drum that winds up a load at steady speed. The motor must supply a torque equal to weight × drum radius. Torque times angular velocity gives the power.',
    params: [range('m', 'Load', 50, 500, 50, 200, 'kg'), range('r', 'Radius of the drum', .1, .4, .1, .2, 'm', 1), range('w', 'Angular velocity of the drum', 1, 10, 1, 5, 'rad/s')],
    reads: { t: 'Torque of the motor', p: 'Power τω', v: 'Speed of the load', c: 'Check: weight × speed' },
    steps: ['Calculate torque and power for one setting.', 'Double the drum radius. What happens to torque, speed and power?', 'Compare τω with Fv.'],
    remember: ['P = τω, just as P = Fv.', 'Steady rotation: driving torque = load torque, so α = 0.', 'Textbook case: 180 N m at 200 rad/s needs 36 kW.', 'Work done by a torque: W = τθ.'],
    note: 'Steady motion without friction losses. g = 9.8 m/s².',
    auto: [[{ m: 200, r: .2, w: 5 }, '392 N m at 5 rad/s: 1.96 kW.'], [{ m: 200, r: .4, w: 5 }, 'Larger drum: twice the torque, speed and power.'], [{ m: 200, r: .4, w: 2 }, 'Slower turning: less power.']],
    make(root) {
      const Y = 4.05, dr = C.group(root), dg = C.group(dr), ld = C.crate(root, 1), cd = C.stick(root, M.dark(), .022), f = C.force(root, 0x3ee08a, () => 'cord ' + F(S.W, 0) + ' N', .055), wt = C.force(root, 0xffc22e, 'weight', .05), bd = C.board(root, 1.8, 1, {}), cl = C.curl(root, 0x3ee0c4, .62, .035, 3.8), ch = C.barsS('Motor', 1); for (const x of [-2.3, 1.9]) add(root, K.box(.18, Y, .18), M.metal(0x6b7785, .4), [x, Y / 2, -.5]); add(root, K.box(4.6, .18, .5), M.metal(0x6b7785, .4), [-.2, Y - .75 + .2, -.55]); dr.position.set(-.4, Y, 0); add(dg, K.cyl(1, 1, .7, 48), M.satin(0xb9c4d0), null, [Math.PI / 2, 0, 0]); add(dg, K.box(1.7, .22, .72), M.paint(0xd9483b)); add(root, K.rbox(.8, .7, .8, .06), M.paint(0x2f7df0), [-.4, Y, -.85]); bd.position.set(2.9, 2.6, 0); cl.position.set(-.4, Y, .45); let S = {};
      return { dur: () => 4, draw(t, P) { const R = .2 + P.r, v = P.w * P.r, y = .06 + Math.min(1.9, v * t * .12), s = .38 + .06 * Math.cbrt(P.m / 10); S = { W: P.m * G, v, tq: P.m * G * P.r }; S.p = S.tq * P.w; dg.scale.set(R, R, 1); dg.rotation.z = P.w * t; ld.scale.setScalar(s); const X = -.4 + R; ld.position.set(X, y, 0); cd.to([X, Y, 0], [X, y + s, 0]); f.put(X, y + s, .3, 0, S.W * .00022); wt.put(X + .1, y + s * .5, s / 2 + .1, 0, -S.W * .00022); cl.go(1); bd.set([[F(S.p / 1000, 2) + ' kW', .32, '#ffd24a'], [F(S.tq, 0) + ' N m', .2, '#9db0ce']]); },
        read: (t, P) => [{ t: F(S.tq, 0) + ' N m', p: F(S.p / 1000, 2) + ' kW', v: F(S.v, 2) + ' m/s', c: F(S.W * S.v / 1000, 2) + ' kW' }, 'rest', `P = τω = ${F(S.p / 1000, 2)} kW`, `${F(S.tq, 0)} N m × ${P.w} rad/s = ${F(S.p, 0)} W.`],
        labels: [f.lab('cyan', 3, 0), wt.lab('amber', 2, 4)] };
    }
  });
  C.missions(fly, [
    ['Set the textbook case: 25 N by hand, 20 kg, 0.2 m.', P => !P.k && P.F === 25 && P.M === 20 && near(P.R, .2), { k: 0, F: 25, M: 20, R: .2 }],
    ['Give the flywheel exactly 100 J.', P => !P.k && P.F === 50, { k: 0, F: 50 }],
    ['Reach the greatest angular acceleration.', P => !P.k && P.F === 50 && P.M === 10 && near(P.R, .1), { k: 0, F: 50, M: 10, R: .1 }],
    ['Get exactly 12.5 rad/s² with a radius of 0.4 m.', P => near(P.R, .4) && near(cal(P).al, 12.5), { k: 0, F: 25, M: 10, R: .4 }],
    ['Use a weight and get the smallest angular acceleration.', P => !!P.k && P.F === 10 && P.M === 40 && near(P.R, .4), { k: 1, F: 10, M: 40, R: .4 }]
  ], { defs: { k: 0, F: 15, M: 30, R: .3 } });
})();
