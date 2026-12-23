BADGE.create({
    title: "What a Tissue Is",
    chapter: 3,
    topic: 1,
    class: 9,
    subject: "Biology",
    backLines: [
        "What a Tissue Is",
        "Cells Working Together"
    ],
    formula: "CELLS → TISSUE",
    particles: "mixed",

    emblem: function(ctx, p, H) {
        var C = H.C;
        var r, c, x, y;

        // A sheet of similar cells joined together (honeycomb grid)
        for (r = 0; r < 4; r++) {
            for (c = 0; c < 4; c++) {
                x = C - 150 + c * 100 + (r % 2 ? 50 : 0) - 25;
                y = C - 135 + r * 90;
                H.line([
                    [x - 45, y - 40], [x + 45, y - 40], [x + 45, y + 40],
                    [x - 45, y + 40], [x - 45, y - 40]
                ], p.line, 6);
                H.sphere(x, y, 14, (r + c) % 2 ? 1 : -1);
            }
        }
    }
});
