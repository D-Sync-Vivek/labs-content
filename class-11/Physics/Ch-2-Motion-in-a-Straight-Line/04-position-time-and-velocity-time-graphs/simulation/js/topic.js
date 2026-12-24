/* Unit 4: Position-time and velocity-time graphs */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, TAU, num, sgn } = C, D = 2;
  const pos = (P, t) => { let x = P.x0; [P.a, P.b, P.c].forEach((v, i) => { x += v * K.clamp(t - i * D, 0, D); }); return x; }, vel = (P, t) => [P.a, P.b, P.c][Math.min(2, Math.floor(t / D + 1e-9))];
  const walk = {
    nav: 'Walk the graph', title: 'Your steps draw both graphs', env: 'park', cam: { w: 13.8, h: 6, target: [0, 2.3, 0], dir: [.03, .18, 1] },
    explain: 'Plan a walk in three parts of 2 s each. Both graphs are drawn as the student walks. The slope on the left becomes the height on the right.',
    params: [range('x0', 'Starting position', -4, 4, 1, 0, 'm'), range('a', 'Velocity, 0 to 2 s', -2, 2, .5, 2, 'm/s', 1), range('b', 'Velocity, 2 to 4 s', -2, 2, .5, 0, 'm/s', 1), range('c', 'Velocity, 4 to 6 s', -2, 2, .5, -1, 'm/s', 1)],
    reads: { x: 'Position', v: 'Velocity', d: 'Displacement', s: 'Distance walked' },
    steps: ['Sketch both graphs before you press Start.', 'Make a walk whose x–t graph has a flat part.', 'Change only the starting position. Which graph stays the same?'],
    remember: ['Slope of x–t = velocity.', 'Parallel to the time axis: at rest. Sloping down: moving in the negative direction.', 'Straight x–t line: uniform velocity. Curved: changing velocity.', 'The v–t graph cannot tell you the starting position.'],
    note: 'Velocity jumps at 2 s and 4 s. A real walker needs a moment to change.',
    auto: [[{ x0: 0, a: 2, b: 0, c: -1 }, 'Forward, rest, back.'], [{ x0: -4, a: 2, b: 2, c: 2 }, 'Uniform velocity: one straight line.'], [{ x0: 4, a: -2, b: -1, c: 0 }, 'Negative velocities: the line slopes down.'], [{ x0: 0, a: .5, b: 1, c: 2 }, 'Each part steeper than the last.']],
    make(root) {
      add(root, K.box(13, .06, 1.6), M.satin(0xb9a98a), [0, .02, .3]); const tr = C.track(root, -5.4, 10.8, 1.6).fit(-16, 16), man = C.person(root, 'student'), S1 = C.screen(root, 5.5, 3.2, 1.2), S2 = C.screen(root, 5.5, 3.2, 1.2), st = C.flag(root, 0x3a8f5b, 1), av = C.arrow(root, 0x3ee0c4, .05), graph = C.barsD('Distance and size of displacement (m)', 1); S1.position.set(-2.95, 3.3, -1.7); S2.position.set(2.95, 3.3, -1.7); man.g.scale.setScalar(.85); let x = 0, v = 0, q = 0, dir = 1;
      return { chart: graph, dur: () => 3 * D + .4,
        draw(t, P) { q = Math.min(t, 6); x = pos(P, q); v = q >= 6 ? P.c : vel(P, q); if (v) dir = Math.sign(v); man.put(tr.X(x), .05, .3, { face: v < 0 ? Math.PI : 0 }); st.position.set(tr.X(P.x0), 0, .95); av.vec(tr.X(x), 1.5, .3, v * .4, 0); av.visible = !!v && t < 6;
          const R = [4, 8, 16].find(k => k >= Math.max(...[0, 2, 4, 6].map(k => Math.abs(pos(P, k)))) - 1e-9);
          S1.draw({ x0: 0, x1: 6, nx: 6, y0: -R, y1: R, xl: 'time (s)', yl: 'x (m)', lines: [[k => pos(P, k), '#5fe0a0', 'slope = v', null, 0, q]], dots: [[q, x, '#ffffff']] }); S2.draw({ x0: 0, x1: 6, nx: 6, y0: -3, y1: 3, ny: 6, xl: 'time (s)', yl: 'v (m/s)', areas: [0, 1, 2].map(i => [() => [P.a, P.b, P.c][i], i * D, Math.min(q, (i + 1) * D), [P.a, P.b, P.c][i] < 0 ? 'rgba(255,125,110,.35)' : 'rgba(62,224,196,.35)']), segs: [0, 1, 2].filter(i => q > i * D).map(i => [i * D, [P.a, P.b, P.c][i], Math.min(q, (i + 1) * D), [P.a, P.b, P.c][i], '#ffc857', 5]), dots: [[q, v, '#ffffff']] });
          graph.draw([['distance', this.dist(P, q), '#ffc857', true], ['|displacement|', Math.abs(x - P.x0), '#3ee0c4', true]], 13); },
        dist: (P, k) => [P.a, P.b, P.c].reduce((s, w, i) => s + Math.abs(w) * K.clamp(k - i * D, 0, D), 0),
        read(t, P, done) { return [{ x: sgn(x) + ' m', v: sgn(v) + ' m/s', d: sgn(x - P.x0) + ' m', s: F(this.dist(P, q), 1) + ' m' }, done ? 'rest' : 'info', done ? 'Displacement ' + sgn(x - P.x0) + ' m' : !v ? 'Standing still' : v > 0 ? 'Walking forward' : 'Walking back', done ? 'Shaded area on the right, counted with its sign, equals the displacement.' : !v ? 'The x–t line is flat and v is 0.' : 'The x–t line has the slope ' + sgn(v) + ' m/s.']; },
        labels: [C.label(() => 'x = ' + sgn(x) + ' m', () => [tr.X(x), 1.3, .3], 'cyan', 3, 26), C.label(() => 'start', () => st.position.toArray().map((k, i) => i === 1 ? 1 : k), undefined, 1, 2)] };
    }
  };
  C.activity(walk);

  const VF = [['Steady: v = 4', () => 4, () => 20, t => 4 * t], ['Uniform a: v = 1.6t', t => 1.6 * t, 0, t => .8 * t * t], ['Growing a: v = 0.4t²', t => .4 * t * t, 0, t => .4 / 3 * t ** 3], ['Turning: v = 6 − 2t', t => 6 - 2 * t, 0, t => 6 * t - t * t]], NS = [1, 2, 5, 10, 50];
  C.activity({
    nav: 'Area in strips', title: 'Why the area gives the displacement', env: 'village', cam: { w: 13.8, h: 5.7, target: [0, 2.1, 0], dir: [.03, .22, 1] },
    explain: 'The red car follows the real v–t curve. The blue car keeps one velocity during each strip, then jumps to the next. Use more strips and the two cars finish together.',
    params: [choice('f', 'Motion of the red car', VF.map((f, i) => [i, f[0]]), 1), choice('n', 'Number of strips', NS.map((n, i) => [i, String(n)]), 1)],
    reads: { s: 'Sum of strip areas', x: 'True displacement', e: 'Error', d: 'Distance (path length)' },
    steps: ['Start with 2 strips. How far is the blue car behind?', 'Use 5, 10 and then 50 strips.', 'Choose the turning motion. Which strips count as negative?'],
    remember: ['One thin strip: v × Δt = a small displacement Δx.', 'Displacement = area under the v–t graph = ∫ v dt.', 'Area below the time axis is negative. Add sizes without signs to get the distance.', 'This works for any motion, not only uniform acceleration.'],
    note: 'Each strip uses the velocity at its start. All runs last 5 s.',
    auto: [[{ f: 1, n: 1 }, '2 strips: a poor estimate.'], [{ f: 1, n: 3 }, '10 strips: much closer.'], [{ f: 2, n: 4 }, '50 strips follow even a curve.'], [{ f: 3, n: 3 }, 'After 3 s the area is negative.']],
    make(root) {
      C.road(root, 2.6); const tr = C.track(root, -5.4, 10.8, 1.95).fit(-5, 35), red = C.auto(root, 0xd9483b, .42, 'student'), blue = C.auto(root, 0x2f7df0, .42, 'observer'), sc = C.screen(root, 8, 3.4, 1), graph = C.graph('Position of both cars'); sc.position.set(0, 3.15, -1.9); let P0 = { f: 1, n: 1 }, q = 0, xr = 0, xb = 0;
      const step = (P, k) => { const n = NS[P.n], d = 5 / n; let s = 0; for (let i = 0; i < n; i++) s += VF[P.f][1](i * d) * K.clamp(k - i * d, 0, d); return s; };
      return { chart: graph, dur: () => 5.4,
        draw(t, P) { P0 = P; q = Math.min(t, 5); const f = VF[P.f], n = NS[P.n], d = 5 / n; xr = f[3](q); xb = step(P, q); red.put(tr.X(xr), .55); blue.put(tr.X(xb), -.55); const y1 = 12, y0 = -6;
          sc.draw({ w0: 560, x0: 0, x1: 5, nx: 5, y0, y1, ny: 3, xl: 'time (s)', yl: 'v (m/s)', areas: Array.from({ length: n }, (_, i) => { const a = i * d, w = f[1](a); return [() => w, a, Math.min(q, a + d), w < 0 ? 'rgba(255,125,110,.5)' : i % 2 ? 'rgba(47,125,240,.55)' : 'rgba(90,168,255,.45)']; }), lines: [[f[1], '#ff7d6e', 'true v', null, 0, 5]], segs: n > 20 ? [] : Array.from({ length: n }, (_, i) => i * d).filter(a => a < q).map(a => [a, f[1](a), Math.min(q, a + d), f[1](a), '#9cc8ff', 3]), dots: [[q, f[1](q), '#ffffff']] });
          graph.draw({ x0: 0, x1: 5, nx: 5, y0: -5, y1: 35, ny: 4, xl: 'time (s)', yl: 'x (m)', lines: [[f[3], '#ff7d6e', 'red car', null, 0, q], [k => step(P, k), '#5aa8ff', 'blue car', [10, 8], 0, q]] }); },
        read: (t, P, done) => { const e = xb - xr, dist = P.f === 3 && q > 3 ? 18 - xr : xr; return [{ s: num(xb, 2) + ' m', x: num(xr, 2) + ' m', e: num(e, 2) + ' m', d: F(dist, 2) + ' m' }, done ? (Math.abs(e) < .6 ? 'rest' : 'motion') : 'info', done ? (Math.abs(e) < .005 ? 'Strips match exactly' : 'Error with ' + NS[P.n] + (NS[P.n] > 1 ? ' strips: ' : ' strip: ') + F(Math.abs(e), 2) + ' m') : 'Adding strips', P.f === 0 ? 'Constant velocity: one strip is already exact.' : done ? 'Thinner strips leave smaller gaps between the steps and the curve.' : 'Each strip adds v × Δt to the blue car.']; },
        labels: [C.label(() => 'real', () => [tr.X(xr) - .7, .5, .55], 'amber', 3, 8), C.label(() => 'strips', () => [tr.X(xb) - .7, .5, -.55], 'cyan', 2, 26)] };
    }
  });

  /* each case: name, axis labels, y range, crossings(t) -> list of y values, possible?, why */
  const loop = t => { const r = 2.2, d = t - 3; return Math.abs(d) >= r ? [] : [Math.sqrt(r * r - d * d), -Math.sqrt(r * r - d * d)].map(q => q * 2.4 + 8); };
  const CS = [
    ['Bend and return', 'x (m)', [0, 16], t => [2 + 5 * t - .75 * t * t], true, 'One position at every instant. The slope changes smoothly, so the runner slows, stops and returns.', 'x'],
    ['Loop', 'x (m)', [0, 16], loop, false, 'At one instant the runner would have to be at two places. No object can do that.', 'x'],
    ['Speed below zero', 'speed (m/s)', [-4, 4], t => [3 - 1.1 * t], false, 'Speed is a magnitude, so it can never be negative. A velocity could be.', 's'],
    ['Path length falls', 'path length (m)', [0, 16], t => [t < 3 ? 4 * t : 12 - 2.5 * (t - 3)], false, 'Path length already covered cannot be undone. It can only grow or stay the same.', 'p'],
    ['Zigzag', 'x (m)', [0, 16], t => [Math.abs(((t + 1.5) % 3) - 1.5) * 6 + 3], true, 'Allowed: one position at each instant. Sharp corners mean a very quick turn; in reality they are slightly rounded.', 'x'],
    ['Velocity below zero', 'v (m/s)', [-4, 4], t => [3 - 1.1 * t], true, 'Negative velocity is fine. The runner has turned back.', 'v']];
  C.activity({
    nav: 'Possible or not', title: 'Can a runner follow this graph?', env: 'city', cam: { w: 12.6, h: 5.7, target: [0, 2.1, 0], dir: [.03, .18, 1] },
    explain: 'A yellow line sweeps across the graph. At every instant the runner must obey what it reads. Some graphs ask for the impossible.',
    params: [choice('g', 'Graph', CS.map((c, i) => [i, c[0]]))],
    reads: { n: 'Values at this instant', y: 'Graph reads', p: 'Can it happen?', r: 'What the graph shows' },
    steps: ['Decide first: possible or impossible?', 'Run the sweep and watch the runner.', 'Explain your answer in one sentence.'],
    remember: ['One instant, one position, one velocity: a vertical line may cut the graph only once.', 'Speed is never negative.', 'Total path length never decreases.', 'Position and velocity can both be negative.'],
    note: 'A transparent second runner appears where the graph demands two at once.',
    auto: [[{ g: 1 }, 'The loop needs two runners at once.'], [{ g: 0 }, 'A bend is fine.'], [{ g: 2 }, 'Speed cannot be negative.'], [{ g: 3 }, 'Path length cannot shrink.'], [{ g: 5 }, 'Velocity can be negative.']],
    make(root) {
      add(root, K.box(13, .06, 1.8), M.paint(0xa8492f), [0, .02, .3]); for (const z of [-.3, .3, .9]) add(root, K.box(13, .01, .04), M.satin(0xf4f1ea), [0, .056, z]); const tr = C.track(root, -5, 10, 1.75).fit(0, 16), r1 = C.person(root, 'student'), r2 = C.person(root, 'friend'), sc = C.screen(root, 7, 3.1, 1), graph = C.barsD('Values the graph gives at this instant', 0), cross = C.board(root, 1.7, .5, { legs: 3.2 }); sc.position.set(0, 3.05, -1.7); cross.position.set(4.6, 3.6, -1.5); r1.g.scale.setScalar(.75); r2.g.scale.setScalar(.75); const ghost = []; r2.g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = .45; o.castShadow = false; ghost.push(o); } });
      let q = 0, ys = [], P0 = { g: 1 }, bad = false, px = 0; const pts = [], N = 240;
      const place = (c, t, i) => { const y = c[3](t); if (c[6] === 'x') return y[i]; let x = 3, s = 0; const dt = t / 60; for (let k = 0; k < 60; k++) s += c[6] === 'p' ? 0 : Math.max(c[6] === 's' ? 0 : -9, c[3]((k + .5) * dt)[0]) * dt; return c[6] === 'p' ? Math.min(12, 4 * t) + 1 : x + s; };
      return { chart: graph, dur: () => 6.5,
        draw(t, P) { P0 = P; const c = CS[P.g]; q = Math.min(t, 6); ys = c[3](q); bad = P.g === 1 ? ys.length > 1 : P.g === 2 ? ys[0] < 0 : P.g === 3 ? q > 3 : false; const has = ys.length > 0, x = has ? place(c, q, 0) : 0, nx = has && q > .02 ? place(c, Math.max(0, q - .02), 0) : x; r1.g.visible = has; r2.g.visible = ys.length > 1; if (has) { r1.put(tr.X(x), .05, .3, { face: x < (nx === undefined ? x : nx) - 1e-6 ? Math.PI : 0 }); px = x; } if (ys.length > 1) r2.put(tr.X(ys[1]), .05, .3, { face: 0 });
          const lines = P.g === 1 ? [[Array.from({ length: 81 }, (_, i) => [3 + 2.2 * Math.cos(i / 80 * TAU), 8 + 5.28 * Math.sin(i / 80 * TAU)]), '#5fe0a0', '']] : [[k => c[3](k)[0], '#5fe0a0', '']]; sc.draw({ w0: 520, x0: 0, x1: 6, nx: 6, y0: c[2][0], y1: c[2][1], xl: 'time (s)', yl: c[1], lines, segs: [[q, c[2][0], q, c[2][1], '#ffd24a', 3]], dots: ys.map(y => [q, y, bad ? '#ff6b5c' : '#ffffff']) });
          graph.draw([['first value', Math.abs(ys[0] || 0), '#3ee0c4', has], ['second value', Math.abs(ys[1] || 0), '#ff7d6e', ys.length > 1]], c[2][1]); cross.set([[t < 6 && !bad ? 'checking…' : c[4] ? 'possible' : 'impossible', .26, c[4] || (t < 6 && !bad) ? '#7ff0c8' : '#ff9d92']]); },
        read: (t, P, done) => { const c = CS[P.g]; return [{ n: String(ys.length), y: ys.length ? ys.map(y => num(y, 1)).join(' and ') : 'nothing', p: done ? (c[4] ? 'yes' : 'no') : '…', r: c[1].replace(/ \(.*/, '').replace(/^x$/, 'position').replace(/^v$/, 'velocity') + ' against time' }, bad ? 'motion' : done ? (c[4] ? 'rest' : 'motion') : 'info', done ? (c[4] ? 'Possible motion' : 'Impossible motion') : bad ? 'Problem here!' : ys.length ? 'Fine so far' : 'No position given', done || bad ? c[5] : 'Follow the yellow line and count the crossings.']; },
        labels: [C.label(() => ys.length > 1 ? 'here…' : ys.length ? 'runner' : 'no runner', () => [ys.length ? tr.X(px) : 0, 1.35, .3], 'cyan', 3, 4), C.label(() => ys.length > 1 ? '…and here at once?' : '', () => [tr.X(ys[1] || 0), 1.35, .3], 'amber', 3, 28)] };
    }
  });
  const net = P => 2 * (P.a + P.b + P.c), path = P => 2 * (Math.abs(P.a) + Math.abs(P.b) + Math.abs(P.c));
  C.missions(walk, [
    ['Walk, but finish where you started.', P => net(P) === 0 && path(P) > 0, { a: 1, b: 0, c: -1 }],
    ['Rest only in the middle part and finish 6 m ahead of the start.', P => P.b === 0 && P.a && P.c && net(P) === 6, { a: 1.5, b: 0, c: 1.5 }],
    ['Finish 8 m behind your starting point.', P => net(P) === -8, { a: -2, b: -1, c: -1 }],
    ['Walk a distance of 10 m but have a displacement of only +2 m.', P => path(P) === 10 && net(P) === 2, { a: 2, b: 1, c: -2 }],
    ['Start at 0 and end at +5 m, with the last part the steepest.', P => P.x0 === 0 && net(P) === 5 && Math.abs(P.c) > Math.abs(P.a) && Math.abs(P.c) > Math.abs(P.b), { x0: 0, a: .5, b: .5, c: 1.5 }]
  ], { defs: { x0: 0, a: 1, b: 1, c: 1 } });
})();
