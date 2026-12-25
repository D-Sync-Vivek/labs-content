BADGE.create({
    title: "Wave Spotter",
    chapter: 14,
    topic: 1,
    class: 11,
    subject: "Physics",
    backLines: ["Transverse and", "Longitudinal Waves"],
    formula: "v = λν",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        var f=function(a,n,y,ph){return Array.from({length:61},function(_,i){var x=i/60;
        return [C-185+x*370,y-a*Math.sin(x*6.2832*n+(ph||0))];});};
        H.line(f(48,2,C-120),p.white,13);
        for (var i=0;i<13;i++) H.sphere(C-180+i*30+13*Math.sin(i*1.05),C+25,13,i===6?2:0);
        H.arrow(C-70,C-205,C+90,C-205,p.pos,13);
    }
});
