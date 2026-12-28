BADGE.create({
  title: "ELECTRON TRADER", class: 11, subject: 'Chemistry', chapter: 7, topic: 2, backLines: ["Electron","Transfer"],
  formula: "Zn + Cu²⁺ → Zn²⁺ + Cu", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.ball(c - 82, c - 72, 34, 'pos'); H.ball(c + 82, c - 72, 34, 'neg'); H.line([[c - 60, c - 116], [c - 30, c - 138], [c + 10, c - 142], [c + 46, c - 126]], '#ffb03a', 9); H.line([[c + 30, c - 142], [c + 50, c - 123], [c + 24, c - 114]], '#ffb03a', 9); H.ball(c - 14, c - 142, 10, 'e'); H.line([[c - 40, c - 30], [c + 40, c - 30]], p.line, 8);
    ctx.restore();
  }
});
