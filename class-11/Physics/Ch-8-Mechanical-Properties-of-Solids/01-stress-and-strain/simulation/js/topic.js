/* Unit 1: Stress and strain */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, num } = C, D = Math.PI / 180;
  const A = P => Math.PI * P.r * P.r, sg = P => P.F * 1e3 / A(P), near = (a, b, e = 1e-6) => Math.abs(a - b) < e, rod = {
    nav: 'Pull a rod', title: 'Force shared by an area', env: 'lab', cam: { w: 8, h: 5, target: [.7, 2.1, 0], dir: [.12, .1, 1] },
    explain: 'A machine pulls or presses a steel rod. A thick rod shares the force over a larger area, so each square millimetre carries less. That share is the stress. The change of length compared with the length is the strain.',
    params: [choice('k', 'The machine', [[0, 'Pulls'], [1, 'Presses']], 0), range('F', 'Force', 20, 100, 20, 60, 'kN'), range('r', 'Radius of the rod', 10, 20, 5, 10, 'mm'), range('L', 'Length of the rod', .5, 2, .5, 1, 'm', 1)],
    reads: { a: 'Area of the section', s: 'Stress F/A', e: 'Strain ΔL/L', d: 'Change of length ΔL' },
    steps: ['Double the radius. What happens to the stress?', 'Double the length. Which reading changes, which stays?', 'Press instead of pull with the same force.'],
    remember: ['Stress = F/A, unit N/m² = pascal (Pa). 1 N/mm² = 1 MPa.', 'Strain = ΔL/L. It has no unit.', 'Pulling: tensile stress. Pressing: compressive stress.', 'Stress is the inner restoring force per area; at rest it balances the outside force.'],
    note: 'Steel, Y = 200 GPa. Thickness is drawn 10 times and the change of length 100 times too large. The rod is kept straight.',
    auto: [[{ k: 0, F: 100, r: 10, L: 1 }, 'Textbook case: 318 MPa, 1.59 mm longer.'], [{ k: 0, F: 100, r: 20, L: 1 }, 'Twice the radius: one quarter of the stress.'], [{ k: 0, F: 100, r: 10, L: 2 }, 'Twice the length: same strain, twice the stretch.'], [{ k: 1, F: 100, r: 10, L: 1 }, 'Pressed: the same numbers, but shorter.']],
    make(root) {
      const m = C.machine(root), b = C.bar(root, M.satin(0xb9c8d8), true), up = C.force(root, 0x3ee08a, () => P0.F + ' kN', .06), dn = C.force(root, 0x3ee08a, '', .06), bd = C.board(root, 1.9, 1.05, { legs: 1.3 }), mk = add(root, K.box(.5, .02, .02), M.paint(0xd9302b)); bd.position.set(2.95, 2.2, 0); let S = {}, P0 = { F: 0 };
      return { dur: () => 2.6, draw(t, P) { P0 = P; const u = K.smooth(t / 1.8), s = sg(P) * u, e = s / 2e5, dl = e * P.L * 1e3, k = .95, sn = P.k ? -1 : 1, H = P.L * k + sn * dl * .1 * k, y0 = .6; S = { s, e, dl, y: y0 + H }; b.shape(H, () => P.r * .01); b.position.y = y0 + H / 2; m.head(y0 + H); mk.position.set(-.72, y0 + P.L * k, .3); const f = P.F * .008 * u; if (P.k) up.put(0, y0 + H + .62 + f, .35, 0, -f || -.001); else up.put(0, y0 + H + .62, .35, 0, f || .001); dn.off(); bd.set([[F(s, 0) + ' MPa', .32, '#ffd24a'], ['strain ' + F(e * 100, 3) + '%', .2, '#9db0ce']]); },
        read: (t, P) => [{ a: F(A(P), 0) + ' mm²', s: F(S.s, 1) + ' MPa', e: F(S.e * 100, 3) + '%', d: (P.k ? '−' : '+') + F(S.dl, 2) + ' mm' }, S.s > 250 ? 'motion' : 'rest', `Stress ${F(S.s, 0)} MPa`, `${P.F} 000 N ÷ ${F(A(P), 0)} mm² = ${F(sg(P), 1)} MPa.` + (S.s > 250 ? ' Ordinary steel starts to yield at 250 MPa; this needs a stronger kind.' : '')],
        labels: [up.lab('cyan', 3, 8), C.label('length without force', () => [-1.75, .6 + P0.L * .95 || 0, .3], undefined, 1, 0)] };
    }
  };
  C.activity(rod);

  const Y = 400, G = 400 / 2.4, B = 400 / 1.8;
  C.activity({
    nav: 'Three kinds', title: 'Longer, slanted or smaller', env: 'studio', cam: { w: 7, h: 4.6, target: [.2, 1.5, 0], dir: [.3, .24, 1] },
    explain: 'The same foam block is loaded in different ways. Pulling changes its length, a sideways push changes its angles, pressure from all sides changes its size. Watch the grid on the block.',
    params: [choice('k', 'Load', [[0, 'Pull'], [1, 'Press'], [2, 'Shear'], [3, 'All sides']], 0), range('s', 'Stress', 10, 60, 10, 40, 'kPa')],
    reads: { n: 'Kind of stress', e: 'Strain', d: 'What changes', a: 'What stays' },
    steps: ['Shear the block. Do its height and its area change?', 'Compare pull and all-round pressure.', 'Which kind of strain is measured as an angle?'],
    remember: ['Tensile or compressive stress: strain ΔL/L.', 'Shearing stress acts along the face: strain Δx/L = tan θ, about θ.', 'Hydraulic stress acts on all sides: volume strain ΔV/V.', 'Forces across the face are normal, forces along the face are tangential.'],
    note: 'Soft foam block, 10 cm wide: Y = 400, G = 167, B = 222 kPa. Deformations are drawn as they are.',
    auto: [[{ k: 0, s: 40 }, 'Pull: 10% longer, a little thinner.'], [{ k: 1, s: 40 }, 'Press: 10% shorter.'], [{ k: 2, s: 40 }, 'Shear: slanted by 0.24, the volume stays.'], [{ k: 3, s: 40 }, 'All sides: 18% less volume, same shape.']],
    make(root) {
      const q = 1.7, b = C.block(root, '#2f7df0'), pl = add(root, K.rbox(3.4, .25, 2.2, .04), M.dark(), [0, .4, 0]), tp = add(root, K.rbox(1.9, .08, 1.9, .02), M.satin(0xaeb9c6)), ar = Array.from({ length: 6 }, () => C.vec3(root, 0x3ee08a, .05)), gh = add(root, new T.BoxGeometry(q, q, q), new T.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: .16 })), Y0 = .52; let S = {};
      return { dur: () => 2.4, draw(t, P) { const s = P.s * K.smooth(t / 1.8), e = s / [Y, Y, G, B][P.k], w = P.k === 0 ? 1 - .2 * e : P.k === 1 ? 1 + .2 * e : P.k === 3 ? Math.cbrt(1 - e) : 1, h = P.k === 0 ? 1 + e : P.k === 1 ? 1 - e : P.k === 3 ? w : 1, sh = P.k === 2 ? e * q : 0, y = P.k === 3 ? Y0 + .6 : Y0; pl.visible = P.k !== 3; tp.visible = P.k !== 3; b.put(w * q, h * q, w * q, sh); b.position.y = y + (P.k === 3 ? q * (1 - h) / 2 : 0); gh.position.y = y + q / 2; tp.position.set(sh, y + h * q + .04, 0); tp.scale.set(P.k === 2 ? .9 : 1, 1, 1); const L = s * .016, c = y + q / 2, z = q * w / 2; ar.forEach(a => { a.visible = false; }); if (L > .05) { if (P.k === 0) ar[0].to([0, y + h * q + .1, 0], [0, y + h * q + .1 + L, 0]); if (P.k === 1) ar[0].to([0, y + h * q + .1 + L, 0], [0, y + h * q + .1, 0]); if (P.k === 2) ar[0].to([sh + .85, y + h * q + .04, 0], [sh + .85 + L, y + h * q + .04, 0]); if (P.k === 3) [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1]].forEach((d, i) => ar[i].to(d.map((v, j) => v * (z + .08 + L) + (j === 1 ? c : 0)), d.map((v, j) => v * (z + .08) + (j === 1 ? c : 0)))); } S = { e, sh, y, h }; },
        read: (t, P) => [{ n: ['tensile', 'compressive', 'shearing', 'hydraulic (pressure)'][P.k], e: F(S.e, 3), d: ['length, slightly the width', 'length, slightly the width', 'the angles', 'the volume'][P.k], a: ['the angles', 'the angles', 'volume and height', 'the shape'][P.k] }, 'rest', ['Longer by ', 'Shorter by ', 'Slanted by ', 'Volume smaller by '][P.k] + (P.k === 2 ? F(Math.atan(S.e) / D, 1) + '°' : F(S.e * 100, 1) + '%'), `Strain = stress ÷ modulus = ${P.s} ÷ ${F([Y, Y, G, B][P.k], 0)} = ${F(P.s / [Y, Y, G, B][P.k], 3)}.`],
        labels: [C.label(() => S.e > .01 ? 'force' : '', () => ar[0].visible ? [ar[0].position.x + .42, ar[0].position.y + .1, 0] : [0, S.y + 1.9, 0], 'cyan', 2, 14)] };
    }
  });

  C.activity({
    nav: 'Slanted cut', title: 'The same force, seen on another plane', env: 'workshop', cam: { w: 9.2, h: 4.6, target: [0, 1.8, 0], dir: [-.5, .3, 1] },
    explain: 'Think of a cut through a pulled bar. A straight cut is only pulled. On a slanted cut part of the force acts along the plane: a shearing stress. That is why soft metals slip along slanted planes.',
    params: [range('F', 'Pulling force', 10, 60, 10, 40, 'kN'), range('q', 'Tilt of the cut', 0, 75, 15, 45, '°')],
    reads: { a: 'Area of the cut', n: 'Normal stress', t: 'Shearing stress', o: 'Stress on a straight cut' },
    steps: ['Start with a straight cut. Is there any shear?', 'Raise the tilt. Where is the shearing stress largest?', 'Compare 30° and 60°.'],
    remember: ['Area of the slanted cut: A/cos θ.', 'Normal stress = (F/A) cos²θ.', 'Shearing stress = (F/A) sin θ cos θ.', 'Shear is greatest at 45°: half of F/A.'],
    note: 'Square bar, 2 cm × 2 cm. Blue arrow: part of the force across the cut. Red arrow: part along the cut.',
    auto: [[{ F: 40, q: 0 }, 'Straight cut: 100 MPa, no shear.'], [{ F: 40, q: 45 }, '45°: 50 MPa across and 50 MPa along.'], [{ F: 40, q: 60 }, '60°: less of both.']],
    make(root) {
      const Y0 = 1.85, h = .85, gl = add(root, K.box(6, h, h), new T.MeshStandardMaterial({ color: 0x9fc4e8, transparent: true, opacity: .32, depthWrite: false, roughness: .3 }), [0, Y0, 0]), sh = C.sheet(root, 4, 0xffd24a, .75), f1 = C.force(root, 0x3ee08a, () => P0.F + ' kN', .06), f2 = C.force(root, 0x3ee08a, () => P0.F + ' kN', .06), n = C.vec3(root, 0x5ab0ff, .05).over(), s = C.vec3(root, 0xff7d6e, .05).over(), graph = C.graph('Stress against the tilt of the cut'); for (const x of [-2.2, 2.2]) { add(root, K.rbox(.4, Y0 - h / 2, 1, .03), M.satin(0x566274), [x, (Y0 - h / 2) / 2, 0]); } let S = {}, P0 = { F: 0 };
      return { chart: graph, dur: () => 2, draw(t, P) { P0 = P; const q = P.q * D * K.smooth(t / 1.4), c = Math.cos(q), g = Math.sin(q), w = h / 2 * Math.tan(q), o = P.F * 1e3 / 400, x = Math.min(w, 2.6); sh.set([[-x, Y0 - h / 2, h / 2], [-x, Y0 - h / 2, -h / 2], [x, Y0 + h / 2, -h / 2], [x, Y0 + h / 2, h / 2]]); const L = P.F * .032; f1.put(3.05, Y0, 0, L * .55, 0); f2.put(-3.05, Y0, 0, -L * .55, 0); n.to([0, Y0, .5], [L * c * c, Y0 - L * c * g, .5]); s.to([0, Y0, .5], [L * g * g, Y0 + L * g * c, .5]); if (g < .02) s.visible = false; S = { o, n: o * c * c, t: o * g * c, a: 4 / c, N: [L * c * c, Y0 - L * c * g, .5], V: [L * g * g, Y0 + L * g * c, .5], g }; graph.draw({ x0: 0, x1: 90, y0: 0, y1: 150, nx: 6, ny: 3, xl: 'tilt (°)', yl: 'stress (MPa)', lines: [[z => o * Math.cos(z * D) ** 2, '#5ab0ff', 'normal'], [z => o * Math.sin(z * D) * Math.cos(z * D), '#ff7d6e', 'shear']], dots: [[q / D, S.n, '#5ab0ff'], [q / D, S.t, '#ff7d6e']] }); },
        read: (t, P) => [{ a: F(S.a, 2) + ' cm²', n: F(S.n, 1) + ' MPa', t: F(S.t, 1) + ' MPa', o: F(S.o, 0) + ' MPa' }, 'rest', P.q === 45 ? 'Greatest shearing stress' : P.q === 0 ? 'Pulled only' : 'Pull and shear together', `sin ${P.q}° × cos ${P.q}° = ${F(Math.sin(P.q * D) * Math.cos(P.q * D), 3)}, times ${F(S.o, 0)} MPa.`],
        labels: [f1.lab('cyan', 2, 14), f2.lab('cyan', 2, 14), C.label('across', () => S.N, 'cyan', 3, -16), C.label(() => S.g > .05 ? 'along' : '', () => S.V, 'amber', 3, 12)] };
    }
  });
  C.missions(rod, [
    ['Set the textbook case: a 1 m rod, 10 mm radius, pulled with 100 kN.', P => !P.k && P.F === 100 && P.r === 10 && P.L === 1, { k: 0, F: 100, r: 10, L: 1 }],
    ['Give a 20 mm rod the stress that a 10 mm rod has under 20 kN.', P => P.r === 20 && P.F === 80, { r: 20, F: 80 }],
    ['Stretch a rod by exactly 3.18 mm.', P => !P.k && near(sg(P) / 2e5 * P.L * 1e3, 3.183, .002), { k: 0, F: 100, r: 10, L: 2 }],
    ['Press a rod with 100 kN and keep the stress below 100 MPa.', P => !!P.k && P.F === 100 && sg(P) < 100, { k: 1, F: 100, r: 20 }],
    ['Find the smallest stress.', P => P.F === 20 && P.r === 20, { F: 20, r: 20 }]
  ], { defs: { k: 0, F: 40, r: 15, L: 1.5 } });
})();
