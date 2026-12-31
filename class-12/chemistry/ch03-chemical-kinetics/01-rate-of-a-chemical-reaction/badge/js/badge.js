BADGE.create({
  title: 'REACTION RATE', class: 12, subject: 'Chemistry', chapter: 3, topic: 1, backLines: ['Rate of a', 'Chemical Reaction'],
  formula: 'r = −Δ[R] ÷ Δt', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 60;
    /* a falling curve with its tangent, and a stopwatch */
    H.line([[c - 150, y - 145], [c - 150, y + 135], [c + 155, y + 135]], p.line, 11); const q = []; for (let i = 0; i <= 26; i++) q.push([c - 140 + i * 11, y - 125 + 235 * (1 - Math.exp(-i * .13))]); H.line(q, p.pos, 12); H.line([[c - 128, y - 48], [c + 12, y + 118]], p.neg, 8); H.sphere(c - 70, y + 21, 17, -1);
    ctx.strokeStyle = p.line; ctx.lineWidth = 11; ctx.beginPath(); ctx.arc(c + 78, y - 62, 62, 0, 7); ctx.stroke(); H.line([[c + 78, y - 124], [c + 78, y - 146]], p.line, 16); H.line([[c + 78, y - 62], [c + 78, y - 102]], p.line, 9); H.line([[c + 78, y - 62], [c + 106, y - 46]], p.pos, 9);
  }
});
