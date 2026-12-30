/* Badge: Nutrition in Animals — ingestion, digestion, absorption and egestion. */
BADGE.create({
  title: 'NUTRITION IN ANIMALS',
  class: 7,
  subject: 'BIOLOGY',
  chapter: 9,
  topic: 1,
  backLines: ['Ingestion • Digestion', 'Absorption • Egestion'],
  formula: 'Food → Nutrients → Energy',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 25;
    // Oesophagus
    H.line([[C-5,cy-195],[C-5,cy-100]], '#e7bd83', 17);
    // Stomach
    ctx.save(); ctx.fillStyle='#c96b55'; ctx.strokeStyle=p.line; ctx.lineWidth=10;
    ctx.beginPath(); ctx.moveTo(C-5,cy-105);
    ctx.bezierCurveTo(C+105,cy-145,C+145,cy-40,C+75,cy+5);
    ctx.bezierCurveTo(C+35,cy+40,C-45,cy+15,C-35,cy-45);
    ctx.bezierCurveTo(C-55,cy-80,C-35,cy-95,C-5,cy-105);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Intestinal loops
    ctx.strokeStyle='#e9b56f'; ctx.lineWidth=17; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(C-90,cy+70);
    ctx.bezierCurveTo(C-145,cy+15,C+135,cy+15,C+95,cy+85);
    ctx.bezierCurveTo(C+55,cy+145,C-115,cy+115,C-85,cy+175);
    ctx.bezierCurveTo(C-50,cy+225,C+120,cy+190,C+100,cy+135); ctx.stroke(); ctx.restore();
    // Food pathway and nutrient droplets
    H.arrow(C-5,cy-235,C-5,cy-145,p.pos,11);
    H.arrow(C+85,cy+35,C+115,cy+80,p.pos,10);
    H.sphere(C+155,cy+105,12,1); H.sphere(C+180,cy+135,9,1); H.sphere(C+145,cy+160,8,1);
    H.text('INGESTION',C-155,cy-255,27,p.white,false);
    H.text('DIGESTION',C+145,cy-95,27,p.white,false);
    H.text('ABSORPTION',C-145,cy+225,25,p.white,false);
    H.text('EGESTION',C+145,cy+220,27,p.white,false);
  }
});
