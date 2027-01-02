/* Emblem: ions that shrink along a curve, with the nucleus inside the largest one. */
BADGE.create({
  title: "LANTHANOID HUNTER", class: 12, subject: 'Chemistry', chapter: 4, topic: 5, backLines: ["Lanthanoids and the", "Lanthanoid Contraction"],
  formula: "4f shields badly", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C; let x = c - 190; for (let i = 0; i < 7; i++) { const r = 46 - i * 4.6, a = i / 6; H.sphere(x, c - 70 + 120 * a, r, i % 2 ? 1 : -1); x += r * 1.48 + 5; }
    H.line([[c - 210, c + 30], [c - 90, c + 100], [c + 40, c + 145], [c + 190, c + 165]], p.line, 9);
  }
});
