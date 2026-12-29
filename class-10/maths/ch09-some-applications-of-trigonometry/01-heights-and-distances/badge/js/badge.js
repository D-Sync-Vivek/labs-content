BADGE.create({
  title: "TOWER TAMER", class: 10, subject: 'Maths', chapter: 9, topic: 1, backLines: ["Heights and","distances"],
  formula: "h = d × tan θ", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 84, c - 26], [c + 74, c - 26]], p.line, 9); H.line([[c + 50, c - 26], [c + 50, c - 138]], p.line, 20); H.line([[c + 36, c - 106], [c + 64, c - 106]], p.line, 9); H.line([[c + 40, c - 72], [c + 60, c - 72]], p.line, 9); H.line([[c - 74, c - 30], [c + 46, c - 142]], '#8a99a8', 6); H.line([[c - 38, c - 28], [c - 42, c - 46], [c - 52, c - 52]], p.line, 5); H.ball(c - 74, c - 30, 11, 'pos'); H.ball(c + 50, c - 146, 11, 'neg');
    ctx.restore();
  }
});
