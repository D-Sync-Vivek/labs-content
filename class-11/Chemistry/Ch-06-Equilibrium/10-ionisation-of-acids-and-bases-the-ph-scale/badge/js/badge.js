BADGE.create({
  title: "PH READER", class: 11, subject: 'Chemistry', chapter: 6, topic: 10, backLines: ["The pH","Scale"],
  formula: "pH = −log[H₃O⁺]", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    ['#e0302a', '#f0902a', '#e8d03a', '#4aa84a', '#2a9a9a', '#3a62c8', '#6a2ab0'].forEach((q, i) => H.line([[c - 120 + i * 36, c - 58], [c - 92 + i * 36, c - 58]], q, 34)); H.line([[c + 24, c - 92], [c, c - 128]], p.line, 9); H.line([[c + 12, c - 128], [c + 40, c - 90]], '#ffb03a', 9); H.ball(c + 26, c - 84, 9, 'e'); H.line([[c - 122, c - 24], [c + 124, c - 24]], p.line, 6);
    ctx.restore();
  }
});
