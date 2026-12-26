/* Emblem: a charge climbing a hill towards a positive ball. */
BADGE.create({
  title: "VOLT CLIMBER", class: 12, subject: 'Physics', chapter: 2, topic: 1, backLines: ["Electrostatic Potential","and Difference"],
  formula: "V = W/q", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, q = []; for (let i = 0; i <= 40; i++) { const x = 190 - i * 8.2; q.push([c + x, c + 45 - 9500 / (x + 215) + 12]); }
    H.line(q, p.line, 13); H.sphere(c - 165, c - 105, 52, 1); H.sphere(c + 42, c - 30, 30, 1); H.arrow(c + 120, c - 48, c + 80, c - 62, p.white, 10); H.line([[c - 215, c + 66], [c + 215, c + 66]], p.neg, 6, [18, 14]);
  }
});
