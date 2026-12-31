(function(){
  'use strict';
  const L=LAB3D,V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const mat=color=>new THREE.MeshStandardMaterial({color,roughness:.75,side:THREE.DoubleSide});
  const green=mat(0x568f51),pink=mat(0xe38bac),cream=mat(0xf5d37c),gold=mat(0xe5a642);
  const sphere=new THREE.SphereGeometry(1,20,14);
  function mesh(parent,geometry,material,x,y,z){
    const obj=new THREE.Mesh(geometry,material);obj.position.set(x,y,z);parent.add(obj);return obj;
  }
  function oval(parent,material,x,y,z,a,b,c){
    const obj=mesh(parent,sphere,material,x,y,z);obj.scale.set(a,b,c);return obj;
  }
  function tube(parent,material,points,r){
    return mesh(parent,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),24,r,8,false),material,0,0,0);
  }
  function garden(stage){
    const group=new THREE.Group();
    const ground=mesh(group,new THREE.PlaneGeometry(100,100),mat(0xb4d29e),0,-.12,0);
    ground.rotation.x=-Math.PI/2;
    const sky=new THREE.Mesh(new THREE.SphereGeometry(75,24,12),
      new THREE.MeshBasicMaterial({color:0xd1eafa,side:THREE.BackSide}));
    group.add(sky);
    const hills=new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,8),
      new THREE.MeshBasicMaterial({color:0x9fc99a}),24);
    const obj=new THREE.Object3D();
    for(let i=0;i<24;i++){
      const a=i*Math.PI*2/24;
      obj.position.set(Math.cos(a)*24,0,Math.sin(a)*24);obj.scale.set(5,2+Math.sin(i)*.8,5);
      obj.updateMatrix();hills.setMatrixAt(i,obj.matrix);
    }
    hills.computeBoundingSphere();group.add(hills);stage.add(group,false);
  }
  function flower(parent,x,y,z){
    const f=new THREE.Group();f.position.set(x,y,z);parent.add(f);
    tube(f,green,[V(0,-1.1,0),V(-.05,-.55,0),V(0,0,0)],.035);
    const leaf=oval(f,green,-.20,-.66,0,.23,.07,.10);leaf.rotation.z=-.45;
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      const petal=oval(f,pink,Math.cos(a)*.25,.02,Math.sin(a)*.25,.21,.075,.14);
      petal.rotation.y=-a;
    }
    oval(f,cream,0,.06,0,.17,.11,.17);
    tube(f,green,[V(0,.08,0),V(0,.28,0),V(0,.39,0)],.034);
    oval(f,green,0,.40,0,.085,.045,.085);
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2;
      const xx=Math.cos(a)*.18,zz=Math.sin(a)*.18;
      tube(f,cream,[V(xx*.6,.08,zz*.6),V(xx,.25,zz)],.018);
      oval(f,gold,xx,.26,zz,.055,.075,.045);
    }
    return f;
  }
  function bee(parent){
    const b=new THREE.Group();parent.add(b);
    oval(b,gold,0,0,0,.15,.095,.09);
    const stripe=mat(0x493c30);
    for(const x of [-.06,.025])oval(b,stripe,x,0,0,.027,.097,.092);
    oval(b,stripe,-.14,.01,0,.066,.066,.067);
    const eye=mat(0x211c27),glint=mat(0xfff4d8);
    for(const side of [-1,1]){
      oval(b,eye,-.17,.025,side*.049,.039,.045,.026);
      oval(b,glint,-.185,.043,side*.068,.011,.012,.009);
    }
    const wing=mat(0xdcecf1);
    for(const z of [-.085,.085]){
      const w=oval(b,wing,-.01,.105,z,.105,.025,.067);w.rotation.x=z*4;
    }
    return b;
  }
  const defs=[
    ['Compare pollination types','Compare autogamy, geitonogamy and xenogamy.',
      'Autogamy transfers pollen within one flower. Geitonogamy occurs between flowers of one plant. Xenogamy occurs between different plants of the same species.'],
    ['Explore pollinating agents','Observe pollen transport by an insect, wind or water.',
      'Insects can carry pollen on their bodies. Wind carries light pollen in many grasses. Water pollination occurs in some aquatic plants.'],
    ['Observe pollen–pistil interaction','Follow compatible pollen as it germinates on the stigma.',
      'Compatible pollen can germinate on the stigma. The pollen tube grows through the style toward an ovule in the ovary.']
  ];
  defs.forEach(([title,objective,why],i)=>LAB.experiment({
    id:'e'+(i+1),title,objective,
    controls:i<2?[{id:'mode',type:'seg',label:i===0?'Transfer type':'Agent',value:'0',
      options:(i===0?['Autogamy','Geitonogamy','Xenogamy']:['Insect','Wind','Water']).map((label,n)=>({id:String(n),label}))}]:[],
    stages:[{name:'Locate source',dur:1},{name:'Transfer pollen',dur:3},{name:'Observe outcome',dur:1.2}],
    view:{target:[0,.8,0],dist:5.1,theta:.2,phi:1.25,minDist:2.4,maxDist:10},
    note:'Schematic pollen movement · magnified for visibility',
    build(stage){
      garden(stage);
      const scene=new THREE.Group();stage.root.add(scene);
      let sourceLabel=null,recipientLabel=null;
      if(i<2){
        for(const x of [-.95,0,.95])flower(scene,x,1.0,0);
        sourceLabel=stage.label('Source flower',V(-.95,1.4,0),{side:'L'});
        recipientLabel=stage.label('Recipient flower',V(.95,1.4,0),{side:'R'});
      }else{
        tube(scene,green,[V(0,.25,0),V(0,.9,0),V(0,1.6,0)],.09);
        oval(scene,green,0,.43,0,.31,.27,.24);
        oval(scene,pink,0,1.67,0,.24,.11,.20);
        stage.label('Stigma',V(.18,1.68,0),{side:'R'});
        stage.label('Style',V(0,1.05,0),{side:'L'});
        stage.label('Ovary',V(.26,.43,0),{side:'R'});
        oval(scene,cream,.08,.44,.19,.12,.16,.09);
      }
      const grains=new THREE.Group();scene.add(grains);
      for(let n=0;n<7;n++)oval(grains,gold,Math.sin(n*2)*.09,Math.cos(n*2)*.07,0,.025,.025,.025);
      const carrier=bee(scene);
      const water=mesh(scene,new THREE.PlaneGeometry(2.8,.65),
        mat(0x82bccc),0,.66,0);
      water.rotation.x=-Math.PI/2;
      const branch=tube(scene,green,[V(-.95,-.1,0),V(-.95,.06,0),V(0,.13,0),V(.95,-.1,0)],.04);
      const path=new THREE.CatmullRomCurve3([V(0,1.73,.12),V(.08,1.15,.12),V(.08,.45,.26)]);
      const tubeModel=mesh(scene,new THREE.TubeGeometry(path,32,.025,8,false),gold,0,0,0);
      return {animateFrame(S){return S.s<2;},apply(S){
        const t=L.clamp((S.s+S.p-1)/1,0,1);
        const mode=Number(S.c.mode||0);
        carrier.visible=i===1&&mode===0;
        water.visible=i===1&&mode===2;
        branch.visible=i===0&&mode===1;
        tubeModel.visible=i===2&&t>.02;
        tubeModel.geometry.setDrawRange(0,Math.floor(t*32)*8*6);
        if(i===2){grains.position.set(0,1.78,.12);return;}
        const sameFlower=i===0&&mode===0;
        sourceLabel.set(sameFlower?'Same flower':'Source flower');
        recipientLabel.show=!sameFlower;
        recipientLabel.set(i===1?'Recipient flower':mode===1?'Same plant':'Different plant');
        const startX=-.77, endX=sameFlower?-.95:.95;
        const x=startX+(endX-startX)*t;
        const arc=Math.sin(t*Math.PI);
        const y=1.26+.14*t+arc*(i===1&&mode===2?.04:sameFlower?.16:.42);
        const z=.08*(1-t);
        grains.position.set(x,y,z);
        carrier.position.set(x+.10,y+.08,z);
        carrier.rotation.y=Math.PI;
        carrier.visible=i===1&&mode===0&&t<.94;
      },info(S){
        const mode=Number(S.c.mode||0);
        return {readings:i<2?[['Process',i===0?['Autogamy','Geitonogamy','Xenogamy'][mode]:['Insect','Wind','Water'][mode]]]:
          [['Pollen','Compatible'],['Destination','Ovule']],
          obs:S.s===0?'Press Play to begin the observation.':S.s===1?'Watch the pollen move through the model.':'Compare the outcome with the explanation.',
          eq:['Anther → stigma','Pollen transport → stigma','Stigma → style → ovule'][i],why,notice:objective};
      }};
    }
  }));
})();
