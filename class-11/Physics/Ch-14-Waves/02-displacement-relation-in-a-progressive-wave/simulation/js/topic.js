/* Unit 2: Displacement relation in a progressive wave */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, W = 2 * Math.PI, rd = a => a * Math.PI / 180, L = 6, X = x => x - 3;
  const y = (x, t, P) => P.a * Math.sin(W * x / P.l - W * t / P.T + rd(P.f || 0)), stage = (root, Y) => { for (const s of [-1, 1]) { add(root, K.rbox(.5, Y + .75, .6, .05), M.satin(0x33415f), [s * 3.3, (Y + .75) / 2, 0]); add(root, K.rbox(.06, 1.9, .3, .02), M.dark(), [s * 3.04, Y, 0]); } const r = C.rule(root, L, .3, 60, 10, i => i / 10 + (i === 60 ? ' m' : '')); r.position.set(0, .42, .34); r.rotation.x = -.35; add(root, K.rbox(6.1, .2, .3, .03), M.dark(), [0, .24, .15]); C.stick(root, 0x8fa3c0, .007).to([-3, Y, 0], [3, Y, 0]); return C.rope(root, 241, .045, M.paint(0xe0a92e)); };
  const eq = P => `y = ${P.a} sin(${F(W / P.l, 2)} x − ${F(W / P.T, 2)} t${P.f ? ' + ' + F(rd(P.f), 2) : ''})`, wave = {
    nav: 'Build the equation', title: 'One formula for the whole wave', env: 'lab', cam: { w: 7.6, h: 4.2, target: [0, 1.7, 0], dir: [.05, .13, 1] },
    explain: 'y = a sin(kx − ωt + φ) tells you where each point of the rope is at each moment. Freeze the time, and you see a sine curve in space with the wavelength λ. Stay at one place, and you see a sine curve in time with the period T.',
    params: [range('a', 'Amplitude a', 2, 10, 1, 6, 'cm'), range('l', 'Wavelength λ', 1, 4, .5, 2, 'm', 1), range('T', 'Period T', 1, 4, .5, 2, 's', 1), choice('f', 'Initial phase φ', [[0, '0°'], [90, '90°'], [180, '180°'], [270, '270°']], 0)],
    reads: { k: 'k = 2π/λ', w: 'ω = 2π/T', v: 'v = ω/k = λ/T', y: 'Red peg at 2 m now' },
    steps: ['Change λ and T, one at a time, and read the equation.', 'Compare the rope with the graph of the red peg.', 'How do you double the speed?'],
    remember: ['a: amplitude. k: angular wave number, in rad/m. ω: angular frequency, in rad/s.', 'kx − ωt: the wave travels to the right. kx + ωt: to the left.', 'v = ω/k = λν.', 'kx − ωt + φ is the phase.'],
    note: 'Heights are drawn 8 times too large. x is in metres, t in seconds, y in centimetres.',
    auto: [[{ a: 6, l: 2, T: 2, f: 0 }, 'y = 6 sin(3.14 x − 3.14 t): 1 m/s.'], [{ a: 6, l: 4, T: 2, f: 0 }, 'Twice the wavelength: 2 m/s.'], [{ a: 6, l: 2, T: 4, f: 0 }, 'Twice the period: 0.5 m/s.'], [{ a: 10, l: 2, T: 2, f: 90 }, 'φ = 90°: starts with a crest at x = 0.']],
    make(root) {
      const Y = 1.95, q = .08, rp = stage(root, Y), pg = add(root, new T.SphereGeometry(.1, 28, 20), M.paint(0xe8302a)), gd = C.stick(root, 0xff8a7a, .01), sp = C.span(root, 0x3ee0c4, .014), ch = C.graph('Height of the red peg'); gd.to([X(2), Y - .85, .1], [X(2), Y + .85, .1]); let S = {};
      return { chart: ch, dur: () => 10, draw(t, P) { rp.set(i => { const x = i / 240 * L; return [X(x), Y + q * y(x, t, P)]; }); const h = y(2, t, P); pg.position.set(X(2), Y + q * h, 0); let c = (P.l * (.25 + t / P.T - P.f / 360)) % P.l; c = (c + P.l) % P.l; const ok = c + P.l <= L; if (ok) sp(X(c), Y + q * P.a + .25, X(c + P.l), Y + q * P.a + .25, 0); else sp(0, 0, 0, 0, 0); S = { h, c, ok, P }; ch.draw({ x0: 0, x1: 10, y0: -10, y1: 10, nx: 5, ny: 4, xl: 'time (s)', yl: 'y (cm)', lines: [[u => y(2, u, P), '#ff6f61', 'peg at 2 m']], dots: [[t, h, '#ffffff']] }); },
        read: (t, P) => [{ k: F(W / P.l, 2) + ' rad/m', w: F(W / P.T, 2) + ' rad/s', v: F(P.l / P.T, 2) + ' m/s', y: num(S.h, 1) + ' cm' }, 'motion', eq(P), `v = ω ÷ k = ${F(W / P.T, 2)} ÷ ${F(W / P.l, 2)} = ${F(P.l / P.T, 2)} m/s. Frequency ${F(1 / P.T, 2)} Hz.`],
        labels: [C.label(() => S.ok ? 'λ = ' + F(S.P.l, 1) + ' m' : '', () => [X(S.c + S.P.l / 2), Y + q * S.P.a + .25, 0], 'cyan', 3, 12), C.label(() => num(S.h, 1) + ' cm', () => [X(2), Y + q * S.h + .1, .1], 'amber', 3, 12)] };
    }
  };
  C.activity(wave);

  C.activity({
    nav: 'Two places', title: 'Phase difference along the wave', env: 'studio', cam: { w: 7.6, h: 4.6, target: [0, 2, 0], dir: [.05, .12, 1] },
    explain: 'Two pegs sit on the same rope. Blue is farther along, so it does everything later. The two clocks show the phase of each peg. The difference between the hands depends only on the distance: one full wavelength is one full turn.',
    params: [range('l', 'Wavelength λ', 1, 4, .5, 2, 'm', 1), range('d', 'Distance of the pegs', 0, 4, .25, .5, 'm', 2), range('T', 'Period T', 1, 4, .5, 3, 's', 1)],
    reads: { p: 'Phase difference', l: 'Distance in wavelengths', t: 'Blue is later by', r: 'Red and blue now' },
    steps: ['Find a distance where both move together.', 'Find a distance where they do the opposite.', 'Does the period change the phase difference?'],
    remember: ['Phase difference = 2π × distance ÷ λ.', 'In phase: 0, λ, 2λ, 3λ …', 'Opposite: λ/2, 3λ/2, 5λ/2 …', 'λ is the smallest distance between two points in phase.'],
    note: 'Amplitude 5 cm, drawn 8 times too large. The clock hands show the phase kx − ωt + 90°, so a hand that points straight up means a crest.',
    auto: [[{ l: 2, d: .5, T: 3 }, 'A quarter of λ: 90°.'], [{ l: 2, d: 1, T: 3 }, 'Half of λ: always opposite.'], [{ l: 2, d: 2, T: 3 }, 'One λ: perfectly in step.'], [{ l: 4, d: 1, T: 3 }, 'Longer waves: 1 m is only 90° now.']],
    make(root) {
      const Y = 1.5, q = .08, rp = stage(root, Y), pr = add(root, new T.SphereGeometry(.1, 28, 20), M.paint(0xe8302a)), pb = add(root, new T.SphereGeometry(.1, 28, 20), M.paint(0x2f7df0)), sp = C.span(root, 0x3ee0c4, .014), ck = [0xe8302a, 0x2f7df0].map((c, i) => { const g = C.group(root); g.position.set(i ? 1.1 : -1.1, 3.15, 0); add(g, K.cyl(.58, .58, .08, 56), M.satin(0xf4f1ea), null, [Math.PI / 2, 0, 0]); add(g, new T.TorusGeometry(.58, .04, 12, 60), M.dark(), [0, 0, .03]); add(g, K.cyl(.035, .035, 3.4 - Y, 12), M.metal(), [0, -1.25, -.35]); add(g, K.box(.05, .05, .35), M.metal(), [0, -.3, -.2]); const h = C.group(g); h.position.z = .07; add(h, K.box(.06, .5, .03), M.paint(c), [0, .22, 0]); return h; }), ch = C.graph('Both pegs against time'); let S = {};
      return { chart: ch, dur: () => 10, draw(t, P) { const p = { ...P, a: 5 }; rp.set(i => { const x = i / 240 * L; return [X(x), Y + q * y(x, t, p)]; }); const a = y(1, t, p), b = y(1 + P.d, t, p); pr.position.set(X(1), Y + q * a, .02); pb.position.set(X(1 + P.d), Y + q * b, .04); if (P.d > .1) sp(X(1), Y - .62, X(1 + P.d), Y - .62, .1); else sp(0, 0, 0, 0, 0); const ph = x => W * x / P.l - W * t / P.T - Math.PI / 2; ck[0].rotation.z = ph(1); ck[1].rotation.z = ph(1 + P.d); S = { a, b, P }; ch.draw({ x0: 0, x1: 10, y0: -6, y1: 6, nx: 5, ny: 4, xl: 'time (s)', yl: 'y (cm)', lines: [[u => y(1, u, p), '#ff6f61', 'red'], [u => y(1 + P.d, u, p), '#5ab0ff', 'blue', P.d % P.l === 0 ? [8, 8] : null]], dots: [[t, a, '#ff6f61'], [t, b, '#5ab0ff']] }); },
        read: (t, P) => { const n = P.d / P.l, r = n % 1; return [{ p: F(n * 360, 0) + '°', l: F(n, 2) + ' λ', t: F(n * P.T, 2) + ' s', r: num(S.a, 1) + ' and ' + num(S.b, 1) + ' cm' }, r < 1e-6 ? 'rest' : 'motion', r < 1e-6 ? 'In phase' : Math.abs(r - .5) < 1e-6 ? 'Opposite phase' : `Blue is ${F(r * 360, 0)}° behind`, `360° × ${F(P.d, 2)} ÷ ${F(P.l, 1)} = ${F(n * 360, 0)}°${n > 1 ? ', the same as ' + F(r * 360, 0) + '°' : ''}.`]; },
        labels: [C.label(() => S.P.d > .1 ? F(S.P.d, 2) + ' m' : '', () => [X(1 + S.P.d / 2), Y - .8, .1], 'cyan', 3, 0), C.label('red peg', () => [-1.1, 3.8, 0], 'amber', 2, 8), C.label('blue peg', () => [1.1, 3.8, 0], 'cyan', 2, 8)] };
    }
  });

  C.activity({
    nav: 'Surf the crest', title: 'Speed of the phase', env: 'sea', cam: { w: 7.4, h: 4.4, target: [0, 1.75, 0], dir: [.06, .16, 1] },
    explain: 'A surfer starts on a crest. If the board is exactly as fast as the wave, it stays on the crest: for the surfer the wave stands still. Then kx − ωt does not change. If it is slower or faster, the waves lift and drop it.',
    params: [range('l', 'Wavelength λ', 1, 3, .5, 2, 'm', 1), range('T', 'Period T', 1, 3, .5, 2, 's', 1), choice('s', 'The wave runs', [[1, 'to the right'], [-1, 'to the left']], 1), range('u', 'Speed of the surfer', -3, 3, .25, 1, 'm/s', 2)],
    reads: { v: 'Speed of the wave', u: 'Surfer against the wave', n: 'Crests met each second', h: 'Height of the surfer' },
    steps: ['Calculate v and set the same speed.', 'Let the surfer stand still: how many crests pass each second?', 'Go against the wave.'],
    remember: ['A point of constant phase moves with v = ω/k.', 'Wave to the left: y = a sin(kx + ωt).', 'Crests met each second: |v − u| ÷ λ.', 'This is the idea behind the Doppler effect.'],
    note: 'Amplitude 25 cm. The surfer follows the surface by magic: real surfing needs a steep wave. The run ends at the edge of the picture.',
    auto: [[{ l: 2, T: 2, s: 1, u: 1 }, 'u = v = 1 m/s: always on the crest.'], [{ l: 2, T: 2, s: 1, u: 0 }, 'Standing still: half a crest each second.'], [{ l: 2, T: 2, s: 1, u: -1 }, 'Against the wave: one crest each second.'], [{ l: 3, T: 1, s: -1, u: -3 }, 'A fast wave to the left: ride with −3 m/s.']],
    make(root) {
      const Y = 1.2, wt = C.basin(root, -3.4, 3.4, .1, -.8, .8), b = C.group(root), ch = C.graph('Height of the surfer'), va = C.vec3(root, 0x3ee08a, .035).over(); add(root, K.box(6.9, .12, 1.7), M.satin(0xd9c08a), [0, .05, 0]); add(b, K.rbox(.75, .06, .26, .03), M.paint(0xe0702a), [0, .03, 0]); const pe = C.person(root, 'observer', 0); let S = {};
      return { chart: ch, dur: P => P.u ? Math.min(8, 6 / Math.abs(P.u)) : 8, draw(t, P) { const x0 = P.u > 0 ? -3 : P.u < 0 ? 3 : 0, k = W / P.l, w = W / P.T * P.s, h = (x, q) => .25 * Math.cos(k * (x - x0) - w * q), x = x0 + P.u * t, z = h(x, t); wt.set(X => Y + h(X, t)); const sl = Math.atan(-.25 * k * Math.sin(k * (x - x0) - w * t)); b.position.set(x, Y + z, .1); b.rotation.z = sl; pe.put(x, Y + z + .05, .1, { face: P.u < 0 ? Math.PI : 0, arms: .5 }); pe.stand(.16); const v = P.l / P.T * P.s, q = P.s * ((t * Math.abs(v)) % 1.5 - .75); va.to([q - .4 * P.s, 3.5, -.5], [q + .4 * P.s, 3.5, -.5]); S = { v, z, x }; const D = P.u ? Math.min(8, 6 / Math.abs(P.u)) : 8; ch.draw({ x0: 0, x1: D, y0: -30, y1: 30, nx: 4, ny: 4, xd: D % 4 ? 1 : 0, yd: 0, xl: 'time (s)', yl: 'cm', lines: [[u => 100 * h(x0 + P.u * u, u), '#ffd24a', 'surfer']], dots: [[t, z * 100, '#ffffff']] }); },
        read: (t, P) => { const r = P.u - S.v, on = Math.abs(r) < .004; return [{ v: num(S.v, 2) + ' m/s', u: num(r, 2) + ' m/s', n: F(Math.abs(r) / P.l, 2), h: num(S.z * 100, 0) + ' cm' }, on ? 'rest' : 'motion', on ? 'Riding the crest: constant phase' : `${F(Math.abs(r) / P.l, 2)} crests each second`, `y = 25 sin(${F(W / P.l, 2)} x ${P.s > 0 ? '−' : '+'} ${F(W / P.T, 2)} t + φ), v = λ/T = ${F(P.l / P.T, 2)} m/s to the ${P.s > 0 ? 'right' : 'left'}.`]; },
        labels: [C.label(() => 'wave ' + num(S.v, 2) + ' m/s', () => [0, 3.55, -.5], 'cyan', 3, 10)] };
    }
  });
  C.missions(wave, [
    ['Build y = 5 sin(3.14 x − 6.28 t).', P => P.a === 5 && P.l === 2 && P.T === 1 && P.f === 0, { a: 5, l: 2, T: 1, f: 0 }],
    ['Build a wave with k = 6.28 rad/m and a speed of 0.5 m/s.', P => P.l === 1 && P.T === 2, { a: 6, l: 1, T: 2, f: 0 }],
    ['Build the fastest wave of all.', P => P.l === 4 && P.T === 1, { a: 6, l: 4, T: 1, f: 0 }],
    ['ω = 1.57 rad/s and v = 1 m/s.', P => P.T === 4 && P.l === 4, { a: 6, l: 4, T: 4, f: 0 }],
    ['Amplitude 8 cm, frequency 0.5 Hz, λ = 3 m, and a crest at x = 0 when t = 0.', P => P.a === 8 && P.T === 2 && P.l === 3 && P.f === 90, { a: 8, l: 3, T: 2, f: 90 }]
  ], { defs: { a: 4, l: 2.5, T: 3, f: 180 } });
})();
