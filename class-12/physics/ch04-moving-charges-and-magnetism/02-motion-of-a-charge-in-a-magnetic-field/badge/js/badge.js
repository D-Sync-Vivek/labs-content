/* Emblem: a charge on its circle in a field that points away, with the force towards the centre. */
BADGE.create({
  title: "ORBIT MASTER", class: 12, subject: 'Physics', chapter: 4, topic: 2, backLines: ["Motion in a", "Magnetic Field"],
  formula: "r = mv / qB", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 40, R = 150; for (const a of [-200, -67, 67, 200]) for (const b of [-150, 0, 150]) { const x = c + a, q = y + b; if (Math.hypot(a, b) > 235) continue; H.line([[x - 11, q - 11], [x + 11, q + 11]], p.neg, 7); H.line([[x - 11, q + 11], [x + 11, q - 11]], p.neg, 7); }
    const L = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * 2 * Math.PI; L.push([c + R * Math.cos(a), y + R * Math.sin(a)]); } H.line(L, p.line, 14);
    const a = -.75, x = c + R * Math.cos(a), q = y + R * Math.sin(a); H.arrow(x, q, c + 34 * Math.cos(a), y + 34 * Math.sin(a), p.pos, 16); H.sphere(x, q, 34, -1);
  }
});
