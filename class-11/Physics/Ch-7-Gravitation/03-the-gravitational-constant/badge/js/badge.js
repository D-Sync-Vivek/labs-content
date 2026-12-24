BADGE.create({
    title: "Balance Keeper",
    chapter: 7,
    topic: 3,
    class: 11,
    subject: "Physics",
    backLines: ["The Constant", "G"],
    formula: "G = 6.67 × 10⁻¹¹",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C,C-170],[C,C-60]],p.white,8);
        H.line([[C-150,C-75],[C+150,C-35]],p.line,15);
        H.sphere(C-150,C-75,24,0);
        H.sphere(C+150,C-35,24,0);
        H.sphere(C-150,C+15,44,0);
        H.sphere(C+150,C-125,44,0);
    }
});
