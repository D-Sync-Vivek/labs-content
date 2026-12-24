BADGE.create({
    title: "Orbit Reader",
    chapter: 7,
    topic: 1,
    class: 11,
    subject: "Physics",
    backLines: ["Kepler's", "Laws"],
    formula: "T² ∝ a³",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        const ci=(x,y,r,a,b,q=1)=>Array.from({length:49},(_,i)=>[x+Math.cos(a+(b-a)*i/48)*r,y+Math.sin(a+(b-a)*i/48)*r*q]);
        H.line(ci(C,C-55,180,0,6.2832,.6),p.white,11);
        H.sphere(C-110,C-55,40,0);
        H.sphere(C+150,C-114,20,0);
        H.line([[C-110,C-55],[C+150,C-114]],p.neg,9);
    }
});
