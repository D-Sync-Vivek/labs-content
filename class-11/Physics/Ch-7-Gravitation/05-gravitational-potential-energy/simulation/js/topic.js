/* Unit 5: Gravitational potential energy */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, TAU, GN } = C, R = 6400;
  const dU = P => P.m * 9.8 * 6.4e6 * (P.x / R) / (1 + P.x / R) / 1e9, near = (x, y, e = 1e-3) => Math.abs(x - y) < e, lift = {
    nav: 'Lift it to space', title: 'mgh works only near the ground', env: 'space', cam: C.SKY,
    explain: 'A rocket carries a load away from the Earth. Each further kilometre costs less, because gravity becomes weaker. So mgh gives far too much. The true potential energy is −GMm/r.',
    params: [range('m', 'Load', 100, 500, 100, 200, 'kg'), range('x', 'Height', 800, 19200, 800, 6400, 'km')],
    reads: { u: 'Potential energy now', d: 'Work against gravity', a: 'Rule mgh would give', r: 'Still missing to escape' },
    steps: ['Lift 100 kg by one Earth radius. Compare with mgh.', 'Go to three radii. Is the work three times as large?', 'What does U = 0 mean?'],
    remember: ['U = −GMm/r, with U = 0 at infinite distance.', 'Negative means: the load is bound to the Earth.', 'Work from the surface to height h: mgh/(1 + h/R).', 'For h much smaller than R this is mgh.'],
    note: 'GJ = 10⁹ J. R = 6400 km. Only the work against gravity is counted.',
    auto: [[{ m: 100, x: 6400 }, 'One radius up: 3.14 GJ, half of mgh.'], [{ m: 100, x: 19200 }, 'Three radii: only 4.70 GJ.'], [{ m: 100, x: 800 }, 'Low: mgh is not so wrong.']],
    make(root) {
      const X = -3.5, k = 1.55 / R, e = C.globe(root, 1.55, 'earth'), rk = C.rocket(root, .8), tr = C.dots(root, 80, 0xffc22e, .018), mk = [1, 2, 3].map(i => add(root, K.box(.02, .22, .02), new T.MeshBasicMaterial({ color: 0x9db0ce }), [X + (i + 1) * 1.55, -.45, 0])), ln = C.stick(root, 0x9db0ce, .01), graph = C.graph('Potential energy against distance'); e.position.x = X; e.rotation.y = 1.2; ln.to([X + 1.55, -.45, 0], [X + 6.3, -.45, 0]); let S = {};
      return { chart: graph, dur: () => 4, draw(t, P) { const h = P.x * K.smooth(t / 3.4), r = R + h, W = P.m * 9.8 * 6.4e6 / 1e9, U = -W * R / r; rk.position.set(X + r * k + .22, 0, .1); tr.set(Math.floor(h * k / .08), i => [X + 1.55 + i * .08, 0, 0]); S = { h, U, W, X: X + r * k + .22 }; const Y = Math.ceil(W / 5) * 5; graph.draw({ x0: 0, x1: 25600, y0: -Y, y1: 0, nx: 4, ny: 5, xl: 'distance from the centre (km)', yl: 'U (GJ)', lines: [[q => -W * R / q, '#3ee0c4', '−GMm/r', undefined, R, 25600], [q => -W + W * (q - R) / R, '#ff9a8f', 'mgh rule', [8, 8], R, 2 * R]], dots: [[r, U, '#ffffff']] }); },
        read: (t, P) => [{ u: F(S.U, 2) + ' GJ', d: F(S.U + S.W, 2) + ' GJ', a: F(S.W * S.h / R, 2) + ' GJ', r: F(-S.U, 2) + ' GJ' }, 'rest', `U = ${F(S.U, 2)} GJ at ${F(S.h, 0)} km`, `mgh ÷ (1 + h/R) = ${F(S.W * S.h / R, 2)} ÷ ${F(1 + S.h / R, 3)} = ${F(S.U + S.W, 2)} GJ.`],
        labels: [C.label(() => F(S.h, 0) + ' km', () => [S.X, 0, .1], 'amber', 3, 18), ...mk.map((_, i) => C.label('h = ' + (i ? i + 1 : '') + 'R', () => [X + (i + 2) * 1.55, -.55, 0], undefined, 1, -22))] };
    }
  };
  C.activity(lift);

  C.activity({
    nav: 'Build a square', title: 'Energy of several masses', env: 'studio', cam: { w: 7, h: 4.6, target: [0, .1, .1], dir: C.TOP },
    explain: 'Bring equal masses from far away to the corners of a square, one after the other. Each new mass is attracted by all those already there. Every pair gives one energy term.',
    params: [range('n', 'Number of masses', 2, 4, 1, 4), range('m', 'Each mass', 100, 500, 100, 200, 'kg'), range('l', 'Side of the square', 1, 4, 1, 2, 'm')],
    reads: { p: 'Pairs', u: 'Total potential energy', v: 'Potential at the centre', f: 'U in units of Gm²/l' },
    steps: ['Count the pairs for 2, 3 and 4 masses.', 'Double each mass. What happens to U?', 'Double the side instead.'],
    remember: ['U = −G Σ mᵢmⱼ/rᵢⱼ, one term for every pair.', 'Square: 4 sides and 2 diagonals, U = −5.41 Gm²/l.', 'Potentials of single masses add as numbers: V = −4√2 Gm/l at the centre.', '|U| is the energy needed to take the group apart again.'],
    note: 'Seen from above. Sides are drawn yellow, diagonals blue. The square is always drawn at one size.',
    auto: [[{ n: 2, m: 200, l: 2 }, 'One pair: −Gm²/l.'], [{ n: 3, m: 200, l: 2 }, 'Three pairs: −2.71 Gm²/l.'], [{ n: 4, m: 200, l: 2 }, 'Six pairs: −5.41 Gm²/l.']],
    make(root) {
      const p = C.plane(root, { x0: -2.6, x1: 2.6, y0: -1.7, y1: 1.7, k: 1.25, tone: 'dark', nums: false }), Q = [[-1.1, -1.1], [1.1, -1.1], [1.1, 1.1], [-1.1, 1.1]], B = Q.map((_, i) => C.ball(root, [0xd9483b, 0x2f7df0, 0x35a06a, 0xe0a92e][i], 1)), pr = [[0, 1], [1, 2], [0, 2], [2, 3], [0, 3], [1, 3]], ln = pr.map(q => p.line((q[1] - q[0]) % 2 ? 0xffc22e : 0x5ab0ff, .025)), c = p.dots(1, 0xffffff, .05); c.put(1, () => [0, 0]); let S = {};
      return { dur: P => P.n * 1.1 + .5, draw(t, P) { const r = .12 + .03 * P.m / 100, at = i => { const u = K.smooth((t - i * 1.1) / .9), z = 1 + (1 - u) * 1.35; return [Q[i][0] * z, Q[i][1] * (1 + (1 - u) * .35), u]; }, A = Q.map((_, i) => at(i)); B.forEach((b, i) => { b.visible = i < P.n && t >= i * 1.1; b.scale.setScalar(r); b.position.set(...p.at(A[i][0], A[i][1], r)); }); let f = 0, n = 0; pr.forEach(([i, j], q) => { const on = j < P.n && A[i][2] > .999 && A[j][2] > .999; ln[q].set(...Q[i], ...Q[j], .06); ln[q].visible = on; if (on) { n++; f += (j - i) % 2 ? 1 : 1 / Math.SQRT2; } }); const nn = A.filter((a, i) => i < P.n && a[2] > .999).length; S = { n, f, U: -GN * P.m * P.m / P.l * f, V: -GN * P.m * nn * Math.SQRT2 / P.l }; },
        read: (t, P) => [{ p: S.n, u: C.sci(S.U, 2).replace('-', '−') + ' J', v: C.sci(S.V, 2).replace('-', '−') + ' J/kg', f: '−' + F(S.f, 2) }, 'rest', `${S.n} pair${S.n === 1 ? '' : 's'}: U = −${F(S.f, 2)} Gm²/l`, `Gm²/l = 6.67 × 10⁻¹¹ × ${P.m}² ÷ ${P.l} = ${C.sci(GN * P.m * P.m / P.l, 2)} J.`],
        labels: [p.lab('centre', () => [0, 0, .1], undefined, 1, -20), p.lab(() => 'side l', () => [0, -1.1, .1], 'amber', 2, -22)] };
    }
  });

  const pot = (q, x) => -1 / x - q / (6 - x), nx = q => 6 / (1 + Math.sqrt(q)), v0 = q => Math.sqrt(2 * (pot(q, nx(q)) - pot(q, 1)));
  C.activity({
    nav: 'Between two worlds', title: 'Just enough to pass the neutral point', env: 'space', cam: C.SKY,
    explain: 'Two planets of equal size stand 6 radii apart. A probe is fired from the left one straight at the other. At the neutral point both pulls are equal. If the probe gets past it, the right planet does the rest.',
    params: [choice('q', 'Mass of the right planet', [[1, 'M'], [4, '4 M'], [9, '9 M']], 4), range('v', 'Launch speed, in √(GM/R)', .3, 1.2, .05, .7, '', 2)],
    reads: { n: 'Neutral point from the left centre', m: 'Least launch speed', e: 'Energy per kg, in GM/R', x: 'Distance now' },
    steps: ['Find the least speed for the 4 M planet by trying.', 'Calculate the neutral point: M/x² = 4M/(6R − x)².', 'Why does a heavier target make the shot easier?'],
    remember: ['Neutral point: the two pulls cancel, the potential has its maximum.', 'Energy at the start must reach the value at the neutral point.', 'Textbook case 4M: x = 2R and v = √(3GM/5R).', 'Only the hill counts, not the depth of the valley behind it.'],
    note: 'Planets held fixed, no rotation. Speed unit √(GM/R): for the Earth 7.9 km/s.',
    auto: [[{ q: 4, v: .75 }, '0.75: just too slow. It falls back.'], [{ q: 4, v: .8 }, '0.80: past the hill, then faster and faster.'], [{ q: 1, v: .8 }, 'Equal planets: the hill is higher.']],
    make(root) {
      const k = 1.25, X = -3.75, A = C.globe(root, 1.25, 'green'), B = C.globe(root, 1.25, 'red'), pr = C.glow(root, 0xffffff, .09), tr = C.dots(root, 160, 0xffd24a, .018), n = C.glow(root, 0x3ee0c4, .06), fa = C.vec3(root, 0x5fd08a, .035), fb = C.vec3(root, 0xff7d6e, .035), graph = C.graph('Potential between the planets'); A.position.x = X; B.position.x = X + 6 * k; let key = '', TB, te, S = {};
      const solve = P => { const q = P.q + '/' + P.v; if (q === key) return; key = q; TB = [1]; let x = 1, v = P.v; const h = .01, a = y => -1 / y / y + P.q / (6 - y) ** 2; while (TB.length < 6000) { v += a(x) * h / 2; x += v * h; v += a(x) * h / 2; TB.push(K.clamp(x, 1, 5)); if (x <= 1 || x >= 5) break; } te = TB.length - 1; };
      return { chart: graph, dur: () => 6, draw(t, P) { solve(P); const i = Math.min(te, Math.round(t / 5.6 * te)), x = TB[i], N = nx(P.q); pr.position.set(X + x * k, 0, .1); tr.set(Math.min(160, Math.floor(i / te * 158) + 1), j => [X + TB[Math.round(j / 158 * te)] * k, 0, 0]); n.position.set(X + N * k, 0, 0); const g1 = 1 / x / x, g2 = P.q / (6 - x) ** 2, z = .8; fa.to([X + x * k, .3, .1], [X + x * k - Math.min(4, g1) * z, .3, .1]); fb.to([X + x * k, -.3, .1], [X + x * k + g2 * z, -.3, .1]); fb.visible = fb.visible && g2 * z < 2.4; S = { x, N, v: v0(P.q), E: P.v * P.v / 2 + pot(P.q, 1), pass: P.v > v0(P.q), end: i >= te }; graph.draw({ x0: 1, x1: 5, y0: P.q > 4 ? -12 : P.q > 1 ? -6 : -1.5, y1: 0, nx: 4, ny: P.q > 1 ? 4 : 3, yd: P.q > 1 ? 0 : 1, xl: 'x (R)', yl: 'V (GM/R)', lines: [[y => pot(P.q, y), '#3ee0c4', 'potential'], [() => S.E, '#ffc22e', 'energy of the probe', [8, 8]]], dots: [[x, pot(P.q, x), '#ffffff']] }); },
        read: (t, P) => [{ n: F(S.N, 2) + ' R', m: F(S.v, 3), e: num(S.E, 2), x: F(S.x, 2) + ' R' }, S.end ? (S.pass ? 'rest' : 'motion') : 'info', S.end ? (S.pass ? 'Landed on the other planet' : 'It fell back') : S.x > S.N ? 'Past the neutral point' : 'On the way', `v² ÷ 2 must be at least ${F(-pot(P.q, 1), 2)} − ${F(-pot(P.q, S.N), 2)} = ${F(S.v * S.v / 2, 2)}.`],
        labels: [C.label('M', () => [X, 0, 1.25], undefined, 2, 0), C.label(() => ['', 'M', '', '', '4 M', '', '', '', '', '9 M'][+key.split('/')[0]], () => [X + 6 * k, 0, 1.25], undefined, 2, 0), C.label('neutral point', () => [X + S.N * k, 0, 0], 'cyan', 2, -40), C.label('probe', () => [X + S.x * k, 0, .1], 'amber', 3, 30)] };
    }
  });
  C.missions(lift, [
    ['Do exactly 3.136 GJ of work on a 100 kg load.', P => P.m === 100 && near(dU(P), 3.136), { m: 100, x: 6400 }],
    ['Lift a 300 kg load until it needs only one quarter of its first escape energy.', P => P.m === 300 && P.x === 19200, { m: 300, x: 19200 }],
    ['Give a 200 kg load a potential energy of exactly −3.136 GJ.', P => P.m === 200 && P.x === 19200, { m: 200, x: 19200 }],
    ['Do exactly 15.05 GJ of work.', P => near(dU(P), 15.0528, .003), { m: 400, x: 9600 }],
    ['Do the greatest work.', P => P.m === 500 && P.x === 19200, { m: 500, x: 19200 }]
  ], { defs: { m: 200, x: 3200 } });
})();
