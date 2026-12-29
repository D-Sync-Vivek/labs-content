BADGE.create({
  title: "CONSISTENCY CAPTAIN", class: 10, subject: 'Maths', chapter: 3, topic: 3, backLines: ["Cross, stay apart","or be the same line"],
  formula: "a₁/a₂ , b₁/b₂ , c₁/c₂", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 96, c - 124], [c - 40, c - 44]], p.line, 9); H.line([[c - 96, c - 44], [c - 40, c - 124]], p.line, 9); H.ball(c - 68, c - 84, 12, 'pos'); H.line([[c - 20, c - 44], [c + 14, c - 124]], p.line, 9); H.line([[c + 6, c - 44], [c + 40, c - 124]], p.line, 9); H.line([[c + 62, c - 44], [c + 96, c - 124]], p.line, 18);
    ctx.restore();
  }
});
