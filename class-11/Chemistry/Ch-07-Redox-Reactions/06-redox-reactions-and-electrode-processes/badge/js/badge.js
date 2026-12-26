BADGE.create({
  title: "CELL ENGINEER", class: 11, subject: 'Chemistry', chapter: 7, topic: 6, backLines: ["Electrode","Processes"],
  formula: "E = E°(c) − E°(a)", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 122, c - 92], [c - 122, c - 22], [c - 34, c - 22], [c - 34, c - 92]], p.line, 9); H.line([[c + 34, c - 92], [c + 34, c - 22], [c + 122, c - 22], [c + 122, c - 92]], p.line, 9); H.line([[c - 90, c - 44], [c - 90, c - 134], [c + 90, c - 134], [c + 90, c - 44]], '#ffb03a', 9); H.line([[c - 56, c - 42], [c - 56, c - 104], [c + 56, c - 104], [c + 56, c - 42]], '#8a99a8', 12); H.ball(c, c - 134, 13, 'e');
    ctx.restore();
  }
});
