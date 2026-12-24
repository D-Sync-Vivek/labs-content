BADGE.create({
    title: "Vector Scout",
    chapter: 3,
    topic: 1,
    class: 11,
    subject: "Physics",
    backLines: ["Scalars and", "Vectors"],
    formula: "|Δr| ≤ path",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.sphere(C-120,C-50,52,0);
        H.text('5 m',C-120,C-50,44,p.color?'#002147':p.text);
        H.arrow(C-10,C+45,C+180,C-140,p.pos,20);
        H.text('30°',C+120,C+20,56,p.neg);
    }
});
