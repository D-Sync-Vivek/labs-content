/* Unit 2: The international system of units (SI) */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, TAU } = C;
  const B = [
    ['metre', 'm', 'Length', 'Speed of light, c', '299 792 458 m/s', 'How far light goes in 1/299 792 458 of a second.'],
    ['kilogram', 'kg', 'Mass', 'Planck constant, h', '6.626 070 15 × 10⁻³⁴ J s', 'Found by balancing a weight against an electric force.'],
    ['second', 's', 'Time', 'Caesium frequency, Δν', '9 192 631 770 Hz', 'That many ticks of a caesium-133 atom.'],
    ['ampere', 'A', 'Electric current', 'Elementary charge, e', '1.602 176 634 × 10⁻¹⁹ C', 'A fixed number of electrons passing each second.'],
    ['kelvin', 'K', 'Temperature', 'Boltzmann constant, k', '1.380 649 × 10⁻²³ J/K', 'Links temperature to the energy of particles.'],
    ['mole', 'mol', 'Amount of substance', 'Avogadro constant, Nₐ', '6.022 140 76 × 10²³ per mol', 'Exactly that many particles.'],
    ['candela', 'cd', 'Luminous intensity', 'Luminous efficacy, K', '683 lm/W', 'Brightness of light in one direction.']];
  C.activity({
    nav: 'Seven units', title: 'Seven base units, seven constants', env: 'lab', cam: { w: 8.8, h: 4.9, target: [0, 1.75, 0], dir: [0, .2, 1] },
    explain: 'SI is built on seven base units. Since 2019 each one is fixed by a constant of nature, so no metal bar or cylinder can wear out and change it.',
    params: [choice('u', 'Base unit', B.map((b, i) => [i, b[0]]))],
    reads: { q: 'Measures', s: 'Symbol', c: 'Fixed by', v: 'Exact value' },
    steps: ['Visit all seven units.', 'Write each quantity, unit and symbol from memory.', 'Which constant fixes the kilogram?'],
    remember: ['Base units: m, kg, s, A, K, mol, cd.', 'Derived units are built from them: 1 N = 1 kg m s⁻², 1 J = 1 kg m² s⁻².', 'Older systems: CGS (cm, g, s), FPS (foot, pound, second), MKS (m, kg, s).', 'Symbols are not plural and take no full stop: 5 kg, not 5 kgs.'],
    note: 'Models are symbols of the unit, not the real instruments.',
    auto: B.map((b, i) => [{ u: i }, 'The ' + b[0] + ' (' + b[1] + ').']),
    make(root) {
      const X = i => (i - 3) * 1.22, stands = B.map((_, i) => { const g = C.group(root); g.position.x = X(i); add(g, K.cyl(.44, .5, .8, 40), M.paint(0x24406e), [0, .4, 0]); add(g, new T.TorusGeometry(.45, .025, 8, 48), M.metal(0xe3b64a, .25), [0, .8, 0], [Math.PI / 2, 0, 0]); g.add(K.mesh(new T.PlaneGeometry(.5, .5), C.glyph(B[i][1], '#ffffff'), [0, .42, .5], [-.075, 0, 0], false)); const top = C.group(g); top.position.y = .82; return { g, top }; });
      const m = stands.map(s => s.top), glow = c => new T.MeshBasicMaterial({ color: c });
      /* metre: laser and rod */ add(m[0], K.rbox(.7, .05, .12, .015), C.surface('wood')); m[0].children[0].position.y = .06; add(m[0], K.rbox(.2, .13, .13, .02), M.dark(), [-.27, .22, 0]); const beam = add(m[0], K.cyl(.012, .012, 1, 8), glow(0xff4a4a), [0, .22, 0], [0, 0, Math.PI / 2]); add(m[0], K.rbox(.03, .22, .16, .01), M.metal(), [.33, .2, 0]);
      /* kilogram */ add(m[1], K.cyl(.3, .33, .08, 40), M.dark(), [0, .04, 0]); const pan = C.group(m[1]); add(pan, K.cyl(.26, .26, .03, 40), M.metal(), [0, 0, 0]); add(pan, K.cyl(.13, .13, .24, 40), M.metal(0xe6e9ee, .12), [0, .135, 0]); for (let i = 0; i < 4; i++) add(m[1], new T.TorusGeometry(.1, .014, 8, 32), M.metal(0xc97b3a, .3), [0, .1 + i * .032, 0], [Math.PI / 2, 0, 0]);
      /* second */ add(m[2], K.cyl(.32, .32, .08, 48), M.metal(0xe3b64a, .25), [0, .36, 0], [Math.PI / 2, 0, 0]); add(m[2], K.cyl(.28, .28, .09, 48), M.satin(0xf7f5ee), [0, .36, 0], [Math.PI / 2, 0, 0]); for (let i = 0; i < 12; i++) add(m[2], K.box(.014, .05, .01), M.dark(), [Math.sin(i / 12 * TAU) * .235, .36 + Math.cos(i / 12 * TAU) * .235, .048], [0, 0, -i / 12 * TAU]); const hand = C.group(m[2]); hand.position.set(0, .36, .055); add(hand, K.box(.014, .24, .008), M.paint(0xd9483b), [0, .09, 0]); add(m[2], K.box(.3, .05, .16), M.wood(), [0, .025, 0]);
      /* ampere */ const loop = new T.CatmullRomCurve3([[-.32, .12, 0], [-.3, .5, 0], [0, .62, 0], [.3, .5, 0], [.32, .12, 0], [0, .06, 0]].map(q => new T.Vector3(...q)), true); add(m[3], new T.TubeGeometry(loop, 60, .045, 10, true), new T.MeshStandardMaterial({ color: 0xc97b3a, transparent: true, opacity: .45, depthWrite: false })); const el = Array.from({ length: 12 }, () => add(m[3], new T.SphereGeometry(.034, 12, 8), glow(0x7fc4ff)));
      /* kelvin */ add(m[4], K.cyl(.2, .2, .5, 32), M.glass(0xcfe6ee, .25), [-.08, .26, 0]); add(m[4], K.cyl(.18, .18, .32, 32), new T.MeshStandardMaterial({ color: 0x3d9bd6, transparent: true, opacity: .6 }), [-.08, .18, 0]); for (let i = 0; i < 4; i++) add(m[4], K.rbox(.1, .1, .1, .02), M.glass(0xffffff, .7), [-.16 + (i % 2) * .15, .35, -.06 + (i >> 1) * .12], [i, i * 2, 0]); add(m[4], K.cyl(.025, .025, .62, 12), M.glass(0xffffff, .5), [.24, .34, 0]); add(m[4], new T.SphereGeometry(.05, 16, 12), glow(0xff4a4a), [.24, .06, 0]); const merc = add(m[4], K.cyl(.013, .013, 1, 8), glow(0xff4a4a), [.24, .2, 0]);
      /* mole */ const atoms = []; for (let y = 0; y < 4; y++) for (let i = 0; i < 4 - y; i++) for (let j = 0; j < 4 - y; j++) atoms.push(add(m[5], new T.SphereGeometry(.075, 20, 14), M.paint((i + j + y) % 2 ? 0x3b4454 : 0x55607a), [(i - (3 - y) / 2) * .15, .08 + y * .11, (j - (3 - y) / 2) * .15]));
      /* candela */ add(m[6], K.cyl(.12, .14, .34, 32), M.satin(0xf4ecd8), [0, .17, 0]); add(m[6], K.cyl(.008, .008, .08, 6), M.dark(), [0, .37, 0]); const flame = add(m[6], new T.SphereGeometry(.06, 20, 14).scale(1, 1.9, 1), M.glow(0xffb347, 2.2), [0, .5, 0]); const halo = add(m[6], new T.SphereGeometry(.2, 24, 16), new T.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: .25, depthWrite: false }), [0, .5, 0]); halo.castShadow = false;
      const board = C.board(root, 6.4, 1.55, { legs: 2.1 }); board.position.set(0, 3.0, -1.4); const spot = add(root, new T.ConeGeometry(.6, 1.35, 40, 1, true), new T.MeshBasicMaterial({ color: 0xbfe3ff, transparent: true, opacity: .13, depthWrite: false, side: T.DoubleSide })); spot.castShadow = false; let P0 = { u: 0 };
      return { dur: () => 3.6,
        draw(t, P) { P0 = P; const b = B[P.u]; stands.forEach((s, i) => { const on = i === P.u; s.g.position.z = on ? K.smooth(t / .6) * .55 : 0; s.top.scale.setScalar(on ? 1 + K.smooth(t / .6) * .22 : .86); s.top.rotation.y = on ? Math.sin(t * .9) * .35 : 0; }); spot.position.set(X(P.u), 1.48, .55 * K.smooth(t / .6));
          board.set([[b[2] + ': the ' + b[0] + ', ' + b[1], .36, '#ffd57a'], [b[3] + ' = ' + b[4], .28, '#7ff0c8'], [b[5], .22, '#cfe0ff']]);
          const bl = .05 + .55 * ((t * .8) % 1); beam.scale.y = bl; beam.position.x = -.19 + bl / 2; pan.position.y = .27 + Math.sin(t * 3) * .015; hand.rotation.z = -Math.floor(t * 2) / 12 * TAU; el.forEach((e, i) => e.position.copy(loop.getPointAt(((t * .15 + i / 12) % 1 + 1) % 1))); const h = .22 + .12 * Math.sin(t * 1.3); merc.scale.y = h; merc.position.y = .08 + h / 2; atoms.forEach((a, i) => { a.rotation.y = t; }); flame.scale.set(1 + Math.sin(t * 13) * .06, 1 + Math.sin(t * 9) * .1, 1); halo.scale.setScalar(1 + Math.sin(t * 5) * .08); },
        read: (t, P) => { const b = B[P.u]; return [{ q: b[2], s: b[1], c: b[3], v: b[4] }, 'info', '1 ' + b[0] + ' (' + b[1] + ')', b[5]]; }, labels: [] };
    }
  });

  const O = [['Proton', 1.7e-15], ['Atom', 1.1e-10], ['Virus', 1e-7], ['Red blood cell', 8e-6], ['Ant', 5e-3], ['Student', 1.7], ['Everest', 8849], ['Earth', 1.274e7], ['Sun', 1.39e9]], U = [['fm', -15, 'femto'], ['nm', -9, 'nano'], ['µm', -6, 'micro'], ['mm', -3, 'milli'], ['m', 0, 'no prefix'], ['km', 3, 'kilo'], ['Mm', 6, 'mega'], ['Gm', 9, 'giga']];
  const show = (v) => v >= .01 && v < 1e4 ? (v >= 100 ? F(v, 0) : +v.toPrecision(3) + '') : C.sci(v, 1);
  C.activity({
    nav: 'Prefixes', title: 'From a proton to the Sun', env: 'lab', cam: { w: 5.6, h: 3.5, target: [0, 1.45, 0], dir: [.05, .16, 1] },
    explain: 'SI prefixes are powers of ten. A good prefix gives a number between about 0.1 and 1000 that is easy to say.',
    params: [choice('o', 'Object', O.map((o, i) => [i, o[0]]), 3), choice('p', 'Write its size in', U.map((u, i) => [i, u[0]]), 4)],
    reads: { s: 'In metres', n: 'In chosen unit', m: 'Order of magnitude', r: 'Compared with you' },
    steps: ['Choose the red blood cell and write its size in m.', 'Try other units until the number is easy to say.', 'Do the same for the Earth and the atom.'],
    remember: ['femto 10⁻¹⁵, pico 10⁻¹², nano 10⁻⁹, micro 10⁻⁶, milli 10⁻³.', 'kilo 10³, mega 10⁶, giga 10⁹, tera 10¹².', 'Order of magnitude: write the size as a × 10ᵇ with a between 1 and 10. Use b if a ≤ 5, else b + 1.', 'Useful lengths: 1 Å = 10⁻¹⁰ m, 1 light year = 9.46 × 10¹⁵ m, 1 parsec = 3.08 × 10¹⁶ m.'],
    note: 'Models are drawn the same size on purpose. Compare the numbers.',
    auto: [[{ o: 3, p: 2 }, 'Red blood cell: 8 µm.'], [{ o: 1, p: 1 }, 'Atom: 0.11 nm.'], [{ o: 7, p: 6 }, 'Earth: 12.7 Mm.'], [{ o: 7, p: 3 }, 'Same Earth in mm: an awkward number.']],
    make(root) {
      add(root, K.cyl(1.15, 1.25, .3, 64), M.paint(0x24406e), [0, .15, 0]); add(root, new T.TorusGeometry(1.16, .03, 8, 72), M.metal(0xe3b64a, .25), [0, .3, 0], [Math.PI / 2, 0, 0]);
      const rnd = K.rng(5), G = O.map(() => { const g = C.group(root); g.position.y = 1.2; return g; }), see = (c, op) => new T.MeshStandardMaterial({ color: c, transparent: true, opacity: op, roughness: .3, depthWrite: false });
      add(G[0], new T.SphereGeometry(.8, 40, 28), see(0xff7d6e, .3)); [[0xd9483b, -.3, .2], [0x2f7df0, .32, .15], [0x3a8f5b, 0, -.33]].forEach(([c, x, y]) => add(G[0], new T.SphereGeometry(.2, 24, 16), M.paint(c), [x, y, 0]));
      add(G[1], new T.SphereGeometry(.8, 40, 28), see(0x5aa8ff, .22)); add(G[1], new T.SphereGeometry(.06, 16, 12), M.glow(0xff5a4a, 1.6)); const elec = add(G[1], new T.SphereGeometry(.07, 16, 12), M.glow(0x7fc4ff, 1.6)); add(G[1], new T.TorusGeometry(.55, .006, 6, 80), new T.MeshBasicMaterial({ color: 0xa9ceff }), null, [1.2, 0, 0]);
      add(G[2], new T.SphereGeometry(.56, 40, 28), M.satin(0x7a8f3a)); for (let i = 0; i < 46; i++) { const y = 1 - 2 * (i + .5) / 46, r = Math.sqrt(1 - y * y), a = i * 2.39996, d = new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r), s = C.group(G[2]); s.position.copy(d.clone().multiplyScalar(.56)); s.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d); add(s, K.cyl(.018, .018, .17, 6), M.satin(0xd9483b), [0, .085, 0]); add(s, new T.SphereGeometry(.05, 10, 8), M.satin(0xd9483b), [0, .19, 0]); }
      const rbc = add(G[3], K.lathe([[0, -.09], [.25, -.1], [.45, -.2], [.65, -.23], [.78, -.13], [.8, 0], [.78, .13], [.65, .23], [.45, .2], [.25, .1], [0, .09]], 72), M.paint(0xc22c34)); rbc.material.side = T.DoubleSide; rbc.rotation.x = 1;
      const ant = M.paint(0x5b2a1c); [[-.45, .06, .33, .2], [0, .04, .2, .14], [.33, .1, .19, .16]].forEach(([x, y, a, b]) => add(G[4], new T.SphereGeometry(1, 28, 20).scale(a, b, b), ant, [x, y, 0])); for (const z of [-1, 1]) { for (const x of [-.12, .02, .16]) add(G[4], K.tube([[x, .02, z * .1], [x * 1.7, .14, z * .3], [x * 2.6, -.38, z * .5]], .018, 20, 6), ant); add(G[4], K.tube([[.46, .2, z * .06], [.62, .38, z * .14], [.8, .3, z * .2]], .013, 16, 6), ant); add(G[4], new T.SphereGeometry(.03, 10, 8), M.dark(), [.46, .15, z * .1]); }
      const man = C.person(G[5], 'student'); man.put(0, 0, 0, { face: -1 }); G[5].position.y = .3; 
      const mt = new T.PlaneGeometry(1.9, 1.5, 70, 56).rotateX(-Math.PI / 2), p = mt.attributes.position, col = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x * .95, z * 1.2), ridge = Math.abs(Math.sin(x * 7 + z * 3)) * .13 + Math.abs(Math.sin(z * 9 - x * 4)) * .1, h = Math.max(0, 1.55 * Math.pow(Math.max(0, 1 - r / .95), 1.25) + ridge * Math.max(0, 1 - r / .95) * Math.min(1, r * 4)); p.setY(i, h); const c = new T.Color(h > .72 + ridge ? 0xf4f8fc : h > .25 ? 0x6f7480 : 0x57704a); col.push(c.r, c.g, c.b); } mt.setAttribute('color', new T.Float32BufferAttribute(col, 3)); mt.computeVertexNormals(); add(G[6], mt, new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 })); G[6].position.y = .31;
      const earth = add(G[7], new T.SphereGeometry(.8, 56, 40), new T.MeshStandardMaterial({ roughness: .6, map: K.canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#1f66ad'; g.fillRect(0, 0, w, h); const blob = (x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU, k = .78 + rnd() * .35; g.lineTo(x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k); } g.fill(); }; [[170, 150, 95, 62], [215, 215, 34, 34], [290, 320, 48, 82], [545, 260, 68, 92], [530, 130, 62, 34], [690, 150, 165, 66], [712, 225, 28, 40], [790, 235, 34, 32], [875, 335, 56, 32], [385, 70, 40, 28]].forEach(q => blob(...q, '#4f8a4a')); blob(570, 205, 72, 22, '#c7a869'); g.fillStyle = '#f2f7fb'; g.fillRect(0, 0, w, 26); g.fillRect(0, h - 40, w, 40); }) }));
      const sun = add(G[8], new T.SphereGeometry(.78, 48, 32), M.glow(0xffa52e, 1.25)), cor = add(G[8], new T.SphereGeometry(.9, 40, 28), new T.MeshBasicMaterial({ color: 0xffc857, transparent: true, opacity: .2, depthWrite: false })); cor.castShadow = false;
      const span = C.span(root), board = C.board(root, 2.1, .8); board.position.set(0, 2.72, -.7); let P0 = { o: 3, p: 4 }; const tall = i => i === 5 || i === 6;
      return { dur: () => 3.4,
        draw(t, P) { P0 = P; G.forEach((g, i) => { g.visible = i === P.o; if (i === P.o) { const s = K.smooth(t / .7) * .7 + .3; g.scale.setScalar(s); if (![3, 5, 6].includes(i)) g.rotation.y = t * .5; } }); rbc.rotation.z = Math.sin(t * .9) * .35; elec.position.set(Math.cos(t * 4) * .55, Math.sin(t * 4) * -.51, Math.sin(t * 4) * .2);
          if (tall(P.o)) span(-1.35, .32, -1.35, P.o === 5 ? 1.98 : 1.86, .3); else { const w = P.o === 4 ? .8 : P.o === 2 ? .8 : P.o === 8 ? .78 : .8; span(-w, .36, w, .36, 1.28); } const v = O[P.o][1] / Math.pow(10, U[P.p][1]); board.set([[O[P.o][0], .2, '#ffd57a'], [show(v) + ' ' + U[P.p][0], .32, v >= .1 && v < 1000 ? '#7ff0c8' : '#ff9a8c']]); },
        read: (t, P) => { const L = O[P.o][1], v = L / Math.pow(10, U[P.p][1]), ok = v >= .1 && v < 1000, e = Math.floor(Math.log10(L) + 1e-9), a = L / Math.pow(10, e), mag = a <= 5 ? e : e + 1, r = L / 1.7; return [{ s: C.sci(L, 2) + ' m', n: show(v) + ' ' + U[P.p][0], m: '10' + (mag === 0 ? '⁰' : mag === 1 ? '¹' : C.sup(mag)) + ' m', r: P.o === 5 ? 'this is you' : r > 1 ? C.sci(r, 1) + ' × bigger' : C.sci(1 / r, 1) + ' × smaller' }, ok ? 'rest' : 'motion', show(v) + ' ' + U[P.p][0], ok ? U[P.p][2] + (P.p === 4 ? '' : ' (10' + C.sup(U[P.p][1]) + ')') + ': an easy number to say.' : 'Correct, but awkward. Try a ' + (v < .1 ? 'smaller' : 'bigger') + ' unit.']; },
        labels: [C.label(() => O[P0.o][0] + (tall(P0.o) ? ', height' : ', width'), () => tall(P0.o) ? [-1.35, 1.05, .3] : [0, .36, 1.28], 'amber', 2, tall(P0.o) ? 0 : -34)] };
    }
  });

  const rad = {
    nav: 'Radian', title: 'What one radian means', env: 'studio', cam: { w: 8, h: 6, target: [0, .1, .1], dir: [0, 1.5, 1], maxPolar: 1.3 },
    explain: 'Lay the radius along the circle. The number of radii that fit on the arc is the angle in radians: θ = arc ÷ radius.',
    params: [range('r', 'Radius', 1, 3, .5, 2, 'm'), range('q', 'Angle', .1, 6.2, .1, 1, 'rad')],
    reads: { s: 'Arc s = r θ', d: 'In degrees', n: 'Radii along the arc', k: 'Dimensions of θ' },
    steps: ['Set the angle to 1 rad. Compare arc and radius.', 'Change the radius. Does the angle change?', 'Find the angle, in radians, of half a circle.'],
    remember: ['Plane angle θ = arc/radius, unit radian (rad).', 'Solid angle Ω = area/radius², unit steradian (sr). A whole sphere is 4π sr.', 'Both are ratios of like quantities, so they have a unit but no dimensions.', 'π rad = 180°, 1 rad ≈ 57.3°.'],
    note: 'Each colour band on the arc is one radius long.',
    auto: [[{ r: 2, q: 1 }, 'Arc = radius: 1 radian.'], [{ r: 3, q: 1 }, 'Bigger circle, same angle.'], [{ r: 2, q: 3.1 }, 'Half a circle: about 3.14 radii.'], [{ r: 2, q: 6.2 }, 'Almost all the way: 2π is about 6.28.']],
    make(root) {
      const disc = add(root, K.cyl(1, 1, .08, 96), M.satin(0x20304c), [0, .04, 0]), rim = add(root, new T.TorusGeometry(1, .012, 8, 128), M.metal(0xdfe6ee, .3), [0, .09, 0], [Math.PI / 2, 0, 0]), lay = m => { m.rotation.order = 'YXZ'; return m; };
      const stick = c => { const g = C.group(root), b = add(g, K.rbox(1, .09, .1, .03), M.paint(c), [.5, 0, 0]); g.position.y = .15; g.b = b; return g; }, a = stick(0xf2c230), b = stick(0xf2c230), N = 124, cols = [0xd9483b, 0x3ee0c4], segs = Array.from({ length: N }, (_, i) => add(root, K.rbox(1, .13, .16, .02), M.paint(cols[Math.floor((i + .5) * .05) % 2])));
      add(root, K.cyl(.1, .1, .3, 24), M.metal(), [0, .15, 0]); const fill = add(root, new T.CircleGeometry(1, 2), new T.MeshBasicMaterial({ color: 0xf2c230, transparent: true, opacity: .22, side: T.DoubleSide, depthWrite: false })); fill.castShadow = false; let P0 = { r: 2, q: 1 }, q1 = 1, last = -1;
      return { dur: P => 1 + P.q * .5,
        draw(t, P) { P0 = P; const q = q1 = Math.min(P.q, Math.max(0, t - .4) / .5), r = P.r; disc.scale.set(r, 1, r); rim.scale.set(r, r, 1); [a, b].forEach(g => { g.b.scale.x = r; g.b.position.x = r / 2; }); b.rotation.y = q;
          segs.forEach((s, i) => { const c = (i + .5) * .05; s.visible = i * .05 < q - .02; s.scale.x = r * .0535; s.position.set(Math.cos(c) * r, .16, -Math.sin(c) * r); s.rotation.y = c + Math.PI / 2; });
          if (Math.abs(q - last) > 1e-6) { last = q; fill.geometry.dispose(); fill.geometry = new T.CircleGeometry(1, 60, 0, Math.max(.001, q)).rotateX(-Math.PI / 2); } fill.scale.set(r, 1, r); fill.position.y = .095; },
        read: (t, P, done) => { const full = Math.round(P.q * 10) === 63; return [{ s: F(P.r * P.q, 2) + ' m', d: F(P.q * 180 / Math.PI, 1) + '°', n: F(done ? P.q : q1, 1), k: 'L ÷ L = 1 (none)' }, done ? 'rest' : 'info', 'θ = ' + F(P.q, 1) + ' rad', `s ÷ r = ${F(P.r * P.q, 2)} ÷ ${F(P.r, 1)} = ${F(P.q, 1)}. The metres cancel.`]; },
        labels: [C.label(() => 'r = ' + F(P0.r, 1) + ' m', () => [P0.r / 2, .2, 0], 'amber', 2, -30), C.label(() => 'arc = ' + F(P0.r * q1, 2) + ' m', () => [Math.cos(q1 / 2) * P0.r, .25, -Math.sin(q1 / 2) * P0.r], 'cyan', 3, 14), C.label(() => 'θ', () => [Math.cos(q1 / 2) * .5, .15, -Math.sin(q1 / 2) * .5], undefined, 1, 0)] };
    }
  };
  C.activity(rad);
  const is = (a, b) => Math.abs(a - b) < .01;
  C.missions(rad, [
    ['Make the arc exactly as long as the radius.', P => is(P.q, 1), { q: 1 }],
    ['On a circle of radius 2 m, make an arc of 3 m.', P => is(P.r, 2) && is(P.q, 1.5), { r: 2, q: 1.5 }],
    ['Turn through a right angle (nearest 0.1 rad).', P => is(P.q, 1.6), { q: 1.6 }],
    ['An angle of 1.8 rad cuts an arc of 4.5 m. Set both.', P => is(P.q, 1.8) && is(P.r, 2.5), { r: 2.5, q: 1.8 }],
    ['Make half a circle (nearest 0.1 rad).', P => is(P.q, 3.1), { q: 3.1 }]
  ], { defs: { r: 3, q: .5 } });
})();
