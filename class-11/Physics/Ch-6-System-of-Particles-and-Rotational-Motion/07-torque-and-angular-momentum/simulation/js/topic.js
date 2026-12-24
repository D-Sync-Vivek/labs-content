/* Unit 7: Torque and angular momentum */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, G, D, TAU } = C;
  const tq = P => P.r / 100 * P.F * Math.sin(P.q * D), NEED = 40, sp = {
    nav: 'Stubborn nut', title: 'Force, distance and angle all count', env: 'workshop', cam: { w: 8.6, h: 5.2, target: [.6, 2.15, 0], dir: [.04, .05, 1] },
    explain: 'A rusty nut needs a torque of 40 N m to turn. You choose where to hold the spanner, how hard to pull and in which direction. The dotted line shows the lever arm.',
    params: [range('r', 'Distance of the hand from the nut', 10, 40, 5, 20, 'cm'), range('F', 'Force', 25, 200, 25, 100, 'N'), range('q', 'Angle between spanner and force', 0, 180, 15, 90, '°')],
    reads: { t: 'Torque rF sin θ', a: 'Lever arm r sin θ', n: 'Needed', d: 'Direction of the torque vector' },
    steps: ['Pull at right angles close to the nut, then far away.', 'Keep r and F but change the angle.', 'Find the smallest force that turns the nut.'],
    remember: ['τ = r × F, size rF sin θ, unit N m.', 'Lever arm = perpendicular distance from the axis to the line of the force.', 'τ = 0 if the force points along the spanner.', 'N m is also the joule, but torque is a vector and not an energy.'],
    note: 'Pulling anticlockwise. Seen from the front, the torque vector points towards you.',
    auto: [[{ r: 20, F: 100, q: 90 }, '20 N m: not enough.'], [{ r: 40, F: 100, q: 90 }, 'Twice as far out: 40 N m. It turns.'], [{ r: 40, F: 200, q: 30 }, 'Slanting: only half of 80 N m counts.'], [{ r: 40, F: 200, q: 0 }, 'Along the spanner: no torque at all.']],
    make(root) {
      const k = 7, O = [-1, 1.7], g = C.group(root), hex = [0, 1, 2, 3, 4, 5].map(i => [Math.cos(i * TAU / 6) * .3, Math.sin(i * TAU / 6) * .3]), nut = C.slab(root, hex, .3, M.metal(0xb08d57, .4)), f = C.force(root, 0x3ee08a, () => fv + ' N', .06), arm = C.dots(root, 40, 0xffd24a, .03), li = C.stick(root, 0x3ee08a, .008), cl = C.curl(root, 0xffd24a, .62, .035, 4), hd = add(root, new T.SphereGeometry(.12, 24, 16), M.matte(0xc68e65)); let fv = 0, S = {}; add(root, K.rbox(7, 3.6, .2, .04), M.metal(0x6b7785, .5), [.6, 2, -.4]); add(root, K.cyl(.16, .16, .5, 24), M.metal(), [O[0], O[1], -.1], [Math.PI / 2, 0, 0]); nut.position.set(O[0], O[1], .06); g.position.set(O[0], O[1], .1); const st = M.satin(0xb9c4d0); add(g, new T.TorusGeometry(.4, .1, 14, 40), st); add(g, K.rbox(2.75, .2, .12, .05), st, [1.78, 0, 0]);
      return { dur: () => 3.2, draw(t, P) { const v = tq(P), ok = v >= NEED - 1e-9, u = K.smooth((t - .8) / 2), a = .12 + (ok ? .4 * u : 0), r = P.r / 100 * k, h = [O[0] + Math.cos(a) * r, O[1] + Math.sin(a) * r], b = a + P.q * D, e = [Math.cos(b), Math.sin(b)], s = Math.max(0, Math.sin(P.q * D)), pr = -r * Math.cos(P.q * D), ft = [h[0] + e[0] * pr, h[1] + e[1] * pr]; fv = P.F; S = { v, ok, a: r / k * s, ft }; g.rotation.z = nut.rotation.z = a; hd.position.set(h[0], h[1], .25); f.put(h[0], h[1], .35, e[0] * P.F * .0065, e[1] * P.F * .0065); li.to([h[0] - e[0] * 3.4, h[1] - e[1] * 3.4, .2], [h[0] + e[0] * 1.8, h[1] + e[1] * 1.8, .2]); const L = r * s; arm.set(Math.round(L / .09) + 1, i => { const q = i * .09 / Math.max(L, .01); return [O[0] + (ft[0] - O[0]) * q, O[1] + (ft[1] - O[1]) * q, .32]; }); cl.position.set(O[0], O[1], .3); cl.go(v > .5 ? 1 : 0); },
        read: (t, P) => [{ t: F(S.v, 1) + ' N m', a: F(S.a * 100, 1) + ' cm', n: NEED + ' N m', d: S.v > .01 ? 'towards you' : 'none' }, S.ok ? 'rest' : 'motion', S.ok ? 'The nut turns' : 'The nut stays stuck', `${F(P.r / 100, 2)} m × ${P.F} N × sin ${P.q}° = ${F(S.v, 1)} N m.`],
        labels: [f.lab('cyan', 3, 10), C.label(() => S.a > .04 ? 'lever arm' : '', () => [(O[0] + S.ft[0]) / 2, (O[1] + S.ft[1]) / 2, .32], 'amber', 2, -26)] };
    }
  };
  C.activity(sp);

  C.activity({
    nav: 'Straight-line L', title: 'Angular momentum without going round', env: 'studio', cam: { w: 9.8, h: 6.2, target: [0, .2, .3], dir: C.TOP },
    explain: 'A puck slides in a straight line past the point O. Even so it has an angular momentum about O: l = r × p. r and the angle keep changing. Does l change?',
    params: [range('m', 'Mass', 1, 4, 1, 2, 'kg'), range('v', 'Speed', 1, 4, 1, 3, 'm/s'), range('b', 'Distance of the line from O', 0, 3, .5, 2, 'm', 1)],
    reads: { l: 'Angular momentum about O', r: 'r now', q: 'Angle between r and p', s: 'r sin θ' },
    steps: ['Watch r and the angle while the puck moves.', 'Multiply r sin θ by the momentum.', 'Let the line pass through O. What is l now?'],
    remember: ['l = r × p, size r p sin θ. Unit: kg m²/s or J s.', 'r sin θ is the distance of the line from O. It does not change.', 'So a free particle has constant angular momentum about any point.', 'l depends on the point O you choose.'],
    note: 'Seen from above. Moving to the right above O means clockwise, so l points away from you. The shaded triangles, swept in equal times, have equal areas. Playback speed is adjusted.',
    auto: [[{ m: 2, v: 3, b: 2 }, '2 × 3 × 2 = 12 J s all along the line.'], [{ m: 2, v: 3, b: 3 }, 'Farther line: 18 J s.'], [{ m: 2, v: 3, b: 0 }, 'Line through O: zero.']],
    make(root) {
      const p = C.plane(root, { x0: -7, x1: 7, y0: -3, y1: 5, k: .66, tone: 'dark', nums: false }), A = C.puck(root, 0xd9483b, .26), O = C.ball(root, 0xffffff, .09), r = p.arrow(0x5ab0ff, .045), pa = p.arrow(0xffc22e, .055), ln = p.line(0x5b6f92, .012), pd = p.line(0x3ee0c4, .014), sh = Array.from({ length: 6 }, (_, i) => C.sheet(root, 3, i % 2 ? 0x3ee0c4 : 0x5ab0ff, .3)); O.position.set(...p.at(0, 0, .1)); let S = {};
      return { dur: P => 6 / Math.sqrt(P.v) + .2, draw(t, P) { const T0 = 6 / Math.sqrt(P.v), u = Math.min(1, t / T0), x = -5.5 + 11 * u; p.set(A, x, P.b, 0, .02); r.set(0, 0, x, P.b, .16); pa.set(x, P.b, P.m * P.v * .085, 0, .24); ln.set(-6.8, P.b, 6.8, P.b, .04); pd.set(0, 0, 0, P.b, .06); pd.visible = P.b > 0; sh.forEach((s, i) => { const a = i / 6, b = (i + 1) / 6; s.visible = P.b > 0 && u > a; if (s.visible) s.set([p.at(0, 0, .03), p.at(-5.5 + 11 * a, P.b, .03), p.at(-5.5 + 11 * Math.min(u, b), P.b, .03)]); }); S = { x, b: P.b, r: Math.hypot(x, P.b), l: P.m * P.v * P.b, q: Math.atan2(P.b, x) / D }; },
        read: (t, P) => [{ l: F(S.l, 1) + ' J s' + (S.l ? ', clockwise' : ''), r: F(S.r, 2) + ' m', q: F(S.q, 0) + '°', s: F(P.b, 2) + ' m' }, 'rest', S.l ? `l stays ${F(S.l, 1)} J s` : 'l = 0: the line passes through O', `m v × r sin θ = ${P.m * P.v} × ${F(P.b, 1)} = ${F(S.l, 1)} J s.`],
        labels: [p.lab('O', () => [0, 0, .1], undefined, 2, -24), p.lab('r', () => [S.x / 2, S.b / 2, .16], 'cyan', 2, 12), p.lab('p', () => [S.x, S.b, .3], 'amber', 3, 22)] };
    }
  });

  const run = P => { const w = P.q * P.a / 4, h = 1.5, b = P.b ? P.q * P.a / P.b : 0, E = P.a + h + (P.b ? Math.min(b, 6) : 2); return { E, L: t => t < P.a ? P.q * t : t < P.a + h || !P.b ? P.q * P.a : Math.max(0, P.q * P.a - P.b * (t - P.a - h)), th: t => { let s = 0; const n = 60; for (let i = 0; i < n; i++) s += run1(P, (i + .5) * t / n) * t / n; return s / 4; }, h, b, w }; }, run1 = (P, t) => t < P.a ? P.q * t : t < P.a + 1.5 || !P.b ? P.q * P.a : Math.max(0, P.q * P.a - P.b * (t - P.a - 1.5));
  C.activity({
    nav: 'Torque changes L', title: 'Newton\'s second law for turning', env: 'lab', cam: { w: 8, h: 4.8, target: [.3, 1.95, 0], dir: [.18, .1, 1] },
    explain: 'You push a heavy wheel round for some seconds, let it run freely, then brake it. The torque tells how fast the angular momentum L changes. No torque, no change.',
    params: [range('q', 'Driving torque', 2, 10, 2, 6, 'N m'), range('a', 'Driving time', 1, 4, 1, 3, 's'), range('b', 'Braking torque', 0, 10, 2, 4, 'N m')],
    reads: { L: 'Angular momentum L', w: 'Angular velocity', t: 'Torque now', s: 'Time' },
    steps: ['Read the slope of the L–t graph while you push.', 'What does L do while the wheel runs freely?', 'Predict how long braking takes.'],
    remember: ['dL/dt = τ(external), just as dP/dt = F(external).', 'Internal torques cancel in pairs.', 'Torque × time = change of angular momentum.', 'For a fixed axis L = Iω. A torque against the motion makes L smaller.'],
    note: 'Wheel with moment of inertia 4 kg m². Free running lasts 1.5 s. Long braking is cut after 6 s.',
    auto: [[{ q: 6, a: 3, b: 4 }, '6 N m for 3 s: L = 18 J s. Braking takes 4.5 s.'], [{ q: 6, a: 3, b: 0 }, 'No brake: L stays at 18 J s.'], [{ q: 10, a: 2, b: 10 }, 'Equal torques: equal times to start and to stop.']],
    make(root) {
      const w = C.wheel(root, 1.35, { w: .34, n: 6 }), f = C.force(root, 0x3ee08a, 'push', .06), b = C.force(root, 0xff5a4a, 'brake', .06), bk = add(root, K.rbox(.3, .5, .4, .04), M.paint(0xd9302b)), graph = C.graph('Angular momentum against time'), cl = C.curl(root, 0xffd24a, .75, .035, 4.2), bd = C.board(root, 1.7, .8, { legs: 1.2 }); w.position.set(-1, 1.75, 0); cl.position.set(-1, 1.75, .3); bd.position.set(2.5, 2, 0); add(root, K.box(.3, 1.75, .2), M.satin(0x566274), [-1, .87, -.4]); add(root, K.rbox(1.4, .14, 1.1, .03), M.satin(0x566274), [-1, .07, -.1]); let S = {};
      return { chart: graph, dur: P => run(P).E, draw(t, P) { const r = run(P), L = r.L(t), ph = t < P.a ? 0 : t < P.a + r.h || !P.b ? 1 : L > 1e-9 ? 2 : 3; S = { L, ph }; w.rotation.z = r.th(t); f.put(-1 - 1.35, 1.75, .3, 0, ph === 0 ? -P.q * .11 : .001); b.put(-1 + 1.4, 1.75, .3, 0, ph === 2 ? -P.b * .11 : .001); bk.position.set(-1 + 1.35 + (ph === 2 || ph === 3 ? .17 : .45), 1.75, 0); cl.go(L > .5 ? 1 : 0); bd.set([['L = ' + F(L, 1) + ' J s', .26, '#ffd24a'], ['ω = ' + F(L / 4, 1) + ' rad/s', .18, '#9db0ce']]); const X = Math.ceil(r.E / 4) * 4; graph.draw({ x0: 0, x1: X, y0: 0, y1: 40, nx: 4, ny: 4, xl: 't (s)', yl: 'L (J s)', lines: [[r.L, '#3ee0c4', 'L', undefined, 0, r.E]], dots: [[t, L, '#ffffff']] }); },
        read: (t, P) => [{ L: F(S.L, 1) + ' J s', w: F(S.L / 4, 2) + ' rad/s', t: S.ph === 0 ? P.q + ' N m' : S.ph === 2 ? '−' + P.b + ' N m' : '0', s: F(t, 1) + ' s' }, S.ph === 1 ? 'rest' : 'info', ['Driving: L grows steadily', 'No torque: L stays constant', 'Braking: L falls steadily', 'At rest'][S.ph], S.ph === 0 ? `Each second adds ${P.q} J s.` : S.ph === 1 ? `${P.q} N m × ${P.a} s = ${P.q * P.a} J s.` : `${P.q * P.a} J s ÷ ${P.b} N m = ${F(P.q * P.a / P.b, 1)} s of braking.`],
        labels: [f.lab('cyan', 3, 6), b.lab('amber', 3, 6)] };
    }
  });
  C.missions(sp, [
    ['Turn the nut with a force of only 100 N.', P => P.F === 100 && tq(P) >= NEED - 1e-9, { r: 40, F: 100, q: 90 }],
    ['Turn the nut while holding the spanner at 20 cm.', P => P.r === 20 && tq(P) >= NEED - 1e-9, { r: 20, F: 200, q: 90 }],
    ['Get exactly 40 N m with the force at 30° to the spanner.', P => P.q === 30 && Math.abs(tq(P) - 40) < 1e-6, { r: 40, F: 200, q: 30 }],
    ['Pull with 200 N at 40 cm and still get no torque.', P => P.F === 200 && P.r === 40 && tq(P) < 1e-6, { r: 40, F: 200, q: 0 }],
    ['Find the greatest torque.', P => Math.abs(tq(P) - 80) < 1e-6, { r: 40, F: 200, q: 90 }]
  ], { defs: { r: 30, F: 50, q: 60 } });
})();
