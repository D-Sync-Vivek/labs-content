BADGE.create({
  title: "TYPE EXPERT", class: 11, subject: 'Chemistry', chapter: 7, topic: 4, backLines: ["Types of","Redox Reactions"],
  formula: "Cl₂ + 2 Br⁻ → Br₂", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c, c - 148], [c, c - 18]], p.line, 7); H.line([[c - 122, c - 83], [c + 122, c - 83]], p.line, 7); H.ball(c - 78, c - 116, 15, 'pos'); H.ball(c - 52, c - 116, 15, 'neg'); H.ball(c + 34, c - 116, 15, 'pos'); H.ball(c + 92, c - 116, 15, 'neg'); H.ball(c - 88, c - 48, 15, 'e'); H.ball(c - 50, c - 48, 15, 'neg'); H.ball(c + 62, c - 60, 13, 'pos'); H.ball(c + 62, c - 32, 13, 'neg');
    ctx.restore();
  }
});
