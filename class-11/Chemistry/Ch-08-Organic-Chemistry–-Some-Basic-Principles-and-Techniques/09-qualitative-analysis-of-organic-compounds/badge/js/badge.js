BADGE.create({
  title: "ELEMENT DETECTIVE", class: 11, subject: 'Chemistry', chapter: 8, topic: 9, backLines: ["Qualitative","Analysis"],
  formula: "N  S  X", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    for (const [x, k] of [[-72, 'neg'], [0, 'pos'], [72, 'e']]) { H.line([[c + x - 22, c - 138], [c + x - 22, c - 44], [c + x - 14, c - 26], [c + x, c - 18], [c + x + 14, c - 26], [c + x + 22, c - 44], [c + x + 22, c - 138]], p.line, 7); H.ball(c + x, c - 46, 14, k); H.ball(c + x, c - 78, 9, k); }
    ctx.restore();
  }
});
