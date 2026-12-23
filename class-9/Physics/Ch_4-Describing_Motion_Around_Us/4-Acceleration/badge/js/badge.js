BADGE.create({
    title: "Acceleration",
    chapter: 4,
    topic: 4,
    class: 9,
    subject: "Physics",
    backLines: ["Acceleration", "How Velocity Changes"],
    formula: "a = (v − u) / t",
    particles: "mixed",

    // Three velocity columns rising in equal steps, with arrows that grow with them.
    emblem: function (ctx, p, H) {
        var C = H.C;
        [0, 1, 2].forEach(function (i) {
            var x = C - 120 + i * 120, top = C + 60 - (i + 1) * 55;
            H.line([[x, C + 70], [x, top]], p.neg, 34);
            H.arrow(x - 35, top - 45, x - 35 + 40 + i * 30, top - 45, p.pos, 12);
        });
        H.line([[C - 180, C + 92], [C + 180, C + 92]], p.line, 7);
    }
});
