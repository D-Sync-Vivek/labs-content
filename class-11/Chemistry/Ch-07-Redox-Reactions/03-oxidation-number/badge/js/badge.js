BADGE.create({
  title: "NUMBER HUNTER", class: 11, subject: 'Chemistry', chapter: 7, topic: 3, backLines: ["Oxidation","Number"],
  formula: "K⁺¹ Mn⁺⁷ O₄⁻²", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c, c - 20], [c, c - 128]], p.line, 11); H.line([[c - 104, c - 122], [c + 104, c - 122]], p.line, 10); H.line([[c - 132, c - 62], [c - 104, c - 120], [c - 76, c - 62], [c - 132, c - 62]], p.line, 7); H.line([[c + 76, c - 62], [c + 104, c - 120], [c + 132, c - 62], [c + 76, c - 62]], p.line, 7); H.ball(c - 104, c - 78, 14, 'neg'); H.ball(c + 104, c - 78, 14, 'pos'); H.line([[c - 36, c - 20], [c + 36, c - 20]], p.line, 10);
    ctx.restore();
  }
});
