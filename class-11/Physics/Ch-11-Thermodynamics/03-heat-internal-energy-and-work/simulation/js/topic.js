/* Unit 3: Heat, internal energy and work */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, near = (a, b, e = 1e-6) => Math.abs(a - b) < e, dT = P => P.E / P.m / 4.186, joule = {
    nav: 'Heat or work', title: 'Two ways, one result', env: 'lab', cam: { w: 7, h: 4.6, target: [.1, 1.85, 0], dir: [.1, .14, 1] },
    explain: 'You can warm water with a flame. You can also stir it: a falling weight turns a paddle, as Joule did. The water cannot tell the difference afterwards. Heat and work are two ways to change its internal energy.',
    params: [choice('w', 'Way', [[0, 'Heat: flame'], [1, 'Work: paddle']], 0), range('E', 'Energy supplied', 1, 10, 1, 4, 'kJ'), range('m', 'Water', .1, .5, .1, .2, 'kg', 1)],
    reads: { d: 'Rise in temperature', u: 'Internal energy rises by', q: 'Heat Q', w: 'Work done on the water' },
    steps: ['Supply 4 kJ by heat, then by work.', 'How deep must 100 kg fall for 4 kJ?', 'Can you see in warm water how it was warmed?'],
    remember: ['Heat: energy that flows because of a temperature difference.', 'Work: energy that is transferred by a force and a movement.', 'Internal energy: energy of all the molecules, a property of the state.', 'We never say that a body "contains heat" or "contains work".'],
    note: 'No losses. Weight 100 kg, taken as falling again and again; it is drawn small and one fall is shown.',
    auto: [[{ w: 0, E: 4, m: .2 }, 'Flame, 4 kJ: 4.8 °C warmer.'], [{ w: 1, E: 4, m: .2 }, 'Paddle, 4 kJ: also 4.8 °C.'], [{ w: 1, E: 10, m: .1 }, 'Much work, little water: 24 °C.']],
    make(root) {
      const X = -.9, m = C.warm(.4), w = C.col(root, .74, m), fl = C.burner(root, X), th = C.thermo(root, .75, .3, .1, 2.6, 20, 50, 5).probe([X + .5, 1.3, .1], [[.35, 3.1, .1], [X + .62, 3, .1]]), pd = C.group(root), kg = C.kg(root, 0xd9483b), rp = [0, 1].map(() => C.stick(root, M.dark(), .012)), ch = C.graph('Temperature against energy'), post = C.group(root); m.transparent = true; m.opacity = .65; m.depthWrite = false; C.stand(root, X, .95, 1.8); C.pipeV(root, .78, 1.6, X, .95); pd.position.set(X, 0, 0); add(pd, K.cyl(.025, .025, 2.3, 12), M.metal(), [0, 2.2, 0]); for (let i = 0; i < 4; i++) add(pd, K.box(.52, .42, .03), M.satin(0xe0a92e), [Math.cos(i * Math.PI / 2) * .28, 1.32, Math.sin(i * Math.PI / 2) * .28], [0, -i * Math.PI / 2, 0]); add(pd, K.cyl(.14, .14, .22, 24), M.wood(), [0, 3.25, 0]); add(post, K.cyl(.04, .04, 3.4, 12), M.metal(), [2.2, 1.7, -.3]); add(post, new T.TorusGeometry(.14, .035, 10, 28), M.dark(), [2.2, 3.25, 0]); add(post, K.cyl(.4, .45, .08, 28), M.dark(), [2.2, .04, -.3]); let S = {};
      return { chart: ch, dur: () => 7, draw(t, P) { const u = K.clamp(t / 6.5, 0, 1), d = dT(P) * u, y = 2.8 - 2.2 * u; w.put(X, .98, .98 + .45 + P.m * 1.7); C.heatc((d + 5) / 35, m.color); fl.set(P.w || u >= 1 ? 0 : .8, t); pd.visible = kg.visible = post.visible = rp[0].visible = rp[1].visible = !!P.w; if (P.w) { pd.rotation.y = u * 40; kg.size(8); kg.position.set(2.34, y, 0); rp[0].to([X, 3.25, .14], [2.2, 3.39, 0]); rp[1].to([2.34, 3.25, 0], [2.34, y, 0]); } th.set(20 + d); S = { d, u, E: P.E * u, y: th.top(20 + d), k: y }; ch.draw({ x0: 0, x1: 10, y0: 0, y1: 25, nx: 5, ny: 5, xl: 'energy (kJ)', yl: 'rise (°C)', lines: [[x => x / P.m / 4.186, '#ffd24a', F(P.m, 1) + ' kg']], dots: [[P.E * u, d, '#ffffff']] }); },
        read: (t, P) => [{ d: F(S.d, 1) + ' °C', u: F(S.E, 1) + ' kJ', q: P.w ? '0' : F(S.E, 1) + ' kJ', w: P.w ? F(S.E, 1) + ' kJ' : '0' }, S.u < 1 ? 'motion' : 'rest', `${F(dT(P), 1)} °C warmer, by ${P.w ? 'work' : 'heat'}`, P.w ? `100 kg must fall ${F(P.E * 1e3 / 980, 1)} m in all: 100 × 9.8 × ${F(P.E * 1e3 / 980, 1)} = ${P.E} 000 J.` : `ΔU = ${P.E} 000 J, ΔT = ΔU ÷ (${F(P.m, 1)} × 4186).`],
        labels: [C.label(() => F(20 + S.d, 1) + ' °C', () => S.y, 'amber', 3, 0), C.label(() => kg.visible ? 'weight falls' : '', () => [2.34, S.k - .3, .3], 'cyan', 2, -16)] };
    }
  };
  C.activity(joule);

  const p1 = 100, v1 = 10, WK = P => [p1, P.p, (p1 + P.p) / 2][P.k] * (P.v - v1), dU = P => 1.5 * (P.p * P.v - p1 * v1), route = P => P.k === 0 ? [[v1, p1], [P.v, p1], [P.v, P.p]] : P.k === 1 ? [[v1, p1], [v1, P.p], [P.v, P.p]] : [[v1, p1], [P.v, P.p]];
  C.activity({
    nav: 'Different roads', title: 'Same change, different heat', env: 'studio', cam: { w: 6.8, h: 4.8, target: [.3, 1.95, 0], dir: [.1, .14, 1] },
    explain: 'A gas goes from one state to another. You choose the road on the pressure–volume diagram. The change of internal energy is always the same. Heat and work are different on each road: they belong to the road, not to the state.',
    params: [choice('k', 'Road', [[0, 'Volume first'], [1, 'Pressure first'], [2, 'Straight']], 0), range('v', 'Final volume', 10, 20, 2, 20, 'L'), range('p', 'Final pressure', 100, 200, 20, 200, 'kPa')],
    reads: { u: 'Change of U', w: 'Work done by the gas', q: 'Heat taken in', t: 'Temperature' },
    steps: ['Take all three roads to 20 L and 200 kPa.', 'Which reading never changes?', 'Find an end point where all roads agree.'],
    remember: ['U depends on the state only: ΔU has one value.', 'Q and W depend on the path.', 'W is the area under the road in the P–V diagram.', 'Q = ΔU + W on every road.'],
    note: 'About 0.4 mol of a gas of single atoms, start 100 kPa, 10 L, 300 K. 1 kPa × 1 L = 1 J.',
    auto: [[{ k: 0, v: 20, p: 200 }, 'Volume first: W = 1000 J.'], [{ k: 1, v: 20, p: 200 }, 'Pressure first: W = 2000 J.'], [{ k: 2, v: 20, p: 200 }, 'Straight: W = 1500 J. ΔU is 4500 J each time.']],
    make(root) {
      const o = C.gcyl(root, -.7, .98, .85, 2.9, 40), fl = C.burner(root, -.7), kg = C.kg(root, 0xd9483b), dl = C.dial(root, .62, 250, 50, 'kPa'), ch = C.pv('Road in the P–V diagram'); C.stand(root, -.7, .95, 1.8); dl.position.set(2, 2.1, 0); add(root, K.cyl(.045, .045, 1.5, 12), M.metal(), [2, .75, -.1]); add(root, K.cyl(.38, .42, .08, 28), M.dark(), [2, .04, -.1]); let S = {};
      return { chart: ch, dur: () => 6, draw(t, P) { const r = route(P), u = K.clamp(t / 5.5, 0, 1), n = r.length - 1, L = r.slice(1).map((q, i) => Math.abs(q[0] - r[i][0]) / 10 + Math.abs(q[1] - r[i][1]) / 100), tot = L.reduce((a, b) => a + b, 0) || 1; let s = u * tot, i = 0; while (i < n - 1 && s > L[i]) { s -= L[i]; i++; } const f = L[i] ? K.clamp(s / L[i], 0, 1) : 1, V = K.lerp(r[i][0], r[i + 1][0], f), p = K.lerp(r[i][1], r[i + 1][1], f), done = [...r.slice(0, i + 1), [V, p]]; let W = 0; for (let j = 1; j < done.length; j++) W += (done[j][0] - done[j - 1][0]) * (done[j][1] + done[j - 1][1]) / 2; const T0 = p * V * .3; o.put({ h: V * .115, u: (T0 - 200) / 1000, n: 36, s: t * Math.sqrt(T0 / 300) * .8, rodLen: 0 }); kg.size(p / 14); kg.position.set(-.7, o.top + kg.h, 0); fl.set(u < 1 && dU(P) + WK(P) > 0 ? .8 : 0, t); dl.set(p); const U = 1.5 * (p * V - 1000); S = { V, p, W, U, T0 }; ch.draw({ x1: 25, y1: 250, nx: 5, ny: 5, paths: [[C.under(done), null, null, 'rgba(62,224,138,.25)'], ...[0, 1, 2].filter(k => k !== P.k).map(k => [route({ ...P, k }), '#40639a', [6, 8]]), [r, '#ffd24a', null, null, 'your road']], dots: [[v1, p1, '#5ab0ff'], [P.v, P.p, '#ff7d6e'], [V, p, '#ffffff']] }); },
        read: (t, P) => [{ u: F(S.U, 0) + ' J', w: F(S.W, 0) + ' J', q: F(S.U + S.W, 0) + ' J', t: F(S.T0, 0) + ' K' }, t < 5.5 ? 'motion' : 'rest', `ΔU = ${F(dU(P), 0)} J on every road`, `On this road: W = ${F(WK(P), 0)} J, so Q = ${F(dU(P), 0)} + ${F(WK(P), 0)} = ${F(dU(P) + WK(P), 0)} J.`],
        labels: [C.label(() => F(S.V, 0) + ' L', () => [-.7, .98 + S.V * .06, .85], 'amber', 3, 0), C.label(() => F(S.T0, 0) + ' K', () => [.2, 1.1, .5], 'cyan', 2, 0)] };
    }
  });

  C.activity({
    nav: 'Gas on a trolley', title: 'Moving is not hotter', env: 'workshop', cam: { w: 8, h: 4.2, target: [0, 1.55, 0], dir: [.06, .14, 1] },
    explain: 'A box of helium rides on a trolley. The whole box moves fast, but the gas is not hotter for that: internal energy counts only the random motion inside. If the box stops suddenly, the ordered motion becomes random. Then the gas gets warmer.',
    params: [range('v', 'Speed of the trolley', 0, 200, 20, 100, 'm/s'), range('T', 'Temperature of the gas', 200, 600, 50, 300, 'K'), choice('e', 'At the end', [[0, 'It rolls on'], [1, 'It stops suddenly']], 1)],
    reads: { u: 'Internal energy', k: 'Energy of the ride (gas)', t: 'Temperature', s: 'Speed of the atoms' },
    steps: ['Let it roll on. Does U change?', 'Stop it suddenly at 200 m/s.', 'Why do meteors glow?'],
    remember: ['U does not include the motion of the body as a whole.', 'For a gas of single atoms U = 3/2 nRT.', 'Order can turn into disorder: ½Mv² becomes internal energy.', 'The way back never happens by itself.'],
    note: '1 mol of helium (4 g) at 300 K moves inside at about 1370 m/s. All the energy of the ride is taken to stay in the gas. Drawn in slow motion.',
    auto: [[{ v: 100, T: 300, e: 0 }, 'Rolling on: 300 K all the time.'], [{ v: 100, T: 300, e: 1 }, 'Stopped from 100 m/s: 1.6 K warmer.'], [{ v: 200, T: 300, e: 1 }, 'From 200 m/s: 6.4 K warmer.']],
    make(root) {
      const g = C.gas(root, 40, 0xffffff, .06), c = C.group(root), wh = [-1, 1].flatMap(s => [-1, 1].map(z => { const w = C.group(c); w.position.set(s * .75, .22, z * .5); add(w, K.cyl(.22, .22, .1, 28), M.dark(), null, [Math.PI / 2, 0, 0]); add(w, K.box(.3, .05, .12), M.metal()); return w; })), sp = add(root, K.rbox(.35, 1.3, 1.4, .05), M.satin(0xd9483b), [3.45, .65, 0]), ch = C.barsS('Energy of the gas (J)', 0), tr = C.vec3(root, 0x3ee08a, .06); add(root, K.rbox(9, .04, 2, .01), M.satin(0x566274), [0, .0, 0]); add(c, K.rbox(2.2, .14, 1.1, .04), M.satin(0x2f7df0), [0, .5, 0]); add(c, K.box(1.9, 1.5, 1), C.TUBE(), [0, 1.34, 0]).castShadow = false; let S = {};
      return { chart: ch, dur: () => 7, draw(t, P) { const X1 = 2.15, st = 4, u = P.v ? K.clamp(t / st, 0, 1) : 0, stop = P.e && P.v && t >= st, x = !P.v ? 0 : P.e ? -2.6 + (X1 + 2.6) * u : -2.6 + ((t / st) * 4.75) % 5.4, ke = .5 * .004 * P.v * P.v, w = stop ? K.smooth((t - st) / .8) : 0, T0 = P.T + ke * w / 12.471, U = 12.471 * T0; sp.visible = !!P.e; c.position.x = x; wh.forEach(q => { q.rotation.z = -(x + 2.6) / .22; }); g.put(40, [x - .92, x + .92, .62, 2.06, -.46, .46], t * Math.sqrt(T0 / 300) * (1 + w * .15)); C.heatc((T0 - 150) / 500, g.material.color); const L = stop || !P.v ? 0 : .3 + P.v * .005; tr.to([x - L / 2, 2.55, 0], [x + L / 2, 2.55, 0]); S = { U, T0, x, k: stop ? ke * (1 - w) : ke, L }; ch.draw([['internal ÷ 100', U / 100, '#ff9a6b'], ['ride', S.k, '#3ee08a'], ['turned into U', ke * w, '#ffd24a']], 90); },
        read: (t, P) => { const ke = .002 * P.v * P.v; return [{ u: F(S.U, 0) + ' J', k: F(S.k, 1) + ' J', t: F(S.T0, 1) + ' K', s: F(Math.sqrt(3 * C.R * S.T0 / .004), 0) + ' m/s' }, S.L ? 'motion' : 'rest', !P.v ? 'At rest: only internal energy' : S.L ? 'The ride does not warm the gas' : `Stopped: ${F(ke / 12.471, 1)} K warmer`, `½ × 0.004 kg × ${P.v}² = ${F(ke, 1)} J; ÷ 12.47 J/K = ${F(ke / 12.471, 1)} K.`]; },
        labels: [C.label(() => F(S.T0, 1) + ' K', () => [S.x, 1.3, .55], 'amber', 3, 0), C.label(() => S.L ? 'speed of the box' : '', () => [S.x, 2.6, 0], 'cyan', 2, 14)] };
    }
  });
  C.missions(joule, [
    ['Warm 0.2 kg with 4 kJ of work.', P => P.w === 1 && P.E === 4 && near(P.m, .2), { w: 1, E: 4, m: .2 }],
    ['Get the same rise with heat and 0.1 kg of water.', P => P.w === 0 && P.E === 2 && near(P.m, .1), { w: 0, E: 2, m: .1 }],
    ['Find the greatest rise that work can give.', P => P.w === 1 && P.E === 10 && near(P.m, .1), { w: 1, E: 10, m: .1 }],
    ['Find the smallest rise that heat can give.', P => P.w === 0 && P.E === 1 && near(P.m, .5), { w: 0, E: 1, m: .5 }],
    ['Warm 0.3 kg by work by the same amount as 2 kJ warm 0.1 kg.', P => P.w === 1 && P.E === 6 && near(P.m, .3), { w: 1, E: 6, m: .3 }]
  ], { defs: { w: 0, E: 3, m: .4 } });
})();
