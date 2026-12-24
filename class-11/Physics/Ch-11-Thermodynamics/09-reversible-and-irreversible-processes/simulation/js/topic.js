/* Unit 9: Reversible and irreversible processes */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, RT = 2494, pr = v => RT / v, exp = P => { let s = 0; const d = (P.r - 1) * 10 / P.n; for (let i = 1; i <= P.n; i++) s += pr(10 + i * d) * d; return s; }, com = P => { let s = 0; const d = (P.r - 1) * 10 / P.n; for (let i = 0; i < P.n; i++) s += pr(10 + i * d) * d; return s; }, id = P => RT * Math.log(P.r), step = {
    nav: 'Step by step', title: 'Small steps lose less', env: 'lab', cam: { w: 6.8, h: 5, target: [.3, 2.05, 0], dir: [.1, .14, 1] },
    explain: 'A gas lifts a load. Take the load off in one piece: the piston jumps, and little work is done. Take it off in many small pieces: more work is done. Then put it back in the same steps. Only with endless tiny steps do you get everything back.',
    params: [choice('n', 'Number of steps', [[1, '1'], [2, '2'], [4, '4'], [10, '10'], [50, '50']], 2), range('r', 'Expand to', 2, 4, 1, 3, 'times')],
    reads: { a: 'Work of the gas, out', b: 'Work needed, back', l: 'Lost as heat', b1: 'Best possible' },
    steps: ['Use 1 step, then 10 steps.', 'Compare the two work values.', 'Why would a perfect process take forever?'],
    remember: ['Reversible: system and surroundings can both return, nothing remains changed.', 'It must go through equilibrium states, without friction.', 'Reversible work is the largest a gas can give and the smallest it needs.', 'All real processes are irreversible, some only a little.'],
    note: '1 mol at 300 K in contact with a large bath, 10 L at the start. In each step the outside pressure jumps to its next value. For 50 steps the load is drawn as 10 discs.',
    auto: [[{ n: 1, r: 3 }, '1 step: 1.66 kJ out, 4.99 kJ back.'], [{ n: 4, r: 3 }, '4 steps: the gap shrinks.'], [{ n: 50, r: 3 }, '50 steps: almost 2.74 kJ both ways.']],
    make(root) {
      const X = -.6, o = C.gcyl(root, X, .7, .85, 3.1, 40), wt = Array.from({ length: 10 }, () => add(root, K.cyl(.42, .42, 1, 36), M.paint(0xd9483b))), sh = add(root, K.rbox(1, .08, .9, .02), M.wood(), [1.7, 1, 0]), ch = C.pv('Steps and curve'); add(root, K.cyl(1.15, 1.2, .66, 44), M.satin(0x2f6f9f), [X, .33, 0]); add(root, K.cyl(.05, .05, 1, 12), M.metal(), [1.7, .5, 0]); add(root, K.cyl(.4, .45, .06, 28), M.dark(), [1.7, .03, 0]); let S = {};
      return { chart: ch, dur: () => 9, draw(t, P) { const D = (P.r - 1) * 10, d = D / P.n, bk = t > 4.5, w = bk ? K.clamp((t - 4.7) / 4, 0, 1) : K.clamp((t - .2) / 4, 0, 1), k = w * P.n, i = Math.min(P.n - 1, Math.floor(k)), f = w >= 1 ? 1 : K.smooth((k - i) / Math.min(.9, .25 + P.n * .02)), v = bk ? 10 + D - (i + f) * d : 10 + (i + f) * d, m = Math.min(10, P.n), q = bk ? Math.min(m, Math.ceil((i + (w > 0 ? 1 : 0)) * m / P.n)) : m - Math.min(m, Math.ceil((i + (w > 0 ? 1 : 0)) * m / P.n)); o.put({ h: v * .062, u: .4, n: 40, s: t * .8, rodLen: 0 }); const hh = 1 / m * .75; let y = o.top, z = 1.04; wt.forEach((g, j) => { g.visible = j < m; g.scale.y = hh * .94; if (j < q) { g.position.set(X, y + hh / 2, 0); y += hh; } else { g.position.set(1.7, z + hh / 2, 0); z += hh; } }); const po = pr(bk ? 10 + D - (i + 1) * d : 10 + (i + 1) * d), sE = [[10, pr(10)]], sC = [[10 + D, pr(10 + D)]]; for (let j = 1; j <= P.n; j++) { const a = 10 + (j - 1) * d, b = a + d; sE.push([a, pr(b)], [b, pr(b)]); const c = 10 + D - (j - 1) * d, e = c - d; sC.push([c, pr(e)], [e, pr(e)]); } S = { v, bk, y }; ch.draw({ x1: 40, y1: 300, nx: 4, ny: 6, paths: [[[...sE, ...sC], null, null, 'rgba(255,125,110,.22)'], [sE, '#3ee08a', null, null, 'out'], bk ? [sC, '#ff7d6e', null, null, 'back'] : [[], '#ff7d6e'], [C.curve(pr, 10, 10 + D), '#ffffff', [6, 8], null, 'reversible']], dots: [[v, Math.min(pr(v), 300), '#ffd24a']] }); },
        read: (t, P) => [{ a: F(exp(P) / 1e3, 2) + ' kJ', b: F(com(P) / 1e3, 2) + ' kJ', l: F((com(P) - exp(P)) / 1e3, 2) + ' kJ', b1: F(id(P) / 1e3, 2) + ' kJ' }, t < 8.7 ? 'motion' : 'rest', P.n >= 50 ? 'Almost reversible' : P.n >= 10 ? 'Better, still a loss' : 'Clearly irreversible', `Reversible: RT ln ${P.r} = ${F(id(P), 0)} J. With ${P.n} step${P.n > 1 ? 's' : ''}: ${F(exp(P), 0)} J out, ${F(com(P), 0)} J back.`],
        labels: [C.label(() => S.bk ? 'back: load is put on' : 'out: load is taken off', () => [X, S.y, .3], 'amber', 3, 24), C.label('bath 300 K', () => [X, .35, 1.2], 'cyan', 2, 0)] };
    }
  };
  C.activity(step);

  C.activity({
    nav: 'Into the vacuum', title: 'Free expansion', env: 'studio', cam: { w: 7.8, h: 4.4, target: [0, 1.7, 0], dir: [.08, .14, 1] },
    explain: 'A gas fills one part of a box, the rest is empty. Open the door: the gas rushes in. It pushes nothing, so it does no work. No heat passes either. So its temperature stays the same. And yet something is lost: the chance to do work.',
    params: [range('r', 'Whole box is', 2, 4, 1, 2, 'times larger'), range('T', 'Temperature', 200, 500, 50, 300, 'K')],
    reads: { w: 'Work done', t: 'Temperature', p: 'Pressure', l: 'Work that was missed' },
    steps: ['Open the door and watch the temperature.', 'How much work would bring the gas back?', 'Is it on the isotherm during the rush?'],
    remember: ['Free expansion: W = 0, Q = 0, ΔU = 0.', 'For an ideal gas T stays the same.', 'Between start and end there are no equilibrium states, so no line can be drawn.', 'To restore it you must do work RT ln r and remove heat: irreversible.'],
    note: '1 mol of an ideal gas in an insulated box, first part 20 L. A real gas would cool a little.',
    auto: [[{ r: 2, T: 300 }, 'Twice the volume: same 300 K, half the pressure.'], [{ r: 4, T: 300 }, 'Four times: a quarter of the pressure.'], [{ r: 4, T: 500 }, 'The hotter the gas, the more work is missed.']],
    make(root) {
      C.bench(root, 7, .7, 1.8); const g = C.gas(root, 60, 0xffffff, .065), W = 6.2, dr = add(root, K.box(.08, 1.7, 1.36), M.satin(0xd9302b)), ch = C.pv('Start and end, no path between'), fo = M.satin(0xf4e6b8); add(root, K.box(W, 1.7, 1.4), C.TUBE(), [0, 1.58, 0]).castShadow = false; add(root, K.box(W + .3, .1, 1.6), fo, [0, .74, 0]); add(root, K.box(W + .3, 1.85, .12), fo, [0, 1.6, -.8]); for (const s of [-1, 1]) add(root, K.box(.14, 1.85, 1.6), fo, [s * (W / 2 + .1), 1.6, 0]); let S = {};
      return { chart: ch, dur: () => 8, draw(t, P) { const x = -W / 2 + W / P.r, o = K.smooth((t - 1.7) / 1.3), v = 20 * (1 + (P.r - 1) * o); g.put(60, [-W / 2, x - .05 + (W / 2 - x) * o, .8, 2.42, -.66, .66], t * Math.sqrt(P.T / 300)); C.heatc((P.T - 100) / 450, g.material.color); dr.position.set(x, 1.58 + 1.8 * K.smooth((t - 1.3) / .5), 0); S = { x, v, o, p: C.R * P.T / v }; ch.draw({ x1: 80, y1: 250, nx: 4, ny: 5, paths: [[C.curve(q => C.R * P.T / q, 18, 80), '#40639a', [6, 8], null, 'isotherm ' + P.T + ' K']], dots: [[20, C.R * P.T / 20, '#5ab0ff', 'start'], ...(o >= 1 ? [[20 * P.r, C.R * P.T / 20 / P.r, '#ffd24a', 'end']] : [])] }); },
        read: (t, P) => [{ w: '0', t: P.T + ' K', p: S.o > 0 && S.o < 1 ? 'not defined' : F(C.R * P.T / (S.o >= 1 ? 20 * P.r : 20), 0) + ' kPa', l: F(C.R * P.T * Math.log(P.r) / 1e3, 2) + ' kJ' }, S.o > 0 && S.o < 1 ? 'motion' : 'rest', S.o <= 0 ? 'Equilibrium behind the door' : S.o < 1 ? 'The rush: no equilibrium' : 'New equilibrium, same temperature', `Q = 0 and W = 0, so ΔU = 0. Missed: 8.314 × ${P.T} × ln ${P.r} = ${F(C.R * P.T * Math.log(P.r), 0)} J.`],
        labels: [C.label(() => S.o <= 0 ? 'vacuum' : '', () => [(S.x + W / 2) / 2, 1.6, .7], 'cyan', 2, 0), C.label(() => F(S.v, 0) + ' L', () => [-2.2, 2.45, .7], 'amber', 3, 16)] };
    }
  });

  const h0 = 2.1, gE = 4.2, e0 = .72, ball = t => { let v = Math.sqrt(2 * gE * h0), tt = v / gE; if (t < tt) return h0 - gE * t * t / 2; t -= tt; for (let i = 0; i < 40; i++) { v *= e0; tt = 2 * v / gE; if (tt < .03) return 0; if (t < tt) return v * t - gE * t * t / 2; t -= tt; } return 0; };
  C.activity({
    nav: 'Film backwards', title: 'Can you tell the direction?', env: 'park', cam: { w: 6.6, h: 4.4, target: [0, 1.75, 0], dir: [.08, .16, 1] },
    explain: 'Play a film of an event backwards. If it still looks natural, the event is nearly reversible. If it looks like magic, the event is irreversible. A swinging pendulum, a bouncing ball, a drop of ink: test them.',
    params: [choice('k', 'Film of', [[0, 'A pendulum'], [1, 'A bouncing ball'], [2, 'Ink in water']], 1), choice('d', 'Play it', [[1, 'Forwards'], [-1, 'Backwards']], 1)],
    reads: { l: 'Looks', e: 'Ordered energy', r: 'Kind of event', w: 'Why' },
    steps: ['Play the pendulum both ways.', 'Play the ball backwards.', 'Think of three more films that look wrong backwards.'],
    remember: ['Friction, impact, mixing and heat flow are irreversible.', 'Energy is conserved in both directions: the first law sees no difference.', 'The second law gives time its direction.', 'Even a pendulum stops in the end: perfectly reversible does not exist.'],
    note: 'The pendulum is shown without air resistance. Falling is shown in slow motion. The ink is a model of random walks.',
    auto: [[{ k: 0, d: -1 }, 'Pendulum backwards: nobody notices.'], [{ k: 1, d: 1 }, 'Ball forwards: it loses height at every bounce.'], [{ k: 1, d: -1 }, 'Ball backwards: it jumps higher and higher. Magic!'], [{ k: 2, d: -1 }, 'Ink backwards: it gathers into a drop. Never seen!']],
    make(root) {
      const A = C.group(root), B = C.group(root), D = C.group(root), ba = add(B, new T.SphereGeometry(.24, 32, 24), M.paint(0xf08a24)), bo = add(A, new T.SphereGeometry(.22, 32, 24), M.metal(0xd8a840, .3)), rp = C.stick(A, M.dark(), .015), dr0 = Array.from({ length: 260 }, (_, i) => { const y = 1 - 2 * (i + .5) / 260, r = Math.sqrt(1 - y * y), a = i * 2.39996, q = .17 * Math.cbrt(C.rnd(i, 5.5)); return [r * Math.cos(a) * q, y * q, r * Math.sin(a) * q]; }), ink = C.dots(D, 260, 0x3a2bd6, .035); add(B, K.rbox(3.4, .2, 1.4, .04), M.wood(), [0, .6, 0]); add(B, K.rbox(3, .5, 1.1, .04), M.satin(0x566274), [0, .25, 0]); for (const s of [-1, 1]) add(A, K.cyl(.05, .05, 3.4, 12), M.wood(), [s * 1.7, 1.7, -.2]); add(A, K.box(3.6, .1, .12), M.wood(), [0, 3.4, -.1]); C.bench(D, 4, .6, 1.8); C.tank(D, 3, 1.9, 1.4, 0, .6); C.pool(D, C.liq(0x8fd0f0, .35)).put(-1.47, 1.47, .67, 2.25, 1.36); let S = {};
      return { dur: () => 8, draw(t, P) { const u = P.d > 0 ? t : 8 - t; A.visible = P.k === 0; B.visible = P.k === 1; D.visible = P.k === 2; if (P.k === 0) { const a = .55 * Math.cos(u * Math.PI); bo.position.set(Math.sin(a) * 2.3, 3.35 - Math.cos(a) * 2.3, 0); rp.to([0, 3.35, 0], bo.position.toArray()); } if (P.k === 1) ba.position.set(-1.2 + u * .3, .94 + ball(u), 0); const q = Math.min(1, u / 7), s0 = Math.sqrt(q); if (P.k === 2) ink.set(260, i => { const s = Math.sqrt(q), f = (j, c, w) => { const z = c + w * (C.rnd(i, 2.7 + j * 3.1) * 2 - 1) * s + dr0[i][j] * (1 - s); return z; }; return [f(0, 0, 1.4) + .03 * s0 * Math.sin(u * 2 + i), f(1, 1.46, .72), f(2, 0, .6)]; }); let en = 100; if (P.k === 1) { let v = 1, T0 = Math.sqrt(2 * h0 / gE), tt = T0; while (tt < u && v > .002) { v *= e0 * e0; tt += 2 * T0 * Math.sqrt(v); } en = v * 100; } S = { en, bad: P.d < 0 && P.k > 0 }; },
        read: (t, P) => [{ l: S.bad ? 'impossible' : 'natural', e: P.k === 2 ? '–' : F(S.en, 0) + '%', r: P.k ? 'irreversible' : 'nearly reversible', w: ['no friction', 'each impact makes heat', 'mixing by chance'][P.k] }, 'motion', S.bad ? 'This never happens' : P.k ? 'This happens every day' : 'Both directions look right', P.k === 0 ? 'No energy is spread, so time has no visible direction.' : P.k === 1 ? 'At each impact about half of the energy becomes heat in the ground and the ball.' : 'There are far more ways to be mixed than to be a drop.'],
        labels: [C.label(() => S.bad ? 'magic!' : '', () => [0, 3.1, .2], 'amber', 3, 10)] };
    }
  });
  C.missions(step, [
    ['Expand to 3 times the volume in one single step.', P => P.n === 1 && P.r === 3, { n: 1, r: 3 }],
    ['Come as close as possible to a reversible process, to 3 times the volume.', P => P.n === 50 && P.r === 3, { n: 50, r: 3 }],
    ['Get exactly half of the energy back: 1 step, work out = ½ of work back.', P => P.n === 1 && P.r === 2, { n: 1, r: 2 }],
    ['Find the greatest loss.', P => P.n === 1 && P.r === 4, { n: 1, r: 4 }],
    ['Get the most work out of the gas.', P => P.n === 50 && P.r === 4, { n: 50, r: 4 }]
  ], { defs: { n: 4, r: 2 } });
})();
