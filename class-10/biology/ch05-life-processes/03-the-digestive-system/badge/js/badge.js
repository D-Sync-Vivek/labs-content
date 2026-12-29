BADGE.create({
  title: "DIGESTION DOCTOR", class: 10, subject: 'Biology', chapter: 5, topic: 3, backLines: ["From Food","to Blood"],
  formula: "starch → glucose", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 10, c - 168], [c - 10, c - 128], [c + 26, c - 118], [c + 40, c - 92], [c + 22, c - 70], [c - 20, c - 66]], p.line, 20); H.line([[c - 20, c - 66], [c - 44, c - 54], [c + 40, c - 42], [c - 40, c - 26], [c + 40, c - 10]], p.line, 12); H.ball(c - 10, c - 150, 11, 'pos'); H.ball(c + 24, c - 96, 12, 'neg'); H.ball(c, c - 48, 10, 'pos');
    ctx.restore();
  }
});
