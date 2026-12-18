// Vector studies. Every pose is a function of the timeline so both sides can
// be scrubbed to the same instant, including the fixed-step simulations.
;(()=>{
 const {sin,cos,sqrt,hypot,PI,min,max,abs,atan2,exp,floor,pow}=Math,tau=2*PI
 const clamp=(v,l=0,h=1)=>max(l,min(h,v)),mix=(a,b,f)=>a+(b-a)*f
 const ease=v=>clamp(v)**2*(3-2*clamp(v)),fract=x=>x-floor(x),rand=i=>fract(sin(211.8*i+14.2)*1734.58)
 const ink='#102531',navy='#163748',cream='#fff0c8',orange='#fa723e',gold='#ffd76a',mint='#85fada',white='#fffef6'
 let g
 function study(section,index,duration,fields,cue,render){
   lab(section,Array.isArray(index)?index:[index],{duration,fields,cue,draw(ctx,p,t=0){g=ctx;render(p,t,duration?t/duration:0)}})
 }
 const pct=(id,label,value,hint)=>[id,label,0,100,1,value,'%',hint]
 const ms=(id,label,max,value,hint)=>[id,label,0,max,5,value,'ms',hint]
 function transformed(x,y,angle,fn,s=1){g.save();g.translate(x,y);g.rotate(angle);g.scale(s,s);fn();g.restore()}
 function solid(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function oval(x,y,r,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,h,0,0,tau);g.fill()}
 function dot(x,y,r,c){oval(x,y,r,r,c)}
 function shape(points,color,width=0){
   g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))
   if(width){g.lineCap=g.lineJoin='round';g.lineWidth=width;g.strokeStyle=color;g.stroke()}
   else {g.fillStyle=color;g.fill()}
 }
 function line(x,y,a,b,w,c){shape([[x,y],[a,b]],c,w)}
 function ring(x,y,r,c,w=3){g.beginPath();g.arc(x,y,r,0,tau);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
 function label(x,y,s,c=cream,size=22,align='center'){
   g.font='600 '+size+'px "Segoe UI",sans-serif';g.textAlign=align;g.fillStyle=c;g.fillText(s,x,y)
 }
 function ramp(y,Y,colors){
   const f=g.createLinearGradient(0,y,0,Y);colors.forEach((v,i)=>f.addColorStop(i/(colors.length-1),v));return f
 }
 function glow(x,y,r,c){const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,f)}
 function sky(shift=0){
   solid(0,0,800,540,ramp(0,420,['#245369','#74aba9','#f9d99d','#d89669']))
   glow(599,153,155,'#fff2a6b0');dot(599,153,53,'#fff2c0')
   for(let j=0;j<3;j++){
     const pts=[[-25,580]]
     const phase=shift*(j+1)/100
     for(let k=-1;k<=45;k++){
       const q=k+floor(phase)
       pts.push([20*(k-fract(phase)),266+59*j-57*sin(q*.28+2*j)-23*cos(q*.65)-rand(q+31*j)*26])
     }
     shape([...pts,[870,580]],['#95aca2','#52818a','#285368'][j])
   }
   for(let i=0;i<5;i++){
     const x=fract((i*280-shift*.55+80)/1400)*1400-200,y=214+110*rand(i)
     solid(x,y,27,340,navy);solid(x+5,y,6,340,'#42767a')
     solid(x-7,y,42,12,navy);solid(x+6,y-49,4,50,navy)
     shape([[x+10,y-49],[x+52,y-43],[x+44,y-36],[x+55,y-29],[x+10,y-25]],'#c24c27')
   }
 }
 function platform(x,y,width,offset=0){
   solid(x,y,width,560,ink);solid(x,y,width,21,'#386368');solid(x,y,width,6,'#a8c6a9')
   solid(x,y+21,width,5,'#0e1e2b')
   for(let i=-offset%58;i<width-30;i+=58){solid(i+x,y+6,3,15,ink);solid(i+x+13,y+11,16,3,'#1c3e4b')}
 }
 function stage(shift=0){sky(shift);platform(0,414,800,shift)}
 function status(s,c=mint){solid(0,468,800,72,ink);label(400,513,s,c,24)}
 function target(x,y){
   ring(x,y,19,ink,6);ring(x,y,19,mint)
   line(x-29,y,x+29,y,2,mint);line(x,y-29,x,y+29,2,mint)
 }
 // Solve a two-link chain in the plane. Clamp unreachable goals to a
 // circle around the root, retaining a consistent elbow or knee direction.
 const move=([x,y],a,d)=>[x+d*cos(a),y+d*sin(a)]
 function solve(A,B,L,M,bend){
   const a=atan2(B[1]-A[1],B[0]-A[0]),d=clamp(hypot(B[0]-A[0],B[1]-A[1]),abs(L-M)+.01,L+M)
   return [A,move(A,a+bend*Math.acos(clamp((L*L+d*d-M*M)/(2*d*L),-1,1)),L),move(A,a,d)]
 }
 function chain(points,arm,back=false,bones=false){
   const [A,B,C]=points,color=back?'#3e6775':arm?orange:'#487a84',w=arm?21:26
   for(const [a,b] of [[A,B],[B,C]]){
     line(...a,...b,w+9,ink);line(...a,...b,w,color)
     line(a[0]+2,a[1]-3,b[0]+2,b[1]-3,w*.28,back?'#68929a':'#ffeeb263')
   }
   dot(...B,w*.74,ink);dot(...B,w*.45,back?'#51737b':cream);dot(...B,w*.22,navy)
   dot(...C,15,ink)
   if(arm){dot(...C,10,back?'#477382':gold)}
   else {line(C[0]-5,C[1]+4,C[0]+20,C[1]+4,21,ink);line(C[0]-12,C[1]+12,C[0]+29,C[1]+12,5,back?'#437079':orange)}
   if(bones){shape(points,mint,4);for(const q of points){dot(...q,7,ink);dot(...q,4,mint)}}
 }
 function helmet(x,y,a){
   transformed(x,y,a,()=>{
     dot(0,0,36,ink);dot(0,-2,32,cream)
     oval(12,2,26,21,navy);oval(17,2,21,16,ink)
     line(17,-4,30,-5,5,mint);dot(31,2,3,white)
     dot(-19,2,13,ink);dot(-19,2,9,orange);dot(-19,2,4,cream)
     shape([[-30,-14],[-16,-32],[8,-35],[26,-26],[35,-15]],orange)
   })
 }
 function torso(H,S,tilt=0){
   line(...H,...S,54,ink);line(H[0],H[1]-10,...S,45,orange)
   line(H[0]+7,H[1]-33,S[0]+7,S[1]-4,32,cream)
   line(H[0]-29,H[1]-24,S[0]-29,S[1]+10,24,ink)
   line(H[0]-29,H[1]-24,S[0]-29,S[1]+10,13,'#437683')
   line(H[0]-19,H[1]-4,H[0]+21,H[1]-4,14,ink);dot(H[0]+13,H[1]-3,5,gold)
   helmet(S[0]+7,S[1]-46,tilt)
   line(S[0]-20,S[1]-14,S[0]+27,S[1]-12,14,'#bd4027')
 }
 function pilot(x,y,o={}){
   const H=[x,y],S=[x+(o.lean??7),y-82-(o.chest??0)],L=75*(o.legs??1)
   const far=solve(H,o.far??[x-36,y+126],L,L,-1)
   const near=solve(H,o.near??[x+38,y+126],L,L,-1)
   const arm=solve(S,o.hand??[S[0]+31,S[1]+91],57,61,1)
   chain(far,false,true)
   chain(solve(S,o.other??[S[0]+62,S[1]+70],57,61,1),true,true)
   chain(near,false,false,o.bones)
   torso(H,S,o.tilt)
   if(o.pouch){
     const end=move(H,PI/2+o.pouch,66)
     line(...H,...end,8,ink);dot(...end,20,ink);dot(...end,15,gold);dot(...end,7,orange)
   }
   chain(arm,true,false,o.bones)
   if(o.goal)target(...o.goal)
 }
 function foot(i,u,d){const a=fract(u+i/2);return a<.5?[d*(.5-2*a),0]:[d*(ease(2*a-1)-.5),-45*sin(tau*(a-.5))]}
 function walking(x,u,d,extra={}){
   const y=275+5*cos(2*tau*u),s=cos(tau*u)
   const step=i=>{const [a,b]=foot(i,u,d);return [x+a,399+b]}
   pilot(x,y,{near:step(0),far:step(1),hand:[x+35-d*.52*s,y-1],other:[x+35+d*.52*s,y-1],lean:8+d*.05,...extra})
 }
 for(const i of [1,2,3,4]){
   const fields=i===1?[['bend','Elbow bend',0,145,1,100,'°','Increase the rotation of the child bone.'],['swing','Shoulder swing',0,75,1,35,'°','Rotate the upper arm and watch the wrist inherit its motion.']]:
     [['range','Target reach',40,205,1,135,'px','Reach beyond the arm span to expose the limit.'],i===4?pct('body','Body contribution',85,'Share horizontal reach between the hips and spine.') : ['lift','Target height',-65,85,1,25,'px','Raise the wrist handle while the shoulder stays put.']]
   study(12,i,3,fields,[
     '', 'The cyan chain shows two connected bones. Rotate the shoulder and follow the elbow and hand. Rigid armor keeps the joints visible.',
     'The crosshair acts as a wrist control. A two-link rig bends the elbow for you. The arm straightens when the handle is out of reach.',
     'The shoulder stays fixed while the wrist tracks a moving goal. Push it beyond 118 px and look for the gap.',
     'Watch the hips and spine share the reach while the boots stay anchored. This planar example uses a coordinated lean and two leg solves.'
   ][i],(p,t,u)=>{
     stage();const a=sin(tau*u)
     if(i===1){
       const b=.75+a*p.swing*PI/180,A=[330,190],E=move(A,b,57)
       pilot(323,272,{hand:move(E,b-p.bend*PI/180,61),bones:true})
       status('Shoulder   →   elbow   →   wrist')
     }else{
       const goal=[324+p.range+30*a,191-(p.lift??0)+28*cos(tau*u)]
       const reach=i===4?clamp(goal[0]-413,0,104)*p.body/100:0
       pilot(317+reach*.42,273+reach*.16,{lean:7+reach*.58,hand:goal,goal,near:[362,399],far:[287,399],bones:true})
       status(hypot(goal[0]-324-reach,goal[1]-191-reach*.16)>118?'Outside arm span':'Wrist on target')
     }
   })
 }
 study(12,[0,5],3,[['step','Step height',-55,65,1,35,'px','Raise or lower the stone under the front boot.'],pct('weight','Foot correction',100,'Blend from a flat stance to the sampled step height.')],
 'Watch the front sole. The knee bends and the pelvis lowers to keep both feet in contact as the platform moves.',(p,t,u)=>{
   stage();const h=p.step*(.5+.5*cos(tau*u)),offset=h*p.weight/100
   solid(400,414,400,55,'#285368');platform(400,414-h,400)
   pilot(379,273-min(0,offset),{near:[449,399-offset],far:[323,399],bones:true})
   status('Sole '+(abs(h-offset)<.5?'in contact':(h>0?'inside stone by ':'above stone by ')+Math.round(abs(h-offset))+' px'))
 })
 study(12,6,3,[['turn','Requested turn',-90,90,5,55,'°','Rotate the dashed path to change the best candidate.'],['clips','Available paths',2,9,1,5,'','Increase the number of example turns in the library.']],
 'A tiny synthetic library matches by closest turn angle. The orange path wins. More examples can reduce the gap to the dashed request.',(p,t,u)=>{
   solid(0,0,800,540,navy)
   for(let j=0;j<800;j+=40){line(j,0,j,540,1,'#295361');line(0,j,800,j,1,'#295361')}
   function path(deg,f=1){
     let a=deg*PI/180;return [385+290*f*sin(a*f*.62),432-320*f*cos(a*f*.62)]
   }
   const angles=Array.from({length:p.clips},(_,i)=>mix(-90,90,i/(p.clips-1)))
   const chosen=angles.reduce((a,b)=>abs(a-p.turn)<=abs(b-p.turn)?a:b)
   function trace(angle,color,w){shape(Array.from({length:51},(_,j)=>path(angle,j/50)),color,w)}
   for(const a of angles)trace(a,'#577985',5)
   trace(chosen,orange,11);g.setLineDash([9,11]);trace(p.turn,white,5);g.setLineDash([])
   let f=ease(u*1.25)
   transformed(...path(chosen,f),chosen*f*PI/145,()=>{
     line(-29,0,29,0,30,ink);dot(0,0,23,cream);line(-10,-13,10,-13,9,ink)
   })
   status('Selected turn   '+chosen.toFixed(1)+'°      •      Error   '+abs(chosen-p.turn).toFixed(1)+'°')
 })
 for(const i of [7,8,10,13,24]){
   const stride=['stride','Stride length',30,120,1,90,'px','Increase the distance covered in one step.']
   const fields={
     7:[ms('blend','Crossfade',900,400,'Lengthen the transition from standing to walking.'),stride],
     8:[pct('speed','Run weight',60,'Blend between a short walk and a long running stride.'),['direction','Side lean',-30,30,1,10,'°','Lean into the travel direction independently of speed.']],
     10:[pct('root','Root travel',100,'Reduce displacement to see the stance foot slide.'),stride],
     13:[['bob','Breathing amplitude',0,20,1,12,'px','Add a vertical chest motion to the same stride.'],['cycles','Breaths per loop',1,5,1,2,'','Change breathing frequency independently of cadence.']],
     24:[['scale','Leg shortening',0,45,1,20,'%','Transfer the same joint rotations to shorter legs.'],pct('correct','Ground alignment',100,'Lower the hips to restore contact on the smaller rig.')]
   }[i]
   study(12,i,4,fields,{
     7:'The pose changes from idle to walking at one second and returns at three seconds. Compare a snap with a long crossfade.',
     8:'Two inputs combine into one pose. This small blend space uses stride length and upper-body lean.',
     10:'Watch each boot against the floor marks. At full root travel the planted foot holds its position throughout a step.',
     13:'Follow the helmet. A separate breathing cycle moves the upper body while the step timing stays fixed.',
     24:'The smaller rig receives the same leg rotations. Ground alignment compensates for shorter legs by shifting the hips.'
   }[i],(p,t)=>{
     const u=t,dist=p.stride??90
     if(i===24){
       stage()
       for(const [x,k] of [[217,1],[564,1-p.scale*.01]]){
         const y=275+5*cos(2*tau*u),h=y+(399-y)*(1-k)*p.correct/100
         const step=n=>{const [dx,dy]=foot(n,u,84);return [x+dx*k,h+(399-y+dy)*k]}
         pilot(x,h,{near:step(0),far:step(1),legs:k,lean:10,hand:[x+35-40*cos(tau*u),h],bones:true})
       }
       status('Source                                      Shorter legs');return
     }
     const b=max(.001,(p.blend??0)/1000),weight=i===7?ease((min(t-1,3+b-t))/b):1
     const d=i===8?mix(32,116,p.speed/100):dist
     const travel=i===10?2*d*t*p.root/100:0
     stage(travel)
     if(i===10)for(let k=-1;k<16;k++){const x=k*60-travel%60;solid(x,414,5,18,gold)}
     const x=390,y=275+5*cos(2*tau*u)
     const step=n=>{const [dx,dy]=foot(n,u,d);return [x+mix(n?-32:32,dx,weight),399+dy*weight]}
     pilot(x,y,{near:step(0),far:step(1),lean:82*sin((p.direction??6)*PI/180),chest:(p.bob??0)*sin(tau*t*(p.cycles??0)/4),hand:[x+35-45*cos(tau*u)*weight,y],other:[x+35+45*cos(tau*u)*weight,y]})
     status(i===7?'Walk contribution   '+Math.round(weight*100)+'%':i===10?'Root travel   '+Math.round(travel)+' px':i===13?'Walking   +   breathing':'Short stride   ←   '+p.speed+'%   →   Long stride')
   })
 }

 study(12,9,3,[ms('land','Landing recovery',800,350,'Hold the crouch before returning to idle.'),['height','Jump height',30,100,1,86,'px','Raise the peak of the airborne state.']],
 'The readout follows takeoff, rising, falling and landing. Lengthen recovery to hold the landing pose.',(p,t)=>{
   stage()
   const f=clamp(t-.8),z=4*f*(1-f)*p.height,d=p.land/1000
   const crouch=t<.8?35*sin(PI*clamp((t-.5)/.3)):t>=1.8?35*(1-ease((t-1.8)/max(.001,d))):0
   pilot(400,273-z+crouch,{near:[435,399-z],far:[362,399-z],lean:crouch,hand:[475,271-z-crouch-z*1.1]})
   status(t<.5?'Idle':t<.8?'Takeoff':t<1.3?'Rising':t<1.8?'Falling':t<1.8+d?'Landing':'Idle')
 })
 study(12,11,3,[['goal','Landing point',350,690,1,630,'px','Move the landing pad along the floor.'],pct('warp','Warp weight',100,'Adjust horizontal motion during flight alone.')],
 'The original jump travels to 460 px. Watch the landing move onto the pad as the root displacement changes.',(p,t)=>{
   stage();solid(p.goal-67,414,134,10,mint)
   const f=clamp((t-.7)/1.4),end=mix(460,p.goal,p.warp/100)
   transformed(mix(128,460,f)+ease(f)*(end-460),414-f*(1-f)*660,0,()=>pilot(0,-141),.66)
   status('Landing error   '+Math.round(abs(end-p.goal))+' px')
 })
 study(12,12,4,[['limit','Head turn limit',0,70,1,45,'°','Restrict how far the helmet can turn.'],['height','Beacon travel',20,195,1,146,'px','Move the beacon through a wider vertical arc.']],
 'The pilot aims toward a moving light. Limit the head angle and watch the sight line lose the target.',(p,t,u)=>{
   stage();const y=213+p.height*sin(tau*u),angle=clamp(atan2(y-145,195),-p.limit*PI/180,p.limit*PI/180)
   shape([[328,145],move([328,145],angle-.04,290),move([328,145],angle+.04,290)],'#cdffce99')
   pilot(314,273,{tilt:angle});glow(523,y,55,'#8effe4ff');dot(523,y,11,mint)
   status('Head pitch   '+Math.round(-angle*180/PI)+'°')
 })
 // Fixed-step position-based solver shared by a linked puppet and cloth.
 function simulate(t,points,edges,gravity,drive,drag=.988){
   for(let n=0;n<floor(t*60);n++){
     for(const v of points){
       const [x,y,a,b]=v
       v[0]+=(x-a)*drag;v[1]+=(y-b)*drag+gravity/3600
       v[2]=x;v[3]=y
     }
     drive(n/60)
     for(let k=0;k<6;k++){
       for(const [a,b,d] of edges){
         const x=a[0]-b[0],y=a[1]-b[1],f=.5*(1-d/max(.01,hypot(x,y)))
         a[0]-=x*f;a[1]-=y*f;b[0]+=x*f;b[1]+=y*f
       }
       for(const v of points)if(v[1]>395){v[1]=395;v[2]=mix(v[2],v[0],.3)}
       drive(n/60,true)
     }
   }
 }
 study(12,14,2.7,[['impulse','Push speed',0,440,5,280,'px/s','Apply an initial horizontal impulse at the shoulder.'],['gravity','Gravity',200,1800,10,1050,'px/s²','Change how fast the linked parts fall.']],
 'A jointed puppet drops under gravity. Fixed lengths hold the limbs together. This planar model uses floor contact and allows the limbs to cross.',(p,t)=>{
   stage()
   const pts=[[280,225],[289,143],[316,281],[274,345],[343,269],[375,333],[252,185],[294,227],[335,172],[355,219],[295,97]].map(([x,y],i)=>[x,y,x-(i===1||i===10?p.impulse/60:0),y])
   const pairs=[[0,1],[0,2],[2,3],[0,4],[4,5],[1,6],[6,7],[1,8],[8,9],[1,10],[0,10]]
   simulate(t,pts,pairs.map(([a,b])=>[pts[a],pts[b],hypot(pts[a][0]-pts[b][0],pts[a][1]-pts[b][1])]),p.gravity,()=>{})
   const q=pts.map(v=>v.slice(0,2))
   for(const [a,b,c] of [[0,2,3],[1,6,7],[0,4,5]])chain([q[a],q[b],q[c]],a===1,c!==5)
   line(...q[0],...q[1],54,ink);line(...q[0],...q[1],43,orange)
   helmet(q[10][0],min(378,q[10][1]),atan2(q[1][0]-q[0][0],q[0][1]-q[1][1]))
   chain([q[1],q[8],q[9]],true)
   status('Gravity   '+p.gravity+' px/s²   •   11 links')
 })
 const decay=['decay','Damping',1,12,.5,4,'/s','Raise damping to remove the swing sooner.']
 study(12,15,3,[['force','Impact',0,90,1,65,'°','Increase the initial shoulder recoil.'],decay],
 'The wrist recoils below its resting target. A damped spring pulls the arm back toward the crosshair.',(p,t)=>{
   stage();const d=max(0,t-.65)
   const angle=p.force*PI/180*sin(14*d)*exp(-d*p.decay)
   pilot(350,273,{hand:move([357,191],angle,115),goal:[472,191]})
   if(t<.65)dot(472,t*290,16,gold)
   status(t<.65?'Approach':'Spring recovery')
 })
 study(12,16,3,[['wind','Wind force',0,2000,20,960,'px/s²','Increase lateral acceleration along the fabric.'],['gravity','Gravity',100,1400,20,680,'px/s²','Pull the free hem toward the ground.']],
 'A cloth grid hangs from two points at the collar. The constrained links keep their lengths as the free hem responds to the wind.',(p,t)=>{
   stage()
   const v=[],edges=[]
   for(let i=0;i<60;i++){
     let x=442-(i%6)*14,y=173+floor(i/6)*19
     v.push([x,y,x,y])
     if(i%6)edges.push([v[i-1],v[i],14])
     if(i>=6)edges.push([v[i-6],v[i],19])
     if(i>=6&&i%6)edges.push([v[i-7],v[i],hypot(14,19)])
   }
   simulate(t,v,edges,p.gravity,(time,lock)=>{
     if(!lock)v.forEach((q,i)=>q[0]-=p.wind*(1+sin(time*6-i*.1))/3600)
     for(const i of [0,5]){v[i][0]=442-i*14;v[i][1]=173}
   })
   for(let j=6;j<60;j++)if(j%6){
     const q=[v[j-7],v[j-6],v[j],v[j-1]]
     shape(q,j>=54?gold:['',orange,'#cd4929','#aa3527','#d74925','#e45028'][j%6]);shape([...q,q[0]],'#ffdd9944',1)
   }
   pilot(460,273);status('Pinned collar   •   60 cloth points')
 })
 for(const [section,pos] of [[12,23],[14,14]])study(section,pos,3,[decay,['swing','Swing angle',0,95,1,75,'°','Increase the pouch’s forward swing at the stop.']],
 'The pilot stops at the bright line. The pouch continues forward and swings back as energy dissipates.',(p,t)=>{
   stage();solid(485,414,12,22,mint)
   const d=max(0,t-1.1),a=p.swing*PI/180
   walking(123+330*min(t,1.1),min(t,1.1)*1.5,110,{pouch:.001+(t<1.1?.23*a:a*(.23*cos(10*d)-sin(10*d))*exp(-d*p.decay))})
   status(d?'Body stopped   •   Pouch settling':'Moving')
 })
 function portrait(p,t,u,i){
   solid(0,0,800,540,ramp(0,540,['#153644','#53898a']))
   const a=sin(tau*u),tilt=a*.07,light=.5+.4*a
   transformed(395,268,tilt,()=>{
     const smile=i===19?p.smile*.01*(.5+.5*a):i===20?p.smile*.01:.12
     const blink=i===20?p.blink*.01:i===19?.94*pow(max(0,cos(tau*u)),22):0
     const skin=ramp(-176,204,['#f5bc82','#d88a66','#a35949'])
     oval(0,301,258,114,navy);solid(-63,118,126,126,'#af5a44')
     oval(0,-17,172,212,'#37252e')
     for(const side of [-1,1])oval(side*147,24,29,44,'#c67556')
     oval(0,8,152,196,skin)
     if(i===22){
       g.save();g.clip()
       const f=g.createLinearGradient(-153,0,153,0),b=p.scatter*.003
       f.addColorStop(clamp(light-b),'#632d3ad9');f.addColorStop(light,'#ca4a3377');f.addColorStop(clamp(light+b+.015),'#fd996600')
       solid(-155,-208,310,420,f)
       glow(200*light-100,-42,102,'#ffeeb9'+Math.round(p.shine*2.5).toString(16).padStart(2,'0'))
       g.restore()
     }
     for(const side of [-1,1]){
       let x=side*66
       oval(x,52,36,14,'#e9745e80')
       transformed(x,2,0,()=>{
         g.scale(1,max(.02,1-blink));oval(0,0,34,23,white)
         dot(0,0,22,ink);dot(0,0,19,'#327577')
         for(let j=0;j<28;j++)line(...move([0,0],j*.225,10),...move([0,0],j*.225,17),1.6,mint)
         dot(0,0,p.pupil??11,ink)
         if(i!==21||p.glint>0)dot(11*a,-8,i===21?p.glint:5,white)
       })
       shape([[x-34,2],[x-19,-20*(1-blink)],[x+12,-23*(1-blink)],[x+35,1]],'#4b2930',5)
       line(x-25,-38-smile*14,x+25,-40-smile*14,10,'#4e2c34')
     }
     line(-5,47,10,49,6,'#a35146')
     const jaw=i===19?p.speech*abs(sin(t*6))*.45:4
     shape([[-49,106-smile*31],[0,99],[49,106-smile*31],[24,108+jaw],[-24,108+jaw]],'#642834')
     for(let j=0;j<7;j++)oval(-128+j*39,-127-40*sin(j*.47),47,61,'#382630')
     if(i===17||i===18){
       const n=p.strands??140
       for(let j=0;j<n;j++){
         const k=rand(j)*2-1,wave=(p.wind??35)*sin(t*2.094+j*.05)*.64
         const len=(p.length??104)*(.65+.4*rand(j+20)),x=k*155
         g.beginPath();g.moveTo(x*.38,-200);g.bezierCurveTo(x,-236,x*1.13,-181+abs(x)*.64,x+wave+(p.fly??0)*k*rand(j+5)*.43,-176+abs(x)*.74+len)
         g.lineWidth=i===17?6:1.55;g.strokeStyle=['#7b4437','#422733','#b66441','#693938'][j%4];g.stroke()
       }
     }
   })
   status(['Guide curves','Individual fibers','Jaw and brow motion','Expression weights','Corneal glint','Surface and scatter'][i-17])
 }
 const smile=pct('smile','Smile',72,'Lift the corners of the mouth and raise the brows.')
 const portraitFields=[
   [['length','Length',20,170,1,80,'px','Extend each guide from its root.'],pct('wind','Wind',60,'Deflect the tips while keeping the roots fixed.')],
   [['strands','Individual strands',8,750,2,304,'','Fill gaps between strands.'],pct('fly','Flyaways',54,'Spread the outer fibers beyond the main silhouette.')],
   [pct('speech','Jaw motion',62,'Open the mouth wider on each syllable.'),smile],
   [smile,pct('blink','Blink',30,'Move the eyelids from fully open to closed.')],
   [['glint','Highlight size',0,10,1,6,'px','Enlarge the reflection moving across each iris.'],['pupil','Pupil radius',3,17,1,10,'px','Change how much of the colored iris remains visible.']],
   [pct('scatter','Shadow softness',70,'Widen the warm transition at the shadow edge.'),pct('shine','Surface shine',55,'Add a separate highlight on the forehead.')]
 ]
 portraitFields.forEach((f,j)=>study(12,j+17,j===3?undefined:3,f,[
   'Watch the ends of the guide curves drift while the roots stay fixed. This groom uses a small family of curves.',
   'Look along the outside edge of the hair. Each fiber is drawn separately with a fixed color to reveal its path.',
   'Compare the jaw cycle, the slower smile and the blink. This stylized performance uses procedural timing.',
   'Mix a blink and a smile independently. This planar portrait interpolates feature positions like two expression targets.',
   'The white glints slide over a stationary iris. This layered illustration isolates the wet surface highlight.',
   'Watch the moving shadow soften across the forehead. A warm gradient illustrates scattering without simulating light paths.'
 ][j],(p,t,u)=>portrait(p,t,u||0,j+17)))


 // Effects. Seeded particles stay on the same trajectories when scrubbing.
 const count=['count','Particles',10,500,10,140,'','Add more sparks without changing existing trajectories.']
 const drift=['wind','Crosswind',-100,100,1,18,'px/s','Bend the rising plume sideways.']
 function fire(x,y,r){
   glow(x,y,r*1.6,'#fa5629aa');glow(x,y,r,'#ffd64cca');glow(x,y,r*.54,'#fff9c1ff')
 }
 for(const i of [1,2,3,13,14]){
   const speed=['speed','Launch speed',50,460,5,280,'px/s','Throw particles farther from the source.']
   study(13,i,2.4,{
     1:[count,speed],
     2:[['count','Particle budget',100,4000,100,1800,'','Increase the number of independent trajectories.'],['swirl','Swirl',0,8,.1,3,'','Bend the paths into a rotating vortex.']],
     3:[pct('flash','Flash size',80,'Change the initial burst of light.'),pct('smoke','Smoke opacity',85,'Leave a thicker plume after the sparks.')],
     13:[['size','Fragment size',2,14,1,8,'px','Enlarge the shards while keeping the burst fixed.'],pct('bounce','Bounce',56,'Retain more speed after the first floor strike.')],
     14:[['normal','Surface angle',-50,50,1,20,'°','Rotate the surface and its outward spray together.'],['material','Material',0,1,1,1,'','Choose 0 for stone chips or 1 for metal sparks.']]
   }[i],{
     1:'Track one spark as it rises, curves and fades. Particles respawn at different moments to maintain a steady fountain.',
     2:'Thousands of independent paths illustrate a parallel workload. This canvas runs on JavaScript and reports no GPU timings.',
     3:'One event starts a flash, sparks and smoke. Adjust the layers separately in this small emitter study.',
     13:'Follow the larger fragments. Each chip follows a ballistic arc with one floor rebound before settling.',
     14:'The orange edge marks the struck surface. Switch materials and watch how the spray follows the surface normal.'
   }[i],(p,t,u)=>{
     solid(0,0,800,540,ramp(0,540,['#101d2f','#194754','#262032']))
     platform(0,414,800)
     const x=400,y=i===14?286:400
     if(i===14)transformed(x,y,p.normal*PI/180,()=>{
       solid(-164,0,328,94,p.material?'#688192':'#99765b');solid(-164,0,328,9,orange)
       for(let j=-140;j<150;j+=23)line(j,61,j+24,33,6,ink)
     })
     if(i===2){
       glow(400,236,190,'#28b4b22f')
       for(let j=0;j<p.count;j++){
         const a=rand(j)*tau+tau*u,r=30+rand(j+42)*205,b=a+r*.01*p.swirl
         const X=400+cos(b)*r*1.33,Y=226+sin(b)*r*.77
         solid(X,Y,2+r/110,2+r/110,j%4?mint:gold)
       }
       status(p.count.toLocaleString('en-US')+' paths   •   Synthetic workload');return
     }
     if(i===3){
       for(let j=0;j<52;j++){
         g.globalAlpha=p.smoke*.01*clamp(t*5)*(1-u)
         const a=rand(j)-.5
         glow(400+a*(130+70*t),400-t*(86+rand(j+8)*74),40+40*t,'#ccd5de99')
       }
       g.globalAlpha=1
       fire(x,y,1+260*p.flash*.01*exp(-t*6))
     }
     const chip=i===13||p.material===0
     for(let j=0;j<(p.count??(chip?47:126));j++){
       const age=i===1?fract(rand(j+9)+u)*2.4:t
       const a=(rand(j)-.5)*(i===14?1.37:2.1)+(p.normal??0)*PI/180,v=(p.speed??435)*(.32+.68*rand(j+73))
       const dx=sin(a)*v,dy=cos(a)*v,gravity=i===1?351:500
       const hit=(dy+sqrt(dy*dy+2*gravity*(400-y)))/gravity
       if(age>hit&&!chip)continue
       const bounce=(p.bounce??30)*.01*(hit*gravity-dy),dt=clamp(age-hit,0,2*bounce/gravity)
       let Y=age<=hit?y-dy*age+gravity*age*age/2:400-bounce*dt+gravity*dt*dt/2
       let X=x+dx*(min(hit,age)+dt*.6)
       g.globalAlpha=chip?clamp((1-u)*7):clamp((hit-age)*2)
       if(chip){
         const r=(p.size??7)*(.48+rand(j+22)*.66)
         transformed(X,Y,(min(hit,age)+dt)*dx*.04,()=>{
           shape([[-r,-r],[r,-r*.55],[r*.7,r],[-r,0]],j%2?'#d7c6a9':'#90a3aa');line(-r,-r,r,-r*.55,2,cream)
         })
       }else{
         const tail=j%3?.031:.06
         line(X,Y,X-dx*tail,Y+(dy-gravity*age)*tail,j%3?2:4,j%3?orange:gold)
         dot(X,Y,2.45,cream)
       }
     }
     g.globalAlpha=1
     if(i===1)fire(400,404,76)
     status(i===13?'Impact and rebound':i===14?p.material?'Metal   •   Sparks':'Stone   •   Chips':i===3?'Flash   +   sparks   +   smoke':p.count+' active paths')
   })
 }
 function puff(x,y,r,f){
   for(let j=0;j<12;j++){
     const a=rand(j)*tau+f,radius=r*(.3+.5*rand(j+22))
     glow(x+cos(a)*r*.5,y+sin(a)*r*.47,radius,'#f8e6d9ce')
   }
 }
 study(13,4,2,[['frames','Frame count',2,16,1,8,'','Sample the growth at more moments per cycle.'],['speed','Loops',1,5,1,1,'','Play the sampled sequence more times per interval.']],
 'The highlighted cell supplies the large puff. The sheet is drawn procedurally so you can change the number of sampled frames.',(p,t,u)=>{
   solid(0,0,800,540,navy)
   const frame=floor(fract(u*p.speed)*p.frames)
   function tile(x,y,i,r){const f=i/(p.frames-1);puff(x,y+r*(.5-f),r*(.2+.65*f),f*3.4)}
   tile(235,268,frame,185)
   for(let i=0;i<16;i++){
     const x=442+i%4*83,y=92+floor(i/4)*83
     solid(x,y,78,78,i===frame?mint:ink)
     if(i<p.frames){solid(x+4,y+4,70,70,navy);tile(x+39,y+39,i,32)}
   }
   status('Frame   '+(frame+1)+' / '+p.frames)
 })
 study(13,[0,5],4,[['fade','Contact fade',0,160,1,62,'px','Increase the transition distance just above the floor.'],['height','Cloud height',-48,123,1,43,'px','Move the particle center relative to the contact line.']],
 'Look along the floor edge. This slice uses vertical separation as a stand-in for the depth gap between smoke and stone.',(p,t,u)=>{
   solid(0,0,800,540,'#1d3652')
   const y=414-p.height-20*sin(tau*u)
   for(let i=0;i<6;i++)puff(400+146*sin(tau*u+i),y-38*rand(i),132,t+i)
   // Fade back into the backdrop at the intersection.
   if(p.fade)solid(0,414-p.fade,800,p.fade,ramp(414-p.fade,414,['#1d365200','#1d3652']))
   platform(0,414,800);status(p.fade?'Soft edge   •   '+p.fade+' px fade':'Hard intersection')
 })
 study(13,6,4,[['curl','Vortex strength',0,5,.1,2.7,'','Turn the flow downstream of the obstacle.'],['radius','Obstacle radius',25,112,1,76,'px','Expand the rock and separate the streams.']],
 'Tracer paths separate at the rock and swirl downstream. An analytic flow field illustrates advection without a full fluid solve.',(p,t,u)=>{
   solid(0,0,800,540,ramp(0,540,['#133547','#217f86','#103748']))
   const r=p.radius
   for(let i=0;i<620;i++){
     let y=rand(i)*418-209,x=fract(rand(i+876)+u)*990-76
     const path=[]
     for(let j=0;j<6;j++){
       const X=x-j*4,q=X-303,b=exp(-q*q/(r*r*2.7)),d=(X-303-r)/280
       const offset=(y<0?-1:1)*r*b*1.18*exp(-abs(y)/r)
       path.push([X,240+y+offset+p.curl*15*sin(11*d+y*.025-tau*u)*ease(d)*exp(-abs(y)/150)])
     }
     shape(path,i%3?'#aeffdf9a':'#55babe',i%3?1.8:3)
   }
   dot(303,240,r+5,cream);dot(303,240,r,ink)
   status('Flow   →   Obstacle   →   Wake')
 })
 study(13,7,3,[drift,pct('heat','Rise',62,'Increase the vertical speed of the hot plume.')],
 'Follow the hot core into the cooler plume. Drifting particles illustrate buoyancy and cooling without simulating combustion.',(p,t,u)=>{
   solid(0,0,800,540,ramp(0,540,['#10172b','#243445','#543636']));platform(0,414,800)
   for(let j=110;j>=0;j--){
     const f=fract(rand(j)+u),a=f*3,x=400+p.wind*a+sin(7*f+rand(j)*5)*f*58+(rand(j+8)-.5)*75,y=405-f*(234+p.heat*3)
     g.globalAlpha=1-f
     if(f>.31)glow(x,y,50+f*72,'#b3afad9e')
     else fire(x,y,65-f*130)
   }
   g.globalAlpha=1;status('Hot core   →   Cooling smoke')
 })
 study(13,8,3,[pct('damage','Impact',76,'Break connections with a weaker threshold than the local impact.'),pct('bond','Bond strength',43,'Increase how much stress each block can withstand.')],
 'Blocks near the center take the largest hit. This simple failure model drops weakened blocks and anything directly above them.',(p,t)=>{
   stage();let broken=0
   for(let i=0;i<9;i++){
     let unsupported=false
     for(let j=0;j<6;j++){
       const x=400+(i-4)*62,y=390-j*48
       if(t>.5&&p.damage*exp(-hypot(i-4,j-1)*.18)>p.bond)unsupported=true
       let d=unsupported?max(0,t-.5-j*.065):0
       if(d)broken++
       transformed(x+min(1.1,d)*(i-4)*46,min(393,y+446*d*d-175*d),min(1,d)*(i-4)*.43,()=>{
         solid(-30,-23,60,46,ink);solid(-29,-22,58,43,j%2?'#b66043':'#c9754e');solid(-29,-22,58,6,'#f5ba78')
       })
     }
   }
   status(broken+' of 54 blocks released')
 })
 study(13,9,3,[['pieces','Radial pieces',3,42,1,17,'','Add more cuts around the point of impact.'],['gap','Separation',0,140,1,62,'px','Spread pieces apart to inspect their outlines.']],
 'A circular pane splits along radial cuts. Pause during separation to see which edges previously fit together.',(p,t,u)=>{
   solid(0,0,800,540,navy)
   const d=ease((u-.12)*2)*p.gap
   for(let j=0;j<p.pieces;j++){
     const a=j*tau/p.pieces,b=(j+1)*tau/p.pieces
     const center=move([400,263],(a+b)/2,d*(.48+.65*rand(j)))
     const poly=[center,...Array.from({length:11},(_,i)=>move(center,mix(a,b,i/10),169))]
     shape(poly,j%2?'#5ea299':'#82bfb0');shape([...poly,center],cream,2)
   }
   status(p.pieces+' wedges')
 })
 study(13,10,3,[['offset','Push offset',-54,54,1,23,'px','Move the horizontal impulse above or below the center of mass.'],['speed','Push speed',0,240,1,157,'px/s','Change linear speed and the angular impulse together.']],
 'Top view of a uniform square on a frictionless surface. A centered impulse translates it. The same impulse off center also spins it.',(p,t)=>{
   solid(0,0,800,540,navy)
   for(let i=0;i<800;i+=50){line(i,0,i,540,1,'#305063');line(0,i,800,i,1,'#305063')}
   const f=max(0,t-.67),omega=p.speed*p.offset*6/116**2
   transformed(142+p.speed*f,232,omega*f,()=>{
     solid(-58,-58,116,116,orange);solid(-47,-47,94,94,'#b74925')
     line(-46,-46,46,46,12,cream);line(-46,46,46,-46,12,cream);dot(0,0,8,ink)
     dot(-58,-p.offset,7,mint)
   })
   if(t<.67)line(0,232-p.offset,84,232-p.offset,7,mint)
   status('Angular velocity   '+omega.toFixed(2)+' rad/s')
 })
 study(13,11,4,[['bump','Bump height',0,95,1,64,'px','Raise the obstacle under both tires.'],['spring','Spring rate',5,24,.5,11,'/s','Increase the suspension’s natural frequency.'],pct('damp','Damping ratio',34,'Reduce oscillation after the rear wheel passes.')],
 'A side view isolates the suspension. Each wheel follows the road, while independent damped springs control body height and pitch.',(p,t)=>{
   sky()
   const road=(x,time)=>400-p.bump*exp(-(((x+time*320-950)/85)**2))
   const points=Array.from({length:201},(_,i)=>[i*4,road(i*4,t)])
   shape([[0,540],...points,[800,540]],ink);shape(points,cream,6)
   const heights=[282,518].map(x=>{
     let y=400,v=0,w=p.spring
     for(let i=0;i<t*120;i++){
       v+=((road(x,i/120)-y)*w*w-2*w*p.damp*.01*v)/120
       y+=v/120
     }
     const hub=road(x,t)-49
     line(x,y-108,x,hub,12,ink);line(x,y-108,x,hub,6,mint)
     transformed(x,hub,t*320/49,()=>{
       dot(0,0,49,ink);dot(0,0,33,'#57858c');dot(0,0,16,cream)
       for(let k=0;k<8;k++)line(...move([0,0],k*PI/4,14),...move([0,0],k*PI/4,29),5,ink)
     })
     return y-108
   })
   transformed(400,(heights[0]+heights[1])/2,atan2(heights[1]-heights[0],236),()=>{
     shape([[-166,0],[-162,-54],[-76,-68],[-38,-115],[55,-115],[101,-63],[168,-47],[175,0]],orange)
     shape([[-58,-66],[-27,-105],[49,-105],[86,-66]],navy)
     line(-153,-9,161,-9,15,ink);line(132,-38,164,-37,11,cream)
   })
   status('Wheel contact   •   Sprung chassis')
 })
 study(13,12,3,[pct('load','Compression',63,'Increase the downward load.'),decay],
 'A damped deformation mode flattens the sample under a plate and lets it rebound. The widening response preserves area in this slice.',(p,t)=>{
   stage()
   const d=max(0,t-1.36),f=p.load*.0045*ease((t-.3)*2)*cos(14*d)*exp(-d*p.decay)
   const r=106*(1-f),w=106**2/r
   oval(400,414-r,w,r,'#68cab4');oval(400,414-r,w*.8,r*.8,'#338b91')
   for(let k=0;k<20;k++)dot(400+w*cos(k*tau/20),414-r+r*sin(k*tau/20),7,cream)
   solid(232,381-2*r-ease(10*d)*140,336,33,navy);status(t<1.36?'Under load':'Released')
 })
 study(13,15,3,[['shift','Distortion',0,26,1,12,'px','Increase horizontal displacement of the background.'],['width','Plume width',50,260,5,160,'px','Widen the disturbed region.']],
 'Watch the antenna and mountain outlines through the plume. Horizontal strips of the rendered background shift beneath a fixed interface.',(p,t,u)=>{
   stage()
   for(let y=46;y<387;y+=3){
     const x=400-p.width/2,a=sin((y-46)*PI/341),d=p.shift*a*sin(y*.07+tau*u*3)*cos(y*.025+tau*u)
     g.drawImage(g.canvas,x-d,y,p.width,3,x,y,p.width,3)
   }
   solid(298,383,204,31,ink);line(320,388,480,388,7,orange);glow(400,386,102,'#fa6639aa');target(400,221)
   status('Background shifts   •   Reticle stays fixed')
 })


 // Game feel. Markers show illustrative timing in simulation milliseconds.
 function badge(x,y,s,c=ink){
   const w=s.length*12+36
   solid(x-w/2,y-31,w,48,c);label(x,y+1,s,cream,21)
 }
 function clock(start,end,press,now,extent=300){
   const x=m=>400+m*338/extent
   solid(0,414,800,126,ink);line(62,444,738,444,7,'#41737b')
   line(x(start),444,x(end),444,10,mint)
   line(400,426,400,460,3,cream)
   dot(x(press),444,10,orange)
   dot(x(clamp(now,-extent,extent)),444,5,white)
 }
 for(const buffer of [false,true])study(14,buffer?6:[0,5],2.65,[
   ms('window',buffer?'Buffer duration':'Coyote time',280,100,buffer?'Remember an early press until landing.':'Keep a grounded jump available briefly after leaving the ledge.'),
   ms('press',buffer?'Press before landing':'Press after edge',280,buffer?60:75,'Move the orange input dot in or out of the green window.')],
   buffer?'The pilot falls onto the platform. A remembered input fires exactly once on landing. Orange marks the press. The white tick marks landing.':
   'The white tick marks the instant the boot leaves the ledge. A press inside the green window still launches a jump. Test 70 ms and 130 ms with 100 ms of grace.',(p,t)=>{
     sky();const dt=t-1,when=(buffer?-1:1)*p.press/1000,ok=p.press<=p.window
     const launch=max(0,when),flight=max(0,dt-launch)
     const x=buffer?400:317+dt*253
     let y=buffer?371:321
     if(buffer){
       platform(64,371,672)
       y-=235*(1-clamp(t)**2)
     }else{
       platform(0,321,317);platform(501,321,299)
       y+=410*max(0,ok?min(dt,launch):dt)**2
     }
     if(ok&&dt>=launch)y=max(0,min(buffer?371:321,y-492*flight+465*flight*flight))
     transformed(x,y,0,()=>{
       if(!buffer&&(dt<0||ok&&flight>1.06)){
         g.translate(0,-414);walking(0,x/121,104)
       }else pilot(0,-141,{lean:15,hand:[94,flight&&flight<1?-259:-139]})
     },.58)
     if(dt>=when&&dt<when+.5)badge(x,66,buffer&&dt<0?'Pressed':ok?'Jump!':'Missed',ok?'#115c51':'#ad3827')
     clock(buffer?-p.window:0,buffer?0:p.window,when*1000,dt*1000)
     label(400,503,'Press '+p.press+' ms '+(buffer?'early':'late')+'    •    '+(ok?'Accepted':'Outside window'),ok?mint:gold,24)
   })
 const shake=['shake','Shake amplitude',0,35,1,16,'px','Increase the displacement of the scene while the interface stays put.']
 const hold=ms('hold','Hit stop',320,100,'Hold the striker and target at the instant of contact.')
 for(const i of [1,2,7,9,13]){
   const prep=ms('prep','Wind-up',700,380,'Raise the hammer for longer before the strike.')
   const fields={
     1:[hold,prep],2:[shake,ms('duration','Shake duration',850,430,'Return the camera to rest over a longer interval.')],
     7:[ms('window','Cancel window',600,270,'Allow a dodge during the first part of recovery.'),ms('input','Dodge delay',600,150,'Time the dodge relative to impact.')],
     9:[ms('pulse','Pulse length',600,225,'Lengthen the vibration envelope.'),pct('strength','Rumble strength',73,'Increase the height of the illustrated motor signal.')],
     13:[prep,['angle','Lift angle',15,120,1,95,'°','Raise the hammer higher to telegraph the strike.']]
   }[i]
   study(14,i,3,fields,{
     1:'The hammer and target freeze on contact. Watch the clock continue during the hold. Slow playback to see short pauses.',
     2:'The hammer blow displaces the world. The readout stays anchored while the displacement decays.',
     7:'A dodge request inside the green interval interrupts recovery. Later requests in this short test are rejected.',
     9:'The waveform illustrates a decaying rumble pulse after contact. This preview does not trigger a device motor.',
     13:'Watch the preparation before the swing. The same contact occurs at 1.2 seconds regardless of the warning time.'
   }[i],(p,t)=>{
     const dt=t-1.2,post=max(0,dt-(p.hold??0)/1000),prep=max(.001,(p.prep??280)/1000)
     const shake=(p.shake??0)*clamp(1-post/max(.001,(p.duration??0)/1000))**2*+(dt>=0&&p.duration>0)
     const canceled=i===7&&p.input<=p.window&&dt>=p.input/1000
     const retreat=canceled?ease((dt-p.input/1000)/.32):0
     const raise=ease((dt+.25+prep)/prep)*(1-ease((dt+.25)/.25))
     const swing=-.6-(p.angle??85)*PI/180*raise+.6*ease((dt+.25)/.25)*(1-ease((post-.18)/.57))
     transformed(shake*sin(85*t),shake*cos(103*t),0,()=>{
       g.translate(400,270);g.scale(1.15,1.15);g.translate(-400,-270)
       stage()
       const x=303-retreat*155
       const wrist=move([x+7,191+25*retreat],swing*.14,108)
       pilot(x,273+25*retreat,{hand:wrist,lean:7})
       transformed(...wrist,swing,()=>{
         line(-12,0,108,0,12,ink);solid(80,-41,57,82,navy)
         solid(88,-45,47,90,'#61908b');solid(97,-45,12,90,gold);solid(127,-44,7,88,cream)
       })
       const recoil=58*exp(-post*3)*max(0,sin(post*12))
       solid(585,199,24,215,ink);solid(555+recoil,139,92,104,ink)
       solid(560+recoil,145,82,92,orange);ring(600+recoil,191,28,cream,7);dot(600+recoil,191,11,cream)
       if(dt>=0&&post<.46)for(let j=0;j<18;j++){
         let a=j*2.4,r=22+post*rand(j)*355
         line(...move([555,191],a,r),...move([555,191],a,r+22*(1-post/.46)),4,gold)
       }
     })
     if(i===9){
       const length=p.pulse/1000
       solid(0,394,800,146,ink)
       const wave=Array.from({length:601},(_,j)=>{
         const f=j/1000
         return [100+j,448+42*sin(211*f)*p.strength*.01*clamp(1-f/max(.001,length))]
       })
       shape(wave,mint,3);line(100+clamp(dt*1000,0,600),402,100+clamp(dt*1000,0,600),490,4,orange)
       label(400,522,p.pulse+' ms pulse   •   Visual preview')
     }else if(i===7){
       clock(0,p.window,p.input,dt*1000,600)
       label(400,506,dt<p.input/1000?'Dodge scheduled':canceled?'Recovery canceled   •   Dodge':'Too late   •   Recovery continues')
     }else status((dt<-.25?raise?'Wind-up':'Ready':dt<0?'Strike':post===0?'Hit stop':'Recovery')+'     •     '+t.toFixed(2)+' s')
   })
 }
 for(const i of [3,4])study(14,i,5,[
   i===3?ms('lag','Camera time constant',750,270,'Increase the delay as the camera follows the pilot.'):['ahead','Look-ahead',0,240,1,155,'px','Leave more screen space in the direction of travel.'],
   ['distance','Travel distance',360,1260,10,810,'px','Increase the distance the pilot covers before turning.']],
   i===3?'The vertical tick marks screen center. The camera follows a smoothed position, trailing behind when the pilot moves.':'Watch the center tick relative to the pilot. The camera looks toward the next obstacle and changes sides at the turn.',(p,t,u)=>{
     const a=tau*u,w=tau/5,k=(p.lag??0)*.001*w,dist=p.distance/2
     const x=-dist*cos(a),cam=-dist*(cos(a)+k*sin(a))/(1+k*k)+(p.ahead??0)*Math.tanh(6*sin(a))
     stage(cam+900)
     for(let j=-4;j<=4;j++){
       let X=400+j*245-cam
       solid(X,364,31,50,ink);solid(X,364,31,9,gold);label(X+15,400,''+(j+5),cream,19)
     }
     line(400,34,400,78,5,cream);line(400,408,400,446,5,cream)
     transformed(400+x-cam,414,0,()=>{
       g.translate(0,-414);g.scale(sin(a)<0?-1:1,1);walking(0,(sin(a)<0?dist-x:dist+x)/148,100)
     },.74)
     status('Pilot offset from center   '+Math.round(x-cam)+' px')
 })
 study(14,8,2.4,[pct('pulse','Pickup pulse',70,'Expand a brief ring at collection.'),['spark','Spark count',0,58,1,28,'','Scatter radial sparks around the same pickup.']],
 'The score changes by one at the same instant each time. Change the ring and spark burst to compare visual feedback.',(p,t)=>{
   stage()
   const d=t-1.2,x=400+d*313
   transformed(x,414,0,()=>{g.translate(0,-414);walking(0,t*2,110)},.71)
   if(d<0){
     glow(400,251,73,'#ffd651cf');dot(400,251,27,gold);ring(400,251,22,orange);label(400,259,'1',ink)
   }else if(d<.6){
     g.globalAlpha=clamp(1-d/.6)
     if(p.pulse)ring(400,251,20+p.pulse*1.7*ease(d*2),gold,9)
     for(let j=0;j<p.spark;j++)dot(...move([400,251],rand(j)*tau,(45+rand(j+4)*133)*ease(d*2)),6,j%2?mint:gold)
     g.globalAlpha=1
   }
   status('Score   '+(d>=0?1:0))
 })
 study(14,10,2.4,[ms('delay','Input latency',420,120,'Shift the start of visible motion after a press.'),ms('ramp','Acceleration time',700,180,'Take longer to reach the final speed.')],
 'The orange cue marks the button press. Watch the gap before movement starts, then compare how quickly the pilot gains speed.',(p,t)=>{
   stage();const dt=t-.54,d=clamp(dt-p.delay/1000,0,1.25),r=p.ramp/1000
   const x=124+421*(d<r?d*d/(2*r):d-r/2)
   if(!d)pilot(x,273);else walking(x,(x-124)/210,105)
   badge(400,64,dt<0?'Ready':'Button pressed',dt<0?ink:'#ba4b27')
   status(dt<0?'Waiting for input':d?'Response   •   '+Math.round(x-124)+' px traveled':'Waiting for response')
 })
 study(14,11,3,[['power','Ease-out exponent',1,6,.1,3,'','At 1 progress is linear. Increase it to cover more distance early.'],ms('time','Travel time',2300,1600,'Stretch the same curve across a longer interval.')],
 'Both markers cover the same distance. The upper one moves at constant speed. The lower one follows the progress curve.',(p,t)=>{
   solid(0,0,800,540,navy)
   const f=clamp((t-.3)/max(.001,p.time*.001)),easeOut=x=>1-pow(1-x,p.power)
   line(124,239,676,57,2,'#61838b')
   shape(Array.from({length:81},(_,i)=>[124+552*i/80,239-easeOut(i/80)*182]),mint,5)
   dot(124+552*f,239-easeOut(f)*182,11,white)
   for(const [a,y,c] of [[f,306,cream],[easeOut(f),405,mint]]){
     line(124,y,676,y,5,'#527886');dot(124+552*a,y,27,c)
   }
   status('Linear   '+Math.round(f*100)+'%     •     Ease-out   '+Math.round(easeOut(f)*100)+'%')
 })
 study(14,12,2,[pct('squash','Impact squash',68,'Flatten the ball during contact.'),pct('stretch','Airborne stretch',51,'Lengthen the ball in the direction of fast travel.')],
 'The width varies inversely with height, keeping the ball’s projected area fixed. Step through the contact and rebound.',(p,t,u)=>{
   stage()
   const f=fract(u*2+.5),flight=clamp((f-.07)/.86),h=4*flight*(1-flight)*231
   const z=1-p.squash*.005*(1-ease(min(f,1-f)/.07))+p.stretch*.003*abs(2*flight-1)*ease(h/93)
   oval(400,412,86-h*.18,12,'#0006')
   transformed(400,414-h-64*z,0,()=>{
     g.scale(1/z,z);dot(0,0,64,orange);ring(0,0,57,gold,5);oval(20,-25,19,12,cream)
   })
   status('Height   '+Math.round(z*100)+'%     •     Width   '+Math.round(100/z)+'%')
 })

})()
