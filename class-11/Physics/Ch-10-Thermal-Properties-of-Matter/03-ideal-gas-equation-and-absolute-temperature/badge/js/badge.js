BADGE.create({
    title: "Gas Commander",
    chapter: 10,
    topic: 3,
    class: 11,
    subject: "Physics",
    backLines: ["Ideal Gas", "Equation"],
    formula: "PV = μRT",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-95,C-165],[C-95,C+70],[C+95,C+70],[C+95,C-165]],p.line,13);
        H.line([[C-85,C-85],[C+85,C-85]],p.white,24);
        H.arrow(C,C-185,C,C-105,p.pos,15);
        H.sphere(C-45,C-20,17,0);
        H.sphere(C+40,C-35,17,1);
        H.sphere(C-10,C+35,17,2);
        H.sphere(C+55,C+30,17,0);
    }
});
