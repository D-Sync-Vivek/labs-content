/* Unit 3: The gravitational constant */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, TAU, GN } = C;
  const m0 = .75, L0 = 2, D0 = 5, th = P => GN * P.M * m0 * L0 / (P.d * P.d) / (P.k * 1e-6), spot = P => 2 * D0 * th(P) * 100, near = (x, y, e) => Math.abs(x - y) < e, cav = {
    nav: 'Cavendish balance', title: 'Weighing a force smaller than a grain of sand', env: 'lab', cam: { w: 6.6, h: 4.3, target: [.1, 1.95, 0], dir: [.1, .75, 1] },
    explain: 'A light rod with two small balls hangs on a thin wire. Two large lead spheres pull the small balls and twist the wire. A mirror throws a light spot on a scale 5 m away. Its shift gives G.',
    params: [range('M', 'Each large sphere', 50, 200, 50, 100, 'kg'), range('d', 'Distance of the centres', .25, .5, .05, .25, 'm', 2), choice('k', 'Wire: twisting torque per radian', [[10, '10 × 10⁻⁶ N m'], [20, '20 × 10⁻⁶ N m'], [40, '40 × 10⁻⁶ N m']], 10)],
    reads: { f: 'Pull on each small ball', q: 'Twist of the wire', s: 'Shift of the light spot', g: 'Result for G' },
    steps: ['Start with 100 kg at 0.25 m. Read the shift of the spot.', 'Use a thinner wire. Why is it better?', 'Calculate G from the twist.'],
    remember: ['At rest: G M m L/d² = τ θ, where τ is the torque per radian.', 'So G = τ θ d² / (M m L).', 'Cavendish did this in 1798. Today: G = 6.67 × 10⁻¹¹ N m²/kg².', 'G is the same everywhere. It must not be mixed up with g.'],
    note: 'Small balls 0.75 kg, rod 2 m. The mirror turns by θ, the light beam by 2θ. The slow swinging is speeded up. The small change of d by the swing is ignored. Arrow lengths follow the square root of the force.',
    auto: [[{ M: 100, d: .25, k: 10 }, 'The spot moves by 16 cm.'], [{ M: 200, d: .25, k: 10 }, 'Twice the mass: 32 cm.'], [{ M: 200, d: .5, k: 10 }, 'Twice the distance: only 8 cm.'], [{ M: 100, d: .25, k: 20 }, 'Stiffer wire: half the twist, 8 cm.']],
    make(root) {
      const k = 1.7, Y = 1.3, rod = C.group(root), big = [1, -1].map(() => add(root, new T.SphereGeometry(1, 40, 28), M.satin(0x5d6875))), wire = C.stick(root, 0xe8eef7, .008), sc = C.group(root), sp = C.glow(root, 0xff3b30, .055), b1 = C.stick(root, 0xff6a5e, .01), b2 = C.stick(root, 0xff6a5e, .01), fo = [0, 1].map(() => C.vec3(root, 0xffc22e, .03)), lamp = add(root, K.rbox(.3, .2, .2, .03), M.dark(), [-.5, Y + .75, 2.1]); rod.position.y = Y; add(rod, K.cyl(.022, .022, 2 * k, 14), M.metal(), null, [0, 0, Math.PI / 2]); for (const s of [1, -1]) add(rod, new T.SphereGeometry(.05, 24, 16), M.paint(0xd9483b), [s * k, 0, 0]); add(rod, K.cyl(.012, .012, .8, 10), M.metal(), [0, .4, 0]); add(rod, K.box(.2, .16, .012), M.mirror ? M.mirror() : M.metal(0xdfe9f5, .1), [0, .75, 0]); add(root, K.box(.1, .1, .5), M.dark(), [0, 3.35, -.2]); add(root, K.box(.1, 3.35, .1), M.dark(), [0, 1.68, -.75]); add(root, K.box(.1, .1, .5), M.dark(), [0, 3.35, -.5]); add(root, K.rbox(1.2, .1, 1.1, .03), M.dark(), [0, .05, -.4]);
      const W = 5, tex = K.canvasTex(1400, 120, (g, w, h) => { g.fillStyle = '#f2ead0'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b2638'; g.font = '700 52px system-ui'; g.textAlign = 'center'; for (let c = 0; c <= 40; c += 2) { const x = 60 + c / 40 * (w - 120); g.fillRect(x - 2, 0, 4, c % 10 ? 22 : 40); if (c % 10 === 0) g.fillText(c + (c === 40 ? ' cm' : ''), Math.min(x, w - 75), 98); } }); add(sc, new T.PlaneGeometry(W, .43), new T.MeshBasicMaterial({ map: tex })); sc.position.set(.55, 3.15, -1.6); const x0 = .55 - W / 2 + W * 60 / 1400, kx = W * 1280 / 1400 / 40; add(root, K.box(W + .1, .5, .04), M.dark(), [.55, 3.15, -1.64]); let S = {};
      return { dur: () => 7, draw(t, P) { const q = th(P), a = q * (1 - Math.exp(-.75 * t) * Math.cos(2.6 * t)), R = Math.cbrt(3 * P.M / 4 / Math.PI / 11340) * k; rod.rotation.y = a; big.forEach((b, i) => { const s = i ? -1 : 1; b.scale.setScalar(R); b.position.set(s * k, Y, -s * P.d * k); const x = s * k * Math.cos(a), z = -s * k * Math.sin(a); fo[i].to([x, Y + R + .08, z], [x, Y + R + .08, z - s * .5 * Math.sqrt(P.M / P.d / P.d / 3200)]); }); wire.to([0, Y + .8, 0], [0, 3.3, 0]); const cm = 1000 * a, X = x0 + kx * cm; S = { q, a, cm, X }; sp.position.set(X, 3.35, -1.55); b1.to([-.5, Y + .75, 2.05], [0, Y + .75, .02]); b2.to([0, Y + .75, .02], [X, 3.35, -1.55]); },
        read: (t, P, done) => [{ f: F(GN * P.M * m0 / P.d / P.d * 1e9, 1) + ' nN', q: F(S.q / C.D, 2) + '°', s: F(done ? spot(P) : S.cm, 1) + ' cm', g: done ? '6.67 × 10⁻¹¹' : 'wait until it rests' }, done ? 'rest' : 'info', done ? `The spot rests at ${F(spot(P), 1)} cm` : 'The rod swings slowly to rest', `θ = ${F(S.q, 4)} rad. G = τθd²/(MmL) = ${P.k} × 10⁻⁶ × ${F(S.q, 4)} × ${F(P.d, 2)}² ÷ (${P.M} × 0.75 × 2).`],
        labels: [C.label('light spot', () => [S.X, 3.35, -1.55], 'amber', 3, 14), C.label('small ball', () => [k, Y, 0], 'cyan', 1, -26), C.label('M', () => big[1].position.toArray(), undefined, 2, -6), C.label('wire', () => [0, 2.7, 0], undefined, 1, 0)] };
    }
  };
  C.activity(cav);

  const W4 = [['Earth', 9.8, 6400, 'earth'], ['Moon', 1.62, 1740, 'moon'], ['Mars', 3.72, 3390, 'mars'], ['Jupiter', 24.8, 69900, 'jupiter']];
  C.activity({
    nav: 'Weigh a planet', title: 'G tells you the mass of the Earth', env: 'studio', cam: { w: 8.9, h: 5, target: [.25, 1.9, 0], dir: [.05, .1, 1] },
    explain: 'Drop a ball and time its fall: that gives g. Add the radius of the planet and G, and you know its mass. Without leaving the room you have weighed the Earth.',
    params: [choice('k', 'You stand on', W4.map((w, i) => [i, w[0]]), 0), range('h', 'Height of the drop', 1, 5, 1, 3, 'm')],
    reads: { t: 'Falling time', g: 'g = 2h ÷ t²', m: 'Mass M = gR² ÷ G', d: 'Mean density' },
    steps: ['Work out g from height and time.', 'Then find M = gR²/G for the Earth.', 'Compare the densities. Which body is not made of rock?'],
    remember: ['At the surface mg = GMm/R², so g = GM/R².', 'M = gR²/G. For the Earth: about 6 × 10²⁴ kg.', 'This is why Cavendish is said to have weighed the Earth.', 'The mass of the falling ball cancels.'],
    note: 'Fall shown at half speed. Radii: Earth 6400, Moon 1740, Mars 3390, Jupiter 69 900 km. Globes are not on one scale.',
    auto: [[{ k: 0, h: 3 }, 'Earth: 6 × 10²⁴ kg.'], [{ k: 1, h: 3 }, 'Moon: slow fall, 81 times less mass.'], [{ k: 3, h: 3 }, 'Jupiter: 300 Earth masses, but low density.']],
    make(root) {
      const G = W4.map(w => { const g = C.globe(root, .85, w[3]); g.position.set(-2.4, 1.55, 0); return g; }), b = C.ball(root, 0xd9483b, .12), sc = C.scale(root, true, [1.1, .1, -.2]), bd = C.board(root, 1.9, .95, { legs: 1.3 }), pl = add(root, K.rbox(.8, .08, .8, .02), M.dark(), [.45, .04, 0]), arm = add(root, K.box(.9, .06, .1), M.dark()), f = C.vec3(root, 0x3ee08a, .04); add(root, K.cyl(.45, .55, .6, 40), M.dark(), [-2.4, .3, 0]); bd.position.set(2.95, 2.2, 0); sc.set(.66, 5); let S = {};
      return { dur: P => 2 * Math.sqrt(2 * P.h / W4[P.k][1]) + 1, draw(t, P) { const [n, g, R] = W4[P.k], T1 = Math.sqrt(2 * P.h / g), u = Math.min(T1, t / 2), y = P.h - g * u * u / 2, M1 = g * (R * 1e3) ** 2 / GN; G.forEach((q, i) => { q.visible = i === P.k; q.rotation.y = -.3 + t * .3; }); b.position.set(.45, .22 + y * .66, 0); arm.position.set(.45, .42 + P.h * .66, -.1); f.to([.45, .1 + y * .66, .1], [.45, .1 + y * .66 - g * .02, .1]); S = { n, g, T1, u, M1, d: 3 * g / (4 * Math.PI * GN * R * 1e3) }; bd.set([[C.sci(M1, 2) + ' kg', .25, '#ffd24a'], ['mass of ' + (n === 'Moon' ? 'the Moon' : n === 'Earth' ? 'the Earth' : n), .16, '#9db0ce']]); },
        read: (t, P) => [{ t: F(S.u, 2) + ' s', g: F(S.g, 2) + ' m/s²', m: C.sci(S.M1, 2) + ' kg', d: F(S.d, 0) + ' kg/m³' }, S.u >= S.T1 ? 'rest' : 'motion', S.u >= S.T1 ? `${S.n}: ${C.sci(S.M1, 2)} kg` : 'Falling', `g = 2 × ${P.h} ÷ ${F(S.T1, 2)}² = ${F(S.g, 2)} m/s². M = ${F(S.g, 2)} × (${C.sci(W4[P.k][2] * 1e3, 2)})² ÷ 6.67 × 10⁻¹¹.`],
        labels: [C.label(() => S.n, () => [-2.4, 2.4, 0], 'cyan', 2, 8)] };
    }
  });

  C.activity({
    nav: 'Change G', title: 'What if gravity were stronger?', env: 'space', cam: C.SKY,
    explain: 'Nobody can change G. In this model you can. A planet starts at the same place with the same speed each time. With the real G its orbit is a circle. What happens to it with another G?',
    params: [range('g', 'G compared with the real value', .5, 3, .25, 1.5, '×', 2), range('m', 'Mass of the star', 1, 2, .5, 1, 'Suns', 1)],
    reads: { p: 'G × M compared with now', o: 'Orbit', n: 'Nearest and farthest', w: 'Your weight (60 kg)' },
    steps: ['Raise G a little. Does the planet fall into the star?', 'Halve G. Does it stay?', 'Take G = 1.5 and 1 Sun, then find another way to get the same path.'],
    remember: ['The motion depends only on the product GM.', 'So planets alone never tell G and M separately. Cavendish\'s experiment was needed.', 'Half of GM at the same speed: the planet just escapes.', 'g = GM/R² would change in step with G.'],
    note: 'Start: 1 AU from the star, at the right, moving up at 29.8 km/s. The clip shows two years.',
    auto: [[{ g: 1, m: 1 }, 'The real G: a circle.'], [{ g: 1.5, m: 1 }, 'Stronger: a smaller ellipse.'], [{ g: .75, m: 1 }, 'Weaker: a wider orbit.'], [{ g: .5, m: 1 }, 'Half: the planet leaves for good.']],
    make(root) {
      const k = 1.55, sun = C.globe(root, .2, 'sun'), pl = C.globe(root, .11, 'blue'), rf = C.ring(root, 0x4a5a78, 160, .011), tr = C.dots(root, 700, 0xffd24a, .017); rf.go(k); let key = '', o, S = {};
      return { dur: () => 8, draw(t, P) { const mu = P.g * P.m, q = '' + mu; if (q !== key) { key = q; o = C.orbit(mu, 1, 1); } const s = t / 8 * 2 * TAU, p = o.at(s); sun.size(.16 + .05 * P.m); pl.position.set(p[0] * k, p[1] * k, 0); tr.set(Math.floor(t / 8 * 698) + 1, i => { const z = o.at(i / 698 * 2 * TAU); return [z[0] * k, z[1] * k, 0]; }); S = { mu, p: [p[0] * k, p[1] * k, 0], r: Math.hypot(...p) }; },
        read: (t, P) => [{ p: F(S.mu, 2) + ' ×', o: !o.bound ? 'open: it escapes' : o.e < 1e-6 ? 'circle' : 'ellipse, e = ' + F(o.e, 2), n: o.bound ? `${F(o.rp, 2)} and ${F(o.ra, 2)} AU` : '1.00 AU, no limit', w: F(588 * P.g, 0) + ' N' }, o.bound ? 'rest' : 'motion', !o.bound ? 'The planet escapes' : o.e < 1e-6 ? 'A circle, as in our world' : S.mu > 1 ? 'A smaller orbit, but no crash' : 'A larger orbit', o.bound ? `One round takes ${F(o.T / TAU, 2)} years. Distance now: ${F(S.r, 2)} AU.` : `The speed just suffices to get away. Distance now: ${F(S.r, 2)} AU.`],
        labels: [C.label('planet', () => S.p, 'cyan', 3, 12), C.label('orbit with the real G', () => [-1.1, 1.1, 0], undefined, 1, 14)] };
    }
  });
  C.missions(cav, [
    ['Use 100 kg spheres and move the spot by 16 cm.', P => P.M === 100 && near(spot(P), 16, .1), { M: 100, d: .25, k: 10 }],
    ['Set the distance to 0.50 m and still get a shift of 8 cm.', P => near(P.d, .5, 1e-6) && near(spot(P), 8, .1), { M: 200, d: .5, k: 10 }],
    ['Get a shift of 8 cm with the stiffest wire.', P => P.k === 40 && near(spot(P), 8, .1), { M: 200, d: .25, k: 40 }],
    ['Make the greatest shift.', P => P.M === 200 && near(P.d, .25, 1e-6) && P.k === 10, { M: 200, d: .25, k: 10 }],
    ['Make the smallest shift.', P => P.M === 50 && near(P.d, .5, 1e-6) && P.k === 40, { M: 50, d: .5, k: 40 }]
  ], { defs: { M: 150, d: .35, k: 20 } });
})();
