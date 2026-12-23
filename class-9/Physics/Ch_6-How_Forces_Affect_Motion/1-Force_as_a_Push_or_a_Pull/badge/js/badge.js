BADGE.create({
    title: "Push and Pull",
    chapter: 6,
    topic: 1,
    class: 9,
    subject: "Physics",
    backLines: ["Force as a", "Push or a Pull"],
    formula: "unit: N",
    particles: "mixed",

    // A block with a pushing arrow and a pulling arrow.
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C - 55, C - 45], [C + 55, C - 45], [C + 55, C + 55], [C - 55, C + 55], [C - 55, C - 45]], p.line, 14);
        H.arrow(C - 175, C + 5, C - 70, C + 5, p.neg, 18);
        H.arrow(C + 60, C + 5, C + 170, C + 5, p.pos, 18);
    }
});
