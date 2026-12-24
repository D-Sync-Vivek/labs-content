BADGE.create({
    title: "Plane Solver",
    chapter: 3,
    topic: 7,
    class: 11,
    subject: "Physics",
    backLines: ["Constant a", "in a Plane"],
    formula: "r = ut + ½at²",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-190,C+60],[C+195,C+60]],p.white,8);
        H.line([[C-190,C+60],[C-190,C-170]],p.white,8);
        var q=[];
        for(var i=0;i<=30;i++){var t=i/30;
        q.push([C-185+t*340,C+55-t*t*200]);} H.line(q,p.line,15);
        H.sphere(C+45,C+60,22,0);
        H.sphere(C-190,C-38,22,0);
        H.sphere(C+45,C-38,28,0);
    }
});
