BADGE.create({
    title: "Capacity Captain",
    chapter: 11,
    topic: 5,
    class: 11,
    subject: "Physics",
    backLines: ["Specific Heat", "Capacity"],
    formula: "Cp − Cv = R",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-165,C-110],[C-165,C+55],[C-45,C+55],[C-45,C-110]],p.line,11);
        H.line([[C+45,C-110],[C+45,C+55],[C+165,C+55],[C+165,C-110]],p.line,11);
        H.line([[C-158,C-35],[C-52,C-35]],p.white,20);
        H.line([[C+52,C-75],[C+158,C-75]],p.white,20);
        H.arrow(C+105,C-95,C+105,C-185,p.neg,15);
        H.line([[C-180,C-35],[C-140,C-35]],p.pos,16);
        H.line([[C-70,C-35],[C-30,C-35]],p.pos,16);
    }
});
