BADGE.create({
  title: "VOLUME MIXER", class: 10, subject: 'Maths', chapter: 12, topic: 2, backLines: ["Add or","take away"],
  formula: "V = πr²h + ⅓πr²H", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 44, c - 120], [c, c - 172], [c + 44, c - 120]], p.line, 11); H.line([[c - 44, c - 120], [c - 44, c - 34], [c + 44, c - 34], [c + 44, c - 120], [c - 44, c - 120]], p.line, 11); H.line([[c - 86, c - 72], [c - 58, c - 72]], '#5fc8ff', 9); H.line([[c + 58, c - 72], [c + 86, c - 72]], '#5fc8ff', 9); H.ball(c - 20, c - 56, 12, 'neg'); H.ball(c + 20, c - 56, 12, 'neg'); H.ball(c, c - 88, 12, 'pos');
    ctx.restore();
  }
});
