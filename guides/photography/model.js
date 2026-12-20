// A 36 mm wide crop, a red tin rocket at 1.1 m and two depth references.
// Numeric camera values describe the model. The projected picture is an
// illustration, never a lens review or a prediction about a particular camera.
(() => {
 'use strict';
 window.atlas({
   title:'Photography & optics',animated:true,chapters:[],
   description:'Photograph a tin rocket on an astronomer’s bench. Keep an eye on the pencil tips up front, the porthole and the ringed planet behind it. These are synthetic photos.',
   scope:'The examples use a purpose-built software 3D renderer, a thin lens and local linear RGB buffers. The preview uses a wide crop. The labels describe the study, not camera specifications. Defocus, motion, noise and lighting use simplified models described with each example. Physical limits depend on the actual equipment, viewing size and scene.',
   paint:(...args)=>window.guide.paintPhoto(...args),
   setup:s=>window.guide.photoTools(s)
 });
 const g=window.guide,{blur,limits}=window.cameraLab;
 const {rad,clamp,width:W,height:H}=window.workshop;
 const {abs,PI,atan,tan,min,max,log2,round,sqrt}=Math;
 const shutter=seconds=>seconds>=1?+seconds.toFixed(2)+' s':'1/'+(+((1/seconds).toFixed(2)))+' s';
 const num=(a,n=1)=>Number.isFinite(a)?String(+a.toFixed(n)):'∞';
 const offset=(n)=>n>0?'+'+num(n,2):num(n,2);
 const dist=mm=>Number.isFinite(mm)&&mm<1e10?num(mm/1000,2)+' m':'∞';
 const fstop=n=>'f/'+num(n,2);
 const base=()=>({
   f:54,n:4,sensor:36,distance:1100,height:190,target:147,focus:1060,
   angle:-42,elevation:35,key:1.04,keyColor:[1,.92,.78],fill:.34,fillColor:[.6,.81,1],
   softness:.14,rim:.66,wall:1,reflection:1,exposure:1,bulbs:1,gain:1,
   time:1/30,speed:370,iso:400,motion:false,pan:0,skew:0,
   detail:'',label:'',left:'',right:''
 });
 function shoot(s,lux=0){
   s.exposure=2**lux*30*s.time*(4/s.n)**2;
   s.gain=s.iso/400;s.capacity=840;s.shot=1;s.read=2;s.fullWell=4;
   s.label=fstop(s.n)+'   ·   '+shutter(s.time)+'   ·   ISO '+round(s.iso);
   s.left='Light collected  ×'+num(s.exposure,3);
   s.right='Display  '+offset(log2(s.gain*s.exposure))+' stops';
 }
 function viewAngle(f,sensor){return 2*atan(sensor/(2*f))/rad}
 function travel(s){return s.speed*s.f*W/(s.sensor*s.distance)}
 function motion(s){
   const rate=travel(s),length=rate*s.time,shake=(s.shake||0)*s.f*W/s.sensor*rad;
   return {rate,length,track:(1-s.pan)*length+shake,back:-s.pan*length+shake,slant:(s.skew||0)*rate};
 }
 const studies=new Map();
 function lab(study){
   // Each row includes a verification step that travels with the active skill.
   const {run,rows,moving=false,selector='Method',...meta}=study;
   const topics=g.series({...meta,selector,rows:rows.map(([id,title,why,limit,watch,prompt,verify,tags])=>[id,title,why,limit,watch,prompt,tags])});
   topics.forEach((s,i)=>{
     s.motion=moving;
     s.verify=rows[i][6];
     studies.set(s.id,run);
   });
 }
 function scene(item,v){
   const s=base();
   studies.get(item.id)(s,...v);
   return s;
 }
 g.motion=s=>s.motion;
 g.timeline=()=>({step:1/24,length:4,label:i=>'Capture at '+num(i/24/16*1000,1)+' ms'});
 g.openPausedAt=s=>s.motion?2:0;
 g.focusTime=g.openPausedAt;
 g.photo={lab,scene,base,shoot,viewAngle,motion,blur,limits,num,dist,fstop,shutter,offset,clamp};
})();
