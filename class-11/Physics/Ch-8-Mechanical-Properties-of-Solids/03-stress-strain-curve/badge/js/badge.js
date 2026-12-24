BADGE.create({
    title: "Curve Expert",
    chapter: 8,
    topic: 3,
    class: 11,
    subject: "Physics",
    backLines: ["Stress-Strain", "Curve"],
    formula: "Y = slope",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-180,C+55],[C-180,C-165]],p.white,9);
        H.line([[C-180,C+55],[C+195,C+55]],p.white,9);
        H.line([[C-180,C+55],[C-125,C-60],[C-95,C-85],[C-30,C-125],[C+45,C-140],[C+110,C-125],[C+155,C-95]],p.neg,14);
        H.sphere(C+155,C-95,22,0);
    }
});
