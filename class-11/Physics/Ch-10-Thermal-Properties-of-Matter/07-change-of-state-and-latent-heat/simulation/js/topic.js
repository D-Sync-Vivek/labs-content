/* Unit 7: Change of state and latent heat */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, ci = 2.1, Lf = 335, cw = 4.186, Lv = 2256, cs = 2, near = (a, b, e = 1e-6) => Math.abs(a - b) < e;
  const st = (E, m) => { let q = E / m; if (q < 20 * ci) return { T: -20 + q / ci, i: 1, w: 0, s: 0 }; q -= 20 * ci; if (q < Lf) return { T: 0, i: 1 - q / Lf, w: q / Lf, s: 0 }; q -= Lf; if (q < 100 * cw) return { T: q / cw, i: 0, w: 1, s: 0 }; q -= 100 * cw; if (q < Lv) return { T: 100, i: 0, w: 1 - q / Lv, s: q / Lv }; return { T: 100 + (q - Lv) / cs, i: 0, w: 0, s: 1 }; };
  const nm = S => S.i === 1 ? 'ice' : S.i > 0 ? 'ice and water' : S.s === 1 ? 'steam' : S.s > 0 ? 'water and steam' : 'water', heat = {
    nav: 'Ice to steam', title: 'Heat without getting hotter', env: 'lab', cam: { w: 7, h: 4.8, target: [.15, 1.95, 0], dir: [.1, .14, 1] },
    explain: 'Heat ice from −20 °C until it is steam. The thermometer rises, stops, rises and stops again. While ice melts or water boils, all the heat goes into the change of state, not into a higher temperature.',
    params: [range('m', 'Mass of the ice', 100, 500, 100, 100, 'g'), range('E', 'Heat supplied', 5, 320, 5, 200, 'kJ')],
    reads: { t: 'Temperature', s: 'In the vessel', l: 'Used for melting', v: 'Used for boiling' },
    steps: ['Supply 320 kJ to 100 g and watch the two flat parts.', 'Which flat part is longer? Why?', 'Use five times the mass.'],
    remember: ['Q = m L. The temperature stays constant during a change of state.', 'Water: melting 335 kJ/kg, boiling 2256 kJ/kg.', 'Steam at 100 °C burns worse than water at 100 °C: it gives off its latent heat.', 'Melting point and boiling point depend on the pressure.'],
    note: 'At 1 atm, no losses. s of ice 2.1, water 4.186, steam 2.0 kJ/(kg K). The steam is thought to be collected.',
    auto: [[{ m: 100, E: 320 }, '100 g: all the way to hot steam.'], [{ m: 100, E: 60 }, '60 kJ: water of 53 °C.'], [{ m: 500, E: 60 }, 'The same heat for 500 g: melting has only begun.']],
    make(root) {
      const X = -.5, fl = C.burner(root, X), m = C.warm(.4), im = new T.MeshStandardMaterial({ color: 0xe8f6ff, transparent: true, opacity: .9, roughness: .2 }), cu = Array.from({ length: 20 }, () => add(root, K.rbox(.27, .25, .26, .03), im)), sm = C.steam(root, 90), bb = C.dots(root, 40, 0xffffff, .03), th = C.thermo(root, 1.35, .3, .1, 2.7, -20, 180, 20).probe([X + .35, 1.05, .1], [[.85, 3.2, .1], [X + .55, 3, .1]]), ch = C.graph('Temperature against heat'); m.transparent = true; m.opacity = .65; m.depthWrite = false; const w = C.col(root, .72, m); C.stand(root, X, .95, 1.7); C.pipeV(root, .75, 2, X, .95); let S = {};
      return { chart: ch, dur: () => 8, draw(t, P) { const u = K.clamp(t / 7.5, 0, 1), E = P.E * u, g = P.m / 1e3, s = st(E, g), wh = P.m * .0026 * s.w; w.put(X, .98, .98 + wh); C.heatc(s.T / 100, m.color); const n = P.m / 100 * 4, q = Math.cbrt(s.i); cu.forEach((c, i) => { c.visible = i < n && s.i > .003; const l = Math.floor(i / 4), a = i % 4 * Math.PI / 2 + l * .6; c.scale.setScalar(q); const y0 = 1.1 + l * .27; c.position.set(X + Math.cos(a) * .32, Math.max(.98 + .13 * q, y0 * q + (1 - q) * (.98 + wh)), Math.sin(a) * .32); c.rotation.y = a; }); fl.set(u < 1 ? .9 : 0, t); sm.put(s.s > 0 ? .4 + .6 * s.s : 0, t, X, .98 + wh, .4, 1.9); bb.set(s.s > 0 && s.s < 1 && u < 1 ? 40 : 0, i => { const v = (C.rnd(i, 4.4) + t * .9) % 1; return [X + (C.rnd(i, 8.1) - .5) * 1, 1 + v * Math.max(.02, wh - .05), (C.rnd(i, 2.9) - .5)]; }); th.set(s.T); S = { ...s, E, y: th.top(s.T), g }; ch.draw({ x0: 0, x1: 320, y0: -40, y1: 200, nx: 4, ny: 6, xl: 'heat (kJ)', yl: '°C', lines: [[x => st(x, g).T, '#ffd24a', P.m + ' g']], dots: [[E, s.T, '#ffffff']] }); },
        read: (t, P) => { const e = st(P.E, P.m / 1e3); return [{ t: num(S.T, 1) + ' °C', s: nm(S), l: F((1 - S.i) * Lf * S.g, 1) + ' kJ', v: F(S.s * Lv * S.g, 1) + ' kJ' }, t < 7.5 ? 'motion' : 'rest', S.i > 0 && S.i < 1 ? 'Melting: 0 °C all the time' : S.s > 0 && S.s < 1 ? 'Boiling: 100 °C all the time' : `${nm(S)[0].toUpperCase() + nm(S).slice(1)} is getting warmer`, `At the end: ${nm(e)}, ${num(e.T, 0)} °C. To melt ${P.m} g takes ${F(P.m * .335, 1)} kJ, to boil it off ${F(P.m * 2.256, 0)} kJ.`]; },
        labels: [C.label(() => num(S.T, 0) + ' °C', () => S.y, 'amber', 3, 0), C.label(() => nm(S), () => [X, 1.25, .8], 'cyan', 2, 0)] };
    }
  };
  C.activity(heat);

  const cool = P => { const H = P.w * cw * P.T / 1e3, N = P.i * Lf / 1e3; return H >= N ? { T: (H - N) / ((P.w + P.i) * cw / 1e3), left: 0 } : { T: 0, left: P.i - H / Lf * 1e3 }; };
  C.activity({
    nav: 'Ice in a drink', title: 'How far does ice cool?', env: 'studio', cam: { w: 6.6, h: 4.6, target: [.2, 1.85, 0], dir: [.1, .16, 1] },
    explain: 'Put ice of 0 °C into warm water. First the ice must melt, and that takes a lot of heat out of the water. Then the melted ice warms up. If there is too much ice, some of it remains and the drink has 0 °C.',
    params: [range('i', 'Ice of 0 °C', 0, 400, 50, 150, 'g'), range('w', 'Water', 100, 500, 50, 300, 'g'), range('T', 'Its temperature', 10, 90, 10, 50, '°C')],
    reads: { t: 'Final temperature', l: 'Ice left over', m: 'Heat for melting', c: 'Same mass of 0 °C water would give' },
    steps: ['Set the textbook case: 150 g ice, 300 g water of 50 °C.', 'Compare ice with the same mass of cold water.', 'How much ice brings 300 g of 80 °C water to 0 °C?'],
    remember: ['Heat lost by the water = heat for melting + heat to warm the melted ice.', 'Textbook case: 6.7 °C.', '1 g of ice takes in as much heat by melting as 1 g of water warming by 80 °C.', 'Check first whether all the ice can melt.'],
    note: 'No heat from the glass or the room. L = 335 kJ/kg.',
    auto: [[{ i: 150, w: 300, T: 50 }, 'Textbook case: 6.7 °C.'], [{ i: 300, w: 300, T: 50 }, 'Too much ice: 0 °C and ice is left.'], [{ i: 50, w: 300, T: 50 }, 'A little ice: 31 °C.']],
    make(root) {
      C.bench(root, 5.6, .6, 1.7); const X = -.5, m = C.warm(.4), im = new T.MeshStandardMaterial({ color: 0xe8f6ff, transparent: true, opacity: .9, roughness: .2 }), cu = Array.from({ length: 16 }, () => add(root, K.rbox(.3, .27, .29, .03), im)), th = C.thermo(root, 1.15, .6, .1, 2.2, 0, 100, 20).probe([X + .4, .75, .1], [[.75, 3, .1], [X + .55, 2.9, .1]]), ch = C.barsS('Final temperature (°C)', 1); m.transparent = true; m.opacity = .6; m.depthWrite = false; const w = C.col(root, .74, m); C.pipeV(root, .77, 2.2, X, .6); let S = {};
      return { chart: ch, dur: () => 7, draw(t, P) { const e = cool(P), q = K.clamp((t - .9) / 5.2, 0, 1), u = 1 - (1 - q) ** 2, left = P.i + (e.left - P.i) * u, me = P.i - left, T0 = q >= 1 ? e.T : Math.max(0, (P.w * cw * P.T / 1e3 - me * Lf / 1e3) / ((P.w + me) * cw / 1e3)), h = (P.w + P.i * .917 * 0 + me) * .0021 + left * .0019, y = .63 + h; w.put(X, .63, y); C.heatc(T0 / 100, m.color); const n = P.i / 25, s = P.i ? Math.cbrt(left / P.i) : 0; cu.forEach((c, i) => { c.visible = i < n && s > .05; c.scale.setScalar(s); const a = i * 2.4, r = i < 6 ? .48 : .22 + .2 * (i % 2), fall = Math.max(0, 1 - t / .8); c.position.set(X + Math.cos(a) * r, y - .06 - (i > 9 ? .3 * s : 0) + fall * 1.6 + .015 * Math.sin(t * 3 + i), Math.sin(a) * r); c.rotation.set(.2 * Math.sin(i), a, .15 * Math.cos(i)); }); th.set(T0); const cd = P.w * P.T / (P.w + P.i); S = { T0, left, me, y: th.top(T0), cd, e }; ch.draw([['with ice', e.T, '#5ab0ff'], ['with 0 °C water', cd, '#ffd24a']], P.T); },
        read: (t, P) => [{ t: F(S.T0, 1) + ' °C', l: F(S.left, 0) + ' g', m: F(S.me * Lf / 1e3, 1) + ' kJ', c: F(S.cd, 1) + ' °C' }, t < 6.1 ? 'motion' : 'rest', S.e.left > 0 ? `0 °C, and ${F(S.e.left, 0)} g of ice are left` : `Final temperature ${F(S.e.T, 1)} °C`, `Water can give ${F(P.w * cw * P.T / 1e3, 1)} kJ down to 0 °C; melting all the ice needs ${F(P.i * Lf / 1e3, 1)} kJ.`],
        labels: [C.label(() => F(S.T0, 0) + ' °C', () => S.y, 'amber', 3, 0), C.label(() => S.left > 1 ? 'ice ' + F(S.left, 0) + ' g' : 'all melted', () => [X, 2.1, .7], 'cyan', 2, 20)] };
    }
  });

  const tb = p => 1 / (1 / 373.15 - 8.314 * Math.log(p) / 40660) - 273.15;
  C.activity({
    nav: 'Boiling point', title: 'Mountain and pressure cooker', env: 'workshop', cam: { w: 7, h: 4.6, target: [.2, 1.85, 0], dir: [.1, .14, 1] },
    explain: 'Water boils when its vapour pressure equals the pressure above it. Under low pressure it boils at a lower temperature. On a high mountain rice stays hard; in a pressure cooker it is soon done.',
    params: [range('p', 'Pressure above the water', .3, 2, .1, 1, 'atm', 1), range('t', 'Temperature of the water', 60, 125, 5, 90, '°C')],
    reads: { b: 'Boiling point', n: 'Water now', w: 'Where you find this pressure', c: 'Cooking' },
    steps: ['Keep 90 °C and lower the pressure.', 'Find the boiling point at 2 atm.', 'How do you make cool water boil?'],
    remember: ['The boiling point rises with the pressure.', '1 atm: 100 °C. 2 atm: about 120 °C.', 'At 0.3 atm, as on Mount Everest, about 70 °C.', 'Ice melts at a lower temperature under pressure: regelation.'],
    note: 'Boiling point from the vapour pressure formula with 40.7 kJ/mol. At and above the boiling point the water is drawn as boiling.',
    auto: [[{ p: 1, t: 90 }, '1 atm, 90 °C: no boiling.'], [{ p: .6, t: 90 }, '0.6 atm: it boils at 86 °C.'], [{ p: 2, t: 115 }, 'Cooker: 115 °C and still no boiling.']],
    make(root) {
      const X = -.7, fl = C.burner(root, X), m = C.warm(.4), pi = add(root, K.cyl(.79, .79, .1, 44), M.satin(0x9fb0c2)), ar = [-.4, 0, .4].map(() => C.vec3(root, 0x3ee08a, .05)), bb = C.dots(root, 90, 0xffffff, .04), sm = C.steam(root, 30), th = C.thermo(root, .95, .5, .1, 2.2, 60, 130, 10).probe([X + .4, 1.2, .1], [[.5, 1.1, .3], [X + .8, 1.25, .2]]), dl = C.dial(root, .55, 2, 1, 'atm'), ch = C.graph('Boiling point against pressure'); m.transparent = true; m.opacity = .6; m.depthWrite = false; const w = C.col(root, .77, m); C.stand(root, X, .95, 1.8); C.pipeV(root, .8, 1.9, X, .95); dl.position.set(2.45, 1.8, 0); add(root, K.cyl(.05, .05, 1.2, 12), M.metal(), [2.45, .6, -.1]); add(root, K.cyl(.35, .4, .08, 28), M.dark(), [2.45, .04, -.1]); let S = {};
      return { chart: ch, dur: () => 6, draw(t, P) { const b = tb(P.p), bo = P.t >= b - .01, y = 1.95; w.put(X, .98, y); C.heatc((P.t - 40) / 90, m.color); pi.position.set(X, 2.5, 0); ar.forEach((a, i) => { const x = X + [-.4, 0, .4][i], L = .1 + P.p * .32; a.to([x, 2.57 + L, .1], [x, 2.57, .1]); }); bb.set(bo ? 90 : P.t > b - 8 ? 10 : 0, i => { const v = (C.rnd(i, 4.4) + t * (.5 + .5 * C.rnd(i, 3.3))) % 1; return [X + (C.rnd(i, 8.1) - .5) * 1.1 + .03 * Math.sin(t * 6 + i), 1 + v * .93, (C.rnd(i, 2.9) - .5) * 1.1]; }); sm.put(bo ? 1 : .1, t, X, 1.95, .4, .45); fl.set(.7, t); th.set(P.t); dl.set(P.p); S = { b, bo, y: th.top(P.t) }; ch.draw({ x0: 0, x1: 2, y0: 60, y1: 130, nx: 4, ny: 7, xd: 1, xl: 'pressure (atm)', yl: '°C', lines: [[tb, '#3ee0c4', 'boiling point', undefined, .2, 2]], dots: [[P.p, P.t, bo ? '#ff7d6e' : '#ffffff']] }); },
        read: (t, P) => [{ b: F(S.b, 1) + ' °C', n: S.bo ? 'boils' : 'does not boil', w: P.p < .45 ? 'top of Mount Everest' : P.p < .75 ? 'high mountains' : P.p < .95 ? 'hill towns' : P.p < 1.05 ? 'sea level' : 'pressure cooker', c: S.b < 90 ? 'slow, food stays hard' : S.b < 102 ? 'normal' : 'fast' }, S.bo ? 'motion' : 'rest', S.bo ? `Boils: ${P.t} °C is enough here` : `${F(S.b - P.t, 0)} °C below the boiling point`, `At ${F(P.p, 1)} atm water boils at ${F(S.b, 1)} °C.`],
        labels: [C.label(() => P0() + ' °C', () => S.y, 'amber', 3, 0), C.label(() => S.bo ? 'boiling' : 'calm', () => [X, 1.5, .8], 'cyan', 2, 0)] };
      function P0() { return F(60 + (S.y[1] - .65) / 2.2 * 70, 0); }
    }
  });
  const e = P => st(P.E, P.m / 1e3);
  C.missions(heat, [
    ['Have ice and water together from 200 g of ice.', P => P.m === 200 && e(P).i > 0 && e(P).i < 1, { m: 200, E: 40 }],
    ['Turn 100 g of ice into water between 80 °C and 90 °C.', P => P.m === 100 && e(P).w === 1 && e(P).T >= 80 && e(P).T <= 90, { m: 100, E: 75 }],
    ['Boil off half of the 100 g (within 3%).', P => P.m === 100 && Math.abs(e(P).s - .5) < .03, { m: 100, E: 190 }],
    ['Warm 500 g of ice as far as possible without melting any.', P => P.m === 500 && P.E === 20, { m: 500, E: 20 }],
    ['Turn 100 g completely into steam.', P => P.m === 100 && e(P).s === 1, { m: 100, E: 310 }]
  ], { defs: { m: 300, E: 150 } });
})();
