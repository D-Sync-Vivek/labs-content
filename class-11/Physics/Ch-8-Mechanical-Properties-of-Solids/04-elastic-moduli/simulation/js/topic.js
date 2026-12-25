/* Unit 4: Elastic moduli */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, D = Math.PI / 180, AR = Math.PI * 2.25;
  const d1 = P => P.F * P.a / (AR * 110), d2 = P => P.F * P.b / (AR * 200), near = (a, b, e = 1e-6) => Math.abs(a - b) < e, two = {
    nav: 'Young\'s modulus', title: 'Two wires in one line', env: 'lab', cam: { w: 8.4, h: 5.8, target: [.8, 2.45, 0], dir: [.08, .08, 1] },
    explain: 'A copper wire and a steel wire are joined end to end and carry the same load. The stress is equal in both, but the strain is not. Copper has the smaller Young\'s modulus, so it gives way more.',
    params: [range('a', 'Length of the copper wire', 1, 2.4, .1, 2, 'm', 1), range('b', 'Length of the steel wire', 1, 2.4, .1, 2, 'm', 1), range('F', 'Load', 60, 300, 30, 150, 'N')],
    reads: { a: 'Stretch of copper', b: 'Stretch of steel', s: 'Together', t: 'Stress in both' },
    steps: ['Take equal lengths. By what factor does copper stretch more?', 'Choose lengths so that both stretch equally.', 'Set the textbook case: 2.2 m, 1.6 m and 180 N.'],
    remember: ['Young\'s modulus Y = stress/strain = FL/(A ΔL).', 'Steel 200 GPa, copper 110 to 120 GPa, aluminium 70 GPa.', 'Large Y: stiff, small change of length.', 'In physics steel is more elastic than rubber: it resists more strongly.'],
    note: 'Both wires are 3 mm thick; copper 110 GPa, steel 200 GPa. The stretch is drawn 300 times too large.',
    auto: [[{ a: 2.2, b: 1.6, F: 180 }, 'Textbook case: together about 0.7 mm.'], [{ a: 1.1, b: 2, F: 180 }, 'Lengths 1.1 m and 2.0 m: equal stretch.'], [{ a: 2, b: 2, F: 180 }, 'Equal lengths: copper stretches 1.8 times as much.']],
    make(root) {
      const Y0 = 4.75, k = .62, A = C.bar(root, M.satin(0xc77a45), true), B = C.bar(root, M.satin(0xb9c8d8), true), j = add(root, new T.SphereGeometry(.07, 20, 14), M.dark()), kg = C.kg(root, 0xd9483b), ch = C.barsS('Stretch (mm)', 2), bd = C.board(root, 1.9, 1, { legs: 1.4 }), old = [0, 1].map(i => add(root, K.box(.5, .015, .02), new T.MeshBasicMaterial({ color: i ? 0x9fc4e8 : 0xff9f5e }))); add(root, K.rbox(2.4, .2, .9, .03), M.wood(), [0, Y0 + .1, 0]); bd.position.set(3, 2.3, 0); let S = {};
      return { chart: ch, dur: () => 2.6, draw(t, P) { const u = K.smooth(t / 1.8), x = d1(P) * u, y = d2(P) * u, a = P.a * k + x * .3 * k, b = P.b * k + y * .3 * k, yj = Y0 - a, ye = yj - b; A.shape(a, () => .035); A.position.y = Y0 - a / 2; B.shape(b, () => .035); B.position.y = yj - b / 2; j.position.y = yj; kg.size(P.F / 9.8 / 3); kg.position.set(0, ye - .04, 0); old[0].position.set(.35, Y0 - P.a * k, .08); old[1].position.set(.35, Y0 - (P.a + P.b) * k, .08); S = { x, y, ya: Y0 - a / 2, yb: yj - b / 2 }; bd.set([[F(x + y, 2) + ' mm', .32, '#ffd24a'], ['together', .18, '#9db0ce']]); ch.draw([['copper', x, '#ff9f5e'], ['steel', y, '#9fc4e8'], ['together', x + y, '#ffd24a']], 1.5); },
        read: (t, P) => [{ a: F(S.x, 3) + ' mm', b: F(S.y, 3) + ' mm', s: F(S.x + S.y, 3) + ' mm', t: F(P.F / AR, 1) + ' MPa' }, 'rest', near(d1(P), d2(P), .002) ? 'Both stretch equally' : `Copper stretches ${F(d1(P) / d2(P), 2)} times as much as steel`, `ΔL = stress × L ÷ Y: ${F(P.F / AR, 1)} MPa × ${F(P.a, 1)} m ÷ 110 GPa = ${F(d1(P), 3)} mm for copper.`],
        labels: [C.label('copper', () => [.05, S.ya, .05], 'amber', 3, 0), C.label('steel', () => [.05, S.yb, .05], 'cyan', 3, 0)] };
    }
  };
  C.activity(two);

  const SL = [['Lead', 5.6, '#6f7884'], ['Aluminium', 25, '#8fa3b8'], ['Steel', 84, '#4f6f95']];
  C.activity({
    nav: 'Shear modulus', title: 'Push the top, hold the foot', env: 'workshop', cam: { w: 7.6, h: 4.6, target: [.2, 1.45, 0], dir: [.35, .22, 1] },
    explain: 'A square metal slab is riveted to the floor. A strong force pushes its upper narrow face sideways. The slab leans over by a tiny amount. The shear modulus G tells how strongly it resists.',
    params: [choice('k', 'Metal', SL.map((s, i) => [i, s[0]]), 0), range('F', 'Force along the upper face', 30, 150, 30, 90, 'kN'), range('h', 'Thickness of the slab', 5, 20, 5, 10, 'cm')],
    reads: { s: 'Shearing stress', x: 'Shift of the upper edge', q: 'Angle', g: 'Shear modulus G' },
    steps: ['Set the textbook case: lead, 90 kN, 10 cm.', 'Take steel instead. How much smaller is the shift?', 'Which area belongs in F/A here?'],
    remember: ['Shear modulus G = shearing stress/shearing strain = (F/A)/(Δx/L).', 'A is the face along which the force acts, not the large front.', 'For most metals G is about Y/3.', 'Only solids have a shear modulus: liquids flow.'],
    note: 'Slab 50 cm × 50 cm. The shift is drawn 200 times too large.',
    auto: [[{ k: 0, F: 90, h: 10 }, 'Textbook case: 0.16 mm.'], [{ k: 0, F: 90, h: 5 }, 'Half the thickness: twice the shift.'], [{ k: 2, F: 90, h: 10 }, 'Steel: 15 times less.']],
    make(root) {
      const q = 2, b = SL.map(s => C.block(root, s[2])), f = C.force(root, 0x3ee08a, () => P0.F + ' kN', .07), fl = C.force(root, 0xff7d6e, 'hold', .06), base = add(root, K.rbox(4, .2, 2, .03), M.dark(), [0, .3, 0]), gh = add(root, new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: .2 })), rv = [-1, 1].map(s => add(root, K.box(.12, .16, 1), M.metal(0xe0a92e, .4), [s * (q / 2 + .06), .48, 0])); let S = {}, P0 = { F: 0 };
      return { dur: () => 2.6, draw(t, P) { P0 = P; const u = K.smooth(t / 1.8), A = .5 * P.h / 100, s = P.F * 1e3 / A / 1e6, x = s / SL[P.k][1] / 1e3 * 500, d = x * u * .2 * 4, z = P.h * .04; b.forEach((o, i) => { o.visible = i === P.k; o.position.y = .4; o.put(q, q, z, d); }); gh.scale.set(q, q, z); gh.position.set(0, .4 + q / 2, 0); rv.forEach(r => { r.scale.z = z + .1; }); f.put(d - 1 - .15 - P.F * .009, .4 + q - .12, 0, P.F * .009, 0); fl.put(1.25 + P.F * .009, .52, z / 2 + .1, -P.F * .009, 0); S = { s, x: x * u, e: s / SL[P.k][1] / 1e3 * u, d }; },
        read: (t, P) => [{ s: F(S.s, 2) + ' MPa', x: F(S.x, 3) + ' mm', q: F(Math.atan(S.e) / D, 4) + '°', g: SL[P.k][1] + ' GPa' }, 'rest', `The upper edge moves ${F(S.x, 3)} mm`, `Δx = (F/A) L/G = ${F(S.s, 2)} MPa × 500 mm ÷ ${SL[P.k][1]} GPa = ${F(S.s / SL[P.k][1] / 1e3 * 500, 3)} mm.`],
        labels: [f.lab('cyan', 3, 12), fl.lab('amber', 1, 8)] };
    }
  });

  const BU = [['Water', 2.2, '#2f7fc4', 10], ['Glass', 37, '#5fb0a0', 100], ['Copper', 140, '#c77a45', 100], ['Steel', 160, '#7f93ab', 100]];
  C.activity({
    nav: 'Bulk modulus', title: 'At the bottom of the sea', env: 'lab', cam: { w: 7.4, h: 4.8, target: [.7, 1.95, 0], dir: [.22, .2, 1] },
    explain: 'In a pressure tank a cube feels the same pressure on every side, as deep in the ocean. It becomes smaller but keeps its shape. The bulk modulus B tells how hard it is to squeeze.',
    params: [choice('k', 'Cube of', BU.map((b, i) => [i, b[0]]), 0), range('p', 'Pressure', 10, 110, 10, 30, 'MPa')],
    reads: { d: 'Depth in the sea', v: 'Volume strain', b: 'Bulk modulus B', c: 'Compressibility 1/B' },
    steps: ['Set 30 MPa, the pressure at about 3000 m.', 'Compare water and steel.', 'Would air fit on this list?'],
    remember: ['B = −p/(ΔV/V). The minus sign: more pressure, less volume.', 'Compressibility k = 1/B.', 'Solids are hardest to squeeze, then liquids; gases are by far the easiest.', 'Textbook case: water 3000 m deep is squeezed by 1.36%.'],
    note: 'Depth taken as 100 m for each MPa. The shrinking is drawn 10 times too large for water, 100 times for the solids.',
    auto: [[{ k: 0, p: 30 }, 'Water, 3000 m deep: 1.36%.'], [{ k: 0, p: 110 }, 'Deepest sea, 11 km: 5% less volume.'], [{ k: 3, p: 110 }, 'Steel: only 0.07%.']],
    make(root) {
      const b = BU.map(x => C.block(root, x[2])), tk = add(root, K.cyl(1.35, 1.35, 2.7, 56, true), new T.MeshStandardMaterial({ color: 0x9fd0ff, transparent: true, opacity: .2, side: T.DoubleSide, depthWrite: false }), [0, 1.75, 0]), wa = add(root, K.cyl(1.32, 1.32, 2.6, 56), new T.MeshStandardMaterial({ color: 0x2f7fc4, transparent: true, opacity: .16, depthWrite: false }), [0, 1.72, 0]), bd = C.board(root, 1.8, 1, { legs: 1.3 }), ar = Array.from({ length: 5 }, () => C.vec3(root, 0x3ee08a, .04)), gh = add(root, new T.BoxGeometry(1.2, 1.2, 1.2), new T.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: .3 }), [0, 1.75, 0]), ch = C.barsS('Volume strain at this pressure (%)', 3); tk.castShadow = wa.castShadow = false; add(root, K.cyl(1.55, 1.6, .4, 56), M.satin(0x3d4b61), [0, .2, 0]); add(root, K.cyl(1.5, 1.5, .25, 56), M.satin(0x3d4b61), [0, 3.2, 0]); add(root, K.cyl(.12, .12, .5, 24), M.metal(), [0, 3.55, 0]); bd.position.set(2.75, 2.2, 0); let S = {};
      return { chart: ch, dur: () => 2.6, draw(t, P) { const u = K.smooth(t / 1.8), p = P.p * u, e = p / BU[P.k][1] / 1e3, w = 1.2 * Math.cbrt(Math.max(.1, 1 - e * BU[P.k][3])), L = p * .0045 + .001; b.forEach((o, i) => { o.visible = i === P.k; o.put(w, w, w); o.position.y = 1.75 - w / 2; }); [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1]].forEach((d, i) => ar[i].to(d.map((v, j) => v * (w / 2 + .05 + L) + (j === 1 ? 1.75 : 0)), d.map((v, j) => v * (w / 2 + .05) + (j === 1 ? 1.75 : 0)))); S = { p, e, x: w / 2 }; bd.set([[F(p, 0) + ' MPa', .32, '#ffd24a'], ['like ' + F(p * 100, 0) + ' m deep', .17, '#9db0ce']]); ch.draw(BU.map((x, i) => [x[0], P.p / x[1] / 10, i === P.k ? '#ffd24a' : '#40639a']), P.p / 22); },
        read: (t, P) => [{ d: 'about ' + F(P.p * 100, 0) + ' m', v: '−' + F(S.e * 100, 3) + '%', b: BU[P.k][1] + ' GPa', c: C.sci(1 / BU[P.k][1] / 1e9, 1) + ' per Pa' }, 'rest', `${BU[P.k][0]}: ${F(S.e * 100, 2)}% less volume`, `ΔV/V = p/B = ${P.p} MPa ÷ ${F(BU[P.k][1] * 1e3, 0)} MPa = ${F(P.p / BU[P.k][1] / 1e3, 5)}.`],
        labels: [C.label(() => BU[S.k || 0] ? 'pressure from all sides' : '', () => [S.x + .3, 1.75, 0], 'cyan', 2, 34)] };
    }
  });
  C.missions(two, [
    ['Set the textbook case: 2.2 m copper, 1.6 m steel, together about 0.7 mm.', P => near(P.a, 2.2) && near(P.b, 1.6) && P.F === 180, { a: 2.2, b: 1.6, F: 180 }],
    ['Make both wires stretch equally.', P => near(d1(P), d2(P), 1e-9), { a: 1.1, b: 2 }],
    ['Make copper stretch exactly twice as much as steel.', P => near(d1(P), 2 * d2(P), 1e-9), { a: 2.2, b: 2 }],
    ['Find the greatest stretch.', P => near(P.a, 2.4) && near(P.b, 2.4) && P.F === 300, { a: 2.4, b: 2.4, F: 300 }],
    ['Find the smallest stretch.', P => P.a === 1 && P.b === 1 && P.F === 60, { a: 1, b: 1, F: 60 }]
  ], { defs: { a: 1.5, b: 1.5, F: 120 } });
})();
