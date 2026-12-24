BADGE.create({
    title: "Balance Finder",
    chapter: 6,
    topic: 2,
    class: 11,
    subject: "Physics",
    backLines: ["Centre", "of Mass"],
    formula: "X = Σmx/Σm",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-170,C-60],[C+150,C-60]],p.white,12);
        H.sphere(C-170,C-60,34,0);
        H.sphere(C+145,C-60,60,0);
        H.line([[C+55,C-50],[C+15,C+50],[C+95,C+50],[C+55,C-50]],p.pos,14);
    }
});
