/* Emblem: parallel rays bounce off a concave mirror and meet in one point. */
BADGE.create({
  title: "MIRROR BENDER", class: 8, subject: 'Physics', chapter: 10, topic: 2, backLines: ["Spherical Mirrors:","Concave and Convex"],
  formula: "Concave ↔ Convex", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 45, R = 420, x0 = c + 185, at = h => x0 - R + Math.sqrt(R * R - h * h), mir = []; for (let h = -205; h <= 205; h += 10) mir.push([at(h), y + h]);
    const f = [x0 - R / 2, y]; for (const h of [-130, -65, 65, 130]) { H.line([[c - 235, y + h], [at(h) - 14, y + h]], p.line, 11); H.line([[at(h) - 14, y + h], f], p.pos, 11); }
    H.line(mir, p.white, 26); H.sphere(f[0], f[1], 26, 0);
  }
});
