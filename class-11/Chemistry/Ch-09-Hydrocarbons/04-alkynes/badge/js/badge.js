BADGE.create({
  title: "TRIPLE BOND HERO", class: 11, subject: 'Chemistry', chapter: 9, topic: 4, backLines: ["Alkynes","Acid and Add"],
  formula: "HC≡CH", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    for (const d of [-17, 0, 17]) H.line([[c - 42, c - 78 + d], [c + 42, c - 78 + d]], p.line, 8); for (const s of [-1, 1]) { H.line([[c + s * 42, c - 78], [c + s * 112, c - 78]], p.line, 9); H.ball(c + s * 46, c - 78, 27, 'neg'); H.ball(c + s * 112, c - 78, 17, 'pos'); }
    ctx.restore();
  }
});
