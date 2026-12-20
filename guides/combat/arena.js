'use strict';
// A single orthogonal lane in a perspective diorama. Positions and debug volumes
// share world units with the training simulation in topic.js.
function makeArena(canvas){
 const T=THREE;
 const gl=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
 gl.setSize(1000,530,false);
 const world=new T.Scene(),cam=new T.PerspectiveCamera(26,100/53,.1,80);
 world.background=new T.Color(0xfdeac6);world.fog=new T.Fog(0xf9dfbb,12,31);
 world.add(new T.HemisphereLight(0xfff8ea,0xab9db0,1.95));
 const sun=new T.DirectionalLight(0xffe6ba,2.4);
 sun.position.set(-5,8,4);world.add(sun);
 const materials=new Map(),geos=new Map(),metal=0x638096,slate=0x273953,navy=0x182940,gold=0xf5bd56,cream=0xffecd0;
 function add(parent,obj,x,y,z){parent.add(obj);obj.position.set(x,y,z);return obj}
 const group=(p,x=0,y=0,z=0)=>add(p,new T.Group(),x,y,z);
 function mesh(p,key,create,c,x,y,z){
  if(!geos.has(key))geos.set(key,create());
  if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.65,flatShading:true}));
  return add(p,new T.Mesh(geos.get(key),materials.get(c)),x,y,z);
 }
 function box(p,c,x,y,z,w,h,d){
  const m=mesh(p,'box',()=>new T.BoxGeometry(),c,x,y,z);m.scale.set(w,h,d);return m
 }
 function cyl(p,c,x,y,z,r,b,h,n=12){
  const m=mesh(p,[r,b,h,n].join(),()=>new T.CylinderGeometry(r,b,h,n),c,x,y,z);return m
 }
 function ball(p,c,x,y,z,w,h=w,d=w){
  const m=mesh(p,'orb',()=>new T.SphereGeometry(1,12,8),c,x,y,z);m.scale.set(w,h,d);return m
 }
 function ring(p,c,r,y){const m=mesh(p,'r'+r,()=>new T.TorusGeometry(r,.018,5,72),c,0,y,0);m.rotation.x=Math.PI/2}
 let seed=13;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 // Distant terraced ridges, cedar silhouettes and standards.
 ball(world,0xffefb5,7,5,-12,1.6);
 for(let i=0;i<33;i++){
   const x=rand()*36-18,z=-9-rand()*12;
   cyl(world,i%2?0x9ca5ab:0x718992,x,-2,z,0,3+rand()*5,6+rand()*11,7);
 }
 for(let i=0;i<42;i++){
   const x=rand()*24-12,z=-6-rand()*5,y=rand()*2.2-1;
   for(let j=0;j<3;j++)cyl(world,j%2?0x36505e:0x436669,x,y-j*.7,z,0,.58+j*.23,2,7)
 }
 for(let i=0;i<21;i++){
   const x=i*.75-7.5;
   box(world,0x927c71,x,.12,-4,.71,1,.6);
   box(world,0xd7b18b,x,.62,-4,.74,.16,.71);
   if(i%2===0)box(world,0xba9275,x,.86,-4,.51,.42,.6);
 }
 const dye=[0x087d82,0xcb4129];
 for(const d of [-1,1]){
   const x=4.62*d,z=-2.9;
   cyl(world,navy,x,1.97,z,.055,.08,4.1);ball(world,gold,x,4.1,z,.11);
   box(world,slate,x,3.8,z,1.18,.07,.07);
   box(world,dye[d===-1?0:1],x,2.86,z,.94,1.85,.04);
   box(world,gold,x,2.13,z+.04,.95,.05,.04);
   box(world,cream,x,2.94,z+.04,.44,.44,.04).rotation.z=.785;
   box(world,slate,x,2.94,z+.07,.23,.23,.04).rotation.z=.785;
 }
 cyl(world,0x614d51,0,-.32,0,5.55,5.55,.45,64);
 cyl(world,0xceb294,0,-.075,0,5.54,5.54,.15,64);
 for(const r of [2.4,2.55,4.7,4.82,5.36])ring(world,0x94684e,r,.009);
 for(let i=-8;i<=8;i++)box(world,0x9d735d,i*.5,.012,.87,.04,.018,i%2?.13:.24);
 for(const x of [-1,1])box(world,cream,4.22*x,.012,0,.055,.025,3.5);
 function overlay(p,c,w,h,x,y){
  const m=box(p,c,x,y,.63,w,h,.025);
  m.material=new T.MeshBasicMaterial({color:c,transparent:true,opacity:.18,depthWrite:false});
  const outline=new T.LineSegments(new T.EdgesGeometry(m.geometry),new T.LineBasicMaterial({color:c}));
  m.add(outline);return m
 }
 function knight(i){
  const c=dye[i],p=group(world);p.scale.x=i?-1:1;
  const body=group(p,0,.92,0);
  const shadow=ball(p,0x795b54,0,.021,0,.69,.018,.34);
  const legs=[-1,1].map(d=>{
   const leg=group(p,d*.215,.72,d*.13);
   cyl(leg,slate,0,-.22,0,.14,.12,.58);
   cyl(leg,metal,0,-.44,0,.155,.135,.32);
   box(leg,navy,.06,-.6,0,.38,.2,.3);
   ball(leg,gold,.045,-.31,.102,.091);
   return leg;
  });
  cyl(body,c,0,.11,0,.32,.41,.5);
  cyl(body,gold,0,-.135,0,.42,.42,.07);
  cyl(body,slate,0,.37,0,.395,.295,.5);
  cyl(body,0x917159,0,.142,0,.34,.34,.1);
  box(body,gold,0,.14,.34,.15,.12,.04);
  const head=group(body,.03,.69,0);
  ball(head,metal,0,.326,0,.464,.467,.47);
  cyl(head,slate,0,.11,0,.45,.39,.32);
  cyl(head,navy,0,.37,0,.48,.48,.178);
  cyl(head,gold,0,.48,0,.5,.5,.054);
  for(let n=-1;n<=1;n+=2){
    ball(head,0xffee8d,.33,.365,.325*n,.055,.069,.056);
    for(let j=0;j<3;j++)box(head,navy,.16+j*.07,.144,n*(.387-j*.044),.037,.134,.044);
  }
  cyl(head,gold,0,.787,0,.125,.129,.15);
  for(let n=0;n<6;n++)ball(head,c,-.112*n,.958+.095*Math.sin(n*.8)-.012*n*n,0,.19,.148-.012*n,.106);
  cyl(body,c,0,.64,0,.422,.424,.13);
  ball(body,c,-.5,.58,0,.387,.093,.083).rotation.z=.3;
  const hand=group(body,0,.42,.295);
  cyl(hand,metal,.3,0,0,.134,.153,.57).rotation.z=Math.PI/2;
  ball(body,metal,0,.46,.294,.237);
  ball(hand,navy,.61,0,0,.154);
  const hilt=box(hand,gold,.747,0,0,.084,.59,.117);
  const blade=box(hand,0xeaf5fa,1.38,0,0,1.23,.155,.094);
  const ridge=box(hand,0x8db0ba,1.38,-.066,.046,1.23,.044,.032);
  const tip=cyl(hand,cream,2,0,0,0,.132,.243,4);tip.rotation.z=-Math.PI/2;
  const shield=group(body,.19,.24,-.34);
  for(const [x,r,col] of [[0,.533,gold],[.048,.465,c],[.089,.196,metal]]){
   cyl(shield,col,x,0,0,r,r,.083).rotation.z=Math.PI/2
  }
  const seal=group(p);
  const orbit=[-1,0,1].map(n=>box(seal,n?0xffdb6a:0xffffff,0,0,0,.12,.12,.12));
  const aura=mesh(seal,'aura',()=>new T.TorusGeometry(.61,.025,6,36),gold,0,.1,0);aura.rotation.x=Math.PI/2;
  aura.material=aura.material.clone();
  const zone=overlay(p,0xffd85a,1,.62,1,1.33);
  const hurt=overlay(p,0x1de2ff,.8,2.3,0,1.16),hit=overlay(p,0xff431b,2,.52,1,1.33);
  return (a,k,t,boxes)=>{
   const elevation=a.y||0,low=!!a.crouch,duck=a.target===1.36;
   const shrink=duck?.52:low?.29:0,fallen=!!(k.engine&&a.act==='down');
   p.position.x=a.x;p.position.y=elevation;p.scale.x=a.dir||(i?-1:1);
   shadow.position.y=.021-elevation;
   shadow.scale.x=.69/Math.sqrt(1+elevation);
   seal.visible=!!(a.status||a.guardGlow);
   if(seal.visible){
     aura.material.color.setHex(a.status==='harm'?0xd33269:0x087d82);
     orbit.forEach((v,n)=>{
       const angle=t*.065+n*2.0944;
       v.position.set(.66*Math.cos(angle),.22+.12*Math.sin(angle*2),.55*Math.sin(angle));
       v.rotation.set(.7,angle,.7);
     });
   }
   const act=a.act,u=a.age;
   const swing=act==='attack',guard=act==='guard'||act==='parry',roll=act==='dodge';
   const start=a.start||k.start,active=a.active||k.active,end=a.end??k.end;
   const f=swing?Math.min(1,u/start):0,rec=swing?Math.min(1,Math.max(0,(u-start-active+1)/Math.max(1,end))):0;
   const walk=a.walk?Math.sin(t*.29)*.56:0;
   for(const [j,l] of legs.entries()){
     const d=j?1:-1;
     l.position.y=fallen?.28:.72-shrink;
     l.rotation.z=fallen?1.53+d*.14:d*(.16-walk+shrink*2+Math.min(.53,elevation*.5));
   }
   body.position.y=fallen?.35:.92+Math.sin(t*.093+i)*.023-(roll?.39:0)-shrink;
   body.rotation.z=fallen?1.55:duck?-.96:roll?.8:act==='stun'?.32+(a.tilt||0):act==='down'?1.16:guard?-.16:swing&&u<start?.16*f:0;
   head.rotation.z=duck?.52:act==='stun'?.31:0;
   hand.rotation.z=swing?(u<start?1.12+1.8*k.wind*.01*f:1.12*rec):guard?1.98:roll?2.45:fallen?-.75:.88;
   if(swing&&u>=start-3&&u<start)hand.rotation.z*=((start-u)/3);
   if(swing&&u>=start&&u<start+active)hand.rotation.z=.085-.17*(u-start)/active;
   if(k.engine&&a.live)hand.rotation.z=Math.atan2(a.h-1.34,a.reach);
   if(a.grab)hand.rotation.z=u<start?.86*(1-f):-.1;
   for(const part of [blade,ridge,hilt,tip])part.visible=!a.grab;
   shield.position.x=guard?.62:-.09;shield.position.z=guard?.21:-.35;shield.rotation.y=guard?-.39:0;
   shield.position.y=guard&&k.engine?(low?.02:.69):.24;
   const len=a.reach-.84;
   for(const m of [blade,ridge]){m.scale.x=len;m.position.x=.75+len*.5}
   tip.position.x=.75+len+.09;
   hit.visible=boxes&&a.live&&a.reach>k.inner;hurt.visible=boxes;
   zone.visible=hit.visible&&!!k.region;
   if(zone.visible){
     const span=(a.reach-k.inner)*k.zone/100;
     zone.position.x=k.region==='tip'?a.reach-span/2:k.inner+span/2;
     zone.scale.x=span;
   }
   hurt.scale.x=(a.width||k.width)*2;hurt.scale.y=a.target||2.3;hurt.position.y=hurt.scale.y*.5+.01;
   const hue=a.safe?0xfaef59:0x1de2ff;
   hurt.material.color.setHex(hue);hurt.children[0].material.color.setHex(hue);
   hit.position.y=a.h||1.33;hit.scale.y=a.thick||.52;
   const edge=Math.min(k.inner,a.reach);
   hit.position.x=(a.reach+edge)*.5;hit.scale.x=Math.max(.01,a.reach-edge);
   if(a.grab){
     // The throw test uses the target center rather than its near box edge.
     hit.position.x=a.reach*.5;hit.scale.x=a.reach;
   }
   hit.material.color.setHex(a.grab?0xbc3bea:0xff431b);
   hit.children[0].material.color.setHex(a.grab?0xbc3bea:0xff431b);
  }
 }
 const figures=[knight(0),knight(1)],sparks=[];
 // The shot and its debug volume use the same center, size and flight record.
 const bolts=dye.map(color=>{
   const p=group(world),orb=ball(p,color,0,0,0,1);
   const core=ball(p,0xfffcab,.04,.04,.7,.62);
   const trail=cyl(p,color,-1.7,0,0,.72,.01,2.4,8);trail.rotation.z=-Math.PI/2;
   const seam=mesh(p,'seam',()=>new T.TorusGeometry(1.05,.11,6,20),0xffcf51,0,0,0);
   const region=overlay(world,0xf77714,1,1,0,0);
   return (shot,show,t)=>{
     p.visible=!!shot;region.visible=!!shot&&show;
     if(!shot)return;
     p.position.set(shot.x,shot.y,.15);p.scale.setScalar(shot.r);
     p.rotation.z=Math.atan2(shot.vy,shot.vx);
     seam.rotation.y=.18+.4*Math.sin(t*.18);
     core.scale.setScalar(.54+.14*Math.sin(t*.36));
     orb.scale.y=1+.1*Math.sin(t*.24);
     region.position.set(shot.x,shot.y,.72);region.scale.set(shot.r*2,shot.r*2,.025);
   };
 });
 const trail=new T.InstancedMesh(new T.SphereGeometry(.041,8,6),new T.MeshBasicMaterial({transparent:true,opacity:.8,depthWrite:false}),180);
 trail.frustumCulled=false;world.add(trail);
 const dot=new T.Matrix4(),ink=dye.map(color=>new T.Color(color));
 let cachedPath;
 function trace(path,show){
   trail.visible=!!(show&&path?.length);
   if(!trail.visible||cachedPath===path)return;
   cachedPath=path;trail.count=path.length;
   path.forEach(([x,y,i],n)=>{
     trail.setMatrixAt(n,dot.makeTranslation(x,y,.10));
     trail.setColorAt(n,ink[i]);
   });
   trail.instanceMatrix.needsUpdate=trail.instanceColor.needsUpdate=true;
 }
 const boundary=group(world);
 for(const z of [-.4,.4])box(boundary,gold,0,1.95,z,.046,3.9,.05);
 for(const y of [.2,1.4,2.6,3.8])box(boundary,gold,0,y,0,.06,.062,.85);
 const warning=group(world);
 function floorMark(inner,outer,y,color,opacity=1){
   const mat=new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:T.DoubleSide});
   const shape=new T.Mesh(new T.RingGeometry(inner,outer,96),mat);
   shape.rotation.x=-Math.PI/2;
   return add(warning,shape,0,y,0);
 }
 const disc=floorMark(0,1,.028,0xef5026,.26);
 const rim=floorMark(.95,1,.033,0x8c3317);
 const progress=floorMark(.88,.96,.04,0xffd964);
 const center=floorMark(0,.1,.049,0xfff9d1),core=floorMark(.93,1,.045,0xfff6b8);
 function stamp(area){
   warning.visible=!!area;
   if(!area)return;
   warning.position.x=area.x;
   for(const m of [disc,rim,progress])m.scale.setScalar(area.radius);
   core.visible=area.inner>0;core.scale.setScalar(area.inner||1);
   center.scale.setScalar(area.pulse?2:1);
   disc.material.color.setHex(area.hot?0xe42c13:0xe89327);
   disc.material.opacity=area.pulse?.92:area.hot?.54:.27;
   progress.geometry.setDrawRange(0,Math.floor(area.pct*96)*6);
 }
 for(let i=0;i<14;i++)sparks.push(box(world,i%2?0xffef6a:0xffffff,0,0,.75,.22,.059,.055));
 return {
   draw(state,k,boxes){
     const t=state.tick;
     figures.forEach((f,i)=>f(state.actors[i],k,t,boxes));
     bolts.forEach((show,i)=>show(state.shots?.find(s=>s.owner===i),boxes,t));
     trace(k.trail,boxes);
     boundary.visible=!!state.bound;boundary.position.x=state.bound||0;
     stamp(state.area);
     const age=t-state.impact;
     sparks.forEach((m,i)=>{
       const a=i*2.4,r=.14+age*.053*(1+i%3*.4);
       m.visible=age<k.spark;m.rotation.z=a;
       m.position.set(state.contact+Math.cos(a)*r,(state.impactY??1.34)+Math.sin(a)*r,.82);
     });
     const shake=age<12?(1-age/12)*k.shake*.012:0;
     const wide=['flightArc','antiAir','rising','missiles','sides','dashes'].includes(k.engine)||k.apex;
     if(k.engine==='area'){
       cam.position.set(0,6.45,12.4);cam.lookAt(.44,1.17,0);
     }else if(wide){
       cam.position.set(0,3.75,15.3);cam.lookAt(0,2.24,0);
     }else{
       cam.position.set(Math.sin(t*2)*shake,2.66+Math.sin(t*3)*shake,11.8);cam.lookAt(0,1.52,0);
     }
     gl.render(world,cam)
   },
   dispose(){world.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});trail.dispose();gl.dispose()}
 }
}
