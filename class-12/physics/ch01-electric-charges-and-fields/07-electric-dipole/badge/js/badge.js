/* Emblem: a plus and a minus charge on a rod, tilted in an even field. */
BADGE.create({
  title: "DIPOLE PRO", class: 12, subject: 'Physics', chapter: 1, topic: 7, backLines: ["Electric","Dipole"],
  formula: "τ = pE sin θ", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 45;
    for (const d of [-130, 0, 130]) H.arrow(c - 215, y + d, c + 215, y + d, p.neg, 7);
    H.line([[c - 95, y + 75], [c + 95, y - 75]], p.line, 16); H.sphere(c - 95, y + 75, 46, -1); H.sphere(c + 95, y - 75, 46, 1);
  }
});
