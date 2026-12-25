/* ===== shared simple-machine activities (units 4, 5 and 6) ===== */
(function () {
  const C = C7, { F, M, T, K, range, choice, add } = C;
  const X = C.machines = {};

  /* lever: class 1 fulcrum in the middle, class 2 load in the middle, class 3 effort in the middle */
  X.lever = o => ({
    nav: 'Lever', title: 'The lever', env: o.env, cam: { w: 9.5, h: 4.8 },
    explain: 'A lever turns about a fulcrum. It balances when effort × effort arm = load × load arm.',
    params: [choice('c', 'Class of lever', [[1, 'Class 1'], [2, 'Class 2'], [3, 'Class 3']]), range('w', 'Load', 50, 300, 50, 200, 'N'), range('a', 'Load arm', .5, 2.5, .5, 1, 'm', 1), range('b', 'Effort arm', .5, 3, .5, 2, 'm', 1)],
    reads: { e: 'Effort needed', ma: 'Mechanical advantage', i: 'Work put in', o: 'Work got out' },
    steps: ['Class 1: make the effort arm longer than the load arm.', 'Switch to class 2, then class 3.', 'Which class always needs more force than the load?'],
    remember: ['Effort × effort arm = load × load arm.', 'Class 2: effort arm is longer, so MA > 1.', 'Class 3: effort arm is shorter, so MA < 1 but the load moves farther and faster.'],
    note: 'Weightless beam, no friction. Class 2 needs effort arm longer than load arm; class 3 needs it shorter.',
    auto: [[{ c: 1, w: 200, a: 1, b: 2 }, 'Class 1: half the load is enough.'], [{ c: 2, w: 300, a: 1, b: 3 }, 'Class 2: one third of the load.'], [{ c: 3, w: 100, a: 2, b: 1 }, 'Class 3: more force, more distance.']],
    make(root) {
      const pivot = C.group(root), beam = add(pivot, K.rbox(1, .14, .7, .03), C.surface('wood', [3, 1])), ful = add(root, new T.CylinderGeometry(0, .55, 1, 4), M.metal(0x8b939e, .4), [0, .5, 0], [0, Math.PI / 4, 0]);
      const box = C.crate(pivot, .7), grip = add(pivot, K.rbox(.4, .16, .72, .03), M.paint(0x3ee0c4)), eff = C.arrow(root, K.CYAN, .08), wt = C.arrow(root, K.AMBER, .08), man = C.person(root, 'friend'), ch = C.bars('Load and effort');
      let fx = 0, lx = 0, ex = 0, ly = 0, ey = 0, P0;
      const ok = P => P.c === 1 || (P.c === 2 ? P.b > P.a : P.b < P.a), E = P => P.w * P.a / P.b;
      return { chart: ch, dur: () => 2,
        draw(t, P) {
          P0 = P; const u = K.smooth(Math.min(1, t / 2)), th = .14 * u, one = P.c === 1; fx = one ? 0 : -1.8;
          const xl = one ? -P.a : P.a, xe = P.b * (one ? 1 : 1); pivot.position.set(fx, 1.05, 0); pivot.rotation.z = one ? -th : th; ful.position.x = fx;
          const lo = Math.min(0, xl, xe) - .3, hi = Math.max(0, xl, xe) + .3; beam.scale.x = hi - lo; beam.position.x = (lo + hi) / 2; box.position.set(xl, .07, 0); grip.position.set(xe, 0, 0);
          const c = Math.cos(pivot.rotation.z), s = Math.sin(pivot.rotation.z); lx = fx + xl * c; ly = 1.05 + xl * s; ex = fx + xe * c; ey = 1.05 + xe * s;
          const len = E(P) * .006; if (one) eff.vec(ex + .3, ey + .15 + len, .15, 0, -len); else eff.vec(ex, ey - .15 - len, .45, 0, len);
          wt.vec(lx, ly + .1, .55, 0, -P.w * .004); C.work(man, { at: [ex, ey + (one ? .12 : -.08), -.3], face: -Math.PI / 2, spread: .17, effort: one ? .12 * u : 0 });
          ch.draw([['Load', P.w, '#ffc857'], ['Effort', E(P), '#3ee0c4']], Math.max(P.w, E(P)), 'N');
        },
        read: (t, P, done) => { const u = K.smooth(Math.min(1, t / 2)), lift = P.a * Math.sin(.14 * u); return [{ e: F(E(P), 0) + ' N', ma: F(P.b / P.a, 2), i: F(P.w * lift, 1) + ' J', o: F(P.w * lift, 1) + ' J' }, !ok(P) ? 'motion' : done ? 'rest' : 'info', !ok(P) ? 'Not a class ' + P.c + ' layout' : 'Balanced: ' + F(E(P), 0) + ' N lifts ' + F(P.w, 0) + ' N', !ok(P) ? (P.c === 2 ? 'Make the effort arm longer than the load arm.' : 'Make the effort arm shorter than the load arm.') : `${F(E(P), 0)} × ${F(P.b, 1)} = ${F(P.w, 0)} × ${F(P.a, 1)}`]; },
        labels: [C.label(() => P0 ? 'Load ' + F(P0.w, 0) + ' N' : '', () => [lx, ly + 1.1], 'amber', 3), C.label(() => P0 ? 'Effort ' + F(E(P0), 0) + ' N' : '', () => [ex, ey + (P0 && P0.c === 1 ? 1.1 : -.6), .45], 'cyan', 3), C.label(() => 'Fulcrum', () => [fx, .2, .6], undefined, 1, -30)] };
    }
  });

  /* pulleys: n rope parts hold the load */
  X.pulley = o => ({
    nav: 'Pulley', title: 'Pulleys', env: o.env, cam: { w: 9, h: 6, target: [0, 2.5, 0] },
    explain: 'The load is shared by the rope parts that hold it. Without friction, effort = load ÷ number of supporting parts.',
    params: [choice('n', 'Arrangement', [[1, 'Fixed'], [2, 'Movable'], [4, 'Block: 4 parts']]), range('w', 'Load', 100, 400, 50, 200, 'N'), ...(o.friction ? [range('eff', 'Efficiency', 50, 100, 10, 100, '%')] : [])],
    reads: { e: 'Effort needed', ma: 'Mechanical advantage', r: 'Rope pulled', w: 'Work in / out' },
    steps: ['Start with the fixed pulley.', 'Change to movable. What happens to the rope length?', 'Try 4 supporting parts.'],
    remember: ['A fixed pulley only changes the direction of the force (MA = 1).', 'A movable pulley halves the effort but you pull twice the rope.', 'A simple machine never saves work.'],
    note: 'Pulley and rope weights are ignored.' + (o.friction ? ' Efficiency stands for friction losses.' : ''),
    auto: [[{ n: 1, w: 200 }, 'Fixed: pull 200 N for 200 N.'], [{ n: 2, w: 200 }, 'Movable: 100 N, twice the rope.'], [{ n: 4, w: 400 }, 'Four parts: 100 N lifts 400 N.']],
    make(root) {
      add(root, K.box(5, .3, .5), C.surface('wood', [3, 1]), [0, 5.2, 0]); for (const x of [-2.4, 2.4]) add(root, K.box(.22, 5.2, .22), M.wood(), [x, 2.6, -.3]);
      const wheel = () => { const g = C.group(root); add(g, K.cyl(.3, .3, .14, 28), M.metal(0xb9c2cc, .3), [0, 0, 0], [Math.PI / 2, 0, 0]); add(g, K.box(.08, .5, .08), M.dark(), [0, 0, .12]); add(g, K.cyl(.05, .05, .3, 10), M.dark(), [0, 0, 0], [Math.PI / 2, 0, 0]); return g; };
      for (const hx of [-.6, -.3]) add(root, K.box(.05, .5, .05), M.dark(), [hx, 4.95, -.12]);
      const top = [wheel(), wheel()], bot = [wheel(), wheel()], ropes = Array.from({ length: 8 }, () => C.rod(root, M.matte(0xd9b06a), .025)), box = C.crate(root, .9), man = C.person(root, 'student', Math.PI), eff = C.arrow(root, K.CYAN, .07), ch = C.bars('Load and effort');
      let y = 1, hy = 2, P0;
      const E = P => P.w / P.n / ((P.eff || 100) / 100);
      return { chart: ch, dur: () => 3,
        draw(t, P) {
          P0 = P; const u = K.smooth(Math.min(1, t / 3)), rise = .8 * u, n = P.n; y = .3 + rise; hy = 1.95;
          top.forEach((g, i) => { g.visible = i === 0 || n === 4; }); bot.forEach((g, i) => { g.visible = n === 2 && i === 0 || n === 4; });
          ropes.forEach(r => { r.visible = false; }); const seg = (i, ax, ay, bx, by) => { ropes[i].visible = true; ropes[i].join(ax, ay, bx, by); };
          box.position.set(n === 1 ? -.9 : -.7, y, 0);
          const by = y + 1.25, hx0 = n === 1 ? 1.1 : 1.3;
          if (n === 1) { top[0].position.set(-.6, 4.7, 0); seg(0, -.9, y + .9, -.9, 4.7); seg(1, -.3, 4.7, 1.1, hy); seg(6, hx0, hy, hx0, .06); }
          if (n === 2) { top[0].position.set(.3, 4.7, 0); bot[0].position.set(-.7, by, 0); seg(0, -1, 5.05, -1, by); seg(1, -.4, by, 0, 4.7); seg(2, .6, 4.7, 1.3, hy); seg(6, hx0, hy, hx0, .06); seg(3, -.7, by - .3, -.7, y + .9); }
          if (n === 4) { top[0].position.set(-1, 4.7, 0); top[1].position.set(-.3, 4.7, 0); bot[0].position.set(-1, by, 0); bot[1].position.set(-.3, by, 0); seg(0, -1.3, by, -1.3, 4.7); seg(1, -.7, 4.7, -.7, by); seg(2, -.6, by, -.6, 4.7); seg(3, 0, 4.7, 0, by); seg(4, 0, 4.7, 1.3, hy); seg(6, hx0, hy, hx0, .06); box.position.x = -.65; seg(5, -.65, by - .3, -.65, y + .9); }
          const pull = n * rise / .5, hand = k => { const q = (pull + k) % 1; return 1.75 - .6 * (q < .7 ? q / .7 : 1 - (q - .7) / .3); }; C.work(man, { hands: [[hx0, hand(0), 0], [hx0, hand(.5), 0]], face: Math.PI, effort: .1 * Math.sin(pull * 6.28) }); eff.vec(hx0 - .15, 1.95, .35, 0, -E(P) * .004 - .25);
          ch.draw([['Load', P.w, '#ffc857'], ['Effort', E(P), '#3ee0c4']], 400 * 1.2, 'N'); this.rise = rise;
        },
        read(t, P, done) { const rise = this.rise || 0; return [{ e: F(E(P), 0) + ' N', ma: F(P.w / E(P), 2), r: F(P.n * rise, 2) + ' m', w: F(E(P) * P.n * rise, 0) + ' / ' + F(P.w * rise, 0) + ' J' }, done ? 'rest' : 'info', 'MA = ' + F(P.w / E(P), 2), `${P.n} rope part${P.n > 1 ? 's hold' : ' holds'} the load. Load rises ${F(rise, 2)} m.`]; },
        labels: [C.label(() => P0 ? 'Load ' + F(P0.w, 0) + ' N' : '', () => [-.8, y + .2, .7], 'amber', 3), C.label(() => P0 ? 'Effort ' + F(E(P0), 0) + ' N' : '', () => [1.75, 2.15, .35], 'cyan', 3)] };
    }
  });

  /* inclined plane */
  X.ramp = o => ({
    nav: 'Inclined plane', title: 'The inclined plane', env: o.env, cam: { w: 10, h: 4.6, target: [0, 1.2, 0] },
    explain: 'A ramp lets a small force raise a heavy load by moving it a longer way. Ideal MA = length ÷ height.',
    params: [range('l', 'Length of ramp', 2, 6, 1, 4, 'm'), range('h', 'Height', .5, 2, .5, 1, 'm', 1), range('w', 'Load', 100, 400, 50, 200, 'N'), ...(o.friction ? [range('mu', 'Friction on ramp', 0, 80, 20, 0, 'N')] : [])],
    reads: { e: 'Push needed', ma: 'Mechanical advantage', i: 'Work put in', o: 'Useful work' },
    steps: ['Keep the height and lengthen the ramp.', 'Compare with lifting straight up.', o.friction ? 'Add friction and compare the two works.' : 'Make the ramp steeper.'],
    remember: ['Ideal effort = load × height ÷ length.', 'A longer, gentler ramp needs less force but more distance.', o.friction ? 'Efficiency = useful work ÷ work put in × 100%.' : 'Useful work = load × height.'],
    note: 'The barrel is moved at a steady speed.' + (o.friction ? '' : ' Friction is ignored.'),
    auto: [[{ l: 4, h: 1, w: 200 }, '50 N instead of 200 N.'], [{ l: 2, h: 1, w: 200 }, 'Steeper: 100 N.'], [{ l: 6, h: 1.5, w: 400 }, 'Long ramp: 100 N raises 400 N.']],
    make(root) {
      const ramp = add(root, K.box(1, .12, 1.4), C.surface('wood', [4, 1])), dock = add(root, K.box(1.6, 1, 1.6), C.surface('concrete')), barrel = C.group(root); add(barrel, K.cyl(.45, .45, .9, 28), M.paint(0x2f7df0), [0, 0, 0], [Math.PI / 2, 0, 0]); for (const z of [-.25, .25]) add(barrel, K.cyl(.47, .47, .08, 28), M.metal(), [0, 0, z], [Math.PI / 2, 0, 0]); add(barrel, K.box(.55, .08, .02), M.paint(0xffffff), [0, 0, .46]);
      const man = C.person(root), eff = C.arrow(root, K.CYAN, .07), ch = C.bars('Work'); let x = 0, y = 0, P0;
      const E = P => P.w * P.h / P.l + (P.mu || 0);
      return { chart: ch, dur: P => P.l / 1.5,
        draw(t, P) {
          P0 = P; const u = Math.min(1, t * 1.5 / P.l), ang = Math.asin(P.h / P.l), run = P.l * Math.cos(ang), x0 = -run / 2 - .3;
          ramp.scale.x = P.l; ramp.position.set(x0 + run / 2, P.h / 2 - .05, 0); ramp.rotation.z = ang; dock.scale.y = P.h; dock.position.set(x0 + run + .8, P.h / 2, 0);
          x = x0 + run * u - Math.sin(ang) * .45; y = P.h * u + Math.cos(ang) * .45; barrel.position.set(x, y, 0); barrel.rotation.z = -P.l * u / .45;
          C.work(man, { at: [x - .45, y + .12, 0], ground: Math.max(0, Math.min(P.h, (x - 1.05 - x0) / run * P.h)), spread: .24, walking: true, effort: .2 }); const len = .3 + E(P) * .005; eff.vec(x - (.5 + len) * Math.cos(ang), y - (.5 + len) * Math.sin(ang) + .35, .8, len * Math.cos(ang), len * Math.sin(ang));
          ch.draw([['Work put in', E(P) * P.l * u, '#5aa8ff'], ['Useful work', P.w * P.h * u, '#3ee0c4'], ['Lost to friction', (P.mu || 0) * P.l * u, '#ff5d73']], Math.max(E(P) * P.l, 100), 'J'); this.u = u;
        },
        read(t, P, done) { const u = this.u || 0, eta = P.w * P.h / (E(P) * P.l) * 100; return [{ e: F(E(P), 0) + ' N', ma: F(P.w / E(P), 2), i: F(E(P) * P.l * u, 0) + ' J', o: F(P.w * P.h * u, 0) + ' J' }, done ? 'rest' : 'info', o.friction ? 'Efficiency ' + F(eta, 0) + '%' : 'MA = ' + F(P.w / E(P), 2), `${F(P.w, 0)} N raised ${F(P.h, 1)} m along a ${F(P.l, 0)} m ramp.`]; },
        labels: [C.label(() => P0 ? 'Push ' + F(E(P0), 0) + ' N' : '', () => [x - 1, y + .7, .8], 'cyan', 3), C.label(() => P0 ? F(P0.w, 0) + ' N' : '', () => [x, y + .75], 'amber', 2)] };
    }
  });

  /* wheel and axle as a well windlass */
  X.wheel = o => ({
    nav: 'Wheel and axle', title: 'Wheel and axle', env: o.env, cam: { w: 7.5, h: 4.8, target: [.3, 1.6, 0], dir: [.6, .3, 1] },
    explain: 'Turning a large wheel winds rope on a thin axle. MA = radius of wheel ÷ radius of axle.',
    params: [range('r', 'Radius of wheel', 20, 60, 10, 40, 'cm'), range('a', 'Radius of axle', 5, 20, 5, 10, 'cm'), range('w', 'Weight of bucket', 100, 300, 50, 200, 'N')],
    reads: { e: 'Effort needed', ma: 'Mechanical advantage', h: 'Bucket raised', d: 'Hand moved' },
    steps: ['Make the wheel bigger.', 'Make the axle thicker.', 'Compare the hand distance with the bucket height.'],
    remember: ['MA = wheel radius ÷ axle radius.', 'Steering wheels, door knobs and screwdrivers work this way.'],
    note: 'No friction. The wheel makes a little over half a turn.',
    auto: [[{ r: 40, a: 10, w: 200 }, '50 N raises 200 N.'], [{ r: 60, a: 5, w: 300 }, 'MA = 12.'], [{ r: 20, a: 20, w: 200 }, 'Equal radii: no advantage.']],
    make(root) {
      add(root, new T.CylinderGeometry(1, 1, .8, 40, 1, true), Object.assign(C.surface('brick', [4, 1]), { side: T.DoubleSide }), [0, .4, 0]); for (const x of [-1.2, 1.2]) add(root, K.box(.16, 2.4, .16), M.wood(), [x, 1.2, 0]);
      const spin = C.group(root); spin.position.set(0, 2.2, 0); const axle = add(spin, K.cyl(1, 1, 2.7, 24), C.surface('wood'), [0, 0, 0], [0, 0, Math.PI / 2]), wheel = C.group(spin); wheel.position.x = 1.55;
      add(wheel, new T.TorusGeometry(1, .06, 12, 48), M.metal(), [0, 0, 0], [0, Math.PI / 2, 0]); for (let i = 0; i < 4; i++) add(wheel, K.box(.06, 2, .06), M.metal(), [0, 0, 0], [i * Math.PI / 4, 0, 0]);
      /* three-strand laid rope: a lobed tube whose lobes twist along its length */
      const hemp = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95 });
      const strand = len => { const g = new T.CylinderGeometry(1, 1, len, 18, Math.max(2, Math.round(len * 70)), true), p = g.attributes.position, col = [], tone = new T.Color();
        for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), a = Math.atan2(z, x), lobe = Math.abs(Math.cos(1.5 * (a + y * 22))), r = .026 + .016 * lobe; p.setXYZ(i, r * Math.cos(a), y, r * Math.sin(a)); tone.setHex(0xc99a58).multiplyScalar(.45 + .65 * lobe); col.push(tone.r, tone.g, tone.b); }
        g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; };
      const rope = add(root, strand(1), hemp), coils = Array.from({ length: 14 }, () => add(root, new T.TorusGeometry(.14, .034, 8, 32), M.matte(0xb98a4c), [0, 2.2, 0], [0, Math.PI / 2, 0]));
      const knot = add(root, new T.TorusKnotGeometry(.045, .022, 48, 8), M.matte(0xb98a4c));
      let len = 1, rad = 0;
      const bucket = C.group(root), oak = C.surface('wood', [3, 1]), iron = M.metal(0x4a4f57, .5);
      add(bucket, new T.CylinderGeometry(.3, .23, .46, 24, 1, true), Object.assign(oak, { side: T.DoubleSide })); add(bucket, K.cyl(.23, .23, .04, 24), M.wood(), [0, -.22, 0]);
      for (const [r, by] of [[.297, .18], [.25, -.14]]) add(bucket, new T.TorusGeometry(r, .018, 8, 40), iron, [0, by, 0], [Math.PI / 2, 0, 0]);
      add(bucket, new T.CircleGeometry(.28, 32), M.metal(0x2c5f78, .15), [0, .15, 0], [-Math.PI / 2, 0, 0]);
      add(bucket, new T.TorusGeometry(.3, .018, 8, 32, Math.PI), iron, [0, .22, 0]);
      /* water standing in the well, with faint ripples */
      add(root, new T.CircleGeometry(.99, 48), new T.MeshStandardMaterial({ color: 0x0e3f57, roughness: .12, metalness: .55 }), [0, .3, 0], [-Math.PI / 2, 0, 0]);
      for (const r of [.3, .55, .8]) add(root, new T.RingGeometry(r, r + .018, 48), new T.MeshBasicMaterial({ color: 0x5fa8c4, transparent: true, opacity: .35, depthWrite: false }), [0, .304, 0], [-Math.PI / 2, 0, 0]);
      for (let i = 0; i < 18; i++) { const q = i / 18 * Math.PI * 2; add(root, K.rbox(.36, .13, .24, .04), C.surface('concrete'), [Math.cos(q), .84, Math.sin(q)], [0, Math.PI / 2 - q, 0]); }
      const man = C.person(root); let y = 1, R = .8, h = 0, P0; const E = P => P.w * P.a / P.r, ch = C.bars('Load and effort');
      return { chart: ch, dur: () => 3,
        draw(t, P) { P0 = P; const turns = .6 * Math.min(1, t / 3), ang = turns * Math.PI * 2; R = P.r / 50; const ra = P.a / 100; spin.rotation.x = ang; axle.scale.set(ra, 1, ra); wheel.scale.setScalar(R); h = 2 * Math.PI * ra * turns; y = .7 + h; bucket.position.set(0, y, ra); const top = 2.2, low = y + .55, L = Math.max(.05, top - low); if (Math.abs(L - len) > .005) { len = L; rope.geometry.dispose(); rope.geometry = strand(L); }
          rope.position.set(0, low + len / 2, ra + .03); knot.position.set(0, low, ra + .03); bucket.position.z = ra + .03;
          if (ra !== rad) { rad = ra; coils.forEach(c => { c.geometry.dispose(); c.geometry = new T.TorusGeometry(ra + .025, .034, 8, 32); }); }
          const n = Math.min(14, 4 + Math.round(h * 7)); coils.forEach((c, i) => { c.visible = i < n; c.position.x = (i ? (i % 2 ? -1 : 1) * Math.ceil(i / 2) : 0) * .066; }); const hp = k => { const q = -.5 + .35 * Math.sin(ang * 2 + k); return [1.62, 2.2 + R * Math.sin(q), R * Math.cos(q)]; }; C.work(man, { hands: [hp(Math.PI), hp(0)], face: Math.PI / 2 }); ch.draw([['Load', P.w, '#ffc857'], ['Effort', E(P), '#3ee0c4']], Math.max(300, E(P)), 'N'); this.d = h * P.r / P.a; },
        read(t, P, done) { return [{ e: F(E(P), 0) + ' N', ma: F(P.r / P.a, 1), h: F(h, 2) + ' m', d: F(this.d || 0, 2) + ' m' }, done ? 'rest' : 'info', 'MA = ' + F(P.r / P.a, 1), `Effort = ${F(P.w, 0)} × ${F(P.a, 0)} ÷ ${F(P.r, 0)}`]; },
        labels: [C.label(() => P0 ? 'Effort ' + F(E(P0), 0) + ' N at rim' : '', () => [1.55, 2.2 + R + .2], 'cyan', 3), C.label(() => P0 ? F(P0.w, 0) + ' N' : '', () => [-.55, y], 'amber', 2)] };
    }
  });
})();
