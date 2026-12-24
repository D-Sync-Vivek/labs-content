/* Unit 1: Scalar product */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, G, D } = C;
  C.activity({
    nav: 'Two arrows', title: 'Multiply two vectors, get a plain number', env: 'studio', cam: { w: 10, h: 6.4, target: [0, .2, .4], dir: C.TOP },
    explain: 'Turn vector B around the tail of vector A. Only the part of B that lies along A counts. The scalar product is the length of A times that shadow of B.',
    params: [range('a', 'Length of A', 1, 6, 1, 5), range('b', 'Length of B', 1, 6, 1, 4), range('q', 'Angle θ between them', 0, 180, 15, 60, '°')],
    reads: { d: 'A·B = AB cos θ', p: 'Shadow of B on A, B cos θ', r: 'Shadow of A on B, A cos θ', s: 'Sign' },
    steps: ['Turn B from 0° to 180° and watch the shadow.', 'At which angle does the product become zero?', 'Swap the two lengths. Does the product change?'],
    remember: ['A·B = AB cos θ. The result is a scalar, with a sign but no direction.', 'A·B = B·A, and A·(B + C) = A·B + A·C.', 'Positive below 90°, zero at 90°, negative above 90°.', 'A·A = A², because the angle is 0°.'],
    note: 'Seen from above. The white line drops from the tip of B at a right angle to A.',
    auto: [[{ a: 5, b: 4, q: 60 }, '60°: half of B counts, the product is 10.'], [{ a: 5, b: 4, q: 0 }, 'Same direction: the largest value, 20.'], [{ a: 5, b: 4, q: 90 }, '90°: no shadow, zero.'], [{ a: 5, b: 4, q: 150 }, 'Shadow points backwards: negative, −17.3.']],
    make(root) {
      const p = C.plane(root, { x0: -8, x1: 8, y0: -6, y1: 6, k: .53, tone: 'dark', nums: false }), a = p.arrow(0x5ab0ff, .06), b = p.arrow(0xffc22e, .06), s = p.arrow(0x3ee08a, .08), l = p.line(0xffffff, .014), ax = p.line(0x6f86ad, .01), arc = p.arc(0xffffff), graph = C.graph('A·B against the angle'); let P0 = null, q = 0, O = -2.6;
      return { chart: graph, dur: () => 2.4, draw(t, P) { P0 = P; q = P.q * K.smooth(t / 1.6); const c = Math.cos(q * D), n = Math.sin(q * D), z = K.smooth((t - 1.5) / .7), sh = P.b * c * z; ax.set(-7.6, O, 7.6, O, .02); a.set(0, O, P.a, 0, .1); b.set(0, O, P.b * c, P.b * n, .2); s.set(0, O, sh, 0, .3); s.visible = Math.abs(sh) > .05; l.set(P.b * c, O + P.b * n, P.b * c, O + P.b * n * (1 - z), .15); l.visible = z > .02 && n > .01; arc.sweep(0, O, .9, 0, Math.max(.01, q * D)); const top = P.a * P.b; graph.draw({ x0: 0, x1: 180, y0: -40, y1: 40, nx: 6, ny: 4, xl: 'angle (°)', yl: 'A·B', lines: [[u => top * Math.cos(u * D), '#3ee0c4', 'AB cos θ']], dots: [[q, top * c, '#ffffff']] }); },
        read: (t, P, done) => { const c = Math.cos(q * D), v = P.a * P.b * c, z = Math.abs(v) < 1e-9; return [{ d: num(z ? 0 : v, 2), p: num(z ? 0 : P.b * c, 2), r: num(z ? 0 : P.a * c, 2), s: z ? 'zero' : v > 0 ? 'positive' : 'negative' }, done ? (v < -1e-9 ? 'motion' : 'rest') : 'info', done ? `A·B = ${num(z ? 0 : v, 2)}` : 'Turning B', `${P.a} × ${P.b} × cos ${F(q, 0)}° = ${num(z ? 0 : v, 2)}. ${z ? 'Perpendicular vectors have no part along each other.' : v > 0 ? 'The shadow of B lies along A.' : 'The shadow of B points against A.'}`]; },
        labels: [p.lab('A', () => [P0.a, O, .1], 'cyan', 3, -24), p.lab('B', () => [P0.b * Math.cos(q * D), O + P0.b * Math.sin(q * D), .2], 'amber', 3, 10), p.lab(() => s.visible ? 'B cos θ' : '', () => [P0.b * Math.cos(q * D) / 2, O, .3], undefined, 2, 14), p.lab(() => q > 20 ? F(q, 0) + '°' : '', () => [1.5 * Math.cos(q * D / 2), O + 1.5 * Math.sin(q * D / 2), .1], undefined, 1, 0)] };
    }
  });

  const ang = P => { const A = Math.hypot(P.ax, P.ay), B = Math.hypot(P.bx, P.by); return A && B ? Math.acos(K.clamp((P.ax * P.bx + P.ay * P.by) / A / B, -1, 1)) / D : null; }, dot = P => P.ax * P.bx + P.ay * P.by, comp = {
    nav: 'Use components', title: 'No angle needed', env: 'studio', cam: { w: 10, h: 6.6, target: [0, .2, .4], dir: C.TOP },
    explain: 'If you know the components, multiply x with x, y with y, and add. The same number then tells you the angle between the two vectors.',
    params: [range('ax', 'Aₓ', -4, 4, 1, 3), range('ay', 'Aᵧ', -4, 4, 1, 4), range('bx', 'Bₓ', -4, 4, 1, 4), range('by', 'Bᵧ', -4, 4, 1, 1)],
    reads: { s: 'AₓBₓ + AᵧBᵧ', m: 'Lengths A, B', c: 'cos θ', q: 'Angle θ' },
    steps: ['Work out A·B for two arrows by hand, then compare.', 'Find two arrows with A·B = 0. What is the angle?', 'Turn both arrows by 90°. Does the product change?'],
    remember: ['A·B = AₓBₓ + AᵧBᵧ, and in space also the product of the z parts.', 'î·î = ĵ·ĵ = 1 and î·ĵ = 0. That is why the mixed terms vanish.', 'cos θ = A·B/(AB). This finds the angle between any two vectors.', 'Textbook case in space: (3, 4, −5)·(5, 4, 3) = 15 + 16 − 15 = 16.'],
    note: 'Seen from above. One square is one unit.',
    auto: [[{ ax: 3, ay: 4, bx: 4, by: 1 }, '12 + 4 = 16: the angle is 39°.'], [{ ax: 3, ay: 4, bx: -4, by: 3 }, '−12 + 12 = 0: a right angle.'], [{ ax: 3, ay: 4, bx: -3, by: -4 }, '−9 − 16 = −25: exactly opposite.'], [{ ax: 2, ay: 0, bx: 3, by: 0 }, 'Both along x: simply 2 × 3.']],
    make(root) {
      const p = C.plane(root, { x0: -7, x1: 7, y0: -5.4, y1: 5.4, k: .58, tone: 'dark' }), a = p.arrow(0x5ab0ff, .06), b = p.arrow(0xffc22e, .06), g = ['a', 'b'].map(() => [p.line(0x7fb4e8, .012), p.line(0x7fb4e8, .012)]), arc = p.arc(0xffffff), chart = C.barsS('Parts of the scalar product', 0); let P0 = null;
      return { chart, dur: () => 2, draw(t, P) { P0 = P; const z = Math.max(.001, K.smooth(t / 1)), w = K.smooth((t - .9) / .8); a.set(0, 0, P.ax * z, P.ay * z, .1); b.set(0, 0, P.bx * z, P.by * z, .2); a.visible = !!(P.ax || P.ay); b.visible = !!(P.bx || P.by); [[P.ax, P.ay], [P.bx, P.by]].forEach(([x, y], i) => { g[i][0].set(x, 0, x, y * w || .001, .06); g[i][1].set(0, y, x * w || .001, y, .06); g[i][0].visible = g[i][1].visible = w > .02 && !!x && !!y; }); const q = ang(P); let u = Math.atan2(P.ay, P.ax), v = Math.atan2(P.by, P.bx); if (v < u) [u, v] = [v, u]; if (v - u > Math.PI) [u, v] = [v, u + 2 * Math.PI]; if (q !== null && v - u > .02) arc.sweep(0, 0, .8, u, v); else arc.sweep(0, 0, .001, 0, .02); chart.draw([['AₓBₓ', P.ax * P.bx * w, '#5ab0ff'], ['AᵧBᵧ', P.ay * P.by * w, '#ffc22e'], ['A·B', dot(P) * w, '#3ee0c4']], 32); },
        read: (t, P, done) => { const q = ang(P), v = dot(P); return [{ s: `${num(P.ax * P.bx, 0)} + (${num(P.ay * P.by, 0)}) = ${num(v, 0)}`, m: `${F(Math.hypot(P.ax, P.ay), 2)}, ${F(Math.hypot(P.bx, P.by), 2)}`, c: q === null ? 'no angle' : num(Math.cos(q * D) + 0 < 1e-9 && Math.cos(q * D) > -1e-9 ? 0 : Math.cos(q * D), 2), q: q === null ? 'no angle' : F(q, 1) + '°' }, done ? 'rest' : 'info', q === null ? 'One vector has zero length' : v === 0 ? 'Perpendicular' : `A·B = ${num(v, 0)}, angle ${F(q, 1)}°`, q === null ? 'A zero vector has no direction, so there is no angle.' : v === 0 ? 'The two products cancel, so cos θ = 0 and θ = 90°.' : `cos θ = ${num(v, 0)} ÷ (${F(Math.hypot(P.ax, P.ay), 2)} × ${F(Math.hypot(P.bx, P.by), 2)}).`]; },
        labels: [p.lab(() => P0.ax || P0.ay ? 'A' : '', () => [P0.ax, P0.ay, .1], 'cyan', 3, 8), p.lab(() => P0.bx || P0.by ? 'B' : '', () => [P0.bx, P0.by, .2], 'amber', 3, 8)] };
    }
  };
  C.activity(comp);

  C.activity({
    nav: 'Work of a pull', title: 'Work is a scalar product', env: 'farm', cam: { w: 11, h: 5, target: [0, 1.5, 0], dir: C.SIDE },
    explain: 'A rope pulls a cart that rolls to the right along a rail. The rope can point forwards, straight up or backwards. How much work does the pull do in each case?',
    params: [range('F', 'Pull F', 20, 100, 10, 60, 'N'), range('q', 'Angle of the rope θ', 0, 180, 15, 30, '°'), range('d', 'Displacement d', 1, 5, 1, 4, 'm')],
    reads: { w: 'Work W = Fd cos θ', a: 'Part along the motion', u: 'Part across the motion', s: 'The pull' },
    steps: ['Pull at 0°, 60° and 90° with the same force.', 'Find an angle at which the pull takes energy away.', 'Can a large force do no work?'],
    remember: ['W = F·d = Fd cos θ. Unit: 1 joule = 1 N m.', 'No work if there is no displacement, no force, or a right angle between them.', 'Work can be negative: friction usually does negative work.', 'A person holding a heavy load still does no work on it, however tired they get.'],
    note: 'The cart is guided by a rail and already rolling, so it moves right in every case.',
    auto: [[{ F: 60, q: 30, d: 4 }, '30°: 208 J.'], [{ F: 60, q: 0, d: 4 }, 'Along the motion: the full 240 J.'], [{ F: 60, q: 90, d: 4 }, 'Straight up: no work at all.'], [{ F: 60, q: 150, d: 4 }, 'Backwards: −208 J.']],
    make(root) {
      add(root, K.rbox(30, .06, 1.2, .01), M.satin(0x566274), [0, .02, 0]); const tr = C.track(root, -2.9, 6, 1.6), c = C.cart(root, 0x2f9d6b, 1.2), f = C.force(root, 0x3ee08a, () => 'F ' + P0.F + ' N', .06), h = C.force(root, 0xffc22e, 'F cos θ', .05), v = C.force(root, 0x5ab0ff, 'across', .035), d = C.vec3(root, 0xff5fd2, .035).over(), graph = C.graph('Work against distance'); add(c, K.cyl(.05, .05, .5, 14), M.metal(), [0, .6, 0]); add(c, new T.SphereGeometry(.09, 20, 14), M.paint(0xd9483b), [0, .88, 0]); tr.fit(0, 5); let P0 = null, x = 0;
      return { chart: graph, dur: P => .4 + P.d * .7 + .3, draw(t, P) { P0 = P; const u = K.clamp((t - .4) / (P.d * .7), 0, 1), k = .021, q = P.q * D, cs = P.q === 90 ? 0 : Math.cos(q); x = P.d * u; const X = tr.X(x); c.go(X); f.put(X, .88, .1, Math.cos(q) * P.F * k, Math.sin(q) * P.F * k); h.put(X, .88, .3, cs * P.F * k || .001, 0); v.put(X + cs * P.F * k, .88, .05, 0, P.q % 180 ? Math.sin(q) * P.F * k : .001); d.to([tr.X(0), .12, .8], [Math.max(X, tr.X(0) + .01), .12, .8]); d.visible = x > .1; graph.draw({ x0: 0, x1: 5, y0: -500, y1: 500, nx: 5, ny: 4, xl: 'x (m)', yl: 'work (J)', lines: [[s => P.F * cs * s, '#3ee0c4', 'W']], dots: [[x, P.F * cs * x, '#ffffff']] }); },
        read: (t, P, done) => { const cs = P.q === 90 ? 0 : Math.cos(P.q * D), W = P.F * cs * x; return [{ w: num(W, 1) + ' J', a: num(P.F * cs, 1) + ' N', u: F(P.F * Math.sin(P.q * D), 1) + ' N', s: !cs ? 'does no work' : cs > 0 ? 'gives energy' : 'takes energy' }, done ? (cs < 0 ? 'motion' : 'rest') : 'info', done ? `W = ${num(W, 1)} J` : 'Moving', !cs ? 'The pull is at a right angle to the motion, so it does no work.' : `${P.F} N × ${F(x, 1)} m × cos ${P.q}° = ${num(W, 1)} J.`]; },
        labels: [f.lab('cyan', 3, 12), h.lab('amber', 2, -24), C.label(() => x > .6 ? 'd' : '', () => [tr.X(x / 2), .12, .75], undefined, 1, 14)] };
    }
  });
  C.missions(comp, [
    ['Keep A = (3, 4). Turn B to a right angle with it, with B longer than zero.', P => P.ax === 3 && P.ay === 4 && dot(P) === 0 && (P.bx || P.by), { ax: 3, ay: 4, bx: -4, by: 3 }],
    ['Keep A = (3, 4) and get the most negative product possible with B of length 5.', P => P.ax === 3 && P.ay === 4 && P.bx === -3 && P.by === -4, { ax: 3, ay: 4, bx: -3, by: -4 }],
    ['Make an angle of exactly 45° with A = (2, 0).', P => P.ax === 2 && P.ay === 0 && P.bx > 0 && Math.abs(P.by) === P.bx, { ax: 2, ay: 0, bx: 3, by: 3 }],
    ['Reach the largest scalar product on this board.', P => dot(P) === 32, { ax: 4, ay: 4, bx: 4, by: 4 }],
    ['Get A·B = 5 with B = (1, 2).', P => P.bx === 1 && P.by === 2 && dot(P) === 5, { ax: 1, ay: 2, bx: 1, by: 2 }]
  ], { defs: { ax: 3, ay: 1, bx: 2, by: 3 } });
})();
