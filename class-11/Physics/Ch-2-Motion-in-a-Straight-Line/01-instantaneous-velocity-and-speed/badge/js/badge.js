BADGE.create({
    title: "Instant Tracker",
    chapter: 2,
    topic: 1,
    class: 11,
    subject: "Physics",
    backLines: ["Instantaneous", "Velocity"],
    formula: "v = dx/dt",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        var q=[];
        for(var i=0;i<=30;i++){var t=i/30;
        q.push([C-200+t*400,C+50-Math.pow(t,3)*210]);} H.line([[C-200,C+60],[C+205,C+60]],p.white,8);
        H.line(q,p.line,16);
        H.line([[C-20,C+62],[C+175,C-128]],p.pos,12);
        H.sphere(C+74,C-32,24,0);
    }
});
