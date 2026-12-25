/* Unit 2: Energy */
(function () {
  const C = C7, { F, M, T, K, range, choice, add } = C;
  const cart = (root, col) => { const g = C.group(root); add(g, K.rbox(1.1, .5, .8, .08), M.paint(col), [0, .5, 0]); for (const x of [-.36, .36]) for (const z of [-.42, .42]) add(g, K.cyl(.17, .17, .1, 18), M.rubber(), [x, .18, z], [Math.PI / 2, 0, 0]); return g; };

  const ke = {
    nav: 'Kinetic', title: 'Moving things can do work', env: 'park', cam: { w: 11.5 },
    explain: 'A cart hits a box and pushes it against friction. The faster or heavier the cart, the farther the box goes. KE = ½ m v².',
    params: [range('m', 'Mass of cart', 1, 6, 1, 2, 'kg'), range('v', 'Speed of cart', 1, 5, 1, 2, 'm/s')],
    reads: { k: 'Kinetic energy', d: 'Box pushed', v: 'Cart speed', w: 'Work on box' },
    steps: ['Predict how far the box goes.', 'Double the mass, then double the speed instead.', 'Which change moves the box more?'],
    remember: ['Kinetic energy is the energy of motion: ½ m v².', 'Double speed gives four times the kinetic energy.', 'Energy is the ability to do work.'],
    note: 'All the cart’s energy is taken to go into pushing the box against a 20 N friction force (an idealised hit).',
    auto: [[{ m: 2, v: 2 }, '4 J pushes the box 0.2 m.'], [{ m: 4, v: 2 }, 'Double mass: double distance.'], [{ m: 2, v: 4 }, 'Double speed: four times the distance.']],
    make(root) {
      add(root, K.box(14, .04, 1.6), C.surface('wood', [6, 1]), [0, 0, 0]);
      const c = cart(root, 0x2f7df0), box = C.crate(root, .8), arr = C.arrow(root, K.CYAN, .07), ch = C.bars('Energy'), X0 = -5, HIT = -1; let x = 0, bx = 0, v = 0, E = 4, d = 0;
      return { chart: ch, dur: P => (HIT - X0) / P.v + 2 * (.5 * P.m * P.v * P.v / 20) / P.v + .2,
        draw(t, P) { E = .5 * P.m * P.v * P.v; const D = E / 20, th = (HIT - X0) / P.v, T2 = 2 * D / P.v, u = Math.max(0, Math.min(T2, t - th)); d = T2 ? D * (2 * u / T2 - (u / T2) ** 2) : 0; v = t < th ? P.v : P.v * (1 - u / T2); x = t < th ? X0 + P.v * t : HIT + d; bx = HIT + .97 + d; c.position.x = x; c.scale.y = .8 + P.m * .08; box.position.x = bx; arr.vec(x - .4, 1.3, 0, v * .4, 0); ch.draw([['Kinetic', E - 20 * d, '#5aa8ff'], ['Work on box', 20 * d, '#ffc857']], 75, 'J'); },
        read: (t, P, done) => [{ k: F(E - 20 * d, 1) + ' J', d: F(d, 2) + ' m', v: F(v, 1) + ' m/s', w: F(20 * d, 1) + ' J' }, done ? 'rest' : 'info', done ? 'Box moved ' + F(E / 20, 2) + ' m' : d ? 'Kinetic energy is doing work' : 'Cart approaching', `Starting KE = ½ × ${F(P.m, 0)} × ${F(P.v, 0)}² = ${F(E, 1)} J`],
        labels: [C.label(() => v > .05 ? F(v, 1) + ' m/s' : '', () => [x, 1.55], 'cyan'), C.label(() => d > .02 ? 'moved ' + F(d, 2) + ' m' : '', () => [bx, 1.2], 'amber', 3)] };
    }
  };
  C.activity(ke);

  const pe = {
    nav: 'Potential', title: 'Energy stored by height', env: 'park', cam: { w: 9, h: 6.6, target: [0, 2.6, 0] },
    explain: 'A crane lifts an iron ball and drops it on a peg. The higher or heavier the ball, the deeper the peg goes. PE = m g h.',
    params: [range('m', 'Mass of ball', 1, 8, 1, 2, 'kg'), range('h', 'Height', 1, 4, .5, 2, 'm', 1)],
    reads: { p: 'Potential energy', k: 'Kinetic energy', h: 'Height now', s: 'Peg sinks' },
    steps: ['Watch the two bars during the fall.', 'Double the height.', 'Find two settings with 80 J.'],
    remember: ['Gravitational potential energy = m × g × h.', 'While falling, PE changes into KE.', 'Height is measured from a chosen zero level.'],
    note: 'g = 10 m/s². The peg depth is drawn in proportion to the energy.',
    auto: [[{ m: 2, h: 2 }, '40 J stored, then released.'], [{ m: 2, h: 4 }, 'Twice the height: twice the energy.'], [{ m: 8, h: 4 }, 'Heavy and high: the peg sinks deepest.']],
    make(root) {
      add(root, K.box(.22, 5.6, .22), M.paint(0xf2b01e), [-1.6, 2.8, 0]); add(root, K.box(2, .18, .18), M.paint(0xf2b01e), [-.7, 5.55, 0]);
      add(root, K.rbox(2.2, .5, 1.6, .08), C.surface('soil'), [0, .25, 0]);
      const rope = C.rod(root, M.dark(), .018), ball = add(root, new T.SphereGeometry(.3, 32, 20), M.metal(0x777d86, .35)), peg = add(root, K.cyl(.09, .09, .8, 12), M.metal(0xd2a24c, .4)), ch = C.bars('Potential and kinetic energy');
      let y = 0, E = 0, H = 2, sink = 0, k = 0;
      return { chart: ch, dur: P => 1 + Math.sqrt(2 * P.h / 10) + .6,
        draw(t, P) { H = P.h; E = P.m * 10 * P.h; const tf = Math.sqrt(2 * P.h / 10), u = Math.max(0, Math.min(tf, t - 1)), after = Math.min(1, Math.max(0, (t - 1 - tf) / .4)), h = P.h - 5 * u * u; sink = after * E / 320 * .4; const base = 1.3; y = base + Math.max(0, h) - sink; k = after ? E * (1 - after) : E - P.m * 10 * Math.max(0, h); ball.scale.setScalar(.7 + P.m * .06); ball.position.set(0, y + .3 * (.7 + P.m * .06) - .02, 0); peg.position.set(0, .9 - sink, 0); rope.join(0, 5.5, 0, t < 1 ? y + .5 : 5.2); ch.draw([['Potential', after ? 0 : P.m * 10 * h, '#ffc857'], ['Kinetic', k, '#5aa8ff'], ['Used on peg', after * E, '#ff5d73']], 320, 'J'); this.pe = after ? 0 : P.m * 10 * h; this.h = after ? 0 : h; },
        read(t, P, done) { return [{ p: F(this.pe, 0) + ' J', k: F(k, 0) + ' J', h: F(this.h, 2) + ' m', s: F(sink * 100, 0) + ' cm' }, done ? 'rest' : 'info', done ? 'All energy used on the peg' : t < 1 ? 'Stored energy: ' + F(E, 0) + ' J' : 'PE is changing to KE', `PE = ${F(P.m, 0)} × 10 × ${F(P.h, 1)} = ${F(E, 0)} J`]; },
        labels: [C.label(() => F(H, 1) + ' m above the peg', () => [1, 1.3 + H], undefined, 1), C.label(() => 'Peg', () => [.5, .8, .8], 'amber')] };
    }
  };
  C.activity(pe);

  C.activity({
    nav: 'Conservation', title: 'Roller coaster energy', env: 'park', cam: { w: 14.5, h: 6, target: [0, 2.2, 0] },
    explain: 'A car is released from rest. PE changes to KE and back. Add friction and see where the missing mechanical energy goes.',
    params: [range('h', 'Release height', 1, 5, .5, 4, 'm', 1), range('k', 'Second hill height', 1, 5, .5, 2, 'm', 1), choice('f', 'Friction', [[0, 'None'], [.4, 'Some'], [1, 'More']])],
    reads: { p: 'Potential', k: 'Kinetic', v: 'Speed', q: 'Turned into heat' },
    steps: ['Release from 4 m with a 2 m hill.', 'Make the hill higher than the release point. What happens?', 'Turn friction on and watch the total.'],
    remember: ['Without friction, PE + KE stays the same.', 'The car can never climb above its release height.', 'Friction turns some mechanical energy into heat; total energy is still conserved.'],
    note: 'Car mass 10 kg, g = 10 m/s². Friction is modelled as a steady slowing force.',
    auto: [[{ h: 4, k: 2, f: 0 }, 'The car clears the lower hill.'], [{ h: 2, k: 4, f: 0 }, 'Hill too high: the car rolls back.'], [{ h: 4, k: 3, f: 1 }, 'Friction slowly steals mechanical energy.']],
    make(root) {
      const H = (x, P) => x < 0 ? P.h * (1 - Math.cos(Math.PI * x / 6)) / 2 : P.k * (1 - Math.cos(Math.PI * x / 3.5)) / 2; /* left hill then second hill */
      const height = (x, P) => x < -6 ? P.h : x < 0 ? P.h * ((-x / 6) ** 2 * (3 + 2 * x / 6)) : x < 3.5 ? P.k * ((x / 3.5) ** 2 * (3 - 2 * x / 3.5)) : P.k * (((7 - x) / 3.5) ** 2 * (3 - 2 * (7 - x) / 3.5));
      const track = C.group(root), car = C.group(root); add(car, K.rbox(.6, .32, .5, .07), M.paint(0xff5d73), [0, .28, 0]); for (const x of [-.2, .2]) add(car, K.cyl(.11, .11, .56, 14), M.rubber(), [x, .11, 0], [Math.PI / 2, 0, 0]);
      let key = '', path = [], x = -6, p = 0, k = 0, q = 0, P0;
      const build = P => {
        track.traverse(o => o.geometry && o.geometry.dispose()); track.clear();
        const pts = []; for (let i = 0; i <= 120; i++) { const u = -6 + 13 * i / 120; pts.push([u, height(u, P), 0]); }
        for (const z of [-.24, .24]) add(track, K.tube(pts.map(a => [a[0], a[1], z]), .045, 160, 8), M.metal(0xd9dee6, .25));
        for (let u = -6; u <= 7; u += .65) { const h = height(u, P); if (h > .15) add(track, K.cyl(.05, .07, h, 8), M.paint(0x3a4a68), [u, h / 2, 0]); }
        path = []; let u = -5.98, v = 0, heat = 0; const dt = .002;
        for (let i = 0; i <= 8 / dt; i++) { const d = (height(u + .001, P) - height(u - .001, P)) / .002, n = Math.hypot(1, d); if (i % 10 === 0) path.push([u, v, heat]); v += -10 * d / n * dt; const loss = Math.min(Math.abs(v), P.f * dt); v -= Math.sign(v) * loss; heat += 10 * Math.abs(v) * loss; u += v / n * dt; if (u < -6) { u = -6; v = 0; } if (u > 7) { u = 7; v = 0; } }
      };
      const ch = C.bars('Energy of the car');
      return { chart: ch, dur: () => 8,
        draw(t, P) { P0 = P; const id = P.h + '|' + P.k + '|' + P.f; if (id !== key) { key = id; build(P); } const s = path[Math.min(path.length - 1, Math.round(t / .02))]; x = s[0]; const h = height(x, P), d = (height(x + .01, P) - height(x - .01, P)) / .02; car.position.set(x, h + .03, 0); car.rotation.z = Math.atan(d); p = 100 * h; k = 5 * s[1] * s[1]; q = s[2]; ch.draw([['Potential', p, '#ffc857'], ['Kinetic', k, '#5aa8ff'], ['Heat', q, '#ff5d73'], ['Total', p + k + q, '#3ee0c4']], 500, 'J'); },
        read: (t, P, done) => [{ p: F(p, 0) + ' J', k: F(k, 0) + ' J', v: F(Math.sqrt(k / 5), 1) + ' m/s', q: F(q, 0) + ' J' }, done ? 'rest' : 'info', P.f ? 'Mechanical energy is falling' : 'Mechanical energy stays constant', `Released with PE = 10 × 10 × ${F(P.h, 1)} = ${F(100 * P.h, 0)} J`],
        labels: [C.label(() => P0 ? 'Release ' + F(P0.h, 1) + ' m' : '', () => [-6, (P0 ? P0.h : 0) + .8], 'amber', 1), C.label(() => F(Math.sqrt(k / 5), 1) + ' m/s', () => [x, p / 100 + .8], 'cyan', 3)] };
    }
  });

  C.missions(pe, [
    ['Store exactly 60 J in the ball using a 2 kg ball.', P => P.m === 2 && P.h === 3, { m: 2, h: 3 }],
    ['Store 100 J at a height of 2 m.', P => P.m === 5 && P.h === 2, { m: 5, h: 2 }],
    ['Store 140 J using the greatest height.', P => P.m * P.h === 14 && P.h >= 3.5, { m: 4, h: 3.5 }],
    ['Give the ball the same energy as 4 kg at 3 m, using 6 kg.', P => P.m === 6 && P.h === 2, { m: 6, h: 2 }],
    ['Sink the peg with the maximum energy, 320 J.', P => P.m === 8 && P.h === 4, { m: 8, h: 4 }]
  ], { defs: { m: 1, h: 1 } });
})();
