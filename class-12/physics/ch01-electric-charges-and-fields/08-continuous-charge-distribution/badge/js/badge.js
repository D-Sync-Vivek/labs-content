/* Emblem: a ring of charged pieces whose fields add up along the axis. */
BADGE.create({
  title: "PIECE BY PIECE", class: 12, subject: 'Physics', chapter: 1, topic: 8, backLines: ["Continuous Charge","Distribution"],
  formula: "dq = λ dl", particles: 'proton',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 50;
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; H.sphere(c - 110 + 60 * Math.cos(a), y + 165 * Math.sin(a), 21, 1); }
    for (const d of [-165, 165]) H.line([[c - 110, y + d], [c + 95, y]], p.white, 5, [14, 12]); H.arrow(c + 95, y, c + 235, y, p.line, 18); H.sphere(c + 95, y, 20, 0);
  }
});
