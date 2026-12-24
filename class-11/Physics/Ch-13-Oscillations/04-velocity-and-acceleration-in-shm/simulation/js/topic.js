/* Unit 4: Velocity and acceleration in SHM */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, W = 2 * Math.PI, near = (a, b, e = 1e-6) => Math.abs(a - b) < e, G = 9.8;
  C.activity({
    nav: 'Two arrows', title: 'Fast in the middle, pulled at the edge', env: 'lab', cam: { w: 7, h: 3.9, target: [0, 1.25, 0], dir: [.06, .16, 1] },
    explain: 'Watch the green velocity arrow and the orange acceleration arrow. In the middle the cart is fastest, but its acceleration is zero. At the edge it stands still for a moment, and the acceleration is largest. It always points back to the middle.',
    params: [range('A', 'Amplitude A', 10, 50, 5, 40, 'cm'), range('T', 'Period T', 1, 5, .5, 3, 's', 1)],
    reads: { x: 'x', v: 'Velocity v', a: 'Acceleration a', m: 'Largest v and a' },
    steps: ['Stop the cart in the middle and at the edge.', 'Is a ever in the same direction as x?', 'Halve the period. How much do v and a grow?'],
    remember: ['x = A cos ωt, v = −ωA sin ωt, a = −ω²A cos ωt.', 'a = −ω²x: always against x.', 'Largest speed ωA in the middle; largest acceleration ω²A at the edges.', 'v is 90° ahead of x, and a is 180° ahead.'],
    note: 'Each arrow is drawn relative to its own largest value. Right is positive. No friction.',
    auto: [[{ A: 40, T: 3 }, 'v and a take turns.'], [{ A: 40, T: 1.5 }, 'Half the period: v doubles, a becomes four times as large.'], [{ A: 20, T: 3 }, 'Half the amplitude: v and a halve.']],
    make(root) {
      const k = .03, y = .5; C.track1(root, -3.2, 6.2, y); const c = C.scart(root, 0x2f7df0, -3.2, y), v = C.force(root, 0x3ee08a, 'v', .045), a = C.force(root, 0xffa62e, 'a', .045), ch = C.graph('x, v and a'); C.stick(root, 0xffd24a, .012).to([0, .52, .68], [0, .75, .68]); const e = [C.stick(root, 0x5ab0ff, .012), C.stick(root, 0x5ab0ff, .012)]; let S = {};
      return { chart: ch, dur: () => 10, draw(t, P) { const w = W / P.T, q = w * t, x = P.A * Math.cos(q), X = x * k; c.put(X); v.put(X, y + .7, 0, -1.15 * Math.sin(q), 0); a.put(X, y + 1.05, 0, -1.15 * Math.cos(q), 0); e.forEach((l, i) => { const s = i ? -1 : 1; l.to([s * P.A * k, .52, .68], [s * P.A * k, .75, .68]); }); S = { x, v: -w * P.A / 100 * Math.sin(q), a: -w * w * P.A / 100 * Math.cos(q), w, A: P.A }; ch.draw({ x0: 0, x1: 10, y0: -1, y1: 1, nx: 5, ny: 2, xl: 'time (s)', yl: 'part of the maximum', lines: [[u => Math.cos(w * u), '#5ab0ff', 'x'], [u => -Math.sin(w * u), '#3ee08a', 'v'], [u => -Math.cos(w * u), '#ffa62e', 'a']], dots: [[t, Math.cos(q), '#5ab0ff'], [t, -Math.sin(q), '#3ee08a'], [t, -Math.cos(q), '#ffa62e']] }); },
        read: (t, P) => { const r = Math.abs(S.x) / P.A; return [{ x: num(S.x, 1) + ' cm', v: num(S.v, 2) + ' m/s', a: num(S.a, 2) + ' m/s²', m: `${F(S.w * P.A / 100, 2)} m/s, ${F(S.w ** 2 * P.A / 100, 2)} m/s²` }, 'motion', r > .97 ? 'Edge: v almost 0, a largest' : r < .15 ? 'Middle: v largest, a almost 0' : S.x * S.v > 0 ? 'Outwards: getting slower' : 'Inwards: getting faster', `a = −ω²x = −(${F(S.w, 2)})² × ${num(S.x / 100, 3)} m = ${num(S.a, 2)} m/s².`]; },
        labels: [v.lab('cyan', 3), a.lab('amber', 3), C.label('0', () => [0, .5, .72], undefined, 2, -12), C.label(() => 'A', () => [S.A * k, .5, .72], undefined, 2, -12), C.label(() => '−A', () => [-S.A * k, .5, .72], undefined, 2, -12)] };
    }
  });

  const vq = P => W / P.T * P.A / 100 * Math.sqrt(Math.max(0, 1 - (P.q / 100) ** 2));
  C.activity({
    nav: 'Speed gate', title: 'Speed at any place', env: 'workshop', cam: { w: 7, h: 4, target: [0, 1.3, 0], dir: [.2, .22, 1] },
    explain: 'Put the light gate at any place and read the speed of the cart there. The speed falls slowly at first and then quickly near the edge. Drawn against the place, speed gives an ellipse. No clock is needed: v = ω√(A² − x²).',
    params: [range('A', 'Amplitude A', 10, 50, 5, 40, 'cm'), range('T', 'Period T', 1, 5, .5, 2, 's', 1), range('q', 'Gate at this part of A', 0, 100, 10, 50, '%')],
    reads: { x: 'Gate at x', v: 'Speed there', m: 'Largest speed ωA', r: 'Part of the largest speed' },
    steps: ['Measure in the middle.', 'Guess the speed at A/2, then measure.', 'At which place is the speed about half of the largest?'],
    remember: ['v = ± ω √(A² − x²).', 'At A/2 the cart still has 87% of its largest speed.', 'Half the largest speed: at x = 0.87 A.', 'v against x is an ellipse.'],
    note: 'The gate shows the speed of the flag in the middle of the cart. No friction.',
    auto: [[{ A: 40, T: 2, q: 0 }, 'In the middle: 1.26 m/s.'], [{ A: 40, T: 2, q: 50 }, 'At A/2: still 87%.'], [{ A: 40, T: 2, q: 90 }, 'At 90%: less than half.'], [{ A: 40, T: 2, q: 100 }, 'At the edge: zero.']],
    make(root) {
      const k = .03, y = .5; C.track1(root, -3.2, 6.2, y); const c = C.scart(root, 0xd9483b, -3.2, y), fl = add(root, K.box(.03, .4, .3), M.dark()), g = C.group(root), bd = C.board(g, 1.25, .5, { legs: 0 }), ch = C.graph('Speed against place'); bd.position.set(0, 2.05, .02); for (const s of [-1, 1]) add(g, K.rbox(.1, 1.75, .1, .03), M.satin(0xe0a92e), [0, .92, s * .62]); add(g, K.rbox(.1, .1, 1.34, .03), M.satin(0xe0a92e), [0, 1.78, 0]); const be = add(g, K.cyl(.012, .012, 1.2, 8), new T.MeshBasicMaterial({ color: 0xff4a3a }), [0, 1.18, 0], [Math.PI / 2, 0, 0]); be.castShadow = false; let S = {};
      return { chart: ch, dur: () => 10, draw(t, P) { const w = W / P.T, x = P.A * Math.cos(w * t), xq = P.A * P.q / 100, v = -w * P.A / 100 * Math.sin(w * t), first = Math.acos(P.q / 100) / w; c.put(x * k); fl.position.set(x * k, y + .6, 0); g.position.x = xq * k; S = { x, v, on: t >= first - 1e-6, xq }; bd.set([[S.on ? F(vq(P), 2) + ' m/s' : 'ready', .32, S.on ? '#3ee08a' : '#ffd24a']]); const vm = C.nice(w * P.A / 100), el = Array.from({ length: 121 }, (_, i) => [P.A * Math.cos(i * W / 120), w * P.A / 100 * Math.sin(i * W / 120)]); ch.draw({ x0: -50, x1: 50, y0: -vm, y1: vm, nx: 4, ny: 4, yd: C.decs(vm, 2), xl: 'x (cm)', yl: 'v (m/s)', lines: [[el, '#5ab0ff', 'v = ±ω√(A² − x²)']], segs: [[xq, -vm, xq, vm, '#e0a92e', 2, [6, 6]]], dots: [[x, v, '#ffffff'], [xq, vq(P), '#ffd24a']] }); },
        read: (t, P) => { const m = W / P.T * P.A / 100; return [{ x: F(S.xq, 1) + ' cm', v: S.on ? F(vq(P), 2) + ' m/s' : '…', m: F(m, 2) + ' m/s', r: F(vq(P) / m * 100, 0) + '%' }, 'motion', S.on ? `At x = ${F(S.xq, 1)} cm: ${F(vq(P), 2)} m/s` : 'The cart is on its way to the gate', `${F(W / P.T, 2)} × √(${F(P.A / 100, 2)}² − ${F(S.xq / 100, 3)}²) = ${F(vq(P), 2)} m/s.`]; },
        labels: [C.label('light gate', () => [S.xq * k, 2.35, 0], 'amber', 2, 12), C.label(() => num(S.v, 2) + ' m/s', () => [S.x * k, y + .15, .5], 'cyan', 3, 0)] };
    }
  });

  const am = P => (W * P.f) ** 2 * P.A / 1000, mem = {}, run = P => { const key = P.f + '_' + P.A; if (mem[key]) return mem[key]; const w = W * P.f, A = P.A / 1000, N = 6000, D = 4 / P.f, h = D / N, Y = [], Z = []; let on = true, z = 0, v = 0, jump = 0, off = null, top = 0; for (let i = 0; i <= N; i++) { const t = i * h, y = -A * Math.cos(w * t), vy = A * w * Math.sin(w * t), ay = A * w * w * Math.cos(w * t); if (on) { z = y; v = vy; if (ay < -G) { on = false; jump++; if (off === null) off = t; } } else { v -= G * h; z += v * h; if (z <= y) { z = y; on = true; } } top = Math.max(top, z - y); Y.push(y * 1e3); Z.push(z * 1e3); } const at = a => t => { const q = K.clamp(t / h, 0, N), i = Math.min(N - 1, Math.floor(q)); return a[i] + (a[i + 1] - a[i]) * (q - i); }; return mem[key] = { y: at(Y), z: at(Z), D, jump, off, top: top * 1e3 }; }, coin = {
    nav: 'The jumping coin', title: 'When acceleration beats gravity', env: 'lab', cam: { w: 5.6, h: 4.2, target: [.2, 1.75, 0], dir: [.12, .22, 1] },
    explain: 'A coin lies on a plate that shakes up and down. At the top the plate is pulled down with ω²A. Gravity can pull the coin only with 9.8 m/s². If the plate is quicker than that, the coin cannot follow: it lifts off.',
    params: [range('f', 'Shakes per second', 1, 8, .5, 4, 'Hz', 1), range('A', 'Amplitude', 1, 20, 1, 10, 'mm')],
    reads: { a: 'Largest acceleration ω²A', g: 'Compared with g', v: 'Largest speed ωA', j: 'Highest jump above the plate' },
    steps: ['Raise the frequency until the coin lifts off.', 'Is doubling f or doubling A stronger?', 'At which point of the motion does it lift off?'],
    remember: ['Largest acceleration: ω²A = 4π²ν²A.', 'Contact is lost if ω²A > g, near the highest point.', 'Twice the frequency: four times the acceleration.', 'Engineers use this to keep machines and buildings safe.'],
    note: 'Always four shakes in 9 seconds, so quick shakes are slowed down more. Heights are drawn about 25 times too large. The coin lands without bouncing.',
    auto: [[{ f: 3, A: 10 }, '3.6 m/s²: the coin stays on.'], [{ f: 5, A: 9 }, '8.9 m/s²: just safe.'], [{ f: 6, A: 12 }, '17 m/s²: the coin lifts off.'], [{ f: 8, A: 20 }, '51 m/s²: it flies high.']],
    make(root) {
      const k = .025, Y = 1.5, pl = add(root, K.cyl(.95, .95, .1, 56), M.satin(0x8d99a6)), rd = add(root, K.cyl(.09, .09, 1, 20), M.metal()), co = add(root, K.cyl(.32, .32, .07, 48), M.metal(0xe0a92e, .3)), mt = add(root, K.rbox(1.5, .8, 1.1, .06), M.paint(0x2f7fc4), [0, .4, 0]), ch = C.graph('Height of plate and coin'); add(root, K.cyl(.05, .05, 3.3, 14), M.metal(), [1.75, 1.65, -.2]); add(root, K.rbox(.7, .08, .7, .03), M.dark(), [1.75, .04, -.2]); const p1 = add(root, K.box(.5, .025, .025), new T.MeshBasicMaterial({ color: 0x5ab0ff })), p2 = add(root, K.box(.5, .025, .025), new T.MeshBasicMaterial({ color: 0xffd24a })); p1.castShadow = p2.castShadow = false; let S = {};
      return { chart: ch, dur: () => 9, draw(t, P) { const r = run(P), q = t / 9 * r.D, y = r.y(q), z = r.z(q); pl.position.set(0, Y + y * k - .05, 0); const h = Y + y * k - .85; rd.scale.y = h; rd.position.set(0, .8 + h / 2, 0); co.position.set(0, Y + z * k + .035, 0); p1.position.set(1.5, Y + y * k, -.2); p2.position.set(1.5, Y + z * k, -.2); S = { y, z, r, air: z - y > .05 }; const top = C.nice(Math.max(P.A * 1.05, r.top + P.A * .3)), lo = -C.nice(P.A), hi = Math.max(top, -lo); ch.draw({ x0: 0, x1: r.D * 1e3, y0: -hi, y1: hi, nx: 4, ny: 4, xd: C.decs(r.D * 1e3) ? 0 : 0, yd: C.decs(hi, 2), xl: 'time (ms)', yl: 'height (mm)', lines: [[u => r.y(u / 1e3), '#5ab0ff', 'plate'], [u => r.z(u / 1e3), '#ffd24a', 'coin', [9, 6]]], dots: [[q * 1e3, y, '#5ab0ff'], [q * 1e3, z, '#ffd24a']] }); },
        read: (t, P) => { const a = am(P); return [{ a: F(a, 1) + ' m/s²', g: F(a / G, 2) + ' g', v: F(W * P.f * P.A / 1e3, 2) + ' m/s', j: S.r.jump ? F(S.r.top, S.r.top < 1 ? 2 : 1) + ' mm' : 'no jump' }, a > G ? 'motion' : 'rest', a > G ? (S.air ? 'The coin is in the air' : 'The coin lifts off in each shake or so') : 'The coin stays on the plate', `4π² × ${F(P.f, 1)}² × ${F(P.A / 1e3, 3)} m = ${F(a, 1)} m/s², ${a > G ? 'more' : 'less'} than 9.8 m/s².`]; },
        labels: [C.label('coin', () => [0, Y + S.z * k + .07, 0], 'amber', 3, 18), C.label('plate', () => [-.9, Y + S.y * k - .05, .2], 'cyan', 2, -8)] };
    }
  };
  C.activity(coin);
  C.missions(coin, [
    ['Shake at 5 Hz. Find the largest amplitude at which the coin stays on.', P => P.f === 5 && P.A === 9, { f: 5, A: 9 }],
    ['Amplitude 20 mm. Find the lowest frequency at which the coin lifts off.', P => P.A === 20 && P.f === 4, { f: 4, A: 20 }],
    ['Same largest acceleration as 4 Hz with 16 mm, but at 8 Hz.', P => P.f === 8 && P.A === 4, { f: 8, A: 4 }],
    ['Reach about 2 g with 10 mm.', P => P.A === 10 && near(am(P) / G, 2, .07), { f: 7, A: 10 }],
    ['Find the largest acceleration of this machine.', P => P.f === 8 && P.A === 20, { f: 8, A: 20 }]
  ], { defs: { f: 3, A: 6 } });
})();
