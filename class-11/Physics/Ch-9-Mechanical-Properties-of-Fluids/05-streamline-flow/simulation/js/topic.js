/* Unit 5: Streamline flow */
(function () {
  const C = C7, { F, M, T, K, range, choice, add } = C, G = 9.8, near = (a, b, e = 1e-6) => Math.abs(a - b) < e, A1 = Math.PI * 9e-4;
  const v2 = P => P.v * (6 / P.d) ** 2, pipe = {
    nav: 'Narrow pipe', title: 'Less room, more speed', env: 'lab', cam: { w: 8, h: 4.4, target: [0, 1.75, 0], dir: [.1, .16, 1] },
    explain: 'Water flows steadily through a pipe that becomes narrower or wider. No water is lost, so the same volume must pass every section in each second. Follow the yellow plug of water: it changes its shape but not its volume.',
    params: [range('v', 'Speed in the first part', .25, 2, .25, 1, 'm/s', 2), range('d', 'Diameter of the second part', 3, 9, 1, 3, 'cm')],
    reads: { w: 'Speed in the second part', q: 'Volume per second', a: 'Area ratio A₁/A₂', n: 'Streamlines there are' },
    steps: ['Halve the diameter. How often is the water faster?', 'Make the second part wider.', 'Where are the streamlines crowded?'],
    remember: ['Equation of continuity: A₁v₁ = A₂v₂ = constant.', 'Av is the volume flux or flow rate, in m³/s.', 'Steady flow: at a given point the velocity never changes.', 'Streamlines never cross. Crowded lines mean high speed.'],
    note: 'First part 6 cm wide. The water is shown in slow motion. The same speed is assumed across each section.',
    auto: [[{ v: 1, d: 3 }, 'Half the diameter: four times the speed.'], [{ v: 1, d: 6 }, 'Same width: same speed.'], [{ v: 1, d: 9 }, 'Wider: slower.']],
    make(root) {
      const X = 3.6, k = 15, Y = 1.75, g = C.group(root), gl = C.spin(g, C.TUBE(), 70), wa = C.spin(g, C.liq(0x2f8fd8, .3), 70); g.rotation.z = -Math.PI / 2; g.position.y = Y; wa.castShadow = gl.castShadow = false; const dt = C.dots(root, 700, 0xbfe4ff, .028), pl = C.dots(root, 400, 0xffd24a, .036), a1 = C.vec3(root, 0x3ee08a, .06).over(), a2 = C.vec3(root, 0x3ee08a, .06).over(); for (const x of [-2.6, 2.6]) add(root, K.rbox(.3, .9, .7, .03), M.satin(0x566274), [x, .45, 0]); const st = [-2.6, 2.6].map(x => C.stick(root, M.dark(), .07)); let S = {}, key = 0, fl, f;
      return { dur: () => 8, draw(t, P) { const r1 = .03 * k, r2 = P.d / 200 * k; if (key !== P.d) { key = P.d; f = x => r1 + (r2 - r1) * K.smooth((x + .7) / 1.4); fl = C.flow(-X, X, f); const pts = Array.from({ length: 70 }, (_, i) => { const x = -X + i / 69 * 2 * X; return [x, f(x)]; }); gl.set(pts.map(([x, r]) => [r + .04, x])); wa.set(pts.map(([x, r]) => [r, x])); st[0].to([-2.6, .9, 0], [-2.6, Y - r1 - .04, 0]); st[1].to([2.6, .9, 0], [2.6, Y - r2 - .04, 0]); } const q = P.v * 1.1 * r1 * r1 * t, LN = [[0, 0], [.42, 0], [-.42, 0], [.8, 0], [-.8, 0], [.3, .6], [-.3, .6]], n = 42; dt.set(LN.length * n, i => { const l = LN[i % LN.length], x = fl.x(q + (Math.floor(i / LN.length) + (i % LN.length) * .37) / n * fl.tot), r = f(x); return [x, Y + l[0] * r, l[1] * r]; }); const V = r1 * r1 * 1, v0 = (q + V) % (fl.tot + V) - V; pl.set(330, i => { const a = i % 15, c = Math.floor(i / 15), v = v0 + (c + .5) / 22 * V; if (v < 0 || v >= fl.tot) return [0, -9, 0]; const x = fl.x(v), r = f(x) * .93; return [x, Y + (a / 7 - 1) * r, Math.sqrt(Math.max(0, 1 - (a / 7 - 1) ** 2)) * r * .5]; }); const w = v2(P), s = Math.min(.5, 1.9 / Math.max(P.v, w)); a1.to([-2.7, Y, r1 + .1], [-2.7 + P.v * s, Y, r1 + .1]); a2.to([1.25, Y, r2 + .1], [1.25 + w * s, Y, r2 + .1]); S = { w, r1, r2, x1: -2.7 + P.v * s / 2, x2: 1.25 + w * s / 2 }; },
        read: (t, P) => [{ w: F(S.w, 2) + ' m/s', q: F(A1 * P.v * 1e3, 2) + ' L/s', a: F(36 / P.d / P.d, 2), n: P.d < 6 ? 'crowded' : P.d > 6 ? 'spread out' : 'unchanged' }, 'motion', `${F(P.v, 2)} m/s becomes ${F(S.w, 2)} m/s`, `v₂ = v₁ (d₁/d₂)² = ${F(P.v, 2)} × (6/${P.d})² = ${F(S.w, 2)} m/s.`],
        labels: [C.label(() => F(P1(), 2) + ' m/s', () => [S.x1, Y + S.r1, 0], 'cyan', 3, 18), C.label(() => F(S.w, 2) + ' m/s', () => [S.x2, Y + S.r2, 0], 'cyan', 3, 18)] };
      function P1() { return S.w / (S.r1 / S.r2) ** 2; }
    }
  };
  C.activity(pipe);

  const vh = P => Math.sqrt(P.v * P.v + 2 * G * P.h / 100);
  C.activity({
    nav: 'Water from a tap', title: 'Why the stream gets thinner', env: 'studio', cam: { w: 6.6, h: 5, target: [.6, 2.05, 0], dir: [.1, .1, 1] },
    explain: 'Open a tap a little and look at the stream. It becomes thinner on its way down. Gravity makes the water faster, and faster water needs a smaller area for the same flow.',
    params: [range('v', 'Speed at the tap', .3, 1.5, .1, .5, 'm/s', 1), range('d', 'Width at the tap', 1, 3, .5, 2, 'cm', 1), range('h', 'Look at the depth', 5, 50, 5, 30, 'cm')],
    reads: { w: 'Speed at this depth', d: 'Width at this depth', q: 'Flow', b: 'A 10 litre bucket fills in' },
    steps: ['Read the width at 10, 30 and 50 cm.', 'Open the tap more (higher speed). Is the narrowing weaker?', 'Check that area × speed is the same everywhere.'],
    remember: ['v² = v₀² + 2gh: the water falls freely.', 'A v = A₀ v₀, so the area shrinks as the speed grows.', 'Slow streams narrow strongly, fast ones hardly.', 'Farther down a thin stream breaks into drops because of surface tension.'],
    note: 'Width of the stream drawn three times too large. Air resistance is left out.',
    auto: [[{ v: .5, d: 2, h: 10 }, '10 cm down: 1.2 cm wide.'], [{ v: .5, d: 2, h: 50 }, '50 cm down: 0.8 cm.'], [{ v: 1.5, d: 2, h: 50 }, 'Fast stream: still 1.3 cm.']],
    make(root) {
      const k = 5.4, Y = 3.5, ws = C.spin(root, C.liq(0x4aa8ee, .7), 50, 32), m = M.metal(0xc9d3de, .25), dr = C.dots(root, 60, 0xffffff, .02), rg = add(root, new T.TorusGeometry(1, .02, 10, 48), new T.MeshBasicMaterial({ color: 0xffd24a }), null, [Math.PI / 2, 0, 0]), a = C.vec3(root, 0x3ee08a, .05).over(), li = C.stick(root, 0xffffff, .01); add(root, K.cyl(.3, .3, .5, 36), m, [0, Y + .25, 0]); add(root, K.cyl(.2, .2, 1.9, 28), m, [-.95, Y + .55, 0], [0, 0, Math.PI / 2]); add(root, new T.SphereGeometry(.31, 28, 20), m, [0, Y + .55, 0]); add(root, K.cyl(.06, .06, .4, 16), m, [0, Y + .95, 0]); add(root, K.rbox(.7, .1, .16, .04), M.paint(0x2f7df0), [0, Y + 1.15, 0]); add(root, K.rbox(.3, 4.8, 2, .03), M.satin(0xe8edf4), [-2, 2.4, 0]); add(root, K.cyl(.85, .65, .65, 44, true), new T.MeshStandardMaterial({ color: 0x2f7df0, side: T.DoubleSide, roughness: .5 }), [0, .33, 0]); const bw = C.col(root, .7, C.liq()); let S = {};
      return { dur: () => 6, draw(t, P) { const dh = h => P.d * Math.sqrt(P.v / Math.sqrt(P.v * P.v + 2 * G * h)), hh = .58; ws.set(Array.from({ length: 50 }, (_, i) => { const h = i / 49 * hh; return [dh(h) / 200 * k * 3, Y - h * k]; })); const T0 = (Math.sqrt(P.v * P.v + 2 * G * hh) - P.v) / G; dr.set(60, i => { const q = ((i / 60 + t * .22 / T0 * .4) % 1) * T0, h = P.v * q + G * q * q / 2; return [dh(h) / 200 * k * 3 * .6 * Math.cos(i * 2.4), Y - h * k, dh(h) / 200 * k * 3 * .6 * Math.sin(i * 2.4) + .02]; }); const h = P.h / 100, r = dh(h) / 200 * k * 3, w = vh(P), y = Y - h * k; rg.scale.set(r + .02, r + .02, 1); rg.position.y = y; a.to([r + .3, y, 0], [r + .3, y - .1 - w * .15, 0]); li.to([-.75, Y, 0], [-.75, y, 0]); const Q = Math.PI * (P.d / 200) ** 2 * P.v * 1e3; bw.put(0, .05, .08 + Math.min(.42, Q * t * .06)); S = { w, d: dh(h), Q, y, r }; },
        read: (t, P) => [{ w: F(S.w, 2) + ' m/s', d: F(S.d, 2) + ' cm', q: F(S.Q * 60, 1) + ' L/min', b: F(10 / S.Q, 0) + ' s' }, 'motion', `${F(S.d, 2)} cm wide at ${P.h} cm`, `d = d₀ √(v₀/v) = ${F(P.d, 1)} × √(${F(P.v, 1)}/${F(S.w, 2)}) = ${F(S.d, 2)} cm.`],
        labels: [C.label(() => F(S.w, 2) + ' m/s', () => [S.r + .75, S.y - .15, 0], 'cyan', 3, 0), C.label(() => F(S.d, 2) + ' cm', () => [S.r, S.y, 0], 'amber', 3, 22), C.label('depth', () => [-.75, (Y + S.y) / 2, 0], undefined, 1, 0)] };
    }
  });

  const LI = [['Water', 1000, .001], ['Thin oil', 900, .01], ['Engine oil', 900, .113]], Re = P => LI[P.k][1] * P.v / 100 * P.d / 100 / LI[P.k][2];
  C.activity({
    nav: 'Calm or wild', title: 'A thread of dye tells the truth', env: 'lab', cam: { w: 8, h: 4.2, target: [0, 1.7, 0], dir: [.08, .14, 1] },
    explain: 'A thin thread of dye enters the middle of a glass tube. In slow flow it stays a straight line: streamline flow. If the flow is too fast, it begins to swing and at last mixes with everything: turbulence.',
    params: [range('v', 'Speed', 1, 20, 1, 3, 'cm/s'), range('d', 'Diameter of the tube', 1, 4, .5, 2, 'cm', 1), choice('k', 'Liquid', LI.map((l, i) => [i, l[0]]), 0)],
    reads: { r: 'Reynolds number', k: 'Kind of flow', c: 'Speed where trouble begins', l: 'Speed for full turbulence' },
    steps: ['Raise the speed of water slowly. When does the thread swing?', 'Make the tube thinner.', 'Try the same speed with oil.'],
    remember: ['Reynolds number Re = ρvd/η, a pure number.', 'Re below 1000: streamline (laminar) flow.', 'Between 1000 and 2000: unsteady. Above 2000: turbulent.', 'Critical speed: the greatest speed for which the flow stays streamline.'],
    note: 'Limits as in the textbook; in very smooth pipes the change can come later. The swirls are drawn, not calculated.',
    auto: [[{ v: 3, d: 2, k: 0 }, 'Re = 600: a straight thread.'], [{ v: 7, d: 2, k: 0 }, 'Re = 1400: it swings.'], [{ v: 20, d: 2, k: 0 }, 'Re = 4000: it mixes with the water.'], [{ v: 20, d: 2, k: 1 }, 'Thin oil: calm again.']],
    make(root) {
      const X = 3.4, Y = 1.75, g = C.group(root), tb = add(g, K.cyl(1, 1, 2 * X, 48, true), C.TUBE(), null, [0, 0, Math.PI / 2]), wm = LI.map((l, i) => add(g, K.cyl(1, 1, 2 * X, 48), C.liq([0x2f8fd8, 0xe6c65a, 0xb8791f][i], .25), null, [0, 0, Math.PI / 2])), dy = C.dots(root, 1500, 0xd9302b, .03), nz = C.stick(root, M.metal(), .035), a = C.vec3(root, 0x3ee08a, .05).over(), dl = C.dial(root, .55, 4000, 1000, 'Re'); g.position.y = Y; wm.forEach(m => { m.castShadow = false; }); tb.castShadow = false; for (const x of [-2.4, 2.4]) add(root, K.rbox(.5, .9, .8, .04), M.satin(0x566274), [x, .45, 0]); const sk = [-2.4, 2.4].map(() => C.stick(root, M.dark(), .08)); dl.position.set(0, 3.25, -.6); let S = {};
      return { dur: () => 8, draw(t, P) { const R = P.d * .2, re = Re(P), sw = K.clamp((re - 1000) / 1000, 0, 1), mx = K.clamp((re - 1800) / 700, 0, 1); tb.scale.set(R + .03, 1, R + .03); wm.forEach((m, i) => { m.visible = i === P.k; m.scale.set(R, 1, R); }); sk.forEach((s, i) => s.to([i ? 2.4 : -2.4, .9, 0], [i ? 2.4 : -2.4, Y - R - .03, 0])); const sp = P.v * .11, L = Math.min(2 * X - .5, .2 + sp * t * 1.6); dy.set(1500, i => { const s = (i + .5) / 1500, x = s * L, w = x - sp * t, gr = K.smooth(x / 2.6), rn = Math.sin(i * 127.1) * 43758.5, j = rn - Math.floor(rn), r2 = Math.sin(i * 311.7) * 9631.3, j2 = r2 - Math.floor(r2), am = sw * R * .55 * gr, sp2 = mx * R * .9 * K.smooth((x - .3) / 2.2) * Math.sqrt(j); const y = am * (Math.sin(w * 4.1) * .6 + Math.sin(w * 7.7 + 1) * .4) * (1 - mx * .6) + sp2 * Math.cos(j2 * 6.283 + w * 3), z = am * Math.sin(w * 5.3 + 2) * .7 * (1 - mx * .6) + sp2 * Math.sin(j2 * 6.283 + w * 3), q = Math.hypot(y, z), e = q > R * .93 ? R * .93 / q : 1; return [-X + .45 + x, Y + y * e, z * e]; }); nz.to([-X - .3, Y, 0], [-X + .45, Y, 0]); a.to([-.5, Y - R - .25, .3], [-.5 + .2 + P.v * .06, Y - R - .25, .3]); dl.set(re); const c = 1000 * LI[P.k][2] / LI[P.k][1] / (P.d / 100) * 100; S = { re, c, R, v: P.v }; },
        read: (t, P) => [{ r: F(S.re, 0), k: S.re < 1000 ? 'streamline' : S.re <= 2000 ? 'unsteady' : 'turbulent', c: F(S.c, 1) + ' cm/s', l: F(2 * S.c, 1) + ' cm/s' }, S.re > 2000 ? 'motion' : 'rest', S.re < 1000 ? 'Streamline flow' : S.re <= 2000 ? 'Unsteady flow' : 'Turbulent flow', `Re = ρvd/η = ${LI[P.k][1]} × ${F(P.v / 100, 2)} × ${F(P.d / 100, 3)} ÷ ${LI[P.k][2]} = ${F(S.re, 0)}.`],
        labels: [C.label('dye', () => [-X + .5, Y, .1], 'amber', 3, 30), C.label(() => S.v + ' cm/s', () => [-.2, Y - S.R - .3, .3], 'cyan', 2, -26)] };
    }
  });
  C.missions(pipe, [
    ['Make the water four times faster.', P => P.d === 3, { d: 3 }],
    ['Let it start with 0.5 m/s and reach 2 m/s.', P => P.v === .5 && P.d === 3, { v: .5, d: 3 }],
    ['Slow the water down to four ninths of its speed.', P => P.d === 9, { d: 9 }],
    ['Let 2.83 litres pass per second, equally fast in both parts.', P => P.v === 1 && P.d === 6, { v: 1, d: 6 }],
    ['Bring water of 2 m/s down to 1.125 m/s.', P => P.v === 2 && P.d === 8, { v: 2, d: 8 }]
  ], { defs: { v: .75, d: 5 } });
})();
