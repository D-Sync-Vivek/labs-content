BADGE.create({
    title: "Cooling Champion",
    chapter: 10,
    topic: 9,
    class: 11,
    subject: "Physics",
    backLines: ["Newton's Law", "of Cooling"],
    formula: "dT/dt = −k(T − Ts)",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-180,C-185],[C-180,C+65],[C+185,C+65]],p.white,8);
        H.line(Array.from({length:41},(_,k)=>[C-170+k*8.5,C+25-190*Math.exp(-k/11)]),p.pos,15);
        H.line([[C-170,C+38],[C-110,C+38]],p.neg,9);
        H.line([[C-80,C+38],[C-20,C+38]],p.neg,9);
        H.line([[C+10,C+38],[C+70,C+38]],p.neg,9);
        H.line([[C+100,C+38],[C+160,C+38]],p.neg,9);
    }
});
