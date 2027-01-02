/* Emblem: metal, carbon and oxygen with two arrows. */
BADGE.create({
  title: "CARBONYL COUNTER", class: 12, subject: 'Chemistry', chapter: 5, topic: 7, backLines: ["Bonding in", "Metal Carbonyls"],
  formula: "10 + 4 × 2 = 18", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 20, arc = s => { const L = []; for (let i = 0; i <= 24; i++) { const u = i / 24; L.push([c - 118 + 150 * u, y + s * (30 + 62 * Math.sin(Math.PI * u))]); } return L; }, A = arc(-1), B = arc(1), tip = (q, dx, dy, col) => { H.line([[q[0] + dx - 14, q[1] + dy], q, [q[0] + dx + 14, q[1] + dy]], col, 9); };
    H.line([[c - 120, y], [c + 30, y]], p.line, 12); for (const d of [-13, 0, 13]) H.line([[c + 30, y + d], [c + 140, y + d]], p.line, 7); H.line(A, p.neg, 9); H.line(B, p.pos, 9); tip(A[0], 4, -24, p.neg); tip(B[24], -4, 24, p.pos); H.sphere(c - 120, y, 44, 1); H.sphere(c + 32, y, 29, 1); H.sphere(c + 140, y, 32, -1);
  }
});
