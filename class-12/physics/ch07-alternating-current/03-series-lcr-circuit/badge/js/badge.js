/* Emblem: the impedance triangle with its angle. */
BADGE.create({
  title: "CIRCUIT DETECTIVE", class: 12, subject: 'Physics', chapter: 7, topic: 3, backLines: ["Series", "LCR Circuit"],
  formula: "Z² = R² + X²", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, x0 = c - 165, x1 = c + 150, y0 = c + 55, y1 = c - 165, A = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.atan2(y0 - y1, x1 - x0); A.push([x0 + 92 * Math.cos(a), y0 - 92 * Math.sin(a)]); }
    H.line([[x0, y0], [x1, y0]], p.line, 17); H.line([[x1, y0], [x1, y1]], p.neg, 17); H.line([[x0, y0], [x1, y1]], p.pos, 17); H.line(A, p.line, 8); H.sphere(x0, y0, 20, 1); H.sphere(x1, y1, 20, -1);
  }
});
