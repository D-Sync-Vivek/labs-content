/* Emblem: a cell with a heartbeat line, as on a doctor's screen. */
BADGE.create({
  title: "CELL DOCTOR", class: 12, subject: 'Physics', chapter: 3, topic: 6, backLines: ["Cells, emf and","Internal Resistance"],
  formula: "V = ε − Ir", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 45, W = p.line; H.line([[c - 200, y - 95], [c + 165, y - 95], [c + 165, y + 95], [c - 200, y + 95], [c - 200, y - 95]], W, 18); H.line([[c + 200, y - 28], [c + 200, y + 28]], W, 34);
    H.line([[c - 120, y], [c - 72, y], [c - 42, y - 62], [c + 2, y + 66], [c + 40, y - 34], [c + 58, y], [c + 84, y]], p.white, 17); H.sphere(c - 156, y, 26, -1); H.sphere(c + 122, y, 26, 1);
  }
});
