BADGE.create({
    title: "Viscosity Expert",
    chapter: 9,
    topic: 7,
    class: 11,
    subject: "Physics",
    backLines: ["Viscosity", "Stokes"],
    formula: "F = 6πηrv",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-85,C-175],[C-85,C+65],[C+85,C+65],[C+85,C-175]],p.line,12);
        H.sphere(C,C-45,34,0);
        H.arrow(C,C,C,C+55,p.pos,14);
        H.arrow(C,C-90,C,C-165,p.neg,14);
    }
});
