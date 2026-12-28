/* Emblem: a flash of energy between two charged plates. */
BADGE.create({
  title: "FLASH MASTER", class: 12, subject: 'Physics', chapter: 2, topic: 10, backLines: ["Energy Stored in","a Capacitor"],
  formula: "U = ½CV²", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 45; H.line([[c - 170, y - 145], [c - 170, y + 145]], p.pos, 28); H.line([[c + 170, y - 145], [c + 170, y + 145]], p.neg, 28); for (const d of [-90, 0, 90]) { H.sphere(c - 170, y + d, 24, 1); H.sphere(c + 170, y + d, 24, -1); }
    H.line([[c + 45, y - 150], [c - 60, y + 18], [c + 60, y - 18], [c - 45, y + 150]], p.white, 34);
  }
});
