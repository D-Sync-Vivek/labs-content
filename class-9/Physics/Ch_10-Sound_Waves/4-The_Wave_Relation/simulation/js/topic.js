/* Unit 4: The wave relation v = f λ */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, TAU } = C;
  const slinky = {
    nav: 'Slinky', title: 'Make waves on a slinky', env: 'village', cam: { w: 10, h: 3.4, target: [0, 1.2, 0], dir: [0, .25, 1] },
    explain: 'Push and pull one end of a slinky. Compressions travel along it. Their speed equals frequency × wavelength.',
    params: [range('f', 'Pushes each second', .5, 2.5, .5, 1, 'Hz', 1), range('v', 'Speed on this slinky', 1, 4, .5, 2, 'm/s', 1)],
    reads: { l: 'Wavelength', v: 'Wave speed', f: 'Frequency', t: 'Time to the far end' },
    steps: ['Double the pushes each second. What happens to the wavelength?', 'Make the slinky tighter (faster wave).', 'Check v = f × λ.'],
    remember: ['v = f × λ', 'The source sets the frequency; the medium sets the speed.', 'The coils move to and fro; they do not travel to the far end.'],
    note: 'The slinky is 6 m long; coil movement is enlarged.',
    auto: [[{ f: 1, v: 2 }, '1 Hz at 2 m/s: λ = 2 m.'], [{ f: 2, v: 2 }, 'Double f: half λ.'], [{ f: 1, v: 4 }, 'Faster wave: longer λ.']],
    make(root) {
      for (const x of [-3, 3]) C.table(root, x, .85, .5, .8);
      const N = 90, coils = Array.from({ length: N }, () => add(root, new T.TorusGeometry(.2, .016, 6, 28), M.metal(0x9fd4ff, .2), [0, 1.08, 0], [0, Math.PI / 2, 0])), dot = add(root, new T.TorusGeometry(.215, .03, 8, 32), M.glow(0xffc857, 1.4), [0, 1.08, 0], [0, Math.PI / 2, 0]);
      add(root, K.box(.16, .55, .55), M.wood(), [3.1, 1.1, 0]); const man = C.person(root, 'friend'), ch = C.plot('Distance travelled by one compression'); let P0;
      return { chart: ch, dur: P => 6 / P.v + 3,
        draw(t, P) { P0 = P; const k = TAU * P.f / P.v, w = TAU * P.f, amp = Math.min(.16, .7 / k), dx = s => t > 0 && s < P.v * t ? amp * Math.sin(w * t - k * s) : 0;
          coils.forEach((c, i) => { const s = i / (N - 1) * 6, x = -3 + s + dx(s) * (s > 5.8 ? 0 : 1); c.position.x = x; if (i === 45) dot.position.x = x; });
          C.work(man, { at: [-3 + dx(0) - .02, 1.12, 0], spread: .1, face: 0 });
          const d = Math.min(6, P.v * t); ch.draw({ xmax: 9, ymax: 6, xl: 'time (s)', yl: 'distance (m)', lines: [[[[0, 0], [d / P.v, d]], '#3ee0c4']], dots: [[d / P.v, d, '#ffc857']] }); },
        read: (t, P, done) => [{ l: F(P.v / P.f, 2) + ' m', v: F(P.v, 1) + ' m/s', f: F(P.f, 1) + ' Hz', t: F(6 / P.v, 1) + ' s' }, done ? 'rest' : 'info', 'λ = ' + F(P.v / P.f, 2) + ' m', `${F(P.v, 1)} = ${F(P.f, 1)} × ${F(P.v / P.f, 2)}`],
        labels: [C.label(() => 'Marked coil only moves to and fro', () => [dot.position.x, 1.55], 'amber', 3), C.label(() => P0 ? 'Wave moves → ' + F(P0.v, 1) + ' m/s' : '', () => [1.5, 1.95], 'cyan', 2)] };
    }
  };
  C.activity(slinky);

  const MED = [['Air', 340], ['Water', 1500], ['Steel', 5000]];
  C.activity({
    nav: 'v = f λ', title: 'One frequency, three media', env: 'lab', cam: { w: 10, h: 4, target: [0, 1.6, 0], dir: [0, .26, 1] },
    explain: 'The same source is placed in air, water or steel. The frequency stays the same; speed and wavelength change together.',
    params: [choice('m', 'Medium', MED.map((m, i) => [i, m[0]])), range('f', 'Frequency', 250, 2000, 250, 500, 'Hz')],
    reads: { l: 'Wavelength', v: 'Speed', f: 'Frequency', c: 'Calculation' },
    steps: ['Predict λ in water before switching.', 'Which medium gives the longest wave?', 'Double f and check λ.'],
    remember: ['λ = v ÷ f', 'Frequency does not change when sound enters a new medium.'],
    note: 'Speeds are rounded. The picture is slowed; 1 m is drawn as 0.55 units.',
    auto: [[{ m: 0, f: 500 }, 'Air: λ = 0.68 m.'], [{ m: 1, f: 500 }, 'Water: λ = 3 m.'], [{ m: 2, f: 500 }, 'Steel: λ = 10 m.']],
    make(root) {
      const tank = new T.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: .18, roughness: .05, depthWrite: false }), box = add(root, K.rbox(7.8, 1.3, .9, .06), tank, [0, 1.55, 0]);
      C.table(root, 0, .9, 8.4, 1.1); const sp = C.speaker(root, .8); sp.position.set(-4.35, 1.5, 0); const gas = C.air(root, { x0: -3.75, x1: 3.75, y0: 1.05, y1: 2.05, nx: 100, ny: 8, nz: 3, r: .025 }), ch = C.bars('Speed of sound'); let P0;
      const lam = P => MED[P.m][1] / P.f;
      return { chart: ch, dur: () => 6,
        draw(t, P) { P0 = P; const L = lam(P) * .55, k = TAU / L, w = TAU * MED[P.m][1] / 340 * 1.1, amp = Math.min(.13, L / 9), ph = x => w * t - k * (x + 3.75), on = t > 0 ? 1 : 0;
          gas.set(x => on * amp * Math.sin(ph(x)), x => on * Math.cos(ph(x))); box.material.color.setHex([0xdff3ff, 0x2f9fe0, 0x8c96a4][P.m]); box.material.opacity = [.1, .3, .45][P.m]; sp.cone.position.x = on * .06 * Math.sin(w * t);
          ch.draw(MED.map((m, i) => [m[0], m[1], i === P.m ? '#3ee0c4' : '#44557a']), 5000, 'm/s'); },
        read: (t, P) => [{ l: F(lam(P), 2) + ' m', v: MED[P.m][1] + ' m/s', f: P.f + ' Hz', c: `${MED[P.m][1]} ÷ ${P.f}` }, 'info', 'λ = ' + F(lam(P), 2) + ' m', 'v = f × λ in ' + MED[P.m][0].toLowerCase() + '.'],
        labels: [C.label(() => P0 ? MED[P0.m][0] : '', () => [0, 2.55], 'cyan', 3)] };
    }
  });

  const storm = {
    nav: 'Thunder', title: 'How far away was the lightning?', env: 'canyon', cam: { w: 11, h: 5.6, target: [0, 2.2, 0], dir: [0, .2, 1] },
    explain: 'Light reaches you almost at once; sound takes about 1 s for every 340 m. Count the seconds from flash to thunder.',
    params: [range('d', 'Distance of the storm', 340, 2040, 340, 1020, 'm')],
    reads: { g: 'Gap you count', d: 'Distance', c: 'Calculation', s: 'Seconds passed' },
    steps: ['Press Start and count after the flash.', 'Multiply the seconds by 340.', 'How far is the storm if you count 5 s?'],
    remember: ['distance = speed × time', 'Light is about a million times faster than sound.'],
    note: 'Distances are not drawn to scale. Speed of sound 340 m/s.',
    auto: [[{ d: 1020 }, '3 seconds: about 1 km.'], [{ d: 340 }, '1 second: close!'], [{ d: 2040 }, '6 seconds: 2 km away.']],
    make(root) {
      const cloud = C.group(root), grey = M.matte(0x596276); for (const [x, y, r] of [[0, 0, .75], [.75, -.1, .55], [-.75, -.12, .6], [.25, .35, .55], [-.35, .28, .5]]) add(cloud, new T.IcosahedronGeometry(r, 2), grey, [x, y, 0]);
      const bolt = add(root, K.tube([[0, 0, 0], [-.2, -.55, 0], [.15, -.65, 0], [-.15, -1.3, 0], [.12, -1.38, 0], [-.05, -2.2, 0]], .035, 60, 6), M.glow(0xfff6a8, 3));
      const man = C.person(root), rings = C.rings(root, 3, 0xffd98a); let P0;
      return { dur: P => P.d / 340 + 1.5,
        draw(t, P) { P0 = P; const X = -4.4 + 6 * (1 - P.d / 2040) * 0 + (-4.4 + 4.4) , cx = 3.6 - P.d / 2040 * 7.4, u = Math.min(1, t / (P.d / 340)); cloud.position.set(cx, 3.6, -.5); bolt.position.set(cx, 3.05, -.3); bolt.visible = t > 0 && t < .45 && !(t > .15 && t < .22);
          rings(cx + (4 - cx) * u, 1.9, 0, t * 1.3, .7, t > 0 && u < 1 ? 1 : 0);
          if (u >= 1) C.work(man, { hands: [[4.28, 1.66, .17], [4.28, 1.66, -.17]], face: Math.PI }); else C.stand(man, 4.4, 0, Math.PI); },
        read: (t, P, done) => { const g = P.d / 340; return [{ g: F(g, 0) + ' s', d: P.d + ' m', c: `340 × ${F(g, 0)}`, s: F(Math.min(t, g), 1) + ' s' }, t >= g ? 'rest' : 'info', t === 0 ? 'Watch for the flash' : t >= g ? 'Boom! Thunder arrives' : 'Counting…', 'distance = 340 m/s × time']; },
        labels: [C.label(() => P0 ? F(P0.d, 0) + ' m' : '', () => [(3.6 - (P0 ? P0.d : 0) / 2040 * 7.4 + 4) / 2, .5], 'amber', 3, 0)] };
    }
  };
  C.activity(storm);
  C.missions(storm, [
    ['You count 2 s after the flash. Set the storm distance.', P => P.d === 680, { d: 680 }],
    ['Put the storm 1.36 km away.', P => P.d === 1360, { d: 1360 }],
    ['Make the gap 5 s.', P => P.d === 1700, { d: 1700 }],
    ['Half the distance of a 6 s storm.', P => P.d === 1020, { d: 1020 }],
    ['The closest storm in this lab.', P => P.d === 340, { d: 340 }]
  ], { defs: { d: 2040 } });
})();
