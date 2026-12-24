BADGE.create({
    title: "State Navigator",
    chapter: 11,
    topic: 6,
    class: 11,
    subject: "Physics",
    backLines: ["State Variables", "Equation of State"],
    formula: "PV = μRT",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-175,C-190],[C-175,C+65],[C+185,C+65]],p.white,8);
        for (var k=0;k<3;k++) (function(q){ H.line(Array.from({length:31},(_,i)=>{var x=.16+i/30*.84;
        return [C-175+x*345,C+60-Math.min(235,q/x)];}),[p.neg,p.line,p.pos][k],11);
        })([26,50,82][k]);
    }
});
