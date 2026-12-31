/* Emblem: the ohm sign with a straight V-I line and a bent one. */
BADGE.create({
  title: "OHM RANGER", class: 12, subject: 'Physics', chapter: 3, topic: 3, backLines: ["Ohm's Law and","its Limitations"],
  formula: "V = IR", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 72, a = []; for (let i = 0; i <= 40; i++) { const t = Math.PI * (.66 + 1.68 * i / 40); a.push([c + 112 * Math.cos(t), y + 104 * Math.sin(t)]); }
    H.line([[c - 118, c + 72], [c - 56, c + 72]].concat(a, [[c + 56, c + 72], [c + 118, c + 72]]), p.line, 30);
    H.line([[c - 235, y], [c - 160, y]], p.white, 14); H.arrow(c + 158, y, c + 238, y, p.white, 14);
    H.line([[c - 78, y], [c - 58, y - 34], [c - 29, y + 34], [c, y - 34], [c + 29, y + 34], [c + 58, y - 34], [c + 78, y]], p.pos, 15);
  }
});
