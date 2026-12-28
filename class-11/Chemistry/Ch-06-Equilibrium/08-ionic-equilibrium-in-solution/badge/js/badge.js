BADGE.create({
  title: "ION DETECTIVE", class: 11, subject: 'Chemistry', chapter: 6, topic: 8, backLines: ["Ionic","Equilibrium"],
  formula: "HA ⇌ H⁺ + A⁻", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.ring(c, c - 100, 42, '#ffb03a', 11); H.line([[c - 16, c - 58], [c - 16, c - 40], [c + 16, c - 40], [c + 16, c - 58]], p.line, 9); H.line([[c - 16, c - 98], [c, c - 116], [c + 16, c - 98]], '#ffb03a', 7); H.ball(c - 92, c - 46, 21, 'pos'); H.ball(c + 92, c - 46, 21, 'neg'); H.line([[c - 68, c - 34], [c - 20, c - 34]], p.line, 7); H.line([[c + 20, c - 34], [c + 68, c - 34]], p.line, 7);
    ctx.restore();
  }
});
