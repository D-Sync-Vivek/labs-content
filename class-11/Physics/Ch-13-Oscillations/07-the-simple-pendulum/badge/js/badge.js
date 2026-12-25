BADGE.create({
    title: "Pendulum Pilot",
    chapter: 13,
    topic: 7,
    class: 11,
    subject: "Physics",
    backLines: ["The Simple", "Pendulum"],
    formula: "T = 2π√(L/g)",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-120,C-180],[C+120,C-180]],p.white,16);
        H.line([[C,C-180],[C-110,C+10]],p.white,8);
        H.line([[C,C-180],[C+110,C+10]],p.line,8);
        H.sphere(C-110,C+15,26,1);
        H.sphere(C+110,C+15,36,2);
        H.arrow(C+60,C+68,C-65,C+68,p.pos,13);
    }
});
