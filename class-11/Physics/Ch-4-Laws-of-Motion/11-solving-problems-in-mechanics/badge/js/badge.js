BADGE.create({
    title: "Diagram Detective",
    chapter: 4,
    topic: 11,
    class: 11,
    subject: "Physics",
    backLines: ["Problem", "Solving"],
    formula: "ΣF = ma",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-200,C-40],[C+95,C-40]],p.white,10);
        H.line([[C-170,C-50],[C-170,C-125],[C-50,C-125],[C-50,C-50]],p.line,13);
        H.line([[C-50,C-88],[C+130,C-88],[C+130,C+5]],p.neg,8);
        H.line([[C+95,C+5],[C+165,C+5],[C+165,C+70],[C+95,C+70],[C+95,C+5]],p.pos,12);
    }
});
