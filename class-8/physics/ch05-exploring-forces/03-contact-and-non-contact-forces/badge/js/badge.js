/* Emblem: a magnet pulls a ball across a gap, above a block that touches the ground. */
BADGE.create({
  title: "FORCE SORTER", class: 8, subject: 'Physics', chapter: 5, topic: 3, backLines: ["Contact and","Non-Contact Forces"],
  formula: "Touch or No Touch", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, x = c - 105, y = c - 60, arc = (a, b, color) => { const q = []; for (let i = 0; i <= 24; i++) { const t = a + (b - a) * i / 24; q.push([x + 85 * Math.cos(t), y + 85 * Math.sin(t)]); } H.line(q, color, 46); };
    arc(Math.PI / 2, Math.PI, p.pos); arc(Math.PI, Math.PI * 1.5, p.pos); H.line([[x, y - 85], [x + 60, y - 85]], p.pos, 46); H.line([[x, y + 85], [x + 60, y + 85]], p.neg, 46); H.line([[x + 78, y - 85], [x + 90, y - 85]], p.white, 46); H.line([[x + 78, y + 85], [x + 90, y + 85]], p.white, 46);
    H.sphere(c + 185, y, 42, 0); H.arrow(c + 128, y, c + 20, y, p.white, 16); H.line([[c - 200, y + 175], [c + 200, y + 175]], p.white, 12);
  }
});
