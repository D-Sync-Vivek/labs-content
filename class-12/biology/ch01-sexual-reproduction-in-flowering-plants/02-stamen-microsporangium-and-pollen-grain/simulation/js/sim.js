/* Generalized anther and pollen sections. Views use different magnification scales. */
(function(){
  'use strict';
  const L=LAB3D,M=L.M,V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const material=(color,roughness=.62)=>new THREE.MeshStandardMaterial({color,roughness,side:THREE.DoubleSide});
  const gold=material(0xe6a344), goldDark=material(0xb86e2e), ivory=material(0xe8d4a3);
  const green=material(0x899851), pink=material(0xd38287);
  const ball=new THREE.SphereGeometry(1,28,18);
  function mesh(parent,geometry,mat,x,y,z){
    const m=new THREE.Mesh(geometry,mat);m.position.set(x,y,z);parent.add(m);return m;
  }
  const box=(o,w,h,d,m,x,y,z)=>mesh(o,new THREE.BoxGeometry(w,h,d),m,x,y,z);
  const ellipsoid=(o,m,x,y,z,sx,sy,sz)=>{
    const v=mesh(o,ball,m,x,y,z);v.scale.set(sx,sy,sz);return v;
  };
  let station;
  const roomBox=new THREE.BoxGeometry(1,1,1);
  function roomBatch(parent,color,boxes){
    const batch=new THREE.InstancedMesh(roomBox,new THREE.MeshBasicMaterial({color}),boxes.length);
    const transform=new THREE.Object3D();
    boxes.forEach(([w,h,d,x,y,z],i)=>{
      transform.scale.set(w,h,d);transform.position.set(x,y,z);
      transform.updateMatrix();batch.setMatrixAt(i,transform.matrix);
    });
    batch.computeBoundingSphere();parent.add(batch);
  }
  function backdrop(stage){
    if(!station){
      station=new THREE.Group();
      const room=new THREE.Group();room.name='Microscopy room';station.add(room);
      roomBatch(room,0xdcebdc,[
        [24,.16,24,0,-.25,0],[24,.16,24,0,12,0],
        [24,12,.16,0,6,-12],[24,12,.16,0,6,12],
        [.16,12,24,-12,6,0],[.16,12,24,12,6,0]
      ]);
      roomBatch(room,0xa7c9b5,[
        [22,3,.10,0,3,-11.85],[22,3,.10,0,3,11.85],
        [.10,3,22,-11.85,3,0],[.10,3,22,11.85,3,0]
      ]);
      const trim=[], lights=[], cabinets=[];
      for(const side of [-1,1]){
        trim.push([24,.13,.22,0,1.48,side*11.83],[.22,.13,24,side*11.83,1.48,0]);
        for(const x of [-8,-4,0,4,8]){
          trim.push([.12,3,.16,x,3,side*11.7],[.16,3,.12,side*11.7,3,x]);
        }
        for(const x of [-7,0,7]){
          lights.push([2.6,.06,.42,x,11.87,side*6]);
          cabinets.push([1.75,1.2,.55,x,.6,side*11.48],[.55,1.2,1.75,side*11.48,.6,x]);
        }
      }
      roomBatch(room,0x789b87,trim);
      roomBatch(room,0xf5f3d8,lights);
      roomBatch(room,0xb2c6a9,cabinets);
      // Soft botanical canopy silhouettes around the room.
      const foliage=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,5),new THREE.MeshBasicMaterial({color:0x91ba96}),48);
      const leaf=new THREE.Object3D();let index=0;
      for(const side of [-1,1])for(let i=0;i<12;i++){
        const position=-10+i*1.8;
        leaf.scale.set(1.15,.48,.12);leaf.position.set(position,2.1+Math.sin(i*2)*.25,side*11.65);
        leaf.rotation.z=Math.sin(i)*.4;leaf.updateMatrix();foliage.setMatrixAt(index++,leaf.matrix);
        leaf.scale.set(.12,.48,1.15);leaf.position.set(side*11.65,2.1+Math.sin(i*2)*.25,position);
        leaf.updateMatrix();foliage.setMatrixAt(index++,leaf.matrix);
      }
      foliage.computeBoundingSphere();room.add(foliage);
      const frame=material(0x839d89), wood=material(0xd3b28b);
      box(station,8,.14,5,wood,0,-.077,-.25);
      box(station,2.1,.12,.10,frame,0,.97,-2.32);
      box(station,.09,.95,.10,frame,-1,.48,-2.32);
      box(station,.09,.95,.10,frame,1,.48,-2.32);
      const title=M.textPlate('BOTANICAL MICROSCOPY',{w:1.7,size:32,bg:'#465960',color:'#f0ece0'});
      title.position.set(0,.79,-2.23);station.add(title);
      box(station,3.49,.19,2.76,frame,0,.11,.02);
      box(station,3.31,.03,2.59,material(0xa8b9aa),0,.22,.02);
    }
    stage.add(station.clone(true),false);
  }
  function disc(parent,r,depth,mat,x,y,z){
    const m=mesh(parent,new THREE.CylinderGeometry(r,r,depth,50),mat,x,y,z);
    m.rotation.x=Math.PI/2;return m;
  }
  function stamen(stage,group){
    const stalk=new THREE.CatmullRomCurve3([V(-.11,.30,0),V(-.1,.67,0),V(.03,.99,0),V(0,1.28,0)]);
    mesh(group,new THREE.TubeGeometry(stalk,20,.045,10,false),green,0,0,0);
    ellipsoid(group,ivory,0,1.54,0,.17,.45,.17);
    const lobes=[-1,1].map(side=>{
      const holder=new THREE.Group();group.add(holder);
      for(const z of [-.145,.145])ellipsoid(holder,z<0?goldDark:gold,0,1.59,z,.27,.51,.21);
      return {holder,side};
    });
    const sacGroup=new THREE.Group();group.add(sacGroup);
    for(const x of [-.33,.33])for(const y of [1.36,1.84]){
      disc(sacGroup,.204,.10,goldDark,x,y,.12);disc(sacGroup,.15,.10,ivory,x,y,.146);
    }
    stage.label('Filament',V(-.05,.75,.03),{side:'L'});
    stage.label('Anther lobes',V(.43,1.94,.13),{side:'R'});
    const label=stage.label('Four microsporangia',V(.33,1.36,.24),{side:'R',prio:5});
    return m=>{
      lobes.forEach(({holder,side})=>{holder.position.x=side*(.28+.35*m.open);holder.visible=m.open<.98;});
      sacGroup.visible=m.open>.67;
      label.show=m.open>.67;
    };
  }
  const wallNames=['Epidermis','Endothecium','Middle layers','Tapetum'];
  const wallColors=[0xbd7748,0xe1a86e,0xe3c184,0xb76675];
  function micro(stage,group){
    const layers=wallColors.map((c,i)=>disc(group,.76-i*.112,.16,material(c),0,1.13,.034*i));
    const cavity=disc(group,.31,.16,material(0x514353),0,1.13,.153);
    const cells=[];
    for(let i=0;i<11;i++){
      const a=i*2.4,r=.045+.22*Math.sqrt(i/11);
      cells.push(ellipsoid(group,pink,Math.cos(a)*r,1.13+Math.sin(a)*r,.25,.046,.046,.028));
    }
    wallNames.forEach((name,i)=>{
      const r=.713-i*.109,angle=1.02+i*.24;
      stage.label(name,V(Math.cos(angle)*r,1.13+Math.sin(angle)*r,.18),{side:i%2?'R':'L',prio:4});
    });
    stage.label('Sporogenous tissue',V(.08,1.12,.28),{side:'R',prio:5});
    return m=>{
      layers.forEach((layer,i)=>{
        layer.position.z=.034*i+(m.open*.12*i);
        layer.material.emissive.setHex(wallColors[i]);
        layer.material.emissiveIntensity=m.selected===String(i)?.30:0;
      });
      // Keep the inner cavity and tissue in front of the innermost wall.
      const offset=m.open*.36;
      cavity.position.z=.153+offset;
      cells.forEach(x=>{x.position.z=.25+offset;});
    };
  }
  function pollen(stage,group){
    const shell=ellipsoid(group,gold,0,1.15,0,.69,.65,.59);
    const section=new THREE.Group();group.add(section);
    disc(section,.67,.21,goldDark,0,1.15,0);
    disc(section,.565,.13,ivory,0,1.15,.101);
    disc(section,.48,.10,pink,0,1.15,.17);
    const pore=mesh(section,new THREE.TorusGeometry(.083,.013,8,24),ivory,.56,1.39,.153);
    pore.scale.y=.83;
    // Overlay exposed intine at a schematic gap in the exine at the rim.
    disc(section,.073,.025,ivory,.56,1.39,.155);
    ellipsoid(section,material(0xe9b0ab),-.115,1.24,.227,.127,.092,.028);
    ellipsoid(section,material(0x8f5066),.15,1.04,.23,.10,.05,.025);
    const labels=[
      stage.label('Exine',V(-.57,1.48,.15),{side:'L'}),
      stage.label('Intine',V(-.42,.79,.17),{side:'L'}),
      stage.label('Germ pore · thin or absent exine',V(.56,1.39,.17),{side:'R',prio:5}),
      stage.label('Vegetative cell',V(-.115,1.24,.26),{side:'R'}),
      stage.label('Generative cell',V(.15,1.04,.26),{side:'R'})
    ];
    return m=>{
      const open=m.open>.50;
      shell.visible=!open;section.visible=open;
      shell.rotation.y=.65*m.open;
      labels.forEach(l=>{l.show=open;});
    };
  }
  const defs=[
    {title:'Inspect the stamen',aim:'Follow the filament to the anther, then reveal the arrangement of the four pollen sacs.',
      why:'The filament supports the anther. In the typical model each of the two anther lobes contains two microsporangia.',
      notice:'A microsporangium is a developing pollen sac. Separate lobes in the model to see how the sacs are arranged.'},
    {title:'Section a microsporangium',aim:'Inspect the wall of one developing pollen sac, from the outer layer to the sporogenous tissue.',
      controls:[{id:'layer',type:'seg',label:'Highlight a wall layer',value:'3',options:wallNames.map((label,i)=>({id:String(i),label}))}],
      why:'From outside in, the wall contains the epidermis, endothecium, middle layers, and tapetum. The tapetum supports developing pollen.',
      notice:'The wall layers and sporogenous tissue are distinct. The section depicts a developing sac before mature pollen is released.'},
    {title:'Examine a pollen grain',aim:'Open the pollen grain section and identify the exine, intine, and germ pore.',
      why:'The tough outer exine contains sporopollenin. The inner intine contains cellulose and pectin.',
      notice:'The germ pore is an aperture where exine is thin or absent. The pollen tube can emerge there during germination. This diagram shows a two-celled pollen grain.'}
  ];
  defs.forEach((def,i)=>LAB.experiment({
    id:'e'+(i+1),title:def.title,objective:def.aim,controls:def.controls,
    stages:[{name:'Position the specimen',dur:.85},{name:'Reveal the section',dur:2.3},{name:'Identify the structures',dur:1.3}],
    view:{target:[0,1.13,0],dist:4.9,theta:.11,phi:1.30,minDist:2.3,maxDist:10},
    note:'Generalized models · views use different scales',
    build(stage){
      backdrop(stage);
      const group=new THREE.Group();stage.root.add(group);
      const draw=[stamen,micro,pollen][i](stage,group);
      stage.shadows(group);let sounded=false;
      return {animateFrame(S){return S.s<2;},apply(S){
        const open=L.smooth(L.clamp((S.s+S.p-.18)/1.82,0,1));
        draw({open,selected:S.c.layer});group.position.y=.20*(1-L.clamp(S.s+S.p,0,1));
        if(S.s>=2&&!sounded)BenchAudio.meter();sounded=S.s>=2;
      },info(S){
        const readings=i===0?[['Filament','Supports anther'],['Anther lobes','2'],['Microsporangia','4 in this model']]:
          i===1?[['Highlighted layer',wallNames[Number(S.c.layer)]],['Outer wall','Epidermis'],['Innermost wall','Tapetum'],['Inside the sac','Sporogenous tissue']]:
            [['Exine','Outer wall'],['Intine','Inner wall'],['Germ pore','Aperture in exine'],['Model stage','Two-celled pollen']];
        return {readings,obs:S.s===0?'Press Play to position the specimen and reveal the structures.':S.s===1?'The model is opening to reveal the section.':'Use the labels and compare the structures in the section.',
          eq:i===0?'Stamen = filament + anther':i===1?'Outside → inside: epidermis → endothecium → middle layers → tapetum':'Outside → inside: exine → intine → cells',
          why:def.why,notice:def.notice};
      }};
    }
  }));
})();
