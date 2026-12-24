BADGE.create({
    title: "Circle Reader",
    chapter: 13,
    topic: 3,
    class: 11,
    subject: "Physics",
    backLines: ["SHM and", "Circular Motion"],
    formula: "time = θ/360° × T",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line(Array.from({length:49},function(_,i){var a=i/48*6.2832;
        return [C+100*Math.cos(a),C-85+100*Math.sin(a)];}),p.white,11);
        H.line([[C-150,C+62],[C+150,C+62]],p.line,11);
        H.arrow(C,C-85,C+66,C-150,p.pos,14);
        H.line([[C+72,C-140],[C+72,C+45]],p.neg,8);
        H.sphere(C+72,C-155,21,2);
        H.sphere(C+72,C+62,21,0);
    }
});
