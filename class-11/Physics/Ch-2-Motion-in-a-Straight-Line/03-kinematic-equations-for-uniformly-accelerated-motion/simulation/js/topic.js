/* Unit 3: Kinematic equations for uniformly accelerated motion */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, TAU, num, sgn } = C;
  C.activity({
    nav: 'Build the equations', title: 'Three equations from one shape', env: 'studio', cam: { w: 13.8, h: 6.3, target: [0, 2.5, 0], dir: [.04, .2, 1] },
    explain: 'The slab is the space under a v–t graph. Its area is the displacement: a blue rectangle ut plus a gold triangle ½at². The car below covers exactly that distance.',
    params: [range('u', 'Initial velocity u', 0, 10, 1, 4, 'm/s'), range('a', 'Acceleration a', 0, 4, .5, 2, 'm/s²', 1), range('T', 'Time t', 1, 5, .5, 4, 's', 1)],
    reads: { v: 'v = u + at', s: 's = ut + ½at²', q: 'v² − u²', r: '2as' },
    steps: ['Run it. Name the area of each colour.', 'Set u = 0 and double t. By what factor does s grow?', 'Compare v² − u² with 2as every time.'],
    remember: ['v = u + at (slope of the v–t graph).', 's = ut + ½at² (area under it).', 'v² = u² + 2as (no time in it).', 's = ½(u + v)t. All of these need constant acceleration.', 'If it starts at x₀, then x = x₀ + ut + ½at².'],
    note: 'The road ruler rescales so the whole trip fits.',
    auto: [[{ u: 4, a: 2, T: 4 }, 'Rectangle 16 m + triangle 16 m = 32 m.'], [{ u: 0, a: 2, T: 4 }, 'From rest: only the triangle.'], [{ u: 8, a: 0, T: 4 }, 'No acceleration: only the rectangle.'], [{ u: 5, a: 4, T: 5 }, 'Large a: the triangle wins.']],
    make(root) {
      C.road(root, 1.9, 40, 1); const tr = C.track(root, -4.7, 10, 2.3), car = C.auto(root, 0xd9483b, .42, 'student'), GX = -5.2, KT = 1.18, KV = .105, GY = 1.05, GZ = -1.1;
      const gm = K.canvasTex(1200, 640, (g, w, h) => { g.fillStyle = '#0d1729'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a3c5e'; g.lineWidth = 2; g.fillStyle = '#9db0ce'; g.font = '600 36px system-ui,sans-serif'; for (let i = 0; i <= 5; i++) { g.beginPath(); g.moveTo(i * w / 5, 0); g.lineTo(i * w / 5, h); g.stroke(); } for (let v = 0; v <= 30; v += 5) { const y = h - v / 30 * h; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); if (v % 10 === 0 && v) g.fillText(v + ' m/s', 10, y + 36); } }); const GW = 5 * KT, GH = 30 * KV; root.add(K.mesh(new T.PlaneGeometry(GW, GH), new T.MeshBasicMaterial({ map: gm }), [GX + GW / 2, GY + GH / 2, GZ - .2], null, false)); add(root, K.rbox(GW + .14, GH + .14, .1, .03), M.satin(0x24334f), [GX + GW / 2, GY + GH / 2, GZ - .27]); for (const s of [0, 1]) add(root, K.cyl(.04, .04, 1.1, 10), M.metal(), [GX + .3 + s * (GW - .6), .5, GZ - .27]); for (let i = 1; i <= 5; i++) root.add(K.mesh(new T.PlaneGeometry(.36, .36), C.glyph(i + 's', '#ffffff'), [GX + i * KT, GY - .2, GZ + .1], null, false));
      const rect = add(root, new T.BoxGeometry(1, 1, .3).translate(.5, .5, 0), M.paint(0x2f7df0)), sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(1, 0); sh.lineTo(1, 1); sh.lineTo(0, 0); const tri = add(root, new T.ExtrudeGeometry(sh, { depth: .3, bevelEnabled: false }).translate(0, 0, -.15), M.paint(0xe0a92e)); rect.position.set(GX, GY, GZ); const bd = C.board(root, 4.5, 2.6, { legs: 1 }); bd.position.set(3.75, 2.75, -1.4);
      let q = 4, P0 = { u: 4, a: 2, T: 4 }, s1 = 0, s2 = 0; const graph = C.graph('Distance against time');
      return { chart: graph, dur: P => P.T + .5,
        draw(t, P) { P0 = P; q = Math.min(t, P.T); s1 = P.u * q; s2 = .5 * P.a * q * q; const s = s1 + s2, v = P.u + P.a * q, S = P.u * P.T + .5 * P.a * P.T ** 2; tr.fit(0, Math.max(5, S)); car.put(tr.X(s), 1); rect.visible = s1 > .001; rect.scale.set(Math.max(.001, q * KT), Math.max(.001, P.u * KV), 1); tri.visible = s2 > .001; tri.scale.set(Math.max(.001, q * KT), Math.max(.001, P.a * q * KV), 1); tri.position.set(GX, GY + P.u * KV, GZ);
          bd.set([[`v = ${F(P.u, 0)} + ${F(P.a, 1)} × ${F(q, 1)} = ${F(v, 1)} m/s`, .33, '#7ff0c8'], [`s = ${F(s1, 1)} + ${F(s2, 1)} = ${F(s, 1)} m`, .33, '#ffd57a'], [`v² − u² = ${F(v * v - P.u * P.u, 1)}`, .33, '#9cc8ff'], [`2as = ${F(2 * P.a * s, 1)}`, .33, '#9cc8ff']]);
          const y1 = [5, 10, 20, 40, 60, 100].find(k => k >= S - 1e-9); graph.draw({ x0: 0, x1: P.T, xd: 1, y0: 0, y1, yd: y1 < 10 ? 1 : 0, xl: 'time (s)', yl: 's (m)', lines: [[x => P.u * x + .5 * P.a * x * x, '#5fe0a0', 's', null, 0, q], [x => P.u * x, '#5aa8ff', 'ut', [10, 9], 0, q]], dots: [[q, s, '#ffffff']] }); },
        read: (t, P, done) => { const s = s1 + s2, v = P.u + P.a * q; return [{ v: F(v, 1) + ' m/s', s: F(s, 1) + ' m', q: F(v * v - P.u * P.u, 1) + ' m²/s²', r: F(2 * P.a * s, 1) + ' m²/s²' }, done ? 'rest' : 'info', done ? 'All three equations agree' : `t = ${F(q, 1)} s`, `Area = ${F(s1, 1)} + ${F(s2, 1)} = ${F(s, 1)} m, and the car has gone ${F(s, 1)} m.`]; },
        labels: [C.label(() => s1 > 1.2 && P0.u > 1 ? 'ut = ' + F(s1, 1) + ' m' : '', () => [GX + q * KT / 2, GY + P0.u * KV / 2, GZ + .2], 'cyan', 3, 0), C.label(() => s2 > 1.2 ? '½at² = ' + F(s2, 1) + ' m' : '', () => [GX + q * KT * .68, GY + P0.u * KV + P0.a * q * KV * .34, GZ + .2], 'amber', 3, 0)] };
    }
  });

  const PL = [['Earth', 10], ['Mars', 3.7], ['Moon', 1.6]];
  const calc = P => { const g = PL[P.p][1], tf = (P.u + Math.sqrt(P.u * P.u + 2 * g * P.h)) / g; return { g, tf, top: P.h + P.u * P.u / 2 / g, up: P.u / g, vf: P.u - g * tf }; };
  const fall = {
    nav: 'Throw and fall', title: 'Up, down and off the roof', env: 'canyon', cam: { w: 9.8, h: 5.9, target: [.5, 2.5, 0], dir: [.05, .12, 1] },
    explain: 'Throw a ball straight up from a roof. One equation covers the whole flight if you keep the signs: up is positive, so a = −g.',
    params: [range('u', 'Upward speed u', 0, 25, 5, 20, 'm/s'), range('h', 'Height of the roof', 5, 45, 5, 25, 'm'), choice('p', 'World', PL.map((p, i) => [i, `${p[0]}, g = ${p[1]}`]))],
    reads: { y: 'Height above ground', v: 'Velocity', m: 'Greatest height', T: 'Total time in air' },
    steps: ['Use u = 20 m/s and h = 25 m on Earth. Find the greatest height.', 'Solve 0 = 25 + 20t − 5t² for the total time.', 'Set u = 0 and h = 45 m. Compare the drop in each second.'],
    remember: ['Free fall: a = −g with up as positive, on the way up, at the top and on the way down.', 'At the top v = 0 but a is still −g.', 'Dropped from rest, distances in equal times are in the ratio 1 : 3 : 5 : 7 (Galileo).', 'Air resistance is left out.'],
    note: 'g on Earth is rounded to 10 m/s². The trail is spread sideways to show time; the ball moves straight up and down.',
    auto: [[{ u: 20, h: 25, p: 0 }, 'Up to 45 m, 5 s in the air.'], [{ u: 0, h: 45, p: 0 }, 'Dropped: 5, 15 and 25 m in successive seconds.'], [{ u: 20, h: 25, p: 2 }, 'On the Moon the same throw lasts far longer.'], [{ u: 10, h: 40, p: 0 }, 'It hits the ground at 30 m/s.']],
    make(root) {
      const pole = C.pole(root, -1.75, 4.6, .15), tw = add(root, new T.BoxGeometry(1.5, 1, 1.4).translate(0, .5, 0), C.surface('brick', [2, 3]), [-3, 0, 0]), slab = add(root, K.rbox(1.7, .1, 1.6, .03), M.satin(0xd8cdb8), [-3, 1, 0]), man = C.person(root, 'student', 0); man.g.scale.setScalar(.36); const ball = add(root, new T.SphereGeometry(.13, 32, 20), M.paint(0xd9483b)), sec = Array.from({ length: 34 }, () => add(root, new T.SphereGeometry(.075, 16, 12), M.glow(0xffd24a, .7))), tail = Array.from({ length: 80 }, () => { const m = add(root, new T.SphereGeometry(.022, 6, 5), new T.MeshBasicMaterial({ color: 0xffffff })); m.castShadow = false; return m; }), av = C.arrow(root, 0x3ee0c4, .055), ag = C.arrow(root, 0xffa52e, .055), peak = add(root, K.box(6.6, .012, .012), new T.MeshBasicMaterial({ color: 0x3ee0c4 }), [1.4, 0, 0]), graph = C.graph('Velocity against time'); peak.castShadow = false;
      const X0 = -.85, W = 5.2; let y = 0, v = 0, q = 0, P0 = { u: 20, h: 25, p: 0 }, c = calc(P0); const H = (P, t) => P.h + P.u * t - .5 * c.g * t * t;
      return { chart: graph, dur: P => { const d = calc(P); return d.tf / C.fast(d.tf, 7) + .4; },
        draw(t, P) { P0 = P; c = calc(P); pole.fit(c.top); q = Math.min(c.tf, t * C.fast(c.tf, 7)); y = Math.max(0, H(P, q)); v = P.u - c.g * q; tw.scale.y = pole.Y(P.h); slab.position.y = pole.Y(P.h) - .02; man.put(-2.75, pole.Y(P.h) + .03, 0, { face: 0, arms: 1.1 }); const Y = pole.Y(y), X = X0 + q / c.tf * W; ball.position.set(-1.25, Y + .13, .15); sec.forEach((s, i) => { s.visible = i <= q + 1e-6 && i <= c.tf + 1e-6; if (s.visible) s.position.set(X0 + i / c.tf * W, pole.Y(H(P, i)) + .13, 0); }); tail.forEach((s, i) => { const k = i / 79 * c.tf; s.visible = k <= q; if (s.visible) s.position.set(X0 + k / c.tf * W, pole.Y(Math.max(0, H(P, k))) + .13, 0); });
          av.vec(-1.02, Y + .13, .15, 0, v * .035); av.visible = Math.abs(v) > 2; ag.vec(-.78, Y + .13, .15, 0, -Math.max(.22, c.g * .06)); peak.position.y = pole.Y(c.top) + .13; peak.visible = P.u > 0 && q >= c.up;
          graph.draw({ x0: 0, x1: c.tf, xd: 1, y0: -40, y1: 40, xl: 'time (s)', yl: 'v (m/s)', lines: [[k => P.u - c.g * k, '#3ee0c4', 'slope = −g', null, 0, q]], dots: [[q, v, '#ffffff']] }); },
        read: (t, P, done) => [{ y: F(y, 1) + ' m', v: sgn(v) + ' m/s', m: F(c.top, 1) + ' m', T: F(c.tf, 2) + ' s' }, done ? 'rest' : 'info', done ? 'Lands after ' + F(c.tf, 2) + ' s at ' + F(-c.vf, 1) + ' m/s' : v > .4 ? 'Going up, slowing' : v < -.4 ? 'Coming down, speeding up' : 'v is almost 0', !P.u && !P.p ? 'Galileo: 5 m in the first second, 15 m in the next, 25 m in the third.' : `The orange arrow never changes: a = −${c.g} m/s² all the way.`],
        labels: [C.label(() => 'v = ' + sgn(v) + ' m/s', () => [-1.02, pole.Y(y) + .13, .15], 'cyan', 3, 26), C.label(() => peak.visible ? 'top ' + F(c.top, 1) + ' m' : '', () => [X0 + c.up / c.tf * W, pole.Y(c.top) + .13, 0], 'amber', 2, 8), C.label(() => 'one dot = 1 s' + (C.fast(c.tf, 7) > 1.05 ? ', shown ' + F(C.fast(c.tf, 7), 1) + '× faster' : ''), () => [2.6, .5, .6], undefined, 1, 0)] };
    }
  };
  C.activity(fall);

  const RD = [['Dry road', 7], ['Wet road', 4], ['Icy road', 1.5]];
  C.activity({
    nav: 'Stopping distance', title: 'Can the driver stop in time?', env: 'village', cam: { w: 13.8, h: 5.4, target: [0, 1.95, 0], dir: [.03, .22, 1] },
    explain: 'A driver sees a barrier. During the reaction time the car goes on at full speed. Only then do the brakes work. Will it stop?',
    params: [range('k', 'Speed', 20, 120, 10, 60, 'km/h'), range('r', 'Reaction time', .2, 2, .2, 1, 's', 1), choice('d', 'Road', RD.map((q, i) => [i, q[0]])), range('D', 'Distance to the barrier', 20, 150, 10, 50, 'm')],
    reads: { th: 'Reaction distance u × t', br: 'Braking distance u²/2a', to: 'Total needed', v: 'Speed now' },
    steps: ['Find the stopping distance at 40 km/h and at 80 km/h.', 'Which part doubled? Which part became four times as long?', 'Compare a dry road with an icy one.'],
    remember: ['Braking distance d = u²/2a, so doubling the speed makes it four times as long.', 'Reaction distance = u × t grows in proportion to the speed.', '1 m/s = 3.6 km/h.', 'A tired or distracted driver reacts late, and that costs distance.'],
    note: 'Decelerations used: dry 7, wet 4, icy 1.5 m/s² (typical values).',
    auto: [[{ k: 60, r: 1, d: 0, D: 50 }, 'Dry road, 60 km/h: it stops in time.'], [{ k: 60, r: 1, d: 1, D: 50 }, 'Wet road: it still hits, at 12 km/h.'], [{ k: 60, r: 2, d: 1, D: 50 }, 'A distracted driver on a wet road: it hits.'], [{ k: 120, r: 1, d: 0, D: 100 }, 'Twice the speed needs far more room.']],
    make(root) {
      C.road(root); const tr = C.track(root, -4.6, 10.3), car = C.auto(root, 0x2f7df0, .45, 'observer'), bar = C.group(root), b1 = add(root, K.rbox(1, .4, .26, .03), M.paint(0x2f7df0)), b2 = add(root, K.rbox(1, .4, .26, .03), M.paint(0xd9483b)), bd = C.board(root, 6.2, 1.8, { legs: 1.4 }), graph = C.graph('Speed against distance'); bd.position.set(0, 3.1, -1.8); for (const z of [-.6, .6]) add(bar, K.box(.08, .8, .08), M.dark(), [0, .4, z]); for (let i = 0; i < 8; i++) add(bar, K.box(.07, .3, .24), M.paint(i % 2 ? 0xf4f1ea : 0xd9483b), [0, .68, -.84 + i * .24]);
      const cal = P => { const u = P.k / 3.6, a = RD[P.d][1], s1 = u * P.r, s2 = u * u / 2 / a, hit = s1 + s2 > P.D + 1e-9, vh = !hit ? 0 : P.D <= s1 ? u : Math.sqrt(u * u - 2 * a * (P.D - s1)), te = P.D <= s1 ? P.D / u : P.r + (u - vh) / a; return { u, a, s1, s2, hit, vh, te }; }; let x = 0, v = 0, c = null, P0 = null, on = false;
      return { chart: graph, dur: P => { const q = cal(P).te; return q / C.fast(q, 7) + .8; },
        draw(t, P) { P0 = P; c = cal(P); const q = Math.min(c.te, t * C.fast(c.te, 7)); on = q > P.r; v = on ? Math.max(0, c.u - c.a * (q - P.r)) : c.u; x = on ? c.s1 + c.u * (q - P.r) - .5 * c.a * (q - P.r) ** 2 : c.u * q; const end = t * C.fast(c.te, 7) >= c.te; if (end) { v = 0; x = c.hit ? P.D : c.s1 + c.s2; } tr.fit(0, Math.max(P.D * 1.12, 50)); car.put(tr.X(x), 0); bar.position.set(tr.X(P.D) + .05, 0, 0); bar.rotation.z = end && c.hit ? -K.smooth((t - c.te / C.fast(c.te, 7)) / .4) * Math.min(1.2, .25 + c.vh * .06) : 0;
          const f = (m, a, b) => { m.visible = b - a > .01; m.scale.x = Math.max(.001, (b - a) * tr.k); m.position.set(tr.X((a + b) / 2), .22, 1.32); }; f(b1, 0, Math.min(x, c.s1)); f(b2, c.s1, Math.max(c.s1, x)); bd.set([[end ? (c.hit ? 'Hits the barrier' : 'Stopped in time') : on ? 'Braking' : 'Driver reacting…', .42, end ? (c.hit ? '#ff9d92' : '#7ff0c8') : '#ffd57a'], [`speed ${F((end ? (c.hit ? c.vh : 0) : v) * 3.6, 0)} km/h`, .32, '#cfe0ff'], [`needs ${F(c.s1 + c.s2, 1)} m, has ${F(P.D, 0)} m`, .28, '#9cc8ff']]);
          const sp = s => s < c.s1 ? P.k : Math.sqrt(Math.max(0, c.u ** 2 - 2 * c.a * (s - c.s1))) * 3.6; graph.draw({ x0: 0, x1: Math.max(P.D * 1.12, 50), y0: 0, y1: 120, xl: 'distance (m)', yl: 'speed (km/h)', lines: [[sp, '#3ee0c4', 'car', null, 0, x]], segs: [[P.D, 0, P.D, 120, '#ff7d6e', 4, [10, 8]]], dots: [[x, end && c.hit ? c.vh * 3.6 : v * 3.6, '#ffffff']] }); },
        read: (t, P, done) => [{ th: F(c.s1, 1) + ' m', br: F(c.s2, 1) + ' m', to: F(c.s1 + c.s2, 1) + ' m', v: F(done && c.hit ? c.vh * 3.6 : v * 3.6, 0) + ' km/h' }, done ? (c.hit ? 'motion' : 'rest') : 'info', done ? (c.hit ? 'Hits at ' + F(c.vh * 3.6, 0) + ' km/h' : 'Stops ' + F(P.D - c.s1 - c.s2, 1) + ' m before the barrier') : on ? 'Brakes on' : 'Still at full speed', `u = ${F(c.u, 1)} m/s: ${F(c.s1, 1)} m before braking + ${F(c.s2, 1)} m while braking.`],
        labels: [C.label(() => x > .2 && Math.min(x, c.s1) * tr.k > .7 ? 'reaction' : '', () => [tr.X(Math.min(x, c.s1) / 2), .42, 1.35], 'cyan', 2, 4), C.label(() => (x - c.s1) * tr.k > .7 ? 'braking' : '', () => [tr.X((x + c.s1) / 2), .42, 1.35], 'amber', 2, 4), C.label(() => 'barrier', () => [tr.X(P0.D) + .05, .9, 0], undefined, 1, 4)] };
    }
  });
  C.missions(fall, [
    ['On Earth, from a 25 m roof, keep the ball in the air for exactly 5 s.', P => P.p === 0 && P.h === 25 && P.u === 20, { u: 20, h: 25, p: 0 }],
    ['On Earth, choose a roof from which a dropped ball takes 3 s.', P => P.p === 0 && P.u === 0 && P.h === 45, { u: 0, h: 45, p: 0 }],
    ['On Earth, throw at 10 m/s so that the greatest height is 20 m.', P => P.p === 0 && P.u === 10 && P.h === 15, { u: 10, h: 15, p: 0 }],
    ['On Earth, throw at 10 m/s so that it lands at 30 m/s.', P => P.p === 0 && P.u === 10 && P.h === 40, { u: 10, h: 40, p: 0 }],
    ['On the Moon, make the ball rise for exactly 12.5 s.', P => P.p === 2 && P.u === 20, { u: 20, p: 2 }]
  ], { defs: { u: 5, h: 5, p: 1 } });
})();
