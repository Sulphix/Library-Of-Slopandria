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
  ball(p,0x795b54,0,.021,0,.69,.018,.34);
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
  box(hand,gold,.747,0,0,.084,.59,.117);
  const blade=box(hand,0xeaf5fa,1.38,0,0,1.23,.155,.094);
  const ridge=box(hand,0x8db0ba,1.38,-.066,.046,1.23,.044,.032);
  const tip=cyl(hand,cream,2,0,0,0,.132,.243,4);tip.rotation.z=-Math.PI/2;
  const shield=group(body,.19,.24,-.34);
  for(const [x,r,col] of [[0,.533,gold],[.048,.465,c],[.089,.196,metal]]){
   cyl(shield,col,x,0,0,r,r,.083).rotation.z=Math.PI/2
  }
  const hurt=overlay(p,0x1de2ff,.8,2.3,0,1.16),hit=overlay(p,0xff431b,2,.52,1,1.33);
  return (a,k,t,boxes)=>{
   p.position.x=a.x;
   const act=a.act,u=a.age;
   const swing=act==='attack',guard=act==='guard'||act==='parry',roll=act==='dodge';
   const f=swing?Math.min(1,u/k.start):0,rec=swing?Math.min(1,Math.max(0,(u-k.start-k.active+1)/k.end)):0;
   const walk=a.walk?Math.sin(t*.29)*.56:0;
   legs[0].rotation.z=-.16+walk;legs[1].rotation.z=.16-walk;
   body.position.y=.92+Math.sin(t*.093+i)*.023-(roll?.39:0);
   body.rotation.z=roll?.8:act==='stun'?.32:act==='down'?1.16:guard?-.16:swing&&u<k.start?.16*f:0;
   head.rotation.z=act==='stun'?.31:0;
   hand.rotation.z=swing?(u<k.start?1.12+1.8*k.wind*.01*f:1.12*rec):guard?1.98:roll?2.45:.88;
   if(swing&&u>=k.start-3&&u<k.start)hand.rotation.z*=((k.start-u)/3);
   if(swing&&u>=k.start&&u<k.start+k.active)hand.rotation.z=.085-.17*(u-k.start)/k.active;
   shield.position.x=guard?.62:-.09;shield.position.z=guard?.21:-.35;shield.rotation.y=guard?-.39:0;
   const len=a.reach-.84;
   for(const m of [blade,ridge]){m.scale.x=len;m.position.x=.75+len*.5}
   tip.position.x=.75+len+.09;
   hit.visible=boxes&&a.live&&a.reach>k.inner;hurt.visible=boxes;
   hurt.scale.x=k.width*2;hurt.material.color.setHex(a.safe?0xfaef59:0x1de2ff);
   hit.position.x=(a.reach+Math.min(k.inner,a.reach))*.5;hit.scale.x=Math.max(.01,a.reach-k.inner);
  }
 }
 const figures=[knight(0),knight(1)],sparks=[];
 for(let i=0;i<14;i++)sparks.push(box(world,i%2?0xffef6a:0xffffff,0,0,.75,.22,.059,.055));
 return {
   draw(state,k,boxes){
     const t=state.tick;
     figures.forEach((f,i)=>f(state.actors[i],k,t,boxes));
     const age=t-state.impact;
     sparks.forEach((m,i)=>{
       const a=i*2.4,r=.14+age*.053*(1+i%3*.4);
       m.visible=age<k.spark;m.rotation.z=a;
       m.position.set(state.contact+Math.cos(a)*r,1.34+Math.sin(a)*r,.82);
     });
     const shake=age<12?(1-age/12)*k.shake*.012:0;
     cam.position.set(Math.sin(t*2)*shake,2.66+Math.sin(t*3)*shake,11.8);
     cam.lookAt(0,1.52,0);gl.render(world,cam)
   },
   dispose(){world.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});gl.dispose()}
 }
}
