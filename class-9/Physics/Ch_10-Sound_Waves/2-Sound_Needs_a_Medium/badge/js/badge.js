BADGE.create({
    title: "Medium Master",
    chapter: 10,
    topic: 2,
    class: 9,
    subject: "Physics",
    backLines: ["Sound Needs", "a Medium"],
    formula: "no medium, no sound",
    particles: "mixed",

    // A source sending out sound waves.
    emblem: function (ctx, p, H) {
        var C = H.C, k, i, a, pts;
        H.line([[C - 165, C - 25], [C - 130, C - 25], [C - 95, C - 60], [C - 95, C + 60], [C - 130, C + 25], [C - 165, C + 25], [C - 165, C - 25]], p.line, 14);
        for (k = 1; k <= 4; k++) {
            pts = [];
            for (i = 0; i <= 20; i++) { a = -0.9 + i * 0.09; pts.push([C - 110 + Math.cos(a) * (45 + k * 55), C + Math.sin(a) * (45 + k * 55)]); }
            H.line(pts, k % 2 ? p.pos : p.neg, 16);
        }
    }
});
