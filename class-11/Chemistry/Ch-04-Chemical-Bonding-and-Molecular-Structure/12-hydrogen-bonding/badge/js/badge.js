BADGE.create({
  title: "ICE EXPLORER", class: 11, subject: 'Chemistry', chapter: 4, topic: 12, backLines: ["Hydrogen","Bonding"],
  formula: "O–H ··· O", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 92, c - 74], [c - 30, c - 74]], p.line, 12); H.ball(c - 92, c - 74, 42, 'neg'); H.ball(c - 26, c - 74, 25, 'pos'); [0, 1, 2].forEach(i => H.ball(c + 12 + i * 17, c - 74, 5, 'e')); H.ball(c + 94, c - 74, 42, 'neg');
    ctx.restore();
  }
});
