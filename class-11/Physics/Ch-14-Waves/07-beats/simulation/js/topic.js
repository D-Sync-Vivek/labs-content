/* Unit 7: Beats */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, W = 2 * Math.PI;
  const env = (d, t) => Math.abs(Math.cos(Math.PI * d * t)), chartEnv = (ch, D, d, t, x1, a = 1, b = 1) => { const e = u => Math.sqrt(Math.max(0, a * a + b * b + 2 * a * b * Math.cos(W * d * u))) / (a + b) * 100; ch.draw({ x0: 0, x1, y0: 0, y1: 100, nx: 4, ny: 4, xd: x1 < 4 ? 1 : 0, xl: 'time (s)', yl: 'loudness %', lines: [[Array.from({ length: 1201 }, (_, i) => [x1 * i / 1200, e(x1 * i / 1200)]), '#ffd24a']], dots: [[Math.min(t, x1), e(t), '#ffffff']] }); };
  const meter = root => { const tb = C.tube1(root, 0, .95, 2, 0x3ee08a), mic = C.group(root); add(root, K.rbox(1, .95, .8, .05), M.satin(0x33415f), [0, .475, 0]); add(mic, K.cyl(.03, .03, .7, 14), M.metal(), [0, .35, 0]); add(mic, new T.SphereGeometry(.13, 24, 18), M.dark(), [0, .78, 0]); mic.position.set(0, .95, .28); return tb; };
  const forks = (root, z = 0) => { add(root, K.rbox(6.4, .5, 1.5, .05), C.surface('wood', [4, 1]), [0, .25, -.05]); return [C.fork(root, -1.9, .5, z, 0xd8483c, 1.05), C.fork(root, 1.9, .5, z, 0x3f7fe0, 1.05)]; };
  const waves = root => [-1, 1].map(s => Array.from({ length: 3 }, () => C.ribbon(root, 25, s < 0 ? 0xff8a7a : 0x7ab8ff, .025))), ripple = (w, t) => w.forEach((l, k) => l.forEach((r, i) => { const s = k ? 1 : -1, u = ((t * .8 + i / 3) % 1), R = .3 + u * .85; r.set(25, j => { const a = -.55 + 1.1 * j / 24; return [s * (1.9 - .1) - s * R * Math.cos(a), 2 + R * Math.sin(a), .1]; }); }));
  const two = {
    nav: 'Hear the beats', title: 'Two notes that throb', env: 'studio', cam: { w: 7.2, h: 4.2, target: [0, 1.65, 0], dir: [.05, .14, 1] },
    explain: 'Two tuning forks sound together, almost equally high. You do not hear two notes. You hear one note that swells and fades: beats! Press the sound button and count along with the green column. The number of beats each second is simply the difference of the two frequencies.',
    params: [range('f', 'Red fork', 435, 445, 1, 440, 'Hz'), range('g', 'Blue fork', 435, 445, 1, 442, 'Hz'), C.hear],
    reads: { b: 'Beats each second', T: 'Time between two beats', m: 'Pitch that you hear', n: 'Beats so far' },
    steps: ['Listen to 440 Hz and 442 Hz. Count the beats.', 'Bring the frequencies closer together.', 'Make both equal. What happens to the beats?'],
    remember: ['Beat frequency = |ν₁ − ν₂|.', 'The pitch you hear is the mean of both.', 'Musicians tune until the beats are gone.', 'More than about 10 beats a second blur into a rough sound.'],
    note: 'The column moves in real time and shows how loud the sum is. The movement of the forks is far too large and too slow here. Both notes are equally loud. Turn the volume down before you listen.',
    auto: [[{ f: 440, g: 442 }, '2 Hz apart: 2 beats each second.'], [{ f: 440, g: 441 }, '1 Hz apart: slow, 1 beat each second.'], [{ f: 440, g: 440 }, 'Equal: no beats at all.'], [{ f: 437, g: 443 }, '6 Hz apart: fast throbbing.']],
    sound: P => C.tones([P.f, P.g]),
    make(root) {
      const fk = forks(root), tb = meter(root), wv = waves(root), ch = C.graph('Loudness against time'); let S = {};
      return { chart: ch, dur: () => 4, draw(t, P) { const d = P.g - P.f; fk[0].ring(.05 * Math.sin(t * 40)); fk[1].ring(.05 * Math.sin(t * 40 + 1)); ripple(wv, t); const e = env(d, t); tb.set(e); S = { e, d: Math.abs(d), P }; chartEnv(ch, 4, d, t, 4); },
        read: (t, P) => [{ b: String(S.d), T: S.d ? F(1 / S.d, 2) + ' s' : 'no beats', m: F((P.f + P.g) / 2, 1) + ' Hz', n: S.d ? F(Math.floor(t * S.d + 1e-6), 0) : '0' }, S.d ? 'motion' : 'rest', S.d ? `${S.d} beat${S.d > 1 ? 's' : ''} each second` : 'In tune: no beats', S.d ? `|${P.f} − ${P.g}| = ${S.d} Hz.` : `Both forks: ${P.f} Hz. The sound stays steady.`],
        labels: [C.label(() => S.P.f + ' Hz', () => [-1.9, 2.75, 0], 'amber', 3, 8), C.label(() => S.P.g + ' Hz', () => [1.9, 2.75, 0], 'cyan', 3, 8), C.label('loudness', () => [0, 3.05, 0], undefined, 2, 8)] };
    }
  };
  C.activity(two);

  C.activity({
    nav: 'Look inside', title: 'Why the sound swells and fades', env: 'lab', cam: { w: 7.4, h: 4.8, target: [0, 2.05, 0], dir: [.05, .11, 1] },
    explain: 'Here are two oscillations in slow motion. Red and blue start in step, but the quicker one runs ahead. After a while they are opposite and cancel: quiet. Then they are in step again: loud. Below you see the sum inside its envelope.',
    params: [range('f', 'Red', 6, 12, 1, 10, 'Hz'), range('g', 'Blue', 6, 12, 1, 11, 'Hz'), range('b', 'Amplitude of blue (red: 5)', 1, 5, 1, 5, 'cm')],
    reads: { p: 'Blue against red now', a: 'Height of the envelope now', r: 'Height: least to most', b: 'Beats each second' },
    steps: ['Find the places where red and blue are opposite.', 'Make the difference 2 Hz: how many swellings in 2 seconds?', 'Make blue weaker. Is it still quiet between the beats?'],
    remember: ['Equal amplitudes: y = 2a cos(π Δν t) · sin(2π ν t), with the mean ν.', 'Loud: in step. Quiet: opposite.', 'Unequal amplitudes: the sound never fades completely.', 'Loud to loud takes 1/|ν₁ − ν₂|.'],
    note: 'The curves show the movement during 2 seconds; the marker runs 5 times slower than real. Such low frequencies cannot be heard: they are chosen so that you can count the waves.',
    auto: [[{ f: 10, g: 11, b: 5 }, '1 Hz apart: opposite after 0.5 s.'], [{ f: 10, g: 12, b: 5 }, '2 Hz apart: 4 beats in 2 s.'], [{ f: 10, g: 11, b: 2 }, 'Unequal: from 3 to 7 cm, never silent.'], [{ f: 10, g: 10, b: 5 }, 'Equal frequencies: always in step.']],
    make(root) {
      const Y = [3.45, 2.5, 1.2], q = .055, N = 721, X = u => -3.05 + 3.05 * u, rs = [0xe8302a, 0x2f7df0, 0x3aa856].map(c => C.rope(root, N, .022, M.paint(c))), noShade = rs.forEach(r => { r.castShadow = false; }), up = C.ribbon(root, 161, 0xe08a00, .03), dn = C.ribbon(root, 161, 0xe08a00, .03), cu = add(root, K.box(.03, 3.5, .02), new T.MeshBasicMaterial({ color: 0xc2185b })), ch = C.graph('Loudness against time'); for (const s of [-1, 1]) add(root, K.rbox(.14, 4.2, .4, .04), M.satin(0x33415f), [s * 3.15, 2.1, 0]); add(root, K.box(6.2, 3.7, .04), M.satin(0xf0ede4), [0, 2.1, -.22]); let S = {}, key = '';
      return { chart: ch, reset() { key = ''; }, dur: () => 10, draw(t, P) { const u = t / 5, d = P.g - P.f, a = s => 5 * Math.sin(W * P.f * s), b = s => P.b * Math.sin(W * P.g * s), e = s => Math.sqrt(Math.max(0, 25 + P.b * P.b + 10 * P.b * Math.cos(W * d * s))), k = [P.f, P.g, P.b].join(); if (k !== key) { key = k; [a, b, s => a(s) + b(s)].forEach((f, j) => rs[j].set(i => { const s = 2 * i / (N - 1); return [X(s), Y[j] + q * f(s)]; })); [up, dn].forEach((r, j) => r.set(161, i => { const s = i / 80; return [X(s), Y[2] + (j ? -1 : 1) * (q * e(s) + .03), .06]; })); } cu.position.set(X(u), 2.15, .1); S = { p: ((d * u * 360) % 360 + 360) % 360, e: e(u), u, d: Math.abs(d) }; if (S.p > 359.99) S.p = 0; chartEnv(ch, 2, d, u, 2, 5, P.b); },
        read: (t, P) => { const o = Math.min(S.p, 360 - S.p); return [{ p: F(o, 0) + '°', a: F(S.e, 1) + ' cm', r: S.d ? `${5 - P.b} to ${5 + P.b} cm` : `always ${5 + P.b} cm`, b: String(S.d) }, o < 30 ? 'rest' : o > 150 ? 'info' : 'motion', o < 30 ? 'In step: loud' : o > 150 ? (P.b === 5 ? 'Opposite: quiet' : 'Opposite: softer, not silent') : 'Drifting: neither in step nor opposite', `${F(S.u, 2)} s: red has done ${F(P.f * S.u, 1)} cycles, blue ${F(P.g * S.u, 1)}.`]; },
        labels: [C.label(() => 't = ' + F(S.u, 2) + ' s', () => [X(S.u), 3.95, .1], undefined, 3, 8), C.label('sum', () => [-2.75, Y[2] - .72, .1], undefined, 2, 0)] };
    }
  });

  const MY = { 1: 436, 2: 443, 3: 438, 4: 441 };
  C.activity({
    nav: 'The mystery fork', title: 'Which frequency has it?', env: 'workshop', cam: { w: 7.2, h: 4.2, target: [0, 1.65, 0], dir: [.05, .14, 1] },
    explain: 'The blue fork has lost its label. The red one has 440 Hz. Four beats each second: is blue 436 or 444 Hz? Beats alone cannot tell! The trick: stick a little wax on the red fork. It becomes slower. If the beats now become fewer, blue is lower. If they become more, blue is higher.',
    params: [choice('m', 'Mystery fork', [[1, 'A'], [2, 'B'], [3, 'C'], [4, 'D']], 1), range('w', 'Wax on the red fork', 0, 3, 1, 0, 'drops'), range('g', 'Your answer for blue', 432, 448, 1, 440, 'Hz'), C.hear],
    reads: { b: 'Beats each second', r: 'Red fork now', p: 'Possible for blue', a: 'Your answer' },
    steps: ['Count the beats without wax. Write down both possible values.', 'Add wax and count again.', 'Set your answer.'],
    remember: ['Beats give only the difference, not which note is higher.', 'Wax makes a fork slower. Filing the prongs makes it faster.', 'Fewer beats after waxing red: blue is lower.', 'More beats after waxing red: blue is higher.'],
    note: 'Each drop of wax is assumed to lower the red fork by exactly 1 Hz. The column moves in real time. Turn the volume down before you listen.',
    auto: [[{ m: 1, w: 0, g: 440 }, 'Fork A: 4 beats. 436 or 444?'], [{ m: 1, w: 1, g: 440 }, 'One drop of wax: only 3 beats. Blue is lower.'], [{ m: 1, w: 1, g: 436 }, 'So fork A has 436 Hz.']],
    sound: P => C.tones([440 - P.w, MY[P.m]]),
    make(root) {
      const fk = forks(root), tb = meter(root), wv = waves(root), wx = [0, 1, 2].map(i => add(fk[0].tines[i % 2], new T.SphereGeometry(.1, 18, 14), M.satin(0xf2d98a), [i % 2 ? .06 : -.06, 1.18 - (i > 1 ? .22 : 0), .04])), ch = C.graph('Loudness against time'); let S = {};
      return { chart: ch, dur: () => 4, draw(t, P) { const r = 440 - P.w, d = MY[P.m] - r; wx.forEach((o, i) => { o.visible = i < P.w; }); fk[0].ring(.05 * Math.sin(t * 40)); fk[1].ring(.05 * Math.sin(t * 40 + 1)); ripple(wv, t); tb.set(env(d, t)); S = { d: Math.abs(d), r, P, ok: P.g === MY[P.m] }; chartEnv(ch, 4, d, t, 4); },
        read: (t, P) => { const fit = Math.abs(P.g - S.r) === S.d; return [{ b: String(S.d), r: S.r + ' Hz', p: S.d ? `${S.r - S.d} or ${S.r + S.d} Hz` : S.r + ' Hz', a: P.g + ' Hz' }, S.ok ? 'rest' : 'motion', S.ok ? `Right: ${P.g} Hz` : fit ? `${P.g} Hz fits these beats. Check with other wax` : `${P.g} Hz does not fit ${S.d} beat${S.d === 1 ? '' : 's'}`, `Your answer would give |${S.r} − ${P.g}| = ${Math.abs(S.r - P.g)} beats. Measured: ${S.d}.`]; },
        labels: [C.label(() => S.r + ' Hz', () => [-1.9, 2.75, 0], 'amber', 3, 8), C.label(() => S.ok ? S.P.g + ' Hz' : '? Hz', () => [1.9, 2.75, 0], 'cyan', 3, 8), C.label('loudness', () => [0, 3.05, 0], undefined, 2, 8)] };
    }
  });
  C.missions(two, [
    ['Red has 440 Hz. Choose a higher blue fork for 3 beats each second.', P => P.f === 440 && P.g === 443, { f: 440, g: 443 }],
    ['One beat every half second.', P => Math.abs(P.f - P.g) === 2, { f: 440, g: 438 }],
    ['No beats, and a pitch of 442 Hz.', P => P.f === 442 && P.g === 442, { f: 442, g: 442 }],
    ['You hear 437 Hz with 4 beats each second.', P => P.f + P.g === 874 && Math.abs(P.f - P.g) === 4, { f: 435, g: 439 }],
    ['Red has 440 Hz. Blue gives 5 beats with it, but only 2 beats with a fork of 437 Hz.', P => P.f === 440 && P.g === 435, { f: 440, g: 435 }]
  ], { defs: { f: 441, g: 442 } });
})();
