BADGE.create({
    title: "Expansion Expert",
    chapter: 10,
    topic: 4,
    class: 11,
    subject: "Physics",
    backLines: ["Thermal", "Expansion"],
    formula: "ΔL = αLΔT",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        const fl=(x,y,s)=>{H.line([[x,y-95*s],[x-32*s,y-48*s],[x-38*s,y-10*s],[x-18*s,y+8*s],[x+18*s,y+8*s],[x+38*s,y-10*s],[x+30*s,y-45*s],[x,y-95*s]],p.pos,11);};
        H.line([[C-170,C-105],[C+95,C-105]],p.line,38);
        H.arrow(C+105,C-105,C+195,C-105,p.neg,16);
        fl(C-105,C+55,.95);
        fl(C,C+55,.95);
        fl(C+95,C+55,.95);
    }
});
