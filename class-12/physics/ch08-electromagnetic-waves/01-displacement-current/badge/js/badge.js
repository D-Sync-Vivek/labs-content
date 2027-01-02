/* Emblem: two plates, field arrows in the gap and a magnetic ring. */
BADGE.create({
  title: "GAP JUMPER", class: 12, subject: 'Physics', chapter: 8, topic: 1, backLines: ["Displacement", "Current"],
  formula: "i = ε₀ · dΦ/dt", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 14; H.line([[c - 185, y], [c - 78, y]], p.line, 12); H.line([[c + 78, y], [c + 185, y]], p.line, 12); H.line([[c - 78, y - 110], [c - 78, y + 110]], p.pos, 18); H.line([[c + 78, y - 110], [c + 78, y + 110]], p.neg, 18);
    for (const d of [-70, 0, 70]) { H.line([[c - 52, y + d], [c + 48, y + d]], p.line, 10); H.line([[c + 24, y + d - 17], [c + 50, y + d], [c + 24, y + d + 17]], p.line, 10); }
  }
});
