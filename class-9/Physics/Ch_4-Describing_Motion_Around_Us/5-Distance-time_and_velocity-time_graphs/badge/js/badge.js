BADGE.create({
    title: "Motion Graphs",
    chapter: 4,
    topic: 5,
    class: 9,
    subject: "Physics",
    backLines: ["Distance–Time and", "Velocity–Time Graphs"],
    formula: "slope · area",
    particles: "mixed",

    // Graph axes with a rising line and the shaded area under it.
    emblem: function (ctx, p, H) {
        var C = H.C, x0 = C - 150, y0 = C + 80;
        for (var x = x0 + 20; x < C + 120; x += 34) H.line([[x, y0 - 12], [x, y0 - 40 - (x - x0) * 0.6]], p.neg, 16);
        H.arrow(x0, y0, x0, C - 165, p.line, 9);
        H.arrow(x0, y0, C + 165, y0, p.line, 9);
        H.line([[x0, y0 - 40], [C + 125, C - 130]], p.pos, 14);
        H.sphere(C + 125, C - 130, 16, 1);
    }
});
