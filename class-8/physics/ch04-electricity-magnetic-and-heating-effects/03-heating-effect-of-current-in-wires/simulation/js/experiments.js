/* Heating effect of current: a wire that gets warm, a race between two wires, and a hot wire that cuts foam. */
(function () {
  'use strict';
  const B = window.Stage3D, { mix, to, ease, fig, table, plot, wide } = window.Fmt;
  /* A bare wire in still air: heat made in each metre = I² × resistance, heat lost = h × surface × (T - room).
   * rise: final rise in °C at 1 A (grows with I²), tau: time in s to get most of the way, ohm: resistance of 1 m. */
  const ROOM = 25, METAL = { nichrome: { rho: 1.1e-6, mass: 8400, heat: 450 }, copper: { rho: 1.7e-8, mass: 8960, heat: 385 } };
  const wire = (metal, mm, h) => { const m = METAL[metal], d = mm / 1000, area = Math.PI * d * d / 4, ohm = m.rho / area, loss = h * Math.PI * d; return { rise: ohm / loss, tau: area * m.mass * m.heat / loss, ohm }; };
  const amps = v => v.toFixed(2) + ' A', deg = T => Math.round(T) + ' °C';
  /* temperature a moment later; it stops exactly at the goal */
  const warm = (T, goal, tau, sec) => { const n = goal + (T - goal) * Math.exp(-sec / tau); return Math.abs(n - goal) < .4 ? goal : n; };

  /* ---------- 1 · warm wire ---------- */
  const W1 = wire('nichrome', .6, 45), LEN = .3, FAST = 8, last = I => ROOM + W1.rise * I * I, begin = s => { s.t = 0; const r = s.runs[s.runs.length - 1]; s.runs = (r && r.pts.length < 3 ? s.runs.slice(0, -1) : s.runs).concat([{ I: s.I, pts: [[0, s.T]] }]).slice(-4); };
  const pairs = s => Object.keys(s.end).some(a => s.end[2 * a] !== undefined);
  const heat = {
    id: 'heat', tab: 'Warm wire', aim: 'A current heats a thin wire. What do more current and more time do to its temperature?', view: { w: 7.6, h: 4.8, at: [0, 1.8, 0], yaw: 0, pitch: .26 },
    fresh: () => ({ I: 1, on: false, T: ROOM, t: 0, runs: [], end: {}, peak: ROOM, cooled: false, still: true }), keep: s => ({ runs: s.runs, end: s.end }),
    controls: [{ id: 'I', label: 'Current', min: .5, max: 2, step: .25, fmt: amps, change: s => { if (s.on) begin(s); } }],
    actions: [{ id: 'switch', label: s => s.on ? 'Switch off' : 'Switch on', kind: 'main', sound: 'clunk', run(s) { s.on = !s.on; if (s.on) begin(s); } }],
    step(s, dt) {
      const goal = s.on ? last(s.I) : ROOM; if (s.T === goal) { if (s.on) { s.end = Object.assign({}, s.end, { [s.I]: s.T }); s.peak = s.T; } else if (s.peak >= 60) s.cooled = true; s.still = true; return false; } s.still = false;
      s.T = warm(s.T, goal, W1.tau, dt * FAST); if (s.on) { s.t += dt * FAST; const p = s.runs[s.runs.length - 1].pts; if (s.t - p[p.length - 1][0] >= 1 || s.T === goal) p.push([s.t, s.T]); } s.peak = Math.max(s.peak, s.T); return true;
    },
    build() {
      const g = new THREE.Group(), M = B.M, Y = 1.05, lead = M.solid(0xc23a4e, .5), black = M.solid(0x20242b, .5), nic = new THREE.MeshStandardMaterial({ color: 0x9a948c, metalness: .7, roughness: .4 }), box = B.supply(g, -2.55, 0, -.2, 1.7), watch = B.meter(g, -1.2, 0, 1.15, .95);
      B.box(g, 3.9, .1, 1.1, M.solid(0x35547f, .5), 1.65, .05, 0); for (const x of [.1, 3.2]) B.post(g, x, 0, Y).position.y = .1; const w = B.cyl(g, .025, 3.1, nic, 1.65, Y + .1, 0); w.rotation.z = Math.PI / 2;
      B.wire(g, [[-3.06, 1.42, -.2], [-3, 1.85, -.35], [-1.6, 1.75, -.9], [-.5, .8, -.6], [-.1, .9, -.1], [.1, Y + .1, 0]], lead, .035); B.wire(g, [[-2.04, 1.42, -.2], [-1.75, 1.6, -.5], [-1.1, .5, -.9], [.3, .06, -1.05], [2.6, .06, -1], [3.6, .3, -.6], [3.45, .95, -.15], [3.2, Y + .1, 0]], black, .035);
      const th = B.thermo(g, 2.2, 250, 50); th.position.set(1.65, Y + .2, 0); B.cyl(g, .05, 3.9, M.steel(), 2.25, 2, -.45); B.box(g, .5, .08, .08, M.steel(), 2.05, 2.6, -.32); B.box(g, .16, .16, .3, M.brass(), 2.25, 2.6, -.4);
      return { group: g, pose(s) {
        box.set('Current', amps(s.on ? s.I : 0)); box.on(s.on); watch.set('Time', Math.round(s.t) + ' s'); th.set(s.T);
        const W = wide(), L = [{ key: 'T', text: deg(s.T), cls: s.T > ROOM + 1 ? 'red' : '', at: [1.65, Y + .42 + 2.2 * Math.min(250, s.T) / 250, 0], dx: W ? -52 : -40, dy: 0 }]; if (W) L.push({ key: 'w', text: 'Nichrome wire', at: [.8, Y + .1, 0], dy: 24 }, { key: 'h', text: 'Thermometer', at: [2.1, Y + 2.3, 0], dx: 62, dy: 0 }); return L;
      } };
    },
    caption(s) {
      if (!s.on) return !s.still ? ['No current, no new heat. The wire gives its heat to the air and cools.', ''] : s.cooled ? ['Cold again. Now try another current. How hot does the wire get?', ''] : ['The wire is as warm as the room. Set the current and switch on.', ''];
      if (!s.still) return s.t < 6 ? ['Current flows: the wire gets hotter…', ''] : ['Longer time, more heat. But the air takes some of the heat away…', '']; const half = s.end[s.I / 2], twice = s.end[s.I * 2]; if (half || twice) { const a = half ? s.I / 2 : s.I; return ['Twice the current, but not twice as warm: the rise is <b>' + fig((s.end[2 * a] - ROOM) / (s.end[a] - ROOM), 2) + ' times</b> as big!', 'good']; }
      return ['It stays at <b>' + deg(s.T) + '</b>: the air now takes heat away as fast as the current makes it.', 'good'];
    },
    cards(s) { const P = s.on ? s.I * s.I * W1.ohm * LEN : 0; return [['Current', amps(s.on ? s.I : 0), s.on ? 'through the wire' : 'switched off'], ['Wire', deg(s.T), Math.round(s.T - ROOM) + ' °C above the room'], ['Time', Math.round(s.t) + ' s', 'shown ' + FAST + ' times faster'], ['Heat made', fig(P, 2) + ' J', 'in each second']]; },
    why: s => ({ title: 'Why the wire gets warm', eq: pairs(s) ? 'twice the current → 4 times the heat each second' : 'more current, more time → more heat', text: 'Every wire holds the current back a little. This is its resistance. Energy of the current turns into heat in the wire. We call this the heating effect of electric current. Nichrome is a mix of nickel and chromium with a high resistance.' }),
    data(s) { const C = ['#8ba0b8', '#1f74d6', '#15803d', '#dc143c'], R = s.runs, n = R.length; return '<h2>Temperature of the wire</h2>' + plot({ x: [0, 82], y: [0, 230], xl: 'time / s', yl: 'temperature / °C', xt: [0, 20, 40, 60, 80], yt: [0, 50, 100, 150, 200], lines: R.map((r, i) => ({ pts: r.pts, color: C[4 - n + i] })), dots: R.map((r, i) => [...r.pts[r.pts.length - 1], C[4 - n + i]]) }) + '<p class="note">' + (n ? R.map((r, i) => '<b style="color:' + C[4 - n + i] + '">' + amps(r.I) + '</b>').join(' · ') : 'Switch on to draw the first line.') + '</p>'; },
    quests: [{ title: 'Hot and cold again', text: 'Heat the wire above 60 °C, then switch off and let it cool down.', done: s => s.cooled }, { title: 'Twice the current', text: 'Find the final temperature for one current and for twice that current.', done: pairs }, { title: 'Near boiling', text: 'Make the wire stay between 90 °C and 110 °C.', done: s => s.on && s.still && s.T >= 90 && s.T <= 110 }]
  };

  /* ---------- 2 · wire race ---------- */
  const THIN = wire('nichrome', .4, 60), THICK = wire('nichrome', .8, 40), CU = wire('copper', .4, 60), MELT = 60, TIME = 60, QUICK = 6, BEADS = [0, 1, 2, 3, 4];
  /* two wires in series: [name, wire, drawn radius, length in m, colour]; the first one is in front */
  const RACES = { mat: [['Nichrome', THIN, .024, .2, 0], ['Copper', CU, .024, .2, 1]], thick: [['Thick', THICK, .048, .2, 0], ['Thin', THIN, .024, .2, 0]], len: [['Short', THIN, .024, .1, 0], ['Long', THIN, .024, .2, 0]] };
  const start = () => ({ phase: 'ready', T: [ROOM, ROOM], t: 0, soak: [0, 0], fall: [BEADS.map(() => 0), BEADS.map(() => 0)] }), need = i => 60 + 45 * i, fallen = (s, k) => BEADS.filter(i => s.soak[k] >= need(i)).length;
  const winner = s => { const a = fallen(s, 0), b = fallen(s, 1); return a + b === 0 ? null : a === b ? 'same' : a > b ? 'front' : 'back'; };
  const race = {
    id: 'race', tab: 'Wire race', aim: 'The same current flows through both wires. From which one do the wax beads fall first?', view: { w: 7.4, h: 4.2, at: [-.25, .75, 0], yaw: 0, pitch: .56 },
    fresh: () => Object.assign({ race: 'mat', I: 1, guess: 'no', right: {}, thick: false, cool: false }, start()), keep: s => ({ right: s.right }),
    controls: [{ id: 'race', type: 'pick', label: 'Race', options: [['mat', 'Metal'], ['thick', 'Thickness'], ['len', 'Length']], change: s => { Object.assign(s, start(), { guess: 'no' }); } }, { id: 'guess', type: 'pick', label: 'Falls first', options: [['front', 'Front'], ['back', 'Back'], ['same', 'Same']], change: s => { if (s.phase !== 'ready') Object.assign(s, start()); } }, { id: 'I', label: 'Current', min: .5, max: 1.5, step: .25, fmt: amps, change: s => { Object.assign(s, start()); } }],
    actions: [{ id: 'go', label: s => s.phase === 'over' ? 'New beads' : 'Start the race', kind: 'main', sound: 'clunk', off: s => s.phase === 'run' || s.phase === 'ready' && s.guess === 'no', run(s) { if (s.phase === 'over') Object.assign(s, start(), { guess: 'no' }); else s.phase = 'run'; } }],
    step(s, dt) {
      let go = false; if (s.phase === 'run') {
        go = true; const sec = Math.min(dt * QUICK, TIME - s.t); s.t += sec; RACES[s.race].forEach(([, w], k) => { s.T[k] = warm(s.T[k], ROOM + w.rise * s.I * s.I, w.tau, sec); s.soak[k] += Math.max(0, s.T[k] - MELT) * sec; });
        if (s.t >= TIME) { s.phase = 'over'; const w = winner(s); if (w && w === s.guess) s.right = Object.assign({}, s.right, { [s.race]: true }); if (s.race === 'thick' && fallen(s, 0) === 5) s.thick = true; if (s.race === 'mat' && s.I === 1.5) s.cool = true; }
      } BEADS.forEach(i => [0, 1].forEach(k => { if (i < fallen(s, k) && s.fall[k][i] < 1) { s.fall[k][i] = to(s.fall[k][i], 1, 2.4 * dt); go = true; } })); return go;
    },
    build() {
      const g = new THREE.Group(), M = B.M, Y = 1.25, Z = [.75, -.75], X0 = -1.75, lead = M.solid(0xc23a4e, .5), black = M.solid(0x20242b, .5), box = B.supply(g, -3.3, 0, 0, 1.35), metal = [new THREE.MeshStandardMaterial({ color: 0x9a948c, metalness: .7, roughness: .4 }), new THREE.MeshStandardMaterial({ color: 0xe08a4a, metalness: .7, roughness: .3 })], wax = M.solid(0xf4d98a, .5);
      B.box(g, 5.6, .08, 2.7, M.solid(0x35547f, .5), .75, .04, 0); for (const z of Z) { B.post(g, X0, z, Y - .08).position.y = .08; B.box(g, 4.4, .05, .6, M.solid(0xe8edf3, .5), .7, .105, z); }
      B.wire(g, [[-3.7, 1.17, 0], [-3.55, 1.6, .35], [-2.5, 1.55, .8], [-2.05, 1.35, .8], [X0, Y, Z[0]]], lead, .035); B.wire(g, [[-2.9, 1.17, 0], [-2.75, 1.45, -.3], [-2.3, 1.5, -.7], [-2, 1.35, -.78], [X0, Y, Z[1]]], black, .035);
      const lanes = Z.map((z, k) => ({ z, k, end: B.post(g, 0, z, Y - .08), wire: B.link(g, 1, metal[0]), beads: BEADS.map(() => ({ wax: B.ball(g, .1, wax), pin: B.cyl(g, .022, .42, M.steel()), drop: B.cyl(g, .1, .02, wax) })) })), join = B.path(g, M.brass(), .05), flow = [0, 1].map(() => B.chevron(g, .09));
      return { group: g, pose(s) {
        const R = RACES[s.race], xs = R.map(r => X0 + r[3] * 20.5), on = s.phase === 'run'; box.set('Current', amps(on ? s.I : 0)); box.on(on);
        lanes.forEach((l, k) => { const [, , r, , c] = R[k], x1 = xs[k]; l.end.position.set(x1, .08, l.z); l.wire.material = metal[c]; l.wire.set([X0, Y, l.z], [x1, Y, l.z]); l.wire.scale.x = l.wire.scale.z = r; l.beads.forEach((b, i) => { const x = mix(X0, x1, (i + .75) / 5.5), f = s.fall[k][i], drop = f * f, y = Math.max(.17, Y - .3 - drop * 1.2), down = f === 1; b.wax.visible = !f; b.wax.position.set(x, Y, l.z); b.pin.position.set(x + (down ? .08 : 0), y, l.z); b.pin.rotation.z = down ? Math.PI / 2 - .1 : 0; b.drop.visible = f > .6; b.drop.position.set(x - .12, .14, l.z + .1); }); });
        join.set([[xs[0], Y, Z[0]], [xs[0] + .25, Y - .1, Z[0] - .25], [Math.max(...xs) + .32, Y - .2, 0], [xs[1] + .25, Y - .1, Z[1] + .25], [xs[1], Y, Z[1]]], s.race); flow.forEach((c, k) => { c.visible = on; c.put([mix(X0, xs[k], .02) + .12, Y + .17, Z[k]], [k ? -1 : 1, 0, 0]); });
        const W = wide(); return [0, 1].map(k => ({ key: 'n' + k, text: R[k][0] + (s.phase === 'ready' && !s.t ? '' : ' ' + deg(s.T[k])), cls: s.T[k] >= MELT ? 'red' : '', at: [W ? xs[k] + .15 : (X0 + xs[k]) / 2, Y, Z[k]], dx: W ? (k ? 62 : 74) : 0, dy: W ? (k ? -20 : 26) : k ? -24 : 30 }));
      } };
    },
    caption(s) {
      if (s.phase === 'run') return ['The same current flows in both wires. Wax melts at ' + MELT + ' °C…', '']; if (s.phase === 'ready') return s.guess === 'no' ? ['Each wax bead holds a pin. Say first: from which wire will they fall?', ''] : ['Good. Now start the race and see.', '']; const w = winner(s), ok = w === s.guess, a = ok ? '<b>You were right!</b> ' : '<b>A surprise!</b> ';
      if (!w) return ['No bead fell. The wires stayed below ' + MELT + ' °C. Try more current.', 'bad']; return [a + (s.race === 'mat' ? 'The nichrome wire got hot. The copper wire stayed cool.' : s.race === 'thick' ? 'The thin wire got much hotter than the thick one.' : 'Both wires got equally hot. The long one is only longer.'), ok ? 'good' : 'bad'];
    },
    cards(s) { const R = RACES[s.race], P = k => R[k][1].ohm * R[k][3] * s.I * s.I, on = s.phase !== 'ready'; return [['Front: ' + R[0][0].toLowerCase(), deg(s.T[0]), fallen(s, 0) + ' of 5 pins fell'], ['Back: ' + R[1][0].toLowerCase(), deg(s.T[1]), fallen(s, 1) + ' of 5 pins fell'], ['Heat each second', on ? fig(P(0), 2) + ' J' : '?', on ? 'front wire, all of it' : 'shown after the start'], ['Heat each second', on ? fig(P(1), 2) + ' J' : '?', on ? 'back wire, all of it' : Math.round(s.t) + ' s']]; },
    why(s) { const o = s.phase === 'over'; return { title: 'Same current, different heat', eq: !o ? 'more resistance → more heat from the same current' : s.race === 'mat' ? 'nichrome holds the current back 65 times more than copper' : s.race === 'thick' ? 'half as thick → 4 times the resistance' : 'twice as long → twice the heat, over twice the length', text: !o ? 'The current passes through one wire and then the other, so it is the same in both. Only the wires differ: in metal, thickness or length.' : s.race === 'mat' ? 'This is why heaters use nichrome and house wires use copper. Copper carries the current and hardly gets warm.' : s.race === 'thick' ? 'In a thin wire the current has less room, so the resistance is larger. The thin wire also has less surface to give its heat to the air.' : 'The long wire makes more heat in total. But each centimetre of both wires makes the same heat, so both have the same temperature.' }; },
    data(s) { const names = { mat: 'Metal', thick: 'Thickness', len: 'Length' }, R = RACES[s.race]; return '<h2>The two wires</h2>' + table(['', R[0][0], R[1][0]], [['Metal', ...R.map(r => r[4] ? 'copper' : 'nichrome')], ['Thickness', ...R.map(r => r[1] === THICK ? '0.8 mm' : '0.4 mm')], ['Length', ...R.map(r => r[3] * 100 + ' cm')], ['Resistance', ...R.map(r => fig(r[1].ohm * r[3], 2) + ' Ω')]]) + '<p class="note">The unit of resistance is the ohm (Ω). Right guesses: ' + (Object.keys(s.right).map(k => names[k]).join(', ') || 'none yet') + '.</p>'; },
    quests: [{ title: 'Three good guesses', text: 'Guess right in all three races: metal, thickness and length.', done: s => s.right.mat && s.right.thick && s.right.len }, { title: 'Wake the thick wire', text: 'Make all 5 pins fall from the thick wire too.', done: s => s.thick }, { title: 'Cool copper', text: 'Run the metal race with 1.50 A. Does the copper lose a pin?', done: s => s.cool }]
  };

  /* ---------- 3 · hot wire cutter ---------- */
  /* Heat that reaches the foam grows with (temperature - 100 °C) and with the time, so it falls with the speed. dose 1 just melts a cut. */
  const CUT = wire('nichrome', .3, 70), PACE = { slow: .6, normal: 1, fast: 1.5 }, CLEAN = 1.7, MM = 1.5, goalT = I => ROOM + CUT.rise * I * I, dose = s => Math.max(0, goalT(s.I) - 100) / 100 / PACE[s.pace], verdict = d => d < 1 ? 'cold' : d <= CLEAN ? 'clean' : 'hot';
  const SAY = { cold: 'Not cut', clean: 'Clean', hot: 'Too wide' }, FROM = -1.75, HIT = -1.25, END = 1.75; /* middle of the block; at HIT its edge touches the wire */
  const cutter = {
    id: 'cutter', tab: 'Hot wire cutter', aim: 'A hot nichrome wire melts its way through foam. Find the current that gives a clean cut.', view: { w: 8.6, h: 4.5, at: [-.75, 1.15, 0], yaw: .22, pitch: .42 },
    fresh: () => ({ I: .5, pace: 'normal', T: ROOM, x: FROM, phase: 'ready', r: null, d: 0, open: 0, bend: 0, log: [], got: {}, clean: {} }), keep: s => ({ log: s.log }),
    controls: [{ id: 'I', label: 'Current in the wire', min: .3, max: 1.6, step: .1, fmt: v => v.toFixed(1) + ' A', change: s => { if (s.phase === 'push') s.I = s.I0; } }, { id: 'pace', type: 'pick', label: 'Push', options: [['slow', 'Slow'], ['normal', 'Normal'], ['fast', 'Fast']], change: s => { if (s.phase === 'push') s.pace = s.p0; } }],
    actions: [{ id: 'push', label: 'Push the foam', kind: 'main', off: s => s.phase !== 'ready' || s.T !== goalT(s.I), run(s) { s.phase = 'push'; s.d = dose(s); s.r = verdict(s.d); s.I0 = s.I; s.p0 = s.pace; if (s.r !== 'cold') window.Sound.burn(); } }, { id: 'new', label: 'New block', off: s => s.phase !== 'done', run(s) { Object.assign(s, { phase: 'ready', r: null, d: 0, open: 0, x: FROM, bend: 0 }); } }],
    step(s, dt) {
      const g = goalT(s.I); let go = s.T !== g; s.T = warm(s.T, g, CUT.tau, dt * 5); if (s.phase === 'ready' || s.phase === 'done') return go; go = true;
      if (s.phase === 'back') { s.x = to(s.x, FROM, 1.2 * dt); s.bend = to(s.bend, 0, 1.6 * dt); if (s.x === FROM && !s.bend) s.phase = 'ready'; return true; }
      if (s.r === 'cold') { s.x = to(s.x, HIT + .3, .9 * dt); s.bend = Math.max(0, s.x - HIT); if (s.x === HIT + .3) finish(s, 'back'); } else { s.x = to(s.x, END, .9 * PACE[s.pace] * dt); if (s.x === END) { s.open = to(s.open, 1, 1.6 * dt); if (s.open === 1) finish(s, 'done'); } } return go;
    },
    build() {
      const g = new THREE.Group(), M = B.M, TOP = .25, H = 1, D = 1.5, L = 2.5, lead = M.solid(0xc23a4e, .5), black = M.solid(0x20242b, .5), box = B.supply(g, -4.3, 0, -.25, 1.25);
      B.box(g, 6.4, .16, 2.9, M.solid(0x2c4a73, .6), 0, TOP - .08, -.15); for (const x of [-2.9, 2.9]) for (const z of [-1.4, 1.1]) B.cyl(g, .1, .1, black, x, .05, z); B.box(g, .3, 2.5, .22, M.solid(0x35547f, .5), 0, TOP + 1.2, -1.42); B.box(g, .3, .2, 1.65, M.solid(0x35547f, .5), 0, TOP + 2.35, -.7); B.cyl(g, .08, .3, M.brass(), 0, TOP + 2.15, 0); B.cyl(g, .1, .02, M.brass(), 0, TOP + .01, 0);
      const nic = new THREE.MeshStandardMaterial({ color: 0xb9b2a8, metalness: .7, roughness: .35, emissive: 0xff3a12, emissiveIntensity: 0 }), hot = B.path(g, nic, .02);
      B.wire(g, [[-4.67, 1.1, -.25], [-4.55, 1.75, -.6], [-2.8, 2.9, -1.4], [-.8, 2.95, -1], [-.15, TOP + 2.48, -.5], [0, TOP + 2.45, -.1]], lead, .03); B.wire(g, [[-3.93, 1.1, -.25], [-3.8, 1.3, -.6], [-3.45, .5, -1.2], [-3, .05, -1.45], [-1.6, .04, -1.2], [-.3, .04, -.4], [0, .06, 0]], black, .03);
      /* foam: one uncut piece in front of the wire, two halves behind it; the pictures repeat with the length */
      const foam = () => { const t = B.paint(256, 256, x => { x.fillStyle = '#f6f8fa'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 260; i++) { const a = i * .618 % 1 * 256, b = i * i * .3247 % 1 * 256; x.strokeStyle = 'rgba(110,130,155,.4)'; x.beginPath(); x.arc(a, b, 8 + i % 4, 0, 7); x.stroke(); } }); t.redo(); t.wrapS = THREE.RepeatWrapping; return t; }, piece = () => { const t = foam(), m = B.box(g, 1, H, 1, new THREE.MeshStandardMaterial({ map: t, roughness: .9 })); m.put = (x0, x1, z0, z1) => { const l = x1 - x0; m.visible = l > .002; if (!m.visible) return; m.scale.set(l, 1, z1 - z0); m.position.set((x0 + x1) / 2, TOP + .01 + H / 2, (z0 + z1) / 2); t.repeat.x = Math.max(.05, l / 1.2); }; return m; }, whole = piece(), front = piece(), back = piece(), brown = M.solid(0xffffff, .7), skins = [0, 1].map(() => B.box(g, 1, H, .012, brown));
      return { group: g, pose(s) {
        box.set('Current', s.I.toFixed(1) + ' A'); box.on(true); nic.emissiveIntensity = Math.max(0, s.T - 480) / 150; nic.color.setHex(s.T > 480 ? 0x6a2a1c : 0xb9b2a8); hot.set([[0, TOP, 0], [s.bend * .75, TOP + .35, 0], [s.bend, TOP + .6, 0], [s.bend * .75, TOP + 1, 0], [0, TOP + 2.05, 0]], s.bend.toFixed(3));
        const a = s.x - L / 2, b = s.x + L / 2, cut = s.r && s.r !== 'cold' ? Math.max(0, Math.min(b, b > 0 ? b : 0)) : 0, w0 = Math.max(a, 0), gap = Math.max(.03, s.d * MM * .045) / 2, o = ease(s.open) * .3, isCut = cut > 0; whole.put(a, isCut ? Math.max(a, Math.min(0, b)) : b, -D / 2, D / 2); front.put(isCut ? w0 : 0, isCut ? b : 0, gap + o, D / 2 + o); back.put(isCut ? w0 : 0, isCut ? b : 0, -D / 2 - o, -gap - o); brown.color.setHex(s.r === 'hot' ? 0x9c6a3a : 0xeef2f6);
        skins.forEach((m, k) => { m.visible = isCut; m.scale.x = Math.max(.001, b - w0); m.position.set((w0 + b) / 2, TOP + .01 + H / 2, (k ? -1 : 1) * (gap + o - .004)); });
        const W = wide(), L1 = [{ key: 'T', text: 'Wire ' + deg(s.T), cls: s.T > 100 ? 'red' : '', at: [0, TOP + 1.75, 0], dx: W ? 70 : 52, dy: 0 }]; if (s.phase === 'done') L1.push({ key: 'g', text: 'Gap ' + fig(s.d * MM, 2) + ' mm', cls: s.r === 'hot' ? 'red' : 'blue', at: [b, TOP + H, 0], dy: -26 }); return L1;
      } };
    },
    caption(s) {
      if (s.phase === 'push') return [s.r === 'cold' ? 'The wire is not hot enough. The foam only bends it…' : 'The hot wire melts its way through the foam…', '']; if (s.phase === 'back') return ['<b>Too cold.</b> The wire did not melt the foam. More current, or push more slowly.', 'bad'];
      if (s.phase === 'done') return s.r === 'clean' ? ['<b>A clean cut!</b> The gap is only ' + fig(s.d * MM, 2) + ' mm wide.' + (Object.keys(s.clean).length < 3 ? ' Can you do it at another speed?' : ''), 'good'] : ['<b>Too much heat.</b> The foam melted ' + fig(s.d * MM, 2) + ' mm wide and turned brown.', 'bad'];
      return s.T !== goalT(s.I) ? ['The wire changes its temperature…', ''] : s.log.length && s.log[s.log.length - 1].r === 'cold' ? ['The last try was too cold. Change the current or the speed.', ''] : ['Set the current, choose a speed and push the foam against the wire.', ''];
    },
    cards(s) { const l = s.log[s.log.length - 1]; return [['Wire', deg(s.T), s.T > 500 ? 'it glows dark red' : 'but it looks cold'], ['Current', s.I.toFixed(1) + ' A', 'nichrome, 0.3 mm thick'], ['Last cut', l ? SAY[l.r] : 'None', l ? l.r === 'cold' ? 'the wire only bent' : 'gap ' + fig(l.d * MM, 2) + ' mm' : 'a good gap: under ' + fig(CLEAN * MM, 2) + ' mm'], ['Clean at', Object.keys(s.clean).length + ' of 3', 'speeds']]; },
    why: s => ({ title: 'Heat needs current and time', eq: 'more current or more time → more heat in the foam', text: s.got.cold && s.got.hot ? 'With a fast push the wire has little time at each place, so it must be hotter. With a slow push less current is enough. Too much heat melts foam far from the wire.' : 'Foam gets soft at about 100 °C and then melts. The hot wire touches each place only for a moment. In this moment it must give enough heat to melt a thin line, but not more.' }),
    data: s => '<h2>Your cuts</h2>' + (s.log.length ? table(['Current', 'Speed', 'Wire', 'Result'], s.log.map(l => [l.I.toFixed(1) + ' A', l.pace, deg(goalT(l.I)), l.r === 'cold' ? 'not cut' : fig(l.d * MM, 2) + ' mm'])) + '<p class="note">Clean: a gap of ' + fig(CLEAN * MM, 2) + ' mm or less.</p>' : '<p class="note">Push the foam. Each cut is written here.</p>'),
    quests: [{ title: 'Two mistakes', text: 'See what happens when the wire is too cold, and when it is too hot.', done: s => s.got.cold && s.got.hot }, { title: 'Clean cut', text: 'Cut a block with a gap of ' + fig(CLEAN * MM, 2) + ' mm or less.', done: s => s.got.clean }, { title: 'Every speed', text: 'Make one clean cut at each speed: slow, normal and fast.', done: s => Object.keys(s.clean).length === 3 }]
  };
  function finish(s, phase) { s.phase = phase; s.got = Object.assign({}, s.got, { [s.r]: true }); if (s.r === 'clean') s.clean = Object.assign({}, s.clean, { [s.pace]: true }); s.log = s.log.concat([{ I: s.I, pace: s.pace, r: s.r, d: s.d }]).slice(-5); }

  window.Lab.start([heat, race, cutter]);
})();
