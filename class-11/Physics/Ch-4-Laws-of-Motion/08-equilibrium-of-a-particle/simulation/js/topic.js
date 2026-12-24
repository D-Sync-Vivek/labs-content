/* Unit 8: Equilibrium of a particle */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, G, D } = C;
  C.activity({
    nav: 'Pull it sideways', title: 'One knot, three forces', env: 'workshop', cam: { w: 9.6, h: 5.4, target: [.3, 2.35, 0], dir: [.06, .1, 1] },
    explain: 'A load hangs from the ceiling. A horizontal pull at the knot swings the upper rope aside. In equilibrium the three forces on the knot close a triangle.',
    params: [range('m', 'Load', 2, 8, 1, 6, 'kg'), range('F', 'Horizontal pull', 0, 80, 5, 50, 'N')],
    reads: { q: 'Angle with the vertical', t: 'Tension in the upper rope', w: 'Tension in the lower rope', e: 'Net force on the knot' },
    steps: ['Use 6 kg and 50 N. Calculate the angle first.', 'Does the length of the rope matter?', 'What pull gives 45°?'],
    remember: ['Equilibrium of a particle: the net external force is zero, so it is at rest or in uniform motion.', 'Three concurrent forces in equilibrium form a closed triangle, taken in order.', 'Vertical: T₁ cos θ = mg. Horizontal: T₁ sin θ = F.', 'Divide: tan θ = F/(mg). The rope length drops out.'],
    note: 'Textbook case with g = 10 gives about 40°. Here g = 9.8 m/s². Rope mass is left out.',
    auto: [[{ m: 6, F: 50 }, '6 kg and 50 N: 40°.'], [{ m: 6, F: 0 }, 'No pull: straight down.'], [{ m: 2, F: 50 }, 'Lighter load: a much larger angle.']],
    make(root) {
      const A = [-1.7, 4.5]; add(root, K.rbox(5, .22, .8, .04), M.wood(), [-1, 4.62, 0]); for (const x of [-3.4, 1.3]) add(root, K.cyl(.09, .09, 4.6, 16), M.metal(), [x, 2.3, -.2]); const r1 = C.stick(root, M.wood(), .025), r2 = C.stick(root, M.wood(), .025), r3 = C.stick(root, M.wood(), .02), w = C.kg(root, 0xd9483b), kn = C.ball(root, 0xf4f1ea, .07), f1 = C.force(root, 0x5ab0ff, 'T₁', .05), f2 = C.force(root, 0xffc22e, 'mg', .05), f3 = C.force(root, 0x3ee08a, 'F', .05), p = C.plane(root, { x0: -10, x1: 100, y0: -20, y1: 110, k: .024, floor: false, step: 10, nums: false, c: [3.35, 2.3, -.3] }), t1 = p.arrow(0xffc22e, .04), t2 = p.arrow(0x3ee08a, .04), t3 = p.arrow(0x5ab0ff, .04); let S = {}, k = [0, 0], P0 = null, z = 0;
      return { dur: () => 4.2, draw(t, P) { P0 = P; const u = K.smooth(t / 2), Fn = P.F * u, W = P.m * G, q = Math.atan2(Fn, W) + (P.F ? .05 * Math.exp(-2 * Math.max(0, t - 2)) * Math.sin(7 * Math.max(0, t - 2)) * (t > 2 ? 1 : 0) : 0), L = 1.8; S = { W, q: Math.atan2(P.F, W), T: Math.hypot(P.F, W) }; k = [A[0] + L * Math.sin(q), A[1] - L * Math.cos(q)]; kn.position.set(k[0], k[1], 0); r1.to([A[0], A[1], 0], [k[0], k[1], 0]); r2.to([k[0], k[1], 0], [k[0], k[1] - .75, 0]); r3.to([k[0], k[1], 0], [k[0] + 1.1, k[1], 0]); r3.visible = P.F > 0; w.position.set(k[0], k[1] - .85, 0); w.size(P.m); const s = .0135; f1.put(k[0], k[1], .15, -Math.sin(q) * Math.hypot(Fn, W) * s, Math.cos(q) * Math.hypot(Fn, W) * s); f2.put(k[0], k[1], .15, 0, -W * s); f3.put(k[0], k[1], .15, Fn * s || .001, 0); z = K.smooth((t - 2.4) / 1.4); const a = K.clamp(z * 3, 0, 1), b = K.clamp(z * 3 - 1, 0, 1), c = K.clamp(z * 3 - 2, 0, 1); t1.set(0, 90, 0, -W * a, .05); t2.set(0, 90 - W, P.F * b, 0, .08); t3.set(P.F, 90 - W, -P.F * c, W * c, .11); if (!P.F || b < .01) t2.visible = false; if (c < .01) t3.visible = false; },
        read: (t, P, done) => [{ q: F(S.q / D, 1) + '°', t: F(S.T, 1) + ' N', w: F(S.W, 1) + ' N', e: '0' }, done ? 'rest' : 'info', done ? `In equilibrium at ${F(S.q / D, 1)}°` : t < 2 ? 'Pulling' : 'Drawing the triangle', `tan θ = ${P.F} ÷ ${F(S.W, 1)} = ${F(P.F / S.W, 2)}. T₁ = √(${F(S.W, 1)}² + ${P.F}²) = ${F(S.T, 1)} N.`],
        labels: [f1.lab('cyan', 3, 8), f2.lab('amber', 3, -14), f3.lab(undefined, 3, 10), p.lab(() => z > .3 ? 'mg' : '', () => [0, 90 - P0.m * G / 2, .1], 'amber', 1, 0), p.lab(() => z > .95 && P0.F > 10 ? 'T₁' : '', () => [P0.F / 2, 90 - P0.m * G / 2, .12], 'cyan', 1, 0), p.lab(() => z > .6 && P0.F > 10 ? 'F' : '', () => [P0.F / 2, 90 - P0.m * G, .1], undefined, 1, -18)] };
    }
  });

  const LIM = 150, two = {
    nav: 'Two strings', title: 'Flatter strings pull harder', env: 'studio', cam: { w: 9.4, h: 5.6, target: [0, 2.6, 0], dir: [.05, .1, 1] },
    explain: 'A sign hangs from two strings. Set the angle each string makes with the horizontal. Flat strings have to pull very hard to hold the same weight. Each string breaks above 150 N.',
    params: [range('m', 'Mass of the sign', 2, 12, 1, 8, 'kg'), range('a', 'Angle of the left string', 10, 60, 5, 45, '°'), range('b', 'Angle of the right string', 10, 60, 5, 45, '°')],
    reads: { l: 'Tension, left', r: 'Tension, right', h: 'Horizontal parts', v: 'Sum of upward parts' },
    steps: ['Compare 60°, 30° and 10° on both sides.', 'With unequal angles, which string pulls harder?', 'Find an arrangement in which each tension equals the weight.'],
    remember: ['Horizontal: T₁ cos α = T₂ cos β. Vertical: T₁ sin α + T₂ sin β = mg.', 'The steeper string carries the larger tension.', 'As both angles go to 0 the tension grows without limit. No rope can be pulled perfectly straight with a load on it.', 'Lami: each force ÷ sine of the angle between the other two is the same.'],
    note: 'Angles are measured from the horizontal. Strings are light.',
    auto: [[{ m: 8, a: 45, b: 45 }, '45° each: 55 N each.'], [{ m: 8, a: 30, b: 30 }, '30° each: exactly the weight in each.'], [{ m: 8, a: 60, b: 30 }, 'The steeper left string pulls harder.'], [{ m: 8, a: 15, b: 15 }, '15° each: 151 N. The strings snap.']],
    make(root) {
      const Y = 4.7, W2 = 3.4; add(root, K.rbox(4.4, .2, .8, .04), M.metal(0x6b7785, .4), [0, Y + .1, 0]); for (const x of [-2.05, 2.05]) add(root, K.cyl(.08, .08, Y, 16), M.metal(), [x, Y / 2, -.25]); const s1 = C.stick(root, M.wood(), .022), s2 = C.stick(root, M.wood(), .022), sg = C.group(root), bd = C.board(sg, 1.1, .5, { legs: false }), f1 = C.force(root, 0x5ab0ff, () => F(S.a, 0) + ' N', .05), f2 = C.force(root, 0x3ee08a, () => F(S.b, 0) + ' N', .05), f3 = C.force(root, 0xffc22e, () => 'mg ' + F(S.W, 0) + ' N', .05), kn = C.ball(root, 0xf4f1ea, .06), lk = C.stick(root, M.metal(), .015); bd.position && bd.position.set(0, 0, 0); let S = { a: 0, b: 0, W: 0 }, key = 0;
      return { dur: () => 3, draw(t, P) { const a = P.a * D, b = P.b * D, W = P.m * G, q = Math.sin(a + b), h = W2 / (1 / Math.tan(a) + 1 / Math.tan(b)); S = { W, a: W * Math.cos(b) / q, b: W * Math.cos(a) / q }; S.snap = Math.max(S.a, S.b) > LIM; const x = -W2 / 2 + h / Math.tan(a), y = Y - h, u = K.smooth(t / 1.4), fall = S.snap && t > 1.6 ? Math.min(y - 1, .5 * 9.8 * (t - 1.6) ** 2 * .5) : 0; kn.position.set(x, y - fall, 0); const cut = fall > 0; s1.to([-W2 / 2, Y, 0], cut && S.a >= S.b ? [-W2 / 2 + .1, Y - .7, 0] : [x, y - fall, 0]); s2.to([W2 / 2, Y, 0], cut && S.b >= S.a - 1e-9 ? [W2 / 2 - .1, Y - .7, 0] : [x, y - fall, 0]); if (cut && S.a > S.b + 1e-9) s2.to([W2 / 2, Y, 0], [W2 / 2 - .1, Y - .9, 0]); if (cut && S.b > S.a + 1e-9) s1.to([-W2 / 2, Y, 0], [-W2 / 2 + .1, Y - .9, 0]); lk.to([x, y - fall, 0], [x, y - fall - .3, 0]); sg.position.set(x, y - fall - .58, 0); if (key !== P.m) { key = P.m; bd.set([[P.m + ' kg', .24, '#ffffff']]); } const k = .0095, c = v => Math.min(v, 190) * k * u; if (cut) { f1.off(); f2.off(); } else { f1.put(x, y, .15, -Math.cos(a) * c(S.a), Math.sin(a) * c(S.a)); f2.put(x, y, .15, Math.cos(b) * c(S.b), Math.sin(b) * c(S.b)); } f3.put(x, y - fall - .86, .3, 0, -c(W)); },
        read: (t, P, done) => [{ l: F(S.a, 1) + ' N', r: F(S.b, 1) + ' N', h: F(S.a * Math.cos(P.a * D), 1) + ' N each way', v: F(S.W, 1) + ' N' }, S.snap ? 'motion' : done ? 'rest' : 'info', S.snap ? (t > 1.6 ? 'Snapped!' : 'More than 150 N needed') : 'In equilibrium', S.snap ? `A string would need ${F(Math.max(S.a, S.b), 0)} N to hold the sign. That is above its limit.` : Math.abs(S.a - S.b) < .05 ? 'Equal angles share the weight equally.' : (S.a > S.b ? 'The left' : 'The right') + ' string is steeper and pulls harder.'],
        labels: [f1.lab('cyan', 3, 10), f2.lab(undefined, 3, 10), f3.lab('amber', 3, -16)] };
    }
  };
  C.activity(two);

  C.activity({
    nav: 'Held on a slope', title: 'At rest where it wants to slide', env: 'farm', cam: { w: 9.6, h: 5.2, target: [.2, 1.8, 0], dir: [.1, .14, 1] },
    explain: 'A barrel trolley stands on a smooth ramp, held by a rope parallel to the ramp. Weight, rope and ramp balance. Then cut the rope and only two forces are left.',
    params: [range('q', 'Ramp angle θ', 0, 50, 5, 30, '°'), range('m', 'Mass', 1, 8, 1, 5, 'kg'), choice('c', 'Rope', [[0, 'Holds'], [1, 'Cut after 1 s']], 0)],
    reads: { t: 'Rope tension mg sin θ', n: 'Push of the ramp mg cos θ', w: 'Weight mg', a: 'Acceleration' },
    steps: ['Find the angle at which the rope carries half the weight.', 'What is N on a level ramp?', 'Cut the rope. Which force is now unbalanced?'],
    remember: ['Choose axes along and across the ramp, then balance each separately.', 'Along: T = mg sin θ. Across: N = mg cos θ.', 'N is not equal to mg on a slope.', 'Rope cut: a = g sin θ down the ramp.'],
    note: 'Smooth ramp, light rope. g = 9.8 m/s².',
    auto: [[{ q: 30, m: 5, c: 0 }, '30°: the rope carries half the weight.'], [{ q: 50, m: 5, c: 0 }, 'Steeper: rope up, ramp push down.'], [{ q: 30, m: 5, c: 1 }, 'Rope cut: 4.9 m/s² down the ramp.']],
    make(root) {
      const L = 5, piv = [2.5, .25], R = C.group(root); R.position.set(piv[0], piv[1], 0); add(R, K.rbox(L, .1, 1.2, .02), C.surface('wood', [4, 1]), [-L / 2, -.05, 0]); const post = add(R, K.rbox(.12, .8, .5, .02), M.metal(), [-L + .15, .35, 0]), pt = C.stick(root, M.wood(), .07), c = C.cart(R, 0x2f7df0, .9, .6); add(c, K.cyl(.27, .27, .56, 28), M.paint(0xe0a92e), [0, .67, 0], [Math.PI / 2, 0, 0]); const rp = C.stick(R, M.wood(), .02), f1 = C.force(root, 0x3ee08a, 'T', .05), f2 = C.force(root, 0x5ab0ff, 'N', .05), f3 = C.force(root, 0xffc22e, 'mg', .05); let S = {}, P0 = null;
      return { dur: P => { const a = G * Math.sin(P.q * D); return P.c && a > .1 ? 1 + Math.sqrt(2 * 2.4 / a) * 1.6 + .5 : 2.4; }, draw(t, P) { P0 = P; const q = P.q * D, a = G * Math.sin(q), cut = P.c && t > 1, s = cut ? Math.min(2.4, .5 * a * ((t - 1) / 1.6) ** 2) : 0, x = -L + 1.9 + s, W = P.m * G; S = { a, cut, W, s }; R.rotation.z = -q; c.go(x, 0, x); rp.to([-L + .2, .32, 0], cut ? [-L + .9, .12, .1] : [x - .45, .32, 0]); pt.to([piv[0] - (L - .3) * Math.cos(q), 0, 0], [piv[0] - (L - .3) * Math.cos(q), piv[1] + (L - .3) * Math.sin(q) - .1, 0]); const o = [piv[0] + x * Math.cos(q) + .45 * Math.sin(q), piv[1] - x * Math.sin(q) + .45 * Math.cos(q)], k = .021, z = K.smooth(t / .8); f3.put(o[0], o[1], .5, 0, -W * k * z || -.001); f2.put(o[0], o[1], .5, Math.sin(q) * W * Math.cos(q) * k * z, Math.cos(q) * W * Math.cos(q) * k * z); if (cut || !P.q) f1.off(); else f1.put(o[0], o[1], .55, -Math.cos(q) * W * Math.sin(q) * k * z, Math.sin(q) * W * Math.sin(q) * k * z); },
        read: (t, P) => [{ t: S.cut ? '0 (cut)' : F(S.W * Math.sin(P.q * D), 1) + ' N', n: F(S.W * Math.cos(P.q * D), 1) + ' N', w: F(S.W, 1) + ' N', a: S.cut ? F(S.a, 2) + ' m/s²' : '0' }, S.cut && P.q ? 'motion' : 'rest', S.cut ? (P.q ? 'Slides down the ramp' : 'Still at rest: the ramp is level') : 'In equilibrium', S.cut && P.q ? 'Across the ramp the forces still balance. Along it mg sin θ is left over.' : P.q ? `T² + N² = (mg)²: ${F(S.W * Math.sin(P.q * D), 1)}² + ${F(S.W * Math.cos(P.q * D), 1)}² = ${F(S.W, 1)}².` : 'Level ramp: the rope is slack and N = mg.'],
        labels: [f1.lab(undefined, 3, 10), f2.lab('cyan', 3, 10), f3.lab('amber', 3, -16)] };
    }
  });
  C.missions(two, [
    ['Make each tension equal to the weight of the sign.', P => P.a === 30 && P.b === 30, { a: 30, b: 30, m: 8 }],
    ['Hang 12 kg with the smallest possible equal tensions.', P => P.m === 12 && P.a === 60 && P.b === 60, { m: 12, a: 60, b: 60 }],
    ['Make the left tension exactly half the weight.', P => P.a === 30 && P.b === 60, { m: 8, a: 30, b: 60 }],
    ['Snap the strings with a sign of only 6 kg.', P => { const a = P.a * D, b = P.b * D; return P.m === 6 && P.m * G * Math.max(Math.cos(a), Math.cos(b)) / Math.sin(a + b) > LIM; }, { m: 6, a: 10, b: 10 }],
    ['With both strings at 45°, get 49 N in each (nearest newton).', P => P.a === 45 && P.b === 45 && P.m === 7, { m: 7, a: 45, b: 45 }]
  ], { defs: { m: 5, a: 40, b: 25 } });
})();
