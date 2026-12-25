BADGE.create({
    title: "System Navigator",
    chapter: 6,
    topic: 4,
    class: 11,
    subject: "Physics",
    backLines: ["Momentum of", "a System"],
    formula: "P = MV",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.arrow(C-160,C+45,C+140,C+45,p.neg,14);
        H.arrow(C+140,C+40,C+140,C-140,p.pos,14);
        H.arrow(C-160,C+45,C+120,C-130,p.line,17);
    }
});
