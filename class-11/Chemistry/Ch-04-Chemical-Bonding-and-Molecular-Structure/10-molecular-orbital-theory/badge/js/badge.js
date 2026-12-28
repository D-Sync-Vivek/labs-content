BADGE.create({
  title: "ORBITAL ARCHITECT", class: 11, subject: 'Chemistry', chapter: 4, topic: 10, backLines: ["Molecular","Orbitals"],
  formula: "½ (Nb − Na)", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 112, c - 70], [c - 66, c - 70]], p.line, 11); H.line([[c + 66, c - 70], [c + 112, c - 70]], p.line, 11); H.line([[c - 30, c - 124], [c + 30, c - 124]], p.line, 11); H.line([[c - 30, c - 16], [c + 30, c - 16]], p.line, 11); H.line([[c - 64, c - 70], [c - 32, c - 122]], p.line, 5); H.line([[c + 64, c - 70], [c + 32, c - 122]], p.line, 5); H.line([[c - 64, c - 70], [c - 32, c - 18]], p.line, 5); H.line([[c + 64, c - 70], [c + 32, c - 18]], p.line, 5); H.ball(c - 14, c - 36, 15, 'neg'); H.ball(c + 14, c - 36, 15, 'neg');
    ctx.restore();
  }
});
