BADGE.create({
    title: "Orbit Pilot",
    chapter: 7,
    topic: 7,
    class: 11,
    subject: "Physics",
    backLines: ["Earth", "Satellites"],
    formula: "v = √(GM/r)",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        const ci=(x,y,r,a,b,q=1)=>Array.from({length:49},(_,i)=>[x+Math.cos(a+(b-a)*i/48)*r,y+Math.sin(a+(b-a)*i/48)*r*q]);
        H.sphere(C,C-55,62,0);
        H.line(ci(C,C-55,185,0,6.2832,.5),p.white,10);
        H.line([[C+95,C-148],[C+165,C-118]],p.neg,24);
        H.sphere(C+130,C-133,20,0);
    }
});
