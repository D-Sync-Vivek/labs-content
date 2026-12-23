BADGE.create({
    title: "Force Law",
    chapter: 6,
    topic: 4,
    class: 9,
    subject: "Physics",
    backLines: ["Forces Cause", "Acceleration"],
    formula: "F = m a",
    particles: "mixed",

    // A pushed block gaining speed.
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C - 170, C + 70], [C + 170, C + 70]], p.line, 12);
        H.arrow(C - 170, C, C - 40, C, p.pos, 18);
        H.sphere(C + 10, C, 44, 1);
        H.arrow(C + 60, C - 60, C + 180, C - 60, p.neg, 14);
    }
});
