/* Emblem: a charged rod near two metal balls, which end up with opposite charges. */
BADGE.create({
  title: "NO TOUCH", class: 12, subject: 'Physics', chapter: 1, topic: 3, backLines: ["Charging by","Induction"],
  formula: "q₁ + q₂ = 0", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 50;
    H.line([[c - 215, y], [c - 130, y]], p.pos, 46); H.sphere(c - 145, y, 20, 1);
    for (const x of [-10, 150]) { const q = []; for (let i = 0; i <= 40; i++) q.push([c + x + 72 * Math.cos(i / 40 * 6.2832), y + 72 * Math.sin(i / 40 * 6.2832)]); H.line(q, p.line, 9); }
    for (const [dx, dy] of [[-40, -30], [-50, 5], [-35, 38]]) H.sphere(c - 10 + dx, y + dy, 17, -1); for (const [dx, dy] of [[40, -30], [50, 5], [35, 38]]) H.sphere(c + 150 + dx, y + dy, 17, 1); H.line([[c - 10, y + 75], [c - 10, y + 125]], p.line, 9); H.line([[c + 150, y + 75], [c + 150, y + 125]], p.line, 9);
  }
});
