/* Emblem: a satellite on its path round the Earth. */
BADGE.create({
  title: "ORBIT PLANNER", class: 8, subject: 'Physics', chapter: 11, topic: 4, backLines: ["Artificial", "Satellites"],
  formula: "7.9 km/s", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 40; H.sphere(c, y, 92, -1); ctx.fillStyle = p.neg; ctx.beginPath(); ctx.arc(c, y, 60, 0, 7); ctx.fill(); ctx.save(); ctx.translate(c, y); ctx.rotate(-.4); ctx.strokeStyle = p.line; ctx.lineWidth = 10; ctx.setLineDash([26, 16]); ctx.beginPath(); ctx.ellipse(0, 0, 235, 118, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.translate(166, -84); ctx.rotate(.75); ctx.fillStyle = p.enamel; ctx.fillRect(-95, -45, 190, 90); ctx.fillStyle = p.white; ctx.fillRect(-90, -24, 58, 48); ctx.fillRect(32, -24, 58, 48); ctx.fillStyle = p.line; ctx.fillRect(-26, -34, 52, 68); ctx.fillRect(-36, -5, 72, 10); ctx.restore();
  }
});
