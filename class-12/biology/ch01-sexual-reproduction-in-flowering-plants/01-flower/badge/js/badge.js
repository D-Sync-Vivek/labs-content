BADGE.create({
  subject:'Biology',
  title:'FLOWER STRUCTURE',chapter:1,topic:1,backLines:['FOUR FLORAL WHORLS'],
  formula:'Sepals · Petals · Stamens · Pistil',particles:'mixed',
  emblem(ctx,p,H){
    const c=H.C;
    for(let i=0;i<5;i++){
      const a=i*2*Math.PI/5-Math.PI/2;
      H.sphere(c+46*Math.cos(a),c+46*Math.sin(a),26,1);
    }
    H.sphere(c,c,20,-1);
  }
});
