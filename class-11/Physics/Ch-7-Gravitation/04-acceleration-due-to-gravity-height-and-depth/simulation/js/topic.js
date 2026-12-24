/* Unit 4: Acceleration due to gravity, height and depth */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, TAU } = C, R = 6400;
  const fr = (k, x) => k ? 1 - x / R : 1 / (1 + x / R) ** 2, near = (x, y, e = 1e-6) => Math.abs(x - y) < e, up = {
    nav: 'Up or down', title: 'g is greatest at the surface', env: 'space', cam: C.SKY,
    explain: 'Take a traveller far above the ground, or deep down towards the centre. g becomes smaller in both directions, but not in the same way. The green arrow shows g.',
    params: [choice('k', 'Direction', [[0, 'Up'], [1, 'Down']], 0), range('x', 'Height or depth', 0, 6400, 320, 3200, 'km'), range('m', 'Mass of the traveller', 40, 100, 10, 60, 'kg')],
    reads: { g: 'g at this place', w: 'Weight', a: 'Rule for small distances', p: 'Part of the surface value' },
    steps: ['Go up 3200 km and down 3200 km. Compare g.', 'Where is the weight zero?', 'Check the rule for small distances at 320 km and at 3200 km.'],
    remember: ['Height: g(h) = g/(1 + h/R)². For small h: g(1 − 2h/R).', 'Depth: g(d) = g(1 − d/R).', 'So a small step up lowers g twice as much as the same step down.', 'At the centre g = 0. The mass of the traveller never changes.'],
    note: 'Earth taken as uniform, R = 6400 km, g = 9.8 m/s². The traveller is drawn far too large.',
    auto: [[{ k: 0, x: 3200, m: 60 }, 'Up by R/2: 4/9 of g.'], [{ k: 1, x: 3200, m: 60 }, 'Down by R/2: half of g.'], [{ k: 0, x: 6400, m: 60 }, 'Up by R: one quarter.'], [{ k: 1, x: 6400, m: 60 }, 'At the centre: no weight.']],
    make(root) {
      const X = -2, k = 2.1 / R, e = C.cut(root, 2.1), gr = C.group(root), man = C.person(gr, 'student'), f = C.vec3(root, 0x3ee08a, .05).over(), ln = C.dots(root, 80, 0xdfe9f5, .012), hole = C.stick(root, 0x1b2638, .15), graph = C.graph('g against the distance from the centre'); e.position.x = X; man.put(0, 0, 0, { face: Math.PI / 2 }); man.g.scale.setScalar(.55); gr.rotation.z = -Math.PI / 2; ln.set(80, i => [X + i * 4.3 / 80, 0, .02]); hole.to([X, 0, .01], [X + 2.1, 0, .01]); hole.scale.z = .1; let S = {};
      return { chart: graph, dur: () => 3.6, draw(t, P) { const x = P.x * K.smooth(t / 2.8), r = P.k ? R - x : R + x, q = fr(P.k, x); gr.position.set(X + r * k, 0, .12); hole.visible = !!P.k; man.walk(0, 0); f.to([X + r * k, -.5, .2], [X + r * k - q * 1.5, -.5, .2]); if (q < .01) f.visible = false; S = { x, r, q, g: 9.8 * q, X: X + r * k }; graph.draw({ x0: 0, x1: 12800, y0: 0, y1: 10, nx: 4, ny: 5, xl: 'distance from the centre (km)', yl: 'g (m/s²)', lines: [[z => z < R ? 9.8 * z / R : 9.8 * (R / z) ** 2, '#3ee0c4', 'g']], dots: [[r, S.g, '#ffffff']] }); },
        read: (t, P) => { const ap = P.k ? 9.8 * (1 - S.x / R) : 9.8 * (1 - 2 * S.x / R); return [{ g: F(S.g, 2) + ' m/s²', w: F(S.g * P.m, 0) + ' N', a: P.k ? 'exact here' : ap > 0 ? F(ap, 2) + ' m/s²' : 'not usable', p: F(S.q * 100, 1) + '%' }, 'rest', S.g < .005 ? 'Weightless at the centre' : `g = ${F(S.g, 2)} m/s²`, P.k ? `9.8 × (1 − ${F(S.x, 0)}/6400) = ${F(S.g, 2)} m/s².` : `9.8 ÷ (1 + ${F(S.x, 0)}/6400)² = ${F(S.g, 2)} m/s².`]; },
        labels: [C.label(() => S.g > .05 ? 'g = ' + F(S.g, 1) : '', () => [S.X, -.5, .2], 'amber', 3, -26), C.label('centre', () => [X, 0, .05], undefined, 1, 14), C.label('surface', () => [X + 1.5, 1.48, 0], 'cyan', 1, 10)] };
    }
  };
  C.activity(up);

  C.activity({
    nav: 'Build a planet', title: 'Mass and radius decide', env: 'space', cam: { ...C.SKY, w: 8.5 },
    explain: 'Choose the mass and the radius of a planet. Then let a student jump with the same push as on the Earth, where the jump reaches 0.5 m. How high does it go on your planet?',
    params: [range('M', 'Mass compared with the Earth', .5, 4, .5, 1, '×', 1), range('R', 'Radius compared with the Earth', .5, 2, .25, 1, '×', 2)],
    reads: { g: 'g on the planet', h: 'Height of the jump', w: 'Weight of the student (60 kg)', d: 'Mean density' },
    steps: ['Double the mass, then double the radius.', 'Find a planet with g as on the Earth but another size.', 'Which planet lets the student jump highest?'],
    remember: ['g = GM/R² at the surface.', 'Twice the mass: twice g. Twice the radius: one quarter of g.', 'With equal density, g grows in step with R.', 'Height of a jump: v²/2g.'],
    note: 'Student and ruler share one scale, the planet does not. The time is adjusted so that each jump takes 3 s.',
    auto: [[{ M: 1, R: 1 }, 'Like the Earth: 0.5 m.'], [{ M: 4, R: 2 }, 'Four times the mass, twice the radius: the same g.'], [{ M: .5, R: 2 }, 'Light and large: a 4 m jump.'], [{ M: 4, R: .5 }, 'Heavy and small: hardly 3 cm.']],
    make(root) {
      const k = .6, Y = -1.25, pl = C.globe(root, 1, 'green'), man = C.person(root, 'student'), sc = C.scale(root, true, [1.35, Y, .2]), f = C.vec3(root, 0x3ee08a, .045); sc.set(k, 4); man.g.scale.setScalar(k); let S = {};
      return { dur: () => 3.6, draw(t, P) { const g = 9.8 * P.M / P.R / P.R, H = 4.9 / g, u = K.clamp((t - .3) / 3, 0, 1), y = 4 * H * u * (1 - u), r = 1.05 * P.R; pl.size(r); pl.position.set(0, Y - r, 0); man.put(0, Y + y * k, 0, { face: -Math.PI / 2 }); man.walk(0, 0); f.to([-.75, Y + 1.6, .1], [-.75, Y + 1.6 - Math.sqrt(g / 9.8) * .5, .1]); S = { g, H, y }; },
        read: (t, P) => [{ g: F(S.g, 2) + ' m/s²', h: S.H < .1 ? F(S.H * 100, 1) + ' cm' : F(S.H, 2) + ' m', w: F(S.g * 60, 0) + ' N', d: F(5480 * P.M / P.R ** 3, 0) + ' kg/m³' }, 'rest', near(S.g, 9.8) ? 'g as on the Earth' : `g = ${F(S.g / 9.8, 2)} times that of the Earth`, `${F(P.M, 1)} ÷ ${F(P.R, 2)}² = ${F(P.M / P.R / P.R, 3)}. Jump: 0.5 m ÷ ${F(S.g / 9.8, 3)} = ${F(S.H, 2)} m.`],
        labels: [C.label(() => 'g = ' + F(S.g, 1), () => [-.75, Y + 1.6, .1], 'amber', 3, 8)] };
    }
  });

  C.activity({
    nav: 'Tunnel ride', title: 'Falling through the Earth', env: 'space', cam: C.SKY,
    explain: 'Imagine a straight, smooth, airless tunnel through a uniform Earth. A capsule is let go at one end. Inside, g is proportional to the distance from the centre. So the capsule swings like a mass on a spring.',
    params: [range('o', 'Distance of the tunnel from the centre', 0, 4800, 800, 0, 'km'), range('d', 'Density compared with the Earth', .5, 2, .5, 1, '×', 1)],
    reads: { t: 'From end to end', v: 'Greatest speed', g: 'Pull along the tunnel now', l: 'Length of the tunnel' },
    steps: ['Time the ride through the centre.', 'Move the tunnel sideways. Is a shorter ride quicker?', 'Watch the satellite outside. Who needs longer for a full round?'],
    remember: ['Inside a uniform ball the pull is −(GMm/R³) r: like a spring.', 'T = 2π√(R/g) = 84.6 min for a trip there and back.', 'Every straight tunnel takes the same time, 42 min one way.', 'A satellite just above the surface has the same period.'],
    note: 'A thought experiment: the real Earth is hot inside and not uniform. The white dot circles just above the ground.',
    auto: [[{ o: 0, d: 1 }, 'Through the centre: 42 minutes.'], [{ o: 4800, d: 1 }, 'A shorter tunnel: also 42 minutes.'], [{ o: 0, d: 2 }, 'Denser planet: 30 minutes.']],
    make(root) {
      const RR = 2.4, X = -1, e = C.cut(root, RR), tu = C.stick(root, 0x101a2c, .1), c = C.glow(root, 0xffd24a, .1), s = C.glow(root, 0xffffff, .07), rg = C.ring(root, 0x5b6f92, 200, .011), f = C.vec3(root, 0x3ee08a, .045).over(), graph = C.graph('Position along the tunnel'); e.position.x = X; rg.go(RR * 1.05, X); let S = {};
      return { chart: graph, dur: () => 8, draw(t, P) { const x = P.o / R, h = Math.sqrt(1 - x * x), T1 = TAU * Math.sqrt(6.4e6 / 9.8 / P.d) / 60, w = TAU / T1, mi = t / 8 * 170, y = h * Math.cos(w * mi), q0 = Math.acos(x); tu.to([X + x * RR, -h * RR, .02], [X + x * RR, h * RR, .02]); tu.scale.z = .1; c.position.set(X + x * RR, y * RR, .1); const q = q0 + w * mi; s.position.set(X + Math.cos(q) * RR * 1.05, Math.sin(q) * RR * 1.05, .05); f.to([X + x * RR + .2, y * RR, .15], [X + x * RR + .2, y * RR - y * P.d * .8, .15]); S = { T1, y, h, g: 9.8 * P.d * Math.abs(y), v: h * 6400 * w / 60, x, s: s.position.toArray() }; graph.draw({ x0: 0, x1: 180, y0: -6400, y1: 6400, nx: 6, ny: 4, xl: 't (min)', yl: 'position (km)', lines: [[z => h * 6400 * Math.cos(w * z), '#ffd24a', 'capsule', undefined, 0, 170]], dots: [[mi, y * 6400, '#ffffff']] }); },
        read: (t, P) => [{ t: F(S.T1 / 2, 1) + ' min', v: F(S.v, 1) + ' km/s', g: F(S.g, 1) + ' m/s²', l: F(12800 * S.h, 0) + ' km' }, 'info', `${F(S.T1 / 2, 0)} minutes from end to end`, `T = 2π√(R/g) = ${F(S.T1, 1)} min for both ways, whatever the length of the tunnel.`],
        labels: [C.label('capsule', () => [X + S.x * RR, S.y * RR, .1], 'amber', 3, 14), C.label('satellite', () => S.s, 'cyan', 2, 12)] };
    }
  });
  C.missions(up, [
    ['Make g exactly one quarter of its surface value above the ground.', P => !P.k && P.x === 6400, { k: 0, x: 6400 }],
    ['Halve g by going down.', P => !!P.k && P.x === 3200, { k: 1, x: 3200 }],
    ['Give a 60 kg traveller a weight of exactly 441 N.', P => P.m === 60 && near(9.8 * fr(P.k, P.x) * 60, 441, .01), { k: 1, x: 1600, m: 60 }],
    ['Make the traveller weightless.', P => !!P.k && P.x === 6400, { k: 1, x: 6400 }],
    ['Go up until g is exactly 4/9 of its surface value.', P => !P.k && P.x === 3200, { k: 0, x: 3200 }]
  ], { defs: { k: 0, x: 960, m: 50 } });
})();
