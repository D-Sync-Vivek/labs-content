BADGE.create({
  title: "LENS CALCULATOR", class: 10, subject: 'Physics', chapter: 9, topic: 10, backLines: ["Lens Formula","and Magnification"],
  formula: "1/v − 1/u = 1/f", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 125, c - 100], [c + 125, c - 100]], '#8a99a8', 5); H.line([[c, c - 185], [c + 20, c - 142], [c + 26, c - 100], [c + 20, c - 58], [c, c - 15], [c - 20, c - 58], [c - 26, c - 100], [c - 20, c - 142], [c, c - 185]], p.line, 8); H.line([[c - 95, c - 100], [c - 95, c - 150]], '#ff6a5a', 13); H.ball(c - 95, c - 158, 13, 'pos'); H.line([[c + 95, c - 100], [c + 95, c - 50]], '#5fc8ff', 13); H.ball(c + 95, c - 42, 13, 'neg'); H.line([[c - 95, c - 150], [c + 95, c - 50]], '#ffb02e', 5);
    ctx.restore();
  }
});
