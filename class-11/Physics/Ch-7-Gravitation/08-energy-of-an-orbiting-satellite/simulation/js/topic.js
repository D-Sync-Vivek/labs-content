/* Unit 8: Energy of an orbiting satellite */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num, TAU } = C, U0 = 9.8 * 6.4e6 / 1e9, near = (x, y, e = 1e-3) => Math.abs(x - y) < e, Kn = P => P.m * U0 / 2 / P.r, orb = {
    nav: 'Energy of an orbit', title: 'Total energy below zero', env: 'space', cam: C.SKY,
    explain: 'A satellite has kinetic energy K and potential energy U. In a circular orbit U is always −2K. So the total energy is −K. It is negative, and that means the satellite is bound.',
    params: [range('m', 'Mass of the satellite', 100, 500, 100, 400, 'kg'), range('r', 'Radius of the orbit, in Earth radii', 1.5, 6, .5, 2, 'R', 1)],
    reads: { k: 'Kinetic energy', u: 'Potential energy', e: 'Total energy', b: 'Needed to set it free' },
    steps: ['Compare the three bars. Which two are equally long?', 'Go to a higher orbit. Which bars grow, which shrink?', 'How much energy sets the satellite free?'],
    remember: ['K = GMm/2r, U = −GMm/r, E = −GMm/2r.', 'E = −K and U = 2E for every circular orbit.', 'Higher orbit: less K, but more total energy.', 'Binding energy = −E: this must be added for escape.'],
    note: 'R = 6400 km, g = 9.8 m/s². GJ = 10⁹ J.',
    auto: [[{ m: 400, r: 2 }, '400 kg at 2R: E = −6.27 GJ.'], [{ m: 400, r: 4 }, 'At 4R: −3.14 GJ, closer to zero.'], [{ m: 100, r: 6 }, 'Light and high: easy to free.']],
    make(root) {
      const k = .46, e = C.globe(root, k, 'earth'), rg = C.ring(root, 0x5b6f92, 240, .012), s = C.sat(root, .6), v = C.vec3(root, 0x3ee08a, .035), ch = C.barsS('Energy (GJ)', 2); let S = {};
      return { chart: ch, dur: () => 8, draw(t, P) { const R = P.r * k, a = 2.4 * t * P.r ** -1.5 + .5, p = [Math.cos(a) * R, Math.sin(a) * R, 0], q = Kn(P), w = Math.sqrt(1 / P.r); e.rotation.y = t * .1; rg.go(R); s.position.set(...p); s.rotation.z = a - Math.PI / 2; s.scale.setScalar(.45 + P.m / 2000); v.to(p, [p[0] - Math.sin(a) * w, p[1] + Math.cos(a) * w, 0]); S = { q, p, v: 7.92 * w }; ch.draw([['K', q, '#5ab0ff'], ['U', -2 * q, '#ff7d6e'], ['E', -q, '#ffd24a']], P.m * U0 / 1.5); },
        read: (t, P) => [{ k: F(S.q, 2) + ' GJ', u: '−' + F(2 * S.q, 2) + ' GJ', e: '−' + F(S.q, 2) + ' GJ', b: F(S.q, 2) + ' GJ' }, 'rest', `E = −${F(S.q, 2)} GJ: bound`, `mgR ÷ 2r = ${F(P.m * U0, 2)} GJ ÷ (2 × ${F(P.r, 1)}) = ${F(S.q, 2)} GJ. Speed ${F(S.v, 2)} km/s.`],
        labels: [C.label(() => F(S.v, 1) + ' km/s', () => S.p, 'amber', 3, 18)] };
    }
  };
  C.activity(orb);

  C.activity({
    nav: 'Change the orbit', title: 'Two short burns', env: 'space', cam: C.SKY,
    explain: 'To move a satellite, the engine fires twice: once to stretch the orbit into an ellipse, once to make it round again at the new height. Follow the energy. Is the satellite faster in the end?',
    params: [range('a', 'First orbit', 1.5, 4, .5, 2, 'R', 1), range('b', 'New orbit', 1.5, 4, .5, 4, 'R', 1), range('m', 'Mass of the satellite', 100, 500, 100, 400, 'kg')],
    reads: { e: 'Change of total energy', k: 'Change of kinetic energy', u: 'Change of potential energy', v: 'Speed, first and new orbit' },
    steps: ['Go from 2R to 4R with 400 kg. Note the three changes.', 'Now go back from 4R to 2R. What do the engines do?', 'Why do both burns speed it up although it ends up slower?'],
    remember: ['ΔE = GMm/2 × (1/r₁ − 1/r₂).', 'Textbook case, 400 kg from 2R to 4R: ΔE = +3.13 GJ, ΔK = −3.13 GJ, ΔU = +6.25 GJ.', 'Going up: energy is added, but the speed falls.', 'The path between the two circles is half an ellipse.'],
    note: 'Loss of mass by the burns is ignored. With g = 9.8 m/s² the values are 3.14 and 6.27 GJ; the book uses 9.81 and 6370 km.',
    auto: [[{ a: 2, b: 4, m: 400 }, 'Up: 3.14 GJ must be added.'], [{ a: 4, b: 2, m: 400 }, 'Down: 3.14 GJ must be taken away.'], [{ a: 2, b: 2.5, m: 400 }, 'A small step needs little.']],
    make(root) {
      const k = .69, e = C.globe(root, k, 'earth'), r1 = C.ring(root, 0x4a78b5, 220, .012), r2 = C.ring(root, 0x4a9a6a, 220, .012), el = C.dots(root, 160, 0xffd24a, .016), s = C.sat(root, .6), fl = add(root, new T.ConeGeometry(.08, .34, 16), new T.MeshBasicMaterial({ color: 0xff9f2e })), v = C.vec3(root, 0x3ee08a, .035), graph = C.graph('Energy during the change'); let S = {};
      const pl = P => { const T1 = TAU * P.a ** 1.5, T2 = TAU * P.b ** 1.5, A = (P.a + P.b) / 2, Th = Math.PI * A ** 1.5, tot = T1 / 2 + Th + T2 / 2; return { T1, T2, Th, A, tot, o: C.orbit(1, P.a, Math.sqrt(2 * P.b / P.a / (P.a + P.b))) }; };
      return { chart: graph, dur: () => 10, draw(t, P) { const q = pl(P), z = Math.min(1, t / 9.6) * q.tot, a = q.T1 / 2, b = a + q.Th, at = y => y < a ? [Math.cos(Math.PI + y / q.T1 * TAU) * P.a, Math.sin(Math.PI + y / q.T1 * TAU) * P.a] : y < b ? q.o.at(y - a) : [Math.cos(Math.PI + (y - b) / q.T2 * TAU) * P.b, Math.sin(Math.PI + (y - b) / q.T2 * TAU) * P.b], p = at(z), d = at(z + 1e-3), L = Math.hypot(d[0] - p[0], d[1] - p[1]) || 1, u = [(d[0] - p[0]) / L, (d[1] - p[1]) / L], U = P.m * U0, r = Math.hypot(...p), En = y => y < a ? -U / 2 / P.a : y < b ? -U / 2 / q.A : -U / 2 / P.b, E = En(z), Ki = E + U / r, up = Math.sign(P.b - P.a); r1.go(P.a * k); r2.go(P.b * k); el.set(P.a === P.b ? 0 : 160, i => { const w = q.o.at(i / 159 * q.Th); return [w[0] * k, w[1] * k, 0]; }); const X = [p[0] * k, p[1] * k, 0]; s.position.set(...X); s.rotation.z = Math.atan2(u[1], u[0]); const w = Math.sqrt(2 * Ki / U); v.to(X, [X[0] + u[0] * w, X[1] + u[1] * w, 0]); const burn = up && (Math.abs(z - a) < q.tot * .012 || Math.abs(z - b) < q.tot * .012); fl.visible = !!burn; fl.position.set(X[0] - up * u[0] * .25, X[1] - up * u[1] * .25, .02); fl.rotation.z = Math.atan2(u[1], u[0]) + (up > 0 ? Math.PI / 2 : -Math.PI / 2); S = { X, E, Ki, z, a, b, burn, up, v: 7.92 * w, dE: U / 2 * (1 / P.a - 1 / P.b) }; const Y = Math.ceil(U / 3 / 2) * 2; graph.draw({ x0: 0, x1: 100, y0: -Y, y1: Y, nx: 4, ny: 4, yd: 1, xl: 'part of the clip (%)', yl: 'energy (GJ)', lines: [[y => En(y / 100 * q.tot), '#ffd24a', 'E'], [y => { const c = at(y / 100 * q.tot); return En(y / 100 * q.tot) + U / Math.hypot(...c); }, '#5ab0ff', 'K']], dots: [[z / q.tot * 100, E, '#ffd24a'], [z / q.tot * 100, Ki, '#5ab0ff']] }); },
        read: (t, P) => [{ e: num(S.dE, 2) + ' GJ', k: num(-S.dE, 2) + ' GJ', u: num(2 * S.dE, 2) + ' GJ', v: `${F(7.92 / Math.sqrt(P.a), 2)}, ${F(7.92 / Math.sqrt(P.b), 2)} km/s` }, S.burn ? 'motion' : 'info', !S.up ? 'Same orbit: nothing to do' : S.burn ? (S.up > 0 ? 'Burn: speeding up' : 'Burn: braking') : S.z < S.a ? 'First orbit' : S.z < S.b ? 'On the ellipse' : 'New orbit', `Now E = ${num(S.E, 2)} GJ, K = ${F(S.Ki, 2)} GJ, speed ${F(S.v, 2)} km/s.`],
        labels: [C.label(() => F(S.v, 1) + ' km/s', () => S.X, 'amber', 3, 18)] };
    }
  });

  C.activity({
    nav: 'Air drag', title: 'Braked, and yet faster', env: 'space', cam: { ...C.SKY, w: 7, h: 4.6 },
    explain: 'High up there is still a trace of air. It slowly takes energy from a low satellite. The satellite sinks in a spiral. Now look at its speed: it does not fall, it rises.',
    params: [range('h', 'Height at the start', 1280, 6400, 1280, 3840, 'km'), choice('c', 'Air drag', [[1, 'Weak'], [2, 'Strong']], 1), range('m', 'Mass of the satellite', 100, 500, 100, 200, 'kg')],
    reads: { h: 'Height now', v: 'Speed now', e: 'Total energy now', q: 'Turned into heat so far' },
    steps: ['Watch height and speed together.', 'Look at the graph. Which energy falls twice as fast as E?', 'Where does the gain of kinetic energy come from?'],
    remember: ['Drag lowers E = −GMm/2r, so r becomes smaller.', 'K = −E grows: the satellite gets faster.', 'U falls by twice as much: half becomes K, half becomes heat.', 'Low satellites must be lifted again from time to time or they burn up.'],
    note: 'The sinking is enormously speeded up: real satellites need months or years. The spiral stops at 100 km height.',
    auto: [[{ h: 3840, c: 1, m: 200 }, 'Slow sinking, rising speed.'], [{ h: 3840, c: 2, m: 200 }, 'More drag: down in half the time.'], [{ h: 6400, c: 2, m: 200 }, 'From one radius up.']],
    make(root) {
      const k = 1.05, e = C.globe(root, k, 'earth'), s = C.sat(root, .5), tr = C.dots(root, 900, 0xffd24a, .012), v = C.vec3(root, 0x3ee08a, .035), graph = C.graph('Energy against time'), N = 900; let key = '', TB, S = {};
      const rr = (P, t) => { const r0 = 1 + P.h / 6400, r1 = 1 + 100 / 6400, T0 = 12 * (P.h / 6400) ** .6 / P.c, u = Math.min(1, t / T0); return { r: 1 / (1 / r0 + (1 / r1 - 1 / r0) * u ** 1.6), T0 }; };
      return { chart: graph, dur: P => Math.min(12, rr(P, 0).T0) + .4, draw(t, P) { const q = P.h + '/' + P.c, D = rr(P, 0).T0; if (q !== key) { key = q; TB = [[0, rr(P, 0).r]]; let a = 0; for (let i = 1; i < N; i++) { const h = D / (N - 1), r = rr(P, i * h).r; a += 4 * r ** -1.5 * h; TB.push([a, r]); } } const n = Math.min(1, t / D) * (N - 1), i = Math.min(N - 2, Math.floor(n)), f = n - i, a = TB[i][0] + (TB[i + 1][0] - TB[i][0]) * f, r = TB[i][1] + (TB[i + 1][1] - TB[i][1]) * f, p = [Math.cos(a) * r * k, Math.sin(a) * r * k, 0], U = P.m * U0, w = Math.sqrt(1 / r), r0 = 1 + P.h / 6400; s.position.set(...p); s.rotation.z = a - Math.PI / 2; e.rotation.y = t * .1; tr.set(Math.floor(n) + 1, j => [Math.cos(TB[j][0]) * TB[j][1] * k, Math.sin(TB[j][0]) * TB[j][1] * k, 0]); v.to([p[0], p[1], .1], [p[0] - Math.sin(a) * w * .8, p[1] + Math.cos(a) * w * .8, .1]); S = { r, p, v: 7.92 * w, E: -U / 2 / r, Q: U / 2 * (1 / r - 1 / r0), end: t >= D }; const Y = [5, 10, 20, 40].find(x => x >= U); graph.draw({ x0: 0, x1: 12, y0: -Y, y1: Y, nx: 4, ny: 4, yd: Y < 10 ? 1 : 0, xl: 't (s, speeded up)', yl: 'energy (GJ)', lines: [[x => U / 2 / rr(P, x).r, '#5ab0ff', 'K', undefined, 0, D], [x => -U / 2 / rr(P, x).r, '#ffd24a', 'E', undefined, 0, D], [x => -U / rr(P, x).r, '#ff7d6e', 'U', undefined, 0, D]], dots: [[Math.min(t, D), S.E, '#ffd24a']] }); },
        read: (t, P) => [{ h: F((S.r - 1) * 6400, 0) + ' km', v: F(S.v, 2) + ' km/s', e: num(S.E, 2) + ' GJ', q: F(S.Q, 2) + ' GJ' }, S.end ? 'motion' : 'info', S.end ? 'In the dense air it burns up' : 'Sinking and getting faster', `Speed at the start ${F(7.92 / Math.sqrt(1 + P.h / 6400), 2)} km/s, now ${F(S.v, 2)} km/s.`],
        labels: [C.label(() => F(S.v, 2) + ' km/s', () => S.p, 'amber', 3, 18)] };
    }
  });
  C.missions(orb, [
    ['Move a 400 kg satellite to an energy of exactly −3.136 GJ.', P => P.m === 400 && P.r === 4, { m: 400, r: 4 }],
    ['Get a total energy of exactly −6.272 GJ.', P => near(Kn(P), 6.272), { m: 400, r: 2 }],
    ['Give a 300 kg satellite a kinetic energy of exactly 3.136 GJ.', P => P.m === 300 && P.r === 3, { m: 300, r: 3 }],
    ['Bind a satellite as strongly as possible.', P => P.m === 500 && P.r === 1.5, { m: 500, r: 1.5 }],
    ['Find the satellite that needs least energy to be set free.', P => P.m === 100 && P.r === 6, { m: 100, r: 6 }]
  ], { defs: { m: 200, r: 2.5 } });
})();
