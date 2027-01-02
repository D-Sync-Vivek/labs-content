/* Emblem: a turning arrow in a circle and the wave that it draws. */
BADGE.create({
  title: "ARROW MASTER", class: 12, subject: 'Physics', chapter: 7, topic: 2, backLines: ["AC and", "Phasors"],
  formula: "v = V sin ωt", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 40, x = c - 110, R = 92, L = [], a = .85; for (let i = 0; i <= 48; i++) L.push([x + R * Math.cos(i / 48 * 2 * Math.PI), y + R * Math.sin(i / 48 * 2 * Math.PI)]); H.line(L, p.line, 9);
    const w = []; for (let i = 0; i <= 60; i++) w.push([c + 18 + i / 60 * 200, y - R * Math.sin(a - i / 60 * 2 * Math.PI)]); H.line(w, p.neg, 13); const t = [x + R * Math.cos(a), y - R * Math.sin(a)]; H.line([t, [c + 18, t[1]]], p.line, 5); H.arrow(x, y, t[0], t[1], p.pos, 14);
  }
});
