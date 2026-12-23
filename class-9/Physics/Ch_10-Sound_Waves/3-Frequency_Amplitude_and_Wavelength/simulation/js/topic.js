/* Unit 3: Frequency, amplitude and wavelength */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, TAU } = C;
  const SCALE = 1.6; /* scene units per metre */
  const make = (mode) => function (root) {
    C.table(root, -4.4, .9, 1, .9); const sp = C.speaker(root, 1); sp.position.set(-4.4, 1.45, 0);
    const gas = C.air(root, { x0: -3.8, x1: 3.8, y0: .95, y1: 1.95, z0: -.35, z1: .35, nx: 90, ny: 9, nz: 3, r: .027 });
    const marks = [0, 1].map(() => add(root, K.box(.035, 1.35, .05), M.glow(0xff8a3c, 1.5))), bar = add(root, K.box(1, .04, .04), M.glow(0xff8a3c, 1.5));
    add(root, K.box(7.8, .06, .2), M.paint(0xf5e6a8), [0, .72, .45]); for (let i = 0; i <= 15; i++) add(root, K.box(.02, i % 5 ? .1 : .18, .02), M.dark(), [-3.8 + i * .52, .79, .56]);
    const man = C.person(root, 'student'), scope = C.scope('Pressure at the listener'); let P0;
    const lam = P => 340 / P.f;
    return { chart: scope, dur: () => 6,
      draw(t, P) {
        P0 = P; const L = lam(P) * SCALE, w = TAU * P.f / 250, A = P.a / 100, k = TAU / L, front = -3.8 + t * 3.2, on = x => t > 0 && x < front ? 1 : 0, ph = x => w * t - k * (x + 3.8);
        const amp = Math.min(.14, L / 9) * (.25 + .75 * A);
        gas.set(x => on(x) * amp * Math.sin(ph(x)), x => on(x) * Math.cos(ph(x)) * (.6 + .9 * A));
        sp.cone.position.x = t > 0 ? .08 * A * Math.sin(w * t) : 0;
        /* first compression: where cos(phase) = 1 */
        const x1 = -3.8 + ((((w * t) % TAU) + TAU) % TAU) / k, xa = x1 + Math.ceil(Math.max(0, (-3.6 - x1) / L)) * L;
        marks[0].position.set(xa, 1.45, .42); marks[1].position.set(xa + L, 1.45, .42); bar.position.set(xa + L / 2, 2.15, .42); bar.scale.x = L;
        const vis = mode === 'w' && xa + L < 3.9; marks.forEach(m => { m.visible = vis; }); bar.visible = vis;
        C.stand(man, 4.35, 0, Math.PI);
        scope.draw([[u => A * Math.sin(TAU * P.f * u), '#3ee0c4', F(P.f, 0) + ' Hz']], .02, '0 to 20 ms');
      },
      read: (t, P) => [{ f: F(P.f, 0) + ' Hz', l: F(lam(P), 2) + ' m', a: P.a + ' %', p: F(1000 / P.f, 2) + ' ms' }, t > 0 ? 'motion' : 'info', mode === 'f' ? (P.f >= 500 ? 'High pitch' : P.f >= 300 ? 'Middle pitch' : 'Low pitch') : mode === 'a' ? (P.a >= 70 ? 'Loud' : P.a >= 40 ? 'Medium' : 'Soft') : 'Wavelength ' + F(lam(P), 2) + ' m', mode === 'f' ? 'More vibrations each second: compressions come closer together.' : mode === 'a' ? 'A bigger amplitude squeezes the air more.' : 'One wavelength is the distance from one compression to the next.'],
      labels: [C.label(() => P0 && mode === 'w' ? 'λ = ' + F(340 / P0.f, 2) + ' m' : '', () => [bar.position.x, 2.35, .42], 'amber', 3, 0), C.label(() => 'Orange: compression · Blue: rarefaction', () => [0, 2.75], undefined, 1, 0)] };
  };
  const common = { env: 'lab', cam: { w: 10.6, h: 3.6, target: [0, 1.5, 0], dir: [0, .2, 1] }, note: 'Speed of sound 340 m/s. The vibration is shown far slower than real life, and particle movement is enlarged.', reads: { f: 'Frequency', l: 'Wavelength', a: 'Amplitude', p: 'Time period' } };
  const hook = vol => { const t = LAB.tabs[LAB.tabs.length - 1], b = t.build; t.build = () => { const s = b(); s.action = k => { if (k === 'play_tone') C.tone(s.P.f, vol(s.P), 1.3); }; return s; }; };
  const F_ = range('f', 'Frequency', 170, 680, 85, 340, 'Hz'), A_ = range('a', 'Amplitude', 20, 100, 20, 60, '%');

  C.activity({ ...common, nav: 'Frequency', title: 'Frequency and pitch', params: [F_, A_, C.playButton], make: make('f'),
    explain: 'Frequency is the number of vibrations each second, in hertz (Hz). It decides the pitch.',
    steps: ['Listen at 170 Hz and at 680 Hz.', 'Count how close the orange bands are.', 'Find the time period at each.'],
    remember: ['Frequency = vibrations per second, unit hertz.', 'Time period = 1 ÷ frequency.', 'Higher frequency: higher pitch.'],
    auto: [[{ f: 170, a: 60 }, 'Low pitch: bands far apart.'], [{ f: 340, a: 60 }, 'Double the frequency.'], [{ f: 680, a: 60 }, 'High pitch: bands close.']] });
  hook(P => .3 * P.a / 100);
  C.activity({ ...common, nav: 'Amplitude', title: 'Amplitude and loudness', params: [A_, F_, C.playButton], make: make('a'),
    explain: 'Amplitude is the biggest change from the resting position. It decides the loudness, not the pitch.',
    steps: ['Listen at 20 % and 100 %.', 'Watch the graph height.', 'Does the wavelength change?'],
    remember: ['Larger amplitude: louder sound.', 'Changing amplitude does not change pitch or speed.'],
    auto: [[{ a: 20, f: 340 }, 'Small amplitude: soft.'], [{ a: 100, f: 340 }, 'Large amplitude: loud.'], [{ a: 60, f: 340 }, 'In between.']] });
  hook(P => .3 * P.a / 100);
  const wl = { ...common, nav: 'Wavelength', title: 'Wavelength', params: [F_, A_], make: make('w'),
    explain: 'Sound is a longitudinal wave of compressions and rarefactions. The distance between two neighbouring compressions is the wavelength, λ.',
    steps: ['Press Pause and find two orange bands.', 'Double the frequency. What happens to λ?', 'Check: f × λ = 340.'],
    remember: ['Wavelength: distance between two neighbouring compressions.', 'At a fixed speed, higher frequency gives shorter wavelength.'],
    auto: [[{ f: 170 }, 'λ = 2 m.'], [{ f: 340 }, 'λ = 1 m.'], [{ f: 680 }, 'λ = 0.5 m.']] };
  C.activity(wl);
  C.missions(wl, [
    ['Make a wave with wavelength 2 m.', P => P.f === 170, { f: 170 }],
    ['Make a wave with wavelength 0.5 m.', P => P.f === 680, { f: 680 }],
    ['Make the time period about 2.94 ms.', P => P.f === 340, { f: 340 }],
    ['Loudest sound with λ = 1 m.', P => P.f === 340 && P.a === 100, { f: 340, a: 100 }],
    ['Soft sound (20 %) at 510 Hz.', P => P.f === 510 && P.a === 20, { f: 510, a: 20 }]
  ], { defs: { f: 255, a: 60 } });
})();
