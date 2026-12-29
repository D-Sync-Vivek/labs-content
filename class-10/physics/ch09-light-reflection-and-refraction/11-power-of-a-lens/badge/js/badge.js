BADGE.create({
  title: "DIOPTRE DOCTOR", class: 10, subject: 'Physics', chapter: 9, topic: 11, backLines: ["Power of a Lens","in Dioptre"],
  formula: "P = 1 / f", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.ring(c - 62, c - 100, 46, p.line, 11); H.ring(c + 62, c - 100, 46, p.line, 11); H.line([[c - 18, c - 108], [c, c - 118], [c + 18, c - 108]], p.line, 10); H.line([[c - 106, c - 112], [c - 130, c - 128]], p.line, 10); H.line([[c + 106, c - 112], [c + 130, c - 128]], p.line, 10); H.line([[c - 80, c - 100], [c - 44, c - 100]], '#5fc8ff', 10); H.line([[c + 44, c - 100], [c + 80, c - 100]], '#ffb02e', 10); H.line([[c + 62, c - 118], [c + 62, c - 82]], '#ffb02e', 10);
    ctx.restore();
  }
});
