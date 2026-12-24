BADGE.create({
    title: "Zigzag Navigator",
    chapter: 12,
    topic: 7,
    class: 11,
    subject: "Physics",
    backLines: ["Mean Free", "Path"],
    formula: "λ = 1/(√2 nπd²)",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-180,C+30],[C-95,C-110],[C-25,C-5],[C+45,C-140]],p.pos,13);
        H.arrow(C+45,C-140,C+165,C-15,p.pos,15);
        [[C-95,C-145],[C-25,C+32],[C+45,C-175],[C+100,C+30],[C-150,C-60]].forEach(function(q){H.sphere(q[0],q[1],22,2);});
        H.sphere(C-180,C+30,20,1);
    }
});
