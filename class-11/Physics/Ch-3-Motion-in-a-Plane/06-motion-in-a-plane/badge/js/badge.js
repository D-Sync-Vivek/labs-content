BADGE.create({
    title: "Path Tracer",
    chapter: 3,
    topic: 6,
    class: 11,
    subject: "Physics",
    backLines: ["Motion in", "a Plane"],
    formula: "v = dr/dt",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        var q=[];
        for(var i=0;i<=30;i++){var t=i/30;
        q.push([C-190+t*380,C+40-Math.sin(t*3.1)*150]);} H.line(q,p.line,15);
        H.arrow(C-75,C-85,C+75,C-175,p.pos,15);
        H.sphere(C-75,C-88,24,0);
    }
});
