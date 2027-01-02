/* Emblem: a flux curve and the two voltage kicks below it. */
BADGE.create({
  title: "FLUX CHANGER", class: 12, subject: 'Physics', chapter: 6, topic: 3, backLines: ["Faraday's Law", "of Induction"],
  formula: "ε = -N dΦ/dt", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, A = [], B = []; for (let i = 0; i <= 90; i++) { const u = -1.6 + i / 90 * 3.2, f = Math.exp(-u * u * 2.6); A.push([c + u * 135, c - 70 - 118 * f]); B.push([c + u * 135, c + 40 - 2 * 2.6 * u * f * 44]); }
    H.line([[c - 218, c - 70], [c + 218, c - 70]], p.line, 5); H.line([[c - 218, c + 40], [c + 218, c + 40]], p.line, 5); H.line(A, p.neg, 14); H.line(B, p.pos, 14);
  }
});
