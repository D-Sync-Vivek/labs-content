BADGE.create({
  subject:'Biology',
  title:'FEMALE REPRODUCTIVE SYSTEM',chapter:2,topic:2,backLines:['HUMAN REPRODUCTION'],
  formula:'Ovaries · Uterine tubes · Uterus',particles:'mixed',
  emblem(ctx,p,H){
    const c=H.C;
    H.sphere(c,c+12,33,1);
    for(const side of [-1,1]){
      H.line([[c,c],[c+side*29,c-28],[c+side*67,c-22]],p.line,8);
      H.sphere(c+side*67,c-9,14,1);
    }
    H.line([[c,c+34],[c,c+70]],p.line,9);
  }
});
