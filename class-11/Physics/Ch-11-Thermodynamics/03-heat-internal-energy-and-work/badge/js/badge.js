BADGE.create({
    title: "Energy Insider",
    chapter: 11,
    topic: 3,
    class: 11,
    subject: "Physics",
    backLines: ["Internal Energy", "Heat and Work"],
    formula: "U = U(state)",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-75,C-125],[C-75,C+55],[C+75,C+55],[C+75,C-125]],p.line,13);
        H.sphere(C-25,C-5,17,0);
        H.sphere(C+30,C+20,17,1);
        H.sphere(C+22,C-45,17,2);
        H.arrow(C-195,C-20,C-95,C-20,p.pos,16);
        H.arrow(C+195,C-20,C+95,C-20,p.neg,16);
    }
});
