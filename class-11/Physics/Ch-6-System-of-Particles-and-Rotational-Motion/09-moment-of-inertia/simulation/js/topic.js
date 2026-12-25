/* Unit 9: Moment of inertia */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, G, D, TAU } = C;
  const I2 = P => 2 * P.m * P.r * P.r, near = (a, b) => Math.abs(a - b) < 1e-6, dumb = {
    nav: 'Move the masses', title: 'Distance counts twice', env: 'lab', cam: { w: 7.6, h: 4.8, target: [0, 1.75, 0], dir: [.1, .3, 1] },
    explain: 'Two equal masses sit on a light rod that turns about a vertical axis. The same torque of 1 N m acts every time. Slide the masses out and see how hard it becomes to start the rotation.',
    params: [range('m', 'Each mass', 1, 4, 1, 2, 'kg'), range('r', 'Distance from the axis', .4, 1.2, .2, .8, 'm', 1)],
    reads: { i: 'Moment of inertia 2mr²', a: 'Angular acceleration', w: 'ω after 4 s', n: 'Turns so far' },
    steps: ['Double the mass. What happens to I?', 'Double the distance instead.', 'Which change matters more, and why?'],
    remember: ['I = Σ mᵢrᵢ², unit kg m².', 'I plays the part of mass in rotation: τ = Iα and K = ½Iω².', 'I depends on the mass, on how it is spread out, and on the axis.', 'A flywheel has its mass at the rim to get a large I.'],
    note: 'Rod and axle are taken as massless, the masses as small. The rotation starts from rest.',
    auto: [[{ m: 2, r: .6 }, 'I = 1.44 kg m².'], [{ m: 4, r: .6 }, 'Double the mass: twice I.'], [{ m: 2, r: 1.2 }, 'Double the distance: four times I.']],
    make(root) {
      const k = 1.9, Y = 1.75, g = C.group(root), A = [1, -1].map(s => { const q = add(g, new T.SphereGeometry(1, 36, 24), M.paint(s > 0 ? 0xd9483b : 0x2f7df0)); q.s = s; return q; }), graph = C.graph('Moment of inertia against distance'), cl = C.curl(root, 0x3ee08a, .45, .03), dt = C.dots(root, 100, 0xffd24a, .018); g.position.y = Y; add(g, K.cyl(.035, .035, 2.6 * k, 14), M.metal(), null, [0, 0, Math.PI / 2]); add(g, K.cyl(.13, .13, .2, 28), M.metal(0x8d99a6, .4)); add(root, K.cyl(.06, .06, Y + .5, 18), M.metal(), [0, (Y + .5) / 2, 0]); add(root, K.cyl(.7, .8, .12, 48), M.dark(), [0, .06, 0]); cl.position.y = Y + .6; cl.rotation.x = -Math.PI / 2; let S = {};
      return { chart: graph, dur: () => 4, draw(t, P) { const I = I2(P), al = 1 / I, q = al * t * t / 2; S = { I, al, q }; g.rotation.y = q; A.forEach(o => { o.position.x = o.s * P.r * k; o.scale.setScalar(.13 + .1 * Math.cbrt(P.m)); }); cl.go(1); dt.set(100, i => [Math.cos(i / 100 * TAU) * P.r * k, Y, Math.sin(i / 100 * TAU) * P.r * k]); graph.draw({ x0: 0, x1: 1.2, y0: 0, y1: 12, nx: 6, ny: 4, xd: 1, xl: 'distance (m)', yl: 'I (kg m²)', lines: [[r => 2 * P.m * r * r, '#3ee0c4', P.m + ' kg each']], dots: [[P.r, I, '#ffffff']] }); },
        read: (t, P) => [{ i: F(S.I, 2) + ' kg m²', a: F(S.al, 2) + ' rad/s²', w: F(S.al * 4, 2) + ' rad/s', n: F(S.q / TAU, 2) }, 'rest', `I = ${F(S.I, 2)} kg m²`, `2 × ${P.m} × ${F(P.r, 1)}² = ${F(S.I, 2)}. α = 1 N m ÷ ${F(S.I, 2)} = ${F(S.al, 2)} rad/s².`],
        labels: [C.label('axis', () => [0, Y + .5, 0], undefined, 1, 20)] };
    }
  };
  C.activity(dumb);

  const SH = [['Ring', 1, 0xd9483b, '#ff7d6e'], ['Disc', .5, 0x2f7df0, '#5ab0ff'], ['Sphere', .4, 0xe0a92e, '#ffc22e']];
  C.activity({
    nav: 'Rolling race', title: 'Ring, disc or ball: who wins?', env: 'workshop', cam: { w: 9.6, h: 5.4, target: [0, 1.1, 0], dir: [.1, .8, 1] },
    explain: 'A ring, a solid disc and a solid ball roll down the same slope without slipping. Part of the energy goes into turning. The body that needs least for turning moves fastest.',
    params: [range('q', 'Slope', 5, 25, 5, 15, '°'), range('m', 'Mass of all bodies', 1, 5, 1, 2, 'kg'), range('R', 'Radius of all bodies', 10, 30, 10, 20, 'cm')],
    reads: { a: 'Time of the ring', b: 'Time of the disc', c: 'Time of the ball', k: 'Part of the energy in turning' },
    steps: ['Guess the order before the start.', 'Change the mass, then the radius. Does the order change?', 'Why is the ring always last?'],
    remember: ['I: ring MR², disc ½MR², solid sphere ⅖MR².', 'Rolling: K = ½Mv² + ½Iω² with v = ωR.', 'a = g sin θ ÷ (1 + I/MR²): mass and radius cancel.', 'Share of turning energy: ring 1/2, disc 1/3, sphere 2/7.'],
    note: 'Slope 4 m long. Rolling without slipping, no air resistance. Slightly slowed down.',
    auto: [[{ q: 15, m: 2, R: 20 }, 'Ball first, then the disc, the ring last.'], [{ q: 15, m: 5, R: 30 }, 'Heavier and larger: the same times.'], [{ q: 25, m: 2, R: 20 }, 'Steeper: faster, the same order.']],
    make(root) {
      const k = 1.75, L = 4 * k, ramp = C.group(root), bd = add(ramp, K.box(L + 1.4, .12, 3), C.surface('wood', [5, 2])), fin = add(ramp, K.box(.06, .135, 3), M.paint(0xd9302b)), lg = [0, 1].map(() => add(root, K.box(.14, 1, .14), M.wood())), graph = C.graph('Speed against time'), B = SH.map((q, i) => { const g = C.group(ramp); g.i = C.group(g); if (i === 0) add(g.i, new T.TorusGeometry(.86, .14, 18, 60), M.paint(q[2])).scale.z = 1.6; else if (i === 1) { add(g.i, K.cyl(1, 1, .42, 56), M.paint(q[2]), null, [Math.PI / 2, 0, 0]); add(g.i, K.box(1.5, .16, .44), M.satin(0xf4f1ea)); } else { add(g.i, new T.SphereGeometry(1, 40, 28), M.paint(q[2])); add(g.i, new T.TorusGeometry(.985, .04, 10, 60), M.satin(0xf4f1ea)); } if (i === 0) add(g.i, K.box(.24, .24, .5), M.satin(0xf4f1ea), [.86, 0, 0]); g.position.z = (i - 1) * .95; return g; }), v3 = new T.Vector3(); let S = {}; for (const z of [-.475, .475]) add(ramp, K.box(L + 1.2, .14, .03), M.satin(0xf4f1ea), [0, .002, z]);
      const acc = (P, c) => G * Math.sin(P.q * D) / (1 + c), tm = (P, c) => Math.sqrt(8 / acc(P, c));
      return { chart: graph, dur: P => tm(P, 1) * 1.4 + .5, draw(t, P) { const q = P.q * D, s = Math.max(0, (t - .2) / 1.4), r = P.R / 100 * k; ramp.rotation.z = -q; ramp.position.y = .22 + Math.sin(q) * (L / 2 + .7); fin.position.x = L / 2 - .1; const tl = [-L / 2 - .4, 0]; lg[0].visible = P.q > 5; const hh = Math.max(.05, ramp.position.y + Math.sin(q) * (L / 2 + .3) - .08); lg.forEach((o, i) => { o.scale.y = hh; o.position.set(-Math.cos(q) * (L / 2 + .3), hh / 2, i ? 1.2 : -1.2); o.visible = true; }); S.t = SH.map(o => tm(P, o[1])); S.x = SH.map((o, i) => Math.min(4, acc(P, o[1]) * s * s / 2)); B.forEach((b, i) => { b.scale.setScalar(r); b.position.set(-L / 2 - .1 + S.x[i] * k, .06 + r, b.position.z); b.i.rotation.z = -S.x[i] * k / r; }); S.w = S.x.filter(x => x >= 4 - 1e-9).length; const X = Math.ceil(S.t[0]); graph.draw({ x0: 0, x1: X, y0: 0, y1: 8, nx: X, ny: 4, xl: 't (s)', yl: 'v (m/s)', lines: SH.map((o, i) => [u => acc(P, o[1]) * u, o[3], o[0].toLowerCase(), undefined, 0, S.t[i]]), dots: SH.map((o, i) => [Math.min(s, S.t[i]), acc(P, o[1]) * Math.min(s, S.t[i]), o[3]]) }); ramp.updateMatrixWorld(true); S.p = B.map(b => { v3.set(b.position.x, b.position.y + r, b.position.z); ramp.localToWorld(v3); return [v3.x, v3.y, v3.z]; }); },
        read: (t, P) => [{ a: F(S.t[0], 2) + ' s', b: F(S.t[1], 2) + ' s', c: F(S.t[2], 2) + ' s', k: '50%, 33%, 29%' }, S.w === 3 ? 'rest' : 'info', S.w === 3 ? 'Ball, disc, ring' : S.w === 0 ? 'Rolling' : S.w === 1 ? 'The ball wins' : 'The disc comes second', `a = g sin ${P.q}° ÷ (1 + I/MR²): ${SH.map(o => F(acc(P, o[1]), 2)).join(', ')} m/s².`],
        labels: SH.map((o, i) => C.label(o[0].toLowerCase(), () => S.p[i], i === 0 ? 'amber' : i === 1 ? 'cyan' : undefined, 3, 10)) };
    }
  });

  const BO = [['Ring, own axis', 1, 'MR²', 'ring'], ['Ring, diameter', .5, '½MR²', 'ring ⌀'], ['Disc, own axis', .5, '½MR²', 'disc'], ['Disc, diameter', .25, '¼MR²', 'disc ⌀'], ['Cylinder', .5, '½MR²', 'cyl.'], ['Solid sphere', .4, '⅖MR²', 'sphere'], ['Rod, middle', 1 / 12, 'ML²/12', 'rod']];
  C.activity({
    nav: 'Choose the axis', title: 'Seven bodies worth knowing', env: 'studio', cam: { w: 7.6, h: 4.8, target: [0, 1.85, 0], dir: [.1, .28, 1] },
    explain: 'The moment of inertia depends on the axis as well as on the body. A ring is twice as hard to turn about its own axis as about a diameter. Compare seven standard cases.',
    params: [choice('k', 'Body and axis', BO.map((q, i) => [i, q[0]]), 0), range('m', 'Mass M', 1, 5, 1, 2, 'kg'), range('r', 'Radius R (rod: length L)', .2, 1, .2, 1, 'm', 1)],
    reads: { i: 'Moment of inertia', f: 'Formula', k: 'Radius of gyration k', e: 'Energy at 2 rad/s' },
    steps: ['Compare ring and disc of the same M and R.', 'Turn both about a diameter. By what factor does I fall?', 'Compare the seven bars in the chart.'],
    remember: ['Ring MR², disc and cylinder ½MR², sphere ⅖MR², rod about its middle ML²/12.', 'About a diameter: ring ½MR², disc ¼MR².', 'Radius of gyration k: I = Mk². It is the distance at which the whole mass would give the same I.', 'The farther the mass from the axis, the larger I.'],
    note: 'Uniform bodies. The white line is the axis; the yellow dots show the radius of gyration.',
    auto: [[{ k: 0, m: 2, r: 1 }, 'Ring: all mass at distance R, I = 2 kg m².'], [{ k: 1, m: 2, r: 1 }, 'About a diameter: half.'], [{ k: 2, m: 2, r: 1 }, 'Disc: also half of the ring.'], [{ k: 6, m: 2, r: 1 }, 'Rod: much of its mass is near the axis.']],
    make(root) {
      const Y = 1.9, s = 1.45, g = C.group(root), P1 = M.paint(0x2f7df0), W = M.satin(0xf4f1ea), O = BO.map((_, i) => { const q = C.group(g); if (i < 2) { const h = C.group(q); add(h, new T.TorusGeometry(.96, .05, 16, 80), P1); add(h, K.box(.14, .14, .14), W, [.96, 0, 0]); if (i === 0) h.rotation.x = Math.PI / 2; } else if (i < 4) { const h = C.group(q); add(h, K.cyl(1, 1, .08, 72), P1, null, [Math.PI / 2, 0, 0]); add(h, K.box(1.8, .1, .09), W); if (i === 2) h.rotation.x = Math.PI / 2; } else if (i === 4) { add(q, K.cyl(1, 1, 1.2, 64), P1); add(q, K.box(1.8, 1.21, .1), W); add(q, K.box(.1, 1, 2.01), W); } else if (i === 5) { add(q, new T.SphereGeometry(1, 48, 32), P1); add(q, new T.TorusGeometry(.985, .03, 10, 70), W); } else { add(q, K.cyl(.05, .05, 1, 18), P1, null, [0, 0, Math.PI / 2]); add(q, K.cyl(.055, .055, .1, 18), W, [.45, 0, 0], [0, 0, Math.PI / 2]); } return q; }), ax = C.stick(root, 0xffffff, .018), kd = C.dots(root, 90, 0xffd24a, .025), ch = C.barsS('Moment of inertia of all seven (kg m²)', 2), bd = C.board(root, 1.9, .7, {}); bd.position.set(-2.6, 3.5, 0); kd.material.depthTest = false; kd.material.transparent = true; kd.renderOrder = 9; add(root, K.cyl(.6, .7, .1, 40), M.dark(), [0, .05, 0]); g.position.y = Y; ax.to([0, .1, 0], [0, 3.75, 0]); let S = {};
      return { chart: ch, dur: () => 5, draw(t, P) { const b = BO[P.k], I = b[1] * P.m * P.r * P.r, kk = Math.sqrt(b[1]) * P.r; S = { I, kk }; O.forEach((o, i) => { o.visible = i === P.k; }); const o = O[P.k]; o.scale.setScalar(P.r * s); if (P.k === 6) o.scale.setScalar(P.r * s * 1.8); g.rotation.y = 2 * t; const f = P.k === 6 ? 1.8 : 1; kd.set(90, i => [Math.cos(i / 90 * TAU) * kk * s * f, Y, Math.sin(i / 90 * TAU) * kk * s * f]); bd.set([[b[2], .32, '#ffd24a']]); ch.draw(BO.map((q, i) => [q[3], q[1] * P.m * P.r * P.r, i === P.k ? '#ffd24a' : '#40639a']), P.m * P.r * P.r); },
        read: (t, P) => [{ i: F(S.I, 3) + ' kg m²', f: BO[P.k][2], k: F(S.kk, 2) + ' m', e: F(2 * S.I, 2) + ' J' }, 'rest', `${BO[P.k][0]}: I = ${F(S.I, 3)} kg m²`, `${P.m} kg × (${F(S.kk, 2)} m)² = ${F(S.I, 3)} kg m².`],
        labels: [C.label('axis', () => [0, 3.75, 0], undefined, 1, 8), C.label('k', () => [S.kk * s * (O[6].visible ? 1.8 : 1), Y, .05], 'amber', 2, -22)] };
    }
  });
  C.missions(dumb, [
    ['Make a moment of inertia of exactly 2 kg m².', P => near(I2(P), 2), { m: 1, r: 1 }],
    ['Make a moment of inertia of exactly 8 kg m².', P => near(I2(P), 8), { m: 4, r: 1 }],
    ['With 1 kg masses, match the I of 4 kg masses at 0.6 m.', P => P.m === 1 && near(I2(P), 2.88), { m: 1, r: 1.2 }],
    ['Reach the greatest angular velocity after 4 s.', P => P.m === 1 && near(P.r, .4), { m: 1, r: .4 }],
    ['Make the rotation as hard to start as possible.', P => P.m === 4 && near(P.r, 1.2), { m: 4, r: 1.2 }]
  ], { defs: { m: 3, r: .8 } });
})();
