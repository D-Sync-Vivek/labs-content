/* Emblem: a leaf, an arrow, a paw print, an arrow, a feather: the food goes from the leaf over the paw to the feather and not back. */
BADGE.create({
  title: "FOOD CHAIN TRACKER", class: 8, subject: 'Biology', chapter: 12, topic: 5, backLines: ["Food chains", "and food webs"],
  formula: "Food → Eater", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, poly = (L, col) => { ctx.fillStyle = col; ctx.beginPath(); L.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](q[0], q[1])); ctx.closePath(); ctx.fill(); }, arc = (x, y, r, a, b, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const w = a + (b - a) * i / n; return [x + r * Math.cos(w), y + r * Math.sin(w)]; }), R = 118;
    const at = a => [c + R * Math.cos(a), c + 14 + R * Math.sin(a)], A = [Math.PI * 5 / 6, -Math.PI / 2, Math.PI / 6];
    for (let i = 0; i < 2; i++) { const a0 = A[i] + (i === 0 ? .62 : .5), a1 = A[(i + 1) % 3] + (i === 1 ? 0 : i === 0 ? 2 * Math.PI : 0) - .52, e = a1 < a0 ? a1 + 2 * Math.PI : a1, L = arc(c, c + 14, R, a0, e, 26); H.line(L, p.pos, 12); const [x, y] = L[L.length - 1], t = e + Math.PI / 2; H.line([[x - 30 * Math.cos(t - .6), y - 30 * Math.sin(t - .6)], [x, y], [x - 30 * Math.cos(t + .6), y - 30 * Math.sin(t + .6)]], p.pos, 12); }
    const [lx, ly] = at(A[0]), lf = [], rt = []; for (let i = 0; i <= 26; i++) { const u = i / 26, w = 36 * Math.sin(Math.PI * u ** .8); lf.push([lx - 52 + 104 * u + w * .5, ly + 38 - 76 * u + w * .8]); rt.push([lx - 52 + 104 * u - w * .5, ly + 38 - 76 * u - w * .8]); } const LF = [...lf, ...rt.reverse()]; if (p.color) poly(LF, '#58b94a'); H.line([...LF, LF[0]], p.white, 8); H.line([[lx - 58, ly + 42], [lx + 40, ly - 30]], p.white, 6);
    const [px, py] = at(A[1]); for (const [x, y, rx, ry] of [[0, 20, 28, 22], [-34, -8, 11, 15], [-12, -26, 11, 16], [12, -26, 11, 16], [34, -8, 11, 15]]) { const E = Array.from({ length: 25 }, (_, i) => [px + x + rx * Math.cos(i / 12 * Math.PI), py + y + ry * Math.sin(i / 12 * Math.PI)]); if (p.color) poly(E, '#f0b040'); H.line(E, p.white, 6); }
    const [fx, fy] = at(A[2]), f1 = [], f2 = []; for (let i = 0; i <= 26; i++) { const u = i / 26, w = 24 * Math.sin(Math.PI * Math.min(1, u * .86 + .1)) ** .6; f1.push([fx - 46 + 92 * u - .6 * w, fy + 44 - 88 * u - .6 * w]); f2.push([fx - 46 + 92 * u + .6 * w, fy + 44 - 88 * u + .6 * w]); } const FF = [...f1, ...f2.reverse()]; if (p.color) poly(FF, '#b88a5a'); H.line([...FF, FF[0]], p.white, 8); H.line([[fx - 62, fy + 60], [fx + 38, fy - 36]], p.white, 6);
  }
});
