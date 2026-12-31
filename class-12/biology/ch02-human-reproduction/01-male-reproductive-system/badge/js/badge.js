BADGE.create({
  subject:'Biology',
  title:'MALE REPRODUCTIVE SYSTEM',chapter:2,topic:1,backLines:['HUMAN REPRODUCTION'],
  formula:'Testes · Ducts · Glands',particles:'mixed',
  emblem(ctx,p,H){
    const c=H.C;
    for(const side of [-1,1]){
      H.sphere(c+side*35,c+37,20,1);
      H.line([[c+side*35,c+16],[c+side*50,c-50],[c,c-22],[c,c+10]],p.line,8);
    }
  }
});
