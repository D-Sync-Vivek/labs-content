BADGE.create({
    title: "Heat Detective",
    chapter: 10,
    topic: 1,
    class: 11,
    subject: "Physics",
    backLines: ["Temperature", "and Heat"],
    formula: "Q = mcΔT",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-165,C-115],[C-35,C-115],[C-35,C+15],[C-165,C+15],[C-165,C-115]],p.pos,13);
        H.line([[C+35,C-115],[C+165,C-115],[C+165,C+15],[C+35,C+15],[C+35,C-115]],p.neg,13);
        H.arrow(C-75,C-50,C+85,C-50,p.line,20);
    }
});
