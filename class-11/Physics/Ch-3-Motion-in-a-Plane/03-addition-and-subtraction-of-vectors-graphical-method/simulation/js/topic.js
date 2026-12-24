/* Unit 3: Addition and subtraction of vectors, graphical method */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, TAU, D, num, sgn } = C, cs = q => Math.cos(q * D), sn = q => Math.sin(q * D);
  C.activity({
    nav: 'Tip to tail', title: 'Add by walking', env: 'park', cam: { w: 9.8, h: 6.6, target: [0, .2, .4], dir: C.TOP },
    explain: 'Walk along the first arrow, then along the second. The arrow from start to finish is the sum R = A + B. Does the order matter?',
    params: [range('a', 'Magnitude of A', 1, 4, 1, 4, 'm'), range('p', 'Direction of A', 0, 345, 15, 0, '°'), range('b', 'Magnitude of B', 1, 4, 1, 3, 'm'), range('q', 'Direction of B', 0, 345, 15, 90, '°'), choice('o', 'Method', [[0, 'A then B'], [1, 'B then A'], [2, 'Parallelogram']])],
    reads: { m: '|R| = |A + B|', d: 'Direction of R', s: '|A| + |B|', v: 'R in components' },
    steps: ['Walk A then B. Note where you finish.', 'Now walk B then A.', 'Compare both with the parallelogram method.'],
    remember: ['Triangle law: put the tail of B on the tip of A. R runs from the tail of A to the tip of B.', 'Parallelogram law: put both tails together. R is the diagonal from that corner.', 'A + B = B + A (commutative). (A + B) + C = A + (B + C) (associative).', '|A + B| is usually less than |A| + |B|.'],
    note: 'Triangle and parallelogram methods always give the same R.',
    auto: [[{ a: 4, p: 0, b: 3, q: 90, o: 0 }, 'A then B: 4 and 3 give 5.'], [{ a: 4, p: 0, b: 3, q: 90, o: 1 }, 'B then A: the same end point.'], [{ a: 4, p: 0, b: 3, q: 90, o: 2 }, 'Parallelogram: the same diagonal.'], [{ a: 4, p: 30, b: 3, q: 135, o: 0 }, 'Any directions work.']],
    make(root) {
      const p = C.plane(root, { x0: -8, x1: 8, y0: -7, y1: 7, k: .52, tone: 'turf' }), man = p.walker('student', .62), A = p.arrow(0xff7d6e, .07), B = p.arrow(0x5ab0ff, .07), R = p.arrow(0xffd24a, .08), e1 = p.dots(40, 0xffffff, .03), e2 = p.dots(40, 0xffffff, .03); let P0 = null, S = [0, 0], a = [0, 0], b = [0, 0], g = 0;
      const go = P => { a = [P.a * cs(P.p), P.a * sn(P.p)]; b = [P.b * cs(P.q), P.b * sn(P.q)]; S = [a[0] + b[0], a[1] + b[1]]; };
      return { dur: P => (P.a + P.b) / 2 + 1.6, draw(t, P) { P0 = P; go(P); const f = P.o === 1 ? b : a, h = P.o === 1 ? a : b, L1 = P.o === 1 ? P.b : P.a, L2 = P.a + P.b - L1, u = Math.min(P.a + P.b, t * 2), T1 = (P.a + P.b) / 2; g = K.smooth((t - T1 - .2) / 1); const Rl = Math.hypot(...S);
          if (P.o < 2) { const s1 = Math.min(1, u / L1), s2 = K.clamp((u - L1) / L2, 0, 1), F1 = P.o ? B : A, F2 = P.o ? A : B; F1.set(0, 0, f[0] * s1, f[1] * s1); F2.set(f[0], f[1], h[0] * s2, h[1] * s2); man.go(f[0] * s1 + h[0] * s2, f[1] * s1 + h[1] * s2, u < L1 ? Math.atan2(f[1], f[0]) : Math.atan2(h[1], h[0])); e1.put(0); e2.put(0); }
          else { const s = Math.min(1, t / 1.2), z = K.clamp((t - 1.2) / 1, 0, 1); A.set(0, 0, a[0] * s, a[1] * s); B.set(0, 0, b[0] * s, b[1] * s); e1.put(Math.round(40 * z), i => [a[0] + b[0] * i / 40, a[1] + b[1] * i / 40]); e2.put(Math.round(40 * z), i => [b[0] + a[0] * i / 40, b[1] + a[1] * i / 40]); man.go(S[0] * g, S[1] * g, Rl > .01 ? Math.atan2(S[1], S[0]) : 0); }
          R.set(0, 0, S[0] * g, S[1] * g, .24); },
        read: (t, P, done) => { go(P); const m = Math.hypot(...S); return [{ m: done ? F(m, 2) + ' m' : '…', d: done ? C.ang(...S) : '…', s: P.a + P.b + ' m', v: done ? C.ij(...S, 2) : '…' }, done ? 'rest' : 'info', done ? 'R = ' + F(m, 2) + ' m' + (m > .01 ? ' at ' + C.ang(...S) : '') : 'Drawing', m < .01 ? 'The arrows cancel: the sum is the null vector.' : Math.abs(m - P.a - P.b) < .01 ? 'Same direction: the magnitudes simply add.' : 'R closes the figure. Its length is less than |A| + |B| because the directions differ.']; },
        labels: [p.lab('A', () => P0.o === 1 ? [b[0] + a[0] / 2, b[1] + a[1] / 2, .2] : [a[0] / 2, a[1] / 2, .2], 'amber', 3, 8), p.lab('B', () => P0.o === 0 ? [a[0] + b[0] / 2, a[1] + b[1] / 2, .2] : [b[0] / 2, b[1] / 2, .2], 'cyan', 3, 8), p.lab(() => g > .9 ? 'R' : '', () => [S[0] / 2, S[1] / 2, .25], undefined, 3, -24)] };
    }
  });

  C.activity({
    nav: 'Subtract: rain', title: 'Which way should the umbrella point?', env: 'city', cam: { w: 8.6, h: 5.2, target: [.6, 2, 0], dir: [.03, .12, 1] },
    explain: 'Rain falls straight down. A walker feels it coming from the front, because she sees the rain with velocity (rain − walker). Subtracting means adding the reversed arrow.',
    params: [range('r', 'Speed of the rain', 5, 35, 5, 15, 'm/s'), range('w', 'Speed of the cyclist or walker', 0, 12, 1, 5, 'm/s'), choice('f', 'Observer', [[0, 'Standing on the ground'], [1, 'Moving with her']], 1)],
    reads: { m: 'Rain seen by her', a: 'Tilt from the vertical', t: 'tan θ', v: 'Rain − walker' },
    steps: ['Watch from the ground, then move with her.', 'Double her speed. Does the tilt double exactly?', 'Find the tilt with tan θ = w ÷ r.'],
    remember: ['A − B = A + (−B): reverse B, then add.', 'With both tails together, A − B runs from the tip of B to the tip of A.', 'Velocity of rain relative to the walker = v(rain) − v(walker).', 'Hold the umbrella towards the direction the rain seems to come from.'],
    note: 'No wind. Raindrops are slowed down on screen so you can see them.',
    auto: [[{ r: 15, w: 5, f: 0 }, 'From the ground the rain is vertical.'], [{ r: 15, w: 5, f: 1 }, 'She sees it slanting: tilt 18°.'], [{ r: 15, w: 12, f: 1 }, 'Faster: tilt 39°.'], [{ r: 35, w: 12, f: 1 }, 'NCERT values 35 and 12: tilt 19°.']],
    make(root) {
      const g0 = C.group(root); for (let i = -9; i <= 9; i++) add(g0, K.box(.5, .02, .3), M.satin(0xf4f1ea), [i * 1.5, .01, .9]); const her = C.person(root, 'friend'), um = C.group(root), stick = add(um, K.cyl(.018, .018, 1.15, 8), M.wood(), [0, .3, 0]); add(um, new T.SphereGeometry(.85, 32, 12, 0, TAU, 0, 1), M.paint(0xd9483b), [0, .28, 0]); const N = 260, geo = K.cyl(.009, .009, .3, 5), rain = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ color: 0xbfe3ff, transparent: true, opacity: .75 }), N), rnd = K.rng(9), base = Array.from({ length: N }, () => [rnd() * 9, rnd() * 5, rnd() * 2.4 - 1.2]), mt = new T.Matrix4(), qt = new T.Quaternion(), v3 = new T.Vector3(), one = new T.Vector3(1, 1, 1), up = new T.Vector3(0, 1, 0), dn = new T.Vector3(); rain.frustumCulled = false; root.add(rain);
      const p = C.plane(root, { x0: -14, x1: 14, y0: -38, y1: 3, k: .078, floor: false, step: 5, big: 10, nums: false, c: [3.5, 2.4, -.9] }), a = p.arrow(0x5ab0ff, .05), b = p.arrow(0xffa52e, .05), nb = p.arrow(0xffa52e, .035), R = p.arrow(0x3ee0c4, .055); let P0 = { r: 15, w: 5, f: 1 }, th = 0, x = 0;
      return { dur: () => 6, draw(t, P) { P0 = P; th = Math.atan2(P.w, P.r); x = P.f ? -1.2 : -3.4 + P.w * t * .07; const mv = P.f ? P.w * t * .35 : 0; g0.position.x = -((mv % 1.5 + 1.5) % 1.5); her.put(x, 0, 0, { face: 0 }); her.walk(P.w * .012, P.w ? 1.1 : 0); her.arms[0].up.rotation.z = .5; her.arms[0].fo.rotation.z = 1.7; um.position.set(x + .28 + Math.sin(th) * .35, 1.62, 0); um.rotation.z = -th; const vx = P.f ? -P.w : 0, vy = -P.r, L = Math.hypot(vx, vy); dn.set(vx / L, vy / L, 0); qt.setFromUnitVectors(up, dn); base.forEach((q, i) => { let X = ((q[0] + vx * t * .22) % 9 + 9) % 9 - 6, Y = ((q[1] + vy * t * .22) % 5 + 5) % 5; mt.compose(v3.set(X, Y, q[2]), qt, one); rain.setMatrixAt(i, mt); }); rain.instanceMatrix.needsUpdate = true; const g = K.smooth((t - 1) / 1), s = K.smooth((t - 2.2) / 1); a.set(0, 0, 0, -P.r, .1); b.set(0, 0, P.w, 0, .1); nb.set(0, -P.r, -P.w * g, 0, .1); R.set(0, 0, -P.w * s, -P.r * s, .16); },
        read: (t, P) => [{ m: F(Math.hypot(P.w, P.r), 1) + ' m/s', a: F(th / D, 1) + '°', t: `${P.w} ÷ ${P.r} = ${F(P.w / P.r, 2)}`, v: C.ij(-P.w, -P.r, 0) + ' m/s' }, 'rest', P.w ? 'Tilt the umbrella ' + F(th / D, 1) + '° forward' : 'Hold it straight up', P.f ? 'In her view the rain slants towards her. It really comes at her from the front.' : 'From the ground the drops fall vertically, but she walks into them.'],
        labels: [p.lab('rain', () => [0, -P0.r / 2, .1], 'cyan', 2, 0), p.lab(() => P0.w ? 'her velocity' : '', () => [5, 1.5, .1], undefined, 1, 6), p.lab(() => P0.w ? 'rain − her' : '', () => [-P0.w / 2 - 1, -P0.r * .45, .16], 'amber', 3, 0), C.label(() => P0.w ? 'θ = ' + F(th / D, 0) + '°' : '', () => [x + .3, 2.45, 0], 'amber', 2, 14)] };
    }
  });

  const tug = {
    nav: 'Two tugboats', title: 'How big can the sum be?', env: 'sea', cam: { w: 10.6, h: 6.6, target: [.4, .2, .4], dir: C.TOP },
    explain: 'Two tugs pull a barge. Their forces add as arrows. Swing one tug round and see how the same two pulls give anything from the sum down to the difference.',
    params: [range('a', 'Pull of tug A', 1, 5, 1, 4, 'kN'), range('b', 'Pull of tug B', 1, 5, 1, 3, 'kN'), range('q', 'Angle between the ropes', 0, 180, 15, 60, '°')],
    reads: { r: 'Resultant |R|', d: 'Angle of R from A', x: 'Largest possible (0°)', n: 'Smallest possible (180°)' },
    steps: ['Set 0°, 90° and 180° and note |R|.', 'With equal pulls, find the angle at which |R| equals one pull.', 'Can 4 kN and 3 kN ever give 8 kN?'],
    remember: ['|A| − |B| ≤ |A + B| ≤ |A| + |B| (for |A| ≥ |B|).', '|R|² = A² + B² + 2AB cos θ.', 'Perpendicular vectors: |R|² = A² + B².', 'Equal vectors at 120° give a resultant of the same size.'],
    note: 'Forces in kilonewtons; one square is 1 kN. The barge starts from rest and moves along R.',
    auto: [[{ a: 4, b: 3, q: 60 }, '60°: 6.1 kN.'], [{ a: 4, b: 3, q: 0 }, 'Same direction: 7 kN, the largest.'], [{ a: 4, b: 3, q: 90 }, 'Right angle: 5 kN.'], [{ a: 4, b: 3, q: 180 }, 'Opposite: 1 kN, the smallest.'], [{ a: 4, b: 4, q: 120 }, 'Equal pulls at 120°: again 4 kN.']],
    make(root) {
      C.sea(root); const p = C.plane(root, { x0: -8.5, x1: 11.5, y0: -4, y1: 8.5, k: .5, tone: 'water', nums: false }), bar = C.group(root), ta = C.boat(root, 0xd9483b, .75), tb = C.boat(root, 0x2f9d6b, .75), ra = C.stick(root, M.dark(), .014), rb = C.stick(root, M.dark(), .014), A = p.arrow(0xff9d92, .065), B = p.arrow(0x8df0b8, .065), R = p.arrow(0xffd24a, .08), e1 = p.dots(40, 0xffffff, .025, .5), e2 = p.dots(40, 0xffffff, .025, .5), chart = C.graph('Resultant against angle'); add(bar, K.rbox(1.1, .24, .62, .06), M.satin(0x5b4636), [0, .12, 0]); for (const [x, c] of [[-.3, 0xe0a92e], [.05, 0x2f7df0], [.36, 0xb5553c]]) add(bar, K.rbox(.28, .24, .42, .02), M.paint(c), [x, .34, 0]); let P0 = { a: 4, b: 3, q: 60 }, o = [0, 0], S = [0, 0], r = 0;
      const mag = (P, q) => Math.sqrt(Math.max(0, P.a ** 2 + P.b ** 2 + 2 * P.a * P.b * cs(q)));
      return { chart, dur: () => 4, draw(t, P) { P0 = P; const bx = P.b * cs(P.q), by = P.b * sn(P.q); S = [P.a + bx, by]; r = mag(P, P.q); const s = r > .01 ? Math.min(.28, 1 / r) * (t / 4) ** 2 : 0; o = [S[0] * s, S[1] * s]; p.set(bar, o[0], o[1], 0, 0); const LA = 6.4, a = P.q * D, sep = P.q < 20 ? .95 : 0; p.set(ta, o[0] + LA, o[1] - sep, 0); p.set(tb, o[0] + Math.cos(a) * LA * (P.q > 100 && P.q < 170 ? .9 : 1), o[1] + Math.sin(a) * LA + sep, a); ra.to(p.at(o[0] + .9, o[1], .3), p.at(o[0] + LA - .8, o[1] - sep, .3)); rb.to(p.at(o[0] + Math.cos(a) * .8, o[1] + Math.sin(a) * .5, .3), p.at(o[0] + Math.cos(a) * (LA * (P.q > 100 && P.q < 170 ? .9 : 1) - .8), o[1] + Math.sin(a) * (LA - .9) + sep, .3)); A.set(o[0], o[1], P.a, 0, .55); B.set(o[0], o[1], bx, by, P.q < 1 ? .75 : .55); R.set(o[0], o[1], S[0], S[1], .95); const z = P.q > 0 && P.q < 180; e1.put(z ? 40 : 0, i => [o[0] + P.a + bx * i / 40, o[1] + by * i / 40]); e2.put(z ? 40 : 0, i => [o[0] + bx + P.a * i / 40, o[1] + by]);
          chart.draw({ x0: 0, x1: 180, y0: 0, y1: 10, nx: 6, ny: 5, xl: 'angle (°)', yl: '|R| (kN)', lines: [[q => mag(P, q), '#ffd24a', '|R|'], [() => P.a + P.b, '#7f93b5', 'max', [8, 8]], [() => Math.abs(P.a - P.b), '#7f93b5', 'min', [8, 8]]], dots: [[P.q, r, '#ffffff']] }); },
        read: (t, P) => [{ r: F(r, 2) + ' kN', d: r > .01 ? C.ang(...S) : '–', x: P.a + P.b + ' kN', n: Math.abs(P.a - P.b) + ' kN' }, r > .01 ? 'rest' : 'motion', r > .01 ? '|R| = ' + F(r, 2) + ' kN' : 'The pulls cancel', r > .01 ? `R² = ${P.a}² + ${P.b}² + 2 × ${P.a} × ${P.b} × cos ${P.q}° = ${F(r * r, 1)}.` : 'Equal and opposite pulls: the barge stays at rest.'],
        labels: [p.lab(() => 'A ' + P0.a + ' kN', () => [o[0] + P0.a * .75, o[1], .6], 'amber', 3, -26), p.lab(() => 'B ' + P0.b + ' kN', () => [o[0] + P0.b * .75 * cs(P0.q), o[1] + P0.b * .75 * sn(P0.q), .6], 'cyan', 3, 10), p.lab(() => r > .3 ? 'R ' + F(r, 1) + ' kN' : '', () => [o[0] + S[0], o[1] + S[1], .95], undefined, 3, 8)] };
    }
  };
  C.activity(tug);
  C.missions(tug, [
    ['Use pulls of 3 kN and 4 kN to get exactly 5 kN.', P => P.q === 90 && [P.a, P.b].sort().join() === '3,4', { a: 4, b: 3, q: 90 }],
    ['Get the largest resultant the two tugs can give.', P => P.a === 5 && P.b === 5 && P.q === 0, { a: 5, b: 5, q: 0 }],
    ['With two pulls of 4 kN, make a resultant of 4 kN.', P => P.a === 4 && P.b === 4 && P.q === 120, { a: 4, b: 4, q: 120 }],
    ['Keep the barge at rest while both tugs pull.', P => P.a === P.b && P.q === 180, { a: 3, b: 3, q: 180 }],
    ['With A = 5 kN, make the resultant 2 kN along A.', P => P.a === 5 && P.b === 3 && P.q === 180, { a: 5, b: 3, q: 180 }]
  ], { defs: { a: 2, b: 1, q: 45 } });
})();
