BADGE.create({
    title: "Frame Shifter",
    chapter: 2,
    topic: 5,
    class: 11,
    subject: "Physics",
    backLines: ["Relative", "Velocity"],
    formula: "vAB = vA − vB",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.sphere(C-90,C-85,46,0);
        H.sphere(C+90,C+5,46,0);
        H.text('A',C-90,C-85,54,p.color?'#002147':p.text);
        H.text('B',C+90,C+5,54,p.color?'#002147':p.text);
        H.arrow(C-35,C-85,C+190,C-85,p.pos,15);
        H.arrow(C+35,C+5,C-150,C+5,p.neg,15);
    }
});
