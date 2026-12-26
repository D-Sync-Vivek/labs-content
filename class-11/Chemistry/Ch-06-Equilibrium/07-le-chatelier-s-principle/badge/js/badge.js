BADGE.create({
  title: "SHIFT MASTER", class: 11, subject: 'Chemistry', chapter: 6, topic: 7, backLines: ["Le Chatelier’s","Principle"],
  formula: "N₂ + 3 H₂ ⇌ 2 NH₃", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 70, c - 148], [c - 70, c - 20], [c + 70, c - 20], [c + 70, c - 148]], p.line, 11); H.line([[c - 58, c - 98], [c + 58, c - 98]], '#8a99a8', 16); H.line([[c, c - 102], [c, c - 150]], '#8a99a8', 11); [[-36, -48], [-8, -66], [18, -42], [42, -66]].forEach((q, i) => H.ball(c + q[0], c + q[1], 14, i % 2 ? 'neg' : 'pos'));
    ctx.restore();
  }
});
