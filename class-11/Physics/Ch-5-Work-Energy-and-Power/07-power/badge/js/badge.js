BADGE.create({
    title: "Power Pro",
    chapter: 5,
    topic: 7,
    class: 11,
    subject: "Physics",
    backLines: ["Power", "and Speed"],
    formula: "P = F·v",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C+25,C-175],[C-75,C-40],[C,C-40],[C-30,C+70],[C+80,C-75],[C+5,C-75],[C+25,C-175]],p.line,17);
        H.arrow(C+110,C+40,C+110,C-140,p.pos,14);
        H.arrow(C-125,C+40,C-125,C-140,p.neg,14);
    }
});
