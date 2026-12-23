/* Unit 6: Human hearing */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, TAU } = C;
  const hz = v => v >= 1000 ? F(v / 1000, 0) + ' kHz' : F(v, 0) + ' Hz';
  const FREQ = [5, 20, 100, 500, 1000, 5000, 15000, 20000, 40000, 80000];
  const hook = (get) => { const t = LAB.tabs[LAB.tabs.length - 1], b = t.build; t.build = () => { const s = b(); s.action = k => { if (k === 'play_tone') { const [f, v] = get(s.P); if (f >= 20 && f <= 20000) C.tone(f, v, 1.2); } }; return s; }; };

  const PART = [['Outer ear', 'collects sound and guides it into the canal'], ['Ear drum', 'vibrates when the sound reaches it'], ['Three tiny bones', 'hammer, anvil and stirrup make the vibration stronger'], ['Cochlea', 'turns the vibration into electrical signals'], ['Auditory nerve', 'carries the signals to the brain']];
  C.activity({
    nav: 'The ear', title: 'The path of sound into the brain', env: 'lab', cam: { w: 7.4, h: 4, target: [0, 1.8, 0], dir: [0, .08, 1] },
    explain: 'Follow a sound from the air to your brain. Press Start and watch each part light up in turn.',
    params: [range('f', 'Frequency', 200, 1000, 200, 400, 'Hz'), C.playButton],
    reads: { p: 'Sound is at', j: 'Job of this part', f: 'Frequency', s: 'Signal' },
    steps: ['Watch the order of the parts.', 'Which part first turns sound into vibration of a solid?', 'Where does it become an electrical signal?'],
    remember: ['Pinna → ear canal → ear drum → hammer, anvil, stirrup → cochlea → auditory nerve → brain.', 'Very loud sounds can damage the ear.'],
    note: 'Simplified, much enlarged model of the ear; movements are exaggerated and slowed.',
    auto: [[{ f: 400 }, 'From air to nerve, step by step.'], [{ f: 200 }, 'A low note.'], [{ f: 1000 }, 'A higher note.']],
    make(root) {
      const skin = M.skin(0xd9a07c), bone = M.matte(0xf0e4c8);
      add(root, K.rbox(4.6, 3.1, .3, .25), M.matte(0x9c5a52), [.75, 1.8, -.55]);
      const pinna = C.group(root); pinna.position.set(-1.9, 1.8, 0); add(pinna, K.tube([[.25, -.55, 0], [-.05, -1.0, 0], [-.45, -.6, 0], [-.55, .2, 0], [-.3, .95, 0], [.2, 1.05, 0], [.35, .55, 0], [.25, .3, 0]], .14, 60, 16), skin); add(pinna, K.tube([[.15, -.35, -.05], [-.2, -.5, -.05], [-.25, .3, -.05], [0, .65, -.05], [.15, .45, -.05]], .07, 40, 12), skin);
      for (const y of [.23, -.23]) add(root, K.tube([[-1.7, 1.8 + y * 1.3, 0], [-1, 1.8 + y, 0], [-.2, 1.8 + y * 1.1, 0]], .06, 30, 10), skin);
      const drum = add(root, new T.SphereGeometry(.34, 24, 16).scale(.14, 1, 1), M.satin(0xe8b4b8), [-.15, 1.8, 0]);
      const bones = C.group(root); add(bones, K.tube([[-.05, 1.8, 0], [.1, 2.1, 0], [.22, 2.2, 0]], .055, 20, 10), bone); add(bones, new T.SphereGeometry(.1, 16, 12), bone, [.25, 2.2, 0]); add(bones, K.tube([[.3, 2.18, 0], [.48, 2.1, 0], [.5, 1.9, 0]], .05, 20, 10), bone); add(bones, new T.TorusGeometry(.09, .028, 8, 24), bone, [.6, 1.85, 0], [0, Math.PI / 2 * .6, 0]);
      const spiral = []; for (let i = 0; i <= 80; i++) { const u = i / 80, a = Math.PI + u * TAU * 2.4, r = .55 * (1 - u * .75); spiral.push([1.3 + Math.cos(a) * r, 1.72 + Math.sin(a) * r, 0]); }
      add(root, K.tube(spiral, .11, 200, 14), M.satin(0xb48ad0));
      const nerve = [[1.45, 1.7, -.1], [2.1, 2.0, -.1], [2.6, 2.65, -.1], [3.0, 3.0, -.1]]; add(root, K.tube(nerve, .075, 40, 10), M.matte(0xf2d14a));
      const gas = C.air(root, { x0: -3.9, x1: -2.2, y0: 1.45, y1: 2.15, z0: -.2, z1: .2, nx: 22, ny: 7, nz: 2, r: .025 }), glow = add(root, new T.SphereGeometry(.13, 16, 12), M.glow(0x7fe8ff, 2.4));
      const STOP = [[-1.9, 1.8], [-.15, 1.8], [.3, 2.12], [1.1, 1.75], [2.6, 2.65]]; let at = 0;
      return { dur: () => 7.5,
        draw(t, P) { const w = P.f / 40, live = t > 0, s = Math.min(4, Math.max(0, (t - .5) / 1.5)); at = Math.min(4, Math.round(s)); const i = Math.floor(s), q = s - i, a = STOP[i], b = STOP[Math.min(4, i + 1)];
          gas.set(x => live ? .06 * Math.sin(w * t - x * w * 1.3) : 0, x => live ? Math.cos(w * t - x * w * 1.3) : 0); const v = live ? .045 * Math.sin(w * t) : 0; drum.position.x = -.15 + v * (s >= .8 ? 1 : 0); bones.position.x = s >= 1.8 ? v : 0; glow.visible = live; glow.position.set(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, .25); },
        read: (t, P, done) => [{ p: PART[at][0], j: PART[at][1], f: P.f + ' Hz', s: at >= 4 || (at === 3 && t > 5) ? 'electrical' : 'vibration' }, done ? 'rest' : 'info', PART[at][0], 'The ' + PART[at][0].toLowerCase() + ' ' + PART[at][1] + '.'],
        labels: [['Pinna', -2.3, 3.05], ['Ear canal', -1, 1.25], ['Ear drum', -.2, 2.45], ['Ear bones', .4, 2.65], ['Cochlea', 1.3, .85], ['Nerve to brain', 2.9, 3.3]].map(([n, x, y], i) => C.label(() => n, () => [x, y, .2], i % 2 ? 'amber' : 'cyan', 2, 0)) };
    }
  });
  hook(P => [P.f, .2]);

  const WHO = [['Human', 20, 20000, 0x3ee0c4], ['Dog', 65, 45000, 0xffc857], ['Bat', 2000, 110000, 0xc58cff], ['Elephant', 16, 12000, 0x9aa6b4]];
  const range_ = {
    nav: 'Who hears it?', title: 'Range of hearing', env: 'park', cam: { w: 9.5, h: 4.4, target: [0, 1.5, 0], dir: [0, .25, 1] },
    explain: 'Humans hear from about 20 Hz to 20 000 Hz. Below is infrasound, above is ultrasound. Choose a frequency and see who can hear it.',
    params: [choice('f', 'Frequency', FREQ.map(f => [f, hz(f)]), 1000), C.playButton],
    reads: { k: 'Kind of sound', y: 'Humans', n: 'Who hears it', f: 'Frequency' },
    steps: ['Try 5 Hz.', 'Try 40 kHz. Who still hears it?', 'Listen to 100 Hz and 5 kHz.'],
    remember: ['Human range: about 20 Hz to 20 kHz.', 'Infrasound: below 20 Hz. Ultrasound: above 20 kHz.', 'The upper limit falls with age.'],
    note: 'Ranges are typical approximate values. Your speaker may not play very low or very high tones.',
    auto: [[{ f: 1000 }, 'Everyday sound.'], [{ f: 5 }, 'Infrasound: none of these four hears 5 Hz.'], [{ f: 40000 }, 'Ultrasound: dogs and bats.']],
    make(root) {
      const sp = C.speaker(root, .9); C.table(root, -4, .85, .9, .8); sp.position.set(-4, 1.35, 0);
      const man = C.person(root), dog = C.group(root), bat = C.group(root), ele = C.group(root), fur = M.matte(0xb57a45), dk = M.matte(0x4a3a55), grey = M.matte(0x8d939c);
      add(dog, K.rbox(.85, .4, .35, .17), fur, [0, .55, 0]); for (const [x, z] of [[-.3, .12], [-.3, -.12], [.3, .12], [.3, -.12]]) add(dog, K.cyl(.06, .05, .42, 10), fur, [x, .22, z]); add(dog, new T.SphereGeometry(.22, 20, 14), fur, [-.5, .92, 0]); add(dog, K.rbox(.24, .15, .18, .07), fur, [-.72, .86, 0]); add(dog, new T.SphereGeometry(.045, 10, 8), M.dark(), [-.85, .89, 0]); for (const z of [-.13, .13]) add(dog, new T.ConeGeometry(.08, .24, 10), dk, [-.46, 1.14, z]); add(dog, K.tube([[.42, .62, 0], [.62, .8, 0], [.66, 1.0, 0]], .045, 16, 8), fur);
      add(bat, new T.SphereGeometry(.17, 20, 14).scale(.8, 1.2, .8), dk); add(bat, new T.SphereGeometry(.11, 16, 12), dk, [0, .24, 0]); for (const s of [-1, 1]) add(bat, new T.ConeGeometry(.05, .14, 8), dk, [s * .07, .36, 0]); const wings = [-1, 1].map(s => { const g = C.group(bat), sh = new T.Shape(); sh.moveTo(0, .1); sh.lineTo(s * .7, .25); sh.quadraticCurveTo(s * .55, 0, s * .5, -.12); sh.quadraticCurveTo(s * .35, .02, s * .25, -.15); sh.quadraticCurveTo(s * .15, -.02, 0, -.12); add(g, new T.ShapeGeometry(sh), Object.assign(M.matte(0x3a2c48), { side: T.DoubleSide })); return g; });
      add(ele, new T.SphereGeometry(.7, 24, 18).scale(1.2, .95, .85), grey, [0, 1.15, 0]); add(ele, new T.SphereGeometry(.42, 24, 18), grey, [-.85, 1.55, 0]); add(ele, K.tube([[-1.15, 1.45, 0], [-1.35, 1.05, 0], [-1.33, .55, 0], [-1.5, .35, 0]], .11, 30, 10), grey); for (const z of [-.36, .36]) add(ele, new T.SphereGeometry(.34, 20, 14).scale(.55, 1, .14), grey, [-.68, 1.6, z]); for (const [x, z] of [[-.45, .3], [-.45, -.3], [.45, .3], [.45, -.3]]) add(ele, K.cyl(.17, .18, .8, 14), grey, [x, .4, z]); for (const z of [-.17, .17]) add(ele, K.tube([[-1.15, 1.35, z], [-1.4, 1.1, z], [-1.6, 1.18, z]], .035, 16, 8), M.satin(0xf4eedc));
      const beasts = [man.g, dog, bat, ele], X = [-1.7, .1, 1.7, 3.6], marks = beasts.map((_, i) => add(root, new T.TorusGeometry(.55, .04, 10, 48), M.glow(WHO[i][3], 1.6), [X[i], .06, 0], [Math.PI / 2, 0, 0])), rings = C.rings(root, 6);
      const cv = document.createElement('canvas'); cv.width = 640; cv.height = 300; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Hearing ranges on a logarithmic scale'); const g = cv.getContext('2d'), px = f => 120 + (Math.log10(f) - Math.log10(3)) / (Math.log10(120000) - Math.log10(3)) * 500;
      const can = (i, f) => f >= WHO[i][1] && f <= WHO[i][2]; let P0;
      return { chart: { cv, title: 'Hearing ranges' }, dur: () => 5,
        draw(t, P) { P0 = P; C.stand(man, X[0], 0, Math.PI); dog.position.set(X[1], 0, 0); bat.position.set(X[2], 1.5 + Math.sin(t * 3) * .12, 0); wings.forEach((w, i) => { w.rotation.y = (i ? -1 : 1) * Math.sin(t * 9) * .7; }); ele.position.set(X[3], 0, 0);
          marks.forEach((m, i) => { m.visible = t > 0 && can(i, P.f); m.scale.setScalar(1 + .08 * Math.sin(t * 8)); }); rings(-3.55, 1.2, 0, t * (.4 + Math.log10(P.f) * .25), 3.2, t > 0 ? .8 : 0);
          g.fillStyle = '#0d1729'; g.fillRect(0, 0, 640, 300); g.font = '20px system-ui,sans-serif'; WHO.forEach(([n, a, b, col], i) => { const y = 34 + i * 58; g.fillStyle = '#e8eefb'; g.textAlign = 'left'; g.fillText(n, 12, y + 20); g.fillStyle = '#' + col.toString(16).padStart(6, '0'); g.fillRect(px(a), y, px(b) - px(a), 28); }); g.fillStyle = '#9db0ce'; g.textAlign = 'center'; for (const f of [10, 100, 1000, 10000, 100000]) g.fillText(f >= 1000 ? f / 1000 + 'k' : f, px(f), 290); g.fillStyle = '#ff5d73'; g.fillRect(px(P.f) - 2, 20, 4, 245); },
        read: (t, P) => { const who = WHO.filter((_, i) => can(i, P.f)).map(w => w[0]); return [{ k: P.f < 20 ? 'Infrasound' : P.f > 20000 ? 'Ultrasound' : 'Audible', y: can(0, P.f) ? 'can hear it' : 'cannot hear it', n: who.join(', ') || 'none of these', f: hz(P.f) }, can(0, P.f) ? 'rest' : 'motion', hz(P.f) + (can(0, P.f) ? ': you can hear it' : ': silent to you'), 'Green ring: that listener can hear this frequency.']; },
        labels: WHO.map(([n], i) => C.label(() => P0 ? n + (can(i, P0.f) ? ' ✓' : ' ✗') : n, () => [X[i], [2.3, 1.65, 2.35, 2.45][i]], i % 2 ? 'amber' : 'cyan', 3, 0)) };
    }
  };
  C.activity(range_);
  hook(P => [P.f, .2]);

  C.activity({
    nav: 'Loudness', title: 'How loud is it where you stand?', env: 'city', cam: { w: 11, h: 4.4, target: [0, 1.6, 0], dir: [0, .26, 1] },
    explain: 'Sound spreads out, so it is weaker farther from the source. Loudness level is measured in decibels (dB).',
    params: [choice('s', 'Source (level at 1 m)', [[60, 'Talking'], [80, 'Traffic'], [100, 'Loudspeaker'], [120, 'Siren']]), range('d', 'Your distance', 1, 16, 1, 2, 'm')],
    reads: { l: 'Level at your ear', d: 'Distance', r: 'Safety', s: 'At 1 m' },
    steps: ['Stand 1 m from the loudspeaker.', 'Double the distance. How many dB do you lose?', 'Find a safe distance from the siren.'],
    remember: ['Each doubling of distance lowers the level by about 6 dB (open space).', 'Long exposure above about 85 dB can harm hearing.'],
    note: 'Open space without reflections. Distances are compressed in the drawing.',
    auto: [[{ s: 100, d: 1 }, 'Very close to a loudspeaker: harmful.'], [{ s: 100, d: 8 }, '8 m away: 82 dB.'], [{ s: 60, d: 2 }, 'Ordinary talk.']],
    make(root) {
      const sp = C.speaker(root, 1.3); C.table(root, -4.3, .8, 1.1, 1); sp.position.set(-4.3, 1.52, 0); const man = C.person(root, 'friend'), rings = C.rings(root, 7), ch = C.bars('Sound level');
      const L = P => P.s - 20 * Math.log10(P.d); let P0;
      return { chart: ch, dur: () => 5,
        draw(t, P) { P0 = P; const x = -3.4 + Math.log2(P.d) * 1.85, l = L(P); if (l > 85 && t > 0) C.work(man, { hands: [[x - .02, 1.66, .14], [x - .02, 1.66, -.14]], face: Math.PI }); else C.stand(man, x, 0, Math.PI);
          rings(-3.75, 1.3, 0, t * .8, 8, t > 0 ? (P.s - 40) / 80 : 0); sp.cone.position.x = t > 0 ? .06 * Math.sin(t * 30) * (P.s - 40) / 80 : 0; ch.draw([['At 1 m', P.s, '#ffc857'], ['At your ear', l, l > 85 ? '#ff5d73' : '#3ee0c4'], ['Safe limit', 85, '#44557a']], 130, 'dB'); },
        read: (t, P) => [{ l: F(L(P), 0) + ' dB', d: P.d + ' m', r: L(P) > 85 ? 'harmful if long' : 'safe', s: P.s + ' dB' }, L(P) > 85 ? 'motion' : 'rest', F(L(P), 0) + ' dB at your ear', L(P) > 85 ? 'Cover your ears or move away.' : 'This level is comfortable for short and long listening.'],
        labels: [C.label(() => P0 ? F(L(P0), 0) + ' dB' : '', () => [-3.4 + Math.log2(P0 ? P0.d : 1) * 1.85, 2.4], 'cyan', 3, 0)] };
    }
  });

  C.missions(range_, [
    ['Choose an infrasound.', P => P.f < 20, { f: 5 }],
    ['Choose a sound a dog hears but you do not.', P => P.f > 20000 && P.f <= 45000, { f: 40000 }],
    ['Choose a sound of this list that only the bat hears.', P => P.f === 80000, { f: 80000 }],
    ['The lowest frequency a typical human hears.', P => P.f === 20, { f: 20 }],
    ['The highest frequency a typical human hears.', P => P.f === 20000, { f: 20000 }]
  ], { defs: { f: 1000 } });
  hook(P => [P.f, .2]);
})();
