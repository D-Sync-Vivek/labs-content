BADGE.create({
    title: "Energy",
    chapter: 7,
    topic: 2,
    class: 9,
    subject: "Physics",
    backLines: ["Energy"],
    formula: "\u00bdmv\u00b2 \u00b7 mgh",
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
