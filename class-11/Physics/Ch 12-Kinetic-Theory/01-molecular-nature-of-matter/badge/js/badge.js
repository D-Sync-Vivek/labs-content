BADGE.create({
    title: "Molecule Scout",
    chapter: 12,
    topic: 1,
    class: 11,
    subject: "Physics",
    backLines: ["Molecular Nature", "of Matter"],
    formula: "d ≈ 0.3 nm",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        for (var i=0;i<9;i++) H.sphere(C-160+(i%3)*42,C-115+Math.floor(i/3)*42,17,0);
        [[C-15,C-20],[C+28,C-8],[C+8,C-62],[C+52,C-48]].forEach(function(q){H.sphere(q[0],q[1],17,2);});
        [[C+120,C-130],[C+165,C-60],[C+125,C+10]].forEach(function(q){H.sphere(q[0],q[1],17,1);});
    }
});
