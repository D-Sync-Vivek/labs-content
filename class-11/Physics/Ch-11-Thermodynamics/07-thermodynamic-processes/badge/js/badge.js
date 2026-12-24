BADGE.create({
    title: "Process Pilot",
    chapter: 11,
    topic: 7,
    class: 11,
    subject: "Physics",
    backLines: ["Thermodynamic", "Processes"],
    formula: "PV^γ = const",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-175,C-190],[C-175,C+65],[C+185,C+65]],p.white,8);
        H.line(Array.from({length:31},(_,i)=>{var x=1+i/30*1.6;
        return [C-145+(x-1)*195,C+60-215/x];}),p.neg,12);
        H.line(Array.from({length:31},(_,i)=>{var x=1+i/30*1.6;
        return [C-145+(x-1)*195,C+60-215/Math.pow(x,1.9)];}),p.pos,12);
        H.line([[C-145,C-155],[C+165,C-155]],p.line,12);
        H.sphere(C-145,C-155,18,0);
    }
});
