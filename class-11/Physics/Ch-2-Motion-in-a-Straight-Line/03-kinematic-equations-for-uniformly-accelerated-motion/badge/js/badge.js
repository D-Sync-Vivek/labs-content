BADGE.create({
    title: "Kinematics Master",
    chapter: 2,
    topic: 3,
    class: 11,
    subject: "Physics",
    backLines: ["Kinematic", "Equations"],
    formula: "v² = u² + 2as",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-190,C+55],[C+190,C+55]],p.white,10);
        H.line([[C-190,C+55],[C-190,C-160]],p.white,10);
        H.line([[C-190,C-30],[C+170,C-30],[C+170,C+55]],p.neg,14);
        H.line([[C-190,C-30],[C+170,C-150],[C+170,C-30]],p.line,14);
        H.text('ut',C-10,C+15,64,p.neg);
        H.text('½at²',C+85,C-68,48,p.line);
    }
});
