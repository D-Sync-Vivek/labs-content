/* Emblem: three jobs in one circle: a leaf (makes food), a bird (eats), a mushroom (clears up). */
BADGE.create({
  title: "ROLE FINDER", class: 8, subject: 'Biology', chapter: 12, topic: 3, backLines: ["Role of", "each organism"],
  formula: "Make • Eat • Clear up", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C; ctx.save(); ctx.translate(c, c - 34); ctx.scale(.82, .82); ctx.translate(-c, -c); const poly = (L, col) => { ctx.fillStyle = col; ctx.beginPath(); L.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](q[0], q[1])); ctx.closePath(); ctx.fill(); }, arc = (x, y, r, a, b, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [x + r * Math.cos(t), y + r * Math.sin(t)]; });
    // three arrows round the middle
    for (let k = 0; k < 3; k++) { const a0 = -Math.PI / 2 + .62 + k * 2.0944, L = arc(c, c, 128, a0, a0 + .86), e = L[L.length - 1], t = a0 + .86 + Math.PI / 2; H.line(L, p.pos, 13); H.line([[e[0] - 34 * Math.cos(t - .55), e[1] - 34 * Math.sin(t - .55)], e, [e[0] - 34 * Math.cos(t + .55), e[1] - 34 * Math.sin(t + .55)]], p.pos, 13); }
    // leaf at the top
    const lf = []; for (let i = 0; i <= 24; i++) { const u = i / 24; lf.push([c + 50 * Math.sin(Math.PI * u ** .8), c - 70 - 136 * u]); } const l2 = lf.map(q => [2 * c - q[0], q[1]]).reverse(); if (p.color) poly([...lf, ...l2], '#4fb33e'); H.line([...lf, ...l2], p.white, 9); H.line([[c, c - 52], [c, c - 176]], p.white, 7); for (const y of [100, 130]) for (const s of [-1, 1]) H.line([[c, c - y], [c + s * 28, c - y - 22]], p.white, 6);
    // bird at the lower right
    const bx = c + 128, by = c + 98, bd = arc(bx, by, 46, 0, 6.2832, 30).map(q => [q[0], by + (q[1] - by) * .8]), hd = arc(bx + 44, by - 40, 25, 0, 6.2832, 20); if (p.color) { poly(bd, '#e8863a'); poly(hd, '#e8863a'); } H.line(bd, p.white, 8); H.line(hd, p.white, 8); H.line([[bx + 67, by - 46], [bx + 92, by - 36], [bx + 66, by - 28]], p.white, 8); H.line([[bx - 44, by + 4], [bx - 80, by - 16], [bx - 74, by + 16], [bx - 42, by + 14]], p.white, 8); for (const x of [-10, 14]) H.line([[bx + x, by + 36], [bx + x, by + 62]], p.white, 7);
    // mushroom at the lower left
    const mx = c - 130, my = c + 92, cap = [...arc(mx, my, 62, Math.PI, 2 * Math.PI, 24), [mx - 62, my]], st = [[mx - 17, my + 4], [mx - 20, my + 66], [mx + 20, my + 66], [mx + 17, my + 4]]; if (p.color) { poly(st, '#f4ead0'); poly(cap, '#c8543a'); } H.line(st, p.white, 8); H.line(cap, p.white, 8); for (const [x, y] of [[-26, -24], [6, -38], [30, -18]]) { ctx.fillStyle = p.color ? '#fff' : p.white; ctx.beginPath(); ctx.arc(mx + x, my + y, 8, 0, 7); ctx.fill(); }
    ctx.restore();
  }
});
