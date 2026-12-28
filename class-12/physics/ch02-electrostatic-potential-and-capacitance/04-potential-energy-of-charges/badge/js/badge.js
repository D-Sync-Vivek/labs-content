/* Emblem: two charges held apart by a squeezed spring. */
BADGE.create({
  title: "ENERGY BANKER", class: 12, subject: 'Physics', chapter: 2, topic: 4, backLines: ["Potential Energy","of Charges"],
  formula: "U = kq₁q₂/r", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 40, q = []; for (let i = 0; i <= 8; i++) q.push([c - 78 + i * 19.5, y + (i === 0 || i === 8 ? 0 : i % 2 ? -44 : 44)]); H.line(q, p.line, 12);
    H.sphere(c - 128, y, 56, 1); H.sphere(c + 128, y, 56, 1); H.arrow(c - 100, y - 105, c - 205, y - 105, p.white, 12); H.arrow(c + 100, y - 105, c + 205, y - 105, p.white, 12);
  }
});
