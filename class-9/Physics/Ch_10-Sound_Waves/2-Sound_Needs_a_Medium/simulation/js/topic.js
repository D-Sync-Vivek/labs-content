/* Unit 2: Sound needs a medium */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, TAU } = C;

  const jar = {
    nav: 'Bell jar', title: 'The bell in a vacuum', env: 'lab', cam: { w: 6.4, h: 3.6, target: [0, 1.7, 0], dir: [.12, .25, 1] },
    explain: 'An electric bell rings inside a glass jar while a pump removes the air. You still see the hammer move, but the sound fades.',
    params: [range('p', 'Air left in the jar', 0, 100, 10, 100, '%')],
    reads: { l: 'Sound heard outside', a: 'Air left', h: 'Hammer', m: 'Medium' },
    steps: ['Start with 100 % air.', 'Pump out the air step by step.', 'At 0 %, the hammer still strikes. Why is it silent?'],
    remember: ['Sound needs a material medium.', 'Sound cannot travel through a vacuum.', 'Light can: you still see the bell.'],
    note: 'A real pump cannot remove every bit of air; 0 % is the ideal case. Particles are far enlarged.',
    auto: [[{ p: 100 }, 'Full of air: a clear ring.'], [{ p: 30 }, 'Little air: very faint.'], [{ p: 0 }, 'Vacuum: no sound.']],
    make(root) {
      C.table(root, 0, .9, 2.6, 1.3); add(root, K.cyl(.85, .9, .14, 48), M.metal(0x6b7380, .4), [0, .97, 0]);
      const glass = new T.MeshStandardMaterial({ color: 0xd8f0ff, transparent: true, opacity: .16, roughness: .03, metalness: .3, depthWrite: false });
      add(root, new T.CylinderGeometry(.72, .72, 1.2, 48, 1, true), glass, [0, 1.64, 0]); add(root, new T.SphereGeometry(.72, 48, 20, 0, TAU, 0, Math.PI / 2), glass, [0, 2.24, 0]);
      for (const y of [1.06, 2.24]) add(root, new T.TorusGeometry(.72, .015, 8, 64), M.metal(0xeaf6ff, .1), [0, y, 0], [Math.PI / 2, 0, 0]);
      add(root, new T.SphereGeometry(.24, 32, 16, 0, TAU, 0, Math.PI / 2), M.metal(0xd8a840, .25), [-.1, 1.75, 0]); add(root, K.cyl(.02, .02, .7, 8), M.metal(), [-.1, 1.4, 0]); add(root, K.rbox(.3, .2, .2, .04), M.paint(0x2b303a), [.2, 1.14, 0]);
      const ham = C.group(root); ham.position.set(.22, 1.22, 0); add(ham, K.cyl(.014, .014, .55, 8), M.metal(), [0, .27, 0]); add(ham, new T.SphereGeometry(.065, 16, 12), M.metal(0x333a44, .4), [0, .56, 0]);
      add(root, K.rbox(.7, .5, .6, .08), M.paint(0x2f7df0), [1.95, .25, 0]); add(root, K.tube([[.6, .9, .3], [1.2, .55, .35], [1.9, .5, .15]], .045, 30, 10), M.rubber());
      const gas = C.air(root, { x0: -.58, x1: .58, y0: 1.1, y1: 2.45, z0: -.4, z1: .4, nx: 10, ny: 10, nz: 4, r: .022 }), man = C.person(root, 'student'), rings = C.rings(root, 5), ch = C.bars('Loudness heard');
      let l = 1;
      return { chart: ch, dur: () => 5,
        draw(t, P) {
          l = P.p / 100; const hit = t > 0 ? Math.abs(Math.sin(t * 14)) : 0; ham.rotation.z = .12 + hit * .22;
          gas.set(x => Math.sin(t * 9 - x * 9) * .03 * (t > 0 ? 1 : 0), x => Math.cos(t * 9 - x * 9) * (t > 0 ? 1 : 0)); gas.count = Math.round(400 * l);
          rings(-.1, 1.8, .75, t * .9, 2.2, t > 0 ? l : 0);
          if (l > .02 && t > 0) C.work(man, { hands: [[-1.93, 1.66, .16], [-1.93, 1.66, -.02]], face: 0 }); else C.stand(man, -2.25, 0, 0);
          ch.draw([['Bell hammer', 100, '#ffc857'], ['Heard outside', 100 * l, '#3ee0c4']], 100, '%');
        },
        read: (t, P, done) => [{ l: P.p >= 70 ? 'Clear' : P.p >= 30 ? 'Faint' : P.p > 0 ? 'Very faint' : 'Silence', a: P.p + ' %', h: 'striking', m: P.p ? 'air' : 'vacuum' }, P.p ? 'info' : 'motion', P.p ? 'Sound reaches outside' : 'No medium, no sound', P.p ? 'Fewer air particles pass on a weaker vibration.' : 'There are no particles to carry the vibration.'],
        labels: [C.label(() => 'Vacuum pump', () => [1.95, .75], 'amber', 1), C.label(() => 'Listener', () => [-2.2, 2.15], 'cyan', 2)] };
    }
  };
  C.activity(jar);

  const MED = [['Air', 340, 0xbcd8f0], ['Water', 1500, 0x2f9fe0], ['Steel', 5000, 0x9aa6b4]];
  C.activity({
    nav: 'Race', title: 'Air, water and steel', env: 'lab', cam: { w: 10.5, h: 4.6, target: [0, 1.6, 0], dir: [0, .3, 1] },
    explain: 'One knock starts a pulse in three materials of equal length. Which pulse arrives first?',
    params: [range('d', 'Length of each path', 100, 1500, 100, 1000, 'm')],
    reads: { a: 'Time in air', w: 'Time in water', s: 'Time in steel', c: 'Real time shown' },
    steps: ['Predict the winner.', 'Change the length of the path.', 'Why do particles that are closer pass sound faster?'],
    remember: ['Sound is usually fastest in solids and slowest in gases.', 'Air about 340 m/s, water about 1500 m/s, steel about 5000 m/s.', 'time = distance ÷ speed'],
    note: 'Speeds are rounded values near room temperature. The animation is slowed down.',
    auto: [[{ d: 1000 }, '1 km: steel 0.2 s, air nearly 3 s.'], [{ d: 340 }, 'Shorter path.'], [{ d: 1500 }, '1.5 km: water takes exactly 1 s.']],
    make(root) {
      const rows = MED.map(([name, v, col], i) => { const y = 2.55 - i * .95; add(root, K.box(8.2, .06, .5), M.wood(), [0, y - .32, 0]);
        add(root, K.rbox(8, .5, .46, .08), new T.MeshStandardMaterial({ color: col, transparent: true, opacity: i === 2 ? .35 : .2, roughness: .1, depthWrite: false }), [0, y, 0]);
        const gas = C.air(root, { x0: -3.9, x1: 3.9, y0: y - .2, y1: y + .2, z0: -.14, z1: .14, nx: [46, 70, 100][i], ny: [3, 4, 5][i], nz: 2, r: .026 });
        const mark = add(root, K.box(.05, .6, .52), M.glow(0xffc857, 1.6), [0, y, 0]); return { y, v, gas, mark, name }; });
      for (const x of [-4.15, 4.15]) add(root, K.box(.12, 3, .5), M.metal(), [x, 1.5, -.1]);
      let tau = 0, P0;
      return { dur: P => P.d / 340 * 1.6 + .4,
        draw(t, P) { P0 = P; tau = t / 1.6; rows.forEach(r => { const u = Math.min(1, tau * r.v / P.d), xp = -3.9 + 7.8 * u, on = t > 0 && u < 1; r.mark.position.x = xp; r.gas.set(x => on ? .12 * Math.exp(-(((x - xp) / .35) ** 2)) * Math.sign(xp - x + .001) : 0, x => on ? Math.exp(-(((x - xp) / .3) ** 2)) : 0); }); },
        read: (t, P, done) => [{ a: F(P.d / 340, 2) + ' s', w: F(P.d / 1500, 2) + ' s', s: F(P.d / 5000, 2) + ' s', c: F(Math.min(tau, P.d / 340), 2) + ' s' }, done ? 'rest' : 'info', done ? 'Steel first, air last' : tau * 5000 >= P.d ? 'Steel has arrived' : 'Pulses travelling', `Air: ${P.d} ÷ 340 = ${F(P.d / 340, 2)} s`],
        labels: MED.map(([n, v], i) => C.label(() => n + ' · ' + v + ' m/s', () => [-3, 2.95 - i * .95, .3], i === 2 ? 'amber' : 'cyan', 3, 0)) };
    }
  });

  C.activity({
    nav: 'String phone', title: 'The cup-and-string telephone', env: 'park', cam: { w: 9, h: 3.4, target: [0, 1.3, 0], dir: [0, .22, 1] },
    explain: 'One child speaks into a cup. The vibration travels along the string to the other cup, but only when the string is tight.',
    params: [choice('s', 'String is', [[1, 'Tight'], [0, 'Loose'], [2, 'Pinched']]), range('d', 'Distance apart', 3, 6, 1, 5, 'm')],
    reads: { h: 'Friend hears', m: 'Medium', d: 'Distance', s: 'String' },
    steps: ['Try the tight string.', 'Let it hang loose.', 'Pinch it in the middle. Why does the sound stop?'],
    remember: ['A solid string can carry sound.', 'The medium must be able to pass the vibration on.', 'A loose or pinched string loses the vibration.'],
    note: 'String movement is exaggerated.',
    auto: [[{ s: 1, d: 5 }, 'Tight string: the message arrives.'], [{ s: 0, d: 5 }, 'Loose string: lost on the way.'], [{ s: 2, d: 4 }, 'Pinched: stopped at the fingers.']],
    make(root) {
      const A = C.person(root, 'student'), B = C.person(root, 'friend'), cups = [0, 1].map(() => { const g = C.group(root); add(g, new T.CylinderGeometry(.11, .08, .22, 24, 1, true), Object.assign(M.paint(0xf2f2f2), { side: T.DoubleSide })); add(g, new T.TorusGeometry(.11, .012, 8, 32), M.paint(0xe0483b), [0, .11, 0], [Math.PI / 2, 0, 0]); add(g, K.cyl(.08, .08, .012, 24), M.paint(0xe0483b), [0, -.11, 0]); return g; });
      const N = 50, seg = Array.from({ length: N }, () => C.rod(root, M.matte(0xf4ead0), .012)), pinch = add(root, new T.SphereGeometry(.07, 16, 12), M.glow(0xff5d73, 1)), rings = C.rings(root, 3), back = C.rings(root, 3, 0xffc857); let P0;
      return { dur: () => 6,
        draw(t, P) {
          P0 = P; const h = P.d / 2, y = 1.55, on = t > 0 && t < 5.5;
          cups[0].position.set(-h + .24, y, 0); cups[0].rotation.z = Math.PI / 2; cups[1].position.set(h - .24, y, 0); cups[1].rotation.z = -Math.PI / 2;
          C.work(A, { at: [-h + .22, y, 0], face: 0, spread: .1 }); C.work(B, { at: [h - .22, y, 0], face: Math.PI, spread: .1 });
          const a = -h + .36, b = h - .36, pos = u => { const x = a + (b - a) * u, sag = P.s === 0 ? .7 * Math.sin(Math.PI * u) : 0, reach = P.s === 1 ? 1 : P.s === 2 ? (u < .5 ? 1 : 0) : Math.max(0, 1 - u * 2.4); return [x, y - sag + (on ? .045 * reach * Math.sin(u * 40 - t * 16) : 0)]; };
          seg.forEach((r, i) => { const p = pos(i / N), q = pos((i + 1) / N); r.join(p[0], p[1], q[0], q[1]); });
          pinch.visible = P.s === 2; pinch.position.set(0, y, 0);
          rings(-h - .05, 1.62, .35, t * 1.5, .5, on ? 1 : 0); back(h + .05, 1.62, .35, t * 1.5, .5, on && P.s === 1 && t > 1 ? 1 : 0);
        },
        read: (t, P, done) => [{ h: P.s === 1 ? 'Clearly' : 'Nothing', m: 'string', d: P.d + ' m', s: ['loose', 'tight', 'pinched'][P.s] }, P.s === 1 ? 'rest' : 'motion', P.s === 1 ? 'Message received' : 'Message lost', P.s === 1 ? 'The tight string passes the vibration from cup to cup.' : 'The vibration cannot get past.'],
        labels: [C.label(() => 'Speaks', () => [-(P0 ? P0.d / 2 : 2.5) - .5, 2.25], 'cyan', 2), C.label(() => 'Listens', () => [(P0 ? P0.d / 2 : 2.5) + .5, 2.25], 'amber', 2)] };
    }
  });

  C.missions(jar, [
    ['Make the bell completely silent outside the jar.', P => P.p === 0, { p: 0 }],
    ['Keep exactly half of the air in the jar.', P => P.p === 50, { p: 50 }],
    ['Pump out 80 % of the air.', P => P.p === 20, { p: 20 }],
    ['Give the loudest ring possible.', P => P.p === 100, { p: 100 }],
    ['Remove three tenths of the air.', P => P.p === 70, { p: 70 }]
  ], { defs: { p: 40 } });
})();
