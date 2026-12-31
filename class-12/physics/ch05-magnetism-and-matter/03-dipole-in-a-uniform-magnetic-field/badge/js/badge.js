/* Emblem: a needle that swings about the field, with its swing arc. */
BADGE.create({
  title: "DIPOLE CAPTAIN", class: 12, subject: 'Physics', chapter: 5, topic: 3, backLines: ["Dipole in a", "Uniform Field"],
  formula: "U = −m B cos θ", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 25, at = (a, r) => [c + r * Math.cos(a), y - r * Math.sin(a)]; for (const d of [-120, 0, 120]) H.arrow(c - 215, y + d, c + 215, y + d, p.neg, 9);
    const L = []; for (let i = 0; i <= 30; i++) L.push(at(-.62 + 1.24 * i / 30, 200)); H.line(L, p.line, 9); const e = at(.62, 200), f = at(.5, 200); H.arrow(f[0], f[1], e[0], e[1], p.line, 9);
    const n = at(.62, 158), s = at(.62 + Math.PI, 158), m = [c, y]; H.line([m, s], p.neg, 40); H.line([m, n], p.pos, 40); H.sphere(c, y, 20, 1);
  }
});
