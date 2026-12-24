/* Unit 1: Pressure and Pascal's law */
(function () {
  const C = C7, { F, M, T, K, range, choice, add } = C, G = 9.8, D = Math.PI / 180, near = (a, b, e = 1e-6) => Math.abs(a - b) < e;
  const pr = P => P.m * G / (P.a / 100) ** 2 / 1e3, foot = {
    nav: 'Press on foam', title: 'The same weight on a smaller foot', env: 'studio', cam: { w: 7.4, h: 4.8, target: [.6, 1.75, 0], dir: [.22, .24, 1] },
    explain: 'A crate stands on one square foot on soft foam. Its weight is the force. How deep it sinks depends on the pressure: the force divided by the area of the foot.',
    params: [range('m', 'Mass', 10, 60, 10, 40, 'kg'), range('a', 'Side of the square foot', 5, 20, 5, 10, 'cm')],
    reads: { f: 'Force', a: 'Area', p: 'Pressure F/A', k: 'Compared with the air' },
    steps: ['Halve the side of the foot. How often does the pressure grow?', 'Change mass and foot so that the pressure stays the same.', 'Why do camels have broad feet and needles sharp points?'],
    remember: ['Average pressure P = F/A, F at right angles to the area.', 'Unit: 1 N/m² = 1 pascal (Pa). 1 atm = 1.013 × 10⁵ Pa.', 'Pressure is a scalar: it has no direction.', 'Textbook case: 40 kg on two thigh bones of 10 cm² each gives 2 × 10⁵ Pa.'],
    note: 'Foam cut open at the front. The depth follows the square root of the pressure, so that small values stay visible.',
    auto: [[{ m: 40, a: 20 }, 'Broad foot: 9.8 kPa.'], [{ m: 40, a: 10 }, 'Half the side: four times the pressure.'], [{ m: 40, a: 5 }, 'Half again: 157 kPa.'], [{ m: 10, a: 5 }, 'A light crate on a small foot: still 39 kPa.']],
    make(root) {
      const H = 1.5, W = 3, k = 5, fm = M.satin(0x3f8fd0), fb = add(root, new T.BoxGeometry(1, 1, 1), fm), L = add(root, new T.BoxGeometry(1, 1, 1), fm), R = add(root, new T.BoxGeometry(1, 1, 1), fm), U = add(root, new T.BoxGeometry(1, 1, 1), M.satin(0x2d6fb0)), post = add(root, new T.BoxGeometry(1, 1, 1), M.satin(0xe0a92e)), cr = C.crate(root, 1), top = add(root, K.rbox(1.3, .1, 1.1, .02), M.dark()), w = C.force(root, 0x3ee08a, () => F(P0.m * G, 0) + ' N', .06), bd = C.board(root, 1.8, 1, { legs: 1.3 }); bd.position.set(3, 2.2, -.2); let P0 = { m: 0 }, S = {};
      const bx = (m, x0, x1, y0, y1, z0, z1) => { m.scale.set(x1 - x0, Math.max(.001, y1 - y0), z1 - z0); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); };
      return { dur: () => 2.6, draw(t, P) { P0 = P; const u = K.smooth(t / 1.8), p = pr(P), s = P.a / 100 * k, d = 1.15 * Math.sqrt(p / 236) * u, z = .5; bx(fb, -W / 2, W / 2, 0, H, -1.1, z - s); bx(L, -W / 2, -s / 2, 0, H, z - s, z); bx(R, s / 2, W / 2, 0, H, z - s, z); bx(U, -s / 2, s / 2, 0, H - d, z - s, z); bx(post, -s / 2, s / 2, H - d, H - d + 1.25, z - s, z); const zc = z - s / 2, y = H - d + 1.25; top.position.set(0, y + .05, zc); const q = .5 + .1 * Math.cbrt(P.m); cr.scale.setScalar(q); cr.position.set(0, y + .1, zc); w.put(1.05, y + .75, zc, 0, -.15 - P.m * .012); S = { p, u, y, d }; bd.set([[F(p * u, p < 20 ? 1 : 0) + ' kPa', .32, '#ffd24a'], ['on ' + P.a * P.a + ' cm²', .19, '#9db0ce']]); },
        read: (t, P) => [{ f: F(P.m * G, 0) + ' N', a: P.a * P.a + ' cm²', p: F(S.p * S.u, 1) + ' kPa', k: F(S.p * S.u / 101.3, 2) + ' atm' }, 'rest', `Pressure ${F(S.p, 1)} kPa`, `${F(P.m * G, 0)} N ÷ ${F(P.a * P.a / 1e4, 4)} m² = ${F(S.p * 1e3, 0)} Pa.`],
        labels: [w.lab('cyan', 3, 6), C.label(() => S.d > .35 ? 'sinks in' : '', () => [.6, H - S.d / 2, .5], 'amber', 2, 0)] };
    }
  };
  C.activity(foot);

  C.activity({
    nav: 'Every direction', title: 'A liquid pushes from all sides', env: 'lab', cam: { w: 7.4, h: 5, target: [.75, 2, 0], dir: [.08, .12, 1] },
    explain: 'A small box with a thin skin is lowered into water. The skin is pushed in and the dial shows the pressure. Turn the box so that the skin faces up, sideways or down. Does the dial move?',
    params: [range('h', 'Depth', .2, 2, .2, 1, 'm', 1), range('q', 'Skin turned by', 0, 180, 30, 0, '°')],
    reads: { p: 'Pressure of the water', f: 'Force on 1 cm² of skin', d: 'The skin faces', c: 'Change by turning' },
    steps: ['Keep the depth and turn the box right round.', 'Go twice as deep. Then turn it again.', 'In which direction does the force act on the skin?'],
    remember: ['In a liquid at rest the pressure at one point is the same in all directions.', 'The force is always at right angles to the surface.', 'If it were not, the liquid would flow along the surface.', 'All points at the same depth have the same pressure.'],
    note: 'Only the pressure of the water is shown, without the air above it. The box is drawn too large.',
    auto: [[{ h: 1, q: 0 }, 'Skin facing up, 1 m deep: 9.8 kPa.'], [{ h: 1, q: 90 }, 'Facing sideways: still 9.8 kPa.'], [{ h: 1, q: 180 }, 'Facing down: no change.'], [{ h: 2, q: 90 }, 'Twice as deep: twice the pressure.']],
    make(root) {
      const k = 1.45, Y = 3.35; C.tank(root, 3, 3.6, 1.6); C.pool(root, C.liq()).put(-1.47, 1.47, .08, Y, 1.5); const b = C.group(root), dl = C.dial(root, .62, 20, 5, 'kPa'), st = C.stick(root, M.metal(), .025), tb = C.stick(root, M.paint(0xd9302b), .02), tb2 = C.stick(root, M.paint(0xd9302b), .02), big = C.vec3(root, 0xffd24a, .06).over(), oth = Array.from({ length: 11 }, () => C.vec3(root, 0x8fd0ff, .025).over()), sf = C.stick(root, 0xffffff, .008); add(b, K.cyl(.26, .26, .26, 32), M.paint(0xd9302b)); add(b, K.cyl(.22, .22, .04, 32), M.satin(0xf4f1ea), [0, .14, 0]); dl.position.set(2.75, 2.6, 0); add(root, K.cyl(.04, .04, 2, 12), M.metal(), [2.75, 1, -.1]); add(root, K.cyl(.4, .45, .1, 32), M.dark(), [2.75, .05, -.1]); let S = {};
      return { dur: () => 2.6, draw(t, P) { const u = K.smooth(t / 1.8), h = P.h * u, q = P.q * D, y = Y - h * k - .001, p = h * G; b.position.set(0, y, 0); b.rotation.z = -q; const n = [Math.sin(q), Math.cos(q)], L = .06 + p * .035; st.to([0, y, 0], [0, 4.1, 0]); tb.to([0, 4.1, 0], [2.75, 4.1, -.1]); tb2.to([2.75, 4.1, -.1], [2.75, 3.2, -.1]); const o = .2 + L; big.to([n[0] * (o + .02), y + n[1] * (o + .02), .3], [n[0] * .2, y + n[1] * .2, .3]); oth.forEach((a, i) => { const w = q + (i + 1) * 30 * D, m = [Math.sin(w), Math.cos(w)]; a.to([m[0] * (o + .16), y + m[1] * (o + .16), .1], [m[0] * .36, y + m[1] * .36, .1]); }); sf.to([-1.45, Y, .78], [-1.45, y, .78]); dl.set(p); S = { p, y, h }; },
        read: (t, P) => [{ p: F(S.p, 2) + ' kPa', f: F(S.p * .1, 2) + ' N', d: P.q === 0 ? 'up' : P.q === 180 ? 'down' : P.q === 90 ? 'sideways' : P.q < 90 ? 'slanted up' : 'slanted down', c: 'none' }, 'rest', `${F(S.p, 1)} kPa in every direction`, `Depth ${F(P.h, 1)} m: ρgh = 1000 × 9.8 × ${F(P.h, 1)} = ${F(P.h * G, 2)} kPa, whatever the angle.`],
        labels: [C.label(() => F(S.h, 1) + ' m', () => [-1.45, (Y + S.y) / 2, .78], 'cyan', 2, 0), C.label('skin', () => [.35, S.y, .3], 'amber', 3, 26)] };
    }
  });

  C.activity({
    nav: 'Pascal\'s law', title: 'Push here, felt everywhere', env: 'workshop', cam: { w: 8, h: 5, target: [0, 2.05, 0], dir: [.1, .14, 1] },
    explain: 'A closed vessel is full of water. You push on a piston at the top. Three dials sit at the bottom, on the side and near the top. Watch how much each one goes up.',
    params: [range('F', 'Force on the piston', 20, 200, 20, 100, 'N'), choice('A', 'Area of the piston', [[10, '10 cm²'], [20, '20 cm²'], [40, '40 cm²']], 10)],
    reads: { p: 'Extra pressure F/A', a: 'All three dials go up by', w: 'Force on 100 cm² of wall', r: 'Compared with your push' },
    steps: ['Push harder. Do the dials rise by the same amount?', 'Take a piston of four times the area.', 'Compare the force on 100 cm² of wall with your own force.'],
    remember: ['Pascal\'s law: pressure applied to an enclosed liquid is passed on undiminished to every point.', 'It acts equally in all directions and at right angles to the walls.', 'A small force on a small piston makes a large force on a large wall.', 'It works because liquids can hardly be squeezed.'],
    note: 'The dials show only the extra pressure. The small difference due to depth, about 2 kPa for 20 cm, is left out.',
    auto: [[{ F: 100, A: 10 }, '100 N on 10 cm²: 100 kPa everywhere.'], [{ F: 200, A: 10 }, 'Twice the force: 200 kPa.'], [{ F: 200, A: 40 }, 'Four times the area: only 50 kPa.']],
    make(root) {
      const X = 1.5, Y0 = .5, Y1 = 2.7; add(root, K.rbox(3.4, .5, 1.6, .04), M.satin(0x566274), [0, .25, 0]); const m = C.GL(); for (const s of [-1, 1]) { add(root, K.box(.06, Y1 - Y0, 1.3), m, [s * X, (Y0 + Y1) / 2, 0]).castShadow = false; if (s < 0) add(root, K.box(2 * X, Y1 - Y0, .05), m, [0, (Y0 + Y1) / 2, s * .65]).castShadow = false; add(root, K.box(X - .42, .07, 1.35), M.satin(0x9fb0c2), [s * (X + .42) / 2, Y1, 0]); } C.pool(root, C.liq()).put(-X + .03, X - .03, Y0, Y1 - .03, 1.25); const ne = C.pipeV(root, .42, 1.1, 0, Y1), wc = C.col(root, .4, C.liq()), pi = add(root, K.cyl(1, 1, .14, 36), M.dark()), ro = C.stick(root, M.metal(), .05), f = C.force(root, 0x3ee08a, () => P0.F + ' N', .06), ds = [[-2.65, 1.0, 'bottom'], [2.65, 1.7, 'side'], [-2.65, 2.5, 'near the top']].map(([x, y]) => { const d = C.dial(root, .52, 200, 50, 'kPa'); d.position.set(x, y, .2); C.stick(root, M.metal(), .04).to([x < 0 ? -X : X, y, 0], [x, y, 0]); return d; }), ar = [[-X, 1.75, -1, 0], [X, 1.0, 1, 0], [X, 2.4, 1, 0], [-.8, Y0, 0, -1], [.8, Y0, 0, -1], [-1, Y1 - .05, 0, 1], [1, Y1 - .05, 0, 1], [0, Y0, 0, -1]].map(q => [q, C.vec3(root, 0xffd24a, .04).over()]); let P0 = { F: 0 }, S = {};
      return { dur: () => 2.6, draw(t, P) { P0 = P; const u = K.smooth(t / 1.8), p = P.F / P.A * 10 * u, r = P.A === 10 ? .21 : P.A === 20 ? .3 : .42, y = 3.35 - .03 * u; ne.scale.set(r / .42, 1, r / .42); wc.put(0, Y1 - .05, y, 0, r * .96); pi.scale.set(r * .96, 1, r * .96); pi.position.y = y + .07; ro.to([0, y + .1, 0], [0, y + .55, 0]); const L = (.12 + P.F * .0028) * Math.max(.2, u); f.put(0, y + .6 + L, 0, 0, -L); ds.forEach(d => d.set(p)); ar.forEach(([q, a]) => { const l = .08 + p * .0024; a.to([q[0] - q[2] * l, q[1] - q[3] * l, .3], [q[0], q[1], .3]); }); S = { p, y }; },
        read: (t, P) => [{ p: F(S.p, 1) + ' kPa', a: F(S.p, 1) + ' kPa', w: F(S.p * 10, 0) + ' N', r: F(100 / P.A, 1) + ' times' }, 'rest', `${F(P.F / P.A * 10, 0)} kPa at every point`, `${P.F} N ÷ ${F(P.A / 1e4, 4)} m² = ${F(P.F / P.A * 1e4, 0)} Pa.`],
        labels: [C.label(() => P0.F + ' N', () => [.15, S.y + .9, .1], 'cyan', 3, 0)] };
    }
  });
  C.missions(foot, [
    ['Set 40 kg to a pressure of 9.8 kPa.', P => P.m === 40 && near(pr(P), 9.8), { m: 40, a: 20 }],
    ['Get the same 9.8 kPa with a 10 cm foot.', P => P.a === 10 && near(pr(P), 9.8), { m: 10, a: 10 }],
    ['Give a 10 cm foot the pressure that 10 kg makes on a 5 cm foot.', P => P.a === 10 && P.m === 40, { a: 10, m: 40 }],
    ['Reach about 2 × 10⁵ Pa, as in a thigh bone.', P => near(pr(P), 196, 1), { m: 50, a: 5 }],
    ['Find the greatest pressure.', P => P.m === 60 && P.a === 5, { m: 60, a: 5 }]
  ], { defs: { m: 30, a: 15 } });
})();
