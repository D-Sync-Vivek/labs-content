/* Unit 6: Bernoulli's principle */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, G = 9.8, near = (a, b, e = 1e-6) => Math.abs(a - b) < e;
  const rt = P => 36 / P.d / P.d, dp = P => 500 * P.v * P.v * (rt(P) ** 2 - 1), ven = {
    nav: 'Venturi tube', title: 'Fast water presses less', env: 'lab', cam: { w: 8, h: 4.8, target: [0, 1.95, 0], dir: [.08, .12, 1] },
    explain: 'Water flows through a pipe with a narrow throat. Thin upright tubes show the pressure at three places: the higher the water stands, the higher the pressure. Many people expect the greatest pressure in the throat. Look!',
    params: [range('v', 'Speed in the wide part', .4, 1.2, .1, 1, 'm/s', 1), range('d', 'Diameter of the throat', 4, 6, .5, 4, 'cm', 1)],
    reads: { w: 'Speed in the throat', p: 'Pressure drop', h: 'Difference of the levels', q: 'Flow' },
    steps: ['Compare the three levels.', 'Double the speed from 0.5 to 1.0 m/s. How often does the difference grow?', 'Make the throat as wide as the pipe.'],
    remember: ['Bernoulli: P + ½ρv² + ρgh = constant along a streamline.', 'At the same height: where the speed is high, the pressure is low.', 'Venturi meter: from the height difference you can calculate the speed.', 'Valid for steady flow without friction of a liquid that cannot be squeezed.'],
    note: 'Pipe 6 cm wide, water, no friction. The water in the pipe is shown in slow motion. Heights and widths have the same scale.',
    auto: [[{ v: 1, d: 4 }, 'Throat 4 cm: 21 cm lower.'], [{ v: .5, d: 4 }, 'Half the speed: a quarter of the difference.'], [{ v: 1, d: 5 }, 'Wider throat: only 5.5 cm.'], [{ v: 1, d: 6 }, 'No throat: no difference.']],
    make(root) {
      const X = 3.5, k = 8, Y = .95, g = C.group(root), gl = C.spin(g, C.TUBE(), 80), wa = C.spin(g, C.liq(0x2f8fd8, .38), 80); g.rotation.z = -Math.PI / 2; g.position.y = Y; gl.castShadow = wa.castShadow = false; const dt = C.dots(root, 400, 0xeaf6ff, .024), xs = [-2.3, 0, 2.3], ps = xs.map(x => C.pipeV(root, .09, 3, x, Y + .16)), cs = xs.map(() => C.col(root, .078, C.liq(0x2f8fd8, .85))), ln = C.dots(root, 80, 0xffffff, .014), up = C.stick(root, 0xffd24a, .015), ch = C.barsS('Energy of 1 litre (J)', 2), H0 = .33; for (const x of [-3, 3]) add(root, K.rbox(.3, Y - .28, .7, .03), M.satin(0x566274), [x, (Y - .28) / 2, 0]); let S = {}, key = 0, f, fl;
      return { chart: ch, dur: () => 6, draw(t, P) { const r1 = .03 * k, r2 = P.d / 200 * k; if (key !== P.d) { key = P.d; f = x => r1 + (r2 - r1) * (K.smooth((x + 1.6) / .9) - K.smooth((x - .7) / .9)); fl = C.flow(-X, X, f); const q = Array.from({ length: 80 }, (_, i) => { const x = -X + i / 79 * 2 * X; return [f(x), x]; }); gl.set(q.map(p => [p[0] + .03, p[1]])); wa.set(q); } const q = P.v * 1.5 * r1 * r1 * t; dt.set(320, i => { const l = [0, .5, -.5, .82, -.82][i % 5], x = fl.x(q + (Math.floor(i / 5) + (i % 5) * .37) / 64 * fl.tot); return [x, Y + l * f(x), .02]; }); const u = K.smooth(t / 1.4), h = dp(P) / 1e3 / G, yt = Y + H0 * k, y2 = yt - h * k * u; cs[0].put(xs[0], Y + r1 * .96, yt); cs[1].put(xs[1], Y + r2 * .96, y2); cs[2].put(xs[2], Y + r1 * .96, yt); ln.set(h > .003 ? 80 : 0, i => [-2.3 + i / 79 * 4.6, yt, .1]); up.to([.22, y2, .1], [.22, yt, .1]); const w = P.v * rt(P), E = H0 * G; S = { w, h: h * u, y: (yt + y2) / 2, yt, y2 }; ch.draw([['wide: P', E, '#5ab0ff'], ['wide: ½ρv²', P.v * P.v / 2, '#ffd24a'], ['throat: P', E - h * G, '#5ab0ff'], ['throat: ½ρv²', w * w / 2, '#ffd24a']], 4.2); },
        read: (t, P) => [{ w: F(S.w, 2) + ' m/s', p: F(dp(P), 0) + ' Pa', h: F(S.h * 100, 1) + ' cm', q: F(Math.PI * 9e-4 * P.v * 1e3, 2) + ' L/s' }, 'motion', P.d === 6 ? 'Equal speed, equal pressure' : `Pressure ${F(dp(P), 0)} Pa lower in the throat`, `½ρ(v₂² − v₁²) = 500 × (${F(S.w, 2)}² − ${F(P.v, 1)}²) = ${F(dp(P), 0)} Pa.`],
        labels: [C.label(() => S.h > .012 ? 'h = ' + F(S.h * 100, 1) + ' cm' : '', () => [.3, S.y, .1], 'amber', 3, 0), C.label('slow', () => [-2.3, Y - .24, .2], 'cyan', 2, -14), C.label(() => S.w > .01 && S.h > .003 ? 'fast' : '', () => [0, Y - .2, .2], 'cyan', 2, -14)] };
    }
  };
  C.activity(ven);

  C.activity({
    nav: 'Hole in a tank', title: 'Where does the jet land?', env: 'park', cam: { w: 7.6, h: 4.8, target: [.45, 1.6, 0], dir: [.08, .3, 1] },
    explain: 'A tank is kept full to the same level. A hole in its side lets a jet out. Deep holes give fast jets, but these are close to the ground. Which hole throws the water farthest?',
    params: [range('H', 'Height of the water', 1, 2, .2, 2, 'm', 1), range('y', 'Height of the hole', .2, 1.8, .2, 1, 'm', 1)],
    reads: { v: 'Speed of the jet', t: 'Time to the ground', x: 'It lands at', b: 'Farthest possible' },
    steps: ['Try holes at 0.4 m and 1.6 m in a 2 m tank.', 'Find the hole with the longest jet.', 'Does the liquid matter?'],
    remember: ['Torricelli: v = √(2gh), h = depth of the hole below the surface.', 'This is the speed of a body that has fallen by h.', 'Range x = 2√(h y).', 'The longest jet comes from half height: x = H.'],
    note: 'The surface is open to the air and very large compared with the hole. No friction, no air resistance.',
    auto: [[{ H: 2, y: 1 }, 'Half height: 2 m, the farthest.'], [{ H: 2, y: .4 }, 'Low hole: fast, but 1.6 m.'], [{ H: 2, y: 1.6 }, 'High hole: slow, also 1.6 m.']],
    make(root) {
      const k = 1.5, fg = C.group(root), W = 1.7, X0 = -1.75, XR = X0 + W / 2; C.tank(root, W, 3.3, 1.3, X0); const wa = C.pool(root, C.liq()), jt = C.dots(root, 260, 0x4aa8ee, .035), ot = C.dots(root, 200, 0xffffff, .014), ho = add(root, new T.TorusGeometry(.06, .02, 10, 24), M.dark(), null, [0, Math.PI / 2, 0]), a = C.vec3(root, 0x3ee08a, .05).over(), sc = C.scale(fg, false, [XR, -.67, 0]), ch = C.graph('Landing point against height of the hole'), li = C.stick(root, 0xffd24a, .015); fg.rotation.x = .55 - Math.PI / 2; fg.position.y = .28; C.scaleUnit = 'm'; sc.set(k, 2); let S = {};
      return { chart: ch, dur: () => 5, draw(t, P) { const h = P.H - P.y, on = h > 1e-6, v = on ? Math.sqrt(2 * G * h) : 0, T0 = Math.sqrt(2 * P.y / G), R = v * T0; wa.put(X0 - W / 2 + .03, XR - .03, .08, P.H * k, 1.24); const y0 = P.y * k; ho.position.set(XR + .02, y0, 0); const e = Math.min(1, t / T0 * .6), n = on ? Math.floor(240 * e) : 0; jt.set(n, i => { const s = ((i + (t * 40) % 1) / 240) * T0; return [XR + .03 + v * s * k, Math.max(.03, y0 - G * s * s / 2 * k), .02 * Math.sin(i * 2.4)]; }); if (on) a.to([XR + .1, y0 + .16, 0], [XR + .1 + v * .13, y0 + .16, 0]); else a.visible = false; if (on) li.to([XR - .12, y0, .66], [XR - .12, P.H * k, .66]); else li.visible = false; S = { v, T0, R, on, h, y0, Y: P.H * k }; const g = y => 2 * Math.sqrt(Math.max(0, y * (P.H - y))); ch.draw({ x0: 0, x1: 2, y0: 0, y1: 2.4, nx: 4, ny: 4, xd: 1, yd: 1, xl: 'height of the hole (m)', yl: 'lands at (m)', lines: [[g, '#3ee0c4', 'range', undefined, 0, P.H]], dots: [[P.y, on ? R : 0, '#ffd24a']] }); },
        read: (t, P) => [{ v: F(S.v, 2) + ' m/s', t: S.on ? F(S.T0, 2) + ' s' : '–', x: S.on ? F(S.R, 2) + ' m' : '–', b: F(P.H, 1) + ' m' }, S.on ? 'motion' : 'rest', !S.on ? 'The hole is not below the surface' : near(P.y, P.H / 2) ? 'The longest jet' : `The jet lands at ${F(S.R, 2)} m`, S.on ? `√(2 × 9.8 × ${F(S.h, 1)}) = ${F(S.v, 2)} m/s, times ${F(S.T0, 2)} s = ${F(S.R, 2)} m.` : 'No water comes out.'],
        labels: [C.label(() => S.on ? F(S.v, 1) + ' m/s' : '', () => [XR + .15 + S.v * .13, S.y0 + .16, 0], 'cyan', 3, 12), C.label(() => S.on ? 'h' : '', () => [XR - .2, (S.y0 + S.Y) / 2, .66], 'amber', 2, 0)] };
    }
  });

  const lf = P => .6 * P.v * P.v * ((1 + P.f / 100) ** 2 - 1) * P.A;
  C.activity({
    nav: 'Wing of a plane', title: 'Lift from a difference of speed', env: 'park', cam: { w: 8.4, h: 5, target: [0, 2.2, 0], dir: [.1, .06, 1] },
    explain: 'Air flows round a wing. Its shape and tilt make the air above faster than the air below. So the pressure above is lower, and the difference lifts the wing. Can it carry a plane of 1000 kg?',
    params: [range('v', 'Speed of the air below', 40, 80, 5, 60, 'm/s'), range('f', 'Above faster by', 5, 25, 5, 15, '%'), range('A', 'Area of the wings', 10, 20, 2, 16, 'm²')],
    reads: { d: 'Difference of pressure', l: 'Lift', w: 'Weight of the plane', r: 'Lift ÷ weight' },
    steps: ['Find the lowest speed that carries the plane at 15%.', 'Halve the speed from 80 to 40 m/s.', 'Why do planes need a long runway?'],
    remember: ['ΔP = ½ρ(v₁² − v₂²), lift = ΔP × A.', 'Lift grows with the square of the speed.', 'The wing also turns the air downwards; both views describe the same force.', 'The air above does not have to meet the air below at the back edge: that story is wrong.'],
    note: 'Density of air 1.2 kg/m³. The speed difference is set by you; in reality it depends on shape and tilt. Weight 9800 N.',
    auto: [[{ v: 60, f: 15, A: 16 }, '60 m/s: the lift is larger than the weight.'], [{ v: 40, f: 15, A: 16 }, '40 m/s: only half of the weight.'], [{ v: 40, f: 25, A: 20 }, 'More tilt and a larger wing help at low speed.']],
    make(root) {
      const Y = 2.2, wg = C.group(root), N = 40, th = x => x <= -1.5 || x >= 1.5 ? 0 : 1.25 * Math.sqrt((x + 1.5) / 3) * (1 - (x + 1.5) / 3) * .62, up = x => th(x) * .95 + .02, dn = x => -th(x) * .28, pt = []; for (let i = 0; i <= N; i++) { const x = -1.5 + 3 * (i / N) ** 1.6; pt.push([x, up(x)]); } for (let i = N; i >= 0; i--) { const x = -1.5 + 3 * (i / N) ** 1.6; pt.push([x, dn(x)]); } C.slab(wg, pt, 1.5, M.satin(0xe8edf4)); const da = C.dots(root, 420, 0x8fd0ff, .026), db = C.dots(root, 420, 0xffd9a0, .026), L = C.force(root, 0x3ee08a, () => F(S.l, 0) + ' N', .08), W = C.force(root, 0xff7d6e, '9800 N', .08); let S = {};
      return { dur: () => 6, draw(t, P) { const l = lf(P), r = l / 9800, y = Y + K.clamp((r - 1) * .5, -.45, .35) * K.smooth(t / 3); wg.position.y = y; wg.rotation.z = -.04 - P.f * .004; const s = P.v * .035, f = P.f / 100, bmp = x => K.smooth((x + 2) / .9) - K.smooth((x - .4) / 1.6), X = 4.2, mk = (m, a) => m.set(6 * 46, i => { const ln = i % 6, sp = a ? 1 + f * .62 : 1, u = ((i / 6 | 0) / 46 * 2 * X + s * sp * t + ln * .31) % (2 * X), x = -X + u, y0 = .12 + ln * .2, dc = Math.exp(-y0 * .9), b = bmp(x); return a ? [x, y + up(x) * dc * 1 + y0 * (1 - .9 * f * b) - .05 * b * dc, .78] : [x, y + dn(x) * dc - y0 - K.smooth((x - .3) / 3) * f * 1.1 * dc, .78]; }); mk(da, 1); mk(db, 0); const q = K.smooth(t / 1.5); L.put(-.35, y + .1, .9, 0, l * 4.2e-5 * q + .01); W.put(.15, y + .05, .9, 0, -.41); S = { l, r, y, d: l / P.A }; },
        read: (t, P) => [{ d: F(S.d, 0) + ' Pa', l: F(S.l, 0) + ' N', w: '9800 N', r: F(S.r, 2) }, S.r >= 1 ? 'rest' : 'motion', S.r >= 1 ? 'The wing carries the plane' : 'Too little lift', `½ × 1.2 × (${F(P.v * (1 + P.f / 100), 1)}² − ${P.v}²) = ${F(S.d, 0)} Pa, times ${P.A} m² = ${F(S.l, 0)} N.`],
        labels: [L.lab('cyan', 3, 8), W.lab('amber', 3, 6), C.label('fast, low pressure', () => [2.3, S.y + 1.25, .78], undefined, 1, 0), C.label('slower, higher pressure', () => [2.3, S.y - 1.2, .78], undefined, 1, 0)] };
    }
  });
  C.missions(ven, [
    ['Make the three levels equal.', P => P.d === 6, { d: 6 }],
    ['Make the water in the throat 2.25 times faster.', P => P.d === 4, { d: 4 }],
    ['With 1 m/s, get a pressure drop of about 540 Pa.', P => near(P.v, 1) && P.d === 5, { v: 1, d: 5 }],
    ['With the narrowest throat, get a difference of about 5 cm.', P => P.d === 4 && near(P.v, .5), { d: 4, v: .5 }],
    ['Find the greatest difference of the levels.', P => P.d === 4 && near(P.v, 1.2), { d: 4, v: 1.2 }]
  ], { defs: { v: .8, d: 5.5 } });
})();
