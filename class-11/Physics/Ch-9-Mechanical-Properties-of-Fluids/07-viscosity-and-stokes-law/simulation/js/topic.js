/* Unit 7: Viscosity and Stokes' law */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, G = 9.8;
  const LQ = [['Water', .001, 0x2f8fd8], ['Engine oil', .113, 0xe0a92e], ['Glycerine', .83, 0x9fd8c0]];
  C.activity({
    nav: 'Sliding layers', title: 'Friction inside a liquid', env: 'lab', cam: { w: 7.6, h: 4.4, target: [.2, 1.6, 0], dir: [.16, .2, 1] },
    explain: 'A thin layer of liquid lies between two plates. The lower plate rests, the upper one is pulled. The liquid sticks to both plates, so its layers slide over each other like a pack of cards. This inner friction is viscosity.',
    params: [choice('k', 'Liquid', LQ.map((l, i) => [i, l[0]]), 2), range('v', 'Speed of the upper plate', 1, 10, 1, 5, 'cm/s'), range('l', 'Thickness of the layer', .5, 2, .5, 1, 'mm', 1)],
    reads: { f: 'Force needed', s: 'Shearing stress F/A', g: 'Strain rate v/l', e: 'Viscosity η' },
    steps: ['Compare water and glycerine.', 'Halve the thickness of the layer.', 'What happens to the force if you pull twice as fast?'],
    remember: ['η = (F/A)/(v/l): shearing stress ÷ strain rate.', 'Unit: poiseuille, 1 Pl = 1 Pa s.', 'The layers move faster the closer they are to the moving plate.', 'Warm liquids flow more easily; in gases the viscosity rises with temperature.'],
    note: 'Plate area 0.10 m². The thickness is drawn hugely enlarged. Arrow for the force: square root scale.',
    auto: [[{ k: 2, v: 5, l: 1 }, 'Glycerine: 4.2 N.'], [{ k: 0, v: 5, l: 1 }, 'Water: only 0.005 N.'], [{ k: 2, v: 10, l: .5 }, 'Twice as fast, half as thick: four times the force.']],
    make(root) {
      const n = 8, Y0 = .95, ly = LQ.map(q => Array.from({ length: n }, (_, i) => add(root, K.box(3.6, 1, 1.5), new T.MeshStandardMaterial({ color: new T.Color(q[2]).multiplyScalar(i % 2 ? .8 : 1), transparent: true, opacity: .85, roughness: .25 })))), up = add(root, K.rbox(3.7, .14, 1.6, .02), M.satin(0x9fb0c2)), f = C.force(root, 0x3ee08a, () => F(S.f, S.f < .1 ? 3 : 1) + ' N', .07), ar = Array.from({ length: n + 1 }, () => C.vec3(root, 0xff7d6e, .035).over()); add(root, K.rbox(5, .16, 1.9, .03), M.satin(0x566274), [0, Y0 - .08, 0]); C.bench(root, 5.6, Y0 - .16, 2); let S = { f: 0 };
      return { dur: () => 5, draw(t, P) { const h = .55 + P.l * .45, X = P.v * .022 * t, d = h / n; ly.forEach((a, k) => a.forEach((m, i) => { m.visible = k === P.k; m.scale.y = d * .96; m.position.set(-.5 + X * (i + .5) / n, Y0 + d * (i + .5), 0); })); up.position.set(-.5 + X, Y0 + h + .07, 0); S = { f: LQ[P.k][1] * .1 * P.v / 100 / (P.l / 1000), h, X }; f.put(-.5 + X + 1.9, Y0 + h + .07, 0, .12 + Math.sqrt(S.f) * .22, 0); ar.forEach((a, i) => { const u = i / n; a.to([-1.8, Y0 + h * u, .82], [-1.8 + u * (.2 + P.v * .1), Y0 + h * u, .82]); if (!i) a.visible = false; }); },
        read: (t, P) => [{ f: F(S.f, S.f < .1 ? 4 : 2) + ' N', s: F(S.f / .1, S.f < .1 ? 3 : 1) + ' Pa', g: F(P.v * 10 / P.l, 0) + ' per s', e: F(LQ[P.k][1], 3) + ' Pa s' }, 'motion', `${LQ[P.k][0]}: ${F(S.f, S.f < .1 ? 4 : 2)} N`, `F = ηAv/l = ${LQ[P.k][1]} × 0.10 × ${F(P.v / 100, 2)} ÷ ${F(P.l / 1000, 4)} = ${F(S.f, S.f < .1 ? 4 : 2)} N.`],
        labels: [f.lab('cyan', 3, 12), C.label('speed of the layers', () => [-2.75, Y0 + S.h * .75, .82], 'amber', 2, 0), C.label('at rest', () => [1.9, Y0 - .08, .95], undefined, 1, -12)] };
    }
  });

  const BA = [['Steel', 7800, 0xb9c8d8], ['Copper', 8900, 0xc77a45], ['Glass', 2500, 0x8fe0d0], ['Air bubble', 1.2, 0xffffff]], ME = [['Oil', 1500, .99, 0xe0a92e], ['Glycerine', 1260, .83, 0x9fd8c0]], vt = P => 2 / 9 * (P.r / 1000) ** 2 * (BA[P.k][1] - ME[P.o][1]) * G / ME[P.o][2], fall = {
    nav: 'Falling ball', title: 'A ball that stops speeding up', env: 'lab', cam: { w: 6.8, h: 5, target: [.6, 2.1, 0], dir: [.06, .08, 1] },
    explain: 'A small ball sinks in a thick liquid. The liquid drags it back, more and more the faster it goes. Very soon the drag and the buoyancy balance the weight. From then on the ball falls with a constant terminal velocity.',
    params: [choice('k', 'Ball', BA.map((b, i) => [i, b[0]]), 1), range('r', 'Radius', 1, 3, .5, 2, 'mm', 1), choice('o', 'Liquid', ME.map((m, i) => [i, m[0]]), 0)],
    reads: { v: 'Terminal velocity', t: 'Time for 50 cm', d: 'Drag 6πηrv', w: 'Weight of the ball' },
    steps: ['Set the textbook case: copper, 2.0 mm, oil.', 'Double the radius from 1.5 to 3 mm.', 'Release an air bubble. Where does it go?'],
    remember: ['Stokes\' law: drag F = 6πηrv.', 'Terminal velocity v = 2r²(ρ − σ)g/(9η).', 'Twice the radius: four times the speed.', 'From the measured speed you can calculate the viscosity.'],
    note: 'Tube 50 cm, ball drawn 10 times too large. Slow cases are speeded up. For the fastest balls Stokes\' law is only approximate. Oil: 1500 kg/m³, 0.99 Pa s.',
    auto: [[{ k: 1, r: 2, o: 0 }, 'Textbook case: 6.5 cm/s.'], [{ k: 1, r: 3, o: 0 }, 'Radius 3 mm: 14.7 cm/s.'], [{ k: 2, r: 2, o: 0 }, 'Glass: hardly heavier than the oil, so slow.'], [{ k: 3, r: 2, o: 0 }, 'An air bubble rises.']],
    make(root) {
      const k = 6.2, Y0 = .6, Y1 = Y0 + .5 * k, lq = ME.map(m => C.col(root, .52, C.liq(m[3], .42))), ba = BA.map(b => add(root, new T.SphereGeometry(1, 32, 22), b[0] === 'Air bubble' ? new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .75, roughness: .1 }) : M.satin(b[2]))), tr = C.dots(root, 30, 0xd9302b, .03), W = C.vec3(root, 0xffd24a, .045).over(), U = C.vec3(root, 0x5ab0ff, .045).over(), Dg = C.vec3(root, 0xff7d6e, .045).over(), ch = C.graph('Terminal velocity against radius'), bd = C.board(root, 1.8, 1, { legs: 1.3 }), sc = C.scale(root, true, [-1.35, Y0, 0]); C.pipeV(root, .55, .5 * k + .3, 0, Y0); add(root, K.cyl(.75, .8, .6, 44), M.satin(0x566274), [0, .3, 0]); bd.position.set(2.7, 2.2, 0); C.scaleUnit = 'm'; sc.set(k, .5); let S = {};
      return { chart: ch, dur: P => K.clamp(.5 / Math.abs(vt(P)), 3, 9) + .4, draw(t, P) { const v = vt(P), T0 = .5 / Math.abs(v), Tm = K.clamp(T0, 3, 9), sp = T0 / Tm, q = K.clamp((t - .2) / Tm, 0, 1), R = P.r / 1000 * k * 10, a = v > 0 ? Y1 - .1 - R : Y0 + R, b = v > 0 ? Y0 + R : Y1 - .1 - R, y = a + (b - a) * q; lq.forEach((m, i) => { m.visible = false; if (i === P.o) m.put(0, Y0, Y1); }); ba.forEach((m, i) => { m.visible = i === P.k; }); ba[P.k].scale.setScalar(R); ba[P.k].position.y = y; const n = Math.floor(q * 10 + 1e-6) + 1; tr.set(n, i => [-.4, a + (b - a) * i / 10, .2]); const vol = 4 / 3 * Math.PI * (P.r / 1000) ** 3, w = vol * BA[P.k][1] * G, bu = vol * ME[P.o][1] * G, dg = Math.abs(bu - w), m = Math.max(w, bu), s = .7 / m; const e = R * .8; W.to([0, y - e, .1], [0, y - e - w * s, .1]); if (v > 0) { U.to([-.1, y + e, .1], [-.1, y + e + bu * s, .1]); Dg.to([.1, y + e, .1], [.1, y + e + dg * s, .1]); } else { U.to([0, y + e, .1], [0, y + e + bu * s, .1]); Dg.to([0, y - e, .1], [0, y - e - dg * s, .1]); W.visible = false; } S = { v, T0, R, dg, w, y, bu, s, sp, q }; bd.set([[F(Math.abs(v) * 100, Math.abs(v) < .01 ? 2 : 1) + ' cm/s', .28, '#ffd24a'], [v > 0 ? 'falls' : 'rises', .2, '#9db0ce']]); ch.draw({ x0: 0, x1: 3, y0: 0, y1: 20, nx: 3, ny: 4, xl: 'radius (mm)', yl: 'speed (cm/s)', lines: BA.map((b, i) => [r => Math.abs(vt({ k: i, r, o: P.o })) * 100, ['#c9d8ea', '#ff9f5e', '#3ee0c4', '#ffffff'][i], b[0], i === P.k ? undefined : [6, 8]]), dots: [[P.r, Math.abs(v) * 100, '#ffd24a']] }); },
        read: (t, P) => [{ v: F(Math.abs(S.v) * 100, 2) + ' cm/s', t: F(S.T0, 1) + ' s', d: F(S.dg * 1e3, 3) + ' mN', w: F(S.w * 1e3, 3) + ' mN' }, S.q < 1 ? 'motion' : 'rest', S.v > 0 ? `Falls with ${F(S.v * 100, 1)} cm/s` : `Rises with ${F(-S.v * 100, 1)} cm/s`, `2r²(ρ − σ)g/9η with ρ − σ = ${num(BA[P.k][1] - ME[P.o][1], 0)} kg/m³.` + (S.sp > 1.05 ? ` Shown ${F(S.sp, 1)} times faster.` : S.sp < .95 ? ` Shown ${F(1 / S.sp, 1)} times slower.` : '')],
        labels: [C.label('drag', () => [.12, S.y + (S.v > 0 ? 1 : -1) * (S.R * .8 + S.dg * S.s * .8), .3], 'amber', 3, 0), C.label(() => S.v > 0 ? 'weight' : '', () => [0, S.y - S.R * .8 - S.w * S.s, .3], undefined, 2, -14), C.label('buoyancy', () => [S.v > 0 ? -.7 : .1, S.y + S.R * .8 + S.bu * S.s * (S.v > 0 ? .5 : 1), .3], 'cyan', 2, S.v > 0 ? 0 : 14)] };
    }
  };
  C.activity(fall);

  const vd = r => 2 / 9 * (r * 1e-6) ** 2 * 1e3 * G / 1.8e-5, tau = r => vd(r) / G;
  C.activity({
    nav: 'Drops of fog', title: 'Why clouds do not fall on us', env: 'park', cam: { w: 7, h: 4.8, target: [0, 2.1, 0], dir: [.05, .06, 1] },
    explain: 'A cloud is made of tiny drops of water. Each one is heavier than air and does fall, but with a very small terminal velocity. Watch one drop from the start: its weight stays, the drag grows until both are equal.',
    params: [range('r', 'Radius of the drop', 5, 50, 5, 20, 'µm')],
    reads: { v: 'Speed now', t: 'Terminal velocity', d: 'Drag ÷ weight', k: 'Time to fall 1 km' },
    steps: ['Watch the drag arrow grow.', 'Compare drops of 10 and 20 µm.', 'Which gentle wind is enough to hold a cloud up?'],
    remember: ['At the start v = 0 and there is no drag: the drop falls with g.', 'The drag grows with the speed, the acceleration shrinks.', 'At terminal velocity the net force is zero.', 'Real raindrops are about 100 times larger. Stokes\' law no longer holds; they reach about 9 m/s.'],
    note: 'Air: 1.8 × 10⁻⁵ Pa s, buoyancy left out. Extreme slow motion: the whole start lasts only a few thousandths of a second.',
    auto: [[{ r: 20 }, '20 µm: 4.8 cm/s.'], [{ r: 10 }, 'Half the radius: 1.2 cm/s.'], [{ r: 50 }, '50 µm, drizzle: 30 cm/s.']],
    make(root) {
      const Y = 2.2, dr = add(root, new T.SphereGeometry(1, 40, 28), new T.MeshStandardMaterial({ color: 0x4aa8ee, transparent: true, opacity: .85, roughness: .08 })), W = C.vec3(root, 0xffd24a, .07).over(), D = C.vec3(root, 0xff7d6e, .07).over(), st = C.dots(root, 500, 0xffffff, .018), ch = C.graph('Speed of the drop'); let S = {}; const rn = (i, a) => { const q = Math.sin(i * a) * 43758.5; return q - Math.floor(q); };
      return { chart: ch, dur: () => 6, draw(t, P) { const u = t, q = 1 - Math.exp(-u), x = u - q, v = vd(P.r) * q, R = .12 + P.r * .009, z = P.r * .035; dr.scale.setScalar(R); dr.position.y = Y; W.to([0, Y, R + .05], [0, Y - 1.2, R + .05]); D.to([0, Y, R + .05], [0, Y + 1.2 * q, R + .05]); st.set(420, i => { const j = Math.floor(i / 7), e = (i % 7) * .03 * Math.min(1.6, z * q), X = (rn(j + 1, 12.9) - .5) * 7.5, y = (rn(j + 1, 78.2) * 5 + x * z + 50) % 5; let px = X; const dy = y - .1 - Y, w = R * R / (X * X + dy * dy + .05); px += Math.sign(X || 1) * w * .8 * R; return [px, y - .1 + e, -.3]; }); S = { q, v, x }; ch.draw({ x0: 0, x1: 6, y0: 0, y1: 1.2, nx: 6, ny: 3, yd: 1, xl: 'time in steps of ' + F(tau(P.r) * 1e3, 1) + ' ms', yl: 'v ÷ terminal', lines: [[s => 1 - Math.exp(-s), '#3ee0c4', 'speed'], [s => s, '#ff9a8f', 'without air', [7, 8], 0, 1.15]], dots: [[u, q, '#ffd24a']] }); },
        read: (t, P) => [{ v: F(S.v * 100, 2) + ' cm/s', t: F(vd(P.r) * 100, 2) + ' cm/s', d: F(S.q * 100, 0) + '%', k: F(1000 / vd(P.r) / 3600, 1) + ' hours' }, 'motion', S.q > .95 ? 'Terminal velocity' : 'Still speeding up', `2r²ρg/9η = ${F(vd(P.r) * 100, 2)} cm/s. An upward wind of this speed holds the drop.`],
        labels: [C.label('weight', () => [0, Y - 1.2, .3], undefined, 2, -16), C.label(() => S.q > .1 ? 'drag' : '', () => [0, Y + 1.2 * S.q, .3], 'amber', 3, 14)] };
    }
  });
  C.missions(fall, [
    ['Set the textbook case: a copper ball that falls with 6.5 cm/s in oil.', P => P.k === 1 && P.r === 2 && P.o === 0, { k: 1, r: 2, o: 0 }],
    ['Find the fastest falling ball.', P => P.k === 1 && P.r === 3 && P.o === 1, { k: 1, r: 3, o: 1 }],
    ['Make the slowest falling ball.', P => P.k === 2 && P.r === 1 && P.o === 0, { k: 2, r: 1, o: 0 }],
    ['Let a steel ball in oil fall four times as fast as one of 1.5 mm.', P => P.k === 0 && P.r === 3 && P.o === 0, { k: 0, r: 3, o: 0 }],
    ['Make something rise as fast as possible.', P => P.k === 3 && P.r === 3 && P.o === 1 || P.k === 3 && P.r === 3, { k: 3, r: 3, o: 1 }]
  ], { defs: { k: 0, r: 1.5, o: 1 } });
})();
