/* Unit 2: Work-energy theorem */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, G } = C;
  C.activity({
    nav: 'Push a trolley', title: 'Work in, kinetic energy up', env: 'lab', cam: { w: 11, h: 5, target: [0, 1.5, 0], dir: C.SIDE },
    explain: 'A trolley already rolls on a smooth track. A constant net force acts on it over 4 m. Compare the work done with the change of ½mv².',
    params: [range('m', 'Mass', 1, 6, 1, 2, 'kg'), range('u', 'Starting speed', 0, 6, 1, 2, 'm/s'), range('F', 'Net force (− is backwards)', -20, 20, 2, 8, 'N')],
    reads: { w: 'Work so far, F × x', k: 'Kinetic energy now', d: 'K − K at start', v: 'Speed now' },
    steps: ['Compare "work" and "K − K at start" at any moment.', 'Use a backward force. What sign has the work?', 'Make the backward force so large that the trolley stops early.'],
    remember: ['Work-energy theorem: the change of kinetic energy equals the work done by the net force.', 'K₂ − K₁ = W. It follows from v² − u² = 2as multiplied by m/2.', 'It is a scalar form of the second law: no directions and no time in it.', 'Negative work means that kinetic energy is taken away.'],
    note: 'If the trolley comes to rest, the clip stops there.',
    auto: [[{ m: 2, u: 2, F: 8 }, '32 J of work: K goes from 4 J to 36 J.'], [{ m: 6, u: 2, F: 8 }, 'More mass: the same gain of 32 J.'], [{ m: 2, u: 6, F: -8 }, 'Backward force: 32 J are taken away.'], [{ m: 2, u: 2, F: -8 }, 'Only 4 J to lose: it stops after 0.5 m.']],
    make(root) {
      add(root, K.rbox(30, .06, 1.4, .01), M.satin(0x566274), [0, .02, 0]); const tr = C.track(root, -3, 5.6, 1.5), c = C.cart(root, 0x2f7df0, 1.2), b = Array.from({ length: 6 }, (_, i) => add(c, K.rbox(.3, .26, .4, .03), M.satin(0x93a1b1), [(i % 3 - 1) * .34, .53 + (i / 3 | 0) * .28, 0])), f = C.force(root, 0x3ee08a, () => 'net force ' + num(P0.F, 0) + ' N', .06), v = C.force(root, 0xffc22e, 'v', .045), chart = C.barsS('Energy (J)', 1); tr.fit(0, 4); let P0 = null, x = 0, w = 0;
      const S = P => { const a = P.F / P.m, e = P.u * P.u + 8 * a, stop = a < 0 && e < 0, d = P.u || a > 0 ? (stop ? -P.u * P.u / 2 / a : 4) : 0, ve = Math.sqrt(Math.max(0, P.u * P.u + 2 * a * d)), t1 = d ? 2 * d / (P.u + ve) : 1; return { a, stop, d, t1 }; };
      return { chart, dur: P => .5 + S(P).t1 * 1.5 + .4, draw(t, P) { P0 = P; const s = S(P), q = K.clamp((t - .5) / 1.5, 0, s.t1); x = s.d ? Math.min(s.d, P.u * q + .5 * s.a * q * q) : 0; w = s.d ? Math.sqrt(Math.max(0, P.u * P.u + 2 * s.a * x)) : 0; const X = tr.X(x); c.go(X); b.forEach((o, i) => { o.visible = i < P.m; }); f.put(X + (P.F < 0 ? -.6 : .6), .32, .4, s.d || P.F > 0 ? P.F * .075 || .001 : .001, 0); v.put(X, 1.35, .2, w * .16 || .001, 0); const K0 = .5 * P.m * P.u * P.u, top = Math.max(20, K0, K0 + P.F * s.d); chart.draw([['K at start', K0, '#5ab0ff'], ['work', P.F * x, '#3ee08a'], ['K now', K0 + P.F * x, '#ffd24a']], top); },
        read: (t, P, done) => { const K0 = .5 * P.m * P.u * P.u, s = S(P), W = P.F * x; return [{ w: num(W, 1) + ' J', k: F(K0 + W, 1) + ' J', d: num(W, 1) + ' J', v: F(w, 2) + ' m/s' }, done ? (s.stop || !s.d ? 'motion' : 'rest') : 'info', !s.d ? 'At rest: a backward force cannot act over any distance here' : done ? (s.stop ? `Stopped after ${F(s.d, 2)} m` : 'Passed the 4 m mark') : 'Force acting', !s.d ? (P.F ? 'Start it moving or push forwards.' : 'No speed and no force: nothing happens.') : `${F(K0, 1)} J ${W < 0 ? '−' : '+'} ${F(Math.abs(W), 1)} J = ${F(K0 + W, 1)} J.`]; },
        labels: [f.lab('cyan', 3, 12), v.lab('amber', 2, 10)] };
    }
  });

  const mb = .05, pass = P => { const K0 = .5 * mb * P.v * P.v, W = P.F * P.d / 100; return { K0, W: Math.min(K0, W), out: K0 > W + 1e-9, K1: Math.max(0, K0 - W), s: Math.min(P.d / 100, K0 / P.F) }; }, blk = {
    nav: 'Through a block', title: 'How fast does the ball come out?', env: 'workshop', cam: { w: 9.6, h: 4.8, target: [0, 1.4, 0], dir: [.06, .13, 1] },
    explain: 'A 50 g steel ball flies into a block of wood. The wood pushes back with a steady force. The work done against it comes out of the kinetic energy.',
    params: [range('v', 'Speed going in', 100, 300, 20, 200, 'm/s'), range('F', 'Resisting force of the wood', 1000, 6000, 500, 4500, 'N'), range('d', 'Thickness of the block', 5, 30, 5, 20, 'cm')],
    reads: { a: 'K going in', w: 'Work of the wood', b: 'K coming out', v: 'Speed coming out' },
    steps: ['Take away 90% of the kinetic energy. How much speed is left?', 'Find the thickness that just stops the ball.', 'Double the speed. How much deeper does it go?'],
    remember: ['K₂ = K₁ − Fd.', 'Losing 90% of K does not mean losing 90% of the speed, because K goes with v².', 'Textbook case: 1000 J in, 100 J out, speed falls from 200 to 63.2 m/s.', 'Depth of penetration = K/F, so double speed means four times the depth.'],
    note: 'Block drawn much larger than real. Flight in slow motion; the size of the ball is exaggerated.',
    auto: [[{ v: 200, F: 4500, d: 20 }, '1000 J in, 100 J out: 63 m/s.'], [{ v: 200, F: 4500, d: 25 }, 'Thicker: it stops inside after 22 cm.'], [{ v: 300, F: 4500, d: 25 }, 'Faster: it goes through.'], [{ v: 200, F: 2000, d: 20 }, 'Softer wood: only 400 J lost.']],
    make(root) {
      const k = .09, b = C.ball(root, 0x9fb0c2, .11), wd = add(root, K.box(1, 1.5, 1), new T.MeshStandardMaterial({ map: C.surface('wood').map, transparent: true, opacity: .62, roughness: .8 }), [0, 1.3, 0]), hole = C.stick(root, new T.MeshBasicMaterial({ color: 0x2a1a0c }), .06), f = C.force(root, 0xff5a4a, 'wood on ball', .06), v = C.force(root, 0xffc22e, () => F(sp, 0) + ' m/s', .05), graph = C.graph('Kinetic energy against depth'); add(root, K.rbox(4, .1, 1.6, .03), M.wood(), [0, .5, 0]); for (const x of [-1.7, 1.7]) add(root, K.cyl(.07, .07, .5, 14), M.metal(), [x, .25, 0]); let S = {}, x = 0, sp = 0; const Y = 1.35;
      return { chart: graph, dur: () => 4.2, draw(t, P) { S = pass(P); const L = P.d * k, x0 = -L / 2, xe = S.s * 100 * k; wd.scale.x = L; let dep = 0; if (t < 1.2) { x = x0 - (1.2 - t) * 3; sp = P.v; } else if (t < 2.8) { const q = (t - 1.2) / 1.6, r = S.out ? Math.sqrt(S.K1 / S.K0) : 0, u = (q - (1 - r) * q * q / 2) / ((1 + r) / 2); dep = xe * u; x = x0 + dep; sp = Math.sqrt(Math.max(0, 2 * (S.K0 - P.F * dep / k / 100) / mb)); } else { dep = xe; const v1 = Math.sqrt(2 * S.K1 / mb); sp = v1; x = x0 + dep + (t - 2.8) * 1.6 * v1 / P.v; } b.position.set(x, Y, 0); hole.to([x0, Y, 0], [x0 + Math.max(.01, dep), Y, 0]); hole.visible = dep > .02; f.put(x - .15, Y, .6, t > 1.2 && t < 2.8 ? -P.F * .00028 : .001, 0); v.put(x, Y + .95, .3, sp * .004 || .001, 0); S.dep = dep / k; const y1 = Math.max(500, Math.ceil(S.K0 / 500) * 500); graph.draw({ x0: 0, x1: 30, y0: 0, y1, nx: 6, ny: 5, xl: 'depth (cm)', yl: 'K (J)', lines: [[[[0, S.K0], [S.s * 100, S.K1], [30, S.K1]], '#ffd24a', 'K']], dots: [[S.dep, S.K0 - P.F * S.dep / 100, '#ffffff']] }); },
        read: (t, P, done) => [{ a: F(S.K0, 0) + ' J', w: '−' + F(P.F * S.dep / 100, 0) + ' J', b: S.out ? F(S.K1, 0) + ' J' : 'stays inside', v: S.out ? F(Math.sqrt(2 * S.K1 / mb), 1) + ' m/s' : '0' }, done ? (S.out ? 'rest' : 'motion') : 'info', done ? (S.out ? `Out at ${F(Math.sqrt(2 * S.K1 / mb), 1)} m/s` : `Stopped after ${F(S.s * 100, 1)} cm`) : t < 1.2 ? 'Flying in' : 'In the wood', S.out ? `${F(S.K0, 0)} − ${P.F} × ${F(P.d / 100, 2)} = ${F(S.K1, 0)} J are left, ${F(S.K1 / S.K0 * 100, 0)}% of the start.` : `The block could take ${F(P.F * P.d / 100, 0)} J, more than the ${F(S.K0, 0)} J the ball brings.`],
        labels: [f.lab('amber', 3, -26), v.lab('cyan', 3, 10)] };
    }
  };
  C.activity(blk);

  C.activity({
    nav: 'Falling raindrop', title: 'Find work you cannot measure directly', env: 'park', cam: { w: 9.6, h: 5.6, target: [0, 2.4, 0], dir: [.05, .1, 1] },
    explain: 'A drop falls from a cloud. The force of the air changes all the way down, so F × d is no help. The theorem gives its work anyway, from the speed at the ground.',
    params: [range('h', 'Height of the fall', 200, 1000, 100, 1000, 'm'), range('m', 'Mass of the drop', .5, 3, .5, 1, 'g', 1), range('v', 'Speed at the ground', 10, 60, 5, 50, 'm/s')],
    reads: { g: 'Work of gravity mgh', k: 'Kinetic energy at the ground', r: 'Work of the air', p: 'Share lost to the air' },
    steps: ['Calculate mgh and ½mv² for the default drop.', 'The rest must be the work of the air. What is its sign?', 'What speed would a drop reach without air?'],
    remember: ['W(gravity) + W(air) = ½mv² − 0.', 'So W(air) = ½mv² − mgh, although the force itself is unknown.', 'Textbook case (g = 10): 10.0 J, 1.25 J and −8.75 J.', 'Real raindrops land at only a few metres per second.'],
    note: 'Drop drawn far larger than real; the whole fall is shown in 4 s. g = 9.8 m/s².',
    auto: [[{ h: 1000, m: 1, v: 50 }, '9.8 J of gravity, only 1.25 J arrives.'], [{ h: 1000, m: 1, v: 10 }, 'Slower landing: the air has taken almost everything.'], [{ h: 200, m: 1, v: 60 }, 'Near the vacuum limit of 63 m/s: little is lost.']],
    make(root) {
      const ru = C.pole(root, -1.5, 4.3, 0), cl = C.group(root), dr = C.group(root), g = C.force(root, 0xffc22e, 'mg', .05), a = C.force(root, 0x5ab0ff, 'air', .05), chart = C.barsS('Work and energy (J)', 2), s = C.dots(root, 40, 0xcfe6f5, .02); for (const [x, y, r] of [[-.9, 0, .4], [-.3, .15, .55], [.4, .1, .5], [.95, -.02, .38]]) add(cl, new T.SphereGeometry(r, 24, 18), M.matte(0xe4ebf3), [x, y, 0]); cl.position.set(.2, 5, -.2); add(dr, new T.SphereGeometry(.2, 32, 24), M.glass(0x4aa3e0, .85)); add(dr, new T.ConeGeometry(.17, .36, 28), M.glass(0x4aa3e0, .85), [0, .26, 0]); let S = {}, y = 0;
      return { chart, dur: () => 4.6, draw(t, P) { const q = K.clamp((t - .4) / 4, 0, 1); ru.fit(P.h); y = 1 - q; const W = P.m / 1000 * G * P.h, E = P.m / 2000 * P.v * P.v, sat = 1 - Math.exp(-5 * q), sp = sat / (1 - Math.exp(-5)); const Kn = Math.min(E * sp * sp, W * q); S = { W, E, q, Kn }; const Y = ru.Y(P.h * y); dr.position.set(.2, Y + .22, .1); dr.scale.setScalar(.7 + P.m * .15); const L = .75; g.put(.75, Y + .55, .2, 0, -L); a.put(1.15, Y - .05, .2, 0, q > .01 && q < 1 ? L * Math.min(1, sp * sp) * (1 - (E / W) * .2) : .001); s.set(Math.floor((1 - y) * 38), i => [.2, ru.Y(P.h) - i * .113 + .3, -.05]); const top = Math.max(1, W); chart.draw([['gravity', W * q, '#ffc22e'], ['air', Kn - W * q, '#5ab0ff'], ['K', Kn, '#3ee0c4']], top); },
        read: (t, P, done) => { const vm = Math.sqrt(2 * G * P.h), bad = P.v > vm; return [{ g: F(S.W, 2) + ' J', k: F(S.E, 2) + ' J', r: num(S.E - S.W, 2) + ' J', p: F((1 - S.E / S.W) * 100, 0) + '%' }, done ? 'rest' : 'info', done ? `The air did ${num(S.E - S.W, 2)} J` : 'Falling', `${F(S.E, 2)} − ${F(S.W, 2)} = ${num(S.E - S.W, 2)} J. Without air it would land at ${F(vm, 0)} m/s.`]; },
        labels: [g.lab('amber', 2, 8), a.lab('cyan', 2, 8)] };
    }
  });
  C.missions(blk, [
    ['At 200 m/s, let exactly 10% of the kinetic energy come out.', P => P.v === 200 && P.F * P.d === 90000, { v: 200, F: 4500, d: 20 }],
    ['Stop a 260 m/s ball inside the block.', P => P.v === 260 && !pass(P).out, { v: 260, F: 6000, d: 30 }],
    ['At 200 m/s, take away exactly half of the kinetic energy.', P => P.v === 200 && P.F * P.d === 50000, { v: 200, F: 5000, d: 10 }],
    ['Take away exactly 300 J with a block of 10 cm.', P => P.d === 10 && P.F === 3000 && pass(P).out, { v: 200, F: 3000, d: 10 }],
    ['Stop a 200 m/s ball in the softest wood that can do it.', P => P.v === 200 && P.F === 3500 && P.d === 30, { v: 200, F: 3500, d: 30 }]
  ], { defs: { v: 160, F: 2000, d: 15 } });
})();
