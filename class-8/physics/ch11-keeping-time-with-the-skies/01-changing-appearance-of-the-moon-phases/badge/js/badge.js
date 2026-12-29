/* Emblem: a crescent Moon between the Sun's rays and stars. */
BADGE.create({
  title: "MOON WATCHER", class: 8, subject: 'Physics', chapter: 11, topic: 1, backLines: ["Phases of", "the Moon"],
  formula: "29½ days", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 55, r = 150; ctx.fillStyle = p.white; ctx.globalAlpha = p.color ? .16 : 1; ctx.beginPath(); ctx.arc(c, y, r, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = p.line; ctx.beginPath(); ctx.arc(c, y, r, -Math.PI / 2, Math.PI / 2); ctx.ellipse(c, y, r * .55, r, 0, Math.PI / 2, -Math.PI / 2, true); ctx.closePath(); ctx.fill();
    for (const [dx, dy, s] of [[-225, -70, 26], [-190, 95, 17], [225, 60, 22], [205, -135, 16]]) { ctx.fillStyle = p.white; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, q = i % 2 ? s * .35 : s; ctx.lineTo(c + dx + q * Math.cos(a), y + dy + q * Math.sin(a)); } ctx.fill(); }
  }
});
