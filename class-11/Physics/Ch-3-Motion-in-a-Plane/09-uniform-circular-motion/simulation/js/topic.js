/* Unit 9: Uniform circular motion */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, TAU, D, num, sgn } = C;
  const disc = (root, r, h, y, a = 0xa83228, b = 0xb3aa98) => { const g = C.group(root), t = K.canvasTex(1024, 1024, (c, w) => { for (let i = 0; i < 16; i++) { c.fillStyle = '#' + (i % 2 ? a : b).toString(16).padStart(6, '0'); c.beginPath(); c.moveTo(w / 2, w / 2); c.arc(w / 2, w / 2, w / 2, i * TAU / 16, (i + 1) * TAU / 16); c.fill(); } }); add(g, K.cyl(r, r, h, 90), M.metal(0x8d99a6, .4), [0, y - h / 2 - .002, 0]); add(g, new T.CircleGeometry(r, 90).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: t, roughness: .7 }), [0, y, 0]); return g; };
  const rk = .52, ride = {
    nav: 'Merry-go-round', title: 'Steady speed, yet accelerating', env: 'park', cam: { w: 9, h: 6.2, target: [0, .4, .4], dir: C.TOP },
    explain: 'The rider goes round at constant speed. The blue velocity arrow keeps turning, so the velocity changes. The pink arrow shows the acceleration: always towards the centre.',
    params: [range('r', 'Distance from the centre, R', 1, 5, .5, 4, 'm', 1), range('T', 'Time for one turn, T', 4, 12, 1, 8, 's')],
    reads: { w: 'Angular speed ω = 2π ÷ T', v: 'Speed v = ωR', a: 'Acceleration v² ÷ R', f: 'Frequency 1 ÷ T' },
    steps: ['Follow both arrows for a full turn.', 'Halve T. What happens to v and to a?', 'Move outward at the same T. What grows?'],
    remember: ['Angular speed ω = Δθ/Δt = 2π/T = 2πf. Speed v = ωR.', 'Centripetal acceleration a = v²/R = ω²R = 4π²f²R, towards the centre.', 'v is along the tangent, a is along the radius. They are at 90°.', 'a has constant size but changing direction, so it is not a constant vector.'],
    note: 'The graph shows the x and y parts of the velocity. Their combined size never changes.',
    auto: [[{ r: 4, T: 8 }, '4 m, 8 s: 3.1 m/s and 2.5 m/s².'], [{ r: 4, T: 4 }, 'Half the time: double v, four times a.'], [{ r: 2, T: 8 }, 'Half the radius at the same T: half v, half a.']],
    make(root) {
      const base = disc(root, 5.4 * rk, .14, .3), p = C.plane(root, { x0: -6, x1: 6, y0: -6, y1: 6, k: rk, nums: false, tone: 'turf', frame: false, c: [0, .02, 0] }); add(base, K.cyl(.12, .16, 1, 24), M.paint(0xe0a92e), [0, .8, 0]); add(base, new T.SphereGeometry(.2, 24, 18), M.paint(0x2f7df0), [0, 1.4, 0]); add(root, K.cyl(3.1, 3.2, .12, 90), M.dark(), [0, .1, 0]); const man = C.person(root, 'student'), v = p.arrow(0x5ab0ff, .06), a = p.arrow(0xff5fd2, .06), rr = p.line(0xffffff, .015), ring = p.dots(90, 0xffd24a, .03, .32), arc = p.arc(0x3ee0c4, .03), graph = C.graph('Velocity components against time'); man.g.scale.setScalar(.62); let P0 = null, th = 0, w = 1, V = 1, A = 1, q = 0;
      return { chart: graph, dur: P => P.T, draw(t, P) { P0 = P; q = Math.min(t, P.T); w = TAU / P.T; V = w * P.r; A = w * w * P.r; th = w * q; base.rotation.y = th; const x = P.r * Math.cos(th), y = P.r * Math.sin(th), n = p.at(x, y, 0); man.put(n[0], .3, n[2], { face: th + Math.PI / 2 }); man.walk(0, 0); ring.put(90, i => [Math.cos(i / 90 * TAU) * P.r, Math.sin(i / 90 * TAU) * P.r]); v.set(x, y, -Math.sin(th) * V * .6, Math.cos(th) * V * .6, .95); a.set(x, y, -Math.cos(th) * A * .38, -Math.sin(th) * A * .38, .95); rr.set(0, 0, x, y, .36);
          graph.draw({ x0: 0, x1: P.T, y0: -8, y1: 8, xl: 't (s)', yl: 'velocity (m/s)', lines: [[k => -V * Math.sin(w * k), '#ff7d6e', 'x part'], [k => V * Math.cos(w * k), '#5ab0ff', 'y part'], [() => V, '#ffffff', 'speed', [8, 8]]], dots: [[q, -V * Math.sin(th), '#ff7d6e'], [q, V * Math.cos(th), '#5ab0ff']] }); },
        read: (t, P) => [{ w: F(w, 2) + ' rad/s', v: F(V, 2) + ' m/s', a: F(A, 2) + ' m/s²', f: F(1 / P.T, 3) + ' Hz' }, 'motion', `Turned ${F(th / D, 0)}°: v = ${C.ij(-V * Math.sin(th), V * Math.cos(th))} m/s`, `The speed is always ${F(V, 2)} m/s. Only the direction changes, at ${F(w / D, 0)}° every second.`],
        labels: [p.lab('v', () => [P0.r * Math.cos(th) - Math.sin(th) * V * .6, P0.r * Math.sin(th) + Math.cos(th) * V * .6, .95], 'cyan', 3, 8), p.lab('a', () => [(P0.r - A * .38) * Math.cos(th), (P0.r - A * .38) * Math.sin(th), .95], 'amber', 3, 8), p.lab('R', () => [P0.r * Math.cos(th) * .5, P0.r * Math.sin(th) * .5, .36], undefined, 1, -20)] };
    }
  };
  C.activity(ride);

  C.activity({
    nav: 'Where a = v²/R comes from', title: 'Subtract two velocities', env: 'studio', cam: { w: 11.4, h: 6, target: [.1, .2, .4], dir: C.TOP },
    explain: 'Take the velocities at two moments, bring their tails together and subtract. The change Δv divided by Δt is the average acceleration. Shrink the angle and it becomes v²/R towards the centre.',
    params: [range('v', 'Speed v', 2, 5, 1, 4, 'm/s'), range('r', 'Radius R', 2, 4, .5, 4, 'm', 1), choice('q', 'Angle turned Δθ', [[120, '120°'], [90, '90°'], [60, '60°'], [30, '30°'], [10, '10°']], 90)],
    reads: { d: '|Δv| = 2v sin(Δθ ÷ 2)', t: 'Δt = RΔθ ÷ v', a: '|Δv| ÷ Δt', c: 'v² ÷ R' },
    steps: ['Start with 120° and compare the last two readings.', 'Go down to 10°.', 'Which way does Δv point, seen from the middle of the arc?'],
    remember: ['Speed is constant, but Δv = v₂ − v₁ is not zero.', 'The triangle of velocities is similar to the triangle of positions: |Δv|/v = |Δr|/R.', 'Divide by Δt and let Δt → 0: a = v²/R.', 'Δv drawn from the middle of the arc points to the centre.'],
    note: 'Left: the track. Right: the velocities with their tails together.',
    auto: [[{ v: 4, r: 4, q: 120 }, '120°: 3.31, still below v²/R = 4.'], [{ v: 4, r: 4, q: 60 }, '60°: 3.82.'], [{ v: 4, r: 4, q: 30 }, '30°: 3.95.'], [{ v: 4, r: 4, q: 10 }, '10°: 3.99, practically v²/R.']],
    make(root) {
      const L = C.plane(root, { x0: -5.5, x1: 5.5, y0: -5.5, y1: 5.5, k: .44, nums: false, c: [-2.5, .06, 0] }), R = C.plane(root, { x0: -5.5, x1: 5.5, y0: -5.5, y1: 5.5, k: .44, nums: false, c: [2.7, .06, 0] }), ring = L.dots(90, 0x7f93b5, .025), arc = L.dots(60, 0xffd24a, .04), car = C.puck(root, 0xe0a92e, .15), a1 = L.arrow(0x5ab0ff, .055), a2 = L.arrow(0x3ee0c4, .055), dm = L.arrow(0xff5fd2, .055), r1 = L.line(0xffffff, .01), r2 = L.line(0xffffff, .01), b1 = R.arrow(0x5ab0ff, .06), b2 = R.arrow(0x3ee0c4, .06), dv = R.arrow(0xff5fd2, .065); let P0 = null, s = 0, m = 0; const A0 = P => (90 - P.q / 2) * D - Math.PI / 2 + Math.PI / 4;
      return { dur: () => 5.4, draw(t, P) { P0 = P; const a = A0(P), g = P.q * D, u = K.smooth(t / 1.8), th = a + g * u; ring.put(90, i => [Math.cos(i / 90 * TAU) * P.r, Math.sin(i / 90 * TAU) * P.r]); const n = Math.max(1, Math.round(60 * u)); arc.put(n, i => [Math.cos(a + g * u * i / n) * P.r, Math.sin(a + g * u * i / n) * P.r]); L.set(car, Math.cos(th) * P.r, Math.sin(th) * P.r, 0, .02); const V = b => [-Math.sin(b) * P.v * .7, Math.cos(b) * P.v * .7]; const v1 = V(a), v2 = V(a + g), vt = V(th); a1.set(Math.cos(a) * P.r, Math.sin(a) * P.r, ...v1, .2); a2.set(Math.cos(th) * P.r, Math.sin(th) * P.r, ...vt, .28); r1.set(0, 0, Math.cos(a) * P.r, Math.sin(a) * P.r, .1); r2.set(0, 0, Math.cos(th) * P.r, Math.sin(th) * P.r, .1); const f = K.smooth((t - 2) / .9); b1.set(0, 0, v1[0] * 1.35 * f, v1[1] * 1.35 * f, .16); b2.set(0, 0, v2[0] * 1.35 * f, v2[1] * 1.35 * f, .2); s = K.smooth((t - 3.1) / .8); dv.set(v1[0] * 1.35, v1[1] * 1.35, (v2[0] - v1[0]) * 1.35 * s, (v2[1] - v1[1]) * 1.35 * s, .26); m = K.smooth((t - 4.1) / .8); const c = a + g / 2; dm.set(Math.cos(c) * P.r, Math.sin(c) * P.r, (v2[0] - v1[0]) * m, (v2[1] - v1[1]) * m, .36); if (s < .01) dv.visible = false; if (m < .01) dm.visible = false; },
        read: (t, P, done) => { const g = P.q * D, d = 2 * P.v * Math.sin(g / 2), dt = P.r * g / P.v, a = d / dt, c = P.v * P.v / P.r; return [{ d: F(d, 2) + ' m/s', t: F(dt, 2) + ' s', a: F(a, 2) + ' m/s²', c: F(c, 2) + ' m/s²' }, done ? 'rest' : 'info', t < 2 ? 'Moving along the arc' : t < 3.1 ? 'Tails together' : done ? `Average ${F(a, 2)}, limit ${F(c, 2)} m/s²` : 'Δv = v₂ − v₁', a / c > .99 ? 'For such a small angle the average equals v²/R almost exactly.' : `The average is ${F(a / c * 100, 0)}% of v²/R. Make the angle smaller.`]; },
        labels: [L.lab('v₁', () => { const a = A0(P0); return [Math.cos(a) * P0.r - Math.sin(a) * P0.v * .7, Math.sin(a) * P0.r + Math.cos(a) * P0.v * .7, .2]; }, 'cyan', 2, 8), L.lab(() => P0.q > 20 ? 'v₂' : '', () => { const a = A0(P0) + P0.q * D; return [Math.cos(a) * P0.r - Math.sin(a) * P0.v * .7, Math.sin(a) * P0.r + Math.cos(a) * P0.v * .7, .28]; }, undefined, 2, 8), R.lab(() => s > .5 ? 'Δv' : '', () => { const a = A0(P0), b = a + P0.q * D, k = P0.v * .7 * 1.35 / 2; return [-(Math.sin(a) + Math.sin(b)) * k, (Math.cos(a) + Math.cos(b)) * k, .3]; }, 'amber', 3, 10), L.lab(() => m > .5 ? 'Δv to centre' : '', () => { const c = A0(P0) + P0.q * D / 2; return [Math.cos(c) * P0.r, Math.sin(c) * P0.r, .4]; }, 'amber', 2, 10), L.lab('centre', () => [0, 0, .1], undefined, 1, -20)] };
    }
  });

  C.activity({
    nav: 'Same spin or same speed', title: 'Is the outer rider pulled harder?', env: 'workshop', cam: { w: 9.2, h: 6.2, target: [0, .4, .4], dir: C.TOP },
    explain: 'Two riders at different radii. Put them on one turning disc, so both share ω. Or let them drive separate tracks at the same speed v. The answer about acceleration flips.',
    params: [choice('m', 'The two riders share', [[0, 'the same ω (one disc)'], [1, 'the same speed v']], 0), range('v', 'Speed of the inner rider', 1, 3, .5, 2, 'm/s', 1), range('a', 'Inner radius', 2, 3, .5, 2, 'm', 1), range('b', 'Outer radius', 3.5, 5, .5, 4, 'm', 1)],
    reads: { w: 'ω inner, outer', v: 'v inner, outer', a: 'a inner, outer', r: 'a outer ÷ a inner' },
    steps: ['Same ω: who has the larger acceleration?', 'Same v: who has it now?', 'Choose the right formula: ω²R or v²/R?'],
    remember: ['Same ω: a = ω²R, so a grows with R.', 'Same v: a = v²/R, so a falls with R.', 'Both formulas are true. Use the one whose other quantity is held fixed.'],
    note: 'Textbook insect: groove of radius 12 cm, 7 turns in 100 s. ω = 0.44 rad/s, v = 5.3 cm/s, a = 2.3 cm/s².',
    auto: [[{ m: 0, v: 2, a: 2, b: 4 }, 'One disc: the outer a is double.'], [{ m: 1, v: 2, a: 2, b: 4 }, 'Same speed: the outer a is half.'], [{ m: 0, v: 3, a: 2, b: 5 }, 'Faster spin, bigger gap.']],
    make(root) {
      const base = disc(root, 5.4 * rk, .14, .26, 0x2f5a85, 0x9aa7b5), dark = add(root, K.cyl(5.4 * rk, 5.4 * rk, .12, 90), M.matte(0x3a4252), [0, .2, 0]), p = C.plane(root, { x0: -6, x1: 6, y0: -6, y1: 6, k: rk, nums: false, tone: 'town', c: [0, .03, 0] }), c1 = C.auto(root, 0xd9483b, .15, 'student'), c2 = C.auto(root, 0x2f9d6b, .15, 'friend'), o1 = p.dots(90, 0xffffff, .02, .25), o2 = p.dots(90, 0xffffff, .02, .25), v1 = p.arrow(0x5ab0ff, .05), v2 = p.arrow(0x5ab0ff, .05), a1 = p.arrow(0xff5fd2, .055), a2 = p.arrow(0xff5fd2, .055), graph = C.graph('Acceleration against radius'); let P0 = null, S = null, t1 = 0, t2 = 0; add(root, K.cyl(.1, .12, .3, 24), M.metal(), [0, .4, 0]);
      const calc = P => { const w1 = P.v / P.a, w2 = P.m ? P.v / P.b : w1; return { w1, w2, u1: P.v, u2: w2 * P.b, a1: w1 * P.v, a2: w2 * w2 * P.b }; };
      return { chart: graph, dur: P => Math.min(14, TAU / calc(P).w2), draw(t, P) { P0 = P; S = calc(P); t1 = S.w1 * t; t2 = S.w2 * t; base.visible = !P.m; dark.visible = !!P.m; base.rotation.y = t1; const go = (c, r, th, o, v, a, V, A) => { const x = r * Math.cos(th), y = r * Math.sin(th); p.set(c.box, x, y, th + Math.PI / 2, .24); c.roll(P.m ? r * th * rk / .15 : 0); o.put(90, i => [Math.cos(i / 90 * TAU) * r, Math.sin(i / 90 * TAU) * r]); v.set(x, y, -Math.sin(th) * V * .6, Math.cos(th) * V * .6, .75); a.set(x, y, -Math.cos(th) * A * .38, -Math.sin(th) * A * .38, .82); }; go(c1, P.a, t1, o1, v1, a1, S.u1, S.a1); go(c2, P.b, t2, o2, v2, a2, S.u2, S.a2);
          graph.draw({ x0: 0, x1: 5.5, y0: 0, y1: 12, xl: 'radius (m)', yl: 'a (m/s²)', lines: [[r => P.m ? (r < .3 ? 30 : P.v * P.v / r) : S.w1 * S.w1 * r, '#ff9be3', P.m ? 'v²/R' : 'ω²R']], dots: [[P.a, S.a1, '#ff7d6e'], [P.b, S.a2, '#5fe0a0']] }); },
        read: (t, P) => [{ w: `${F(S.w1, 2)}, ${F(S.w2, 2)} rad/s`, v: `${F(S.u1, 1)}, ${F(S.u2, 1)} m/s`, a: `${F(S.a1, 2)}, ${F(S.a2, 2)} m/s²`, r: F(S.a2 / S.a1, 2) }, 'motion', S.a2 > S.a1 ? 'The outer rider accelerates more' : 'The inner rider accelerates more', P.m ? 'Same v: the tighter circle turns the velocity faster, so a = v²/R is larger inside.' : 'Same ω: the outer rider is faster, and a = ω²R is larger outside.'],
        labels: [p.lab(() => 'a ' + F(S.a1, 1), () => [P0.a * Math.cos(t1), P0.a * Math.sin(t1), .8], 'amber', 3, 14), p.lab(() => 'a ' + F(S.a2, 1), () => [P0.b * Math.cos(t2), P0.b * Math.sin(t2), .8], 'amber', 3, 14)] };
    }
  });
  const v = P => TAU * P.r / P.T;
  C.missions(ride, [
    ['Give the rider at R = 4 m a speed of 3.14 m/s.', P => P.r === 4 && P.T === 8, { r: 4, T: 8 }],
    ['Get the greatest centripetal acceleration.', P => P.r === 5 && P.T === 4, { r: 5, T: 4 }],
    ['Get the smallest speed possible.', P => P.r === 1 && P.T === 12, { r: 1, T: 12 }],
    ['Turn with ω = π/3 rad/s at R = 3 m.', P => P.r === 3 && P.T === 6, { r: 3, T: 6 }],
    ['Move at 3.14 m/s again, this time at R = 5 m.', P => P.r === 5 && P.T === 10, { r: 5, T: 10 }]
  ], { defs: { r: 2.5, T: 7 } });
})();
