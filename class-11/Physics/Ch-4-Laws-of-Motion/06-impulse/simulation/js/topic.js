/* Unit 6: Impulse */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, G, D } = C, mb = .15;
  C.activity({
    nav: 'Soft hands', title: 'Why a fielder draws the hands back', env: 'park', cam: { w: 8.6, h: 4.8, target: [.2, 1.5, 0], dir: [.05, .12, 1] },
    explain: 'A 150 g cricket ball must lose all its momentum. The fielder can do it in a very short time with a large force, or in a longer time with a small force.',
    params: [range('v', 'Speed of the ball', 10, 30, 5, 20, 'm/s'), range('d', 'Time to stop the ball', 10, 100, 10, 80, 'ms')],
    reads: { f: 'Average force on the hands', p: 'Change of momentum', d: 'Hands move back by', a: 'Area under the graph' },
    steps: ['Stop the ball in 10 ms and read the force.', 'Stop the same ball in 100 ms.', 'Compare the shaded areas.'],
    remember: ['Impulse = force × time = change of momentum. Unit N s = kg m/s.', 'Same Δp in a longer time means a smaller force.', 'Used in airbags, crumple zones, helmets, sand pits and packing foam.', 'Impulse is the area under the force–time graph.'],
    note: 'Constant stopping force. The catch is shown in slow motion.',
    auto: [[{ v: 20, d: 10 }, 'Stiff hands: 300 N.'], [{ v: 20, d: 80 }, 'Hands drawn back: 38 N.'], [{ v: 30, d: 100 }, 'A fast ball, soft hands: 45 N.']],
    make(root) {
      const b = C.ball(root, 0xb5281e, .1), man = C.person(root, 'student'), f = C.force(root, 0xff5a4a, () => 'on ball ' + F(S.f, 0) + ' N', .06), tr = C.dots(root, 60, 0xffffff, .02), graph = C.graph('Force against time'), z0 = C.stick(root, 0xffffff, .01); let S = {}, x = 0; const X0 = -.2;
      return { chart: graph, dur: P => 1 + 1.2 + P.d / 50 + .7, draw(t, P) { const Tc = 1.2 + P.d / 50, u = K.clamp((t - 1) / Tc, 0, 1), dd = P.v * P.d / 2000, back = dd * (2 * u - u * u); S = { f: mb * P.v / (P.d / 1000), dd, on: u > 0 && u < 1, u }; x = t < 1 ? X0 - (1 - t) * 4 : X0 + back; b.position.set(x, 1.4, 0); const h = X0 + .12 + back; man.walk(-back, back > .4 && S.on ? .6 : 0); C.work(man, { at: [h, 1.4, 0], face: Math.PI, spread: .1 }); f.put(x - .12, 1.4, .25, S.on ? -(.25 + S.f * .0042) : .001, 0); tr.set(t < 1 ? 0 : 40, i => [X0 - 4 + i * .1, 1.4, -.02]); z0.to([X0, .9, 0], [X0, 1.9, 0]); const y1 = [60, 120, 240, 480].find(q => q > S.f * 1.05) || 480; graph.draw({ x0: 0, x1: 100, y0: 0, y1, ny: 4, xl: 'time (ms)', yl: 'force (N)', lines: [[[[0, S.f], [P.d, S.f], [P.d + .01, 0], [100, 0]], '#ff7d6e', 'force']], areas: [[() => S.f, 0, Math.max(.01, P.d * u), 'rgba(255,210,74,.35)']] }); },
        read: (t, P, done) => [{ f: F(S.f, 0) + ' N', p: F(mb * P.v, 2) + ' kg m/s', d: F(S.dd * 100, 0) + ' cm', a: `${F(S.f, 0)} N × ${F(P.d / 1000, 2)} s = ${F(mb * P.v, 2)} N s` }, done ? (S.f > 150 ? 'motion' : 'rest') : 'info', t < 1 ? 'Ball coming in' : S.on ? 'Stopping the ball' : S.f > 150 ? 'Caught, but it hurts' : 'Caught softly', `The impulse is ${F(mb * P.v, 2)} N s however you catch it. Only the force changes.`],
        labels: [f.lab('amber', 3, 12), C.label('first touch', () => [X0, .9, 0], undefined, 1, -20)] };
    }
  });

  const bat = {
    nav: 'Hit it back', title: 'A return hit needs a double change', env: 'park', cam: { w: 9.4, h: 4.8, target: [0, 1.5, 0], dir: [.05, .12, 1] },
    explain: 'The ball comes in from the right and is hit straight back. Its momentum must first go down to zero and then build up in the other direction. Take care with the signs.',
    params: [range('u', 'Speed coming in', 0, 30, 2, 12, 'm/s'), range('w', 'Speed going back', 0, 30, 2, 12, 'm/s'), range('d', 'Contact time', 1, 10, 1, 5, 'ms')],
    reads: { j: 'Impulse m(u + w)', f: 'Average force', p: 'Peak force', a: 'p before, p after' },
    steps: ['Work out the impulse for 12 m/s in and 12 m/s back.', 'What is the impulse if the ball just stops (0 back)?', 'Halve the contact time. What changes?'],
    remember: ['Impulse = p after − p before, with signs.', 'Hitting back at the same speed: impulse = 2mu, twice that for stopping it.', 'A large force for a short time is called an impulsive force.', 'We usually measure the impulse, not the force and time separately.'],
    note: 'Ball of 0.15 kg. The force rises and falls like a triangle, so the peak is twice the average. Contact shown in slow motion.',
    auto: [[{ u: 12, w: 12, d: 5 }, 'Textbook case: 3.6 N s.'], [{ u: 12, w: 0, d: 5 }, 'Just stopped: half of that.'], [{ u: 12, w: 12, d: 2 }, 'Shorter contact: larger force, same impulse.'], [{ u: 0, w: 30, d: 5 }, 'Ball at rest: only the speed gained counts.']],
    make(root) {
      const b = C.ball(root, 0xb5281e, .1), man = C.person(root, 'student'), bt = C.group(root), f = C.force(root, 0x3ee08a, () => 'force on ball', .06), v = C.force(root, 0xffc22e, () => 'v', .045), graph = C.graph('Force against time'); add(bt, K.rbox(.12, .75, .16, .03), M.wood(), [0, -.62, 0]); add(bt, K.cyl(.03, .03, .32, 12), M.dark(), [0, -.1, 0]); let S = {}, x = 0; const X0 = -1.35, Y = .95;
      return { chart: graph, dur: () => 5, draw(t, P) { const u = K.clamp((t - 1.4) / 1.6, 0, 1), J = mb * (P.u + P.w), Fa = J / (P.d / 1000), tri = u < .5 ? 2 * u : 2 - 2 * u, imp = u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u), vel = -P.u + (P.u + P.w) * imp; S = { J, Fa, u, vel }; const on = u > 0 && u < 1; x = t < 1.4 ? X0 + (P.u ? P.u * (1.4 - t) * .3 : 0) : t <= 3 ? X0 - .05 * Math.sin(Math.PI * u) : X0 + P.w * (t - 3) * .22; b.position.set(Math.min(x, 6), Y, 0); b.scale.set(on ? 1 - .35 * tri * Math.min(1, Fa / 3000) : 1, 1, 1); const g = t < 1.4 ? -.9 + .9 * K.smooth(t / 1.4) : t < 3 ? .06 * u : .06 + 1.2 * K.smooth((t - 3) / .8), hx = X0 - .2 - Math.sin(g) * .6, hy = Y + .62; bt.position.set(hx, hy, 0); bt.rotation.z = g; man.walk(0, 0); C.work(man, { hands: [[hx, hy, .04], [hx + Math.sin(g) * .12, hy - .12, -.02]], face: 0 }); f.put(b.position.x + .1, Y, .2, on ? .2 + tri * Math.min(1.8, Fa * .0006 + .3) : .001, 0); v.put(b.position.x, Y + .35, .2, vel * .06 || .001, 0); if (b.position.x > 5) v.off();
          const y1 = [500, 1000, 2000, 5000, 10000, 20000].find(q => q >= 2 * Fa) || 20000; graph.draw({ x0: 0, x1: 10, y0: 0, y1, ny: 4, nx: 5, xl: 'time (ms)', yl: 'force (N)', lines: [[[[0, 0], [P.d / 2, 2 * Fa], [P.d, 0], [10, 0]], '#3ee08a', 'force']], areas: [[k => Math.max(0, 2 * Fa * (1 - Math.abs(k - P.d / 2) / (P.d / 2))), 0, Math.max(.01, P.d * u), 'rgba(255,210,74,.35)']] }); },
        read: (t, P, done) => [{ j: F(S.J, 2) + ' N s', f: F(S.Fa, 0) + ' N', p: F(2 * S.Fa, 0) + ' N', a: `${num(-mb * P.u, 2)}, ${num(mb * P.w, 2)} kg m/s` }, done ? 'rest' : 'info', S.u <= 0 ? 'Ball coming in' : S.u < 1 ? 'In contact' : P.w ? `Back at ${P.w} m/s` : 'Stopped dead', `Impulse = 0.15 × (${P.w} − (−${P.u})) = ${F(S.J, 2)} N s, along the way back.`],
        labels: [f.lab('cyan', 3, 10), v.lab('amber', 2, 8)] };
    }
  };
  C.activity(bat);

  C.activity({
    nav: 'Bounce off a wall', title: 'Which way does the wall push?', env: 'studio', cam: { w: 9.6, h: 6.4, target: [0, .2, .4], dir: C.TOP },
    explain: 'A billiard ball hits the cushion at an angle and leaves at the same speed and angle. Compare the momentum before and after. Only one part of it has changed.',
    params: [range('q', 'Angle from the normal', 0, 75, 15, 30, '°'), range('u', 'Speed', 2, 6, 1, 4, 'm/s'), range('m', 'Mass of the ball', .1, .3, .05, .2, 'kg', 2)],
    reads: { j: 'Impulse 2mu cos θ', r: 'Compared with a head-on hit', a: 'Part along the wall', d: 'Direction of the force on the ball' },
    steps: ['Hit head-on (0°) and note the impulse.', 'Now try 30° and 60°.', 'Which way does Δp point each time?'],
    remember: ['Along the wall the momentum does not change. Across it, it reverses.', 'Impulse on the ball = 2mu cos θ, along the normal, away from the wall.', 'The ball pushes the wall along the normal too, in the opposite sense.', 'Textbook ratio of 0° to 30°: 1 ÷ cos 30° ≈ 1.2.'],
    note: 'Smooth wall, no loss of speed. The triangle at the left shows p after − p before.',
    auto: [[{ q: 0, u: 4, m: .2 }, 'Head-on: 1.6 N s.'], [{ q: 30, u: 4, m: .2 }, '30°: 1.39 N s, still along the normal.'], [{ q: 60, u: 4, m: .2 }, '60°: half of the head-on value.'], [{ q: 75, u: 4, m: .2 }, 'Grazing: a small push.']],
    make(root) {
      const p = C.plane(root, { x0: -8, x1: 6, y0: -5.5, y1: 5.5, k: .56, tone: 'turf', nums: false }), w = add(root, K.rbox(.35, .4, 6.2, .05), C.surface('brick', [1, 4]), p.at(6.2, 0, .2)), b = C.ball(root, 0xf4f1ea, .15), v = p.arrow(0xffc22e, .055), f = p.arrow(0x3ee08a, .065), tr = p.dots(120, 0xffd24a, .028), nm = p.dots(24, 0xffffff, .02), a1 = p.arrow(0x5ab0ff, .055), a2 = p.arrow(0xffc22e, .055), a3 = p.arrow(0x3ee08a, .06); let P0 = null, o = [0, 0], z = 0, S = {}; const XW = 5.55, O = [-4.2, 0];
      return { dur: () => 4.6, draw(t, P) { P0 = P; const c = Math.cos(P.q * D), s = Math.sin(P.q * D), L = Math.min(7, 5 / Math.max(.05, s)), R = q => { const u = K.clamp(q, 0, 2) - 1; return u < 0 ? [XW + u * L * c, u * L * s] : [XW - u * L * c, u * L * s]; }, sl = 1.7 * 4 / P.u, q = Math.min(2, t / sl * 1); S = { c, s, dir: q < 1 ? 1 : -1 }; const g = q * 1; o = R(g); b.position.set(...p.at(o[0], o[1], .16)); tr.put(Math.floor(g * 58) + 1, i => R(i / 58)); nm.put(24, i => [XW - i * .16, 0]); v.set(o[0], o[1], S.dir * c * P.u * .32, s * P.u * .32, .35); const near = Math.abs(g - 1) < .16; f.set(XW, 0, near ? -1.2 - P.m * P.u * c * 1.2 : 0, 0, .4); if (!near) f.visible = false; const k = 2.2 / 1.8 * P.m * P.u * 1.6; z = K.smooth((g - 1) / .35); a1.set(O[0], O[1], c * k, s * k, .14); a2.set(O[0], O[1], -c * k * z, s * k * z, .2); a3.set(O[0] + c * k, O[1] + s * k, -2 * c * k * z, 0, .3); a2.visible = a3.visible = z > .03; },
        read: (t, P) => [{ j: F(2 * P.m * P.u * S.c, 2) + ' N s', r: F(S.c * 100, 0) + '%', a: F(P.m * P.u * S.s, 2) + ' kg m/s, same before and after', d: 'away from the wall, along the normal' }, S.dir > 0 ? 'info' : 'rest', S.dir > 0 ? 'Before the hit' : 'After the hit', P.q === 0 ? 'Head-on: the whole momentum reverses.' : `Only the part across the wall, ${F(P.m * P.u * S.c, 2)} kg m/s, turns round. The part along the wall stays.`],
        labels: [p.lab(() => f.visible ? 'push of wall' : '', () => [XW - 1.6, 0, .4], 'cyan', 3, 14), p.lab('p before', () => [O[0] + S.c * P0.m * P0.u * 1.955, O[1] + S.s * P0.m * P0.u * 1.955, .14], undefined, 2, 8), p.lab(() => z > .8 ? 'p after' : '', () => [O[0] - S.c * P0.m * P0.u * 1.955, O[1] + S.s * P0.m * P0.u * 1.955, .2], 'amber', 2, 24), p.lab(() => z > .8 ? 'Δp' : '', () => [O[0], O[1] + S.s * P0.m * P0.u * 1.955, .3], 'cyan', 3, P0 && P0.q < 20 ? -26 : 10)] };
    }
  });
  C.missions(bat, [
    ['Return a 12 m/s ball at 12 m/s.', P => P.u === 12 && P.w === 12, { u: 12, w: 12 }],
    ['Give an impulse of exactly 1.8 N s to a ball that just stops.', P => P.w === 0 && P.u === 12, { u: 12, w: 0 }],
    ['Give a ball at rest an impulse of 4.5 N s.', P => P.u === 0 && P.w === 30, { u: 0, w: 30 }],
    ['Get an average force of 720 N with 12 m/s in and 12 m/s back.', P => P.u === 12 && P.w === 12 && P.d === 5, { u: 12, w: 12, d: 5 }],
    ['Produce the greatest average force possible here.', P => P.u === 30 && P.w === 30 && P.d === 1, { u: 30, w: 30, d: 1 }]
  ], { defs: { u: 20, w: 10, d: 8 } });
})();
