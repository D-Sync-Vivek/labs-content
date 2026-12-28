BADGE.create({
  title: "PERCENT PRO", class: 11, subject: 'Chemistry', chapter: 8, topic: 10, backLines: ["Quantitative","Analysis"],
  formula: "% C, % H", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 96, c - 104], [c + 96, c - 104]], p.line, 9); H.line([[c, c - 128], [c, c - 28]], p.line, 9); H.line([[c - 44, c - 22], [c + 44, c - 22]], p.line, 10); for (const s of [-1, 1]) { H.line([[c + s * 86, c - 104], [c + s * 116, c - 62], [c + s * 56, c - 62], [c + s * 86, c - 104]], p.line, 6); H.ball(c + s * 86, c - 76, 12, s > 0 ? 'pos' : 'neg'); }
    ctx.restore();
  }
});
