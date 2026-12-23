/* Unit 5: Reflection of sound in use — echo, reverberation, echolocation */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, TAU } = C;
  const echo = {
    nav: 'Echo', title: 'Echo from a cliff', env: 'canyon', cam: { w: 11.5, h: 4.6, target: [0, 1.7, 0], dir: [0, .22, 1] },
    explain: 'A clap travels to the cliff and bounces back. Sound goes the distance twice, so 2d = v × t.',
    params: [range('d', 'Distance to the cliff', 5, 170, 5, 85, 'm')],
    reads: { t: 'Echo returns after', d: 'Distance', p: 'Path of sound', h: 'You hear' },
    steps: ['Start with 85 m.', 'Move close: 10 m.', 'Find the smallest distance that gives a separate echo.'],
    remember: ['Echo: reflected sound heard separately.', 'The gap must be at least 0.1 s, so the wall must be at least 17 m away (v = 340 m/s).', 'd = v × t ÷ 2'],
    note: 'Distances are not drawn to scale; time is slowed for near walls.',
    auto: [[{ d: 85 }, '0.5 s later, the echo returns.'], [{ d: 170 }, '1 s for a 170 m cliff.'], [{ d: 10 }, 'Too close: the echo merges with the clap.']],
    make(root) {
      const cliff = C.group(root), rm = C.surface('soil', [2, 3]); const geo = new T.BoxGeometry(2.8, 4.2, 4, 12, 16, 12), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (x < -1.39) p.setX(i, x + (Math.sin(y * 7 + z * 3) + Math.sin(z * 9 - y * 4)) * .09); } const face = geo.toNonIndexed(); face.computeVertexNormals(); add(cliff, face, rm, [1.4, 2.1, 0]); add(cliff, K.box(3, .16, 4.1), C.surface('grass'), [1.45, 4.25, 0]);
      const man = C.person(root, 'friend'), go = C.rings(root, 3), back = C.rings(root, 3, 0xffc857), ball = add(root, new T.SphereGeometry(.14, 16, 12), M.glow(0x7fe8ff, 2)); let P0;
      const T_ = P => 2 * P.d / 340, shown = P => Math.max(1.6, T_(P) * 3);
      return { dur: P => shown(P) + 1,
        draw(t, P) { P0 = P; const wall = -2.6 + P.d / 170 * 7; cliff.position.x = wall; const u = Math.min(1, t / shown(P)), out = u < .5, x = out ? -3.9 + (wall + 3.9) * u * 2 : wall - (wall + 3.9) * (u - .5) * 2;
          const gap = t < .35 ? .02 + .5 * (1 - t / .35) : .02; C.work(man, { hands: [[-4.05, 1.4, gap / 2 + .02], [-4.05, 1.4, -gap / 2 - .02]], face: 0 });
          ball.visible = t > 0 && u < 1; ball.position.set(x, 1.6, 0); go(x, 1.6, 0, t * 2, .6, t > 0 && u < .5 ? 1 : 0); back(x, 1.6, 0, t * 2, .6, u >= .5 && u < 1 ? 1 : 0); },
        read: (t, P, done) => { const tt = T_(P), sep = tt >= .1 - 1e-9; return [{ t: F(tt, 2) + ' s', d: P.d + ' m', p: 2 * P.d + ' m', h: sep ? 'a separate echo' : 'no separate echo' }, done ? (sep ? 'rest' : 'motion') : 'info', done ? (sep ? 'Echo heard after ' + F(tt, 2) + ' s' : 'Echo merges with the clap') : 'Sound on the way', `2 × ${P.d} ÷ 340 = ${F(tt, 2)} s`]; },
        labels: [C.label(() => P0 ? P0.d + ' m' : '', () => [(-3.9 + (-2.6 + (P0 ? P0.d : 0) / 170 * 7)) / 2, .35, .8], 'amber', 3, 0), C.label(() => 'Cliff', () => [cliff.position.x + 1.4, 4.6], undefined, 1)] };
    }
  };
  C.activity(echo);

  const WALL = [['Bare walls', .03, 0xc9bfae], ['Curtains', .25, 0x8a2f4a], ['Sound panels', .6, 0x35506e]];
  C.activity({
    nav: 'Reverberation', title: 'A ringing hall', env: 'studio', cam: { w: 10, h: 4.8, target: [0, 1.6, 0], dir: [.1, .45, 1] },
    explain: 'In a hall, sound reflects again and again and lingers. This is reverberation. Soft materials absorb sound and cut it short.',
    params: [choice('m', 'Wall surface', WALL.map((w, i) => [i, w[0]])), range('V', 'Size of hall', 200, 1000, 200, 600, 'm³')],
    reads: { r: 'Reverberation time', a: 'Absorbed at each bounce', n: 'Bounces so far', v: 'Hall size' },
    steps: ['Clap in the bare hall.', 'Add curtains, then panels.', 'Make the hall bigger.'],
    remember: ['Reverberation: sound persisting through repeated reflection.', 'Bigger halls with hard walls ring longer.', 'Curtains, carpets and panels absorb sound.'],
    note: 'Time uses a simplified estimate (0.16 × volume ÷ absorbing area).',
    auto: [[{ m: 0, V: 600 }, 'Bare walls: long ringing.'], [{ m: 1, V: 600 }, 'Curtains: shorter.'], [{ m: 2, V: 600 }, 'Panels: clear speech.']],
    make(root) {
      add(root, K.box(7, .06, 3.6), C.surface('wood', [5, 2]), [0, .03, 0]);
      const skin = new T.MeshStandardMaterial({ roughness: .95 }), walls = [add(root, K.box(7, 3, .14), skin, [0, 1.5, -1.8]), add(root, K.box(.14, 3, 3.6), skin, [-3.5, 1.5, 0]), add(root, K.box(.14, 3, 3.6), skin, [3.5, 1.5, 0])];
      const folds = Array.from({ length: 22 }, (_, i) => add(root, K.cyl(.11, .11, 2.6, 10), M.cloth(0x9c3552), [-3.2 + i * .305, 1.5, -1.68])), tiles = []; for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) tiles.push(add(root, new T.ConeGeometry(.42, .2, 4), M.matte((i + j) % 2 ? 0x2b3d58 : 0x46668c), [-3 + i * .86, .6 + j * .85, -1.65], [Math.PI / 2, 0, 0]));
      const man = C.person(root), N = 36, balls = Array.from({ length: N }, () => add(root, new T.SphereGeometry(.07, 10, 8), new T.MeshBasicMaterial({ color: 0x7fe8ff, transparent: true }))), scope = C.scope('Sound level after the clap');
      const rt = P => { const side = Math.cbrt(P.V), S = 6 * side * side; return .16 * P.V / (S * WALL[P.m][1] + 20); }; let n = 0;
      return { chart: scope, dur: P => Math.min(7, rt(P) * 2 + 1),
        draw(t, P) { const R = rt(P), real = t / 2, level = t > 0 ? Math.pow(10, -3 * real / R) : 0, s = .75 + P.V / 1000 * .25; skin.color.setHex(WALL[P.m][2]); folds.forEach(f => { f.visible = P.m === 1; }); tiles.forEach(f => { f.visible = P.m === 2; }); root.children.length; walls.forEach(w => { w.scale.y = s; w.position.y = 1.5 * s; });
          n = Math.floor(real * 340 / Math.cbrt(P.V));
          const gap = t < .3 ? .4 * (1 - t / .3) : 0; C.work(man, { hands: [[.33, 1.42, gap / 2 + .03], [.33, 1.42, -gap / 2 - .03]], face: 0 });
          const fold = (v, lo, hi) => { const w = hi - lo, q = (((v - lo) % (2 * w)) + 2 * w) % (2 * w); return lo + (q > w ? 2 * w - q : q); };
          balls.forEach((b, i) => { const a = i / N * TAU, e = (i % 5 - 2) * .25, d = t * 2.6; b.visible = level > .01; b.material.opacity = Math.pow(level, .35); b.scale.setScalar(.4 + Math.pow(level, .25)); b.position.set(fold(.3 + Math.cos(a) * d, -3.35, 3.35), fold(1.4 + e * d, .15, 2.8 * s), fold(Math.sin(a) * d, -1.55, 1.6)); });
          scope.draw([[u => u <= real ? Math.pow(10, -1.2 * u / R) : 0, '#3ee0c4', 'level']], Math.max(1, rt({ m: 0, V: P.V })), 'seconds'); },
        read: (t, P, done) => [{ r: F(rt(P), 1) + ' s', a: F(WALL[P.m][1] * 100, 0) + ' %', n: F(n, 0), v: P.V + ' m³' }, done ? 'rest' : 'info', rt(P) > 2 ? 'Echoing and muddy' : rt(P) > 1 ? 'Good for music' : 'Clear for speech', WALL[P.m][0] + ': the sound dies in about ' + F(rt(P), 1) + ' s.'],
        labels: [C.label(() => 'Clap', () => [.3, 2.1], 'amber', 2)] };
    }
  });

  C.activity({
    nav: 'SONAR', title: 'Echolocation at sea', env: 'sea', cam: { w: 10.5, h: 6, target: [0, 2.15, 0], dir: [0, .2, 1] },
    explain: 'A ship sends a pulse of ultrasound down and times the echo from the sea bed. Bats find insects in the same way, in air.',
    params: [range('d', 'Depth of the sea', 150, 3000, 150, 750, 'm')],
    reads: { t: 'Echo time', d: 'Depth', c: 'Calculation', s: 'Pulse' },
    steps: ['Measure the echo time.', 'Work out the depth from it.', 'Why must the time be halved?'],
    remember: ['depth = speed × time ÷ 2', 'SONAR uses ultrasound (above 20 000 Hz).', 'Bats and dolphins use echolocation.'],
    note: 'Sound speed in sea water 1500 m/s. Depths and sizes are not to scale.',
    auto: [[{ d: 750 }, '1 s echo: 750 m.'], [{ d: 1500 }, '2 s echo.'], [{ d: 300 }, 'Shallow water: quick echo.']],
    make(root) {
      const S = 4, rnd = K.rng(91), basic = o => new T.MeshBasicMaterial(o);
      /* deep water: light at the surface, navy far below */
      const grad = K.canvasTex(8, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); [[0, '#4cc3e4'], [.08, '#219aca'], [.19, '#116c9c'], [.3, '#09466c'], [.45, '#052740'], [1, '#020f1d']].forEach(q => gr.addColorStop(q[0], q[1])); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
      add(root, new T.PlaneGeometry(70, 11), basic({ map: grad, toneMapped: false }), [0, S - 5.5, -2.2]);
      /* open sea up to the horizon */
      const sg = new T.PlaneGeometry(130, 62, 200, 120).rotateX(-Math.PI / 2), sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), z = sp.getZ(i), edge = Math.min(1, (31 - z) / 3); sp.setY(i, (Math.sin(x * 1.7 + z * .9) * .05 + Math.sin(z * 2.6 - x * .6) * .035) * edge); } sg.computeVertexNormals();
      add(root, sg, new T.MeshStandardMaterial({ color: 0x1d7fae, roughness: .22, metalness: .25 }), [0, S, -33.2]);
      add(root, new T.PlaneGeometry(70, 3.1).rotateX(-Math.PI / 2), basic({ color: 0x8fe0ff, transparent: true, opacity: .16, depthWrite: false }), [0, S, -.65]);
      const foam = add(root, K.box(70, .035, .035), basic({ color: 0xdff6ff }), [0, S, .9]);
      const rays = Array.from({ length: 7 }, (_, i) => add(root, new T.PlaneGeometry(.25 + rnd() * .5, 3.4), basic({ color: 0x9fe4ff, transparent: true, opacity: .06, blending: T.AdditiveBlending, depthWrite: false }), [-7 + i * 2.3, S - 1.65, -1.9], [0, 0, .22]));
      /* sea bed: a thick slab whose top moves with the depth */
      const bed = C.group(root), hill = (x, z) => Math.sin(x * 1.1) * .1 + Math.sin(x * 2.9 + z * 2) * .05 + Math.sin(x * .37 + 2) * .12, bg = new T.BoxGeometry(40, 5, 3.2, 320, 1, 16), p = bg.attributes.position;
      for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, p.getY(i) + hill(p.getX(i), p.getZ(i))); bg.computeVertexNormals(); add(bed, bg, C.surface('soil', [16, 2]), [0, -2.5, -.6]);
      const rock = C.surface('concrete');
      for (let i = 0; i < 34; i++) { const x = -9 + rnd() * 18, z = -1.6 + rnd() * 2.2, r = .05 + rnd() * rnd() * .3, m = add(bed, new T.IcosahedronGeometry(r, 0), rock, [x, hill(x, z + .6) + r * .4, z], [rnd() * 3, rnd() * 3, 0]); m.scale.y = .65; }
      const weeds = [];
      for (let i = 0; i < 26; i++) { const x = -8.5 + rnd() * 17, z = -1.7 + rnd() * 1.6; if (Math.abs(x) < .9) continue; const g = C.group(bed), h = .25 + rnd() * .55; g.position.set(x, hill(x, z + .6), z); const curve = new T.CatmullRomCurve3([new T.Vector3(0, 0, 0), new T.Vector3(.08, h * .35, 0), new T.Vector3(-.07, h * .7, 0), new T.Vector3(.05, h, 0)]); add(g, new T.TubeGeometry(curve, 12, .025, 6), M.satin([0x2f8f4e, 0x57a63a, 0x1f7a68][i % 3])); weeds.push(g); }
      for (const [x, col] of [[-3.3, 0xe0567a], [-2.7, 0xf08a3c], [3.9, 0xa463d6], [-6, 0xf0b43c], [6.4, 0xe0567a]]) { const g = C.group(bed); g.position.set(x, hill(x, -.2), -.8); for (let i = 0; i < 9; i++) { const a = (i - 4) * .22, h = .22 + rnd() * .25, m = add(g, K.cyl(.02, .04, h, 6), M.satin(col), [Math.sin(a) * h / 2, Math.cos(a) * h / 2, (rnd() - .5) * .2], [0, 0, -a]); add(g, new T.SphereGeometry(.035, 8, 6), M.satin(col), [Math.sin(a) * h, Math.cos(a) * h, m.position.z]); } }
      const wreck = C.group(bed); wreck.position.set(2.5, hill(2.5, -.4) + .1, -1); wreck.rotation.z = -.22; add(wreck, K.rbox(1.3, .3, .5, .1), C.surface('wood', [2, 1])); for (let i = 0; i < 5; i++) add(wreck, K.box(.05, .28, .52), M.wood(), [-.5 + i * .25, .24, 0]); add(wreck, K.cyl(.03, .04, .8, 8), M.wood(), [.1, .5, 0], [0, 0, .35]);
      /* fish */
      const fish = Array.from({ length: 9 }, (_, i) => { const g = C.group(root), col = M.paint([0xf59f3a, 0xc9d6e3, 0xf2d04a][i % 3]); add(g, new T.SphereGeometry(.13, 20, 14).scale(1.7, .85, .5), col); const tail = C.group(g); tail.position.x = -.2; add(tail, new T.ConeGeometry(.11, .17, 4).scale(1, 1, .2), col, [-.08, 0, 0], [0, 0, -Math.PI / 2]); add(g, new T.ConeGeometry(.06, .12, 4).scale(1, 1, .2), col, [-.02, .13, 0], [0, 0, .5]); for (const z of [-.062, .062]) add(g, new T.SphereGeometry(.022, 8, 6), M.dark(), [.13, .025, z]); g.tail = tail; g.scale.setScalar(.7 + rnd() * .45); return g; });
      /* ship */
      const ship = C.group(root), hull = (pts, depth, mat) => { const sh = new T.Shape(); pts.forEach((q, i) => i ? sh.lineTo(q[0], q[1]) : sh.moveTo(q[0], q[1])); const g = new T.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelSize: .05, bevelThickness: .07, bevelSegments: 3 }); g.translate(0, 0, -depth / 2); add(ship, g, mat); };
      hull([[-1.25, .06], [1.2, .06], [.95, -.28], [-1.05, -.28]], .62, M.paint(0xa8322a)); hull([[-1.35, .42], [1.6, .46], [1.2, .08], [-1.25, .08]], .7, M.paint(0x1f3a5c)); add(ship, K.box(2.7, .05, .74), M.paint(0xf4f1ea), [.08, .48, 0]);
      add(ship, K.rbox(.95, .42, .56, .06), M.paint(0xf4f1ea), [-.55, .72, 0]); add(ship, K.rbox(.6, .3, .46, .05), M.paint(0xf4f1ea), [-.55, 1.07, 0]); for (let i = 0; i < 4; i++) add(ship, K.box(.13, .13, .02), M.glass(0x2b6ea8, .9), [-.88 + i * .22, .76, .29]); add(ship, K.box(.48, .12, .02), M.glass(0x2b6ea8, .9), [-.55, 1.09, .24]);
      add(ship, K.cyl(.09, .11, .34, 16), M.paint(0xf26a1b), [-.8, 1.38, 0]); add(ship, K.cyl(.02, .025, 1, 8), M.metal(), [-.3, 1.7, 0]); add(ship, new T.SphereGeometry(.07, 12, 8), M.glow(0xff5a4a, 1.4), [-.3, 2.2, 0]); add(ship, new T.TorusGeometry(.14, .012, 6, 24), M.metal(), [-.3, 1.75, 0], [Math.PI / 2, 0, 0]);
      for (let i = 0; i < 9; i++) add(ship, K.cyl(.012, .012, .2, 6), M.metal(), [.05 + i * .17, .6, .34]); add(ship, K.box(1.4, .022, .022), M.metal(), [.73, .7, .34]);
      add(ship, K.cyl(.11, .08, .09, 20), M.metal(0x9aa3ad, .3), [.2, -.36, .1]);
      const man = C.person(ship, 'student'); man.g.scale.setScalar(.55);
      /* sound: arcs that widen as they travel, orange on the way back */
      const beam = color => { const list = Array.from({ length: 4 }, () => add(root, new T.TorusGeometry(1, .04, 8, 48, 1.15), basic({ color, transparent: true, depthWrite: false }))); return (y, dir, gone, on) => list.forEach((m, i) => { const dist = gone - i * .16; m.visible = on && dist > 0; const r = .12 + dist * .42; m.position.set(.2, y + dir * (dist - i * 0) - dir * r, .45); m.rotation.z = (dir < 0 ? -Math.PI / 2 : Math.PI / 2) - .575; m.scale.setScalar(r); m.material.opacity = 1 - i * .18; }); };
      const down = beam(0x7fe8ff), up = beam(0xffc857), hit = add(root, new T.TorusGeometry(1, .025, 6, 60), basic({ color: 0xffe3a0, transparent: true, depthWrite: false }), [.2, 0, .1], [Math.PI / 2, 0, 0]);
      const dim = C.rod(root, basic({ color: 0xffffff }), .012), ends = [0, 1].map(() => add(root, K.box(.3, .025, .025), basic({ color: 0xffffff })));
      let P0, by = 2; const Te = P => 2 * P.d / 1500, top = S - .42;
      return { dur: P => Te(P) * 1.5 + 1,
        draw(t, P) { P0 = P; by = 2.45 - Math.sqrt(P.d / 3000) * 2.9; bed.position.y = by;
          const bob = Math.sin(t * 2) * .025; ship.position.set(0, S + bob, 0); ship.rotation.z = Math.sin(t * 1.6) * .012; man.put(.62, .505, .1, { face: 0 });
          const u = Math.min(1, t / (Te(P) * 1.5)), H = top - by - hill(.2, .7); down(top, -1, u * 2 * H, t > 0 && u < .5); up(by + hill(.2, .7), 1, (u - .5) * 2 * H, u >= .5 && u < 1);
          const k = (u - .46) / .2; hit.visible = k > 0 && k < 1; hit.position.y = by + hill(.2, .7) + .04; hit.scale.setScalar(.1 + Math.max(0, k) * .9); hit.material.opacity = 1 - Math.max(0, Math.min(1, k));
          dim.join(2, by, 2, S, .7); ends[0].position.set(2, by, .7); ends[1].position.set(2, S, .7);
          fish.forEach((f, i) => { const way = i % 3 === 2 ? -1 : 1, x = ((((t * (.25 + (i % 4) * .07) + i * 1.9) % 16) + 16) % 16 - 8) * way, hi = S - .5, lo = Math.min(hi - .1, by + .55); f.position.set(x, lo + (hi - lo) * ((i * 37 % 10) / 10) + Math.sin(t * 1.3 + i) * .05, -1.3 + (i % 4) * .2); f.rotation.y = way > 0 ? 0 : Math.PI; f.tail.rotation.y = Math.sin(t * 9 + i) * .45; });
          weeds.forEach((w, i) => { w.rotation.z = Math.sin(t * 1.4 + i) * .12; }); rays.forEach((r, i) => { r.material.opacity = .05 + Math.sin(t * .8 + i * 2) * .025; }); foam.position.y = S + bob * .3; },
        read: (t, P, done) => [{ t: F(Te(P), 2) + ' s', d: P.d + ' m', c: `1500 × ${F(Te(P), 2)} ÷ 2`, s: done ? 'received' : t > Te(P) * .75 ? 'returning' : t > 0 ? 'going down' : 'ready' }, done ? 'rest' : 'info', done ? 'Depth = ' + P.d + ' m' : 'Pulse travelling', 'The pulse goes down and comes back: twice the depth.'],
        labels: [C.label(() => P0 ? P0.d + ' m deep' : '', () => [2.9, (by + S) / 2, .7], 'amber', 3, 0), C.label(() => 'Ship with SONAR', () => [-.3, S + 2.5], 'cyan', 2), C.label(() => 'Sea bed', () => [-2.2, by - .35, 1], undefined, 1, 0)] };
    }
  });

  C.missions(echo, [
    ['Hear the echo exactly 1 s after the clap.', P => P.d === 170, { d: 170 }],
    ['Stand so that the echo takes 0.2 s or a little more (nearest 5 m).', P => P.d === 35, { d: 35 }],
    ['Make the sound travel 100 m in all.', P => P.d === 50, { d: 50 }],
    ['Closest 5 m step that still gives a separate echo.', P => P.d === 20, { d: 20 }],
    ['Echo after 0.5 s.', P => P.d === 85, { d: 85 }]
  ], { defs: { d: 10 } });
})();
