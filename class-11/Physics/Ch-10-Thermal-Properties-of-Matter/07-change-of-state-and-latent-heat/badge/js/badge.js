BADGE.create({
    title: "State Changer",
    chapter: 10,
    topic: 7,
    class: 11,
    subject: "Physics",
    backLines: ["Change of State", "Latent Heat"],
    formula: "Q = mL",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-180,C-185],[C-180,C+65],[C+185,C+65]],p.white,8);
        H.line([[C-175,C+45],[C-125,C-5],[C-50,C-5],[C+20,C-120],[C+130,C-120],[C+175,C-175]],p.pos,16);
    }
});
