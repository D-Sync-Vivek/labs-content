/* Emblem: two plates storing charge between two wires. */
BADGE.create({
  title: "CHARGE BUCKET", class: 12, subject: 'Physics', chapter: 2, topic: 7, backLines: ["Capacitors and","Capacitance"],
  formula: "C = Q/V", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 45; H.line([[c - 215, y], [c - 48, y]], p.line, 14); H.line([[c + 48, y], [c + 215, y]], p.line, 14); H.line([[c - 42, y - 140], [c - 42, y + 140]], p.pos, 26); H.line([[c + 42, y - 140], [c + 42, y + 140]], p.neg, 26);
    for (const d of [-100, -34, 34, 100]) { H.sphere(c - 92, y + d - (Math.abs(d) < 40 ? Math.sign(d) * -14 : 0), 21, 1); H.sphere(c + 92, y + d - (Math.abs(d) < 40 ? Math.sign(d) * -14 : 0), 21, -1); }
  }
});
