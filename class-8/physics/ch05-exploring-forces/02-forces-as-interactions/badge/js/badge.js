/* Emblem: two objects that push each other with equal and opposite forces. */
BADGE.create({
  title: "PAIR FINDER", class: 8, subject: 'Physics', chapter: 5, topic: 2, backLines: ["Forces as","Interactions"],
  formula: "Push ⇄ Push", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 40; H.sphere(c - 62, y, 58, 0); H.sphere(c + 62, y, 58, 0); H.line([[c, y - 95], [c, y + 95]], p.white, 8, [14, 18]);
    H.arrow(c - 135, y, c - 245, y, p.pos, 24); H.arrow(c + 135, y, c + 245, y, p.neg, 24); H.line([[c - 190, y + 110], [c + 190, y + 110]], p.white, 12);
  }
});
