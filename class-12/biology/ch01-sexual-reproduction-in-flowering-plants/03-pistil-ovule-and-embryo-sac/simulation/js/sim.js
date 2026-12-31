(function(){
  'use strict';
  const L=LAB3D, V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const mat=color=>new THREE.MeshStandardMaterial({color,roughness:.68,side:THREE.DoubleSide});
  const leaf=mat(0x6b9859), light=mat(0xb6cf80), cream=mat(0xf0d79b);
  const rose=mat(0xd88591), violet=mat(0x927ab3), blue=mat(0x729fc4);
  const sphere=new THREE.SphereGeometry(1,24,16);
  function add(parent,geometry,material,x,y,z){
    const object=new THREE.Mesh(geometry,material);
    object.position.set(x,y,z);parent.add(object);return object;
  }
  function oval(parent,material,x,y,z,a,b,c){
    const object=add(parent,sphere,material,x,y,z);
    object.scale.set(a,b,c);return object;
  }
  function tube(parent,material,points,r){
    return add(parent,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),24,r,10,false),material,0,0,0);
  }
  function backdrop(stage){
    const room=new THREE.Group();
    const cube=new THREE.BoxGeometry(1,1,1);
    function panel(color,items){
      const batch=new THREE.InstancedMesh(cube,new THREE.MeshBasicMaterial({color}),items.length);
      const transform=new THREE.Object3D();
      items.forEach(([a,b,c,x,y,z],i)=>{
        transform.scale.set(a,b,c);transform.position.set(x,y,z);
        transform.updateMatrix();batch.setMatrixAt(i,transform.matrix);
      });
      batch.computeBoundingSphere();room.add(batch);
    }
    panel(0xe3efdd,[[30,.1,30,0,-.3,0],[30,.1,30,0,12,0],
      [30,12,.1,0,6,-15],[30,12,.1,0,6,15],[.1,12,30,-15,6,0],[.1,12,30,15,6,0]]);
    const frames=[],panes=[],rails=[];
    for(const side of [-1,1]){
      for(const pos of [-10,-5,0,5,10]){
        panes.push([4.7,5,.04,pos,4,side*14.9],[.04,5,4.7,side*14.9,4,pos]);
        frames.push([.13,5.4,.1,pos-2.4,4,side*14.8],[.1,5.4,.13,side*14.8,4,pos-2.4]);
      }
      rails.push([30,.16,.12,0,1.4,side*14.8],[.12,.16,30,side*14.8,1.4,0]);
    }
    panel(0xbdddc9,panes);panel(0x87a98e,frames);panel(0xa6bea1,rails);
    const canopy=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,5),
      new THREE.MeshBasicMaterial({color:0x9bc49c}),48);
    const transform=new THREE.Object3D();let i=0;
    for(const side of [-1,1])for(let n=0;n<12;n++){
      const pos=-12+n*2.2;
      transform.scale.set(1.5,.65,.18);transform.position.set(pos,2+Math.sin(n)*.3,side*14.7);
      transform.updateMatrix();canopy.setMatrixAt(i++,transform.matrix);
      transform.scale.set(.18,.65,1.5);transform.position.set(side*14.7,2+Math.sin(n)*.3,pos);
      transform.updateMatrix();canopy.setMatrixAt(i++,transform.matrix);
    }
    canopy.computeBoundingSphere();room.add(canopy);stage.add(room,false);
    add(stage.root,new THREE.BoxGeometry(7,.15,5),mat(0xd5b68b),0,-.08,0);
    add(stage.root,new THREE.BoxGeometry(3.1,.15,2.5),mat(0x91af9b),0,.09,0);
    add(stage.root,new THREE.BoxGeometry(2.96,.04,2.36),mat(0xb9cfb9),0,.18,0);
  }
  function pistil(stage,g){
    oval(g,leaf,0,.62,0,.42,.43,.36);
    tube(g,light,[V(0,.87,0),V(-.05,1.3,0),V(0,1.78,0)],.09);
    oval(g,rose,0,1.86,0,.25,.13,.23);
    stage.label('Stigma',V(.17,1.9,0),{side:'R'});
    stage.label('Style',V(-.05,1.35,0),{side:'L'});
    stage.label('Ovary',V(.36,.65,0),{side:'R'});
    const inside=new THREE.Group();g.add(inside);
    oval(inside,cream,0,.62,.22,.32,.32,.10);
    for(const y of [.45,.65,.84])for(const x of [-.13,.13])oval(inside,leaf,x,y,.31,.075,.095,.055);
    const label=stage.label('Ovules',V(.13,.65,.37),{side:'L'});
    return open=>{inside.visible=open>.55;label.show=open>.55;};
  }
  function ovule(stage,g){
    tube(g,leaf,[V(-.62,.23,0),V(-.65,.59,0),V(-.45,.86,0),V(-.39,1.05,0)],.095);
    oval(g,light,0,1.15,0,.49,.70,.32);
    const section=new THREE.Group();g.add(section);
    oval(section,cream,0,1.15,.22,.40,.59,.12);
    oval(section,rose,0,1.15,.31,.30,.49,.08);
    oval(section,blue,0,1.15,.37,.19,.38,.055);
    stage.label('Funicle',V(-.59,.62,0),{side:'L'});
    const labels=[
      stage.label('Integuments',V(.36,1.43,.27),{side:'R'}),
      stage.label('Nucellus',V(.24,1.12,.37),{side:'R'}),
      stage.label('Embryo sac',V(0,1.18,.43),{side:'L'}),
      stage.label('Micropyle',V(-.22,.64,.21),{side:'L'})
    ];
    return open=>{section.visible=open>.5;labels.forEach(l=>l.show=open>.5);};
  }
  function sac(stage,g){
    oval(g,cream,0,1.15,0,.46,.83,.30);
    const cells=new THREE.Group();g.add(cells);
    oval(cells,blue,0,1.15,.23,.36,.70,.10);
    for(const x of [-.20,0,.20]){
      oval(cells,leaf,x,1.70-Math.abs(x)*.3,.32,.095,.13,.055);
      oval(cells,rose,x,.64+Math.abs(x)*.3,.32,.095,.13,.055);
    }
    for(const x of [-.10,.10])oval(cells,violet,x,1.15,.35,.065,.075,.04);
    const labels=[
      stage.label('Antipodal cells',V(.2,1.7,.37),{side:'R'}),
      stage.label('Polar nuclei',V(.1,1.15,.39),{side:'R'}),
      stage.label('Egg apparatus',V(0,.64,.39),{side:'L'})
    ];
    return open=>{cells.visible=open>.5;labels.forEach(l=>l.show=open>.5);};
  }
  const definitions=[
    ['Inspect the pistil',pistil,'Identify the stigma, style and ovary, then reveal the ovules.',
      'The stigma receives pollen. The style connects it to the ovary, which contains ovules.'],
    ['Section an ovule',ovule,'Reveal a generalized anatropous ovule in section.',
      'The integuments surround the nucellus and leave an opening called the micropyle. The funicle attaches the ovule to the placenta.'],
    ['Examine the embryo sac',sac,'Locate the egg apparatus, polar nuclei and antipodal cells.',
      'A typical mature Polygonum-type embryo sac has seven cells and eight nuclei. The egg apparatus includes one egg and two synergids.']
  ];
  definitions.forEach(([title,build,objective,why],i)=>LAB.experiment({
    id:'e'+(i+1),title,objective,
    stages:[{name:'Position specimen',dur:.9},{name:'Reveal section',dur:2.2},{name:'Identify structures',dur:1.2}],
    view:{target:[0,1.12,0],dist:4.9,theta:.12,phi:1.30,minDist:2.3,maxDist:10},
    note:'Generalized teaching models · different magnifications',
    build(stage){
      backdrop(stage);
      const group=new THREE.Group();stage.root.add(group);
      const draw=build(stage,group);stage.shadows(group);
      return {animateFrame(S){return S.s<2;},apply(S){
        const open=L.smooth(L.clamp((S.s+S.p-.18)/1.82,0,1));
        draw(open);group.position.y=.15*(1-L.clamp(S.s+S.p,0,1));
      },info(S){
        const readings=i===0?[['Pistil','Stigma, style, ovary'],['Ovary contains','Ovules']]:
          i===1?[['Opening','Micropyle'],['Attachment','Funicle'],['Tissue','Nucellus']]:
          [['Cells','7'],['Nuclei','8'],['Egg apparatus','1 egg + 2 synergids']];
        return {readings,obs:S.s===0?'Press Play to reveal the specimen.':S.s===1?'The section is opening.':'Follow the labels to identify each structure.',
          eq:['Pistil = stigma + style + ovary','Ovule → embryo sac within nucellus','7 cells · 8 nuclei'][i],why,notice:objective};
      }};
    }
  }));
})();
