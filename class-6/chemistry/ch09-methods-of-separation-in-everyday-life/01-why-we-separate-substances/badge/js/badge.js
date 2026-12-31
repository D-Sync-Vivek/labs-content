BADGE.create({
  title: "MIXTURE DETECTIVE", class: 6, subject: 'Chemistry', chapter: 9, topic: 1, backLines: ["Find the","Difference"],
  formula: "mixed → sorted", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 84, c - 122], [c - 22, c - 78], [c - 22, c - 62]], p.line, 9); H.line([[c + 84, c - 122], [c + 22, c - 78], [c + 22, c - 62]], p.line, 9); H.ball(c - 26, c - 112, 12, 'neg'); H.ball(c + 6, c - 104, 12, 'pos'); H.ball(c + 32, c - 120, 12, 'neg'); H.ball(c - 4, c - 132, 12, 'pos'); [-64, -40].forEach(x => H.ball(c + x, c - 32, 12, 'neg')); [40, 64].forEach(x => H.ball(c + x, c - 32, 12, 'pos')); H.line([[c - 86, c - 14], [c - 18, c - 14]], p.line, 8); H.line([[c + 18, c - 14], [c + 86, c - 14]], p.line, 8);
    ctx.restore();
  }
});
