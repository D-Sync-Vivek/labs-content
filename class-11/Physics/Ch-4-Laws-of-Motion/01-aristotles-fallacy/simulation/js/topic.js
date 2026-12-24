/* Unit 1: Aristotle's fallacy */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, G } = C;
  const SF = [['grass', 'Grass', .4], ['wood', 'Wood', .2], [0, 'Ice', .05], [0, 'No friction', 0]];
  C.activity({
    nav: 'Push and let go', title: 'What happens when the push ends?', env: 'park', cam: { w: 11, h: 5.2, target: [0, 1.6, 0], dir: C.SIDE },
    explain: 'Aristotle said a body moves only while something pushes it. Give a box a push and let go at the zero mark. Does it stop at once? What decides how far it goes?',
    params: [choice('s', 'Surface', SF.map((q, i) => [i, q[1]]), 1), range('v', 'Speed when released', 1, 4, .5, 3, 'm/s', 1)],
    reads: { d: 'Distance after release', f: 'Friction per kilogram', t: 'Time to stop', a: 'Aristotle would say' },
    steps: ['Push on grass, wood and ice at the same speed.', 'Compare the distances after release.', 'Predict the case with no friction at all.'],
    remember: ['Aristotle: an external force is needed to keep a body in motion. This is the fallacy.', 'The box stops because friction, an opposing force, acts on it.', 'With no opposing force it would keep its velocity with no push.', 'Distance after release = v²/(2μg).'],
    note: 'The person is drawn larger than the ruler scale. Without friction the clip stops after 6 s; the box does not.',
    auto: [[{ s: 0, v: 3 }, 'Grass: it stops soon, but not at once.'], [{ s: 1, v: 3 }, 'Wood: twice as far.'], [{ s: 2, v: 3 }, 'Ice: eight times as far as on grass.'], [{ s: 3, v: 3 }, 'No friction: it never slows down.']],
    make(root) {
      const fl = SF.map((q, i) => q[0] ? C.floor(root, q[0], 40, 2.6) : i === 2 ? (C.ice(root, 40, 2.6), root.children[root.children.length - 1]) : add(root, K.box(40, .05, 2.6), M.satin(0x3f5f86), [0, 0, 0])), tr = C.track(root, -2.6, 6.6, 1.7), box = C.crate(root, .7), man = C.person(root, 'student'), ff = C.force(root, 0xff5a4a, 'friction'), pf = C.force(root, 0x3ee08a, 'push'), gh = add(root, K.box(.7, .7, .7), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .28 })), graph = C.graph('Speed against time'); gh.castShadow = false; let P0 = null, x = 0, v = 0;
      const S = P => { const a = SF[P.s][2] * G, e = a ? P.v / a : 6; return { a, e, D: a ? P.v * P.v / 2 / a : P.v * 6 }; };
      return { chart: graph, dur: P => 1 + S(P).e + .6, draw(t, P) { P0 = P; const s = S(P), q = K.clamp(t - 1, 0, s.e); fl.forEach((m, i) => { m.visible = i === P.s; }); tr.fit(0, s.D); v = t < 1 ? P.v * t : P.v - s.a * q; x = t < 1 ? 0 : P.v * q - .5 * s.a * q * q; const pre = t < 1 ? -.9 * (1 - t * t) : 0, X = tr.X(x) + pre; box.position.set(X, .03, 0); man.walk(t < 1 ? t * t * .9 : 0, t < 1 ? 1 : 0); C.work(man, { at: [(t < 1 ? X : tr.X(0)) - .36, .62, 0], face: 0, spread: .2, effort: t < 1 ? .15 : 0 }); gh.position.set(tr.X(0), .4, -.8); gh.visible = t > 1; pf.put(X - .35 - .9, .95, .4, t < 1 ? .9 : .001, 0); ff.put(X - .35, .22, .45, -(v > .01 ? SF[P.s][2] * 2.4 : 0) || .001, 0);
          graph.draw({ x0: 0, x1: 1 + s.e, y0: 0, y1: 5, xl: 't (s)', yl: 'speed (m/s)', lines: [[[[0, 0], [1, P.v], [1 + s.e, s.a ? 0 : P.v]], '#3ee0c4', 'real'], [[[0, 0], [1, P.v], [1.001, 0], [1 + s.e, 0]], '#ff7d6e', 'Aristotle', [8, 8]]], dots: [[Math.min(t, 1 + s.e), Math.max(0, v), '#ffffff']] }); },
        read: (t, P, done) => { const s = S(P); return [{ d: s.a || !done ? F(x, 1) + ' m' : 'no limit', f: F(s.a, 2) + ' N/kg', t: s.a ? F(s.e, 1) + ' s' : 'never', a: 'stops at 0 m' }, done ? (s.a ? 'rest' : 'motion') : 'info', t < 1 ? 'Being pushed' : done ? (s.a ? `Stopped after ${F(s.D, 1)} m` : 'Still moving at ' + F(P.v, 1) + ' m/s') : 'No push now, still moving', s.a ? 'It slows down because friction pulls back, not because the push has ended.' : 'No push and no friction: the velocity stays constant.']; },
        labels: [ff.lab('amber', 3, 14), pf.lab('cyan', 3, 14), C.label(() => gh.visible ? 'Aristotle: stops here' : '', () => [tr.X(0), .8, -.8], undefined, 1, 44)] };
    }
  });

  const FR = [[0, 'None'], [20, 'Good wheels, 20 N'], [40, 'Rough wheels, 40 N']], bal = {
    nav: 'Steady speed', title: 'Why must you keep pushing a trolley?', env: 'workshop', cam: { w: 11, h: 5.2, target: [0, 1.6, 0], dir: C.SIDE },
    explain: 'A 20 kg trolley already moves at 2 m/s. Your push and the friction act against each other. Find the push that keeps the speed exactly constant.',
    params: [range('F', 'Your push', 0, 60, 10, 20, 'N'), choice('f', 'Friction', FR, 40)],
    reads: { n: 'Net force', a: 'Acceleration', v: 'Speed now', x: 'Distance' },
    steps: ['Find the push for constant speed on rough wheels.', 'Do the same with good wheels.', 'With no friction, how big a push do you need?'],
    remember: ['Constant velocity needs zero net force, not a push.', 'We push a trolley only to cancel friction.', 'Aristotle looked at everyday motion and forgot the opposing force.'],
    note: 'Mass 20 kg. Friction acts only while the trolley moves or is pushed.',
    auto: [[{ F: 20, f: 40 }, 'Push less than friction: it stops.'], [{ F: 40, f: 40 }, 'Push = friction: steady 2 m/s.'], [{ F: 60, f: 40 }, 'Push more than friction: it speeds up.'], [{ F: 0, f: 0 }, 'No friction, no push: still a steady 2 m/s.']],
    make(root) {
      C.floor(root, 'concrete', 40, 2.8); const tr = C.track(root, -3.4, 7.6, 1.8), c = C.cart(root, 0x2f7df0, 1.3), man = C.person(root, 'observer'), p = C.force(root, 0x3ee08a, () => 'push ' + P0.F + ' N'), f = C.force(root, 0xff5a4a, 'friction'), n = C.force(root, 0xff5fd2, 'net'), graph = C.graph('Speed against time'); C.stick(c, M.metal(), .025).to([-.62, .38, .2], [-.85, .98, .2]); C.stick(c, M.metal(), .025).to([-.62, .38, -.2], [-.85, .98, -.2]); C.stick(c, M.metal(), .03).to([-.85, .98, -.28], [-.85, .98, .28]); add(c, K.rbox(.6, .45, .5, .03), M.paint(0xe0a92e), [.1, .62, 0]); let P0 = { F: 20, f: 40 }, v = 2, x = 0;
      const S = P => { const a = (P.F - P.f) / 20, e = a < 0 ? Math.min(5, -2 / a) : 5; return { a, e, V: t => a < 0 && t > e ? 0 : 2 + a * t, X: t => { const q = Math.min(t, e); return 2 * q + .5 * a * q * q; } }; };
      return { chart: graph, dur: () => 5, draw(t, P) { P0 = P; const s = S(P), stop = s.a < 0 && t >= s.e - 1e-9; v = stop ? 0 : s.V(t); x = s.X(t); tr.fit(0, Math.max(10, s.X(5))); const X = tr.X(x); c.go(X); man.walk(x * .7, v > .02 ? 1 : 0); C.work(man, { at: [X - .85, .98, 0], face: 0, spread: .22 }); const k = .024; p.put(X - .65, 1.35, .5, P.F * k || .001, 0); const fr = stop ? P.F : P.f; f.put(X - .65, .15, .55, -fr * k || .001, 0); n.put(X, 1.75, .3, stop ? .001 : (P.F - P.f) * k || .001, 0);
          graph.draw({ x0: 0, x1: 5, y0: 0, y1: 18, ny: 3, xl: 't (s)', yl: 'speed (m/s)', lines: [[[[0, 2], [s.e, s.V(s.e)], [5, s.a < 0 ? (s.e < 5 ? 0 : s.V(5)) : s.V(5)]], '#3ee0c4', 'trolley']], dots: [[t, v, '#ffffff']] }); },
        read: (t, P) => { const s = S(P), stop = s.a < 0 && t >= s.e - 1e-9; return [{ n: stop ? '0 N' : num(P.F - P.f, 0) + ' N', a: stop ? '0' : num(s.a, 1) + ' m/s²', v: F(v, 1) + ' m/s', x: F(x, 1) + ' m' }, stop || !s.a ? 'rest' : 'motion', stop ? 'Stopped' : !s.a ? 'Constant velocity' : s.a > 0 ? 'Speeding up' : 'Slowing down', !s.a ? (P.F ? 'Push and friction cancel. Net force is zero, so the velocity stays the same.' : 'Nothing pushes and nothing opposes. It just keeps going.') : stop ? 'At rest, friction only balances your push.' : 'The net force changes the speed.']; },
        labels: [p.lab('cyan', 3, 10), f.lab('amber', 3, -26), n.lab(undefined, 2, 10)] };
    }
  };
  C.activity(bal);

  const PR = [['Feather and iron ball', .001, 1.4, 1, 60, 'feather', 'iron ball'], ['1 kg and 10 kg balls', 1, 45, 10, 97, '1 kg', '10 kg'], ['Flat sheet and crumpled sheet', .005, 1.6, .005, 8, 'flat', 'crumpled']];
  C.activity({
    nav: 'Heavy and light', title: 'Do heavy things fall faster?', env: 'lab', cam: { w: 7.6, h: 6, target: [0, 2.55, 0], dir: [.1, .12, 1] },
    explain: 'Aristotle also taught that heavier bodies fall faster in proportion to their weight. Drop two bodies in a tall tube, first with air and then with the air pumped out.',
    params: [choice('p', 'Bodies', PR.map((q, i) => [i, q[0]]), 0), choice('a', 'Tube', [[1, 'With air'], [0, 'Air pumped out']], 1)],
    reads: { l: 'Left lands after', r: 'Right lands after', w: 'Weight ratio, right ÷ left', d: 'Difference in time' },
    steps: ['Drop the feather and the iron ball in air.', 'Pump the air out and repeat.', 'Two sheets have equal mass. Why do they fall differently in air?'],
    remember: ['Without air, all bodies fall with the same acceleration g.', 'A 10 times heavier ball has 10 times the weight, but also 10 times the inertia.', 'In air, drag matters more for light and wide bodies.', 'Again the hidden opposing force fooled Aristotle.'],
    note: 'Fall of 4 m, shown at half speed. Drag grows with the square of the speed.',
    auto: [[{ p: 0, a: 1 }, 'In air the feather is far behind.'], [{ p: 0, a: 0 }, 'No air: they land together.'], [{ p: 1, a: 1 }, '1 kg and 10 kg in air: almost together.'], [{ p: 2, a: 1 }, 'Same mass, different shape: drag decides.']],
    make(root) {
      add(root, K.rbox(3.6, .2, 1.8, .05), M.dark(), [0, .1, 0]); for (const x of [-.85, .85]) { add(root, new T.CylinderGeometry(.62, .62, 4.7, 48, 1, true), M.glass(0xbfe0ea, .14), [x, 2.55, 0]).castShadow = false; for (const y of [.24, 4.92]) add(root, new T.TorusGeometry(.62, .04, 12, 48), M.metal(), [x, y, 0], [Math.PI / 2, 0, 0]); add(root, K.cyl(.64, .64, .1, 48), M.metal(), [x, 4.97, 0]); } const ru = C.pole(root, 0, 4, -.2); ru.fit(4);
      const mk = i => { const g = C.group(root); if (i === 0) { const s = new T.Shape(); s.moveTo(-.3, 0); s.quadraticCurveTo(0, .16, .32, 0); s.quadraticCurveTo(0, -.16, -.3, 0); add(g, new T.ExtrudeGeometry(s, { depth: .012, bevelEnabled: false }).rotateX(-Math.PI / 2), M.satin(0xf08a3c)); C.stick(g, M.satin(0x8a7a5a), .012).to([-.42, .01, 0], [.3, .01, 0]); } if (i === 1) add(g, new T.SphereGeometry(.17, 32, 20), M.metal(0x59636f, .3)); if (i === 2) add(g, new T.SphereGeometry(.12, 32, 20), M.paint(0x2f7df0)); if (i === 3) add(g, new T.SphereGeometry(.26, 32, 20), M.paint(0xd9483b)); if (i === 4) add(g, K.box(.6, .008, .42), M.satin(0xf7f4ea)); if (i === 5) add(g, new T.IcosahedronGeometry(.13, 1), M.satin(0xf7f4ea)); return g; }; const ob = [0, 1, 2, 3, 4, 5].map(mk); let P0 = null, yl = 4, yr = 4;
      const time = (v, a) => a ? v / G * Math.acosh(Math.exp(4 * G / v / v)) : Math.sqrt(8 / G), drop = (v, a, t) => a ? v * v / G * Math.log(Math.cosh(G * t / v)) : .5 * G * t * t;
      return { dur: P => 2 * Math.max(time(PR[P.p][2], P.a), time(PR[P.p][4], P.a)) + 1, draw(t, P) { P0 = P; const q = Math.max(0, t - .5) / 2, r = PR[P.p]; yl = Math.max(0, 4 - drop(r[2], P.a, q)); yr = Math.max(0, 4 - drop(r[4], P.a, q)); ob.forEach((g, i) => { g.visible = (i >> 1) === P.p; }); const L = ob[P.p * 2], R = ob[P.p * 2 + 1]; L.position.set(-.85, yl + .36, 0); R.position.set(.85, yr + .36, 0); L.rotation.z = P.a && P.p !== 1 && yl > 0 && yl < 4 ? Math.sin(q * 9) * .35 : 0; L.rotation.x = P.p !== 1 && yl > 0 ? .7 : .12; },
        read: (t, P, done) => { const r = PR[P.p], a = time(r[2], P.a), b = time(r[4], P.a); return [{ l: F(a, 2) + ' s', r: F(b, 2) + ' s', w: F(r[3] / r[1], 0) + ' : 1', d: F(Math.abs(a - b), 2) + ' s' }, done ? 'rest' : 'info', done ? (Math.abs(a - b) < .03 ? 'They land together' : 'The right one lands first') : 'Falling', P.a ? (P.p === 1 ? 'Ten times the weight, yet almost no difference. Aristotle expected a factor of ten.' : 'Air drag holds back the wide, light body.') : 'With no air both fall with g = 9.8 m/s², whatever their weight.']; },
        labels: [C.label(() => PR[P0.p][5], () => [-.85, yl + .36, 0], 'cyan', 3, 24), C.label(() => PR[P0.p][6], () => [.85, yr + .36, 0], 'amber', 3, 24)] };
    }
  });
  C.missions(bal, [
    ['Keep the trolley at a steady 2 m/s on rough wheels.', P => P.F === 40 && P.f === 40, { F: 40, f: 40 }],
    ['Keep a steady 2 m/s without pushing at all.', P => P.F === 0 && P.f === 0, { F: 0, f: 0 }],
    ['Speed up at exactly 1 m/s² with good wheels.', P => P.f === 20 && P.F === 40, { F: 40, f: 20 }],
    ['Bring the trolley to rest in exactly 1 s.', P => P.F === 0 && P.f === 40, { F: 0, f: 40 }],
    ['Reach 17 m/s after 5 s.', P => P.F - P.f === 60, { F: 60, f: 0 }]
  ], { defs: { F: 10, f: 40 } });
})();
