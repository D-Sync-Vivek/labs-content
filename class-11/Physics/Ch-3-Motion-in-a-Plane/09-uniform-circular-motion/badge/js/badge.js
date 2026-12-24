BADGE.create({
    title: "Circle Champion",
    chapter: 3,
    topic: 9,
    class: 11,
    subject: "Physics",
    backLines: ["Uniform", "Circular Motion"],
    formula: "a = v²/R = ω²R",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        var q=[];
        for(var i=0;i<=48;i++){var t=i/48*6.2832;
        q.push([C+Math.cos(t)*125,C-50+Math.sin(t)*125]);} H.line(q,p.white,10);
        H.sphere(C+88,C-138,28,0);
        H.arrow(C+80,C-128,C+12,C-60,p.pos,15);
        H.arrow(C+80,C-145,C-20,C-235,p.neg,15);
    }
});
