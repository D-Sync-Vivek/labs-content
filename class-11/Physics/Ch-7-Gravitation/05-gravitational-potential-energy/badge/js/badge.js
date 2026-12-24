BADGE.create({
    title: "Energy Climber",
    chapter: 7,
    topic: 5,
    class: 11,
    subject: "Physics",
    backLines: ["Gravitational", "Energy"],
    formula: "U = −GMm/r",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line(Array.from({length:40},(_,i)=>{const x=.16+i/39*.84;return[C-190+x*380,C-150+22/x*1.45]}),p.neg,13);
        H.line([[C-190,C-150],[C+195,C-150]],p.white,9);
        H.sphere(C+20,C-86,28,0);
    }
});
