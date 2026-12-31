BADGE.create({
  title: "MATKA MASTER", class: 6, subject: 'Chemistry', chapter: 8, topic: 5, backLines: ["Water Leaves,","Coolness Stays"],
  formula: "evaporation cools", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 26, c - 112], [c - 26, c - 102], [c - 58, c - 84], [c - 72, c - 58], [c - 58, c - 32], [c - 30, c - 18], [c + 30, c - 18], [c + 58, c - 32], [c + 72, c - 58], [c + 58, c - 84], [c + 26, c - 102], [c + 26, c - 112]].map(q => [q[0], q[1] - 14]), p.line, 10); H.line([[c - 38, c - 127], [c + 38, c - 127]], p.line, 10); [[-34, -76], [0, -70], [34, -76], [-18, -52], [18, -52]].forEach(q => H.ball(c + q[0], c + q[1], 9, 'neg')); [-104, 104].forEach(x => H.line([[c + x, c - 44], [c + x + 7, c - 58], [c + x - 7, c - 74], [c + x + 7, c - 90], [c + x, c - 104]], p.neg, 7));
    ctx.restore();
  }
});
