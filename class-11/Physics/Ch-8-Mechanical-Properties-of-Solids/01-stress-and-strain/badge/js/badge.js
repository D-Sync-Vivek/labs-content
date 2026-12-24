BADGE.create({
    title: "Stress Reader",
    chapter: 8,
    topic: 1,
    class: 11,
    subject: "Physics",
    backLines: ["Stress and", "Strain"],
    formula: "stress = F/A",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-85,C-50],[C+85,C-50]],p.line,58);
        H.arrow(C+105,C-50,C+200,C-50,p.pos,17);
        H.arrow(C-105,C-50,C-200,C-50,p.pos,17);
    }
});
