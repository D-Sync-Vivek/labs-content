/* Unit 5: Potential energy and the potential energy of a spring */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, G, D } = C;
  const PT = ['Straight up', 'Ramp', 'Stairs'];
  C.activity({
    nav: 'Three ways up', title: 'The path does not matter', env: 'workshop', cam: { w: 10.4, h: 5.4, target: [0, 2.1, 0], dir: [.1, .13, 1] },
    explain: 'A box has to go up to a platform: straight up, along a ramp or over stairs. The force needed and the path length differ. Does the work against gravity differ too?',
    params: [choice('p', 'Way up', PT.map((q, i) => [i, q]), 0), range('h', 'Height of the platform', 1, 3, .5, 2, 'm', 1), range('m', 'Mass of the box', 2, 10, 1, 5, 'kg')],
    reads: { l: 'Length of the path', f: 'Force along the path', w: 'Work against gravity', v: 'Potential energy mgh' },
    steps: ['Take all three ways with the same height.', 'Which way needs the smallest force?', 'What happens if the box goes up and comes down again?'],
    remember: ['V(h) = mgh, measured from a chosen zero level.', 'The ramp saves force, not work: smaller force × longer path.', 'Gravity is a conservative force: its work depends only on the start and end points, and is zero round a closed path.', 'F = −dV/dh = −mg. Friction is not conservative.'],
    note: 'Slow, steady motion on smooth surfaces. g = 9.8 m/s². Zero level: the floor.',
    auto: [[{ p: 0, h: 2, m: 5 }, 'Straight up: 49 N over 2 m = 98 J.'], [{ p: 1, h: 2, m: 5 }, 'Ramp: less force, longer way, 98 J.'], [{ p: 2, h: 2, m: 5 }, 'Stairs: only the upward parts count, 98 J.']],
    make(root) {
      const X0 = -2.6, X1 = 1.6, pl = add(root, K.box(2.2, 1, 1.6), M.satin(0x6b7f95)), tp = add(root, K.rbox(2.3, .08, 1.7, .02), M.wood()), rp = add(root, K.box(1, .16, 1.1), C.surface('wood', [4, 1])), st = Array.from({ length: 8 }, () => add(root, K.box(1, 1, 1.1), M.matte(0xb7a98f))), bx = C.crate(root, .55), rope = C.stick(root, M.dark(), .02), ar = C.force(root, 0x3ee08a, () => F(S.f, 0) + ' N', .055), w = C.force(root, 0xffc22e, 'mg', .045), tr = C.dots(root, 80, 0x3ee0c4, .03), bm = C.group(root), graph = C.graph('Work against path length'); add(bm, K.rbox(.14, 5, .14, .02), M.metal(0x8d99a6, .4), [3.1, 2.5, -.95]); add(bm, K.rbox(3.4, .14, .14, .02), M.metal(0x8d99a6, .4), [1.6, 4.9, -.95]); add(bm, K.rbox(.12, .12, 1.1, .02), M.metal(0x8d99a6, .4), [.05, 4.9, -.45]); let S = {}, o = [0, 0], u = 0;
      const path = P => { const h = P.h + .08; if (P.p === 0) return [[.05, 0], [.05, h], [1, h]]; if (P.p === 1) return [[X0, 0], [.5, h], [1, h]]; const a = [], n = 5, s = (.5 - X0) / n; for (let i = 0; i < n; i++) a.push([X0 + i * s, i * h / n], [X0 + i * s, (i + 1) * h / n]); a.push([1, h]); return a; };
      const at = (a, q) => { let L = 0; const l = a.slice(1).map((p, i) => Math.hypot(p[0] - a[i][0], p[1] - a[i][1])); L = l.reduce((x, y) => x + y); let s = q * L; for (let i = 0; i < l.length; i++) { if (s <= l[i] + 1e-9) { const k = l[i] ? s / l[i] : 0; return { p: [a[i][0] + (a[i + 1][0] - a[i][0]) * k, a[i][1] + (a[i + 1][1] - a[i][1]) * k], d: [(a[i + 1][0] - a[i][0]) / l[i], (a[i + 1][1] - a[i][1]) / l[i]], L }; } s -= l[i]; } return { p: a[a.length - 1], d: [1, 0], L }; };
      return { chart: graph, dur: () => 4.4, draw(t, P) { u = K.clamp((t - .3) / 3.7, 0, 1); const a = path(P), r = at(a, u); o = r.p; const real = P.h / (P.h + .08), W = P.m * G; S = { L: r.L, f: W * Math.max(0, r.d[1]), W, y: Math.min(P.h, o[1] * real), s: u * r.L }; pl.scale.y = P.h; pl.position.set(X1, P.h / 2, 0); tp.position.set(X1, P.h + .04, 0); rp.visible = P.p === 1; const L = Math.hypot(.5 - X0, P.h + .08); rp.scale.x = L; rp.position.set((X0 + .5) / 2, (P.h + .08) / 2 - .09, 0); rp.rotation.z = Math.atan2(P.h + .08, .5 - X0); const n = 5, sw = (.5 - X0) / n; st.forEach((b, i) => { b.visible = P.p === 2 && i < n; if (b.visible) { const hh = (i + 1) * (P.h + .08) / n; b.scale.set(sw, hh, 1); b.position.set(X0 + (i + .5) * sw + .001, hh / 2, 0); } }); const tilt = P.p === 1 && u * r.L < L ? Math.atan2(r.d[1], r.d[0]) : 0, off = P.p === 2 ? -.3 : 0; bx.rotation.z = tilt; bx.position.set(o[0] + off * (r.d[1] > .9 ? 1 : 0), o[1] + .02, 0); bm.visible = P.p === 0; rope.to([.05, 4.85, 0], [Math.max(.05, o[0]), o[1] + .57, 0]); rope.visible = P.p === 0; const k = .0125, c = [bx.position.x - Math.sin(tilt) * .28, o[1] + .3 * Math.cos(tilt)]; ar.put(c[0], c[1], .5, r.d[0] * S.f * k || .001, r.d[1] * S.f * k); w.put(c[0] + .08, c[1], .55, 0, -W * k); tr.set(Math.floor(u * 78) + 1, i => { const q = at(a, i / 78).p; return [q[0], q[1] + .06, .62]; });
          const top = Math.max(50, Math.ceil(W * P.h / 50) * 50), ln = PT.map((_, i) => { const b = path({ ...P, p: i }), pts = []; for (let j = 0; j <= 40; j++) { const q = at(b, j / 40); pts.push([j / 40 * q.L, W * Math.min(P.h, q.p[1] * real)]); } return [pts, ['#5ab0ff', '#ffc22e', '#ff8fe0'][i], PT[i].split(' ')[0], i === P.p ? undefined : [6, 8]]; }); graph.draw({ x0: 0, x1: 8, y0: 0, y1: top, nx: 4, ny: 5, xl: 'path (m)', yl: 'work (J)', lines: ln, dots: [[S.s, W * S.y, '#ffffff']] }); },
        read: (t, P, done) => [{ l: F(S.L, 1) + ' m', f: F(S.f, 0) + ' N', w: F(S.W * S.y, 0) + ' J', v: F(S.W * S.y, 0) + ' J' }, done ? 'rest' : 'info', done ? `${F(S.W * P.h, 0)} J, whichever way you take` : 'Going up', done ? `mgh = ${P.m} × 9.8 × ${F(P.h, 1)} = ${F(S.W * P.h, 0)} J.` : S.f < 1 ? 'Moving level: no work against gravity.' : P.p === 1 ? 'The ramp carries part of the weight, so a smaller force is enough.' : 'The full weight has to be lifted.'],
        labels: [ar.lab('cyan', 3, 10), w.lab('amber', 1, 8), C.label(() => 'platform', () => [X1 + .4, S.W ? pl.scale.y + .1 : 1, .8], undefined, 1, -24)] };
    }
  });

  const spr = {
    nav: 'Stretch a spring', title: 'Energy stored in a spring', env: 'lab', cam: { w: 9.4, h: 4.6, target: [0, 1.3, 0], dir: [.04, .15, 1] },
    explain: 'Pull the block to the right or squeeze it to the left. The spring force always points back to x = 0 and grows with x. The area under the line is the stored energy.',
    params: [range('k', 'Spring constant k', 100, 500, 50, 200, 'N/m'), range('x', 'Position x of the block', -30, 30, 5, 20, 'cm')],
    reads: { f: 'Spring force −kx', h: 'Force of your hand', v: 'Stored energy ½kx²', w: 'Work of the spring' },
    steps: ['Compare x = +20 cm with x = −20 cm.', 'Double x. What happens to force and energy?', 'Which stores more: k doubled or x doubled?'],
    remember: ['Hooke\'s law: F = −kx. Unit of k: N/m.', 'V(x) = ½kx², the triangle under the line. Zero at x = 0.', 'Stretching and squeezing by the same amount store the same energy.', 'The spring force is conservative. A stiff spring has a large k.'],
    note: 'Block on a smooth table, moved slowly. Distances are drawn about 5 times larger.',
    auto: [[{ k: 200, x: 20 }, 'Stretched 20 cm: 4 J.'], [{ k: 200, x: -20 }, 'Squeezed 20 cm: again 4 J.'], [{ k: 200, x: 10 }, 'Half as far: a quarter, 1 J.'], [{ k: 400, x: 20 }, 'Twice as stiff: twice the energy.']],
    make(root) {
      const s = 5.2, X0 = -.1; add(root, K.rbox(8.2, .3, 1.8, .04), M.wood(), [0, .15, 0]); add(root, K.rbox(.3, 1.6, 1.6, .03), C.surface('brick', [1, 1]), [-3.7, 1.1, 0]); const bl = add(root, K.rbox(.8, .7, .8, .04), M.paint(0x2f7df0)), sp = C.coil(root, 0xe0a92e, .2, 13), f = C.force(root, 0xff5a4a, () => 'spring ' + F(Math.abs(fs), 0) + ' N', .06), h = C.force(root, 0x3ee08a, 'hand', .06), z = C.stick(root, 0xffffff, .012), graph = C.graph('Force of the hand against x'), tk = C.dots(root, 13, 0xffffff, .03); z.to([X0, .32, .95], [X0, 1.9, .95]); tk.set(13, i => [X0 + (i - 6) * .05 * s, .32, .85]); let x = 0, fs = 0;
      return { chart: graph, dur: () => 2.6, draw(t, P) { x = P.x / 100 * K.smooth((t - .3) / 1.7); fs = -P.k * x; const X = X0 + x * s; bl.position.set(X + .4, .66, 0); sp.to([-3.55, .7, 0], [X, .7, 0]); f.put(X + .4, 1.25, .3, fs * .0125 || .001, 0); h.put(X + .4, .8, .5, -fs * .0125 || .001, 0); graph.draw({ x0: -30, x1: 30, y0: -150, y1: 150, nx: 6, ny: 6, xl: 'x (cm)', yl: 'F (N)', lines: [[u => P.k * u / 100, '#3ee08a', 'kx']], areas: Math.abs(x) > .001 ? [[u => P.k * u / 100, Math.min(0, x * 100), Math.max(0, x * 100), 'rgba(255,194,46,.4)']] : [], dots: [[x * 100, P.k * x, '#ffffff']] }); },
        read: (t, P, done) => { const V = .5 * P.k * x * x; return [{ f: num(fs || 0, 1) + ' N', h: num(-fs || 0, 1) + ' N', v: F(V, 2) + ' J', w: V > .004 ? '−' + F(V, 2) + ' J' : '0 J' }, done ? 'rest' : 'info', !P.x ? 'Relaxed spring: nothing stored' : `Stored: ${F(V, 2)} J`, `½ × ${P.k} × (${num(x, 2)})² = ${F(V, 2)} J. ${x > 0 ? 'Stretched: the spring pulls back to the left.' : x < 0 ? 'Squeezed: the spring pushes back to the right.' : ''}`]; },
        labels: [f.lab('amber', 3, 10), h.lab('cyan', 3, -28), C.label('x = 0', () => [X0, 1.9, .95], undefined, 1, 8)] };
    }
  };
  C.activity(spr);

  const xm = P => { const a = P.u * 1000 * G; return (-a + Math.sqrt(a * a + 1000 * P.v * P.v * P.k)) / P.k; };
  C.activity({
    nav: 'Spring bumper', title: 'A crash test with a spring', env: 'city', cam: { w: 10.6, h: 4.8, target: [0, 1.35, 0], dir: [.05, .18, 1] },
    explain: 'A 1000 kg car runs into a long spring. Its kinetic energy goes into the spring, and into heat if the road is rough. How far is the spring squeezed?',
    params: [range('v', 'Speed of the car', 2, 7, 1, 5, 'm/s'), range('k', 'Spring constant', 5000, 12500, 1250, 6250, 'N/m'), choice('u', 'Friction', [[0, 'None'], [.5, 'μ = 0.5']], 0)],
    reads: { x: 'Greatest squeeze', e: 'Kinetic energy at the start', s: 'Energy in the spring', h: 'Heat from friction' },
    steps: ['Calculate the squeeze for 5 m/s without friction.', 'Switch friction on. Why is the squeeze smaller?', 'Double the speed. What happens to the squeeze without friction?'],
    remember: ['No friction: ½mv² = ½kx², so x = v√(m/k).', 'With friction: ½mv² = ½kx² + μmgx, a quadratic equation in x.', 'Textbook case: 18 km/h and k = 6.25 × 10³ N/m give 2.00 m, and 1.35 m with μ = 0.5 (g = 10).', 'Energy taken by friction is not stored. You cannot get it back as motion.'],
    note: 'Friction acts from the moment of contact. The clip ends at the greatest squeeze, before the car is pushed back.',
    auto: [[{ v: 5, k: 6250, u: 0 }, 'No friction: 2.00 m.'], [{ v: 5, k: 6250, u: .5 }, 'With friction: 1.36 m.'], [{ v: 5, k: 12500, u: 0 }, 'Stiffer spring: 1.41 m.']],
    make(root) {
      const s = .85, W = 4.6, L = 3.9; C.road(root, 2.6, 60, 0); const c = C.auto(root, 0xd9483b, .55, 'student'), sp = C.coil(root, 0xe0a92e, .32, 12), pt = add(root, K.rbox(.1, .8, 1.1, .02), M.metal(0x8d99a6, .4)), f = C.force(root, 0xff5a4a, 'spring force', .06), fr = C.force(root, 0xffc22e, 'friction', .05), chart = C.barsS('Energy (kJ)', 1), z = C.stick(root, 0xffffff, .014); add(root, K.rbox(.5, 1.5, 2, .04), C.surface('concrete'), [W + .1, .75, 0]); z.to([W - L, .06, 1.2], [W - L, 1.5, 1.2]); let x = 0, S = {};
      return { chart, dur: P => 3.4, draw(t, P) { const w = Math.sqrt(P.k / 1000), b = P.u * G / w / w, A = Math.hypot(b, P.v / w), ph = Math.asin(b / A), Tm = (Math.PI / 2 - ph) / w, q = K.clamp((t - 1) / 2, 0, 1) * Tm; x = q > 0 ? A * Math.sin(w * q + ph) - b : 0; const n = W - L, X = t < 1 ? n - (1 - t) * 3 : n + x * s; c.put(X, 0, 1); const E = .5 * P.v * P.v, V = .5 * P.k * x * x / 1000, H = P.u * G * x; S = { E, V, H }; sp.to([W - .15, .5, 0], [Math.max(n, X) + .06, .5, 0]); pt.position.set(Math.max(n, X) + .05, .5, 0); f.put(Math.max(n, X) - .3, 1.3, .6, -P.k * x * .00007 || .001, 0); fr.put(X - 1.2, .16, .9, P.u && q > 0 && t < 3 ? -P.u * 9800 * .00012 : .001, 0); chart.draw([['K', Math.max(0, E - V - H), '#ffd24a'], ['spring', V, '#3ee08a'], ['heat', H, '#ff7d6e']], E); },
        read: (t, P, done) => [{ x: F(xm(P), 2) + ' m', e: F(S.E, 1) + ' kJ', s: F(S.V, 1) + ' kJ', h: F(S.H, 1) + ' kJ' }, done ? 'rest' : 'info', done ? `Stopped: squeezed by ${F(xm(P), 2)} m` : t < 1 ? 'Rolling in' : 'Squeezing the spring', P.u ? `${F(S.E, 1)} kJ = ${F(S.V, 1)} in the spring + ${F(S.H, 1)} heat + ${F(Math.max(0, S.E - S.V - S.H), 1)} still in motion.` : `${F(S.E, 1)} kJ = ${F(S.V, 1)} in the spring + ${F(Math.max(0, S.E - S.V), 1)} still in motion.`],
        labels: [f.lab('amber', 3, 12), fr.lab(undefined, 2, 12), C.label(() => x > .3 ? 'x = ' + F(x, 2) + ' m' : 'first contact', () => [W - L, 1.5, 1.2], 'cyan', 2, 8)] };
    }
  });
  C.missions(spr, [
    ['Store exactly 4 J in a spring with k = 200 N/m by stretching it.', P => P.k === 200 && P.x === 20, { k: 200, x: 20 }],
    ['Store exactly 9 J in the same spring (200 N/m) by squeezing it.', P => P.k === 200 && P.x === -30, { k: 200, x: -30 }],
    ['Hold a spring with k = 500 N/m using exactly 50 N to the right.', P => P.k === 500 && P.x === 10, { k: 500, x: 10 }],
    ['Store 0.5 J with the hand pulling to the right on a 400 N/m spring.', P => P.k === 400 && P.x === 5, { k: 400, x: 5 }],
    ['Store the most energy possible here.', P => P.k === 500 && Math.abs(P.x) === 30, { k: 500, x: 30 }]
  ], { defs: { k: 300, x: 15 } });
})();
