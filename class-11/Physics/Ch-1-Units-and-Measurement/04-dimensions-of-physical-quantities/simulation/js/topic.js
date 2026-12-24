/* Unit 4: Dimensions of physical quantities */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, TAU } = C;
  const Q = [['Area', 'length × length', 'LL', '', [0, 2, 0], 'm²'], ['Density', 'mass ÷ volume', 'M', 'LLL', [1, -3, 0], 'kg m⁻³'], ['Velocity', 'length ÷ time', 'L', 'T', [0, 1, -1], 'm s⁻¹'], ['Acceleration', 'velocity ÷ time', 'L', 'TT', [0, 1, -2], 'm s⁻²'], ['Force', 'mass × acceleration', 'ML', 'TT', [1, 1, -2], 'kg m s⁻² = N'], ['Energy', 'force × distance', 'MLL', 'TT', [1, 2, -2], 'kg m² s⁻² = J'], ['Power', 'energy ÷ time', 'MLL', 'TTT', [1, 2, -3], 'kg m² s⁻³ = W']].map(q => ({ name: q[0], eq: q[1], num: q[2], den: q[3], d: q[4], si: q[5] }));
  C.activity({
    nav: 'Build it', title: 'Build a quantity from M, L and T', env: 'studio', cam: { w: 7.6, h: 4.5, target: [0, 1.85, 0], dir: [0, .2, 1] },
    explain: 'Every quantity in mechanics is made from mass, length and time. Blocks above the bar multiply; blocks below divide.',
    params: [choice('q', 'Quantity', Q.map((q, i) => [i, q.name]), 4)],
    reads: { f: 'Dimensional formula', e: 'Made from', x: 'Powers of M, L, T', s: 'SI unit' },
    steps: ['Build velocity, then acceleration. What was added?', 'Add one M to get force.', 'Go on to energy and power.'],
    remember: ['The dimensions of a quantity are the powers to which the base quantities are raised.', 'Square brackets mean "the dimensions of": [v] = [L T⁻¹].', 'The seven base dimensions are [M], [L], [T], [A], [K], [mol] and [cd].', 'Dimensions tell the kind of quantity, not its size.'],
    note: 'Red M = mass, blue L = length, gold T = time.',
    auto: [[{ q: 2 }, 'Velocity: one L over one T.'], [{ q: 3 }, 'Acceleration: divide by T again.'], [{ q: 4 }, 'Force: multiply by mass.'], [{ q: 5 }, 'Energy: multiply by a length.']],
    make(root) {
      C.bins(root); const f = C.fraction(root, 1.75), board = C.board(root, 5.2, .95, { legs: 2.4 }); board.position.set(0, 3.4, -1);
      return { dur: P => f.dur(Q[P.q]), draw(t, P) { const q = Q[P.q], p = f(q, t), n = p.t1 - .7; board.set([[q.name + ' = ' + q.eq, .3, '#ffd57a'], [t > n ? '[' + q.name.toLowerCase() + '] = ' + C.dim(q.d) : 'collecting blocks…', .34, '#7ff0c8']]); },
        read: (t, P, done) => { const q = Q[P.q]; return [{ f: done ? C.dim(q.d) : '…', e: q.eq, x: F(q.d[0], 0) + ', ' + F(q.d[1], 0) + ', ' + F(q.d[2], 0), s: q.si }, done ? 'rest' : 'info', done ? C.dim(q.d) : 'Building ' + q.name.toLowerCase(), 'A power is positive above the bar and negative below it.']; }, labels: [] };
    }
  });

  const W = ['Length', 'Area', 'Volume'];
  C.activity({
    nav: 'Scale it', title: 'What a power means', env: 'workshop', cam: { w: 5, h: 3, target: [.1, .85, 0], dir: [.25, .42, 1] },
    explain: 'Make every length k times longer. A quantity with dimensions Lⁿ grows by kⁿ. Count the unit cubes.',
    params: [choice('w', 'Quantity', W.map((w, i) => [i, w]), 2), range('k', 'Lengths multiplied by k', 1, 4, 1, 3, '×', 0)],
    reads: { n: 'Unit cubes needed', f: 'Growth', d: 'Dimensions', u: 'Example with units' },
    steps: ['Double all lengths. What happens to the volume?', 'Compare the three curves on the graph.', 'A model car is 1/10 size, same metal. What fraction is its mass?'],
    remember: ['[length] = [L], [area] = [L²], [volume] = [L³].', 'If lengths grow k times, area grows k² and volume k³.', '1 m = 100 cm, so 1 m² = 10⁴ cm² and 1 m³ = 10⁶ cm³.'],
    note: 'The gold cube is the original.',
    auto: [[{ w: 0, k: 3 }, 'Length: 3 times.'], [{ w: 1, k: 3 }, 'Area: 3² = 9 times.'], [{ w: 2, k: 3 }, 'Volume: 3³ = 27 times.'], [{ w: 2, k: 4 }, '4³ = 64 cubes.']],
    make(root) {
      const s = .5, tile = K.rbox(s * .97, s * .97, s * .97, .035), one = add(root, tile, M.paint(0xf2c230), [-1.75, s / 2, 0]), cs = [0x2f7df0, 0x3a8f5b, 0xd9483b], cubes = Array.from({ length: 64 }, (_, i) => { const m = add(root, tile, M.paint(cs[0])); return m; }), graph = C.graph('Growth when lengths are multiplied by k'), span = C.span(root); let P0 = { w: 2, k: 3 };
      const cells = P => { const o = []; const k = P.k; for (let y = 0; y < (P.w > 1 ? k : 1); y++) for (let z = 0; z < (P.w > 0 ? k : 1); z++) for (let x = 0; x < k; x++) o.push([x, y, z]); return o; };
      return { chart: graph, dur: () => 3,
        draw(t, P) { P0 = P; const c = cells(P), x0 = -.8; cubes.forEach((m, i) => { const u = i < c.length ? K.smooth((t - .2 - i / c.length * 1.8) / .45) : 0; m.visible = u > 0; if (!m.visible) return; const [x, y, z] = c[i]; m.material = M.paint([0x2f7df0, 0x3a8f5b, 0xd9483b][(x + y + z) % 3]); m.position.set(x0 + (x + .5) * s, (y + .5) * s + (1 - u) * 1.2, (P.w ? (P.k / 2 - z - .5) : 0) * s); m.scale.setScalar(Math.max(.01, u)); });
          const zf = (P.w ? P.k / 2 : .5) * s + .12; span(x0, .04, x0 + P.k * s, .04, zf); graph.draw({ x0: 1, x1: 5, y0: 0, y1: 64, xl: 'k', yl: 'times bigger', lines: [[x => x, '#5aa8ff', 'k'], [x => x * x, '#3ee0c4', 'k²'], [x => x ** 3, '#ff7d6e', 'k³']], dots: [[P.k, P.k ** (P.w + 1), '#ffc857']] }); },
        read: (t, P, done) => { const n = P.w + 1, v = P.k ** n; return [{ n: v + '', f: P.k + C.sup(n) + ' = ' + v + '×', d: C.dim([0, n, 0]), u: ['1 m = 100 cm', '1 m² = 10⁴ cm²', '1 m³ = 10⁶ cm³'][P.w] }, done ? 'rest' : 'info', W[P.w] + ' grows ' + v + ' times', 'The power of L tells you how many times the factor k is multiplied by itself.']; },
        labels: [C.label(() => 'original', () => [-1.75, .55, 0], 'amber', 1), C.label(() => P0.k + ' × longer', () => [-.8 + P0.k * .25, .04, (P0.w ? P0.k / 2 : .5) * .5 + .12], 'cyan', 2, -30)] };
    }
  });

  const MAP = { '0,0,0': ['Angle, strain, pure number', 'no unit, or rad'], '0,1,0': ['Length, displacement', 'm'], '0,2,0': ['Area', 'm²'], '0,3,0': ['Volume', 'm³'], '1,0,0': ['Mass', 'kg'], '0,0,-1': ['Frequency, angular velocity', 'Hz, rad s⁻¹'], '0,1,-1': ['Velocity, speed', 'm s⁻¹'], '0,1,-2': ['Acceleration, g', 'm s⁻²'], '0,2,-2': ['Gravitational potential, latent heat', 'J kg⁻¹'], '1,1,-1': ['Momentum, impulse', 'kg m s⁻¹'], '1,1,-2': ['Force, weight, tension', 'N'], '1,2,-2': ['Work, energy, torque', 'J, N m'], '1,2,-3': ['Power', 'W'], '1,-1,-2': ['Pressure, stress, Young\'s modulus', 'Pa'], '1,-3,0': ['Density', 'kg m⁻³'], '1,0,-2': ['Surface tension, spring constant', 'N m⁻¹'], '1,2,-1': ['Angular momentum, Planck constant', 'J s'], '1,-1,-1': ['Viscosity', 'Pa s'], '1,2,0': ['Moment of inertia', 'kg m²'], '-1,3,-2': ['Gravitational constant G', 'N m² kg⁻²'], '0,2,-1': ['Kinematic viscosity, areal velocity', 'm² s⁻¹'] };
  const space = {
    nav: 'Find it', title: 'A map of quantities', env: 'lab', cam: { w: 7.9, h: 5.7, target: [.1, 1.95, 0], dir: [.36, .46, 1] },
    explain: 'Each point on this map is a set of powers (M, L, T). Set the powers and see which quantity lives there.',
    params: [range('a', 'Power of M', -1, 1, 1, 1, '', 0), range('b', 'Power of L', -3, 3, 1, 1, '', 0), range('c', 'Power of T', -3, 0, 1, -2, '', 0)],
    reads: { f: 'Formula', q: 'Quantity', u: 'SI unit', s: 'Quantities at this point' },
    steps: ['Start from force, [M L T⁻²].', 'Raise the power of L by one. What do you get?', 'Find a point shared by quantities that are quite different.'],
    remember: ['Different quantities can have the same dimensions: work and torque are both [M L² T⁻²].', 'So dimensions alone cannot identify a quantity.', 'Quantities can be added or compared only if their dimensions match.'],
    note: 'Floors: power of M. Left to right: power of L. Front to back: power of T.',
    auto: [[{ a: 1, b: 1, c: -2 }, 'Force.'], [{ a: 1, b: 2, c: -2 }, 'One more L: work, energy and torque.'], [{ a: 1, b: -1, c: -2 }, 'Pressure and stress.'], [{ a: -1, b: 3, c: -2 }, 'The gravitational constant G.']],
    make(root) {
      const X = b => b * .82, Y = a => 1.95 + a * 1.25, Z = c => (c + 1.5) * -.85, bar = (g, m, p, r) => { const q = add(root, g, m, p, r); q.castShadow = false; return q; };
      [-1, 0, 1].forEach(a => { bar(K.box(5.7, .02, 3.1), M.glass([0xff9a8c, 0xbfe3ff, 0xffe08a][a + 1], .13), [0, Y(a) - .1, 0]); for (let b = -3; b <= 3; b++) bar(K.box(.012, .012, 2.55), M.satin(0x6f86a8), [X(b), Y(a) - .08, 0]); for (let c = -3; c <= 0; c++) bar(K.box(4.92, .012, .012), M.satin(0x6f86a8), [0, Y(a) - .08, Z(c)]); });
      for (const x of [-2.85, 2.85]) for (const z of [-1.55, 1.55]) add(root, K.cyl(.03, .03, 3.5, 10), M.metal(), [x, 1.7, z]);
      const sign = (t, p) => root.add(K.mesh(new T.PlaneGeometry(.36, .36), C.glyph(t, '#0d2344'), p, [-.35, .2, 0], false)); [-1, 0, 1].forEach(a => { for (let b = -3; b <= 3; b++) if (b) sign('L' + (b === 1 ? '¹' : C.sup(b)), [X(b), Y(a) - .1, 1.62]); for (let c = -3; c <= 0; c++) sign('T' + (c ? C.sup(c) : '⁰'), [3.08, Y(a) - .02, Z(c)]); sign('M' + ['⁻¹', '⁰', '¹'][a + 1], [-3.1, Y(a), 1.5]); });
      const list = Object.entries(MAP).map(([k, v]) => { const [a, b, c] = k.split(',').map(Number); return { a, b, c, n: v[0].split(',')[0], m: add(root, new T.SphereGeometry(.09, 24, 16), M.paint(0x2f7df0), [X(b), Y(a), Z(c)]) }; });
      const ball = add(root, new T.SphereGeometry(.15, 32, 20), M.glow(0xffa030, 1.1)), O = [X(0), Y(0), Z(0)], path = [C.COL.M, C.COL.L, C.COL.T].map(c => add(root, K.rbox(1, 1, 1, .1), M.paint(c))); let pos = [0, 0, 0], P0 = { a: 1, b: 1, c: -2 };
      return { dur: () => 3.4,
        draw(t, P) { P0 = P; const u = [K.smooth(t / .9), K.smooth((t - .9) / .9), K.smooth((t - 1.8) / .9)]; const y = K.lerp(O[1], Y(P.a), u[0]), x = K.lerp(O[0], X(P.b), u[1]), z = K.lerp(O[2], Z(P.c), u[2]); pos = [x, y, z]; ball.position.set(x, y, z); const w = .05, set = (m, p, s) => { m.position.set(...p); m.scale.set(...s.map(v => Math.max(w, Math.abs(v)))); }; set(path[0], [O[0], (O[1] + y) / 2, O[2]], [w, y - O[1], w]); set(path[1], [(O[0] + x) / 2, y, O[2]], [x - O[0], w, w]); set(path[2], [x, y, (O[2] + z) / 2], [w, w, z - O[2]]); list.forEach(q => { q.m.scale.setScalar(q.a === P.a ? 1.15 : .75); }); },
        read: (t, P, done) => { const q = MAP[[P.a, P.b, P.c].join(',')], f = C.dim([P.a, P.b, P.c]); return [{ f, q: !done ? '…' : q ? q[0] : 'no common quantity', u: !done ? '…' : q ? q[1] : '–', s: !done ? '…' : q ? q[0].split(',').length + ' or more' : 'none' }, done && q ? 'rest' : 'info', done ? (q ? q[0] : 'Empty point') : 'Moving to ' + f, q ? 'All quantities at one point can be measured in the same base units.' : 'This combination has no everyday name.']; },
        labels: list.map(q => ({ text: q.n, cls: undefined, pr: 1, lift: 5, show: () => q.a === P0.a && !(q.b === P0.b && q.c === P0.c), at: v => v.set(X(q.b), Y(q.a) + .1, Z(q.c)) })).concat([C.label(() => C.dim([P0.a, P0.b, P0.c]), () => [pos[0], pos[1] + .16, pos[2]], 'amber', 5, 12)]) };
    }
  };
  C.activity(space); const at = (a, b, c) => P => P.a === a && P.b === b && P.c === c;
  C.missions(space, [
    ['Go to the point for power.', at(1, 2, -3), { a: 1, b: 2, c: -3 }],
    ['Go to the point for pressure.', at(1, -1, -2), { a: 1, b: -1, c: -2 }],
    ['Surface tension is force ÷ length. Find it.', at(1, 0, -2), { a: 1, b: 0, c: -2 }],
    ['Angular momentum is m v r. Find it.', at(1, 2, -1), { a: 1, b: 2, c: -1 }],
    ['From F = G m₁m₂/r², find the point for G.', at(-1, 3, -2), { a: -1, b: 3, c: -2 }]
  ], { defs: { a: 0, b: 0, c: 0 } });
})();
