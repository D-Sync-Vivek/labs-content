BADGE.create({
    title: "Equilibrium Expert",
    chapter: 4,
    topic: 8,
    class: 11,
    subject: "Physics",
    backLines: ["Equilibrium", "of a Particle"],
    formula: "F₁ + F₂ + F₃ = 0",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.sphere(C,C-20,30,0);
        H.arrow(C,C-20,C-165,C-150,p.neg,16);
        H.arrow(C,C-20,C+165,C-150,p.pos,16);
        H.arrow(C,C-10,C,C+75,p.line,16);
    }
});
