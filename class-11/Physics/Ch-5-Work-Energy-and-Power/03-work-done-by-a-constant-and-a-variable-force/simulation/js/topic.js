/* Unit 3: Work done by a constant and a variable force */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, G, D } = C;
  C.activity({
    nav: 'Constant force', title: 'Four forces, but who does the work?', env: 'workshop', cam: { w: 11, h: 5, target: [0, 1.5, 0], dir: C.SIDE },
    explain: 'A crate is pushed along a rough floor. Four forces act on it: push, friction, weight and the push of the floor. Find the work of each one.',
    params: [range('P', 'Your push', 60, 160, 10, 100, 'N'), range('f', 'Friction', 0, 60, 10, 40, 'N'), range('d', 'Distance', 2, 10, 1, 8, 'm')],
    reads: { p: 'Work of the push', f: 'Work of friction', n: 'Work of weight and floor', t: 'Total work = gain of K' },
    steps: ['Read the four amounts of work. Which are zero, and why?', 'Which one is negative?', 'Double the distance. What happens to each?'],
    remember: ['Constant force along the motion: W = Fd, the area of a rectangle.', 'Weight and normal force are at right angles to the motion: no work.', 'Friction on a sliding body points backwards: negative work.', 'Textbook case: a cycle skids 10 m against 200 N. The road does −2000 J on it, but the cycle does no work on the road, which does not move.'],
    note: 'The crate has a mass of 25 kg and starts from rest. Shown in slow motion.',
    auto: [[{ P: 100, f: 40, d: 8 }, 'Push +800 J, friction −320 J.'], [{ P: 100, f: 0, d: 8 }, 'No friction: all 800 J become motion.'], [{ P: 160, f: 60, d: 10 }, 'Total +1000 J.']],
    make(root) {
      C.floor(root, 'concrete', 40, 2.8); const tr = C.track(root, -2.9, 5.6, 1.7), bx = C.crate(root, .95), man = C.person(root, 'observer'), p = C.force(root, 0x3ee08a, 'push', .055), f = C.force(root, 0xff5a4a, 'friction', .055), w = C.force(root, 0xffc22e, 'weight', .045), n = C.force(root, 0x5ab0ff, 'floor', .045), chart = C.barsS('Work so far (J)', 0); let x = 0;
      return { chart, dur: () => 4.2, draw(t, P) { const q = K.clamp((t - .4) / 3.4, 0, 1); x = P.d * q * q; tr.fit(0, P.d); const X = tr.X(x); bx.position.set(X + .475, .03, 0); man.walk(x * .8, q > 0 && q < 1 ? 1 : 0); C.work(man, { at: [X, .85, 0], face: 0, spread: .22, effort: .12 }); const k = .0085; p.put(X + .95, .6, .5, P.P * k, 0); f.put(X, .14, .6, -P.f * k || .001, 0); w.put(X + .3, 1.02, .6, 0, -.6); n.put(X + .66, .55, .6, 0, .6); chart.draw([['push', P.P * x, '#3ee08a'], ['friction', -P.f * x, '#ff7d6e'], ['weight', 0, '#ffc22e'], ['floor', 0, '#5ab0ff'], ['total', (P.P - P.f) * x, '#ff8fe0']], P.P * P.d); },
        read: (t, P, done) => [{ p: num(P.P * x, 0) + ' J', f: P.f ? num(-P.f * x, 0) + ' J' : '0 J', n: '0 J', t: num((P.P - P.f) * x, 0) + ' J' }, done ? 'rest' : 'info', done ? `Total ${num((P.P - P.f) * P.d, 0)} J` : 'Pushing', `${P.P} × ${F(x, 1)} − ${P.f} × ${F(x, 1)} = ${F((P.P - P.f) * x, 0)} J. This is the kinetic energy of the crate.`],
        labels: [p.lab('cyan', 3, 10), f.lab('amber', 3, -24), w.lab('amber', 1, 8), n.lab(undefined, 1, 8)] };
    }
  });

  const Fx = (P, x) => x <= P.a ? P.p : P.p + (P.q - P.p) * (x - P.a) / (20 - P.a), Wx = (P, x) => x <= P.a ? P.p * x : P.p * P.a + (P.p + Fx(P, x)) / 2 * (x - P.a), end = P => { for (let x = .1; x <= 20.001; x += .1) if (Wx(P, x) - P.f * x < -1e-6) return Math.max(0, x - .1); return 20; }, tr1 = {
    nav: 'Tired pusher', title: 'The push fades: use the area', env: 'site', cam: { w: 11, h: 5, target: [0, 1.5, 0], dir: C.SIDE },
    explain: 'Someone pushes a trunk over 20 m. The push stays constant at first and then falls steadily as they tire. Work is the area under the force and distance graph.',
    params: [range('p', 'Push at the start', 50, 150, 10, 100, 'N'), range('a', 'Constant up to', 2, 18, 2, 10, 'm'), range('q', 'Push at 20 m', 0, 150, 10, 50, 'N'), range('f', 'Friction', 0, 50, 10, 50, 'N')],
    reads: { p: 'Work of the push (area)', f: 'Work of friction', k: 'Kinetic energy of the trunk', n: 'Push now' },
    steps: ['Split the area into a rectangle and a trapezium and add them.', 'Compare with the reading at 20 m.', 'Let the push fall below friction. When does the trunk stop?'],
    remember: ['Variable force: W = area under the F–x graph = ∫F dx.', 'Textbook case: 100 N for 10 m, then down to 50 N at 20 m: 1000 + 750 = 1750 J.', 'Friction of 50 N over 20 m: −1000 J.', 'The trunk speeds up as long as the push is larger than friction.'],
    note: 'Speed on screen is not to scale. If all kinetic energy is used up, the trunk stops.',
    auto: [[{ p: 100, a: 10, q: 50, f: 50 }, 'Textbook case: 1750 J and −1000 J.'], [{ p: 100, a: 18, q: 50, f: 50 }, 'Constant for longer: a larger area.'], [{ p: 80, a: 2, q: 0, f: 50 }, 'Tires quickly: the trunk stops on the way.']],
    make(root) {
      C.floor(root, 'concrete', 40, 2.8); const tr = C.track(root, -2.9, 5.8, 1.7), bx = C.crate(root, .95), man = C.person(root, 'student'), p = C.force(root, 0x3ee08a, () => 'push ' + F(fn, 0) + ' N', .06), f = C.force(root, 0xff5a4a, 'friction', .055), graph = C.graph('Force against distance'); tr.fit(0, 20); let x = 0, fn = 0, e = 20;
      return { chart: graph, dur: P => .4 + end(P) * .23 + .4, draw(t, P) { e = end(P); x = K.clamp((t - .4) / .23, 0, e); fn = Fx(P, x); const X = tr.X(x), mv = x > 0 && x < e; bx.position.set(X + .475, .03, 0); man.walk(X * .9, mv ? 1 : 0); C.work(man, { at: [X, .85, 0], face: 0, spread: .22, effort: .03 + fn / 1200 }); const k = .0095; p.put(X + .95, .6, .5, fn * k || .001, 0); f.put(X, .14, .6, -P.f * k || .001, 0); graph.draw({ x0: 0, x1: 20, y0: 0, y1: 150, nx: 4, ny: 3, xl: 'x (m)', yl: 'force (N)', lines: [[[[0, P.p], [P.a, P.p], [20, P.q]], '#3ee08a', 'push'], [() => P.f, '#ff7d6e', 'friction', [8, 8]]], areas: [[u => Fx(P, u), 0, Math.max(.01, x), 'rgba(62,224,138,.3)']], dots: [[x, fn, '#ffffff']] }); },
        read: (t, P, done) => { const W = Wx(P, x), k = Math.max(0, W - P.f * x); return [{ p: F(W, 0) + ' J', f: P.f ? num(-P.f * x, 0) + ' J' : '0 J', k: F(k, 0) + ' J', n: F(fn, 0) + ' N' }, done ? (e < 19.95 ? 'motion' : 'rest') : 'info', done ? (e < 19.95 ? `Stopped after ${F(e, 1)} m` : `20 m: the push did ${F(W, 0)} J`) : `x = ${F(x, 1)} m`, x <= P.a ? `So far a rectangle: ${P.p} N × ${F(x, 1)} m.` : `Rectangle ${F(P.p * P.a, 0)} J + trapezium ${F(W - P.p * P.a, 0)} J.`]; },
        labels: [p.lab('cyan', 3, 10), f.lab('amber', 3, -24)] };
    }
  };
  C.activity(tr1);

  const FN = [['Spring, F = 10x', x => 10 * x, x => 5 * x * x], ['Curve, F = 2x²', x => 2 * x * x, x => 2 * x ** 3 / 3], ['Falling, F = 50 − 2x²', x => 50 - 2 * x * x, x => 50 * x - 2 * x ** 3 / 3]];
  C.activity({
    nav: 'Slice the area', title: 'From many small steps to an integral', env: 'studio', cam: { w: 9.6, h: 5.4, target: [0, 2.05, 0], dir: [.1, .13, 1] },
    explain: 'Over a tiny step the force hardly changes, so its work is F(x) × Δx, a thin strip. Add up all the strips. Use more of them and see what the sum tends to.',
    params: [choice('c', 'Force', FN.map((q, i) => [i, q[0]]), 0), range('n', 'Number of strips', 2, 40, 2, 6)],
    reads: { s: 'Sum of the strips', e: 'Exact work ∫F dx', d: 'Error', w: 'Width of a strip Δx' },
    steps: ['Start with 2 strips, then 10, 20 and 40.', 'Write down the error each time. What is the pattern?', 'For which force is the sum too large?'],
    remember: ['W ≈ Σ F(x)Δx. In the limit Δx → 0 this becomes ∫F(x)dx.', 'The integral is exactly the area under the curve.', 'Doubling the number of strips about halves this error.', 'For a spring the area is a triangle: ½ × base × height.'],
    note: 'Distance 0 to 5 m. Each strip uses the force at its left edge.',
    auto: [[{ c: 0, n: 6 }, '6 strips: 104 J instead of 125 J.'], [{ c: 0, n: 40 }, '40 strips: 122 J, very close.'], [{ c: 1, n: 10 }, 'Curved force: the same idea works.'], [{ c: 2, n: 10 }, 'Falling force: the sum is too large.']],
    make(root) {
      const X0 = -3.3, w = 1.32, h = .068, Y0 = .35, bs = Array.from({ length: 40 }, (_, i) => add(root, K.box(1, 1, .7), M.paint(i % 2 ? 0x2f7df0 : 0x4f9bff))), cv = C.dots(root, 120, 0xffc22e, .035), ax = C.stick(root, M.dark(), .025), ay = C.stick(root, M.dark(), .025); add(root, K.rbox(7.6, .3, 1.6, .04), M.wood(), [0, .18, 0]); ax.to([X0, Y0, .5], [X0 + 5.3 * w, Y0, .5]); ay.to([X0, Y0, .5], [X0, Y0 + 3.7, .5]); let S = 0, z = 0;
      return { dur: () => 3.4, draw(t, P) { const f = FN[P.c][1], dx = 5 / P.n; z = K.clamp((t - .3) / 2.4, 0, 1) * P.n; S = 0; bs.forEach((b, i) => { const v = i < P.n ? f(i * dx) * K.clamp(z - i, 0, 1) : 0; b.visible = v > .02; if (i < P.n && z >= i + 1 - 1e-9) S += f(i * dx) * dx; if (b.visible) { b.scale.set(dx * w * .96, v * h, 1); b.position.set(X0 + (i + .5) * dx * w, Y0 + v * h / 2, 0); } }); cv.set(120, i => [X0 + i / 119 * 5 * w, Y0 + f(i / 119 * 5) * h, .42]); },
        read: (t, P, done) => { const E = FN[P.c][2](5); return [{ s: F(S, 1) + ' J', e: F(E, 1) + ' J', d: done ? num((S - E) / E * 100, 1) + '%' : 'adding', w: F(5 / P.n, 3) + ' m' }, done ? 'rest' : 'info', done ? `Sum ${F(S, 1)} J, exact ${F(E, 1)} J` : 'Adding strips', done ? (S < E ? 'The strips leave small gaps under the curve, so the sum is too small.' : 'The strips stick out above the curve, so the sum is too large.') : 'Each strip is F(x) × Δx.']; },
        labels: [C.label('F (N)', () => [X0, Y0 + 3.7, .5], undefined, 1, 8), C.label('x = 5 m', () => [X0 + 5 * w, Y0, .5], undefined, 1, -22), C.label('50 N', () => [X0, Y0 + 50 * h, .5], undefined, 1, 0)] };
    }
  });
  C.missions(tr1, [
    ['Set the textbook case: 100 N for 10 m, falling to 50 N at 20 m, friction 50 N.', P => P.p === 100 && P.a === 10 && P.q === 50 && P.f === 50, { p: 100, a: 10, q: 50, f: 50 }],
    ['Do exactly 1500 J with a push that ends at 0 N.', P => P.q === 0 && Math.abs(Wx(P, 20) - 1500) < 1e-6 && end(P) > 19.95, { p: 100, a: 10, q: 0, f: 0 }],
    ['Keep the push constant and give the trunk 1000 J against 50 N of friction.', P => P.p === 100 && P.q === 100 && P.f === 50, { p: 100, q: 100, f: 50, a: 10 }],
    ['Let the trunk stop before 20 m.', P => end(P) < 19.95, { p: 60, a: 2, q: 0, f: 50 }],
    ['Do the most work possible over the 20 m.', P => P.p === 150 && P.q === 150, { p: 150, q: 150, a: 10, f: 0 }]
  ], { defs: { p: 80, a: 6, q: 60, f: 20 } });
})();
