BADGE.create({
    title: "Arrow of Time",
    chapter: 11,
    topic: 8,
    class: 11,
    subject: "Physics",
    backLines: ["Second Law of", "Thermodynamics"],
    formula: "η < 1",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-95,C-165],[C+95,C-165]],p.pos,34);
        H.line([[C-95,C+50],[C+95,C+50]],p.neg,34);
        H.arrow(C,C-140,C,C-90,p.pos,14);
        H.sphere(C,C-55,32,0);
        H.arrow(C+38,C-55,C+165,C-55,p.line,14);
        H.arrow(C,C-20,C,C+28,p.neg,14);
    }
});
