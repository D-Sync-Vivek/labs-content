/* Unit 4: Newton's second law, momentum */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, G, D } = C;
  C.activity({
    nav: 'Hard to stop', title: 'Momentum: mass and speed together', env: 'workshop', cam: { w: 11, h: 5, target: [0, 1.5, 0], dir: C.SIDE },
    explain: 'Two trolleys roll towards the same steady stopping force of 12 N. Which takes longer to stop: a heavy slow one or a light fast one? Look at m × v.',
    params: [range('a', 'Mass of the red trolley', 1, 8, 1, 6, 'kg'), range('u', 'Speed of the red trolley', 1, 6, 1, 2, 'm/s'), range('b', 'Mass of the blue trolley', 1, 8, 1, 2, 'kg'), range('w', 'Speed of the blue trolley', 1, 6, 1, 6, 'm/s')],
    reads: { p: 'p red, p blue', t: 'Stopping time red, blue', d: 'Stopping distance red, blue', f: 'Δp ÷ Δt for both' },
    steps: ['Make the two momenta equal with different masses. Compare the times.', 'Are the stopping distances equal too?', 'Double one speed. What happens to its time?'],
    remember: ['Momentum p = mv, a vector along v. Unit kg m/s.', 'Same force, same time gives the same change of momentum, whatever the mass.', 'F = Δp/Δt, so stopping time = p/F.', 'Equal momenta stop in equal times, but not in equal distances.'],
    note: 'Each trolley is braked by 12 N from the zero mark.',
    auto: [[{ a: 6, u: 2, b: 2, w: 6 }, 'Both 12 kg m/s: both stop after 1 s.'], [{ a: 6, u: 2, b: 2, w: 2 }, 'Same speed: the heavy one takes longer.'], [{ a: 3, u: 2, b: 3, w: 6 }, 'Same mass: the fast one takes longer.']],
    make(root) {
      C.floor(root, 'concrete', 40, 4); const tr = C.track(root, -3.6, 7.8, 2), c1 = C.cart(root, 0xd9483b, 1), c2 = C.cart(root, 0x2f7df0, 1), k1 = add(c1, K.rbox(.7, 1, .5, .03), M.satin(0x93a1b1)), k2 = add(c2, K.rbox(.7, 1, .5, .03), M.satin(0x93a1b1)), p1 = C.force(root, 0xffc22e, () => 'p = ' + F(q1, 1), .05), p2 = C.force(root, 0xffc22e, () => 'p = ' + F(q2, 1), .05), f1 = C.force(root, 0xff5a4a, '12 N', .045), f2 = C.force(root, 0xff5a4a, '12 N', .045), graph = C.graph('Momentum against time'); let q1 = 0, q2 = 0; const Fo = 12;
      const S = (m, v) => ({ p: m * v, t: m * v / Fo, d: m * v * v / 2 / Fo }), pos = (m, v, t) => t < 0 ? v * t : (t = Math.min(t, m * v / Fo), v * t - .5 * Fo / m * t * t);
      return { chart: graph, dur: P => .5 + Math.max(P.a * P.u, P.b * P.w) / Fo + .6, draw(t, P) { const r = S(P.a, P.u), s = S(P.b, P.w); tr.fit(0, Math.max(r.d, s.d, 1)); const q = t - .5, x1 = tr.X(Math.max(-1.2 / tr.k, pos(P.a, P.u, q))), x2 = tr.X(Math.max(-1.2 / tr.k, pos(P.b, P.w, q))); c1.go(x1, -.75); c2.go(x2, .75); for (const [k, m] of [[k1, P.a], [k2, P.b]]) { k.scale.y = .08 + m * .07; k.position.y = .4 + k.scale.y / 2; } const at = (e) => Math.max(0, 1 - Math.max(0, q) / e.t); q1 = r.p * at(r); q2 = s.p * at(s); p1.put(x1 + .5, .75, -.5, q1 * .06 || .001, 0); p2.put(x2 + .5, .75, 1, q2 * .06 || .001, 0); f1.put(x1 - .5, .3, -.4, q > 0 && q1 > .01 ? -.7 : .001, 0); f2.put(x2 - .5, .3, 1.1, q > 0 && q2 > .01 ? -.7 : .001, 0);
          const X = Math.max(r.t, s.t); graph.draw({ x0: 0, x1: X, y0: 0, y1: Math.max(12, Math.ceil(Math.max(r.p, s.p) / 12) * 12), ny: 4, xl: 't (s)', yl: 'p (kg m/s)', lines: [[[[0, r.p], [r.t, 0]], '#ff7d6e', 'red'], [[[0, s.p], [s.t, 0]], '#5ab0ff', 'blue']], dots: [[K.clamp(q, 0, r.t), q1, '#ff7d6e'], [K.clamp(q, 0, s.t), q2, '#5ab0ff']] }); },
        read: (t, P, done) => { const r = S(P.a, P.u), s = S(P.b, P.w), e = r.p === s.p; return [{ p: `${r.p}, ${s.p} kg m/s`, t: `${F(r.t, 2)}, ${F(s.t, 2)} s`, d: `${F(r.d, 2)}, ${F(s.d, 2)} m`, f: '12 N' }, done ? 'rest' : 'info', done ? (e ? 'Equal momentum, equal stopping time' : (r.p > s.p ? 'Red' : 'Blue') + ' was harder to stop') : t < .5 ? 'Rolling in' : 'Braking with 12 N', e ? 'The same force needs the same time to remove the same momentum.' : 'More momentum needs more time under the same force.']; },
        labels: [p1.lab('amber', 2, 8), p2.lab('amber', 3, 8), f1.lab(undefined, 1, 8), f2.lab(undefined, 1, 8)] };
    }
  });

  const law = {
    nav: 'F = ma', title: 'Pull a trolley with a constant force', env: 'lab', cam: { w: 11, h: 5, target: [0, 1.45, 0], dir: C.SIDE },
    explain: 'A spring balance keeps the pull constant. Change the force and the mass, and measure the acceleration from the distance covered in 2 s.',
    params: [range('F', 'Net force', 2, 24, 2, 8, 'N'), range('m', 'Mass', 1, 6, 1, 2, 'kg')],
    reads: { a: 'a = F ÷ m', v: 'Speed now', p: 'Momentum now', d: 'Distance' },
    steps: ['Keep m = 2 kg and double F.', 'Keep F = 12 N and double m.', 'Compare the final momentum with F × t.'],
    remember: ['Second law: F = dp/dt. For constant mass F = ma.', '1 newton gives 1 kg an acceleration of 1 m/s².', 'F is the net external force. a has the direction of F.', 'F = 0 gives a = 0, so the second law agrees with the first.', 'The acceleration here and now depends only on the force here and now.'],
    note: 'Starts from rest on a smooth track. The balance shows the pull.',
    auto: [[{ F: 8, m: 2 }, '8 N on 2 kg: 4 m/s².'], [{ F: 16, m: 2 }, 'Double force: double acceleration.'], [{ F: 8, m: 4 }, 'Double mass: half the acceleration.'], [{ F: 24, m: 6 }, 'Three times both: again 4 m/s².']],
    make(root) {
      add(root, K.rbox(30, .06, 1.6, .01), M.satin(0x566274), [0, .02, 0]); const tr = C.track(root, -4, 7, 1.5), c = C.cart(root, 0x2f9d6b, 1.2), bl = Array.from({ length: 6 }, (_, i) => add(c, K.rbox(.3, .26, .4, .03), M.satin(0x93a1b1), [(i % 3 - 1) * .34, .53 + (i / 3 | 0) * .28, 0])), sp = C.coil(root, 0x9fb0c2, .09, 9), rp = C.stick(root, M.dark(), .014), f = C.force(root, 0x3ee08a, () => 'F = ' + P0.F + ' N', .055), v = C.force(root, 0xffc22e, 'v', .04), dt = C.dots(root, 11, 0xffffff, .04), graph = C.graph('Acceleration against force'); let P0 = { F: 8, m: 2 }, q = 0, x = 0;
      return { chart: graph, dur: () => 3, draw(t, P) { P0 = P; const a = P.F / P.m; q = K.clamp(t - .5, 0, 2); x = .5 * a * q * q; tr.fit(0, Math.max(2, 2 * a)); const X = tr.X(x); c.go(X - .6); bl.forEach((b, i) => { b.visible = i < P.m; }); const L = .35 + P.F * .022; sp.to([X, .32, 0], [X + L, .32, 0]); rp.to([X + L, .32, 0], [X + L + .5, .32, 0]); f.put(X, .32, .4, .3 + P.F * .055, 0); v.put(X - .6, 1.3, .2, a * q * .06 || .001, 0); dt.set(Math.floor(q / .2 + 1e-6) + 1, i => [tr.X(.5 * a * (i * .2) ** 2), .08, .75]);
          graph.draw({ x0: 0, x1: 24, y0: 0, y1: 24, nx: 6, xl: 'F (N)', yl: 'a (m/s²)', lines: [[k => k / P.m, '#3ee0c4', P.m + ' kg'], [k => k / (P.m === 6 ? 1 : 6), '#7f93b5', (P.m === 6 ? 1 : 6) + ' kg', [8, 8]]], dots: [[P.F, a, '#ffffff']] }); },
        read: (t, P, done) => { const a = P.F / P.m; return [{ a: F(a, 2) + ' m/s²', v: F(a * q, 1) + ' m/s', p: F(P.F * q, 1) + ' kg m/s', d: F(x, 1) + ' m' }, done ? 'rest' : 'info', done ? `${F(x, 1)} m in 2 s, so a = 2d ÷ t² = ${F(a, 2)} m/s²` : `t = ${F(q, 1)} s`, `F × t = ${P.F} × ${F(q, 1)} = ${F(P.F * q, 1)} N s. That is exactly the momentum gained.`]; },
        labels: [f.lab('cyan', 3, 10), v.lab('amber', 2, 8), C.label(() => P0.m + ' kg', () => [tr.X(x) - .6, P0.m > 3 ? 1 : .75, .3], undefined, 2, 24)] };
    }
  };
  C.activity(law);

  C.activity({
    nav: 'Kick sideways', title: 'Force adds a vector to the momentum', env: 'park', cam: { w: 10, h: 6.4, target: [0, .2, .4], dir: C.TOP },
    explain: 'A ball rolls to the right. A kick lasting 0.1 s acts at the angle you choose. The kick adds Δp = FΔt to the momentum. The ball leaves along the sum, not along the kick.',
    params: [range('u', 'Speed before the kick', 0, 4, 1, 3, 'm/s'), range('F', 'Force of the kick', 0, 20, 2, 16, 'N'), range('q', 'Direction of the kick', 0, 180, 15, 90, '°')],
    reads: { a: 'p before', d: 'Δp = FΔt', b: 'p after', v: 'Speed and direction after' },
    steps: ['Kick at 90°. Why does the ball not leave at 90°?', 'Kick at 180° to stop the ball.', 'With the ball at rest, where does it go?'],
    remember: ['F = Δp/Δt is a vector equation: Fₓ changes pₓ, Fᵧ changes pᵧ.', 'A force across the motion does not change the part of p along the motion.', 'The change of momentum, not the momentum, is along the force.', 'A stone whirled in a circle has constant speed, yet its momentum changes all the time.'],
    note: 'Ball of 0.5 kg on smooth ground. The triangle at the bottom shows p before + Δp = p after.',
    auto: [[{ u: 3, F: 16, q: 90 }, 'Kick at 90°: it leaves at 47°.'], [{ u: 3, F: 14, q: 180 }, 'Straight against: 1.5 − 1.4 leaves very little.'], [{ u: 0, F: 16, q: 60 }, 'Ball at rest: it goes along the kick.'], [{ u: 4, F: 20, q: 120 }, 'Slanted back: it turns by 60°.']],
    make(root) {
      const p = C.plane(root, { x0: -8, x1: 9, y0: -6, y1: 6, k: .53, tone: 'turf', nums: false }), b = C.ball(root, 0xf4f1ea, .15), k = p.arrow(0x3ee08a, .06), v = p.arrow(0xffc22e, .05), tr = p.dots(120, 0xffd24a, .03), gh = p.dots(40, 0xffffff, .018), t1 = p.arrow(0x5ab0ff, .055), t2 = p.arrow(0x3ee08a, .055), t3 = p.arrow(0xffc22e, .065); let P0 = null, o = [0, 0], w = [0, 0], S = {}, z = 0; const O = [-1, -5.2], s = 2.2;
      const calc = P => { const a = P.q * D, dv = P.F * .2; return { v: [P.u + dv * Math.cos(a), dv * Math.sin(a)], a }; };
      return { dur: () => 3.8, draw(t, P) { P0 = P; S = calc(P); const T1 = 1.5, V = Math.hypot(...S.v), at = q => q < T1 ? [P.u * (q - T1), 0] : [S.v[0] * Math.min(q - T1, 5.6 / Math.max(V, .01)), S.v[1] * Math.min(q - T1, 5.6 / Math.max(V, .01))]; o = at(t); w = t < T1 ? [P.u, 0] : S.v; b.position.set(...p.at(o[0], o[1], .16)); b.rotation.z = -o[0]; tr.put(Math.floor(t / .035) + 1, i => at(i * .035)); gh.put(t > T1 && P.u ? 40 : 0, i => [i * .18, 0]); const kk = Math.abs(t - T1) < .45 ? 1 : 0, L = P.F * .13; k.set(-Math.cos(S.a) * L, -Math.sin(S.a) * L, Math.cos(S.a) * L * kk, Math.sin(S.a) * L * kk, .3); if (!kk) k.visible = false; v.set(o[0], o[1], w[0] * .45, w[1] * .45, .35); z = K.smooth((t - T1) / .7); t1.set(O[0], O[1], P.u * .5 * s, 0, .12); t2.set(O[0] + P.u * .5 * s, O[1], P.F * .1 * Math.cos(S.a) * s * z, P.F * .1 * Math.sin(S.a) * s * z, .18); t3.set(O[0], O[1], S.v[0] * .5 * s * z, S.v[1] * .5 * s * z, .26); },
        read: (t, P) => { const V = Math.hypot(...S.v), d = V < 1e-6 ? '' : ' at ' + C.ang(...S.v); return [{ a: `${F(P.u * .5, 1)} î kg m/s`, d: `${F(P.F * .1, 1)} at ${P.q}°`, b: C.ij(S.v[0] * .5, S.v[1] * .5, 2), v: F(V, 2) + ' m/s' + d }, t > 1.5 ? (V < 1e-6 ? 'rest' : 'motion') : 'info', t < 1.5 ? (P.u ? 'Before the kick' : 'Waiting for the kick') : V < 1e-6 ? 'Stopped' : 'Leaves' + d, P.q === 90 && P.u ? `The part along the first motion is still ${P.u} m/s.` : 'p after = p before + FΔt, added as arrows.']; },
        labels: [p.lab(() => k.visible ? 'kick' : '', () => [-Math.cos(S.a) * P0.F * .13, -Math.sin(S.a) * P0.F * .13, .3], 'cyan', 3, 8), p.lab('v', () => [o[0] + w[0] * .45, o[1] + w[1] * .45, .35], 'amber', 3, 8), p.lab(() => P0.u ? 'p before' : '', () => [O[0] + P0.u * .25 * s, O[1], .12], undefined, 1, -20), p.lab(() => z > .8 && P0.F > 2 ? 'Δp' : '', () => [O[0] + P0.u * .5 * s + P0.F * .05 * Math.cos(S.a) * s, O[1] + P0.F * .05 * Math.sin(S.a) * s, .2], 'cyan', 2, 8), p.lab(() => z > .8 && Math.hypot(...S.v) > .8 ? 'p after' : '', () => [O[0] + S.v[0] * .25 * s, O[1] + S.v[1] * .25 * s, .26], 'amber', 2, 10)] };
    }
  });
  C.missions(law, [
    ['Give a 3 kg trolley an acceleration of 4 m/s².', P => P.m === 3 && P.F === 12, { F: 12, m: 3 }],
    ['Get the largest acceleration.', P => P.F === 24 && P.m === 1, { F: 24, m: 1 }],
    ['Reach a momentum of 40 kg m/s after 2 s.', P => P.F === 20, { F: 20 }],
    ['Move 5 kg through exactly 8 m in 2 s.', P => P.m === 5 && P.F === 20, { F: 20, m: 5 }],
    ['With 6 N, reach a speed of 3 m/s after 2 s.', P => P.F === 6 && P.m === 4, { F: 6, m: 4 }]
  ], { defs: { F: 4, m: 2 } });
})();
