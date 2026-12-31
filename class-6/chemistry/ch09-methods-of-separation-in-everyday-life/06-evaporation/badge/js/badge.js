BADGE.create({
  title: "SALT FINDER", class: 6, subject: 'Chemistry', chapter: 9, topic: 6, backLines: ["Water Goes,","Salt Stays"],
  formula: "water goes, salt stays", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 88, c - 46], [c - 66, c - 12], [c + 66, c - 12], [c + 88, c - 46]], p.line, 10); H.line([[c - 100, c - 46], [c + 100, c - 46]], p.line, 6); [[-36, -28], [-12, -30], [12, -28], [36, -30], [0, -46], [-24, -45], [24, -45]].forEach(q => H.line([[c + q[0] - 7, c + q[1]], [c + q[0] + 7, c + q[1]]], '#ffffff', 14)); [-46, 0, 46].forEach(x => H.line([[c + x, c - 72], [c + x + 9, c - 84], [c + x - 9, c - 98], [c + x + 5, c - 114]], p.line, 6));
    ctx.restore();
  }
});
