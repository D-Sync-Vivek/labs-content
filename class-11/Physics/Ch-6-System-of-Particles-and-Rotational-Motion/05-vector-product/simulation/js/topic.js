/* Unit 5: Vector product */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, D, TAU } = C;
  const cz = P => { const v = P.a * P.b * Math.sin(P.q * D); return Math.abs(v) < 1e-9 ? 0 : v; }, near = (x, y) => Math.abs(x - y) < 1e-6, hand = {
    nav: 'Right-hand rule', title: 'Two vectors make a third one', env: 'studio', cam: { w: 8.6, h: 5.6, target: [0, 2.2, 0], dir: [.35, .5, 1] },
    explain: 'The vector product a × b points at right angles to both vectors. Curl the fingers of your right hand from a to b: your thumb shows the direction. Its size is the area of the parallelogram.',
    params: [range('a', 'Length of a', 1, 4, 1, 3), range('b', 'Length of b', 1, 4, 1, 4), range('q', 'Angle from a to b', 0, 345, 15, 60, '°')],
    reads: { c: 'Size |a × b|', d: 'Direction', r: 'b × a', s: 'sin θ' },
    steps: ['Turn b slowly from 0° to 180°. When is the product largest?', 'Go beyond 180°. What happens to the green arrow?', 'Swap the order in your head: what is b × a?'],
    remember: ['|a × b| = ab sin θ, the area of the parallelogram.', 'Direction: right-hand rule, perpendicular to both vectors.', 'a × b = −(b × a): the order matters.', 'Parallel vectors: a × b = 0, and so a × a = 0.'],
    note: 'Both vectors lie in the dark board. The green arrow is drawn at a smaller scale.',
    auto: [[{ a: 3, b: 4, q: 90 }, '90°: the largest value, 12.'], [{ a: 3, b: 4, q: 30 }, '30°: half of it, 6.'], [{ a: 3, b: 4, q: 180 }, 'Opposite vectors: no area, zero.'], [{ a: 3, b: 4, q: 270 }, 'Beyond 180°: the product points down.']],
    make(root) {
      const p = C.plane(root, { x0: -5, x1: 5, y0: -5, y1: 5, k: .44, c: [0, 1.95, 0], tone: 'dark', nums: false }), k = p.k, a = C.vec3(root, 0x5ab0ff, .06), b = C.vec3(root, 0xffc22e, .06), c = C.vec3(root, 0x3ee08a, .075).over(), sh = C.sheet(root, 4, 0xff7de0, .45), ar = p.arc(0xffffff, .02), cl = C.curl(root, 0x3ee08a, .34, .025); for (const x of [-2, 2]) for (const z of [-2, 2]) add(root, K.cyl(.05, .05, 1.9, 12), M.metal(), [x, .95, z]); let S = {}; const O = p.at(0, 0, .06);
      return { dur: () => 2.6, draw(t, P) { const u = K.smooth(t / 1.3), g = K.smooth((t - 1.4) / .8), q = P.q * D * u, A = p.at(P.a, 0, .06), B = p.at(P.b * Math.cos(q), P.b * Math.sin(q), .08), v = cz(P); a.to(O, A); b.to(O, B); sh.set([O, A, [A[0] + B[0] - O[0], O[1] + .01, A[2] + B[2] - O[2]], B]); ar.sweep(0, 0, .8, 0, q); S = { v, A, B, h: v * .115 * g }; c.to(O, [O[0], O[1] + S.h, O[2]]); cl.position.set(O[0], O[1] + S.h * .55, O[2]); cl.rotation.x = -Math.PI / 2; cl.go(Math.abs(S.h) > .45 ? v : 0); },
        read: (t, P) => [{ c: F(Math.abs(S.v), 2), d: S.v > 0 ? 'up' : S.v < 0 ? 'down' : 'none, it is zero', r: S.v ? `${F(Math.abs(S.v), 2)}, ${S.v > 0 ? 'down' : 'up'}` : '0', s: num(Math.sin(P.q * D), 2) }, S.v ? 'rest' : 'info', S.v ? `a × b points ${S.v > 0 ? 'up' : 'down'}, size ${F(Math.abs(S.v), 1)}` : 'Parallel vectors: zero', `${P.a} × ${P.b} × sin ${P.q}° = ${num(S.v, 2)}.`],
        labels: [C.label('a', () => S.A, 'cyan', 3, -22), C.label('b', () => S.B, 'amber', 3, 14), C.label(() => Math.abs(S.h) > .2 ? 'a × b' : '', () => [O[0], O[1] + S.h, O[2]], undefined, 3, S.h > 0 ? 12 : -24)] };
    }
  };
  C.activity(hand);

  C.activity({
    nav: 'Use components', title: 'Count the area with a sign', env: 'studio', cam: { w: 8.6, h: 6.2, target: [0, .2, .3], dir: C.TOP },
    explain: 'For vectors in the xy plane the product has only a z part: aₓbᵧ − aᵧbₓ. It is the area of the parallelogram, positive if b lies anticlockwise from a, negative if clockwise.',
    params: [range('ax', 'aₓ', -4, 4, 1, 4), range('ay', 'aᵧ', -4, 4, 1, 1), range('bx', 'bₓ', -4, 4, 1, 1), range('by', 'bᵧ', -4, 4, 1, 3)],
    reads: { z: 'z part of a × b', s: 'aₓbᵧ and aᵧbₓ', q: 'Turn from a to b', w: 'Points' },
    steps: ['Calculate aₓbᵧ − aᵧbₓ, then check it.', 'Swap a and b. What changes?', 'Find two different vectors whose product is zero.'],
    remember: ['i × j = k, j × k = i, k × i = j. The reversed order gives a minus sign.', 'a × b = (aᵧb_z − a_zbᵧ) i + (a_zbₓ − aₓb_z) j + (aₓbᵧ − aᵧbₓ) k.', 'Textbook case: (3i − 4j + 5k) × (−2i + j − 3k) = 7i − j − 5k.', 'Zero product of two non-zero vectors means they are parallel.'],
    note: 'Seen from above; the z axis points towards you. One square is one unit of area.',
    auto: [[{ ax: 4, ay: 1, bx: 1, by: 3 }, '12 − 1 = 11, towards you.'], [{ ax: 1, ay: 3, bx: 4, by: 1 }, 'Swapped: −11, away from you.'], [{ ax: 2, ay: 1, bx: 4, by: 2 }, 'Parallel: 4 − 4 = 0.']],
    make(root) {
      const p = C.plane(root, { x0: -9, x1: 9, y0: -7, y1: 7, k: .43, tone: 'dark' }), a = p.arrow(0x5ab0ff, .055), b = p.arrow(0xffc22e, .055), sp = C.sheet(root, 4, 0x3ee08a, .42), sn = C.sheet(root, 4, 0xff5a4a, .42), cl = C.curl(root, 0xffffff, .36, .025); let S = {}, u = 0;
      return { dur: () => 1.8, draw(t, P) { u = K.smooth(t / 1.2); const A = [P.ax * u, P.ay * u], B = [P.bx * u, P.by * u], z = P.ax * P.by - P.ay * P.bx; a.set(0, 0, ...A, .14); b.set(0, 0, ...B, .16); const q = [[0, 0], A, [A[0] + B[0], A[1] + B[1]], B].map(v => p.at(...v, .05)); sp.set(q); sn.set(q); sp.visible = z > 0; sn.visible = z < 0; cl.position.set(...p.at((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, .14)); cl.rotation.x = -Math.PI / 2; cl.go(Math.abs(z) > 2 ? z : 0); S = { A, B, z, q: P.ax || P.ay ? (P.bx || P.by ? Math.atan2(z, P.ax * P.bx + P.ay * P.by) / D : null) : null }; },
        read: (t, P) => [{ z: num(S.z, 0), s: `${num(P.ax * P.by, 0)} and ${num(P.ay * P.bx, 0)}`, q: S.q === null ? '–' : `${F(Math.abs(S.q), 0)}°${Math.abs(S.z) ? S.z > 0 ? ' anticlockwise' : ' clockwise' : ''}`, w: S.z > 0 ? 'towards you (+z)' : S.z < 0 ? 'away from you (−z)' : 'nowhere: zero' }, S.z ? 'rest' : 'info', `a × b = ${num(S.z, 0)} k`, `${num(P.ax, 0)} × ${num(P.by, 0)} − ${num(P.ay, 0)} × ${num(P.bx, 0)} = ${num(S.z, 0)}.`],
        labels: [p.lab('a', () => [...S.A, .14], 'cyan', 3, 12), p.lab('b', () => [...S.B, .16], 'amber', 3, 12)] };
    }
  });

  C.activity({
    nav: 'v = ω × r', title: 'The vector product inside every wheel', env: 'lab', cam: { w: 8.4, h: 5.2, target: [0, 1.75, 0], dir: [.25, .42, 1] },
    explain: 'A disc turns about a vertical axis. The vector ω lies along the axis. Take any point on the rim, draw r to it from an origin on the axis, and ω × r gives its velocity.',
    params: [range('w', 'ω (plus: anticlockwise)', -3, 3, .5, 2, 'rad/s', 1), range('r', 'Distance from the axis', .5, 2, .5, 2, 'm', 1), range('h', 'Origin below the disc', 0, 1.2, .4, 0, 'm', 1)],
    reads: { v: 'Speed |ω × r|', r: 'Length of r', q: 'Angle between ω and r', w: 'ω points' },
    steps: ['Reverse the rotation. Which two arrows flip?', 'Lower the origin. r gets longer. Does v change?', 'Test the right-hand rule: ω to r gives v.'],
    remember: ['v = ω × r for every point of a rigid body turning about an axis.', 'v = ω × (distance from the axis), because r sin θ is that distance.', 'Direction of ω: along the axis, by the right-hand rule.', 'v is always at right angles to both ω and r.'],
    note: 'The white dot marks the origin O on the axis.',
    auto: [[{ w: 2, r: 2, h: 0 }, 'ω up: v = 4 m/s.'], [{ w: -2, r: 2, h: 0 }, 'Reversed: ω down, v flips.'], [{ w: 2, r: 2, h: 1.2 }, 'Lower origin: longer r, the same v.'], [{ w: 2, r: 1, h: 0 }, 'Half the distance: half the speed.']],
    make(root) {
      const Y = 1.6, d = C.turn(root, 2.1, .12, 0x2f7df0), w = C.vec3(root, 0x3ee08a, .07).over(), r = C.vec3(root, 0x5ab0ff, .05).over(), v = C.vec3(root, 0xffc22e, .06).over(), b = C.ball(root, 0xd9302b, .1), O = C.ball(root, 0xffffff, .07), rg = C.dots(root, 100, 0xffd24a, .02), cl = C.curl(root, 0x3ee08a, .5, .028); d.position.y = Y; add(root, K.cyl(.06, .06, 1.6, 16), M.metal(), [0, .8, 0]); add(root, K.cyl(.7, .8, .08, 40), M.dark(), [0, .04, 0]); let S = {};
      return { dur: () => 5, draw(t, P) { const a = -.5 + P.w * t, y = Y + .08; d.rotation.y = P.w * t; const p = [P.r * Math.cos(a), y, -P.r * Math.sin(a)], o = [0, y - P.h, 0], k = P.w * P.r * .28, e = [p[0] - Math.sin(a) * k, y, p[2] - Math.cos(a) * k], tp = [0, o[1] + P.w * .5, 0]; b.position.set(...p); O.position.set(...o); r.to(o, p); w.to(o, tp); v.to(p, e); rg.set(100, i => [Math.cos(i / 100 * TAU) * P.r, y, Math.sin(i / 100 * TAU) * P.r]); cl.position.set(0, y + 1.75, 0); cl.rotation.x = -Math.PI / 2; cl.go(P.w); S = { p, o, e, tp }; },
        read: (t, P) => { const R = Math.hypot(P.r, P.h); return [{ v: F(Math.abs(P.w) * P.r, 2) + ' m/s', r: F(R, 2) + ' m', q: F(Math.atan2(P.r, P.h * (P.w < 0 ? -1 : 1)) / D, 0) + '°', w: P.w > 0 ? 'up' : P.w < 0 ? 'down' : 'nowhere' }, P.w ? 'rest' : 'info', P.w ? `v = ${F(Math.abs(P.w) * P.r, 2)} m/s` : 'Not turning', P.w ? `${F(Math.abs(P.w), 1)} × ${F(R, 2)} × sin θ = ${F(Math.abs(P.w), 1)} × ${F(P.r, 1)} = ${F(Math.abs(P.w) * P.r, 2)} m/s.` : 'ω = 0, so v = 0.']; },
        labels: [C.label(() => w.visible ? 'ω' : '', () => S.tp, undefined, 3, 10), C.label('r', () => [(S.p[0] + S.o[0]) / 2, (S.p[1] + S.o[1]) / 2, S.p[2] / 2], 'cyan', 2, -18), C.label(() => v.visible ? 'v' : '', () => S.e, 'amber', 3, 10), C.label('O', () => S.o, undefined, 1, -20)] };
    }
  });
  C.missions(hand, [
    ['Use a = 4 and b = 4. Make a × b point up with size 8.', P => P.a === 4 && P.b === 4 && near(cz(P), 8), { a: 4, b: 4, q: 30 }],
    ['Use a = 4 and b = 4, but get zero.', P => P.a === 4 && P.b === 4 && cz(P) === 0, { a: 4, b: 4, q: 180 }],
    ['Find the greatest product pointing down.', P => near(cz(P), -16), { a: 4, b: 4, q: 270 }],
    ['Make a rectangle with area 6, with a × b pointing up.', P => near(cz(P), 6) && P.q === 90, { a: 3, b: 2, q: 90 }],
    ['Get size 6 pointing down with a = 3 and b = 4.', P => P.a === 3 && P.b === 4 && near(cz(P), -6), { a: 3, b: 4, q: 210 }]
  ], { defs: { a: 2, b: 3, q: 45 } });
})();
