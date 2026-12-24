BADGE.create({
    title: "Friction Fighter",
    chapter: 4,
    topic: 9,
    class: 11,
    subject: "Physics",
    backLines: ["Forces and", "Friction"],
    formula: "fs ≤ μs N",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-200,C+60],[C+200,C+60]],p.white,9);
        H.line([[C-65,C+50],[C-65,C-75],[C+65,C-75],[C+65,C+50],[C-65,C+50]],p.line,14);
        H.arrow(C+75,C-15,C+205,C-15,p.pos,17);
        H.arrow(C-75,C+35,C-205,C+35,p.neg,17);
    }
});
