/* Unit 5: Force law for SHM */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, W = 2 * Math.PI, near = (a, b, e = 1e-3) => Math.abs(a - b) < e;
  C.activity({
    nav: 'The spring pulls back', title: 'F = −kx makes the rhythm', env: 'lab', cam: { w: 7, h: 4, target: [0, 1.3, 0], dir: [.06, .16, 1] },
    explain: 'The spring always pulls or pushes back to the middle. Twice as far means twice the force. This simple law alone makes a simple harmonic motion. The period depends only on the mass and on the stiffness k, not on how far you pull.',
    params: [range('m', 'Mass', 1, 5, .5, 2, 'kg', 1), range('k', 'Spring constant k', 10, 100, 10, 50, 'N/m'), range('A', 'Pulled by', 5, 30, 5, 20, 'cm')],
    reads: { f: 'Force now', a: 'Acceleration', T: 'Period 2π√(m/k)', w: 'ω = √(k/m)' },
    steps: ['Double the amplitude. Does the period change?', 'Make the mass four times as large.', 'Read the slope of the graph.'],
    remember: ['Force law of SHM: F = −kx.', 'ω = √(k/m) and T = 2π√(m/k).', 'Four times the mass: twice the period.', 'F against x is a straight line with slope −k.'],
    note: 'Massless spring that obeys Hooke’s law, no friction. The force arrow is drawn relative to its largest value.',
    auto: [[{ m: 2, k: 50, A: 20 }, '2 kg on 50 N/m: T = 1.26 s.'], [{ m: 2, k: 50, A: 10 }, 'Half the amplitude: the same period.'], [{ m: 5, k: 50, A: 20 }, 'More mass: slower.'], [{ m: 2, k: 100, A: 20 }, 'Stiffer spring: quicker.']],
    make(root) {
      const k = 5, y = .5; C.track1(root, -3.2, 6.2, y); const c = C.scart(root, 0xd9483b, -3.2, y), ld = C.kg(root, 0x5b6675), fo = C.force(root, 0xffa62e, 'F', .05), ch = C.graph('Force against place'), bd = C.stick(root, 0xffd24a, .012); bd.to([0, .52, .68], [0, .8, .68]); let S = {};
      return { chart: ch, dur: () => 10, draw(t, P) { const w = Math.sqrt(P.k / P.m), x = P.A / 100 * Math.cos(w * t), f = -P.k * x; ld.size(P.m); c.put(x * k); ld.position.set(x * k, y + .4 + ld.h, 0); fo.put(x * k, y + 1.35, 0, f / (P.k * P.A / 100) * 1.25, 0); S = { x, f, w, h: ld.h }; const mx = C.nice(P.k * P.A / 100); ch.draw({ x0: -30, x1: 30, y0: -mx, y1: mx, nx: 6, ny: 4, yd: C.decs(mx, 2), xl: 'x (cm)', yl: 'F (N)', lines: [[q => -P.k * q / 100, '#ffa62e', 'F = −kx', null, -P.A, P.A]], dots: [[x * 100, f, '#ffffff']] }); },
        read: (t, P) => [{ f: num(S.f, 1) + ' N', a: num(S.f / P.m, 2) + ' m/s²', T: F(W / S.w, 2) + ' s', w: F(S.w, 2) + ' rad/s' }, 'motion', `T = ${F(W / S.w, 2)} s`, `F = −${P.k} × ${num(S.x, 3)} m = ${num(S.f, 1)} N. T = 2π√(${F(P.m, 1)} ÷ ${P.k}) = ${F(W / S.w, 2)} s.`],
        labels: [fo.lab('amber', 3), C.label(() => F(LAB.app.sim.P.m, 1) + ' kg', () => [S.x * k, y + .4 + S.h / 2, .35], 'cyan', 2, 0), C.label('middle', () => [0, .5, .72], undefined, 2, -12)] };
    }
  });

  const PL = [['Moon', 1.62], ['Earth', 9.8], ['Jupiter', 24.8]];
  C.activity({
    nav: 'Hanging load', title: 'Gravity moves the middle, not the rhythm', env: 'workshop', cam: { w: 6, h: 4.8, target: [.2, 2.05, 0], dir: [.08, .1, 1] },
    explain: 'Hang a load on a spring: it sinks to a new rest point and oscillates about it. On Jupiter it sinks much deeper than on the Moon. But the period is the same everywhere! Gravity only shifts the middle.',
    params: [range('m', 'Mass', .2, 1, .2, .6, 'kg', 1), range('k', 'Spring constant k', 20, 60, 10, 30, 'N/m'), choice('g', 'Place', PL.map((p, i) => [i, p[0]]), 1)],
    reads: { d: 'Sinks by d = mg/k', T: 'Period', x: 'Away from the rest point', f: 'Spring force now' },
    steps: ['Compare Moon, Earth and Jupiter.', 'Where is the spring force equal to the weight?', 'Measure d on Earth and calculate T from it.'],
    remember: ['Rest point: kd = mg.', 'About the rest point: net force −kx, so again SHM.', 'T = 2π√(m/k), the same on every planet.', 'Also T = 2π√(d/g).'],
    note: 'Amplitude always 12 cm. Think of the workshop as moved to the other places. If the spring gets shorter than without load, it pushes.',
    auto: [[{ m: .6, k: 30, g: 1 }, 'Earth: sinks 19.6 cm, T = 0.89 s.'], [{ m: .6, k: 30, g: 0 }, 'Moon: sinks only 3 cm, T = 0.89 s.'], [{ m: .6, k: 30, g: 2 }, 'Jupiter: sinks 50 cm, T = 0.89 s.']],
    make(root) {
      const k = 1.7, H = 4, L0 = .95, A = .12; C.gantry(root, 2.6, H); const b = C.bob(root, 0, H, 0x3aa856, .6), l0 = C.stick(root, 0x9db0ce, .012), l1 = C.stick(root, 0xffd24a, .012), sp = C.span(root, 0x3ee0c4, .014), sf = C.force(root, 0x5ab0ff, 'spring', .035), wf = C.force(root, 0xff6b5c, 'weight', .035), ch = C.graph('Place below the unloaded spring'); let S = {};
      return { chart: ch, dur: () => 8, draw(t, P) { const g = PL[P.g][1], d = P.m * g / P.k, w = Math.sqrt(P.k / P.m), x = A * Math.cos(w * t); b.size(P.m); const h = b.g.h, top = H - L0, y0 = top - d * k, y = y0 + x * k; b.put(y - h / 2 - .16); l0.to([-.95, top, 0], [.95, top, 0]); l1.to([-.95, y0, 0], [.95, y0, 0]); sp(.8, top, .8, y0, .02); const f = P.k * (d - x), fm = Math.max(P.k * (d + A), P.m * g), q = .9 / fm; sf.put(-.35, y - .2, .25, 0, f * q); wf.put(-.35, y - .2 - h / 2, .25, 0, -P.m * g * q); S = { d, w, x, f, top, y0 }; ch.draw({ x0: 0, x1: 8, y0: -1.4, y1: .2, nx: 4, ny: 4, yd: 1, xl: 'time (s)', yl: 'height (m)', lines: [[u => -d, '#e0a92e', 'rest point', [6, 8]], [u => -d + A * Math.cos(w * u), '#57d873', 'load']], dots: [[t, -d + x, '#ffffff']] }); },
        read: (t, P) => [{ d: F(S.d * 100, 1) + ' cm', T: F(W / S.w, 2) + ' s', x: num(S.x * 100, 1) + ' cm', f: num(S.f, 1) + ' N' }, 'motion', `${PL[P.g][0]}: T = ${F(W / S.w, 2)} s`, `d = ${F(P.m, 1)} × ${PL[P.g][1]} ÷ ${P.k} = ${F(S.d * 100, 1)} cm. T = 2π√(d/g) = ${F(W * Math.sqrt(S.d / PL[P.g][1]), 2)} s.`],
        labels: [C.label('without load', () => [-1.05, S.top, 0], undefined, 2, 0), C.label('rest point', () => [-1.05, S.y0, 0], 'amber', 3, 0), C.label(() => F(S.d * 100, 1) + ' cm', () => [1.05, (S.top + S.y0) / 2, 0], 'cyan', 3, 0)] };
    }
  });

  const LY = [['One spring', P => P.a], ['Side by side', P => P.a + P.b], ['End to end', P => P.a * P.b / (P.a + P.b)], ['One on each side', P => P.a + P.b]], ke = P => LY[P.l][1](P), combo = {
    nav: 'Two springs', title: 'Combine springs', env: 'studio', cam: { w: 7.4, h: 3.9, target: [0, 1.2, 0], dir: [.14, .26, 1] },
    explain: 'Two springs can act like one stiffer or one softer spring. Side by side they share the work: the constants add up. End to end both get longer: the pair is softer than each alone. One on each side? Both push the cart back, so they add up too.',
    params: [choice('l', 'Arrangement', LY.map((l, i) => [i, l[0]]), 1), range('a', 'Red spring', 20, 100, 20, 60, 'N/m'), range('b', 'Blue spring', 20, 100, 20, 40, 'N/m'), range('m', 'Mass of the cart', 1, 4, 1, 2, 'kg')],
    reads: { k: 'Together like k =', T: 'Period', w: 'ω', f: 'Oscillations in 10 s' },
    steps: ['Compare side by side with end to end.', 'Which arrangement equals one on each side?', 'Cut a spring into halves: is a half stiffer? Think of end to end.'],
    remember: ['Side by side: k = k₁ + k₂.', 'End to end: 1/k = 1/k₁ + 1/k₂.', 'One on each side: k = k₁ + k₂.', 'Half a spring has twice the k.'],
    note: 'Amplitude always 20 cm. Massless springs, no friction. With one spring only the red one is used.',
    auto: [[{ l: 1, a: 60, b: 40, m: 2 }, 'Side by side: 100 N/m.'], [{ l: 2, a: 60, b: 40, m: 2 }, 'End to end: only 24 N/m.'], [{ l: 3, a: 60, b: 40, m: 2 }, 'One on each side: 100 N/m again.'], [{ l: 0, a: 60, b: 40, m: 2 }, 'One spring: 60 N/m.']],
    make(root) {
      const k = 4, y = .5, wx = -3.2; C.track1(root, wx, 6.4, y); const w2 = C.group(root); add(w2, K.rbox(.18, 1.1, 1.2, .03), M.satin(0x7d8896), [3.29, y + .4, 0]); const c = C.cart(root, 0xe0a92e, 1, .66), s1 = C.coil(root, 0xff5a4a, .12, 13), s2 = C.coil(root, 0x4a90ff, .12, 13), jn = add(root, K.cyl(.05, .05, .3, 18), M.dark(), null, [Math.PI / 2, 0, 0]), ch = C.barsS('Spring constants (N/m)', 0), st = [0, 1, 2, 3].map(i => add(root, K.rbox(.42, .12, .42, .03), M.metal(0x9fb0c2, .4))); let S = {};
      return { chart: ch, dur: () => 10, draw(t, P) { const K0 = ke(P), w = Math.sqrt(K0 / P.m), u = .2 * Math.cos(w * t), x = u * k, h = y + .3, l = x - .5, r = x + .5; c.go(x, 0, x); c.position.y = y; st.forEach((q, i) => { q.visible = i < P.m; q.position.set(x, y + .46 + i * .125, 0); }); w2.visible = P.l === 3; jn.visible = P.l === 2; s2.visible = P.l > 0; if (P.l === 1) { s1.to([wx, h, .2], [l, h, .2]); s2.to([wx, h, -.2], [l, h, -.2]); } else if (P.l === 2) { const j = wx + (-.5 - wx) / 2 + x * P.b / (P.a + P.b); s1.to([wx, h, 0], [j, h, 0]); s2.to([j, h, 0], [l, h, 0]); jn.position.set(j, h, 0); } else { s1.to([wx, h, 0], [l, h, 0]); if (P.l === 3) s2.to([r, h, 0], [3.2, h, 0]); } S = { K0, w, x, l: P.l, T: W / w }; ch.draw([['red', P.a, '#ff5a4a'], ['blue', P.l ? P.b : 0, '#4a90ff'], ['together', K0, '#ffd24a']], 200); },
        read: (t, P) => [{ k: F(S.K0, 1) + ' N/m', T: F(S.T, 2) + ' s', w: F(S.w, 2) + ' rad/s', f: F(10 / S.T, 1) }, 'motion', `${LY[P.l][0]}: k = ${F(S.K0, 1)} N/m`, (P.l === 0 ? `Only the red spring: ${P.a} N/m.` : P.l === 2 ? `${P.a} × ${P.b} ÷ (${P.a} + ${P.b}) = ${F(S.K0, 1)} N/m.` : `${P.a} + ${P.b} = ${P.a + P.b} N/m.`) + ` T = 2π√(${P.m} ÷ ${F(S.K0, 1)}) = ${F(S.T, 2)} s.`],
        labels: [C.label(() => LAB.app.sim.P.m + ' kg', () => [S.x, y + .55, .4], 'cyan', 3, 0), C.label(() => LAB.app.sim.P.a + ' N/m', () => [S.l === 2 ? -2.6 : -1.9, y + .55, .2], 'amber', 3, 6), C.label(() => S.l === 0 ? '' : LAB.app.sim.P.b + ' N/m', () => S.l === 3 ? [2, y + .55, .2] : S.l === 2 ? [-1.1, y + .55, .2] : [-1.9, y + .12, .3], 'cyan', 3, 6)] };
    }
  };
  C.activity(combo);
  C.missions(combo, [
    ['Two springs of 100 N/m each should act like one of 50 N/m.', P => P.a === 100 && P.b === 100 && P.l === 2, { l: 2, a: 100, b: 100, m: 2 }],
    ['One spring on each side, together 120 N/m.', P => P.l === 3 && P.a + P.b === 120, { l: 3, a: 60, b: 60, m: 2 }],
    ['Find the slowest oscillation of all.', P => near(ke(P), 10) && P.m === 4, { l: 2, a: 20, b: 20, m: 4 }],
    ['Find the quickest oscillation of all.', P => ke(P) === 200 && P.m === 1, { l: 1, a: 100, b: 100, m: 1 }],
    ['With one spring only, reach ω = 5 rad/s.', P => P.l === 0 && near(ke(P) / P.m, 25), { l: 0, a: 100, b: 40, m: 4 }]
  ], { defs: { l: 1, a: 60, b: 40, m: 3 } });
})();
