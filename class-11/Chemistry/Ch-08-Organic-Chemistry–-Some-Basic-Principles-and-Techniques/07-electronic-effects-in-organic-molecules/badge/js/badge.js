BADGE.create({
  title: "EFFECT EXPERT", class: 11, subject: 'Chemistry', chapter: 8, topic: 7, backLines: ["Electronic","Effects"],
  formula: "I  R  E  H", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const X = []; for (let i = 0; i <= 6; i++) X.push([c + 58 * Math.sin(i * Math.PI / 3), c - 68 - 58 * Math.cos(i * Math.PI / 3)]); H.line(X, p.line, 9); H.ring(c, c - 68, 32, p.line, 7); H.ball(c, c - 126, 17, 'e'); H.ball(c - 50, c - 97, 13, 'neg'); H.ball(c + 50, c - 97, 13, 'neg'); H.ball(c, c - 10, 13, 'neg'); H.line([[c - 128, c - 68], [c - 84, c - 68]], '#ffd35a', 8); H.line([[c - 128, c - 68], [c - 112, c - 80]], '#ffd35a', 8); H.line([[c - 128, c - 68], [c - 112, c - 56]], '#ffd35a', 8);
    ctx.restore();
  }
});
