BADGE.create({
    title: "Collision Captain",
    chapter: 5,
    topic: 8,
    class: 11,
    subject: "Physics",
    backLines: ["Elastic and", "Inelastic"],
    formula: "Σp = constant",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.sphere(C-10,C-10,46,0);
        H.sphere(C+72,C-60,46,0);
        H.arrow(C-210,C-10,C-65,C-10,p.white,14);
        H.arrow(C+112,C-88,C+200,C-150,p.pos,15);
        H.arrow(C+15,C+32,C+75,C+85,p.neg,13);
    }
});
