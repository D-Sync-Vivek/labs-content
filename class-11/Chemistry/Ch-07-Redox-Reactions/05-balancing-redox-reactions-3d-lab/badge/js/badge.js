BADGE.create({
  title: "BALANCE ARTIST", class: 11, subject: 'Chemistry', chapter: 7, topic: 5, backLines: ["Balancing","Redox Reactions"],
  formula: "e⁻ lost = e⁻ taken", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c, c - 20], [c, c - 124]], p.line, 11); H.line([[c - 100, c - 112], [c + 100, c - 112]], p.line, 11); H.line([[c - 40, c - 20], [c + 40, c - 20]], p.line, 10); [[-124, -76], [-100, -76], [-76, -76], [-112, -94], [-88, -94]].forEach(q => H.ball(c + q[0], c + q[1] + 24, 11, 'e')); [[76, -76], [100, -76], [124, -76], [88, -94], [112, -94]].forEach(q => H.ball(c + q[0], c + q[1] + 24, 11, 'neg'));
    ctx.restore();
  }
});
