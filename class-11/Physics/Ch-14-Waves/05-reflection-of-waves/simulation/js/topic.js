/* Unit 5: Reflection of waves */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, near = (a, b, e = .01) => Math.abs(a - b) < e;
  const post = (root, x, Y, up = .9) => { add(root, K.cyl(.05, .07, Y + up, 20), M.metal(), [x, (Y + up) / 2, 0]); add(root, K.rbox(.6, .1, .8, .04), M.dark(), [x, .05, 0]); };
  const ring = root => { const r = add(root, new T.TorusGeometry(.1, .028, 12, 32), M.paint(0xe0a92e), null, [Math.PI / 2, 0, 0]); return r; };
  C.activity({
    nav: 'Clamp or ring', title: 'How does a pulse come back?', env: 'studio', cam: { w: 7.4, h: 4.1, target: [0, 1.75, 0], dir: [.05, .13, 1] },
    explain: 'A pulse runs along a rope to the end. If the end is clamped, the rope pulls up on the clamp, the clamp pulls the rope down, and the pulse comes back upside down. If the end is a ring that slides on a pole, the pulse comes back upright. A well-chosen damper swallows it.',
    params: [choice('e', 'The right end is', [[-1, 'Clamped'], [1, 'A sliding ring'], [0, 'A damper']], -1), range('a', 'Height of the pulse', -8, 8, 1, 6, 'cm'), choice('v', 'Speed of the pulse', [[.8, '0.8 m/s'], [1.2, '1.2 m/s']], 1.2)],
    reads: { h: 'Returning pulse', s: 'Largest height of the end', p: 'Phase change', r: 'Reaches the end after' },
    steps: ['Send a hill to the clamp. What comes back?', 'Change to the ring and watch how high it jumps.', 'Which side of the pulse leads after the reflection?'],
    remember: ['Rigid end: the pulse is inverted. Phase change π.', 'Free end: no inversion. Phase change 0.', 'A free end moves twice as high as the pulse.', 'Reflection does not change speed or wavelength.'],
    note: 'No losses at the clamp and the ring. Heights are drawn 10 times too large. The pulse has one steep side so that you can see its direction.',
    auto: [[{ e: -1, a: 6, v: 1.2 }, 'Clamped: +6 cm comes back as −6 cm.'], [{ e: 1, a: 6, v: 1.2 }, 'Sliding ring: +6 cm comes back as +6 cm.'], [{ e: 0, a: 6, v: 1.2 }, 'The damper takes all the energy: nothing comes back.']],
    make(root) {
      const Y = 1.75, q = .1, xw = 2.6, x0 = -2, g = (u, P) => P.a * Math.exp(-((u / (u > 0 ? .16 : .42)) ** 2)), y = (x, t, P) => g(x - x0 - P.v * t, P) + P.e * g(2 * xw - x - x0 - P.v * t, P), rp = C.rope(root, 241, .05, M.paint(0xe0a92e)), rg = ring(root), cl = add(root, K.rbox(.3, .4, .4, .04), M.dark(), [xw + .05, Y, 0]), dp = add(root, K.rbox(.36, 1.7, .5, .08), M.satin(0x6a4fb0), [xw + .2, Y, 0]), ar = C.vec3(root, 0x3ee08a, .035).over(), ch = C.graph('Height at the end and in the middle'); post(root, xw, Y, 1.85); post(root, -3.05, Y); add(root, K.rbox(.24, .3, .3, .04), M.dark(), [-3.05, Y, 0]); C.stick(root, 0x8fa3c0, .007).to([-3, Y, -.1], [xw, Y, -.1]); let S = {};
      const dur = P => P.v > 1 ? 7.2 : 10.8;
      return { chart: ch, dur, draw(t, P) { const L = xw + 3; rp.set(i => { const x = -3 + L * i / 240; return [x, Y + q * y(x, t, P)]; }); const e = y(xw, t, P); rg.visible = P.e === 1; rg.position.set(xw, Y + q * e, 0); cl.visible = P.e === -1; dp.visible = P.e === 0; const p = x0 + P.v * t, back = p > xw, x = back ? 2 * xw - p : p, on = !(back && P.e === 0) && P.a !== 0; if (on) ar.to([x - (back ? -.3 : .3) - .3, Y + 1.25, 0], [x + (back ? -.3 : .3) - .3, Y + 1.25, 0]); else ar.to([0, -9, 0], [.5, -9, 0]); S = { back, x, e }; const D = dur(P); ch.draw({ x0: 0, x1: D > 8 ? 12 : 8, y0: -16, y1: 16, nx: 4, ny: 4, xl: 'time (s)', yl: 'cm', lines: [[u => y(xw, Math.min(u, D), P), '#ffd24a', 'end'], [u => y(.3, Math.min(u, D), P), '#5ab0ff', 'middle', [7, 7]]], dots: [[t, e, '#ffffff']] }); },
        read: (t, P) => [{ h: P.e ? num(P.e * P.a, 0) + ' cm' : 'nothing', s: num((1 + P.e) * P.a, 0) + ' cm', p: P.e < 0 ? '180° (π)' : P.e > 0 ? '0°' : 'no wave', r: F((xw - x0) / P.v, 2) + ' s' }, S.back ? 'rest' : 'motion', !S.back ? 'The pulse runs to the end' : P.e < 0 ? 'Back again, upside down' : P.e > 0 ? 'Back again, upright' : 'Swallowed: no reflection', P.e < 0 ? 'The clamp cannot move, so both pulses must cancel there.' : P.e > 0 ? `At the ring both pulses add: ${num(P.a, 0)} ${P.a < 0 ? '−' : '+'} ${Math.abs(P.a)} = ${num(2 * P.a, 0)} cm.` : 'The damper behaves like a rope that never ends.'],
        labels: [C.label(() => LAB.app.sim.P.e < 0 ? 'clamp' : LAB.app.sim.P.e ? 'ring' : 'damper', () => [xw, Y - 1.05, .2], 'amber', 3, 0)] };
    }
  });

  const V1 = .6, rr = P => (1 - Math.sqrt(P.m)) / (1 + Math.sqrt(P.m)), tr = P => 1 + rr(P), joint = {
    nav: 'Thin meets thick', title: 'Part goes back, part goes on', env: 'lab', cam: { w: 7.4, h: 4, target: [0, 1.7, 0], dir: [.05, .13, 1] },
    explain: 'Two ropes are tied together. At the knot the pulse splits: one part goes back, one part goes on. A heavier rope acts almost like a clamp, so the returning part is upside down. A lighter rope acts more like a free end. With equal ropes there is no echo.',
    params: [range('a', 'Height of the pulse', 3, 9, 3, 6, 'cm'), choice('m', 'Right rope: mass per metre', [[1 / 9, '1/9 ×'], [1 / 4, '1/4 ×'], [1, '1 ×'], [4, '4 ×'], [9, '9 ×']], 4)],
    reads: { r: 'Returning pulse', t: 'Pulse that goes on', v: 'Speed in the right rope', e: 'Energy going back' },
    steps: ['Let the pulse run into a heavier rope.', 'Now into a lighter one. Which pulse is higher than before?', 'Compare the speeds left and right.'],
    remember: ['The pulse that goes on is never inverted.', 'Into a heavier rope: the reflection is inverted. Into a lighter one: upright.', 'v = √(T/μ): 4 times the mass per metre, half the speed.', 'The energies of both parts add up to the whole.'],
    note: 'Both ropes have the same tension. Speed in the left rope 0.6 m/s. Heights are drawn 10 times too large. The run ends before the pulse reaches the far end.',
    auto: [[{ a: 6, m: 4 }, 'Heavier rope: −2 cm back, +4 cm on.'], [{ a: 6, m: .25 }, 'Lighter rope: +2 cm back, +8 cm on.'], [{ a: 6, m: 1 }, 'Equal ropes: no echo at all.'], [{ a: 6, m: 9 }, '9 times heavier: a quarter of the energy goes back.']],
    make(root) {
      const Y = 1.7, q = .1, t0 = 1.9 / V1, h = (u, P) => P.a * Math.exp(-((u / .5) ** 2)), y = (x, t, P) => { const u = t - t0; return x <= 0 ? h(u - x / V1, P) + rr(P) * h(u + x / V1, P) : tr(P) * h(u - x * Math.sqrt(P.m) / V1, P); }, ra = C.rope(root, 161, .036, M.paint(0xe8302a)), rb = C.rope(root, 161, .036, M.paint(0x2f7df0)), kn = add(root, new T.SphereGeometry(.1, 24, 18), M.paint(0xe0a92e)), ch = C.bars('Where the energy goes'); for (const s of [-1, 1]) { post(root, s * 3.05, Y); add(root, K.rbox(.24, .36, .36, .04), M.dark(), [s * 3.05, Y, 0]); } let S = {};
      return { chart: ch, dur: P => t0 + Math.min(3, 2.2 * Math.sqrt(P.m) / V1), draw(t, P) { const R = .036 * Math.sqrt(P.m); ra.set(i => { const x = -3 + i * 3 / 160; return [x, Y + q * y(x, t, P)]; }); rb.set(i => { const x = i * 3 / 160; return [x, Y + q * y(x, t, P)]; }, R); kn.position.set(0, Y + q * y(0, t, P), 0); kn.scale.setScalar(Math.max(.8, R / .075)); const u = t - t0, aft = u > .75; S = { aft, xi: V1 * u, xr: -V1 * u, xt: V1 / Math.sqrt(P.m) * u, u }; const e = rr(P) ** 2 * 100; ch.draw([['goes back', aft ? e : 0, '#ff6f61'], ['goes on', aft ? 100 - e : 0, '#5ab0ff'], ['on its way', aft ? 0 : 100, '#ffd24a']], 100, '%'); },
        read: (t, P) => { const s = Math.sqrt(P.m), a = rr(P) * P.a, b = tr(P) * P.a; return [{ r: near(a, 0) ? 'none' : num(a, 1) + ' cm', t: num(b, 1) + ' cm', v: F(V1 / s, 2) + ' m/s', e: F(rr(P) ** 2 * 100, 0) + '%' }, S.aft ? 'rest' : 'motion', !S.aft ? 'The pulse runs to the knot' : near(a, 0) ? 'No echo: equal ropes' : a < 0 ? 'The echo is upside down' : 'The echo is upright', `√ of the mass ratio: ${F(s, 2)}. Back: ${P.a} × (1 − ${F(s, 2)}) ÷ (1 + ${F(s, 2)}) = ${num(a, 1)} cm.`]; },
        labels: [C.label(() => S.aft ? '' : num(LAB.app.sim.P.a, 0) + ' cm', () => [Math.min(0, S.xi), Y + q * LAB.app.sim.P.a + .15, 0], 'amber', 3, 8), C.label(() => { const P = LAB.app.sim.P; return S.aft && P.m !== 1 ? num(rr(P) * P.a, 1) + ' cm' : ''; }, () => { const P = LAB.app.sim.P, a = rr(P) * P.a; return [S.xr, Y + q * a + (a < 0 ? -.35 : .15), 0]; }, 'amber', 3, 8), C.label(() => S.aft ? num(tr(LAB.app.sim.P) * LAB.app.sim.P.a, 1) + ' cm' : '', () => [S.xt, Y + q * tr(LAB.app.sim.P) * LAB.app.sim.P.a + .15, 0], 'cyan', 3, 8), C.label('knot', () => [0, Y - .55, 0], undefined, 2, 0)] };
    }
  };
  C.activity(joint);

  const sg = P => [[-1, -1], [1, 1], [-1, 1]][P.e], per = P => (P.e === 2 ? 4 : 2) * P.L / P.v;
  C.activity({
    nav: 'There and back', title: 'A pulse trapped on a string', env: 'workshop', cam: { w: 7.6, h: 4.2, target: [0, 1.75, 0], dir: [.05, .13, 1] },
    explain: 'Now both ends reflect, and the pulse runs to and fro. When is everything again as at the start? With two equal ends after one round trip. With one clamp and one ring the pulse is still upside down after one round trip and needs a second one. This time sets the lowest note of strings and pipes!',
    params: [choice('e', 'The two ends', [[0, 'Two clamps'], [1, 'Two rings'], [2, 'Clamp and ring']], 0), range('L', 'Length of the string', 2, 6, 1, 4, 'm'), range('v', 'Speed of the pulse', 2, 5, 1, 2, 'm/s')],
    reads: { T: 'As at the start after', f: 'Lowest frequency', n: 'Round trips so far', y: 'String at the red mark' },
    steps: ['Watch one round trip with two clamps.', 'Change to clamp and ring. What is different after one round trip?', 'Make the string half as long.'],
    remember: ['Round trip: 2L ÷ v.', 'Two equal ends: lowest frequency v/(2L).', 'One clamp, one ring: v/(4L), half as high.', 'An open pipe and a pipe closed at one end behave in the same way.'],
    note: 'No losses. The pulse starts at the red mark, a quarter of the way along, and first runs to the right. Heights are drawn 10 times too large.',
    auto: [[{ e: 0, L: 4, v: 2 }, 'Two clamps: two flips, back after 4 s.'], [{ e: 2, L: 4, v: 2 }, 'Clamp and ring: only one flip per trip, so 8 s.'], [{ e: 1, L: 4, v: 2 }, 'Two rings: never upside down, 4 s.'], [{ e: 0, L: 2, v: 2 }, 'Half the length: 2 s, twice the frequency.']],
    make(root) {
      const Y = 1.75, q = .1, g = u => 6 * Math.exp(-((u / .2) ** 2)), y = (x, t, P) => { const [l, r] = sg(P), p = P.L / 4 + P.v * t; let s = 0; const n0 = Math.floor(p / (2 * P.L)); for (let n = Math.max(0, n0 - 1); n <= n0 + 2; n++) { const c = (l * r) ** n; s += c * g(x - p + 2 * n * P.L) + c * l * g(x + p - 2 * n * P.L); } return s; }, rp = C.rope(root, 241, .045, M.paint(0xe0a92e)), en = [0, 1].map(() => { const h = C.group(root); post(h, 0, Y); return { h, r: ring(h), c: add(h, K.rbox(.28, .38, .38, .04), M.dark(), [0, Y, 0]) }; }), mk = add(root, new T.SphereGeometry(.09, 24, 18), M.paint(0xe8302a)), sp = C.span(root, 0x3ee0c4, .014), ch = C.graph('Height at the red mark'); let S = {};
      return { chart: ch, dur: P => 4 * P.L / P.v, draw(t, P) { const a = -P.L / 2; rp.set(i => { const x = i / 240 * P.L; return [a + x, Y + q * y(x, t, P)]; }); en.forEach((e, i) => { const free = sg(P)[i] > 0; e.h.position.x = i ? -a : a; e.r.visible = free; e.c.visible = !free; e.r.position.set(0, Y + q * y(i ? P.L : 0, t, P), 0); }); const m = y(P.L / 4, t, P); mk.position.set(a + P.L / 4, Y + q * m, .03); sp(a, .75, -a, .75, .2); S = { m, n: P.v * t / (2 * P.L), L: P.L }; const D = 4 * P.L / P.v; ch.draw({ x0: 0, x1: D, y0: -8, y1: 8, nx: 4, ny: 4, xd: (D / 4) % 1 ? 2 : 0, xl: 'time (s)', yl: 'cm', lines: [[u => y(P.L / 4, u, P), '#ff6f61']], dots: [[t, m, '#ffffff']] }); },
        read: (t, P) => { const r = Math.floor(S.n + 1e-6), i = (sg(P)[0] * sg(P)[1]) ** r > 0; return [{ T: F(per(P), 2) + ' s', f: F(1 / per(P), 2) + ' Hz', n: F(S.n, 2), y: num(S.m, 1) + ' cm' }, r && i ? 'rest' : 'motion', !r ? 'First round trip' : i ? 'The pulse has been back in its first state' : 'Back after one trip, but upside down', `${P.e === 2 ? '2 round trips: 4' : '1 round trip: 2'} × ${P.L} m ÷ ${P.v} m/s = ${F(per(P), 2)} s.`]; },
        labels: [C.label(() => 'L = ' + S.L + ' m', () => [0, .75, .2], 'cyan', 3, 10)] };
    }
  });
  C.missions(joint, [
    ['A pulse of 6 cm should send back an upright echo of 3 cm.', P => P.a === 6 && near(P.m, 1 / 9), { a: 6, m: 1 / 9 }],
    ['Send a 9 cm pulse through the knot without any echo.', P => P.a === 9 && P.m === 1, { a: 9, m: 1 }],
    ['Make an echo of −3 cm.', P => near(rr(P) * P.a, -3), { a: 6, m: 9 }],
    ['The pulse that goes on should be 12 cm high.', P => near(tr(P) * P.a, 12), { a: 9, m: 1 / 4 }],
    ['The pulse that goes on should run at 0.3 m/s and be 2 cm high.', P => P.m === 4 && P.a === 3, { a: 3, m: 4 }]
  ], { defs: { a: 6, m: 4 } });
})();
