/* Unit 6: Everyday applications */
(function () {
  const C = C7, { F, M, T, K, range, choice, add } = C, X = C.machines;

  /* everyday levers: [name, class, load arm cm, effort arm cm, load N, where the fulcrum is] */
  const TOOLS = [['See-saw', 1, 100, 100, 300, 'the middle support'], ['Crowbar', 1, 10, 80, 800, 'the block under the bar'], ['Wheelbarrow', 2, 40, 120, 600, 'the wheel'], ['Bottle opener', 2, 2, 12, 120, 'the tip on the cap'], ['Tongs', 3, 20, 8, 2, 'the joined end'], ['Fishing rod', 3, 200, 40, 10, 'the end held at the waist']];
  const tools = {
    nav: 'Levers at home', title: 'Which lever is it?', env: 'village', cam: { w: 7.5, h: 3.6, target: [0, 1.2, 0] },
    explain: 'Pick a tool. The coloured markers show its fulcrum, load and effort. What sits in the middle decides the class.',
    params: [choice('k', 'Tool', TOOLS.map((t, i) => [i, t[0]]))],
    reads: { c: 'Class', ma: 'Mechanical advantage', e: 'Effort', l: 'Load' },
    steps: ['Guess the class before reading it.', 'Find the part in the middle.', 'Which tools multiply force and which multiply distance?'],
    remember: ['Middle part: fulcrum = class 1, load = class 2, effort = class 3.', 'Think F, L, E for classes 1, 2, 3.'],
    note: 'Simplified drawings; arm lengths and loads are typical example values.',
    auto: TOOLS.map((t, i) => [{ k: i }, `${t[0]}: class ${t[1]}.`]),
    make(root) {
      add(root, K.rbox(5.4, .12, .6, .04), C.surface('wood', [4, 1]), [0, .45, 0]); for (const x of [-2.5, 2.5]) add(root, K.box(.14, .45, .5), M.wood(), [x, .22, 0]);
      const man = C.person(root, 'friend');
      const G = TOOLS.map(() => C.group(root)), steel = M.metal(0xc7ced8, .3), red = M.paint(0xd9483b), blue = M.paint(0x2f7df0);
      /* each model: beam group that turns about the fulcrum at its origin */
      const beams = G.map(g => C.group(g)), fx = [0, -1.3, -1.6, -1.2, -1.8, -1.9], xl = [-1.8, -.45, -.5, -.45, 2.8, 3.6], xe = [1.8, 2.8, 2.2, 2.2, 1.1, .75];
      add(beams[0], K.rbox(4.2, .1, .5, .03), red); for (const x of [-1.8, 1.8]) add(beams[0], K.cyl(.22, .22, .3, 20), blue, [x, .2, 0]);
      add(beams[1], K.cyl(.07, .07, 3.6, 12), steel, [1.1, 0, 0], [0, 0, Math.PI / 2]); add(beams[1], K.rbox(.5, .45, .7, .05), C.surface('concrete'), [-.6, .24, 0]);
      add(beams[2], new T.CylinderGeometry(.75, .45, .7, 4), blue, [1.1, .4, 0], [0, Math.PI / 4, 0]); add(beams[2], K.cyl(.05, .05, 3.2, 10), steel, [1.5, .1, .35], [0, 0, Math.PI / 2]); add(G[2], K.cyl(.32, .32, .18, 28), M.rubber(), [fx[2], .83, .1], [Math.PI / 2, 0, 0]);
      add(beams[3], K.rbox(3.6, .09, .25, .03), steel, [1.5, .1, 0]); add(G[3], K.cyl(.3, .24, 1.1, 24), M.glass ? M.paint(0x2f8f5b) : M.paint(0x2f8f5b), [xl[3] + fx[3], .95, 0]);
      for (const s of [-1, 1]) add(beams[4], K.rbox(3, .07, .12, .02), steel, [1.45, s * .16, 0], [0, 0, s * .07]); add(beams[4], new T.SphereGeometry(.18, 20, 14), M.matte(0xe0a92e), [2.9, 0, 0]);
      add(beams[5], K.cyl(.018, .06, 3.6, 10), C.surface('wood'), [1.8, 0, 0], [0, 0, -Math.PI / 2]); const line = add(beams[5], K.cyl(.006, .006, .8, 6), M.dark(), [3.6, -.4, 0]); add(beams[5], new T.SphereGeometry(.12, 16, 10), M.satin(0x3ee0c4), [3.6, -.85, 0]);
      const mk = (col) => add(root, new T.SphereGeometry(.11, 20, 14), M.glow(col, 1.4)), F0 = mk(0xffffff), L = mk(0xffc857), E = mk(0x3ee0c4), ae = C.arrow(root, K.CYAN, .05), al = C.arrow(root, K.AMBER, .05);
      let k = 0, pos = [[0, 0], [0, 0], [0, 0]];
      const Y = [1.15, .75, .95, 1.45, 1.2, 1.15];
      return { dur: () => 2,
        draw(t, P) {
          k = P.k; const [, cls] = TOOLS[k], u = Math.sin(Math.min(1, t / 2) * Math.PI), th = (cls === 1 ? -1 : 1) * u * (k === 4 ? .04 : .12);
          G.forEach((g, i) => { g.visible = i === k; }); beams[k].position.set(fx[k], Y[k], 0); beams[k].rotation.z = th;
          const at = x => [fx[k] + x * Math.cos(th), Y[k] + x * Math.sin(th)], f = [fx[k], Y[k]], l = at(xl[k]), e = at(xe[k]); pos = [f, l, e];
          F0.position.set(f[0], f[1] - .12, .42); L.position.set(l[0], l[1], .42); E.position.set(e[0], e[1], .42);
          C.work(man, { at: [e[0], e[1], k === 2 ? .2 : -.04], face: -Math.PI / 2, spread: k === 0 ? .2 : .1 }); const up = cls === 1 ? -1 : 1; ae.vec(e[0], e[1] - up * .75, .5, 0, up * .6); al.vec(l[0], l[1] + .8, .5, 0, -.6);
        },
        read: (t, P, done) => { const d = TOOLS[P.k], ma = d[3] / d[2], e = d[4] / ma; return [{ c: 'Class ' + d[1], ma: F(ma, 2), e: F(e, 1) + ' N', l: F(d[4], 0) + ' N' }, done ? 'rest' : 'info', d[0] + ': class ' + d[1] + ' lever', `Fulcrum: ${d[5]}. ${ma > 1 ? 'It multiplies force.' : ma < 1 ? 'It multiplies distance and speed.' : 'It changes the direction of the force.'}`]; },
        labels: [C.label(() => 'Fulcrum', () => [pos[0][0], pos[0][1] - .45, .6], undefined, 1, -28), C.label(() => 'Load', () => [pos[1][0], pos[1][1] + 1, .5], 'amber', 3), C.label(() => 'Effort', () => [pos[2][0], pos[2][1] + (TOOLS[k][1] === 1 ? 1 : -.75), .5], 'cyan', 3)] };
    }
  };
  C.activity(tools);
  const wheel = X.wheel({ env: 'village' }); wheel.nav = 'Well'; C.activity(wheel);

  C.activity({
    nav: 'Watermill', title: 'Energy transformation in a watermill', env: 'village', cam: { w: 11.5, h: 6.4, target: [-1.6, 2.2, 0], dir: [.22, .42, 1] },
    explain: 'Water falling from a channel turns a wheel that grinds grain. Potential energy becomes kinetic energy, then useful work.',
    params: [range('h', 'Height of water fall', 1, 3, .5, 2, 'm', 1), range('q', 'Water each second', 10, 50, 10, 20, 'kg'), range('n', 'Efficiency of mill', 20, 60, 10, 30, '%')],
    reads: { p: 'Power of falling water', u: 'Useful power', g: 'Work in 10 s', s: 'Wheel turns' },
    steps: ['Raise the channel.', 'Send more water.', 'Where does the rest of the power go?'],
    remember: ['Power of falling water = m × g × h each second.', 'Only part becomes useful work; the rest goes to splashing, sound and heat.'],
    note: 'g = 10 m/s². Water drops and wheel speed are schematic.',
    auto: [[{ h: 2, q: 20, n: 30 }, '400 W arrives, 120 W is useful.'], [{ h: 3, q: 50, n: 30 }, 'Higher and more water: faster wheel.']],
    make(root) {
      const CY = 1.4, HIT = CY + 1.02, stone = C.surface('concrete'), oak = C.surface('wood', [3, 1]), timber = M.wood();
      const water = M.satin(0x3f9fd6), deep = new T.MeshStandardMaterial({ color: 0x14607f, roughness: .12, metalness: .45 }), foam = M.satin(0xdff4ff);
      /* mill house behind the wheel; the axle goes into its front wall */
      add(root, K.box(2.3, 2.4, 1.3), C.surface('brick', [1, 1]), [.7, 1.2, -1.85]); add(root, new T.ConeGeometry(1.85, 1, 4), M.paint(0x8a3226), [.7, 2.9, -1.85], [0, Math.PI / 4, 0]);
      add(root, K.box(.55, 1.1, .05), timber, [1.35, .55, -1.18]);
      /* tail race: stone-lined pool under the wheel */
      add(root, K.box(3.6, .06, 1.3), deep, [-.4, .06, 0]); for (const z of [-.72, .72]) add(root, K.rbox(3.8, .22, .16, .05), stone, [-.4, .11, z]); for (const x of [-2.3, 1.5]) add(root, K.rbox(.16, .22, 1.6, .05), stone, [x, .11, 0]);
      /* wheel with radial paddles, carried on two bearing posts */
      const wheel = C.group(root); wheel.position.set(0, CY, 0);
      for (const z of [-.35, .35]) add(wheel, new T.TorusGeometry(1.08, .06, 10, 56), timber, [0, 0, z]);
      for (let i = 0; i < 16; i++) { const g = C.group(wheel); g.rotation.z = i / 16 * Math.PI * 2; for (const z of [-.35, .35]) add(g, K.box(.055, 1.08, .055), timber, [0, .54, z]); add(g, K.box(.055, .34, .76), oak, [0, 1.1, 0]); }
      add(wheel, K.cyl(.2, .2, .82, 20), timber, [0, 0, 0], [Math.PI / 2, 0, 0]); add(wheel, K.cyl(.09, .09, 1.9, 16), M.metal(), [0, 0, -.35], [Math.PI / 2, 0, 0]);
      for (const z of [-.55, .55]) { add(root, K.box(.16, CY, .14), timber, [0, CY / 2, z]); add(root, K.rbox(.3, .24, .16, .05), M.dark(), [0, CY, z]); }
      /* belt drive from the axle to the millstones */
      const pulleyA = C.group(root); pulleyA.position.set(0, CY, -.9); const pulleyB = C.group(root); pulleyB.position.set(2.35, CY, -.9);
      for (const p of [pulleyA, pulleyB]) { add(p, K.cyl(.22, .22, .1, 28), M.metal(0x8b939e, .4), [0, 0, 0], [Math.PI / 2, 0, 0]); add(p, K.box(.36, .05, .02), M.paint(0xffc857), [0, 0, .065]); }
      for (const y of [.22, -.22]) add(root, K.box(2.35, .035, .06), M.rubber(), [1.175, CY + y, -.9]);
      add(root, K.cyl(.05, .05, .9, 10), M.metal(), [2.35, CY - .45, -.9]);
      add(root, K.cyl(.5, .55, .5, 32), stone, [2.35, .25, -.9]); const runner = C.group(root); runner.position.set(2.35, .66, -.9);
      add(runner, K.cyl(.46, .46, .26, 32), C.surface('concrete'), [0, 0, 0]); add(runner, K.box(.8, .04, .07), M.dark(), [0, .15, 0]);
      add(root, new T.ConeGeometry(.3, .35, 20), M.matte(0xe0b94a), [2.2, .17, .05]);
      /* a river on higher ground feeds the channel; its tail water flows away as a river too */
      const ribbon = (pts, width, y, mat) => { const curve = new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, y, z))), pos = [], idx = [], N = 48;
        for (let i = 0; i <= N; i++) { const u = i / N, p = curve.getPoint(u), d = curve.getTangent(u), w = width(u) / 2; pos.push(p.x - d.z * w, p.y, p.z + d.x * w, p.x + d.z * w, p.y, p.z - d.x * w); if (i < N) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return { g, curve, mat }; };
      const wet = new T.MeshStandardMaterial({ color: 0x1b7fae, roughness: .15, metalness: .35, side: T.DoubleSide }), sand = new T.MeshStandardMaterial({ color: 0xbfa877, roughness: 1, side: T.DoubleSide });
      const stream = (parent, pts, width, y, count) => { const bed = ribbon(pts, u => width(u) + .5, y - .012, sand), top = ribbon(pts, width, y, wet); add(parent, bed.g, sand); add(parent, top.g, wet);
        const marks = Array.from({ length: count }, () => add(parent, K.box(.26, .008, .045), foam));
        return t => marks.forEach((m, i) => { const u = (i / count + t * .12) % 1, p = top.curve.getPoint(u), d = top.curve.getTangent(u), off = ((i % 5) - 2) * .13 * width(u); m.position.set(p.x - d.z * off, y + .012, p.z + d.x * off); m.rotation.y = -Math.atan2(d.z, d.x); }); };
      const hill = C.group(root), hillTop = C.group(root);
      /* rocky hillside: a box pushed out irregularly, wider at the foot; the top edge stays level */
      const rock = new T.BoxGeometry(3.4, 1, 5.6, 14, 8, 22), rp = rock.attributes.position;
      for (let i = 0; i < rp.count; i++) { const x = rp.getX(i), y = rp.getY(i), z = rp.getZ(i), up = y + .5, foot = (1 - up) * .55, n = (Math.sin(x * 4.1 + y * 9 + z * 2.3) + Math.sin(z * 5.7 - y * 13 + x * 2) + Math.sin((x + z) * 11 + y * 5)) * .07 * (1 - up * up * up);
        if (Math.abs(x) > 1.69) rp.setX(i, x + Math.sign(x) * (foot + n)); if (Math.abs(z) > 2.79) rp.setZ(i, z + Math.sign(z) * (foot + n)); }
      const face = rock.toNonIndexed(); face.computeVertexNormals(); add(hill, face, C.surface('soil', [3, 2]), [-5.3, .5, -1.6]); add(hillTop, K.box(3.42, .1, 5.62), C.surface('grass', [3, 4]), [-5.3, -.05, -1.6]);
      for (let i = 0; i < 34; i++) { const u = (i * .618) % 1, v = (i * .377) % 1, st = add(root, new T.DodecahedronGeometry(.1 + (i % 4) * .06), C.surface('concrete'), i % 3 ? [-3.15 + (i % 2) * .15, .08 + v * .15, -4.3 + u * 5.4] : [-6.8 + u * 3.3, .08 + v * .15, 1.75 + v * .2]); st.rotation.set(i, i * 2, 0); }
      const river = stream(hillTop, [[-6.4, -4.3], [-5.2, -2.9], [-5.7, -1.4], [-4.7, -.25], [-3.55, 0]], u => 1.25 - .65 * u * u, .03, 26);
      for (let i = 0; i < 9; i++) add(hillTop, new T.DodecahedronGeometry(.1 + (i % 3) * .05), C.surface('concrete'), [-6.6 + (i % 2) * 2.5 + (i % 3) * .2, .08, -3.9 + i * .47]);
      /* sluice gate where the river enters the channel */
      for (const z of [-.42, .42]) add(hillTop, K.box(.1, .75, .1), timber, [-3.6, .35, z]); add(hillTop, K.box(.12, .1, .96), timber, [-3.6, .72, 0]); add(hillTop, K.box(.06, .25, .72), oak, [-3.6, .5, 0]);
      const tail = stream(root, [[-1.9, .1], [-3, .8], [-3.4, 2], [-5, 2.8], [-7.6, 3.4]], u => .8 + .7 * u, .05, 24);
      const chute = C.group(root); add(chute, K.box(2.6, .08, .62), oak, [0, -.1, 0]); for (const z of [-.34, .34]) add(chute, K.box(2.6, .26, .07), oak, [0, 0, z]);
      const flow = add(chute, K.box(2.6, .1, .6), water, [0, -.03, 0]), ripples = Array.from({ length: 9 }, () => add(chute, K.box(.16, .012, .05), foam));
      const post = add(root, K.box(.14, 1, .14), timber, [-2.1, .5, -.3]);
      const fall = add(root, new T.BufferGeometry(), water), drops = Array.from({ length: 50 }, () => add(root, new T.SphereGeometry(.035, 8, 6), foam)), splash = Array.from({ length: 30 }, () => add(root, new T.SphereGeometry(.03, 8, 6), foam));
      let P0, turns = 0, key = ''; const ch = C.bars('Power'); const Pin = P => P.q * 10 * P.h, om = P => Pin(P) * P.n / 100 / 80;
      const along = (u, top) => [-1 + .28 * u, top - .05 - (top - .05 - HIT) * u * u];
      return { chart: ch, dur: () => 10,
        draw(t, P) {
          P0 = P; const top = HIT + P.h, w = .25 + P.q * .007;
          chute.position.set(-2.3, top, 0); hill.scale.y = top - .08; hillTop.position.y = top - .08; river(t); tail(t); flow.scale.z = w / .5; post.scale.y = top - .14; post.position.y = (top - .14) / 2;
          ripples.forEach((r, i) => { const u = (i / 9 + t * .7) % 1; r.position.set(-1.2 + 2.4 * u, .025, (i % 3 - 1) * w * .3); });
          if (key !== P.h + '/' + P.q) { key = P.h + '/' + P.q; fall.geometry.dispose(); fall.geometry = K.tube(Array.from({ length: 9 }, (_, i) => [...along(i / 8, top), 0]), .045 + P.q * .0016, 40, 10); }
          drops.forEach((d, i) => { const u = (i / 50 + t * 1.4) % 1, [x, y] = along(u, top); d.position.set(x + (i % 3 - 1) * .06, y, (i % 5 - 2) * w * .18); });
          splash.forEach((d, i) => { const u = (i / 30 + t * 2.1) % 1, dir = i % 2 ? 1 : -1, v = .2 + (i % 7) * .05; d.visible = i < 8 + P.q * .45; d.position.set(-.72 + dir * v * u, HIT + .5 * u - .9 * u * u, (i % 9 - 4) * .08); });
          /* water lands on the left side and pushes it down: anticlockwise seen from the front */
          const ang = om(P) * t; turns = ang / (2 * Math.PI); wheel.rotation.z = ang; pulleyA.rotation.z = ang; pulleyB.rotation.z = ang; runner.rotation.y = ang;
          ch.draw([['Water', Pin(P), '#5aa8ff'], ['Useful', Pin(P) * P.n / 100, '#3ee0c4'], ['Lost', Pin(P) * (1 - P.n / 100), '#ff5d73']], 1500, 'W');
        },
        read: (t, P, done) => [{ p: F(Pin(P), 0) + ' W', u: F(Pin(P) * P.n / 100, 0) + ' W', g: F(Pin(P) * P.n / 10, 0) + ' J', s: F(turns, 1) }, done ? 'rest' : 'info', 'PE → KE → work', `${F(P.q, 0)} kg/s × 10 × ${F(P.h, 1)} m = ${F(Pin(P), 0)} W`],
        labels: [C.label(() => P0 ? F(P0.h, 1) + ' m fall' : '', () => [-1.3, HIT + (P0 ? P0.h : 0) + .45], 'cyan', 3), C.label(() => 'Grain mill', () => [.7, 3.75, -1.85], undefined, 1), C.label(() => 'River', () => [-5.6, HIT + (P0 ? P0.h : 0) + .35, -1.6], 'cyan', 1), C.label(() => 'Millstones', () => [2.35, 1.95, -.9], undefined, 1)] };
    }
  });

  C.missions(X.ramp({ env: 'village' }), [
    ['A mover can push only 100 N. Load a 400 N drum onto a 1 m truck bed.', P => P.w === 400 && P.h === 1 && P.l >= 4, { w: 400, h: 1, l: 4 }],
    ['Build a wheelchair ramp for a 0.5 m step with MA = 10 or more.', P => P.h === .5 && P.l >= 5, { h: .5, l: 6, w: 200 }],
    ['Only 3 m of space, 1.5 m height, 300 N load. Set it up.', P => P.l === 3 && P.h === 1.5 && P.w === 300, { l: 3, h: 1.5, w: 300 }],
    ['Find a ramp that halves the force needed.', P => P.l === 2 * P.h, { l: 4, h: 2, w: 200 }],
    ['Push exactly 50 N to raise 300 N.', P => P.w === 300 && P.l === 6 * P.h, { w: 300, h: 1, l: 6 }]
  ], { title: 'Real-life missions', defs: { l: 2, h: 1.5, w: 200 } });
})();
