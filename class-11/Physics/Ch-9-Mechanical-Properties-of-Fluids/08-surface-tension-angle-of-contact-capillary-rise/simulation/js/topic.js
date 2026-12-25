/* Unit 8: Surface tension, angle of contact, capillary rise */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, G = 9.8, D = Math.PI / 180, near = (a, b, e = 1e-6) => Math.abs(a - b) < e;
  C.activity({
    nav: 'Film on a frame', title: 'A skin that pulls', env: 'studio', cam: { w: 6.6, h: 4.8, target: [.5, 2, 0], dir: [.1, .08, 1] },
    explain: 'A film of soap water fills a wire frame. The lower wire can slide. The film pulls it up, because a liquid tries to make its surface as small as possible. Hang a tiny load on the wire. When does it stay in balance?',
    params: [choice('S', 'Surface tension', [[20, '0.020 N/m'], [25, '0.025 N/m'], [30, '0.030 N/m']], 25), range('l', 'Length of the wire', 10, 30, 5, 30, 'cm'), range('W', 'Load with the wire', 2, 20, 1, 15, 'mN')],
    reads: { f: 'Film pulls with 2Sl', w: 'Load', n: 'Net force', e: 'Energy for 1 cm more film' },
    steps: ['Set the textbook case: 30 cm and 15 mN.', 'Make the load a little smaller, then a little larger.', 'Why does the formula have a factor 2?'],
    remember: ['Surface tension S = force per length = energy per area.', 'A film has two surfaces, so F = 2Sl.', 'The force does not depend on how far the film is stretched, unlike a rubber band.', 'Work for more surface: W = S × ΔA.'],
    note: 'Film drawn thick. If the load is too heavy, the wire slides down and the film breaks.',
    auto: [[{ S: 25, l: 30, W: 15 }, 'Textbook case: balance at 15 mN.'], [{ S: 25, l: 30, W: 10 }, 'Lighter: the film pulls the wire up.'], [{ S: 25, l: 30, W: 18 }, 'Heavier: the film stretches and breaks.'], [{ S: 25, l: 20, W: 10 }, 'Shorter wire: less force, balance at 10 mN.']],
    make(root) {
      const k = 8, Y1 = 3.7, m = M.metal(0xc9d3de, .3), sd = [0, 1].map(() => C.stick(root, m, .035)), tp = C.stick(root, m, .035), sl = C.stick(root, M.paint(0xe0a92e), .045), fi = C.sheet(root, 4, 0xa5d8ff, .38), sh = C.sheet(root, 4, 0xffa5e0, .16), kg = C.kg(root, 0xd9483b), th = C.stick(root, M.dark(), .012), up = Array.from({ length: 5 }, () => C.vec3(root, 0x3ee08a, .04)), w = C.force(root, 0xffc22e, () => P0.W + ' mN', .05), bd = C.board(root, 1.7, 1, { legs: 1.3 }); add(root, K.rbox(3.2, .16, .5, .03), M.wood(), [0, 3.95, -.05]); for (const s of [-1, 1]) add(root, K.box(.12, 4, .12), M.wood(), [s * 1.65, 2, -.2]); bd.position.set(2.85, 2.1, 0); let P0 = { W: 0 }, S = {};
      return { dur: () => 3.4, draw(t, P) { P0 = P; const f = 2 * P.S * P.l / 100, n = f - P.W, L = P.l / 100 * k, bal = Math.abs(n) < 1e-9, y0 = 2.45, a = bal ? 0 : Math.sign(n) * (.25 + Math.abs(n) * .05); let y = y0 + a * Math.max(0, t - .5) ** 2; const br = n < -1e-9 && y < 1.45; y = K.clamp(y, 1.15, Y1 - .6); sd[0].to([-L / 2, Y1 + .2, 0], [-L / 2, 1, 0]); sd[1].to([L / 2, Y1 + .2, 0], [L / 2, 1, 0]); tp.to([-L / 2, Y1, 0], [L / 2, Y1, 0]); sl.to([-L / 2 - .12, y, .05], [L / 2 + .12, y, .05]); fi.visible = sh.visible = !br; fi.set([[-L / 2, y, .02], [L / 2, y, .02], [L / 2, Y1, .02], [-L / 2, Y1, .02]]); const v = (y + Y1) / 2; sh.set([[-L / 2, v + .2, .03], [L / 2, v - .1, .03], [L / 2, Math.min(Y1, v + .35), .03], [-L / 2, Math.min(Y1, v + .6), .03]]); kg.size(P.W / 14); kg.scale.setScalar(.7); th.to([0, y, .05], [0, y - .2, .05]); kg.position.set(0, y - .2, .05); up.forEach((q, i) => { const x = (i / 4 - .5) * L * .8; q.to([x, y + .05, .1], [x, y + .05 + P.S * .02, .1]); if (br) q.visible = false; }); w.put(.32, y - .15, .1, 0, -.1 - P.W * .035); S = { f, n, bal, br, y, L }; bd.set([[F(f, 1) + ' mN', .3, '#ffd24a'], ['pull of the film', .17, '#9db0ce']]); },
        read: (t, P) => [{ f: F(S.f, 1) + ' mN', w: P.W + ' mN', n: num(S.n, 1) + ' mN', e: F(S.f * .01 * 1e3, 0) + ' µJ' }, S.bal ? 'rest' : 'motion', S.br ? 'The film breaks' : S.bal ? 'In balance' : S.n > 0 ? 'The film pulls the wire up' : 'The load wins', `2Sl = 2 × ${F(P.S / 1e3, 3)} N/m × ${F(P.l / 100, 2)} m = ${F(S.f, 1)} mN.`],
        labels: [w.lab('amber', 3, 4), C.label(() => S.br ? '' : 'film', () => [-S.L / 4, (S.y + Y1) / 2 + .1, .05], 'cyan', 2, 0)] };
    }
  });

  C.activity({
    nav: 'Shape of a drop', title: 'Flat puddle or round pearl', env: 'lab', cam: { w: 6.2, h: 4, target: [.1, 1.75, 0], dir: [.06, .1, 1] },
    explain: 'Put equal drops on different surfaces. On clean glass water spreads out. On wax it stands up. On a lotus leaf it is almost a ball. The angle inside the liquid at the edge tells you why: the angle of contact.',
    params: [range('q', 'Angle of contact', 10, 170, 10, 60, '°')],
    reads: { w: 'The liquid', c: 'cos θ', b: 'Width on the surface', h: 'Height of the drop' },
    steps: ['Go from 10° to 170° and watch height and width.', 'At which angle does wetting end?', 'What do soap and detergents do to the angle?'],
    remember: ['The angle is measured inside the liquid, from the surface to the tangent.', 'Small angle: the liquid wets the surface (water on glass).', 'Large angle: it does not wet (water on wax, mercury on glass).', 'Balance at the edge: S(la) cos θ + S(sl) = S(sa).'],
    note: 'Drop of 10 mm³, enlarged; flattening by gravity is left out. Typical angles: clean glass near 0°, wax about 107°, mercury on glass about 140°, lotus above 150°.',
    auto: [[{ q: 20 }, 'Like water on nearly clean glass.'], [{ q: 110 }, 'Like water on wax.'], [{ q: 140 }, 'Like mercury on glass.'], [{ q: 160 }, 'Like water on a lotus leaf.']],
    make(root) {
      const k = .42, Y = 1.15, n = 40, dp = C.spin(root, new T.MeshStandardMaterial({ color: 0x3f9fe8, transparent: true, opacity: .72, roughness: .05, side: T.DoubleSide }), n, 56), pl = add(root, K.rbox(6, .16, 2.6, .03), M.satin(0xdfe6ee), [0, Y - .08, 0]), tg = C.stick(root, 0xffd24a, .02), bs = C.stick(root, 0xffd24a, .02), ac = C.dots(root, 40, 0xffd24a, .02), ch = C.barsS('Size of the drop (mm)', 2); C.bench(root, 6.6, Y - .16, 3); let S = {};
      return { chart: ch, dur: () => 2.6, draw(t, P) { const u = K.smooth(t / 2), q = (90 + (P.q - 90) * u) * D, c = Math.cos(q), R = Math.cbrt(30 / Math.PI / ((2 + c) * (1 - c) ** 2)), r = R * k; dp.set(Array.from({ length: n }, (_, i) => { const a = i / (n - 1) * q; return [r * Math.sin(a), Y + .003 + r * (Math.cos(a) - c)]; })); const e = r * Math.sin(q), L = 1.1; tg.to([e, Y + .01, .03], [e - L * Math.cos(q), Y + .01 + L * Math.sin(q), .03]); bs.to([e, Y + .015, .03], [e - .75, Y + .015, .03]); ac.set(40, i => { const a = i / 39 * q; return [e - .42 * Math.cos(a), Y + .02 + .42 * Math.sin(a), .05]; }); S = { q, e, b: 2 * R * Math.sin(q), h: R * (1 - c), c }; ch.draw([['width', S.b, '#5ab0ff'], ['height', S.h, '#ffd24a']], 8); },
        read: (t, P) => [{ w: P.q < 90 ? 'wets the surface' : P.q > 90 ? 'does not wet it' : 'is just in between', c: num(S.c, 2), b: F(S.b, 1) + ' mm', h: F(S.h, 1) + ' mm' }, 'rest', P.q < 90 ? 'The liquid spreads' : P.q > 90 ? 'The liquid draws together' : 'Half a ball', P.q < 90 ? 'The molecules of the liquid are attracted strongly by the surface.' : P.q > 90 ? 'The molecules of the liquid attract each other more than the surface does.' : 'cos 90° = 0: such a liquid would neither rise nor sink in a tube.'],
        labels: [C.label(() => F(S.q / D, 0) + '°', () => [S.e - .62 * Math.cos(S.q / 2), Y + .05 + .62 * Math.sin(S.q / 2), .1], 'amber', 3, 0)] };
    }
  });

  const LQ = [['Water', .073, 0, 1000, 0x2f8fd8], ['Alcohol', .0227, 0, 789, 0xc9a6ff], ['Mercury', .465, 140, 13600, C.HG]], hc = (k, r) => 2 * LQ[k][1] * Math.cos(LQ[k][2] * D) / (LQ[k][3] * G * r / 1000) * 100, cap = {
    nav: 'Capillary rise', title: 'Liquids that climb', env: 'lab', cam: { w: 7.2, h: 5.6, target: [.4, 2.4, 0], dir: [.08, .1, 1] },
    explain: 'Dip a thin glass tube into water: the water climbs up inside, against gravity. The thinner the tube, the higher it climbs. The second tube is always twice as wide. Mercury does the opposite.',
    params: [choice('k', 'Liquid', LQ.map((l, i) => [i, l[0]]), 0), range('r', 'Radius of the left tube', .2, 1, .1, .5, 'mm', 1)],
    reads: { h: 'Height in the left tube', b: 'In the right tube', a: 'Angle of contact', p: 'Pressure jump at the surface' },
    steps: ['Set the textbook case: water, 0.5 mm.', 'Compare the two tubes. What is the rule?', 'Try mercury. Look at the shape of its surface.'],
    remember: ['h = 2S cos θ/(ρgr).', 'Half the radius: twice the height.', 'Angle below 90°: hollow surface, the liquid rises. Above 90°: bulging surface, it sinks.', 'Paper towels, wicks and bricks soak up liquids in this way.'],
    note: 'Heights are to scale, 1 cm on the ruler; tubes drawn about ten times too wide. The levels outside stay unchanged.',
    auto: [[{ k: 0, r: .5 }, 'Textbook case: 2.98 cm.'], [{ k: 0, r: .2 }, '0.2 mm: 7.4 cm.'], [{ k: 1, r: .2 }, 'Alcohol: 2.9 cm.'], [{ k: 2, r: .5 }, 'Mercury: 1.1 cm lower than outside.']],
    make(root) {
      const k = .3, Y = 1.65, X = [-.75, .75], n = 24, gm = C.TUBE(), tb = X.map(() => { const m = add(root, K.cyl(1, 1, 3.7, 40, true), gm); m.castShadow = false; return m; }), ps = LQ.map(l => C.pool(root, C.liq(l[4], l[0] === 'Mercury' ? .62 : .5))), cs = LQ.map(l => X.map(() => { const m = C.spin(root, C.liq(l[4], l[0] === 'Mercury' ? 1 : .85), n + 3, 36); m.castShadow = false; return m; })), sc = C.scale(root, true, [-2.3, Y, .3]), ch = C.graph('Height against radius'), bd = C.board(root, 1.7, 1, { legs: 1.3 }), ln = C.dots(root, 60, 0xffffff, .012); C.tank(root, 3.2, 1.75, 1.5, 0, .25); add(root, K.rbox(3.6, .25, 1.8, .03), M.satin(0x566274), [0, .125, 0]); bd.position.set(2.85, 2.3, 0); C.scaleUnit = 'cm'; sc.set(k, 8); C.scaleUnit = 'm'; let S = {};
      return { chart: ch, dur: () => 3, draw(t, P) { const u = 1 - Math.exp(-2.2 * t), e = t > 2.95 ? 1 : u, rr = [P.r, 2 * P.r], th = LQ[P.k][2]; ps.forEach((p, i) => { p.visible = false; if (i === P.k) p.put(-1.57, 1.57, .33, Y, 1.42); }); cs.forEach((a, i) => a.forEach(m => { m.visible = i === P.k; })); const ys = rr.map((r, j) => { const q = .06 + r * .115, h = hc(P.k, r) * e, y = Y + h * k; tb[j].scale.set(q + .02, 1, q + .02); tb[j].position.set(X[j], .55 + 1.85, 0); const c = (th < 90 ? 1 : -1) * q * (th < 90 ? .8 : .55); cs[P.k][j].set([[0, .5], [q, .5], ...Array.from({ length: n + 1 }, (_, i) => { const s = 1 - i / n; return [q * s, y + c * (s * s - .5)]; })]); cs[P.k][j].position.set(X[j], 0, 0); return y; }); ln.set(60, i => [-1.55 + i / 59 * 3.1, Y, .73]); S = { h: hc(P.k, P.r) * e, b: hc(P.k, 2 * P.r) * e, ys }; bd.set([[num(S.h, 2) + ' cm', .3, '#ffd24a'], ['left tube', .18, '#9db0ce']]); ch.draw({ x0: 0, x1: 2, y0: P.k === 2 ? -4 : 0, y1: P.k === 2 ? 4 : 8, nx: 4, ny: 4, xd: 1, xl: 'radius (mm)', yl: 'height (cm)', lines: LQ.map((l, i) => [r => hc(i, r), ['#5ab0ff', '#c9a6ff', '#dfe6ee'][i], l[0], i === P.k ? undefined : [6, 8], .19, 2]).filter((_, i) => i !== 2 || P.k === 2), dots: [[P.r, S.h, '#ffd24a'], [2 * P.r, S.b, '#ffd24a']] }); },
        read: (t, P) => [{ h: num(S.h, 2) + ' cm', b: num(S.b, 2) + ' cm', a: LQ[P.k][2] + '°', p: F(Math.abs(hc(P.k, P.r)) / 100 * LQ[P.k][3] * G, 0) + ' Pa' }, 'rest', P.k === 2 ? `Mercury stands ${F(Math.abs(hc(P.k, P.r)), 2)} cm lower` : `${LQ[P.k][0]} climbs ${F(hc(P.k, P.r), 2)} cm`, `2 × ${LQ[P.k][1]} × ${num(Math.cos(LQ[P.k][2] * D), 2)} ÷ (${LQ[P.k][3]} × 9.8 × ${F(P.r / 1000, 4)}) = ${num(hc(P.k, P.r) / 100, 4)} m.`],
        labels: [C.label(() => num(S.h, 1) + ' cm', () => [X[0] + .25, S.ys[0], .1], 'amber', 3, 14), C.label(() => num(S.b, 1) + ' cm', () => [X[1] + .3, S.ys[1], .1], 'cyan', 3, 14)] };
    }
  };
  C.activity(cap);
  C.missions(cap, [
    ['Let water climb 2.98 cm.', P => P.k === 0 && near(P.r, .5), { k: 0, r: .5 }],
    ['Let water climb as high as possible.', P => P.k === 0 && near(P.r, .2), { k: 0, r: .2 }],
    ['Let water stand at 1.49 cm in the left tube.', P => P.k === 0 && near(P.r, 1), { k: 0, r: 1 }],
    ['Let alcohol climb more than 2.5 cm.', P => P.k === 1 && hc(1, P.r) > 2.5, { k: 1, r: .2 }],
    ['Push a liquid down by about 1.3 cm in the left tube.', P => P.k === 2 && near(P.r, .4), { k: 2, r: .4 }]
  ], { defs: { k: 0, r: .7 } });
})();
