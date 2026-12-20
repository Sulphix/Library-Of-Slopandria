// A shared, deterministic scene description. Lesson code supplies transforms
// and constraints. Both renderers consume the same geometry at the same time.
const geometryBench=(()=>{
 const {rad}=engineLab
 const {cos,sin,PI}=Math
 const C={ink:0x142c3c,steel:0x507684,sea:0x03968b,mint:0x71edcf,red:0xf15b32,
   gold:0xffb33e,cream:0xffedc3,blue:0x228cc8,pink:0xf7979d,black:0x0b1c2a,white:0xfaf3dc}
 const vec=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z)
 const quat=()=>new THREE.Quaternion()
 const M=()=>new THREE.Matrix4()
 const shift=(x,y,z)=>M().makeTranslation(x,y,z)
 const tilt=(angle,axis=vec(0,0,1))=>quat().setFromAxisAngle(axis.clone().normalize(),rad*angle)
 const transform=(position=vec(),q=quat(),size=vec(1,1,1))=>M().compose(position,q,size)
 const turn=(angle,axis)=>M().makeRotationFromQuaternion(tilt(angle,axis))
 const size=(x,y=x,z=x)=>M().makeScale(x,y,z)
 const apply=(m,p=vec())=>p.clone().applyMatrix4(m)
 const offset=(p,d,s=1)=>p.clone().addScaledVector(d,s)
 const point=(n,d=2)=>Number(n.toFixed(d)).toString()
 const line=p=>[point(p.x),point(p.y),point(p.z)].join('  /  ')
 const loop=t=>.5-.5*cos(PI*t/2)
 function frame(){
   const parts=[]
   function put(type,color,matrix,parent,alpha=1){
     const m=parent?parent.clone().multiply(matrix):matrix
     if(alpha>0)parts.push({type,color,matrix:m,alpha})
   }
   function block(c,p,dimensions,q,parent,alpha){put('box',c,transform(p,q,dimensions),parent,alpha)}
   function ball(c,p,r,parent,alpha){put('ball',c,transform(p,quat(),vec(r,r,r)),parent,alpha)}
   function hub(c,p,r,width,q,parent,alpha){put('cylinder',c,transform(p,q,vec(r,width,r)),parent,alpha)}
   function shaft(type,c,a,b,r,parent,alpha){
     const delta=b.clone().sub(a),length=delta.length()
     if(length<.00001)return
     const q=quat().setFromUnitVectors(vec(0,1,0),delta.normalize())
     put(type,c,transform(a.clone().lerp(b,.5),q,vec(r,length,r)),parent,alpha)
   }
   const rod=(c,a,b,r=.04,parent,alpha)=>shaft('cylinder',c,a,b,r,parent,alpha)
   function arrow(c,a,b,r=.055,parent){
     const dir=b.clone().sub(a),h=Math.min(.35*dir.length(),5.8*r)
     if(h<.0001)return
     const neck=offset(b,dir.normalize(),-h)
     rod(c,a,neck,r,parent)
     shaft('cone',c,neck,b,Math.min(.53*h,2.5*r),parent)
   }
   function triad(m,r=1.35){
     const origin=apply(m)
     for(const [color,axis] of [[C.red,vec(r)],[C.mint,vec(0,r)],[C.blue,vec(0,0,r)]]){
       arrow(color,origin,apply(m,axis),.038)
     }
     ball(C.cream,origin,.082)
   }
   function track(fn,count=20,color=C.gold,r=.034){
     for(let i=0;i<=count;i++)ball(color,fn(i/count),r)
   }
   function floorMark(p,color=C.gold){
     hub(color,vec(p.x,-2.588,p.z),.14,.023)
   }
   function craft(matrix,scale=1,tint=C.red){
     const m=matrix.clone().multiply(size(scale))
     // An inspection drone. Coral nose and white tail fin give the pose a
     // visible forward vector and an unambiguous roll cue.
     const axial=tilt(-90)
     hub(C.cream,vec(),.31,1.35,axial,m)
     put('cone',tint,transform(vec(.935),axial,vec(.313,.52,.313)),m)
     hub(C.ink,vec(-.71),.285,.15,axial,m)
     hub(C.gold,vec(-.82),.19,.12,axial,m)
     put('ball',C.ink,transform(vec(.19,.235),quat(),vec(.35,.235,.215)),m)
     block(C.cream,vec(-.502,.405),vec(.33,.51,.115),tilt(22),m)
     block(tint,vec(-.585,.611),vec(.31,.1,.132),tilt(22),m)
     for(const side of [-1,1]){
       const q=tilt(-side*13,vec(0,1))
       block(tint,vec(-.08,-.05,.6*side),vec(.53,.095,1.17),q,m)
       block(C.ink,vec(-.19,-.05,side*1.04),vec(.59,.13,.115),q,m)
       ball(side>0?C.mint:C.gold,vec(.116,-.038,1.065*side),.127,m)
     }
   }
   return {parts,put,block,ball,hub,shaft,rod,arrow,triad,track,floorMark,craft,info:[]}
 }
 // The offline 2D reference draws the measured positions and axes using an
 // oblique orthographic projection. Blocks use their full transformed corners.
 function fallback(c,d){
   const view=d.view||[.25,.25],yaw=view[0],pitch=view[1]
   function project(p){
     const x=p.x*cos(yaw)-p.z*sin(yaw),z=p.x*sin(yaw)+p.z*cos(yaw)
     return [400+72*x,244-72*(p.y*cos(pitch)-z*sin(pitch)),p.y*sin(pitch)+z*cos(pitch)]
   }
   const rgb=(h,s=1)=>'rgb('+[16,8,0].map(n=>Math.min(255,Math.round(((h>>n)&255)*s))).join(',')+')'
   const records=d.parts.map(a=>({...a,center:project(apply(a.matrix))})).sort((a,b)=>a.center[2]-b.center[2])
   c.fillStyle='#284856';c.fillRect(0,0,800,540)
   c.strokeStyle='#47717c';c.lineWidth=1
   for(let x=0;x<800;x+=72){c.beginPath();c.moveTo(x,0);c.lineTo(x,486);c.stroke()}
   for(let y=28;y<488;y+=72){c.beginPath();c.moveTo(0,y);c.lineTo(800,y);c.stroke()}
   for(const {type,matrix:m,color,center,alpha} of records){
     const X=m.elements,scale=i=>Math.hypot(X[i],X[i+1],X[i+2])
     const pos=(x,y,z)=>project(apply(m,vec(x,y,z)))
     c.globalAlpha=alpha
     c.strokeStyle=c.fillStyle=rgb(color)
     if(type==='box'){
       const v=Array.from({length:8},(_,i)=>pos((i&1)-.5,((i>>1)&1)-.5,(i>>2)-.5))
       const faces=[[0,1,3,2],[4,5,7,6],[1,3,7,5],[0,2,6,4],[0,1,5,4],[2,3,7,6]]
       const depth=q=>q.reduce((n,i)=>n+v[i][2],0)
       const sorted=faces.map((a,i)=>({a,i})).sort((a,b)=>depth(a.a)-depth(b.a))
       for(const {a,i} of sorted){
         c.fillStyle=rgb(color,[.72,1,.9,.76,.53,1.16][i])
         c.beginPath();a.forEach((j,k)=>k?c.lineTo(v[j][0],v[j][1]):c.moveTo(v[j][0],v[j][1]));c.closePath();c.fill()
       }
     }else if(type==='ball'){
       c.beginPath();c.arc(center[0],center[1],72*scale(0),0,2*PI);c.fill()
       c.fillStyle=rgb(color,1.2);c.beginPath();c.arc(center[0]-15*scale(0),center[1]-18*scale(0),25*scale(0),0,2*PI);c.fill()
     }else{
       const a=pos(0,-.5,0),b=pos(0,.5,0),r=72*scale(0)
       if(type==='cone'){
         const theta=Math.atan2(b[1]-a[1],b[0]-a[0])+PI/2
         c.beginPath();c.moveTo(a[0]+r*cos(theta),a[1]+r*sin(theta));c.lineTo(...b.slice(0,2))
         c.lineTo(a[0]-r*cos(theta),a[1]-r*sin(theta));c.closePath();c.fill()
       }else{
         const pole=Math.hypot(a[0]-b[0],a[1]-b[1])
         if(pole<r*.8){c.beginPath();c.arc(...center.slice(0,2),r,0,2*PI);c.fill()}
         else{c.beginPath();c.moveTo(...a.slice(0,2));c.lineTo(...b.slice(0,2));c.lineWidth=2*r;c.stroke()}
       }
     }
   }
   c.globalAlpha=1
   engineLab.hud(c,...d.info)
 }
 const rigs=new Map()
 function chapter(section,id,area,read){
   rigs.set(section,read)
   return engineLab.chapter(section,id,area,(c,key,p,t)=>fallback(c,read(key,p,t)))
 }
 return {chapter,rigs,C,vec,quat,M,shift,tilt,transform,turn,size,apply,offset,point,line,loop,frame}
})()
