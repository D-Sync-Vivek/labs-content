BADGE.create({
    title: "Dimension Explorer",
    chapter: 1,
    topic: 4,
    class: 11,
    subject: "Physics",
    backLines: ["Dimensions of", "Physical Quantities"],
    formula: "[M L T⁻²]",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        [['M',p.pos,-150],['L',p.neg,0],['T',p.line,150]].forEach(function(q){var x=C+q[2],s=62;
        H.line([[x-s,C-110],[x+s,C-110],[x+s,C+14],[x-s,C+14],[x-s,C-110]],q[1],12);
        H.text(q[0],x,C-46,92,q[1]);});
    }
});
