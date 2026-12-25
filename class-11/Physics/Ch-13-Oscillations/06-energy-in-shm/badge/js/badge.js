BADGE.create({
    title: "Energy Swapper",
    chapter: 13,
    topic: 6,
    class: 11,
    subject: "Physics",
    backLines: ["Energy", "in SHM"],
    formula: "E = ½kA²",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line(Array.from({length:41},function(_,i){var x=-1+i/20;
        return [C+x*165,C+55-215*x*x];}),p.white,13);
        H.line([[C-135,C-90],[C+135,C-90]],p.line,10);
        H.line([[C+66,C+18],[C+66,C-78]],p.pos,16);
        H.sphere(C+66,C+5,24,2);
    }
});
