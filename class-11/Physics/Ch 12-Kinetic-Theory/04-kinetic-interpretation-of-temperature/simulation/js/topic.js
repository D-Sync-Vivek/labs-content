/* Unit 4: Kinetic interpretation of temperature */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, RA = [['Hydrogen', 2.016, 'H2'], ['Helium', 4.003, 'He'], ['Neon', 20.18, 'Ne'], ['Nitrogen', 28.01, 'N2'], ['Carbon dioxide', 44.01, 'CO2']], RC = ['#e8edf2', '#f0b43a', '#ff8a5c', '#5a8cf0', '#ff6f6f'];
  C.activity({
    nav: 'The great race', title: 'Same energy, different speed', env: 'park', cam: { w: 7.8, h: 4, target: [0, .55, 0], dir: [-.1, .6, 1] },
    explain: 'Five molecules start together, all at the same temperature. They have the same mean energy. But a light molecule must be fast to have that energy, and a heavy one can be slow. Temperature measures the energy, not the speed.',
    params: [range('T', 'Temperature', 200, 1000, 50, 300, 'K'), choice('k', 'Watch', RA.map((g, i) => [i, g[0]]), 3)],
    reads: { v: 'Speed (rms)', e: 'Mean energy of motion', s: 'Time for 100 m', c: 'Distance so far' },
    steps: ['Who wins? Who is last?', 'Find a temperature that doubles all speeds.', 'Compare the energies of all five.'],
    remember: ['Mean kinetic energy = 3/2 k_B T, for every gas.', 'k_B = 1.38 × 10⁻²³ J/K.', 'v_rms = √(3RT/M).', 'Four times the kelvin temperature: twice the speed.'],
    note: 'Track of 100 m without any collisions, about 100 times slower than real. The picture stops when the winner arrives. Each runner has exactly the rms speed.',
    auto: [[{ T: 300, k: 3 }, '300 K: nitrogen runs at 517 m/s.'], [{ T: 300, k: 0 }, 'Hydrogen wins with 1927 m/s.'], [{ T: 1000, k: 3 }, '1000 K: all are 1.8 times faster.']],
    make(root) {
      const X0 = -3.1, W = 6.2, Z = i => -1.2 + i * .6, ml = RA.map((g, i) => C.mol(root, g[2], .42)), ch = C.barsS('Speed (m/s)', 0), hi = add(root, K.box(W + .7, .012, .54), new T.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: .5 })); hi.castShadow = false; add(root, K.rbox(W + .9, .1, 3.3, .03), M.satin(0xb5533c), [0, .05, 0]); for (let i = 0; i <= 5; i++) add(root, K.box(W + .7, .012, .03), M.satin(0xf4f1ea), [0, .104, -1.5 + i * .6]); for (const x of [X0, X0 + W]) add(root, K.box(.06, .014, 3), M.satin(0xf4f1ea), [x, .104, 0]); for (const z of [-1.62, 1.62]) add(root, K.cyl(.035, .035, 1.3, 12), M.metal(), [X0 + W, .7, z]); add(root, K.box(.04, .28, 3.24), M.satin(0x2f7df0), [X0 + W, 1.25, 0]); let S = {};
      return { chart: ch, dur: () => 7.8, draw(t, P) { const v = RA.map(g => C.vrms(g[1], P.T)), real = Math.min(t * .01, 100 / v[0]); ml.forEach((m, i) => { const u = v[i] * real / 100; m.position.set(X0 + W * u, .34, Z(i)); m.rotation.y = i === 3 || i === 0 || i === 4 ? t * 2 : 0; }); hi.position.set(0, .108, Z(P.k)); S = { v, real, p: ml[P.k].position.toArray() }; ch.draw(RA.map((g, i) => [g[2].replace('2', '₂'), v[i], i === P.k ? '#ffd24a' : '#40639a']), 3600); },
        read: (t, P) => { const v = S.v[P.k]; return [{ v: F(v, 0) + ' m/s', e: C.sci(1.5 * C.kB * P.T, 2) + ' J', s: F(100 / v * 1e3, 0) + ' ms', c: F(v * S.real, 0) + ' m' }, S.real < 100 / S.v[0] ? 'motion' : 'rest', `${RA[P.k][0]}: ${F(v, 0)} m/s`, `√(3 × 8.314 × ${P.T} ÷ ${F(RA[P.k][1] / 1e3, 4)}) = ${F(v, 0)} m/s. All five have ${C.sci(1.5 * C.kB * P.T, 2)} J.`]; },
        labels: [C.label(() => RA[LAB.app.sim.P.k][0], () => [S.p[0], .6, S.p[2]], 'amber', 3, 16), C.label('start', () => [X0, .1, 1.6], undefined, 1, -10), C.label('100 m', () => [X0 + W, 1.4, 0], 'cyan', 2, 14)] };
    }
  });

  const GB = [['Helium', 4], ['Neon', 20.18], ['Nitrogen', 28.01]], vp = P => Math.sqrt(2 * C.R * P.T / (GB[P.g][1] / 1e3)), fm = (v, a) => 4 / Math.sqrt(Math.PI) * v * v / a ** 3 * Math.exp(-v * v / a / a), fast = P => { const x = P.u / vp(P); return C.erfc(x) + 2 / Math.sqrt(Math.PI) * x * Math.exp(-x * x); }, mb = {
    nav: 'Speeds for everyone', title: 'Not all are equally fast', env: 'studio', cam: { w: 7.8, h: 4.6, target: [0, 1.75, 0], dir: [.1, .2, 1] },
    explain: 'In a gas some molecules crawl and some race. Each column shows how many have a speed near that value. This is the Maxwell distribution. Heat the gas: the hill moves to the right and gets flat. Move the red gate to count the fast ones.',
    params: [choice('g', 'Gas', GB.map((g, i) => [i, g[0]]), 2), range('T', 'Temperature', 200, 1000, 50, 300, 'K'), range('u', 'Gate: count those faster than', 0, 3500, 100, 1000, 'm/s')],
    reads: { p: 'Most probable speed', a: 'Mean speed', r: 'Speed (rms)', f: 'Faster than the gate' },
    steps: ['Heat nitrogen from 300 K to 1000 K.', 'Where is the gate if half of them are faster?', 'Compare with helium.'],
    remember: ['Most probable speed √(2RT/M) < mean speed √(8RT/πM) < rms speed √(3RT/M).', 'The area of the hill always stands for all molecules.', 'Heating raises the number of very fast ones enormously.', 'The fastest molecules leave a liquid first: evaporation cools.'],
    note: 'Each column covers 100 m/s. The heights show the percentage of all molecules. Speeds above 4000 m/s are not drawn.',
    auto: [[{ g: 2, T: 300, u: 1000 }, 'Nitrogen, 300 K: only 1% faster than 1000 m/s.'], [{ g: 2, T: 1000, u: 1000 }, '1000 K: 34% are faster.'], [{ g: 0, T: 300, u: 1000 }, 'Helium, 300 K: 66%.']],
    make(root) {
      const X = v => -3.1 + v / 4000 * 6.2, m1 = M.satin(0x4a86e0), m2 = M.satin(0xff8a3a), co = Array.from({ length: 40 }, (_, i) => add(root, K.box(.13, 1, .7), m1, [X(i * 100 + 50), 0, 0])), gt = add(root, K.box(.035, 2.6, 1), new T.MeshBasicMaterial({ color: 0xe8302a, transparent: true, opacity: .55, depthWrite: false })), pn = [0x3ee08a, 0xffd24a, 0xffffff].map(c => C.stick(root, c, .018)), ch = C.graph('Distribution of the speeds'); gt.castShadow = false; C.bench(root, 6.8, .5, 1.5); let S = {};
      return { chart: ch, dur: () => 5, draw(t, P) { const T0 = K.lerp(200, P.T, K.smooth(t / 3.4)), a = vp({ ...P, T: T0 }); co.forEach((c, i) => { let s = 0; for (let j = 0; j < 10; j++) s += fm(i * 100 + 5 + j * 10, a) * 10; const h = Math.max(.006, s * 10.5); c.scale.y = h; c.position.y = .52 + h / 2; c.material = i * 100 >= P.u ? m2 : m1; c.visible = h > .012; }); gt.position.set(X(P.u), 1.82, 0); const V = [a, a * 1.1284, a * 1.2247], top = q => .52 + fm(q, a) * 1050; pn.forEach((q, i) => q.to([X(V[i]), .52, .4], [X(V[i]), top(V[i]) + .12, .4])); S = { V, a, T0, top: top(a), P }; const cv = q => [v => fm(v, vp({ ...P, T: q })) * 1e4, , q + ' K', [6, 8]]; ch.draw({ x0: 0, x1: 4000, y0: 0, y1: P.g ? 25 : 12, nx: 4, ny: 5, yd: P.g ? 0 : 1, xl: 'speed (m/s)', yl: '% for each 100 m/s', lines: [[...cv(300)].map((z, i) => i === 1 ? '#5ab0ff' : z), [...cv(1000)].map((z, i) => i === 1 ? '#ff8a5c' : z), [v => fm(v, a) * 1e4, '#ffd24a', 'now']] }); },
        read: (t, P) => { const f = fast(P); return [{ p: F(S.V[0], 0) + ' m/s', a: F(S.V[1], 0) + ' m/s', r: F(S.V[2], 0) + ' m/s', f: f * 100 >= .1 || P.u === 0 ? F(f * 100, 1) + '%' : f > 0 ? C.sci(f * 100, 1) + '%' : '0%' }, t < 3.4 ? 'motion' : 'rest', f > .999 ? 'All pass the gate' : f < 1e-5 ? 'Practically none passes' : `${f * 100 >= .1 ? F(f * 100, 1) : C.sci(f * 100, 1)}% are faster than ${P.u} m/s`, `At ${P.T} K: ${F(vp(P), 0)}, ${F(vp(P) * 1.1284, 0)} and ${F(vp(P) * 1.2247, 0)} m/s for the three typical speeds.`]; },
        labels: [C.label(() => 'peak ' + F(S.V[0], 0) + ' m/s', () => [X(S.V[0]), S.top + .12, .4], 'amber', 3, 16), C.label(() => 'gate ' + S.P.u + ' m/s', () => [X(S.P.u), 3.1, 0], undefined, 3, 10), C.label('0', () => [-3.1, .45, .7], undefined, 1, -8), C.label('2000 m/s', () => [0, .45, .7], undefined, 1, -8), C.label('4000 m/s', () => [3.1, .45, .7], undefined, 1, -8)] };
    }
  };
  C.activity(mb);

  const BO = [['Earth', 11.2, 1000, 'earth', 1.45], ['Moon', 2.38, 400, 'moon', .75], ['Mars', 5.03, 250, 'mars', 1.05], ['Jupiter', 59.5, 900, 'jupiter', 1.8]], GE = [['Hydrogen', 2.016, 0xe8edf2], ['Helium', 4.003, 0xf0b43a], ['Nitrogen', 28.01, 0x5a8cf0], ['Carbon dioxide', 44.01, 0xff6f6f]], q6 = P => BO[P.b][1] * 1e3 / C.vrms(GE[P.g][1], P.T);
  C.activity({
    nav: 'Escape into space', title: 'Why the Moon has no air', env: 'space', cam: C.SKY,
    explain: 'High above a planet a molecule may fly away if it is faster than the escape speed. Light gases are fast, so they go first. A small body with a hot upper layer loses everything. That is why hydrogen is rare in our air and why the Moon has no air.',
    params: [choice('b', 'Body', BO.map((b, i) => [i, b[0]]), 0), choice('g', 'Gas', GE.map((g, i) => [i, g[0]]), 0), range('T', 'Temperature of the top layer', 100, 1500, 50, 1000, 'K')],
    reads: { v: 'Speed (rms)', e: 'Escape speed', q: 'Escape speed ÷ rms speed', r: 'In billions of years' },
    steps: ['Test all four gases on the Earth.', 'Test nitrogen on the Moon at 400 K.', 'Can Jupiter hold hydrogen?'],
    remember: ['A gas stays for billions of years if its rms speed is less than about 1/6 of the escape speed.', 'There are always some molecules much faster than the average.', 'Earth keeps nitrogen and oxygen, but loses hydrogen and helium.', 'Heavy planets keep even hydrogen.'],
    note: 'Rough rule with factor 6. Real losses also depend on sunlight and the solar wind. Typical top layers: Earth 1000 K, Moon 400 K, Mars 250 K, Jupiter 900 K. Planets are not to scale.',
    auto: [[{ b: 0, g: 0, T: 1000 }, 'Earth: hydrogen escapes.'], [{ b: 0, g: 2, T: 1000 }, 'Earth: nitrogen stays.'], [{ b: 1, g: 2, T: 400 }, 'Moon: even nitrogen escapes.'], [{ b: 3, g: 0, T: 900 }, 'Jupiter: hydrogen stays.']],
    make(root) {
      const gl = BO.map(b => C.globe(root, b[4], b[3])), at = C.dots(root, 260, 0xffffff, .035), es = C.dots(root, 90, 0xffffff, .04), ch = C.barsS('Speed (km/s)', 2); let S = {};
      return { chart: ch, dur: () => 10, draw(t, P) { const R = BO[P.b][4], q = q6(P), lo = K.clamp((6 - q) / 2.5, q < 6 ? .15 : 0, 1), v = C.vrms(GE[P.g][1], P.T), sp = Math.sqrt(v / 1500), dir = i => { const z = 1 - 2 * C.rnd(i, 3.1), a = C.rnd(i, 7.7) * 6.283, r = Math.sqrt(1 - z * z); return [r * Math.cos(a), z, r * Math.sin(a)]; }; gl.forEach((g, i) => { g.visible = i === P.b; g.rotation.y = t * .08 - 1.2; }); at.material.color.set(GE[P.g][2]); es.material.color.set(GE[P.g][2]); at.set(260 - 150 * lo, i => { const d = dir(i), a = t * .12 * (C.rnd(i, 5) - .5), h = R + .08 + (.12 + .1 * sp) * Math.abs(Math.sin(t * (.5 + sp * .8) * (.6 + C.rnd(i, 9)) + i)); return [(d[0] * Math.cos(a) - d[2] * Math.sin(a)) * h, d[1] * h, (d[0] * Math.sin(a) + d[2] * Math.cos(a)) * h]; }); es.set(90 * lo, i => { const d = dir(i + 400), u = (C.rnd(i, 4.4) + t * .16 * (.6 + sp * .5)) % 1, h = R + .15 + u * 4; return [d[0] * h, d[1] * h, d[2] * h]; }); S = { q, v, R, lo }; ch.draw([['rms', v / 1e3, '#ffd24a'], ['6 × rms', 6 * v / 1e3, '#ff8a5c'], ['escape', BO[P.b][1], '#5ab0ff']], Math.max(6 * v / 1e3, BO[P.b][1])); },
        read: (t, P) => [{ v: F(S.v / 1e3, 2) + ' km/s', e: F(BO[P.b][1], 1) + ' km/s', q: F(S.q, 1), r: S.q < 6 ? 'it is lost' : 'it stays' }, 'motion', `${BO[P.b][0]} ${S.q < 6 ? 'loses' : 'keeps'} ${GE[P.g][0].toLowerCase()}`, `6 × ${F(S.v / 1e3, 2)} km/s = ${F(6 * S.v / 1e3, 1)} km/s, escape speed ${F(BO[P.b][1], 1)} km/s.`],
        labels: [C.label(() => BO[LAB.app.sim.P.b][0], () => [0, -S.R - .25, 0], 'cyan', 2, -14), C.label(() => S.lo ? 'escapes' : 'held by gravity', () => [S.R * .8 + .5, S.R * .8 + .4, 0], 'amber', 3, 14)] };
    }
  });
  C.missions(mb, [
    ['Nitrogen at 300 K: place the gate so that about half are faster.', P => P.g === 2 && P.T === 300 && fast(P) > .4 && fast(P) < .62, { g: 2, T: 300, u: 500 }],
    ['Find the highest speeds of all.', P => P.g === 0 && P.T === 1000, { g: 0, T: 1000 }],
    ['Neon: fewer than 1% faster than 1000 m/s.', P => P.g === 1 && P.u === 1000 && fast(P) < .01, { g: 1, T: 200, u: 1000 }],
    ['Give helium the same rms speed as neon has at 1000 K.', P => P.g === 0 && P.T === 200, { g: 0, T: 200 }],
    ['Give nitrogen an rms speed of about 730 m/s.', P => P.g === 2 && P.T === 600, { g: 2, T: 600 }]
  ], { defs: { g: 1, T: 500, u: 2000 } });
})();
