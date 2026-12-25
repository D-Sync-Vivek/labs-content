BADGE.create({
    title: "Gravity Finder",
    chapter: 7,
    topic: 2,
    class: 11,
    subject: "Physics",
    backLines: ["Universal", "Gravitation"],
    formula: "F = Gm₁m₂/r²",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.sphere(C-150,C-55,56,0);
        H.sphere(C+165,C-55,36,0);
        H.arrow(C-85,C-55,C-5,C-55,p.pos,16);
        H.arrow(C+120,C-55,C+40,C-55,p.pos,16);
    }
});
