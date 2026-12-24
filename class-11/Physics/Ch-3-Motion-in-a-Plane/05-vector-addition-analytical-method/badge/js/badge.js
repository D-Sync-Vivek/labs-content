BADGE.create({
    title: "River Navigator",
    chapter: 3,
    topic: 5,
    class: 11,
    subject: "Physics",
    backLines: ["Analytical", "Addition"],
    formula: "R² = Rx² + Ry²",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.text('Rx = Ax + Bx',C,C-120,62,p.neg);
        H.text('Ry = Ay + By',C,C-40,62,p.pos);
        H.arrow(C-150,C+60,C+160,C+15,p.line,18);
    }
});
