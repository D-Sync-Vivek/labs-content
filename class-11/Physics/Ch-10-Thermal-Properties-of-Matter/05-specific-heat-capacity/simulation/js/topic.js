/* Unit 5: Specific heat capacity */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, SU = [['Water', 4186, 0x2f8fd8], ['Aluminium', 900, 0xd5dde6], ['Iron', 450, 0x7d8a99], ['Copper', 386, 0xc77a45], ['Lead', 128, 0x5f6874]], dT = P => P.Q * 1e3 / P.m / SU[P.k][1], heat = {
    nav: 'Same heat', title: 'Who gets hot quickly?', env: 'lab', cam: { w: 7.2, h: 4.8, target: [.2, 1.95, 0], dir: [.1, .14, 1] },
    explain: 'Give the same heat to one kilogram of different substances. Lead becomes hot at once, water hardly warms up. The specific heat capacity tells how much heat one kilogram needs for one degree.',
    params: [choice('k', 'Substance', SU.map((s, i) => [i, s[0]]), 0), range('m', 'Mass', 1, 3, 1, 1, 'kg'), range('Q', 'Heat supplied', 3, 30, 3, 9, 'kJ')],
    reads: { d: 'Rise in temperature', t: 'Temperature', c: 'Specific heat capacity', h: 'Heat capacity of the body' },
    steps: ['Heat all five substances with 9 kJ.', 'Double the mass of aluminium.', 'How much heat gives 1 kg of water the rise that 9 kJ give to aluminium?'],
    remember: ['ΔQ = m s ΔT, s in J/(kg K).', 'Water: 4186 J/(kg K), the largest of common substances.', 'Heat capacity S = m s belongs to the whole body.', 'Water is a good coolant and a good store of heat.'],
    note: 'Start at 20 °C, no losses. Lead would melt at 327 °C.',
    auto: [[{ k: 0, m: 1, Q: 9 }, 'Water: 2 °C.'], [{ k: 1, m: 1, Q: 9 }, 'Aluminium: 10 °C.'], [{ k: 3, m: 1, Q: 9 }, 'Copper: 23 °C.'], [{ k: 4, m: 1, Q: 9 }, 'Lead: 70 °C.']],
    make(root) {
      C.stand(root, -.4, .95, 1.7); const X = -.4, fl = C.burner(root, X), th = C.thermo(root, 1.45, .3, .2, 2.7, 0, 280, 40).probe([X + .1, 1.12, .1], [[.95, 1.2, .3], [.3, 1.25, .3]]), ms = SU.map(s => { const m = C.warm(.45, .15); return s[0] === 'Water' ? C.col(root, .7, C.liq()) : add(root, new T.BoxGeometry(1, 1, 1), m); }), be = C.group(root), ch = C.barsS('Rise for the same heat and mass (°C)', 1), col = new T.Color(); C.pipeV(be, .72, 1.6, X, .95); let S = {};
      return { chart: ch, dur: () => 4.4, draw(t, P) { const u = K.clamp(t / 4, 0, 1), d = dT(P) * u, s = .62 * Math.cbrt(P.m); ms.forEach((m, i) => { m.visible = i === P.k; }); be.visible = P.k === 0; if (P.k === 0) ms[0].put(X, .97, .97 + P.m * .42); else { const m = ms[P.k], q = s * [1, 1.35, .95, .92, .85][P.k]; C.bx(m, X - q / 2, X + q / 2, .95, .95 + q, q); m.material.color.copy(col.set(SU[P.k][2])).lerp(new T.Color(0xff4a20), K.clamp(d / 260, 0, .8)); } fl.set(u < 1 ? .8 : 0, t); th.set(20 + d); S = { d, y: th.top(20 + d) }; ch.draw(SU.map((q, i) => [q[0], P.Q * 1e3 / P.m / q[1], i === P.k ? '#ffd24a' : '#40639a']), P.Q * 1e3 / P.m / 128); },
        read: (t, P) => [{ d: F(S.d, 1) + ' °C', t: F(20 + S.d, 1) + ' °C', c: SU[P.k][1] + ' J/(kg K)', h: F(P.m * SU[P.k][1], 0) + ' J/K' }, 'rest', `${SU[P.k][0]}: ${F(dT(P), 1)} °C warmer`, `ΔT = ${P.Q} 000 J ÷ (${P.m} kg × ${SU[P.k][1]}) = ${F(dT(P), 1)} °C.`],
        labels: [C.label(() => F(20 + S.d, 0) + ' °C', () => S.y, 'amber', 3, 0)] };
    }
  };
  C.activity(heat);

  const UN = [['Metal A', 900, 'aluminium', 0xd5dde6], ['Metal B', 450, 'iron', 0x7d8a99], ['Metal C', 386, 'copper', 0xc77a45]], up = P => P.W * P.t * 60 * (P.i ? 1 : .8) / UN[P.k][1];
  C.activity({
    nav: 'Measure it', title: 'Find the unknown metal', env: 'workshop', cam: { w: 7.4, h: 4.6, target: [.2, 1.85, 0], dir: [.1, .16, 1] },
    explain: 'An electric heater sits in a block of 1 kg. You know its power and the time, so you know the heat. Read the rise in temperature and calculate the specific heat capacity. Which metal is it? Try it also without the foam jacket.',
    params: [choice('k', 'Block', UN.map((m, i) => [i, m[0]]), 0), range('W', 'Power of the heater', 20, 60, 10, 50, 'W'), range('t', 'Heating time', 2, 10, 1, 6, 'min'), choice('i', 'Foam jacket', [[1, 'On'], [0, 'Off']], 1)],
    reads: { q: 'Electrical energy', d: 'Rise in temperature', c: 'Calculated s', n: 'It is probably' },
    steps: ['Find out which metal A, B and C are.', 'Take the jacket off. Is the calculated value too large or too small?', 'Why is a short experiment at low temperature more exact?'],
    remember: ['Heat = power × time.', 's = P t/(m ΔT).', 'Losses make the rise too small, so the calculated s is too large.', 'Good insulation or a correction is needed.'],
    note: 'Block of 1 kg, start at 20 °C. Without the jacket 20% of the heat is taken as lost.',
    auto: [[{ k: 0, W: 50, t: 6, i: 1 }, 'Block A: 20 °C warmer, s = 900.'], [{ k: 1, W: 50, t: 6, i: 1 }, 'Block B: 40 °C warmer.'], [{ k: 0, W: 50, t: 6, i: 0 }, 'No jacket: the result is 25% too large.']],
    make(root) {
      C.bench(root, 6.6, .6, 1.8); const X = -1, bl = add(root, K.cyl(.55, .55, 1.1, 48), C.warm(.4, .2), [X, 1.25, 0]), ja = add(root, new T.CylinderGeometry(.78, .78, 1.2, 48, 1, false, Math.PI * .28, Math.PI * 1.44), M.satin(0xf0e2b0), [X, 1.22, 0]), he = add(root, K.cyl(.07, .07, 1.1, 20), M.metal(0xc9d3de, .3), [X - .2, 1.75, 0]), th = C.thermo(root, X + 1.35, .6, .15, 2, 0, 120, 20).probe([X + .25, 1.75, 0], [[X + 1, 2.3, .1], [X + .35, 2.15, 0]]), bd = C.board(root, 1.5, .95, {}), wv = C.steam(root, 30, .022), w = [0, 1].map(i => C.stick(root, M.paint(i ? 0x1b6fd0 : 0xd9302b), .025)); bd.position.set(1.95, 1.4, .1); add(root, K.rbox(1.75, 1.2, .6, .05), M.satin(0x24334f), [1.95, 1.4, -.28]); w[0].to([X - .22, 2.3, 0], [1.6, 2.75, -.2]); w[1].to([X - .18, 2.3, 0], [2.2, 2.65, -.2]); C.stick(root, M.paint(0xd9302b), .025).to([1.6, 2.75, -.2], [1.6, 2, -.2]); C.stick(root, M.paint(0x1b6fd0), .025).to([2.2, 2.65, -.2], [2.2, 2, -.2]); ja.material.side = T.DoubleSide; const col = new T.Color(); let S = {};
      return { dur: () => 5, draw(t, P) { const u = K.clamp(t / 4.6, 0, 1), d = up(P) * u; bl.material.color.copy(col.set(UN[P.k][3])).lerp(new T.Color(0xff5a2a), K.clamp(d / 150, 0, .7)); ja.visible = !!P.i; th.set(20 + d); wv.put(!P.i && d > 3 ? .8 : 0, t, X, 1.85, .6, .9); S = { d, E: P.W * P.t * 60 * u, y: th.top(20 + d) }; bd.set([[P.W + ' W', .32, '#ffd24a'], [F(P.t * u, 1) + ' min', .24, '#9db0ce']]); },
        read: (t, P) => { const s = P.W * P.t * 60 / up(P), g = Math.abs(s - 900) < 40 ? 'aluminium' : Math.abs(s - 450) < 20 ? 'iron' : Math.abs(s - 386) < 20 ? 'copper' : 'not clear: heat was lost'; return [{ q: F(S.E / 1e3, 1) + ' kJ', d: F(S.d, 1) + ' °C', c: F(s, 0) + ' J/(kg K)', n: g }, t < 4.6 ? 'motion' : 'rest', P.i ? `s = ${F(s, 0)} J/(kg K)` : `Too large: ${F(s, 0)} J/(kg K)`, `${P.W} W × ${P.t * 60} s ÷ (1 kg × ${F(up(P), 1)} °C) = ${F(s, 0)}.`]; },
        labels: [C.label(() => F(20 + S.d, 0) + ' °C', () => S.y, 'amber', 3, 0), C.label('heater', () => [X - .2, 2.25, 0], undefined, 1, 14)] };
    }
  });

  const land = h => 27 + 9 * Math.sin((h - 9) / 24 * 2 * Math.PI), sea = h => 26 + 1.2 * Math.sin((h - 11) / 24 * 2 * Math.PI);
  C.activity({
    nav: 'Beach day', title: 'Hot sand, cool sea', env: 'sea', cam: { w: 7.8, h: 4.8, target: [0, 1.8, 0], dir: [.08, .2, 1] },
    explain: 'The sun shines equally on sand and sea. The sand burns your feet, the water stays cool. Water needs much more heat for each degree, and it shares the heat with deeper layers. At night the land cools quickly.',
    params: [range('h', 'Time of day', 6, 30, 1, 14, 'h')],
    reads: { l: 'Sand', s: 'Sea', d: 'Difference', w: 'The breeze blows' },
    steps: ['Compare 14 h with 2 h at night (26).', 'When are sand and sea equally warm?', 'Why do towns by the sea have mild winters?'],
    remember: ['Specific heat capacity: water 4186, sand about 800 J/(kg K).', 'By day: warm air rises over the land, a cool sea breeze follows.', 'At night the wind turns: land breeze.', 'Large lakes and seas keep the climate mild.'],
    note: 'Typical course of a warm day; 24 to 30 h means midnight to 6 in the morning. Temperatures are a model.',
    auto: [[{ h: 15 }, 'Afternoon: sea breeze.'], [{ h: 27 }, '3 at night: land breeze.'], [{ h: 9 }, '9 in the morning: nearly equal, no wind.']],
    make(root) {
      const sa = C.warm(1), wa = C.warm(.15), sl = add(root, new T.BoxGeometry(1, 1, 1), sa), sw = add(root, new T.BoxGeometry(1, 1, 1), wa), sun = add(root, new T.SphereGeometry(.28, 32, 20), new T.MeshBasicMaterial({ color: 0xffd84a, toneMapped: false })), mo = add(root, new T.SphereGeometry(.2, 32, 20), new T.MeshBasicMaterial({ color: 0xe8eef8 })), a = C.thermo(root, -2.95, .55, .55, 1.6, 10, 40, 10), b = C.thermo(root, 2.75, .55, .55, 1.6, 10, 40, 10), ar = Array.from({ length: 4 }, () => C.vec3(root, 0xffffff, .05).over()), ch = C.graph('Sand and sea during a day'), pe = C.person(root, 'observer', 0); C.bx(sl, -3.4, 0, .05, .6, 1.8); C.bx(sw, 0, 3.4, .05, .5, 1.8); add(root, K.cyl(.02, .02, 1.2, 10), M.wood(), [-1.9, 1.2, -.3]); add(root, new T.ConeGeometry(.6, .3, 24), M.paint(0xd9483b), [-1.9, 1.85, -.3]); sun.castShadow = mo.castShadow = false; let S = {};
      return { chart: ch, dur: () => 5, draw(t, P) { const h = 6 + (P.h - 6) * K.smooth(t / 3.6), l = land(h), s = sea(h), d = l - s; sa.color.setRGB(.86, .74 - .012 * (l - 18), .48 - .012 * (l - 18)); wa.color.setRGB(.12, .42, .72); a.set(l); b.set(s); const w = (h - 6) / 12 * Math.PI; sun.visible = h < 18; mo.visible = h >= 18; const p = q => [-Math.cos(q) * 3, 2.3 + Math.sin(q) * 1.4, -1.2]; sun.position.set(...p(w)); mo.position.set(...p(w - Math.PI)); pe.put(-1.1, .6, -.1, { face: 0 }); const L = K.clamp(d * .09, -.9, .9); ar.forEach((v, i) => { const q = ((t * .35 + i * .25) % 1 - .5) * 1.4 * -Math.sign(d); const x = .3 + q; v.to([x + L / 2, 1 + i * .16, .5], [x - L / 2, 1 + i * .16, .5]); if (Math.abs(d) < 1.8) v.visible = false; }); S = { l, s, d, h, A: a.top(l), B: b.top(s) }; ch.draw({ x0: 6, x1: 30, y0: 10, y1: 40, nx: 4, ny: 3, xl: 'time (h)', yl: '°C', lines: [[land, '#ffb05c', 'sand'], [sea, '#5ab0ff', 'sea']], dots: [[h, l, '#ffffff'], [h, s, '#ffffff']] }); },
        read: (t, P) => { const d = land(P.h) - sea(P.h); return [{ l: F(S.l, 1) + ' °C', s: F(S.s, 1) + ' °C', d: F(Math.abs(S.d), 1) + ' °C', w: S.d > 1.8 ? 'from sea to land' : S.d < -1.8 ? 'from land to sea' : 'hardly at all' }, 'motion', d > 1.8 ? 'Sea breeze' : d < -1.8 ? 'Land breeze' : 'Calm: nearly equal temperatures', `${P.h > 24 ? P.h - 24 + ' h at night' : P.h + ' h'}: sand ${F(land(P.h), 1)} °C, sea ${F(sea(P.h), 1)} °C.`]; },
        labels: [C.label(() => F(S.l, 0) + ' °C', () => S.A, 'amber', 3, 0), C.label(() => F(S.s, 0) + ' °C', () => S.B, 'cyan', 3, 0), C.label(() => Math.abs(S.d) > 1.8 ? 'wind' : '', () => [.3, 1.6, .5], undefined, 2, 16)] };
    }
  });
  C.missions(heat, [
    ['Warm 1 kg of aluminium by exactly 10 °C.', P => P.k === 1 && P.m === 1 && P.Q === 9, { k: 1, m: 1, Q: 9 }],
    ['Warm 2 kg of iron by exactly 10 °C.', P => P.k === 2 && P.m === 2 && P.Q === 9, { k: 2, m: 2, Q: 9 }],
    ['Find the greatest rise that is possible.', P => P.k === 4 && P.m === 1 && P.Q === 30, { k: 4, m: 1, Q: 30 }],
    ['Find the smallest rise that is possible.', P => P.k === 0 && P.m === 3 && P.Q === 3, { k: 0, m: 3, Q: 3 }],
    ['Make 3 kg of aluminium 10 °C warmer.', P => P.k === 1 && P.m === 3 && P.Q === 27, { k: 1, m: 3, Q: 27 }]
  ], { defs: { k: 3, m: 2, Q: 12 } });
})();
