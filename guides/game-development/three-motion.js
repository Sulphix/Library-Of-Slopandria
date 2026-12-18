// Shared world for the motion chapters. One scene unit corresponds to 100
// simulation pixels. Side-scroller locomotion stays in the X/Y plane, while
// articulated limbs, particles, surfaces and shadows occupy depth.
;(()=>{
 const {PI,abs,max,min,sin,cos,hypot,sqrt,exp,atan2,acos,floor,round}=Math,tau=PI*2,deg=PI/180
 const clamp=(a,b=0,c=1)=>max(b,min(c,a)),mix=(a,b,f)=>a+(b-a)*f
 const ease=a=>clamp(a)**2*(3-2*clamp(a)),fract=x=>x-floor(x),rand=i=>fract(sin(211.8*i+14.2)*1734.58)
 const ink=0x172b3a,navy=0x235264,teal=0x348088,orange=0xf36328,cream=0xffedc4,amber=0xffb131,mint=0x76fadc
 const move=(a,b,h)=>[a[0]+cos(b)*h,a[1]+sin(b)*h]
 function solve(a,b,l,m,sign){
   const f=atan2(b[1]-a[1],b[0]-a[0]),d=clamp(hypot(b[1]-a[1],b[0]-a[0]),abs(l-m)+.01,l+m)
   return [a,move(a,f+sign*acos(clamp((d*d+l*l-m*m)/(2*d*l),-1,1)),l),move(a,f,d)]
 }
 function step(j,t,d){
   const u=fract(t+j*.5)
   return u<.5?[d*(.5-2*u),0]:[d*(ease(2*u-1)-.5),-45*sin(tau*(u-.5))]
 }
 function factory(ch,{T,scene,camera,position:i,spec}){
   const face=ch===12&&i>=17&&i<=22
   const fx=ch===13,night=fx&&[0,1,2,3,5,7,9,13,14].includes(i)
   const distance=8.5,model=new T.Group()
   model.scale.setScalar(.01);model.position.set(-4,4.14,0);scene.add(model)
   const vector=(x,y,z)=>new T.Vector3(x,-y,z)
   const hemi=new T.HemisphereLight(night?0x97beff:0xd9f4ff,night?0xc197ba:0xe9b38e,night?1.18:1.55)
   const sun=new T.DirectionalLight(night?0x99dbff:0xffe6c6,night?1.8:2.55)
   sun.position.set(-4,8,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
   Object.assign(sun.shadow.camera,{left:-6,right:6,bottom:-5,top:6,near:.2,far:28});sun.shadow.camera.updateProjectionMatrix()
   sun.shadow.normalBias=.012;sun.shadow.bias=-.0002
   const rim=new T.DirectionalLight(night?0xff8346:0xffd69a,2.25)
   rim.position.set(3,3,-4);scene.add(hemi,sun,rim)
   scene.background=new T.Color(night?0x0b1630:0xb7dcdf)
   scene.fog=new T.Fog(night?0x172944:0xe4d5b9,10,26)
   // Batch rigid parts by primitive. Updating a pose only changes matrices
   // and colors. Geometries, draw buffers and materials survive scrubbing.
   const matte=new T.MeshStandardMaterial({roughness:.5,metalness:.18})
   const glass=new T.MeshStandardMaterial({roughness:.17,metalness:.25})
   const bright=new T.MeshBasicMaterial()
   const batches=[]
   function batch(geometry,n,material=matte){
     const m=new T.InstancedMesh(geometry,material,n)
     m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false
     m.castShadow=m.receiveShadow=material!==bright
     model.add(m);batches.push(m);return m
   }
   const box=batch(new T.BoxGeometry(),300),ball=batch(new T.SphereGeometry(1,18,12),230)
   const rod=batch(new T.CylinderGeometry(1,1,1,14),260)
   const shine=batch(new T.SphereGeometry(1,28,20),26,glass),led=batch(new T.SphereGeometry(1,10,8),120,bright)
   const cone=batch(new T.CylinderGeometry(.76,1,1,6),80)
   const helper=new T.Object3D(),color=new T.Color(),up=new T.Vector3(0,1,0),axis=new T.Vector3()
   function instance(m,col){
     const j=m.count++
     helper.updateMatrix();m.setMatrixAt(j,helper.matrix);m.setColorAt(j,color.setHex(col))
   }
   function place(m,x,y,z,w,h,d,col,a=0,b=0,c=0){
     helper.position.set(x,-y,z);helper.scale.set(max(.001,w),max(.001,h),max(.001,d));helper.rotation.set(c,b,-a)
     instance(m,col)
   }
   const block=(...v)=>place(box,...v),orb=(...v)=>place(ball,...v),bulb=(x,y,z,r,col)=>place(led,x,y,z,r,r,r,col)
   function bar(x,y,z,X,Y,Z,r,col,kind=rod){
     axis.set(X-x,y-Y,Z-z);const len=axis.length()
     if(len<.001)return
     helper.position.set((x+X)/2,-(y+Y)/2,(Z+z)/2);helper.scale.set(r,len,r)
     helper.quaternion.setFromUnitVectors(up,axis.normalize());instance(kind,col)
   }
   const disk=(x,y,z,r,d,col)=>bar(x,y,z-d/2,x,y,z+d/2,r,col)
   function deck(x,y,w,off=0,depth=198){
     block(x+w/2,y+183,0,w,365,depth-5,ink)
     block(x+w/2,y+12,0,w,24,depth,navy)
     block(x+w/2,y+2,0,w,4,depth+1,0xb7ccb0)
     block(x+w/2,y+24,0,w,4,depth+3,ink)
     for(let q=x+((70-off%70)%70)+1;q<x+w-3;q+=70){
       block(q,y+10,0,2,21,depth+1,0x405966)
       if(q<x+w-33)block(q+20,y+11,depth/2,19,3,2,amber)
     }
   }
   function vista(dx=0){
     // Distant polygonal stone spires with warm sunlit caps.
     for(let j=0;j<39;j++){
       const z=-450-(j%3)*230
       const x=fract((j*223-dx+1300)/3300)*3300-1250
       const h=560+rand(j+4)*260
       place(cone,x,970-h/2,z,53+rand(j)*105,h,84,[0x356271,0x699392,0x477080][j%3],0,j)
       place(cone,x,970-h-4,z,42+rand(j)*80,9,66,night?0x324056:0x93aa81,0,j)
     }
     if(!night)bulb(903,27,-815,112,0xffedb5)
   }
   function platform(off=0){vista(off);deck(-350,414,1500,off)}
   function aim(x=400,y=253,d=distance,yaw=.09,tilt=.092){
     const a=x/100-4,b=4.14-y/100
     camera.position.set(a+sin(yaw)*d*cos(tilt),b+sin(tilt)*d,cos(yaw)*d*cos(tilt))
     camera.lookAt(a,b,0)
   }
   function target(x,y,z,r=20){
     for(let j=0;j<4;j++){
       const a=j*PI/2
       bar(x+cos(a)*(r-5),y+sin(a)*(r-5),z,x+cos(a)*(r+9),y+sin(a)*(r+9),z,2.5,mint)
     }
     bulb(x,y,z,4,0x52fff5)
   }
   // Arm and leg segments use separate lateral planes at the shoulder and
   // hip sockets. The projected targets use two-link inverse kinematics.
   function pilot(x,y,o={}){
     const scale=o.s??1,dir=o.dir??1,z0=o.z??0,H=[0,0],S=[o.lean??7,-82-(o.chest??0)]
     const X=v=>x+scale*v*dir,Y=v=>y+v*scale,Z=v=>z0+v*scale
     function segment(a,b,z,r,col){bar(X(a[0]),Y(a[1]),Z(z),X(b[0]),Y(b[1]),Z(z),r*scale,col)}
     function solid(m,a,b,z,w,h,d,col,t=0){place(m,X(a),Y(b),Z(z),w*scale,h*scale,d*scale,col,t*dir)}
     function joint(a,z,r,col){solid(ball,...a,z,r,r,r,col)}
     function chain(list,arm,side){
       const [A,B,C]=list,z=side*(arm?37:16),r=arm?11:13
       for(const [a,b] of [[A,B],[B,C]]){
         segment(a,b,z,r-3,ink)
         const trim=t=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
         segment(trim(.16),trim(.84),z,r,arm?orange:teal)
         segment(trim(.64),trim(.73),z,r+.45,arm?cream:amber)
         if(o.bones&&side>0)segment(a,b,z+r+3,2,mint)
       }
       for(const q of [A,B,C]){
         joint(q,z,r+1.6,ink)
         solid(ball,...q,z+side*r,r*.59,r*.59,.35*r,cream)
         if(o.bones&&side>0)solid(led,...q,z+r+4,4,4,4,mint)
       }
       if(arm)joint(C,z,12,amber)
       else{
         solid(ball,C[0]+8,C[1]+3,z,24,11,13,ink)
         solid(box,C[0]+8,C[1]+12.5,z,43,5,25,orange)
       }
     }
     const L=75*(o.legs??1)
     chain(solve(H,o.far??[-37,126],L,L,-1),false,-1)
     chain(solve(H,o.near??[36,126],L,L,-1),false,1)
     chain(solve(S,o.other??[50,4],57,61,1),true,-1)
     chain(o.arm??solve(S,o.hand??[28,5],57,61,1),true,1)
     segment(H,S,0,22,ink)
     segment([1,-16],S,0,24,orange)
     solid(ball,S[0]+7,S[1]+16,0,23,26,29,cream)
     segment([-27,-24],[S[0]-27,S[1]+9],0,15,navy)
     solid(box,-25,-44,0,19,41,43,navy)
     solid(box,-31,-45,0,10,7,44,amber)
     solid(ball,0,-6,0,25,12,28,ink)
     solid(ball,S[0],S[1]-11,0,27,10,28,0xca4221)
     const [a,b]=o.head??[S[0]+7,S[1]-46],f=o.tilt||0
     const head=(m,dx,dy,z,w,h,d,col)=>solid(m,a+dx*cos(f)-dy*sin(f),b+dx*sin(f)+dy*cos(f),z,w,h,d,col,f)
     head(ball,0,0,0,33,35,34,cream)
     head(ball,0,-17,0,31,20,31,orange)
     head(shine,16,1,0,25,23,33,ink)
     head(led,34,-1,0,6,4,22,0x85ffff)
     for(const side of [-1,1]){
       head(ball,-11,3,side*31,14,14,6,ink);head(ball,-11,3,side*35,10,10,6,orange)
       head(led,-11,3,side*40,4,4,1,mint)
     }
     if(o.pouch!=null){
       const q=move(H,PI/2+o.pouch,66)
       segment(H,q,38,4,ink);joint(q,38,19,amber);solid(box,...q,54,10,10,6,orange)
     }
   }
   function walk(x,base,t,d,s=1,o={}){
     const k=124-5*cos(2*tau*t),a=o.weight??1
     const foot=j=>{let [f,h]=step(j,t,d);return [mix(j?-32:32,f,a),k+h*a]}
     pilot(x,base-s*(k+15),{s,near:foot(0),far:foot(1),lean:8+d*.05,hand:[35-d*.49*cos(tau*t)*a,-1],other:[35+d*.49*cos(tau*t)*a,-1],...o})
   }
   let message='',cue=spec.cue,clock=null,rumble=null,extra=null
   function overlay(c,p,t){
     if(extra)extra(c,p,t)
     const top=clock?414:rumble?396:474
     c.fillStyle='#102531f2';c.fillRect(0,top,800,540-top)
     c.lineCap='round'
     function line(x,y,X,Y,w,col){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
     function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
     if(clock){
       const [lo,hi,press,dt,bound]=clock,X=f=>400+338*f/bound
       line(62,444,738,444,7,'#41737b');line(X(lo),444,X(hi),444,10,'#72fadc')
       line(400,426,400,460,3,'#fff0c8');dot(X(press),444,10,'#fa723e');dot(X(clamp(dt,-bound,bound)),444,5,'white')
     }
     if(rumble){
       c.beginPath()
       for(let j=0;j<=600;j++)c.lineTo(100+j,446+39*sin(.211*j)*p.strength*.01*clamp(1-j/max(1,p.pulse)))
       c.strokeStyle='#72fadc';c.lineWidth=3;c.stroke()
       const x=100+clamp((t-1.2)*1000,0,600)
       line(x,399,x,488,4,'#fa723e')
     }
     c.font='600 23px Segoe UI,sans-serif';c.textAlign='center';c.fillStyle='#a8f4e3'
     c.fillText(message,400,rumble?521:clock?506:515)
   }

   // Fixed-step constraint projection. Start from the bind pose for every
   // time query so comparisons remain deterministic after seeks.
   function simulate(t,pts,edges,gravity,wind=0){
     for(let k=0;k<floor(t*60);k++){
       for(let j=0;j<pts.length;j++){
         const v=pts[j],[x,y]=v
         v[0]+=(x-v[2])*.988-wind*(1+sin(k*.1-j*.1))/3600;v[1]+=(y-v[3])*.988+gravity/3600
         v[2]=x;v[3]=y
       }
       for(let n=0;n<6;n++){
         for(const [a,b,d] of edges){
           const x=a[0]-b[0],y=a[1]-b[1],f=.5*(1-d/max(.01,hypot(x,y)))
           a[0]-=x*f;a[1]-=y*f;b[0]+=x*f;b[1]+=y*f
         }
         for(const v of pts)if(v[1]>395){v[1]=395;v[2]=mix(v[2],v[0],.3)}
         if(pts.length===60)for(const j of [0,5]){pts[j][0]=418-j*14;pts[j][1]=172}
       }
     }
   }
   function dynamic(count,index,mat){
     const geo=new T.BufferGeometry(),attr=new T.BufferAttribute(new Float32Array(count*3),3)
     geo.setAttribute('position',attr);geo.setIndex(index)
     const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;model.add(mesh)
     return {point:(k,x,y,z)=>attr.setXYZ(k,x,-y,z),finish(){attr.needsUpdate=true;geo.computeVertexNormals()}}
   }
   let cloth,hair
   if(ch===12&&i===16){
     const ix=[]
     for(let j=6;j<60;j++)if(j%6)ix.push(j-7,j-6,j,j,j-1,j-7)
     cloth=dynamic(60,ix,new T.MeshStandardMaterial({color:0xc8351c,roughness:.88,side:T.DoubleSide}))
     cue='The cape hangs from two clasps behind the shoulders. Its links solve in the motion plane, with folds added across the width of the fabric.'
   }
   if(face&&(i===17||i===18)){
     const g=new T.BufferGeometry(),n=i===17?96:750
     const pts=new T.BufferAttribute(new Float32Array(n*16*3),3),cols=new T.BufferAttribute(new Float32Array(n*16*3),3)
     for(let k=0;k<n*16;k++){
       color.setHex([0x743c26,0x391a22,0xbb7442,0x4c2634,0x53242b][floor(k/16)%5])
       cols.setXYZ(k,color.r,color.g,color.b)
     }
     g.setAttribute('position',pts);g.setAttribute('color',cols)
     const strands=new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true}))
     strands.frustumCulled=false;model.add(strands)
     hair=(p,t)=>{
       let index=0
       for(let j=0;j<(p.strands??96);j++){
         const k=rand(j)*2-1,wave=(p.wind??35)*sin(t*tau/3+j*.05)*.64
         const len=(p.length??104)*(.65+.4*rand(j+20)),x=k*155
         let prev
         for(let l=0;l<=8;l++){
           const v=l/8,X=400+x*(.38+.62*ease(v*1.65))+v*v*(wave+(p.fly??0)*k*rand(j+5)*.43)
           const Y=56+v*v*(32+abs(x)*.66+len)
           const Z=48+100*sin(PI*v*.64)+25*rand(j+71)
           if(l){pts.setXYZ(index++,...prev);pts.setXYZ(index++,X,-Y,Z)}
           prev=[X,-Y,Z]
         }
       }
       g.setDrawRange(0,index);pts.needsUpdate=true
     }
   }
   if(face){
     if(i===20)cue='Smile and blink deform the facial features independently. Compare the eyelid opening with the changing mouth corners.'
     if(i===21)cue='A moving glint sits on each curved iris. The glint is a separate emissive highlight to isolate its size.'
     if(i===22)cue='Move the light across the face. Warm fill approximates scattering while a separate glossy lobe adds surface reflection.'
   }
   const skin=face?new T.MeshStandardMaterial({color:0xf0a576,roughness:.62}):null
   const skull=face?batch(new T.SphereGeometry(1,48,32),1,skin):null
   function portrait(p,t,u){
     aim(400,265,8.5,.04,.025)
     const a=sin(tau*u),smile=(p.smile??12)*.01*(i===19?.5+.5*a:1)
     const blink=i===20?p.blink*.01:i===19?.98*max(0,cos(tau*u))**22:0
     const jaw=i===19?p.speech*abs(sin(t*6))*.45:4
     if(i===22){
       sun.position.set(6*a,2,2);sun.intensity=2.8
       hemi.intensity=.26+1.6*p.scatter*.01
       skin.roughness=1-p.shine*.008;skin.emissive.setHex(0xb23019);skin.emissiveIntensity=p.scatter*.006
     }
     orb(400,527,0,255,118,116,navy)
     bar(400,339,0,400,490,0,63,0xbd674d)
     place(skull,400,241,0,145,185,119,0xffffff)
     orb(400,206,-43,159,199,118,0x391e29)
     for(let j=0;j<8;j++){
       const x=(j-3.5)*35
       orb(400+x,63+.0037*x*x,39,48,49,61,j%2?0x4c2631:0x40242b,.35)
     }
     for(const side of [-1,1]){
       orb(400+side*144,247,0,22,44,21,0xc97858)
       const x=400+side*61,hh=max(.025,1-blink)
       orb(x,240,101,34,23*hh,14,0xfffcf8)
       place(shine,x,240,114,19,19*hh,6,0x236465)
       orb(x,240,119,p.pupil??11,(p.pupil??11)*hh,4,0x0b1720)
       const hi=p.glint??4
       if(hi&&hh>.16)place(led,x+8*a,240-7*hh,123,hi,hi*hh,2,0xffffff)
       bar(x-23,201-smile*14,108,x+23,197-smile*14,105,6,0x411e25)
       orb(x,240-22*hh,108,32,3,7,0x482931)
     }
     orb(400,275,116,13,16,14,0xe38a61)
     orb(400,333+jaw*.27,104,42,5+jaw*.42,7,0x601f30)
     for(let k=0;k<=18;k++){
       const f=k/9-1
       orb(400+47*f,329-smile*f*f*26,111-6*f*f,5,4,4,0x732f39)
     }
     if(hair)hair(p,t)
     message=['Guide curves','Individual fibers','Jaw and brow motion','Expression weights','Corneal glint','Fill and surface reflection'][i-17]
   }
   if(ch===12&&i===4)cue='Two-link leg solves keep the boots planted as the hips and spine share the reaching motion.'
   if(ch===12&&i===14)cue='The puppet falls under gravity. Link lengths and floor contact are constrained in the motion plane. Limb collisions are omitted.'
   if(ch===12&&i===6)cue='Closest turn wins in a small synthetic library. The gold path shows the selected turn and cyan dots show the requested path.'
   function character(p,t,u){
     const a=sin(tau*u)
     if(face)return portrait(p,t,u)
     if(i===0||i===5){
       vista()
       const h=p.step*(.5+.5*cos(tau*u)),q=h*p.weight/100,y=273-min(0,q),o=399-y
       deck(-300,414,700);deck(400,414-h,700)
       pilot(379,y,{near:[70,o-q],far:[-56,o],bones:true})
       message='Sole '+(abs(h-q)<.5?'in contact':(h>0?'inside stone by ':'above stone by ')+round(abs(h-q))+' px');return
     }
     if(i===6){
       aim(400,356,9,.15,.78);deck(-300,414,1400,0,1150)
       const angles=Array.from({length:p.clips},(_,j)=>mix(-90,90,j/(p.clips-1)))
       const chosen=angles.reduce((a,b)=>abs(a-p.turn)<=abs(b-p.turn)?a:b)
       const path=(a,k)=>[400+320*k*sin(a*k*deg*.62),230-420*k*cos(a*k*deg*.62)]
       for(const ang of angles)for(let k=0;k<18;k++){
         const [x,z]=path(ang,k/18),[X,Z]=path(ang,(k+1)/18)
         bar(x,411,z,X,411,Z,ang===chosen?6:2.6,ang===chosen?amber:teal)
       }
       for(let k=0;k<=18;k++){const [x,z]=path(p.turn,k/18);bulb(x,405,z,4,mint)}
       const f=ease(u*1.25),[x,z]=path(chosen,f)
       // Rotate instance transforms as a group around the runner's root.
       const start=batches.map(m=>m.count)
       walk(x,414,t*1.6,100,.46,{z})
       const R=new T.Matrix4().makeTranslation(x,0,z).multiply(new T.Matrix4().makeRotationY(PI/2-chosen*deg*f)).multiply(new T.Matrix4().makeTranslation(-x,0,-z)),M=new T.Matrix4()
       batches.forEach((m,j)=>{for(let k=start[j];k<m.count;k++){m.getMatrixAt(k,M);m.setMatrixAt(k,M.premultiply(R))}})
       message='Selected '+chosen.toFixed(1)+'°    •    Error '+abs(chosen-p.turn).toFixed(1)+'°';return
     }
     const travel=i===10?2*p.stride*t*p.root/100:0
     platform(travel)
     if(i===1){
       const b=.75+a*p.swing*deg,A=[7,-82],E=move(A,b,57)
       pilot(323,273,{arm:[A,E,move(E,b-p.bend*deg,61)],bones:true})
       message='Shoulder   →   elbow   →   wrist'
     }else if(i<=4){
       const goal=[324+p.range+30*a,191-(p.lift??0)+28*cos(tau*u)]
       const reach=i===4?clamp(goal[0]-413,0,104)*p.body/100:0
       const x=317+reach*.42,y=273+reach*.16
       pilot(x,y,{lean:7+reach*.58,hand:[goal[0]-x,goal[1]-y],near:[362-x,399-y],far:[287-x,399-y],bones:true})
       target(...goal,49)
       message=hypot(goal[0]-324-reach,goal[1]-191-reach*.16)>118?'Outside arm span':'Wrist on target'
     }else if([7,8,10,13].includes(i)){
       const b=max(.001,(p.blend??0)/1000),weight=i===7?ease((min(t-1,3+b-t))/b):1
       const d=i===8?mix(32,116,p.speed/100):p.stride??90
       if(i===10)for(let j=-4;j<20;j++)block(j*60-travel%60,413,37,4,2,116,amber)
       walk(390,414,t,d,1,{weight,lean:82*sin((p.direction??6)*deg),chest:(p.bob??0)*sin(tau*t*(p.cycles??0)/4)})
       message=i===7?'Walk contribution   '+round(weight*100)+'%':i===10?'Root travel   '+round(travel)+' px':i===13?'Walking   +   breathing':'Short stride   ←   '+p.speed+'%   →   Long stride'
     }else if(i===24){
       for(const [x,k] of [[216,1],[564,1-p.scale*.01]]){
         const y=275+5*cos(2*tau*t),h=y+(399-y)*(1-k)*p.correct/100
         const f=j=>{const [dx,dy]=step(j,t,84);return [dx*k,(399-y+dy)*k]}
         pilot(x,h,{near:f(0),far:f(1),legs:k,lean:10,hand:[35-40*cos(tau*t),0],bones:true})
       }
       message='Source                                 Shorter legs'
     }else if(i===9){
       const f=clamp(t-.8),z=4*f*(1-f)*p.height,d=p.land/1000
       const q=t<.8?35*sin(PI*clamp((t-.5)/.3)):t>=1.8?35*(1-ease((t-1.8)/max(.001,d))):0
       pilot(400,273-z+q,{near:[35,126-q],far:[-38,126-q],lean:q,hand:[75,-2-2*q-z*1.1]})
       message=t<.5?'Idle':t<.8?'Takeoff':t<1.3?'Rising':t<1.8?'Falling':t<1.8+d?'Landing':'Idle'
     }else if(i===11){
       block(p.goal,413,0,134,3,193,mint)
       const f=clamp((t-.7)/1.4),end=mix(460,p.goal,p.warp/100)
       pilot(mix(128,460,f)+ease(f)*(end-460),414-f*(1-f)*660-141*.66,{s:.66})
       message='Landing error   '+round(abs(end-p.goal))+' px'
     }else if(i===12){
       const y=213+p.height*a,b=clamp(atan2(y-145,195),-p.limit*deg,p.limit*deg)
       pilot(314,273,{tilt:b});bulb(523,y,0,13,mint)
       for(let k=44;k<270;k+=13)bulb(...move([328,145],b,k),0,2,mint)
       message='Head pitch   '+round(-b/deg)+'°'
     }else if(i===14){
       const pts=[[280,225],[289,143],[316,281],[274,345],[343,269],[375,333],[252,185],[294,227],[335,172],[355,219],[295,97]].map(([x,y],j)=>[x,y,x-(j===1||j===10?p.impulse/60:0),y])
       const pairs=[[0,1],[0,2],[2,3],[0,4],[4,5],[1,6],[6,7],[1,8],[8,9],[1,10],[0,10]]
       simulate(t,pts,pairs.map(([a,b])=>[pts[a],pts[b],hypot(pts[a][0]-pts[b][0],pts[a][1]-pts[b][1])]),p.gravity)
       for(const [j,[A,B]] of pairs.entries()){
         if(j>8)continue
         const z=j===0?0:j<3?-15:j<5?15:j<7?-30:30
         const [x,y]=pts[A],[X,Y]=pts[B]
         bar(x,y,z,X,Y,z,j===0?24:11,j<5&&j?teal:orange)
         orb(X,Y,z,14,14,14,ink)
       }
       const [x,y]=pts[10];orb(x,min(380,y),0,34,34,34,cream);place(shine,x+9,min(380,y),16,26,21,18,ink)
       message='Gravity   '+p.gravity+' px/s²   •   11 links'
     }else if(i===15){
       const d=max(0,t-.65),b=p.force*deg*sin(14*d)*exp(-d*p.decay)
       pilot(350,273,{hand:move([7,-82],b,115)});target(472,191,42)
       if(t<.65)bulb(472,t*290,42,16,amber)
       message=t<.65?'Approach':'Spring recovery'
     }else if(i===16){
       const v=[],edges=[]
       for(let j=0;j<60;j++){
         let x=418-(j%6)*14,y=172+floor(j/6)*19
         v.push([x,y,x,y])
         if(j%6)edges.push([v[j-1],v[j],14])
         if(j>=6)edges.push([v[j-6],v[j],19])
         if(j>=6&&j%6)edges.push([v[j-7],v[j],hypot(14,19)])
       }
       simulate(t,v,edges,p.gravity,p.wind)
       for(let j=0;j<60;j++)cloth.point(j,v[j][0],v[j][1],(j%6-2.5)*12+4*sin(j%6*2+t))
       cloth.finish();pilot(456,273)
       bar(348,172,26,448,182,26,5,amber);message='Pinned collar   •   60 cloth points'
     }else follow(p,t)
   }

   let light,particles,smoke,panes,sprite,atlas,fluid
   if(fx&&night){
     light=new T.PointLight(0xff6021,8,7);scene.add(light);light.position.set(0,.82,.25)
   }
   if(fx&&(i===1||i===2||i===3||i===14)){
     // The vertex stage integrates one trajectory per point. Time, swirl,
     // launch speed and normal direction are uniforms shared by the batch.
     const geo=new T.BufferGeometry(),a=new Float32Array(4000*3)
     for(let j=0;j<a.length;j++)a[j]=rand(j+1)
     geo.setAttribute('position',new T.BufferAttribute(a,3))
     const values={clock:{value:0},speed:{value:0},swirl:{value:0},orientation:{value:0}}
     const shader=new T.ShaderMaterial({uniforms:values,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
       vertexShader:`
         uniform float clock,speed,swirl,orientation;
         varying vec3 tint;
         varying float alpha;
         void main(){
           vec3 p;
           float r=position.x, s=position.y, q=position.z;
           ${i===2?`
           float radius=30.+205.*s, a=r*6.283185+clock*2.617994+.01*radius*swirl;
           p=vec3(400.+cos(a)*radius*1.28,-220.+sin(a)*radius*.76,(q-.5)*210.+cos(a)*.28*radius);
           tint=mix(vec3(.1,.82,.83),vec3(1.,.51,.06),step(.79,q));alpha=.87;
           `:`
           float age=${i===1?'fract(q+clock/2.4)*2.4':'clock'};
           float a=(r-.5)*${i===14?'1.37':'2.1'}+orientation;
           float v=speed*(.32+.68*s), g=${i===1?'351.':'500.'};
           p=vec3(400.+sin(a)*v*age,-${i===14?'286.':'400.'}+cos(a)*v*age-g*age*age*.5,(fract(r*19.7)-.5)*v*age*.47);
           tint=mix(vec3(1.,.15,.016),vec3(1.,.89,.36),s);alpha=smoothstep(-412.,-383.,p.y);
           `}
           gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
           gl_PointSize=(4.+4.*q)*8.5/max(1.,gl_Position.w);
         }`,
       fragmentShader:`
         varying vec3 tint;
         varying float alpha;
         void main(){
           float r=length(gl_PointCoord-.5);
           gl_FragColor=vec4(tint,alpha*(1.-smoothstep(.15,.5,r)));
           #include <colorspace_fragment>
         }`})
     const points=new T.Points(geo,shader);points.frustumCulled=false;model.add(points)
     particles=(p,t)=>{
       values.clock.value=t;values.speed.value=p.speed??435;values.swirl.value=p.swirl??0
       values.orientation.value=(p.normal??0)*deg;geo.setDrawRange(0,p.count??126)
       points.visible=p.material!==0
     }
     if(i===2)cue='The GPU computes one swirling trajectory for each point in a single draw. Rotate the view to see how the particles fill the vortex.'
   }
   if(fx&&[0,3,5,7].includes(i)){
     // Billboards in world space. The surface depth gap here has an exact
     // analytic solution because the intersecting stone is a horizontal plane.
     const geometry=new T.PlaneGeometry(1,1)
     const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{fade:{value:0},soft:{value:[0,5].includes(i)?1:0}},
       vertexShader:`
         varying vec2 coords; varying float gap; varying vec3 colorIn;
         void main(){
           coords=uv*2.-1.;colorIn=instanceColor;
           vec4 world=modelMatrix*instanceMatrix*vec4(position,1.);
           gap=world.y*100.;
           gl_Position=projectionMatrix*viewMatrix*world;
         }`,
       fragmentShader:`
         varying vec2 coords; varying float gap; varying vec3 colorIn;
         uniform float fade,soft;
         void main(){
           if(soft>.5&&gap<0.)discard;
           float f=1.-smoothstep(.06,1.,length(coords));
           float alpha=colorIn.b*f*f*(soft>.5?smoothstep(0.,max(.01,fade),gap):1.);
           vec3 tint=mix(vec3(.66,.79,.92),vec3(1.,.11,.005),colorIn.r);
           tint=mix(tint,vec3(1.,.77,.16),colorIn.r*f);
           gl_FragColor=vec4(tint,alpha);
           #include <colorspace_fragment>
         }`})
     const clouds=batch(geometry,160,mat);clouds.castShadow=clouds.receiveShadow=false
     smoke=(x,y,z,r,a,fire=0,fade=0)=>{
       mat.uniforms.fade.value=fade
       place(clouds,x,y,z,r*2,r*2,1,cream)
       clouds.setColorAt(clouds.count-1,color.setRGB(fire,0,a))
     }
     if(i===0||i===5)cue='Smoke quads intersect a horizontal floor. Their shader computes the distance above the plane at each fragment and fades near the surface. Set fade to zero to expose the hard cut.'
   }
   if(fx&&i===4){
     const n=96,w=n*4
     atlas=new T.DataTexture(new Uint8Array(w*w*4),w,w)
     atlas.magFilter=atlas.minFilter=T.LinearFilter
     atlas.repeat.set(.25,.25)
     sprite=new T.Sprite(new T.SpriteMaterial({map:atlas,transparent:true,depthWrite:false}))
     sprite.scale.set(3.9,3.9,1);sprite.position.set(-1.6,1.9,0);scene.add(sprite)
     const map=new T.Mesh(new T.PlaneGeometry(3.4,3.4),new T.MeshBasicMaterial({map:atlas.clone(),color:0xffffff,transparent:true}))
     map.material.map.repeat.set(1,1);map.material.map.offset.set(0,0);map.position.set(2,1.95,0);scene.add(map)
     cue='A billboard samples one cell of a generated smoke atlas. The gold marker points to the current frame. The camera can turn while the sprite keeps facing the lens.'
     let frames=0
     sprite.userData.fill=p=>{
       if(frames===p.frames)return
       frames=p.frames
       const data=atlas.image.data;data.fill(0)
       for(let j=0;j<frames;j++){
         const f=j/(frames-1)
         for(let l=0;l<15;l++){
           const a=rand(l)*tau+3*f,r=7+23*f
           const X=n*.5+cos(a)*r*.58,Y=n*(.31+.27*f)+sin(a)*r*.6,R=r*(.45+.53*rand(l+9))
           for(let x=0;x<n;x++)for(let y=0;y<n;y++){
             const k=4*((3-floor(j/4))*n*w+(j%4)*n+y*w+x)
             const b=clamp(1-hypot(x-X,y-Y)/R)
             data[k]=240;data[k+1]=222;data[k+2]=185;data[k+3]=min(255,data[k+3]+round(130*b*b))
           }
         }
       }
       atlas.needsUpdate=map.material.map.needsUpdate=true
     }
   }
   if(fx&&i===9){
     panes=[]
     for(let j=0;j<42;j++){
       const g=new T.CylinderGeometry(169,169,30,12,1,false,0,tau/3)
       const m=new T.Mesh(g,new T.MeshStandardMaterial({color:j%2?0x46aa9c:0x97d8c1,roughness:.27,metalness:.25}))
       m.castShadow=true;model.add(m);panes.push(m)
     }
   }
   if(fx&&i===6){
     const g=new T.BufferGeometry(),a=new T.BufferAttribute(new Float32Array(620*10*3),3)
     g.setAttribute('position',a)
     const lines=new T.LineSegments(g,new T.LineBasicMaterial({color:0x99fbe4,transparent:true,opacity:.83}))
     lines.frustumCulled=false;model.add(lines)
     fluid=(p,u)=>{
       const r=p.radius;let k=0
       for(let j=0;j<620;j++){
         const y=rand(j)*418-209,x=fract(rand(j+876)+u)*990-76
         for(let h=0;h<10;h++){
           const X=x-floor((h+1)/2)*4,q=X-303,b=exp(-q*q/(r*r*2.7)),d=(X-303-r)/280
           const offset=(y<0?-1:1)*r*b*1.18*exp(-abs(y)/r)
           const z=rand(j+204)*107-54
           a.setXYZ(k++,X,-240-y-offset-p.curl*15*sin(11*d+y*.025-tau*u)*ease(d)*exp(-abs(y)/150),z)
         }
       }
       a.needsUpdate=true
     }
   }
   if(fx&&i===12||ch===14&&i===12)cue=fx?'A damped deformation flattens the sample under the plate. Both horizontal radii expand to conserve the ellipsoid’s volume.':'Follow the ball through contact and rebound. Horizontal radii compensate for the changing height to conserve volume.'
   if(fx&&i===15)extra=(c,p,t)=>{
     for(let y=46;y<387;y+=3){
       const x=400-p.width/2,a=sin((y-46)*PI/341),d=p.shift*a*sin(y*.07+tau*t)*cos(y*.025+tau*t/3)
       c.drawImage(c.canvas,x-d,y,p.width,3,x,y,p.width,3)
     }
     c.beginPath();c.arc(400,220,16,0,tau);c.strokeStyle='#51ffe1';c.lineWidth=3;c.stroke()
   }
   function effects(p,t,u){
     if(particles)particles(p,t)
     if(![4,6,9,10].includes(i))platform()
     if(i===0||i===5){
       block(400,552,0,1800,275,960,navy)
       for(let j=0;j<88;j++){
         const a=rand(j)*tau,r=32+rand(j+37)*76
         smoke(400+146*sin(a+tau*u)+54*cos(tau*u*2+j),414-p.height-20*sin(tau*u)-42*rand(j+11)+39*cos(a),100*rand(j+26)-50,r,.46,0,p.fade)
       }
       message=p.fade?'Soft edge   •   '+p.fade+' px fade':'Hard intersection'
     }else if([1,2,3,13,14].includes(i)){
       if(i===14){
         const a=p.normal*deg
         block(400-sin(a)*49,286+cos(a)*49,0,328,98,90,p.material?teal:0x99765b,a)
         block(400,286,0,329,5,91,orange,a)
       }
       if(i===3){
         for(let j=0;j<48;j++)smoke(400+(rand(j)-.5)*(130+70*t),400-t*(86+rand(j+8)*74),rand(j+31)*85,40+40*t,p.smoke*.003*clamp(t*5)*(1-u))
         const f=p.flash*.01*exp(-t*6);light.intensity=2+f*72
         if(f>.001)smoke(400,320,84,250*f,1,1)
       }
       if(i===13||p.material===0)for(let j=0;j<47;j++){
         const y=i===14?286:400
         const a=(rand(j)-.5)*(i===14?1.37:2.1)+(p.normal??0)*deg,v=435*(.32+.68*rand(j+73))
         const dx=sin(a)*v,dy=cos(a)*v,hit=(dy+sqrt(dy*dy+1000*(400-y)))/500
         const bounce=(p.bounce??30)*.01*(hit*500-dy),dt=clamp(t-hit,0,2*bounce/500)
         const Y=t<=hit?y-dy*t+250*t*t:400-bounce*dt+250*dt*dt
         const f=min(hit,t)+dt,r=(p.size??7)*(.48+rand(j+22)*.66)
         block(400+dx*(min(hit,t)+dt*.6),Y,(rand(j+2)-.5)*90*min(1,f*3),r*1.7,r*2,r,j%2?cream:teal,f*dx*.04,f*j)
       }
       message=i===13?'Impact and rebound':i===14?p.material?'Metal   •   Sparks':'Stone   •   Chips':i===3?'Flash   +   sparks   +   smoke':p.count+' GPU paths'
     }else if(i===4){
       const frame=floor(fract(u*p.speed)*p.frames)
       block(600,219,-8,348,348,7,ink)
       for(let j=0;j<=4;j++){block(430+j*85,219,-2,2,342,2,teal);block(600,49+j*85,-2,342,2,2,teal)}
       block(472.5+frame%4*85,128+floor(frame/4)*85,5,75,5,5,amber)
       sprite.userData.fill(p)
       atlas.offset.set(frame%4*.25,(3-floor(frame/4))*.25)
       message='Frame   '+(frame+1)+' / '+p.frames
     }else if(i===6){
       fluid(p,u);disk(303,240,0,p.radius,136,navy);disk(303,240,69,p.radius*.92,4,teal)
       message='Flow   →   Obstacle   →   Wake'
     }else if(i===7){
       for(let j=0;j<134;j++){
         const f=fract(rand(j)+u),a=f*3,x=400+p.wind*a+sin(7*f+rand(j)*5)*f*58+(rand(j+8)-.5)*75,y=405-f*(234+p.heat*3)
         smoke(x,y,rand(j+31)*90-45,50+f*47,.6*(1-f),clamp(1-f*2.5))
       }
       light.intensity=20+sin(t*tau*4)*4;message='Hot core   →   Cooling smoke'
     }else if(i===8){
       let broken=0
       for(let a=0;a<9;a++){
         let loose=false
         for(let j=0;j<6;j++){
           if(t>.5&&p.damage*exp(-hypot(a-4,j-1)*.18)>p.bond)loose=true
           const d=loose?max(0,t-.5-j*.065):0
           if(d)broken++
           block(400+(a-4)*62+min(1.1,d)*(a-4)*46,min(390,390-j*48+446*d*d-175*d),min(1,d)*(rand(a+9*j)-.5)*180,60,46,45,j%2?0xb66043:0xce774e,min(1,d)*(a-4)*.43,min(1,d)*j*.32)
         }
       }
       message=broken+' of 54 blocks released'
     }else if(i===9){
       const d=ease((u-.12)*2)*p.gap
       for(let j=0;j<42;j++){
         const pane=panes[j];pane.visible=j<p.pieces
         if(!pane.visible)continue
         if(pane.userData.n!==p.pieces){
           pane.geometry.dispose();pane.geometry=new T.CylinderGeometry(169,169,30,12,1,false,0,tau/p.pieces)
           pane.userData.n=p.pieces
         }
         const a=j*tau/p.pieces,b=a+PI/p.pieces,r=d*(.48+.65*rand(j))
         pane.rotation.order='ZXY';pane.rotation.set(PI/2,0,a)
         pane.position.set(sin(b)*r+400,-247-cos(b)*r,d*(rand(j+20)-.5)*.8)
       }
       message=p.pieces+' wedges'
     }else if(i===10){
       aim(400,403,8.5,.04,1.24);deck(-360,414,1520,0,850)
       const f=max(0,t-.67),omega=p.speed*p.offset*6/116**2,a=-omega*f,x=142+p.speed*f
       block(x,396,0,116,36,116,orange,0,a)
       for(const b of [a-PI/4,a+PI/4])block(x,376,0,138,4,9,cream,0,b)
       bulb(x,370,0,8,ink)
       bulb(x-58*cos(a)-p.offset*sin(a),372,58*sin(a)-p.offset*cos(a),8,mint)
       if(t<.67)bar(-40,391,-p.offset,84,391,-p.offset,5,mint)
       message='Angular velocity   '+omega.toFixed(2)+' rad/s'
     }else if(i===11)vehicle(p,t)
     else if(i===12){
       const d=max(0,t-1.36),f=p.load*.0045*ease((t-.3)*2)*cos(14*d)*exp(-d*p.decay)
       const r=106*(1-f),w=106/sqrt(1-f)
       place(shine,400,414-r,0,w,r,w,0x33c3ad)
       for(let k=0;k<20;k++)bulb(400+w*cos(k*tau/20),414-r+r*sin(k*tau/20),0,6,cream)
       block(400,397-2*r-ease(10*d)*140,0,336,33,236,navy)
       message=t<1.36?'Under load':'Released'
     }else{
       block(400,398,0,204,31,190,ink);block(400,381,0,189,4,183,orange)
       bar(400,61,-140,400,410,-140,6,cream)
       for(let j=0;j<8;j++)block(400,130+j*31,-140,55+j*6,7,8,orange)
       message='Background shifts   •   Reticle stays fixed'
     }
   }

   function vehicle(p,t){
     aim(400,237,8.5,.28,.14)
     const road=(x,time)=>400-p.bump*exp(-(((x+time*320-950)/85)**2))
     for(let i=-212;i<1020;i+=12){
       const y=road(i,t),Y=road(i+12,t),a=atan2(Y-y,12)
       block(i+6,(y+Y)/2+22,0,hypot(12,Y-y)+1,44,260,navy,a)
       block(i+6,(y+Y)/2+4,0,hypot(12,Y-y)+1,6,261,cream,a)
     }
     const heights=[282,518].map(x=>{
       let y=400,v=0,w=p.spring
       for(let j=0;j<t*120;j++){v+=((road(x,j/120)-y)*w*w-2*w*p.damp*.01*v)/120;y+=v/120}
       const hub=road(x,t)-49
       for(const side of [-1,1]){
         const z=side*79
         bar(x,y-108,z,x,hub,z,7,mint)
         disk(x,hub,z,49,29,ink);disk(x,hub,z+side*14,32,5,teal);disk(x,hub,z+side*18,16,6,cream)
         for(let j=0;j<6;j++){
           const a=j*PI/3+t*320/49
           bulb(x+24*cos(a),hub+24*sin(a),z+side*18,4,amber)
         }
       }
       return y-108
     })
     const a=atan2(heights[1]-heights[0],236),y=(heights[0]+heights[1])/2
     function body(x,h,w,b,d,col){block(400+x*cos(a)-h*sin(a),y+x*sin(a)+h*cos(a),0,w,b,d,col,a)}
     body(0,-29,338,59,135,orange);body(0,-6,350,18,150,ink)
     body(8,-86,144,61,125,navy);body(11,-116,156,9,133,amber)
     body(-11,-86,10,57,128,orange);body(153,-34,36,13,140,cream)
     message='Wheel contact   •   Sprung chassis'
   }
   function follow(p,t){
     block(490,411,0,13,9,195,mint)
     const d=max(0,t-1.1),a=p.swing*deg
     walk(123+330*min(t,1.1),414,min(t,1.1)*1.5,110,1,{pouch:t<1.1?.23*a:a*(.23*cos(10*d)-sin(10*d))*exp(-d*p.decay)})
     message=d?'Body stopped   •   Pouch settling':'Moving'
   }
   function feel(p,t,u){
     if([0,5,6].includes(i)){
       const buffer=i===6
       const dt=t-1,when=(buffer?-1:1)*p.press/1000,ok=p.press<=p.window
       const launch=max(0,when),flight=max(0,dt-launch)
       const x=buffer?400:317+dt*253
       let y=buffer?371:321
       vista()
       if(buffer){deck(64,371,672);y-=235*(1-clamp(t)**2)}
       else{
         deck(-250,321,567);deck(501,321,600)
         y+=410*max(0,ok?min(dt,launch):dt)**2
       }
       if(ok&&dt>=launch)y=max(0,min(buffer?371:321,y-492*flight+465*flight*flight))
       if(!buffer&&(dt<0||ok&&flight>1.06))walk(x,y,x/121,104,.58)
       else pilot(x,y-141*.58,{s:.58,lean:15,hand:[94,flight&&flight<1?-118:2]})
       if(dt>=when&&dt<when+.35)bulb(x,64,0,14,ok?mint:orange)
       clock=[buffer?-p.window:0,buffer?0:p.window,when*1000,dt*1000,300]
       message='Press '+p.press+' ms '+(buffer?'early':'late')+'    •    '+(ok?'Accepted':'Outside window')
     }else if([1,2,7,9,13].includes(i)){
       platform()
       const dt=t-1.2,post=max(0,dt-(p.hold??0)/1000),prep=max(.001,(p.prep??280)/1000)
       const shake=(p.shake??0)*clamp(1-post/max(.001,(p.duration??0)/1000))**2*+(dt>=0&&p.duration>0)
       aim(400+shake*sin(85*t),249+shake*cos(103*t))
       const canceled=i===7&&p.input<=p.window&&dt>=p.input/1000
       const retreat=canceled?ease((dt-p.input/1000)/.32):0
       const raise=ease((dt+.25+prep)/prep)*(1-ease((dt+.25)/.25))
       const a=-.6-(p.angle??85)*deg*raise+.6*ease((dt+.25)/.25)*(1-ease((post-.18)/.57))
       const x=303-retreat*155,y=273+25*retreat
       const wrist=move([7,-82],a*.14,108)
       pilot(x,y,{hand:wrist,near:[36,399-y],far:[-36,399-y]})
       const A=[x+wrist[0],y+wrist[1]],z=37
       bar(...move(A,a,-20),z,...move(A,a,108),z,7,ink)
       block(...move(A,a,108),z,57,86,63,teal,a)
       block(...move(A,a,108),z,11,89,65,amber,a)
       block(...move(A,a,132),z,8,90,68,cream,a)
       const recoil=58*exp(-post*3)*max(0,sin(post*12))
       block(598,306,z,28,216,34,ink)
       block(601+recoil,191,z,92,104,52,orange)
       disk(601+recoil,191,z+27,33,5,cream);disk(601+recoil,191,z+31,20,5,orange);disk(601+recoil,191,z+35,11,7,cream)
       if(dt>=0&&post<.46)for(let j=0;j<18;j++){
         const b=j*2.4,r=22+post*rand(j)*355
         bar(...move([555,191],b,r),z+30,...move([555,191],b,r+22*(1-post/.46)),z+31,3,amber)
       }
       if(i===9){rumble=true;message=p.pulse+' ms pulse   •   Visual preview'}
       else if(i===7){
         clock=[0,p.window,p.input,dt*1000,600]
         message=dt<p.input/1000?'Dodge scheduled':canceled?'Recovery canceled   •   Dodge':'Too late   •   Recovery continues'
       }else message=(dt<-.25?raise?'Wind-up':'Ready':dt<0?'Strike':post===0?'Hit stop':'Recovery')+'     •     '+t.toFixed(2)+' s'
     }else if(i===3||i===4){
       const a=tau*u,k=(p.lag??0)*.001*tau/5,d=p.distance/2
       const x=-d*cos(a),cam=-d*(cos(a)+k*sin(a))/(1+k*k)+(p.ahead??0)*Math.tanh(6*sin(a))
       vista();deck(-1150,414,3100)
       for(let j=-5;j<=5;j++){
         const X=400+j*245
         block(X,389,-56,31,50,37,ink);block(X,364,-56,31,9,39,amber)
       }
       aim(400+cam,253,distance,0,.065)
       walk(400+x,414,(sin(a)<0?d-x:d+x)/148,100,.74,{dir:sin(a)<0?-1:1})
       extra=c=>{c.fillStyle='#ffefc0';c.fillRect(398,28,4,42);c.fillRect(398,410,4,35)}
       message='Pilot offset from center   '+round(x-cam)+' px'
     }else if(i===8){
       platform()
       const d=t-1.2,x=400+d*313
       walk(x,414,t*2,110,.71)
       if(d<0){
         disk(400,251,0,28,13,amber);disk(400,251,8,19,4,orange)
         block(400,251,12,6,24,3,cream)
       }else if(d<.6){
         const q=1-d/.6
         if(p.pulse)for(let j=0;j<44;j++){
           const a=j*tau/44,r=20+p.pulse*1.7*ease(d*2)
           bar(...move([400,251],a,r),32,...move([400,251],a+tau/44,r),32,5*q,amber)
         }
         for(let j=0;j<p.spark;j++)bulb(...move([400,251],rand(j)*tau,(45+rand(j+4)*133)*ease(d*2)),rand(j+20)*120,6*q,j%2?mint:amber)
       }
       message='Score   '+(d>=0?1:0)
     }else if(i===10){
       platform();const dt=t-.54,d=clamp(dt-p.delay/1000,0,1.25),r=p.ramp/1000
       const x=124+421*(d<r?d*d/(2*r):d-r/2)
       if(!d)pilot(x,273);else walk(x,414,(x-124)/210,105)
       bulb(400,64,0,17,dt<0?navy:orange)
       message=dt<0?'Waiting for input':d?'Response   •   '+round(x-124)+' px traveled':'Waiting for response'
     }else if(i===12){
       platform();const f=fract(u*2+.5),flight=clamp((f-.07)/.86),h=4*flight*(1-flight)*231
       const z=1-p.squash*.005*(1-ease(min(f,1-f)/.07))+p.stretch*.003*abs(2*flight-1)*ease(h/93)
       place(shine,400,414-h-64*z,0,64/sqrt(z),64*z,64/sqrt(z),orange)
       message='Height   '+round(z*100)+'%     •     Width   '+round(100/sqrt(z))+'%'
     }else{platform();follow(p,t)}
   }
   return {distance,cue,overlay,update(p,t){
     for(const m of batches)m.count=0
     aim()
     const u=spec.duration?t/spec.duration:0
     if(ch===12)character(p,t,u)
     else if(ch===13)effects(p,t,u)
     else feel(p,t,u)
     for(const m of batches){
       m.visible=m.count>0
       if(!m.visible)continue
       m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true
     }
   }}
 }
 for(const [ch,n] of [[12,24],[13,15],[14,14]]){
   const positions=Array.from({length:n+1},(_,j)=>j).filter(j=>ch!==14||j!==11)
   register3D(ch,positions,data=>factory(ch,data))
 }
})()
