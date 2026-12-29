BADGE.create({
  title: "PRIME ARCHITECT", class: 10, subject: 'Maths', chapter: 1, topic: 1, backLines: ["One number,","one set of primes"],
  formula: "360 = 2³ × 3² × 5", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c, c - 142], [c - 46, c - 96]], p.line, 9); H.line([[c, c - 142], [c + 46, c - 96]], p.line, 9); H.line([[c + 46, c - 96], [c + 14, c - 46]], p.line, 9); H.line([[c + 46, c - 96], [c + 76, c - 46]], p.line, 9); H.ball(c, c - 142, 21, 'gold'); H.ball(c + 46, c - 96, 18, 'gold'); H.ball(c - 46, c - 96, 18, 'pos'); H.ball(c + 14, c - 46, 18, 'neg'); H.ball(c + 76, c - 46, 18, 'pos');
    ctx.restore();
  }
});
