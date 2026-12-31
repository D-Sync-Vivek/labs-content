BADGE.create({
  title: "CURVE TRACKER", class: 6, subject: 'Physics', chapter: 5, topic: 5, backLines: ["Follow","Every Bend"],
  formula: "thread, then scale", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const y0 = c - 58; const Q = []; for (let i = 0; i <= 60; i++) Q.push([c - 118 + i * 236 / 60, y0 - 40 - 46 * Math.sin(i / 60 * 3 * Math.PI)]); H.line(Q, p.line, 13); H.ball(c - 118, y0 - 40, 15, 'neg'); H.ball(c + 118, y0 - 40, 15, 'pos'); H.line([[c - 118, y0 + 50], [c + 118, y0 + 50]], p.line, 9); [-118, -59, 0, 59, 118].forEach(x => H.line([[c + x, y0 + 50], [c + x, y0 + 84]], p.line, 8)); [-88, -29, 29, 88].forEach(x => H.line([[c + x, y0 + 50], [c + x, y0 + 68]], p.line, 6));
    ctx.restore();
  }
});
