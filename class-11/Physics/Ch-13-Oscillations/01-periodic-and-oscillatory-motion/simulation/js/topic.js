/* Unit 1: Periodic and oscillatory motion */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, W = 2 * Math.PI;
  const NM = [['Clock hand', 'yes', 'no: it goes round'], ['Swinging ball', 'yes', 'yes, round a rest point'], ['Bouncing ball', 'yes', 'up and down, but no rest point in the middle'], ['Burning candle', 'no', 'no: only down']], u = (t, P) => (t / P.T) % 1, HT = [(t, P) => Math.cos(W * t / P.T), (t, P) => Math.cos(W * t / P.T), (t, P) => 4 * u(t, P) * (1 - u(t, P)), t => 1 - t / 14];
  C.activity({
    nav: 'Does it repeat?', title: 'Periodic, oscillating, or neither?', env: 'studio', cam: { w: 8.2, h: 4.4, target: [0, 1.75, 0], dir: [.05, .16, 1] },
    explain: 'A motion that repeats after equal times is periodic. If it also goes to and fro about a rest point, it is an oscillation. The clock hand repeats but never turns back. The candle never repeats at all.',
    params: [choice('k', 'Look at', NM.map((n, i) => [i, n[0]]), 1), range('T', 'Time for one cycle', 1, 4, .5, 2, 's', 1)],
    reads: { p: 'Periodic?', o: 'To and fro?', T: 'Period T', f: 'Frequency 1/T' },
    steps: ['Look at all four, one after the other.', 'Double the period. What happens to the frequency?', 'Find another example of each kind at home.'],
    remember: ['Periodic: repeats after a fixed time, the period T.', 'Oscillation: to and fro about a rest point.', 'Every oscillation without losses is periodic, but not every periodic motion is an oscillation.', 'Frequency ν = 1/T, unit hertz (Hz).'],
    note: 'Models: the cycle time is set by hand, so heights and lengths do not fit to it. The ball bounces without losses. A real candle burns much slower.',
    auto: [[{ k: 0, T: 2 }, 'The clock hand: periodic, but only round and round.'], [{ k: 1, T: 2 }, 'The swinging ball: periodic and to and fro.'], [{ k: 2, T: 2 }, 'The bouncing ball: periodic.'], [{ k: 3, T: 2 }, 'The candle: it never repeats.']],
    make(root) {
      const X = [-3, -1, 1, 3], ch = C.graph('Position against time'), rg = add(root, new T.TorusGeometry(.8, .035, 12, 60), new T.MeshBasicMaterial({ color: 0xffd24a }), null, [Math.PI / 2, 0, 0]); rg.castShadow = false; X.forEach(x => add(root, K.cyl(.72, .78, .4, 48), M.satin(0x33415f), [x, .2, 0]));
      add(root, K.cyl(.05, .05, 1, 16), M.metal(), [X[0], .8, -.1]); add(root, K.cyl(.7, .7, .1, 56), M.satin(0xf4f1ea), [X[0], 1.85, 0], [Math.PI / 2, 0, 0]); add(root, new T.TorusGeometry(.7, .05, 12, 56), M.dark(), [X[0], 1.85, .03]); for (let i = 0; i < 12; i++) add(root, K.box(.03, .12, .02), M.dark(), [X[0] + .57 * Math.sin(i * W / 12), 1.85 + .57 * Math.cos(i * W / 12), .06], [0, 0, -i * W / 12]); const hd = C.group(root); hd.position.set(X[0], 1.85, .09); add(hd, K.box(.05, .56, .02), M.paint(0xd9483b), [0, .24, 0]); add(hd, K.cyl(.05, .05, .05, 18), M.dark(), null, [Math.PI / 2, 0, 0]);
      add(root, K.cyl(.045, .045, 2.6, 16), M.metal(), [X[1], 1.7, -.4]); add(root, K.box(.08, .08, .5), M.metal(), [X[1], 3, -.2]); const pd = C.pend(root, X[1], 3, 0x2f7df0, .17);
      add(root, K.cyl(.45, .45, 2.3, 40), C.TUBE(), [X[2], 1.55, 0]).castShadow = false; const bl = add(root, new T.SphereGeometry(.2, 32, 24), M.paint(0xe0702a)); add(root, K.cyl(.3, .34, .08, 36), M.metal(), [X[3], .44, 0]); const ca = add(root, K.cyl(.15, .15, 1, 32), M.satin(0xf4ead2)), wi = add(root, K.cyl(.012, .012, .1, 8), M.dark()), fl = add(root, new T.SphereGeometry(.09, 20, 16), new T.MeshBasicMaterial({ color: 0xffb52e })); fl.castShadow = false; let S = {};
      return { chart: ch, dur: () => 10, draw(t, P) { hd.rotation.z = -W * t / P.T; pd.swing(.42 * Math.cos(W * t / P.T), 1.75); bl.position.set(X[2], .6 + 1.6 * HT[2](t, P), 0); const h = 1.6 * HT[3](t); ca.scale.y = h; ca.position.set(X[3], .48 + h / 2, 0); wi.position.set(X[3], .52 + h, 0); fl.position.set(X[3], .66 + h, 0); fl.scale.set(1, 1.7 + .15 * Math.sin(t * 9), 1); rg.position.set(X[P.k], .41, 0); S = { x: X[P.k] }; ch.draw({ x0: 0, x1: 10, y0: -1, y1: 1, nx: 5, ny: 2, xl: 'time (s)', yl: P.k === 1 ? 'sideways' : 'height', lines: [[q => HT[P.k](q, P), '#ffd24a', NM[P.k][0]]], dots: [[t, HT[P.k](t, P), '#ffffff']] }); },
        read: (t, P) => [{ p: NM[P.k][1], o: NM[P.k][2].split(/[:,]/)[0], T: P.k === 3 ? 'none' : F(P.T, 1) + ' s', f: P.k === 3 ? 'none' : F(1 / P.T, 2) + ' Hz' }, P.k === 1 ? 'rest' : 'motion', ['Periodic, not an oscillation', 'Periodic and an oscillation', 'Periodic', 'Not periodic'][P.k], P.k === 3 ? 'The height only gets smaller. No time exists after which everything is as before.' : `ν = 1 ÷ ${F(P.T, 1)} s = ${F(1 / P.T, 2)} Hz. To and fro: ${NM[P.k][2]}.`],
        labels: X.map((x, i) => C.label(NM[i][0], () => [x, .1, .8], i % 2 ? 'cyan' : undefined, 3, 0)) };
    }
  });

  const SP = [['Soft', .5], ['Medium', 1.1], ['Stiff', 2]], T0 = P => 1 / SP[P.s][1] * .9, rate = P => Math.max(1, P.n * T0(P) / 10), ms = P => (P.n * T0(P) + P.e) / P.n;
  C.activity({
    nav: 'Time it well', title: 'Why we count many oscillations', env: 'lab', cam: { w: 6.6, h: 4.4, target: [.3, 1.85, 0], dir: [.08, .14, 1] },
    explain: 'Your thumb is slow: the stopwatch is always wrong by some tenths of a second. If you time only one oscillation, this ruins the result. Time twenty and divide by twenty, and the same mistake becomes twenty times smaller.',
    params: [choice('s', 'Spring', SP.map((s, i) => [i, s[0]]), 1), range('n', 'Oscillations you count', 1, 20, 1, 5), range('e', 'Thumb too late by', 0, .4, .1, .2, 's', 1)],
    reads: { c: 'Counted', w: 'Stopwatch', m: 'Your period', r: 'True period' },
    steps: ['Time only one oscillation.', 'Time 20 oscillations with the same thumb.', 'Set the thumb to 0 s.'],
    remember: ['Period T = whole time ÷ number of oscillations.', 'One oscillation: from a point back to it, moving in the same direction.', 'The error in T is the thumb error divided by n.', 'Frequency in hertz: oscillations in one second.'],
    note: 'Long measurements are shown faster than real, at most in 10 seconds. The amplitude is taken as constant.',
    auto: [[{ s: 1, n: 1, e: .2 }, 'One oscillation: 1.02 s instead of 0.82 s.'], [{ s: 1, n: 5, e: .2 }, 'Five oscillations: 0.86 s.'], [{ s: 1, n: 20, e: .2 }, 'Twenty oscillations: 0.83 s.']],
    make(root) {
      C.gantry(root, 2.2, 3.3); const g2 = C.group(root), bb = [0, 1, 2].map(i => { const o = C.bob(root, 0, 3.3, [0x2f7df0, 0xd9483b, 0x3aa856][i], 2); return o; }), wt = C.board(g2, 1.9, .95, { legs: 1.25 }); g2.position.set(2.5, 1.75, .1); const mk = C.stick(root, 0xffd24a, .012); mk.to([-.6, 1.6, 0], [.6, 1.6, 0]); const ch = C.graph('Period you measure'); let S = {};
      return { chart: ch, dur: P => (P.n * T0(P) + P.e) / rate(P) + .6, draw(t, P) { const r = t * rate(P), end = P.n * T0(P), q = Math.min(r, end + P.e), y = 1.6 + .55 * Math.cos(W * r / T0(P)); bb.forEach((b, i) => { b.put(y); b.show(i === P.s); }); S = { c: Math.min(P.n, Math.floor(r / T0(P) + 1e-6)), q, done: r >= end + P.e - 1e-6, y }; wt.set([[F(q, 2) + ' s', .42, S.done ? '#3ee08a' : '#ffd24a'], [S.c + ' of ' + P.n, .2, '#9cc8ff']]); const top = C.nice(T0(P) * 1.6); ch.draw({ x0: 0, x1: 20, y0: 0, y1: top, nx: 5, ny: 4, yd: 2, xl: 'oscillations counted', yl: 'period (s)', lines: [[n => T0(P), '#3ee08a', 'true', [6, 8]], [n => (n * T0(P) + P.e) / n, '#ffd24a', 'measured', null, 1, 20]], dots: [[P.n, ms(P), '#ffffff']] }); },
        read: (t, P) => [{ c: S.c + ' of ' + P.n, w: F(S.q, 2) + ' s', m: S.done ? F(ms(P), 3) + ' s' : '…', r: F(T0(P), 3) + ' s' }, S.done ? 'rest' : 'motion', S.done ? `T = ${F(ms(P), 3)} s, wrong by ${F(P.e / P.n / T0(P) * 100, 1)}%` : 'Counting', `(${F(P.n * T0(P), 2)} s + ${F(P.e, 1)} s) ÷ ${P.n} = ${F(ms(P), 3)} s.${rate(P) > 1.01 ? ' Shown ' + F(rate(P), 1) + ' times faster than real.' : ''}`],
        labels: [C.label('stopwatch', () => [2.5, 2.3, .1], 'cyan', 2, 14), C.label(() => S.c + '', () => [.45, S.y, 0], 'amber', 3, 0)] };
    }
  });

  const RT = [[1, '1 : 1'], [1.5, '3 : 2'], [2, '2 : 1'], [3, '3 : 1'], [Math.SQRT2, '√2 : 1']], per = P => P.B === 0 || [1, 2, 3].includes(P.r) ? P.T : P.r === 1.5 ? 2 * P.T : 0, f1 = (t, P) => 4 * Math.sin(W * t / P.T), f2 = (t, P) => P.B * Math.sin(W * P.r * t / P.T), sum = {
    nav: 'Add two rhythms', title: 'When does the sum repeat?', env: 'workshop', cam: { w: 6.8, h: 4.5, target: [0, 1.9, 0], dir: [.06, .12, 1] },
    explain: 'The green load adds up the movements of the red and the blue one. If the two rhythms fit into each other, the sum repeats, even if it looks wild. With the ratio √2 they never fit again: the sum is not periodic.',
    params: [range('T', 'Period of the red load', 1, 3, .5, 2, 's', 1), choice('r', 'Frequencies blue : red', RT, 2), range('B', 'Amplitude of the blue load', 0, 4, 1, 3, 'cm')],
    reads: { a: 'Red, period', b: 'Blue, period', c: 'Sum repeats after', x: 'Sum now' },
    steps: ['Try 2 : 1 and count one pattern.', 'Try 3 : 2. How long is the pattern now?', 'Choose √2 : 1 and look for a repeat.'],
    remember: ['A sine and a cosine with the same ω add up to one single sine.', 'A sum is periodic if the periods have a common multiple.', 'The common period is the smallest such multiple.', 'Fourier: every periodic motion is a sum of sines and cosines.'],
    note: 'The green load is moved so that it always shows the sum. White dots in the graph mark one full pattern.',
    auto: [[{ T: 2, r: 2, B: 3 }, '2 : 1: repeats after 2 s.'], [{ T: 2, r: 1.5, B: 4 }, '3 : 2: repeats only after 4 s.'], [{ T: 2, r: Math.SQRT2, B: 4 }, '√2 : 1: never repeats.'], [{ T: 2, r: 1, B: 4 }, '1 : 1: one bigger sine.']],
    make(root) {
      const X = [-1.9, 0, 1.9], k = .12, Y = 1.65; C.gantry(root, 5.4, 3.5); const b = [0xd9483b, 0x2f7df0, 0x3aa856].map((c, i) => C.bob(root, X[i], 3.5, c, 1.5)), ch = C.graph('The sum against time'); X.forEach(x => C.stick(root, 0xffd24a, .01).to([x - .5, Y, -.2], [x + .5, Y, -.2])); [-.95, .95].forEach((x, i) => { add(root, K.box(.3, .07, .04), new T.MeshBasicMaterial({ color: 0xf4f1ea }), [x, i ? Y + .07 : Y, 0]).castShadow = false; add(root, i ? K.box(.3, .07, .04) : K.box(.07, .3, .04), new T.MeshBasicMaterial({ color: 0xf4f1ea }), [x, i ? Y - .07 : Y, 0]).castShadow = false; }); let S = {};
      return { chart: ch, dur: () => 12, draw(t, P) { const a = f1(t, P), c = f2(t, P); b[0].put(Y + a * k); b[1].put(Y + c * k); b[2].put(Y + (a + c) * k); S = { a, c, y: [Y + a * k, Y + c * k, Y + (a + c) * k] }; const p = per(P), d = [[t, a + c, '#ffd24a']]; if (p) for (let q = 0; q <= 12.01; q += p) d.unshift([q, 0, '#ffffff']); ch.draw({ x0: 0, x1: 12, y0: -8, y1: 8, nx: 6, ny: 4, xl: 'time (s)', yl: 'cm', lines: [[q => f1(q, P), '#8a3a33', 'red'], [q => f2(q, P), '#2f5596', 'blue'], [q => f1(q, P) + f2(q, P), '#57d873', 'sum']], dots: d }); },
        read: (t, P) => { const p = per(P); return [{ a: F(P.T, 2) + ' s', b: P.B ? F(P.T / P.r, 2) + ' s' : 'at rest', c: p ? F(p, 1) + ' s' : 'never', x: num(S.a + S.c, 1) + ' cm' }, p ? 'motion' : 'info', p ? `The sum repeats every ${F(p, 1)} s` : 'The sum never repeats', p ? (P.r === 1.5 && P.B ? `2 cycles of red = 3 cycles of blue = ${F(p, 1)} s.` : P.B ? `1 cycle of red = ${F(P.r, 0)} of blue = ${F(p, 1)} s.` : 'Blue is at rest: the sum is just red.') : 'No whole number of red cycles is as long as a whole number of blue cycles.']; },
        labels: X.map((x, i) => C.label(() => ['red', 'blue', 'sum'][i], () => [x + .48, S.y[i], 0], ['amber', 'cyan', undefined][i], 3, 0)) };
    }
  };
  C.activity(sum);
  C.missions(sum, [
    ['Make a sum that never repeats.', P => per(P) === 0, { T: 2, r: Math.SQRT2, B: 3 }],
    ['Make the sum repeat after exactly 6 s.', P => per(P) === 6, { T: 3, r: 1.5, B: 3 }],
    ['Make one single sine with amplitude 7 cm.', P => P.r === 1 && P.B === 3, { T: 2, r: 1, B: 3 }],
    ['Blue: three cycles each second. Red: one cycle each second.', P => P.T === 1 && P.r === 3 && P.B > 0, { T: 1, r: 3, B: 3 }],
    ['Red has a period of 1.5 s. Make the sum repeat after 3 s.', P => P.T === 1.5 && per(P) === 3, { T: 1.5, r: 1.5, B: 3 }]
  ], { defs: { T: 2.5, r: 2, B: 2 } });
})();
