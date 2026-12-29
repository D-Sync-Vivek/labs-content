/* Emblem: a ray hits a mirror and leaves at the same angle from the dashed normal. */
BADGE.create({
  title: "RAY AIMER", class: 8, subject: 'Physics', chapter: 10, topic: 1, backLines: ["Laws of","Reflection"],
  formula: "Angle in = Angle out", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c + 95, arc = (a0, a1, color) => { ctx.strokeStyle = color; ctx.lineWidth = 11; ctx.beginPath(); ctx.arc(c, y, 105, a0, a1); ctx.stroke(); };
    H.line([[c - 215, y + 12], [c + 215, y + 12]], p.white, 22); H.line([[c, y - 12], [c, y - 300]], p.white, 8, [22, 18]);
    H.arrow(c - 190, y - 228, c - 12, y - 15, p.pos, 20); H.arrow(c + 12, y - 15, c + 200, y - 240, p.line, 20); arc(-Math.PI / 2 - .7, -Math.PI / 2 - .06, p.pos); arc(-Math.PI / 2 + .06, -Math.PI / 2 + .7, p.line);
  }
});
