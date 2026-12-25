/* Unit 3: Stress-strain curve */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C;
  const sg = e => e <= 1 ? 100 * e : e <= 1.5 ? 100 + 40 * (e - 1) : e <= 10 ? 120 + 80 * (1 - (1 - (e - 1.5) / 8.5) ** 2) : 200 - 30 * ((e - 10) / 4) ** 2, set = e => e <= 1.5 ? 0 : e - sg(e) / 100, BR = 14, pull = {
    nav: 'Pull until it breaks', title: 'The life story of a metal bar', env: 'lab', cam: { w: 7.6, h: 5, target: [.5, 2.05, 0], dir: [.1, .1, 1] },
    explain: 'A machine slowly stretches a bar and records the stress. First the bar is elastic. Then it yields and keeps a permanent stretch. At last it forms a neck and breaks. Stop at any point, or let go and see what remains.',
    params: [range('e', 'Stretch the bar to a strain of', .5, 15, .5, 6, '%', 1), choice('r', 'Then', [[0, 'Hold'], [1, 'Let go']], 0)],
    reads: { s: 'Stress now', e: 'Strain now', p: 'Permanent strain', z: 'Part of the curve' },
    steps: ['Stretch to 1% and let go. Then try 5%.', 'Find the strain with the greatest stress.', 'Watch the bar after that point. Where does it break?'],
    remember: ['O to A: proportional, Hooke\'s law holds.', 'B: elastic limit or yield point. Up to here the bar returns.', 'Beyond B: plastic. Part of the strain stays for good.', 'D: ultimate strength. E: breaking point. D and E far apart: ductile. Close together: brittle.'],
    note: 'A made-up soft alloy whose elastic part is easy to see. In steel the elastic part ends already at about 0.1 to 0.2%.',
    auto: [[{ e: 1, r: 1 }, '1%, let go: it returns completely.'], [{ e: 6, r: 1 }, '6%, let go: over 4% stay.'], [{ e: 12, r: 0 }, '12%: a neck forms and the stress falls.'], [{ e: 15, r: 0 }, 'It breaks at 14%.']],
    make(root) {
      const m = C.machine(root, 0, 3.9), mt = M.satin(0xc9a26a), b = [0, 1].map(() => C.bar(root, mt)), graph = C.graph('Stress against strain'), mk = add(root, K.box(.5, .02, .02), M.paint(0xd9302b)), bd = C.board(root, 1.7, .95, { legs: 1.3 }), L0 = 2, y0 = .6; bd.position.set(2.55, 2.2, 0); mk.position.set(.75, y0 + L0, .3); let S = {};
      return { chart: graph, dur: P => 1 + Math.min(P.e, 14.5) * .32 + (P.r ? 1.6 : 0), draw(t, P) { const E = Math.min(P.e, BR), t1 = E * .32 + .2, x = Math.min(E, t / .32), bk = P.e >= BR && t >= t1, back = P.r && P.e < BR ? K.clamp((t - t1 - .3) / 1.2, 0, 1) : 0, top = Math.max(x, 0), pe = set(E); let e = top, s = sg(top); if (back) { if (E <= 1.5) { e = E * (1 - back); s = sg(e); } else { e = E - (E - pe) * back; s = sg(E) * (1 - back); } } if (bk) { s = 0; e = set(BR); } const mx = Math.max(top, 0), nk = K.clamp((mx - 10) / 4, 0, 1), L = L0 * (1 + e / 100), gap = bk ? .22 * K.smooth((t - t1) / .3) : 0, r0 = .16 * Math.sqrt(1 / (1 + Math.min(e, 10) / 100)), rf = u => r0 * (1 - .62 * nk * Math.exp(-(((u - .5) / .07) ** 2))); b[0].shape(L / 2, u => rf(u / 2)); b[1].shape(L / 2, u => rf(.5 + u / 2)); b[0].position.y = y0 + L / 4; b[1].position.y = y0 + 3 * L / 4 + gap; m.head(y0 + L + gap); S = { e, s, bk, nk, mx, back, y: y0 + L / 2 }; bd.set([[F(s, 0) + ' MPa', .3, '#ffd24a'], [F(e, 1) + '%', .2, '#9db0ce']]); const ln = [[sg, '#3ee0c4', 'curve', undefined, 0, BR]]; if (back && E > 1.5) ln.push([z => (z - pe) * 100, '#ffc22e', 'let go', undefined, e, E]); graph.draw({ x0: 0, x1: 16, y0: 0, y1: 240, nx: 4, ny: 4, xl: 'strain (%)', yl: 'stress (MPa)', lines: ln, dots: [[1, 100, '#5ab0ff'], [1.5, 120, '#5ab0ff'], [10, 200, '#5ab0ff'], [14, 170, '#ff7d6e'], [e, s, '#ffffff']] }); },
        read: (t, P) => [{ s: F(S.s, 0) + ' MPa', e: F(S.e, 1) + '%', p: F(S.bk ? set(BR) : set(S.mx), 1) + '%', z: S.bk ? 'E: broken' : S.mx <= 1 ? 'O–A: proportional' : S.mx <= 1.5 ? 'A–B: elastic' : S.mx < 10 ? 'B–D: plastic' : 'D–E: necking' }, S.bk ? 'motion' : 'rest', S.bk ? 'The bar is broken' : S.back >= 1 ? (P.e <= 1.5 ? 'Back to its old length' : `${F(set(P.e), 1)}% stay for good`) : S.nk > .05 ? 'A neck forms' : S.mx > 1.5 ? 'It flows' : 'Elastic', S.back ? 'Letting go follows a line parallel to O–A.' : `Points: A 100 MPa, B 120 MPa, D 200 MPa at 10%, E at 14%.`],
        labels: [C.label(() => S.bk ? 'broken' : S.nk > .1 ? 'neck' : '', () => [.15, S.y, .2], 'amber', 3, 14), C.label('old length', () => [1, y0 + L0, .3], undefined, 1, 0)] };
    }
  };
  C.activity(pull);

  const MA = [['Mild steel', 25, 400, 0xb9c8d8, e => e < .125 ? 2000 * e : e < 2 ? 250 : e < 18 ? 250 + 150 * (1 - (1 - (e - 2) / 16) ** 2) : 400 - 70 * ((e - 18) / 7) ** 2, 'ductile', 1.7], ['Glass', .077, 50, 0x9fd8e8, e => 650 * e, 'brittle', 1.7], ['Rubber', 600, 20, 0xd9483b, e => { const s = e / 600; return 20 * (.9 * s - 1.2 * s * s + 1.3 * s ** 3); }, 'an elastomer', .42]], area = (f, a, b, n = 400) => { let s = 0; for (let i = 0; i < n; i++) s += f(a + (b - a) * (i + .5) / n); return s * (b - a) / n / 100; };
  C.activity({
    nav: 'Three characters', title: 'Ductile, brittle, rubbery', env: 'studio', cam: { w: 7.6, h: 5, target: [.4, 2.05, 0], dir: [.1, .1, 1] },
    explain: 'Steel, glass and rubber are pulled until they break. Steel flows first and warns you. Glass snaps without any warning. Rubber stretches to several times its length. The scales of the three graphs are very different.',
    params: [choice('k', 'Material', MA.map((m, i) => [i, m[0]]), 0), range('u', 'Pull, as part of the breaking strain', 10, 100, 10, 100, '%')],
    reads: { e: 'Strain', s: 'Stress', w: 'Energy taken up per cm³', c: 'Character' },
    steps: ['Pull all three to 100%. Compare the strains.', 'Which one takes up most energy before it breaks?', 'Why do we build cars of steel and not of glass?'],
    remember: ['Ductile: large plastic part before breaking (steel, copper).', 'Brittle: breaks just after the elastic part (glass, cast iron).', 'Elastomers (rubber, the wall of the aorta): very large elastic strain, no straight line.', 'The area under the curve is the energy per volume.'],
    note: 'Rounded typical values. The rubber starts short so that it fits. Lengths of steel and rubber are true to the strain.',
    auto: [[{ k: 0, u: 100 }, 'Steel: 25% longer before it breaks.'], [{ k: 1, u: 100 }, 'Glass: breaks at less than 0.1%.'], [{ k: 2, u: 80 }, 'Rubber: almost six times its old length.']],
    make(root) {
      const m = C.machine(root, 0, 3.9), b = MA.map(q => [0, 1].map(() => C.bar(root, q[0] === 'Glass' ? new T.MeshStandardMaterial({ color: q[3], transparent: true, opacity: .6, roughness: .1 }) : M.satin(q[3])))), graph = C.graph('Stress against strain'), bd = C.board(root, 1.7, .95, { legs: 1.3 }), y0 = .6; bd.position.set(2.55, 2.2, 0); let S = {};
      return { chart: graph, dur: () => 4, draw(t, P) { const [n, EB, SM, , f, , L0] = MA[P.k], u = Math.min(P.u / 100, t / 3.2 * P.u / 100), bk = P.u === 100 && t > 3.3, e = u * EB, nk = P.k ? 0 : K.clamp((e - 18) / 7, 0, 1), L = L0 * (1 + (bk && P.k === 2 ? 0 : e) / 100), gap = bk ? (P.k === 2 ? 2 : .22) * K.smooth((t - 3.3) / .25) : 0, r0 = (P.k === 2 ? .26 : .15) / Math.sqrt(1 + (bk && P.k === 2 ? 0 : e) / 100), rf = q => r0 * (1 - .55 * nk * Math.exp(-(((q - .5) / .08) ** 2))); b.forEach((x, i) => x.forEach(q => { q.visible = i === P.k; })); b[P.k][0].shape(L / 2, q => rf(q / 2)); b[P.k][1].shape(L / 2, q => rf(.5 + q / 2)); b[P.k][0].position.y = y0 + L / 4; b[P.k][1].position.y = y0 + 3 * L / 4 + gap; m.head(y0 + L + gap); S = { e, s: bk ? 0 : f(e), w: area(f, 0, e), bk, y: y0 + L / 2 }; bd.set([[F(S.s, P.k === 2 ? 1 : 0) + ' MPa', .3, '#ffd24a'], [F(e, P.k === 1 ? 3 : P.k ? 0 : 1) + '%', .2, '#9db0ce']]); graph.draw({ x0: 0, x1: [30, .1, 600][P.k], y0: 0, y1: [500, 60, 24][P.k], nx: P.k === 1 ? 5 : 3, ny: P.k === 0 ? 5 : 4, xd: P.k === 1 ? 2 : 0, xl: 'strain (%)', yl: 'stress (MPa)', lines: [[f, '#3ee0c4', n, undefined, 0, EB]], areas: [[f, 0, e, 'rgba(255,210,74,.28)']], dots: [[e, f(e), '#ffffff']] }); },
        read: (t, P) => [{ e: F(S.e, P.k === 1 ? 3 : 1) + '%', s: F(S.s, 1) + ' MPa', w: F(S.w, P.k === 1 ? 3 : 1) + ' J', c: MA[P.k][5] }, S.bk ? 'motion' : 'rest', S.bk ? `${MA[P.k][0]} breaks` : `${MA[P.k][0]} holds`, `Breaking strain ${MA[P.k][1]}%, greatest stress ${MA[P.k][2]} MPa. 1 MJ/m³ = 1 J/cm³.`],
        labels: [C.label(() => S.bk ? 'broken' : '', () => [.15, S.y, .2], 'amber', 3, 14)] };
    }
  });

  const lo = MA[2][4], un = (P, e) => lo(e) * (1 - P.c + P.c * (e / P.m) ** 2);
  C.activity({
    nav: 'Rubber loop', title: 'Rubber gives back less than it takes', env: 'workshop', cam: { w: 7.6, h: 4.4, target: [.1, 1.7, 0], dir: [.08, .14, 1] },
    explain: 'Stretch a rubber band and let it go slowly. On the way back the stress is smaller. So the band gives back less energy than you put in. The rest warms the rubber. The loop in the graph shows this loss.',
    params: [range('m', 'Greatest strain', 100, 500, 100, 300, '%'), choice('c', 'Kind of rubber', [[.3, 'Bouncy'], [.8, 'Damping']], .8)],
    reads: { i: 'Energy put in per cm³', o: 'Given back', l: 'Loss in one round', t: 'Warmer after each round by' },
    steps: ['Follow the white point round the loop.', 'Compare the two kinds of rubber.', 'Which one would you use for a ball, which one under a machine?'],
    remember: ['Loading and unloading follow different curves: elastic hysteresis.', 'The area of the loop is the energy turned into heat.', 'Small loop: good for tyres and balls. Large loop: good for damping vibrations.', 'Rubber returns to its length but does not obey Hooke\'s law.'],
    note: 'Model curves. Three rounds are shown. Heating is calculated without any cooling, with 2.2 J/(cm³ °C).',
    auto: [[{ m: 300, c: .8 }, 'Damping rubber: a wide loop.'], [{ m: 300, c: .3 }, 'Bouncy rubber: a narrow loop.'], [{ m: 500, c: .8 }, 'Larger strain: much more heat.']],
    make(root) {
      const Y0 = 1.75, b = C.bar(root, M.satin(0xd9483b), true), X0 = -2.9, pin = add(root, K.rbox(.3, 1, .6, .04), M.dark(), [X0 - .15, Y0, 0]), h = add(root, K.rbox(.22, .6, .5, .04), M.paint(0x2f7df0)), f = C.force(root, 0x3ee08a, () => F(S.s, 1) + ' MPa', .05), graph = C.graph('Stress against strain'); b.rotation.z = Math.PI / 2; add(root, K.rbox(6.8, .16, 1.2, .03), M.wood(), [0, .95, 0]); add(root, K.rbox(6.4, .87, 1, .03), M.satin(0x566274), [0, .435, 0]); add(root, K.box(.3, .3, .5), M.dark(), [X0 - .15, 1.15, 0]); let S = {};
      return { chart: graph, dur: () => 9, draw(t, P) { const q = (t % 3) / 3, up = q < .5, u = t >= 9 ? 0 : (1 - Math.cos(q * 2 * Math.PI)) / 2, e = u * P.m, L = .85 * (1 + e / 100), s = up ? lo(e) : un(P, e); b.shape(L, () => .17 / Math.sqrt(1 + e / 100)); b.position.set(X0 + L / 2, Y0, 0); h.position.set(X0 + L + .11, Y0, 0); const I = area(lo, 0, P.m), O = area(z => un(P, z), 0, P.m); S = { s, e, I, O, up }; if (s > .15) f.put(X0 + L + .25, Y0, 0, .15 + s * .06, 0); else f.off(); graph.draw({ x0: 0, x1: 500, y0: 0, y1: 16, nx: 5, ny: 4, xl: 'strain (%)', yl: 'stress (MPa)', lines: [[lo, '#3ee0c4', 'stretching', undefined, 0, P.m], [z => un(P, z), '#ffc22e', 'letting go', undefined, 0, P.m]], areas: [[lo, 0, P.m, 'rgba(255,125,110,.25)']], dots: [[e, s, '#ffffff']] }); },
        read: (t, P) => [{ i: F(S.I, 2) + ' J', o: F(S.O, 2) + ' J', l: `${F(S.I - S.O, 2)} J (${F((1 - S.O / S.I) * 100, 0)}%)`, t: F((S.I - S.O) / 2.2, 2) + ' °C' }, 'info', S.up ? 'Stretching' : 'Letting go', `Loss = area between the curves = ${F(S.I, 2)} − ${F(S.O, 2)} = ${F(S.I - S.O, 2)} J for each cm³.`],
        labels: [f.lab('cyan', 3, 12)] };
    }
  });
  C.missions(pull, [
    ['Hold the bar at the end of the proportional part.', P => !P.r && P.e === 1, { e: 1, r: 0 }],
    ['Stretch as far as possible so that the bar still returns completely.', P => !!P.r && P.e === 1.5, { e: 1.5, r: 1 }],
    ['Hold the bar at its greatest stress.', P => !P.r && P.e === 10, { e: 10, r: 0 }],
    ['Let go and leave a permanent strain of about 5%.', P => !!P.r && Math.abs(set(P.e) - 5) < .2, { e: 7, r: 1 }],
    ['Break the bar.', P => P.e >= BR, { e: 14, r: 0 }]
  ], { defs: { e: 4, r: 0 } });
})();
