/* Emblem: rings that spread from a drop in a pond, with a fish below and a flower above, joined by an arrow. */
BADGE.create({
  title: "CHAIN TRACKER", class: 8, subject: 'Biology', chapter: 12, topic: 7, backLines: ["Cascading", "changes"],
  formula: "Fish • Bee • Flower", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, poly = (L, col) => { ctx.fillStyle = col; ctx.beginPath(); L.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](q[0], q[1])); ctx.closePath(); ctx.fill(); }, arc = (x, y, r, a0, a1, n = 40, sy = 1) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + r * Math.cos(a), y + r * sy * Math.sin(a)]; });
    // flower
    const fx = c + 78, fy = c - 92; for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * 1.2566, L = arc(fx + 40 * Math.cos(a), fy + 40 * Math.sin(a), 27, 0, 6.2832, 26); if (p.color) poly(L, '#ffd23a'); H.line(L, p.white, 6); } { const L = arc(fx, fy, 18, 0, 6.2832, 24); if (p.color) poly(L, '#e8781e'); H.line(L, p.white, 6); } H.line([[fx, fy + 66], [fx - 6, c + 20]], p.white, 9);
    // water line and rings
    H.line([[c - 190, c + 26], [c + 190, c + 26]], p.neg || p.white, 9); for (const r of [44, 84, 124]) H.line(arc(c - 74, c + 26, r, Math.PI * 1.08, Math.PI * 1.92, 30, .34), p.white, 6);
    // fish
    const x = c - 74, y = c + 92, up = arc(x, y + 34, 86, Math.PI * 1.17, Math.PI * 1.83, 26), dn = arc(x, y - 34, 86, Math.PI * .17, Math.PI * .83, 26); if (p.color) poly([...up, ...dn], '#ff8a4a'); H.line([...up, ...dn, up[0]], p.white, 9); const tail = [[x - 70, y], [x - 112, y - 34], [x - 100, y], [x - 112, y + 34], [x - 70, y]]; if (p.color) poly(tail, '#ff8a4a'); H.line(tail, p.white, 8); H.line([[x + 42, y - 9], [x + 44, y - 7]], p.white, 12);
    // arrow from fish to flower
    const A = arc(c + 6, c + 6, 128, Math.PI * .36, -Math.PI * .02, 26); H.line(A, p.pos, 15); const e = A[A.length - 1]; H.line([[e[0] - 26, e[1] + 22], [e[0], e[1] - 6], [e[0] + 24, e[1] + 24]], p.pos, 15);
  }
});
