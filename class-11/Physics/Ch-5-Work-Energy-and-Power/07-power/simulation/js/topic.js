/* Unit 7: Power */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, G } = C;
  C.activity({
    nav: 'Up the stairs', title: 'Same work, different power', env: 'city', cam: { w: 10, h: 5.4, target: [0, 2.1, 0], dir: [.08, .12, 1] },
    explain: 'Climbing the stairs needs the work mgh, whether you walk or run. Power tells how quickly the work is done. How do you compare with a lamp or a horse?',
    params: [range('m', 'Your mass', 30, 80, 5, 50, 'kg'), range('h', 'Height of the stairs', 3, 9, 1, 6, 'm'), range('t', 'Time taken', 4, 30, 2, 10, 's')],
    reads: { w: 'Work mgh', p: 'Average power W ÷ t', h: 'In horsepower', l: '10 W lamps you could light' },
    steps: ['Halve the time. What happens to work and power?', 'Find out how fast you would have to be for 1 horsepower.', 'Measure your own stairs with a stopwatch.'],
    remember: ['Power is the rate of doing work: P(average) = W/t.', 'Unit: 1 watt = 1 J/s. 1 horsepower = 746 W.', 'kWh is a unit of energy, not of power: 1 kWh = 3.6 × 10⁶ J.', 'A 100 W lamp burning for 10 hours uses 1 kWh.'],
    note: 'Only the work against gravity is counted. The clip is shortened: 1 s on screen stands for several seconds.',
    auto: [[{ m: 50, h: 6, t: 10 }, '2940 J in 10 s: 294 W.'], [{ m: 50, h: 6, t: 30 }, 'Slowly: the same work, only 98 W.'], [{ m: 50, h: 6, t: 4 }, 'Running: 735 W, almost 1 horsepower.']],
    make(root) {
      const n = 12, sx = .46, sy = .27, X0 = -3.1; for (let i = 0; i < n; i++) add(root, K.box(sx, (i + 1) * sy, 1.5), M.matte(i % 2 ? 0xb7a98f : 0xc6b99f), [X0 + (i + .5) * sx, (i + 1) * sy / 2, 0]); add(root, K.box(1.6, n * sy, 1.5), M.matte(0xb7a98f), [X0 + n * sx + .8, n * sy / 2, 0]); const man = C.person(root, 'student'), bd = C.board(root, 1.7, .8, {}), chart = C.barsS('Power (W)', 0), sp = C.span(root); bd.position.set(-2.6, 3.7, .2); let S = {};
      return { chart, dur: P => .4 + 1.6 + P.t * .16 + .4, draw(t, P) { const u = K.clamp((t - .4) / (1.6 + P.t * .16), 0, 1), W = P.m * G * P.h, p = W / P.t; S = { W, p, u }; const x = X0 - .5 + u * (n * sx + 1), i = K.clamp((x - X0) / sx, 0, n), st = Math.floor(i), fr = i - st, y = Math.min(n, st + (i > 0 && i < n ? K.smooth(fr * 1.6) : 0)) * sy; man.put(x, y + .01, .1, { face: 0 }); man.g.scale.setScalar(.75); man.walk(x * 1.3, u > 0 && u < 1 ? 1 : 0); bd.set([[F(P.t * u, 1) + ' s', .3, '#ffd24a'], [F(W * u, 0) + ' J', .2, '#9db0ce']]); sp(X0 + n * sx + 1.75, 0, X0 + n * sx + 1.75, n * sy, .8); chart.draw([['lamp', 60, '#9db0ce'], ['you', p, '#3ee08a'], ['1 hp', 746, '#ffc22e']], Math.max(800, p)); },
        read: (t, P, done) => [{ w: F(S.W, 0) + ' J', p: F(S.p, 0) + ' W', h: F(S.p / 746, 2) + ' hp', l: F(Math.floor(S.p / 10), 0) }, done ? 'rest' : 'info', done ? `${F(S.p, 0)} W on average` : 'Climbing', `${P.m} × 9.8 × ${P.h} = ${F(S.W, 0)} J in ${P.t} s gives ${F(S.p, 0)} J every second.`],
        labels: [C.label(() => 'h', () => [X0 + n * sx + 1.75, n * sy / 2, .8], 'cyan', 1, 0)] };
    }
  });

  const pw = P => (P.m * G + P.f) * P.v, lift = {
    nav: 'Lift motor', title: 'Power = force × speed', env: 'lab', cam: { w: 9, h: 6, target: [.3, 2.45, 0], dir: [.1, .1, 1] },
    explain: 'A lift rises at constant speed. The motor must pull with the weight of the loaded lift plus friction. How much power does it need?',
    params: [range('m', 'Mass of lift and people', 400, 1800, 100, 1000, 'kg'), range('f', 'Friction', 0, 4000, 1000, 1000, 'N'), range('v', 'Speed', .5, 3, .5, 1, 'm/s', 1)],
    reads: { t: 'Pull of the cable', p: 'Power of the motor', h: 'In horsepower', e: 'Energy for 10 m' },
    steps: ['Calculate the power for 1800 kg, 4000 N and 2 m/s.', 'Double the speed. What happens to power, and to energy for 10 m?', 'Which matters more for a heavy lift: friction or load?'],
    remember: ['P = dW/dt = F·v = Fv cos θ.', 'Constant speed: pull = mg + friction.', 'Textbook case (g = 10): 22 000 N × 2 m/s = 44 kW ≈ 59 hp.', 'Going faster needs more power, but not more energy for the same height.'],
    note: 'Constant speed, g = 9.8 m/s². The coloured stripes on the wall show the motion.',
    auto: [[{ m: 1800, f: 4000, v: 2 }, 'Textbook lift: 43.3 kW with g = 9.8.'], [{ m: 1800, f: 4000, v: 1 }, 'Half the speed: half the power.'], [{ m: 400, f: 0, v: 2 }, 'Light and smooth: 7.8 kW.']],
    make(root) {
      const bg = C.group(root); for (let i = -5; i <= 6; i++) add(bg, K.box(3.6, .1, .05), M.satin(i % 2 ? 0x2f7df0 : 0xe0a92e), [-.6, i * .9, -1.15]); add(root, K.box(3.9, 5.2, .04), M.satin(0x4a5568), [-.6, 2.6, -1.2]); add(root, K.rbox(3.9, .3, 1.8, .03), M.metal(0x6b7785, .4), [-.6, 5.05, -.3]); const cap = add(root, K.box(4.2, 1.4, 1.2), M.satin(0x1c2740), [-.6, -.72, -1.1]), top = add(root, K.box(4.2, 1.4, .3), M.satin(0x9fb0c2), [-.6, 5.9, -1.15]); const g = C.group(root), dr = C.group(root), cb = C.stick(root, M.dark(), .035), ps = ['student', 'observer', 'friend'].map(w => C.person(root, w)), bd = C.board(root, 1.7, .8, {}), pl = C.force(root, 0x3ee08a, () => 'pull ' + F(S.F / 1000, 1) + ' kN', .06), mg = C.force(root, 0xffc22e, 'mg', .055), fr = C.force(root, 0xff5a4a, 'friction', .05), chart = C.barsS('Power (kW)', 1); bd.position.set(3.1, 2, .2); dr.position.set(-.6, 5.05, .75); add(dr, K.cyl(.32, .32, .5, 32), M.metal(0x8d99a6, .4), null, [Math.PI / 2, 0, 0]); add(dr, K.box(.5, .06, .54), M.paint(0xd9483b)); add(g, K.rbox(2.3, .12, 1.6, .03), M.metal(0x8d99a6, .4), [0, .06, 0]); add(g, K.rbox(2.3, .12, 1.6, .03), M.metal(0x8d99a6, .4), [0, 2.1, 0]); for (const x of [-1.08, 1.08]) for (const z of [-.72, .72]) add(g, K.box(.08, 2, .08), M.metal(0x8d99a6, .4), [x, 1.1, z]); let S = {};
      return { chart, dur: () => 4, draw(t, P) { const y = P.v * t, Fo = P.m * G + P.f; S = { F: Fo, p: Fo * P.v }; bg.position.y = -(y % 1.8) + .9; bg.children.forEach(b => { const Yb = b.position.y + bg.position.y; b.visible = Yb > .05 && Yb < 4.8; }); dr.rotation.z = -y / .32; const gy = .7; g.position.set(-.6, gy, 0); cb.to([-.6, gy + 2.15, 0], [-.6, 5, 0]); const n = P.m < 800 ? 1 : P.m < 1300 ? 2 : 3; ps.forEach((p, i) => { p.g.visible = i < n; p.put(-.6 + (i - (n - 1) / 2) * .62, gy + .13, 0, { face: -Math.PI / 2 }); p.walk(0, 0); p.g.scale.setScalar(.95); }); const k = .00009; pl.put(-.6, gy + 2.15, .5, 0, Fo * k); mg.put(-2.05, gy + 1.9, .9, 0, -P.m * G * k); fr.put(.85, gy + 1.9, .9, 0, -P.f * k || .001); bd.set([['motor', .15, '#9db0ce'], [F(S.p / 1000, 1) + ' kW', .3, '#ffd24a']]); chart.draw([['for the load', P.m * G * P.v / 1000, '#ffc22e'], ['for friction', P.f * P.v / 1000, '#ff7d6e'], ['motor', S.p / 1000, '#3ee08a']], 65); },
        read: (t, P) => [{ t: F(S.F, 0) + ' N', p: F(S.p / 1000, 1) + ' kW', h: F(S.p / 746, 1) + ' hp', e: F(S.F * 10 / 1000, 0) + ' kJ' }, 'rest', `The motor delivers ${F(S.p / 1000, 1)} kW`, `(${P.m} × 9.8 + ${P.f}) N × ${F(P.v, 1)} m/s = ${F(S.p, 0)} W.`],
        labels: [pl.lab('cyan', 3, 0), mg.lab('amber', 2, 4), fr.lab(undefined, 2, 4)] };
    }
  };
  C.activity(lift);

  const mc = 1000, FM = 6000, rk = {}, car = P => { const k = P.p + '/' + P.c; return rk[k] || (rk[k] = C.ode(v => (Math.min(FM, P.p * 1000 / Math.max(v, .1)) - P.c * v * v) / mc, 0, 40, 1600)); };
  C.activity({
    nav: 'Car at full power', title: 'Why does a car stop getting faster?', env: 'village', cam: { w: 10.6, h: 4.8, target: [0, 1.35, 0], dir: [.05, .18, 1] },
    explain: 'The engine gives constant power P. Since F = P/v, the push gets weaker as the car gets faster, while air drag grows. Where the two meet, the speed stays the same.',
    params: [range('p', 'Engine power', 20, 100, 10, 60, 'kW'), choice('c', 'Air drag', [[.25, 'Low, 0.25 v²'], [.5, 'Medium, 0.5 v²'], [1, 'High, 1.0 v²']], .5)],
    reads: { f: 'Push P ÷ v', d: 'Drag', v: 'Speed', t: 'Top speed ∛(P ÷ c)' },
    steps: ['Watch the two forces while the speed rises.', 'Double the power. Does the top speed double?', 'Lower the drag instead. Which helps more?'],
    remember: ['P = Fv, so at constant power the force falls as 1/v. This is why a low gear is used for steep hills.', 'At top speed: P = cv² × v = cv³.', 'Eight times the power is needed for twice the top speed.', 'All the power then goes into heating and stirring the air.'],
    note: 'Car of 1000 kg from rest. At low speed the tyres limit the push to 6000 N. 40 s shown in 8 s.',
    auto: [[{ p: 60, c: .5 }, '60 kW: towards 49 m/s.'], [{ p: 100, c: .5 }, '100 kW: only 58 m/s.'], [{ p: 60, c: .25 }, 'Half the drag: 62 m/s.']],
    make(root) {
      const rd = C.road(root, 2.6, 60, 0), c = C.auto(root, 0xd9483b, .8, 'student'), sg = C.group(root), dr = C.force(root, 0x3ee08a, () => 'push ' + F(fo, 0) + ' N', .06), ag = C.force(root, 0xff5a4a, () => 'drag ' + F(d, 0) + ' N', .06), graph = C.graph('Speed against time'); for (let i = -6; i <= 6; i++) { add(sg, K.cyl(.05, .05, 1.1, 10), M.satin(0xf4f1ea), [i * 3, .55, -1.8]); add(sg, K.rbox(.5, .3, .04, .01), M.paint(i % 2 ? 0x3a8f5b : 0xe0a92e), [i * 3, 1.15, -1.8]); } let fo = 0, d = 0, v = 0;
      return { chart: graph, dur: () => 8, draw(t, P) { const s = car(P), T1 = t * 5; v = s.v(T1); const x = s.x(T1) * .09; fo = Math.min(FM, P.p * 1000 / Math.max(v, .1)); d = P.c * v * v; c.box.position.set(0, .045, 0); c.roll(x * 1.2); rd.slide(-x); sg.position.x = -(x % 6); dr.put(1.75, .75, .9, fo * .0003, 0); ag.put(-1.75, .95, .9, -d * .0003 || .001, 0); const tp = Math.cbrt(P.p * 1000 / P.c); graph.draw({ x0: 0, x1: 40, y0: 0, y1: 80, nx: 4, ny: 4, xl: 't (s)', yl: 'speed (m/s)', lines: [[u => s.v(u), '#3ee0c4', 'speed'], [() => tp, '#ffd24a', 'top speed', [8, 8]]], dots: [[T1, v, '#ffffff']] }); },
        read: (t, P, done) => { const tp = Math.cbrt(P.p * 1000 / P.c); return [{ f: F(fo, 0) + ' N', d: F(d, 0) + ' N', v: `${F(v, 1)} m/s`, t: `${F(tp, 1)} m/s` }, done ? 'rest' : 'info', v > tp * .97 ? 'Practically at top speed' : 'Speeding up', `Net force ${F(Math.max(0, fo - d), 0)} N. ${v > tp * .97 ? 'Push and drag are nearly equal.' : 'The push falls and the drag grows, so the acceleration gets smaller.'}`]; },
        labels: [dr.lab('cyan', 3, 10), ag.lab('amber', 3, 10)] };
    }
  });
  C.missions(lift, [
    ['Set the textbook lift: 1800 kg, 4000 N of friction, 2 m/s.', P => P.m === 1800 && P.f === 4000 && P.v === 2, { m: 1800, f: 4000, v: 2 }],
    ['Without friction, use exactly 19.6 kW.', P => P.f === 0 && P.m * P.v === 2000, { m: 1000, f: 0, v: 2 }],
    ['Lift 800 kg with less than 5 kW.', P => P.m === 800 && pw(P) < 5000, { m: 800, f: 0, v: .5 }],
    ['Find the greatest power this motor may need.', P => P.m === 1800 && P.f === 4000 && P.v === 3, { m: 1800, f: 4000, v: 3 }],
    ['Lift 1500 kg at 1 m/s or more with less than 15 kW.', P => P.m === 1500 && P.v >= 1 && pw(P) < 15000, { m: 1500, f: 0, v: 1 }]
  ], { defs: { m: 700, f: 2000, v: 1.5 } });
})();
