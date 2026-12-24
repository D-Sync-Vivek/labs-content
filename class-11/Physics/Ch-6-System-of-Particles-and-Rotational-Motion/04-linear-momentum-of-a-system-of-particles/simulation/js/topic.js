/* Unit 4: Linear momentum of a system of particles */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, D, TAU } = C;
  const PP = P => [P.a * P.u, P.b * P.w], sum = {
    nav: 'Add the momenta', title: 'Total momentum = M × velocity of the centre of mass', env: 'studio', cam: { w: 9.8, h: 6.4, target: [0, .2, .3], dir: C.TOP },
    explain: 'Red slides to the right and blue slides away from you. Add their momenta as vectors. The yellow dot is the centre of mass. It moves exactly along the total momentum.',
    params: [range('a', 'Mass of red', 1, 4, 1, 3, 'kg'), range('u', 'Speed of red, along x', 0, 4, 1, 2, 'm/s'), range('b', 'Mass of blue', 1, 4, 1, 2, 'kg'), range('w', 'Speed of blue, along y', 0, 4, 1, 4, 'm/s')],
    reads: { p: 'Total momentum, size', d: 'Its direction from x', v: 'Speed of the centre of mass', m: 'Momentum red, blue' },
    steps: ['Predict the size of the total momentum with Pythagoras.', 'Divide it by the total mass. Compare with the speed of the yellow dot.', 'Stop one puck. Where does the centre of mass go?'],
    remember: ['P = p₁ + p₂ + … = M V(cm).', 'dP/dt = F(external).', 'No outside force: P is constant and the centre of mass moves uniformly in a straight line, or stays at rest.', 'The vector equation stands for three equations: x, y and z separately.'],
    note: 'Seen from above; smooth table. One square is 1 m. The arrows at the lower left add p₁ and p₂.',
    auto: [[{ a: 3, u: 2, b: 2, w: 4 }, '6 and 8 at right angles give 10 kg m/s.'], [{ a: 2, u: 2, b: 1, w: 4 }, 'Equal momenta: 45°.'], [{ a: 1, u: 4, b: 4, w: 0 }, 'Blue at rest: the centre of mass still moves.']],
    make(root) {
      const p = C.plane(root, { x0: -7, x1: 7, y0: -4.6, y1: 4.6, k: .62, tone: 'dark', nums: false }), A = C.puck(root, 0xd9483b, 1), B = C.puck(root, 0x2f7df0, 1), cm = C.ball(root, 0xffd24a, .1), v1 = p.arrow(0xff7d6e, .05), v2 = p.arrow(0x5ab0ff, .05), vc = p.arrow(0xffd24a, .055), a1 = p.arrow(0xff7d6e, .05), a2 = p.arrow(0x5ab0ff, .05), a3 = p.arrow(0xffd24a, .055), ln = p.line(0x9db0ce, .01), tc = p.dots(60, 0xffd24a, .025); let S = {}; const O = [-6.5, -4.1], ks = .24;
      return { dur: () => 3.6, draw(t, P) { const q = Math.min(3, t) * .6, at = s => { const A1 = [-6 + P.u * s, 3.4], B1 = [3.4, -4 + P.w * s], Mt = P.a + P.b; return [A1, B1, [(P.a * A1[0] + P.b * B1[0]) / Mt, (P.a * A1[1] + P.b * B1[1]) / Mt]]; }, [a, b, c] = at(q), [x, y] = PP(P), Mt = P.a + P.b, R = m => .17 + .09 * Math.cbrt(m); S = { a, b, c, x, y, P: Math.hypot(x, y), Mt }; p.set(A, ...a, 0, .02); p.set(B, ...b, 0, .02); A.scale.setScalar(R(P.a)); B.scale.setScalar(R(P.b)); cm.position.set(...p.at(...c, .16)); v1.set(...a, P.u * .4, 0, .3); v2.set(...b, 0, P.w * .4, .3); vc.set(...c, x / Mt * .4, y / Mt * .4, .2); const z = K.smooth(t / 1.4); a1.set(...O, x * ks, 0, .14); a2.set(O[0] + x * ks, O[1], 0, y * ks, .18); a3.set(...O, x * ks * z, y * ks * z, .24); ln.set(...a, ...b, .1); tc.put(Math.floor(q / .06 + 1e-6) + 1, i => at(i * .06)[2]); },
        read: (t, P) => [{ p: F(S.P, 1) + ' kg m/s', d: S.P ? F(Math.atan2(S.y, S.x) / D, 0) + '°' : '–', v: F(S.P / S.Mt, 2) + ' m/s', m: `${S.x}, ${S.y} kg m/s` }, 'rest', S.P ? `P = ${F(S.P, 1)} kg m/s` : 'Nothing moves', `√(${S.x}² + ${S.y}²) = ${F(S.P, 1)}. Divided by ${S.Mt} kg: ${F(S.P / S.Mt, 2)} m/s.`],
        labels: [p.lab('red', () => [...S.a, .2], 'amber', 2, 20), p.lab('blue', () => [...S.b, .2], 'cyan', 2, -28), p.lab('centre of mass', () => [...S.c, .2], undefined, 3, -26), p.lab(() => S.P > 2 ? 'P' : '', () => [O[0] + S.x * ks / 2, O[1] + S.y * ks / 2, .24], undefined, 2, 14)] };
    }
  };
  C.activity(sum);

  const RT = [[1, 'Equal halves'], [4, '4 to 1'], [55.5, 'Radium: 222 to 4']];
  C.activity({
    nav: 'Splitting nucleus', title: 'Back to back, if you look the right way', env: 'studio', cam: { w: 10, h: 6.4, target: [0, .2, .3], dir: C.TOP },
    explain: 'A moving nucleus breaks into a heavy and a light part. In the laboratory the paths look complicated. If you travel along with the centre of mass, the parts simply fly off back to back.',
    params: [choice('f', 'Look from', [[0, 'Laboratory'], [1, 'Centre of mass']], 0), choice('r', 'Masses', RT, 4), range('V', 'Speed before the split', 0, 3, 1, 2, ''), range('q', 'Direction of the light part', 0, 180, 30, 60, '°')],
    reads: { b: 'Total momentum before', a: 'Total momentum after', l: 'Light part: speed', h: 'Heavy part: speed' },
    steps: ['Look from the laboratory, then from the centre of mass.', 'Compare momentum before and after in both views.', 'Choose the radium masses. Why does the heavy part hardly notice?'],
    remember: ['Splitting is caused by internal forces, so P does not change.', 'In the centre-of-mass frame P = 0, so the parts have equal and opposite momenta.', 'The light part gets the larger speed: v₁/v₂ = m₂/m₁.', 'Textbook case: radium splits into radon and an alpha particle.'],
    note: 'Speeds in one arbitrary unit; the light part leaves at 3 units relative to the centre of mass and has mass 1.',
    auto: [[{ f: 0, r: 4, V: 2, q: 60 }, 'Laboratory: two slanting paths.'], [{ f: 1, r: 4, V: 2, q: 60 }, 'The same split from the centre of mass: back to back.'], [{ f: 1, r: 1, V: 2, q: 120 }, 'Equal halves: equal speeds.'], [{ f: 0, r: 55.5, V: 2, q: 90 }, 'Radium: the heavy part barely changes course.']],
    make(root) {
      const p = C.plane(root, { x0: -7, x1: 7, y0: -4.6, y1: 4.6, k: .62, tone: 'dark', nums: false }), N = C.ball(root, 0x8a5bd6, 1), H = C.ball(root, 0x2f7df0, 1), L = C.ball(root, 0xd9483b, .13), cm = add(root, new T.SphereGeometry(.07, 20, 14), new T.MeshBasicMaterial({ color: 0xffd24a, depthTest: false, transparent: true })), th = p.dots(80, 0x5ab0ff, .026), tl = p.dots(80, 0xff9a8f, .026), tc = p.dots(120, 0xffd24a, .018), vh = p.arrow(0x5ab0ff, .05), vl = p.arrow(0xff7d6e, .05), vn = p.arrow(0xc9a6ff, .05); let S = {}; const s = .36, t0 = 1.4; cm.renderOrder = 9; cm.castShadow = false;
      return { dur: () => 4.2, draw(t, P) { const V = P.f ? 0 : P.V, u = 3, c = Math.cos(P.q * D), n = Math.sin(P.q * D), l = [V + u * c, u * n], h = [V - u * c / P.r, -u * n / P.r], x0 = V ? -.8 : 0, R = .17 + .09 * Math.cbrt(Math.min(P.r, 12)), at = (v, q) => [x0 + v[0] * s * q, v[1] * s * q], q = t - t0, sp = q > 0; S = { l, h, V, sp, L: at(l, Math.max(0, q)), H: at(h, Math.max(0, q)), C: [x0 + V * s * q, 0] }; N.visible = !sp; H.visible = L.visible = sp; N.scale.setScalar(R + .06); N.position.set(...p.at(...S.C, R + .06)); H.scale.setScalar(R); H.position.set(...p.at(...S.H, R)); L.position.set(...p.at(...S.L, .15)); cm.position.set(...p.at(...S.C, .1)); const m = sp ? Math.floor(q / .04) + 1 : 0; th.put(m, i => at(h, i * .04)); tl.put(m, i => at(l, i * .04)); tc.put(Math.floor(t / .06) + 1, i => [x0 + V * s * (i * .06 - t0), 0]); vn.set(...S.C, V * .3, 0, .6); if (sp) vn.visible = false; vh.set(...S.H, h[0] * .3, h[1] * .3, .6); vl.set(...S.L, l[0] * .3, l[1] * .3, .5); if (!sp) vh.visible = vl.visible = false; },
        read: (t, P) => { const v = q => F(Math.hypot(...q), 2); return [{ b: F((P.r + 1) * S.V, 1), a: `${num(S.l[0] + P.r * S.h[0], 1)} along x, ${num(S.l[1] + P.r * S.h[1], 1)} along y`, l: v(S.l), h: v(S.h) }, S.sp ? 'rest' : 'info', !S.sp ? (S.V ? 'Before the split' : 'Nucleus at rest in this view') : P.f || !P.V ? 'Back to back' : 'Momentum along x unchanged', P.f || !P.V ? 'Total momentum is zero before and after.' : `The sideways momenta cancel: ${F(S.l[1], 2)} × 1 = ${F(-S.h[1], 2)} × ${P.r}.`]; },
        labels: [p.lab(() => S.sp ? 'light' : '', () => [...S.L, .3], 'amber', 3, 16), p.lab(() => S.sp ? 'heavy' : 'nucleus', () => S.sp ? [...S.H, .5] : [...S.C, .5], 'cyan', 3, 20), p.lab('centre of mass', () => [...S.C, .1], undefined, 1, -34)] };
    }
  });

  C.activity({
    nav: 'Double star', title: 'Two loops that hide a straight line', env: 'space', cam: { w: 11, h: 6, target: [0, 0, 0], dir: [0, .12, 1], floor: -9 },
    explain: 'Two stars circle each other while the pair drifts through space. Seen from outside, each star draws a wavy path. The centre of mass goes in a straight line at constant speed.',
    params: [range('a', 'Mass of the yellow star', 1, 4, 1, 3), range('b', 'Mass of the blue star', 1, 4, 1, 1), range('V', 'Drift speed', 0, 2, .5, 1, '', 1), choice('f', 'Look from', [[0, 'Outside'], [1, 'Centre of mass']], 0)],
    reads: { r: 'Distances from the centre of mass', v: 'Orbital speeds, yellow : blue', p: 'Total momentum', c: 'Centre of mass' },
    steps: ['Watch the white dot only.', 'Switch to the view from the centre of mass. What paths do you see?', 'Make the masses equal. Compare the circles.'],
    remember: ['No outside force acts on the pair, so its centre of mass moves uniformly.', 'Seen from the centre of mass, both stars move in circles, always on opposite sides.', 'r₁/r₂ = m₂/m₁: the heavier star stays closer.', 'Complicated motion = simple motion of the centre of mass + motion about it.'],
    note: 'Masses and speeds in simple units. Circular orbits; sizes are not to scale.',
    auto: [[{ a: 3, b: 1, V: 1, f: 0 }, 'From outside: two wavy paths, one straight line.'], [{ a: 3, b: 1, V: 1, f: 1 }, 'From the centre of mass: two circles.'], [{ a: 2, b: 2, V: 1, f: 0 }, 'Equal masses: equal loops.']],
    make(root) {
      const mk = c => { const m = add(root, new T.SphereGeometry(1, 36, 24), new T.MeshBasicMaterial({ color: c })); m.castShadow = false; return m; }, A = mk(0xffd24a), B = mk(0x7fb8ff), cm = mk(0xffffff), ln = C.stick(root, 0x5b6f92, .012), ta = C.dots(root, 240, 0xffd24a, .025), tb = C.dots(root, 240, 0x7fb8ff, .025), tc = C.dots(root, 120, 0xffffff, .018), d = 3; cm.scale.setScalar(.07); let S = {};
      return { dur: () => 9, draw(t, P) { const Mt = P.a + P.b, w = .85 * Math.sqrt(Mt / 4), V = P.f ? 0 : P.V, r1 = d * P.b / Mt, r2 = d * P.a / Mt, X0 = -V * .42 * 4.5, c = s => X0 + V * .42 * s, a = s => [c(s) + Math.cos(w * s) * r1, Math.sin(w * s) * r1, 0], b = s => [c(s) - Math.cos(w * s) * r2, -Math.sin(w * s) * r2, 0], pa = a(t), pb = b(t), R = m => .17 + .12 * Math.cbrt(m); A.position.set(...pa); B.position.set(...pb); A.scale.setScalar(R(P.a)); B.scale.setScalar(R(P.b)); cm.position.set(c(t), 0, .1); ln.to(pa, pb); ta.set(Math.floor(t / 9 * 238) + 1, i => a(i / 238 * 9)); tb.set(Math.floor(t / 9 * 238) + 1, i => b(i / 238 * 9)); tc.set(Math.floor(t / 9 * 118) + 1, i => [c(i / 118 * 9), 0, 0]); S = { r1, r2, V, Mt, pa, pb, c: c(t) }; },
        read: (t, P) => [{ r: `${F(S.r1, 2)} and ${F(S.r2, 2)}`, v: `${P.b} : ${P.a}`, p: F(S.Mt * S.V, 1), c: S.V ? 'straight line, constant speed' : 'at rest' }, 'rest', S.V ? 'The centre of mass drifts in a straight line' : 'Both stars circle the centre of mass', `${P.a} × ${F(S.r1, 2)} = ${P.b} × ${F(S.r2, 2)}.`],
        labels: [C.label('yellow', () => S.pa, 'amber', 2, 26), C.label('blue', () => S.pb, 'cyan', 2, 26), C.label('centre of mass', () => [S.c, 0, .1], undefined, 3, -24)] };
    }
  });
  C.missions(sum, [
    ['Give the system a total momentum of exactly 5 kg m/s, with both pucks moving.', P => { const [x, y] = PP(P); return x > 0 && y > 0 && x * x + y * y === 25; }, { a: 3, u: 1, b: 2, w: 2 }],
    ['Send the centre of mass off at exactly 45°.', P => { const [x, y] = PP(P); return x === y && x > 0; }, { a: 2, u: 2, b: 4, w: 1 }],
    ['Move the centre of mass straight along y at 2 m/s.', P => P.u === 0 && P.b * P.w === 2 * (P.a + P.b), { a: 2, u: 0, b: 2, w: 4 }],
    ['Reach a total momentum of exactly 10 kg m/s with both moving.', P => { const [x, y] = PP(P); return x > 0 && y > 0 && x * x + y * y === 100; }, { a: 3, u: 2, b: 4, w: 2 }],
    ['Find the greatest total momentum.', P => P.a * P.u === 16 && P.b * P.w === 16, { a: 4, u: 4, b: 4, w: 4 }]
  ], { defs: { a: 1, u: 1, b: 1, w: 2 } });
})();
