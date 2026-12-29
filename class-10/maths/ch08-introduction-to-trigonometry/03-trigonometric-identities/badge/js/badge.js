BADGE.create({
  title: "IDENTITY DETECTIVE", class: 10, subject: 'Maths', chapter: 8, topic: 3, backLines: ["Trigonometric","identities"],
  formula: "sin²A + cos²A = 1", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 34, c - 86], [c + 30, c - 86], [c + 30, c - 134], [c - 34, c - 86]], p.line, 10); H.line([[c - 34, c - 86], [c - 34, c - 22], [c + 30, c - 22], [c + 30, c - 86]], '#8fc8ff', 9); H.line([[c + 30, c - 86], [c + 78, c - 86], [c + 78, c - 134], [c + 30, c - 134]], '#ff9aa8', 9); H.line([[c - 34, c - 86], [c - 82, c - 150], [c - 18, c - 198], [c + 30, c - 134]], '#ffd35a', 9); H.ball(c - 34, c - 86, 10, 'pos'); H.ball(c + 30, c - 86, 10, 'neg'); H.ball(c + 30, c - 134, 10, 'pos');
    ctx.restore();
  }
});
