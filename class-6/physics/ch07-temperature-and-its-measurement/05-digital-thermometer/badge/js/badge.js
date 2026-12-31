BADGE.create({
  title: "BEEP MASTER", class: 6, subject: 'Physics', chapter: 7, topic: 5, backLines: ["Clean Tip,","Wait for the Beep"],
  formula: "wash, wait, read", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 118, c - 50], [c - 56, c - 60]], p.line, 13); H.line([[c - 56, c - 60], [c + 62, c - 80]], p.line, 50); H.line([[c - 34, c - 64], [c + 22, c - 73]], p.neg, 28); H.ball(c + 54, c - 79, 13, 'pos'); H.ball(c - 120, c - 50, 12, 'neg'); H.ring(c + 54, c - 79, 48, p.pos, 7); H.ring(c + 54, c - 79, 66, p.pos, 6);
    ctx.restore();
  }
});
