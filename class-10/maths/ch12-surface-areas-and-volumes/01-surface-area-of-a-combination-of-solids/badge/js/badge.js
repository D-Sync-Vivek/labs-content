BADGE.create({
  title: "GLUE AND PAINT MASTER", class: 10, subject: 'Maths', chapter: 12, topic: 1, backLines: ["Count only","what you see"],
  formula: "πrl + 2πr²", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 44, c - 68], [c, c - 176], [c + 44, c - 68]], p.line, 11); H.line(Array.from({ length: 25 }, (_, i) => [c - 44 * Math.cos(Math.PI * i / 24), c - 68 + 44 * Math.sin(Math.PI * i / 24)]), p.line, 11); H.line([[c - 38, c - 68], [c - 22, c - 68]], '#8a99a8', 7); H.line([[c - 8, c - 68], [c + 8, c - 68]], '#8a99a8', 7); H.line([[c + 22, c - 68], [c + 38, c - 68]], '#8a99a8', 7);
    ctx.restore();
  }
});
