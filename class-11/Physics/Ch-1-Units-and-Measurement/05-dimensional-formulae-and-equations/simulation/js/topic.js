/* Unit 5: Dimensional formulae and dimensional equations */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, TAU } = C;
  const Q = [
    ['Gravitational constant G', 'G', 'F r² ÷ m²', 'MLLL', 'TTMM', [-1, 3, -2], 'N m² kg⁻²', 'F = G m₁m₂/r²'],
    ['Coefficient of viscosity η', 'η', 'F ÷ (area × velocity gradient)', 'MLT', 'TTLL', [1, -1, -1], 'Pa s', 'F = η A dv/dx'],
    ['Planck constant h', 'h', 'energy ÷ frequency', 'MLLT', 'TT', [1, 2, -1], 'J s', 'E = h ν'],
    ['Surface tension S', 'S', 'force ÷ length', 'ML', 'TTL', [1, 0, -2], 'N m⁻¹', 'S = F/l'],
    ['Young\'s modulus Y', 'Y', 'stress ÷ strain', 'ML', 'TTLL', [1, -1, -2], 'Pa', 'Y = (F/A)/(Δl/l)'],
    ['Specific heat capacity c', 'c', 'heat ÷ (mass × temperature rise)', 'MLL', 'TTMK', [0, 2, -2, -1], 'J kg⁻¹ K⁻¹', 'Q = m c ΔT']
  ].map(q => ({ name: q[0], s: q[1], eq: q[2], num: q[3], den: q[4], d: q[5], si: q[6], law: q[7] }));
  const derive = {
    nav: 'Derive', title: 'Derive a dimensional formula', env: 'studio', cam: { w: 7.6, h: 4.7, target: [0, 1.95, 0], dir: [0, .2, 1] },
    explain: 'Start from an equation that contains the quantity, write every part in M, L and T, then cancel equal blocks.',
    params: [choice('q', 'Quantity', Q.map((q, i) => [i, q.name.replace(/ \S+$/, '')]))],
    reads: { l: 'Start from', e: 'Rearranged', f: 'Dimensional formula', s: 'SI unit' },
    steps: ['Rearrange the equation for the quantity you want.', 'Replace each symbol by its dimensions.', 'Cancel, then read off the powers.'],
    remember: ['Dimensional formula: which base quantities a quantity contains, and to what power.', 'Dimensional equation: the quantity set equal to its formula, [G] = [M⁻¹ L³ T⁻²].', 'Strain, angle and pure numbers have no dimensions, so they vanish from the working.', 'The SI unit follows directly from the formula.'],
    note: 'Purple K = temperature (kelvin). Force [M L T⁻²] is already written out.',
    auto: [[{ q: 0 }, 'G: one mass cancels.'], [{ q: 1 }, 'Viscosity.'], [{ q: 2 }, 'Planck constant.'], [{ q: 5 }, 'Specific heat: mass cancels fully.']],
    make(root) {
      C.bins(root); const f = C.fraction(root, 1.8), board = C.board(root, 5.8, 1.1, { legs: 2.5 }); board.position.set(0, 3.55, -1);
      return { dur: P => f.dur(Q[P.q]), draw(t, P) { const q = Q[P.q], p = f(q, t), end = t > f.dur(q) - .8; board.set([[q.law + '   →   ' + q.s + ' = ' + q.eq, .28, '#ffd57a'], [t < p.t1 - .7 ? 'write in M, L, T…' : end ? '[' + q.s + '] = ' + C.dim(q.d) : 'cancel equal blocks…', .38, '#7ff0c8']]); },
        read: (t, P, done) => { const q = Q[P.q]; return [{ l: q.law, e: q.s + ' = ' + q.eq, f: done ? C.dim(q.d) : '…', s: done ? q.si : '…' }, done ? 'rest' : 'info', done ? '[' + q.s + '] = ' + C.dim(q.d) : t < f.plan(q).t1 ? 'Writing the dimensions' : 'Cancelling', P.q === 4 ? 'Strain is length ÷ length, so it adds nothing. Young\'s modulus has the dimensions of stress.' : 'Blocks left above the bar give positive powers, blocks below give negative powers.']; }, labels: [] };
    }
  };
  C.activity(derive);

  C.activity({
    nav: 'Term by term', title: 'Every term must match', env: 'park', cam: { w: 10, h: 4.6, target: [0, 1.75, 0], dir: [.04, .27, 1] },
    explain: 'In s = ut + ½at² each term must be a length. Only then can the two pieces be added to give the distance.',
    params: [range('u', 'Initial velocity u', 0, 10, 1, 4, 'm/s', 0), range('a', 'Acceleration a', 0, 4, .5, 2, 'm/s²'), range('T', 'Time t', 1, 5, .5, 4, 's')],
    reads: { a: '[u t]', b: '[½ a t²]', s: 's = ut + ½at²', v: 'v = u + at' },
    steps: ['Run the car. Watch the blue and gold lengths add up.', 'Set a = 0. Which term is left?', 'Set u = 0. Double the time: how does s change?'],
    remember: ['Principle of homogeneity: all terms of a correct equation have the same dimensions.', 'Only like quantities can be added, subtracted or equated.', 'Pure numbers such as ½ have no dimensions, so this method cannot check them.'],
    note: 'The ruler rescales so the whole trip fits.',
    auto: [[{ u: 4, a: 2, T: 4 }, 'Both terms are lengths, so they add.'], [{ u: 8, a: 0, T: 4 }, 'No acceleration: only ut.'], [{ u: 0, a: 3, T: 4 }, 'From rest: only ½at².']],
    make(root) {
      add(root, K.box(13, .06, 2), M.asphalt(), [0, .03, 0]); for (let i = -6; i <= 6; i++) add(root, K.box(.5, .01, .06), M.satin(0xf4f1ea), [i, .065, 0]);
      const car = C.group(root), body = M.paint(0xd9483b); add(car, K.rbox(1.5, .32, .8, .1), body, [0, .36, 0]); add(car, K.rbox(.8, .3, .7, .1), M.glass(0x24405c, .92), [-.08, .64, 0]); add(car, K.rbox(.7, .05, .66, .02), body, [-.08, .8, 0]); const wheels = [[-.46, .42], [.46, .42], [-.46, -.42], [.46, -.42]].map(([x, z]) => { const g = C.group(car); g.position.set(x, .18, z); add(g, K.cyl(.18, .18, .12, 28), M.rubber(), null, [Math.PI / 2, 0, 0]); add(g, K.cyl(.1, .1, .13, 5), M.metal(), null, [Math.PI / 2, 0, 0]); return g; }); for (const z of [-.25, .25]) add(car, new T.SphereGeometry(.06, 12, 8), M.glow(0xfff0c0, 1.4), [.75, .38, z]);
      const mk = c => add(root, K.rbox(1, .2, .2, .03), M.paint(c)), b1 = mk(0x2f7df0), b2 = mk(0xe0a92e), b3 = mk(0x3a8f5b), rule = C.group(root); let ticks = null, key = 0; const X0 = -4.4, W = 8.8, board = C.board(root, 6.4, 1.4, { legs: 2 }); board.position.set(0, 3.15, -1.7); board.set([['[s] = [L]', .3, '#8df0b8'], ['[u t] = [L T⁻¹][T] = [L]', .3, '#9cc8ff'], ['[½ a t²] = [L T⁻²][T²] = [L]', .3, '#ffd57a']]);
      const S = P => P.u * P.T + .5 * P.a * P.T ** 2, full = P => { const s = Math.max(1, S(P)); return [2, 5, 10, 20, 50, 100].find(q => q >= s - 1e-9); }, graph = C.graph('Distance against time'); let xs = [0, 0], P0 = { u: 4, a: 2, T: 4 };
      return { chart: graph, dur: P => P.T + .5,
        draw(t, P) { P0 = P; const f = full(P), q = Math.min(t, P.T), k = W / f, s1 = P.u * q, s2 = .5 * P.a * q * q, s = s1 + s2; if (key !== f) { key = f; if (ticks) { rule.remove(ticks); ticks.geometry.dispose(); ticks.material.map.dispose(); ticks.material.dispose(); } ticks = C.rule(rule, W, .44, 20, 4, i => F(i / 20 * f, f < 10 ? 1 : 0), { fs: .46 }); ticks.rotation.x = -1.25; ticks.position.set(0, .1, 1.8); }
          car.position.set(X0 + s * k - .75, .06, -.1); wheels.forEach(w => { w.rotation.z = -s * k / .18; }); const bar = (m, a, b, y) => { m.visible = b - a > .005; m.scale.x = Math.max(.001, (b - a) * k); m.position.set(X0 + (a + b) / 2 * k, y, 1.3); }; bar(b1, 0, s1, .34); bar(b2, s1, s, .34); bar(b3, 0, s, .13); xs = [s1 * k, s * k];
          const y1 = Math.max(4, f); graph.draw({ x0: 0, x1: P.T, y0: 0, y1, xd: 1, yd: y1 < 10 ? 1 : 0, xl: 'time (s)', yl: 'distance (m)', lines: [[x => P.u * x + .5 * P.a * x * x, '#5fe0a0', 's'], [x => P.u * x, '#5aa8ff', 'ut'], [x => .5 * P.a * x * x, '#ffc857', '½at²']], dots: [[q, s, '#ffffff']] }); },
        read: (t, P, done) => { const q = Math.min(t, P.T), s1 = P.u * q, s2 = .5 * P.a * q * q; return [{ a: '[L]: ' + F(s1, 1) + ' m', b: '[L]: ' + F(s2, 1) + ' m', s: F(s1 + s2, 1) + ' m', v: F(P.u + P.a * q, 1) + ' m/s' }, done ? 'rest' : 'info', `${F(s1, 1)} m + ${F(s2, 1)} m = ${F(s1 + s2, 1)} m`, 'Metres added to metres give metres. The equation is dimensionally consistent.']; },
        labels: [C.label(() => P0.u && xs[0] > .5 ? 'ut' : '', () => [X0 + xs[0] / 2, .42, 1.4], 'cyan', 2, 8), C.label(() => P0.a && xs[1] - xs[0] > .5 ? '½at²' : '', () => [X0 + (xs[0] + xs[1]) / 2, .42, 1.4], 'amber', 2, 8), C.label(() => xs[1] > .5 ? 's' : '', () => [X0 + xs[1] / 2, .1, 1.42], undefined, 1, 0)] };
    }
  });

  const A = .3, TT = 2, V = .8, FT = 3.281, S2 = Math.SQRT2;
  const W = [
    ['a sin(2πt/T)', (a, v, t) => a * Math.sin(TAU * t / TT), '[T] ÷ [T] = 1', '[L]', true], ['a sin(vt)', (a, v, t) => a * Math.sin(v * t), '[L T⁻¹][T] = [L]', '[L]', false],
    ['(a/T) sin(t/a)', (a, v, t) => a / TT * Math.sin(t / a), '[T] ÷ [L] = [L⁻¹ T]', '[L T⁻¹]', false], ['a√2 (sin 2πt/T + cos 2πt/T)', (a, v, t) => a * S2 * (Math.sin(TAU * t / TT) + Math.cos(TAU * t / TT)), '[T] ÷ [T] = 1', '[L]', true]];
  C.activity({
    nav: 'Inside a sine', title: 'Metres or feet: the motion must agree', env: 'lab', cam: { w: 5.8, h: 3.7, target: [0, 1.65, 0], dir: [.08, .12, 1] },
    explain: 'A swinging mass cannot care which units we use. Two people work out y from the same formula, one in metres and one in feet. A sound formula gives both the same motion.',
    params: [choice('f', 'Formula for y', W.map((w, i) => [i, 'y = ' + w[0]]))],
    reads: { g: 'Inside the sine', m: 'In front of the sine', a: 'Metre worker gets', b: 'Foot worker gets' },
    steps: ['Run the first formula. The two masses move together.', 'Try y = a sin(vt). What goes wrong?', 'Check the two wrong formulas on paper.'],
    remember: ['What goes inside sin, cos, tan, log or a power of e must have no dimensions.', 'The result of sin, log or eˣ has no dimensions either.', 'So the factor in front must carry the dimensions of y, here [L].'],
    note: 'a = 0.3 m, T = 2 s, v = 0.8 m/s. The foot worker\'s answer is changed back to metres.',
    auto: [[{ f: 0 }, 'Correct: both agree.'], [{ f: 1 }, 'vt is a length: the workers disagree.'], [{ f: 2 }, 'Wrong inside and in front.'], [{ f: 3 }, 'Correct form: both agree.']],
    make(root) {
      const X = [-1.05, 1.05], y0 = 1.35; add(root, K.rbox(3.9, .12, .3, .03), M.dark(), [0, 2.62, 0]); for (const x of [-1.85, 1.85]) add(root, K.box(.1, 2.6, .24), M.dark(), [x, 1.3, 0]); add(root, K.rbox(4.2, .1, .9, .03), C.surface('wood', [3, 1]), [0, .05, 0]);
      const line = add(root, K.box(3.4, .012, .012), new T.MeshBasicMaterial({ color: 0x9db0ce }), [0, y0, .16]); line.castShadow = false;
      const m = X.map((x, i) => { const pts = Array.from({ length: 121 }, (_, k) => new T.Vector3(Math.cos(k / 120 * TAU * 9) * .1, -k / 120, Math.sin(k / 120 * TAU * 9) * .1)), sp = add(root, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 220, .014, 6), M.metal(), [x, 2.56, 0]), b = add(root, K.rbox(.36, .3, .36, .04), M.paint([0x2f7df0, 0xe0a92e][i]), [x, y0, 0]); return { sp, b }; });
      const boards = X.map((x, i) => { const b = C.board(root, 1.7, .44); b.position.set(x, 2.98, 0); b.set([[['works in metres', 'works in feet'][i], .2, ['#9cc8ff', '#ffd57a'][i]]]); return b; }), graph = C.graph('Displacement found by the two workers'); let ys = [0, 0];
      const y = (P, t) => [W[P.f][1](A, V, t), W[P.f][1](A * FT, V * FT, t) / FT];
      return { chart: graph, dur: () => 8,
        draw(t, P) { ys = y(P, t); m.forEach((q, i) => { const Y = y0 + K.clamp(ys[i], -.65, .65); q.b.position.y = Y; q.sp.scale.y = 2.56 - Y - .15; }); graph.draw({ x0: 0, x1: 8, y0: -.8, y1: .8, yd: 1, xl: 'time (s)', yl: 'y (m)', lines: [[x => y(P, x)[0], '#5aa8ff', 'metres'], [x => y(P, x)[1], '#ffc857', 'feet', [12, 10]]], dots: [[t, ys[0], '#5aa8ff'], [t, ys[1], '#ffc857']] }); },
        read: (t, P) => { const w = W[P.f]; return [{ g: w[2], m: w[3], a: F(ys[0], 2) + ' m', b: F(ys[1], 2) + ' m' }, w[4] ? 'rest' : 'motion', w[4] ? 'Dimensionally correct' : 'Dimensionally wrong', w[4] ? 'The sine contains a pure number and a has the dimensions of y. Any units give the same motion.' : 'The value inside the sine changes when the unit of length changes, so the formula cannot be right.']; },
        labels: [0, 1].map(i => C.label(() => F(ys[i], 2) + ' m', () => [X[i] + .18, y0 + K.clamp(ys[i], -.65, .65), .2], ['cyan', 'amber'][i], 2, 0)) };
    }
  });
  C.missions(derive, [
    ['Which constant has dimensions [M⁻¹ L³ T⁻²]?', P => P.q === 0, { q: 0 }],
    ['Which quantity has the SI unit kg m⁻¹ s⁻¹?', P => P.q === 1, { q: 1 }],
    ['Which one has the same dimensions as pressure?', P => P.q === 4, { q: 4 }],
    ['Which one contains no mass at all?', P => P.q === 5, { q: 5 }],
    ['Which one has the same dimensions as angular momentum, m v r?', P => P.q === 2, { q: 2 }]
  ], { defs: { q: 3 } });
})();
