BADGE.create({
  title: "ADAPTATION EXPERT", class: 6, subject: 'Biology', chapter: 2, topic: 7, backLines: ["The Body Fits","the Place"],
  formula: "hump = fat, not water", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const co = p.color ? '#c98a3c' : p.line, el = (x, y, a, b, t) => { ctx.fillStyle = co; ctx.beginPath(); ctx.ellipse(x, y, a, b, t || 0, 0, Math.PI * 2); ctx.fill(); }; [-40, -26, 16, 30].forEach(x => H.line([[c + x, c - 34], [c + x, c + 14]], co, 9)); [-40, -26, 16, 30].forEach(x => el(c + x + 3, c + 16, 9, 5)); el(c - 5, c - 44, 48, 20); el(c - 26, c - 68, 15, 24); el(c + 12, c - 68, 15, 24); H.line([[c + 36, c - 44], [c + 56, c - 46], [c + 64, c - 74], [c + 64, c - 88]], co, 13); el(c + 76, c - 92, 18, 9, .15); H.line([[c - 52, c - 48], [c - 60, c - 24]], co, 5);
    ctx.restore();
  }
});
