/* Unit 1: Scalars and vectors */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, TAU, D, num, sgn } = C;
  const find = {
    nav: 'Find the box', title: 'A number is not enough', env: 'park', cam: { w: 9.2, h: 6.6, target: [0, .2, .4], dir: C.TOP },
    explain: 'A box is hidden d metres from you. If you are told only the distance, it can be anywhere on a circle. Add the direction and there is just one place left.',
    params: [choice('k', 'What you are told', [[0, 'Distance only'], [1, 'Distance and direction']], 1), range('d', 'Distance d', 1, 5, 1, 4, 'm'), range('q', 'Direction of the box (from east)', 0, 345, 15, 60, '°')],
    reads: { d: 'Distance (scalar)', v: 'Displacement (vector)', x: 'East part, north part', n: 'Possible places' },
    steps: ['Run with the distance only. The walker has to guess east.', 'Now give the direction too.', 'Name one scalar and one vector in this scene.'],
    remember: ['Scalar: magnitude only. Mass, time, distance, speed, temperature, energy.', 'Vector: magnitude and direction, and it adds by the triangle law. Displacement, velocity, acceleration, force.', 'A vector is drawn as an arrow. Its length is the magnitude |A|.'],
    note: 'Angles are measured anticlockwise from east.',
    auto: [[{ k: 0, d: 4, q: 60 }, 'Distance only: the guess fails.'], [{ k: 1, d: 4, q: 60 }, 'Distance and direction: found.'], [{ k: 1, d: 5, q: 210 }, '5 m at 210°: south-west side.']],
    make(root) {
      const p = C.plane(root, { x0: -6, x1: 6, y0: -5.5, y1: 5.5, k: .62, tone: 'turf' }), man = p.walker('student', .75), a = p.arrow(0xffc22e, .07), ring = p.dots(72, 0xffffff, .045), arc = p.arc(0x3ee0c4), box = C.crate(root, .34), qs = Array.from({ length: 12 }, () => C.flag(root, 0x9db0ce, .6)); add(root, K.cyl(.16, .16, .03, 24), M.paint(0xd9483b), p.at(0, 0, .02)); let P0 = { k: 1, d: 4, q: 60 }, pos = [0, 0];
      return { dur: P => P.d / 1.6 + .6, draw(t, P) { P0 = P; const g = P.k ? P.q * D : 0, s = Math.min(P.d, t * 1.6); pos = [Math.cos(g) * s, Math.sin(g) * s]; man.go(pos[0], pos[1], g); a.set(0, 0, pos[0], pos[1], .1); ring.put(P.k ? 0 : 72, i => [Math.cos(i / 72 * TAU) * P.d, Math.sin(i / 72 * TAU) * P.d]); arc.sweep(0, 0, .8, 0, P.k ? g : 0); const end = s >= P.d - 1e-6, ok = P.k || P.q === 0; qs.forEach((f, i) => { f.visible = !P.k; const b = i / 12 * TAU; p.set(f, Math.cos(b) * P.d, Math.sin(b) * P.d); }); box.visible = P.k || end; p.set(box, Math.cos(P.q * D) * (P.d + (ok ? .35 : 0)), Math.sin(P.q * D) * (P.d + (ok ? .35 : 0))); },
        read: (t, P, done) => { const x = P.d * Math.cos(P.q * D), y = P.d * Math.sin(P.q * D), ok = P.k || P.q === 0; return [{ d: F(P.d, 0) + ' m', v: P.k ? `${F(P.d, 0)} m at ${F(P.q, 0)}°` : 'unknown', x: P.k ? `${num(x)} m, ${num(y)} m` : 'unknown', n: P.k ? '1' : 'a whole circle' }, done ? (ok ? 'rest' : 'motion') : 'info', done ? (ok ? 'Box found' : 'Not here') : 'Walking', P.k ? 'Magnitude and direction together fix one point.' : done && ok ? 'Lucky guess! The box happened to be due east.' : 'Every flag is the right distance away. A scalar cannot choose between them.']; },
        labels: [p.lab(() => F(Math.hypot(...pos), 1) + ' m', () => [pos[0] / 2, pos[1] / 2, .12], 'amber', 3), p.lab(() => P0.k && P0.q > 14 ? P0.q + '°' : '', () => [Math.cos(P0.q * D / 2) * 1.2, Math.sin(P0.q * D / 2) * 1.2, .1], 'cyan', 2, 0), p.lab(() => 'east', () => [5.6, .35, .1], undefined, 1, 0), p.lab(() => 'north', () => [.1, 5.2, .1], undefined, 1, 0)] };
    }
  };
  C.activity(find);

  const RT = [['Straight', (x, y) => [[-4, -3], [x, y]]], ['Two streets', (x, y) => [[-4, -3], [x, -3], [x, y]]], ['Steps', (x, y) => { const q = [[-4, -3]]; for (let i = 1; i <= 4; i++) q.push([-4 + (x + 4) * i / 4, -3 + (y + 3) * (i - 1) / 4], [-4 + (x + 4) * i / 4, -3 + (y + 3) * i / 4]); return q; }], ['Long detour', (x, y) => [[-4, -3], [-4, 4], [5, 4], [5, y], [x, y]]], ['There and back', (x, y) => [[-4, -3], [x, y], [-4, -3]]]];
  C.activity({
    nav: 'Path or displacement', title: 'Many routes, one displacement', env: 'city', cam: { w: 9.4, h: 6.4, target: [0, .2, .4], dir: C.TOP },
    explain: 'A courier walks from P to Q along different routes. The gold dots show the path. The blue arrow is the displacement so far: straight from P to the courier.',
    params: [choice('r', 'Route', RT.map((q, i) => [i, q[0]]), 1), range('x', 'East position of Q', 0, 4, 1, 3, 'm'), range('y', 'North position of Q', 0, 3, 1, 1, 'm')],
    reads: { s: 'Path length (scalar)', d: '|Displacement|', v: 'Displacement vector', r: 'Path ÷ |displacement|' },
    steps: ['Walk all routes to the same Q.', 'Which number changes? Which arrow stays the same?', 'Try "There and back". What is the displacement?'],
    remember: ['Position vector r: arrow from the origin to the object.', 'Displacement Δr = r₂ − r₁. It depends only on the two end points.', '|Displacement| ≤ path length. Equal only for a straight path without turning back.', 'A displacement of zero is the null vector: magnitude 0, no particular direction.'],
    note: 'P is fixed at (−4, −3).',
    auto: [[{ r: 1, x: 3, y: 1 }, 'Two streets: 11 m walked, 8.1 m displaced.'], [{ r: 0, x: 3, y: 1 }, 'Straight: both are equal.'], [{ r: 3, x: 3, y: 1 }, 'Long detour, same displacement.'], [{ r: 4, x: 3, y: 1 }, 'Back at P: displacement zero.']],
    make(root) {
      const p = C.plane(root, { x0: -6, x1: 6, y0: -5, y1: 5, k: .64, tone: 'town' }), man = p.walker('observer', .72), a = p.arrow(0x5ab0ff, .07), tr = p.dots(260, 0xffd24a, .045), r1 = p.arrow(0xffffff, .03), r2 = p.arrow(0xffffff, .03), fp = C.flag(root, 0x3a8f5b, 1), fq = C.flag(root, 0xd9483b, 1), rnd = K.rng(5); for (const [x, y] of [[-5, 1], [-2.5, 2.7], [.8, 4.6], [-1, -4.4], [3.2, -4.4], [5.6, 2]]) add(root, K.rbox(.55, .4 + rnd() * .6, .5, .03), M.matte([0xb0705a, 0x8a94a8, 0xc2a878][(rnd() * 3) | 0]), p.at(x, y, .25)); p.set(fp, -4, -3); const chart = C.barsD('Path length and size of displacement (m)', 1); let u = 0, pos = [-4, -3, 0], pl = C.poly([[0, 0], [1, 1]]), P0 = { r: 1, x: 3, y: 1 };
      return { chart, dur: P => { const L = C.poly(RT[P.r][1](P.x, P.y)).L; return L / Math.max(1.8, L / 7) + .3; }, draw(t, P) { P0 = P; pl = C.poly(RT[P.r][1](P.x, P.y)); u = Math.min(pl.L, t * Math.max(1.8, pl.L / 7)); pos = pl.at(u); man.go(pos[0], pos[1], pos[2]); p.set(fq, P.x, P.y); a.set(-4, -3, pos[0] + 4, pos[1] + 3, .16); tr.put(Math.floor(u / .12), i => pl.at(i * .12)); r1.set(0, 0, -4, -3, .1); r2.set(0, 0, pos[0], pos[1], .1); chart.draw([['path length', u, '#ffd24a', true], ['|displacement|', Math.hypot(pos[0] + 4, pos[1] + 3), '#5ab0ff', true]], 26); },
        read: (t, P, done) => { const dx = pos[0] + 4, dy = pos[1] + 3, m = Math.hypot(dx, dy); return [{ s: F(u, 1) + ' m', d: F(m, 1) + ' m', v: C.ij(dx, dy) + ' m', r: m > .05 ? F(u / m, 2) : '–' }, done ? 'rest' : 'info', done ? (m < .05 ? 'Null vector: displacement 0' : `Walked ${F(u, 1)} m, displaced ${F(m, 1)} m`) : 'On the way', P.r === 0 ? 'A straight path is the shortest: path length equals |displacement|.' : 'The route changes the path length. The displacement depends only on the ends.']; },
        labels: [p.lab('P', () => [-4, -3, 1], undefined, 2, 4), p.lab('Q', () => [P0.x, P0.y, 1], undefined, 2, 4), p.lab(() => 'Δr ' + F(Math.hypot(pos[0] + 4, pos[1] + 3), 1) + ' m', () => [(pos[0] - 4) / 2, (pos[1] - 3) / 2, .2], 'cyan', 3), p.lab('O', () => [0, 0, .1], undefined, 1, -22)] };
    }
  });

  const TL = [['Close', -1, -3], ['Far away', 3, 1], ['Below', -4, -3.5]], AL = 4, AQ = 30;
  C.activity({
    nav: 'Equal vectors', title: 'When are two arrows equal?', env: 'park', cam: { w: 9.4, h: 6.6, target: [0, .2, .4], dir: C.TOP },
    explain: 'Two model planes fly with velocities A and B. Then arrow B is slid across, without turning it, until its tail sits on the tail of A. Equal vectors cover each other.',
    params: [range('l', 'Magnitude of B', 1, 5, 1, 4, 'm/s'), range('q', 'Direction of B', 0, 330, 30, 30, '°'), choice('p', 'Where B starts', TL.map((q, i) => [i, q[0]]), 1)],
    reads: { a: 'Vector A', b: 'Vector B', m: 'Same magnitude?', d: 'Same direction?' },
    steps: ['Keep B equal to A and change where it starts. Still equal?', 'Change only the direction. Are the speeds still equal?', 'Make B exactly opposite to A.'],
    remember: ['A = B only if both magnitude and direction are the same.', 'Moving a vector parallel to itself does not change it.', 'Equal speeds do not mean equal velocities.', '−A has the same magnitude as A and the opposite direction.'],
    note: 'A is fixed: 4 m/s at 30°. The planes fly at a constant height.',
    auto: [[{ l: 4, q: 30, p: 1 }, 'Same size and direction: equal, wherever it starts.'], [{ l: 4, q: 120, p: 1 }, 'Same speed, different velocity.'], [{ l: 2, q: 30, p: 0 }, 'Same direction, half the size.'], [{ l: 4, q: 210, p: 1 }, 'Opposite: B = −A.']],
    make(root) {
      const p = C.plane(root, { x0: -8, x1: 8, y0: -6.5, y1: 6.5, k: .51, tone: 'turf' }), ja = C.jet(root, 0xd9483b, .9), jb = C.jet(root, 0x2f7df0, .9), a = p.arrow(0xff7d6e, .075), b = p.arrow(0x5ab0ff, .06), gh = p.arrow(0x5ab0ff, .03), tie = p.line(0xffffff, .012), A0 = [-2, -1]; let P0 = { l: 4, q: 30, p: 1 }, tb = [0, 0], fl = 0;
      return { dur: () => 4.4, draw(t, P) { P0 = P; const ax = AL * Math.cos(AQ * D), ay = AL * Math.sin(AQ * D), bx = P.l * Math.cos(P.q * D), by = P.l * Math.sin(P.q * D), [, x, y] = TL[P.p]; fl = Math.min(1, t / 2); const s = K.smooth((t - 2.3) / 1.6); p.set(ja, A0[0] + ax * fl, A0[1] + ay * fl, AQ * D, .7); p.set(jb, x + bx * fl, y + by * fl, P.q * D, .7); a.set(A0[0], A0[1], ax, ay, .14); tb = [K.lerp(x, A0[0], s), K.lerp(y, A0[1], s)]; b.set(tb[0], tb[1], bx, by, .2); gh.set(x, y, bx, by, .08); if (s <= 0) gh.visible = false; tie.set(A0[0] + ax * fl, A0[1] + ay * fl, x + bx * fl, y + by * fl, .7); },
        read: (t, P, done) => { const m = P.l === AL, d = P.q === AQ; return [{ a: '4 m/s at 30°', b: `${P.l} m/s at ${P.q}°`, m: m ? 'yes' : 'no', d: d ? 'yes' : P.q === AQ + 180 ? 'opposite' : 'no' }, done ? (m && d ? 'rest' : 'motion') : 'info', done ? (m && d ? 'A = B' : m && P.q === AQ + 180 ? 'B = −A' : 'A ≠ B') : t < 2.3 ? 'Flying' : 'Sliding B onto A', m && d ? 'The planes keep the same distance and direction from each other. The starting point does not matter.' : m ? 'Equal speeds, but the directions differ. The velocities are not equal.' : d ? 'Same direction, but the magnitudes differ.' : 'Magnitude and direction both differ.']; },
        labels: [p.lab('A', () => [A0[0] + 1.6, A0[1] + 1.1, .2], 'amber', 3, 10), p.lab('B', () => [tb[0] + P0.l * Math.cos(P0.q * D) / 2, tb[1] + P0.l * Math.sin(P0.q * D) / 2, .2], 'cyan', 3, -26)] };
    }
  });
  C.missions(find, [
    ['The box lies 5 m due north. Go there.', P => P.k && P.d === 5 && P.q === 90, { k: 1, d: 5, q: 90 }],
    ['Reach the point 3 m west of the start.', P => P.k && P.d === 3 && P.q === 180, { k: 1, d: 3, q: 180 }],
    ['Reach a point exactly as far east as north, 4 m from the start.', P => P.k && P.d === 4 && P.q === 45, { k: 1, d: 4, q: 45 }],
    ['Reach the point 2 m east and 3.46 m north.', P => P.k && P.d === 4 && P.q === 60, { k: 1, d: 4, q: 60 }],
    ['Walk 2 m in the direction opposite to 75°.', P => P.k && P.d === 2 && P.q === 255, { k: 1, d: 2, q: 255 }]
  ], { defs: { k: 0, d: 1, q: 30 } });
})();
