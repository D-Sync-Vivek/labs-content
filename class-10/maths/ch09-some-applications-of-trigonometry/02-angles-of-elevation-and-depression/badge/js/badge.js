BADGE.create({
  title: "LIGHTHOUSE KEEPER", class: 10, subject: 'Maths', chapter: 9, topic: 2, backLines: ["Elevation and","depression"],
  formula: "angle down = angle up", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 78, c - 138], [c + 78, c - 138]], '#8a99a8', 6); H.line([[c - 78, c - 22], [c + 78, c - 22]], '#8a99a8', 6); H.line([[c - 66, c - 134], [c + 62, c - 28]], p.line, 9); H.line([[c - 18, c - 137], [c - 20, c - 122], [c - 29, c - 107]], p.line, 6); H.line([[c + 14, c - 23], [c + 16, c - 38], [c + 25, c - 55]], p.line, 6); H.ball(c - 68, c - 138, 15, 'pos'); H.ball(c + 66, c - 24, 15, 'neg');
    ctx.restore();
  }
});
