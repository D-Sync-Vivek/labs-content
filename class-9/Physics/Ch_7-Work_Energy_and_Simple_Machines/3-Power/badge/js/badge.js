BADGE.create({
    title: "Power",
    chapter: 7,
    topic: 3,
    class: 9,
    subject: "Physics",
    backLines: ["Power"],
    formula: "P = W \u00f7 t",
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
