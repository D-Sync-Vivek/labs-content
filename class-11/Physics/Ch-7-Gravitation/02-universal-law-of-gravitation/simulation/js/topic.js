/* Unit 2: Universal law of gravitation */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, TAU, GN } = C, D = Math.PI / 180;
  const nN = P => GN * P.a * P.b / P.r / P.r * 1e9, near = (x, y, e = 1e-6) => Math.abs(x - y) < e, two = {
    nav: 'Two spheres', title: 'Everything pulls on everything', env: 'lab', cam: { w: 8, h: 4.6, target: [0, 1.7, 0], dir: [.06, .12, 1] },
    explain: 'Two lead spheres attract each other. The force is tiny, but it follows a simple law: it grows with both masses and falls with the square of the distance between the centres.',
    params: [range('a', 'Mass of the red sphere', 20, 100, 20, 60, 'kg'), range('b', 'Mass of the blue sphere', 20, 100, 20, 60, 'kg'), range('r', 'Distance of the centres', 1, 3, .5, 1.5, 'm', 1)],
    reads: { f: 'Force on each sphere', p: 'Product of the masses', q: '1 ÷ r²', w: 'Compared with the weight of the red sphere' },
    steps: ['Double one mass. What happens to both arrows?', 'Double the distance instead.', 'Why are the two arrows always equally long?'],
    remember: ['F = G m₁m₂/r², always an attraction along the line of centres.', 'G = 6.67 × 10⁻¹¹ N m²/kg².', 'Both forces are equal and opposite, even if the masses differ.', 'Twice the distance: one quarter of the force.'],
    note: 'nN = billionth of a newton. The arrow length grows with the square root of the force, so that weak forces stay visible.',
    auto: [[{ a: 100, b: 100, r: 1 }, '100 kg each, 1 m apart: 667 nN.'], [{ a: 100, b: 100, r: 2 }, 'Twice as far: one quarter, 167 nN.'], [{ a: 100, b: 20, r: 1 }, 'Unequal masses: still equal forces.']],
    make(root) {
      const k = 1.75, Y = 1.75, mk = c => { const g = C.group(root); g.s = add(g, new T.SphereGeometry(1, 40, 28), M.paint(c)); g.p = add(g, K.cyl(.05, .05, 1, 16), M.satin(0x8a97a8)); add(g, K.cyl(.3, .36, .1, 32), M.dark(), [0, .05, 0]); g.size = m => { const r = Math.cbrt(3 * m / 4 / Math.PI / 11340) * k * 1.2; g.s.scale.setScalar(r); g.s.position.y = Y; g.p.scale.y = Y - r; g.p.position.y = (Y - r) / 2; return r; }; return g; }, A = mk(0xd9483b), B = mk(0x2f7df0), fa = C.vec3(root, 0xffc22e, .05), fb = C.vec3(root, 0xffc22e, .05), sp = C.stick(root, 0x3a4a68, .012), graph = C.graph('Force against distance'); let S = {};
      return { chart: graph, dur: () => 2.6, draw(t, P) { const x = P.r * k / 2, f = nN(P), L = 1.55 * Math.sqrt(f / 667) * K.smooth(t / 1.6); A.position.x = -x; B.position.x = x; const ra = A.size(P.a), rb = B.size(P.b); S = { x, f, ra, rb, L }; fa.to([-x, Y + .48, .1], [-x + L, Y + .48, .1]); fb.to([x, Y + .72, .1], [x - L, Y + .72, .1]); sp.to([-x, 1.2, .4], [x, 1.2, .4]); const c = P.a * P.b * GN * 1e9, top = [50, 100, 200, 400, 800].find(q => q >= c); graph.draw({ x0: 0, x1: 3, y0: 0, y1: top, nx: 6, ny: 4, xd: 1, yd: top < 100 ? 1 : 0, xl: 'distance (m)', yl: 'F (nN)', lines: [[r => c / r / r, '#3ee0c4', P.a + ' kg and ' + P.b + ' kg', undefined, 1, 3]], dots: [[P.r, f, '#ffffff']] }); },
        read: (t, P) => [{ f: F(S.f, S.f < 10 ? 2 : 0) + ' nN', p: P.a * P.b + ' kg²', q: F(1 / P.r / P.r, 2) + ' per m²', w: '1 : ' + C.sci(P.a * 9.8 / S.f * 1e9, 1) }, 'rest', `Each pulls with ${F(S.f, S.f < 10 ? 2 : 0)} nN`, `6.67 × 10⁻¹¹ × ${P.a} × ${P.b} ÷ ${F(P.r, 1)}² = ${C.sci(S.f * 1e-9, 2)} N.`],
        labels: [C.label(() => F(S.f, S.f < 10 ? 2 : 0) + ' nN', () => [-S.x, Y + .48, .1], 'amber', 3, 8), C.label(() => F(S.f, S.f < 10 ? 2 : 0) + ' nN', () => [S.x, Y + .72, .1], 'amber', 3, 8), C.label('r', () => [0, 1.2, .4], 'cyan', 2, -22)] };
    }
  };
  C.activity(two);

  const V = [[0, 1], [-Math.sqrt(3) / 2, -.5], [Math.sqrt(3) / 2, -.5]];
  C.activity({
    nav: 'Add the pulls', title: 'Many masses: add the forces as vectors', env: 'studio', cam: { w: 6.6, h: 4.6, target: [0, .1, .1], dir: C.TOP },
    explain: 'Three masses stand at the corners of an equal-sided triangle. A 2 kg ball lies at the centre, 1 m from each. Every corner mass pulls on it. The green arrow is the sum.',
    params: [range('a', 'Mass at A (top)', 0, 3, 1, 1, 'kg'), range('b', 'Mass at B (left)', 0, 3, 1, 1, 'kg'), range('c', 'Mass at C (right)', 0, 3, 1, 1, 'kg')],
    reads: { x: 'Sum along x', y: 'Sum along y', f: 'Total force', d: 'Direction from the x axis' },
    steps: ['Take three equal masses. Why is the sum zero?', 'Double the mass at A. Predict size and direction.', 'Remove one mass. Where does the sum point?'],
    remember: ['Superposition: the total force is the vector sum of the separate pulls.', 'One pair does not disturb the other.', 'Equal masses at the corners: by symmetry the sum is zero.', 'Textbook case, A doubled: 2Gm² towards A.'],
    note: 'Seen from above. All forces are in units of 10⁻¹⁰ N.',
    auto: [[{ a: 1, b: 1, c: 1 }, 'Three equal masses: the pulls cancel.'], [{ a: 2, b: 1, c: 1 }, 'A doubled: 1.33 × 10⁻¹⁰ N towards A.'], [{ a: 0, b: 1, c: 1 }, 'A removed: the same size, opposite direction.']],
    make(root) {
      const p = C.plane(root, { x0: -2.2, x1: 2.2, y0: -1.4, y1: 1.7, k: 1.4, tone: 'dark', nums: false }), col = [0xd9483b, 0xe0a92e, 0x2f7df0], cs = [0xff7d6e, 0xffc22e, 0x5ab0ff], B = col.map(c => C.ball(root, c, 1)), O = C.ball(root, 0xf4f1ea, .075), ar = cs.map(c => p.arrow(c, .035)), R = p.arrow(0x3ee08a, .05), ln = [0, 1, 2].map(() => p.line(0x5b6f92, .01)); O.position.set(...p.at(0, 0, .3)); let S = {};
      return { dur: () => 3, draw(t, P) { const m = [P.a, P.b, P.c], u = K.smooth(t / 1.2), w = K.smooth((t - 1.3) / 1.3), k = .32; let x = 0, y = 0; m.forEach((q, i) => { B[i].visible = q > 0; const r = .1 + .07 * Math.cbrt(q); B[i].scale.setScalar(r); B[i].position.set(...p.at(...V[i], r)); ar[i].set(0, 0, V[i][0] * q * k * u, V[i][1] * q * k * u, .3); if (!q) ar[i].visible = false; ln[i].set(...V[i], ...V[(i + 1) % 3], .03); x += V[i][0] * q; y += V[i][1] * q; }); const f = Math.hypot(x, y); R.set(0, 0, x * k * w, y * k * w, .42); if (f < 1e-9) R.visible = false; S = { m, x: x * 1.334, y: y * 1.334, f: f * 1.334, X: x * k * w, Y: y * k * w }; },
        read: (t, P) => [{ x: num(S.x, 2), y: num(S.y, 2), f: F(S.f, 2) + ' × 10⁻¹⁰ N', d: C.ang(S.x, S.y) }, 'rest', S.f < 1e-6 ? 'The pulls cancel' : `Total: ${F(S.f, 2)} × 10⁻¹⁰ N`, 'Each kilogram at a corner pulls with G × 2 kg × 1 kg ÷ (1 m)² = 1.33 × 10⁻¹⁰ N.'],
        labels: [...'ABC'].map((s, i) => p.lab(() => S.m && S.m[i] ? s : '', () => [...V[i], .3], i === 1 ? 'amber' : i === 2 ? 'cyan' : undefined, 2, 14)).concat(p.lab(() => S.f > .01 ? 'sum' : '', () => [S.X, S.Y, .42], undefined, 3, 12)) };
    }
  });

  const FO = (P, r) => r >= 1 ? P.m * GN / r / r * 1e9 : P.k ? P.m * GN * r * 1e9 : 0;
  C.activity({
    nav: 'Shell and ball', title: 'What if you go inside?', env: 'space', cam: C.SKY,
    explain: 'A hollow shell and a solid ball of the same mass pull a 1 kg probe. Outside there is no difference. Inside the shell the force vanishes. Move the probe and compare.',
    params: [choice('k', 'Body', [[0, 'Hollow shell'], [1, 'Solid ball']], 0), range('r', 'Distance from the centre', 0, 3, .25, 2, 'm', 2), range('m', 'Mass of the body', 1000, 4000, 1000, 2000, 'kg')],
    reads: { f: 'Force on the probe', c: 'Mass that counts', o: 'Force at the surface', w: 'Where' },
    steps: ['Compare shell and ball at 2 m.', 'Go inside the shell. What does the force do?', 'Go inside the solid ball, halfway to the centre.'],
    remember: ['Outside, a shell pulls as if all its mass were at its centre.', 'Inside a uniform shell the total force is zero at every place.', 'So a solid ball also acts like a point mass outside.', 'Inside a solid ball only the part closer to the centre counts: F ∝ r.'],
    note: 'Radius of the body 1 m. Inside the shell, the near wall is closer but smaller in area: each pair of opposite pulls cancels.',
    auto: [[{ k: 0, r: 2, m: 2000 }, 'Outside: 33 nN, as from a point.'], [{ k: 0, r: .5, m: 2000 }, 'Inside the shell: zero.'], [{ k: 1, r: .5, m: 2000 }, 'Inside the ball: half of the surface value.']],
    make(root) {
      const k = 1.75, X = -2.7, gl = (r, c, o) => { const m = add(root, new T.SphereGeometry(r, 48, 32), new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .3, transparent: true, opacity: o, depthWrite: false })); m.castShadow = false; m.position.x = X; return m; }, sh = gl(k, 0x5ab0ff, .28), ou = gl(k, 0xe0a92e, .22), co = gl(1, 0xe0a92e, .75), rim = C.ring(root, 0x9fd0ff, 160, .03), pr = C.glow(root, 0xffffff, .09), f = C.vec3(root, 0x3ee08a, .05), ch = [0, 1, 2].map(() => C.stick(root, 0x9db0ce, .008)), pa = Array.from({ length: 6 }, (_, i) => C.vec3(root, i % 2 ? 0xff7d6e : 0xffc22e, .025)), graph = C.graph('Force against distance'); rim.go(k, X, 0, 0); let S = {};
      return { chart: graph, dur: () => 3, draw(t, P) { const r = 3 + (P.r - 3) * K.smooth(t / 2.2), x = X + r * k, v = FO(P, r), ins = !P.k && r < 1; S = { r, v, x }; sh.visible = !P.k; ou.visible = co.visible = !!P.k; rim.visible = !P.k; co.scale.setScalar(Math.max(.02, Math.min(1, r)) * k); pr.position.set(x, 0, .02); f.to([x, 0, .1], [x - v / (P.m * GN * 1e9) * 1.5, 0, .1]); [30, 90, 150].forEach((q, i) => { const c = Math.cos(q * D), s = Math.sin(q * D), b = r * c, h = Math.sqrt(Math.max(0, 1 - r * r * s * s)); ch[i].visible = ins; if (ins) ch[i].to([x + (h - b) * c * k, (h - b) * s * k, 0], [x + (-h - b) * c * k, (-h - b) * s * k, 0]); [1, -1].forEach((g, j) => { const a = pa[i * 2 + j]; a.visible = false; if (ins) a.to([x, 0, .05], [x + g * c * .5, g * s * .5, .05]); }); }); const top = P.m * GN * 1e9; graph.draw({ x0: 0, x1: 3, y0: 0, y1: Math.ceil(top / 100) * 100, nx: 6, ny: 4, xd: 1, xl: 'distance from the centre (m)', yl: 'F (nN)', lines: [[q => FO(P, q), '#3ee0c4', P.k ? 'solid ball' : 'shell', undefined, 0, .999], [q => FO(P, q), '#3ee0c4', '', undefined, 1, 3]], dots: [[r, v, '#ffffff']] }); },
        read: (t, P) => [{ f: F(S.v, 1) + ' nN', c: S.r >= 1 ? P.m + ' kg, all' : P.k ? F(P.m * S.r ** 3, 0) + ' kg' : 'none', o: F(P.m * GN * 1e9, 1) + ' nN', w: S.r > 1.001 ? 'outside' : S.r > .999 ? 'at the surface' : 'inside' }, 'rest', S.v < .01 ? 'No force at all' : `Force ${F(S.v, 1)} nN towards the centre`, S.r >= 1 ? `G × ${P.m} × 1 ÷ ${F(S.r, 2)}²: the same for shell and ball.` : P.k ? 'Only the bright inner ball pulls. The outer layers cancel.' : 'Opposite pulls cancel in pairs, in every direction.'],
        labels: [C.label('probe', () => [S.x, 0, .1], 'cyan', 3, 14), C.label('centre', () => [X, 0, 0], undefined, 1, -20)] };
    }
  });
  C.missions(two, [
    ['Reach the greatest force.', P => near(nN(P), 667, .01), { a: 100, b: 100, r: 1 }],
    ['Keep 100 kg on both sides and make the force one quarter of the greatest.', P => P.a === 100 && P.b === 100 && P.r === 2, { a: 100, b: 100, r: 2 }],
    ['At 2 m, get the force that two 20 kg spheres have at 1 m.', P => P.r === 2 && P.a * P.b === 1600, { a: 40, b: 40, r: 2 }],
    ['Make the force exactly 6.67 nN.', P => near(nN(P), 6.67, .001), { a: 20, b: 20, r: 2 }],
    ['Find the weakest force.', P => P.a === 20 && P.b === 20 && P.r === 3, { a: 20, b: 20, r: 3 }]
  ], { defs: { a: 80, b: 40, r: 2.5 } });
})();
