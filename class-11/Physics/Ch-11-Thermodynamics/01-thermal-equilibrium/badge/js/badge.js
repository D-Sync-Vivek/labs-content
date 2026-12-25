BADGE.create({
    title: "Balance Finder",
    chapter: 11,
    topic: 1,
    class: 11,
    subject: "Physics",
    backLines: ["Thermal", "Equilibrium"],
    formula: "T₁ = T₂",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-175,C-120],[C-15,C-120],[C-15,C+20],[C-175,C+20],[C-175,C-120]],p.pos,12);
        H.line([[C+15,C-120],[C+175,C-120],[C+175,C+20],[C+15,C+20],[C+15,C-120]],p.neg,12);
        H.arrow(C-75,C-75,C+75,C-75,p.line,13);
        H.arrow(C+75,C-25,C-75,C-25,p.line,13);
    }
});
