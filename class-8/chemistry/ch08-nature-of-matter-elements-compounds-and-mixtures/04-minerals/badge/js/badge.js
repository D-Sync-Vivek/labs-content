/* Emblem: a six-sided crystal with its facets under a magnifying glass. */
BADGE.create({
  title: "MINERAL DETECTIVE", class: 8, subject: 'Chemistry', chapter: 8, topic: 4, backLines: ["Minerals"],
  formula: "Scratch • Streak • Test", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, fill = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](c + q[0], c + q[1])); ctx.closePath(); ctx.fill(); }, at = L => L.map(q => [c + q[0], c + q[1]]);
    const top = [-30, -178], L = [-104, -92], M1 = [-58, -72], M2 = [4, -72], R = [46, -92], y = 96;
    if (p.color) { fill([top, L, M1], '#ffe9a8'); fill([top, M1, M2], '#ffd24a'); fill([top, M2, R], '#d99a10'); fill([L, M1, [M1[0], y], [L[0], y - 22]], '#ffd24a'); fill([M1, M2, [M2[0], y], [M1[0], y]], '#fff3cc'); fill([M2, R, [R[0], y - 22], [M2[0], y]], '#a37406'); }
    H.line(at([top, L, [L[0], y - 22], [M1[0], y], [M2[0], y], [R[0], y - 22], R, top]), p.white, 11); for (const q of [M1, M2]) H.line(at([top, q, [q[0], y]]), p.white, 7); H.line(at([L, M1, M2, R]), p.white, 7);
    const ring = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2; ring.push([c - 28 + 172 * Math.cos(a), c - 38 + 172 * Math.sin(a)]); } H.line(ring, p.pos, 17); H.line([[c + 98, c + 84], [c + 158, c + 148]], p.pos, 30);
  }
});
