/* Emblem: a gear wheel with an atom in the middle. */
BADGE.create({
  title: "METAL ENGINEER", class: 12, subject: 'Chemistry', chapter: 4, topic: 7, backLines: ["d- and f-Block", "Metals at Work"],
  formula: "Fe + 18% Cr + 8% Ni", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, R = 128, N = 10, G = []; for (let i = 0; i < N; i++) { const a = i * 2 * Math.PI / N, w = Math.PI / N; for (const [d, r] of [[-.62, R], [-.38, R + 40], [.38, R + 40], [.62, R]]) G.push([c + r * Math.cos(a + d * w), c + r * Math.sin(a + d * w)]); } G.push(G[0]);
    H.line(G, p.line, 15); const E = k => { const L = []; for (let i = 0; i <= 50; i++) { const t = i / 50 * 2 * Math.PI, x = 92 * Math.cos(t), y = 34 * Math.sin(t), a = k * Math.PI / 3; L.push([c + x * Math.cos(a) - y * Math.sin(a), c + x * Math.sin(a) + y * Math.cos(a)]); } return L; };
    for (let k = 0; k < 3; k++) H.line(E(k), p.neg, 7); H.sphere(c, c, 26, 1); H.sphere(c + 92, c, 13, -1); H.sphere(c - 46, c - 80, 13, -1); H.sphere(c - 46, c + 80, 13, -1);
  }
});
