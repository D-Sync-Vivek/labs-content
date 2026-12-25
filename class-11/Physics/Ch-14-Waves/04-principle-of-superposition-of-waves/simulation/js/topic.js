/* Unit 4: The principle of superposition of waves */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, W = 2 * Math.PI, rd = a => a * Math.PI / 180, near = (a, b, e = .02) => Math.abs(a - b) < e;
  C.activity({
    nav: 'Pulses that meet', title: 'They add up and go on', env: 'studio', cam: { w: 7.4, h: 4.1, target: [0, 1.75, 0], dir: [.05, .13, 1] },
    explain: 'Two pulses run towards each other on one rope. Where they meet, the rope simply shows the sum of both. A hill and a valley of the same size erase each other for a moment. Afterwards both go on as if nothing had happened!',
    params: [range('a', 'Red pulse from the left', -8, 8, 1, 6, 'cm'), range('b', 'Blue pulse from the right', -8, 8, 1, 4, 'cm'), range('w', 'Width of the pulses', 20, 50, 10, 30, 'cm')],
    reads: { y: 'Middle of the rope', m: 'Largest height at the meeting', r: 'Red alone there', b: 'Blue alone there' },
    steps: ['Let two hills meet.', 'Make +6 cm and −6 cm meet. Stop at the right moment.', 'Compare the pulses before and after.'],
    remember: ['Superposition: y = y₁ + y₂ at every point and every moment.', 'After the meeting each pulse goes on unchanged.', 'When the rope is flat for a moment, the energy is in its motion.', 'The principle holds for small heights.'],
    note: 'Heights are drawn 10 times too large. The thin red and blue lines show each pulse alone. Pulse speed 0.6 m/s.',
    auto: [[{ a: 6, b: 4, w: 30 }, '6 + 4 = 10 cm at the meeting.'], [{ a: 6, b: -6, w: 30 }, 'Hill and valley: for a moment a flat rope.'], [{ a: 8, b: -3, w: 30 }, '8 − 3 = 5 cm.']],
    make(root) {
      const Y = 1.85, q = .1, rp = C.rope(root, 261, .05, M.paint(0xe0a92e)), l1 = C.ribbon(root, 201, 0xff5a4a, .022), l2 = C.ribbon(root, 201, 0x4a90ff, .022), ch = C.graph('Middle of the rope against time'), p1 = (x, t, P) => P.a * Math.exp(-(((x + 2.2 - .6 * t) / (P.w / 100)) ** 2)), p2 = (x, t, P) => P.b * Math.exp(-(((x - 2.2 + .6 * t) / (P.w / 100)) ** 2)); for (const s of [-1, 1]) { add(root, K.cyl(.07, .09, Y + .5, 20), M.metal(), [s * 3.25, (Y + .5) / 2, 0]); add(root, K.rbox(.6, .1, .7, .04), M.dark(), [s * 3.25, .05, 0]); } C.stick(root, 0x8fa3c0, .007).to([-3.2, Y, -.1], [3.2, Y, -.1]); C.stick(root, 0x3ee08a, .008).to([0, Y - .9, -.1], [0, Y + 1.7, -.1]); let S = {};
      return { chart: ch, dur: () => 7.6, draw(t, P) { rp.set(i => { const x = -3.25 + i * .025; return [x, Y + q * (p1(x, t, P) + p2(x, t, P))]; }); l1.set(201, i => { const x = -3.2 + i * .032; return [x, Y + q * p1(x, t, P), .1]; }); l2.set(201, i => { const x = -3.2 + i * .032; return [x, Y + q * p2(x, t, P), .12]; }); const a = p1(0, t, P), b = p2(0, t, P); S = { a, b, xa: -2.2 + .6 * t, xb: 2.2 - .6 * t }; ch.draw({ x0: 0, x1: 8, y0: -16, y1: 16, nx: 4, ny: 4, xl: 'time (s)', yl: 'cm', lines: [[u => p1(0, u, P), '#ff6f61', 'red', [6, 8]], [u => p2(0, u, P), '#5ab0ff', 'blue', [6, 8]], [u => p1(0, u, P) + p2(0, u, P), '#ffd24a', 'sum']], dots: [[t, a + b, '#ffffff']] }); },
        read: (t, P) => { const m = Math.abs(S.xa - S.xb) < P.w / 60, s = P.a + P.b; return [{ y: num(S.a + S.b, 1) + ' cm', m: num(s, 0) + ' cm', r: num(S.a, 1) + ' cm', b: num(S.b, 1) + ' cm' }, m ? 'info' : t < 3.6 ? 'motion' : 'rest', m ? (s === 0 && P.a ? 'They erase each other for a moment' : 'Now the pulses add up') : t < 3.6 ? 'The pulses come closer' : 'Each pulse goes on unchanged', `At the meeting: ${num(P.a, 0)} ${P.b < 0 ? '−' : '+'} ${Math.abs(P.b)} = ${num(s, 0)} cm.`]; },
        labels: [C.label(() => num(LAB.app.sim.P.a, 0) + ' cm', () => [S.xa, Y + q * LAB.app.sim.P.a + (LAB.app.sim.P.a < 0 ? -.3 : .12), .1], 'amber', 3, 8), C.label(() => num(LAB.app.sim.P.b, 0) + ' cm', () => [S.xb, Y + q * LAB.app.sim.P.b + (LAB.app.sim.P.b < 0 ? -.3 : .12), .1], 'cyan', 3, 8)] };
    }
  });

  const R = P => Math.sqrt(Math.max(0, P.a * P.a + P.b * P.b + 2 * P.a * P.b * Math.cos(rd(P.f)))), two = {
    nav: 'Two waves, one rope', title: 'Interference depends on phase', env: 'lab', cam: { w: 7.4, h: 4.7, target: [0, 2.05, 0], dir: [.05, .11, 1] },
    explain: 'Two equal waves run in the same direction. In step they make one wave twice as high. Out of step by 180° they cancel completely. In between, the result is a wave of the same length with a height you can find by adding two arrows.',
    params: [range('a', 'Amplitude of red', 1, 6, 1, 5, 'cm'), range('b', 'Amplitude of blue', 0, 6, 1, 5, 'cm'), range('f', 'Phase difference φ', 0, 360, 30, 60, '°')],
    reads: { A: 'Amplitude of the sum', i: 'Energy compared with red alone', m: 'Possible: least to most', d: 'Path difference' },
    steps: ['Set φ to 0° and to 180°.', 'Find φ so that the sum is as high as red alone.', 'Take 3 cm and 4 cm with 90°.'],
    remember: ['Sum: A² = a² + b² + 2ab cos φ.', 'Equal waves: A = 2a cos(φ/2).', 'In phase: a + b (constructive). Opposite: |a − b| (destructive).', 'Energy goes with A²: twice the height, four times the energy.'],
    note: 'All three have the same wavelength and speed. Heights are drawn 5 times too large. Where the energy is missing here, it appears at another place.',
    auto: [[{ a: 5, b: 5, f: 0 }, 'In step: 10 cm.'], [{ a: 5, b: 5, f: 180 }, 'Opposite: they cancel completely.'], [{ a: 5, b: 5, f: 120 }, '120°: as high as one alone.'], [{ a: 3, b: 4, f: 90 }, '3 and 4 at 90°: 5 cm.']],
    make(root) {
      const Y = [3.4, 2.45, 1.15], q = .05, rs = [0xe8302a, 0x2f7df0, 0x3aa856].map(c => C.rope(root, 201, .045, M.paint(c))), ch = C.graph('Adding two arrows (cm)'); for (const s of [-1, 1]) add(root, K.rbox(.16, 4.2, .4, .04), M.satin(0x33415f), [s * 3.15, 2.1, 0]); Y.forEach(h => C.stick(root, 0x8fa3c0, .006).to([-3.05, h, 0], [3.05, h, 0])); let S = {};
      return { chart: ch, dur: () => 9, draw(t, P) { const l = 2, h = x => W * (x / l - t / 2.5), A = u => P.a * Math.sin(u), B = u => P.b * Math.sin(u + rd(P.f)); rs.forEach((r, k) => r.set(i => { const x = -3.05 + i * .0305, u = h(x); return [x, Y[k] + q * (k === 0 ? A(u) : k === 1 ? B(u) : A(u) + B(u))]; })); S = { R: R(P) }; const bx = P.a + P.b * Math.cos(rd(P.f)), by = P.b * Math.sin(rd(P.f)); ch.draw({ x0: -16, x1: 16, y0: -6, y1: 6, nx: 8, ny: 4, xl: 'cm', yl: 'cm', lines: [[[[0, 0], [P.a, 0]], '#ff6f61', 'red'], [[[P.a, 0], [bx, by]], '#5ab0ff', 'blue'], [[[0, 0], [bx, by]], '#57d873', 'sum']], dots: [[bx, by, '#57d873']] }); },
        read: (t, P) => [{ A: F(S.R, 1) + ' cm', i: F((S.R / P.a) ** 2, 2) + ' times', m: `${Math.abs(P.a - P.b)} to ${P.a + P.b} cm`, d: F(P.f / 360, 2) + ' λ' }, S.R < .01 ? 'info' : S.R > P.a + P.b - .01 ? 'rest' : 'motion', S.R < .01 ? 'Complete cancellation' : P.f % 360 === 0 && P.b ? 'Constructive: the largest height' : `The sum has ${F(S.R, 1)} cm`, `√(${P.a}² + ${P.b}² + 2 × ${P.a} × ${P.b} × cos ${P.f}°) = ${F(S.R, 1)} cm.`],
        labels: [C.label('red', () => [-2.6, Y[0] + .3, 0], 'amber', 2, 6), C.label('blue', () => [-2.6, Y[1] + .3, 0], 'cyan', 2, 6), C.label(() => 'sum ' + F(S.R, 1) + ' cm', () => [-2.4, Y[2] + .62, 0], undefined, 3, 0)] };
    }
  };
  C.activity(two);

  const dq = (z, P) => { const s = P.d / 20; return Math.abs(Math.hypot(5, z + s) - Math.hypot(5, z - s)) * 10; };
  C.activity({
    nav: 'Ripple tank', title: 'Calm lanes between two sources', env: 'workshop', cam: { w: 7, h: 4.8, target: [0, .95, .1], dir: [-.25, 1, 1] },
    explain: 'Two pins tap the water in step. Their circular waves cross everywhere. In some lanes crest meets crest: strong waves. In others crest always meets valley: the water stays calm although two waves pass! What counts is the difference of the two ways.',
    params: [range('d', 'Distance of the pins', 5, 25, 5, 15, 'cm'), range('l', 'Wavelength', 4, 10, 1, 6, 'cm'), range('p', 'Place of the cork', -15, 15, 1, 0, 'cm')],
    reads: { a: 'Way from each pin', d: 'Difference of the ways', n: 'Difference in wavelengths', s: 'Strength at the cork' },
    steps: ['Put the cork in the middle: why is it always strong there?', 'Move the cork to a calm lane and read the difference.', 'Bring the pins closer. What happens to the lanes?'],
    remember: ['Strong: difference = 0, λ, 2λ …', 'Calm: difference = λ/2, 3λ/2 …', 'Pins closer together: wider lanes.', 'The same pattern works for sound and light.'],
    note: 'Tank 60 × 40 cm. The waves are drawn too high and slower than real, and their weakening with distance is left out. The cork line is 50 cm from the pins.',
    auto: [[{ d: 15, l: 6, p: 0 }, 'In the middle: equal ways, strong waves.'], [{ d: 15, l: 6, p: 10 }, '10 cm to the side: almost λ/2, calm.'], [{ d: 25, l: 5, p: 10 }, 'Pins farther apart: about one λ, strong again.'], [{ d: 5, l: 6, p: 10 }, 'Pins close together: wide lanes.']],
    make(root) {
      const NX = 104, NZ = 70, g = new T.PlaneGeometry(6, 4, NX, NZ).rotateX(-Math.PI / 2), pos = g.attributes.position, n = pos.count, col = new T.BufferAttribute(new Float32Array(n * 3), 3), Y = .95; g.setAttribute('color', col); const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .35 })); m.position.y = Y; m.frustumCulled = false; root.add(m); add(root, K.rbox(6.4, .5, 4.4, .06), M.satin(0x33415f), [0, .5, 0]); for (const s of [-1, 1]) { add(root, K.rbox(6.4, .5, .14, .03), M.satin(0x9fb0c2), [0, .92, s * 2.12]); add(root, K.rbox(.14, .5, 4.38, .03), M.satin(0x9fb0c2), [s * 3.12, .92, 0]); }
      const pin = [0, 1].map(() => { const h = C.group(root); add(h, K.cyl(.05, .02, .7, 16), M.paint(0xe0a92e), [0, .35, 0]); add(h, new T.SphereGeometry(.09, 20, 14), M.paint(0xe0a92e), [0, .72, 0]); return h; }), ck = add(root, K.cyl(.13, .13, .16, 28), M.paint(0xe8302a)), l1 = C.stick(root, 0xffd24a, .014), l2 = C.stick(root, 0x3ee0c4, .014), ch = C.graph('Strength along the line of the cork'); let S = {};
      return { chart: ch, dur: () => 12, draw(t, P) { const s = P.d / 20, l = P.l / 10, v = 1.1, sx = -2.5, hh = (r, q) => { const f = v * q - r; return f <= 0 ? 0 : Math.min(1, f / l) * Math.sin(W * f / l); }, H = (x, z) => .055 * (hh(Math.hypot(x - sx, z - s), t) + hh(Math.hypot(x - sx, z + s), t)); for (let i = 0; i < n; i++) { const y = H(pos.getX(i), pos.getZ(i)), c = K.clamp(.5 + y / .22, 0, 1); pos.setY(i, y); col.setXYZ(i, .03 + .5 * c * c, .2 + .62 * c, .5 + .5 * c); } pos.needsUpdate = col.needsUpdate = true; g.computeVertexNormals(); pin.forEach((h, i) => h.position.set(sx, Y + .03 + .06 * Math.sin(W * v * t / l), i ? s : -s)); const z = P.p / 10, y = H(2.5, z), c = [2.5, Y + y + .04, z]; ck.position.set(...c); l1.to([sx, Y + .16, -s], [2.5, Y + .16, z]); l2.to([sx, Y + .16, s], [2.5, Y + .16, z]); const D = dq(z, P); S = { D, a: Math.hypot(5, z + s) * 10, b: Math.hypot(5, z - s) * 10, k: Math.abs(Math.cos(Math.PI * D / P.l)), c }; ch.draw({ x0: -20, x1: 20, y0: 0, y1: 100, nx: 4, ny: 4, xl: 'place (cm)', yl: '% of the largest', lines: [[u => 100 * Math.abs(Math.cos(Math.PI * dq(u / 10, P) / P.l)), '#5ab0ff']], dots: [[P.p, S.k * 100, '#ffd24a']] }); },
        read: (t, P) => [{ a: `${F(S.a, 1)} and ${F(S.b, 1)} cm`, d: F(S.D, 2) + ' cm', n: F(S.D / P.l, 2) + ' λ', s: F(S.k * 100, 0) + '%' }, S.k > .9 ? 'rest' : S.k < .25 ? 'info' : 'motion', S.k > .9 ? 'Strong: crest meets crest' : S.k < .25 ? 'Calm lane: crest meets valley' : 'In between', `Difference ${F(S.D, 2)} cm ÷ ${P.l} cm = ${F(S.D / P.l, 2)} λ.`],
        labels: [C.label('cork', () => S.c, 'amber', 3, 20)] };
    }
  });
  C.missions(two, [
    ['Two waves of 5 cm: make them cancel completely.', P => P.a === 5 && P.b === 5 && P.f === 180, { a: 5, b: 5, f: 180 }],
    ['Two equal waves whose sum is as high as one of them.', P => P.a === P.b && near(R(P), P.a), { a: 4, b: 4, f: 120 }],
    ['Use 3 cm and 4 cm to make exactly 5 cm.', P => (P.a === 3 && P.b === 4 || P.a === 4 && P.b === 3) && near(R(P), 5), { a: 3, b: 4, f: 90 }],
    ['Give the sum four times the energy of red alone.', P => P.b === P.a && P.f % 360 === 0, { a: 4, b: 4, f: 0 }],
    ['Make the sum as small as possible with red 6 cm and blue 2 cm.', P => P.a === 6 && P.b === 2 && P.f === 180, { a: 6, b: 2, f: 180 }]
  ], { defs: { a: 6, b: 3, f: 60 } });
})();
