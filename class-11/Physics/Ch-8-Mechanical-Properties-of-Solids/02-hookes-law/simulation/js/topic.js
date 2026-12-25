/* Unit 2: Hooke's law */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, AR = Math.PI * .36, G = 9.8, W = C.MAT;
  const ext = P => P.m * G * P.L * 1e3 / (AR * W[P.k][1] * 1e3), near = (a, b, e = 1e-6) => Math.abs(a - b) < e, wire = {
    nav: 'Load a wire', title: 'Twice the load, twice the stretch', env: 'lab', cam: { w: 8, h: 5.4, target: [.6, 2.35, 0], dir: [.08, .08, 1] },
    explain: 'A thin wire hangs from the ceiling. Every kilogram stretches it by the same small amount. This is Hooke\'s law. How large the step is depends on the metal and on the length of the wire.',
    params: [choice('k', 'Metal', W.map((w, i) => [i, w[0]]), 0), range('m', 'Load', 1, 10, 1, 5, 'kg'), range('L', 'Length of the wire', 1, 3, 1, 2, 'm')],
    reads: { d: 'Stretch ΔL', f: 'Force', s: 'Stress', e: 'Strain' },
    steps: ['Add 1 kg at a time. Is each step equal?', 'Change the metal and keep the load.', 'Double the length. Does the stress change?'],
    remember: ['Hooke\'s law: for small deformations stress is proportional to strain.', 'Stress = Y × strain. Y is a constant of the material.', 'For a wire: F = (YA/L) ΔL, a straight line through zero.', 'The law holds only up to the proportional limit.'],
    note: 'Wire 1.2 mm thick, drawn thicker. The stretch is drawn about 200 times too large. All loads stay in the elastic range.',
    auto: [[{ k: 0, m: 5, L: 2 }, 'Steel, 5 kg.'], [{ k: 0, m: 10, L: 2 }, '10 kg: twice the stretch.'], [{ k: 2, m: 10, L: 2 }, 'Aluminium: almost three times as much.'], [{ k: 0, m: 10, L: 1 }, 'Half the length: half the stretch.']],
    make(root) {
      const Y0 = 4.35, wr = W.map(w => C.bar(root, M.satin(w[4]), true)), kg = C.kg(root, 0xd9483b), bd = C.board(root, 1.9, 1, { legs: 1.3 }), graph = C.graph('Load against stretch'), z0 = add(root, K.box(.8, .015, .02), new T.MeshBasicMaterial({ color: 0xffd24a })), z1 = add(root, K.box(.8, .015, .02), new T.MeshBasicMaterial({ color: 0xff7d6e })); add(root, K.rbox(2.4, .2, .9, .03), M.wood(), [0, Y0 + .1, 0]); bd.position.set(2.8, 2.3, 0); let S = {};
      return { chart: graph, dur: P => .5 + P.m * .3, draw(t, P) { const n = Math.min(P.m, t / .3), d = ext(P) * n / P.m, y = Y0 - P.L * .72 - d * .2, y1 = Y0 - P.L * .72; wr.forEach((w, i) => { w.visible = i === P.k; }); wr[P.k].shape(Y0 - y, () => .022); wr[P.k].position.y = (Y0 + y) / 2; kg.size(Math.max(1, Math.floor(n + 1e-6))); kg.position.set(0, y - .06, 0); z0.position.set(.5, y1, .1); z1.position.set(.5, y, .1); S = { d, n, y1, y }; bd.set([[F(d, 2) + ' mm', .34, '#ffd24a'], [F(n * G, 0) + ' N', .2, '#9db0ce']]); const k = P.m * G / ext(P); graph.draw({ x0: 0, x1: 4, y0: 0, y1: 100, nx: 4, ny: 4, xl: 'stretch (mm)', yl: 'load (N)', lines: W.map((w, i) => [x => x * AR * w[1] / P.L, ['#9fc4e8', '#ff9f5e', '#ffffff'][i], w[0], i === P.k ? undefined : [6, 8], 0, Math.min(4, 98 * P.L / AR / w[1])]), dots: [[d, n * G, '#ffd24a']] }); },
        read: (t, P) => [{ d: F(S.d, 3) + ' mm', f: F(S.n * G, 1) + ' N', s: F(S.n * G / AR, 1) + ' MPa', e: F(S.d / P.L / 10, 4) + '%' }, 'rest', `${W[P.k][0]}: ${F(ext(P) / P.m, 3)} mm for each kilogram`, `ΔL = FL/(AY) = ${F(P.m * G, 0)} N × ${P.L} m ÷ (1.13 mm² × ${W[P.k][1]} GPa) = ${F(ext(P), 2)} mm.`],
        labels: [C.label(() => S.d > .5 ? 'stretch' : '', () => [.95, (S.y + S.y1) / 2, .1], 'amber', 3, 0), C.label('without load', () => [.95, S.y1, .1], undefined, 1, 26)] };
    }
  };
  C.activity(wire);

  C.activity({
    nav: 'Join springs', title: 'End to end or side by side', env: 'studio', cam: { w: 7.4, h: 5, target: [.4, 2.2, 0], dir: [.06, .08, 1] },
    explain: 'A spring follows Hooke\'s law with F = kx. Join two equal springs end to end or side by side. A wire behaves in the same way: a longer wire is softer, a thicker one is stiffer.',
    params: [choice('c', 'Springs', [[0, 'One'], [1, 'End to end'], [2, 'Side by side']], 1), range('k', 'Spring constant of each', 100, 300, 50, 200, 'N/m'), range('F', 'Load', 5, 30, 5, 20, 'N')],
    reads: { x: 'Stretch in all', e: 'Constant of the pair', o: 'Force in each spring', w: 'Stored energy' },
    steps: ['Load one spring, then two end to end.', 'Put the two side by side.', 'Which pair stands for a wire of double length?'],
    remember: ['F = kx: force and stretch are proportional.', 'End to end: each carries the full load, k(pair) = k/2.', 'Side by side: each carries half, k(pair) = 2k.', 'A wire is a spring with k = YA/L.'],
    note: 'Light springs. The stretch is drawn to the same scale as the springs.',
    auto: [[{ c: 0, k: 200, F: 20 }, 'One spring: 10 cm.'], [{ c: 1, k: 200, F: 20 }, 'End to end: 20 cm.'], [{ c: 2, k: 200, F: 20 }, 'Side by side: 5 cm.']],
    make(root) {
      const Y0 = 4.1, co = [0, 1].map(i => C.coil(root, i ? 0x5ab0ff : 0xffc22e, .15, 14)), kg = C.kg(root, 0xd9483b), bar = add(root, K.rbox(1, .07, .12, .02), M.dark()), f = C.force(root, 0x3ee08a, () => P0.F + ' N', .05), graph = C.graph('Load against stretch'), st = C.stick(root, M.dark(), .015); add(root, K.rbox(2.4, .2, .9, .03), M.wood(), [0, Y0 + .1, 0]); let S = {}, P0 = { F: 0 };
      return { chart: graph, dur: () => 3.4, draw(t, P) { P0 = P; const ke = [P.k, P.k / 2, P.k * 2][P.c], X = P.F / ke, u = 1 - Math.exp(-1.6 * t) * Math.cos(7 * t), x = X * (t > 3.2 ? 1 : u), k = 3, L0 = .8; let y; if (P.c === 1) { const a = L0 + x / 2 * k; co[0].to([0, Y0, 0], [0, Y0 - a, 0]); co[1].to([0, Y0 - a, 0], [0, Y0 - 2 * a, 0]); y = Y0 - 2 * a; } else if (P.c === 2) { y = Y0 - L0 - x * k; co.forEach((c, i) => { const q = i ? .36 : -.36; c.to([q, Y0, 0], [q, y, 0]); }); } else { y = Y0 - L0 - x * k; co[0].to([0, Y0, 0], [0, y, 0]); } co[1].visible = P.c > 0; bar.position.y = y; kg.size(P.F / 9.8 * 2); kg.position.set(0, y - .15, 0); st.to([0, y, 0], [0, y - .15, 0]); f.put(.6, y - .2, .2, 0, -P.F * .025); S = { ke, X, x }; graph.draw({ x0: 0, x1: 60, y0: 0, y1: 30, nx: 6, ny: 3, xl: 'stretch (cm)', yl: 'load (N)', lines: [[z => z / 100 * P.k, '#ffc22e', 'one', P.c ? [6, 8] : undefined, 0, Math.min(60, 3000 / P.k)], [z => z / 100 * P.k / 2, '#5ab0ff', 'end to end', P.c === 1 ? undefined : [6, 8], 0, Math.min(60, 6000 / P.k)], [z => z / 50 * P.k, '#3ee0c4', 'side by side', P.c === 2 ? undefined : [6, 8], 0, 1500 / P.k]], dots: [[X * 100, P.F, '#ffffff']] }); },
        read: (t, P) => [{ x: F(S.X * 100, 1) + ' cm', e: F(S.ke, 0) + ' N/m', o: F(P.c === 2 ? P.F / 2 : P.F, 1) + ' N', w: F(P.F * S.X / 2, 2) + ' J' }, 'rest', `Together ${F(S.ke, 0)} N/m`, `x = F/k = ${P.F} ÷ ${F(S.ke, 0)} = ${F(S.X, 3)} m.`],
        labels: [f.lab('cyan', 3, 6)] };
    }
  });

  const a = 6, fr = x => (Math.exp(-a * x) - Math.exp(-2 * a * x)) / a, XM = Math.LN2 / a;
  C.activity({
    nav: 'Look inside', title: 'Why solids obey Hooke\'s law', env: 'studio', cam: { w: 7.4, h: 4.6, target: [0, 1.9, 0], dir: [.1, .12, 1] },
    explain: 'In a solid the atoms sit at fixed distances, as if joined by springs. Pull them apart a little and they attract; press them and they repel. For small shifts the force is nearly a straight line. For large shifts it is not.',
    params: [range('x', 'Change of the distance', -6, 24, 1, 5, '%'), choice('s', 'Bonds', [[1, 'Soft'], [3, 'Stiff']], 1)],
    reads: { f: 'Force of a bond', h: 'Hooke\'s law would give', d: 'Difference', w: 'The force is' },
    steps: ['Stay between −2% and 2%. Compare the two values.', 'Pull on. When does the force stop growing?', 'What happens to the solid beyond that point?'],
    remember: ['Each atom sits where attraction and repulsion balance.', 'Near this place force ∝ shift: this is Hooke\'s law.', 'Let go after a small shift and the atoms return: elasticity.', 'Beyond the greatest force the bonds give way.'],
    note: 'Model of one crystal layer; forces in relative units, arrows follow their square root. Real metals fail much earlier because of flaws in the crystal.',
    auto: [[{ x: 2, s: 1 }, '2%: nearly a straight line.'], [{ x: 11, s: 1 }, '11%: the greatest force.'], [{ x: 20, s: 1 }, '20%: the bonds tear.'], [{ x: -5, s: 1 }, 'Pressed: strong repulsion.']],
    make(root) {
      const N = 6, R = 4, at = [], bo = [], mt = M.paint(0x2f7df0), g = .82; for (let i = 0; i < N; i++) for (let j = 0; j < R; j++) at.push([i, j, add(root, new T.SphereGeometry(.2, 28, 18), mt)]); for (let j = 0; j < R; j++) for (let i = 0; i < N - 1; i++) bo.push([i, j, C.stick(root, M.satin(0xe0a92e), .035)]); const vs = []; for (let i = 0; i < N; i++) for (let j = 0; j < R - 1; j++) vs.push([i, j, C.stick(root, M.satin(0x8a97a8), .02)]); const f1 = C.force(root, 0x3ee08a, () => S.x < 0 ? 'push' : 'pull', .06), f2 = C.force(root, 0x3ee08a, '', .06), graph = C.graph('Force between two atoms'); let S = {};
      return { chart: graph, dur: () => 3, draw(t, P) { const x = P.x / 100 * K.smooth(t / 2.2), br = x > XM + .02, extra = br ? (x - XM) * 5 : 0, px = i => (i - 2.5) * g * (br ? 1.02 : 1 + x) + (br ? (i > 2 ? 1 : -1) * extra : 0), py = j => .75 + j * .72 + (0), wob = (i, j) => .012 * Math.sin(t * 9 + i * 2.1 + j * 3.7); at.forEach(([i, j, m]) => m.position.set(px(i) + wob(i, j), py(j) + wob(j, i), 0)); bo.forEach(([i, j, s]) => { s.to([px(i), py(j), 0], [px(i + 1), py(j), 0]); if (br && i === 2) s.visible = false; }); vs.forEach(([i, j, s]) => s.to([px(i), py(j), 0], [px(i), py(j + 1), 0])); const f = br ? 0 : fr(x) * P.s; S = { x, f: fr(x) * P.s, h: x * P.s, br }; const L = br ? 0 : Math.sign(x) * Math.sqrt(Math.abs(fr(x)) * P.s) * 1.7, e = Math.max(...[px(N - 1)]) + .3; const y = py(1.5); if (Math.abs(L) > .1) { f1.put(L > 0 ? e : e - L, y, 0, L, 0); f2.put(L > 0 ? -e : -e + L, y, 0, -L, 0); } else { f1.off(); f2.off(); } graph.draw({ x0: -6, x1: 24, y0: -.12 * P.s, y1: .08 * P.s, nx: 5, ny: 5, yd: 2, xl: 'change of distance (%)', yl: 'force', lines: [[z => P.s * z / 100, '#ff9a8f', 'Hooke', [8, 8], -6, 8], [z => P.s * fr(z / 100), '#3ee0c4', 'real bond']], dots: [[x * 100, S.f, '#ffffff']] }); },
        read: (t, P) => [{ f: num(S.f * 100, 2), h: num(S.h * 100, 2), d: Math.abs(S.x) < 1e-6 ? '0%' : F(Math.abs(S.f / S.h - 1) * 100, 0) + '%', w: S.x > .001 ? 'attraction' : S.x < -.001 ? 'repulsion' : 'zero' }, S.br ? 'motion' : 'rest', S.br ? 'The bonds are torn' : Math.abs(S.x) <= .0201 ? 'Nearly proportional' : S.x > 0 ? 'Weaker than Hooke\'s law' : 'Stronger than Hooke\'s law', `The greatest force comes at a shift of ${F(XM * 100, 1)}%.`],
        labels: [f1.lab('cyan', 2, 10)] };
    }
  });
  C.missions(wire, [
    ['Make a 2 m copper wire stretch as much as a 2 m steel wire does under 10 kg.', P => P.k === 1 && P.L === 2 && P.m === 6, { k: 1, L: 2, m: 6 }],
    ['Get the same stretch with a 1 m aluminium wire.', P => P.k === 2 && P.L === 1 && P.m === 7, { k: 2, L: 1, m: 7 }],
    ['And again with a 3 m copper wire.', P => P.k === 1 && P.L === 3 && P.m === 4, { k: 1, L: 3, m: 4 }],
    ['Hang up 10 kg and get the smallest stretch.', P => P.k === 0 && P.L === 1 && P.m === 10, { k: 0, L: 1, m: 10 }],
    ['Make the greatest stretch of all.', P => P.k === 2 && P.L === 3 && P.m === 10, { k: 2, L: 3, m: 10 }]
  ], { defs: { k: 0, m: 3, L: 2 } });
})();
