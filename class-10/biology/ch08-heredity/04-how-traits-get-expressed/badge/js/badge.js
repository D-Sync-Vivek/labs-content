BADGE.create({
  title: "GENE TRACKER", class: 10, subject: 'Biology', chapter: 8, topic: 4, backLines: ["Recipe Inside","Trait Outside"],
  formula: "gene → enzyme → trait", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c, c - 38], [c, c - 140]], p.line, 13); H.ball(c - 46, c - 84, 22); H.ball(c + 46, c - 110, 22, 'pos'); H.ball(c - 60, c - 38, 16, 'neg'); H.ball(c + 60, c - 38, 16); H.ring(c, c - 140, 19, p.line, 9);
    ctx.restore();
  }
});
