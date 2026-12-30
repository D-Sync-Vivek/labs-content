/* Emblem: an open eye. A green leaf is its iris, and sun rays are its lashes. */
BADGE.create({
  title: "NATURE OBSERVER", class: 8, subject: 'Biology', chapter: 12, topic: 1, backLines: ["How we perceive", "our surroundings"],
  formula: "Look • Listen • Measure", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, eye = s => { const L = []; for (let i = 0; i <= 40; i++) { const u = i / 40 * 2 - 1; L.push([c + 205 * u, c + 6 - s * 122 * (1 - u * u) ** .9]); } return L; }, up = eye(1), dn = eye(-1).reverse(), leaf = []; for (let i = 0; i <= 30; i++) { const u = i / 30; leaf.push([c + 62 * Math.sin(Math.PI * u ** .8), c + 78 - 146 * u]); } const lf2 = leaf.map(q => [2 * c - q[0], q[1]]).reverse(), poly = (L, col) => { ctx.fillStyle = col; ctx.beginPath(); L.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](q[0], q[1])); ctx.closePath(); ctx.fill(); };
    if (p.color) { poly([...up, ...dn], '#eef7fb'); ctx.fillStyle = '#2f86c8'; ctx.beginPath(); ctx.arc(c, c + 6, 98, 0, 7); ctx.fill(); poly([...leaf, ...lf2], '#58b94a'); }
    H.line([...up, ...dn, up[0]], p.white, 13); const ring = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2; ring.push([c + 98 * Math.cos(a), c + 6 + 98 * Math.sin(a)]); } H.line(ring, p.pos, 11); H.line([...leaf, ...lf2], p.white, 8); H.line([[c, c + 88], [c, c - 50]], p.white, 6); for (const [y, l] of [[44, 30], [12, 34], [-18, 24]]) for (const s of [-1, 1]) H.line([[c, c + y], [c + s * l, c + y - 20]], p.white, 5);
    for (let i = -3; i <= 3; i++) { const a = -Math.PI / 2 + i * .3, x = c + i * 52, y = c + 6 - 122 * (1 - (i * 52 / 205) ** 2) ** .9; H.line([[x + 18 * Math.cos(a), y - 20], [x + 58 * Math.cos(a), y - 20 + 46 * Math.sin(a)]], p.pos, 13); }
  }
});
