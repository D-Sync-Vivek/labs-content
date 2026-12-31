BADGE.create({
  title: "CELSIUS CHAMP", class: 6, subject: 'Physics', chapter: 7, topic: 2, backLines: ["Ice 0 °C,","Boiling 100 °C"],
  formula: "0 to 100 °C", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 14, c - 122], [c - 14, c - 32]], p.line, 6); H.line([[c + 14, c - 122], [c + 14, c - 32]], p.line, 6); H.line([[c - 14, c - 122], [c - 8, c - 130], [c + 8, c - 130], [c + 14, c - 122]], p.line, 6); H.ball(c, c - 14, 21, 'pos'); H.line([[c, c - 20], [c, c - 82]], p.pos, 12); [-112, -94, -76, -58, -40].forEach((y, i) => H.line([[c + 22, c + y], [c + (i % 2 ? 36 : 48), c + y]], p.line, 6)); H.ball(c - 58, c - 38, 11, 'neg'); H.ball(c - 78, c - 24, 11, 'neg'); H.ball(c + 74, c - 104, 13);
    ctx.restore();
  }
});
