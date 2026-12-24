BADGE.create({
    title: "Air Reader",
    chapter: 9,
    topic: 3,
    class: 11,
    subject: "Physics",
    backLines: ["Atmosphere", "and Gauge"],
    formula: "P = Pa + ρgh",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        const ci=(x,y,r,a,b,q=1)=>Array.from({length:49},(_,i)=>[x+Math.cos(a+(b-a)*i/48)*r,y+Math.sin(a+(b-a)*i/48)*r*q]);
        H.line([[C-75,C-150],[C-75,C-15]],p.line,30);
        H.line([[C+75,C-150],[C+75,C-15]],p.line,30);
        H.line(ci(C,C-15,75,0,Math.PI),p.line,30);
        H.line([[C+75,C-105],[C+75,C-15]],p.neg,17);
        H.line([[C-75,C-45],[C-75,C-15]],p.neg,17);
        H.line(ci(C,C-15,75,0,Math.PI),p.neg,17);
    }
});
