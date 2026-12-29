BADGE.create({
  title: "VISION FIXER", class: 10, subject: 'Physics', chapter: 10, topic: 2, backLines: ["Defects of Vision","and Glasses"],
  formula: "P = −1 / far point", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.ring(c + 58, c - 104, 58, p.line, 12); H.line([[c - 82, c - 158], [c - 30, c - 158], [c - 42, c - 130], [c - 46, c - 104], [c - 42, c - 78], [c - 30, c - 50], [c - 82, c - 50], [c - 70, c - 78], [c - 66, c - 104], [c - 70, c - 130], [c - 82, c - 158]], '#5fc8ff', 9); for (const q of [-1, 1]) H.line([[c - 128, c - 104 + q * 20], [c - 56, c - 104 + q * 20], [c + 8, c - 104 + q * 32], [c + 110, c - 104]], '#ffb02e', 8);
    ctx.restore();
  }
});
