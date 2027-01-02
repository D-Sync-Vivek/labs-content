/* Emblem: two coils on one core, joined only by the field. */
BADGE.create({
  title: "COIL ENGINEER", class: 12, subject: 'Physics', chapter: 6, topic: 6, backLines: ["Mutual and", "Self-Inductance"],
  formula: "ε = -L dI/dt", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 40, el = (x, a, b) => { const L = []; for (let i = 0; i <= 36; i++) { const t = i / 36 * 2 * Math.PI; L.push([x + a * Math.cos(t), y + b * Math.sin(t)]); } return L; };
    H.line([[c - 215, y], [c + 190, y]], p.neg, 12); H.arrow(c + 150, y, c + 222, y, p.neg, 12); for (const d of [-150, -112, -74]) H.line(el(c + d, 24, 92), p.line, 11); for (const d of [58, 96, 134]) H.line(el(c + d, 24, 92), p.pos, 11);
  }
});
