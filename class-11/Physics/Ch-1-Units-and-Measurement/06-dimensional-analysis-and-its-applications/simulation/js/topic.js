/* Unit 6: Dimensional analysis and its applications */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, TAU } = C, G = 9.8;
  const E = [
    ['v² = u² + 2as', [[0, 2, -2]], [[0, 2, -2], [0, 2, -2]], ['v²'], ['u²', '2as'], true, 'This is a correct law.'],
    ['v = u + at²', [[0, 1, -1]], [[0, 1, -1], [0, 1, 0]], ['v'], ['u', 'at²'], false, 'at² is a length. It cannot be added to a velocity.'],
    ['T = 2π√(l/g)', [[0, 0, 1]], [[0, 0, 1]], ['T'], ['√(l/g)'], true, 'Correct. The 2π cannot be checked this way.'],
    ['K = ½mv', [[1, 2, -2]], [[1, 1, -1]], ['K'], ['mv'], false, 'mv is a momentum, not an energy.'],
    ['K = (3/16)mv²', [[1, 2, -2]], [[1, 2, -2]], ['K'], ['mv²'], true, 'It passes the test and is still wrong: the number should be ½.'],
    ['F = mv²/r', [[1, 1, -2]], [[1, 1, -2]], ['F'], ['mv²/r'], true, 'This is a correct law.']];
  C.activity({
    nav: 'Check', title: 'Weigh both sides of an equation', env: 'studio', cam: { w: 6.6, h: 4.3, target: [0, 1.75, 0], dir: [0, .16, 1] },
    explain: 'Each block is one term with its dimensions. The beam stays level only if every term has the same dimensions.',
    params: [choice('e', 'Equation', E.map((e, i) => [i, e[0]]))],
    reads: { l: 'Left side', r: 'Right side', t: 'Dimension test', p: 'Is the physics right?' },
    steps: ['Test v = u + at². Which term is wrong?', 'Test K = (3/16)mv². Does passing prove it?', 'Try your own equation on paper.'],
    remember: ['If the dimensions differ, the equation is certainly wrong.', 'If they agree, the equation may be right. It is not proved.', 'Pure numbers such as ½, 2 and π cannot be checked.'],
    note: 'The tilt only signals a mismatch. It is not a weight.',
    auto: [[{ e: 0 }, 'All terms match.'], [{ e: 1 }, 'One term does not match.'], [{ e: 3 }, 'Energy is not momentum.'], [{ e: 4 }, 'Passes, yet still wrong.']],
    make(root) {
      add(root, K.cyl(.5, .7, .14, 48), M.metal(0xe3b64a, .3), [0, .07, 0]); add(root, K.cyl(.06, .1, 2.35, 24), M.metal(0xe3b64a, .3), [0, 1.25, 0]); add(root, new T.SphereGeometry(.11, 24, 16), M.metal(0xe3b64a, .3), [0, 2.45, 0]);
      const beam = C.group(root); beam.position.y = 2.38; add(beam, K.rbox(4, .1, .12, .04), M.metal(0xe3b64a, .3)); const L = 1.85, pans = [-1, 1].map(() => { const g = C.group(root); add(g, K.cyl(.92, .8, .07, 56), M.metal(0xdfe6ee, .25)); return g; }), ropes = Array.from({ length: 6 }, () => add(root, K.cyl(.008, .008, 1, 6), M.dark()));
      const tag = () => { const g = C.group(root), m = new T.MeshPhysicalMaterial({ roughness: .4, clearcoat: .7 }); add(g, K.rbox(.78, .62, .5, .07), m); g.m = m; g.a = K.mesh(new T.PlaneGeometry(.7, .32), new T.MeshBasicMaterial(), [0, .13, .255], null, false); g.b = K.mesh(new T.PlaneGeometry(.72, .24), new T.MeshBasicMaterial(), [0, -.15, .255], null, false); g.add(g.a, g.b); return g; }, tags = [tag(), tag(), tag()], cache = {};
      const word = (t, c, r) => cache[t + c] || (cache[t + c] = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: K.canvasTex(512, Math.round(512 * r), (g, w, h) => { let s = h * .8; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; do { g.font = `800 ${s}px "Segoe UI",system-ui,sans-serif`; s -= 4; } while (g.measureText(t).width > w * .96); g.fillText(t, w / 2, h * .54); }) }));
      const board = C.board(root, 3.8, .7, { legs: 2.6 }), up = new T.Vector3(0, 1, 0), v = new T.Vector3(); board.position.set(0, 3.45, -.9);
      return { dur: () => 4,
        draw(t, P) { const e = E[P.e], a = K.smooth((t - 1.3) / .9), sway = (e[5] ? .035 : .02) * Math.sin(t * 5) * Math.exp(-Math.max(0, t - 1.3) * 1.3) * (t > .6 ? 1 : 0), th = (e[5] ? 0 : -.2 * a) + sway; beam.rotation.z = th;
          const terms = [...e[1].map((d, i) => [d, e[3][i], 0, i, e[1].length]), ...e[2].map((d, i) => [d, e[4][i], 1, i, e[2].length])], base = C.dim(e[1][0]);
          pans.forEach((p, i) => { const s = i ? 1 : -1, hx = s * L * Math.cos(th), hy = 2.38 + s * L * Math.sin(th); p.position.set(hx, hy - 1.45, 0); for (let k = 0; k < 3; k++) { const r = ropes[i * 3 + k], q = [0, Math.PI, -Math.PI / 2][k], bx = hx + Math.cos(q) * .85, bz = Math.sin(q) * .85, by = hy - 1.42; v.set(hx - bx, hy - by, -bz); r.scale.y = v.length(); r.position.set((hx + bx) / 2, (hy + by) / 2, bz / 2); r.quaternion.setFromUnitVectors(up, v.normalize()); } });
          tags.forEach((g, i) => { const q = terms[i]; g.visible = !!q; if (!q) return; const p = pans[q[2]].position, u = K.smooth((t - i * .25) / .7), d = C.dim(q[0]), bad = d !== base; g.position.set(p.x + (q[3] - (q[4] - 1) / 2) * .84, p.y + .35 + (1 - u) * 1.3, .1); g.m.color.setHex(t > 1.3 ? (bad ? 0xc22c3c : 0x1f8a5b) : 0x2f5fae); g.a.material = word(q[1], '#ffffff', .457); g.b.material = word(d, '#ffe9a8', .333); });
          board.set([[e[0], .42, '#ffd57a']]); },
        read: (t, P) => { const e = E[P.e], done = t > 2.2, j = q => q.map(C.dim).join(' + '); return [{ l: j(e[1]), r: j(e[2]), t: !done ? '…' : e[5] ? 'passed' : 'failed', p: !done ? '…' : e[5] && P.e !== 4 ? 'yes' : 'no' }, !done ? 'info' : e[5] ? 'rest' : 'motion', !done ? 'Comparing the terms' : e[5] ? 'Same dimensions on both sides' : 'Dimensions do not match', e[6]]; }, labels: [] };
    }
  });

  const per = l => TAU * Math.sqrt(l / G), pred = P => TAU * Math.pow(P.l, P.x) * Math.pow(G, P.y) * Math.pow(P.m, P.z);
  C.activity({
    nav: 'Deduce', title: 'Find the pendulum law', env: 'lab', cam: { w: 5.2, h: 4.1, target: [0, 1.85, 0], dir: [.1, .14, 1] },
    explain: 'Suppose T = k lˣ gʸ mᶻ. Choose the powers so that the right side is a time. Then test your law against a real pendulum.',
    params: [choice('x', 'Power of l', [[0, '0'], [.5, '½'], [1, '1']], .5), choice('y', 'Power of g', [[-1, '−1'], [-.5, '−½'], [0, '0']], 0), choice('z', 'Power of m', [[0, '0'], [.5, '½']], 0), range('l', 'Length l', .5, 2, .25, 1.5, 'm', 2), range('m', 'Mass m', .5, 4, .5, 2, 'kg')],
    reads: { d: 'Dimensions of lˣgʸmᶻ', w: 'Wanted', r: 'Real period', p: 'Your law gives' },
    steps: ['Write [T] = [L]ˣ [L T⁻²]ʸ [M]ᶻ.', 'Match powers: M: z = 0. L: x + y = 0. T: −2y = 1.', 'Set the powers and compare the two bobs.', 'Change the mass. Does the real period change?'],
    remember: ['T = k √(l/g). Dimensional analysis gives everything except the number k.', 'Experiment gives k = 2π.', 'The method needs a guess of what T depends on, works only for products of powers, and handles at most three unknown powers in mechanics.'],
    note: 'k = 2π is used in your law. g = 9.8 m/s². Swing size is small.',
    auto: [[{ x: 1, y: 0, z: 0, l: 1.5, m: 2 }, 'T ∝ l: a length, not a time.'], [{ x: .5, y: 0, z: .5, l: 1.5, m: 2 }, 'With mass: still wrong.'], [{ x: .5, y: -.5, z: 0, l: 1.5, m: 2 }, 'T = 2π√(l/g): the bobs swing together.']],
    make(root) {
      const X = [-.95, .95], Yt = 2.75; add(root, K.rbox(3.6, .12, .26, .03), M.dark(), [0, Yt + .06, 0]); for (const x of [-1.75, 1.75]) for (const s of [-1, 1]) add(root, K.cyl(.035, .035, 2.85, 12), M.metal(), [x, 1.4, s * .3], [s * -.2, 0, 0]);
      const p = X.map((x, i) => ({ s: C.rod(root, M.satin(0xf4f1ea), .009), b: add(root, new T.SphereGeometry(1, 36, 24), M.paint([0x3a8f5b, 0xe0a92e][i])) })), boards = X.map((x, i) => { const b = C.board(root, 1.6, .56); b.position.set(x, Yt + .52, 0); return b; }), graph = C.graph('Period against length'); let P0 = { l: 1.5, m: 2 }, pos = [[0, 0], [0, 0]];
      return { chart: graph, dur: () => 10,
        draw(t, P) { P0 = P; const Ts = [per(P.l), pred(P)], r = .075 * Math.cbrt(P.m / .5); p.forEach((q, i) => { const a = .24 * Math.cos(t * TAU / Ts[i]), x = X[i] + Math.sin(a) * P.l, y = Yt - Math.cos(a) * P.l; pos[i] = [x, y]; q.s.join(X[i], Yt, x, y); q.b.scale.setScalar(r); q.b.position.set(x, y, 0); }); boards[0].set([['real pendulum', .15, '#8df0b8'], [F(Ts[0], 2) + ' s', .24]]); boards[1].set([['your law', .15, '#ffd57a'], [F(Ts[1], 2) + ' s', .24]]);
          graph.draw({ x0: 0, x1: 2, y0: 0, y1: 12, xd: 1, xl: 'length (m)', yl: 'period (s)', lines: [[x => per(x), '#5fe0a0', 'real'], [x => pred({ ...P, l: Math.max(x, 1e-6) }), '#ffc857', 'your law', [12, 9]]], dots: [[P.l, per(P.l), '#5fe0a0'], [P.l, pred(P), '#ffc857']] }); },
        read: (t, P) => { const d = [P.z, P.x + P.y, -2 * P.y], ok = C.near(d[0], 0) && C.near(d[1], 0) && C.near(d[2], 1), a = per(P.l), b = pred(P); return [{ d: C.dim(d), w: '[T]', r: F(a, 2) + ' s', p: F(b, 2) + ' s' }, ok ? 'rest' : 'motion', ok ? 'T = 2π√(l/g)' : 'T = 2π ' + ([['l', P.x], ['g', P.y], ['m', P.z]].filter(q => q[1]).map(q => q[0] + C.sup(q[1])).join(' ') || '× 1'), ok ? 'The dimensions match, and the law fits every length and every mass.' : `The right side has dimensions ${C.dim(d)}, not [T].` + (Math.abs(a - b) < .03 ? ' The match here is an accident: change l or m.' : '')]; },
        labels: [C.label(() => 'l = ' + F(P0.l, 2) + ' m', () => [(X[0] + pos[0][0]) / 2, (Yt + pos[0][1]) / 2, 0], 'cyan', 2, 0), C.label(() => F(P0.m, 1) + ' kg', () => [pos[0][0], pos[0][1] - .2, 0], undefined, 1, -26)] };
    }
  });

  const Q = [['Force', [1, 1, -2], 'N'], ['Energy', [1, 2, -2], 'J'], ['Pressure', [1, -1, -2], 'Pa'], ['Power', [1, 2, -3], 'W'], ['Density', [1, -3, 0], 'kg m⁻³']], UM = [['g', 1e-3], ['kg', 1]], UL = [['cm', .01], ['m', 1], ['km', 1000]], UT = [['s', 1], ['min', 60]];
  const conv = P => { const d = Q[P.q][1], r = [1 / UM[P.M][1], 1 / UL[P.L][1], 1 / UT[P.T][1]], f = r.map((v, i) => Math.pow(v, d[i])); return { d, r, f, n: f[0] * f[1] * f[2] }; }, unit = P => [UM[P.M][0], UL[P.L][0], UT[P.T][0]].map((s, i) => Q[P.q][1][i] ? s + C.sup(Q[P.q][1][i]) : '').filter(Boolean).join(' '), nm = P => P.M === 0 && P.L === 0 && P.T === 0 ? ['dyne', 'erg', 'dyne cm⁻²', 'erg s⁻¹', 'g cm⁻³'][P.q] : unit(P);
  const pw = v => { const e = Math.log10(v), r = Math.round(e); return Math.abs(e - r) < 1e-9 ? (r === 0 ? '1' : '10' + (r === 1 ? '' : C.sup(r))) : v >= .01 && v < 1e6 ? +v.toPrecision(4) + '' : C.sci(v, 2); };
  const change = {
    nav: 'Convert', title: 'Change the system of units', env: 'workshop', cam: { w: 7, h: 5.4, target: [0, 2.25, 0], dir: [.12, .18, 1] },
    explain: 'n₂ = n₁ (M₁/M₂)ᵃ (L₁/L₂)ᵇ (T₁/T₂)ᶜ. Each base unit gives one factor. Column heights show powers of ten, so they simply add.',
    params: [choice('q', '1 SI unit of', Q.map((q, i) => [i, q[0]])), choice('M', 'New unit of mass', UM.map((q, i) => [i, q[0]])), choice('L', 'New unit of length', UL.map((q, i) => [i, q[0]])), choice('T', 'New unit of time', UT.map((q, i) => [i, q[0]]))],
    reads: { a: 'Mass factor', b: 'Length factor', c: 'Time factor', n: 'Result n₂' },
    steps: ['Change 1 newton into CGS: g, cm, s.', 'Do the same for 1 joule.', 'Work out 1 W in kg, m and min before you look.'],
    remember: ['n₁u₁ = n₂u₂: a smaller unit gives a bigger number.', '1 N = 10⁵ dyne, 1 J = 10⁷ erg, 1 Pa = 10 dyne cm⁻².', 'The powers a, b, c come from the dimensional formula.'],
    note: 'Up means multiply, down means divide. One mark is one power of ten.',
    auto: [[{ q: 0, M: 0, L: 0, T: 0 }, '1 N = 10⁵ dyne.'], [{ q: 1, M: 0, L: 0, T: 0 }, '1 J = 10⁷ erg.'], [{ q: 4, M: 0, L: 0, T: 0 }, 'Density: the length factor pulls down.'], [{ q: 3, M: 1, L: 1, T: 1 }, '1 W in kg m² min⁻³.']],
    make(root) {
      const X = [-2.1, -.85, .4, 2], col = [C.COL.M, C.COL.L, C.COL.T, 0x3a8f5b], Y = 1.75, S = .14; add(root, K.rbox(5.6, .1, 1, .03), C.surface('wood', [4, 1]), [0, Y - .05, 0]).material.color.setHex(0xffffff); for (const x of [-2.65, 2.65]) add(root, K.box(.12, Y, .8), M.wood(), [x, Y / 2, 0]);
      const mark = new T.MeshBasicMaterial({ color: 0xdfe9ff }), post = [-2.9]; post.forEach(x => { add(root, K.cyl(.03, .03, 3.3, 10), M.metal(), [x, 1.9, .3]); for (let i = -10; i <= 12; i++) add(root, K.box(i % 5 ? .1 : .2, .012, .02), mark, [x + .08, Y + i * S, .34]); });
      const bars = col.map((c, i) => add(root, K.cyl(i === 3 ? .42 : .33, i === 3 ? .42 : .33, 1, 40), M.paint(c))), board = C.board(root, 5.4, .95, { legs: 2.6 }); board.position.set(0, 4.0, -1); let P0 = { q: 0, M: 0, L: 0, T: 0 }, tops = [0, 0, 0, 0], o = conv(P0);
      return { dur: () => 4.2,
        draw(t, P) { P0 = P; o = conv(P); const lg = [...o.f, o.n].map(v => Math.log10(v)); bars.forEach((b, i) => { const u = K.smooth((t - .3 - i * .7) / .7), h = lg[i] * S * u, a = Math.abs(h); b.scale.y = Math.max(.03, a); b.position.set(X[i], h >= 0 ? Y + Math.max(.015, a / 2) : Y - .1 - a / 2, 0); tops[i] = h >= 0 ? Y + a : Y - .1 - a; }); board.set([['1 ' + Q[P.q][2] + '  =  ' + (t > 3 ? pw(o.n) : '?') + ' ' + nm(P), .4, '#7ff0c8'], ['[' + Q[P.q][0].toLowerCase() + '] = ' + C.dim(o.d), .24, '#cfe0ff']]); },
        read: (t, P) => { const c = conv(P), k = 'MLT', done = t > 3; return [{ a: `(${pw(c.r[0])})` + (C.sup(c.d[0]) || '¹') + ' = ' + pw(c.f[0]), b: `(${pw(c.r[1])})` + (C.sup(c.d[1]) || '¹') + ' = ' + pw(c.f[1]), c: `(${pw(c.r[2])})` + (C.sup(c.d[2]) || '¹') + ' = ' + pw(c.f[2]), n: done ? pw(c.n) + ' ' + nm(P) : '…' }, done ? 'rest' : 'info', done ? '1 ' + Q[P.q][2] + ' = ' + pw(c.n) + ' ' + nm(P) : 'Multiplying the factors', `${pw(c.f[0])} × ${pw(c.f[1])} × ${pw(c.f[2])} = ${pw(c.n)}`]; },
        labels: ['mass', 'length', 'time', 'total'].map((s, i) => C.label(() => s + ' × ' + pw([...o.f, o.n][i]), () => [X[i], Math.max(tops[i], Y), .3], i === 3 ? 'amber' : undefined, i === 3 ? 3 : 2, 10)) };
    }
  };
  C.activity(change); const is = (q, m, l, t) => P => P.q === q && P.M === m && P.L === l && P.T === t;
  C.missions(change, [
    ['Change 1 joule into ergs (CGS).', is(1, 0, 0, 0), { q: 1, M: 0, L: 0, T: 0 }],
    ['Change 1 kg m⁻³ into g cm⁻³.', P => P.q === 4 && P.M === 0 && P.L === 0, { q: 4, M: 0, L: 0, T: 0 }],
    ['Show that 1 Pa is 10 dyne cm⁻².', is(2, 0, 0, 0), { q: 2, M: 0, L: 0, T: 0 }],
    ['Express 1 watt with kg, m and min.', is(3, 1, 1, 1), { q: 3, M: 1, L: 1, T: 1 }],
    ['Find the units in which 1 N has the value 3.6.', is(0, 1, 2, 1), { q: 0, M: 1, L: 2, T: 1 }]
  ], { defs: { q: 0, M: 1, L: 1, T: 0 } });
})();
