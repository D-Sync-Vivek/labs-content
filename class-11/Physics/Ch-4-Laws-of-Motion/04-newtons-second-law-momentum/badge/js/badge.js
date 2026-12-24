BADGE.create({
    title: "Momentum Master",
    chapter: 4,
    topic: 4,
    class: 11,
    subject: "Physics",
    backLines: ["Second Law", "and Momentum"],
    formula: "F = dp/dt = ma",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-200,C+60],[C+200,C+60]],p.white,9);
        H.sphere(C-70,C-8,60,0);
        H.text('m',C-70,C-8,56,p.color?'#002147':p.text);
        H.arrow(C,C-8,C+195,C-8,p.pos,20);
        H.text('F',C+90,C-65,64,p.pos);
        H.arrow(C-120,C-130,C+60,C-130,p.neg,14);
        H.text('a',C+100,C-130,58,p.neg);
    }
});
