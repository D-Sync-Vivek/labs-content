BADGE.create({
    title: "Formula Architect",
    chapter: 1,
    topic: 5,
    class: 11,
    subject: "Physics",
    backLines: ["Dimensional", "Formulae"],
    formula: "[G] = [M⁻¹L³T⁻²]",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.text('L³',C,C-120,130,p.line);
        H.line([[C-150,C-45],[C+150,C-45]],p.white,14);
        H.text('M T²',C,C+45,130,p.neg);
    }
});
