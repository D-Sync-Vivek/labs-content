BADGE.create({
    title: "Projectile Pro",
    chapter: 3,
    topic: 8,
    class: 11,
    subject: "Physics",
    backLines: ["Projectile", "Motion"],
    formula: "R = u² sin 2θ / g",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        var q=[];
        for(var i=0;i<=30;i++){var t=i/30;
        q.push([C-185+t*370,C+50-4*t*(1-t)*190]);} H.line([[C-200,C+62],[C+200,C+62]],p.white,8);
        H.line(q,p.line,14);
        H.sphere(C,C-140,28,0);
        H.arrow(C+10,C-140,C+130,C-140,p.neg,13);
        H.arrow(C,C-110,C,C,p.pos,13);
    }
});
