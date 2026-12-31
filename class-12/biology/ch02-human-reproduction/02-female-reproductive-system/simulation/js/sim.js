(function(){
  'use strict';
  const L=LAB3D,V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const mat=color=>new THREE.MeshStandardMaterial({color,roughness:.75,side:THREE.DoubleSide});
  
  const sphere=new THREE.SphereGeometry(1,20,14);
  function mesh(parent,geometry,material,x,y,z){
    const obj=new THREE.Mesh(geometry,material);obj.position.set(x,y,z);parent.add(obj);return obj;
  }
  function oval(parent,material,x,y,z,a,b,c){
    const obj=mesh(parent,sphere,material,x,y,z);obj.scale.set(a,b,c);return obj;
  }
  const uterine=mat(0xce7887), lining=mat(0xe8a2a0), ovary=mat(0xeab479), oocyte=mat(0xffce48);
  const landmarks=[V(1.13,1.31,.10),V(1.19,1.55,.08),V(1.04,1.72,.03),V(.81,1.81,0),V(.51,1.72,0),V(.27,1.52,0),V(.05,1.41,.04)];
  function pipe(group,color,points,r){
    return mesh(group,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),32,r,8,false),color,0,0,0);
  }
  ['Anatomy','Ovulation and transport'].forEach((title,i)=>LAB.experiment({
    id:'e'+(i+1),title,inspectOnly:i===0,
    objective:i?'Follow a released oocyte into the uterine tube and toward the uterus.':'Identify the ovaries, uterine tubes, uterus, cervix and vagina.',
    stages:[{name:'Locate the ovary',dur:1},{name:'Release and transport the oocyte',dur:6},{name:'Review the pathway',dur:1.5}],
    view:{target:[0,1.14,0],dist:5,theta:.10,phi:1.39,minDist:2.5,maxDist:10},
    note:'Schematic anatomy · cutaway · time compressed',
    build(stage){
      stage.scene.background=new THREE.Color(0xeaf2ef);
      const model=new THREE.Group();stage.root.add(model);
      mesh(model,new THREE.CylinderGeometry(1.38,1.49,.11,32),mat(0xadcbc1),0,.03,0);
      const outline=new THREE.Shape();
      outline.moveTo(-.43,1.60);
      outline.bezierCurveTo(-.32,1.85,.32,1.85,.43,1.60);
      outline.bezierCurveTo(.48,1.33,.22,1.10,.12,.95);
      outline.lineTo(-.12,.95);
      outline.bezierCurveTo(-.22,1.10,-.48,1.33,-.43,1.60);
      const body=new THREE.ExtrudeGeometry(outline,{depth:.18,bevelThickness:.045,bevelSize:.035,bevelSegments:2});
      mesh(model,body,uterine,0,0,-.15);
      const cavity=new THREE.Shape();
      cavity.moveTo(-.28,1.61);cavity.quadraticCurveTo(0,1.51,.28,1.61);
      cavity.quadraticCurveTo(.11,1.32,0,1.05);cavity.quadraticCurveTo(-.11,1.32,-.28,1.61);
      mesh(model,new THREE.ShapeGeometry(cavity),lining,0,0,.085);
      oval(model,uterine,0,.92,0,.135,.15,.135);
      pipe(model,lining,[V(0,.83,0),V(0,.65,.06),V(0,.36,.15)],.12);
      for(const side of [-1,1]){
        oval(model,ovary,side*1.13,1.27,.08,.20,.115,.125);
        const points=landmarks.slice(2,6).map(v=>V(side*v.x,v.y,v.z));
        pipe(model,uterine,points,.059);
        for(let n=0;n<5;n++){
          const z=-.06+n*.034;
          pipe(model,lining,[V(side*1.03,1.72,.03),V(side*1.13,1.68,z),V(side*(1.11+n*.031),1.57,z)],.018);
        }
      }
      const label=(name,x,y,z,side)=>stage.label(name,V(x,y,z),{side});
      label('Ovary',-1.13,1.27,.20,'L');
      label('Uterine tube',.81,1.81,.05,'R');
      label('Fimbriae',1.19,1.60,.10,'R');
      label('Uterus',-.31,1.55,.08,'L');
      label('Endometrium',.14,1.48,.09,'R');
      label('Cervix',.11,.92,.10,'R');
      label('Vagina',0,.55,.16,'L');
      const path=new THREE.CatmullRomCurve3(landmarks);
      const marker=oval(model,oocyte,0,0,0,.068,.068,.068);
      return {
        animateFrame(S){return i===1&&S.s===1;},
        apply(S){
          marker.visible=i===1;
          marker.position.copy(path.getPointAt(L.clamp(S.s+S.p-1,0,1)));
          marker.position.z+=.13;
        },
        info(S){
          return {readings:i?[['Released from','Ovary'],['Transport','Uterine tube']]:[['Gonads','Paired ovaries'],['Uterine lining','Endometrium']],
            obs:i?(S.s===0?'Press Play to follow the gold oocyte marker.':'Follow the gold marker toward the uterine cavity.'):'Rotate the cutaway and use the labels to identify the organs.',
            eq:i?'Ovary → fimbriae → uterine tube → uterus':'Ovaries, uterine tubes, uterus, cervix and vagina',
            why:i?'At ovulation, an ovary releases a secondary oocyte. Fimbriae help guide it into the uterine tube, where cilia and muscular contractions help move it toward the uterus.':'The ovaries produce oocytes and hormones. The uterine tubes lead to the uterus. The cervix is the lower portion of the uterus and opens into the vagina.',
            notice:i?'The animation shows the direction of transport. Fertilisation usually occurs in the uterine tube.':'The cutaway exposes the uterine lining and shows the two uterine tubes.'};
        }
      };
    }
  }));
})();
