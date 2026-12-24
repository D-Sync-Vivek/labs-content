/* Unit 3: Kinetic theory of an ideal gas and pressure */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, near = (a, b, e) => Math.abs(a - b) < e, G1 = [['Helium', 4, 'He'], ['Nitrogen', 28, 'N2'], ['Argon', 40, 'Ar']];
  C.activity({
    nav: 'One molecule', title: 'Every bounce is a kick', env: 'lab', cam: { w: 6.6, h: 4.6, target: [0, 1.85, 0], dir: [.35, .22, 1] },
    explain: 'A single molecule flies to and fro in a box. At the wall it turns back, so its momentum changes from +mv to −mv. The wall gets a kick of 2mv. Many kicks each second make a steady force. This is where pressure begins.',
    params: [choice('g', 'Molecule', G1.map((g, i) => [i, g[0]]), 1), range('v', 'Speed towards the wall', 200, 2000, 100, 500, 'm/s'), range('L', 'Side of the box', .1, 1, .1, .5, 'm', 1)],
    reads: { p: 'Kick at the wall, 2mv', t: 'Time between kicks, 2L/v', n: 'Kicks each second', f: 'Average force' },
    steps: ['Count the kicks on the right wall.', 'Double the speed. What happens to the force?', 'Halve the box.'],
    remember: ['Kick: Δp = 2mv.', 'Time until the next kick on the same wall: 2L/v.', 'Average force: F = 2mv ÷ (2L/v) = mv²/L.', 'Speed counts twice: harder kicks, and more of them.'],
    note: 'Perfectly elastic bounces. The time is slowed down about 500 to 2000 times; the molecule is drawn far too large.',
    auto: [[{ g: 1, v: 500, L: .5 }, 'Nitrogen, 500 m/s: 500 kicks each second.'], [{ g: 1, v: 1000, L: .5 }, 'Twice the speed: four times the force.'], [{ g: 1, v: 500, L: .2 }, 'Smaller box: more kicks, larger force.'], [{ g: 0, v: 500, L: .5 }, 'Helium is lighter: softer kicks.']],
    make(root) {
      const R = .2, ml = G1.map(g => C.mol(root, g[2], .5)), wl = add(root, K.box(.08, 1, 1), new T.MeshStandardMaterial({ color: 0x4a7fd0, roughness: .5, emissive: 0xffc23a, emissiveIntensity: 0 })), bx = add(root, K.box(1, 1, 1), C.TUBE()), ed = C.vec3(root, 0x3ee08a, .06).over(), ki = C.vec3(root, 0xffa03a, .09).over(), ch = C.pv('Momentum given to the right wall'); bx.castShadow = false; C.bench(root, 4.2, .6, 2.2); let S = {};
      return { chart: ch, dur: () => 9, draw(t, P) { const s = .9 + 1.6 * P.L, a = s - 2 * R, w = P.v / 260, d = t * w, q = d % (2 * a), x = -s / 2 + R + (q < a ? q : 2 * a - q), dir = q < a ? 1 : -1, hits = Math.floor((d + a) / (2 * a)), since = d < a ? 9 : ((d - a) % (2 * a)) / w, m = G1[P.g][1] / 1e3 / C.NA, tau = 2 * P.L / P.v, real = d / (2 * a) * tau, y = .62 + s / 2, kick = 2 * m * P.v; bx.scale.set(s, s, s); bx.position.set(0, y, 0); wl.scale.set(1, s, s); wl.position.set(s / 2 + .04, y, 0); wl.material.emissiveIntensity = Math.max(0, 1 - since / .35) * .9; ml.forEach((g, i) => { g.visible = i === P.g; g.position.set(x, y, 0); g.rotation.z = Math.PI / 2; }); const l = .3 + P.v * .0005; ed.to([x + dir * .1, y + .32, 0], [x + dir * (.1 + l), y + .32, 0]); ki.to([s / 2 + .1, y, 0], [s / 2 + .1 + .35 + .25 * Math.log10(P.v / 100), y, 0]); ki.visible = since < .35; S = { hits, x, y, s, real, m, tau, kick, F: kick / tau, k: since < .35 }; const X = C.nice(9 * w / (2 * a) * tau * 1e3), n = Math.ceil(X / 1e3 / tau), Y = C.nice(n * kick * 1e23), pt = [[0, 0]]; for (let i = 0; i < Math.min(hits, 400); i++) { const z = (i + .5) * tau * 1e3; pt.push([z, i * kick * 1e23], [z, (i + 1) * kick * 1e23]); } pt.push([real * 1e3, hits * kick * 1e23]); ch.draw({ x1: X, y1: Y, nx: 4, ny: 4, xd: C.decs(X), yd: C.decs(Y), xl: 'time (ms)', yl: '10⁻²³ kg m/s', paths: [[[[0, 0], [X, X / 1e3 / tau * kick * 1e23]], '#5ab0ff', [6, 8], null, 'average'], [pt, '#ffd24a', null, null, 'kicks']], dots: [[real * 1e3, hits * kick * 1e23, '#ffffff']] }); },
        read: (t, P) => [{ p: C.sci(S.kick, 1) + ' kg m/s', t: F(S.tau * 1e3, 2) + ' ms', n: F(1 / S.tau, 0), f: C.sci(S.F, 1) + ' N' }, 'motion', `Average force ${C.sci(S.F, 1)} N`, `mv²/L = ${C.sci(S.m, 1)} kg × (${P.v} m/s)² ÷ ${F(P.L, 1)} m.`],
        labels: [C.label(() => S.hits + (S.hits === 1 ? ' kick' : ' kicks'), () => [S.s / 2, S.y + S.s / 2, 0], 'amber', 3, 14), C.label('speed', () => [S.x, S.y + .36, 0], 'cyan', 2, 14)] };
    }
  });

  const G2 = [['Helium', 4, 0xf0b43a], ['Neon', 20, 0xe0703a], ['Nitrogen', 28, 0x5f8ff0]], pr = P => P.n * G2[P.g][1] / 1e3 * P.v * P.v / (3 * P.V), crowd = {
    nav: 'The whole crowd', title: 'From kicks to pressure', env: 'studio', cam: { w: 6.8, h: 4.8, target: [.3, 1.95, 0], dir: [.1, .14, 1] },
    explain: 'Now take 10²³ molecules. On average one third of the motion goes in each of the three directions. So the pressure is one third of the density times the mean square speed. Change the crowd and see how hard it drums.',
    params: [choice('g', 'Gas', G2.map((g, i) => [i, g[0]]), 2), range('n', 'Amount', .5, 3, .5, 1, 'mol', 1), range('V', 'Volume', 10, 50, 5, 25, 'L'), range('v', 'Speed (rms)', 200, 1000, 100, 500, 'm/s')],
    reads: { p: 'Pressure', d: 'Density', e: 'Mean energy of a molecule', t: 'Temperature' },
    steps: ['Halve the volume.', 'Double the speed. How does the pressure change?', 'Use a lighter gas at the same speed.'],
    remember: ['P = ⅓ n m v², with n = molecules in each cubic metre and v² = mean square speed.', 'The same as P = ⅓ ρ v².', 'PV = ⅔ × kinetic energy of all molecules.', 'The one third comes from the three directions of space.'],
    note: '1 mol is drawn as 20 dots. In real air each square centimetre gets about 3 × 10²³ hits a second.',
    auto: [[{ g: 2, n: 1, V: 25, v: 500 }, 'Nitrogen at 500 m/s: 93 kPa, nearly 1 atm.'], [{ g: 2, n: 1, V: 25, v: 1000 }, 'Twice the speed: four times the pressure.'], [{ g: 2, n: 3, V: 25, v: 500 }, 'Three times the molecules: three times the pressure.'], [{ g: 0, n: 1, V: 25, v: 500 }, 'Helium: one seventh of nitrogen.']],
    make(root) {
      const X = -.8, o = C.gcyl(root, X, .5, .9, 2.9, 60), RG = [100, 1000, 3000], dl = RG.map((m, i) => { const d = C.dial(root, .72, m, m / 5, 'kPa'); d.position.set(1.75, 2.2, 0); return d; }), ch = C.barsS('How the pressure grows (kPa)', 0); add(root, K.cyl(1.05, 1.15, .46, 44), M.satin(0x566274), [X, .23, 0]); add(root, K.cyl(.05, .05, 1.6, 12), M.metal(), [1.75, .8, -.12]); add(root, K.cyl(.42, .46, .08, 28), M.dark(), [1.75, .04, -.12]); let S = {};
      return { chart: ch, dur: () => 8, draw(t, P) { const p = pr(P), k = p > 1000 ? 2 : p > 100 ? 1 : 0; o.put({ h: .1 + P.V * .05, u: .5, n: P.n * 20, s: t * P.v / 420 }); root.children.forEach(c => { if (c.isInstancedMesh) c.material.color.set(G2[P.g][2]); }); dl.forEach((d, i) => { d.visible = i === k; d.set(Math.min(RG[i], p)); }); S = { p, y: .5 + P.V * .025 }; ch.draw([['now', p, '#ffd24a'], ['½ volume', 2 * p, '#5ab0ff'], ['2 × speed', 4 * p, '#ff8a5c']], 4 * p); },
        read: (t, P) => { const m = G2[P.g][1] / 1e3, e = .5 * m / C.NA * P.v * P.v; return [{ p: F(S.p, S.p < 10 ? 1 : 0) + ' kPa', d: F(P.n * m / P.V * 1e3, 2) + ' kg/m³', e: C.sci(e, 1) + ' J', t: F(m * P.v * P.v / (3 * C.R), 0) + ' K' }, 'motion', `Pressure ${F(S.p, S.p < 10 ? 1 : 0)} kPa`, `⅓ × ${F(P.n * m / P.V * 1e3, 2)} kg/m³ × (${P.v} m/s)² = ${F(S.p * 1e3, 0)} Pa.`]; },
        labels: [C.label(() => LAB.app.sim.P.V + ' L', () => [X, S.y, .9], 'cyan', 2, 0), C.label(() => F(S.p, S.p < 10 ? 1 : 0) + ' kPa', () => [1.75, 3, .1], 'amber', 3, 8)] };
    }
  };
  C.activity(crowd);

  C.activity({
    nav: 'Two gases, one box', title: 'Dalton: pressures add up', env: 'workshop', cam: { w: 8.2, h: 4.6, target: [0, 1.85, 0], dir: [.05, .14, 1] },
    explain: 'Put helium alone in a box and read the pressure. Do the same with nitrogen. Now put both into one box of the same size. Each gas drums as if the other one were not there. The pressures simply add up.',
    params: [range('a', 'Helium', 0, 3, .5, 1, 'mol', 1), range('b', 'Nitrogen', 0, 3, .5, 2, 'mol', 1), range('T', 'Temperature', 200, 500, 50, 300, 'K')],
    reads: { a: 'Helium alone', b: 'Nitrogen alone', c: 'Both together', x: 'Helium in the mixture' },
    steps: ['Read the three dials.', 'Take away all the nitrogen.', 'In air 21% of the molecules are oxygen. What is its partial pressure at 1 atm?'],
    remember: ['Partial pressure: the pressure a gas would have alone in the box.', 'Dalton: P = P₁ + P₂ + …', 'Each part: P₁ = μ₁RT/V.', 'The kind of gas does not matter, only the number of moles.'],
    note: 'Three boxes of 25 L each. Ideal gases that do not react.',
    auto: [[{ a: 1, b: 2, T: 300 }, '100 + 200 = 299 kPa (rounded).'], [{ a: 3, b: 3, T: 300 }, 'Equal moles: equal parts.'], [{ a: 1, b: 2, T: 500 }, 'Hotter: all three pressures grow.']],
    make(root) {
      C.bench(root, 7.4, .6, 1.8); const X = [-2.45, 0, 2.45], bx = X.map(x => { const b = [x - .95, x + .95, .62, 2.1, -.65, .65]; C.glass(root, b); return b; }), he = X.map((x, i) => i === 1 ? null : C.balls(root, 30, 0xf0b43a, .06)), ni = X.map((x, i) => i === 0 ? null : C.balls(root, 30, 0x3f74e0, .085)), dl = X.map(x => { const d = C.dial(root, .5, 1000, 200, 'kPa'); d.position.set(x, 2.85, 0); add(root, K.cyl(.04, .04, .3, 12), M.metal(), [x, 2.22, 0]); return d; }), ch = C.barsS('Pressure (kPa)', 0); let S = {};
      return { chart: ch, dur: () => 8, draw(t, P) { const p = [P.a, P.b, P.a + P.b].map(n => n * C.R * P.T / 25), q = Math.sqrt(P.T / 300); he.forEach((m, i) => m && m.set(P.a * 10, j => C.flyAt(j, bx[i], t * 2.2 * q, .07))); ni.forEach((m, i) => m && m.set(P.b * 10, j => C.flyAt(j + 50, bx[i], t * .85 * q, .09))); dl.forEach((d, i) => d.set(p[i])); S = { p }; ch.draw([['helium', p[0], '#f0b43a'], ['nitrogen', p[1], '#5a8cf0'], ['together', p[2], '#3ee08a']], Math.max(400, p[2])); },
        read: (t, P) => [{ a: F(S.p[0], 0) + ' kPa', b: F(S.p[1], 0) + ' kPa', c: F(S.p[2], 0) + ' kPa', x: P.a + P.b ? F(P.a / (P.a + P.b) * 100, 0) + '% of molecules' : '–' }, 'motion', P.a + P.b ? `${F(S.p[2], 0)} kPa together` : 'Three empty boxes', `(${F(P.a, 1)} + ${F(P.b, 1)}) mol × 8.314 × ${P.T} K ÷ 25 L = ${F(S.p[2], 0)} kPa.`],
        labels: [C.label('helium', () => [X[0], .75, .7], 'amber', 2, 0), C.label('nitrogen', () => [X[1], .75, .7], 'cyan', 2, 0), C.label('both', () => [X[2], .75, .7], undefined, 2, 0)] };
    }
  });
  C.missions(crowd, [
    ['Give nitrogen at 500 m/s a pressure close to 93 kPa.', P => P.g === 2 && P.v === 500 && near(pr(P), 93.3, 1), { g: 2, n: 1, V: 25, v: 500 }],
    ['Find the highest pressure.', P => P.g === 2 && P.n === 3 && P.V === 10 && P.v === 1000, { g: 2, n: 3, V: 10, v: 1000 }],
    ['Find the lowest pressure.', P => P.g === 0 && P.n === .5 && P.V === 50 && P.v === 200, { g: 0, n: .5, V: 50, v: 200 }],
    ['Use helium at 1000 m/s to make 53 kPa.', P => P.g === 0 && P.v === 1000 && near(pr(P), 53.3, .6), { g: 0, n: 1, V: 25, v: 1000 }],
    ['1 mol of neon in 25 L: four times the pressure it has at 400 m/s.', P => P.g === 1 && P.n === 1 && P.V === 25 && P.v === 800, { g: 1, n: 1, V: 25, v: 800 }]
  ], { defs: { g: 2, n: 2, V: 40, v: 300 } });
})();
