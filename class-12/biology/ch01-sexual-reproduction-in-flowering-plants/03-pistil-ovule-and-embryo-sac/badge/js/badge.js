BADGE.create({
  subject:'Biology',
  title:'PISTIL AND OVULE',chapter:1,topic:3,backLines:['FLORAL REPRODUCTION'],
  formula:'Stigma · Style · Ovary',particles:'mixed',
  emblem(ctx,p,H){
    const c=H.C;
    H.sphere(c,c+26,39,1);
    H.line([[c,c+2],[c,c-68]],p.line,12);
    H.sphere(c,c-72,19,1);
    for(const x of [-13,13])H.sphere(c+x,c+26,10,1);
  }
});
