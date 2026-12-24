/* Unit 3: Significant figures */
(function () {
  const C = C7, { F, M, T, K, range, choice, add, TAU } = C;
  const I = [['Metre scale', 1, 0], ['Vernier calliper', .1, 1], ['Screw gauge', .01, 2]], sf = s => s.replace(/^0+\.?0*/, '').replace('.', '').length;
  const reading = P => { const lc = I[P.i][1]; return F(Math.round(P.d / lc + 1e-9) * lc, I[P.i][2]); };
  C.activity({
    nav: 'Instruments', title: 'One rod, three instruments', env: 'workshop', cam: { w: 7.9, h: 4.4, target: [2.75, 2.35, 0], dir: [.06, .06, 1] },
    explain: 'Measure the same rod with a metre scale, a vernier calliper and a screw gauge. A smaller least count gives more reliable digits.',
    params: [choice('i', 'Instrument', I.map((q, i) => [i, q[0]]), 1), range('d', 'Diameter of the rod', 5, 24, .01, 12.34, 'mm', 2)],
    reads: { r: 'Reading', n: 'Significant figures', m: 'Main scale + small scale', e: 'Relative uncertainty' },
    steps: ['Read the rod with the metre scale.', 'Vernier: find the line that matches a main-scale line.', 'Screw gauge: add the thimble reading.', 'Compare the number of significant figures.'],
    remember: ['Significant figures = all digits known for certain + the first uncertain digit.', 'Vernier reading = main scale + matching division × 0.1 mm.', 'Screw gauge reading = main scale + thimble division × 0.01 mm.', 'Changing the unit does not change the number of significant figures.'],
    note: 'Drawn about 100 times life size. This gauge has a 1 mm pitch and 100 divisions.',
    auto: [[{ i: 0, d: 12.34 }, 'Metre scale: 12 mm, two figures.'], [{ i: 1, d: 12.34 }, 'Vernier: 12.3 mm, three figures.'], [{ i: 2, d: 12.34 }, 'Screw gauge: 12.34 mm, four figures.']],
    make(root) {
      const Y = 2.6, u = .1; add(root, K.rbox(8.6, 4.5, .1, .04), M.satin(0x2a4058), [2.75, 2.35, -.85]); for (const x of [-1, 6.5]) add(root, K.box(.12, 1.2, .12), M.wood(), [x, .4, -.9]);
      const g = [0, 1, 2].map(() => { const q = C.group(root); q.position.y = Y; return q; }), rod = add(root, K.cyl(1, 1, .5, 64), M.paint(0xc27a3e), null, [Math.PI / 2, 0, 0]), cap = add(root, new T.TorusGeometry(1, .012, 8, 64), M.metal(0xffe0b0, .3)), steel = M.metal(0xc9d1d9, .32), redm = new T.MeshBasicMaterial({ color: 0xff3b4e });
      /* metre scale */ add(g[0], K.rbox(5.2, .62, .1, .02), C.surface('wood', [2, 1]), [2.3, -.31, 0]); C.rule(g[0], 5, .56, 50, 10, i => i / 10 + '', { bg: '#f0dca4' }).position.set(2.5, -.29, .056); const guide = [0, 1].map(() => add(g[0], K.box(.012, 1, .012), redm));
      /* vernier */ add(g[1], K.rbox(6.4, .56, .12, .02), steel, [2.7, .3, 0]); C.rule(g[1], 5, .3, 50, 10, i => i / 10 + '', { down: true, bg: '#eef2f5', fs: .4 }).position.set(2.5, .185, .066); add(g[1], K.extrude([[-.42, .5], [0, .5], [0, -1.35], [-.12, -1.35], [-.42, -.55]], .16, .015), steel, [0, 0, 0]);
      const sl = C.group(g[1]); add(sl, K.extrude([[0, .02], [.42, .02], [.42, -.55], [.12, -1.35], [0, -1.35]], .16, .015), steel); add(sl, K.rbox(1.6, .42, .14, .02), steel, [.72, -.18, .01]); add(sl, K.rbox(1.6, .1, .2, .02), steel, [.72, .62, 0]); add(sl, K.cyl(.09, .09, .14, 20), M.dark(), [.7, .72, 0]);
      const vs = C.group(sl); vs.position.set(0, .035, .085); add(vs, K.box(1.12, .3, .01), M.satin(0xeef2f5), [.48, -.15, -.004]); const vt = Array.from({ length: 11 }, (_, i) => add(vs, K.box(.011, i % 5 ? .1 : .15, .006), new T.MeshBasicMaterial({ color: 0x1b2638 }), [i * .09, -(i % 5 ? .05 : .075), .004])); [0, 5, 10].forEach(i => vs.add(K.mesh(new T.PlaneGeometry(.13, .13), C.glyph(i + '', '#1b2638'), [i * .09 + .005, -.215, .006], null, false)));
      /* screw gauge */ const B0 = 2.95; add(g[2], K.tube([[-.22, 0, 0], [-.3, -.6, 0], [.2, -1.45, 0], [1.25, -1.75, 0], [2.3, -1.45, 0], [2.8, -.6, 0], [2.75, 0, 0]], .17, 90, 14), M.paint(0x3b5a7c)); add(g[2], K.cyl(.13, .13, .3, 32), steel, [-.15, 0, 0], [0, 0, Math.PI / 2]); add(g[2], K.cyl(.3, .3, .4, 40), M.paint(0x3b5a7c), [2.72, 0, 0], [0, 0, Math.PI / 2]); add(g[2], K.cyl(.34, .34, 3, 48), M.metal(0xe6e9ee, .35), [B0 + 1.4, 0, 0], [0, 0, Math.PI / 2]);
      const ink = new T.MeshBasicMaterial({ color: 0x14202f }); add(g[2], K.box(2.6, .012, .006), ink, [B0 + 1.3, 0, .342]); for (let i = 0; i <= 25; i++) { add(g[2], K.box(.012, i % 5 ? .1 : .17, .006), ink, [B0 + i * u, i % 5 ? .05 : .085, .338]); if (i % 5 === 0) g[2].add(K.mesh(new T.PlaneGeometry(.17, .17), C.glyph(i + '', '#14202f'), [B0 + i * u - .01, -.12, .345], null, false)); }
      const sp = C.group(g[2]); add(sp, K.cyl(.13, .13, 2.9, 32), steel, [1.45, 0, 0], [0, 0, Math.PI / 2]);
      const tt = K.canvasTex(4096, 512, (q, w, h) => { q.fillStyle = '#dfe5ea'; q.fillRect(0, 0, w, h); q.fillStyle = '#14202f'; q.textAlign = 'left'; q.textBaseline = 'middle'; q.font = '700 84px system-ui,sans-serif'; for (let i = 0; i <= 100; i++) { const x = i / 100 * w, l = i % 10 === 0 ? 150 : i % 5 === 0 ? 115 : 75; q.fillRect(x - 3, h - l, 6, l); if (i % 10 === 0 && i < 100) { q.save(); q.translate(x === 0 ? 0 : x, h - 170); q.rotate(-Math.PI / 2); q.fillText(i + '', 0, 0); q.restore(); } } }); tt.wrapS = T.RepeatWrapping;
      const th = C.group(sp), drum = C.group(th); drum.position.x = B0; { const c = K.mesh(new T.CylinderGeometry(.5, .5, .72, 100, 1, true), new T.MeshStandardMaterial({ map: tt, roughness: .45, metalness: .2 }), [.36, 0, 0], [0, 0, -Math.PI / 2]); drum.add(c); add(drum, K.cyl(.5, .35, .001, 48), steel, [.002, 0, 0], [0, 0, Math.PI / 2]).visible = false; const knurl = add(drum, K.cyl(.46, .46, .62, 28), M.metal(0x7e8893, .5), [1.03, 0, 0], [0, 0, Math.PI / 2]); knurl.material.flatShading = false; add(drum, K.cyl(.2, .2, .34, 24), M.metal(0x7e8893, .5), [1.5, 0, 0], [0, 0, Math.PI / 2]); add(drum, new T.RingGeometry(.34, .5, 64), steel, [0, 0, 0], [0, -Math.PI / 2, 0]); }
      const board = C.board(root, 3.4, .62, { frame: 0x14243d }); board.position.set(2.75, 4.18, -.74); let P0 = { i: 1, d: 12.34 }, x = 1.2, hit = 3;
      return { dur: () => 3.4,
        draw(t, P) { P0 = P; const s = K.smooth(t / 1.6), R = P.d * u / 2, open = (1 - s) * .3; x = P.d * u + open; g.forEach((q, i) => { q.visible = i === P.i; });
          rod.scale.set(R, P.i === 2 ? .7 : 1, R); cap.scale.set(R, R, 1); const cy = P.i === 0 ? Y + R + .01 + open : P.i === 1 ? Y - Math.max(R, .5) - .12 : Y; rod.position.set(R, cy, P.i === 2 ? 0 : .02); cap.position.set(R, cy, P.i === 2 ? .175 : .27);
          guide.forEach((q, i) => { q.visible = s > .95; q.scale.y = R + .55; q.position.set(i ? P.d * u : 0, (R - .5) / 2 + .02, .29); });
          sl.position.x = x; const f = x / u - Math.floor(x / u + 1e-6); hit = Math.round(f * 10) % 11; vt.forEach((m, i) => { m.material.color.setHex(t > 1.6 && i === hit ? 0xe0132f : 0x1b2638); m.scale.x = t > 1.6 && i === hit ? 1.7 : 1; });
          sp.position.x = x; drum.rotation.x = -x / u * TAU; const r = reading(P); board.set([[t > 1.6 ? r + ' mm' : 'measuring…', .4, '#7ff0c8']]); },
        read: (t, P) => { const done = t > 1.6, r = reading(P), n = sf(r), lc = I[P.i][1], ms = Math.floor(+r + 1e-9), sm = Math.round((+r - ms) / lc); return [{ r: done ? r + ' ± ' + lc + ' mm' : '…', n: done ? n + '' : '…', m: P.i === 0 ? 'nearest 1 mm mark' : `${ms} + ${sm} × ${lc} mm`, e: F(lc / +r * 100, P.i === 2 ? 2 : 1) + ' %' }, done ? 'rest' : 'info', done ? r + ' mm: ' + n + ' significant figure' + (n > 1 ? 's' : '') : 'Closing on the rod', P.i === 0 ? 'The last digit is a judgement between two marks.' : P.i === 1 ? 'The red vernier line matches a main-scale line. Its number is the last digit.' : 'Each thimble division is 0.01 mm. The last digit is still uncertain by one division.']; },
        labels: [C.label(() => P0.i === 1 ? 'vernier line ' + (hit % 10) + ' matches' : P0.i === 2 ? 'read the thimble at this line' : '', () => P0.i === 1 ? [x + hit * .09, Y + .1, .1] : [B0 + x, Y + .05, .5], 'amber', 3, 72), C.label(() => 'rod', () => [P0.d * u / 2, Y + (P0.i === 0 ? P0.d * u / 2 : P0.i === 1 ? -Math.max(P0.d * u / 2, .5) - .12 : 0), .3], undefined, 1, 0)] };
    }
  });

  /* why[i] explains character i */
  const N = [['2.308', 'All non-zero digits count, and so does a zero between them.', '2.308'], ['0.002308', 'Zeros before the first non-zero digit only place the decimal point.', '2.308 × 10⁻³'], ['4.700', 'Zeros at the end, after a decimal point, count.', '4.700'], ['0.0470', 'Leading zeros do not count. The final zero does.', '4.70 × 10⁻²'], ['4700', 'With no decimal point, zeros at the end are taken as not significant.', '4.7 × 10³'], ['4.700 × 10³', 'All digits of the number in front count. The power of ten does not.', '4.700 × 10³'], ['100', 'Only the 1 counts, unless you know the zeros were measured.', '1 × 10²'], ['0.06900', 'Leading zeros do not count. Both zeros at the end do.', '6.900 × 10⁻²']];
  const judge = s => { const main = s.split(' ')[0], digs = main.replace('.', ''), dot = main.includes('.'), first = digs.search(/[1-9]/), last = digs.length - 1 - [...digs].reverse().join('').search(/[1-9]/); let k = -1; return [...s.replace(/ /g, '')].map((c, i) => { if (i >= main.length) return [c, 'x', 'power of ten: not counted']; if (c === '.') return [c, 'p', 'decimal point']; k++; if (c !== '0') return [c, 'y', 'non-zero digit: counts']; if (k < first) return [c, 'n', 'leading zero: does not count']; if (k < last) return [c, 'y', 'zero between digits: counts']; return dot ? [c, 'y', 'final zero after the point: counts'] : [c, 'n', 'final zero, no point: does not count']; }); };
  const count = i => judge(N[i][0]).filter(q => q[1] === 'y').length;
  const digits = {
    nav: 'Counting', title: 'Which digits count?', env: 'studio', cam: { w: 7.4, h: 3.8, target: [0, 1.5, 0], dir: [0, .2, 1] },
    explain: 'The scanner checks each digit from left to right. Significant digits rise and turn green.',
    params: [choice('n', 'Number', N.map((q, i) => [i, q[0]]))],
    reads: { c: 'Counted so far', w: 'This digit', s: 'Scientific notation', o: 'Rule' },
    steps: ['Guess the count before the scanner finishes.', 'Compare 4700 with 4.700 × 10³.', 'Compare 2.308 with 0.002308. Only the unit has changed.'],
    remember: ['Non-zero digits and zeros between them count.', 'Leading zeros never count.', 'Final zeros count only if there is a decimal point.', 'Scientific notation removes all doubt.', 'Exact numbers (2 in d = 2r, 12 eggs) have unlimited significant figures.'],
    note: '',
    auto: [[{ n: 1 }, '0.002308 has four.'], [{ n: 4 }, '4700 has two.'], [{ n: 5 }, '4.700 × 10³ has four.'], [{ n: 7 }, '0.06900 has four.']],
    make(root) {
      add(root, K.rbox(7, .3, 1.1, .06), M.paint(0x24406e), [0, .55, 0]); for (const x of [-3, 3]) add(root, K.box(.3, .4, .9), M.dark(), [x, .2, 0]); const S = .56, cubes = Array.from({ length: 9 }, () => { const g = C.group(root), m = new T.MeshPhysicalMaterial({ roughness: .4, clearcoat: .6 }); add(g, K.rbox(S, S * 1.2, S, .06), m); g.m = m; g.f = K.mesh(new T.PlaneGeometry(S * .95, S * .95), C.glyph('0', '#ffffff'), [0, 0, S / 2 + .004], null, false); g.add(g.f); return g; });
      const scan = C.group(root); for (const s of [-1, 1]) add(scan, K.rbox(.06, 1.9, .1, .02), M.metal(), [s * .4, .95, 0]); add(scan, K.rbox(.9, .1, .16, .03), M.paint(0xf2c230), [0, 1.93, 0]); const beam = add(scan, new T.PlaneGeometry(.72, 1.85), new T.MeshBasicMaterial({ color: 0x3ee0c4, transparent: true, opacity: .16, depthWrite: false, side: T.DoubleSide }), [0, .97, 0]); beam.castShadow = false;
      const board = C.board(root, 4.6, .75, { legs: 2 }); board.position.set(0, 3.0, -.9); const STEP = .55, grey = new T.Color(0x5b6678), blue = new T.Color(0x2f5fae), green = new T.Color(0x1f9d63), off = new T.Color(0x8c3341); let P0 = { n: 1 };
      const at = t => Math.floor((t - .3) / STEP);
      return { dur: P => .3 + judge(N[P.n][0]).length * STEP + .7,
        draw(t, P) { P0 = P; const j = judge(N[P.n][0]), n = j.length; cubes.forEach((g, i) => { g.visible = i < n; if (i >= n) return; const [c, k] = j[i], u = K.smooth((t - .3 - i * STEP) / .4); g.position.set((i - (n - 1) / 2) * .68, 1.05 + (k === 'y' ? u * .42 : 0), 0); g.f.material = C.glyph(c, '#ffffff'); g.m.color.copy(blue).lerp(k === 'y' ? green : k === 'n' ? off : grey, u); g.scale.setScalar(k === 'p' ? .72 : k === 'x' ? .85 : 1); });
          const x = K.clamp((t - .3) / STEP - .5, -1, n - .4); scan.visible = t < .3 + n * STEP + .1; scan.position.set((x - (n - 1) / 2) * .68, .7, 0); const c = j.filter((q, i) => q[1] === 'y' && i <= at(t)).length; board.set([[c + ' significant figure' + (c === 1 ? '' : 's'), .42, '#7ff0c8']]); },
        read: (t, P, done) => { const j = judge(N[P.n][0]), i = Math.min(j.length - 1, at(t)), c = j.filter((q, k) => q[1] === 'y' && k <= at(t)).length; return [{ c: c + '', w: i < 0 ? '–' : `“${j[i][0]}”: ${j[i][2]}`, s: done ? N[P.n][2] : '…', o: done ? N[P.n][1] : '…' }, done ? 'rest' : 'info', done ? N[P.n][0] + ' has ' + c + ' significant figure' + (c === 1 ? '' : 's') : 'Scanning', done ? 'Green digits are significant. Red zeros only show the size of the number.' : 'Watch each digit as the scanner passes.']; }, labels: [] };
    }
  };
  C.activity(digits);

  const MASS = [[42, 0, '1 g'], [42.4, 1, '0.1 g'], [42.37, 2, '0.01 g']], VOL = [[25, 0, '1 cm³'], [25.1, 1, '0.1 cm³'], [25.1, 2, '0.01 cm³']], M2 = 8.21;
  const calc = P => { const m = MASS[P.m][0], ms = F(m, MASS[P.m][1]), vs = F(VOL[P.v][0], VOL[P.v][1]); if (P.o === 0) { const v = m / VOL[P.v][0], n = Math.min(sf(ms), sf(vs)); return { ms, b: vs + ' cm³', raw: v.toFixed(8), out: v.toPrecision(n), unit: 'g/cm³', why: `${ms} has ${sf(ms)} and ${vs} has ${sf(vs)} significant figures. Keep ${n}.`, lim: sf(ms) < sf(vs) ? 'the mass' : sf(vs) < sf(ms) ? 'the volume' : 'both equally' }; } const d = Math.min(MASS[P.m][1], 2); return { ms, b: M2 + ' g', raw: (m + M2).toFixed(2), out: (m + M2).toFixed(d), unit: 'g', why: `${ms} has ${MASS[P.m][1]} and 8.21 has 2 decimal places. Keep ${d}.`, lim: d < 2 ? 'the first mass' : 'both equally' }; };
  C.activity({
    nav: 'Calculating', title: 'A calculator does not know your instrument', env: 'workshop', cam: { w: 5, h: 3.2, target: [0, 1.62, 0], dir: [.05, .2, 1] },
    explain: 'A result cannot be more exact than the measurements behind it. Choose the instruments, then see how many digits you may keep.',
    params: [choice('o', 'Find', [[0, 'Density = m ÷ V'], [1, 'Total mass = m₁ + m₂']]), choice('m', 'Balance reads to', MASS.map((q, i) => [i, q[2]]), 1), choice('v', 'Cylinder reads to (density only)', VOL.map((q, i) => [i, q[2]]), 1)],
    reads: { a: 'First value', b: 'Second value', c: 'Calculator shows', d: 'Limited by' },
    steps: ['Find the density with the 1 g balance.', 'Use a better balance. When does it stop helping?', 'Switch to adding masses. The rule is different.'],
    remember: ['× and ÷ : keep as many significant figures as the value with the fewest.', '+ and − : keep as many decimal places as the value with the fewest.', 'Rounding: above 5 up, below 5 down. Exactly 5: make the digit before it even (1.745 → 1.74, 1.735 → 1.74).', 'Keep one extra digit in the middle steps, then round at the end.'],
    note: 'Each better instrument shows more digits of the same block.',
    auto: [[{ o: 0, m: 0, v: 1 }, '1 g balance: two figures only.'], [{ o: 0, m: 1, v: 1 }, 'Both have three: keep three.'], [{ o: 0, m: 2, v: 1 }, 'Better balance, but now the volume limits it.'], [{ o: 1, m: 1, v: 1 }, 'Adding: count decimal places.']],
    make(root) {
      C.table(root, 0, .95, 3.6, 1.1); const bal = C.group(root); bal.position.set(-1, .95, .05); add(bal, K.rbox(1, .2, .72, .05), M.satin(0xe8ecf0), [0, .1, 0]); add(bal, K.cyl(.3, .33, .05, 48), M.metal(), [0, .24, -.06]); const lcd = C.board(bal, .62, .15, { frame: 0x9aa3ad, bg: '#b9d2b0' }); lcd.position.set(0, .1, .412);
      const blk = add(bal, K.rbox(.3, .3, .3, .02), M.paint(0xc27a3e), [0, .42, -.06]), two = add(bal, K.rbox(.16, .16, .16, .02), M.paint(0x7d8b9c), [0, .65, -.06]);
      const cyl = C.group(root); cyl.position.set(.95, .95, .05); add(cyl, K.cyl(.26, .28, .05, 40), M.glass(0xcfe6ee, .5), [0, .025, 0]); add(cyl, K.cyl(.19, .19, 1.05, 40), M.glass(0xcfe6ee, .22), [0, .56, 0]); const wat = add(cyl, K.cyl(.175, .175, 1, 40), new T.MeshStandardMaterial({ color: 0x3d9bd6, transparent: true, opacity: .65, roughness: .15 })); for (let i = 0; i <= 10; i++) add(cyl, K.box(i % 5 ? .08 : .14, .008, .005), new T.MeshBasicMaterial({ color: 0xffffff }), [.02, .12 + i * .09, .192]); const sunk = add(cyl, K.rbox(.2, .2, .2, .02), M.paint(0xc27a3e), [0, .16, 0]); const vb = C.board(cyl, .72, .16, { frame: 0x9aa3ad, bg: '#b9d2b0' }); vb.position.set(0, .13, .42);
      const board = C.board(root, 3.7, 1.15, { legs: 1.6 }); board.position.set(0, 2.62, -.75);
      return { dur: () => 4.4,
        draw(t, P) { const c = calc(P), add2 = P.o === 1; cyl.visible = !add2; two.visible = add2; const a = K.smooth(t / .8), b = K.smooth((t - .9) / .8); blk.position.y = .42 + (1 - a) * .7; two.position.y = .65 + (1 - b) * .8; if (add2) two.visible = b > 0;
          lcd.set([[t > .8 ? (add2 && b >= 1 ? c.ms + ' + 8.21 g' : c.ms + ' g') : '0 g', .11, '#14301c']]); wat.scale.y = .42 + b * .16; wat.position.y = .05 + wat.scale.y / 2; sunk.position.y = .16 + (1 - b) * 1.1; sunk.visible = b > 0; vb.set([[b >= 1 ? 'V = ' + c.b : 'V = …', .11, '#14301c']]);
          const L = [[add2 ? `${c.ms} + ${M2} =` : `${c.ms} ÷ ${c.b.split(' ')[0]} =`, .22, '#cfe0ff']]; if (t > 1.9) L.push([c.raw, .28, t > 3 ? '#8190aa' : '#ffffff']); if (t > 3) L.push(['report ' + c.out + ' ' + c.unit, .32, '#7ff0c8']); board.set(L); },
        read: (t, P) => { const c = calc(P), done = t > 3; return [{ a: c.ms + ' g', b: c.b, c: t > 1.9 ? c.raw : '…', d: c.lim }, done ? 'rest' : 'info', done ? c.out + ' ' + c.unit : 'Measuring', c.why]; }, labels: [] };
    }
  });
  C.missions(digits, [
    ['Find the number with exactly three significant figures.', P => P.n === 3, { n: 3 }],
    ['Find the number with exactly two significant figures.', P => P.n === 4, { n: 4 }],
    ['4700 m was measured to the nearest metre. Pick the writing that shows this clearly.', P => P.n === 5, { n: 5 }],
    ['Write 2.308 mm in metres.', P => P.n === 1, { n: 1 }],
    ['Which number has only one significant figure?', P => P.n === 6, { n: 6 }]
  ]);
})();
