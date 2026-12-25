BADGE.create({
    title: "Balanced Forces",
    chapter: 6,
    topic: 3,
    class: 9,
    subject: "Physics",
    backLines: ["Balanced and", "Unbalanced Forces"],
    formula: "net force = ma",
    particles: "mixed",

    // Two opposite arrows on a block.
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.arrow(C - 45, C, C - 185, C, p.pos, 18);
        H.arrow(C + 45, C, C + 185, C, p.neg, 18);
        H.sphere(C, C, 46, 1);
    }
});
