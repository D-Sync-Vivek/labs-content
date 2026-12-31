/* Emblem: the diamond of four resistors with a galvanometer in the middle. */
BADGE.create({
  title: "BRIDGE MASTER", class: 12, subject: 'Physics', chapter: 3, topic: 9, backLines: ["Wheatstone","Bridge"],
  formula: "P/Q = R/S", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 45, L = [c - 205, y], R = [c + 205, y], T = [c, y - 140], D = [c, y + 140];
    const arm = (a, b, col) => { const at = (t, o) => { const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy); return [a[0] + dx * t - dy / n * o, a[1] + dy * t + dx / n * o]; }; H.line([a, at(.25, 0)], p.line, 11); H.line([at(.75, 0), b], p.line, 11); H.line([at(.25, 0), at(.29, 22), at(.37, -22), at(.45, 22), at(.53, -22), at(.61, 22), at(.69, -22), at(.75, 0)], col, 13); };
    arm(L, T, p.pos); arm(T, R, p.neg); arm(L, D, p.pos); arm(D, R, p.neg);
    H.line([T, D], p.line, 11); ctx.fillStyle = p.white; ctx.beginPath(); ctx.arc(c, y, 58, 0, 7); ctx.fill(); H.arrow(c, y + 34, c, y - 44, p.pos, 12);
    for (const q of [L, R, T, D]) H.sphere(q[0], q[1], 15, 0);
  }
});
