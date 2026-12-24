/* Unit 3: SHM and uniform circular motion */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, W = 2 * Math.PI, rd = a => a * Math.PI / 180, near = (a, b, e = 1e-3) => Math.abs(a - b) < e;
  C.activity({
    nav: 'Shadow play', title: 'The shadow of a turning ball', env: 'studio', cam: { w: 6.6, h: 4.5, target: [0, 1.5, -.3], dir: [.3, .5, 1] },
    explain: 'A ball goes round on a turntable at a steady speed. Light from the front throws its shadow on the screen. The ball goes in a circle, but the shadow swings to and fro: it makes a simple harmonic motion.',
    params: [range('A', 'Radius of the circle', 2, 10, 1, 8, 'cm'), range('T', 'Time for one turn', 2, 8, 1, 4, 's'), range('f', 'Angle at the start', 0, 330, 30, 0, '°')],
    reads: { a: 'Angle now', x: 'Shadow at', v: 'Speed of the ball', s: 'Speed of the shadow' },
    steps: ['Follow ball and shadow together.', 'Where is the shadow fastest? Where does it stop?', 'Start at 90°.'],
    remember: ['Uniform circular motion seen from the side is SHM.', 'Radius = amplitude A, turning rate = ω, angle = phase.', 'x = A cos(ωt + φ).', 'In the middle the shadow is as fast as the ball: ωA.'],
    note: 'The light comes as parallel rays, like sunlight. The angle is measured from the right, against the clock as seen from above.',
    auto: [[{ A: 8, T: 4, f: 0 }, 'The ball circles, the shadow swings.'], [{ A: 4, T: 4, f: 0 }, 'Half the radius: half the amplitude.'], [{ A: 8, T: 2, f: 0 }, 'Twice as many turns: twice the frequency.'], [{ A: 8, T: 4, f: 90 }, 'Start at 90°: the shadow starts in the middle.']],
    make(root) {
      const k = .13, tb = C.turn(root, 1.5, .12, 0x2f7fc4, 0xdfe6ee, 12), zs = -2, Y = 1.75; tb.position.y = 1.05; add(root, K.cyl(.35, .5, 1, 36), M.dark(), [0, .5, 0]); add(root, K.rbox(3.6, 1.7, .08, .03), M.satin(0xf7f3e6), [0, 1.85, zs - .05]); for (const s of [-1, 1]) add(root, K.cyl(.05, .05, 1.1, 14), M.metal(), [s * 1.5, .55, zs - .08]); const ba = add(root, new T.SphereGeometry(.17, 36, 26), M.paint(0xe0702a)), pg = add(root, K.cyl(.03, .03, .6, 14), M.metal()), sh = K.mesh(new T.CircleGeometry(.17, 40), new T.MeshBasicMaterial({ color: 0x2b3240 }), [0, Y, zs + .01], null, false), ln = K.mesh(new T.PlaneGeometry(.05, .6), new T.MeshBasicMaterial({ color: 0x2b3240 }), [0, 1.42, zs + .008], null, false), ry = C.stick(root, 0xffd24a, .014); root.add(sh, ln);
      const su = [-1.1, 0, 1.1].map(x => { const v = C.vec3(root, 0xffd24a, .025); v.to([x, Y, 2.5], [x, Y, 1.8]); return v; }), ch = C.graph('Place of the shadow'); let S = {};
      return { chart: ch, dur: () => 12, draw(t, P) { const th = W * t / P.T + rd(P.f), x = P.A * Math.cos(th), p = [x * k, Y, -P.A * k * Math.sin(th)]; tb.rotation.y = th; ba.position.set(...p); pg.position.set(p[0], 1.41, p[2]); sh.position.x = p[0]; ln.position.x = p[0]; ry.to(p, [p[0], Y, zs + .02]); S = { x, p, th, v: W / P.T * P.A, s: -W / P.T * P.A * Math.sin(th) }; ch.draw({ x0: 0, x1: 12, y0: -10, y1: 10, nx: 6, ny: 4, xl: 'time (s)', yl: 'x (cm)', lines: [[q => P.A * Math.cos(W * q / P.T + rd(P.f)), '#ffd24a', 'shadow']], dots: [[t, x, '#ffffff']] }); },
        read: (t, P) => { const d = (S.th * 180 / Math.PI) % 360; return [{ a: F(d, 0) + '°', x: num(S.x, 1) + ' cm', v: F(S.v, 1) + ' cm/s', s: num(S.s, 1) + ' cm/s' }, 'motion', `Shadow: x = ${P.A} cos ${F(d, 0)}° = ${num(S.x, 1)} cm`, `ω = 2π ÷ ${P.T} s = ${F(W / P.T, 2)} rad/s. Ball: ${F(W / P.T, 2)} × ${P.A} = ${F(S.v, 1)} cm/s all the time.`]; },
        labels: [C.label('shadow', () => [S.p[0], Y + .2, zs], 'cyan', 3, 14), C.label('ball', () => S.p, 'amber', 3, 20)] };
    }
  });

  const PT = [[1, '+A'], [Math.sqrt(.75), '0.87 A'], [Math.SQRT1_2, '0.71 A'], [.5, 'A/2'], [0, '0'], [-.5, '−A/2'], [-1, '−A']], ang = P => { const a = Math.acos(P.p) * 180 / Math.PI; return P.s === 0 ? (a < .01 ? 360 : a) : P.p > .001 ? 90 - a : 90 + a; }, tm = P => ang(P) / 360 * P.T, time = {
    nav: 'How long is the way?', title: 'Read times from the circle', env: 'lab', cam: { w: 6.2, h: 4.6, target: [0, 1.95, 0], dir: [.05, .1, 1] },
    explain: 'How long does an oscillating bead need from the edge to half the amplitude? Not a quarter of a period, and not half of it! Draw the circle: the angle is 60°, one sixth of the full turn, so the time is T/6. This trick saves long sums.',
    params: [range('T', 'Period T', 2, 12, 1, 6, 's'), choice('s', 'The bead starts', [[0, 'at the edge +A'], [1, 'in the middle, to the right']], 0), choice('p', 'It runs to', PT, .5)],
    reads: { a: 'Angle on the circle', f: 'Part of a turn', t: 'Time', m: 'Mean speed for A = 10 cm' },
    steps: ['Edge to A/2: read the angle.', 'Middle to A/2: why is this quicker?', 'Check: both times together are T/4.'],
    remember: ['Time = angle ÷ 360° × T.', 'From the middle to A/2: T/12. From A/2 to the edge: T/6.', 'From the middle to 0.71 A: T/8.', 'Near the edge the bead is slow, so it needs more time there.'],
    note: 'The bead stops when it reaches the place for the first time. The whole run is shown in 5 seconds.',
    auto: [[{ T: 6, s: 0, p: .5 }, 'Edge to A/2: 60°, T/6 = 1 s.'], [{ T: 6, s: 1, p: .5 }, 'Middle to A/2: 30°, T/12 = 0.5 s.'], [{ T: 6, s: 1, p: Math.SQRT1_2 }, 'Middle to 0.71 A: 45°, T/8.'], [{ T: 6, s: 0, p: -1 }, 'Edge to edge: half a turn.']],
    make(root) {
      const R = 1.25, Y = 2.55, yb = .75, ci = add(root, new T.TorusGeometry(R, .025, 12, 90), new T.MeshBasicMaterial({ color: 0xdfe8f5 }), [0, Y, 0]), sec = C.sheet(root, 62, 0xffc83a, .55), pt = add(root, new T.SphereGeometry(.11, 28, 20), M.paint(0xe0702a)), ar = C.stick(root, 0xffd24a, .02), dr = C.stick(root, 0x5ab0ff, .012), be = add(root, new T.SphereGeometry(.16, 32, 24), M.paint(0xd9483b)), tg = add(root, K.box(.05, .5, .3), new T.MeshBasicMaterial({ color: 0x3ee08a })), wy = C.stick(root, 0xffd24a, .035), ch = C.graph('x of the bead'); ci.castShadow = tg.castShadow = false; add(root, K.cyl(1.42, 1.42, .05, 72), M.satin(0x1d2b45), [0, Y, -.12], [Math.PI / 2, 0, 0]); add(root, K.cyl(.05, .05, 1, 14), M.metal(), [0, .7, -.14]); C.stick(root, 0x5b6f92, .008).to([-R, Y, -.05], [R, Y, -.05]); add(root, K.cyl(.03, .03, 3, 16), M.metal(), [0, yb, 0], [0, 0, Math.PI / 2]); for (const s of [-1, 1]) { add(root, K.rbox(.12, .85, .4, .03), M.dark(), [s * 1.55, .43, 0]); } let S = {};
      return { chart: ch, dur: () => 6, draw(t, P) { const u = K.clamp(t / 5, 0, 1), a0 = P.s ? -90 : 0, an = ang(P) * u, th = rd(a0 + an), x = Math.cos(th), p = [R * x, Y + R * Math.sin(th), .02]; sec.set(Array.from({ length: 62 }, (_, i) => { if (!i) return [0, Y, -.03]; const q = rd(a0 + an * (i - 1) / 60); return [R * Math.cos(q), Y + R * Math.sin(q), -.03]; })); pt.position.set(...p); ar.to([0, Y, .02], p); dr.to(p, [p[0], yb, .02]); be.position.set(p[0], yb, 0); tg.position.set(R * P.p, yb, 0); wy.to([R * Math.cos(rd(a0)), yb - .28, .1], [p[0], yb - .28, .1]); S = { an, u, tt: tm(P) * u, x, P }; const t0 = P.s ? -P.T / 4 : 0; ch.draw({ x0: 0, x1: P.T, y0: -1, y1: 1, nx: 4, ny: 2, xd: 2, xl: 'time (s)', yl: 'x / A', lines: [[q => Math.cos(W * (q + t0) / P.T), '#3b5f94'], [q => Math.cos(W * (q + t0) / P.T), '#ffd24a', 'the way', null, 0, S.tt]], dots: [[S.tt, x, '#ffffff']] }); },
        read: (t, P) => { const a = ang(P), full = P.s === 0 ? (P.p === 1 ? 4 : 1 - P.p) : P.p > 0 ? P.p : 2 - P.p; return [{ a: F(S.an, 0) + '°', f: F(a / 360, 3), t: F(S.tt, 2) + ' s', m: F(full * 10 / tm(P), 1) + ' cm/s' }, S.u < 1 ? 'motion' : 'rest', S.u < 1 ? 'The angle grows steadily' : `${F(a, 0)}° of 360°: ${F(tm(P), 2)} s`, `Time = ${F(a, 0)} ÷ 360 × ${P.T} s = ${F(tm(P), 2)} s.`]; },
        labels: [C.label(() => F(S.an, 0) + '°', () => [0, Y, .1], 'amber', 3, 0), C.label(() => PT.find(q => q[0] === S.P.p)[1], () => [R * S.P.p, yb + .28, 0], 'cyan', 3, 10)] };
    }
  };
  C.activity(time);

  const MO = [['Io', 5.9, 1.769, 0xf2d24a, 40], ['Europa', 9.4, 3.551, 0xe8edf2, 130], ['Ganymede', 15, 7.155, 0xc9a27a, 215], ['Callisto', 26.4, 16.69, 0x8fa3bd, 300]], xm = (m, d) => m[1] * Math.cos(W * d / m[2] + rd(m[4]));
  C.activity({
    nav: 'Moons of Jupiter', title: 'What Galileo saw in 1610', env: 'space', cam: { ...C.SKY, w: 8.4, h: 5, target: [0, 0, 0], dir: [0, .42, 1] },
    explain: 'Galileo pointed his telescope at Jupiter and saw small stars that swung to and fro in one line. They are moons on circles, but from Earth we look at the circles from the side. So each moon makes a simple harmonic motion.',
    params: [choice('m', 'Follow', MO.map((m, i) => [i, m[0]]), 2), range('d', 'Watch for', 4, 32, 4, 16, 'nights')],
    reads: { t: 'Night', x: 'Seen beside Jupiter', T: 'Period', A: 'Radius of the orbit' },
    steps: ['Compare the orbits with the strip below.', 'Read the period of Io from the graph.', 'Why are the inner moons quicker?'],
    remember: ['A circle seen from the side looks like SHM.', 'Amplitude = radius of the orbit, period = time for one turn.', 'From A and T one can calculate the mass of Jupiter.', 'Outer moons are slower: T² grows like r³.'],
    note: 'Orbits and Jupiter are drawn to scale, the moons much too large. Starting places are invented. Distances are in radii of Jupiter (71 500 km). A moon behind Jupiter would not be seen.',
    auto: [[{ m: 2, d: 16 }, 'Ganymede: one swing in 7.2 days.'], [{ m: 0, d: 8 }, 'Io: a swing in only 1.8 days.'], [{ m: 3, d: 32 }, 'Callisto: almost 17 days.']],
    make(root) {
      const k = .135, Y = .55, YB = -1.75, ju = C.globe(root, k * 1.6, 'jupiter'), j2 = C.globe(root, k, 'jupiter'); ju.size(k); ju.position.set(0, Y, 0); j2.position.set(0, YB, 1); const or = MO.map(m => { const o = add(root, new T.TorusGeometry(m[1] * k, .009, 8, 140), new T.MeshBasicMaterial({ color: 0x4a6288 }), [0, Y, 0], [Math.PI / 2, 0, 0]); o.castShadow = false; return o; }), a = MO.map(m => add(root, new T.SphereGeometry(.075, 24, 18), new T.MeshBasicMaterial({ color: m[3] }))), b = MO.map(m => add(root, new T.SphereGeometry(.06, 24, 18), new T.MeshBasicMaterial({ color: m[3] }))), ln = C.stick(root, 0xffd24a, .008), ch = C.graph('Distance beside Jupiter'); add(root, K.rbox(7.6, .62, .05, .03), new T.MeshBasicMaterial({ color: 0x0e1a33 }), [0, YB, .85]).castShadow = false; let S = {};
      return { chart: ch, dur: () => 12, draw(t, P) { const d = t / 12 * P.d; MO.forEach((m, i) => { const q = W * d / m[2] + rd(m[4]), x = m[1] * k * Math.cos(q); a[i].position.set(x, Y, -m[1] * k * Math.sin(q)); b[i].position.set(x, YB, 1); const s = i === P.m ? 1.5 : 1; a[i].scale.setScalar(s); b[i].scale.setScalar(s); or[i].material.color.setHex(i === P.m ? 0xffd24a : 0x4a6288); }); ln.to(a[P.m].position.toArray(), b[P.m].position.toArray()); S = { d, m: MO[P.m], a: a[P.m].position }; ch.draw({ x0: 0, x1: P.d, y0: -30, y1: 30, nx: 4, ny: 4, xl: 'nights', yl: 'radii', lines: MO.map((m, i) => [q => xm(m, q), i === P.m ? '#ffd24a' : '#31486e', i === P.m ? m[0] : '']), dots: [[d, xm(S.m, d), '#ffffff']] }); },
        read: (t, P) => { const x = xm(S.m, S.d); return [{ t: F(S.d, 1), x: F(Math.abs(x), 1) + ' radii ' + (x < 0 ? 'left' : 'right'), T: F(S.m[2], 2) + ' days', A: F(S.m[1], 1) + ' radii' }, 'motion', `${S.m[0]}: T = ${F(S.m[2], 2)} days`, `x = ${F(S.m[1], 1)} cos(360° × t ÷ ${F(S.m[2], 2)}). In ${P.d} nights: ${F(P.d / S.m[2], 1)} swings.`]; },
        labels: [C.label(() => S.m[0], () => [S.a.x, S.a.y, S.a.z], 'amber', 3, 18), C.label('seen from Earth', () => [-2.6, YB + .3, 1], 'cyan', 2, 12)] };
    }
  });
  C.missions(time, [
    ['From the edge to A/2 in exactly 2 s.', P => P.s === 0 && P.p === .5 && near(tm(P), 2), { T: 12, s: 0, p: .5 }],
    ['From the middle to A/2 in exactly 1 s.', P => P.s === 1 && P.p === .5 && near(tm(P), 1), { T: 12, s: 1, p: .5 }],
    ['From the middle to 0.71 A in exactly 1 s.', P => P.s === 1 && P.p === PT[2][0] && near(tm(P), 1), { T: 8, s: 1, p: PT[2][0] }],
    ['From one edge to the other in 3 s.', P => P.s === 0 && P.p === -1 && near(tm(P), 3), { T: 6, s: 0, p: -1 }],
    ['From the edge to −A/2 in 3 s.', P => P.s === 0 && P.p === -.5 && near(tm(P), 3), { T: 9, s: 0, p: -.5 }]
  ], { defs: { T: 5, s: 0, p: 0 } });
})();
