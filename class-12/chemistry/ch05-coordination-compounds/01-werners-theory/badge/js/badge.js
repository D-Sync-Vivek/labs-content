/* Emblem: an octahedron with its six partners. */
BADGE.create({
  title: "SEAT FINDER", class: 12, subject: 'Chemistry', chapter: 5, topic: 1, backLines: ["Werner's Theory of", "Coordination"],
  formula: "[Co(NH₃)₆]³⁺", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 12, T = [c, y - 150], B = [c, y + 128], L = [c - 150, y - 8], R = [c + 150, y - 30], F = [c - 46, y + 34], K = [c + 46, y - 66];
    for (const [a, b] of [[T, L], [T, R], [T, F], [T, K], [B, L], [B, R], [B, F], [L, F], [F, R], [R, K], [K, L]]) H.line([a, b], p.line, 7);
    for (const q of [T, B, L, R, F, K]) H.line([[c, y - 8], q], p.neg, 9); for (const q of [K, T, L, R, B, F]) H.sphere(q[0], q[1], 25, -1); H.sphere(c, y - 8, 40, 1);
  }
});
