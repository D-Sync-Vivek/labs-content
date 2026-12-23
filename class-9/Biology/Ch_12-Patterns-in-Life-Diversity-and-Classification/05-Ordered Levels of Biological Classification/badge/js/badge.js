BADGE.create({
    title: "Ordered Levels of Biological Classification",
    chapter: 12,
    topic: 5,
    class: 9,
    subject: "Biology",
    backLines: [
        "Ordered Levels of",
        "Biological Classification"
    ],
    formula: "KINGDOM → SPECIES",
    particles: "mixed",

    emblem: function(ctx, p, H) {
        var C = H.C;
        var i, w, y;

        // Seven stacked levels, narrowing from kingdom to species
        for (i = 0; i < 7; i++) {
            w = 190 - i * 26;
            y = C - 160 + i * 42;
            H.line([[C - w, y], [C + w, y]], i % 2 ? p.line : p.pos, 22);
        }

        // One species at the tip
        H.sphere(C, C + 148, 15, 1);
        H.arrow(C, C + 110, C, C + 130, p.line, 6);
    }
});
