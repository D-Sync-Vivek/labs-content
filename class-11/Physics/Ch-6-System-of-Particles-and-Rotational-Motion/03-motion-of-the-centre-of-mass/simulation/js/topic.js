/* Unit 3: Motion of the centre of mass */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, G, D, TAU } = C;
  const vl = P => 10 - P.J / P.a, vr = P => 10 + P.J / P.b, TT = 2, H0 = 19.6, burst = {
    nav: 'Firework shell', title: 'The burst does not disturb the centre of mass', env: 'farm', cam: { w: 10.6, h: 4.8, target: [0, 1.5, 0], dir: [.02, .1, 1] },
    explain: 'A shell flies at 10 m/s across the field and bursts at the top of its path. The pieces are thrown left and right. Follow the yellow dot: it is their centre of mass.',
    params: [range('a', 'Mass of the left piece', 1, 4, 1, 2, 'kg'), range('b', 'Mass of the right piece', 1, 4, 1, 1, 'kg'), range('J', 'Push of the burst on each piece', 0, 20, 5, 10, 'N s')],
    reads: { l: 'Left piece lands at', r: 'Right piece lands at', c: 'Centre of mass lands at', v: 'Speeds just after the burst' },
    steps: ['Compare a weak and a strong burst. Which landing point stays the same?', 'Find a burst that lets the left piece fall straight down.', 'Take the average of the two landing points, weighted by mass.'],
    remember: ['M·A = F(external). Internal forces cancel in pairs.', 'The centre of mass moves as if all the mass and all the outside forces were at that point.', 'A burst is internal, so the centre of mass keeps its parabola.', 'This holds until a piece hits the ground, because then a new outside force acts.'],
    note: 'No air resistance. The burst pushes horizontally, so both pieces land together after 4 s. g = 9.8 m/s².',
    auto: [[{ a: 2, b: 1, J: 10 }, 'Pieces land at 30 m and 60 m, their centre of mass at 40 m.'], [{ a: 2, b: 1, J: 0 }, 'No burst: 40 m.'], [{ a: 1, b: 1, J: 20 }, 'Strong burst: 0 m and 80 m, centre of mass at 40 m.'], [{ a: 1, b: 4, J: 10 }, 'The left piece falls straight down.']],
    make(root) {
      const tr = C.track(root, -4.4, 8.8, 1), k = .11, X = x => -4.4 + x * k, Y = y => .1 + y * k, A = C.ball(root, 0xd9483b, 1), B = C.ball(root, 0x2f7df0, 1), cm = C.ball(root, 0xffd24a, .09), ta = C.dots(root, 70, 0xff9a8f, .025), tb = C.dots(root, 70, 0x9cc8ff, .025), tc = C.dots(root, 90, 0xffd24a, .032), fl = add(root, new T.SphereGeometry(1, 24, 16), new T.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: .6 })), cn = C.group(root); add(cn, K.cyl(.16, .2, .9, 24), M.dark(), [0, .3, 0], [0, 0, -.47]); add(cn, K.rbox(.6, .16, .5, .04), M.wood(), [0, .08, 0]); cn.position.set(X(0), 0, -.1); fl.castShadow = false; let S = {};
      const at = (P, t, w) => { const y = 19.6 * t - 4.9 * t * t; if (t <= TT) return [10 * t, y]; const v = w === 0 ? vl(P) : w === 1 ? vr(P) : 10; return [20 + v * (t - TT), Math.max(0, y)]; };
      return { dur: () => 5.4, draw(t, P) { tr.fit(0, 80); const q = K.clamp((t - .2) / 1.2, 0, 4), a = at(P, q, 0), b = at(P, q, 1), c = at(P, q, 2), R = m => .1 + .055 * Math.cbrt(m); S = { a, b, c, q }; A.scale.setScalar(R(P.a)); B.scale.setScalar(R(P.b)); const tog = q <= TT; A.position.set(X(a[0]) - (tog ? .06 : 0), Y(a[1]), 0); B.position.set(X(b[0]) + (tog ? .06 : 0), Y(b[1]), 0); cm.position.set(X(c[0]), Y(c[1]), .3); const n = Math.floor((q - TT) / .03); const set = (d, w) => d.set(tog ? 0 : n + 1, i => { const s = at(P, TT + i * .03, w); return [X(s[0]), Y(s[1]), .05]; }); set(ta, 0); set(tb, 1); tc.set(Math.floor(q / .05) + 1, i => { const s = at(P, i * .05, 2); return [X(s[0]), Y(s[1]), .25]; }); const e = (q - TT) / .35; fl.visible = P.J > 0 && e > 0 && e < 1; if (fl.visible) { fl.scale.setScalar(.1 + e * .5); fl.material.opacity = .7 * (1 - e); fl.position.set(X(20), Y(H0), .1); } },
        read: (t, P, done) => [{ l: F(20 + 2 * vl(P), 1) + ' m', r: F(20 + 2 * vr(P), 1) + ' m', c: '40.0 m', v: `${num(vl(P), 1)}, ${num(vr(P), 1)} m/s` }, done ? 'rest' : 'info', done ? 'Centre of mass lands at 40 m' : S.q < TT ? 'Rising as one shell' : 'After the burst', done ? `(${P.a} × ${F(20 + 2 * vl(P), 1)} + ${P.b} × ${F(20 + 2 * vr(P), 1)}) ÷ ${P.a + P.b} = 40.0 m, burst or no burst.` : 'Only gravity acts from outside, before and after the burst.'],
        labels: [C.label('centre of mass', () => [X(S.c[0]), Y(S.c[1]), .3], 'amber', 3, 18), C.label(() => S.q > TT + .2 ? 'left' : '', () => [X(S.a[0]), Y(S.a[1]), .1], undefined, 2, -26), C.label(() => S.q > TT + .2 ? 'right' : '', () => [X(S.b[0]), Y(S.b[1]), .1], 'cyan', 2, -26)] };
    }
  };
  C.activity(burst);

  const KS = 20, sys = P => { const Mt = P.a + P.b, mu = P.a * P.b / Mt, w = Math.sqrt(KS / mu), r0 = P.F * mu / (P.b * KS), a = P.F / Mt; return { Mt, a, T: Math.sqrt(6 / a), at: t => { const x = .5 * a * t * t, r = r0 * (1 - Math.cos(w * t)), c0 = (.5 * P.a + 1.3 * P.b) / Mt; return { c: c0 + x, l: .5 + x - P.b / Mt * r, r: 1.3 + x + P.a / Mt * r, s: r }; } }; };
  C.activity({
    nav: 'Wobbling pair', title: 'Shaky parts, smooth centre', env: 'lab', cam: { w: 10.6, h: 4.6, target: [0, 1.3, 0], dir: C.SIDE },
    explain: 'Two blocks on ice are joined by a spring. A steady force pulls the right block. The blocks jerk forwards one after the other, but the centre of mass speeds up perfectly smoothly.',
    params: [range('a', 'Left block', 1, 4, 1, 2, 'kg'), range('b', 'Right block', 1, 4, 1, 2, 'kg'), range('F', 'Pull on the right block', 2, 10, 2, 6, 'N')],
    reads: { a: 'Acceleration of the centre of mass', x: 'It has moved', s: 'Spring stretched by', t: 'Time' },
    steps: ['Watch the three curves in the graph.', 'Work out A = F ÷ (m₁ + m₂).', 'Would pulling the left block change A?'],
    remember: ['A = F(external)/M, however the parts move inside.', 'The spring pulls the blocks with equal and opposite forces: no effect on the centre of mass.', 'This is why we may treat a car, a planet or a person as one particle.', 'x(cm) = ½At² from rest.'],
    note: 'Smooth ice. Spring constant 20 N/m. Slow motion for strong pulls.',
    auto: [[{ a: 2, b: 2, F: 6 }, '6 N on 4 kg: A = 1.5 m/s².'], [{ a: 4, b: 1, F: 6 }, 'Heavy left block: the right one swings a lot, the centre hardly.'], [{ a: 1, b: 4, F: 10 }, '10 N on 5 kg: 2 m/s².']],
    make(root) {
      C.ice(root, 40, 2.6, 0); const tr = C.track(root, -4.4, 8.2, 1), mk = c => { const g = C.group(root); g.b = add(g, K.rbox(1, 1, 1, .05), M.paint(c)); return g; }, A = mk(0xd9483b), B = mk(0x2f7df0), sp = C.coil(root, 0xe0a92e, .13, 12), f = C.force(root, 0x3ee08a, () => fx + ' N', .06), cm = C.ball(root, 0xffd24a, .09), dt = C.dots(root, 40, 0xffd24a, .035), graph = C.graph('Position against time'); let S = {}, fx = 6; cm.material = new T.MeshBasicMaterial({ color: 0xffd24a, depthTest: false, transparent: true }); cm.renderOrder = 9;
      return { chart: graph, dur: P => Math.max(4, sys(P).T) + .2, draw(t, P) { const y = sys(P), k = y.T / Math.max(4, y.T), q = Math.min(y.T, t * k), s = y.at(q), sz = m => .34 + .15 * Math.cbrt(m); fx = P.F; tr.fit(0, 5); S = { ...s, q, y }; const ha = sz(P.a), hb = sz(P.b); A.b.scale.setScalar(ha); B.b.scale.setScalar(hb); A.position.set(tr.X(s.l), ha / 2 + .04, 0); B.position.set(tr.X(s.r), hb / 2 + .04, 0); sp.to([tr.X(s.l) + ha / 2, .27, 0], [tr.X(s.r) - hb / 2, .27, 0]); f.put(tr.X(s.r) + hb / 2, .3, .2, P.F * .11, 0); cm.position.set(tr.X(s.c), .95, .2); dt.set(Math.floor(q / y.T * 12 + 1e-6) + 1, i => [tr.X(y.at(i / 12 * y.T).c), 1.15, .2]); graph.draw({ x0: 0, x1: Math.ceil(y.T), y0: 0, y1: 5, nx: Math.ceil(y.T), ny: 5, xl: 't (s)', yl: 'x (m)', lines: [[u => y.at(u).l, '#ff7d6e', 'left', undefined, 0, y.T], [u => y.at(u).r, '#5ab0ff', 'right', undefined, 0, y.T], [u => y.at(u).c, '#ffd24a', 'cm', undefined, 0, y.T]], dots: [[q, s.c, '#ffffff']] }); },
        read: (t, P) => [{ a: F(S.y.a, 2) + ' m/s²', x: F(.5 * S.y.a * S.q * S.q, 2) + ' m', s: F(S.s * 100, 0) + ' cm', t: F(S.q, 2) + ' s' }, 'rest', `A = ${P.F} ÷ ${S.y.Mt} = ${F(S.y.a, 2)} m/s²`, 'The spring only passes force from one block to the other. It cannot push the system as a whole.'],
        labels: [f.lab('cyan', 3, 8), C.label('centre of mass', () => [tr.X(S.c), .95, .2], 'amber', 3, 28)] };
    }
  });

  C.activity({
    nav: 'Thrown hammer', title: 'A tumbling body, a simple path', env: 'park', cam: { w: 9.6, h: 5.2, target: [0, 1.95, 0], dir: [.02, .08, 1] },
    explain: 'A hammer is thrown and tumbles through the air. Its handle draws a wild path. One point follows a perfect parabola, just like a small ball: the centre of mass.',
    params: [range('v', 'Throwing speed', 5, 8, .5, 7.5, 'm/s', 1), range('w', 'Rate of tumbling', 0, 12, 2, 8, 'rad/s'), choice('m', 'Mass of the head (handle: 1 kg)', [[1, '1 kg'], [3, '3 kg'], [8, '8 kg']], 3)],
    reads: { h: 'Greatest height of the centre of mass', r: 'Horizontal distance', d: 'Centre of mass from the head', n: 'Turns in flight' },
    steps: ['Follow the end of the handle, then the yellow point.', 'Change the tumbling. Does the parabola change?', 'Make the head heavier. Where is the yellow point now?'],
    remember: ['General motion = motion of the centre of mass + rotation about it.', 'The path of the centre of mass depends only on outside forces.', 'Gravity gives no turning effect about the centre of mass, so the tumbling stays steady.', 'High jumpers use this: the body bends over the bar while its centre of mass passes lower.'],
    note: 'Thrown at 60°. No air resistance. Shown in slow motion.',
    auto: [[{ v: 7.5, w: 8, m: 3 }, 'Yellow: a clean parabola. White: the handle end.'], [{ v: 7.5, w: 0, m: 3 }, 'No tumbling: the same parabola.'], [{ v: 7.5, w: 12, m: 8 }, 'Heavy head: the centre of mass is nearly in the head.']],
    make(root) {
      const k = 1.2, g = C.group(root), L = 1.05, hd = add(g, K.rbox(.24, .5, .24, .04), M.satin(0x93a1b1)), hn = add(g, K.cyl(.045, .05, L, 16), M.wood(), null, [0, 0, Math.PI / 2]), cm = C.ball(root, 0xffd24a, .085), tc = C.dots(root, 80, 0xffd24a, .035), te = C.dots(root, 160, 0xffffff, .022); cm.material = new T.MeshBasicMaterial({ color: 0xffd24a, depthTest: false, transparent: true }); cm.renderOrder = 9; let S = {}, o = [0, 0], e = [0, 0];
      return { dur: P => 2 * P.v * Math.sin(60 * D) / G * 2.6 + .3, draw(t, P) { const Tm = 2 * P.v * Math.sin(60 * D) / G, q = K.clamp((t - .1) / 2.6, 0, Tm), d = L / 2 / (P.m + 1), R = P.v * P.v * Math.sin(120 * D) / G, X0 = -R * k / 2, at = s => [X0 + P.v * .5 * s * k, 1.05 + (P.v * Math.sin(60 * D) * s - G / 2 * s * s) * k], an = s => 2.2 - P.w * s, en = s => { const c = at(s), r = C.rotv(L - d, 0, an(s)); return [c[0] + r[0], c[1] + r[1]]; }; o = at(q); e = en(q); g.position.set(o[0], o[1], 0); g.rotation.z = an(q); hd.position.x = -d; hn.position.x = L / 2 - d; cm.position.set(o[0], o[1], .25); tc.set(Math.floor(q / Tm * 60) + 1, i => [...at(i / 60 * Tm), .1]); te.set(Math.floor(q / Tm * 150) + 1, i => [...en(i / 150 * Tm), .05]); S = { h: (P.v * Math.sin(60 * D)) ** 2 / 2 / G, R, d: d / k, n: P.w * Tm / TAU }; },
        read: (t, P, done) => [{ h: F(S.h, 2) + ' m above the hand', r: F(S.R, 2) + ' m', d: F(S.d * 100, 0) + ' cm', n: F(S.n, 1) }, done ? 'rest' : 'info', 'The centre of mass draws a parabola', P.w ? 'The rest of the hammer turns steadily about it.' : 'Without tumbling every point draws the same parabola.'],
        labels: [C.label('centre of mass', () => [...o, .25], 'amber', 3, 18), C.label('handle end', () => [...e, .1], undefined, 2, 12)] };
    }
  });
  C.missions(burst, [
    ['Let a 2 kg left piece fall straight down from the burst.', P => P.a === 2 && P.J === 20, { a: 2, J: 20 }],
    ['Bring the left piece back to the cannon (0 m).', P => P.a === 1 && P.J === 20, { a: 1, J: 20 }],
    ['Land a 2 kg right piece at 50 m.', P => P.b === 2 && P.J === 10, { b: 2, J: 10 }],
    ['Land two equal pieces 20 m apart.', P => P.a === P.b && P.J / P.a === 5, { a: 2, b: 2, J: 10 }],
    ['Land the pieces as far apart as possible.', P => P.a === 1 && P.b === 1 && P.J === 20, { a: 1, b: 1, J: 20 }]
  ], { defs: { a: 3, b: 4, J: 15 } });
})();
