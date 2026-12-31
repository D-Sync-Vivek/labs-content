BADGE.create({
  title: "DRYING DETECTIVE", class: 6, subject: 'Chemistry', chapter: 8, topic: 4, backLines: ["Sun, Wind, Wide:","Water Says Goodbye"],
  formula: "sun + wind = faster", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.ring(c, c - 118, 20, p.line, 9); [[0, -30, 0, -42], [28, -18, 40, -26], [-28, -18, -40, -26], [32, 4, 45, 8], [-32, 4, -45, 8]].forEach(q => H.line([[c + q[0], c - 118 + q[1] * .9], [c + q[2], c - 118 + q[3] * .9]], p.line, 7)); [-46, 0, 46].forEach(x => H.line([[c + x, c - 46], [c + x + 8, c - 58], [c + x - 8, c - 70], [c + x, c - 82]], p.line, 7)); H.line([[c - 88, c - 34], [c - 66, c - 14], [c + 66, c - 14], [c + 88, c - 34]], p.line, 10); [-44, 0, 44].forEach(x => H.ball(c + x, c - 30, 8, 'neg'));
    ctx.restore();
  }
});
