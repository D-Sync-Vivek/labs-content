/* Unit 6: Motion in a plane */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, TAU, D, num, sgn } = C, X = t => 2 * t - 10, Y = t => 4 * Math.sin(.6 * t), VX = 2, VY = t => 2.4 * Math.cos(.6 * t);
  C.drone = (root, color, s = 1) => { const g = C.group(root), fan = []; add(g, K.rbox(.3, .09, .2, .03), M.paint(color)); add(g, new T.SphereGeometry(.05, 16, 12), M.dark(), [.15, -.04, 0]); for (const [x, z] of [[.24, .24], [.24, -.24], [-.24, .24], [-.24, -.24]]) { C.stick(g, M.dark(), .016).to([0, 0, 0], [x, .02, z]); add(g, K.cyl(.03, .03, .07, 12), M.dark(), [x, .04, z]); fan.push(add(g, K.box(.28, .008, .025), M.satin(0xf4f1ea), [x, .085, z])); } g.scale.setScalar(s); g.spin = t => fan.forEach((f, i) => { f.rotation.y = t * 23 * (i % 2 ? 1 : -1); }); return g; };
  C.activity({
    nav: 'Shrink Δt', title: 'Why velocity points along the tangent', env: 'park', cam: { w: 9.8, h: 6.2, target: [0, .2, .4], dir: C.TOP },
    explain: 'A rover follows a winding track. Average velocity points along the straight line between two positions. Make the time gap smaller and watch that line turn into the tangent.',
    params: [range('t', 'Start time t', 0, 6, 1, 2, 's'), choice('g', 'Time gap Δt', [[4, '4 s'], [2, '2 s'], [1, '1 s'], [.5, '0.5 s'], [.1, '0.1 s']], 4)],
    reads: { r: 'Displacement Δr', a: 'Average velocity Δr ÷ Δt', v: 'Velocity at t', e: 'Angle between them' },
    steps: ['Start with Δt = 4 s and look at the gold arrow.', 'Reduce Δt step by step.', 'What does the gold arrow line up with?'],
    remember: ['Position vector: r = x î + y ĵ.', 'Average velocity = Δr/Δt, along the displacement.', 'Velocity v = dr/dt = vₓ î + vᵧ ĵ, along the tangent to the path.', 'Speed = √(vₓ² + vᵧ²), tan θ = vᵧ/vₓ.'],
    note: 'Track: x = 2t − 10, y = 4 sin(0.6t), in metres, with the angle in radians.',
    auto: [[{ t: 2, g: 4 }, 'Δt = 4 s: the arrow cuts across the bend.'], [{ t: 2, g: 2 }, 'Δt = 2 s: closer.'], [{ t: 2, g: 1 }, 'Δt = 1 s: closer still.'], [{ t: 2, g: .1 }, 'Δt = 0.1 s: along the tangent.']],
    make(root) {
      const p = C.plane(root, { x0: -11, x1: 13, y0: -7, y1: 7, k: .37, big: 4, tone: 'sand', fs: .32 }), road = p.dots(300, 0x3a4252, .1, .02), tr = p.dots(120, 0xffffff, .045), car = C.auto(root, 0xd9483b, .17, 'student'), a = p.arrow(0xffc22e, .075), v = p.arrow(0x2f7df0, .06), tan = p.line(0x2f7df0, .012), r1 = p.arrow(0xffffff, .03), r2 = p.arrow(0xffffff, .03), ch = p.arrow(0xd9483b, .045); road.put(300, i => [X(i / 299 * 10.6), Y(i / 299 * 10.6)]); let P0 = { t: 2, g: 4 }, u = 2;
      const av = P => [(X(P.t + P.g) - X(P.t)) / P.g, (Y(P.t + P.g) - Y(P.t)) / P.g];
      return { dur: P => 1.2 + Math.max(1, P.g) + 1.2, draw(t, P) { P0 = P; const w = Math.max(1, P.g); u = P.t + P.g * K.clamp((t - .6) / w, 0, 1); p.set(car.box, X(u), Y(u), Math.atan2(VY(u), VX), 0); car.roll(u * 12); tr.put(Math.round((u - P.t) / .05) + 1, i => [X(P.t + i * .05), Y(P.t + i * .05)]); const x = X(P.t), y = Y(P.t), s = K.smooth((t - .6 - w) / .8), A = av(P); r1.set(0, 0, x, y, .12); r2.set(0, 0, X(u), Y(u), .12); ch.set(x, y, X(u) - x, Y(u) - y, .2); a.set(x, y, A[0] * 2 * s, A[1] * 2 * s, .42); v.set(x, y, VX * 2, VY(P.t) * 2, .3); const L = Math.hypot(VX, VY(P.t)); tan.set(x - VX / L * 4, y - VY(P.t) / L * 4, x + VX / L * 6, y + VY(P.t) / L * 6, .1); },
        read: (t, P, done) => { const A = av(P), V = [VX, VY(P.t)], e = Math.abs(Math.atan2(A[1], A[0]) - Math.atan2(V[1], V[0])) / D; return [{ r: C.ij(A[0] * P.g, A[1] * P.g, 2) + ' m', a: C.ij(...A, 2) + ' m/s', v: C.ij(...V, 2) + ' m/s', e: F(e, 1) + '°' }, e < 2 ? 'rest' : 'info', done ? `The arrows differ by ${F(e, 1)}°` : 'Driving for Δt', e < 2 ? 'The average velocity over such a tiny gap is practically the velocity at t.' : 'Over a long gap the rover changes direction, so the average misses the tangent.']; },
        labels: [p.lab(() => 'average', () => { const A = av(P0); return [X(P0.t) + A[0] * 2, Y(P0.t) + A[1] * 2, .4]; }, 'amber', 3, 10), p.lab(() => 'v at t', () => [X(P0.t) + VX * 2, Y(P0.t) + VY(P0.t) * 2, .3], 'cyan', 3, -24), p.lab('O', () => [0, 0, .1], undefined, 1, -20)] };
    }
  });

  const dr = {
    nav: 'From r to v to a', title: 'One formula tells the whole flight', env: 'farm', cam: { w: 9.4, h: 6.9, target: [0, .55, .4], dir: C.TOP },
    explain: 'A drone flies level so that x = bt and y = ct². Differentiate once to get the velocity, twice to get the acceleration. The shadows show the two straight-line motions hidden in the curve.',
    params: [range('b', 'b in x = bt', 1, 8, 1, 3, 'm/s'), range('c', 'c in y = ct²', 0, 2, .5, 2, 'm/s²', 1), range('T', 'Stop the clock at t', 1, 4, .5, 3, 's', 1)],
    reads: { r: 'Position r', v: 'Velocity v = dr/dt', s: 'Speed and direction', a: 'Acceleration a = dv/dt' },
    steps: ['For b = 3, c = 2, find v at t = 1 s by calculus.', 'Stop the clock at 1 s and check.', 'Which part of v never changes? Why?'],
    remember: ['r = bt î + ct² ĵ gives v = b î + 2ct ĵ and a = 2c ĵ.', 'Differentiate x and y separately.', 'a = dv/dt = aₓ î + aᵧ ĵ. It need not point along v.', 'In three dimensions a constant height adds nothing to v or a.'],
    note: 'b = 3, c = 2 is the textbook case: at 1 s the speed is 5 m/s at about 53°.',
    auto: [[{ b: 3, c: 2, T: 1 }, 't = 1 s: v = 3 î + 4 ĵ, 5 m/s.'], [{ b: 3, c: 2, T: 3 }, 't = 3 s: vₓ is still 3, vᵧ has grown to 12.'], [{ b: 6, c: .5, T: 4 }, 'Gentler curve.'], [{ b: 6, c: 0, T: 4 }, 'c = 0: straight line, no acceleration.']],
    make(root) {
      const p = C.plane(root, { x0: -2, x1: 37, y0: -2, y1: 34, k: .19, step: 2, big: 10, tone: 'turf', fs: .32 }), d = C.drone(root, 0xd9483b, 1), tr = p.dots(100, 0xffd24a, .035), sx = C.ball(root, 0xff6b5c, .1), sy = C.ball(root, 0x2f7df0, .1), lx = p.line(0xffffff, .01), ly = p.line(0xffffff, .01), dn = p.line(0xffffff, .008), v = p.arrow(0xffd24a, .06), vx = p.arrow(0xff7d6e, .045), vy = p.arrow(0x5ab0ff, .045), a = p.arrow(0xff5fd2, .05), H = .9, graph = C.graph('Velocity components against time'); let P0 = null, q = 0, x = 0, y = 0;
      return { chart: graph, dur: P => P.T * 1.3 + .6, draw(t, P) { P0 = P; q = Math.min(P.T, t / 1.3); x = P.b * q; y = P.c * q * q; const w = [P.b, 2 * P.c * q], s = .7; p.set(d, x, y, 0, H); d.spin(t); sx.position.set(...p.at(x, 0, .1)); sy.position.set(...p.at(0, y, .1)); lx.set(x, 0, x, y, .05); ly.set(0, y, x, y, .05); dn.to(p.at(x, y, .02), p.at(x, y, H - .1)); tr.put(Math.floor(q / .05) + 1, i => [P.b * i * .05, P.c * (i * .05) ** 2]); vx.set(x, y, w[0] * s, 0, H); vy.set(x, y, 0, w[1] * s, H); v.set(x, y, w[0] * s, w[1] * s, H + .06); a.set(x, y, 0, -0 + 2 * P.c * 1.4, H + .35); a.visible = P.c > 0;
          graph.draw({ x0: 0, x1: 4, y0: 0, y1: 16, xl: 't (s)', yl: 'velocity (m/s)', lines: [[() => P.b, '#ff7d6e', 'x part'], [k => 2 * P.c * k, '#5ab0ff', 'y part']], dots: [[q, w[0], '#ff7d6e'], [q, w[1], '#5ab0ff']] }); },
        read: (t, P, done) => { const w = [P.b, 2 * P.c * q]; return [{ r: C.ij(x, y) + ' m', v: C.ij(...w) + ' m/s', s: `${F(Math.hypot(...w), 1)} m/s at ${C.ang(...w)}`, a: P.c ? num(2 * P.c, 1) + ' ĵ m/s²' : '0' }, done ? 'rest' : 'info', `t = ${F(q, 1)} s: speed ${F(Math.hypot(...w), 1)} m/s`, P.c ? `The x part stays ${P.b} m/s. The y part grows by ${F(2 * P.c, 0)} m/s every second.` : 'Both parts are constant: straight line at constant speed.']; },
        labels: [p.lab('v', () => [x + P0.b * .7, y + 2 * P0.c * q * .7, H], 'amber', 3, 8), p.lab(() => P0.c ? 'a' : '', () => [x, y + 2.8 * P0.c, H + .35], 'cyan', 2, 6), p.lab('x', () => [x, 0, .1], undefined, 1, -24), p.lab(() => y > 1.5 ? 'y' : '', () => [0, y, .1], undefined, 1, 10)] };
    }
  };
  C.activity(dr);

  C.activity({
    nav: 'Turning and speeding', title: 'Which way does a point on a bend?', env: 'city', cam: { w: 9.8, h: 6.6, target: [0, .2, .4], dir: C.TOP },
    explain: 'Drive along a straight road or round a bend while speeding up, slowing down or holding the speed. Compare the acceleration arrow with the velocity arrow.',
    params: [choice('R', 'Road', [[0, 'Straight'], [30, 'Wide bend'], [15, 'Tight bend']], 15), range('v', 'Starting speed', 4, 10, 1, 8, 'm/s'), range('g', 'Change of speed per second', -2, 2, .5, 0, 'm/s²', 1)],
    reads: { v: 'Speed now', a: '|a|', q: 'Angle between v and a', w: 'What it does' },
    steps: ['Bend at constant speed. Is the acceleration zero?', 'Speed up in the bend. Which way does a lean?', 'Now brake in the bend.'],
    remember: ['Velocity changes if speed or direction changes. Either one means acceleration.', 'Part of a along v changes the speed. Part across v changes the direction.', 'Angle below 90°: speeding up. 90°: only turning. Above 90°: slowing down.', 'In one dimension v and a are along one line. In a plane any angle from 0° to 180° is possible.'],
    note: 'Two real seconds, shown in slow motion. Bend radii are 30 m and 15 m.',
    auto: [[{ R: 15, v: 8, g: 0 }, 'Steady speed on a bend: a is at 90° to v.'], [{ R: 15, v: 8, g: 2 }, 'Speeding up: a leans forward.'], [{ R: 15, v: 8, g: -2 }, 'Slowing down: a leans back.'], [{ R: 0, v: 8, g: 2 }, 'Straight road: a is along v.'], [{ R: 0, v: 8, g: 0 }, 'Straight and steady: a = 0.']],
    make(root) {
      const p = C.plane(root, { x0: -36, x1: 36, y0: -24, y1: 24, k: .125, step: 4, tone: 'town', nums: false }), car = C.auto(root, 0xd9483b, .19, 'student'), v = p.arrow(0x5ab0ff, .06), a = p.arrow(0xff5fd2, .065), at = p.arrow(0xffffff, .03), an = p.arrow(0xffffff, .03), tr = p.dots(80, 0xffd24a, .035); let road = null, key = -1, o = [0, 0, 0], u = [1, 0], P0 = null, sp = 8, acc = [0, 0];
      const lay = R => { if (key === R) return; key = R; if (road) { road.geometry.dispose(); root.remove(road); } road = add(root, R ? new T.RingGeometry((R - 3) * p.k, (R + 3) * p.k, 90, 1).rotateX(-Math.PI / 2) : new T.PlaneGeometry(72 * p.k, 6 * p.k).rotateX(-Math.PI / 2), M.matte(0x2b303a)); road.position.set(...(R ? p.at(0, R === 30 ? -14 : 0, .015) : p.at(0, 0, .015))); };
      const at0 = (P, s) => { if (!P.R) return [-16 + s, 0, 0]; const cy = P.R === 30 ? -14 : 0, q = (P.R === 30 ? 40 : -60) * D + s / P.R; return [P.R * Math.cos(q), cy + P.R * Math.sin(q), q + Math.PI / 2]; };
      const S = (P, q) => P.v * q + .5 * P.g * q * q;
      return { dur: () => 6, draw(t, P) { P0 = P; lay(P.R); const q = Math.min(2, t / 2.7); sp = P.v + P.g * q; const s = S(P, q); o = at0(P, s); u = [Math.cos(o[2]), Math.sin(o[2])]; p.set(car.box, o[0], o[1], o[2], .02); car.roll(s * p.k / .19); const c = P.R ? sp * sp / P.R : 0; acc = [P.g, c]; const m = [u[0] * P.g - u[1] * c, u[1] * P.g + u[0] * c], z = 1.15; v.set(o[0], o[1], u[0] * sp * 1.1, u[1] * sp * 1.1, .5); a.set(o[0], o[1], m[0] * z, m[1] * z, .62); at.set(o[0], o[1], u[0] * P.g * z, u[1] * P.g * z, .56); an.set(o[0], o[1], -u[1] * c * z, u[0] * c * z, .56); if (!P.g || !c) { at.visible = false; an.visible = false; } tr.put(Math.floor(q / .04) + 1, i => at0(P, S(P, i * .04))); },
        read: (t, P) => { const m = Math.hypot(...acc), q = m > 1e-6 ? Math.acos(acc[0] / m) / D : 0; return [{ v: F(sp, 1) + ' m/s', a: F(m, 2) + ' m/s²', q: m > 1e-6 ? F(q, 0) + '°' : '–', w: (P.g > 0 ? 'speeds up' : P.g < 0 ? 'slows down' : 'steady speed') + (P.R ? ', turns' : '') }, m > 1e-6 ? 'motion' : 'rest', m > 1e-6 ? 'a is at ' + F(q, 0) + '° to v' : 'No acceleration', !P.R && !P.g ? 'Same speed and same direction: the velocity is constant.' : P.R && !P.g ? 'The speed is constant, but the direction changes, so there is acceleration.' : P.R ? `Along v: ${num(P.g)} m/s². Across v: ${F(acc[1], 2)} m/s².` : 'On a straight road a lies along the line of v.']; },
        labels: [p.lab('v', () => [o[0] + u[0] * sp * 1.1, o[1] + u[1] * sp * 1.1, .5], 'cyan', 3, 8), p.lab(() => Math.hypot(...acc) > .3 ? 'a' : '', () => [o[0] + (u[0] * acc[0] - u[1] * acc[1]) * 1.15, o[1] + (u[1] * acc[0] + u[0] * acc[1]) * 1.15, .62], 'amber', 3, 8)] };
    }
  });
  C.missions(dr, [
    ['Reach a velocity of 3 î + 4 ĵ m/s when the clock stops.', P => P.b === 3 && Math.abs(2 * P.c * P.T - 4) < 1e-6, { b: 3, c: 2, T: 1 }],
    ['Fly in a straight line at constant speed.', P => P.c === 0, { c: 0 }],
    ['Reach a speed of 10 m/s with b = 6.', P => P.b === 6 && Math.abs(2 * P.c * P.T - 8) < 1e-6, { b: 6, c: 2, T: 2 }],
    ['End with v at exactly 45°, with b = 6.', P => P.b === 6 && Math.abs(2 * P.c * P.T - 6) < 1e-6, { b: 6, c: 1, T: 3 }],
    ['Reach the point x = 8 m, y = 8 m.', P => Math.abs(P.b * P.T - 8) < 1e-6 && Math.abs(P.c * P.T * P.T - 8) < 1e-6, { b: 4, c: 2, T: 2 }]
  ], { defs: { b: 2, c: 1, T: 1.5 } });
})();
