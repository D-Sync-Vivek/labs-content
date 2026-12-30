/* Emblem: a tree, a bird and a fish in the water share one round place under the Sun. */
BADGE.create({
  title: "COMMUNITY BUILDER", class: 8, subject: 'Biology', chapter: 12, topic: 2, backLines: ["Organisms", "living together"],
  formula: "Count • Sort • Share", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C; ctx.save(); ctx.translate(c, c - 34); ctx.scale(.82, .82); ctx.translate(-c, -c); const disc = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }, ring = (x, y, r, n = 48) => { const L = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; L.push([x + r * Math.cos(a), y + r * Math.sin(a)]); } return L; }, poly = (L, col) => { ctx.fillStyle = col; ctx.beginPath(); L.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](q[0], q[1])); ctx.closePath(); ctx.fill(); };
    const R = 200, wave = []; for (let i = 0; i <= 40; i++) { const x = -1 + i / 20; wave.push([c + 188 * x, c + 72 + 9 * Math.sin(i * .9)]); } const low = []; for (let i = 0; i <= 30; i++) { const a = .37 + (Math.PI - .74) * i / 30; low.push([c + R * Math.cos(a), c + R * Math.sin(a)]); }
    if (p.color) { disc(c, c, R, '#bfe4f6'); poly([...wave, ...low.slice().reverse()].sort(() => 0), '#2f86c8'); poly([wave[0], ...wave, ...low], '#2f86c8'); disc(c + 112, c - 112, 36, '#ffc83a'); disc(c - 50, c - 64, 72, '#4fa83e'); disc(c - 96, c - 26, 50, '#3f9434'); disc(c - 2, c - 26, 52, '#5cb84a'); poly([[c - 66, c + 74], [c - 60, c - 10], [c - 40, c - 10], [c - 34, c + 74]], '#7a4c28'); }
    H.line(ring(c, c, R), p.pos, 13); H.line(wave, p.white, 9);
    H.line([[c - 128, c + 6], [c - 148, c - 28], [c - 130, c - 66], [c - 108, c - 76], [c - 92, c - 124], [c - 50, c - 142], [c - 8, c - 124], [c + 14, c - 78], [c + 48, c - 50], [c + 50, c - 8], [c + 20, c + 18], [c - 30, c + 12], [c - 70, c + 14], [c - 104, c + 24], [c - 128, c + 6]], p.white, 9); H.line([[c - 62, c + 64], [c - 58, c + 14]], p.white, 9); H.line([[c - 38, c + 64], [c - 42, c + 14]], p.white, 9);
    H.line(ring(c + 112, c - 112, 30, 24), p.pos, 9); H.line([[c + 62, c - 6], [c + 88, c - 32], [c + 104, c - 12], [c + 122, c - 36], [c + 152, c - 16]], p.white, 10);
    const fish = []; for (let i = 0; i <= 24; i++) { const u = i / 24; fish.push([c + 70 - 108 * u, c + 130 - 30 * Math.sin(Math.PI * u)]); } const f2 = fish.map(q => [q[0], 2 * (c + 130) - q[1]]).reverse(); if (p.color) poly([...fish, ...f2], '#f2963a'); H.line([...fish, ...f2], p.white, 8); H.line([[c - 38, c + 130], [c - 74, c + 108], [c - 74, c + 152], [c - 38, c + 130]], p.white, 8); disc(c + 44, c + 122, 6, p.color ? '#fff' : p.white);
    ctx.restore();
  }
});
