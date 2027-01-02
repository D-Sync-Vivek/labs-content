BADGE.create({
  title: "SEED WAKER", class: 6, subject: 'Biology', chapter: 10, topic: 4, backLines: ["Water, Air","and Warmth"],
  formula: "root down, shoot up", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const g = p.color ? '#62d08c' : p.line, o = p.color ? '#d8943a' : p.line, w = p.color ? '#f4ead0' : p.line; H.line([[c - 84, c - 34], [c - 24, c - 34]], o, 8); H.line([[c + 24, c - 34], [c + 84, c - 34]], o, 8); H.line([[c, c - 30], [c, c - 84]], g, 9); ctx.fillStyle = g; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(c, c - 80); ctx.quadraticCurveTo(c + k * 6, c - 116, c + k * 48, c - 112); ctx.quadraticCurveTo(c + k * 44, c - 78, c, c - 80); ctx.fill(); } H.line([[c, c - 14], [c + 3, c + 8], [c - 3, c + 26]], w, 8); H.line([[c + 1, c + 2], [c + 22, c + 14]], w, 5); H.line([[c + 1, c - 2], [c - 21, c + 10]], w, 5); ctx.fillStyle = o; ctx.beginPath(); ctx.ellipse(c, c - 22, 23, 14, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
});
