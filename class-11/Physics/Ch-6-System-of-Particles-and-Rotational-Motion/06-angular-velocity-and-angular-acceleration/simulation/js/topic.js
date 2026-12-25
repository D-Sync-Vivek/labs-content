/* Unit 6: Angular velocity and angular acceleration */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, D, TAU } = C;
  C.activity({
    nav: 'Merry-go-round', title: 'Same ω, different speeds', env: 'park', cam: { w: 8.4, h: 5.2, target: [0, .9, 0], dir: [0, .62, 1] },
    explain: 'Two friends ride on the same platform, one near the middle and one near the edge. Both turn through the same angle in the same time. Who travels faster?',
    params: [range('w', 'Angular velocity ω', .5, 3, .5, 1, 'rad/s', 1), range('a', 'Red: distance from the axis', .5, 2.5, .5, 1, 'm', 1), range('b', 'Green: distance from the axis', .5, 2.5, .5, 2.5, 'm', 1)],
    reads: { q: 'Angle turned by both', a: 'Speed of red', b: 'Speed of green', t: 'Time for one turn' },
    steps: ['Compare the angles, then the lengths of the dotted paths.', 'Put both at the same distance. What is equal now?', 'Double ω. What happens to both speeds?'],
    remember: ['ω = dθ/dt, measured in rad/s. It is the same for all points of a rigid body.', 'v = ωr: the speed grows with distance from the axis.', 'One turn = 2π rad, so T = 2π/ω.', 'Points on the axis have v = 0.'],
    note: 'The platform is 6 m wide.',
    auto: [[{ w: 1, a: 1, b: 2.5 }, 'Red 1 m/s, green 2.5 m/s.'], [{ w: 2, a: 1, b: 2.5 }, 'Double ω: both twice as fast.'], [{ w: 1, a: 2, b: 2 }, 'Same distance: same speed.']],
    make(root) {
      const d = C.turn(root, 3, .22, 0xd98a3b, 0xf0e2c4, 12), ps = ['student', 'friend'].map(k => C.person(root, k)), va = C.force(root, 0xff5a4a, () => F(S.va, 1) + ' m/s', .055), vb = C.force(root, 0x2f9e58, () => F(S.vb, 1) + ' m/s', .055), ta = C.dots(root, 170, 0xff5a4a, .03), tb = C.dots(root, 170, 0x2fd06a, .03); d.position.y = .2; add(root, K.cyl(.08, .08, 1.6, 20), M.paint(0x2f7df0), [0, 1.1, 0]); add(root, new T.SphereGeometry(.14, 24, 16), M.paint(0xe0a92e), [0, 1.95, 0]); let S = {};
      return { dur: () => 6, draw(t, P) { const y = .31, q = P.w * t; d.rotation.y = q; S = { q, va: P.w * P.a, vb: P.w * P.b }; [[P.a, 0], [P.b, P.a === P.b ? 1 : 0]].forEach(([r, o], i) => { const a = q - .4 - o, x = Math.cos(a) * r, z = -Math.sin(a) * r, m = ps[i]; m.put(x, y, z, { face: a + Math.PI / 2 }); m.walk(0, 0); m.g.scale.setScalar(.62); [va, vb][i].put(x, y + .75, z, -Math.sin(a) * P.w * r * .22, 0, -Math.cos(a) * P.w * r * .22); [ta, tb][i].set(Math.min(168, Math.floor(Math.min(q, TAU) * r / .1) + 1), j => { const s = -.4 - o + Math.max(0, q - TAU) + j * .1 / r; return [Math.cos(s) * r, y + .03, -Math.sin(s) * r]; }); }); },
        read: (t, P) => [{ q: `${F(S.q, 2)} rad (${F(S.q / D, 0)}°)`, a: F(S.va, 2) + ' m/s', b: F(S.vb, 2) + ' m/s', t: F(TAU / P.w, 2) + ' s' }, 'rest', S.va === S.vb ? 'Equal speeds' : S.vb > S.va ? 'Green travels faster' : 'Red travels faster', `v = ωr: ${F(P.w, 1)} × ${F(P.a, 1)} = ${F(S.va, 2)} and ${F(P.w, 1)} × ${F(P.b, 1)} = ${F(S.vb, 2)} m/s.`],
        labels: [va.lab('amber', 3, 12), vb.lab('cyan', 3, 12)] };
    }
  });

  const turns = P => (P.a + P.b) / 2 * P.t / 60, al = P => (P.b - P.a) * TAU / 60 / P.t, eng = {
    nav: 'Engine wheel', title: 'Angular acceleration and number of turns', env: 'workshop', cam: { w: 8, h: 4.8, target: [.5, 1.9, 0], dir: [.18, .14, 1] },
    explain: 'The driver changes the speed of an engine wheel steadily. Angular acceleration tells how quickly ω changes. The area under the ω–t line tells how far the wheel has turned.',
    params: [range('a', 'Speed at the start', 0, 1200, 240, 1200, 'rpm'), range('b', 'Speed at the end', 0, 3120, 240, 3120, 'rpm'), range('t', 'Time taken', 4, 20, 4, 16, 's')],
    reads: { q: 'Angular acceleration α', n: 'Turns made', w: 'ω now', r: 'Speed now' },
    steps: ['Change rpm to rad/s: multiply by 2π/60.', 'Find α and the number of turns for the textbook case.', 'End slower than you start. What sign has α?'],
    remember: ['α = dω/dt, measured in rad/s².', 'For steady α: ω = ω₀ + αt and θ = ω₀t + ½αt².', 'Textbook case: 1200 to 3120 rpm in 16 s gives α = 4π rad/s² and 576 turns.', 'For a fixed axis, α points along the axis: with ω when speeding up, against ω when slowing down.'],
    note: 'The wheel on screen makes one turn for every 40 real turns. The clip lasts 5 s.',
    auto: [[{ a: 1200, b: 3120, t: 16 }, 'Textbook case: 12.6 rad/s², 576 turns.'], [{ a: 1200, b: 0, t: 12 }, 'Slowing to rest: 120 turns.'], [{ a: 1200, b: 1200, t: 4 }, 'Steady speed: α = 0, 80 turns.']],
    make(root) {
      const w = C.wheel(root, 1.35, { w: .3, n: 5 }), bd = C.board(root, 1.9, 1, { legs: 1.1 }), graph = C.graph('Angular velocity against time'), cl = C.curl(root, 0x3ee0c4, 1.6, .04, 3.4); w.position.set(-1, 1.75, 0); cl.position.set(-1, 1.75, .1); cl.rotation.z = -.4; bd.position.set(2.5, 2.2, 0); add(root, K.rbox(1.4, .3, 1.1, .05), M.satin(0x566274), [-1, .15, -.1]); add(root, K.box(.3, 1.7, .2), M.satin(0x566274), [-1, .95, -.38]); add(root, K.cyl(.08, .08, .9, 20), M.metal(), [-1, 1.75, -.1], [Math.PI / 2, 0, 0]); let S = {};
      return { chart: graph, dur: () => 5, draw(t, P) { const u = t / 5, s = u * P.t, n = P.a + (P.b - P.a) * u, tn = (P.a * s + (P.b - P.a) * s * s / P.t / 2) / 60; S = { n, tn }; w.rotation.z = tn * TAU / 40; cl.go(1); const mx = Math.ceil(Math.max(P.a, P.b, 480) * TAU / 60 / 50) * 50, f = q => (P.a + (P.b - P.a) * q / P.t) * TAU / 60; graph.draw({ x0: 0, x1: P.t, y0: 0, y1: mx, nx: 4, ny: 4, xl: 't (s)', yl: 'ω (rad/s)', lines: [[f, '#3ee0c4', 'ω']], areas: [[f, 0, s, 'rgba(255,194,46,.35)']], dots: [[s, f(s), '#ffffff']] }); bd.set([[F(n, 0) + ' rpm', .3, '#ffd24a'], [F(tn, 0) + ' turns', .2, '#9db0ce']]); },
        read: (t, P, done) => [{ q: num(al(P), 2) + ' rad/s²', n: F(S.tn, 0) + (done ? '' : ` of ${F(turns(P), 0)}`), w: F(S.n * TAU / 60, 1) + ' rad/s', r: F(S.n, 0) + ' rpm' }, done ? 'rest' : 'info', P.b > P.a ? 'Speeding up' : P.b < P.a ? 'Slowing down' : 'Steady', `Average ${F((P.a + P.b) / 2, 0)} rpm for ${P.t} s = ${F(turns(P), 0)} turns.`],
        labels: [] };
    }
  };
  C.activity(eng);

  C.activity({
    nav: 'Gears and chain', title: 'Linked wheels share the rim speed', env: 'lab', cam: { w: 8.6, h: 4.8, target: [0, 1.9, 0], dir: [.06, .06, 1] },
    explain: 'Two toothed wheels are linked, either directly or by a chain as on a bicycle. Their teeth must pass at the same speed. So the small wheel has to turn faster.',
    params: [choice('k', 'Link', [[0, 'Teeth to teeth'], [1, 'Chain']], 0), range('a', 'Teeth of the left wheel', 12, 36, 6, 24), range('b', 'Teeth of the right wheel', 12, 36, 6, 12), range('w', 'ω of the left wheel', .5, 3, .5, 1, 'rad/s', 1)],
    reads: { w: 'ω of the right wheel', r: 'ratio ω₂ : ω₁', v: 'Speed of the teeth', d: 'Direction' },
    steps: ['Halve the teeth of the right wheel. What happens to its ω?', 'Switch to a chain. What changes, and what stays?', 'Which bicycle gear is best uphill?'],
    remember: ['Linked rims have equal speed: ω₁r₁ = ω₂r₂.', 'So ω₂/ω₁ = N₁/N₂, with N the number of teeth.', 'Direct contact reverses the rotation, a chain keeps it.', 'The vectors ω₁ and ω₂ are opposite for touching gears and parallel for a chain.'],
    note: 'Radius of a wheel: 0.4 cm per tooth. The yellow bars help you count turns.',
    auto: [[{ k: 0, a: 24, b: 12, w: 1 }, 'Half the teeth: twice as fast, reversed.'], [{ k: 1, a: 24, b: 12, w: 1 }, 'Chain: twice as fast, same direction.'], [{ k: 1, a: 12, b: 36, w: 3 }, 'Small drives large: three times slower.']],
    make(root) {
      let A = null, B = null, ka = 0, kb = 0; const ch = C.dots(root, 200, 0xd9dfe6, .045), ca = C.curl(root, 0xffc22e, .3, .03), cb = C.curl(root, 0x5ab0ff, .3, .03), pl = [0, 1].map(() => add(root, K.box(.16, 1.9, .12), M.metal(0x6b7785, .4), [0, .95, -.3])); add(root, K.rbox(6.6, .12, 1, .03), M.dark(), [0, .06, -.2]); let S = {}; const Y = 1.9, m = .04;
      return { dur: () => 6, draw(t, P) { if (ka !== P.a) { if (A) C.free(A); A = C.gear(root, P.a, M.paint(0xd9483b)); ka = P.a; } if (kb !== P.b) { if (B) C.free(B); B = C.gear(root, P.b, M.paint(0x2f7df0)); kb = P.b; } const r1 = P.a * m, r2 = P.b * m, d = r1 + r2 + (P.k ? .7 : 0), x1 = -(d + r2 - r1) / 2, x2 = x1 + d, a = P.w * t, b = a * P.a / P.b; A.position.set(x1, Y, 0); B.position.set(x2, Y, 0); A.rotation.z = a; B.rotation.z = P.k ? b : -b + Math.PI + Math.PI / P.b; pl[0].position.x = x1; pl[1].position.x = x2; ca.position.set(x1, Y, .3); cb.position.set(x2, Y, .3); ca.go(1); cb.go(P.k ? 1 : -1); if (P.k) { const f = Math.acos((r1 - r2) / d), l1 = r1 * (TAU - 2 * f), ls = d * Math.sin(f), l2 = r2 * 2 * f, L = l1 + l2 + 2 * ls, n = Math.min(200, Math.round(L / .1)); ch.set(n, i => { let s = (i / n * L + a * r1) % L; if (s < l1) { const q = f + s / r1; return [x1 + Math.cos(q) * r1, Y + Math.sin(q) * r1, 0]; } s -= l1; if (s < ls) { const u = s / ls; return [x1 + Math.cos(f) * (r1 + (r2 - r1) * u) + d * u, Y - Math.sin(f) * (r1 + (r2 - r1) * u), 0]; } s -= ls; if (s < l2) { const q = -f + s / r2; return [x2 + Math.cos(q) * r2, Y + Math.sin(q) * r2, 0]; } s -= l2; const u = s / ls; return [x2 + Math.cos(f) * (r2 + (r1 - r2) * u) - d * u, Y + Math.sin(f) * (r2 + (r1 - r2) * u), 0]; }); } else ch.set(0); S = { x1, x2, r1, r2, w: P.w * P.a / P.b }; },
        read: (t, P) => [{ w: F(S.w, 2) + ' rad/s', r: F(P.a / P.b, 2) + ' : 1', v: F(P.w * P.a * .4, 1) + ' cm/s', d: P.k ? 'same' : 'opposite' }, 'rest', P.a > P.b ? 'The right wheel turns faster' : P.a < P.b ? 'The right wheel turns slower' : 'Equal wheels, equal ω', `${F(P.w, 1)} × ${P.a} = ${F(S.w, 2)} × ${P.b}.`],
        labels: [C.label(() => 'ω₁', () => [S.x1, Y - S.r1, .3], 'amber', 2, -22), C.label(() => 'ω₂', () => [S.x2, Y - S.r2, .3], 'cyan', 2, -22)] };
    }
  });
  C.missions(eng, [
    ['Set the textbook case: 1200 to 3120 rpm in 16 s.', P => P.a === 1200 && P.b === 3120 && P.t === 16, { a: 1200, b: 3120, t: 16 }],
    ['Stop the wheel from 1200 rpm in exactly 120 turns.', P => P.a === 1200 && P.b === 0 && P.t === 12, { a: 1200, b: 0, t: 12 }],
    ['Run steadily and make exactly 80 turns in 4 s.', P => P.a === P.b && P.t === 4 && Math.abs(turns(P) - 80) < 1e-9, { a: 1200, b: 1200, t: 4 }],
    ['Start from rest and make exactly 312 turns.', P => P.a === 0 && Math.abs(turns(P) - 312) < 1e-9, { a: 0, b: 3120, t: 12 }],
    ['Produce the greatest angular acceleration.', P => P.a === 0 && P.b === 3120 && P.t === 4, { a: 0, b: 3120, t: 4 }]
  ], { defs: { a: 480, b: 2160, t: 8 } });
})();
