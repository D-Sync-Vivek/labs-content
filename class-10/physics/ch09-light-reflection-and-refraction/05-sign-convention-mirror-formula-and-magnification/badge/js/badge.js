BADGE.create({
  title: "SIGN KEEPER", class: 10, subject: 'Physics', chapter: 9, topic: 5, backLines: ["Mirror formula","and magnification"],
  formula: "1/v + 1/u = 1/f", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 130, c - 50], [c + 130, c - 50]], '#8a99a8', 6); H.line([[c, c - 150], [c, c + 40]], p.line, 10); H.line([[c - 20, c - 50], [c - 110, c - 50]], p.pos, 12); H.line([[c - 88, c - 70], [c - 112, c - 50], [c - 88, c - 30]], p.pos, 12); H.line([[c + 20, c - 50], [c + 110, c - 50]], p.neg, 12); H.line([[c + 88, c - 70], [c + 112, c - 50], [c + 88, c - 30]], p.neg, 12); H.line([[c - 80, c - 104], [c - 40, c - 104]], p.pos, 11); H.line([[c + 40, c - 104], [c + 80, c - 104]], p.neg, 11); H.line([[c + 60, c - 124], [c + 60, c - 84]], p.neg, 11);
    ctx.restore();
  }
});
