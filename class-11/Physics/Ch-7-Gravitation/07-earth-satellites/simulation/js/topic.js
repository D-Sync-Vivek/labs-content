/* Unit 7: Earth satellites */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, TAU, GM } = C, near = (x, y, e = 1e-6) => Math.abs(x - y) < e;
  C.activity({
    nav: 'Newton\'s cannon', title: 'A satellite falls all the time', env: 'space', cam: C.SKY,
    explain: 'Newton imagined a cannon on a very high mountain. Shot slowly, the ball falls to the ground. Shot faster, it lands farther away. At the right speed the ground curves away as fast as the ball falls.',
    params: [range('v', 'Launch speed', 4, 12, .2, 7, 'km/s', 1), range('h', 'Height of the mountain', 320, 1600, 640, 960, 'km')],
    reads: { c: 'Speed for a circle here', o: 'What happens', f: 'Farthest from the ground', t: 'Time for one round' },
    steps: ['Start at 5 km/s and go up step by step.', 'Find the slowest shot that does not hit the ground.', 'From which speed on does the ball never come back?'],
    remember: ['Circular orbit: gravity is the centripetal force, GMm/r² = mv²/r.', 'So v = √(GM/r); just above the ground 7.9 km/s.', 'A bit faster: an ellipse. Faster than √2 times: it escapes.', 'Astronauts float because they fall together with their ship.'],
    note: 'No air resistance. The mountain is far higher than any real one. Large orbits leave the picture.',
    auto: [[{ v: 6, h: 960 }, '6 km/s: hits the ground.'], [{ v: 7.4, h: 960 }, '7.4 km/s: almost a circle.'], [{ v: 9, h: 960 }, '9 km/s: a long ellipse.'], [{ v: 10.6, h: 960 }, '10.6 km/s: gone for good.']],
    make(root) {
      const k = 1.15, X = -3, e = C.globe(root, k, 'earth'), mt = add(root, new T.ConeGeometry(.16, 1, 20), M.satin(0x8a7a66)), b = C.glow(root, 0xffd24a, .065), tr = C.dots(root, 600, 0xffd24a, .015), ci = C.ring(root, 0x4a5a78, 200, .01), v = C.vec3(root, 0x3ee08a, .035); e.position.x = X; e.rotation.y = .6; mt.rotation.z = Math.PI / 2; let key = '', o, TE, hit, S = {};
      const mu = GM / 1e6 / 6.4e6;
      return { dur: () => 7, draw(t, P) { const r0 = 1 + P.h / 6400, q = P.v + '/' + P.h; if (q !== key) { key = q; o = C.orbit(mu, r0, P.v); hit = o.bound && o.rp < 1 - 1e-9 ? o.first(r => r < 1, o.T) : null; TE = hit || (o.bound ? o.T : 3); if (!hit && o.bound && o.ra > 8) TE = Math.min(o.T, o.first(r => r > 7.6, o.T / 2) || o.T); } const u = Math.min(1, t / 6.4), at = s => { const p = o.at(s); return [X - p[0] * k, p[1] * k, 0]; }, p = at(u * TE), d = at(u * TE + 1e-3), L = Math.hypot(d[0] - p[0], d[1] - p[1]); mt.scale.y = (r0 - 1) * k + .1; mt.position.set(X - (1 + (r0 - 1) / 2 - .02) * k, 0, 0); b.position.set(p[0], p[1], .05); const V = Math.sqrt(Math.max(0, P.v * P.v - 2 * mu * (1 / r0 - 1 / Math.hypot((p[0] - X) / k, p[1] / k)))); v.to(p, [p[0] + (d[0] - p[0]) / L * V * .08, p[1] + (d[1] - p[1]) / L * V * .08, 0]); if (hit && u >= 1) v.visible = false; tr.set(Math.floor(u * 598) + 1, i => at(i / 598 * TE)); ci.go(r0 * k, X); S = { vc: Math.sqrt(mu / r0), p, V, u, r0 }; },
        read: (t, P) => [{ c: F(S.vc, 2) + ' km/s', o: hit ? 'hits the ground' : !o.bound ? 'escapes' : o.e < .02 ? 'nearly a circle' : 'ellipse', f: hit ? '–' : o.bound ? F((o.ra - 1) * 6400, 0) + ' km' : 'no limit', t: hit || !o.bound ? '–' : C.hms(o.T * 6400) }, hit ? 'motion' : 'rest', hit ? (S.u >= 1 ? 'It hit the ground' : 'It is falling too fast') : !o.bound ? 'It leaves the Earth' : 'A satellite!', `Speed for a circle: √(GM/r) = ${F(S.vc, 2)} km/s. Escape from here: ${F(S.vc * Math.SQRT2, 2)} km/s.`],
        labels: [C.label(() => F(S.V, 1) + ' km/s', () => S.p, 'amber', 3, 14), C.label('cannon', () => [X - S.r0 * k, 0, 0], undefined, 1, -22)] };
    }
  });

  const Y = [['Earth', GM, 6400, 'earth'], ['Mars', 3.72 * 3.39e6 ** 2, 3390, 'mars'], ['Moon', 1.62 * 1.74e6 ** 2, 1740, 'moon']], ob = P => { const [, m, R] = Y[P.k], r = (R + P.h) * 1e3; return { r, v: Math.sqrt(m / r) / 1e3, T: TAU * Math.sqrt(r * r * r / m) }; }, orb = {
    nav: 'Choose the orbit', title: 'Higher means slower', env: 'space', cam: C.SKY,
    explain: 'Put a satellite into a circular orbit. For each height there is exactly one speed and one period. The mass of the satellite does not matter. Which height gives a period of one day?',
    params: [choice('k', 'Round the', Y.map((y, i) => [i, y[0]]), 0), range('h', 'Height above the ground', 200, 38000, 100, 10000, 'km')],
    reads: { v: 'Speed', t: 'Period', r: 'Radius of the orbit', q: 'T² ÷ r³' },
    steps: ['Find the height for a period of 24 hours.', 'Compare the speeds at 400 km and at 36 000 km.', 'Check that T²/r³ stays the same round one body.'],
    remember: ['v = √(GM/r) and T = 2π√(r³/GM).', 'Near the ground T is about 85 min for the Earth.', 'T²/r³ = 4π²/GM: Kepler\'s third law for satellites.', 'About 36 000 km: 24 hours, the satellite seems to stand still.'],
    note: 'One second on the screen is two hours. The three worlds share one scale.',
    auto: [[{ k: 0, h: 400 }, 'Space station: 92 minutes.'], [{ k: 0, h: 20200 }, 'Navigation satellites: 12 hours.'], [{ k: 0, h: 35900 }, 'One day.'], [{ k: 1, h: 6000 }, 'Like Phobos, the moon of Mars: 7.7 hours.']],
    make(root) {
      const k = 2.75 / 44400, G = Y.map(y => C.globe(root, y[2] * k, y[3])), rg = C.ring(root, 0x5b6f92, 240, .012), s = C.sat(root, .55), v = C.vec3(root, 0x3ee08a, .035), li = C.stick(root, 0x3a4a68, .008), graph = C.graph('Period against radius'); let S = {};
      return { chart: graph, dur: () => 12, draw(t, P) { const o = ob(P), R = o.r / 1e3 * k, a = t * 7200 / o.T * TAU + .6, p = [Math.cos(a) * R, Math.sin(a) * R, 0]; G.forEach((g, i) => { g.visible = i === P.k; g.rotation.y = t * 7200 / 86164 * TAU; }); rg.go(R); s.position.set(...p); s.rotation.z = a - Math.PI / 2; li.to([0, 0, 0], p); v.to(p, [p[0] - Math.sin(a) * o.v * .13, p[1] + Math.cos(a) * o.v * .13, 0]); S = { ...o, p }; const m = Y[P.k][1], f = r => TAU * Math.sqrt((r * 1e6) ** 3 / m) / 3600, top = [30, 60, 120, 240, 480].find(q => q >= f(45)); graph.draw({ x0: 0, x1: 45, y0: 0, y1: top, nx: 3, ny: 3, xl: 'radius (1000 km)', yl: 'T (h)', lines: [[f, '#3ee0c4', Y[P.k][0], undefined, Y[P.k][2] / 1e3, 45]], dots: [[o.r / 1e6, o.T / 3600, '#ffffff']] }); },
        read: (t, P) => [{ v: F(S.v, 2) + ' km/s', t: C.hms(S.T), r: F(S.r / 1e3, 0) + ' km', q: C.sci(S.T ** 2 / S.r ** 3, 2) + ' s²/m³' }, 'rest', `One round in ${C.hms(S.T)}`, `v = 2πr ÷ T = 2π × ${F(S.r / 1e3, 0)} km ÷ ${F(S.T, 0)} s = ${F(S.v, 2)} km/s.`],
        labels: [C.label(() => F(S.v, 1) + ' km/s', () => S.p, 'amber', 3, 18)] };
    }
  };
  C.activity(orb);

  const IN = [0, 30, 90];
  C.activity({
    nav: 'Still or polar', title: 'One stands still, one sees everything', env: 'space', cam: { ...C.SKY, w: 8.4, h: 5, dir: [0, .42, 1] },
    explain: 'The Earth turns below the satellites. One satellite turns with it and hangs over one place. Another one circles over the poles and sees a new strip each time. The yellow dots mark the places right below.',
    params: [choice('k', 'Orbit', [[0, 'Geostationary'], [1, '24 h, tilted by 30°'], [2, 'Polar, 100 min']], 0), range('d', 'Watch for', 4, 24, 4, 24, 'hours')],
    reads: { t: 'Period', h: 'Height', n: 'Rounds in this time', u: 'Used for' },
    steps: ['Watch the dish and the satellite of the first orbit.', 'Tilt the orbit. Does the satellite still hang over one place?', 'Count the strips of the polar satellite in one day.'],
    remember: ['Geostationary: 24 h, above the equator, moving west to east, at about 36 000 km.', 'It is used for television and telephone links and for weather pictures.', 'Polar satellites fly 500 to 800 km high, in about 100 min.', 'They see the whole Earth in strips: maps, weather, environment.'],
    note: 'The Earth is drawn larger for the polar orbit. The clip lasts 10 s for the chosen time.',
    auto: [[{ k: 0, d: 24 }, 'Always above the same dish.'], [{ k: 1, d: 24 }, 'Tilted: it wanders north and south.'], [{ k: 2, d: 24 }, 'Polar: strip after strip.']],
    make(root) {
      const G = [C.globe(root, .52, 'earth'), C.globe(root, 1.7, 'earth')], s = C.sat(root, .6), ro = C.dots(root, 260, 0x5b6f92, .012), tk = [C.dots(G[0], 400, 0xffd24a, .014), C.dots(G[1], 900, 0xffd24a, .017)], ax = C.stick(root, 0xdfe9f5, .01), li = C.stick(root, 0xff7d6e, .008), di = C.glow(G[0], 0xff3b30, .035); let S = {};
      return { dur: () => 10, draw(t, P) { const R = P.k === 2 ? 1.7 : .52, r = P.k === 2 ? 1.7 * 1.125 : .52 * 6.6, i = IN[P.k] * C.D, TT = P.k === 2 ? 100 / 60 : 24, h = t / 10 * P.d, w = TAU / TT, W = TAU / 24, f0 = -Math.PI / 2 - .5, at = q => { const u = w * q; const x = Math.cos(u), y = Math.sin(u) * Math.sin(i), z = -Math.sin(u) * Math.cos(i), c = Math.cos(f0), n = Math.sin(f0); return [x * c + z * n, y, -x * n + z * c]; }, rot = (p, a) => [p[0] * Math.cos(a) - p[2] * Math.sin(a), p[1], p[0] * Math.sin(a) + p[2] * Math.cos(a)], p = at(h).map(x => x * r); G[0].visible = P.k < 2; G[1].visible = P.k === 2; const g = G[P.k === 2 ? 1 : 0]; g.rotation.y = W * h; s.position.set(...p); ro.set(260, j => at(j / 260 * TT).map(x => x * r)); const n = P.k === 2 ? 900 : 400, m = Math.floor(t / 10 * (n - 2)) + 1; tk[P.k === 2 ? 1 : 0].set(m, j => { const q = j / (n - 2) * P.d; return rot(at(q), -W * q).map(x => x * R * 1.012); }); ax.to([0, -R * 1.35, 0], [0, R * 1.35, 0]); const d0 = at(0).map(x => x * R * 1.02); di.position.set(...d0); di.visible = P.k < 2; const D0 = rot(d0, W * h); D0[2] = -d0[0] * Math.sin(W * h) + d0[2] * Math.cos(W * h); D0[0] = d0[0] * Math.cos(W * h) + d0[2] * Math.sin(W * h); li.to(D0, p); li.visible = P.k < 2; S = { p, D0, n: h / TT, k: P.k }; },
        read: (t, P) => [{ t: P.k === 2 ? '100 min' : '24 h', h: P.k === 2 ? 'about 750 km' : 'about 36 000 km', n: F(S.n, 1), u: ['television, weather', 'some links to high latitudes', 'maps, environment'][P.k] }, 'rest', ['It hangs above one place', 'It wanders 30° north and south', 'It crosses both poles in every round'][P.k], P.k === 2 ? 'While it makes one round, the Earth turns by 25°, about 2800 km at the equator.' : P.k ? 'Period one day, but tilted: the dish would have to follow it.' : 'Same period and same direction as the Earth: the dish never has to move.'],
        labels: [C.label('satellite', () => S.p, 'amber', 3, 16), C.label(() => S.k < 2 ? 'dish' : '', () => S.D0, undefined, 2, -20), C.label('north', () => [0, S.k === 2 ? 2.3 : .7, 0], undefined, 1, 4)] };
    }
  });
  C.missions(orb, [
    ['Find an Earth orbit with a period of 24 hours.', P => !P.k && Math.abs(ob(P).T / 3600 - 24) < .16, { k: 0, h: 35900 }],
    ['Find an Earth orbit with a period of 100 minutes.', P => !P.k && Math.abs(ob(P).T / 60 - 100) < 1.6, { k: 0, h: 800 }],
    ['Phobos needs 7 h 39 min round Mars. Find its height.', P => P.k === 1 && Math.abs(ob(P).T / 60 - 459) < 8, { k: 1, h: 6000 }],
    ['Round the Earth, make the satellite exactly half as fast as one just above the ground.', P => !P.k && P.h === 19200, { k: 0, h: 19200 }],
    ['Find the fastest satellite of all.', P => !P.k && P.h === 200, { k: 0, h: 200 }]
  ], { defs: { k: 0, h: 5000 } });
})();
