/* Unit 1: Instantaneous velocity and speed */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, TAU, num, sgn } = C;
  const X = t => .08 * t ** 3, V = t => .24 * t * t, DS = [2, 1, .5, .1, .01];
  C.activity({
    nav: 'Shrink Δt', title: 'From average to instantaneous velocity', env: 'park', cam: { w: 13.8, h: 5.6, target: [0, 2.05, 0], dir: [.03, .2, 1] },
    explain: 'The car moves as x = 0.08 t³. Two flags mark it just before and just after one instant. Bring the flags closer and watch Δx/Δt settle on one value.',
    params: [range('t0', 'Instant t', 2, 5, .5, 4, 's', 1), choice('d', 'Time interval Δt', DS.map((d, i) => [i, d + ' s']))],
    reads: { a: 'Δx/Δt (average)', v: 'dx/dt (at the instant)', x: 'Δx', e: 'Difference' },
    steps: ['Start with Δt = 2 s around t = 4 s. Note Δx/Δt.', 'Shrink Δt step by step. Which value does it approach?', 'Check it with v = dx/dt = 0.24 t².'],
    remember: ['Average velocity = Δx/Δt over an interval.', 'Instantaneous velocity v = limit of Δx/Δt as Δt → 0 = dx/dt.', 'On an x–t graph the average is the slope of a chord. The instantaneous value is the slope of the tangent.', 'Any smooth curve looks straight if you zoom in far enough.'],
    note: 'The big screen zooms in on the chosen instant. The car is drawn larger than the scale.',
    auto: [[{ t0: 4, d: 0 }, 'Δt = 2 s: average 3.92 m/s.'], [{ t0: 4, d: 2 }, 'Δt = 0.5 s: closer to 3.84 m/s.'], [{ t0: 4, d: 4 }, 'Δt = 0.01 s: 3.84 m/s. The curve looks straight.'], [{ t0: 2, d: 4 }, 'At t = 2 s the car is slower.']],
    make(root) {
      C.road(root); const tr = C.track(root, -4.4, 10).fit(0, 18), car = C.auto(root, 0xd9483b, .46, 'student'), f1 = C.flag(root, 0x2f7df0, 1.25), f2 = C.flag(root, 0xe0a92e, 1.25), sc = C.screen(root, 5.8, 3, 1.2), graph = C.graph('Position against time with chord and tangent'), clock = C.board(root, 2.3, .8, { legs: 1.4 }); sc.position.set(-.8, 3.1, -1.9); clock.position.set(4.1, 2.3, -1.9); let P0 = { t0: 4, d: 0 }, now = 0;
      return { chart: graph, dur: () => 6.4,
        draw(t, P) { P0 = P; const q = now = Math.min(t, 6), d = DS[P.d], a = P.t0 - d / 2, b = P.t0 + d / 2, v = V(P.t0), av = (X(b) - X(a)) / d; car.put(tr.X(X(q)), 0); f1.visible = q >= a; f2.visible = q >= b; f1.position.set(tr.X(X(a)), 0, .9); f2.position.set(tr.X(X(b)), 0, .9); clock.set([['t = ' + F(q, 1) + ' s', .4, '#7ff0c8']]);
          const dc = d >= 1 ? 1 : d >= .1 ? 2 : 3, r = v * d * 1.15, x0 = X(P.t0), done = q >= b; sc.draw({ x0: P.t0 - d, x1: P.t0 + d, y0: x0 - r, y1: x0 + r, xd: dc, yd: dc, xl: 't (s)', yl: 'x (m), zoomed', lines: [[X, '#5fe0a0', 'path', null, P.t0 - d, Math.min(P.t0 + d, Math.max(P.t0 - d, q))], ...(done ? [[x => X(a) + av * (x - a), '#ffc857', 'chord', [12, 9]]] : [])], dots: [...(q >= a ? [[a, X(a), '#5aa8ff']] : []), ...(done ? [[b, X(b), '#ffc857']] : [])] });
          graph.draw({ x0: 0, x1: 6, y0: 0, y1: 20, nx: 6, xl: 'time (s)', yl: 'x (m)', lines: [[X, '#5fe0a0', 'x', null, 0, q], ...(done ? [[x => X(a) + av * (x - a), '#ffc857', 'chord', [12, 9]], [x => x0 + v * (x - P.t0), '#ff7d6e', 'tangent']] : [])], dots: [[q, X(q), '#ffffff']] }); },
        read: (t, P, done) => { const d = DS[P.d], a = P.t0 - d / 2, b = P.t0 + d / 2, dx = X(b) - X(a), av = dx / d, v = V(P.t0), ok = Math.min(t, 6) >= b; return [{ a: ok ? F(av, 4) + ' m/s' : '…', v: F(v, 4) + ' m/s', x: ok ? F(dx, d < .1 ? 4 : 2) + ' m' : '…', e: ok ? F(av - v, d < .5 ? 6 : 4) + ' m/s' : '…' }, ok ? 'rest' : 'info', ok ? 'Δx/Δt = ' + F(av, 3) + ' m/s' : 'Driving…', ok ? (P.d < 2 ? 'The chord is still a little steeper than the tangent. Shrink Δt.' : 'Chord and tangent can hardly be told apart: this is the velocity at that instant.') : 'A flag goes up at each end of the interval.']; },
        labels: [C.label(() => now >= P0.t0 - DS[P0.d] / 2 && P0.d < 3 ? 't₁ = ' + F(P0.t0 - DS[P0.d] / 2, 2) + ' s' : '', () => [tr.X(X(P0.t0 - DS[P0.d] / 2)), 1.25, .9], 'cyan', 2, 6), C.label(() => now >= P0.t0 + DS[P0.d] / 2 ? (P0.d < 3 ? 't₂ = ' + F(P0.t0 + DS[P0.d] / 2, 2) + ' s' : 'flags ' + F((X(P0.t0 + DS[P0.d] / 2) - X(P0.t0 - DS[P0.d] / 2)) * 100, 1) + ' cm apart') : '', () => [tr.X(X(P0.t0 + DS[P0.d] / 2)), 1.25, .9], 'amber', 2, 30)] };
    }
  });

  C.activity({
    nav: 'Speed or velocity', title: 'The speedometer never shows a minus', env: 'village', cam: { w: 13.8, h: 5.4, target: [0, 1.95, 0], dir: [.03, .2, 1] },
    explain: 'A car starts forward, brakes steadily, stops for an instant and then rolls back. Its speedometer shows speed. The arrow shows velocity.',
    params: [range('u', 'Starting velocity', 4, 12, 2, 8, 'm/s'), range('a', 'Steady pull backwards', 2, 4, 1, 2, 'm/s²')],
    reads: { v: 'Velocity', s: 'Speed |v|', av: 'Average velocity so far', as: 'Average speed so far' },
    steps: ['Run it and watch the sign of v when the car turns.', 'Read both averages when the car is back at the start.', 'Is the instantaneous speed ever different from |v|?'],
    remember: ['Instantaneous speed is the magnitude of instantaneous velocity: speed = |v|.', 'Average speed = path length ÷ time. Average velocity = displacement ÷ time.', 'Average speed ≥ |average velocity|. They are equal only if the direction never changes.'],
    note: 'x = ut − ½at². The run ends when the car is back at x = 0.',
    auto: [[{ u: 8, a: 2 }, 'Out and back: average velocity is zero.'], [{ u: 12, a: 3 }, 'Faster start, farther turning point.'], [{ u: 6, a: 4 }, 'Strong pull: it turns early.']],
    make(root) {
      C.road(root); const tr = C.track(root, -4.2, 9.8), car = C.auto(root, 0x2f7df0, .46, 'observer'), dial = C.dial(root, 1.1, 12, 2, 'm/s'), bd = C.board(root, 4.4, 1.8, { legs: 1.3 }), ar = C.arrow(root, 0x3ee0c4, .06), graph = C.graph('Velocity and speed against time'), turn = C.flag(root, 0xd9483b, 1.1); dial.position.set(-3.1, 2.75, -1.7); add(root, K.cyl(.04, .04, 1.8, 10), M.metal(), [-3.1, .9, -1.8]); bd.position.set(1.2, 2.75, -1.7); let x = 0, v = 8, P0 = { u: 8, a: 2 };
      return { chart: graph, dur: P => 2 * P.u / P.a, reset() { },
        draw(t, P) { P0 = P; const D = P.u * P.u / 2 / P.a, tt = P.u / P.a; tr.fit(0, D <= 20 ? 20 : 40); x = P.u * t - .5 * P.a * t * t; v = P.u - P.a * t; car.put(tr.X(x), 0); dial.set(Math.abs(v)); ar.vec(tr.X(x) - .9, 1.05, 0, v * .15, 0); ar.visible = Math.abs(v) > .15; turn.position.set(tr.X(D), 0, .95); turn.visible = t >= tt; const path = t < tt ? x : 2 * D - x; bd.set([['velocity ' + sgn(v) + ' m/s', .38, '#7ff0c8'], ['speed ' + F(Math.abs(v), 1) + ' m/s', .38, '#ff9d92'], ['path length ' + F(path, 1) + ' m', .28, '#a9ceff']]);
          graph.draw({ x0: 0, x1: 2 * tt, xd: 1, y0: -12, y1: 12, xl: 'time (s)', yl: 'm/s', lines: [[q => P.u - P.a * q, '#3ee0c4', 'velocity', null, 0, t], [q => Math.abs(P.u - P.a * q), '#ff7d6e', 'speed', [10, 9], 0, t]], dots: [[t, v, '#ffffff']] }); },
        read: (t, P, done) => { const D = P.u * P.u / 2 / P.a, tt = P.u / P.a, path = t < tt ? x : 2 * D - x; return [{ v: sgn(v) + ' m/s', s: F(Math.abs(v), 1) + ' m/s', av: t > .01 ? sgn(x / t) + ' m/s' : '–', as: t > .01 ? F(path / t, 1) + ' m/s' : '–' }, done ? 'rest' : 'info', done ? 'Back at the start' : Math.abs(v) < P.a * .06 ? 'At rest for an instant' : v > 0 ? 'Moving forward, slowing' : 'Moving back, speeding up', done ? `It covered ${F(2 * D, 1)} m, yet its displacement is 0. So the average velocity is 0 and the average speed is ${F(D / tt, 1)} m/s.` : 'The needle shows |v|. Only the sign of v tells you the direction.']; },
        labels: [C.label(() => 'v = ' + sgn(v) + ' m/s', () => [tr.X(x) - .9 + v * .075, 1.05, 0], 'cyan', 3, 12), C.label(() => turn.visible ? 'turns at ' + F(P0.u * P0.u / 2 / P0.a, 1) + ' m' : '', () => [tr.X(P0.u * P0.u / 2 / P0.a), 1.1, .95], 'amber', 1, 6)] };
    }
  });

  const FN = [['x = 3', () => 3, () => 0, 'dx/dt = 0'], ['x = 2t', t => 2 * t, () => 2, 'dx/dt = 2'], ['x = ½t²', t => .5 * t * t, t => t, 'dx/dt = t'], ['x = 0.1t³', t => .1 * t ** 3, t => .3 * t * t, 'dx/dt = 0.3t²'], ['x = 6t − t²', t => 6 * t - t * t, t => 6 - 2 * t, 'dx/dt = 6 − 2t']];
  const lift = {
    nav: 'Slope is velocity', title: 'The lift that draws its own graph', env: 'lab', cam: { w: 10.2, h: 5.2, target: [.25, 2.35, 0], dir: [.05, .1, 1] },
    explain: 'The lift\'s height is x. A beam carries that height across to a graph that moves on with time. The tilt of the red tangent is the lift\'s velocity.',
    params: [choice('f', 'Motion of the lift', FN.map((f, i) => [i, f[0]]), 2), range('ts', 'Stop at the instant t', 0, 5, .5, 3, 's', 1)],
    reads: { x: 'Position x', v: 'Velocity v = dx/dt', d: 'Derivative', s: 'Speed' },
    steps: ['Choose x = ½t². Read the slope at t = 1, 2 and 3 s.', 'Try x = 6t − t². When is the tangent flat?', 'Work out dx/dt on paper, then check.'],
    remember: ['Velocity at an instant = slope of the tangent to the x–t graph.', 'd(tⁿ)/dt = n tⁿ⁻¹. A constant has derivative 0.', 'Flat tangent: at rest. Tangent sloping down: moving in the negative direction.'],
    note: 'The small triangle covers 1 s, so its height equals the velocity.',
    auto: [[{ f: 2, ts: 3 }, 'x = ½t²: slope 3 m/s at t = 3 s.'], [{ f: 1, ts: 4 }, 'x = 2t: the same slope everywhere.'], [{ f: 4, ts: 3 }, 'x = 6t − t²: flat at 3 s, so v = 0.'], [{ f: 4, ts: 5 }, 'Later the slope is negative.'], [{ f: 3, ts: 4 }, 'x = 0.1t³: steeper and steeper.']],
    make(root) {
      const gx = t => -1.7 + t * 1.12, KY = .285, Y0 = .55, gy = x => Y0 + x * KY, W = 5.6, H = 4;
      const grid = K.canvasTex(1120, 800, (g, w, h) => { g.fillStyle = '#0d1729'; g.fillRect(0, 0, w, h); g.font = '600 34px system-ui,sans-serif'; g.fillStyle = '#9db0ce'; g.strokeStyle = '#2a3c5e'; g.lineWidth = 2; for (let i = 0; i <= 5; i++) { g.beginPath(); g.moveTo(i * w / 5, 0); g.lineTo(i * w / 5, h); g.stroke(); } for (let x = 0; x <= 14; x += 2) { const y = h - x * KY / H * h; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); if (x) g.fillText(x + ' m', 8, y - 6); } for (let i = 1; i < 5; i++) g.fillText(i + ' s', i * w / 5 + 8, h - 10); });
      root.add(K.mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: grid }), [gx(2.5), Y0 + H / 2, -.12], null, false)); add(root, K.rbox(W + .16, H + .16, .1, .03), M.satin(0x24334f), [gx(2.5), Y0 + H / 2, -.19]); for (const s of [-1, 1]) add(root, K.cyl(.04, .04, .6, 10), M.metal(), [gx(2.5) + s * 2.3, .25, -.2]);
      const LX = -3.3; for (const s of [-.55, .55]) add(root, K.box(.08, 4.9, .08), M.metal(0x8d99a6, .4), [LX + s, 2.45, -.3]); add(root, K.rbox(1.3, .14, .4, .03), M.dark(), [LX, 4.95, -.3]); const cab = C.group(root); add(cab, K.rbox(1, .07, .8, .02), M.paint(0xe0a92e), [0, -.035, 0]); add(cab, K.box(.95, 1.02, .04), M.paint(0x2f4a63), [0, .5, -.36]); add(cab, K.rbox(1, .06, .8, .02), M.paint(0xe0a92e), [0, 1.04, 0]); const man = C.person(root, 'student', 0); man.g.scale.setScalar(.54); const cable = C.rod(root, M.dark(), .012);
      const beam = C.rod(root, new T.MeshBasicMaterial({ color: 0x3ee0c4 }), .012), dot = add(root, new T.SphereGeometry(.09, 24, 16), M.paint(0xffffff)), tan = C.rod(root, new T.MeshBasicMaterial({ color: 0xff6b5c }), .028), run = C.rod(root, new T.MeshBasicMaterial({ color: 0x9cc8ff }), .014), rise = C.rod(root, new T.MeshBasicMaterial({ color: 0xffc857 }), .02); [beam, tan, run, rise].forEach(m => { m.castShadow = false; });
      const tubes = FN.map(f => { const pts = Array.from({ length: 41 }, (_, i) => new T.Vector3(gx(i / 8), gy(f[1](i / 8)), 0)), m = add(root, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 200, .03, 8), new T.MeshBasicMaterial({ color: 0x5fe0a0 })); m.castShadow = false; m.user = pts; return m; }), len = tubes.map(m => { const a = [0]; m.user.forEach((p, i) => i && a.push(a[i - 1] + p.distanceTo(m.user[i - 1]))); return a; });
      const graph = C.graph('Velocity against time'); let q = 0, x = 0, v = 0, end = false, P0 = { f: 2, ts: 3 }, dir = 1;
      return { chart: graph, dur: P => P.ts + .7,
        draw(t, P) { P0 = P; q = Math.min(t, P.ts); end = t >= P.ts; const f = FN[P.f]; x = f[1](q); v = f[2](q); const y = gy(x); cab.position.set(LX, y, 0); man.put(LX, y, 0, { face: -Math.PI / 2 }); cable.join(LX, y + 1.05, LX, 4.9, -.3); beam.join(LX + .5, y, gx(q), y, .05); dot.position.set(gx(q), y, .05);
          tubes.forEach((m, i) => { m.visible = i === P.f && q > 0; if (!m.visible) return; const a = len[i], k = q * 8, j = Math.min(39, Math.floor(k)), s = (a[j] + (a[j + 1] - a[j]) * (k - j)) / a[40]; m.geometry.setDrawRange(0, Math.round(s * 200) * 8 * 6); });
          const ang = Math.atan2(v * KY, 1.12), L = 1.05; tan.join(gx(q) - Math.cos(ang) * L, y - Math.sin(ang) * L, gx(q) + Math.cos(ang) * L, y + Math.sin(ang) * L, .08); dir = q > 4 ? -1 : 1; run.visible = end; rise.visible = end && Math.abs(v) > .01; if (end) { run.join(gx(q), y, gx(q + dir), y, .07); rise.join(gx(q + dir), y, gx(q + dir), gy(x + v * dir), .07); }
          graph.draw({ x0: 0, x1: 5, nx: 5, y0: -4, y1: 8, ny: 6, xl: 'time (s)', yl: 'v (m/s)', lines: [[f[2], '#ff7d6e', 'v = dx/dt', null, 0, q]], dots: [[q, v, '#ffffff']] }); },
        read: (t, P, done) => [{ x: F(x, 2) + ' m', v: sgn(v, 2) + ' m/s', d: FN[P.f][3], s: F(Math.abs(v), 2) + ' m/s' }, done ? 'rest' : 'info', done ? 'Slope at ' + F(P.ts, 1) + ' s = ' + sgn(v, 2) + ' m/s' : 'Lift moving', Math.abs(v) < .005 ? 'The tangent is flat, so the lift is at rest at this instant.' : v > 0 ? 'The tangent slopes up: the lift is rising.' : 'The tangent slopes down: the lift is coming down.'],
        labels: [C.label(() => 'x = ' + F(x, 1) + ' m', () => [LX + .1, gy(x) + 1.05, .4], 'cyan', 3, 6), C.label(() => end && Math.abs(v) > .3 ? 'rise ' + sgn(v) + ' m' : '', () => [gx(q + dir), gy(x + v * dir / 2), .07], 'amber', 2, 0), C.label(() => end ? 'run 1 s' : '', () => [gx(q + dir / 2), gy(x), .07], undefined, 1, v < 0 === dir > 0 ? 6 : -26)] };
    }
  };
  C.activity(lift);
  C.missions(lift, [
    ['Which motion has a velocity of 2 m/s at every instant?', P => P.f === 1, { f: 1 }],
    ['For x = 6t − t², find the instant when the lift is at rest.', P => P.f === 4 && P.ts === 3, { f: 4, ts: 3 }],
    ['For x = 0.1t³, find the instant when v = 1.2 m/s.', P => P.f === 3 && P.ts === 2, { f: 3, ts: 2 }],
    ['Find a motion and an instant with v = −4 m/s.', P => P.f === 4 && P.ts === 5, { f: 4, ts: 5 }],
    ['For x = ½t², stop when the average velocity since t = 0 is 2 m/s.', P => P.f === 2 && P.ts === 4, { f: 2, ts: 4 }]
  ], { defs: { f: 0, ts: 1 } });
})();
