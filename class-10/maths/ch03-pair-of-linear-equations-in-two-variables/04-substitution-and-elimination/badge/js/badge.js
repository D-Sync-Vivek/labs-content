BADGE.create({
  title: "ELIMINATION EXPERT", class: 10, subject: 'Maths', chapter: 3, topic: 4, backLines: ["Two letters,","then only one"],
  formula: "2x − 2x = 0", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const R = (x, y, k) => H.line([[x, y], [x + 46, y], [x + 46, y + 46], [x, y + 46], [x, y], [x + 46, y]], k, 9); R(c - 92, c - 142, '#5fc8ff'); R(c - 23, c - 142, '#5fc8ff'); R(c - 92, c - 72, '#ff7a88'); R(c - 23, c - 72, '#ff7a88'); H.line([[c - 102, c - 34], [c + 34, c - 134]], p.line, 8); H.ball(c + 76, c - 84, 24, 'pos');
    ctx.restore();
  }
});
