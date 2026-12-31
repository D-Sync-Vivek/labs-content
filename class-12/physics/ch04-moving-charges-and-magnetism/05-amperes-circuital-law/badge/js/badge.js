/* Emblem: a wire seen from its end, with field arrows on a closed path round it. */
BADGE.create({
  title: "LOOP WALKER", class: 12, subject: 'Physics', chapter: 4, topic: 5, backLines: ["Ampère’s", "Circuital Law"],
  formula: "∮B·dl = μ₀I", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 30, R = 165; for (let k = 0; k < 5; k++) { const a0 = k * 1.2566 + .12, q = []; for (let i = 0; i <= 14; i++) { const a = a0 + i / 14 * .86; q.push([c + R * Math.cos(a), y - R * Math.sin(a)]); } H.line(q, p.neg, 15); const e = q[14], f = q[12]; H.arrow(f[0], f[1], e[0] + (e[0] - f[0]) * 1.1, e[1] + (e[1] - f[1]) * 1.1, p.neg, 15); }
    const ring = r => { const q = []; for (let i = 0; i <= 40; i++) q.push([c + r * Math.cos(i / 40 * 6.2832), y + r * Math.sin(i / 40 * 6.2832)]); H.line(q, p.line, 13); }; ring(62); H.sphere(c, y, 24, 1);
  }
});
