/* Unit 6: Thermodynamic state variables and equation of state */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, p = (V, T0) => C.R * T0 / V, near = (a, b, e = 1e-6) => Math.abs(a - b) < e, surf = {
    nav: 'The state surface', title: 'Every state is a point', env: 'studio', cam: { w: 6.6, h: 5, target: [.1, 1.85, 0], dir: [.55, .55, 1] },
    explain: 'Pressure, volume and temperature describe the state of a gas. The equation of state ties them together: choose two, and the third is fixed. All possible states form a curved surface. A gas can move on it but never leave it.',
    params: [range('V', 'Volume', 10, 50, 5, 25, 'L'), range('T', 'Temperature', 100, 600, 50, 300, 'K'), choice('h', 'Show the line of constant', [[0, 'temperature'], [1, 'volume'], [2, 'pressure']], 0)],
    reads: { p: 'Pressure', k: 'PV/T', u: 'Internal energy', l: 'Name of the line' },
    steps: ['Set 25 L and 300 K. Read the pressure.', 'Follow each of the three lines.', 'Find two states with the same pressure.'],
    remember: ['State variables: P, V, T, U and the mass. They do not depend on the past.', 'Heat and work are not state variables.', 'Equation of state of the ideal gas: PV = μRT.', 'Lines: isotherm (T), isochore (V), isobar (P).'],
    note: '1 mol of an ideal gas of single atoms. Pressures above 250 kPa are cut off at the top of the surface.',
    auto: [[{ V: 25, T: 300, h: 0 }, '25 L, 300 K: 100 kPa. Isotherm.'], [{ V: 25, T: 600, h: 1 }, 'Same volume, twice the temperature: isochore.'], [{ V: 50, T: 600, h: 2 }, '50 L and 600 K: again 100 kPa. Isobar.']],
    make(root) {
      const S0 = 2.8, H = 2.3, Y = .45, nx = 32, X = v => (v / 50 - .5) * S0, Z = t => -(t / 600 - .5) * S0, H1 = q => Y + Math.min(q, 250) / 250 * H, ge = new T.BufferGeometry(), v = [], c = [], ix = [], col = new T.Color(); for (let i = 0; i <= nx; i++) for (let j = 0; j <= nx; j++) { const V = 5 + 45 * i / nx, t = 100 + 500 * j / nx; v.push(X(V), H1(p(V, t)), Z(t)); C.heatc((t - 100) / 500, col); c.push(col.r, col.g, col.b); if (i < nx && j < nx) { const a = i * (nx + 1) + j; ix.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); } } ge.setAttribute('position', new T.Float32BufferAttribute(v, 3)); ge.setAttribute('color', new T.Float32BufferAttribute(c, 3)); ge.setIndex(ix); ge.computeVertexNormals(); add(root, ge, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .6, transparent: true, opacity: .82, envMapIntensity: .4 }));
      add(root, K.rbox(S0 + .3, .12, S0 + .3, .04), M.satin(0x24334f), [0, Y - .07, 0]); add(root, K.cyl(.25, .5, Y - .13, 32), M.satin(0x566274), [0, (Y - .13) / 2, 0]); const ax = [[[-S0 / 2, Y, S0 / 2], [S0 / 2 + .25, Y, S0 / 2]], [[-S0 / 2, Y, S0 / 2], [-S0 / 2, Y, -S0 / 2 - .25]], [[-S0 / 2, Y, S0 / 2], [-S0 / 2, Y + H + .2, S0 / 2]]].map(q => C.vec3(root, 0xeaf2ff, .03).to(...q)); for (let i = 1; i <= 5; i++) { C.stick(root, 0x5b6f92, .008).to([X(i * 10), Y + .005, S0 / 2], [X(i * 10), Y + .005, -S0 / 2]); C.stick(root, 0x5b6f92, .008).to([X(0), Y + .005, Z(i * 120)], [X(50), Y + .005, Z(i * 120)]); }
      const ln = C.dots(root, 140, 0xffffff, .03), pt = add(root, new T.SphereGeometry(.1, 28, 20), new T.MeshBasicMaterial({ color: 0xff2a5a })), dr = C.stick(root, 0xff2a5a, .014), ch = C.graph('View from the front: pressure against volume'); let S = {};
      return { chart: ch, dur: () => 5, draw(t, P) { const u = K.smooth(t / 3), V = K.lerp(25, P.V, u), T0 = K.lerp(300, P.T, u), q = p(V, T0), at = (a, b) => [X(a), H1(p(a, b)) + .02, Z(b)]; ln.set(140, i => { const w = i / 139; if (P.h === 0) return at(5 + 45 * w, T0); if (P.h === 1) return at(V, 100 + 500 * w); const a = Math.max(5, C.R * 100 / q), b = Math.min(50, C.R * 600 / q), W = a + (b - a) * w; return at(W, q * W / C.R); }); const e = at(V, T0); pt.position.set(...e); dr.to([e[0], Y, e[2]], e); S = { q, V, T0, e }; ch.draw({ x0: 0, x1: 50, y0: 0, y1: 500, nx: 5, ny: 5, xl: 'volume (L)', yl: 'pressure (kPa)', lines: [150, 300, 450, 600].map((a, i) => [x => x < 1 ? 1e4 : p(x, a), ['#2fa8c0', '#c8b83a', '#ff9a3a', '#ff5a4a'][i], a + ' K', [6, 8]]).concat([[x => x < 1 ? 1e4 : p(x, T0), '#ffffff', 'now']]), dots: [[V, q, '#ff5a8a']] }); },
        read: (t, P) => [{ p: F(S.q, 0) + ' kPa', k: F(S.q * S.V / S.T0, 2) + ' J/K', u: F(1.5 * C.R * S.T0 / 1e3, 2) + ' kJ', l: ['isotherm', 'isochore', 'isobar'][P.h] }, t < 3 ? 'motion' : 'rest', `P = ${F(p(P.V, P.T), 0)} kPa`, `8.314 × ${P.T} ÷ ${P.V} L = ${F(p(P.V, P.T), 0)} kPa.`],
        labels: [C.label('volume', () => [S0 / 2 + .2, Y, S0 / 2], undefined, 2, -12), C.label('temperature', () => [-S0 / 2, Y, -S0 / 2 - .2], undefined, 2, 8), C.label('pressure', () => [-S0 / 2, Y + H + .2, S0 / 2], undefined, 2, 12), C.label(() => F(S.q, 0) + ' kPa', () => S.e, 'amber', 3, 22)] };
    }
  };
  C.activity(surf);

  C.activity({
    nav: 'Cut it in pieces', title: 'Which quantities are shared?', env: 'lab', cam: { w: 7.4, h: 4.2, target: [0, 1.65, 0], dir: [.08, .16, 1] },
    explain: 'Slide thin walls into a box of gas. Look at one piece. Its volume, mass and energy are smaller. But its pressure, temperature and density are the same as before. The first kind is called extensive, the second intensive.',
    params: [range('n', 'Cut into equal pieces', 1, 5, 1, 2), range('T', 'Temperature of the gas', 200, 600, 50, 300, 'K')],
    reads: { v: 'Volume of one piece', u: 'Internal energy of it', p: 'Pressure in it', t: 'Temperature in it' },
    steps: ['Cut the box into 2, then into 5.', 'Which readings change?', 'Is density extensive or intensive?'],
    remember: ['Extensive: grows with the size of the system. V, M, U.', 'Intensive: the same in every part. P, T, density.', 'Extensive ÷ extensive = intensive, e.g. M/V.', 'In every equation both sides must be of the same kind: PΔV is extensive.'],
    note: 'Box of 100 L with 4 mol of helium. The walls are taken as infinitely thin.',
    auto: [[{ n: 1, T: 300 }, 'Whole box: 100 L.'], [{ n: 2, T: 300 }, 'Two pieces: half of V and U, same P and T.'], [{ n: 5, T: 300 }, 'Five pieces: one fifth.']],
    make(root) {
      C.bench(root, 6.8, .7, 1.8); const W = 6, g = Array.from({ length: 5 }, () => C.gas(root, 60, 0xffffff, .06)), w = Array.from({ length: 4 }, () => add(root, K.box(.05, 1.6, 1.3), M.satin(0xd9302b))), hi = add(root, K.box(1, 1, 1), new T.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: .3, depthWrite: false })), ch = C.barsS('One piece compared with the whole box (%)', 0); hi.castShadow = false; add(root, K.box(W + .05, 1.62, 1.36), C.TUBE(), [0, 1.53, 0]).castShadow = false; let S = {};
      return { chart: ch, dur: () => 6, draw(t, P) { const dn = K.smooth(t / 1.6), L = W / P.n; g.forEach((q, i) => { q.put(i < P.n ? 60 / P.n : 0, [-3 + i * L, -3 + (i + 1) * L, .74, 2.32, -.64, .64], t * Math.sqrt(P.T / 300) * .8); C.heatc((P.T - 200) / 400, q.material.color); }); w.forEach((m, i) => { m.visible = i < P.n - 1; m.position.set(-3 + (i + 1) * L, 1.53 + (1 - dn) * 1.8, 0); }); hi.visible = dn > .95; hi.scale.set(L - .04, 1.6, 1.34); hi.position.set(-3 + L / 2, 1.53, 0); S = { p: 4 * C.R * P.T / 100, x: -3 + L / 2 }; const s = 100 / P.n; ch.draw([['volume', s, '#5ab0ff'], ['mass', s, '#5ab0ff'], ['energy', s, '#5ab0ff'], ['pressure', 100, '#ffd24a'], ['temp.', 100, '#ffd24a'], ['density', 100, '#ffd24a']], 100); },
        read: (t, P) => [{ v: F(100 / P.n, 0) + ' L', u: F(6 * C.R * P.T / 1e3 / P.n, 2) + ' kJ', p: F(S.p, 0) + ' kPa', t: P.T + ' K' }, 'motion', P.n === 1 ? 'The whole box' : `One of ${P.n} pieces`, `V, M and U are divided by ${P.n}; P, T and density (${F(.16, 2)} kg/m³) stay the same.`],
        labels: [C.label('this piece', () => [S.x, 2.35, .68], 'amber', 3, 18)] };
    }
  });

  const a = .364, b = 4.27e-5, id = (v, t) => C.R * t / (v * 1e-3) / 1e6, wa = (v, t) => (C.R * t / (v * 1e-3 - b) - a / (v * 1e-3) ** 2) / 1e6;
  C.activity({
    nav: 'Real gas', title: 'When PV = RT fails', env: 'workshop', cam: { w: 6.8, h: 4.6, target: [.3, 1.85, 0], dir: [.1, .14, 1] },
    explain: 'Molecules have a size, and they attract each other. In a thin gas nobody notices. Press carbon dioxide into a small volume: now the attraction lowers the pressure. Press even more, and the size of the molecules raises it. The van der Waals equation includes both.',
    params: [range('v', 'Volume of 1 mol', .07, 1, .03, .25, 'L', 2), range('T', 'Temperature', 310, 610, 50, 310, 'K')],
    reads: { i: 'Ideal gas', w: 'Van der Waals', d: 'Difference', z: 'PV/RT (ideal: 1)' },
    steps: ['Start at 1 L. How good is the ideal gas?', 'Go down to 0.13 L.', 'Repeat at a high temperature.'],
    remember: ['(P + a/V²)(V − b) = RT for 1 mol.', 'a: attraction, lowers the pressure. b: own volume, raises it.', 'Real gases are nearly ideal at low pressure and high temperature.', 'Below its critical temperature (CO₂: 304 K) a gas can be made liquid by pressure alone.'],
    note: 'Carbon dioxide with a = 0.364 Pa m⁶/mol² and b = 42.7 cm³/mol. The model is only approximate at high pressure.',
    auto: [[{ v: 1, T: 310 }, '1 L: 10% below the ideal gas.'], [{ v: .25, T: 310 }, '0.25 L: 36% below.'], [{ v: .07, T: 610 }, '0.07 L, 610 K: far above the ideal gas.']],
    make(root) {
      const X = -.8, o = C.gcyl(root, X, .5, .85, 3, 60), RG = [6, 24, 120], ds = RG.map(m => [0, 1].map(i => { const d = C.dial(root, .55, m, m / 6, 'MPa'); d.position.set(1.7, i ? 1.35 : 2.75, 0); return d; })), ch = C.pv('Pressure against volume'); add(root, K.cyl(1, 1.1, .46, 44), M.satin(0x566274), [X, .23, 0]); add(root, K.cyl(.05, .05, 2.8, 12), M.metal(), [1.7, 1.4, -.15]); add(root, K.cyl(.42, .46, .08, 28), M.dark(), [1.7, .04, -.15]); let S = {};
      return { chart: ch, dur: () => 6, draw(t, P) { const v = K.lerp(1, P.v, K.smooth(t / 3.4)), i = id(v, P.T), w = wa(v, P.T); o.put({ h: .14 + v * 2.35, u: (P.T - 250) / 400, n: 50, s: t * Math.sqrt(P.T / 300) * .7 }); const top = Math.max(id(P.v, P.T), wa(P.v, P.T)), rg = top > 24 ? 2 : top > 6 ? 1 : 0, ym = RG[rg]; ds.forEach((q, j) => q.forEach((d, l) => { d.visible = j === rg; d.set(Math.min(ym, l ? w : i)); })); S = { v, i, w, y: o.top }; const cl = q => q.map(z => [z[0], Math.min(z[1], 400)]); ch.draw({ x1: 1, y1: ym, nx: 5, ny: 6, xd: 1, paths: [[cl(C.curve(x => id(x, P.T), .05, 1, 90)), '#5ab0ff', [6, 8], null, 'ideal'], [cl(C.curve(x => wa(x, P.T), .055, 1, 140)), '#ffd24a', null, null, 'van der Waals']], yl: 'pressure (MPa)', dots: [[v, Math.min(i, ym), '#5ab0ff'], [v, Math.min(w, ym), '#ffffff']] }); },
        read: (t, P) => { const z = wa(P.v, P.T) / id(P.v, P.T); return [{ i: F(S.i, 2) + ' MPa', w: F(S.w, 2) + ' MPa', d: num((S.w / S.i - 1) * 100, 0) + '%', z: F(S.w / S.i, 2) }, t < 3.4 ? 'motion' : 'rest', Math.abs(z - 1) < .05 ? 'Nearly ideal' : z < 1 ? 'Attraction wins: lower pressure' : 'Size wins: higher pressure', `At ${F(P.v, 2)} L: ideal ${F(id(P.v, P.T), 2)} MPa, real ${F(wa(P.v, P.T), 2)} MPa.`]; },
        labels: [C.label('ideal gas', () => [1.7, 3.3, .1], 'cyan', 2, 8), C.label('van der Waals', () => [1.7, 1.95, .1], 'amber', 2, 4), C.label(() => F(S.v, 2) + ' L', () => [X, .75, .9], undefined, 2, 0)] };
    }
  });
  C.missions(surf, [
    ['Set the state with 100 kPa at 300 K.', P => P.V === 25 && P.T === 300, { V: 25, T: 300 }],
    ['Find the same pressure at 600 K.', P => P.V === 50 && P.T === 600, { V: 50, T: 600 }],
    ['Show the isochore through 25 L and 450 K.', P => P.h === 1 && P.V === 25 && P.T === 450, { h: 1, V: 25, T: 450 }],
    ['Find the state with the lowest pressure.', P => P.V === 50 && P.T === 100, { V: 50, T: 100 }],
    ['Show the isobar through 10 L and 100 K.', P => P.h === 2 && P.V === 10 && P.T === 100, { h: 2, V: 10, T: 100 }]
  ], { defs: { V: 40, T: 200, h: 0 } });
})();
