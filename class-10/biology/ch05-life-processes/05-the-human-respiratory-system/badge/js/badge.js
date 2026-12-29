BADGE.create({
  title: "BREATHING EXPERT", class: 10, subject: 'Biology', chapter: 5, topic: 5, backLines: ["Air in,","Air out"],
  formula: "O₂ in, CO₂ out", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c, c - 168], [c, c - 112]], p.line, 14); H.line([[c, c - 112], [c - 36, c - 84]], p.line, 11); H.line([[c, c - 112], [c + 36, c - 84]], p.line, 11); [[-36, -80, 20], [-56, -52, 20], [-34, -46, 20], [-50, -24, 18]].forEach(q => { H.ball(c + q[0], c + q[1], q[2], 'pos'); H.ball(c - q[0], c + q[1], q[2], 'neg'); });
    ctx.restore();
  }
});
