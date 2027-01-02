/* Emblem: the electric wave with its magnetic partner. */
BADGE.create({
  title: "WAVE MAKER", class: 12, subject: 'Physics', chapter: 8, topic: 2, backLines: ["Electromagnetic", "Waves"],
  formula: "c = f · λ", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 20, W = (a, s) => { const L = []; for (let i = 0; i <= 60; i++) { const u = i / 60; L.push([c - 165 + 330 * u + s * Math.sin(u * 4 * Math.PI) * 26, y + a * Math.sin(u * 4 * Math.PI)]); } return L; };
    H.line([[c - 178, y], [c + 178, y]], p.line, 7); H.line(W(-104, 0), p.line, 13); H.line(W(44, -1.4), p.neg, 11); H.sphere(c - 172, y, 27, 1);
  }
});
