/* Unit 1: Work */
(function () {
  const C = C7, { F, M, T, K, range, choice, add } = C;

  function pushRig(root) {
    const lane = add(root, K.box(13, .04, 2), C.surface('paving', [8, 1]), [0, 0, 0]);
    const crate = C.crate(root, 1.1), man = C.person(root), arrow = C.arrow(root, K.AMBER, .09);
    const flags = [0, 1].map(() => { const g = C.group(root); add(g, K.cyl(.03, .03, 1.8, 8), M.metal(), [0, .9, -1]); add(g, K.box(.4, .26, .03), M.paint(0xff5d73), [.22, 1.65, -1]); return g; });
    return { crate, man, arrow, flags };
  }
  const push = {
    nav: 'W = F × s', title: 'Work done by a force', env: 'site', cam: { w: 10.8 },
    explain: 'A steady force pushes a crate. Work is done only while the force moves it: W = F × s. The shaded area of the graph is the work.',
    params: [range('f', 'Force', 20, 100, 10, 50, 'N'), range('s', 'Distance moved', 1, 8, 1, 4, 'm')],
    reads: { w: 'Work done', x: 'Moved so far', f: 'Force', p: 'Calculation' },
    steps: ['Predict the work, then press Start.', 'Double the force. Then double the distance instead.', 'Find two settings that both give 200 J.'],
    remember: ['Work = force × displacement along the force.', 'Unit: joule (J). 1 J = 1 N × 1 m.', 'No displacement means no work.'],
    note: 'The crate moves at a steady speed; friction balances the push.',
    auto: [[{ f: 50, s: 4 }, '50 N over 4 m does 200 J.'], [{ f: 100, s: 4 }, 'Double the force: double the work.'], [{ f: 100, s: 2 }, 'Half the distance: half the work.']],
    make(root) {
      const R = pushRig(root), ch = C.plot('Force against distance'), X0 = -4.5; let x = 0, P0 = { f: 50, s: 4 };
      return { chart: ch, dur: P => P.s / 2,
        draw(t, P) { P0 = P; x = Math.min(P.s, 2 * t); R.crate.position.x = X0 + x; C.work(R.man, { at: [X0 + x - .6, .95, 0], spread: .28, walking: true, effort: .25 }); R.arrow.vec(X0 + x - .6 - P.f * .016, 1.75, 0, P.f * .016, 0); R.flags[0].position.x = X0 + .6; R.flags[1].position.x = X0 + P.s + .6; ch.draw({ xmax: 8, ymax: 100, xl: 'distance (m)', yl: 'force (N)', area: x ? [x, P.f] : null, lines: [[[[0, P.f], [P.s, P.f]], '#ff5d73']] }); },
        read: (t, P, done) => [{ w: F(P.f * x, 0) + ' J', x: F(x, 1) + ' m', f: F(P.f, 0) + ' N', p: `${F(P.f, 0)} × ${F(x, 1)}` }, done ? 'rest' : t ? 'motion' : 'info', done ? F(P.f * P.s, 0) + ' J of work done' : t ? 'Work is being done' : 'Ready', done ? 'Energy was transferred to move the crate.' : 'W = F × s'],
        labels: [C.label(() => F(P0.f, 0) + ' N', () => [X0 + x - .6 - P0.f * .008, 1.75], 'amber'), C.label(() => 'W = ' + F(P0.f * x, 0) + ' J', () => [X0 + x, 1.5], 'cyan', 3), C.label(() => 's = ' + F(P0.s, 0) + ' m', () => [X0 + P0.s + .6, 1.8, -1])] };
    }
  };
  C.activity(push);

  C.activity({
    nav: 'Angle', title: 'Positive, zero and negative work', env: 'site', cam: { w: 11, h: 5 },
    explain: 'A crate slides 4 m to the right. A rope pulls with 50 N at the chosen angle. Only the part of the force along the motion does work: W = F s cos θ.',
    params: [range('q', 'Angle between pull and motion', 0, 180, 30, 0, '°')],
    reads: { w: 'Work by the rope', a: 'Force along motion', c: 'cos θ', t: 'Type of work' },
    steps: ['Try 0°, 60° and 90°.', 'What is different at 180°?', 'Which angle does the most positive work?'],
    remember: ['θ below 90°: positive work.', 'θ = 90°: zero work.', 'θ above 90°: negative work, the force opposes the motion.'],
    note: 'Another force keeps the crate moving in this model; only the work of the rope is shown.',
    auto: [[{ q: 0 }, 'Pull along the motion: positive work.'], [{ q: 90 }, 'Pull at right angles: no work.'], [{ q: 180 }, 'Pull against the motion: negative work.']],
    make(root) {
      const R = pushRig(root); R.man.g.visible = false; R.flags.forEach(f => f.visible = false);
      const rope = C.rod(root, M.matte(0xc9a46a)), along = C.arrow(root, 0x28c48a, .08), pal = C.person(root, 'friend'), ch = C.bars('Work done by the rope'); let x = 0, q = 0;
      const c = P => Math.round(Math.cos(P.q * Math.PI / 180) * 1000) / 1000;
      return { chart: ch, dur: () => 2,
        draw(t, P) { x = -2.5 + 2 * t; q = P.q * Math.PI / 180; const ax = x, ay = .9, dx = Math.cos(q), dy = Math.sin(q); R.crate.position.x = x; R.arrow.vec(ax + dx * .55, ay + dy * .55, .62, dx * 1.6, dy * 1.6); along.vec(ax, 2.95, 0, c(P) * 1.6, 0); rope.join(ax + dx * .5, ay + dy * .5, ax + dx * 1.75, ay + dy * 1.75, .62); pal.g.visible = Math.abs(c(P)) > .6; C.work(pal, { at: [ax + dx * 1.7, ay + dy * 1.7, .62], face: dx > 0 ? Math.PI : 0, spread: .08, walking: true, effort: -.15 }); ch.draw([['Work by rope', 50 * c(P) * 2 * t, c(P) >= 0 ? '#3ee0c4' : '#ff5d73']], 200, 'J'); },
        read: (t, P, done) => { const w = 50 * c(P) * 2 * t; return [{ w: F(w, 0) + ' J', a: F(50 * c(P), 0) + ' N', c: F(c(P), 2), t: c(P) > 0 ? 'positive' : c(P) < 0 ? 'negative' : 'zero' }, done ? 'rest' : 'info', c(P) > 0 ? 'Positive work' : c(P) < 0 ? 'Negative work' : 'Zero work', c(P) === 0 ? 'The force has no part along the motion.' : `W = 50 × 4 × ${F(c(P), 2)} = ${F(200 * c(P), 0)} J for the full run.`]; },
        labels: [C.label(() => '50 N', () => [x + Math.cos(q) * 2.2, .9 + Math.sin(q) * 2.2, .62], 'amber', 3), C.label(() => Math.abs(Math.cos(q)) < .01 ? 'Along motion: 0 N' : 'Along motion', () => [x, 3.2], 'cyan')] };
    }
  });

  C.activity({
    nav: 'Lift and carry', title: 'When do your arms do work?', env: 'site', cam: { w: 9, h: 4.6 },
    explain: 'A worker lifts a box, carries it at the same height, then puts it down. Watch the work done by the lifting force in each stage.',
    params: [range('m', 'Mass of box', 5, 25, 5, 10, 'kg'), range('h', 'Lift height', .5, 1.5, .5, 1, 'm', 1)],
    reads: { w: 'Total work by arms', s: 'Stage', f: 'Upward force', n: 'Work in this stage' },
    steps: ['Predict the work in each stage.', 'Why is carrying different from lifting?', 'Double the mass.'],
    remember: ['Lifting: force up, motion up, positive work = mgh.', 'Level carrying: force up, motion sideways, zero work.', 'Lowering: negative work.'],
    note: 'g is taken as 10 m/s². Muscles still get tired while carrying, but the upward force does no mechanical work on the box.',
    auto: [[{ m: 10, h: 1 }, 'Lift, carry, lower: the total comes to zero.'], [{ m: 20, h: 1.5 }, 'Heavier and higher: more work while lifting.']],
    make(root) {
      const man = C.person(root), box = C.crate(root, .6), up = C.arrow(root, K.AMBER, .06), ch = C.bars('Work in each stage'); let x = -2, y = 0, S = 0, W = 0;
      return { chart: ch, dur: () => 6,
        draw(t, P) { const l = Math.min(1, t / 2), c = Math.min(1, Math.max(0, (t - 2) / 2)), d = Math.min(1, Math.max(0, (t - 4) / 2)); S = t < 2 ? 0 : t < 4 ? 1 : 2; W = P.m * C.G * P.h; x = -2.2 + 3.6 * c; y = P.h * (l - d); /* hands clasp the side faces: near the top when the box is low, near the bottom when it is high */
          C.work(man, { at: [x - .16, Math.min(Math.max(y + .1, 1.03), y + .55), 0], spread: .325, walking: c > 0 && c < 1 }); box.position.set(x, y, 0); up.vec(x, y + .72, 0, 0, P.m * .045); ch.draw([['Lift', W * l, '#3ee0c4'], ['Carry', 0, '#5aa8ff'], ['Lower', -W * d, '#ff5d73']], 375, 'J'); this.n = [W * l, 0, -W * d]; },
        read(t, P, done) { const n = this.n || [0, 0, 0]; return [{ w: F(n[0] + n[2], 0) + ' J', s: ['Lifting', 'Carrying', 'Lowering'][S], f: F(P.m * C.G, 0) + ' N', n: F(n[S], 0) + ' J' }, done ? 'rest' : 'motion', done ? 'Total work = 0 J' : ['Positive work', 'Zero work', 'Negative work'][S], done ? 'Work done while lifting was cancelled while lowering.' : ['Force and motion both point up.', 'Force is up, motion is sideways.', 'Force is up, motion is down.'][S]]; },
        labels: [C.label(() => ['Lifting', 'Carrying', 'Lowering'][S], () => [x, y + 1.9], 'cyan', 3)] };
    }
  });

  C.missions(push, [
    ['Do exactly 120 J of work using a 40 N force.', P => P.f === 40 && P.s === 3, { f: 40, s: 3 }],
    ['Do 420 J over a distance of 6 m.', P => P.f === 70 && P.s === 6, { f: 70, s: 6 }],
    ['Do 500 J with the largest force available.', P => P.f === 100 && P.s === 5, { f: 100, s: 5 }],
    ['Do twice the work of 30 N over 4 m, using 80 N.', P => P.f === 80 && P.s === 3, { f: 80, s: 3 }],
    ['Do 560 J of work.', P => P.f * P.s === 560, { f: 80, s: 7 }]
  ], { defs: { f: 20, s: 1 } });
})();
