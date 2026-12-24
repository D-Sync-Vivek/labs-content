/* Unit 4: Resolution of vectors */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, TAU, D, num, sgn } = C, cs = q => Math.cos(q * D), sn = q => Math.sin(q * D), g0 = 9.8;
  const shade = {
    nav: 'Shadows', title: 'Two lamps, two components', env: 'studio', cam: { w: 7.4, h: 5.6, target: [.1, 2.15, 0], dir: [.35, .28, 1] },
    explain: 'A rod stands for the vector A. The lamp above throws its shadow on the floor: that is Aₓ. The lamp on the right throws its shadow on the wall: that is A_y.'.replace('A_y', 'Aᵧ'),
    params: [range('a', 'Magnitude A', 2, 10, 1, 10, ''), range('q', 'Angle θ with the floor', 0, 90, 5, 30, '°')],
    reads: { x: 'Aₓ = A cos θ', y: 'Aᵧ = A sin θ', c: '√(Aₓ² + Aᵧ²)', t: 'tan θ = Aᵧ ÷ Aₓ' },
    steps: ['Raise the angle from 0° to 90°. Which shadow grows?', 'At which angle are the shadows equal?', 'Rebuild A and θ from the two shadows.'],
    remember: ['Aₓ = A cos θ, Aᵧ = A sin θ (θ measured from the x-axis).', 'A = Aₓ î + Aᵧ ĵ.', 'A = √(Aₓ² + Aᵧ²), tan θ = Aᵧ/Aₓ.', 'A component can never be larger than the vector itself.'],
    note: 'Both lamps are far away, so their rays are parallel.',
    auto: [[{ a: 10, q: 30 }, '30°: 8.7 on the floor, 5 on the wall.'], [{ a: 10, q: 60 }, '60°: the values swap.'], [{ a: 10, q: 45 }, '45°: equal shadows.'], [{ a: 10, q: 90 }, '90°: no floor shadow at all.']],
    make(root) {
      const k = .38, O = [-2.3, .12, 0]; add(root, K.rbox(5.4, .1, 2.2, .03), M.satin(0xcfc7b4), [.2, .05, 0]); add(root, K.rbox(.1, 4.6, 2.2, .03), M.satin(0xcfc7b4), [-2.45, 2.3, 0]); const A = C.vec3(root, 0xffc22e, .085), fx = add(root, K.box(1, .012, .16), new T.MeshBasicMaterial({ color: 0xb02318 })), fy = add(root, K.box(.012, 1, .16), new T.MeshBasicMaterial({ color: 0x1d5fc4 })), rays = Array.from({ length: 6 }, (_, i) => C.stick(root, new T.MeshBasicMaterial({ color: i < 3 ? 0xffe9a8 : 0xbfe3ff, transparent: true, opacity: .55 }), .01)); rays.forEach(r => { r.castShadow = false; }); const l1 = C.group(root), l2 = C.group(root); for (const [g, c] of [[l1, 0xffe9a8], [l2, 0xbfe3ff]]) { add(g, new T.ConeGeometry(.22, .3, 24, 1, true), M.metal(0x5a6676, .4)); add(g, new T.SphereGeometry(.12, 20, 14), M.glow(c, 2), [0, -.1, 0]); } l2.rotation.z = -Math.PI / 2; const arc = C.dots(root, 40, 0x3ee0c4, .025); let P0 = { a: 10, q: 30 }, th = 0;
      return { dur: P => .8 + P.q / 60, draw(t, P) { P0 = P; th = Math.min(P.q, t * 60); const x = P.a * k * cs(th), y = P.a * k * sn(th), e = [O[0] + x, O[1] + y, 0]; A.to(O, e); fx.scale.x = Math.max(.001, x); fx.visible = x > .01; fx.position.set(O[0] + x / 2, .108, 0); fy.scale.y = Math.max(.001, y); fy.visible = y > .01; fy.position.set(-2.392, O[1] + y / 2, 0); l1.position.set(O[0] + x / 2, 4.75, 0); l2.position.set(3.05, O[1] + y / 2, 0); [1 / 3, 2 / 3, 1].forEach((s, i) => { rays[i].to([O[0] + x * s, 4.6, 0], [O[0] + x * s, .11, 0]); rays[i + 3].to([2.9, O[1] + y * s, 0], [-2.39, O[1] + y * s, 0]); if (x < .02) rays[i].visible = i === 0; if (y < .02) rays[i + 3].visible = i === 0; }); const n = Math.round(th / 90 * 24); arc.set(n, i => [O[0] + Math.cos((i + .5) / n * th * D) * .75, O[1] + Math.sin((i + .5) / n * th * D) * .75, 0]); },
        read: (t, P, done) => { const x = P.a * cs(th), y = P.a * sn(th); return [{ x: F(x, 2), y: F(y, 2), c: F(Math.hypot(x, y), 2), t: th > 89.9 ? 'not defined' : F(y / x, 2) }, done ? 'rest' : 'info', `A = ${C.ij(x, y, 2)}`, P.q === 0 ? 'Along the floor: the whole vector is Aₓ.' : P.q === 90 ? 'Straight up: the whole vector is Aᵧ.' : 'The two shadows together carry all the information about A.']; },
        labels: [C.label(() => 'A = ' + P0.a, () => [O[0] + P0.a * k * cs(th) * .6, O[1] + P0.a * k * sn(th) * .6, .1], undefined, 3, 14), C.label(() => 'Aₓ = ' + F(P0.a * cs(th), 1), () => [O[0] + P0.a * k * cs(th) / 2, .1, .3], 'amber', 3, -26), C.label(() => 'Aᵧ = ' + F(P0.a * sn(th), 1), () => [-2.38, O[1] + P0.a * k * sn(th) / 2, .3], 'cyan', 3, 0), C.label(() => th > 8 ? F(th, 0) + '°' : '', () => [O[0] + Math.cos(th * D / 2) * 1.05, O[1] + Math.sin(th * D / 2) * 1.05, .1], undefined, 1, 0)] };
    }
  };
  C.activity(shade);

  C.activity({
    nav: 'Pull a sledge', title: 'Only part of your pull moves it', env: 'park', cam: { w: 10.8, h: 4.9, target: [0, 1.6, 0], dir: [.03, .16, 1] },
    explain: 'You pull a sledge on smooth ice with a rope. The part of the force along the ice speeds it up. The part pointing up only lifts some of its weight off the ice.',
    params: [range('f', 'Pull F', 20, 80, 10, 60, 'N'), range('q', 'Rope angle θ', 0, 80, 10, 30, '°'), range('m', 'Mass of the loaded sledge', 20, 60, 10, 30, 'kg')],
    reads: { x: 'Along the ice, F cos θ', y: 'Upwards, F sin θ', a: 'Acceleration', n: 'Push of the ice, N' },
    steps: ['Pull at 0°, 30° and 60°. Compare the distances in 3 s.', 'At which angle is the forward part half of F?', 'What happens to N as the rope gets steeper?'],
    remember: ['Resolve the force along and perpendicular to the motion.', 'Forward: ma = F cos θ. Vertical: N + F sin θ = mg.', 'The perpendicular part does nothing to speed up the sledge.', 'On rough ground, lifting a little can help because it lowers N and so the friction.'],
    note: 'Friction is left out. The figures are drawn larger than the ruler scale.',
    auto: [[{ f: 60, q: 30, m: 30 }, '30°: most of the pull is forward.'], [{ f: 60, q: 0, m: 30 }, '0°: all of it is forward.'], [{ f: 60, q: 60, m: 30 }, '60°: only half is forward.'], [{ f: 60, q: 80, m: 30 }, '80°: almost all is wasted upwards.']],
    make(root) {
      root.add(K.mesh(K.box(40, .04, 3), new T.MeshStandardMaterial({ color: 0xa9cfe4, roughness: .15, metalness: .1 }), [0, .0, 0], null, false)); const tr = C.track(root, -4.6, 6.6, 1.6), sl = C.group(root), man = C.person(root, 'student'), rope = C.stick(root, M.dark(), .014), Fv = C.vec3(root, 0xffc22e, .06), Fx = C.vec3(root, 0xff6b5c, .055), Fy = C.vec3(root, 0x5ab0ff, .055), graph = C.graph('Forward and upward parts against angle'); for (const z of [-.28, .28]) add(sl, K.tube([[-.7, .06, z], [.5, .06, z], [.72, .14, z], [.78, .3, z]], .03, 30, 8), M.metal()); add(sl, K.rbox(1.25, .06, .66, .02), M.wood(), [-.05, .26, 0]); add(sl, K.rbox(.5, .4, .5, .05), M.paint(0x3a8f5b), [-.3, .5, 0]); add(sl, K.rbox(.42, .28, .46, .05), M.paint(0xe0a92e), [.22, .44, 0]); let P0 = { f: 60, q: 30, m: 30 }, x = 0, e = [0, 0];
      return { chart: graph, dur: () => 3.4, draw(t, P) { P0 = P; const a = P.f * cs(P.q) / P.m, q = Math.min(t, 3); x = .5 * a * q * q; tr.fit(0, Math.max(5, .5 * a * 9)); const X = tr.X(x); sl.position.set(X - .78, .02, 0); e = [X, .32]; const L = Math.min(1.5, .95 / Math.max(.2, sn(P.q))), hx = X + (P.q < 20 ? 1.4 : Math.max(.35, L * cs(P.q))), hy = P.q < 20 ? .32 + 1.4 * Math.tan(P.q * D) : .32 + Math.min(1.3, L * sn(P.q)); rope.to([X, .32, 0], [hx, hy, 0]); C.work(man, { at: [hx, Math.max(.55, hy), 0], face: Math.PI, spread: .05 }); man.walk(a * Math.min(q, 2.9) * .006, a * q > .05 ? 1 : 0); const s = .028; Fv.to([X, .34, .32], [X + P.f * s * cs(P.q), .34 + P.f * s * sn(P.q), .32]); Fx.to([X, .3, .42], [X + P.f * s * cs(P.q), .3, .42]); Fy.to([X, .34, .42], [X, .34 + P.f * s * sn(P.q), .42]);
          graph.draw({ x0: 0, x1: 80, y0: 0, y1: 80, xl: 'angle (°)', yl: 'force (N)', lines: [[k => P.f * cs(k), '#ff7d6e', 'forward'], [k => P.f * sn(k), '#5ab0ff', 'upward']], dots: [[P.q, P.f * cs(P.q), '#ff7d6e'], [P.q, P.f * sn(P.q), '#5ab0ff']] }); },
        read: (t, P, done) => { const fx = P.f * cs(P.q), fy = P.f * sn(P.q), a = fx / P.m; return [{ x: F(fx, 1) + ' N', y: F(fy, 1) + ' N', a: F(a, 2) + ' m/s²', n: F(P.m * g0 - fy, 0) + ' N' }, done ? 'rest' : 'info', `Moved ${F(x, 1)} m in ${F(Math.min(t, 3), 1)} s`, `a = F cos θ ÷ m = ${F(fx, 1)} ÷ ${P.m} = ${F(a, 2)} m/s².`]; },
        labels: [C.label(() => 'F', () => [e[0] + P0.f * .028 * cs(P0.q), .34 + P0.f * .028 * sn(P0.q), .32], undefined, 3, 6), C.label(() => 'F cos θ', () => [e[0] + P0.f * .028 * cs(P0.q) * .7, .3, .42], 'amber', 3, -26), C.label(() => P0.q ? 'F sin θ' : '', () => [e[0] - .1, .34 + P0.f * .028 * sn(P0.q), .42], 'cyan', 2, 8)] };
    }
  });

  C.activity({
    nav: 'Tilted axes', title: 'Turn the axes to suit the slope', env: 'workshop', cam: { w: 8.6, h: 5.2, target: [0, 1.75, 0], dir: [.12, .16, 1] },
    explain: 'Weight always points down. On a slope, choose one axis along the slope and one across it. Then a single part of the weight makes the block slide.',
    params: [range('q', 'Slope angle θ', 0, 60, 5, 30, '°'), range('m', 'Mass of the block', 1, 4, 1, 3, 'kg')],
    reads: { p: 'Along the slope, mg sin θ', n: 'Across the slope, mg cos θ', a: 'Acceleration g sin θ', w: 'Weight mg' },
    steps: ['Raise the slope slowly. Which part grows?', 'Change the mass. Does the acceleration change?', 'Why is it sin θ along the slope here, not cos θ?'],
    remember: ['You may choose any pair of perpendicular axes.', 'Along the slope: mg sin θ. Across it: mg cos θ.', 'The angle between the weight and the line across the slope equals the slope angle.', 'Smooth slope: a = g sin θ, whatever the mass.'],
    note: 'A smooth slope 4 m long. g = 9.8 m/s².',
    auto: [[{ q: 30, m: 3 }, '30°: half the weight acts along the slope.'], [{ q: 60, m: 3 }, 'Steeper: a larger part acts along it.'], [{ q: 30, m: 1 }, 'Less mass, but the same acceleration.'], [{ q: 0, m: 3 }, 'Level: nothing acts along it.']],
    make(root) {
      const L = 4.6, piv = [2.4, .3], ramp = C.group(root); add(root, K.rbox(6.4, .16, 1.6, .03), C.surface('wood', [3, 1]), [0, .08, 0]); ramp.position.set(piv[0], piv[1], 0); add(ramp, K.rbox(L + .4, .1, 1.1, .02), M.metal(0x9fb0c2, .35), [-L / 2, -.05, 0]); const post = C.stick(root, M.metal(), .05), blk = add(ramp, K.rbox(.56, .42, .56, .04), M.paint(0xd9483b)), W = C.vec3(root, 0xffc22e, .06).over(), P1 = C.vec3(root, 0xff6b5c, .055).over(), P2 = C.vec3(root, 0x5ab0ff, .055).over(), e1 = C.dots(root, 30, 0xffffff, .018), e2 = C.dots(root, 30, 0xffffff, .018), graph = C.graph('Parts of the weight against slope angle'); let P0 = { q: 30, m: 3 }, o = [0, 0], tp = [0, 0], a1 = [0, 0], a2 = [0, 0];
      const tm = P => { const a = g0 * sn(P.q); return a < .1 ? 2 : Math.sqrt(2 * 4 / a); };
      return { chart: graph, dur: P => Math.max(1.2, tm(P)) + 1.4, draw(t, P) { P0 = P; ramp.rotation.z = -P.q * D; const T0 = 1, s = P.q ? Math.min(3.9, .5 * g0 * sn(P.q) * Math.max(0, t - T0) ** 2) : 0; blk.position.set(-L + .35 + s * .98, .21, 0); const u = [cs(P.q), -sn(P.q)], n = [sn(P.q), cs(P.q)], bx = -L + .35 + s * .98; o = [piv[0] + u[0] * bx + n[0] * .21, piv[1] + u[1] * bx + n[1] * .21]; post.to([piv[0] - (L - .3) * cs(P.q), .15, 0], [piv[0] - (L - .3) * cs(P.q), piv[1] + (L - .3) * sn(P.q) - .06, 0]); const w = P.m * .42, z = .85; tp = [o[0], o[1] - w]; W.to([o[0], o[1], z], [tp[0], tp[1], z]); a1 = [o[0] + u[0] * w * sn(P.q), o[1] + u[1] * w * sn(P.q)]; a2 = [o[0] - n[0] * w * cs(P.q), o[1] - n[1] * w * cs(P.q)]; P1.to([o[0], o[1], z + .05], [...a1, z + .05]); P2.to([o[0], o[1], z + .05], [...a2, z + .05]); const d = P.q ? 30 : 0; e1.set(d, i => [K.lerp(a1[0], tp[0], i / 30), K.lerp(a1[1], tp[1], i / 30), z]); e2.set(d, i => [K.lerp(a2[0], tp[0], i / 30), K.lerp(a2[1], tp[1], i / 30), z]);
          graph.draw({ x0: 0, x1: 60, y0: 0, y1: 40, xl: 'slope angle (°)', yl: 'force (N)', lines: [[k => P.m * g0 * sn(k), '#ff7d6e', 'along'], [k => P.m * g0 * cs(k), '#5ab0ff', 'across']], dots: [[P.q, P.m * g0 * sn(P.q), '#ff7d6e'], [P.q, P.m * g0 * cs(P.q), '#5ab0ff']] }); },
        read: (t, P, done) => { const w = P.m * g0; return [{ p: F(w * sn(P.q), 1) + ' N', n: F(w * cs(P.q), 1) + ' N', a: F(g0 * sn(P.q), 2) + ' m/s²', w: F(w, 1) + ' N' }, P.q ? (done ? 'rest' : 'info') : 'info', P.q ? `Slides 4 m in ${F(tm(P), 2)} s` : 'No slope, no sliding', `(${F(w * sn(P.q), 1)})² + (${F(w * cs(P.q), 1)})² = (${F(w, 1)})². Same weight, new axes.`]; },
        labels: [C.label(() => 'mg', () => [...tp, .85], undefined, 3, -26), C.label(() => P0.q ? 'mg sin θ' : '', () => [...a1, .9], 'amber', 3, 8), C.label(() => P0.q ? 'mg cos θ' : '', () => [...a2, .9], 'cyan', 2, -10), C.label(() => P0.q ? 'θ = ' + P0.q + '°' : '', () => [1.4, .42, .6], undefined, 1, 0)] };
    }
  });
  C.missions(shade, [
    ['Make both components equal.', P => P.q === 45, { q: 45 }],
    ['With A = 10, make the wall shadow exactly 5.', P => P.a === 10 && P.q === 30, { a: 10, q: 30 }],
    ['Make the floor shadow half as long as A.', P => P.q === 60, { q: 60 }],
    ['Make Aₓ = 0 while A = 8.', P => P.q === 90 && P.a === 8, { a: 8, q: 90 }],
    ['Rebuild the vector with Aₓ = 3.46 and Aᵧ = 2.', P => P.a === 4 && P.q === 30, { a: 4, q: 30 }]
  ], { defs: { a: 6, q: 20 } });
})();
