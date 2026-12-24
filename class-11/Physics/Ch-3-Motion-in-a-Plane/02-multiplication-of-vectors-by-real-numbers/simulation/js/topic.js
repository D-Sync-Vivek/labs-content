/* Unit 2: Multiplication of vectors by real numbers */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, TAU, D, num, sgn } = C, cs = q => Math.cos(q * D), sn = q => Math.sin(q * D);
  const mul = {
    nav: 'Stretch and flip', title: 'Multiply an arrow by λ', env: 'park', cam: { w: 9.6, h: 6.5, target: [0, .2, .4], dir: C.TOP },
    explain: 'The gold arrow is A. The rover drives λA: the number λ sets how far, and its sign sets which way along the same line.',
    params: [range('a', 'Magnitude of A', 1, 2, .5, 1.5, 'm', 1), range('q', 'Direction of A', 0, 165, 15, 30, '°'), range('l', 'Number λ', -3, 3, .5, 2, '', 1)],
    reads: { m: '|λA| = |λ| × |A|', d: 'Direction of λA', v: 'λA in components', w: 'What λ does' },
    steps: ['Set λ = 2, then λ = ½. Compare the lengths.', 'Set λ = −1. What changes and what stays?', 'What is 0 × A?'],
    remember: ['|λA| = |λ| |A|.', 'λ > 0: same direction as A. λ < 0: opposite direction.', 'λ = 0 gives the null vector 0, which has no particular direction.', 'λ(A + B) = λA + λB and (λ + μ)A = λA + μA.'],
    note: 'The thin line is the line of A. λA never leaves it.',
    auto: [[{ a: 1.5, q: 30, l: 2 }, 'λ = 2: twice as long.'], [{ a: 1.5, q: 30, l: -1 }, 'λ = −1: same length, opposite way.'], [{ a: 1.5, q: 30, l: .5 }, 'λ = ½: half as long.'], [{ a: 1.5, q: 30, l: -3 }, 'λ = −3: three times as long and reversed.'], [{ a: 1.5, q: 30, l: 0 }, 'λ = 0: the null vector.']],
    make(root) {
      const p = C.plane(root, { x0: -7, x1: 7, y0: -5.5, y1: 5.5, k: .6, tone: 'sand' }), a = p.arrow(0xffc22e, .085), b = p.arrow(0x3ee0c4, .06), ln = p.line(0x5d4c28, .014), car = C.auto(root, 0xd9483b, .2, 'student'), mk = p.dots(6, 0xffffff, .07, .1); let P0 = { a: 1.5, q: 30, l: 2 }, s = 0;
      return { dur: P => Math.abs(P.l) * P.a / 1.5 + .6, draw(t, P) { P0 = P; const L = P.a * P.l, c = cs(P.q), n = sn(P.q); s = Math.sign(L) * Math.min(Math.abs(L), t * 1.5); a.set(0, 0, P.a * c, P.a * n, .12); b.set(0, 0, s * c, s * n, .24); ln.set(-5.3 * c, -5.3 * n, 5.3 * c, 5.3 * n, .06); p.set(car.box, s * c + n * .62, s * n - c * .62, P.q * D + (P.l < 0 ? Math.PI : 0)); car.roll(Math.abs(s) * p.k / .2); mk.put(Math.floor(Math.abs(P.l) + 1e-9), i => [(i + 1) * P.a * c * Math.sign(P.l), (i + 1) * P.a * n * Math.sign(P.l)]); },
        read: (t, P, done) => { const L = Math.abs(P.l) * P.a; return [{ m: F(L, 2) + ' m', d: !P.l ? 'none' : F((P.q + (P.l < 0 ? 180 : 0)) % 360, 0) + '°', v: C.ij(P.l * P.a * cs(P.q), P.l * P.a * sn(P.q), 2), w: !P.l ? 'gives 0' : (Math.abs(P.l) > 1 ? 'stretches' : Math.abs(P.l) < 1 ? 'shrinks' : 'keeps length') + (P.l < 0 ? ', flips' : '') }, done ? 'rest' : 'info', !P.l ? 'λA = 0, the null vector' : `|λA| = ${F(Math.abs(P.l), 1)} × ${F(P.a, 1)} = ${F(L, 2)} m`, !P.l ? 'Zero times any vector is the null vector.' : P.l < 0 ? 'Negative λ: the rover goes the opposite way along the same line.' : 'Positive λ: the direction is unchanged.']; },
        labels: [p.lab('A', () => [P0.a * cs(P0.q) / 2, P0.a * sn(P0.q) / 2, .15], 'amber', 3, 10), p.lab(() => Math.abs(s) > .3 ? num(P0.l) + ' A' : '', () => [s * cs(P0.q), s * sn(P0.q), .25], 'cyan', 3, 12)] };
    }
  };
  C.activity(mul);

  C.activity({
    nav: 'Velocity × time', title: 'A scalar with units makes a new quantity', env: 'sea', cam: { w: 9.6, h: 6.4, target: [0, .2, .4], dir: C.TOP },
    explain: 'Multiply the velocity of a boat by the time. The result still points along the velocity, but it is now a displacement in metres.',
    params: [range('v', 'Speed of the boat', 1, 5, 1, 3, 'm/s'), range('q', 'Heading (from east)', 0, 345, 15, 30, '°'), range('T', 'Time t', 2, 10, 1, 8, 's')],
    reads: { v: 'Velocity v', s: 'Displacement s = vt', c: 's in components', u: 'Unit check' },
    steps: ['Predict where the boat will be after 8 s.', 'Double the time. What happens to s?', 'Think of force = mass × acceleration in the same way.'],
    remember: ['A scalar may carry units: vector × scalar gives a vector of a new kind.', 's = v t: (m/s) × s = m. p = m v: kg × m/s. F = m a: kg × m/s² = N.', 'With a positive scalar the direction stays the same.', 'An arrow of 3 m/s and an arrow of 3 m cannot be compared: they are different quantities.'],
    note: 'One square is 5 m. The short red arrow is the velocity on its own scale.',
    auto: [[{ v: 3, q: 30, T: 8 }, '3 m/s × 8 s = 24 m at 30°.'], [{ v: 3, q: 30, T: 4 }, 'Half the time, half the displacement.'], [{ v: 5, q: 135, T: 6 }, 'New heading: s turns with v.']],
    make(root) {
      C.sea(root); const p = C.plane(root, { x0: -55, x1: 55, y0: -45, y1: 45, k: .075, step: 5, big: 20, tone: 'water' }), bt = C.boat(root, 0xd9483b, .8), v = p.arrow(0xff9d92, .07), s = p.arrow(0xffd24a, .06), mk = p.dots(12, 0xffffff, .06, .08); let P0 = { v: 3, q: 30, T: 8 }, r = 0, q = 0;
      return { dur: P => P.T / C.fast(P.T, 5) + .4, draw(t, P) { P0 = P; q = Math.min(P.T, t * C.fast(P.T, 5)); r = P.v * q; const c = cs(P.q), n = sn(P.q); p.set(bt, r * c, r * n, P.q * D, .02); s.set(0, 0, r * c, r * n, .1); v.to(p.at(r * c + c * 7, r * n + n * 7, .4), p.at(r * c + c * (7 + P.v * 3), r * n + n * (7 + P.v * 3), .4)); mk.put(Math.floor(q + 1e-6) + 1, i => [i * P.v * c, i * P.v * n]); },
        read: (t, P, done) => [{ v: `${P.v} m/s at ${P.q}°`, s: `${F(r, 1)} m at ${P.q}°`, c: C.ij(r * cs(P.q), r * sn(P.q)) + ' m', u: 'm/s × s = m' }, done ? 'rest' : 'info', `${P.v} m/s × ${F(q, 1)} s = ${F(r, 1)} m`, 'White dots are 1 s apart. The displacement grows along the velocity direction.'],
        labels: [p.lab(() => r > 4 ? 's = ' + F(r, 1) + ' m' : '', () => [r * cs(P0.q) / 2, r * sn(P0.q) / 2, .1], 'amber', 3, 10), p.lab(() => 'v = ' + P0.v + ' m/s', () => [(r + 9 + P0.v * 3) * cs(P0.q), (r + 9 + P0.v * 3) * sn(P0.q), .4], 'cyan', 2, 6)] };
    }
  });

  C.activity({
    nav: 'Unit vector', title: 'Keep the direction, make the length 1', env: 'lab', cam: { w: 9, h: 6.4, target: [0, .2, .4], dir: C.TOP },
    explain: 'Divide a vector by its own magnitude. What is left has length 1 and points the same way: a unit vector. Multiply by the magnitude to get the vector back.',
    params: [range('x', 'A along x', -4, 4, 1, 3, ''), range('y', 'A along y', -4, 4, 1, 4, '')],
    reads: { m: '|A|', n: 'Unit vector n̂ = A ÷ |A|', c: 'Length of n̂', b: '|A| n̂' },
    steps: ['Find n̂ for A = 3 î + 4 ĵ on paper, then run.', 'Reverse both parts of A. What happens to n̂?', 'Try A = 0. Why is there no unit vector?'],
    remember: ['Unit vector: n̂ = A/|A|, magnitude 1, no unit and no dimension.', 'Any vector = magnitude × direction: A = |A| n̂.', 'î, ĵ and k̂ point along the x, y and z axes.', 'The null vector has no unit vector: you cannot divide by zero.'],
    note: 'The white circle has radius 1. Every unit vector in this plane ends on it.',
    auto: [[{ x: 3, y: 4 }, 'n̂ = 0.60 î + 0.80 ĵ.'], [{ x: -4, y: 0 }, 'Along −x: n̂ = −î.'], [{ x: 2, y: -2 }, 'n̂ = 0.71 î − 0.71 ĵ.']],
    make(root) {
      const p = C.plane(root, { x0: -5.5, x1: 5.5, y0: -5, y1: 5, k: .72 }), g = p.arrow(0x6a5a2c, .05), a = p.arrow(0xffc22e, .08), i = p.arrow(0xff7d6e, .045), j = p.arrow(0x5ab0ff, .045), ring = p.dots(60, 0xffffff, .03); ring.put(60, k => [Math.cos(k / 60 * TAU), Math.sin(k / 60 * TAU)]); let P0 = { x: 3, y: 4 }, f = 1, m = 5;
      return { dur: () => 4.6, draw(t, P) { P0 = P; m = Math.hypot(P.x, P.y); const u = K.smooth((t - .6) / 1.4), b = K.smooth((t - 3) / 1.2); f = m ? K.lerp(K.lerp(1, 1 / m, u), 1, b) : 0; g.set(0, 0, P.x, P.y, .06); a.set(0, 0, P.x * f, P.y * f, .16); i.set(0, 0, 1, 0, .1); j.set(0, 0, 0, 1, .1); },
        read: (t, P) => [{ m: `√(${P.x * P.x} + ${P.y * P.y}) = ${F(m, 2)}`, n: m ? C.ij(P.x / m, P.y / m, 2) : 'not defined', c: m ? '1' : '–', b: C.ij(P.x, P.y, 0) }, !m ? 'motion' : t > 2 ? 'rest' : 'info', !m ? 'No unit vector for 0' : t < 2 ? 'Dividing by |A|' : t < 3 ? 'Length is now 1' : 'Multiplying by |A| again', !m ? 'The null vector has no direction, so it has no unit vector.' : `(${num(P.x / m, 2)})² + (${num(P.y / m, 2)})² = 1.`],
        labels: [p.lab(() => !m ? 'A = 0' : Math.abs(f - 1 / m) < .02 && m > 1.01 ? 'n̂' : 'A', () => [P0.x * f, P0.y * f, .2], 'amber', 3, 10), p.lab('î', () => [1.25, -.2, .1], undefined, 1, 0), p.lab('ĵ', () => [-.3, 1.25, .1], 'cyan', 1, 0)] };
    }
  });
  C.missions(mul, [
    ['Make a vector three times as long as A, in the same direction.', P => P.l === 3, { l: 3 }],
    ['Make −A.', P => P.l === -1, { l: -1 }],
    ['With |A| = 2 m, make |λA| = 5 m pointing opposite to A.', P => P.a === 2 && P.l === -2.5, { a: 2, l: -2.5 }],
    ['Make the null vector.', P => P.l === 0, { l: 0 }],
    ['With |A| = 1.5 m, drive exactly 3 m due south (270°).', P => P.a === 1.5 && P.q === 90 && P.l === -2, { a: 1.5, q: 90, l: -2 }]
  ], { defs: { a: 1, q: 45, l: 1 } });
})();
