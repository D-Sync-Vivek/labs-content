/* Emblem: a pylon carrying power to a house with a lit window. */
BADGE.create({
  title: "POWER PLANNER", class: 12, subject: 'Physics', chapter: 3, topic: 5, backLines: ["Electrical Energy","and Power"],
  formula: "P = I²R", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, x = c - 130, W = p.white; H.line([[x - 62, c + 98], [x - 14, c - 175], [x + 14, c - 175], [x + 62, c + 98]], W, 13); H.line([[x - 49, c + 25], [x + 49, c + 25], [x - 32, c - 70], [x + 32, c - 70], [x - 49, c + 25]], W, 9); H.line([[x - 62, c + 98], [x + 49, c + 25]], W, 9); H.line([[x + 62, c + 98], [x - 49, c + 25]], W, 9); H.line([[x - 95, c - 125], [x + 95, c - 125]], W, 13); H.line([[x - 75, c - 70], [x + 75, c - 70]], W, 11);
    const sag = (a, b, d) => Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + d * 4 * t * (1 - t)]; }); H.line(sag([x + 95, c - 125], [c + 140, c - 92], 34), p.line, 9);
    H.line([[c + 62, c - 5], [c + 62, c + 98], [c + 218, c + 98], [c + 218, c - 5]], p.line, 14); H.line([[c + 38, c + 5], [c + 140, c - 90], [c + 242, c + 5]], p.pos, 24); ctx.fillStyle = p.line; ctx.fillRect(c + 108, c + 22, 64, 50); H.line([[c + 140, c + 22], [c + 140, c + 72]], p.enamel, 7); H.line([[c + 108, c + 47], [c + 172, c + 47]], p.enamel, 7);
  }
});
