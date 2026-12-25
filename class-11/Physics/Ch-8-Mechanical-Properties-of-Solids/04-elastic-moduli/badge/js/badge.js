BADGE.create({
    title: "Modulus Master",
    chapter: 8,
    topic: 4,
    class: 11,
    subject: "Physics",
    backLines: ["Elastic", "Moduli"],
    formula: "Y, G, B",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-130,C+45],[C+60,C+45],[C+130,C-120],[C-60,C-120],[C-130,C+45]],p.line,14);
        H.arrow(C-60,C-155,C+130,C-155,p.pos,16);
        H.arrow(C+60,C+78,C-130,C+78,p.neg,13);
    }
});
