/* Emblem: a heavy nucleus that sends out rays. */
BADGE.create({
  title: "ACTINOID EXPERT", class: 12, subject: 'Chemistry', chapter: 4, topic: 6, backLines: ["Actinoids: Radioactive", "Heavy Metals"],
  formula: "[Rn] 5f 6d 7s", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 15, dot = (x, z, col, w) => H.line([[x - .5, z], [x + .5, z]], col, w);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + .26; H.line([[c + 128 * Math.cos(a), y + 128 * Math.sin(a)], [c + 178 * Math.cos(a), y + 178 * Math.sin(a)]], i % 2 ? p.line : p.pos, 13); }
    for (let i = 0; i < 46; i++) { const r = 14.5 * Math.sqrt(i), a = i * 2.39996; dot(c + r * Math.cos(a), y + r * Math.sin(a), i % 5 < 2 ? p.pos : p.neg, 27); }
  }
});
