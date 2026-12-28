BADGE.create({
  title: "ARROW OF NATURE", class: 11, subject: 'Chemistry', chapter: 5, topic: 8, backLines: ["Spontaneity"],
  formula: "direction ≠ speed", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 130, c - 96], [c - 84, c - 96], [c - 46, c - 146], [c - 6, c - 96], [c + 34, c - 34], [c + 126, c - 34]], p.line, 12); H.ball(c - 108, c - 120, 22, 'pos'); H.ball(c + 92, c - 58, 22, 'neg'); H.line([[c + 6, c - 132], [c + 88, c - 112]], p.line, 8); H.line([[c + 72, c - 128], [c + 90, c - 111], [c + 66, c - 102]], p.line, 8);
    ctx.restore();
  }
});
