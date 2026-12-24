BADGE.create({
    title: "Energy Guardian",
    chapter: 5,
    topic: 6,
    class: 11,
    subject: "Physics",
    backLines: ["Conservation", "of Energy"],
    formula: "K + V = constant",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-205,C-125],[C-165,C-115],[C-110,C-20],[C-65,C+45],[C-15,C+40],[C+30,C-25],[C+75,C-65],[C+115,C-50],[C+155,C+20],[C+205,C+50]],p.white,13);
        H.sphere(C-178,C-155,30,0);
        H.sphere(C+75,C-105,30,0);
        H.arrow(C-120,C-90,C-65,C-10,p.pos,12);
    }
});
