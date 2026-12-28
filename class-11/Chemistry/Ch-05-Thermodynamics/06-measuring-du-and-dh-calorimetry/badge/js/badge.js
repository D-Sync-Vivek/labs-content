BADGE.create({
  title: "HEAT DETECTIVE", class: 11, subject: 'Chemistry', chapter: 5, topic: 6, backLines: ["Calorimetry","ΔU and ΔH"],
  formula: "q = C × ΔT", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 84, c - 128], [c - 84, c - 16], [c + 84, c - 16], [c + 84, c - 128]], p.line, 14); H.line([[c - 38, c - 36], [c - 38, c - 98], [c + 38, c - 98], [c + 38, c - 36], [c - 38, c - 36]], p.line, 9); H.ball(c, c - 64, 20, 'pos'); H.line([[c + 62, c - 36], [c + 62, c - 146]], '#ff5a6a', 9); H.ball(c + 62, c - 34, 11, 'pos');
    ctx.restore();
  }
});
