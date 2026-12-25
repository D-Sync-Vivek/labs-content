/* Unit 1: Temperature and heat */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, cu = .386, near = (a, b, e = 1e-6) => Math.abs(a - b) < e;
  const tf = P => (P.a * P.x + P.b * P.y) / (P.a + P.b), hm = P => cu * P.a * Math.abs(P.x - tf(P)), touch = {
    nav: 'Hot meets cold', title: 'Heat flows until both are equal', env: 'lab', cam: { w: 7.4, h: 4.6, target: [0, 1.75, 0], dir: [.12, .14, 1] },
    explain: 'Two copper blocks touch each other. Heat flows from the hotter to the colder one, whatever their sizes. It stops when both have the same temperature. Temperature tells the direction; heat is the energy that moves.',
    params: [range('x', 'Temperature of the left block', 0, 100, 10, 80, '°C'), range('a', 'Mass of the left block', 1, 3, 1, 1, 'kg'), range('y', 'Temperature of the right block', 0, 100, 10, 20, '°C'), range('b', 'Mass of the right block', 1, 3, 1, 1, 'kg')],
    reads: { l: 'Left block', r: 'Right block', f: 'Final temperature', q: 'Heat moved so far' },
    steps: ['Take equal masses. Where do they meet?', 'Make the cold block heavier.', 'Can heat flow from the small block to the big one?'],
    remember: ['Heat is energy that flows because of a temperature difference. Unit: joule.', 'Temperature is a measure of hotness. Unit: kelvin or °C.', 'Heat always flows by itself from hot to cold.', 'A body contains internal energy, not heat.'],
    note: 'No heat is lost to the room. Copper: 386 J for 1 kg and 1 °C. The clip is speeded up.',
    auto: [[{ x: 80, a: 1, y: 20, b: 1 }, 'Equal masses: they meet at 50 °C.'], [{ x: 80, a: 1, y: 20, b: 3 }, 'Heavy cold block: 35 °C.'], [{ x: 20, a: 3, y: 80, b: 1 }, 'The small block is hotter: heat flows to the left.']],
    make(root) {
      C.bench(root, 6.4, .8, 1.8); add(root, K.box(.02, .87, .87), M.dark(), [0, 1.235, 0]); const m = [0, 1].map(() => { const o = add(root, new T.BoxGeometry(1, 1, 1), C.warm(.45, .15)); return o; }), th = [-1, 1].map(s => C.thermo(root, s * 2.35, .8, .35, 1.9, 0, 100, 20).probe([s * .55, 1.3, .1], [[s * 1.6, 1.2, .3]])), ar = Array.from({ length: 3 }, () => C.vec3(root, 0xffd24a, .06).over()), ch = C.graph('Temperature of the blocks'); let S = {};
      return { chart: ch, dur: () => 9, draw(t, P) { const f = tf(P), e = t > 8.9 ? 0 : Math.exp(-t / 1.5), A = f + (P.x - f) * e, B = f + (P.y - f) * e, sa = .85 * Math.cbrt(P.a), sb = .85 * Math.cbrt(P.b); C.bx(m[0], -sa, 0, .8, .8 + sa, sa); C.bx(m[1], 0, sb, .8, .8 + sb, sb); C.heatc(A / 100, m[0].material.color); C.heatc(B / 100, m[1].material.color); th[0].set(A); th[1].set(B); const d = A - B, L = Math.sign(d) * Math.min(.55, Math.abs(d) * .009 + .08), s = Math.min(sa, sb); ar.forEach((a, i) => { const y = .8 + s * (i + .7) / 3.4; a.to([-L, y, Math.max(sa, sb) / 2 + .1], [L, y, Math.max(sa, sb) / 2 + .1]); if (Math.abs(d) < .8) a.visible = false; }); S = { A, B, f, q: cu * P.a * Math.abs(P.x - A), d }; ch.draw({ x0: 0, x1: 9, y0: 0, y1: 100, nx: 3, ny: 5, xl: 'time', yl: '°C', lines: [[u => f + (P.x - f) * Math.exp(-u / 1.5), '#ff9a6b', 'left'], [u => f + (P.y - f) * Math.exp(-u / 1.5), '#5ab0ff', 'right']], dots: [[t, A, '#ffffff'], [t, B, '#ffffff']] }); },
        read: (t, P) => [{ l: F(S.A, 1) + ' °C', r: F(S.B, 1) + ' °C', f: F(S.f, 1) + ' °C', q: F(S.q, 1) + ' kJ' }, Math.abs(S.d) > .5 ? 'motion' : 'rest', P.x === P.y ? 'Equal from the start: no heat flows' : Math.abs(S.d) > .5 ? (S.d > 0 ? 'Heat flows to the right' : 'Heat flows to the left') : 'Same temperature: the flow has stopped', `(${P.a} × ${P.x} + ${P.b} × ${P.y}) ÷ ${P.a + P.b} = ${F(S.f, 1)} °C.`],
        labels: [C.label(() => Math.abs(S.d) >= .8 ? 'heat' : '', () => [0, .8 + .95, .8], 'amber', 3, 26)] };
    }
  };
  C.activity(touch);

  const cw = 4.186, rise = (P, m) => 60 * P.t / cw / m;
  C.activity({
    nav: 'Same heat, two pots', title: 'Equal heat, unequal temperature', env: 'studio', cam: { w: 7.4, h: 4.8, target: [0, 1.95, 0], dir: [.1, .16, 1] },
    explain: 'Two pots of water stand on equal burners. Both receive the same heat every second. The pot with less water gets hotter. So heat and temperature are not the same thing.',
    params: [range('a', 'Water in the left pot', 1, 4, .5, 1, 'kg', 1), range('b', 'Water in the right pot', 1, 4, .5, 3, 'kg', 1), range('t', 'Heating time', 1, 5, 1, 4, 'min')],
    reads: { q: 'Heat for each pot', l: 'Left pot', r: 'Right pot', s: 'Rise left ÷ rise right' },
    steps: ['Compare 1 kg and 2 kg.', 'Double the time.', 'How long must 3 kg be heated to be as hot as 1 kg after 1 minute?'],
    remember: ['Heat needed = m × c × ΔT.', 'Twice the mass needs twice the heat for the same rise.', 'A thermometer measures temperature, never heat.', 'A spark is very hot but carries little energy.'],
    note: 'Each burner gives 1000 W to the water. Start at 20 °C. The clip is speeded up; losses are left out.',
    auto: [[{ a: 1, b: 3, t: 4 }, '1 kg and 3 kg: the rise is three times larger on the left.'], [{ a: 1, b: 1, t: 4 }, 'Equal masses: equal temperatures.'], [{ a: 1, b: 4, t: 5 }, '1 kg nearly boils, 4 kg are only warm.']],
    make(root) {
      const X = [-1.55, 1.2], fl = X.map(x => { C.stand(root, x, .95, 1.5); return C.burner(root, x, 0, 1.05); }), wt = X.map(x => { C.pipeV(root, .72, 1.55, x, .95); const w = C.warm(.4); w.transparent = true; w.opacity = .7; w.depthWrite = false; return C.col(root, .69, w); }), th = X.map(x => C.thermo(root, x + 1.12, .95, .2, 1.9, 0, 100, 20).probe([x + .15, 1.12, .1], [[x + .85, 2.75, .05], [x + .4, 2.5, .1]])), st = X.map(() => C.steam(root, 40)); let S = {};
      return { dur: () => 6, draw(t, P) { const u = K.clamp(t / 5.6, 0, 1), v = X.map((x, i) => 20 + rise(P, i ? P.b : P.a) * u); X.forEach((x, i) => { const h = (i ? P.b : P.a) * .34; wt[i].put(x, .98, .98 + h); C.heatc(v[i] / 100, wt[i].material.color); th[i].set(v[i]); fl[i].set(u < 1 ? .8 : 0, t); st[i].put((v[i] - 60) / 60, t, x, .98 + h, .45); }); S = { v, q: 60 * P.t * u }; },
        read: (t, P) => [{ q: F(S.q, 0) + ' kJ', l: F(S.v[0], 1) + ' °C', r: F(S.v[1], 1) + ' °C', s: F(P.b / P.a, 2) }, t < 5.6 ? 'motion' : 'rest', P.a === P.b ? 'Same heat, same temperature' : 'Same heat, different temperatures', `ΔT = Q ÷ (mc): ${F(rise(P, P.a), 1)} °C on the left, ${F(rise(P, P.b), 1)} °C on the right.`],
        labels: [C.label(() => F(S.v[0], 0) + ' °C', () => [X[0], 1.35, .75], 'amber', 3, 0), C.label(() => F(S.v[1], 0) + ' °C', () => [X[1], 1.35, .75], 'cyan', 3, 0)] };
    }
  });

  const kB = 1.38, av = T0 => 1.5 * kB * (T0 + 273.15) / 100;
  C.activity({
    nav: 'Look at the atoms', title: 'Hotter or more energy?', env: 'lab', cam: { w: 7.6, h: 4.4, target: [0, 1.75, 0], dir: [.1, .14, 1] },
    explain: 'Two boxes hold atoms of a gas. Temperature shows the average energy of one atom. The internal energy is the sum for all atoms. A large cool box can hold more energy than a small hot one. Which way does heat flow?',
    params: [range('x', 'Temperature on the left', 0, 500, 50, 400, '°C'), range('a', 'Atoms on the left', 10, 60, 10, 20), range('y', 'Temperature on the right', 0, 500, 50, 50, '°C'), range('b', 'Atoms on the right', 10, 60, 10, 60)],
    reads: { l: 'Average energy, left', r: 'Average energy, right', u: 'Total energy left', v: 'Total energy right' },
    steps: ['Make the left box hotter but with less total energy.', 'Give both boxes the same temperature. Does heat flow?', 'What decides the direction: average or total?'],
    remember: ['Hotter means: the atoms move faster on average.', 'Internal energy grows with the temperature and with the number of atoms.', 'Heat flows from higher to lower temperature, not from more to less energy.', 'For a gas of single atoms the average energy is 3/2 kT, with T in kelvin.'],
    note: 'Model with a few atoms, k = 1.38 × 10⁻²³ J/K, energies in 10⁻²¹ J. Speeds are in the right proportion.',
    auto: [[{ x: 400, a: 20, y: 50, b: 60 }, 'Left: hotter, yet less energy in all.'], [{ x: 200, a: 20, y: 200, b: 60 }, 'Same temperature: same average, no flow.'], [{ x: 0, a: 60, y: 500, b: 10 }, 'The few fast atoms give heat to the many slow ones.']],
    make(root) {
      C.bench(root, 6.8, .7, 2); const bx = [[-3, -.06, .72, 2.6, -.75, .75], [.06, 3, .72, 2.6, -.75, .75]], g = [0xff8a5c, 0x5ab0ff].map(c => C.gas(root, 60, c, .075)); for (const b of bx) add(root, K.box(b[1] - b[0], b[3] - b[2], 1.5), C.TUBE(), [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2, 0]).castShadow = false; const wall = add(root, K.box(.1, 1.9, 1.52), M.satin(0xc77a45), [0, 1.66, 0]), ar = C.vec3(root, 0xffd24a, .08).over(), ch = C.barsS('Average energy × 10 and total energy', 0); let S = {};
      return { chart: ch, dur: () => 8, draw(t, P) { g[0].put(P.a, bx[0], t * Math.sqrt((P.x + 273) / 300) * .9); g[1].put(P.b, bx[1], t * Math.sqrt((P.y + 273) / 300) * .9); C.heatc(P.x / 500, g[0].material.color); C.heatc(P.y / 500, g[1].material.color); const d = P.x - P.y, L = Math.sign(d) * (.25 + Math.abs(d) * .0012); ar.to([-L, 2.95, 0], [L, 2.95, 0]); if (!d) ar.visible = false; S = { a: av(P.x), b: av(P.y), d }; ch.draw([['average left', S.a * 10, '#ff9a6b'], ['average right', S.b * 10, '#5ab0ff'], ['total left', S.a * P.a, '#ff9a6b'], ['total right', S.b * P.b, '#5ab0ff']], 1000); },
        read: (t, P) => [{ l: F(S.a, 1), r: F(S.b, 1), u: F(S.a * P.a, 0), v: F(S.b * P.b, 0) }, 'motion', !S.d ? 'Same temperature: no heat flows' : S.d > 0 ? 'Heat flows to the right' : 'Heat flows to the left', `The ${S.d > 0 ? 'left' : S.d < 0 ? 'right' : 'same average energy: neither'} ${S.d ? 'box is hotter. ' : 'box is hotter. '}${(S.a * P.a - S.b * P.b) * S.d < 0 ? 'It has less energy in all, and still gives heat away.' : 'Energies in 10⁻²¹ J.'}`],
        labels: [C.label(() => S.d ? 'heat' : 'no flow', () => [0, 2.95, 0], 'amber', 3, 18)] };
    }
  });
  C.missions(touch, [
    ['Let 1 kg at 80 °C and 1 kg at 20 °C meet.', P => P.a === 1 && P.b === 1 && P.x + P.y === 100 && Math.abs(P.x - P.y) === 60, { x: 80, a: 1, y: 20, b: 1 }],
    ['Get a final temperature of 35 °C from blocks of 80 °C and 20 °C.', P => near(tf(P), 35) && P.x + P.y === 100 && Math.abs(P.x - P.y) === 60, { x: 80, a: 1, y: 20, b: 3 }],
    ['Make heat flow to the left, from the lighter to the heavier block.', P => P.y > P.x && P.b < P.a, { x: 20, a: 3, y: 80, b: 1 }],
    ['Stop every flow of heat.', P => P.x === P.y, { x: 50, y: 50 }],
    ['Move the greatest possible amount of heat.', P => P.a === 3 && P.b === 3 && Math.abs(P.x - P.y) === 100, { x: 100, a: 3, y: 0, b: 3 }]
  ], { defs: { x: 60, a: 2, y: 10, b: 1 } });
})();
