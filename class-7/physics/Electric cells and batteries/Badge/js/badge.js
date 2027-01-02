BADGE.create({
  title: 'ELECTRIC CELLS & BATTERIES',
  class: 7,
  subject: 'PHYSICS',
  chapter: 6,
  topic: 1,
  backLines: ['Cells Connected', 'to Make Batteries'],
  formula: 'Cells in Series',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C=H.C, cy=C-25;
    ctx.save();
    ctx.fillStyle='#244a78'; ctx.strokeStyle=p.line; ctx.lineWidth=12;
    ctx.beginPath(); ctx.roundRect(C-170,cy-95,340,190,24); ctx.fill(); ctx.stroke();
    for(var i=0;i<3;i++){
      var x=C-115+i*115;
      ctx.fillStyle='#d8e0e8'; ctx.strokeStyle='#f4d38a'; ctx.lineWidth=7;
      ctx.beginPath(); ctx.roundRect(x-36,cy-55,72,110,12); ctx.fill(); ctx.stroke();
      ctx.fillStyle='#f0c66e'; ctx.fillRect(x-14,cy-72,28,17);
      H.text('+',x,cy-8,38,'#b34b42',true);
      H.text('−',x,cy+32,35,'#244a78',true);
    }
    ctx.restore();
    H.line([[C-135,cy-115],[C-135,cy-160],[C+135,cy-160],[C+135,cy-115]],p.pos,9);
    H.line([[C-135,cy+115],[C-135,cy+160],[C+135,cy+160],[C+135,cy+115]],p.neg,9);
    ctx.save(); ctx.fillStyle='#f4d16d'; ctx.strokeStyle=p.line; ctx.lineWidth=9;
    ctx.beginPath(); ctx.arc(C,cy-220,42,0,Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(C-22,cy-180); ctx.lineTo(C-13,cy-160); ctx.lineTo(C+13,cy-160); ctx.lineTo(C+22,cy-180); ctx.stroke();
    ctx.restore();
    for(var a=0;a<8;a++){var q=a*Math.PI/4;H.line([[C+Math.cos(q)*53,cy-220+Math.sin(q)*53],[C+Math.cos(q)*75,cy-220+Math.sin(q)*75]],'#f4d16d',7);}
    H.text('BATTERY',C,cy+215,35,p.white,false);
    H.text('ELECTRIC CELLS',C,cy+265,25,p.white,false);
  }
});