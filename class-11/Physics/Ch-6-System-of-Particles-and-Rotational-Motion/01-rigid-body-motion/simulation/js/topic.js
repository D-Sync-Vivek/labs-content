/* Unit 1: Rigid body motion */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, D, TAU } = C;
  const KD = ['Sliding only', 'Turning about a pin', 'Sliding and turning'];
  C.activity({
    nav: 'Slide or turn', title: 'Two basic motions of a rigid body', env: 'studio', cam: { w: 9.6, h: 6.2, target: [0, .2, .3], dir: C.TOP },
    explain: 'A rigid body keeps its shape: the distance between any two of its points never changes. Watch the velocities of three marked points while the plate slides, turns about a pin, or does both.',
    params: [choice('k', 'Motion', KD.map((q, i) => [i, ['Slide', 'Turn', 'Both'][i]]), 0), range('v', 'Speed of sliding', .5, 1.5, .25, 1, 'm/s', 2), range('w', 'Rate of turning', .5, 3, .5, 1.5, 'rad/s', 1)],
    reads: { a: 'Speed of A', b: 'Speed of B', c: 'Speed of the centre C', d: 'Distance A to B' },
    steps: ['Compare the three arrows when the plate only slides.', 'Turn it about the pin. Which point is slowest?', 'Combine both. Does the distance A to B ever change?'],
    remember: ['Pure translation: at any instant all points have the same velocity.', 'Rotation about a fixed axis: every point moves in a circle about the axis.', 'Any motion of a free rigid body is a translation, or a translation plus a rotation.', 'No real body is perfectly rigid, but steel beams or wheels come close.'],
    note: 'Seen from above. One square is 1 m. In "Turn", the plate is pinned at its left end.',
    auto: [[{ k: 0, v: 1, w: 1.5 }, 'Sliding: A, B and C have equal velocities.'], [{ k: 1, v: 1, w: 1.5 }, 'Turning: far points are faster, the pin is at rest.'], [{ k: 2, v: 1, w: 1.5 }, 'Both together: three different velocities.']],
    make(root) {
      const p = C.plane(root, { x0: -6, x1: 6, y0: -4, y1: 4, k: .66, tone: 'ice', nums: false }), g = C.group(root), s = C.group(g), k = p.k; s.rotation.x = -Math.PI / 2; s.position.y = .1; C.slab(s, [[-1.2, -.6], [1.2, -.6], [1.2, .2], [.6, .6], [-1.2, .6]].map(q => q.map(v => v * k)), .16, M.paint(0xe07a3a)); const PT = [[1.05, -.45], [-1.05, .4], [0, 0]], col = [0xffd24a, 0x7fe3ff, 0xffffff], pin = add(root, K.cyl(.09, .09, .45, 20), M.metal()), b = PT.map((q, i) => { const m = C.ball(root, col[i], .08); return m; }), ar = PT.map((q, i) => p.arrow(col[i], .045)), tr = PT.map((q, i) => p.dots(90, col[i], .022)), ln = p.line(0xffffff, .014); let S = [], V = [];
      const at = (P, t, q) => { const a = P.k ? P.w * t : 0, r = P.k === 1 ? C.rotv(q[0] + 1.05, q[1], a) : C.rotv(q[0], q[1], a), o = P.k === 1 ? [-1.05, 0] : [-3 + P.v * t, -.3]; return { p: [o[0] + r[0], o[1] + r[1]], v: [(P.k === 1 ? 0 : P.v) - (P.k ? P.w * r[1] : 0), P.k ? P.w * r[0] : 0] }; };
      return { dur: () => 4, draw(t, P) { const c = at(P, t, [0, 0]); p.set(g, c.p[0], c.p[1], P.k ? P.w * t : 0); S = PT.map(q => at(P, t, q)); pin.visible = P.k === 1; pin.position.set(...p.at(-1.05, 0, .2)); S.forEach((q, i) => { b[i].position.set(...p.at(q.p[0], q.p[1], .24)); ar[i].set(q.p[0], q.p[1], q.v[0] * .55, q.v[1] * .55, .34); tr[i].put(Math.floor(t / 4 * 88) + 1, j => at(P, j * 4 / 88, PT[i]).p); }); ln.set(...S[0].p, ...S[1].p, .24); V = S.map(q => Math.hypot(...q.v)); },
        read: (t, P) => [{ a: F(V[0], 2) + ' m/s', b: F(V[1], 2) + ' m/s', c: F(V[2], 2) + ' m/s', d: F(Math.hypot(S[0].p[0] - S[1].p[0], S[0].p[1] - S[1].p[1]), 2) + ' m, always' }, P.k ? 'motion' : 'rest', KD[P.k], P.k === 0 ? 'All points have the same velocity.' : P.k === 1 ? 'Speed = rate of turning × distance from the pin.' : 'Each velocity is the sliding velocity plus the turning velocity.'],
        labels: ['A', 'B', 'C'].map((n, i) => p.lab(n, () => [...S[i].p, .3], i === 0 ? 'amber' : i === 1 ? 'cyan' : undefined, 3, -20)) };
    }
  });

  const roll = {
    nav: 'Rolling wheel', title: 'One wheel, many speeds', env: 'city', cam: { w: 10.4, h: 4.6, target: [0, 1.25, 0], dir: C.SIDE },
    explain: 'A rolling wheel slides forward and turns at the same time. A red mark sits on its rim. How fast does the mark move over the ground when it is at the bottom, at the side or at the top?',
    params: [range('v', 'Speed of the wheel\'s centre', 1, 4, 1, 2, 'm/s'), range('q', 'Angle turned since the mark touched the road', 0, 330, 30, 120, '°')],
    reads: { s: 'Speed of the mark', c: 'Speed of the centre', w: 'Rate of turning ω', d: 'Direction of the mark' },
    steps: ['Let the mark finish at the very bottom. How fast is it?', 'Now let it finish at the top.', 'Add the two arrows, sliding and turning, by eye.'],
    remember: ['Rolling without slipping: v(centre) = ωR.', 'Velocity of a rim point = v of the centre + v from turning. Both have size v.', 'Contact point: the two cancel, speed 0. Top: they add, speed 2v.', 'In general the speed is 2v sin(φ/2), with φ the angle since contact.'],
    note: 'Wheel radius 0.5 m, drawn large. The yellow dots show the path of the mark, a cycloid. Slow motion.',
    auto: [[{ v: 2, q: 180 }, 'At the top: twice the speed, 4 m/s.'], [{ v: 2, q: 0 }, 'At the bottom: at rest for an instant.'], [{ v: 2, q: 90 }, 'At the back: 45° upwards, 2.8 m/s.'], [{ v: 2, q: 60 }, 'At 60°: as fast as the centre.']],
    make(root) {
      const R = 1.05, L = TAU * R; C.road(root, 2, 60, 0); const w = C.wheel(root, R), b = C.ball(root, 0xd9302b, .1), tr = C.dots(root, 160, 0xffd24a, .028), vs = C.force(root, 0xffffff, () => F(sp, 1) + ' m/s', .055), v1 = C.force(root, 0x5ab0ff, 'sliding', .04), v2 = C.force(root, 0x3ee08a, 'turning', .04), vc = C.force(root, 0x5ab0ff, 'centre', .045); let sp = 0, now = 0;
      const pt = (P, u) => { const x = -3.9 + u * L, f = P.q * D + (u - 1) * TAU; return { x, f, p: [x - Math.sin(f) * R, R + .06 - Math.cos(f) * R] }; };
      return { dur: () => 3.6, draw(t, P) { const u = K.clamp((t - .2) / 3, 0, 1), s = pt(P, u), k = .27 * P.v; now = s.f; w.position.set(s.x, R + .06, 0); w.rotation.z = -s.f; b.position.set(s.p[0], s.p[1], .14); tr.set(Math.floor(u * 158) + 1, i => { const q = pt(P, i / 158).p; return [q[0], q[1], .2]; }); sp = 2 * P.v * Math.abs(Math.sin(s.f / 2)); vs.put(...s.p, .3, k * (1 - Math.cos(s.f)) || .001, k * Math.sin(s.f)); v1.put(...s.p, .25, k, 0); v2.put(...s.p, .25, -k * Math.cos(s.f), k * Math.sin(s.f)); vc.put(s.x, R + .06, .3, k, 0); if (sp < .02) vs.visible = false; },
        read: (t, P, done) => { const q = Math.round(((now / D) % 360 + 360) % 360), a = Math.atan2(Math.sin(now), 1 - Math.cos(now)) / D; return [{ s: F(sp, 2) + ' m/s', c: P.v + ' m/s', w: F(P.v / .5, 0) + ' rad/s', d: sp < .02 ? 'at rest' : `${F(Math.abs(a), 0)}° ${a > .5 ? 'upwards' : a < -.5 ? 'downwards' : 'forwards'}` }, done ? 'rest' : 'info', done ? `Mark at ${q}°: ${F(sp, 2)} m/s` : 'Rolling', sp < .02 ? 'The point touching the road is at rest. This is why the wheel does not skid.' : `2 × ${P.v} × sin(${F(q / 2, 0)}°) = ${F(sp, 2)} m/s.`]; },
        labels: [vs.lab(undefined, 4, 12), v1.lab('cyan', 1, -24), v2.lab('cyan', 1, 10), vc.lab('cyan', 2, 8)] };
    }
  };
  C.activity(roll);

  const BD = [['Ceiling fan', 'fixed in space', 'a whole line: the axis', 'a circle'], ['Swinging table fan', 'swings from side to side', 'only one point: the pivot', 'a winding path on a sphere'], ['Spinning top', 'moves round a cone', 'only one point: the tip', 'a winding path on a sphere']];
  C.activity({
    nav: 'What stays fixed', title: 'Fixed axis or fixed point?', env: 'lab', cam: { w: 8.4, h: 5.2, target: [0, 2.1, 0], dir: [.12, .2, 1] },
    explain: 'All three bodies turn, but not in the same way. For a ceiling fan the axis stays put. For a swinging table fan or a spinning top, only one point stays fixed and the axis itself moves.',
    params: [choice('k', 'Body', BD.map((q, i) => [i, q[0]]), 0), range('s', 'Turns per second', .5, 2.5, .5, 1.5, '', 1)],
    reads: { x: 'The axis', f: 'What stays fixed', p: 'Path of a marked point', r: 'Axis goes round in' },
    steps: ['Watch the end of the white axis in all three cases.', 'Spin the top faster. Does its axis go round faster or slower?', 'Find more examples of each kind at home.'],
    remember: ['Rotation about a fixed axis is the main case in this chapter.', 'If only one point is fixed, the axis can change direction with time.', 'The axis of a tilted spinning top moves round the vertical. This is called precession.', 'Faster spin means slower precession.'],
    note: 'Yellow dots: path of the axis end. The white bar only shows the axis.',
    auto: [[{ k: 0, s: 1.5 }, 'Ceiling fan: the axis does not move.'], [{ k: 1, s: 1.5 }, 'Table fan: the axis swings.'], [{ k: 2, s: 1.5 }, 'Top: the axis draws a cone.'], [{ k: 2, s: 2.5 }, 'Faster spin: slower round the cone.']],
    make(root) {
      const G3 = [0, 1, 2].map(() => C.group(root)), ax = C.stick(root, 0xffffff, .022), tr = C.dots(root, 200, 0xffd24a, .03), mk = C.ball(root, 0xd9302b, .07), cl = C.curl(root, 0x3ee0c4, .55, .03);
      const blades = (g, R, n, m) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; add(g, K.rbox(R * .72, .26, .03, .01), i ? m : M.paint(0xe0a92e), [Math.cos(a) * R * .6, Math.sin(a) * R * .6, 0], [.25 * Math.cos(a), .25 * Math.sin(a), a]); } add(g, K.cyl(.17, .17, .2, 32), M.metal(), null, [Math.PI / 2, 0, 0]); };
      add(G3[0], K.box(4.6, .12, 2.4), M.satin(0xcfd6df), [0, 4.35, 0]); add(G3[0], K.cyl(.05, .05, 1, 12), M.metal(), [0, 3.8, 0]); const f0 = C.group(G3[0]); f0.position.y = 3.2; const f0i = C.group(f0); f0i.rotation.x = -Math.PI / 2; blades(f0i, 1.6, 3, M.wood());
      add(G3[1], K.cyl(.55, .6, .1, 48), M.dark(), [0, .05, 0]); add(G3[1], K.cyl(.05, .05, 2, 14), M.metal(), [0, 1.05, 0]); const f1 = C.group(G3[1]); f1.position.y = 2.15; add(f1, K.cyl(.2, .16, .45, 28), M.satin(0xf4f1ea), [0, 0, -.1], [Math.PI / 2, 0, 0]); const f1s = C.group(f1); f1s.position.z = .3; blades(f1s, .95, 4, M.paint(0x2f7df0)); for (const z of [.12, .46]) for (const r of [1.05, .7, .35]) add(f1, new T.TorusGeometry(r, .012, 8, 60), M.metal(), [0, 0, z]);
      add(G3[2], K.cyl(.5, .6, .5, 40), M.satin(0x566274), [0, .25, 0]); const f2 = C.group(G3[2]), f2t = C.group(f2), f2s = C.group(f2t); f2.position.y = .52; f2t.rotation.z = -.38; add(f2s, K.lathe ? new T.ConeGeometry(.95, 1.1, 48) : new T.ConeGeometry(.95, 1.1, 48), M.paint(0xd9483b), [0, .56, 0], [Math.PI, 0, 0]); add(f2s, K.cyl(.96, .96, .16, 48), M.paint(0x2f7df0), [0, 1.16, 0]); add(f2s, K.box(1.8, .03, .2), M.paint(0xe0a92e), [0, 1.25, 0]); add(f2s, K.cyl(.05, .05, .7, 14), M.metal(), [0, 1.55, 0]);
      const Om = P => 2.4 / P.s, end = (P, t) => P.k === 0 ? [0, 2.35, 0] : P.k === 1 ? [Math.sin(.65 * Math.sin(t * .9)) * 1.75, 2.15, Math.cos(.65 * Math.sin(t * .9)) * 1.75] : [Math.sin(.38) * 2.5 * Math.cos(Om(P) * t), .52 + 2.5 * Math.cos(.38), -Math.sin(.38) * 2.5 * Math.sin(Om(P) * t)], v = new T.Vector3();
      return { dur: () => 7, draw(t, P) { G3.forEach((g, i) => { g.visible = i === P.k; }); const a = P.s * TAU * t; f0i.rotation.z = a; f1.rotation.y = .65 * Math.sin(t * .9); f1s.rotation.z = a; f2.rotation.y = Om(P) * t; f2s.rotation.y = a; const e = end(P, t); ax.to(P.k === 0 ? [0, 4.3, 0] : P.k === 1 ? [0, 2.15, 0] : [0, .52, 0], e); tr.set(Math.floor(t / 7 * 198) + 1, i => end(P, i * 7 / 198)); const h = [f0i, f1s, f2s][P.k]; root.updateMatrixWorld(true); v.set(...[[1.52, 0, .05], [.9, 0, .05], [.9, 1.28, 0]][P.k]); h.localToWorld(v); mk.position.copy(root.worldToLocal(v)); cl.position.set(...e); cl.rotation.set(-Math.PI / 2, 0, 0); if (P.k === 1) cl.rotation.set(0, f1.rotation.y, 0); if (P.k === 2) { cl.rotation.set(-Math.PI / 2, 0, 0); } cl.go(1); },
        read: (t, P) => [{ x: BD[P.k][1], f: BD[P.k][2], p: BD[P.k][3], r: P.k === 2 ? F(TAU / Om(P), 1) + ' s' : P.k ? 'swings to and fro' : 'does not move' }, P.k ? 'motion' : 'rest', P.k ? 'One point fixed, the axis moves' : 'Rotation about a fixed axis', BD[P.k][0] + ': the axis is ' + ['fixed in space.', 'carried along as the fan head swings.', 'slowly carried round the vertical while the top spins.'][P.k]],
        labels: [C.label('axis', () => ax.visible ? [ax.position.x, ax.position.y, ax.position.z] : [0, 0, 0], undefined, 1, 0), C.label('marked point', () => mk.position.toArray(), 'amber', 2, 12)] };
    }
  });
  C.missions(roll, [
    ['Let the clip end when the mark is at rest for an instant, at 3 m/s.', P => P.q === 0 && P.v === 3, { v: 3, q: 0 }],
    ['Make the mark move at 6 m/s while the wheel rolls at 3 m/s.', P => P.v === 3 && P.q === 180, { v: 3, q: 180 }],
    ['Make the mark exactly as fast as the centre.', P => P.q === 60 || P.q === 300, { q: 60 }],
    ['Let the mark move at 45° upwards.', P => P.q === 90, { q: 90 }],
    ['Reach the greatest rim speed possible here.', P => P.v === 4 && P.q === 180, { v: 4, q: 180 }]
  ], { defs: { v: 2, q: 150 } });
})();
