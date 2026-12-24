/* Unit 8: Projectile motion */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, TAU, D, num, sgn } = C, g0 = 9.8, cs = q => Math.cos(q * D), sn = q => Math.sin(q * D);
  const Rg = (v, q) => q >= 89.99 ? 0 : v * v * sn(2 * q) / g0, Ht = (v, q) => (v * sn(q)) ** 2 / 2 / g0, Tf = (v, q) => 2 * v * sn(q) / g0;
  const cannon = (root, at) => { const g = C.group(root), b = C.group(g); g.position.set(...at); add(b, K.cyl(.15, .19, 1, 28), M.metal(0x4a5666, .35), [.32, 0, 0], [0, 0, -Math.PI / 2]); add(b, new T.TorusGeometry(.15, .03, 12, 32), M.metal(0xe3b64a, .3), [.82, 0, 0], [0, Math.PI / 2, 0]); for (const z of [-.24, .24]) { add(g, new T.TorusGeometry(.22, .04, 12, 32), M.wood(), [-.02, -.06, z]); for (let i = 0; i < 4; i++) add(g, K.box(.42, .03, .03), M.wood(), [-.02, -.06, z], [0, 0, i * Math.PI / 4]); } g.aim = q => { b.rotation.z = q * D; }; return g; };
  const K1 = .205, O1 = [-4.35, .34];
  const shot = {
    nav: 'Launch angle', title: 'Range, height and time of flight', env: 'park', cam: { w: 11, h: 5.9, target: [0, 2.1, 0], dir: [.03, .1, 1] },
    explain: 'The ball keeps its sideways velocity and gains 9.8 m/s downwards every second. Change speed and angle and find what decides the range, the height and the time in the air.',
    params: [range('v', 'Launch speed u', 10, 20, 2, 20, 'm/s'), range('q', 'Launch angle θ', 10, 90, 5, 30, '°'), choice('c', 'Compare with 90° − θ', [[0, 'No'], [1, 'Yes']], 1)],
    reads: { R: 'Range u² sin 2θ ÷ g', H: 'Height u² sin²θ ÷ 2g', T: 'Time 2u sin θ ÷ g', v: 'Velocity now' },
    steps: ['Find the angle of greatest range.', 'Compare 30° with 60°. What is equal and what is not?', 'What are v and a at the highest point?'],
    remember: ['aₓ = 0, aᵧ = −g. So vₓ = u cos θ stays the same and vᵧ = u sin θ − gt.', 'Path: y = x tan θ − gx²/(2u² cos²θ), a parabola.', 'T = 2u sin θ/g, H = u² sin²θ/2g, R = u² sin 2θ/g.', 'R is greatest at 45°. Angles θ and 90° − θ give equal ranges.', 'At the top vᵧ = 0, but the acceleration is still g.'],
    note: 'No air resistance. The ball lands at the height it was fired from.',
    auto: [[{ v: 20, q: 30, c: 1 }, '30° and 60°: same range, different heights.'], [{ v: 20, q: 45, c: 0 }, '45°: the greatest range, 40.8 m.'], [{ v: 10, q: 45, c: 0 }, 'Half the speed: a quarter of the range.'], [{ v: 20, q: 90, c: 0 }, 'Straight up: greatest height, no range.']],
    make(root) {
      const gun = cannon(root, [O1[0], O1[1], 0]), b = C.ball(root, 0xd9483b, .12), gh = C.dots(root, 90, 0xffffff, .02), tr = C.dots(root, 120, 0xffc22e, .03), v = C.vec3(root, 0xffc22e, .05).over(), vx = C.vec3(root, 0xff6b5c, .04).over(), vy = C.vec3(root, 0x2f7df0, .04).over(), ru = C.scale(root, false, [O1[0], .06, 1]), rv = C.scale(root, true, [O1[0] - .62, O1[1], -.4]), fR = C.flag(root, 0x3a8f5b, .8), graph = C.graph('Range against launch angle'); ru.set(K1, 41); rv.set(K1, 20); let P0 = null, q = 0, w = [1, 0], o = [0, 0]; const at = (P, a, t) => [O1[0] + P.v * cs(a) * t * K1, O1[1] + (P.v * sn(a) * t - .5 * g0 * t * t) * K1];
      return { chart: graph, dur: P => Tf(P.v, P.q) * 1.25 + .4, draw(t, P) { P0 = P; const e = Tf(P.v, P.q); q = Math.min(e, t / 1.25); o = at(P, P.q, q); w = [P.v * cs(P.q), P.v * sn(P.q) - g0 * q]; gun.aim(P.q); b.position.set(o[0], o[1], 0); tr.set(Math.floor(q / .045) + 1, i => [...at(P, P.q, i * .045), 0]); const c = 90 - P.q, tc = Tf(P.v, c); gh.set(P.c && c > 0 && c !== P.q ? 90 : 0, i => [...at(P, c, tc * i / 89), 0]); const s = .06, z = .16; v.to([o[0], o[1], z], [o[0] + w[0] * s, o[1] + w[1] * s, z]); vx.to([o[0], o[1], z], [o[0] + w[0] * s, o[1], z]); vy.to([o[0], o[1], z], [o[0], o[1] + w[1] * s, z]); fR.position.set(O1[0] + Rg(P.v, P.q) * K1, .02, -.3); fR.visible = P.q < 88;
          graph.draw({ x0: 0, x1: 90, y0: 0, y1: 45, nx: 6, ny: 3, xl: 'angle (°)', yl: 'range (m)', lines: [[k => Rg(P.v, k), '#ffd24a', 'range']], dots: [[P.q, Rg(P.v, P.q), '#ffffff']].concat(P.c ? [[90 - P.q, Rg(P.v, 90 - P.q), '#9db0ce']] : []) }); },
        read: (t, P, done) => { const top = Math.abs(w[1]) < .35; return [{ R: F(Rg(P.v, P.q), 1) + ' m', H: F(Ht(P.v, P.q), 1) + ' m', T: F(Tf(P.v, P.q), 2) + ' s', v: C.ij(...w) + ' m/s' }, done ? 'rest' : 'info', done ? (P.q === 90 ? 'Lands where it started' : `Lands ${F(Rg(P.v, P.q), 1)} m away`) : top ? 'Highest point' : w[1] > 0 ? 'Rising' : 'Falling', top ? 'vᵧ is zero here, but the acceleration is still 9.8 m/s² downwards.' : `The sideways part stays ${F(P.v * cs(P.q), 1)} m/s all the way.`]; },
        labels: [C.label('v', () => [o[0] + w[0] * .06, o[1] + w[1] * .06, .16], 'amber', 3, 8), C.label(() => P0.q < 88 ? F(Rg(P0.v, P0.q), 1) + ' m' : '', () => [O1[0] + Rg(P0.v, P0.q) * K1, .75, -.3], 'cyan', 2, 8), C.label(() => P0.c && P0.q !== 45 && P0.q < 90 ? (90 - P0.q) + '°' : '', () => [O1[0] + Rg(P0.v, 90 - P0.q) * K1 / 2, O1[1] + Ht(P0.v, 90 - P0.q) * K1, 0], undefined, 1, 12)] };
    }
  };
  C.activity(shot);

  const fit = P => Math.min(4.2 / P.h, 6.6 / Math.max(1, P.u * Math.sqrt(2 * P.h / g0)));
  C.activity({
    nav: 'Drop or throw', title: 'Which ball lands first?', env: 'sea', cam: { w: 11, h: 5.9, target: [.2, 2.25, 0], dir: [.05, .1, 1] },
    explain: 'One ball is dropped from a cliff. At the same moment another is thrown sideways. Lines join the two balls at equal times. Look at their heights.',
    params: [range('h', 'Height of the cliff', 5, 80, 5, 45, 'm'), range('u', 'Sideways speed', 0, 20, 5, 15, 'm/s')],
    reads: { t: 'Time to fall √(2h ÷ g)', x: 'Sideways distance ut', v: 'Speed on landing', q: 'Angle below horizontal' },
    steps: ['Guess which ball lands first, then run.', 'Double the sideways speed. Does the time change?', 'How should h change to double the time?'],
    remember: ['Horizontal: x = ut (no acceleration). Vertical: y = ½gt² (as if dropped).', 'Time of fall depends only on the height.', 'Landing speed = √(u² + 2gh).', 'Both balls have the same acceleration g and the same vᵧ at every moment.'],
    note: 'No air resistance. The rulers rescale when the numbers change.',
    auto: [[{ h: 45, u: 15 }, 'They land together after 3.03 s.'], [{ h: 45, u: 20 }, 'Thrown faster: farther, but the same time.'], [{ h: 80, u: 15 }, 'Higher cliff: more time.'], [{ h: 5, u: 20 }, 'Low cliff: about 1 s.']],
    make(root) {
      C.sea(root); const X0 = -3.3, cl = add(root, K.box(2.2, 1, 2), M.rock ? M.rock() : M.matte(0x9a7a58)), top = add(root, K.rbox(2.24, .1, 2.04, .03), C.surface('grass', [2, 2])), man = C.person(root, 'student'), a = C.ball(root, 0x2f7df0, .12), b = C.ball(root, 0xd9483b, .12), da = C.dots(root, 12, 0x2f7df0, .055), db = C.dots(root, 12, 0xd9483b, .055), tr = C.dots(root, 100, 0xffffff, .018), li = Array.from({ length: 12 }, () => C.stick(root, 0xffffff, .007)), vx = C.vec3(root, 0xff6b5c, .04).over(), vy = C.vec3(root, 0x2f7df0, .04).over(), vy2 = C.vec3(root, 0x2f7df0, .04).over(), rx = C.scale(root, false, [X0, .05, 1.05]), ry = C.scale(root, true, [X0 - .8, 0, 1.05]); let P0 = null, q = 0, k = .1, e = 3, pa = [0, 0], pb = [0, 0]; man.g.scale.setScalar(.62);
      return { dur: P => Math.sqrt(2 * P.h / g0) * 1.4 + .6, draw(t, P) { P0 = P; k = fit(P); e = Math.sqrt(2 * P.h / g0); q = Math.min(e, t / 1.4); const H = P.h * k; cl.scale.y = H; cl.position.set(X0 - 1.32, H / 2, 0); top.position.set(X0 - 1.32, H, 0); man.put(X0 - .6, H + .04, 0, { face: 0, arms: [1.35, 1.2] }); man.walk(0, 0); const y = s => H - .5 * g0 * s * s * k + .1; pa = [X0, y(q)]; pb = [X0 + P.u * q * k, y(q)]; a.position.set(...pa, 0); b.position.set(...pb, P.u ? 0 : .3); const st = e / 6, n = Math.floor(q / st + 1e-6) + 1; da.set(n, i => [X0, y(i * st), 0]); db.set(n, i => [X0 + P.u * i * st * k, y(i * st), 0]); li.forEach((l, i) => { l.visible = false; if (i < n && P.u) l.to([X0, y(i * st), 0], [X0 + P.u * i * st * k, y(i * st), 0]); }); tr.set(Math.floor(q / e * 80) + 1, i => [X0 + P.u * i * e / 80 * k, y(i * e / 80), 0]); rx.set(k, Math.max(5, Math.ceil(P.u * e))); ry.set(k, P.h); const s = .035; vx.to([...pb, .1], [pb[0] + P.u * s, pb[1], .1]); vy.to([...pb, .1], [pb[0], pb[1] - g0 * q * s, .1]); vy2.to([...pa, .1], [pa[0], pa[1] - g0 * q * s, .1]); },
        read: (t, P, done) => { const w = g0 * e; return [{ t: F(e, 2) + ' s', x: F(P.u * e, 1) + ' m', v: F(Math.hypot(P.u, w), 1) + ' m/s', q: F(Math.atan2(w, P.u) / D, 0) + '°' }, done ? 'rest' : 'info', done ? 'Both land at ' + F(e, 2) + ' s' : `t = ${F(q, 1)} s: same height`, P.u ? `Sideways motion does not hold the red ball up. Both are falling at ${F(g0 * q, 1)} m/s.` : 'With no sideways speed both balls simply drop.']; },
        labels: [C.label('dropped', () => [pa[0], pa[1], 0], 'cyan', 2, 12), C.label(() => P0.u ? 'thrown' : '', () => [pb[0], pb[1], 0], 'amber', 3, 12)] };
    }
  });

  const K3 = .235, O3 = [-4, .4];
  C.activity({
    nav: 'Aim at a falling target', title: 'Aim straight at it, even though it drops', env: 'farm', cam: { w: 10.4, h: 6.3, target: [0, 2.45, 0], dir: [.03, .1, 1] },
    explain: 'A cannon points straight at a parcel hanging from a balloon. The parcel is let go at the instant of firing. Will the ball pass above it, below it, or hit it?',
    params: [range('v', 'Speed of the ball', 10, 30, 2, 20, 'm/s'), range('d', 'Distance to the parcel', 12, 32, 4, 24, 'm'), range('h', 'Height of the parcel', 6, 20, 2, 16, 'm'), choice('g', 'Gravity', [[1, 'On'], [0, 'Off']], 1)],
    reads: { q: 'Aim angle', t: 'Time to meet, L ÷ v', f: 'Both have fallen by ½gt²', y: 'Meeting height' },
    steps: ['Predict the result, then fire.', 'Switch gravity off. Then switch it on again.', 'What goes wrong when the ball is too slow?'],
    remember: ['The ball falls ½gt² below its line of aim. The parcel falls ½gt² below its hook. The two drops are equal.', 'So the ball always hits, at any speed that lets it arrive before reaching the ground.', 'Seen from the parcel, the ball comes in a straight line at constant speed.'],
    note: 'No air resistance. The white dotted line is the line of aim.',
    auto: [[{ v: 20, d: 24, h: 16, g: 1 }, 'A hit: both fall the same amount.'], [{ v: 20, d: 24, h: 16, g: 0 }, 'No gravity: a straight-line hit.'], [{ v: 30, d: 24, h: 16, g: 1 }, 'Faster ball: a hit higher up.'], [{ v: 10, d: 24, h: 16, g: 1 }, 'Too slow: it lands before getting there.']],
    make(root) {
      const gun = cannon(root, [O3[0], O3[1], 0]), b = C.ball(root, 0xd9483b, .12), box = C.crate(root, .3), bal = C.group(root), ln = C.dots(root, 50, 0xffffff, .02), tr = C.dots(root, 100, 0xffc22e, .03), d1 = C.vec3(root, 0x2f7df0, .035), d2 = C.vec3(root, 0x2f7df0, .035), boom = add(root, new T.TorusGeometry(.3, .035, 12, 40), M.glow(0xffc22e, 2)), rx = C.scale(root, false, [O3[0], .06, 1]); add(bal, new T.SphereGeometry(.42, 32, 24), M.paint(0xe0a92e), [0, .85, 0]); add(bal, new T.ConeGeometry(.07, .12, 16), M.paint(0xe0a92e), [0, .42, 0]); C.stick(bal, M.dark(), .01).to([0, .16, 0], [0, .4, 0]); rx.set(K3, 32); let P0 = null, S = {}, q = 0, o = [0, 0], c = [0, 0];
      const calc = P => { const L = Math.hypot(P.d, P.h), t = L / P.v, g = P.g ? g0 : 0, land = g ? 2 * P.v * (P.h / L) / g : 1e9, hit = t < land - 1e-6; return { L, t, g, hit, e: hit ? t : land, c: P.d / L, s: P.h / L }; };
      return { dur: P => calc(P).e * 1.8 + 1.1, draw(t, P) { P0 = P; S = calc(P); q = K.clamp((t - .4) / 1.8, 0, S.e); const f = .5 * S.g * q * q, X = x => O3[0] + x * K3, Yy = y => O3[1] + y * K3; o = [X(P.v * S.c * q), Yy(P.v * S.s * q - f)]; c = [X(P.d), Yy(Math.max(0, P.h - f))]; gun.aim(Math.atan2(P.h, P.d) / D); b.position.set(...o, 0); box.position.set(c[0], c[1] - .15, 0); bal.position.set(X(P.d), Yy(P.h), 0); ln.set(50, i => [X(P.d * i / 49), Yy(P.h * i / 49), 0]); tr.set(Math.floor(q / .03) + 1, i => { const s = i * .03; return [X(P.v * S.c * s), Yy(P.v * S.s * s - .5 * S.g * s * s), 0]; }); d1.to([o[0], Yy(P.v * S.s * q), .1], [o[0], o[1], .1]); d2.to([X(P.d) + .3, Yy(P.h), .1], [X(P.d) + .3, c[1], .1]); boom.visible = S.hit && q >= S.t - 1e-6; boom.position.set(...o, .1); },
        read: (t, P, done) => { const f = .5 * S.g * S.t ** 2; return [{ q: F(Math.atan2(P.h, P.d) / D, 1) + '°', t: F(S.t, 2) + ' s', f: S.hit ? F(f, 1) + ' m' : 'not reached', y: S.hit ? F(P.h - f, 1) + ' m' : 'no hit' }, done ? (S.hit ? 'rest' : 'motion') : 'info', done ? (S.hit ? 'Hit!' : 'The ball lands first') : 'Both have fallen ' + F(.5 * S.g * q * q, 1) + ' m', S.hit ? 'The two blue arrows are always equal, so the ball and the parcel meet.' : 'The ball reaches the ground before it covers the distance. Use a higher speed.']; },
        labels: [C.label(() => q > .5 && P0.g ? F(.5 * S.g * q * q, 1) + ' m' : '', () => [O3[0] + P0.d * K3 + .35, (O3[1] + P0.h * K3 + c[1]) / 2, .1], 'cyan', 2, 0), C.label('line of aim', () => [O3[0] + P0.d * K3 * .55, O3[1] + P0.h * K3 * .55, 0], undefined, 1, 16)] };
    }
  });
  C.missions(shot, [
    ['Get the greatest possible range.', P => P.v === 20 && P.q === 45, { v: 20, q: 45 }],
    ['At 20 m/s, match the range of a 30° shot with a different angle.', P => P.v === 20 && P.q === 60, { v: 20, q: 60 }],
    ['Stay in the air as long as possible.', P => P.v === 20 && P.q === 90, { v: 20, q: 90 }],
    ['Land exactly 20 m away.', P => Math.abs(Rg(P.v, P.q) - 20) < .05, { v: 14, q: 45 }],
    ['At 20 m/s, rise to a quarter of the greatest height.', P => P.v === 20 && P.q === 30, { v: 20, q: 30 }]
  ], { defs: { v: 12, q: 20, c: 0 } });
})();
