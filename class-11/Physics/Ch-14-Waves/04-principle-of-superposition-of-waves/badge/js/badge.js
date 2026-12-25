BADGE.create({
    title: "Wave Adder",
    chapter: 14,
    topic: 4,
    class: 11,
    subject: "Physics",
    backLines: ["Superposition", "of Waves"],
    formula: "y = y₁ + y₂",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        var f=function(a,n,y,ph){return Array.from({length:61},function(_,i){var x=i/60;
        return [C-185+x*370,y-a*Math.sin(x*6.2832*n+(ph||0))];});};
        H.line(f(38,2,C-165),p.pos,11);
        H.line(f(38,2,C-75),p.neg,11);
        H.line(f(76,2,C+25),p.white,15);
    }
});
