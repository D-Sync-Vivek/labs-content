/* Unit 3: Power */
(function () {
  const C = C7, { F, M, T, K, range, choice, add } = C;
  const stairs = (root, z, H) => { const n = 10; for (let i = 0; i < n; i++) add(root, K.box(.45, H * (i + 1) / n, 1.2), C.surface('concrete'), [-2.2 + i * .45, H * (i + 1) / n / 2, z]); };

  C.activity({
    nav: 'Stair race', title: 'Same work, different power', env: 'city', cam: { w: 10, h: 5.4, target: [0, 2, 0], dir: [0, .38, 1] },
    explain: 'Two students climb the same 3 m staircase. Equal masses do equal work, but the faster one has more power. P = W ÷ t.',
    params: [range('a', 'Time taken by student A', 3, 12, 1, 4, 's'), range('b', 'Time taken by student B', 3, 12, 1, 8, 's'), range('m', 'Mass of each student', 30, 60, 5, 40, 'kg')],
    reads: { pa: 'Power of A', pb: 'Power of B', w: 'Work by each', h: 'Height climbed' },
    steps: ['Predict who has more power.', 'Make both times equal.', 'Double the mass and see what changes.'],
    remember: ['Power is the rate of doing work.', 'P = W ÷ t, unit watt (W). 1 W = 1 J/s.', 'Same work in half the time needs double the power.'],
    note: 'g = 10 m/s². Only the work of raising the body through 3 m is counted.',
    auto: [[{ a: 4, b: 8, m: 40 }, 'A takes half the time: double the power.'], [{ a: 6, b: 6, m: 40 }, 'Same time, same power.'], [{ a: 3, b: 12, m: 60 }, 'Four times quicker: four times the power.']],
    make(root) {
      stairs(root, .8, 3); stairs(root, -.8, 3);
      const A = C.person(root, 'student'), B = C.person(root, 'friend'), ch = C.bars('Power'); let pa = [0, 0], pb = [0, 0], W = 1200;
      const place = (p, z, u) => { const x = -2.4 + 4.5 * u; p.put(x, Math.min(3, Math.max(0, Math.ceil(u * 10) / 10 * 3)), z, {}); return [x, 3 * u]; };
      return { chart: ch, dur: P => Math.max(P.a, P.b),
        draw(t, P) { W = P.m * 30; pa = place(A, .8, Math.min(1, t / P.a)); pb = place(B, -.8, Math.min(1, t / P.b)); ch.draw([['Student A', W / P.a, '#ff8a5d'], ['Student B', W / P.b, '#3ee0c4']], 600, 'W'); },
        read: (t, P, done) => [{ pa: F(W / P.a, 0) + ' W', pb: F(W / P.b, 0) + ' W', w: F(W, 0) + ' J', h: '3 m' }, done ? 'rest' : 'info', done ? (P.a === P.b ? 'Equal power' : (P.a < P.b ? 'A' : 'B') + ' is more powerful') : 'Climbing', `W = ${F(P.m, 0)} × 10 × 3 = ${F(W, 0)} J`],
        labels: [C.label(() => 'A', () => [pa[0], pa[1] + 2.1, .8], 'amber', 3), C.label(() => 'B', () => [pb[0], pb[1] + 2.1, -.8], 'cyan', 3)] };
    }
  });

  const crane = {
    nav: 'Motor', title: 'A more powerful motor is faster', env: 'city', cam: { w: 9, h: 7.6, target: [0, 3.2, 0] },
    explain: 'An electric hoist lifts a load through 4 m. Time needed = work ÷ power.',
    params: [range('m', 'Mass of load', 20, 100, 10, 50, 'kg'), range('p', 'Power of motor', 100, 1000, 100, 200, 'W')],
    reads: { t: 'Time needed', w: 'Work needed', d: 'Work done', v: 'Lifting speed' },
    steps: ['Calculate the time before pressing Start.', 'Double the power.', 'Double the mass with the same motor.'],
    remember: ['t = W ÷ P.', 'More power means the same job in less time.', '1 kW = 1000 W.'],
    note: 'The motor is taken as 100% efficient.',
    auto: [[{ m: 50, p: 200 }, '2000 J at 200 W takes 10 s.'], [{ m: 50, p: 400 }, 'Double power: half the time.'], [{ m: 100, p: 1000 }, 'A 1 kW motor lifts 100 kg in 4 s.']],
    make(root) {
      for (const x of [-2, 2]) add(root, K.box(.24, 6, .24), M.paint(0xf2b01e), [x, 3, -.4]); add(root, K.box(4.4, .3, .3), M.paint(0xf2b01e), [0, 6, -.4]);
      const motor = C.group(root); add(motor, K.rbox(.9, .6, .6, .1), M.paint(0x2f7df0), [0, 6.35, -.1]); const drum = add(motor, K.cyl(.22, .22, .7, 20), M.metal(), [0, 5.8, 0], [Math.PI / 2, 0, 0]);
      const rope = C.rod(root, M.dark(), .02), load = C.crate(root, 1); let y = 0, u = 0, P0;
      const T0 = P => P.m * 40 / P.p, ch = C.plot('Work done against time');
      return { chart: ch, dur: T0,
        draw(t, P) { P0 = P; u = Math.min(1, t / T0(P)); y = .05 + 4 * u; load.position.set(0, y, 0); load.scale.setScalar(.7 + P.m * .004); drum.rotation.y = 4 * u * 6; rope.join(0, 5.8, 0, y + .7 + P.m * .004); ch.draw({ xmax: 40, ymax: 4000, xl: 'time (s)', yl: 'work (J)', lines: [[[[0, 0], [t, P.p * Math.min(t, T0(P))]], '#3ee0c4']], dots: [[t, P.p * Math.min(t, T0(P)), '#fff']] }); },
        read: (t, P, done) => [{ t: F(T0(P), 1) + ' s', w: F(P.m * 40, 0) + ' J', d: F(P.m * 40 * u, 0) + ' J', v: F(4 / T0(P), 2) + ' m/s' }, done ? 'rest' : 'info', done ? 'Lifted in ' + F(T0(P), 1) + ' s' : 'Lifting', `W = ${F(P.m, 0)} × 10 × 4; t = W ÷ ${F(P.p, 0)}`],
        labels: [C.label(() => P0 ? F(P0.m, 0) + ' kg' : '', () => [.8, y + .5], 'amber'), C.label(() => P0 ? F(P0.p, 0) + ' W motor' : '', () => [0, 6.9], 'cyan', 3)] };
    }
  };
  C.activity(crane);

  const unit = {
    nav: 'kWh', title: 'The commercial unit of energy', env: 'city', cam: { w: 9, h: 4.6 },
    explain: 'Electricity bills count energy in kilowatt-hours (units). Energy (kWh) = power (kW) × time (hours).',
    params: [choice('d', 'Appliance', [[10, 'LED 10 W'], [70, 'Fan 70 W'], [1000, 'Iron 1000 W'], [2000, 'Heater 2000 W']]), range('h', 'Hours used in a day', 1, 10, 1, 5, 'h')],
    reads: { u: 'Units in a day', m: 'Units in 30 days', j: 'Energy in a day', c: 'Cost of 30 days' },
    steps: ['Compare the fan and the iron.', 'How long can an LED run on 1 unit?', 'Which habit saves the most?'],
    remember: ['1 kWh = 1000 W for 1 hour = 3.6 × 10⁶ J.', '1 kWh is called 1 unit on the bill.'],
    note: 'Time is compressed: 1 second of animation = 1 hour. The price of ₹8 per unit is only an example.',
    auto: [[{ d: 70, h: 10 }, 'A fan for 10 hours uses 0.7 unit.'], [{ d: 1000, h: 1 }, 'An iron uses 1 unit in one hour.'], [{ d: 2000, h: 5 }, 'A heater for 5 hours uses 10 units.']],
    make(root) {
      add(root, K.rbox(5, .14, 1.6, .04), C.surface('wood'), [0, .9, 0]); for (const x of [-2.3, 2.3]) add(root, K.box(.12, .9, 1.4), M.wood(), [x, .45, 0]);
      const g = [10, 70, 1000, 2000].map(() => C.group(root)); g.forEach(o => o.position.set(-.9, .97, 0));
      add(g[0], K.cyl(.14, .18, .3, 16), M.metal(), [0, .15, 0]); add(g[0], new T.SphereGeometry(.3, 24, 16), M.glow(0xfff3b0, 2), [0, .55, 0]);
      add(g[1], K.cyl(.3, .34, .1, 24), M.paint(0x2f7df0), [0, .05, 0]); add(g[1], K.cyl(.05, .05, .8, 10), M.metal(), [0, .45, 0]); const fan = C.group(g[1]); fan.position.set(0, .95, .12); for (let i = 0; i < 3; i++) { const b = C.group(fan); b.rotation.z = i * 2.094; add(b, K.rbox(.2, .5, .03, .02), M.paint(0x8fd4ff), [0, .3, 0]); }
      add(g[2], K.rbox(1, .22, .5, .08), M.metal(0xdfe4ea, .2), [0, .12, 0]); add(g[2], K.rbox(.75, .3, .34, .12), M.paint(0xff5d73), [0, .42, 0]);
      add(g[3], K.rbox(1, 1, .3, .08), M.paint(0x333a46), [0, .5, 0]); for (let i = 0; i < 4; i++) add(g[3], K.cyl(.035, .035, .8, 8), M.glow(0xff6a2a, 2), [0, .25 + i * .18, .17], [0, 0, Math.PI / 2]);
      add(root, K.rbox(1.1, 1.3, .25, .06), M.satin(0xe8e6de), [1.4, 1.65, 0]); const disc = add(root, K.cyl(.32, .32, .04, 28), M.metal(), [1.4, 1.55, .15], [Math.PI / 2, 0, 0]); add(disc, K.box(.06, .06, .3), M.paint(0xff5d73), [.15, 0, 0]);
      const ch = C.bars('Units used in one day'); let used = 0, P0;
      return { chart: ch, dur: P => P.h,
        draw(t, P) { P0 = P; used = P.d / 1000 * t; g.forEach((o, i) => { o.visible = [10, 70, 1000, 2000][i] === P.d; }); fan.rotation.z = t * 9; disc.rotation.y = used * 14; ch.draw([['So far', used * 1000, '#3ee0c4'], ['Full day', P.d * P.h, '#5aa8ff']], 20000, 'Wh'); },
        read: (t, P, done) => { const day = P.d * P.h / 1000; return [{ u: F(day, 2) + ' kWh', m: F(day * 30, 1) + ' units', j: F(day * 3.6, 2) + ' MJ', c: '₹ ' + F(day * 240, 0) }, done ? 'rest' : 'info', F(used, 2) + ' units used', `${F(P.d / 1000, 2)} kW × ${F(P.h, 0)} h = ${F(day, 2)} kWh`]; },
        labels: [C.label(() => P0 ? F(P0.d, 0) + ' W' : '', () => [-.9, 2.5], 'amber', 3), C.label(() => 'Meter: ' + F(used, 2) + ' kWh', () => [1.4, 2.4], 'cyan', 3)] };
    }
  };
  C.activity(unit);

  C.missions(crane, [
    ['Lift a 50 kg load in 5 s.', P => P.m === 50 && P.p === 400, { m: 50, p: 400 }],
    ['Lift 30 kg in exactly 4 s.', P => P.m === 30 && P.p === 300, { m: 30, p: 300 }],
    ['With a 500 W motor, find the load that takes 8 s.', P => P.p === 500 && P.m === 100, { m: 100, p: 500 }],
    ['Lift 100 kg using the most powerful motor. Predict the time.', P => P.m === 100 && P.p === 1000, { m: 100, p: 1000 }],
    ['Do 2400 J of work in 4 s.', P => P.m === 60 && P.p === 600, { m: 60, p: 600 }]
  ], { defs: { m: 20, p: 100 } });
})();
