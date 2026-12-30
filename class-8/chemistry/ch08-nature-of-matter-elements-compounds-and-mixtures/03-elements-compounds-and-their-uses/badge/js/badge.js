/* Emblem: a flask with a flame inside a ring of atoms. */
BADGE.create({
  title: "ELEMENT EXPERT", class: 8, subject: 'Chemistry', chapter: 8, topic: 3, backLines: ["Elements, compounds", "and their uses"],
  formula: "Right for the Job", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 38, ball = (u, v, r, col, low) => { if (p.color) { const g = ctx.createRadialGradient(u - r * .35, v - r * .4, r * .1, u, v, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.25, col); g.addColorStop(1, low); ctx.fillStyle = g; } else ctx.fillStyle = col; ctx.beginPath(); ctx.arc(u, v, r, 0, Math.PI * 2); ctx.fill(); };
    H.line([[c - 62, y - 118], [c - 40, y - 118], [c - 40, y - 48], [c - 122, y + 100], [c - 108, y + 122], [c + 108, y + 122], [c + 122, y + 100], [c + 40, y - 48], [c + 40, y - 118], [c + 62, y - 118]], p.white, 16);
    H.line([[c - 88, y + 42], [c + 88, y + 42]], p.line, 9);
    [[-62, 88, 0], [0, 92, 1], [62, 88, 0], [-30, 2, 1], [30, 6, 0], [0, -78, 1]].forEach(q => ball(c + q[0], y + q[1], 24, q[2] ? p.pos : p.line, q[2] ? '#6e0a1e' : '#a37406'));
  }
});
