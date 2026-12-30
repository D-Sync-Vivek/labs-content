/* Emblem: a pair of scales. On one pan a leaf, on the other a bird: both partners are weighed. */
BADGE.create({
  title: "PARTNER DETECTIVE", class: 8, subject: 'Biology', chapter: 12, topic: 4, backLines: ["Types of", "interactions"],
  formula: "+ +  •  + 0  •  + −  •  − −", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, poly = (L, col) => { ctx.fillStyle = col; ctx.beginPath(); L.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](q[0], q[1])); ctx.closePath(); ctx.fill(); }, arc = (x, y, r, a, b, n = 30) => Array.from({ length: n + 1 }, (_, i) => { const w = a + (b - a) * i / n; return [x + r * Math.cos(w), y + r * Math.sin(w)]; });
    const L = c - 128, R = c + 128, top = c - 96, pan = c + 74, leaf = [], lf = []; for (let i = 0; i <= 30; i++) { const u = i / 30, w = 40 * Math.sin(Math.PI * u ** .8); leaf.push([L + w, pan - 8 - 104 * u]); lf.push([L - w, pan - 8 - 104 * u]); } const LF = [...leaf, ...lf.reverse()];
    const B = [[R - 62, pan - 34], [R - 30, pan - 26], [R + 6, pan - 12], [R + 34, pan - 26], [R + 40, pan - 52], [R + 66, pan - 62], [R + 40, pan - 74], [R + 22, pan - 84], [R + 4, pan - 72], [R - 8, pan - 52], [R - 34, pan - 46]];
    if (p.color) { poly(LF, '#58b94a'); poly(B, '#f2f6f8'); for (const x of [L, R]) poly([...arc(x, pan, 84, 0, Math.PI)].map(q => [q[0], pan + (q[1] - pan) * .5]), '#e0a83a'); }
    H.line([[c, c - 132], [c, c + 130]], p.white, 14); H.line([[c - 62, c + 136], [c + 62, c + 136]], p.white, 16); H.line([[L, top], [c, top - 14], [R, top]], p.white, 13);
    for (const x of [L, R]) { H.line([[x - 84, pan], [x, top], [x + 84, pan]], p.white, 6); const q = arc(x, pan, 84, 0, Math.PI).map(z => [z[0], pan + (z[1] - pan) * .5]); H.line([...q, q[0]], p.pos, 10); }
    H.line([...LF, LF[0]], p.white, 7); H.line([[L, pan - 8], [L, pan - 92]], p.white, 5); H.line([...B, B[0]], p.white, 7);
    for (const [x, y] of [[L, c - 134], [R, c - 134]]) { H.line([[x - 22, y], [x + 22, y]], p.pos, 11); H.line([[x, y - 22], [x, y + 22]], p.pos, 11); }
  }
});
