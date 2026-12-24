/* Unit 7: Thermodynamic processes */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, V1 = 24.94, P1 = 100, NM = ['Isothermal', 'Adiabatic', 'Isobaric', 'Isochoric'], CO = ['#3ee0c4', '#ff8a5c', '#ffd24a', '#5ab0ff'];
  /* state after the ratio r: 1 mol of nitrogen from 100 kPa, 300 K */
  const st = (k, r) => k === 0 ? { V: V1 * r, p: P1 / r, T: 300, W: 2494 * Math.log(r) } : k === 1 ? { V: V1 * r, p: P1 * r ** -1.4, T: 300 * r ** -.4, W: 6235.5 * (1 - r ** -.4) } : k === 2 ? { V: V1 * r, p: P1, T: 300 * r, W: 2494 * (r - 1) } : { V: V1, p: P1 * r, T: 300 * r, W: 0 }, dU = s => 20.785 * (s.T - 300), four = {
    nav: 'Four processes', title: 'Keep one thing constant', env: 'lab', cam: { w: 7, h: 5, target: [.2, 2.05, 0], dir: [.1, .14, 1] },
    explain: 'There are four famous ways to change a gas. Isothermal: temperature stays. Adiabatic: no heat passes. Isobaric: pressure stays. Isochoric: volume stays. Choose one, follow it on the diagram, and check the first law.',
    params: [choice('k', 'Process', NM.map((n, i) => [i, n]), 0), range('r', 'Volume ratio (isochoric: pressure ratio)', .5, 2.5, .25, 2, '', 2)],
    reads: { t: 'Temperature', w: 'Work done by the gas', q: 'Heat taken in', u: 'Change of U' },
    steps: ['Double the volume in the first three ways.', 'Which way gives most work? Which least?', 'Compress to one half in the first two ways.'],
    remember: ['Isothermal: PV constant, ΔU = 0, Q = W = μRT ln(V₂/V₁).', 'Adiabatic: PV^γ constant, Q = 0, W = −ΔU.', 'Isobaric: W = P ΔV. Isochoric: W = 0, Q = ΔU.', 'The adiabat is steeper than the isotherm.'],
    note: '1 mol of nitrogen (γ = 1.4), start 100 kPa, 300 K, 24.9 L. All changes are slow enough to be in equilibrium.',
    auto: [[{ k: 0, r: 2 }, 'Isothermal: 1.73 kJ of heat become work.'], [{ k: 1, r: 2 }, 'Adiabatic: it cools to 227 K.'], [{ k: 2, r: 2 }, 'Isobaric: 600 K, 2.49 kJ of work.'], [{ k: 3, r: 2 }, 'Isochoric: 600 K, no work.']],
    make(root) {
      const X = -.7, o = C.gcyl(root, X, 1, .82, 3, 40), fl = C.burner(root, X), kg = C.kg(root, 0xd9483b), ja = add(root, new T.CylinderGeometry(1.02, 1.02, 2.3, 44, 1, true, Math.PI * .3, Math.PI * 1.4), new T.MeshStandardMaterial({ color: 0xf4e6b8, side: T.DoubleSide, roughness: .9 }), [X, 2.12, 0]), ba = add(root, K.cyl(.95, .95, .3, 40), C.warm(.5), [X, .8, 0]), pin = [-1, 1].map(s => add(root, K.cyl(.05, .05, .5, 14), M.paint(0xd9302b), [X + s * .82, 2, 0], [0, 0, Math.PI / 2])), bd = C.board(root, 1.75, 1.2, { legs: 1.3 }), ch = C.pv('P–V diagram'), sg = C.stream(root, 30, 0xff8a3a, .045); C.stand(root, X, .97, 1.95); bd.position.set(2.15, 2.05, 0); let S = {};
      return { chart: ch, dur: () => 6, draw(t, P) { const u = K.smooth(t / 5.2), r = 1 + (P.r - 1) * u, s = st(P.k, r), U = dU(s), Q = U + s.W, e = st(P.k, P.r), Qe = dU(e) + e.W, go = t < 5.2 && Math.abs(Qe) > 1; o.put({ h: s.V * .04, u: (s.T - 150) / 500, n: 40, s: t * Math.sqrt(s.T / 300) * .8, rodLen: 0 }); kg.size(Math.max(.3, s.p / 16)); kg.position.set(X, o.top + kg.h, 0); pin.forEach(q => { q.visible = P.k === 3; q.position.y = o.top + .06; }); ja.visible = P.k === 1; ba.visible = P.k === 0; ba.position.y = .82; C.heatc(.35, ba.material.color); fl.set(P.k > 1 && go && Qe > 0 ? .8 : 0, t); const n = go && P.k !== 1 ? 14 : 0, A = [X - 1.6, 1.2, .3], B = [X - .9, 1.2, .3]; Qe > 0 ? sg.put(n, t, A, B, .4) : sg.put(n, t, B, A, .4); S = { ...s, U, Q, y: o.top, n, inn: Qe > 0 }; bd.set([[F(s.p, 0) + ' kPa', .28, '#ffd24a'], [F(s.V, 1) + ' L', .28, '#5ab0ff'], [F(s.T, 0) + ' K', .28, '#ff9a6b']]); const c = k => k === 3 ? [[V1, 50], [V1, 250]] : C.curve(x => st(k, x / V1).p, V1 * .5, V1 * 2.5), my = k => k === 3 ? [[V1, 100], [V1, s.p]] : C.curve(x => st(k, x / V1).p, V1, Math.abs(s.V - V1) < .01 ? V1 + .01 : s.V); ch.draw({ x1: 70, y1: 300, nx: 7, ny: 6, paths: [[P.k === 3 ? [] : C.under(my(P.k)), null, null, 'rgba(62,224,138,.25)'], ...[0, 1, 2, 3].map(k => [c(k), CO[k] + (k === P.k ? '66' : '55'), [6, 8]]), [my(P.k), CO[P.k], null, null, NM[P.k]]], dots: [[V1, 100, '#5ab0ff'], [s.V, s.p, '#ffffff']] }); },
        read: (t, P) => { const e = st(P.k, P.r); return [{ t: F(S.T, 0) + ' K', w: num(S.W / 1e3, 2) + ' kJ', q: num(P.k === 1 ? 0 : S.Q / 1e3, 2) + ' kJ', u: num(S.U / 1e3, 2) + ' kJ' }, t < 5.2 ? 'motion' : 'rest', P.r === 1 ? 'No change yet' : ['Temperature stays at 300 K', 'No heat passes', 'Pressure stays at 100 kPa', 'Volume stays: no work'][P.k], P.k === 0 ? `W = 2494 J × ln ${F(P.r, 2)} = ${num(e.W, 0)} J.` : P.k === 1 ? `T = 300 × ${F(P.r, 2)}^(−0.4) = ${F(e.T, 0)} K.` : P.k === 2 ? `W = 100 kPa × ${num(e.V - V1, 1)} L = ${num(e.W, 0)} J.` : `Q = 20.8 × ${num(e.T - 300, 0)} K = ${num(dU(e), 0)} J.`]; },
        labels: [C.label(() => S.n ? (S.inn ? 'heat in' : 'heat out') : '', () => [X - 1.35, 1.5, .3], 'amber', 3, 8), C.label(() => ja.visible ? 'foam jacket' : pin[0].visible ? 'locked' : '', () => [X + .95, 2.3, .4], 'cyan', 2, 10)] };
    }
  };
  C.activity(four);

  const GM = [['Helium', 5 / 3], ['Nitrogen', 1.4], ['Carbon dioxide', 1.29]];
  C.activity({
    nav: 'Slow against fast', title: 'Isotherm and adiabat', env: 'studio', cam: { w: 7.6, h: 4.8, target: [0, 1.95, 0], dir: [.08, .14, 1] },
    explain: 'Two equal cylinders are pushed together to the same volume. The left one stands in a large water bath and keeps 300 K. The right one is wrapped in foam. Its gas gets hot, so its pressure climbs more steeply.',
    params: [range('r', 'Final volume, part of the start', .2, 1, .1, .5, '', 1), choice('g', 'Gas', GM.map((q, i) => [i, q[0]]), 1)],
    reads: { a: 'Pressure, isothermal', b: 'Pressure, adiabatic', t: 'Temperature on the right', w: 'Work on the left / right' },
    steps: ['Compress to one half.', 'Compare helium and carbon dioxide.', 'Which cylinder needs more work? Why?'],
    remember: ['Isothermal: P₂ = P₁ V₁/V₂.', 'Adiabatic: P₂ = P₁ (V₁/V₂)^γ, T₂ = T₁ (V₁/V₂)^(γ−1).', 'A large γ makes the adiabat steep.', 'Rising air expands almost adiabatically: that is why mountains are cold.'],
    note: '1 mol of gas, start 300 K and 100 kPa in both cylinders.',
    auto: [[{ r: .5, g: 1 }, 'One half: 200 kPa against 264 kPa.'], [{ r: .2, g: 1 }, 'One fifth: 500 kPa against 952 kPa.'], [{ r: .5, g: 0 }, 'Helium: 476 K on the right.']],
    make(root) {
      C.bench(root, 6.8, .6, 1.9); const X = [-1.65, 1.35], o = X.map(x => C.gcyl(root, x, .68, .72, 2.5, 36)), wa = C.pool(root, C.liq(0x2f8fd8, .3)), hd = X.map(() => add(root, K.rbox(.9, .1, .2, .04), M.dark())), ar = X.map(() => C.vec3(root, 0x3ee08a, .07).over()), ch = C.pv('Isotherm and adiabat'); add(root, new T.CylinderGeometry(.92, .92, 2.3, 44, 1, true, Math.PI * .3, Math.PI * 1.4), new T.MeshStandardMaterial({ color: 0xf4e6b8, side: T.DoubleSide, roughness: .9 }), [X[1], 1.78, 0]); const tk = C.tank(root, 2.3, 2, 1.7, X[0], .6); wa.put(X[0] - 1.1, X[0] + 1.1, .68, 2.35, 1.6); let S = {};
      return { chart: ch, dur: () => 6, draw(t, P) { const r = 1 + (P.r - 1) * K.smooth(t / 5), G = GM[P.g][1], a = 100 / r, b = 100 * r ** -G, T2 = 300 * r ** (1 - G), W1 = -2494 * Math.log(r), W2 = 2494 / (G - 1) * (T2 / 300 - 1); o.forEach((c, i) => { c.put({ h: 2 * r, u: ((i ? T2 : 300) - 200) / 500, n: 34, s: t * Math.sqrt((i ? T2 : 300) / 300) * .7, rodLen: .5 }); hd[i].position.set(X[i], c.top + .5, 0); const L = .15 + (i ? b : a) * .0011; ar[i].to([X[i], c.top + .6 + L, 0], [X[i], c.top + .6, 0]); }); S = { a, b, T2, W1, W2, r, y: o.map(c => c.top) }; const ym = 100 * P.r ** -G > 1000 ? 1500 : 1000; ch.draw({ x1: 30, y1: ym, nx: 6, ny: 5, paths: [[C.curve(v => 100 * V1 / v, V1 * .18, V1), '#3ee0c4', null, null, 'isothermal'], [C.curve(v => 100 * (V1 / v) ** G, V1 * .18, V1), '#ff8a5c', null, null, 'adiabatic']], dots: [[V1 * r, a, '#ffffff'], [V1 * r, b, '#ffffff']] }); },
        read: (t, P) => [{ a: F(S.a, 0) + ' kPa', b: F(S.b, 0) + ' kPa', t: F(S.T2, 0) + ' K', w: F(S.W1 / 1e3, 2) + ' / ' + F(S.W2 / 1e3, 2) + ' kJ' }, t < 5 ? 'motion' : 'rest', P.r === 1 ? 'Same start' : `The adiabatic pressure is ${F(P.r ** (1 - GM[P.g][1]), 2)} times higher`, `100 × ${F(1 / P.r, 2)}^${F(GM[P.g][1], 2)} = ${F(100 * P.r ** -GM[P.g][1], 0)} kPa against ${F(100 / P.r, 0)} kPa.`],
        labels: [C.label('300 K, water bath', () => [X[0], .8, .9], 'cyan', 2, 0), C.label(() => F(S.T2, 0) + ' K, foam', () => [X[1], .8, .9], 'amber', 3, 0)] };
    }
  });

  const cyc = P => [[10, P.a], [P.v, P.a], [P.v, 100], [10, 100]];
  C.activity({
    nav: 'Round trip', title: 'The area is the work', env: 'workshop', cam: { w: 7, h: 4.8, target: [.2, 1.95, 0], dir: [.1, .14, 1] },
    explain: 'The gas makes a round trip and comes back to its first state. Its internal energy is the same as before. But it has done work: the area inside the loop. Go round the other way, and you must do the work.',
    params: [range('a', 'Upper pressure', 100, 300, 50, 200, 'kPa'), range('v', 'Large volume', 10, 30, 5, 20, 'L'), choice('d', 'Direction', [[1, 'Clockwise'], [-1, 'Anticlockwise']], 1)],
    reads: { w: 'Work in one round trip', q: 'Heat, in total', u: 'Change of U', n: 'Now' },
    steps: ['Go round 100–200 kPa and 10–20 L.', 'Double the area.', 'Reverse the direction.'],
    remember: ['Cyclic process: ΔU = 0, so Q = W.', 'Clockwise loop: a heat engine, W > 0.', 'Anticlockwise loop: a refrigerator or heat pump, W < 0.', 'Work = area enclosed in the P–V diagram.'],
    note: 'About 0.4 mol of a gas of single atoms. Lower pressure 100 kPa, small volume 10 L. 1 kPa × 1 L = 1 J.',
    auto: [[{ a: 200, v: 20, d: 1 }, 'Clockwise: +1000 J.'], [{ a: 300, v: 30, d: 1 }, 'Larger loop: +4000 J.'], [{ a: 200, v: 20, d: -1 }, 'Anticlockwise: −1000 J.']],
    make(root) {
      const X = -.7, o = C.gcyl(root, X, .98, .85, 2.9, 40), hb = add(root, K.cyl(.98, .98, .3, 40), C.warm(.5), [X, .8, 0]), kg = C.kg(root, 0xd9483b), dl = C.dial(root, .62, 400, 100, 'kPa'), ch = C.pv('Round trip'); C.stand(root, X, .65, 1.8); dl.position.set(2, 2.1, 0); add(root, K.cyl(.045, .045, 1.5, 12), M.metal(), [2, .75, -.1]); add(root, K.cyl(.38, .42, .08, 28), M.dark(), [2, .04, -.1]); let S = {};
      return { chart: ch, dur: () => 9, draw(t, P) { let c = cyc(P); c = P.d > 0 ? [c[3], c[0], c[1], c[2], c[3]] : [c[3], c[2], c[1], c[0], c[3]]; const w = K.clamp(t / 8.4, 0, 1) * 4, i = Math.min(3, Math.floor(w)), f = w - i, V = K.lerp(c[i][0], c[i + 1][0], f), p = K.lerp(c[i][1], c[i + 1][1], f), dn = [...c.slice(0, i + 1), [V, p]]; let W = 0; for (let j = 1; j < dn.length; j++) W += (dn[j][0] - dn[j - 1][0]) * (dn[j][1] + dn[j - 1][1]) / 2; const T0 = p * V * .3, dq = 1.5 * (c[i + 1][1] * c[i + 1][0] - c[i][1] * c[i][0]) + (c[i + 1][0] - c[i][0]) * p, ac = w < 4 && Math.abs(dq) > 1; o.put({ h: V * .075, u: (T0 - 200) / 1400, n: 36, s: t * Math.sqrt(T0 / 300) * .7, rodLen: 0 }); kg.size(p / 16); kg.position.set(X, o.top + kg.h, 0); C.heatc(!ac ? .5 : dq > 0 ? 1 : 0, hb.material.color); dl.set(p); S = { W, p, V, T0, h: !ac ? 'at the end' : dq > 0 ? 'heat goes in' : 'heat goes out', ac, dq }; ch.draw({ x1: 40, y1: 400, nx: 4, ny: 4, paths: [[c, null, null, P.d > 0 ? 'rgba(62,224,138,.25)' : 'rgba(255,125,110,.25)'], [c, '#40639a', [6, 8]], [dn, '#ffd24a']], dots: [[V, p, '#ffffff']] }); },
        read: (t, P) => { const A = (P.a - 100) * (P.v - 10); return [{ w: num(P.d * A, 0) + ' J', q: num(P.d * A, 0) + ' J', u: '0 after the trip', n: S.h }, t < 8.4 ? 'motion' : 'rest', !A ? 'No area, no work' : P.d > 0 ? `The gas does ${F(A, 0)} J` : `You do ${F(A, 0)} J`, `(${P.a} − 100) kPa × (${P.v} − 10) L = ${F(A, 0)} J.`]; },
        labels: [C.label(() => S.ac ? (S.dq > 0 ? 'hot plate' : 'cold plate') : '', () => [X, .8, 1], 'amber', 3, 0), C.label(() => F(S.T0, 0) + ' K', () => [X, .98 + S.V * .04, .85], 'cyan', 2, 0)] };
    }
  });
  C.missions(four, [
    ['Double the volume at constant temperature.', P => P.k === 0 && P.r === 2, { k: 0, r: 2 }],
    ['Cool the gas without taking any heat away, with twice the volume.', P => P.k === 1 && P.r === 2, { k: 1, r: 2 }],
    ['Reach 600 K without any work.', P => P.k === 3 && P.r === 2, { k: 3, r: 2 }],
    ['Find the process that does most work.', P => P.k === 2 && P.r === 2.5, { k: 2, r: 2.5 }],
    ['Heat the gas by compression only, to one half of the volume.', P => P.k === 1 && P.r === .5, { k: 1, r: .5 }]
  ], { defs: { k: 0, r: 1.5 } });
})();
