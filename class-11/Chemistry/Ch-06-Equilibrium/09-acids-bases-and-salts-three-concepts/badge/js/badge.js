BADGE.create({
  title: "ACID PHILOSOPHER", class: 11, subject: 'Chemistry', chapter: 6, topic: 9, backLines: ["Acids, Bases","and Salts"],
  formula: "HA + B ⇌ A⁻ + BH⁺", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.ball(c - 78, c - 78, 32, 'neg'); H.ball(c + 78, c - 78, 32, 'e'); H.ball(c, c - 118, 17, 'pos'); H.line([[c - 44, c - 104], [c - 22, c - 116]], p.line, 7); H.line([[c + 22, c - 116], [c + 48, c - 102]], '#ffb03a', 8); H.line([[c + 40, c - 118], [c + 50, c - 101], [c + 30, c - 98]], '#ffb03a', 8); H.line([[c - 60, c - 24], [c + 60, c - 24]], p.line, 7);
    ctx.restore();
  }
});
