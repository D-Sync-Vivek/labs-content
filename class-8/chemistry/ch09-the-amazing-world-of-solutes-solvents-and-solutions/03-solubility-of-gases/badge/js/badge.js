/* Emblem: a fish in water between rising bubbles. */
BADGE.create({
  title: "BUBBLE EXPERT", class: 8, subject: 'Chemistry', chapter: 9, topic: 3, backLines: ["Solubility", "of Gases"],
  formula: "Cold Water, More Gas", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, wave = (y, col, lw) => H.line(Array.from({ length: 41 }, (_, i) => [c - 190 + 380 * i / 40, y + 13 * Math.sin(i / 40 * Math.PI * 5)]), col, lw);
    wave(c - 120, p.line, 14);
    ctx.fillStyle = p.color ? p.pos : p.white; ctx.beginPath(); ctx.ellipse(c - 15, c + 40, 118, 58, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.moveTo(c + 80, c + 40); ctx.lineTo(c + 175, c - 20); ctx.lineTo(c + 150, c + 40); ctx.lineTo(c + 175, c + 100); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(c - 50, c - 8); ctx.lineTo(c + 10, c - 52); ctx.lineTo(c + 45, c - 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = p.color ? p.white : p.line; ctx.beginPath(); ctx.arc(c - 80, c + 26, 13, 0, Math.PI * 2); ctx.fill(); H.line([[c - 44, c + 8], [c - 32, c + 40], [c - 44, c + 72]], p.line, 8);
    [[-165, 10, 13], [-150, -45, 18], [-175, -85, 10], [95, -70, 15], [140, -100, 10], [60, -95, 9]].forEach(([x, y, r]) => H.line(Array.from({ length: 25 }, (_, i) => [c + x + r * Math.cos(i / 24 * 6.283), c + y + r * Math.sin(i / 24 * 6.283)]), p.white, 6));
  }
});
