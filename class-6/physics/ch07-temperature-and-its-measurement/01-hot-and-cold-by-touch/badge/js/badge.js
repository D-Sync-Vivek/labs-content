BADGE.create({
  title: "TOUCH DETECTIVE", class: 6, subject: 'Physics', chapter: 7, topic: 1, backLines: ["Hands Compare,","Numbers Tell"],
  formula: "same water: 25 °C", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 98, c - 74], [c - 84, c - 36], [c - 46, c - 36], [c - 32, c - 74]], p.neg, 9); H.line([[c + 32, c - 74], [c + 46, c - 36], [c + 84, c - 36], [c + 98, c - 74]], p.pos, 9); H.line([[c - 88, c - 62], [c - 42, c - 62]], p.line, 5); H.line([[c + 42, c - 62], [c + 88, c - 62]], p.line, 5); H.line([[c, c - 138], [c, c - 52]], p.line, 19); H.line([[c, c - 100], [c, c - 52]], p.pos, 8); H.ball(c, c - 42, 16, 'pos'); [-124, -110, -96].forEach(y => H.line([[c + 14, c + y], [c + 24, c + y]], p.line, 5));
    ctx.restore();
  }
});
