BADGE.create({
    title: "Bend Boss",
    chapter: 4,
    topic: 10,
    class: 11,
    subject: "Physics",
    backLines: ["Banking", "of Roads"],
    formula: "v₀ = √(Rg tan θ)",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-200,C+60],[C+200,C+60]],p.white,7);
        H.line([[C-200,C+60],[C+190,C-95]],p.line,16);
        H.sphere(C,C-70,46,0);
        H.arrow(C,C-70,C-65,C-225,p.pos,14);
        H.text('θ',C-75,C+25,54,p.neg);
    }
});
