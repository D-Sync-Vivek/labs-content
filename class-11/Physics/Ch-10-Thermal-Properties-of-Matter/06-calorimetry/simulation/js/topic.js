/* Unit 6: Calorimetry */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, cw = 4.186, near = (a, b, e = 1e-6) => Math.abs(a - b) < e, tf = P => (P.a * P.x + P.b * P.y) / (P.a + P.b);
  const wm = () => { const w = C.warm(.4); w.transparent = true; w.opacity = .7; w.depthWrite = false; return w; }, mix = {
    nav: 'Mix hot and cold', title: 'Heat lost = heat gained', env: 'studio', cam: { w: 7.4, h: 4.8, target: [.1, 1.95, 0], dir: [.1, .16, 1] },
    explain: 'Pour hot water into cold water. The hot water loses heat, the cold water gains exactly the same amount. With this balance you can predict the temperature of the mixture before you measure it.',
    params: [range('a', 'Hot water', 100, 400, 50, 200, 'g'), range('x', 'Its temperature', 50, 100, 10, 80, '°C'), range('b', 'Cold water', 100, 400, 50, 200, 'g'), range('y', 'Its temperature', 0, 40, 10, 20, '°C')],
    reads: { f: 'Mixture', l: 'Lost by the hot water', g: 'Gained by the cold water', d: 'Fall and rise' },
    steps: ['Mix equal amounts.', 'Take three times as much cold water.', 'Prepare a bath of exactly 40 °C.'],
    remember: ['Principle of calorimetry: heat lost = heat gained.', 'm₁s₁(T₁ − T) = m₂s₂(T − T₂).', 'It holds if no heat escapes: an isolated system.', 'The final value always lies between the two temperatures.'],
    note: 'No heat goes to the vessel or to the room.',
    auto: [[{ a: 200, x: 80, b: 200, y: 20 }, 'Equal amounts: 50 °C.'], [{ a: 100, x: 80, b: 300, y: 20 }, 'Three times as much cold water: 35 °C.'], [{ a: 400, x: 100, b: 100, y: 0 }, 'Much hot water: 80 °C.']],
    make(root) {
      C.bench(root, 6.6, .6, 1.8); const X = -.35, m = wm(), h = wm(), co = C.col(root, .72, m), jg = C.group(root), jw = C.col(jg, .36, h), st = C.dots(root, 60, 0xff7a4a, .045), th = C.thermo(root, 1.5, .6, .1, 2.3, 0, 100, 20).probe([X + .3, .75, .1], [[.9, 2.4, .1], [X + .5, 2.1, .1]]), ch = C.graph('Temperature'); C.pipeV(root, .75, 1.7, X, .6); C.pipeV(jg, .38, 1, 0, 0); add(jg, K.cyl(.38, .38, .03, 32), C.TUBE(), [0, .015, 0]).castShadow = false; add(jg, new T.TorusGeometry(.2, .035, 10, 28), M.satin(0xdfe9f2), [-.5, .5, 0]); let S = {};
      return { chart: ch, dur: () => 7, draw(t, P) { const p = K.clamp((t - .8) / 2, 0, 1), f = tf(P), a = P.a * p, q = (a * P.x + P.b * P.y) / (a + P.b), hh = (P.b + a) * .0018; co.put(X, .63, .63 + hh); C.heatc(q / 100, m.color); C.heatc(P.x / 100, h.color); const go = K.smooth(t / .8), bk = K.smooth((t - 3) / 1); jg.position.set(X - 1.75 + .55 * go - .55 * bk, 1.9 + .95 * go - .95 * bk - 1.27 * (1 - go) - 1.27 * bk, 0); jg.rotation.z = -1.15 * K.smooth((t - .4) / .6) * (1 - bk); jw.put(0, .03, .03 + P.a * (1 - p) * .0021); st.set(p > 0 && p < 1 ? 60 : 0, i => { const u = (i / 60 + t * 1.7) % 1; return [X - .42 + .3 * u, 2.75 - u * u * (2.1 - hh), .03 * Math.sin(i)]; }); th.set(q); S = { q, f, y: th.top(q), Q: cw * P.b * (q - P.y) / 1e3, a }; ch.draw({ x0: 0, x1: 7, y0: 0, y1: 100, nx: 7, ny: 5, xl: 'time', yl: '°C', lines: [[() => P.x, '#ff8a5c', 'hot', [6, 8]], [() => P.y, '#5ab0ff', 'cold', [6, 8]], [u => { const z = P.a * K.clamp((u - .8) / 2, 0, 1); return (z * P.x + P.b * P.y) / (z + P.b); }, '#ffd24a', 'mixture']], dots: [[t, q, '#ffffff']] }); },
        read: (t, P) => [{ f: F(S.q, 1) + ' °C', l: F(cw * S.a * (P.x - S.q) / 1e3, 1) + ' kJ', g: F(S.Q, 1) + ' kJ', d: '−' + F(P.x - S.f, 0) + ' and +' + F(S.f - P.y, 0) + ' °C' }, t < 2.8 ? 'motion' : 'rest', `The mixture reaches ${F(S.f, 1)} °C`, `(${P.a} × ${P.x} + ${P.b} × ${P.y}) ÷ ${P.a + P.b} = ${F(S.f, 1)} °C.`],
        labels: [C.label(() => F(S.q, 0) + ' °C', () => S.y, 'amber', 3, 0)] };
    }
  };
  C.activity(mix);

  const ME = [['Aluminium', 911, 0xd5dde6, 2700], ['Iron', 450, 0x7d8a99, 7870], ['Copper', 386, 0xc77a45, 8960], ['Lead', 128, 0x5f6874, 11340]], fin = P => { const h = P.m / 1e3 * ME[P.k][1], c = P.w / 1e3 * 4180 + .14 * 386; return (h * 100 + c * 20) / (h + c); };
  C.activity({
    nav: 'Hot metal', title: 'The method of mixtures', env: 'lab', cam: { w: 7.2, h: 4.8, target: [.2, 1.95, 0], dir: [.1, .16, 1] },
    explain: 'A metal ball comes from boiling water, so it has 100 °C. Drop it into cool water in a copper vessel, the calorimeter. From the small rise in temperature you can calculate the specific heat capacity of the metal.',
    params: [choice('k', 'Ball of', ME.map((m, i) => [i, m[0]]), 0), choice('m', 'Mass of the ball', [[47, '47 g'], [100, '100 g'], [200, '200 g']], 47), range('w', 'Water', 150, 350, 50, 250, 'g')],
    reads: { f: 'Final temperature', q: 'Heat given by the ball', s: 'Calculated s', n: 'If you forget the vessel' },
    steps: ['Set the textbook case: aluminium, 47 g, 250 g water.', 'Which ball of 200 g warms the water most?', 'How large is the mistake if you forget the vessel?'],
    remember: ['Ball loses: m s (100 − T).', 'Water and vessel gain: (m₁s₁ + m₂s₂)(T − 20).', 'Textbook result: 0.911 kJ/(kg K) for aluminium.', 'A calorimeter has a jacket and a stirrer.'],
    note: 'Copper vessel of 140 g, water and vessel at 20 °C at first. No losses. Water: 4180 J/(kg K).',
    auto: [[{ k: 0, m: 47, w: 250 }, 'Textbook case: 23 °C.'], [{ k: 0, m: 200, w: 250 }, '200 g of aluminium: 31 °C.'], [{ k: 3, m: 200, w: 250 }, '200 g of lead: hardly 2 °C.']],
    make(root) {
      C.bench(root, 6.2, .6, 1.8); const X = -.5, m = C.liq(0x2f8fd8, .7), w = C.col(root, .66, m), cop = new T.MeshStandardMaterial({ color: 0xc77a45, metalness: .5, roughness: .35, side: T.DoubleSide }), ba = add(root, new T.SphereGeometry(1, 36, 24), C.warm(.35, .25)), st = C.stick(root, M.metal(), .012), th = C.thermo(root, 1.4, .6, .1, 2.2, 15, 45, 5).probe([X + .4, .8, .1], [[.85, 2.5, .1], [X + .55, 2.3, .1]]), ch = C.barsS('Heat (J)', 0), col = new T.Color(); add(root, new T.CylinderGeometry(.7, .7, 1.4, 48, 1, true, Math.PI * .27, Math.PI * 1.46), cop, [X, 1.35, 0]); add(root, K.cyl(.7, .7, .04, 44), cop, [X, .63, 0]); add(root, new T.CylinderGeometry(.9, .9, 1.35, 48, 1, true, Math.PI * .27, Math.PI * 1.46), new T.MeshStandardMaterial({ color: 0xf0e2b0, side: T.DoubleSide, roughness: .9 }), [X, 1.29, 0]); let S = {};
      return { chart: ch, dur: () => 7, draw(t, P) { const f = fin(P), dn = K.smooth(t / 1.4), e = t > 6.8 ? 0 : Math.exp(-Math.max(0, t - 1.4) / .9), Tb = f + (100 - f) * e, h = P.w * .0034; const Tw = 20 + (f - 20) * (1 - e); w.put(X, .65, .65 + h); const r = .17 * Math.cbrt(P.m / ME[P.k][3] * 27), y = 3.2 - (3.2 - .68 - r) * dn; ba.scale.setScalar(r); ba.position.set(X, y, 0); ba.material.color.copy(col.set(ME[P.k][2])).lerp(new T.Color(0xff5a2a), .55 * (Tb - 20) / 80); st.to([X, y + r, 0], [X, 3.9, 0]); th.set(Tw); const Q = P.m / 1e3 * ME[P.k][1] * (100 - Tb), qw = P.w / 1e3 * 4180 * (Tw - 20), qc = .14 * 386 * (Tw - 20); S = { f, Tw, Tb, Q, y: th.top(Tw), b: [X, y, 0], r }; ch.draw([['ball gives', Q, '#ff8a5c'], ['water takes', qw, '#5ab0ff'], ['vessel takes', qc, '#e0a060']], P.m / 1e3 * ME[P.k][1] * (100 - f)); },
        read: (t, P) => { const c = (P.w / 1e3 * 4180 + .14 * 386) * (S.f - 20), n = P.w / 1e3 * 4180 * (S.f - 20); return [{ f: F(S.Tw, 1) + ' °C', q: F(S.Q, 0) + ' J', s: F(c / (P.m / 1e3) / (100 - S.f), 0) + ' J/(kg K)', n: F(n / (P.m / 1e3) / (100 - S.f), 0) + ' (too small)' }, t < 1.4 ? 'motion' : 'rest', `Water rises to ${F(S.f, 1)} °C`, `Ball falls by ${F(100 - S.f, 1)} °C, water rises by ${F(S.f - 20, 1)} °C.`]; },
        labels: [C.label(() => F(S.Tb, 0) + ' °C', () => S.b, 'amber', 3, 30), C.label(() => F(S.Tw, 1) + ' °C', () => S.y, 'cyan', 3, 0)] };
    }
  });

  const FO = [['Peanut', 25, 0xc98a4a], ['Bread', 10.5, 0xe0b878], ['Sugar', 16.5, 0xf4f1ea]], ri = P => FO[P.k][1] * P.m * P.e / (P.w / 1e3 * cw);
  C.activity({
    nav: 'Burn a peanut', title: 'How much energy is in food?', env: 'workshop', cam: { w: 6.8, h: 4.8, target: [.2, 1.95, 0], dir: [.1, .12, 1] },
    explain: 'Food labels show energy in kilojoules. You can measure it: burn the food under water and read the thermometer. In a simple set-up much heat escapes, so the result is too small. Laboratories use a closed vessel.',
    params: [choice('k', 'Food', FO.map((f, i) => [i, f[0]]), 0), range('m', 'Mass of the food', .5, 2, .5, 1, 'g', 1), range('w', 'Water', 200, 400, 50, 200, 'g'), choice('e', 'Set-up', [[.4, 'Open'], [1, 'Closed vessel']], .4)],
    reads: { d: 'Rise of the water', q: 'Heat in the water', r: 'Your result', t: 'True value' },
    steps: ['Burn 1 g of peanut in the open.', 'Use the closed vessel.', 'Which food gives most energy for each gram?'],
    remember: ['Energy value = heat gained by the water ÷ mass of the food.', '1 food calorie (kcal) = 4.186 kJ.', 'Fat gives about 37 kJ/g, sugar and starch about 17 kJ/g.', 'Your body needs about 10 000 kJ each day.'],
    note: 'Rounded energy values. In the open set-up 40% of the heat is taken to reach the water. Start at 20 °C.',
    auto: [[{ k: 0, m: 1, w: 200, e: .4 }, 'Open: 12 °C warmer.'], [{ k: 0, m: 1, w: 200, e: 1 }, 'Closed: 30 °C warmer, the true value.'], [{ k: 1, m: 1, w: 200, e: 1 }, 'Bread: less than half.']],
    make(root) {
      C.bench(root, 5.6, .5, 1.6); const X = -.6, m = wm(), w = C.col(root, .5, m), fo = add(root, new T.SphereGeometry(.13, 24, 16), M.satin(0xc98a4a)), fm = FO.map(f => M.satin(f[2])), fl = C.flame(root, X, 1.02, 0, 1.1), th = C.thermo(root, 1, .5, .1, 2.4, 0, 100, 20).probe([X + .2, 1.9, .1], [[.7, 3.1, .1], [X + .35, 3, .1]]), sp = C.steam(root, 40, .025), jk = C.group(root); C.pipeV(root, .53, 1.2, X, 1.75); add(root, K.cyl(.53, .53, .03, 40), M.metal(), [X, 1.75, 0]); add(root, K.cyl(.012, .012, .5, 8), M.metal(), [X, .74, 0]); add(root, K.cyl(.2, .22, .06, 24), M.wood(), [X, .53, 0]); for (const s of [-1, 1]) add(root, K.cyl(.03, .03, 2.6, 12), M.metal(), [X + s * .75, 1.8, -.3]); for (const s of [-1, 1]) C.stick(root, M.metal(), .025).to([X + s * .75, 1.72, -.3], [X + s * .4, 1.72, 0]); const jm = new T.MeshStandardMaterial({ color: 0xaebccb, metalness: .4, roughness: .4, side: T.DoubleSide }); add(jk, new T.CylinderGeometry(.72, .72, 2.5, 48, 1, true, Math.PI * .3, Math.PI * 1.4), jm, [X, 1.78, 0]); add(jk, K.cyl(.74, .74, .06, 44), jm, [X, 3.05, 0]); let S = {};
      return { dur: () => 6, draw(t, P) { const u = K.clamp(t / 5.4, 0, 1), d = ri(P) * u, r = Math.cbrt(P.m) * Math.cbrt(1 - .85 * u); fo.material = fm[P.k]; fo.position.set(X, 1.05, 0); fo.scale.setScalar(r); fl.set(u < 1 ? .5 + P.m * .25 : 0, t); w.put(X, 1.78, 1.78 + P.w * .0026); C.heatc((20 + d) / 100, m.color); th.set(20 + d); jk.visible = P.e === 1; sp.put(P.e < 1 && u < 1 ? .9 : 0, t, X, 1.4, .75, 1.6); S = { d, y: th.top(20 + d) }; },
        read: (t, P) => [{ d: F(S.d, 1) + ' °C', q: F(S.d * P.w / 1e3 * cw, 1) + ' kJ', r: F(FO[P.k][1] * P.e, 1) + ' kJ/g', t: F(FO[P.k][1], 1) + ' kJ/g' }, t < 5.4 ? 'motion' : 'rest', P.e < 1 ? '60% of the heat escaped' : 'All heat went into the water', `${F(P.w / 1e3, 2)} kg × 4.186 × ${F(ri(P), 1)} °C ÷ ${F(P.m, 1)} g = ${F(FO[P.k][1] * P.e, 1)} kJ/g.`],
        labels: [C.label(() => F(20 + S.d, 0) + ' °C', () => S.y, 'amber', 3, 0), C.label('food', () => [X, .95, .15], undefined, 1, -20)] };
    }
  });
  C.missions(mix, [
    ['Mix equal amounts of 80 °C and 20 °C.', P => P.a === P.b && P.x === 80 && P.y === 20, { a: 200, b: 200, x: 80, y: 20 }],
    ['Prepare a mixture of exactly 40 °C.', P => near(tf(P), 40), { a: 100, x: 80, b: 200, y: 20 }],
    ['Get 25 °C from ice-cold water (0 °C) and boiling water.', P => P.x === 100 && P.y === 0 && near(tf(P), 25), { a: 100, x: 100, b: 300, y: 0 }],
    ['Find the hottest possible mixture.', P => P.a === 400 && P.b === 100 && P.x === 100 && P.y === 40, { a: 400, b: 100, x: 100, y: 40 }],
    ['Find the coldest possible mixture.', P => P.a === 100 && P.b === 400 && P.x === 50 && P.y === 0, { a: 100, b: 400, x: 50, y: 0 }]
  ], { defs: { a: 300, x: 70, b: 250, y: 10 } });
})();
