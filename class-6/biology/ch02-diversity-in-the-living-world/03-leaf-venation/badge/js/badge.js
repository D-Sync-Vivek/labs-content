BADGE.create({
  title: "VEIN DETECTIVE", class: 6, subject: 'Biology', chapter: 2, topic: 3, backLines: ["A Net, or","Side by Side?"],
  formula: "net or lines", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const L = [[-104, -72], [-88, -104], [-52, -130], [-4, -134], [48, -112], [116, -72], [48, -32], [-4, -10], [-52, -14], [-88, -40], [-104, -72]].map(q => [c + q[0], c + q[1]]); H.line(L, p.line, 8); H.line([[c - 132, c - 72], [c + 108, c - 72]], p.line, 9); [[-86, -50, -120], [-42, 4, -122], [6, 54, -102]].forEach(q => H.line([[c + q[0], c - 72], [c + q[1], c + q[2]]], p.line, 6)); H.line([[c - 60, c - 104], [c - 24, c - 94], [c + 28, c - 90]], p.line, 5); [[-52, -86, 72], [-32, -76, 40]].forEach(q => H.line([[c + q[1], c + q[0]], [c + q[2], c + q[0]]], p.line, 6));
    ctx.restore();
  }
});
