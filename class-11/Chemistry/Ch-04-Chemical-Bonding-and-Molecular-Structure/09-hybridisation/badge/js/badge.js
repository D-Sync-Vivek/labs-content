BADGE.create({
  title: "ORBITAL MIXER", class: 11, subject: 'Chemistry', chapter: 4, topic: 9, backLines: ["Hybrid","Orbitals"],
  formula: "s + 3 p = 4 sp³", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    [[0, -1], [-.9, .5], [.9, .5]].forEach(([x, y]) => { H.line([[c, c - 74], [c + x * 60, c - 74 + y * 60]], p.line, 20); H.ball(c + x * 84, c - 74 + y * 84, 36, 'pos'); }); H.ball(c, c - 74, 24, 'neg');
    ctx.restore();
  }
});
