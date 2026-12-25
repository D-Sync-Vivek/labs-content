BADGE.create({
    title: "Flow Watcher",
    chapter: 9,
    topic: 5,
    class: 11,
    subject: "Physics",
    backLines: ["Streamline", "Flow"],
    formula: "A₁v₁ = A₂v₂",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        for (var i=0; i<5;
        i++) { var y=(i-2)*38;
        H.line([[C-185,C-55+y],[C-80,C-55+y],[C+20,C-55+y*.42],[C+150,C-55+y*.42]],i%2?p.neg:p.line,10);
        } H.arrow(C+140,C-55,C+205,C-55,p.pos,15);
    }
});
