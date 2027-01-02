BADGE.create({
  title: "LIFE SPOTTER", class: 6, subject: 'Biology', chapter: 10, topic: 1, backLines: ["One Sign","Is Not Enough"],
  formula: "look for all signs", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const g = p.color ? '#62d08c' : p.line, o = p.color ? '#d8943a' : p.line; H.ring(c - 8, c - 50, 56, p.line, 10); H.line([[c + 32, c - 10], [c + 66, c + 24]], o, 15); H.line([[c - 8, c - 18], [c - 8, c - 62]], g, 8); ctx.fillStyle = g; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(c - 8, c - 56); ctx.quadraticCurveTo(c - 8 + k * 4, c - 84, c - 8 + k * 36, c - 82); ctx.quadraticCurveTo(c - 8 + k * 34, c - 56, c - 8, c - 56); ctx.fill(); } ctx.fillStyle = o; ctx.beginPath(); ctx.ellipse(c - 8, c - 16, 17, 10, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
});
