BADGE.create({
    title: "Shake Master",
    chapter: 13,
    topic: 4,
    class: 11,
    subject: "Physics",
    backLines: ["Velocity and", "Acceleration in SHM"],
    formula: "a = −ω²x",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-190,C+40],[C+190,C+40]],p.white,9);
        H.sphere(C,C+2,34,2);
        H.arrow(C-120,C-75,C+135,C-75,p.pos,18);
        H.arrow(C+120,C-140,C-135,C-140,p.neg,18);
    }
});
