/* Emblem: two tetrahedra that share one corner. */
BADGE.create({
  title: "ELECTRON TAKER", class: 12, subject: 'Chemistry', chapter: 4, topic: 4, backLines: ["Dichromate and", "Permanganate"],
  formula: "MnO₄⁻ + 5 e⁻", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c + 18, L = [c - 112, y], R = [c + 112, y], O = [c, y - 66], A = [[c - 205, y - 62], [c - 190, y + 78], [c - 78, y + 108]], B = A.map(q => [2 * c - q[0], q[1]]);
    for (const [m, S] of [[L, A], [R, B]]) { for (const q of [...S, O]) H.line([m, q], p.line, 14); for (const q of S) H.sphere(q[0], q[1], 30, -1); H.sphere(m[0], m[1], 40, 1); }
    H.sphere(O[0], O[1], 30, -1);
  }
});
