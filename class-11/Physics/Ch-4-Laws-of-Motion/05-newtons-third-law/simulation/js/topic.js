/* Unit 5: Newton's third law */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, G } = C;
  C.activity({
    nav: 'Two skaters', title: 'One pushes, both feel it', env: 'park', cam: { w: 11, h: 5, target: [0, 1.5, 0], dir: C.SIDE },
    explain: 'Two skaters stand on smooth ice and push off from each other for half a second. The forces are always equal. Are the speeds equal too?',
    params: [range('a', 'Mass of skater A', 40, 80, 10, 40, 'kg'), range('b', 'Mass of skater B', 40, 80, 10, 80, 'kg'), range('F', 'Size of the push', 40, 200, 20, 160, 'N'), choice('w', 'Who pushes?', [[0, 'Only A'], [1, 'Only B'], [2, 'Both']], 0)],
    reads: { f: 'Force on A, force on B', a: 'Acceleration of A, B', v: 'Final speed of A, B', p: 'Momentum of A, B' },
    steps: ['Let only A push. Does B alone move?', 'Compare the forces and the accelerations.', 'Make the masses equal.'],
    remember: ['Third law: to every action there is always an equal and opposite reaction.', 'Force on A by B = −(force on B by A), at the same instant. There is no cause and effect order.', 'The two forces act on different bodies, so they never cancel each other.', 'Equal forces give unequal accelerations when the masses differ.'],
    note: 'Push of 0.5 s, then gliding without friction. The push part is shown slower.',
    auto: [[{ a: 40, b: 80, F: 160, w: 0 }, 'A pushes: both move, A twice as fast.'], [{ a: 40, b: 80, F: 160, w: 1 }, 'B pushes: exactly the same result.'], [{ a: 60, b: 60, F: 160, w: 2 }, 'Equal masses: equal speeds.']],
    make(root) {
      C.ice(root, 40, 4); const A = C.person(root, 'student'), B = C.person(root, 'friend'), fa = C.force(root, 0xffc22e, 'on A by B', .06), fb = C.force(root, 0x5ab0ff, 'on B by A', .06), da = C.dots(root, 14, 0xffc22e, .045), db = C.dots(root, 14, 0x5ab0ff, .045), graph = C.graph('Force against time'); let S = {}, xa = 0, xb = 0; const s = .62;
      const go = (m, P, t) => { const a = P.F / m, q = Math.min(t, .5); return .5 * a * q * q + a * .5 * Math.max(0, t - .5); };
      return { chart: graph, dur: () => 5, draw(t, P) { const q = t < .6 ? 0 : t < 2.1 ? (t - .6) / 3 : .5 + (t - 2.1), on = t >= .6 && t < 2.1; xa = -.42 - Math.min(5, go(P.a, P, q) * s); xb = .42 + Math.min(5, go(P.b, P, q) * s); S = { on, q }; const tch = q < .28; A.walk(0, 0); B.walk(0, 0); if (tch) { C.work(A, { at: [(xa + xb) / 2, 1.25, 0], face: 0, spread: .16 }); C.work(B, { at: [(xa + xb) / 2, 1.25, 0], face: Math.PI, spread: .16 }); } else { A.put(xa - .1, .02, 0, { face: 0, arms: .5 }); B.put(xb + .1, .02, 0, { face: Math.PI, arms: .5 }); } A.g.scale.setScalar(.82 + P.a / 400); B.g.scale.setScalar(.82 + P.b / 400); const L = on ? P.F * .009 : .001; fa.put(-.45, 1.95, .3, -L, 0); fb.put(.45, 1.95, .3, L, 0); const n = q > .5 ? Math.floor((q - .5) / .25 + 1e-6) + 1 : 0; da.set(n, i => [-.42 - go(P.a, P, .5 + i * .25) * s, .05, .9]); db.set(n, i => [.42 + go(P.b, P, .5 + i * .25) * s, .05, .9]);
          graph.draw({ x0: 0, x1: 1, y0: -200, y1: 200, ny: 4, xl: 't (s)', yl: 'force (N)', lines: [[[[0, P.F], [.5, P.F], [.501, 0], [1, 0]], '#5ab0ff', 'on B'], [[[0, -P.F], [.5, -P.F], [.501, 0], [1, 0]], '#ffd24a', 'on A']], dots: q > 0 ? [[Math.min(q, 1), q < .5 ? P.F : 0, '#5ab0ff'], [Math.min(q, 1), q < .5 ? -P.F : 0, '#ffd24a']] : [] }); },
        read: (t, P) => { const v = m => P.F * .5 / m; return [{ f: `−${P.F}, +${P.F} N`, a: `${F(P.F / P.a, 1)}, ${F(P.F / P.b, 1)} m/s²`, v: `${F(v(P.a), 2)}, ${F(v(P.b), 2)} m/s`, p: `−${F(P.F * .5, 0)}, +${F(P.F * .5, 0)} kg m/s` }, S.on ? 'motion' : 'rest', t < .6 ? 'Ready' : S.on ? 'Pushing: equal and opposite forces' : 'Gliding apart', ['Only A pushes, but B pushes back on A equally hard.', 'Only B pushes, but A pushes back on B equally hard.', 'Whoever pushes, there is one pair of equal forces.'][P.w] + (P.a === P.b ? ' Equal masses move off equally fast.' : ' The lighter skater moves off faster.')]; },
        labels: [fa.lab('amber', 3, 10), fb.lab('cyan', 3, 10), C.label('A', () => [xa - .3, 0, .4], undefined, 1, -24), C.label('B', () => [xb + .3, 0, .4], undefined, 1, -24)] };
    }
  });

  const PQ = [['Earth pulls book, book pulls Earth', 'Pair 1'], ['Table pushes book, book pushes table', 'Pair 2'], ['Weight of book, push of table on book', 'Not sure']];
  C.activity({
    nav: 'Find the pair', title: 'Equal and opposite is not enough', env: 'studio', cam: { w: 9, h: 5.4, target: [.7, 2.1, 0], dir: [.08, .14, 1] },
    explain: 'A book lies on a table inside a lift. The bodies are drawn apart so you can see which force acts on which body. Choose two forces and test: are they an action and reaction pair?',
    params: [choice('p', 'Two forces', PQ.map((q, i) => [i, q[0]]), 0), choice('a', 'The lift', [[0, 'At rest'], [3, 'Accelerates up, 3 m/s²'], [-3, 'Accelerates down, 3 m/s²']], 0), range('m', 'Mass of the book', 1, 3, .5, 2, 'kg', 1)],
    reads: { x: 'First force', y: 'Second force', b: 'Act on', k: 'Third-law pair?' },
    steps: ['With the lift at rest all three choices look equal and opposite.', 'Let the lift accelerate. Which choice is no longer equal?', 'Say the rule for spotting a true pair.'],
    remember: ['A pair acts on two different bodies: "A on B" and "B on A".', 'Both forces of a pair are of the same kind: both gravity, or both contact.', 'Weight of a book and the push of the table act on the same book. They are equal only when a = 0.', 'The Earth is pulled up by the book too, but its mass is so large that nothing is seen.'],
    note: 'g = 9.8 m/s². The Earth is not drawn to scale.',
    auto: [[{ p: 0, a: 0, m: 2 }, 'Gravity pair: on the book and on the Earth.'], [{ p: 1, a: 0, m: 2 }, 'Contact pair: on the book and on the table.'], [{ p: 2, a: 0, m: 2 }, 'Equal here, but both on the book: no pair.'], [{ p: 2, a: 3, m: 2 }, 'Lift accelerates: these two are not even equal.']],
    make(root) {
      const bk = C.group(root), tb = C.group(root), e = C.group(root); add(bk, K.rbox(1, .2, .7, .02), M.paint(0xd9483b)); add(bk, K.box(.96, .14, .68), M.satin(0xf4f1ea), [.03, 0, .02]); add(tb, K.rbox(2.6, .12, 1.3, .03), M.wood(), [0, 1.25, 0]); for (const x of [-1.15, 1.15]) for (const z of [-.5, .5]) add(tb, K.cyl(.05, .05, 1.2, 12), M.wood(), [x, .6, z]); const tex = K.canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#2f7fc4'; g.fillRect(0, 0, w, h); g.fillStyle = '#4d9a55'; const r = K.rng(12); for (let i = 0; i < 16; i++) { g.beginPath(); g.ellipse(r() * w, h * (.2 + r() * .6), 18 + r() * 45, 10 + r() * 26, r() * 3, 0, 7); g.fill(); } }); add(e, new T.SphereGeometry(.95, 48, 32), new T.MeshStandardMaterial({ map: tex, roughness: .7 }), [3.6, 1.1, 0]); const f1 = C.force(root, 0xffc22e, () => n1, .06), f2 = C.force(root, 0x5ab0ff, () => n2, .06); let n1 = '', n2 = '', S = {};
      return { dur: () => 2.6, draw(t, P) { const N = P.m * (G + P.a), W = P.m * G, z = K.smooth(t / 1), y = K.smooth((t - 1) / 1), off = t > 2 && P.a ? 0 : 0, k = .034; bk.position.set(0, 3.05 + off, 0); tb.position.set(0, off, 0); e.rotation.y = 0; if (P.p === 0) { f1.put(-.1, 3.05, .5, 0, -W * k * z || -.001); f2.put(3.6, 1.1, 1, 0, W * k * y || .001); n1 = 'on book, by Earth'; n2 = 'on Earth, by book'; } else if (P.p === 1) { f1.put(0, 3.15, .5, 0, N * k * z || .001); f2.put(0, 1.3, .8, 0, -N * k * y || -.001); n1 = 'on book, by table'; n2 = 'on table, by book'; } else { f1.put(-.3, 3.05, .5, 0, -W * k * z || -.001); f2.put(.3, 3.05, .5, 0, N * k * y || .001); n1 = 'weight, on book'; n2 = 'push of table, on book'; } S = { N, W }; },
        read: (t, P, done) => { const { N, W } = S, a = P.p === 1 ? N : W, b = P.p === 0 ? W : N; return [{ x: F(a, 1) + ' N', y: F(b, 1) + ' N', b: ['book and Earth', 'book and table', 'both on the book'][P.p], k: P.p < 2 ? 'yes' : 'no' }, done ? (P.p < 2 ? 'rest' : 'motion') : 'info', done ? (P.p < 2 ? 'A true action and reaction pair' : 'Not a pair') : 'Drawing the forces', P.p < 2 ? 'Two bodies, same kind of force, always equal, even when the lift accelerates.' : P.a ? `Both act on the book, and now ${F(N, 1)} N is not ${F(W, 1)} N. The difference accelerates the book.` : 'They are equal only because the book is in equilibrium. Both act on one body.']; },
        labels: [f1.lab('amber', 3, 10), f2.lab('cyan', 3, 10), C.label('book', () => [.5, 3.05, .3], undefined, 1, 14), C.label('table', () => [1.25, 1.25, .5], undefined, 1, 10), C.label('Earth', () => [3.6, .1, .3], undefined, 1, -10)] };
    }
  });

  const hc = {
    nav: 'Pull a cart', title: 'If the forces are equal, why does the cart move?', env: 'farm', cam: { w: 11, h: 5, target: [0, 1.5, 0], dir: C.SIDE },
    explain: 'The rope pulls the cart forward and the person backward equally. Yet they move. Look at the outside forces: the ground pushes the feet forward and resists the cart.',
    params: [range('g', 'Forward push of the ground on the feet', 0, 300, 20, 200, 'N'), range('r', 'Resistance on the cart', 40, 200, 20, 100, 'N')],
    reads: { a: 'Acceleration of both', t: 'Tension in the rope', p: 'Net force on the person', c: 'Net force on the cart' },
    steps: ['Make the ground push equal to the resistance.', 'Make it larger. Which three forces changed?', 'What would happen on ice, where the ground cannot push?'],
    remember: ['Judge the motion of one body by the forces on that body only.', 'Person: ground push − tension = m₁a. Cart: tension − resistance = m₂a.', 'For both together the rope force is internal and drops out: ground push − resistance = (m₁ + m₂)a.', 'You walk forward because you push the ground back and it pushes you forward.'],
    note: 'Person 60 kg, cart 40 kg, starting from rest. A clip lasts 3 s.',
    auto: [[{ g: 200, r: 100 }, 'Ground push wins: both accelerate at 1 m/s².'], [{ g: 100, r: 100 }, 'Equal: they stay at rest here.'], [{ g: 60, r: 100 }, 'Too little grip: the cart does not start.'], [{ g: 300, r: 100 }, 'More grip: 2 m/s², tension 180 N.']],
    make(root) {
      C.floor(root, 'soil', 40, 3); const tr = C.track(root, -3.4, 5.4, 1.8), c = C.cart(root, 0x3a8f5b, 1.5, .8), man = C.person(root, 'observer'), rp = C.stick(root, M.wood(), .02), k = .0055, gp = C.force(root, 0x3ee08a, () => 'ground push ' + P0.g + ' N', .055), rs = C.force(root, 0xff5a4a, () => 'resistance', .055), t1 = C.force(root, 0x5ab0ff, () => 'T ' + F(S.T, 0) + ' N', .045), t2 = C.force(root, 0x5ab0ff, 'T', .045); for (const [x, y, q] of [[-.35, .62, .44], [.3, .62, .44], [0, 1.02, .4]]) add(c, K.cyl(q / 2, q / 2, .62, 24), M.matte(0xd9b24a), [x, y, 0], [Math.PI / 2, 0, 0]); let P0 = { g: 200, r: 100 }, S = {}, x = 0;
      const calc = P => { const a = Math.max(0, (P.g - P.r) / 100); return { a, T: a ? P.r + 40 * a : Math.min(P.g, P.r), R: a ? P.r : Math.min(P.g, P.r) }; };
      return { dur: () => 3.4, draw(t, P) { P0 = P; S = calc(P); const q = K.clamp(t - .4, 0, 3); x = .5 * S.a * q * q; tr.fit(0, Math.max(3, 5 * S.a)); const X = tr.X(x), mx = X + 1.35; c.go(X - .75); man.put(mx, .02, 0, { face: 0, lean: -Math.min(.3, S.T * .0016), arms: -.3 }); man.walk(x * .8, S.a && q > .02 && q < 2.99 ? 1 : 0); rp.to([X, .42, 0], [mx - .1, 1, 0]); gp.put(mx + .1, .12, .4, P.g * k || .001, 0); rs.put(X - 1.5, .2, .5, -S.R * k || .001, 0); t1.put(X, .55, .45, S.T * k * .8 || .001, 0); t2.put(mx - .1, 1.25, .35, -S.T * k * .8 || .001, 0); },
        read: (t, P, done) => [{ a: F(S.a, 2) + ' m/s²', t: F(S.T, 0) + ' N', p: S.a ? `${P.g} − ${F(S.T, 0)} = ${F(P.g - S.T, 0)} N` : '0 N', c: S.a ? `${F(S.T, 0)} − ${P.r} = ${F(S.T - P.r, 0)} N` : '0 N' }, S.a ? 'motion' : 'rest', S.a ? `Speeding up at ${F(S.a, 2)} m/s²` : 'Stays at rest', S.a ? `Outside forces decide: ${P.g} − ${P.r} = 100 kg × ${F(S.a, 2)} m/s². The rope forces cancel for the whole system.` : 'The outside forces balance, so the system does not start to move.'],
        labels: [gp.lab('cyan', 3, -24), rs.lab('amber', 3, 10), t1.lab(undefined, 2, 10), t2.lab(undefined, 2, 10)] };
    }
  };
  C.activity(hc);
  C.missions(hc, [
    ['With a resistance of 100 N, accelerate at 1 m/s².', P => P.r === 100 && P.g === 200, { g: 200, r: 100 }],
    ['With a resistance of 160 N, use the largest push that still leaves both at rest.', P => P.r === 160 && P.g === 160, { g: 160, r: 160 }],
    ['Make the rope tension 120 N with a resistance of 40 N.', P => P.r === 40 && P.g === 240, { g: 240, r: 40 }],
    ['Get the greatest acceleration possible here.', P => P.g === 300 && P.r === 40, { g: 300, r: 40 }],
    ['Net force on the cart 40 N, resistance 200 N.', P => P.r === 200 && P.g === 300, { g: 300, r: 200 }]
  ], { defs: { g: 120, r: 80 } });
})();
