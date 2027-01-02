/* Emblem: a metal ion in a bracket with its ligands. */
BADGE.create({
  title: "WORD MASTER", class: 12, subject: 'Chemistry', chapter: 5, topic: 2, backLines: ["Key Terms of", "Complexes"],
  formula: "[Co(en)₃]³⁺", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 20, S = []; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; S.push([c + 98 * Math.cos(a), y + 98 * Math.sin(a)]); }
    for (const d of [-1, 1]) H.line([[c + d * 128, y - 148], [c + d * 160, y - 148], [c + d * 160, y + 136], [c + d * 128, y + 136]], p.line, 12);
    for (const q of S) H.line([[c, y], q], p.neg, 9); for (const q of S) H.sphere(q[0], q[1], 24, -1); H.sphere(c, y, 40, 1);
  }
});
