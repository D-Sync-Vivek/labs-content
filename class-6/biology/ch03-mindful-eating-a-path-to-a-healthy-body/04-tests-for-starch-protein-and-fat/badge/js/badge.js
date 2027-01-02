BADGE.create({
  title: "FOOD DETECTIVE", class: 6, subject: 'Biology', chapter: 3, topic: 4, backLines: ["Guess, Test,","Look Closely"],
  formula: "blue-black = starch", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 78, c - 120], [c - 78, c - 20], [c - 62, c + 2], [c - 46, c - 20], [c - 46, c - 120]], p.line, 8); H.line([[c - 90, c - 120], [c - 34, c - 120]], p.line, 8); H.ball(c - 62, c - 28, 11, 'neg'); H.ball(c - 62, c - 58, 11, 'neg'); H.line([[c + 48, c - 146], [c + 48, c - 106]], p.line, 16); H.line([[c + 48, c - 106], [c + 48, c - 78]], p.line, 7); H.ball(c + 48, c - 56, 12, 'pos'); H.line([[c + 4, c - 12], [c + 92, c - 12]], p.line, 9); H.ring(c + 48, c - 28, 9, p.line, 5);
    ctx.restore();
  }
});
