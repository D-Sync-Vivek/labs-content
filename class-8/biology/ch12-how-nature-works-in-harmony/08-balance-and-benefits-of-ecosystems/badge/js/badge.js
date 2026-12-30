/* Emblem: two hands hold a hill with a tree; rain above it, waves below. */
BADGE.create({
  title: "ECOSYSTEM GUARDIAN", class: 8, subject: 'Biology', chapter: 12, topic: 8, backLines: ["Balance and benefits", "of ecosystems"],
  formula: "Use • Protect • Share", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, poly = (L, col) => { ctx.fillStyle = col; ctx.beginPath(); L.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](q[0], q[1])); ctx.closePath(); ctx.fill(); }, arc = (x, y, r, a, b, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [x + r * Math.cos(t), y + r * Math.sin(t)]; });
    const hill = Array.from({ length: 41 }, (_, i) => { const u = i / 40 * 2 - 1; return [c + 150 * u, c + 62 - 74 * Math.cos(u * Math.PI / 2) ** 1.3]; }), crown = [...arc(c - 48, c - 78, 44, Math.PI * .55, Math.PI * 1.45), ...arc(c, c - 122, 52, Math.PI * 1.12, Math.PI * 1.88), ...arc(c + 48, c - 78, 44, -Math.PI * .45, Math.PI * .45)];
    if (p.color) { poly(crown, '#4cae4a'); poly(hill, '#7dbf4e'); }
    H.line([[c, c - 12], [c, c - 88]], p.white, 13); H.line([[c, c - 50], [c - 28, c - 80]], p.white, 8); H.line([[c, c - 58], [c + 28, c - 88]], p.white, 8); H.line([...crown, crown[0]], p.pos, 11); H.line([...hill, hill[0]], p.white, 11);
    for (const s of [-1, 1]) { H.line([[c + s * 34, c + 158], [c + s * 92, c + 146], [c + s * 150, c + 108], [c + s * 188, c + 44], [c + s * 196, c + 6]], p.white, 13); H.line([[c + s * 170, c + 74], [c + s * 160, c + 30]], p.white, 10); }
    for (const [x, y] of [[-150, -110], [-118, -168], [118, -168], [150, -110]]) H.line([[c + x, c + y], [c + x - 8, c + y + 34]], p.pos, 10);
    const w = Array.from({ length: 41 }, (_, i) => { const u = i / 40; return [c - 96 + 192 * u, c + 96 + 11 * Math.sin(u * Math.PI * 5)]; }); H.line(w, p.pos, 11);
  }
});
