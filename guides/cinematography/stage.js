// Original harbor diorama, built from instanced primitives. It appears only on
// demand. All clocks are supplied by the guide, including rewind and comparison.
(() => {
 'use strict';
 const g=window.guide;
 g.createFilmStage=()=>{
  const T=window.THREE;
  if(!T)return null;
  const canvas=document.createElement('canvas');
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
  if(!gl)return null;
  const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true});
  renderer.setSize(1120,510,false);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,2.2,.032,170);
  const {PI,cos,sin,abs,sqrt,max,min}=Math;
  const vector=(...v)=>new T.Vector3(...v);
  const navy=0x203847,blue=0x246574,white=0xfff0cc,rust=0xb84934,red=0xe45134,
    gold=0xf6b335,coal=0x172b32,rail=0x315563,glass=0x82b3b2,wood=0xbe7550,deep=0x694234;
  const shape={
    box:new T.BoxGeometry(1,1,1),round:new T.SphereGeometry(1,20,13),
    dot:new T.SphereGeometry(1,10,7),dome:new T.SphereGeometry(1,24,12,0,PI*2,0,PI/2),
    drum:new T.CylinderGeometry(1,1,1,28),cone:new T.ConeGeometry(1,1,8),
    rim:new T.TorusGeometry(1,.055,7,32),ridge:new T.OctahedronGeometry(1,0)
  };
  const matte=new T.MeshLambertMaterial({color:0xffffff});
  const plain=new T.MeshBasicMaterial({color:0xffffff});
  const link=(parent,x=0,y=0,z=0)=>{
    const node=new T.Group();node.position.set(x,y,z);parent.add(node);return node;
  };
  // Each rigid assembly shares one draw call per geometry and material.
  function kit(root){
    const records=new Map(),dummy=new T.Object3D();
    function part(id,color,x,y,z,w,h,d,rx=0,ry=0,rz=0,flat=false){
      const key=id+Number(flat);
      if(!records.has(key))records.set(key,{id,flat,items:[]});
      dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();
      records.get(key).items.push([dummy.matrix.clone(),new T.Color(color)]);
    }
    function finish(){
      for(const {id,flat,items} of records.values()){
        const mesh=new T.InstancedMesh(shape[id],flat?plain:matte,items.length);
        items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)});
        mesh.frustumCulled=false;root.add(mesh);
      }
    }
    return {part,finish,box:(...a)=>part('box',...a),orb:(...a)=>part('round',...a),drum:(...a)=>part('drum',...a)};
  }
  function model(parent,id,color){
    const m=new T.Mesh(shape[id],new T.MeshLambertMaterial({color}));parent.add(m);return m;
  }
  const up=vector(0,1,0),diff=vector();
  function between(obj,from,to,size){
    obj.position.lerpVectors(from,to,.5);diff.subVectors(to,from);
    obj.scale.set(size,diff.length(),size);obj.quaternion.setFromUnitVectors(up,diff.normalize());
  }
  const hemi=new T.HemisphereLight(0xffefd7,0xecc5b9,1.58);
  const sun=new T.DirectionalLight(0xffebc3,2.01);sun.position.set(-5,7,4);
  const edge=new T.DirectionalLight(0xffcf96,2.12);edge.position.set(1,3,-6);
  scene.add(hemi,sun,edge);
  scene.fog=new T.FogExp2(0xf6debc,.029);
  scene.background=new T.Color(0x86c7d0);
  const skyGeo=new T.SphereGeometry(92,30,40),colors=[];
  for(let i=0;i<skyGeo.attributes.position.count;i++){
    const h=skyGeo.attributes.position.getY(i)/92;
    const c=new T.Color(0xffe6bb).lerp(new T.Color(0x72bdcf),min(1,max(0,h*4+.07)));
    colors.push(c.r,c.g,c.b);
  }
  skyGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  scene.add(new T.Mesh(skyGeo,new T.MeshBasicMaterial({side:T.BackSide,vertexColors:true,fog:false})));
  const staticSet=kit(scene),{box,part,drum}=staticSet;
  // Water, layered shoreline, and a town on the opposite bank.
  box(0x479197,0,-.96,0,115,.32,115);
  const rnd=i=>{const x=sin(i*137.1+51)*891.7;return x-Math.floor(x)};
  for(let i=0;i<104;i++)box(i%4?0x87c5bb:0xe6d6ac,(rnd(i)-.5)*47,-.79,(rnd(i+132)-.5)*41,.3+1.6*rnd(i+18),.01,.04);
  for(let i=0;i<46;i++){
    const a=2*PI*i/46,r=25+rnd(i+39)*15;
    part('ridge',[0x62858a,0x457786,0x7d8f8a,0x829e98][i%4],r*sin(a),-.8,r*cos(a),5+7*rnd(i+617),2+7*rnd(i+13),8,0,a);
  }
  for(let i=0;i<46;i++){
    const x=(i%23-11)*2.1,z=(i<23?-1:1)*(15+rnd(i+71)*6),h=1.4+rnd(i+2)*2.7;
    box([0xffcf93,0xd78a6d,0xf5c49e,0xe5cc97,0x89b1ab][i%5],x,h/2-.71,z,1.72,h,2);
    part('cone',i%3?rust:blue,x,h-.32,z,1.38,.86,1.52,0,PI/4);
    for(const side of [-.35,.35])box(blue,x+side,h-.125*h-.8,z-Math.sign(z)*1.01,.29,.43,.026);
    box(rail,x+.5,h-.2,z,.24,.87,.31);
  }
  // Buoys, pier joists, rails and the foreground posts give a camera move depth.
  for(let i=0;i<9;i++){
    const x=2.7*i-11,z=-8-4*rnd(i+130);
    drum(i%2?rust:white,x,-.52,z,.23,.69,.23);
    drum(coal,x,-.14,z,.09,.19,.09);
  }
  box(deep,0,-.26,0,13,.4,6.45);
  for(let i=0;i<41;i++){
    box([0xbf805e,0xc98d68,0xdaa276,0xd69a70][i%4],(i-20)*.315,-.059,0,.307,.118,6.4);
    if(i%2)for(const z of [-2.7,2.7])drum(deep,(i-20)*.315,.001,z,.022,.005,.022);
  }
  for(let s of [-1,1]){
    for(let i=0;i<8;i++){
      if(s>0&&i>1&&i<6)continue;
      const x=-5.95+i*1.7;
      drum(rail,x,.39,s*2.9,.066,.83,.066);
      drum(white,x,.77,s*2.9,.075,.075,.075);
    }
    if(s<0)for(const y of [.27,.65])box(rail,0,y,s*2.9,12,.037,.04);
    for(const z of [-1.77,1.93]){
      const x=s*3.65;
      drum(coal,x,1.45,z,.089,2.93,.089);drum(rail,x,.24,z,.163,.42,.163);
      drum(gold,x,2.86,z,.134,.075,.134);
      drum(white,x,3.04,z,.161,.31,.161);part('cone',navy,x,3.32,z,.29,.29,.29);
    }
    for(let i=0;i<3;i++){
      const x=(4.8+.51*(i%2))*s,h=i===2?.84:.28,z=i===1?.4:.52;
      box(wood,x,h,z,.55,.55,.68);
      for(const d of [-.195,.195])box(deep,x+d,h,z+.349,.044,.55,.03);
      box(white,x,h,z+.354,.18,.09,.026);
    }
  }
  // Clock above the pier, used for the cutaway.
  const clock=link(scene,3.64,2.59,-1.62);clock.rotation.y=-.32;
  const ck=kit(clock);
  ck.drum(navy,0,0,0,.535,.18,.535,PI/2);
  ck.drum(white,0,0,.107,.476,.045,.476,PI/2);
  for(let i=0;i<12;i++){
    const a=i*PI/6;
    ck.box(navy,.396*sin(a),.396*cos(a),.145,.026,i%3?.06:.1,.018,0,0,-a);
  }
  ck.box(navy,-.111,.055,.16,.036,.255,.022,0,0,1.106);
  ck.box(navy,.03,.146,.16,.025,.32,.022,0,0,-.207);
  ck.orb(red,0,0,.192,.05,.05,.04);ck.finish();
  const hand=link(clock),arm=model(hand,'box',red);arm.position.set(0,.176,.179);arm.scale.set(.014,.395,.013);
  // A ticket desk carries the parcel.
  box(blue,0,.48,.26,1.66,.83,.63);
  box(0xf4c976,0,.927,.26,1.96,.122,.79);
  box(deep,0,.842,.26,1.82,.043,.66);
  for(let i=-5;i<=5;i++)box(0x337280,.14*i,.47,.59,.041,.72,.034);
  box(white,0,.52,.62,.62,.24,.026);
  for(let i=-1;i<=1;i++)box(rust,.15*i,.52,.638,.107,.077,.016,0,0,.32);
  for(let i=-2;i<=2;i++)box(i?deep:rust,i*.32,.992,.63,.02,.008,.072);
  const parcel=link(scene,0,1.13,.34),pk=kit(parcel);
  pk.box(0xcd4427,0,0,0,.44,.28,.37);pk.box(0xfb6037,0,.096,0,.46,.085,.38);
  pk.box(0xffd163,0,0,0,.076,.29,.392);pk.box(white,.13,.142,0,.113,.012,.14);
  pk.box(deep,.13,.15,0,.067,.007,.015);pk.finish();
  const boat=link(scene),sh=kit(boat);
  sh.box(rust,0,0,0,3.4,.48,.96);sh.box(white,0,.38,0,2.67,.43,.86);
  sh.box(blue,0,.63,0,2.83,.08,.91);
  for(let i=-3;i<=3;i++)sh.box(navy,i*.32,.4,.44,.22,.21,.019);
  sh.drum(coal,-.47,.99,0,.19,.69,.19);sh.drum(red,-.47,1.26,0,.195,.18,.195);sh.finish();
  staticSet.finish();
  // Props used only by the staging and matching exercises. Layout is expressed
  // in pier coordinates so posts shift with the camera like the rest of the set.
  const hatch=link(scene),posts=[];
  for(let i=0;i<4;i++){
    const plank=link(hatch),pk=kit(plank);
    pk.box(0x244651,0,0,0,1,1,1);
    pk.box(0x396272,0,0,.51,.73,1,.04);
    for(const y of [-.375,.375])pk.box(gold,0,y,.602,.16,.015,.05);
    pk.finish();posts.push(plank);
  }
  function framePosts(parts){
    hatch.visible=!!parts;
    if(!parts)return;
    posts.forEach((post,i)=>{
      const data=parts[i];post.visible=!!data;if(!data)return;
      const [x,y,z,w,h,d]=data;post.position.set(x,y,z);post.scale.set(w,h,d);
    });
  }
  const ring=link(scene,-2.62,1.35,-1.92),accents=kit(ring);
  ring.add(new T.Mesh(new T.TorusGeometry(.426,.104,16,56),new T.MeshLambertMaterial({color:rust})));
  accents.box(rail,0,-.692,-.165,.083,1.423,.089);
  for(let i=0;i<4;i++){
    const a=PI*(i/2+.25);
    accents.box(white,.425*sin(a),.425*cos(a),0,.141,.205,.211,0,0,-a);
  }
  accents.finish();
  function shadow(x,z,width,depth,opacity,y=.007){
    const m=new T.Mesh(shape.drum,new T.MeshBasicMaterial({transparent:true,opacity,depthWrite:false,color:0x312438}));
    m.scale.set(width,.003,depth);m.position.set(x,y,z);scene.add(m);return m;
  }
  shadow(.08,.15,1.24,.58,.23);
  const parcelShade=shadow(0,.35,.29,.2,.3,.994);
  function courier(i){
    const sign=i?-1:1,x=-sign*1.12,yaw=sign*1.15;
    const skin=i?0xa96245:0xffb781,hair=i?0x2d2330:0x63302a;
    const coat=i?0x177c78:0xec981a,trim=i?0x114450:0xd75427,pants=i?0x25354b:0x354e61;
    const actor=link(scene),root=link(actor,x,0,0),body=kit(root);root.rotation.y=yaw;
    const shade=shadow(x+.04,-.035,.379,.32,.37);
    for(const s of [-1,1]){
      body.drum(pants,s*.121,.447,0,.104,.706,.109,0,0,s*.035);
      body.box(coal,s*.146,.086,.057,.198,.16,.31);
      body.orb(coal,s*.146,.084,.173,.1,.077,.108);
      body.box(deep,s*.146,.033,.077,.219,.055,.34);
    }
    body.drum(coat,0,1.02,0,.263,.56,.208);
    body.orb(coat,0,1.258,0,.267,.189,.206);
    body.drum(trim,0,.765,0,.264,.063,.209);
    body.box(trim,0,1.047,.204,.039,.517,.019);
    for(let k=0;k<4;k++)body.orb(white,0,.856+.113*k,.214,.013,.013,.01);
    body.drum(skin,0,1.425,0,.108,.26,.115);
    const scarf=link(root),cloth=kit(scarf);
    cloth.drum(trim,0,1.395,0,.202,.118,.185);
    cloth.box(trim,-.123,1.237,.172,.095,.35,.064,0,0,-.17);
    cloth.box(white,-.147,1.112,.21,.091,.024,.021,0,0,-.17);
    cloth.finish();
    body.finish();
    const head=link(root,0,1.661,.017),face=kit(head);
    face.orb(skin,0,-.006,.026,.228,.248,.225);
    face.orb(hair,0,.032,-.066,.239,.248,.209);
    face.orb(skin,0,-.018,.244,.04,.031,.042);
    face.orb(i?0x5a2a27:0x85352b,0,-.095,.232,.053,.009,.009);
    if(i){
      face.orb(hair,0,-.171,.115,.159,.079,.087);
      for(const s of [-1,1])face.orb(hair,s*.049,-.061,.235,.05,.014,.017,0,s*.14,s*-.17);
    }else{
      face.orb(hair,0,-.064,-.238,.146,.139,.161);
      face.orb(trim,0,-.112,-.244,.116,.065,.132);
    }
    const lids=link(head),eyes=kit(lids);
    for(const s of [-1,1]){
      face.orb(skin,s*.218,-.022,0,.047,.061,.041);
      face.orb(hair,s*.093,.084,.22,.059,.011,.019,0,s*.35,s*.14);
      face.orb(i?0xa25641:0xf18a65,s*.137,-.037,.203,.038,.019,.016,0,s*.51);
      eyes.orb(white,s*.084,.024,.235,.044,.035,.021,0,s*.35);
      eyes.orb(coal,s*.084,.022,.251,.023,.029,.015,0,s*.35);
      eyes.orb(0xffffff,s*.084-.006,.034,.263,.006,.007,.006);
      face.orb(hair,s*.198,.049,.097,.025,.089,.031);
    }
    eyes.finish();
    face.part('dome',trim,0,.151,-.016,.26,.19,.272);
    face.drum(i?navy:0xc23821,0,.157,-.012,.265,.083,.277);
    if(i)face.orb(navy,0,.122,.18,.253,.023,.218);
    else{
      face.orb(gold,0,.342,-.026,.061,.065,.061);
      face.box(0xffdf99,0,.154,.264,.08,.056,.017);
    }
    face.finish();
    const arms=[1,-1].map(s=>{
      const shoulder=vector(x+sign*.012,1.285,s*.216);
      return {s,shoulder,sleeve:model(actor,'drum',coat),elbow:model(actor,'dot',coat),
        lower:model(actor,'drum',coat),cuff:model(actor,'drum',trim),palm:model(actor,'round',skin)};
    });
    function update(motion,show,look){
      actor.visible=shade.visible=show;if(!show)return;
      const [dx,dz]=motion.offsets?.[i]||[0,0];
      actor.position.set(dx,0,dz);shade.position.set(x+dx+.04,.007,dz-.035);
      scarf.visible=i!==motion.noScarf;
      const t=motion.t,k=look?1:motion.nod[i];
      head.rotation.x=.033+.41*k+.029*sin(4*t+i);
      head.rotation.y=sign*(.155+.095*k+.062*sin(t*2.7));
      head.rotation.z=sign*(.034+.043*sin(1.7*t))*(1-k);
      lids.scale.y=1-.93*Math.exp(-((t-(i?3.77:1.26))**2)/.0022);
      lids.position.y=(1-lids.scale.y)*.023;
      for(const a of arms){
        const {s,shoulder}=a;
        const to=s>0?vector(...motion.hands[i]):vector(x-sign*.04,.747+.014*sin(3*t+i),.309*s);
        const dir=to.clone().sub(shoulder),distance=dir.length();dir.normalize();
        const bend=vector(-sign,-.42,.97*s);
        bend.addScaledVector(dir,-bend.dot(dir)).normalize();
        const joint=shoulder.clone().lerp(to,.5).addScaledVector(bend,sqrt(max(0,.316**2-(distance*.5)**2)));
        between(a.sleeve,shoulder,joint,.088);
        between(a.lower,joint,to,.08);
        between(a.cuff,joint.clone().lerp(to,.72),joint.clone().lerp(to,.92),.083);
        a.elbow.position.copy(joint);a.elbow.scale.setScalar(.088);
        a.palm.position.copy(to);a.palm.scale.set(.071,.077,.078);
      }
    }
    return update;
  }
  const couriers=[courier(0),courier(1)];
  return {
    render(plan,shot){
      const m=plan.motion,t=m.t;
      framePosts(plan.posts);ring.visible=!!plan.ring;
      boat.position.set(m.boatX??6.7-1.08*t,-.55+.035*cos(4*t),-8.6);
      boat.rotation.z=.013*sin(3*t);
      parcel.visible=parcelShade.visible=!m.offsets;
      parcel.position.x=parcelShade.position.x=m.x;
      parcel.rotation.y=m.turn||0;
      hand.rotation.z=-(m.clockTime??t)*PI/30-1.4;
      couriers.forEach((act,i)=>act(m,shot.hide!==i,plan.filmGroup==='eyeline-match'&&!i));
      camera.position.fromArray(shot.eye);camera.up.set(0,1,0);camera.lookAt(...shot.target);
      camera.rotateZ(shot.roll);camera.aspect=plan.ratio;camera.fov=shot.fov;
      camera.updateProjectionMatrix();
      camera.projectionMatrix.elements[8]-=2*shot.x;camera.projectionMatrix.elements[9]+=2*shot.y;
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      camera.updateMatrixWorld();
      renderer.render(scene,camera);
      return canvas;
    },
    lost:()=>gl.isContextLost()
  };
 };
})();
