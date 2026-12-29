/* Emblem: wind streams over a house and lifts its roof. */
BADGE.create({
  title: "STORM SHIELD", class: 8, subject: 'Physics', chapter: 6, topic: 5, backLines: ["High-Speed Winds","and Low Pressure"],
  formula: "Fast → Low", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c + 90, wind = (h, w) => { const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push([c - 250 + 440 * u, h + 40 - 66 * Math.sin(Math.PI * Math.min(1, u * 1.1))]); } H.line(pts, p.white, w); const [a, b] = pts.slice(-2); H.arrow(a[0], a[1], b[0] + 34, b[1] + 8, p.white, w); };
    wind(c - 190, 11); wind(c - 130, 14);
    ctx.fillStyle = p.neg; ctx.fillRect(c - 115, y - 110, 230, 120); ctx.fillStyle = p.enamel; ctx.fillRect(c - 28, y - 70, 56, 80);
    ctx.save(); ctx.translate(c, y - 142); ctx.rotate(-.1); ctx.fillStyle = p.pos; ctx.beginPath(); ctx.moveTo(-160, 22); ctx.lineTo(0, -58); ctx.lineTo(160, 22); ctx.closePath(); ctx.fill(); ctx.restore();
    H.arrow(c - 80, y - 20, c - 80, y - 100, p.line, 13); H.arrow(c + 80, y - 20, c + 80, y - 100, p.line, 13);
  }
});
