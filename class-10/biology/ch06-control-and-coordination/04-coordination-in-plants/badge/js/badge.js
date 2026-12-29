BADGE.create({
  title: "SHY LEAF WHISPERER", class: 10, subject: 'Biology', chapter: 6, topic: 4, backLines: ["Plants","Answer Too"],
  formula: "signal → movement", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 6, c - 22], [c - 10, c - 60], [c + 2, c - 92], [c + 30, c - 116]], '#4c9a34', 12); H.line([[c - 9, c - 58], [c - 46, c - 78]], '#4c9a34', 8); H.line([[c + 2, c - 90], [c - 24, c - 122]], '#4c9a34', 8); H.ball(c - 52, c - 82, 12, 'neg'); H.ball(c - 29, c - 128, 11, 'neg'); H.ball(c + 34, c - 120, 13, 'neg'); H.ball(c + 58, c - 146, 15); H.line([[c - 34, c - 18], [c + 24, c - 18]], '#b5653a', 14);
    ctx.restore();
  }
});
