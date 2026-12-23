BADGE.create({
    title: "Effects of Force",
    chapter: 6,
    topic: 2,
    class: 9,
    subject: "Physics",
    backLines: ["Change in Speed,", "Direction or Shape"],
    formula: "speed · turn · shape",
    particles: "mixed",

    // A ball whose straight path is turned by a force.
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C - 160, C + 70], [C, C + 70]], p.line, 12);
        H.arrow(C, C + 70, C + 125, C - 90, p.pos, 16);
        H.arrow(C, C + 180, C, C + 105, p.neg, 16);
        H.sphere(C, C + 70, 34, 1);
    }
});
