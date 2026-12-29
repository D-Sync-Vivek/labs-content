/* Emblem: a compass needle turned aside by the current in a wire. */
BADGE.create({
  title: "NEEDLE MOVER", class: 8, subject: 'Physics', chapter: 4, topic: 1, backLines: ["Magnetic Effect of","Electric Current"],
  formula: "Current → Magnet", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 50, ring = []; for (let i = 0; i <= 60; i++) ring.push([c + 150 * Math.cos(i / 60 * 6.2832), y + 150 * Math.sin(i / 60 * 6.2832)]);
    H.line(ring, p.white, 12); H.arrow(c, y + 215, c, y - 225, p.line, 20);
    const a = -.75, ux = Math.sin(a), uy = -Math.cos(a), half = (k, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(c + k * ux * 128, y + k * uy * 128); ctx.lineTo(c - uy * 32, y + ux * 32); ctx.lineTo(c + uy * 32, y - ux * 32); ctx.closePath(); ctx.fill(); };
    half(1, p.pos); half(-1, p.white); H.sphere(c, y, 17, 0);
  }
});
