BADGE.create({
    title: "Steady Builder",
    chapter: 6,
    topic: 8,
    class: 11,
    subject: "Physics",
    backLines: ["Rigid Body", "Equilibrium"],
    formula: "ΣF = 0, Στ = 0",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-200,C-35],[C+200,C-35]],p.line,15);
        H.line([[C,C-28],[C-55,C+55],[C+55,C+55],[C,C-28]],p.white,12);
        H.sphere(C-90,C-90,46,0);
        H.sphere(C+170,C-72,28,0);
    }
});
