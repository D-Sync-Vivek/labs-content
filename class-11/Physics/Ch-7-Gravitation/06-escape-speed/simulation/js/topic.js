/* Unit 6: Escape speed */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, TAU } = C;
  const W = [['Earth', 9.8, 6400, 'earth'], ['Moon', 1.62, 1740, 'moon'], ['Mars', 3.72, 3390, 'mars']], ve = i => Math.sqrt(2 * W[i][1] * W[i][2] / 1000), near = (x, y, e = 1e-6) => Math.abs(x - y) < e, shot = {
    nav: 'Fire it upwards', title: 'Come back or leave for good', env: 'space', cam: C.SKY,
    explain: 'A probe is fired straight up without an engine. It slows down all the way. Below a certain speed it always turns back. Above it, the probe never returns. Find that speed.',
    params: [choice('k', 'Start from', W.map((w, i) => [i, w[0]]), 0), range('v', 'Launch speed', 1, 16, .2, 10, 'km/s', 1)],
    reads: { e: 'Escape speed', h: 'Greatest height', f: 'Speed far away', n: 'Speed now' },
    steps: ['Try 8, 10 and 11 km/s on the Earth.', 'Find the least speed that lets the probe go.', 'Fire at 14 km/s. How fast is it far away?'],
    remember: ['Escape speed v = √(2GM/R) = √(2gR).', 'Earth 11.2 km/s, Mars 5.0 km/s, Moon 2.4 km/s.', 'It does not depend on the mass or on the direction of the launch.', 'Far away: v∞² = v² − v(escape)².'],
    note: 'No air. Each world is drawn at the same size, so distances are in its own radii. The end of the picture is 10 radii away.',
    auto: [[{ k: 0, v: 8 }, '8 km/s: turns back.'], [{ k: 0, v: 11.2 }, '11.2 km/s: just enough.'], [{ k: 0, v: 14 }, '14 km/s: 8.4 km/s are left far away.'], [{ k: 1, v: 2.4 }, 'Moon: 2.4 km/s will do.']],
    make(root) {
      const X = -4.25, k = .83, G = W.map(w => { const g = C.globe(root, k, w[3]); g.position.x = X; return g; }), pr = C.rocket(root, .7), tr = C.dots(root, 200, 0xffd24a, .018), tp = C.dots(root, 1, 0xff7d6e, .05), graph = C.graph('Speed against distance'); let key = '', TB, S = {};
      const solve = P => { const q = P.k + '/' + P.v; if (q === key) return; key = q; const u = P.v / ve(P.k) * Math.SQRT2; TB = [[1, u]]; let x = 1, v = u; const h = .01; while (TB.length < 60000) { v -= h / 2 / x / x; x += v * h; v -= h / 2 / x / x; TB.push([Math.max(1, x), v]); if (x <= 1 || x > 10.4) break; } };
      return { chart: graph, dur: () => 6, draw(t, P) { solve(P); const E = ve(P.k), n = TB.length - 1, i = Math.min(n, Math.round(t / 5.6 * n)), [x, v] = TB[i], esc = P.v >= E - 1e-9, top = esc ? Infinity : 1 / (1 - (P.v / E) ** 2); G.forEach((g, j) => { g.visible = j === P.k; }); const far = i >= n && x > 10; pr.position.set(X + x * k + .2, 0, .1); pr.rotation.z = v < 0 ? Math.PI : 0; tr.set(Math.floor(i / n * 198) + 1, j => [X + TB[Math.round(j / 198 * n)][0] * k + .1, 0, 0]); tp.set(top < 10.4 ? 1 : 0, () => [X + top * k + .1, 0, 0]); S = { E, esc, top, x, v: Math.abs(v) / Math.SQRT2 * E, dn: v < 0, end: i >= n, far, X: X + x * k + .2, inf: esc ? Math.sqrt(Math.max(0, P.v * P.v - E * E)) : 0 }; const f = r => Math.sqrt(Math.max(0, P.v * P.v - E * E * (1 - 1 / r))); graph.draw({ x0: 0, x1: 10, y0: 0, y1: 16, nx: 5, ny: 4, xl: 'distance (radii)', yl: 'v (km/s)', lines: [[f, '#3ee0c4', 'speed', undefined, 1, Math.min(10, top)], [r => E / Math.sqrt(r), '#ff9a8f', 'escape speed there', [8, 8], 1, 10]], dots: [[Math.min(10, x), S.v, '#ffffff']] }); },
        read: (t, P) => [{ e: F(S.E, 1) + ' km/s', h: S.esc ? 'no limit' : F((S.top - 1) * W[P.k][2], 0) + ' km', f: S.esc ? F(S.inf, 1) + ' km/s' : 'never gets there', n: F(S.v, 1) + ' km/s' }, S.esc ? 'rest' : S.end || S.dn ? 'motion' : 'info', S.esc ? 'It leaves for good' : S.far ? 'Out of the picture, but it will return' : S.end ? 'Back on the ground' : S.dn ? 'Falling back' : 'Rising and slowing down', S.esc ? `√(${F(P.v, 1)}² − ${F(S.E, 1)}²) = ${F(S.inf, 1)} km/s remain far away.` : `${F(P.v, 1)} km/s is ${F(P.v / S.E * 100, 0)}% of the escape speed.`],
        labels: [C.label(() => F(S.v, 1) + ' km/s', () => [S.X, 0, .1], 'amber', 3, 18), C.label(() => S.top < 10.4 ? 'turning point' : '', () => [X + Math.min(10, S.top) * k + .1, 0, 0], undefined, 2, -24)] };
    }
  };
  C.activity(shot);

  const B = [['Earth', 11.2, 'earth'], ['Moon', 2.4, 'moon'], ['Mars', 5, 'mars'], ['Jupiter', 59.5, 'jupiter']], GS = [['Hydrogen', 2], ['Helium', 4], ['Nitrogen', 28], ['Carbon dioxide', 44]], vr = P => Math.sqrt(3 * 8.314 * P.t / (GS[P.g][1] / 1000)) / 1000;
  C.activity({
    nav: 'Who keeps its air?', title: 'Why the Moon has no atmosphere', env: 'space', cam: { ...C.SKY, w: 8.5 },
    explain: 'Gas molecules fly about at high speed. A few are always much faster than the average. If the escape speed is not several times higher than the average, the gas leaks into space over the ages.',
    params: [choice('k', 'World', B.map((b, i) => [i, b[0]]), 0), choice('g', 'Gas', GS.map((g, i) => [i, g[0]]), 0), range('t', 'Temperature high up', 100, 1000, 50, 900, 'K')],
    reads: { v: 'Typical speed of the molecules', e: 'Escape speed', q: 'Escape ÷ typical speed', r: 'Over millions of years' },
    steps: ['Test all four gases on the Earth at 900 K.', 'Do the same for the Moon at 300 K.', 'Which world can hold hydrogen?'],
    remember: ['Typical speed v = √(3RT/M): light gases are faster.', 'Rule of thumb: a gas stays if the escape speed is over 6 times as large.', 'The Earth keeps nitrogen and oxygen but has lost its hydrogen.', 'The Moon\'s escape speed is too low for any air.'],
    note: 'Simplified picture: molecules are drawn huge, and the leaking takes millions of years in reality.',
    auto: [[{ k: 0, g: 2, t: 900 }, 'Nitrogen on the Earth: it stays.'], [{ k: 0, g: 0, t: 900 }, 'Hydrogen on the Earth: it leaks away.'], [{ k: 1, g: 2, t: 300 }, 'Nitrogen on the Moon: lost.'], [{ k: 3, g: 0, t: 900 }, 'Jupiter holds even hydrogen.']],
    make(root) {
      const G = B.map(b => C.globe(root, 1.5, b[2])), N = 220, a = C.dots(root, N, 0x9fe8ff, .035), rd = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5; return x - Math.floor(x); }; let S = {};
      return { dur: () => 7, draw(t, P) { const v = vr(P), e = B[P.k][1], q = e / v, keep = q > 6; G.forEach((g, i) => { g.visible = i === P.k; g.rotation.y = t * .15; }); const sp = K.clamp(.5 * v, .15, 1.6); a.set(N, i => { const th = rd(i) * TAU, w = (rd(i + 500) - .5) * sp, z = (rd(i + 900) - .5) * 1.2, h0 = .1 + rd(i + 1300) * .32, go = !keep && rd(i + 1700) < K.clamp(1.25 - q / 6, .15, 1), t0 = rd(i + 2100) * 5, bob = Math.abs(((t * sp * .6 + rd(i + 2500) * 2) % 2) - 1) * .3, r = 1.5 + h0 + bob + (go && t > t0 ? (t - t0) * (.5 + sp) : 0), A = th + w * t, c = Math.sqrt(Math.max(.05, 1 - z * z / r / r)); return [Math.cos(A) * r * c, Math.sin(A) * r * c, z]; }); S = { v, e, q, keep }; },
        read: (t, P) => [{ v: F(S.v, 2) + ' km/s', e: F(S.e, 1) + ' km/s', q: F(S.q, 1), r: S.keep ? 'stays' : 'is lost' }, S.keep ? 'rest' : 'motion', `${GS[P.g][0]} ${S.keep ? 'stays' : 'leaks away'}`, `${F(S.e, 1)} ÷ ${F(S.v, 2)} = ${F(S.q, 1)}. More than 6 is needed.`],
        labels: [C.label(() => S.keep ? 'gas is held' : 'gas escapes', () => [0, 2.3, 0], 'cyan', 2, 4)] };
    }
  });

  const RS = [[696000, 'Sun, 696 000 km', 2, 'sun'], [7000, 'White dwarf, 7000 km', 1.2, 0xcfe6ff], [12, 'Neutron star, 12 km', .7, 0x9fc4ff], [2.5, 'Even smaller, 2.5 km', .42, 0x05070c]], CL = 299792, vs = P => Math.sqrt(2 * 1.327e11 * P.m / RS[P.r][0]);
  C.activity({
    nav: 'Squeeze a star', title: 'When even light cannot leave', env: 'space', cam: { ...C.SKY, w: 8.5 },
    explain: 'Keep the mass of a star but squeeze it. The surface comes closer to the centre and the escape speed rises. What if it reaches the speed of light, 300 000 km/s?',
    params: [choice('r', 'Radius of the star', RS.map((r, i) => [i, r[1]]), 0), range('m', 'Mass', 1, 3, .5, 1, 'Suns', 1)],
    reads: { v: 'Escape speed by √(2GM/R)', c: 'Compared with light', l: 'Radius where v = c', d: 'Mean density' },
    steps: ['Go through the four sizes with one Sun.', 'By how much does v rise if R shrinks to a quarter?', 'Raise the mass at 2.5 km.'],
    remember: ['v = √(2GM/R): smaller radius, higher escape speed.', 'At R = 2GM/c² the escape speed equals the speed of light: a black hole.', 'For one Sun this radius is about 3 km, for the Earth 9 mm.', 'The exact theory is Einstein\'s, but it gives the same radius.'],
    note: 'Sizes on the screen are not to scale. Yellow dots: light sent upwards.',
    auto: [[{ r: 0, m: 1 }, 'Sun: 617 km/s.'], [{ r: 1, m: 1 }, 'White dwarf: 6200 km/s.'], [{ r: 2, m: 1 }, 'Neutron star: about half the speed of light.'], [{ r: 3, m: 1 }, '2.5 km: more than light. A black hole.']],
    make(root) {
      const G = RS.map(r => r[3] === 'sun' ? C.globe(root, r[2], 'sun') : C.glow(root, r[3], r[2])), rg = C.ring(root, 0xff9f2e, 220, .022), l = C.dots(root, 180, 0xffe27a, .026), ch = C.barsS('Escape speed, speed of light = 1', 3); let S = {};
      return { chart: ch, dur: () => 6, draw(t, P) { const v = vs(P), bh = v >= CL, R = RS[P.r][2]; G.forEach((g, i) => { g.visible = i === P.r; }); rg.visible = P.r === 3; if (P.r === 3) rg.go(R * 1.25); l.set(180, i => { const a = (i % 12) / 12 * TAU, w = ((Math.floor(i / 12) / 15 + t * .22) % 1), r = bh ? R * 1.02 + .16 * Math.sin(w * Math.PI) : R + w * 3.2; return [Math.cos(a) * r, Math.sin(a) * r, .05]; }); S = { v, bh }; ch.draw([['this star', v / CL, bh ? '#ff7d6e' : '#ffd24a'], ['light', 1, '#5ab0ff']], Math.max(1.2, v / CL)); },
        read: (t, P) => [{ v: C.sci(S.v, 2) + ' km/s', c: F(S.v / CL * 100, S.v / CL < .01 ? 2 : 1) + '%', l: F(2 * 1.327e11 * P.m / CL / CL, 2) + ' km', d: C.sci(1.989e30 * P.m / (4 / 3 * Math.PI * (RS[P.r][0] * 1e3) ** 3), 1) + ' kg/m³' }, S.bh ? 'motion' : 'rest', S.bh ? 'Black hole: light cannot leave' : 'Light escapes', `√(2 × 1.33 × 10¹¹ × ${F(P.m, 1)} ÷ ${RS[P.r][0]}) = ${F(S.v, 0)} km/s.`],
        labels: [C.label(() => S.bh ? 'light is caught' : 'light', () => [1.9, 1.9, 0], 'amber', 2, 6)] };
    }
  });
  C.missions(shot, [
    ['Leave the Earth with the least speed the slider allows.', P => !P.k && near(P.v, 11.2), { k: 0, v: 11.2 }],
    ['Leave the Moon with the least speed the slider allows.', P => P.k === 1 && near(P.v, 2.4), { k: 1, v: 2.4 }],
    ['Make a probe from the Earth turn back at a height of R/3, about 2130 km.', P => !P.k && near(P.v, 5.6), { k: 0, v: 5.6 }],
    ['Leave the Earth so that 8.4 km/s remain far away.', P => !P.k && near(P.v, 14), { k: 0, v: 14 }],
    ['Leave Mars with the least speed the slider allows.', P => P.k === 2 && near(P.v, 5.2), { k: 2, v: 5.2 }]
  ], { defs: { k: 0, v: 9 } });
})();
