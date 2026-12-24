BADGE.create({
    title: "Pressure Finder",
    chapter: 9,
    topic: 1,
    class: 11,
    subject: "Physics",
    backLines: ["Pressure", "Pascal"],
    formula: "P = F/A",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-110,C+45],[C-110,C-95],[C-40,C-95],[C-40,C-150]],p.line,12);
        H.line([[C+110,C+45],[C+110,C-95],[C+40,C-95],[C+40,C-150]],p.line,12);
        H.line([[C-110,C+45],[C+110,C+45]],p.line,12);
        H.arrow(C,C-190,C,C-90,p.pos,17);
        H.arrow(C-20,C-20,C-90,C-20,p.neg,11);
        H.arrow(C+20,C-20,C+90,C-20,p.neg,11);
    }
});
