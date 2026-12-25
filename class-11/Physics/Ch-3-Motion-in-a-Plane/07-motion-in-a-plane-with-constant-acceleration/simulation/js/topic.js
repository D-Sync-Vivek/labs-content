/* Unit 7: Motion in a plane with constant acceleration */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, TAU, D, num, sgn } = C, g0 = 9.8;
  const free = {
    nav: 'Two motions in one', title: 'x and y do not disturb each other', env: 'studio', cam: { w: 9.4, h: 6.9, target: [0, .2, .4], dir: C.TOP },
    explain: 'A puck glides on ice while a steady wind pushes it. The red bead copies only its x motion and the blue bead only its y motion. Each bead obeys the one-dimensional equations.',
    params: [range('u', 'Starting velocity uₓ', 0, 4, 1, 4, 'm/s'), range('w', 'Starting velocity uᵧ', -2, 4, 1, 0, 'm/s'), range('a', 'Acceleration aₓ', -1, 2, .5, 0, 'm/s²', 1), range('b', 'Acceleration aᵧ', -1, 1, .5, 1, 'm/s²', 1)],
    reads: { x: 'x = uₓt + ½aₓt²', y: 'y = uᵧt + ½aᵧt²', v: 'Velocity v = u + at', s: 'Speed' },
    steps: ['Set aₓ = 0. How does the red bead move?', 'Change only aᵧ. Does the red bead notice?', 'Make the path a straight line. What must be true of u and a?'],
    remember: ['v = u + at and r = r₀ + ut + ½at² hold as vector equations.', 'Split them: vₓ = uₓ + aₓt and vᵧ = uᵧ + aᵧt, and the same for x and y.', 'The two motions share only the time t.', 'The path is a straight line if a is along u (or a = 0), otherwise a parabola.'],
    note: 'The clock runs for 4 s. Marks on the path are half a second apart.',
    auto: [[{ u: 4, w: 0, a: 0, b: 1 }, 'Constant along x, speeding up along y.'], [{ u: 4, w: 0, a: 0, b: 0 }, 'No acceleration: straight line.'], [{ u: 4, w: 4, a: -1, b: -1 }, 'a opposite to u: straight line, slowing down.'], [{ u: 1, w: 3, a: 2, b: -1 }, 'Both change: a tilted parabola.']],
    make(root) {
      const p = C.plane(root, { x0: -10, x1: 34, y0: -18, y1: 26, k: .155, step: 2, big: 10, tone: 'ice', fs: .32 }), pk = C.puck(root, 0xd9483b, .19), bx = C.ball(root, 0xd9483b, .12), by = C.ball(root, 0x2f7df0, .12), lx = p.line(0xffffff, .009), ly = p.line(0xffffff, .009), tr = p.dots(100, 0xffd24a, .025), mk = p.dots(9, 0xffffff, .06, .12), v = p.arrow(0xffb01f, .06), a = p.arrow(0xc02fa0, .05), graph = C.graph('x and y against time'); let P0 = null, q = 0; const at = (P, t) => [P.u * t + .5 * P.a * t * t, P.w * t + .5 * P.b * t * t]; let r = [0, 0], vv = [0, 0];
      return { chart: graph, dur: () => 5.6, draw(t, P) { P0 = P; q = Math.min(4, t / 1.3); r = at(P, q); vv = [P.u + P.a * q, P.w + P.b * q]; p.set(pk, r[0], r[1]); bx.position.set(...p.at(r[0], 0, .12)); by.position.set(...p.at(0, r[1], .12)); lx.set(r[0], 0, r[0], r[1], .06); ly.set(0, r[1], r[0], r[1], .06); tr.put(Math.floor(q / .05) + 1, i => at(P, i * .05)); mk.put(Math.floor(q / .5 + 1e-6) + 1, i => at(P, i * .5)); v.set(r[0], r[1], vv[0], vv[1], .3); a.set(r[0], r[1], P.a * 3, P.b * 3, .42);
          graph.draw({ x0: 0, x1: 4, y0: -20, y1: 35, xl: 't (s)', yl: 'position (m)', lines: [[k => at(P, k)[0], '#ff7d6e', 'x'], [k => at(P, k)[1], '#5ab0ff', 'y']], dots: [[q, r[0], '#ff7d6e'], [q, r[1], '#5ab0ff']] }); },
        read: (t, P, done) => { const cross = P.u * P.b - P.w * P.a, still = !P.u && !P.w && !P.a && !P.b, line = Math.abs(cross) < 1e-9; return [{ x: num(r[0]) + ' m', y: num(r[1]) + ' m', v: C.ij(...vv) + ' m/s', s: F(Math.hypot(...vv), 1) + ' m/s' }, done ? 'rest' : 'info', still ? 'The puck stays at rest' : `t = ${F(q, 1)} s: ` + (line ? 'straight path' : 'curved path'), still ? 'No starting velocity and no acceleration.' : line ? 'The acceleration is zero or lies along the starting velocity.' : 'The acceleration is not along the velocity, so the path is a parabola.']; },
        labels: [p.lab(() => Math.hypot(...vv) > .5 ? 'v' : '', () => [r[0] + vv[0], r[1] + vv[1], .3], 'amber', 3, 8), p.lab(() => P0.a || P0.b ? 'a' : '', () => [r[0] + P0.a * 3, r[1] + P0.b * 3, .42], 'cyan', 2, 8), p.lab('x bead', () => [r[0], 0, .1], undefined, 1, -24), p.lab('y bead', () => [0, r[1], .1], undefined, 1, 10)] };
    }
  };
  C.activity(free);

  const tx = P => (-P.u + Math.sqrt(P.u * P.u + 2 * P.a * P.X)) / P.a;
  C.activity({
    nav: 'Solve with time', title: 'Time is the bridge between x and y', env: 'studio', cam: { w: 9.4, h: 6.9, target: [0, .3, .4], dir: C.TOP },
    explain: 'A model jet starts at the origin along x and has a constant acceleration in both directions. When it crosses the gate line, how high up the map is it and how fast? First find t from x. Then use t for y.',
    params: [range('u', 'Starting velocity along x', 3, 8, 1, 5, 'm/s'), range('a', 'Acceleration aₓ', 2, 4, 1, 3, 'm/s²'), range('b', 'Acceleration aᵧ', 0, 3, 1, 2, 'm/s²'), range('X', 'Gate line at x', 20, 84, 4, 84, 'm')],
    reads: { t: 'Step 1: t from x', y: 'Step 2: y = ½aᵧt²', v: 'Velocity at the gate', s: 'Speed at the gate' },
    steps: ['Solve on paper: u = 5, aₓ = 3, aᵧ = 2, x = 84.', 'Run and compare your t, y and speed.', 'Change aᵧ only. Does t change?'],
    remember: ['Write one equation for x and one for y.', 'Solve the one with a single unknown for t, then put t into the other.', 'Speed = √(vₓ² + vᵧ²). Never just add the parts.'],
    note: 'Default values are from the textbook: t = 6 s, y = 36 m, speed 26 m/s.',
    auto: [[{ u: 5, a: 3, b: 2, X: 84 }, 'Textbook case: 6 s, 36 m, 26 m/s.'], [{ u: 5, a: 3, b: 0, X: 84 }, 'No aᵧ: the same 6 s, straight line.'], [{ u: 8, a: 4, b: 3, X: 40 }, 'Closer gate, quicker jet.']],
    make(root) {
      const p = C.plane(root, { x0: -5, x1: 99, y0: -5, y1: 95, k: .068, step: 5, big: 20, fs: .32 }), j = C.jet(root, 0xd9483b, .9), tr = p.dots(120, 0xffd24a, .03), mk = p.dots(12, 0xffffff, .055), gate = add(root, K.box(.03, .5, 100 * p.k), new T.MeshBasicMaterial({ color: 0x3ee0c4, transparent: true, opacity: .35, side: 2 })), v = p.arrow(0xffd24a, .055), vx = p.arrow(0xff7d6e, .04), vy = p.arrow(0x5ab0ff, .04), by = p.line(0x5ab0ff, .02), bx = p.line(0xff7d6e, .02); gate.castShadow = false; let P0 = null, q = 0, r = [0, 0], w = [5, 0]; const at = (P, t) => [P.u * t + .5 * P.a * t * t, .5 * P.b * t * t];
      return { dur: P => tx(P) + .8, draw(t, P) { P0 = P; const e = tx(P); q = Math.min(e, t); r = at(P, q); w = [P.u + P.a * q, P.b * q]; gate.position.set(...p.at(P.X, 45, .25)); p.set(j, r[0], r[1], Math.atan2(w[1], w[0]), .45); tr.put(Math.floor(q / .08) + 1, i => at(P, i * .08)); mk.put(Math.floor(q + 1e-6) + 1, i => at(P, i)); v.set(r[0], r[1], w[0], w[1], .7); vx.set(r[0], r[1], w[0], 0, .6); vy.set(r[0], r[1], 0, w[1], .6); bx.set(0, 0, r[0], 0, .06); by.set(r[0], 0, r[0], r[1], .06); },
        read: (t, P, done) => { const e = tx(P), V = [P.u + P.a * e, P.b * e]; return [{ t: done ? F(e, 2) + ' s' : 'now ' + F(q, 1) + ' s', y: done ? F(.5 * P.b * e * e, 1) + ' m' : 'now ' + F(r[1], 1) + ' m', v: done ? C.ij(...V) + ' m/s' : C.ij(...w) + ' m/s', s: F(Math.hypot(...w), 1) + ' m/s' }, done ? 'rest' : 'info', done ? `At the gate: y = ${F(r[1], 1)} m, ${F(Math.hypot(...V), 1)} m/s` : 'On the way to the gate', `${P.X} = ${P.u}t + ${F(P.a / 2, 1)}t² gives t = ${F(e, 2)} s.`]; },
        labels: [p.lab(() => 'gate x = ' + P0.X + ' m', () => [P0.X, 95, .5], 'cyan', 2, 0), p.lab(() => F(Math.hypot(...w), 1) + ' m/s', () => [r[0] + w[0], r[1] + w[1], .7], 'amber', 3, 8), p.lab(() => r[1] > 6 ? 'y' : '', () => [r[0], r[1] / 2, .1], undefined, 1, 0)] };
    }
  });

  const SC = 3.7, TD = 3.4;
  C.activity({
    nav: 'Tilted table', title: 'ut plus ½at², tip to tail', env: 'lab', cam: { w: 6.2, h: 5.5, target: [0, 1.6, 0], dir: [.15, .55, 1] },
    explain: 'Push a puck across a smooth tilted table. Without the tilt it would travel along the white arrow ut. The tilt adds the pink arrow ½at² straight down the slope. Tip to tail, they always end on the puck.',
    params: [range('u', 'Launch speed', .6, 1.2, .1, 1.2, 'm/s', 1), range('q', 'Launch angle on the table', 30, 90, 15, 60, '°'), range('k', 'Tilt of the table', 15, 35, 5, 15, '°')],
    reads: { a: 'a = g sin(tilt)', r: 'Position r', v: 'Velocity', p: 'ut and ½at²' },
    steps: ['Watch how the white arrow grows with t and the pink one with t².', 'Increase the tilt. Which arrow changes?', 'Where is the puck slowest?'],
    remember: ['r = ut + ½at² is a sum of two arrows.', 'The first arrow is the motion without acceleration. The second is the effect of a.', 'A gentle tilt gives a small a, so you can see a parabola in slow motion. Free projectiles do the same with a = g.'],
    note: 'Smooth table, g = 9.8 m/s². Shown about 3.4 times slower than real.',
    auto: [[{ u: 1.2, q: 60, k: 15 }, 'White: no tilt. Pink: effect of the tilt.'], [{ u: 1.2, q: 60, k: 35 }, 'Steeper: a bigger pink arrow and a shorter trip.'], [{ u: 1.2, q: 90, k: 15 }, 'Straight up the slope and back.'], [{ u: 1.2, q: 45, k: 15 }, '45°: the longest trip along the edge.']],
    make(root) {
      const tb = C.group(root), p = C.plane(tb, { x0: -.2, x1: .9, y0: -.1, y1: 1.2, k: SC, step: .1, big: 5, tone: 'ice', nums: false, c: [0, .1, 0] }); tb.position.set(0, .75, 1.5); p.at(0, 0); const lift = add(root, K.cyl(.07, .07, 1, 20), M.metal()), hub = add(root, K.rbox(4.3, .1, .5, .03), M.dark(), [0, .05, 1.5]); C.stick(root, M.dark(), .06).to([-1.7, .05, 1.5], [-1.7, .78, 1.5]); C.stick(root, M.dark(), .06).to([1.7, .05, 1.5], [1.7, .78, 1.5]); add(root, K.rbox(1.2, .08, 1, .03), M.dark(), [0, .04, -2.2]);
      const fl = C.group(tb); tb.children.forEach(c => { if (c !== fl) c.position.z -= 1.3 * SC / 2; }); const W = (x, y, h) => { const n = p.at(x, y, h); return [n[0], n[1], n[2] - 1.3 * SC / 2]; }, V3 = new T.Vector3(), wl = (x, y, h) => V3.set(...W(x, y, h)).applyMatrix4(tb.matrixWorld).toArray();
      const pk = C.puck(tb, 0xd9483b, .15), ut = C.vec3(tb, 0xffffff, .05), dn = C.vec3(tb, 0xff5fd2, .05), rr = C.vec3(tb, 0xffb01f, .045), tr = C.dots(tb, 60, 0xffd24a, .025); let P0 = null, q = 0, A = 1, e = 1, r = [0, 0], U = [0, 0]; const at = (P, t) => [P.u * Math.cos(P.q * D) * t, P.u * Math.sin(P.q * D) * t - .5 * A * t * t];
      return { dur: P => 2 * P.u * Math.sin(P.q * D) / (g0 * Math.sin(P.k * D)) * TD + .5, draw(t, P) { P0 = P; A = g0 * Math.sin(P.k * D); e = 2 * P.u * Math.sin(P.q * D) / A; q = Math.min(e, t / TD); tb.rotation.x = P.k * D; tb.updateMatrixWorld(true); const far = V3.set(0, 0, -3.7).applyMatrix4(tb.matrixWorld), h = far.y; lift.scale.y = h; lift.position.set(0, h / 2, far.z); r = at(P, q); U = [P.u * Math.cos(P.q * D) * q, P.u * Math.sin(P.q * D) * q]; pk.position.set(...W(r[0], r[1], 0)); ut.to(W(0, 0, .2), W(U[0], U[1], .2)); dn.to(W(U[0], U[1], .2), W(r[0], r[1], .2)); rr.to(W(0, 0, .28), W(r[0], r[1], .28)); tr.set(Math.floor(q / .02) + 1, i => W(...at(P, i * .02), .03)); },
        read: (t, P, done) => { const v = [P.u * Math.cos(P.q * D), P.u * Math.sin(P.q * D) - A * q]; return [{ a: F(A, 2) + ' m/s²', r: C.ij(r[0], r[1], 2) + ' m', v: C.ij(...v, 2) + ' m/s', p: `${F(P.u * q, 2)} m, ${F(.5 * A * q * q, 2)} m` }, done ? 'rest' : 'info', `t = ${F(q, 2)} s of ${F(e, 2)} s`, Math.abs(v[1]) < .08 ? 'Highest point on the table: only the sideways part of v is left.' : 'White + pink = gold: ut + ½at² = r.']; },
        labels: [C.label(() => q > .15 ? 'ut' : '', () => wl(U[0] / 2, U[1] / 2, .2), undefined, 3, 14), C.label(() => .5 * A * q * q > .06 ? '½at²' : '', () => wl((U[0] + r[0]) / 2, (U[1] + r[1]) / 2, .2), 'cyan', 3, 0), C.label(() => Math.hypot(...r) > .08 ? 'r' : '', () => wl(r[0] / 2, r[1] / 2, .28), 'amber', 2, -22)] };
    }
  });
  C.missions(free, [
    ['Move the red bead at constant speed while the blue bead speeds up from rest.', P => P.a === 0 && P.u > 0 && P.w === 0 && P.b !== 0, { u: 4, w: 0, a: 0, b: 1 }],
    ['Make a straight path with a non-zero acceleration.', P => (P.a || P.b) && Math.abs(P.u * P.b - P.w * P.a) < 1e-9, { u: 2, w: 2, a: 1, b: 1 }],
    ['Reach x = 16 m, y = 8 m at 4 s with the puck starting along x at 4 m/s.', P => P.u === 4 && P.w === 0 && P.a === 0 && P.b === 1, { u: 4, w: 0, a: 0, b: 1 }],
    ['Bring the puck to rest exactly at 4 s, having started with uₓ = 4 and uᵧ = 4 m/s.', P => P.u === 4 && P.w === 4 && P.a === -1 && P.b === -1, { u: 4, w: 4, a: -1, b: -1 }],
    ['After 4 s be back on the x-axis, having gone up first with uᵧ = 2 m/s.', P => P.w === 2 && P.b === -1, { w: 2, b: -1 }]
  ], { defs: { u: 1, w: 1, a: .5, b: 0 } });
})();
