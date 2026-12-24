/* Unit 9: Newton's law of cooling */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, at = (P, m) => P.s + (P.T - P.s) * Math.exp(-P.k * m);
  const cup = (root, x, y, color) => { const g = C.group(root), m = M.paint(color); g.position.set(x, y, 0); add(g, new T.CylinderGeometry(.55, .42, .85, 44, 1, true), new T.MeshStandardMaterial({ color, side: T.DoubleSide, roughness: .45 }), [0, .46, 0]); add(g, K.cyl(.42, .42, .05, 40), m, [0, .05, 0]); add(g, new T.TorusGeometry(.24, .05, 12, 30), m, [-.62, .45, 0]); add(g, K.cyl(.8, .6, .05, 44), M.satin(0xf4f1ea), [0, .01, 0]); const w = new T.MeshStandardMaterial({ color: 0x5a3218, roughness: .2 }); g.li = add(g, K.cyl(.52, .5, .04, 44), w, [0, .78, 0]); return g; };
  const cool = {
    nav: 'Cooling tea', title: 'Fast at first, then slower', env: 'studio', cam: { w: 6.8, h: 4.6, target: [.35, 1.85, 0], dir: [.1, .2, 1] },
    explain: 'Hot tea cools quickly at first. Later, when it is hardly warmer than the room, it cools slowly. The speed of cooling depends on the difference between the tea and the room, and on the cup.',
    params: [range('T', 'Temperature at the start', 60, 100, 2, 94, '°C'), range('s', 'Room temperature', 10, 30, 5, 20, '°C'), choice('k', 'Cup', [[.03, 'With a lid'], [.0571, 'Open cup'], [.1, 'Flat bowl']], .0571), range('m', 'Look after', 1, 30, 1, 10, 'min')],
    reads: { t: 'Temperature', d: 'Above the room', r: 'It cools by', h: 'Difference halves every' },
    steps: ['Set the textbook case: 94 °C, room 20 °C, 2 minutes.', 'How long does it take from 71 °C to 69 °C?', 'Put a lid on.'],
    remember: ['Newton\'s law: −dT/dt = k (T − Tₛ).', 'So T = Tₛ + (T₀ − Tₛ) e^(−kt).', 'Textbook case: 94 → 86 °C in 2 min, 71 → 69 °C in 42 s.', 'It holds for small differences of temperature, with steady air.'],
    note: 'k = 0.030, 0.057 and 0.10 per minute. Minutes are shown as fractions of a second.',
    auto: [[{ T: 94, s: 20, k: .0571, m: 2 }, 'Textbook case: 86 °C after 2 minutes.'], [{ T: 94, s: 20, k: .0571, m: 30 }, 'After 30 minutes: 33 °C.'], [{ T: 94, s: 20, k: .03, m: 30 }, 'With a lid: still 50 °C.'], [{ T: 94, s: 20, k: .1, m: 30 }, 'Flat bowl: almost cold.']],
    make(root) {
      C.bench(root, 6, .7, 1.8); const c = cup(root, -.6, .72, 0x2f7df0), b = C.group(root), lid = add(root, K.cyl(.6, .6, .07, 44), M.satin(0xe0a92e), [-.6, 1.62, 0]), kn = add(root, new T.SphereGeometry(.09, 20, 14), M.satin(0xe0a92e), [-.6, 1.72, 0]), st = C.steam(root, 70), th = C.thermo(root, 1.05, .7, .1, 2.2, 0, 100, 20).probe([-.25, 1.02, .1], [[.6, 1.7, .15], [0, 1.68, .12]]), bd = C.board(root, 1.5, .95, { legs: 1.2 }), ch = C.graph('Temperature of the tea'); add(b, new T.CylinderGeometry(1, .6, .4, 48, 1, true), new T.MeshStandardMaterial({ color: 0x3aa07a, side: T.DoubleSide, roughness: .45 }), [-.6, .92, 0]); add(b, K.cyl(.6, .6, .05, 40), M.paint(0x3aa07a), [-.6, .74, 0]); add(b, K.cyl(.92, .8, .04, 48), new T.MeshStandardMaterial({ color: 0x5a3218, roughness: .2 }), [-.6, 1.03, 0]); bd.position.set(2.55, 1.85, 0); let S = {};
      return { chart: ch, dur: P => 2 + P.m * .16, draw(t, P) { const D = 1.6 + P.m * .16, m = P.m * K.clamp(t / D, 0, 1), v = at(P, m); c.visible = P.k < .09; b.visible = P.k > .09; lid.visible = kn.visible = P.k < .04; const o = (v - P.s) / 80; st.put(P.k < .04 ? o * .15 : o, t, -.6, P.k > .09 ? 1.05 : 1.55, P.k > .09 ? .8 : .42, 1.2); th.set(v); S = { v, m, r: P.k * (v - P.s), y: th.top(v) }; bd.set([[F(m, 1) + ' min', .32, '#ffd24a'], ['room ' + P.s + ' °C', .2, '#9db0ce']]); ch.draw({ x0: 0, x1: 30, y0: 0, y1: 100, nx: 6, ny: 5, xl: 'time (min)', yl: '°C', lines: [[x => at(P, x), '#ffd24a', 'tea'], [() => P.s, '#5ab0ff', 'room', [6, 8]]], dots: [[m, v, '#ffffff']] }); },
        read: (t, P) => [{ t: F(S.v, 1) + ' °C', d: F(S.v - P.s, 1) + ' °C', r: F(S.r, 2) + ' °C per min', h: F(Math.LN2 / P.k, 1) + ' min' }, S.m < P.m ? 'motion' : 'rest', `${F(at(P, P.m), 1)} °C after ${P.m} min`, `${P.s} + ${P.T - P.s} × e^(−${P.k} × ${P.m}) = ${F(at(P, P.m), 1)} °C.`],
        labels: [C.label(() => F(S.v, 0) + ' °C', () => S.y, 'amber', 3, 0)] };
    }
  };
  C.activity(cool);

  const kk = P => (P.f ? 24 : 12) * P.A / 1e4 / (P.m / 1e3 * 4186) * 60;
  C.activity({
    nav: 'What sets the speed?', title: 'Water, surface and wind', env: 'lab', cam: { w: 7.2, h: 4.4, target: [.15, 1.7, 0], dir: [.1, .22, 1] },
    explain: 'Why does a large pot stay warm longer than a small cup? The factor k depends on the mass of the water, on its surface and on the air around it. If you plot the logarithm of the difference, the curve becomes a straight line, and its slope is k.',
    params: [range('m', 'Mass of the water', 100, 500, 100, 200, 'g'), range('A', 'Surface that gives off heat', 100, 400, 50, 200, 'cm²'), choice('f', 'Air', [[0, 'Still'], [1, 'Fan']], 0)],
    reads: { k: 'Factor k', h: 'Difference halves every', p: 'Heat loss at the start', t: 'After 30 min' },
    steps: ['Double the mass of the water.', 'Double the surface.', 'Switch the fan on. Compare the slopes.'],
    remember: ['k = h A/(m s): more surface and wind cool faster, more mass slower.', 'ln(T − Tₛ) = −k t + constant: a straight line.', 'Small animals lose heat faster than large ones.', 'Newton\'s law comes from radiation and convection for small differences.'],
    note: 'Start 80 °C, room 20 °C. Heat transfer 12 W/(m² K) in still air and 24 with the fan, typical values.',
    auto: [[{ m: 200, A: 200, f: 0 }, 'Start: k = 0.017 per minute.'], [{ m: 400, A: 200, f: 0 }, 'Twice the water: half the speed.'], [{ m: 200, A: 200, f: 1 }, 'Fan: twice the speed.']],
    make(root) {
      C.bench(root, 6.6, .7, 2); const m = C.warm(.4); m.transparent = true; m.opacity = .7; m.depthWrite = false; const w = C.col(root, 1, m), gl = add(root, K.cyl(1, 1, 1, 48, true), C.TUBE()), st = C.steam(root, 60), th = C.thermo(root, 1.05, .7, .1, 2, 0, 100, 20).probe([-.6, .85, .1], [[.6, .85, .3], [.1, .8, .3]]), fa = C.group(root), bl = C.group(fa), wi = C.dots(root, 60, 0xffffff, .018), ch = C.graph('Logarithm of the difference'); gl.castShadow = false; fa.position.set(-2.6, 1.55, 0); add(fa, K.cyl(.05, .06, .85, 16), M.dark(), [0, -.42, 0]); add(fa, K.cyl(.35, .4, .07, 28), M.dark(), [0, -.82, 0]); add(fa, new T.TorusGeometry(.5, .025, 10, 44), M.metal(), null, [0, Math.PI / 2, 0]); for (let i = 0; i < 4; i++) add(bl, K.box(.03, .42, .17), M.paint(0x2f7df0), [0, Math.cos(i * Math.PI / 2) * .24, Math.sin(i * Math.PI / 2) * .24], [i * Math.PI / 2, .5, 0]); let S = {};
      return { chart: ch, dur: () => 6, draw(t, P) { const k = kk(P), mi = 60 * K.clamp(t / 5.6, 0, 1), v = 20 + 60 * Math.exp(-k * mi), r = .36 + P.A / 400 * .5, h = K.clamp(P.m / 1e3 * .85 / r / r * .9, .1, 2.2), X = -.75; w.put(X, .72, .72 + h, 0, r * .96); C.heatc(v / 100, m.color); gl.scale.set(r, h + .25, r); gl.position.set(X, .72 + (h + .25) / 2, 0); th.set(v); st.put((v - 20) / 90 * P.A / 300, t, X, .75 + h, r * .7, 1); fa.visible = !!P.f; bl.rotation.x = t * 14; wi.set(P.f ? 60 : 0, i => { const u = (C.rnd(i, 3.1) + t * .9) % 1; return [-2.45 + u * 2.6, 1.55 + (C.rnd(i, 7.7) - .5) * .9, (C.rnd(i, 5.5) - .5) * .9]; }); S = { k, v, mi, y: th.top(v) }; ch.draw({ x0: 0, x1: 60, y0: 0, y1: 5, nx: 6, ny: 5, xl: 'time (min)', yl: 'ln(T − Tₛ)', lines: [[x => Math.log(60) - k * x, '#ffd24a', 'measured']], dots: [[mi, Math.log(60) - k * mi, '#ffffff']] }); },
        read: (t, P) => [{ k: F(S.k, 4) + ' per min', h: F(Math.LN2 / S.k, 0) + ' min', p: F((P.f ? 24 : 12) * P.A / 1e4 * 60, 1) + ' W', t: F(20 + 60 * Math.exp(-S.k * 30), 1) + ' °C' }, S.mi < 60 ? 'motion' : 'rest', `${F(S.v, 0)} °C after ${F(S.mi, 0)} min`, `k = ${P.f ? 24 : 12} × ${F(P.A / 1e4, 3)} m² ÷ (${F(P.m / 1e3, 1)} kg × 4186) × 60 s = ${F(S.k, 4)}.`],
        labels: [C.label(() => F(S.v, 0) + ' °C', () => S.y, 'amber', 3, 0)] };
    }
  });

  const KC = .05, run = (P, now, t) => { const W = 200, mx = v => (W * v + P.m * 5) / (W + P.m), k2 = KC * W / (W + P.m) * 1; if (now) return 20 + (mx(90) - 20) * Math.exp(-k2 * t); if (t < P.w) return 20 + 70 * Math.exp(-KC * t); return 20 + (mx(20 + 70 * Math.exp(-KC * P.w)) - 20) * Math.exp(-k2 * (t - P.w)); };
  C.activity({
    nav: 'Milk now or later?', title: 'A coffee puzzle', env: 'studio', cam: { w: 7.2, h: 4.4, target: [0, 1.75, 0], dir: [.08, .22, 1] },
    explain: 'You have hot coffee and cold milk, and your friend comes in some minutes. You want to serve the coffee as hot as possible. Should you add the milk at once or just before serving? Guess first, then try.',
    params: [range('m', 'Milk', 20, 100, 20, 60, 'g'), range('w', 'The friend comes after', 5, 20, 5, 10, 'min')],
    reads: { a: 'Milk at once', b: 'Milk later', d: 'Difference', w: 'Hotter in the end' },
    steps: ['Guess, then play it.', 'Wait longer. Does the difference grow?', 'Explain it with Newton\'s law.'],
    remember: ['Black coffee is hotter, so it loses more heat each minute.', 'Milk at once lowers the difference to the room, so less heat is lost.', 'More liquid also cools more slowly.', 'Result: add the milk at once.'],
    note: 'Coffee 200 g at 90 °C, milk 5 °C, room 20 °C, k = 0.05 per minute for 200 g. Milk and coffee are treated like water.',
    auto: [[{ m: 60, w: 10 }, 'After 10 minutes: the early milk wins by about 5 °C.'], [{ m: 100, w: 20 }, 'More milk, longer wait: a larger difference.'], [{ m: 20, w: 5 }, 'Little milk: hardly any difference.']],
    make(root) {
      C.bench(root, 6.4, .7, 1.8); const X = [-1.75, .75], cs = X.map((x, i) => cup(root, x, .72, i ? 0xd9483b : 0x2f7df0)), st = X.map(() => C.steam(root, 50)), th = X.map(x => C.thermo(root, x + 1.2, .7, .1, 1.9, 0, 100, 20).probe([x + .3, 1.4, .1], [[x + .85, 1.85, .15], [x + .5, 1.8, .12]])), mk = X.map(() => C.dots(root, 40, 0xffffff, .035)), ch = C.graph('Two cups of coffee'), dk = new T.Color(0x3a1c0c), li = new T.Color(0xc79a6b); let S = {};
      return { chart: ch, dur: () => 8, draw(t, P) { const z = K.clamp((t - .9) / 5.6, 0, 1), m = P.w * z, late = z >= 1, a = t < .5 ? 90 : run(P, 1, m), b = late && t > 7 ? run(P, 0, P.w) : 20 + 70 * Math.exp(-KC * m); const V = [a, b], u = [K.clamp((t - .3) / .5, 0, 1), K.clamp((t - 6.6) / .5, 0, 1)]; X.forEach((x, i) => { cs[i].li.material.color.copy(dk).lerp(li, u[i] * (.35 + P.m / 160)); st[i].put((V[i] - 20) / 90, t, x, 1.55, .42, 1.1); th[i].set(V[i]); mk[i].set(u[i] > 0 && u[i] < 1 ? 40 : 0, j => { const q = (j / 40 + t * 2) % 1; return [x + .3 - q * .25, 2.6 - q * q * 1.1, .02 * Math.sin(j)]; }); }); S = { a, b, ya: th[0].top(a), yb: th[1].top(b), A: run(P, 1, P.w), B: run(P, 0, P.w), end: t > 7 }; ch.draw({ x0: 0, x1: 20, y0: 0, y1: 100, nx: 4, ny: 5, xl: 'time (min)', yl: '°C', lines: [[x => run(P, 1, x), '#5ab0ff', 'milk at once', undefined, 0, P.w], [x => 20 + 70 * Math.exp(-KC * x), '#ff8a5c', 'milk later', undefined, 0, P.w]], dots: [[m, a, '#ffffff'], [m, b, '#ffffff']] }); },
        read: (t, P) => [{ a: F(S.a, 1) + ' °C', b: F(S.b, 1) + ' °C', d: F(Math.abs(S.a - S.b), 1) + ' °C', w: S.end ? 'milk at once' : '?' }, S.end ? 'rest' : 'motion', S.end ? `Milk at once is ${F(S.A - S.B, 1)} °C hotter` : 'Wait and see', S.end ? `${F(S.A, 1)} °C against ${F(S.B, 1)} °C after ${P.w} minutes.` : 'The black coffee is still hotter, but it falls faster.'],
        labels: [C.label(() => F(S.a, 0) + ' °C', () => S.ya, 'cyan', 3, 0), C.label(() => F(S.b, 0) + ' °C', () => S.yb, 'amber', 3, 0), C.label('milk at once', () => [X[0], .75, .8], 'cyan', 2, -10), C.label('milk later', () => [X[1], .75, .8], 'amber', 2, -10)] };
    }
  });
  C.missions(cool, [
    ['Set the textbook case: 94 °C falls to 86 °C in 2 minutes.', P => P.T === 94 && P.s === 20 && P.k === .0571 && P.m === 2, { T: 94, s: 20, k: .0571, m: 2 }],
    ['Flat bowl, 80 °C, room 20 °C: wait until about 50 °C.', P => P.T === 80 && P.s === 20 && P.k === .1 && P.m === 7, { T: 80, s: 20, k: .1, m: 7 }],
    ['Keep tea of 90 °C above 60 °C for 20 minutes.', P => P.T === 90 && P.m === 20 && at(P, 20) > 60, { T: 90, s: 30, k: .03, m: 20 }],
    ['Find the fastest cooling at the start.', P => P.T === 100 && P.s === 10 && P.k === .1, { T: 100, s: 10, k: .1 }],
    ['Find the slowest cooling at the start.', P => P.T === 60 && P.s === 30 && P.k === .03, { T: 60, s: 30, k: .03 }]
  ], { defs: { T: 70, s: 25, k: .0571, m: 5 } });
})();
