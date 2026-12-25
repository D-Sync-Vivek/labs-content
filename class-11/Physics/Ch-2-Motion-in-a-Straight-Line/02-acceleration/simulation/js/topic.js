/* Unit 2: Acceleration */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, TAU, num, sgn } = C, TT = 4;
  const signs = {
    nav: 'Signs', title: 'Does a minus sign mean slowing down?', env: 'park', cam: { w: 14.2, h: 5.2, target: [0, 1.75, 0], dir: [.02, .22, 1] },
    explain: 'Right is positive. Choose the starting velocity and the acceleration, each with its own sign. Watch the two arrows, not just the minus signs.',
    params: [range('u', 'Starting velocity u', -6, 6, 1, 6, 'm/s'), range('a', 'Acceleration a', -3, 3, .5, -1.5, 'm/s²', 1)],
    reads: { v: 'Velocity v = u + at', a: 'Acceleration', x: 'Position x', s: 'Speed' },
    steps: ['Try u = +6 and a = −1.5. Is it slowing down?', 'Now u = −6 and a = −1.5. Same a, but is it slowing down?', 'State the rule in terms of the two arrows.'],
    remember: ['Average acceleration = Δv/Δt. Instantaneous a = dv/dt.', 'v and a in the same direction: speeding up. Opposite directions: slowing down.', 'The sign of a depends on which way you call positive. It does not by itself mean speeding up or slowing down.', 'v can be zero while a is not, as at the turning point.'],
    note: 'Dots mark the car every second. The car is drawn larger than the scale.',
    auto: [[{ u: 6, a: -1.5 }, 'Opposite arrows: slowing down.'], [{ u: -6, a: -1.5 }, 'Same a, but now it speeds up.'], [{ u: -6, a: 1 }, 'Positive a, yet slowing down.'], [{ u: 4, a: -2 }, 'It stops, turns and returns.'], [{ u: 0, a: 3 }, 'From rest.']],
    make(root) {
      C.road(root); const tr = C.track(root, -5.6, 11.2).fit(-50, 50), car = C.auto(root, 0xd9483b, .44, 'student'), av = C.arrow(root, 0x3ee0c4, .075), aa = C.arrow(root, 0xffa52e, .075), bd = C.board(root, 6, 1.4, { legs: 1.7 }), graph = C.graph('Velocity against time'), dots = Array.from({ length: 5 }, () => add(root, K.cyl(.09, .09, .03, 24), M.glow(0xffd24a, .7), [0, .07, .75])), zero = C.flag(root, 0xf4f1ea, .9); zero.position.set(0, 0, 1.15); bd.position.set(0, 3.2, -1.7); let x = 0, v = 6, P0 = { u: 6, a: -1.5 };
      const X = (P, t) => P.u * t + .5 * P.a * t * t, face = P => (P.u || P.a) < 0 ? -1 : 1, state = P => { const p = v * P.a; return Math.abs(v) < .07 ? (P.a ? 'At rest for an instant' : 'At rest') : !P.a ? 'Uniform velocity' : p > 0 ? 'Speeding up' : 'Slowing down'; };
      return { chart: graph, dur: () => TT,
        draw(t, P) { P0 = P; x = X(P, t); v = P.u + P.a * t; car.put(tr.X(x), 0, face(P), { mid: true }); av.vec(tr.X(x), 1.15, 0, v * .1, 0); av.visible = Math.abs(v) > .3; aa.vec(tr.X(x), 1.65, 0, P.a * .55, 0); aa.visible = !!P.a; dots.forEach((d, i) => { d.visible = t >= i - 1e-6; d.position.x = tr.X(X(P, i)); }); bd.set([[state(P), .5, v * P.a > .1 ? '#7ff0c8' : v * P.a < -.1 ? '#ff9d92' : '#ffd57a'], ['v ' + sgn(v) + ' m/s      a ' + sgn(P.a) + ' m/s²', .32, '#cfe0ff']]);
          graph.draw({ x0: 0, x1: 4, y0: -20, y1: 20, xl: 'time (s)', yl: 'v (m/s)', lines: [[q => P.u + P.a * q, '#3ee0c4', 'slope = a', null, 0, t]], dots: [[t, v, '#ffffff']] }); },
        read: (t, P) => [{ v: sgn(v) + ' m/s', a: sgn(P.a) + ' m/s²', x: sgn(x) + ' m', s: F(Math.abs(v), 1) + ' m/s' }, Math.abs(v * P.a) < .1 ? 'info' : v * P.a > 0 ? 'rest' : 'motion', state(P), !P.a ? 'No acceleration: the dots are equally spaced.' : Math.abs(v) < .07 ? 'v = 0, but a is not. The velocity is still changing.' : v * P.a > 0 ? 'Both arrows point the same way, so the speed grows.' : 'The arrows point opposite ways, so the speed falls.'],
        labels: [C.label(() => av.visible ? 'v' : '', () => [tr.X(x) + v * .1 + Math.sign(v) * .2, 1.15, 0], 'cyan', 3, 0), C.label(() => P0.a ? 'a' : '', () => [tr.X(x) + P0.a * .55 + Math.sign(P0.a) * .2, 1.65, 0], 'amber', 3, 0), C.label(() => 'start', () => [0, .9, 1.15], undefined, 1, 2)] };
    }
  };
  C.activity(signs);

  const HOLD = 3, g0 = 9.8;
  C.activity({
    nav: 'Metro ride', title: 'A bob that feels acceleration', env: 'city', cam: { w: 10, h: 5.4, target: [0, 2.4, 0], dir: [.06, .1, 1] },
    explain: 'A bob hangs from the roof of a metro coach. It tilts only while the velocity is changing, and the tilt tells you how fast it changes: tan θ = a/g.',
    params: [range('V', 'Cruising speed', 4, 10, 1, 8, 'm/s'), range('p', 'Acceleration leaving the station', 1, 3, .5, 2, 'm/s²', 1), range('q', 'Deceleration when braking', 1, 4, .5, 3, 'm/s²', 1)],
    reads: { v: 'Velocity', a: 'Acceleration', th: 'Tilt of the bob θ', x: 'Distance from station' },
    steps: ['Watch the bob as the train starts, cruises and brakes.', 'When is the bob vertical although the train is fast?', 'Use tan θ = a/g to check one tilt.'],
    remember: ['Acceleration is the slope of the v–t graph.', 'Constant velocity means zero acceleration, however fast you go.', 'Average acceleration over the whole trip is 0, since the train starts and ends at rest.', 'You feel acceleration, not velocity.'],
    note: 'Small swings of the bob after each change are left out.',
    auto: [[{ V: 8, p: 2, q: 3 }, 'Start, cruise, brake.'], [{ V: 10, p: 3, q: 4 }, 'Harder start and harder braking.'], [{ V: 6, p: 1, q: 1 }, 'A gentle ride hardly tilts the bob.']],
    make(root) {
      const y0 = 1.12, co = LAB.coach(8, 2.4); co.g.position.y = y0; root.add(co.g); for (const z of [-.72, .72]) add(root, K.box(40, .06, .07), M.metal(), [0, .1, z]); const mv = C.group(root); for (let i = -14; i <= 14; i++) add(mv, K.box(.24, .08, 2.1), M.wood(), [i * .75, .03, 0]);
      const far = C.group(root); for (let i = -3; i <= 3; i++) { add(far, K.cyl(.13, .13, 4.4, 14), M.satin(0x51607a), [i * 6, 2.2, -2.6]); add(far, K.rbox(1.7, .5, .06, .02), M.paint(i % 2 ? 0x2f7df0 : 0xe0a92e), [i * 6 + 3, 2.6, -2.9]); add(far, K.box(.05, 2.4, .05), M.metal(), [i * 6 + 3, 1.2, -2.95]); }
      const piv = [.55, y0 + 2.18], L = 1.05, str = C.rod(root, M.satin(0xffffff), .01), bob = add(root, new T.SphereGeometry(.16, 32, 20), M.paint(0xff6b5c)), plumb = C.rod(root, new T.MeshBasicMaterial({ color: 0x9cc8ff, transparent: true, opacity: .7 }), .006), man = C.person(root, 'student'), av = C.arrow(root, 0x3ee0c4, .06), aa = C.arrow(root, 0xffa52e, .06), graph = C.graph('Velocity against time'), bd = C.board(root, 4.6, .56, {}); bd.position.set(0, 4.55, -.2); let v = 0, a = 0, x = 0, th = 0, bp = [0, 0];
      const ph = P => { const t1 = P.V / P.p, t2 = t1 + HOLD, t3 = t2 + P.V / P.q; return [t1, t2, t3]; }, vel = (P, t) => { const [t1, t2, t3] = ph(P); return t < t1 ? P.p * t : t < t2 ? P.V : t < t3 ? P.V - P.q * (t - t2) : 0; }, dist = (P, t) => { const [t1, t2, t3] = ph(P), q = Math.min(t, t3); return q < t1 ? P.p * q * q / 2 : q < t2 ? P.V * t1 / 2 + P.V * (q - t1) : P.V * t1 / 2 + P.V * HOLD + P.V * (q - t2) - P.q * (q - t2) ** 2 / 2; }, acc = (P, t) => { const [t1, t2, t3] = ph(P); return t < t1 ? P.p : t < t2 ? 0 : t < t3 ? -P.q : 0; };
      return { chart: graph, dur: P => ph(P)[2] + 1,
        draw(t, P) { v = vel(P, t); a = acc(P, t); x = dist(P, t); let s = 0; for (let i = 0; i < 8; i++) s += t - i * .04 < 0 ? 0 : acc(P, t - i * .04); th = Math.atan(s / 8 / g0); bp = [piv[0] - Math.sin(th) * L, piv[1] - Math.cos(th) * L]; str.join(piv[0], piv[1], bp[0], bp[1], .35); bob.position.set(bp[0], bp[1], .35); plumb.join(piv[0], piv[1], piv[0], piv[1] - L - .15, .33); co.roll(x); mv.position.x = -(x % .75); far.position.x = -(x % 12); man.put(-1.1, y0, .35, { lean: -th * .8 }); av.vec(1.7, y0 + 1.75, .5, v * .2, 0); av.visible = v > .3; aa.vec(1.7, y0 + 1.35, .5, a * .4, 0); aa.visible = !!a;
          bd.set([['v = ' + F(v, 1) + ' m/s     a = ' + sgn(a) + ' m/s²', .3, '#7ff0c8']]); const T3 = ph(P)[2] + 1; graph.draw({ x0: 0, x1: T3, xd: 1, y0: 0, y1: 12, xl: 'time (s)', yl: 'v (m/s)', lines: [[q => vel(P, q), '#3ee0c4', 'slope = a', null, 0, t]], dots: [[t, v, '#ffffff']] }); },
        read: (t, P, done) => [{ v: F(v, 1) + ' m/s', a: sgn(a) + ' m/s²', th: F(Math.abs(th) * 180 / Math.PI, 1) + '°', x: F(x, 1) + ' m' }, done ? 'rest' : a ? 'motion' : 'info', done ? 'Stopped at the next station' : a > 0 ? 'Bob tilts backwards' : a < 0 ? 'Bob tilts forwards' : v > 0 ? 'Bob hangs straight' : 'At rest', done ? `Trip of ${F(x, 1)} m. Velocity started and ended at 0, so the average acceleration is 0.` : a > 0 ? 'The coach gains velocity and the bob lags behind.' : a < 0 ? 'The coach loses velocity while the bob tends to keep moving.' : 'Velocity is constant, so a = 0. Speed alone tilts nothing.'],
        labels: [C.label(() => 'θ = ' + F(Math.abs(th) * 180 / Math.PI, 1) + '°', () => [bp[0], bp[1] - .12, .35], 'amber', 3, -26), C.label(() => av.visible ? 'v' : '', () => [1.9 + v * .2, y0 + 1.75, .5], 'cyan', 2, 0), C.label(() => a ? 'a' : '', () => [1.7 + a * .4 + Math.sign(a) * .2, y0 + 1.35, .5], 'amber', 2, 0)] };
    }
  });

  C.activity({
    nav: 'Bounce', title: 'Tiny time, giant acceleration', env: 'workshop', cam: { w: 7.4, h: 4.2, target: [-.9, 1.55, 0], dir: [.1, .14, 1] },
    explain: 'A ball hits a wall and comes back. Its velocity changes sign within a few thousandths of a second. Find the average acceleration, with its direction.',
    params: [range('u', 'Speed before the hit', 5, 30, 5, 20, 'm/s'), range('e', 'Speed kept after the hit', 0, 100, 25, 75, '%'), range('T', 'Contact time Δt', 5, 50, 5, 10, 'ms')],
    reads: { d: 'Δv = v₂ − v₁', a: 'Average a = Δv/Δt', g: 'Compared with g', v: 'Velocity now' },
    steps: ['Take right as positive. Write v₁ and v₂ with signs.', 'Subtract carefully: v₂ − v₁.', 'Double the contact time. What happens to a?'],
    remember: ['Δv = final − initial, with signs. A reversal gives a large Δv.', 'For the same Δv, a longer contact means a smaller acceleration. Pads and helmets use this.', 'Here a points left, away from the wall, all through the contact.'],
    note: 'The contact is shown in slow motion and the squash is exaggerated.',
    auto: [[{ u: 20, e: 75, T: 10 }, '+20 to −15 m/s in 10 ms.'], [{ u: 20, e: 75, T: 50 }, 'Five times longer: a fifth of the acceleration.'], [{ u: 20, e: 0, T: 10 }, 'No bounce: a smaller Δv.'], [{ u: 30, e: 100, T: 5 }, 'Fast, elastic and brief: over 1000 g.']],
    make(root) {
      const R = .32, y = 1.35, WX = 1.2; add(root, K.box(.7, 3, 2.4), C.surface('brick', [1, 2]), [WX + .35, 1.5, 0]); add(root, K.rbox(4.6, .1, 1.4, .03), C.surface('wood', [3, 1]), [-1.6, .05, 0]); const ball = add(root, new T.SphereGeometry(R, 40, 28), M.paint(0xb8e04a)), seam = add(ball, new T.TorusGeometry(R * 1.002, .014, 8, 60), M.satin(0xffffff), null, [0, .7, .3]), av = C.arrow(root, 0x3ee0c4, .06), aa = C.arrow(root, 0xffa52e, .07), bd = C.board(root, 4.2, .9, { legs: 1.9 }), graph = C.graph('Velocity during the contact'); bd.position.set(-1.4, 2.95, -1.1); let v = 20, x = 0, ph = 0, P0 = { u: 20, e: 75, T: 10 };
      const A = 1.1, B = 1.5, w = P => P.u * P.e / 100, acc = P => -(P.u + w(P)) / (P.T / 1000);
      return { chart: graph, dur: () => A * 2 + B,
        draw(t, P) { P0 = P; const c = WX - R, W = w(P); let sq = 0; ph = t < A ? 0 : t < A + B ? 1 : 2; if (ph === 0) { v = P.u; x = c - (A - t) * P.u * .1; } else if (ph === 1) { const s = (t - A) / B; v = P.u - (P.u + W) * s; const s0 = P.u / (P.u + W); sq = (.12 + P.u * .007) * (s < s0 ? Math.sin(s / s0 * Math.PI / 2) : Math.cos((s - s0) / Math.max(1e-6, 1 - s0) * Math.PI / 2)); x = c + sq * R; } else { v = -W; x = c - (t - A - B) * W * .1; if (!W) { v = 0; x = c; } }
          ball.position.set(x, y - (ph === 2 && !W ? Math.min(y - R - .1, 4.9 * (t - A - B) ** 2 * .6) : 0), 0); ball.scale.set(1 - sq, 1 + sq * .45, 1 + sq * .45); av.vec(x, ball.position.y + .62, 0, v * .06, 0); av.visible = Math.abs(v) > 1; aa.vec(x, y - .62, 0, -1.3, 0); aa.visible = ph === 1; const tm = ph === 0 ? 0 : ph === 2 ? P.T : (t - A) / B * P.T; bd.set([[ph === 1 ? 'in contact: ' + F(tm, 1) + ' ms' : ph ? 'after the hit' : 'before the hit', .26, '#ffd57a'], ['v = ' + sgn(v) + ' m/s', .36, '#7ff0c8']]);
          const g = P.T * .25; graph.draw({ x0: -g, x1: P.T + g, nx: 6, xd: 1, y0: -30, y1: 30, xl: 'time (ms)', yl: 'v (m/s)', lines: [[q => q < 0 ? P.u : q > P.T ? -W : P.u - (P.u + W) * q / P.T, '#3ee0c4', 'steep slope = large a', null, -g, ph === 0 ? 0 : ph === 2 ? P.T + g : tm]], dots: [[tm, ph === 2 ? -W : v, '#ffffff']] }); },
        read: (t, P, done) => { const W = w(P), a = acc(P); return [{ d: `${W ? '−' : ''}${F(W, 1)} − (+${F(P.u, 0)}) = ${num(-W - P.u, 1)} m/s`, a: num(a, 0) + ' m/s²', g: F(Math.abs(a) / g0, 0) + ' × g', v: sgn(v) + ' m/s' }, done ? 'rest' : ph === 1 ? 'motion' : 'info', done ? 'a = ' + num(a, 0) + ' m/s²' : ph === 1 ? 'Velocity changing fast' : 'No acceleration yet', 'The minus sign means the acceleration points left, away from the wall.']; },
        labels: [C.label(() => av.visible ? 'v = ' + sgn(v) + ' m/s' : '', () => [x + v * .03, ball.position.y + .62, 0], 'cyan', 3, 10), C.label(() => ph === 1 ? 'a = ' + num(acc(P0), 0) + ' m/s²' : '', () => [x - .7, y - .62, 0], 'amber', 3, -28)] };
    }
  });
  C.missions(signs, [
    ['Start at +6 m/s and come to rest exactly at t = 4 s.', P => P.u === 6 && P.a === -1.5, { u: 6, a: -1.5 }],
    ['Move in the negative direction and speed up all the way.', P => P.u < 0 && P.a < 0, { u: -3, a: -1 }],
    ['Use a positive acceleration, yet slow down for the whole 4 s.', P => P.u < 0 && P.a > 0 && P.u + 4 * P.a <= 0, { u: -6, a: 1 }],
    ['Change v from −2 m/s to +10 m/s in 4 s.', P => P.u === -2 && P.a === 3, { u: -2, a: 3 }],
    ['Leave at +4 m/s and be back at the start at t = 4 s.', P => P.u === 4 && P.a === -2, { u: 4, a: -2 }]
  ], { defs: { u: 2, a: 1 } });
})();
