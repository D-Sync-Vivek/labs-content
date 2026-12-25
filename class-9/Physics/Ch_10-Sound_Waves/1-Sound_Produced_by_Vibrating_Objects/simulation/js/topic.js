/* Unit 1: Sound is produced by vibrating objects */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, TAU } = C;

  const forkGeo = () => K.tube([[-.13, .95, 0], [-.13, .45, 0], [-.12, .32, 0], [-.07, .25, 0], [0, .22, 0], [.07, .25, 0], [.12, .32, 0], [.13, .45, 0], [.13, .95, 0]], .035, 60, 12);
  const fork = {
    nav: 'Tuning fork', title: 'A vibrating tuning fork', env: 'studio', cam: { w: 5.4, h: 3.2, target: [0, 1.5, 0], dir: [.15, .24, 1] },
    explain: 'Strike the fork: its prongs move to and fro very fast and push the air. Touch the water with a prong and the vibration throws drops out.',
    params: [range('f', 'Frequency of fork', 256, 512, 64, 320, 'Hz'), range('hit', 'Strength of the strike', 1, 5, 1, 3, ''), choice('w', 'Fork is', [[0, 'In air'], [1, 'Touching water']]), C.playButton],
    reads: { f: 'Vibrations each second', t: 'Time for one vibration', l: 'Loudness', s: 'State' },
    steps: ['Strike gently, then hard. Watch the prongs.', 'Touch the water. Where do the drops come from?', 'Press Play this sound to hear the frequency.'],
    remember: ['Sound is made by vibrating objects.', 'When the vibration stops, the sound stops.', 'A harder strike means bigger vibrations and a louder sound.'],
    note: 'Prong movement is enlarged and slowed down so you can see it.',
    auto: [[{ f: 320, hit: 3, w: 0 }, 'The struck fork sends out sound.'], [{ f: 512, hit: 5, w: 0 }, 'Higher pitch, hard strike.'], [{ f: 320, hit: 5, w: 1 }, 'In water: splashes show the vibration.']],
    make(root) {
      C.table(root, .7, .5, 1.9, 1); /* the student stands at its left end */
      const stem = C.group(root); stem.scale.setScalar(.85); const body = add(stem, forkGeo(), M.metal(0xdfe6ee, .18)), prongs = [-1, 1].map(s => add(stem, K.cyl(.035, .035, .72, 12), M.metal(0xdfe6ee, .18))); body.visible = false;
      add(stem, K.tube([[-.13, .45, 0], [-.12, .32, 0], [-.07, .25, 0], [0, .22, 0], [.07, .25, 0], [.12, .32, 0], [.13, .45, 0]], .036, 30, 12), M.metal(0xdfe6ee, .18)); add(stem, K.cyl(.04, .04, .4, 12), M.metal(0xdfe6ee, .18), [0, .03, 0]); add(stem, K.cyl(.055, .055, .14, 16), M.rubber(), [0, -.12, 0]);
      const glass = C.group(root); glass.scale.setScalar(.85); add(glass, new T.CylinderGeometry(.42, .36, .46, 32, 1, true), new T.MeshStandardMaterial({ color: 0xcfe8f5, transparent: true, opacity: .25, side: T.DoubleSide, roughness: .05, depthWrite: false }), [0, .23, 0]); add(glass, K.cyl(.38, .35, .3, 32), new T.MeshStandardMaterial({ color: 0x3d9bd6, transparent: true, opacity: .75, roughness: .1 }), [0, .16, 0]);
      const drops = Array.from({ length: 40 }, () => add(root, new T.SphereGeometry(.022, 8, 6), M.satin(0x9fdcff))), man = C.person(root, 'friend'), rings = C.rings(root, 6), scope = C.scope('Vibration of the prong');
      let amp = 0, P0;
      const A = (t, P) => t < .5 ? 0 : P.hit / 5 * Math.exp(-(t - .5) * .28);
      return { chart: scope, dur: () => 6,
        draw(t, P) {
          P0 = P; amp = A(t, P); const wet = P.w === 1; glass.visible = wet; glass.position.set(.12, .5, 0);
          const d = amp * .07 * Math.sin(t * TAU * (P.f / 64));
          const sx = 0, sy = wet ? 1.6 : 1.55, tip = wet ? Math.PI : 0;
          stem.position.set(sx, sy, 0); stem.rotation.z = tip;
          prongs.forEach((p, i) => { const s = i ? 1 : -1; p.position.set(s * (.13 + d * .5), .8, 0); p.rotation.z = -s * d * 1.4; });
          C.work(man, { at: [sx, wet ? 1.702 : 1.448, 0], spread: .02 });
          rings(sx, wet ? .8 : 2.1, 0, t * 1.2, wet ? .8 : 1.6, wet ? 0 : amp);
          drops.forEach((q, i) => { const u = (t * 2.3 + i * .137) % 1, dir = i % 2 ? 1 : -1, v = .25 + (i % 7) * .09; q.visible = wet && amp > .08 && i < amp * 45; q.position.set(sx + dir * (.14 + v * u * amp), .77 + (1.5 + (i % 5) * .3) * amp * u - 2.2 * u * u * amp, (i % 9 - 4) * .045); });
          scope.draw([[x => A(x, P) * Math.sin(x * TAU * P.f / 64), '#3ee0c4', 'prong position']], 6, 'time (slowed)');
        },
        read: (t, P, done) => [{ f: F(P.f, 0) + ' Hz', t: F(1000 / P.f, 2) + ' ms', l: amp > .6 ? 'Loud' : amp > .25 ? 'Medium' : amp > .02 ? 'Soft' : 'Silent', s: amp > .02 ? 'vibrating' : 'still' }, amp > .02 ? 'motion' : 'info', amp > .02 ? 'Vibrating: sound is made' : done ? 'Vibration has died' : 'Ready to strike', P.w ? 'The prongs push water, so you can see the vibration.' : 'The prongs push the air again and again.'],
        labels: [C.label(() => P0 ? P0.f + ' Hz' : '', () => [0, P0 && P0.w ? 2.05 : 2.65], 'cyan', 3)] };
    }
  };
  C.activity(fork);
  const act = (s, q) => { if (q === 'play_tone') C.tone(s.f, .06 * s.hit, 1.5); };
  const t0 = LAB.tabs[LAB.tabs.length - 1], b0 = t0.build; t0.build = () => { const s = b0(); s.action = k => act(s.P, k); return s; };

  C.activity({
    nav: 'Drum', title: 'Rice on a drum', env: 'studio', cam: { w: 5.6, h: 3.4, target: [0, 1.2, 0], dir: [.2, .5, 1] },
    explain: 'A drum skin vibrates when it is beaten. Rice grains jumping on it make the vibration visible.',
    params: [range('hit', 'Strength of the beat', 1, 5, 1, 3, ''), range('r', 'Beats each second', 1, 4, 1, 2, '')],
    reads: { a: 'Rice jumps up to', n: 'Beats so far', l: 'Loudness', s: 'Skin' },
    steps: ['Beat softly. How high does the rice jump?', 'Beat harder.', 'Stop: what happens to the rice and the sound?'],
    remember: ['The stretched skin of a drum vibrates to make sound.', 'Larger vibration means louder sound.'],
    note: 'Jump height is enlarged.',
    auto: [[{ hit: 2, r: 2 }, 'Soft beats: small hops.'], [{ hit: 5, r: 2 }, 'Hard beats: rice jumps high.'], [{ hit: 3, r: 4 }, 'Fast beating.']],
    make(root) {
      add(root, new T.CylinderGeometry(.75, .62, .8, 40, 1, true), M.paint(0xc0392b), [0, .65, 0]); for (const y of [.27, 1.05]) add(root, new T.TorusGeometry(y > 1 ? .76 : .63, .04, 10, 48), M.metal(), [0, y, 0], [Math.PI / 2, 0, 0]);
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; add(root, K.cyl(.012, .012, .82, 6), M.matte(0xf0dcae), [Math.cos(a) * .7, .66, Math.sin(a) * .7], [Math.sin(a) * .16, 0, -Math.cos(a) * .16]); }
      for (const a of [0, 2.1, 4.2]) add(root, K.cyl(.04, .05, .5, 8), M.metal(), [Math.cos(a) * .5, .12, Math.sin(a) * .5]);
      const skin = add(root, new T.CylinderGeometry(.74, .74, .03, 48), M.matte(0xf3e2bd), [0, 1.06, 0]), rnd = K.rng(11);
      const rice = Array.from({ length: 70 }, () => { const m = add(root, K.rbox(.05, .025, .025, .01), M.matte(0xfdfaf0)); const a = rnd() * TAU, d = Math.sqrt(rnd()) * .65; m.u = [Math.cos(a) * d, Math.sin(a) * d, .5 + rnd() * .5, a]; return m; });
      const man = C.person(root), sticks = [0, 1].map(() => C.rod(root, M.wood(), .025)), rings = C.rings(root, 4);
      let k = 0, n = 0;
      return { dur: () => 6,
        draw(t, P) {
          const ph = t * P.r, u = ph % 1; n = Math.floor(ph) + (t > 0 ? 1 : 0); k = t > 0 ? Math.exp(-u * 4) * P.hit / 5 : 0;
          skin.position.y = 1.06 - .035 * k * Math.cos(u * 40);
          rice.forEach(m => { const [x, z, w, a] = m.u, hop = t > 0 && u < .6 ? Math.sin(u / .6 * Math.PI) * P.hit * .09 * w : 0; m.position.set(x, 1.09 + hop, z); m.rotation.set(hop * 6, a, hop * 4); });
          const hands = [0, 1].map(i => { const side = i ? -1 : 1, mine = t > 0 && Math.floor(ph) % 2 === i, lift = mine ? Math.min(1, u * 2.5) : 1; return [-.98, 1.3 + .22 * lift, side * .26]; });
          C.work(man, { hands, face: 0 });
          hands.forEach((h, i) => { const mine = t > 0 && Math.floor(ph) % 2 === i, lift = mine ? Math.min(1, u * 2.5) : 1; sticks[i].join(h[0], h[1], -.38, 1.1 + .4 * lift, h[2] * .7); });
          rings(0, 1.7, 0, u, 1.4, k);
        },
        read: (t, P, done) => [{ a: F(P.hit * 3, 0) + ' cm', n: F(n, 0), l: P.hit > 3 ? 'Loud' : P.hit > 1 ? 'Medium' : 'Soft', s: k > .05 ? 'vibrating' : 'still' }, done ? 'rest' : 'motion', k > .05 ? 'Skin vibrating' : 'Skin nearly still', 'The beat makes the skin move up and down; it pushes air and throws the rice.'],
        labels: [C.label(() => 'Stretched skin', () => [.5, 1.1, .5], 'amber', 2, -30)] };
    }
  });

  C.activity({
    nav: 'String', title: 'A plucked string', env: 'studio', cam: { w: 6, h: 3, target: [0, 1.4, 0], dir: [0, .2, 1] },
    explain: 'A plucked string vibrates and makes a note. A shorter or tighter string vibrates faster and sounds higher.',
    params: [range('l', 'Vibrating length', 30, 65, 5, 65, 'cm'), range('T', 'Tension', 40, 160, 20, 60, 'N'), C.playButton],
    reads: { f: 'Frequency', p: 'Pitch', l: 'Length', T: 'Tension' },
    steps: ['Halve the length of the string. What happens to the frequency?', 'Tighten the string.', 'Press Play this sound to compare.'],
    remember: ['Shorter string: higher frequency.', 'Tighter string: higher frequency.', 'Higher frequency is heard as higher pitch.'],
    note: 'String movement is slowed and enlarged. Frequency is for one typical steel string.',
    auto: [[{ l: 65, T: 60 }, 'Long, loose string: low note.'], [{ l: 30, T: 60 }, 'Short string: higher note.'], [{ l: 65, T: 160 }, 'Tighter: higher note.']],
    make(root) {
      add(root, K.rbox(4.4, .16, .7, .05), C.surface('wood', [4, 1]), [0, .95, 0]); add(root, K.rbox(1.3, .42, .55, .2), C.surface('wood', [2, 1]), [-1.2, .65, 0]); add(root, new T.CircleGeometry(.14, 32), M.dark(), [-1.2, 1.035, 0], [-Math.PI / 2, 0, 0]);
      for (const x of [-2.1, 2.1]) add(root, K.box(.14, .9, .6), M.wood(), [x, .45, 0]);
      const nut = add(root, K.box(.07, .32, .5), M.metal(), [-2, 1.18, 0]), bridge = add(root, K.box(.07, .32, .5), M.metal(), [0, 1.18, 0]); add(root, K.cyl(.07, .07, .3, 16), M.metal(), [2.05, 1.18, 0], [Math.PI / 2, 0, 0]);
      const N = 40, seg = Array.from({ length: N }, () => C.rod(root, M.metal(0xf5d98b, .25), .012)), ghost = add(root, K.cyl(.007, .007, 1, 8), M.metal(0xf5d98b, .25)), man = C.person(root, 'friend'), scope = C.scope('String vibration');
      const f = P => 1.95 * Math.sqrt(P.T / .0006) * 100 / (2 * P.l) * .4; let P0;
      return { chart: scope, dur: () => 6,
        draw(t, P) {
          P0 = P; const L = P.l / 65 * 4, x0 = -2, x1 = x0 + L; bridge.position.x = x1; const pluck = t < .5 ? 0 : Math.exp(-(t - .5) * .35), w = TAU * f(P) / 90, y = 1.35, s = Math.cos((t - .5) * w);
          seg.forEach((r, i) => { const a = i / N, b = (i + 1) / N, yy = u => y + .16 * pluck * Math.sin(Math.PI * u) * s; r.join(x0 + L * a, yy(a), x0 + L * b, yy(b)); });
          ghost.visible = x1 < 2; ghost.scale.y = 2.05 - x1; ghost.position.set((x1 + 2.05) / 2, y, 0); ghost.rotation.z = Math.PI / 2;
          C.work(man, { at: [x0 + L * .5, y + (t < .5 ? .16 * t * 2 : .06), t < .5 ? -.02 : -.2], face: -Math.PI / 2, spread: .06 });
          scope.draw([[u => (u < .5 ? 0 : Math.exp(-(u - .5) * .35)) * Math.cos((u - .5) * w), '#f5d98b', 'middle of string']], 6, 'time (slowed)');
        },
        read: (t, P) => [{ f: F(f(P), 0) + ' Hz', p: f(P) > 450 ? 'High' : f(P) > 260 ? 'Middle' : 'Low', l: P.l + ' cm', T: P.T + ' N' }, 'info', 'Note of ' + F(f(P), 0) + ' Hz', 'Only the part between the two bridges vibrates.'],
        labels: [C.label(() => P0 ? 'Vibrating part ' + P0.l + ' cm' : '', () => [-2 + (P0 ? P0.l / 65 * 2 : 2), 1.0, .5], 'cyan', 3, -30)] };
    }
  });
  const t2 = LAB.tabs[LAB.tabs.length - 1], b2 = t2.build; t2.build = () => { const s = b2(); s.action = k => { if (k === 'play_tone') C.tone(1.95 * Math.sqrt(s.P.T / .0006) * 100 / (2 * s.P.l) * .4, .2, 1.5); }; return s; };

  C.missions(fork, [
    ['Make the fork vibrate 512 times each second.', P => P.f === 512, { f: 512 }],
    ['Show the vibration with water, using the hardest strike.', P => P.w === 1 && P.hit === 5, { w: 1, hit: 5 }],
    ['One vibration should take 3.91 ms (to two decimals).', P => P.f === 256, { f: 256 }],
    ['Make the softest possible sound at 384 Hz.', P => P.f === 384 && P.hit === 1, { f: 384, hit: 1 }],
    ['Choose a fork that vibrates 640 times in 2 seconds.', P => P.f === 320, { f: 320 }]
  ], { defs: { f: 448, hit: 3, w: 0 } });
})();
