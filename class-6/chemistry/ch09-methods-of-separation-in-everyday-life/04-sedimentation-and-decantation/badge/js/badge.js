BADGE.create({
  title: "STEADY POURER", class: 6, subject: 'Chemistry', chapter: 9, topic: 4, backLines: ["Let It Settle,","Pour It Slowly"],
  formula: "settle, then pour", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 78, c - 128], [c - 78, c - 34], [c + 2, c - 34], [c + 2, c - 128]], p.line, 9); H.line([[c - 72, c - 100], [c - 4, c - 100]], p.line, 6); [[-62, -46], [-44, -46], [-26, -46], [-10, -46], [-53, -60], [-35, -60], [-17, -60]].forEach(q => H.ball(c + q[0], c + q[1], 8, 'neg')); H.line([[c + 6, c - 122], [c + 48, c - 122], [c + 56, c - 74]], p.line, 7); H.line([[c + 24, c - 78], [c + 30, c - 34], [c + 82, c - 34], [c + 88, c - 78]], p.line, 9); H.ball(c + 56, c - 54, 9, 'pos');
    ctx.restore();
  }
});
