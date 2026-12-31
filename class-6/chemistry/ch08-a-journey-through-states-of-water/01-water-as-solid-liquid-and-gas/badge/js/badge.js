BADGE.create({
  title: "THREE-STATE TRACKER", class: 6, subject: 'Chemistry', chapter: 8, topic: 1, backLines: ["One Water,","Three States"],
  formula: "ice · water · vapour", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 66, c - 34], [c - 22, c - 34], [c - 22, c - 78], [c - 66, c - 78], [c - 66, c - 34]], p.line, 9); H.line([[c + 4, c - 128], [c - 14, c - 98]], p.line, 9); H.line([[c + 4, c - 128], [c + 22, c - 98]], p.line, 9); H.ball(c + 4, c - 92, 17, 'neg'); H.ring(c + 54, c - 58, 9); H.ring(c + 72, c - 84, 7); H.ring(c + 46, c - 34, 7); H.ball(c - 44, c - 56, 9, 'pos');
    ctx.restore();
  }
});
