/* Unit 4: Thermal expansion */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, near = (a, b, e = 1e-6) => Math.abs(a - b) < e, MA = [['Aluminium', 25], ['Brass', 18], ['Iron', 12], ['Pyrex glass', 3.2]], dl = P => MA[P.k][1] * 1e-6 * P.L * P.d * 1e3, rod = {
    nav: 'Longer when hot', title: 'A rod that grows', env: 'workshop', cam: { w: 7.8, h: 4.4, target: [.1, 1.7, 0], dir: [.1, .18, 1] },
    explain: 'One end of a rod is fixed, the other pushes a pointer. Flames warm the rod. It gets longer by a tiny amount. The amount depends on the material, the length and the rise in temperature.',
    params: [choice('k', 'Rod of', MA.map((m, i) => [i, m[0]]), 2), range('L', 'Length at the start', 1, 3, 1, 2, 'm'), range('d', 'Rise in temperature', 10, 100, 10, 50, '°C')],
    reads: { d: 'Longer by', a: 'Coefficient α₁', r: 'Area grows by', v: 'Volume grows by' },
    steps: ['Double the length, then the rise in temperature.', 'Compare iron and aluminium.', 'Why do bridges and rails need gaps?'],
    remember: ['ΔL = α₁ L ΔT.', 'Area: 2α₁, volume: 3α₁ for solids.', 'Atoms of a warm solid swing more widely, and their average distance grows.', 'If the rod cannot expand, a large stress appears: Y α₁ ΔT.'],
    note: 'The growth is drawn 40 times too large. The dial shows the real value in hundredths of a millimetre.',
    auto: [[{ k: 2, L: 2, d: 50 }, 'Iron, 2 m, 50 °C: 1.2 mm.'], [{ k: 0, L: 2, d: 50 }, 'Aluminium: 2.5 mm.'], [{ k: 3, L: 2, d: 50 }, 'Pyrex: only 0.3 mm.'], [{ k: 0, L: 3, d: 100 }, 'Long and hot: 7.5 mm.']],
    make(root) {
      C.bench(root, 7, .6, 1.6); const X0 = -2.9, Y = 1.65, m = C.warm(.4, .2), r = add(root, K.cyl(.09, .09, 1, 28), m, null, [0, 0, Math.PI / 2]), fl = Array.from({ length: 4 }, () => C.flame(root, 0, 1.02, 0, .85)), di = C.dial(root, .62, 800, 200, '1/100 mm'), sl = add(root, K.cyl(.05, .05, .5, 16), M.metal(), null, [0, 0, Math.PI / 2]), g0 = add(root, K.box(.02, .5, .3), new T.MeshBasicMaterial({ color: 0xffd24a })), s2 = add(root, K.rbox(.2, .92, .4, .03), M.satin(0x566274)); add(root, K.rbox(.3, 1.35, .7, .04), M.satin(0x566274), [X0 - .1, 1.25, 0]); const base = MA.map(q => new T.Color([0xd5dde6, 0xd8a840, 0x7d8a99, 0xbfe3ea][MA.indexOf(q)])), hot = new T.Color(0xff5a2a); let S = {};
      return { dur: () => 4, draw(t, P) { const u = K.smooth(t / 3.2), k = 1.35, e = dl(P) * u, L = P.L * k, x = X0 + L + e / 1e3 * k * 40; r.scale.y = x - X0; r.position.set((x + X0) / 2, Y, 0); m.color.copy(base[P.k]).lerp(hot, .6 * P.d / 100 * u); const n = P.L + 1; fl.forEach((f, i) => { f.position.x = X0 + L * (i + 1) / (n + 1); f.set(i < n && t < 3.3 ? .5 + P.d / 200 : 0, t + i); }); g0.position.set(X0 + L, Y - .3, .2); sl.position.set(x + .25, Y, 0); di.position.set(x + 1.02, Y + .25, 0); di.set(e * 100); s2.position.set(x + 1.02, 1.06, -.2); S = { e, x, X: X0 + L }; },
        read: (t, P) => [{ d: F(S.e, 2) + ' mm', a: F(MA[P.k][1] / 10, 2) + ' × 10⁻⁵ per °C', r: F(MA[P.k][1] * 2e-4 * P.d, 3) + '%', v: F(MA[P.k][1] * 3e-4 * P.d, 3) + '%' }, 'rest', `Longer by ${F(dl(P), 2)} mm`, `${F(MA[P.k][1] / 10, 2)} × 10⁻⁵ × ${P.L} m × ${P.d} °C = ${F(dl(P), 2)} mm.`],
        labels: [C.label('old length', () => [S.X, Y - .5, .3], 'amber', 2, -14), C.label(() => '+ ' + F(S.e, 2) + ' mm', () => [S.x, Y + .1, 0], 'cyan', 3, 26)] };
    }
  };
  C.activity(rod);

  const D0 = 5.231, DW = 5.243, dr = T0 => D0 * (1 + 1.2e-5 * (T0 - 27));
  C.activity({
    nav: 'Iron ring', title: 'The blacksmith\'s trick', env: 'village', cam: { w: 5.6, h: 4, target: [0, 1.65, 0], dir: [.1, .42, 1] },
    explain: 'An iron ring is a little too small for a wooden wheel. The blacksmith heats the ring. The ring grows, and its hole grows too. Then it slides over the wheel. When it cools, it holds the wheel very firmly.',
    params: [range('t', 'Heat the ring to', 27, 307, 10, 217, '°C')],
    reads: { d: 'Inside diameter of the ring', w: 'Diameter of the wheel', g: 'Gap', f: 'Does it fit?' },
    steps: ['Find the lowest temperature at which the ring slips on.', 'Calculate it with ΔD = α₁ D ΔT.', 'Why does the hole not become smaller?'],
    remember: ['A hole expands exactly as if it were filled with the same material.', 'Textbook case: 5.231 m ring, 5.243 m wheel, from 27 °C: 218 °C.', 'After cooling, the ring presses on the wheel.', 'Tight metal lids open more easily in hot water for the same reason.'],
    note: 'Growth of the ring drawn 20 times too large. α₁ of iron = 1.20 × 10⁻⁵ per °C. The wood keeps its size.',
    auto: [[{ t: 27 }, 'Cold: 12 mm too small.'], [{ t: 117 }, '117 °C: still too small.'], [{ t: 227 }, '227 °C: it slips on.']],
    make(root) {
      const R = 1.55, Y = .85, wd = M.wood(), wh = C.group(root); wh.position.y = Y; add(wh, new T.TorusGeometry(R - .1, .1, 14, 72), wd, null, [Math.PI / 2, 0, 0]); add(wh, K.cyl(.24, .24, .32, 28), wd); for (let i = 0; i < 8; i++) { const a = i / 8 * C.TAU; add(wh, K.box(R - .2, .08, .1), wd, [Math.cos(a) * (R / 2), 0, Math.sin(a) * (R / 2)], [0, -a, 0]); } add(root, K.cyl(.5, .7, Y - .15, 32), M.satin(0x7a6a55), [0, (Y - .15) / 2, 0]); const m = C.warm(.5, .2), ri = add(root, new T.TorusGeometry(1, .065, 16, 90), m, null, [Math.PI / 2, 0, 0]), cold = new T.Color(0x6f7a87), hot = new T.Color(0xff5a1e), gap = C.dots(root, 90, 0xffd24a, .015), ch = C.graph('Diameter against temperature'); let S = {};
      return { chart: ch, dur: () => 6, draw(t, P) { const u = K.smooth(t / 2.6), T0 = 27 + (P.t - 27) * u, d = dr(T0), fit = dr(P.t) >= DW - 1e-5, q = K.smooth((t - 3) / 1.6), y = 2.75 - (fit ? 1.9 : 1.62) * q, r = R + .065 + (d - DW) / DW * R * 40 * .5; ri.scale.set(r, r, 1); ri.position.y = y; m.color.copy(cold).lerp(hot, K.clamp((T0 - 27) / 280, 0, 1)); gap.set(0, () => 0); S = { d, fit, q, y, r }; ch.draw({ x0: 0, x1: 320, y0: 5.225, y1: 5.255, nx: 4, ny: 3, yd: 3, xl: 'temperature (°C)', yl: 'diameter (m)', lines: [[dr, '#ff9a6b', 'ring'], [() => DW, '#ffd24a', 'wheel', [7, 8]]], dots: [[T0, d, '#ffffff']] }); },
        read: (t, P) => [{ d: F(S.d, 4) + ' m', w: '5.2430 m', g: num((S.d - DW) * 1e3, 1) + ' mm', f: S.fit ? 'yes' : 'no' }, S.q > .98 || S.q === 0 ? 'rest' : 'motion', S.q < .02 ? 'Heating the ring' : S.fit ? 'The ring slips on' : 'Too small: it rests on the rim', `5.231 × 1.20 × 10⁻⁵ × ${P.t - 27} = ${F((dr(P.t) - D0) * 1e3, 1)} mm; 12.0 mm are needed.`],
        labels: [C.label('iron ring', () => [S.r * .7, S.y, S.r * .7], 'amber', 3, 18), C.label('wooden wheel', () => [-R * .7, Y, R * .7], undefined, 1, -22)] };
    }
  });

  const rho = t => 999.975 * (1 - (t - 3.983) ** 2 * (t + 301.8) / (522529 * (t + 69.35)));
  C.activity({
    nav: 'Lake in winter', title: 'Why fish survive the frost', env: 'village', cam: { w: 7.6, h: 4.6, target: [.1, 1.75, 0], dir: [.1, .12, 1] },
    explain: 'Most liquids shrink when they cool. Water does so only down to 4 °C. Below 4 °C it grows again. So the coldest water stays on top, ice forms there, and at the bottom the water stays at 4 °C.',
    params: [range('s', 'Water at the surface has cooled to', 0, 10, 1, 4, '°C')],
    reads: { t: 'At the surface', b: 'At the bottom', d: 'Density at the surface', w: 'What happens' },
    steps: ['Cool from 10 °C to 4 °C. What does the bottom do?', 'Go on to 0 °C.', 'What would happen if water had no such special point?'],
    remember: ['Water is densest at 4 °C (1000 kg/m³).', 'From 4 °C to 0 °C it expands: a rare behaviour.', 'Ice is lighter still (917 kg/m³) and swims.', 'The ice layer protects the water below from the cold.'],
    note: 'Cut through a lake. Above 4 °C the water mixes and has one temperature. Below, layers form; the values between are a model.',
    auto: [[{ s: 10 }, '10 °C: one temperature everywhere.'], [{ s: 4 }, '4 °C: densest, still mixing.'], [{ s: 1 }, '1 °C on top, 4 °C at the bottom.'], [{ s: 0 }, '0 °C: ice on top, fish below.']],
    make(root) {
      const n = 10, Y0 = .35, H = 2.1, W = 4.6, ly = Array.from({ length: n }, (_, i) => { const m = new T.MeshStandardMaterial({ roughness: .4, envMapIntensity: .3 }); return C.bx(add(root, new T.BoxGeometry(1, 1, 1), m), -W / 2, W / 2, Y0 + i * H / n, Y0 + (i + 1) * H / n, 1.3); }), ice = add(root, K.box(W, .22, 1.34), new T.MeshStandardMaterial({ color: 0xf2fbff, roughness: .25 }), [0, Y0 + H + .1, 0]), so = M.satin(0x7a5a3c), fish = [0, 1, 2].map(i => { const g = C.group(root), m = M.paint([0xf08a24, 0xe0a92e, 0xd9483b][i]); add(g, new T.SphereGeometry(.16, 24, 16), m).scale.set(1.5, .8, .5); add(g, new T.ConeGeometry(.12, .22, 4), m, [-.3, 0, 0], [0, 0, -Math.PI / 2]).scale.z = .3; add(g, new T.SphereGeometry(.02, 8, 8), M.dark(), [.16, .04, .07]); return g; }), th = [C.thermo(root, 2.85, .3, .3, 2, 0, 10, 2)], fl = Array.from({ length: 4 }, () => C.vec3(root, 0xffffff, .035).over()), ch = C.graph('Density of water'); th[0].visible = false; add(root, K.rbox(W + .8, .35, 1.7, .04), so, [0, .175, 0]); for (const s of [-1, 1]) add(root, K.rbox(.4, H + .55, 1.7, .04), so, [s * (W / 2 + .2), (H + .55) / 2, 0]); let S = {};
      return { chart: ch, dur: () => 7, draw(t, P) { const s = 10 + (P.s - 10) * K.smooth(t / 4), b = Math.max(4, s); ly.forEach((m, i) => { const u = (i + .5) / n, v = b + (s - b) * u ** 2.2; m.material.color.setRGB(.05 + .1 * v / 10, .22 + .045 * v, .5 + .035 * v); }); ice.visible = s < .05; ice.scale.y = ice.visible ? 1 : .01; fish.forEach((f, i) => { const w = t * (.5 + i * .12) + i * 2, x = Math.sin(w) * 1.6, dn = s < 4 ? 1 : 0; f.position.set(x, Y0 + .35 + i * (dn ? .22 : .55) + .05 * Math.sin(t * 2 + i), .78 + i * .08); f.rotation.y = Math.cos(w) > 0 ? 0 : Math.PI; }); const mix = s > 4.02 && t < 4; fl.forEach((a, i) => { const x = -1.8 + i * 1.2, q = (t * .6 + i * .3) % 1, y = Y0 + .3 + (i % 2 ? q : 1 - q) * 1.3; a.to([x, y, .8], [x, y + (i % 2 ? .3 : -.3), .75]); if (!mix) a.visible = false; }); S = { s, b, ice: ice.visible, mix }; ch.draw({ x0: 0, x1: 10, y0: 999.6, y1: 1000, nx: 5, ny: 4, yd: 1, xl: 'temperature (°C)', yl: 'density (kg/m³)', lines: [[rho, '#3ee0c4', 'water']], dots: [[s, rho(s), '#ffd24a']] }); },
        read: (t, P) => [{ t: F(S.s, 1) + ' °C', b: F(S.b, 1) + ' °C', d: S.ice ? 'ice: 917 kg/m³' : F(rho(S.s), 2) + ' kg/m³', w: S.s > 4.02 ? 'cold water sinks' : S.ice ? 'ice swims on top' : S.s < 3.98 ? 'cold water stays on top' : 'the turning point' }, 'rest', P.s > 4 ? 'The whole lake cools' : P.s === 4 ? 'Densest at 4 °C' : P.s > 0 ? 'Only the top gets colder' : 'Ice above, 4 °C below', `Density at ${P.s} °C: ${F(rho(P.s), 2)} kg/m³, at 4 °C: 999.97 kg/m³.`],
        labels: [C.label(() => F(S.s, 0) + ' °C', () => [-1.9, Y0 + H - .1, .7], 'cyan', 3, 0), C.label(() => F(S.b, 0) + ' °C', () => [-1.9, Y0 + .15, .7], 'amber', 3, 0), C.label(() => S.ice ? 'ice' : '', () => [1.2, Y0 + H + .2, .7], undefined, 2, 14)] };
    }
  });
  C.missions(rod, [
    ['Make 2 m of iron exactly 1.2 mm longer.', P => P.k === 2 && P.L === 2 && P.d === 50, { k: 2, L: 2, d: 50 }],
    ['Get 1.5 mm with an aluminium rod of 1 m.', P => P.k === 0 && P.L === 1 && P.d === 60, { k: 0, L: 1, d: 60 }],
    ['Get 1.44 mm with iron.', P => P.k === 2 && near(dl(P), 1.44), { k: 2, L: 3, d: 40 }],
    ['Find the greatest growth.', P => P.k === 0 && P.L === 3 && P.d === 100, { k: 0, L: 3, d: 100 }],
    ['Find the smallest growth.', P => P.k === 3 && P.L === 1 && P.d === 10, { k: 3, L: 1, d: 10 }]
  ], { defs: { k: 1, L: 2, d: 30 } });
})();
