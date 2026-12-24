/* Unit 2: Simple harmonic motion */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, W = 2 * Math.PI, rd = a => a * Math.PI / 180, X = (t, P) => P.A * Math.cos(W * t / P.T + rd(P.f)), near = (a, b, e = 1e-6) => Math.abs(a - b) < e, pen = {
    nav: 'The pen draws it', title: 'A curve made by an oscillation', env: 'studio', cam: { w: 7.4, h: 4.4, target: [.2, 1.85, 0], dir: [.04, .12, 1] },
    explain: 'A pen hangs on a spring and draws on moving paper. The result is a cosine curve. Three numbers describe it fully: the amplitude A, how far it goes; the angular frequency ω, how quick it is; and the phase φ, where it starts.',
    params: [range('A', 'Amplitude A', 2, 10, 1, 6, 'cm'), range('T', 'Period T', 1, 5, .5, 2.5, 's', 1), range('f', 'Phase φ at the start', 0, 330, 30, 0, '°')],
    reads: { x: 'x now', w: 'ω = 2π/T', p: 'Phase now', s: 'x at the start' },
    steps: ['Change one number at a time.', 'Start in the middle, going down.', 'Which φ starts at the lowest point?'],
    remember: ['SHM: x = A cos(ωt + φ).', 'ω = 2π/T = 2πν, in radian per second.', 'ωt + φ is the phase; φ is the phase at t = 0.', 'x repeats when the phase grows by 2π.'],
    note: 'The paper moves at a steady speed. Friction and the weight of the pen are left out. Up is positive.',
    auto: [[{ A: 6, T: 2.5, f: 0 }, 'x = 6 cos(2.51 t): starts at the top.'], [{ A: 10, T: 2.5, f: 0 }, 'Larger amplitude, same period.'], [{ A: 6, T: 1, f: 0 }, 'Shorter period: the waves are closer.'], [{ A: 6, T: 2.5, f: 90 }, 'φ = 90°: starts in the middle, going down.']],
    make(root) {
      const k = .1, Y = 1.75, PX = -2.35, b = C.bob(root, PX, 3.75, 0xd9483b, 1), pp = C.group(root); add(pp, K.rbox(5.75, 2.5, .06, .02), M.satin(0xf7f3e6), [.62, Y, -.32]); for (const x of [-2.3, 3.55]) add(root, K.cyl(.12, .12, 2.75, 28), M.metal(), [x, Y, -.38]); for (const x of [-2.3, 3.55]) { add(root, K.cyl(.045, .045, .5, 12), M.metal(), [x, .27, -.38]); add(root, K.rbox(.7, .08, .8, .03), M.dark(), [x, .04, -.38]); } add(root, K.cyl(.05, .05, 3.8, 16), M.metal(), [-3, 1.9, 0]); add(root, K.rbox(.9, .1, .16, .03), M.satin(0x566274), [-2.7, 3.78, 0]); add(root, K.rbox(.8, .1, .9, .04), M.dark(), [-3, .05, 0]);
      const ax = C.stick(root, 0x6b7a90, .008), l1 = C.stick(root, 0x3aa0c4, .008), l2 = C.stick(root, 0x3aa0c4, .008), r = C.ribbon(root, 420, 0xd02a2a, .045), ink = add(root, new T.ConeGeometry(.05, .2, 16), M.dark(), null, [-Math.PI / 2, 0, 0]), ch = C.graph('x against time'); let S = {};
      return { chart: ch, dur: () => 10, draw(t, P) { const x = X(t, P); b.put(Y + x * k); ink.position.set(PX + .0, Y + x * k, -.2); ax.to([-2.2, Y, -.28], [3.4, Y, -.28]); [l1, l2].forEach((l, i) => { const s = i ? -1 : 1; l.to([-2.2, Y + s * P.A * k, -.28], [3.4, Y + s * P.A * k, -.28]); }); const n = Math.max(2, Math.round(t * 41) + 1); r.set(t > .05 ? n : 0, i => { const q = t * i / (n - 1); return [PX + (t - q) * .55, Y + X(q, P) * k, -.27]; }); S = { x, y: Y + x * k }; ch.draw({ x0: 0, x1: 10, y0: -10, y1: 10, nx: 5, ny: 4, xl: 'time (s)', yl: 'x (cm)', lines: [[q => X(q, P), '#ffd24a']], dots: [[t, x, '#ffffff']] }); },
        read: (t, P) => { const w = W / P.T, ph = (360 * t / P.T + P.f) % 360, s = P.f > 0 && P.f < 180 ? 'going down' : P.f > 180 ? 'going up' : 'at rest for a moment'; return [{ x: num(S.x, 1) + ' cm', w: F(w, 2) + ' rad/s', p: F(ph, 0) + '°', s: num(X(0, P), 1) + ' cm' }, 'motion', `x = ${P.A} cos(${F(w, 2)} t${P.f ? ' + ' + F(rd(P.f), 2) : ''})`, `At the start: x = ${num(X(0, P), 1)} cm, ${s}. φ = ${P.f}° = ${F(rd(P.f), 2)} rad.`]; },
        labels: [C.label(() => '+' + LAB.app.sim.P.A + ' cm', () => [3.3, Y + LAB.app.sim.P.A * k, -.2], 'cyan', 2, 10), C.label(() => num(S.x, 1) + ' cm', () => [PX - .2, S.y, .2], 'amber', 3, 0)] };
    }
  };
  C.activity(pen);

  C.activity({
    nav: 'In step or not', title: 'Phase difference', env: 'workshop', cam: { w: 6.2, h: 4.5, target: [0, 1.9, 0], dir: [.08, .12, 1] },
    explain: 'Two loads with the same period and amplitude. Only the starting moments are different. The phase difference says by which part of a cycle the blue load is ahead. At 180° they always do the opposite.',
    params: [range('f', 'Blue is ahead by', 0, 360, 30, 90, '°'), range('T', 'Period', 1, 4, .5, 2, 's', 1), range('A', 'Amplitude', 2, 8, 2, 6, 'cm')],
    reads: { a: 'Red', b: 'Blue', d: 'Largest distance', s: 'Blue is earlier by' },
    steps: ['Set 0°, 180° and 360°.', 'At 90°: where is red when blue passes the middle?', 'For which phase is the largest distance equal to A?'],
    remember: ['In phase: difference 0° or 360°.', 'Opposite phase: difference 180° (π).', 'A phase of 360° stands for one period T.', 'The distance of the two is again an SHM, with amplitude 2A sin(φ/2).'],
    note: 'Red: A cos ωt. Blue: A cos(ωt + φ). The stick between them only shows the difference; it does not connect them.',
    auto: [[{ f: 0, T: 2, A: 6 }, '0°: perfectly in step.'], [{ f: 90, T: 2, A: 6 }, '90°: a quarter period earlier.'], [{ f: 180, T: 2, A: 6 }, '180°: always opposite.'], [{ f: 60, T: 2, A: 6 }, '60°: the distance never exceeds A.']],
    make(root) {
      const k = .1, Y = 1.65; C.gantry(root, 4.4, 3.5); const a = C.bob(root, -1.1, 3.5, 0xd9483b, 1.5), b = C.bob(root, 1.1, 3.5, 0x2f7df0, 1.5), s = C.stick(root, 0xffd24a, .025), ch = C.graph('Both loads against time'); C.stick(root, 0x9db0ce, .01).to([-1.8, Y, -.25], [1.8, Y, -.25]); let S = {};
      return { chart: ch, dur: () => 10, draw(t, P) { const p = P.A * Math.cos(W * t / P.T), q = P.A * Math.cos(W * t / P.T + rd(P.f)); a.put(Y + p * k); b.put(Y + q * k); s.to([-.88, Y + p * k, 0], [.88, Y + q * k, 0]); S = { p, q }; ch.draw({ x0: 0, x1: 10, y0: -8, y1: 8, nx: 5, ny: 4, xl: 'time (s)', yl: 'cm', lines: [[u => P.A * Math.cos(W * u / P.T), '#ff6f61', 'red'], [u => P.A * Math.cos(W * u / P.T + rd(P.f)), '#5ab0ff', 'blue', P.f % 360 ? null : [8, 8]]], dots: [[t, p, '#ff6f61'], [t, q, '#5ab0ff']] }); },
        read: (t, P) => { const D = 2 * P.A * Math.abs(Math.sin(rd(P.f) / 2)); return [{ a: num(S.p, 1) + ' cm', b: num(S.q, 1) + ' cm', d: F(D, 1) + ' cm', s: F(P.f / 360 * P.T, 2) + ' s' }, P.f % 360 ? 'motion' : 'rest', P.f % 360 === 0 ? 'In phase' : P.f === 180 ? 'Opposite phase' : `Phase difference ${P.f}°`, `${P.f}/360 × ${F(P.T, 1)} s = ${F(P.f / 360 * P.T, 2)} s. Distance: 2 × ${P.A} × |sin ${P.f / 2}°| = ${F(D, 1)} cm.`]; },
        labels: [C.label(() => num(S.p, 1) + ' cm', () => [-1.75, Y + S.p * k, .1], 'amber', 3, 0), C.label(() => num(S.q, 1) + ' cm', () => [1.75, Y + S.q * k, .1], 'cyan', 3, 0)] };
    }
  });

  const VL = [['V shape', 1, 4.8, 'a is always equally large'], ['Parabola', 2, Math.PI ** 2, 'a grows like x'], ['Steep walls', 4, (7.41630 / 1.2) ** 2, 'a grows like x³']], per = (n, A) => n === 0 ? 4 * Math.sqrt(2 * A / VL[0][2]) : n === 1 ? 2 : 7.41630 / (A * Math.sqrt(VL[2][2])), go = (n, A) => C.cycle('v' + n + '_' + A, x => -VL[n][2] * Math.sign(x) * Math.abs(x) ** (VL[n][1] - 1), A, per(n, A));
  C.activity({
    nav: 'The magic valley', title: 'Only one valley keeps the time', env: 'park', cam: { w: 7.6, h: 4.3, target: [0, 1.5, 0], dir: [.1, .3, 1] },
    explain: 'Two balls oscillate in a valley: red with your amplitude, blue always with 0.3 m. In most valleys the longer way takes another time. Only in one shape both come back together, whatever the amplitude. This is simple harmonic motion.',
    params: [choice('n', 'Shape of the valley', VL.map((v, i) => [i, v[0]]), 1), range('A', 'Amplitude of the red ball', .2, 1, .1, .9, 'm', 1)],
    reads: { r: 'Period of red', b: 'Period of blue', x: 'Red now', a: 'Acceleration of red' },
    steps: ['Watch both balls in the V-shaped valley.', 'Change to the parabola.', 'Change the amplitude in each valley. Which period stays?'],
    remember: ['SHM: the acceleration is proportional to −x.', 'Then the period does not depend on the amplitude.', 'To and fro alone is not enough: V shape and steep walls are not SHM.', 'Test: a = −ω²x.'],
    note: 'The valley stands for the potential energy. The computer solves the sideways motion exactly; rolling and friction are left out.',
    auto: [[{ n: 0, A: .9 }, 'V shape: the long way takes longer.'], [{ n: 1, A: .9 }, 'Parabola: both return together, every 2 s.'], [{ n: 2, A: .9 }, 'Steep walls: the long way is quicker!'], [{ n: 1, A: .4 }, 'Parabola again: still 2 s.']],
    make(root) {
      const k = 2.7, H = 1.5, r = .17, ch = C.graph('Both balls against time'), h = (n, x) => H * Math.abs(x) ** VL[n][1], hs = VL.map((v, n) => { const pts = []; for (let i = 0; i <= 80; i++) { const x = -1.12 + 2.24 * i / 80; pts.push([x * k, .45 + h(n, x)]); } pts.push([1.12 * k, 0], [-1.12 * k, 0]); return C.slab(root, pts, 1.5, M.satin([0x7c9a5a, 0x5f8f8a, 0x8a7a9a][n])); }), A = add(root, new T.SphereGeometry(r, 36, 26), M.paint(0xd9483b)), B = add(root, new T.SphereGeometry(r, 36, 26), M.paint(0x2f7df0)), put = (b, n, x, z) => { const s = H * VL[n][1] * Math.abs(x) ** (VL[n][1] - 1) / k, y = .45 + h(n, x) + r * Math.sqrt(1 + s * s); b.position.set(x * k, y, z); b.rotation.z = -x * k / r; return [x * k, y, z]; }; let S = {};
      return { chart: ch, dur: () => 10, draw(t, P) { hs.forEach((s, i) => { s.visible = i === P.n; }); const x = go(P.n, P.A).x(t), y = go(P.n, .3).x(t); S = { x, p: put(A, P.n, x, .38), q: put(B, P.n, y, -.38) }; ch.draw({ x0: 0, x1: 10, y0: -1, y1: 1, nx: 5, ny: 4, yd: 1, xl: 'time (s)', yl: 'x (m)', lines: [[u => go(P.n, P.A).x(u), '#ff6f61', 'red'], [u => go(P.n, .3).x(u), '#5ab0ff', 'blue']], dots: [[t, x, '#ff6f61'], [t, y, '#5ab0ff']] }); },
        read: (t, P) => { const a = per(P.n, P.A), b = per(P.n, .3); return [{ r: F(a, 2) + ' s', b: F(b, 2) + ' s', x: num(S.x, 2) + ' m', a: num(-VL[P.n][2] * Math.sign(S.x) * Math.abs(S.x) ** (VL[P.n][1] - 1), 1) + ' m/s²' }, P.n === 1 ? 'rest' : 'motion', P.n === 1 ? 'SHM: the amplitude does not matter' : 'Not SHM: the period depends on the amplitude', `${VL[P.n][0]}: ${VL[P.n][3]}. Red ${F(a, 2)} s, blue ${F(b, 2)} s.`]; },
        labels: [C.label('red', () => S.p, 'amber', 3, 20), C.label('blue', () => S.q, 'cyan', 3, 20)] };
    }
  });
  C.missions(pen, [
    ['Draw x = 4 cos(πt): amplitude 4 cm, ω = 3.14 rad/s, start at the top.', P => P.A === 4 && P.T === 2 && P.f === 0, { A: 4, T: 2, f: 0 }],
    ['Start at the lowest point, 8 cm below the middle.', P => P.A === 8 && P.f === 180, { A: 8, T: 3, f: 180 }],
    ['Start in the middle, going up.', P => P.f === 270, { A: 5, T: 3, f: 270 }],
    ['Frequency 0.25 Hz. Start at x = +5 cm, going down, with amplitude 10 cm.', P => P.T === 4 && P.A === 10 && P.f === 60, { A: 10, T: 4, f: 60 }],
    ['Make the fastest oscillation with the largest amplitude.', P => P.A === 10 && P.T === 1, { A: 10, T: 1, f: 0 }]
  ], { defs: { A: 5, T: 3, f: 30 } });
})();
