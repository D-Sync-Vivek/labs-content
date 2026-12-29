/* Emblem: a sundial with its shadow, the Sun and the Moon. */
BADGE.create({
  title: "CALENDAR KEEPER", class: 8, subject: 'Physics', chapter: 11, topic: 2, backLines: ["Origins of", "Calendars"],
  formula: "365 − 354 = 11", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c + 45; ctx.strokeStyle = p.white; ctx.lineWidth = 12; ctx.beginPath(); ctx.ellipse(c, y, 215, 72, 0, 0, 7); ctx.stroke(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; H.line([[c + 180 * Math.cos(a), y + 60 * Math.sin(a)], [c + 212 * Math.cos(a), y + 71 * Math.sin(a)]], p.white, 7); }
    H.line([[c, y], [c + 135, y + 26]], p.neg, 16); ctx.fillStyle = p.line; ctx.beginPath(); ctx.moveTo(c - 14, y + 4); ctx.lineTo(c + 14, y + 4); ctx.lineTo(c + 5, y - 170); ctx.lineTo(c - 5, y - 170); ctx.closePath(); ctx.fill();
    const sx = c - 150, sy = c - 165; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; H.line([[sx + 58 * Math.cos(a), sy + 58 * Math.sin(a)], [sx + 80 * Math.cos(a), sy + 80 * Math.sin(a)]], p.line, 9); } H.sphere(sx, sy, 44, 0);
    ctx.fillStyle = p.white; ctx.beginPath(); ctx.arc(c + 150, sy, 52, -Math.PI / 2, Math.PI / 2); ctx.ellipse(c + 150, sy, 26, 52, 0, Math.PI / 2, -Math.PI / 2, true); ctx.fill();
  }
});
