BADGE.create({
    title: "Spring Keeper",
    chapter: 5,
    topic: 5,
    class: 11,
    subject: "Physics",
    backLines: ["Potential", "Energy"],
    formula: "V = ½kx²",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-200,C+50],[C-200,C-80]],p.white,12);
        H.line([[C-195,C-10],[C-160,C-10],[C-145,C-55],[C-115,C+35],[C-85,C-55],[C-55,C+35],[C-25,C-55],[C-10,C-10],[C+30,C-10]],p.line,12);
        H.line([[C+30,C-65],[C+140,C-65],[C+140,C+45],[C+30,C+45],[C+30,C-65]],p.pos,14);
        H.arrow(C+140,C-120,C+10,C-120,p.neg,13);
    }
});
