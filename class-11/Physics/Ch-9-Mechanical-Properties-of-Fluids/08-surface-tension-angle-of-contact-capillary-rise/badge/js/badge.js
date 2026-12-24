BADGE.create({
    title: "Surface Master",
    chapter: 9,
    topic: 8,
    class: 11,
    subject: "Physics",
    backLines: ["Surface", "Tension"],
    formula: "h = 2S cosθ/ρgr",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-180,C+20],[C-45,C+20]],p.neg,14);
        H.line([[C+45,C+20],[C+180,C+20]],p.neg,14);
        H.line([[C-32,C-175],[C-32,C+70]],p.white,10);
        H.line([[C+32,C-175],[C+32,C+70]],p.white,10);
        H.line([[C,C+65],[C,C-95]],p.neg,44);
        H.arrow(C+95,C-10,C+95,C-110,p.pos,14);
    }
});
