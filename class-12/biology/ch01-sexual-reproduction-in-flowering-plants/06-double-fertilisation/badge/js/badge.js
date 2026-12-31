BADGE.create({
  subject:'Biology',
  title:'DOUBLE FERTILISATION',chapter:1,topic:6,backLines:['FLORAL REPRODUCTION'],
  formula:'Syngamy + triple fusion',particles:'mixed',
  emblem(ctx,p,H){
    const c=H.C;
    H.sphere(c-39,c-24,30,1);
    H.sphere(c+39,c-24,30,1);
    H.line([[c,c+65],[c,c+23],[c-39,c-6]],p.line,9);
    H.line([[c,c+23],[c+39,c-6]],p.line,9);
  }
});
