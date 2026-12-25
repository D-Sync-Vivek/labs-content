BADGE.create({
    title: "Momentum Guardian",
    chapter: 4,
    topic: 7,
    class: 11,
    subject: "Physics",
    backLines: ["Conservation", "of Momentum"],
    formula: "Σp = constant",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-200,C+60],[C+200,C+60]],p.white,9);
        H.sphere(C-110,C+5,46,0);
        H.sphere(C+110,C+5,46,0);
        H.arrow(C-150,C-90,C-30,C-90,p.pos,16);
        H.arrow(C+150,C-90,C+30,C-90,p.neg,16);
        H.text('p',C-90,C-140,56,p.pos);
        H.text('p',C+90,C-140,56,p.neg);
    }
});
