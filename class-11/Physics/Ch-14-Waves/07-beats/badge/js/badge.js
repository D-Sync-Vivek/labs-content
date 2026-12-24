BADGE.create({
    title: "Beat Counter",
    chapter: 14,
    topic: 7,
    class: 11,
    subject: "Physics",
    backLines: ["Beats"],
    formula: "beats = |ν₁ − ν₂|",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        var e=function(s){return Array.from({length:61},function(_,i){var x=i/60;
        return [C-190+x*380,C-60-s*105*Math.abs(Math.cos(x*9.425))];});};
        H.line(Array.from({length:241},function(_,i){var x=i/240;
        return [C-190+x*380,C-60-100*Math.cos(x*9.425)*Math.sin(x*150)];}),p.white,6);
        H.line(e(1),p.pos,10);
        H.line(e(-1),p.pos,10);
    }
});
