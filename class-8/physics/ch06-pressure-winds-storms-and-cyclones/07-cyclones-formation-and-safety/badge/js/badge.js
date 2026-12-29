/* Emblem: a cyclone seen from above, turning anticlockwise around its eye. */
BADGE.create({
  title: "CYCLONE TRACKER", class: 8, subject: 'Physics', chapter: 6, topic: 7, backLines: ["Cyclones: Formation","and Safety"],
  formula: "Sea ≥ 27 °C", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 45; for (let a = 0; a < 3; a++) for (let i = 0; i <= 46; i++) { const u = i / 46, r = 52 + 170 * u, t = a * 2.094 + 2.5 * u, w = 40 * (1 - u) + 8; ctx.fillStyle = p.white; ctx.beginPath(); ctx.arc(c + r * Math.cos(t), y + r * Math.sin(t), w, 0, 7); ctx.fill(); }
    ctx.fillStyle = p.neg; ctx.beginPath(); ctx.arc(c, y, 40, 0, 7); ctx.fill(); ctx.fillStyle = p.pos; ctx.beginPath(); ctx.arc(c, y, 17, 0, 7); ctx.fill();
  }
});
