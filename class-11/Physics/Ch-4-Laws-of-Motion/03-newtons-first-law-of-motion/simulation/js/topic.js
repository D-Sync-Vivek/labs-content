/* Unit 3: Newton's first law of motion */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, G, D, TAU } = C;
  C.activity({
    nav: 'Let go in space', title: 'Does an astronaut left behind slow down?', env: 'space', cam: { w: 11.4, h: 5.4, target: [0, 0, 0], dir: [.1, .22, 1], floor: -9 },
    explain: 'Far from all stars, an astronaut slips off a spaceship while its engine is running. No force acts on the astronaut any more. What happens next?',
    params: [range('v', 'Speed at the moment of separation', 0, 4, 1, 2, 'm/s'), range('a', 'Acceleration of the ship', 0, 4, 1, 3, 'm/s²'), choice('j', 'Jet pack of the astronaut (100 kg)', [[0, 'Off'], [200, '200 N'], [400, '400 N']], 0)],
    reads: { a: 'Acceleration of astronaut', v: 'Velocity of astronaut', s: 'Velocity of ship', g: 'Gap between them' },
    steps: ['Keep the jet pack off. Is the astronaut accelerating?', 'Set the ship to 0 m/s² as well. What is the gap?', 'Use the jet pack to stay beside the ship.'],
    remember: ['First law: every body stays at rest or in uniform straight-line motion unless an external force acts on it.', 'Zero net force means zero acceleration, not zero velocity.', 'The moment contact ends, the ship no longer pushes the astronaut: a = 0.', 'Textbook version: even if the ship accelerates at 100 m/s², the astronaut has a = 0.'],
    note: 'The clip lasts 3 s. Speeds are measured in the inertial frame of the distant stars.',
    auto: [[{ v: 2, a: 3, j: 0 }, 'No force: a steady 2 m/s. The ship pulls away.'], [{ v: 2, a: 0, j: 0 }, 'Engine off too: they drift side by side.'], [{ v: 0, a: 3, j: 0 }, 'Released at rest: stays at rest.'], [{ v: 2, a: 4, j: 400 }, 'Same acceleration as the ship: no gap.']],
    make(root) {
      const k = .2, X0 = -4.2, sh = C.group(root), man = C.person(root, 'student'), hel = add(man.g, new T.SphereGeometry(.2, 24, 18), M.glass(0xbfe0ea, .3), [0, 1.62, 0]), fl = add(sh, new T.ConeGeometry(.22, 1, 24), M.glow(0xffa52e, 2), [-1.5, 0, 0], [0, 0, Math.PI / 2]), va = C.force(root, 0xffc22e, 'v astronaut', .045), vs = C.force(root, 0x5ab0ff, 'v ship', .045), fj = C.force(root, 0x3ee08a, 'jet force', .05), da = C.dots(root, 7, 0xffc22e, .05), ds = C.dots(root, 7, 0x5ab0ff, .05), gl = C.stick(root, 0xffffff, .01), graph = C.graph('Velocity against time'); hel.castShadow = false; add(sh, K.cyl(.42, .46, 1.7, 36), M.satin(0xe7ecf2), null, [0, 0, -Math.PI / 2]); add(sh, new T.ConeGeometry(.42, .7, 36), M.paint(0xd9483b), [1.2, 0, 0], [0, 0, -Math.PI / 2]); add(sh, K.cyl(.3, .4, .25, 30), M.dark(), [-.95, 0, 0], [0, 0, -Math.PI / 2]); for (let i = 0; i < 3; i++) { const g = C.group(sh); g.rotation.x = i * TAU / 3; add(g, K.rbox(.6, .5, .05, .02), M.paint(0xd9483b), [-.6, .6, 0], [0, 0, .35]); } for (const x of [-.2, .3]) add(sh, K.cyl(.13, .13, .04, 24), M.glass(0x24405c, .9), [x, .1, .43], [Math.PI / 2, 0, 0]); let S = {}, xa = 0, xs = 0;
      return { chart: graph, dur: () => 3.6, draw(t, P) { const q = K.clamp(t - .4, 0, 3), aa = P.j / 100, A = u => P.v * u + .5 * aa * u * u, B = u => P.v * u + .5 * P.a * u * u; xa = X0 + A(q) * k; xs = X0 + B(q) * k; S = { q, aa, va: P.v + aa * q, vs: P.v + P.a * q, gap: B(q) - A(q) }; sh.position.set(xs, .9, 0); fl.visible = P.a > 0; fl.scale.y = P.a / 3 * (1 + .12 * Math.sin(t * 40)); fl.position.x = -1.05 - .5 * fl.scale.y; man.put(xa, -1.75, .3, { face: 0, arms: .7 }); man.walk(0, 0); va.put(xa + .25, -1.1, .5, S.va * .12 || .001, 0); vs.put(xs + 1.6, .9, .3, S.vs * .12 || .001, 0); fj.put(xa - .9, -.6, .4, P.j ? P.j / 400 * .75 : .001, 0); da.set(Math.floor(q / .5 + 1e-6) + 1, i => [X0 + A(i * .5) * k, -1.95, .3]); ds.set(Math.floor(q / .5 + 1e-6) + 1, i => [X0 + B(i * .5) * k, .25, 0]); gl.to([xa, .12, 0], [xs, .12, 0]);
          graph.draw({ x0: 0, x1: 3, y0: 0, y1: 16, xl: 't (s)', yl: 'v (m/s)', lines: [[u => P.v + P.a * u, '#5ab0ff', 'ship'], [u => P.v + aa * u, '#ffd24a', 'astronaut']], dots: [[q, S.vs, '#5ab0ff'], [q, S.va, '#ffd24a']] }); },
        read: (t, P) => [{ a: F(S.aa, 0) + ' m/s²', v: F(S.va, 1) + ' m/s', s: F(S.vs, 1) + ' m/s', g: num(S.gap, 1) + ' m' }, S.aa ? 'motion' : 'rest', S.aa ? 'The jet pack accelerates the astronaut' : P.v ? `Astronaut: steady ${P.v} m/s` : 'Astronaut stays at rest', S.aa ? `a = F/m = ${P.j} ÷ 100 = ${F(S.aa, 0)} m/s².` : 'No net force acts, so the velocity does not change. The astronaut does not slow down.'],
        labels: [va.lab('amber', 3, 8), vs.lab('cyan', 3, 8), fj.lab(undefined, 2, 10), C.label(() => Math.abs(S.gap) > .8 ? 'gap ' + F(Math.abs(S.gap), 1) + ' m' : '', () => [(xa + xs) / 2, .12, 0], undefined, 1, -22)] };
    }
  });

  const kd = 1, car = {
    nav: 'Cruising car', title: 'Engine on, yet no acceleration', env: 'village', cam: { w: 10.6, h: 4.8, target: [0, 1.35, 0], dir: [.05, .18, 1] },
    explain: 'The road pushes a car forward and air drags it back. Drag grows with the square of the speed. The car settles at the speed where the two forces are equal.',
    params: [range('F', 'Driving force', 0, 900, 100, 400, 'N'), range('v', 'Starting speed', 0, 30, 5, 10, 'm/s')],
    reads: { d: 'Air drag', n: 'Net force', v: 'Speed', s: 'Steady speed √(F ÷ k)' },
    steps: ['Start at 10 m/s with 400 N. Which force is larger at first?', 'Start at 20 m/s with 400 N. What do you notice?', 'Set the driving force to zero. Does the car stop at once?'],
    remember: ['Constant velocity means the net external force is zero, even with the engine on.', 'At rest: also zero net force. Rest and uniform motion are the same case.', 'The engine cannot push the car from inside. The external push comes from the road on the tyres.', 'If the velocity is constant, you can find an unknown force from the known ones.'],
    note: 'Car of 800 kg, drag = 1 × v² (N, with v in m/s). Rolling friction is left out. 60 s shown in 8 s.',
    auto: [[{ F: 400, v: 10 }, '400 N: it climbs to 20 m/s.'], [{ F: 400, v: 20 }, 'Forces equal from the start: constant velocity.'], [{ F: 400, v: 30 }, 'Too fast: drag wins, it slows to 20 m/s.'], [{ F: 0, v: 20 }, 'No drive: it coasts and slows gently.']],
    make(root) {
      const rd = C.road(root, 2.6, 60, 0), c = C.auto(root, 0x2f7df0, .8, 'student'), trees = C.group(root), dr = C.force(root, 0x3ee08a, () => 'road push ' + P0.F + ' N', .06), ag = C.force(root, 0xff5a4a, () => 'drag ' + F(d, 0) + ' N', .06), graph = C.graph('Speed against time'); for (let i = -6; i <= 6; i++) { add(trees, K.cyl(.05, .05, 1.1, 10), M.satin(0xf4f1ea), [i * 3, .55, -1.8]); add(trees, K.rbox(.5, .3, .04, .01), M.paint(i % 2 ? 0x3a8f5b : 0xe0a92e), [i * 3, 1.15, -1.8]); } let P0 = { F: 400, v: 10 }, key = '', o = null, d = 0, v = 0, x = 0;
      const S = P => { const q = P.F + '/' + P.v; if (q !== key) { key = q; o = C.ode(u => (P.F - kd * u * Math.abs(u)) / 800, P.v, 60); } return o; };
      return { chart: graph, dur: () => 8, draw(t, P) { P0 = P; const s = S(P), T1 = t * 7.5; v = s.v(T1); x = s.x(T1) * .06; d = kd * v * v; c.box.position.set(0, .045, 0); c.roll(x * 3); rd.slide(-x * 3); trees.position.x = -((x * 3) % 6); dr.put(1.75, .75, .9, P.F * .0026 || .001, 0); ag.put(-1.75, .95, .9, -d * .0026 || .001, 0);
          graph.draw({ x0: 0, x1: 60, y0: 0, y1: 35, nx: 6, ny: 5, xl: 't (s)', yl: 'speed (m/s)', lines: [[u => s.v(u), '#3ee0c4', 'speed'], [() => Math.sqrt(P.F / kd), '#ffd24a', 'steady', [8, 8]]], dots: [[T1, v, '#ffffff']] }); },
        read: (t, P) => { const n = P.F - d, z = Math.abs(n) < 6; return [{ d: F(d, 0) + ' N', n: (z ? '0' : num(n, 0)) + ' N', v: F(v, 1) + ' m/s', s: F(Math.sqrt(P.F / kd), 1) + ' m/s' }, z ? 'rest' : 'motion', z ? (v < .1 ? 'At rest' : 'Constant velocity') : n > 0 ? 'Speeding up' : 'Slowing down', z ? (v < .1 ? 'No force along the road at all: the car stays at rest.' : 'Two large forces act, but their sum is zero. By the first law the velocity stays constant.') : n > 0 ? 'The road pushes harder than the air drags.' : P.F ? 'Drag is larger than the push, so the car slows down.' : 'Only drag acts, and it gets weaker as the car slows.']; },
        labels: [dr.lab('cyan', 3, 10), ag.lab('amber', 3, 10)] };
    }
  };
  C.activity(car);

  C.activity({
    nav: 'Cut the string', title: 'Which way does the ball fly?', env: 'park', cam: { w: 9.6, h: 6.4, target: [0, .2, .4], dir: C.TOP },
    explain: 'A ball on a string moves in a circle on smooth ice, seen from above. The string is cut at the angle you choose. With no force left, which path will the ball take?',
    params: [range('q', 'Cut the string at', 0, 330, 30, 90, '°'), range('v', 'Speed of the ball', 2, 6, 1, 4, 'm/s'), range('r', 'Length of the string', 1, 3, .5, 2, 'm', 1)],
    reads: { f: 'Pull of string (per kg)', d: 'Direction after the cut', v: 'Speed after the cut', p: 'Path after the cut' },
    steps: ['Guess the path: straight out, curved or along the tangent.', 'Cut the string and check.', 'Change the speed. Does the shape of the path change?'],
    remember: ['Changing direction also needs a force. Here the string supplies it, towards the centre.', 'When the force ends, the body moves on in a straight line along the tangent.', 'It does not fly outward from the centre, and it does not keep curving.'],
    note: 'Marks after the cut are 0.2 s apart and equally spaced. Mud leaves a wheel in the same way.',
    auto: [[{ q: 90, v: 4, r: 2 }, 'Cut at the top: it leaves along the tangent.'], [{ q: 0, v: 4, r: 2 }, 'Cut at the right: straight up the map.'], [{ q: 210, v: 6, r: 3 }, 'Any angle, any speed: always the tangent.']],
    make(root) {
      const p = C.plane(root, { x0: -8, x1: 8, y0: -6.5, y1: 6.5, k: .51, tone: 'ice', nums: false }), b = C.puck(root, 0xd9483b, .17), st = p.line(0xffffff, .018), ring = p.dots(80, 0xcfe6f5, .025), tr = p.dots(120, 0xffd24a, .03), mk = p.dots(30, 0xffffff, .055, .12), ex = p.line(0xff8f80, .01), v = p.arrow(0xffc22e, .055), f = p.arrow(0x3ee08a, .055), pin = add(root, K.cyl(.07, .07, .3, 20), M.dark(), p.at(0, 0, .15)), sc = p.dots(1, 0xffffff, .001); let P0 = null, o = [0, 0], u = [0, 1], cut = false;
      const S = P => { const w = P.v / P.r, A = P.q * D + (P.q < 150 ? TAU : 0), t1 = A / w; const slow = Math.max(1, t1 / 3.2); let s = 0; const c = [Math.cos(P.q * D) * P.r, Math.sin(P.q * D) * P.r], d = [-Math.sin(P.q * D), Math.cos(P.q * D)]; while (Math.abs(c[0] + d[0] * s) < 7.6 && Math.abs(c[1] + d[1] * s) < 6.1) s += .05; return { w, t1, c, d, s, k: slow, t2: s / P.v }; };
      return { dur: P => { const s = S(P); return s.t1 / s.k + s.t2 / Math.min(1, s.k) + .3; }, draw(t, P) { P0 = P; const s = S(P), q = t * s.k, at = z => z < s.t1 ? [Math.cos(s.w * z) * P.r, Math.sin(s.w * z) * P.r] : [s.c[0] + s.d[0] * Math.min(s.s, P.v * (z - s.t1)), s.c[1] + s.d[1] * Math.min(s.s, P.v * (z - s.t1))], z = q < s.t1 ? q : s.t1 + (t - s.t1 / s.k); cut = z >= s.t1; o = at(z); u = cut ? s.d : [-Math.sin(s.w * z), Math.cos(s.w * z)]; p.set(b, o[0], o[1]); st.set(0, 0, cut ? s.c[0] * .55 : o[0], cut ? s.c[1] * .55 : o[1], .12); ring.put(80, i => [Math.cos(i / 80 * TAU) * P.r, Math.sin(i / 80 * TAU) * P.r]); const n = cut ? Math.max(0, z - s.t1) : 0; mk.put(cut ? Math.min(30, Math.floor(Math.min(n, s.t2) / .2 + 1e-6) + 1) : 0, i => at(s.t1 + i * .2)); tr.put(cut ? 118 : 0, i => at(s.t1 + i / 118 * Math.min(n, s.t2))); ex.set(s.c[0], s.c[1], s.c[0] * (1 + 3 / P.r), s.c[1] * (1 + 3 / P.r), .08); if (!cut) ex.visible = false; v.set(o[0], o[1], u[0] * P.v * .4, u[1] * P.v * .4, .3); f.set(o[0], o[1], -o[0] / P.r * (cut ? 0 : 1.2), -o[1] / P.r * (cut ? 0 : 1.2), .3); if (cut) f.visible = false; },
        read: (t, P) => [{ f: cut ? '0' : F(P.v * P.v / P.r, 1) + ' N/kg', d: `tangent, ${(P.q + 90) % 360}°`, v: P.v + ' m/s, unchanged', p: 'straight line' }, cut ? 'rest' : 'motion', cut ? 'No force: straight line at ' + P.v + ' m/s' : 'The string keeps turning the ball', cut ? 'Equal gaps between marks: the velocity is constant, as the first law says.' : 'The pull of the string is an external force. It changes the direction of motion.'],
        labels: [p.lab('v', () => [o[0] + u[0] * P0.v * .4, o[1] + u[1] * P0.v * .4, .3], 'amber', 3, 8), p.lab(() => cut ? '' : 'pull', () => [o[0] * (1 - .7 / P0.r), o[1] * (1 - .7 / P0.r), .3], 'cyan', 2, -24), p.lab(() => cut ? 'not this way' : '', () => { const s = S(P0); return [s.c[0] * (1 + 2.2 / P0.r), s.c[1] * (1 + 2.2 / P0.r), .1]; }, undefined, 1, 0)] };
    }
  });
  C.missions(car, [
    ['Drive at a constant 20 m/s from the first moment.', P => P.F === 400 && P.v === 20, { F: 400, v: 20 }],
    ['Drive at a constant 30 m/s from the first moment.', P => P.F === 900 && P.v === 30, { F: 900, v: 30 }],
    ['Keep the car at rest.', P => P.F === 0 && P.v === 0, { F: 0, v: 0 }],
    ['Begin at 30 m/s and settle down to 10 m/s.', P => P.F === 100 && P.v === 30, { F: 100, v: 30 }],
    ['Begin at rest and settle at 20 m/s.', P => P.F === 400 && P.v === 0, { F: 400, v: 0 }]
  ], { defs: { F: 200, v: 15 } });
})();
