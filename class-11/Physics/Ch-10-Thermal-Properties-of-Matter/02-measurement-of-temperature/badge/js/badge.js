BADGE.create({
    title: "Scale Master",
    chapter: 10,
    topic: 2,
    class: 11,
    subject: "Physics",
    backLines: ["Measuring", "Temperature"],
    formula: "F = 9/5 C + 32",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-20,C-175],[C-20,C+30]],p.white,40);
        H.line([[C-20,C-70],[C-20,C+30]],p.pos,18);
        H.sphere(C-20,C+45,36,0);
        for (var i=0; i<5;
        i++) H.line([[C+25,C-160+i*40],[C+(i%2?55:80),C-160+i*40]],p.line,9);
    }
});
