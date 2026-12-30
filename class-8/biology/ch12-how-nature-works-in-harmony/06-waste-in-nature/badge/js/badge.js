/* Emblem: a green leaf inside a ring of three arrows, on dark soil with a small mushroom. */
BADGE.create({
  title: "NATURE RECYCLER", class: 8, subject: 'Biology', chapter: 12, topic: 6, backLines: ["Waste", "in nature"],
  formula: "Leaf • Soil • Leaf", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, R = 172, poly = (L, col) => { ctx.fillStyle = col; ctx.beginPath(); L.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](q[0], q[1])); ctx.closePath(); ctx.fill(); };
    for (let k = 0; k < 3; k++) { const a0 = -Math.PI / 2 + k * 2.0944 + .22, a1 = a0 + 1.55, L = []; for (let i = 0; i <= 30; i++) { const a = a0 + (a1 - a0) * i / 30; L.push([c + R * Math.cos(a), c + R * Math.sin(a)]); } H.line(L, p.pos, 22); const t = a1 + .24, X = c + R * Math.cos(t), Y = c + R * Math.sin(t), o = [c + (R + 38) * Math.cos(a1), c + (R + 38) * Math.sin(a1)], n = [c + (R - 38) * Math.cos(a1), c + (R - 38) * Math.sin(a1)]; if (p.color) poly([[X, Y], o, n], '#ffc62e'); H.line([[X, Y], o, n, [X, Y]], p.pos, 9); }
    const leaf = s => { const L = []; for (let i = 0; i <= 30; i++) { const u = i / 30; L.push([c + s * 74 * Math.sin(Math.PI * u ** .8), c + 62 - 164 * u]); } return L; }, a = leaf(1), b = leaf(-1).reverse(); if (p.color) poly([...a, ...b], '#58b94a');
    H.line([...a, ...b], p.white, 10); H.line([[c, c + 92], [c, c - 66]], p.white, 8); for (const [y, l] of [[34, 40], [0, 46], [-32, 32]]) for (const s of [-1, 1]) H.line([[c, c + y], [c + s * l, c + y - 28]], p.white, 6);
  }
});
