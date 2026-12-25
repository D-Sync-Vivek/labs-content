/* Unit 1: Kepler's laws */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, TAU } = C, PI = Math.PI;
  C.activity({
    nav: 'Law of orbits', title: 'Every planet runs on an ellipse', env: 'space', cam: C.SKY,
    explain: 'A planet moves on an ellipse. The Sun is not in the middle but at one focus. The two blue lines go from the planet to the two foci. Watch their lengths.',
    params: [range('a', 'Semi-major axis a', 2, 4, .5, 3, 'AU', 1), range('e', 'Eccentricity e', 0, .8, .1, .5, '', 1)],
    reads: { p: 'Nearest: perihelion', q: 'Farthest: aphelion', s: 'Sum of the two blue lines', b: 'Semi-minor axis b' },
    steps: ['Set e = 0. What curve do you get?', 'Raise e. Where does the Sun move?', 'Add the two blue lines at several places.'],
    remember: ['Law of orbits: planets move in ellipses with the Sun at one focus.', 'Sum of the distances to the foci = 2a, always.', 'Perihelion a(1 − e), aphelion a(1 + e).', 'Real planets: e is small. Earth 0.017, Mercury 0.21.'],
    note: '1 AU is the distance from the Earth to the Sun, 150 million km. Sun and planet are drawn far too large.',
    auto: [[{ a: 3, e: .5 }, 'The blue lines always add up to 6 AU.'], [{ a: 3, e: 0 }, 'e = 0: a circle with the Sun in the middle.'], [{ a: 3, e: .8 }, 'e = 0.8: long and narrow, like the path of a comet.']],
    make(root) {
      const k = .67, sun = C.globe(root, .24, 'sun'), pl = C.globe(root, .14, 'blue'), f2 = C.glow(root, 0x9db0ce, .05), l1 = C.stick(root, 0x5ab0ff, .018), l2 = C.stick(root, 0x5ab0ff, .018), pa = C.dots(root, 260, 0x5b6f92, .013), tr = C.dots(root, 260, 0xffd24a, .02), ax = C.stick(root, 0x3a4a68, .01); let S = {};
      return { dur: () => 8, draw(t, P) { const a = P.a * k, c = a * P.e, b = a * Math.sqrt(1 - P.e * P.e), at = q => { const E = C.kep(P.e, q * TAU); return [-Math.cos(E) * a, -Math.sin(E) * b, 0]; }, p = at(t / 8); sun.position.set(-c, 0, 0); f2.position.set(c, 0, 0); f2.visible = P.e > 0; pl.position.set(...p); l1.to([-c, 0, 0], p); l2.to([c, 0, 0], p); ax.to([-a, 0, -.02], [a, 0, -.02]); pa.set(260, i => [Math.cos(i / 260 * TAU) * a, Math.sin(i / 260 * TAU) * b, 0]); tr.set(Math.floor(t / 8 * 258) + 1, i => at(i / 258)); const r1 = Math.hypot(p[0] + c, p[1]) / k; S = { p, c, a, r1, r2: 2 * P.a - r1, b: b / k }; },
        read: (t, P) => [{ p: F(P.a * (1 - P.e), 2) + ' AU', q: F(P.a * (1 + P.e), 2) + ' AU', s: `${F(S.r1, 2)} + ${F(S.r2, 2)} = ${F(2 * P.a, 1)} AU`, b: F(S.b, 2) + ' AU' }, 'rest', P.e ? 'An ellipse with the Sun at one focus' : 'A circle', `The Sun is ${F(P.a * P.e, 2)} AU away from the centre of the curve.`],
        labels: [C.label('Sun', () => [-S.c, 0, 0], 'amber', 3, -26), C.label(() => S.c ? 'empty focus' : '', () => [S.c, 0, 0], undefined, 1, -20), C.label('planet', () => S.p, 'cyan', 3, 14)] };
    }
  });

  C.activity({
    nav: 'Law of areas', title: 'Fast near the Sun, slow far away', env: 'space', cam: C.SKY,
    explain: 'The line from the Sun to the planet sweeps over an area. Every coloured slice takes the same time. Near the Sun the slices are short and wide, far away long and thin. Compare their areas.',
    params: [range('e', 'Eccentricity e', 0, .8, .1, .6, '', 1), choice('n', 'Slices in one orbit', [[6, '6'], [8, '8'], [12, '12']], 8)],
    reads: { v: 'Speed now', r: 'Distance now', a: 'Area of every slice', q: 'Fastest ÷ slowest speed' },
    steps: ['Compare the outer edges of the first slice and the middle one.', 'Multiply distance and speed at the nearest and farthest points.', 'Make the orbit a circle. What happens to the speed?'],
    remember: ['Law of areas: the line from the Sun sweeps equal areas in equal times.', 'Reason: gravity points to the Sun, so it has no torque and L stays constant.', 'ΔA/Δt = L/2m.', 'At the two ends r × v is equal: v(near)/v(far) = r(far)/r(near).'],
    note: 'Orbit with a = 2 AU round the Sun. The period is 2.83 years. The yellow arrow is the velocity.',
    auto: [[{ e: .6, n: 8 }, 'Eight slices, eight equal areas.'], [{ e: .8, n: 8 }, 'e = 0.8: nine times as fast near the Sun.'], [{ e: 0, n: 8 }, 'Circle: steady speed.']],
    make(root) {
      const k = 1.32, N = 16, sun = C.globe(root, .2, 'sun'), pl = C.globe(root, .13, 'blue'), sl = Array.from({ length: 12 }, (_, i) => C.fan(root, N, [0x3ee0c4, 0x5ab0ff][i % 2], .5)), pa = C.dots(root, 260, 0x5b6f92, .013), v = C.vec3(root, 0xffc22e, .045), li = C.stick(root, 0xffffff, .012); let S = {};
      return { dur: () => 9, draw(t, P) { const a = 2 * k, b = a * Math.sqrt(1 - P.e * P.e), c = a * P.e, at = q => { const E = C.kep(P.e, q * TAU); return [-Math.cos(E) * a, -Math.sin(E) * b, 0]; }, u = t / 9, p = at(u), d = at(u + 1e-4), r = Math.hypot(p[0] + c, p[1]) / k, V = 29.8 * Math.sqrt(Math.max(0, 2 / r - 1 / 2)), L = Math.hypot(d[0] - p[0], d[1] - p[1]); sun.position.set(-c, 0, 0); pl.position.set(...p); li.to([-c, 0, .01], p); v.to([p[0], p[1], .1], [p[0] + (d[0] - p[0]) / L * V * .025, p[1] + (d[1] - p[1]) / L * V * .025, .1]); pa.set(260, i => [Math.cos(i / 260 * TAU) * a, Math.sin(i / 260 * TAU) * b, 0]); sl.forEach((s, i) => { const x = i / P.n, y = Math.min(u, (i + 1) / P.n); s.visible = i < P.n && y > x + 1e-4; if (s.visible) s.put(j => j ? at(x + (y - x) * (j - 1) / (N - 2)) : [-c, 0, 0]); }); S = { p, r, V, c, A: PI * 4 * Math.sqrt(1 - P.e * P.e) / P.n, q: (1 + P.e) / (1 - P.e) }; },
        read: (t, P) => [{ v: F(S.V, 1) + ' km/s', r: F(S.r, 2) + ' AU', a: F(S.A, 2) + ' AU²', q: F(S.q, 2) }, 'rest', `Each slice: ${F(S.A, 2)} AU² in ${F(2.828 / P.n, 2)} years`, P.e ? `r(far) ÷ r(near) = ${F(2 * (1 + P.e), 1)} ÷ ${F(2 * (1 - P.e), 1)} = ${F(S.q, 2)}: the same as the ratio of the speeds.` : 'In a circle the distance and the speed do not change.'],
        labels: [C.label(() => F(S.V, 0) + ' km/s', () => S.p, 'amber', 3, 22), C.label('Sun', () => [-S.c, 0, 0], undefined, 2, -24)] };
    }
  });

  const TT = P => Math.sqrt(P.a ** 3 / P.m), per = {
    nav: 'Law of periods', title: 'The farther, the longer the year', env: 'space', cam: C.SKY,
    explain: 'Two planets circle the same star. The blue one stays at 1 AU. You choose the distance of the red one and the mass of the star. How long is the red planet\'s year?',
    params: [range('a', 'Distance of the red planet', .5, 4, .25, 2, 'AU', 2), range('m', 'Mass of the star', 1, 8, 1, 1, 'Suns')],
    reads: { t: 'Year of the red planet', b: 'Year of the blue planet', k: 'T² ÷ a³', v: 'Speed of the red planet' },
    steps: ['Set 4 AU and one Sun. Read T, then compare T² with a³.', 'Move the red planet to 1 AU. What do you expect?', 'Change the mass of the star. Which reading tells you its mass?'],
    remember: ['Law of periods: T² is proportional to a³.', 'T² = (4π²/GM) a³. The mass of the planet does not matter.', 'In years, AU and Sun masses: T² = a³/M.', 'With T and a of a moon or planet you can weigh the central body.'],
    note: 'Circular orbits; planets and star are drawn too large. The clip lasts one year of the red planet.',
    auto: [[{ a: 4, m: 1 }, '4 AU: T² = 64, so T = 8 years.'], [{ a: 1, m: 1 }, '1 AU: both need one year.'], [{ a: 4, m: 4 }, 'Star of 4 Suns: 4 years instead of 8.']],
    make(root) {
      const k = .7, sun = C.globe(root, .3, 'sun'), A = C.globe(root, .13, 'red'), B = C.globe(root, .12, 'blue'), ra = C.ring(root, 0xa85a4c), rb = C.ring(root, 0x4a78b5), ta = C.dots(root, 200, 0xff9a8f, .022), graph = C.graph('T² against a³'); let S = {};
      return { chart: graph, dur: () => 8, draw(t, P) { const Tr = TT(P), Tb = 1 / Math.sqrt(P.m), y = t / 8 * Tr, qa = y / Tr * TAU, qb = y / Tb * TAU + .5, p = (r, q) => [Math.cos(q) * r * k, Math.sin(q) * r * k, 0]; sun.size(.2 + .06 * Math.cbrt(P.m)); A.position.set(...p(P.a, qa)); B.position.set(...p(1, qb)); ra.go(P.a * k); rb.go(k); ta.set(Math.floor(t / 8 * 198) + 1, i => p(P.a, i / 198 * TAU)); S = { Tr, Tb, a: p(P.a, qa), b: p(1, qb), y }; const Y = 64 / P.m; graph.draw({ x0: 0, x1: 64, y0: 0, y1: Y, nx: 4, ny: 4, yd: Y < 16 ? 1 : 0, xl: 'a³ (AU³)', yl: 'T² (years²)', lines: [[x => x / P.m, '#3ee0c4', P.m + (P.m > 1 ? ' Suns' : ' Sun')]], dots: [[P.a ** 3, Tr * Tr, '#ff7d6e']] }); },
        read: (t, P) => [{ t: F(S.Tr, 2) + ' years', b: F(S.Tb, 2) + ' years', k: F(1 / P.m, 3), v: F(29.8 * Math.sqrt(P.m / P.a), 1) + ' km/s' }, 'rest', `Its year lasts ${F(S.Tr, 2)} Earth years`, `T² = a³ ÷ M = ${F(P.a ** 3, 2)} ÷ ${P.m} = ${F(S.Tr ** 2, 2)}. Blue has done ${F(S.y / S.Tb, 1)} rounds so far.`],
        labels: [C.label('red', () => S.a, 'amber', 3, 14), C.label('blue', () => S.b, 'cyan', 3, 14)] };
    }
  };
  C.activity(per);
  const near = (x, y) => Math.abs(x - y) < 1e-6;
  C.missions(per, [
    ['Give the red planet a year of exactly 8 Earth years.', P => near(TT(P), 8), { a: 4, m: 1 }],
    ['At 4 AU, make the year exactly 4 Earth years long.', P => P.a === 4 && near(TT(P), 4), { a: 4, m: 4 }],
    ['At 2 AU, make the year exactly 1 Earth year long.', P => P.a === 2 && near(TT(P), 1), { a: 2, m: 8 }],
    ['Make the year exactly a quarter of an Earth year.', P => near(TT(P), .25), { a: .5, m: 2 }],
    ['Find the shortest year of all.', P => P.a === .5 && P.m === 8, { a: .5, m: 8 }]
  ], { defs: { a: 1.5, m: 2 } });
})();
