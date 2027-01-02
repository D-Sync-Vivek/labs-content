/* Emblem: one wave that gets shorter and shorter. */
BADGE.create({
  title: "SPECTRUM EXPLORER", class: 12, subject: 'Physics', chapter: 8, topic: 3, backLines: ["Electromagnetic", "Spectrum"],
  formula: "c = f λ", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 24, L = []; for (let i = 0; i <= 320; i++) { const u = i / 320, ph = 2 * Math.PI * (1.1 * u + 5.4 * u * u * u); L.push([c - 205 + 410 * u, y - 92 * Math.sin(ph) * Math.min(1, 12 * u, 12 * (1 - u))]); }
    H.line([[c - 205, y], [c + 205, y]], p.neg, 5); H.line(L, p.line, 13); H.sphere(c - 205, y, 20, 1); H.sphere(c + 205, y, 20, -1);
  }
});
