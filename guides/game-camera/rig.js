// The clock yard uses +Y for height and a zero yaw aimed down -Z. Yaw is
// positive towards +X. All poses are computed before projection or drawing.
(() => {
  'use strict';
  const C=window.guide.camera;
  const {step:dt,clamp,mix,ease,smooth,ramp,toward,approach,point,lerp,wrap,deg,round,distance}=C;
  const {sin,cos,abs,min,max,sign,PI,sqrt,atan2,asin,tan,atan,hypot}=Math;
  const R=C.rigs={};
  const add=(a,x,y,z)=>point(a.x+x,a.y+y,a.z+z);
  const pivot=p=>add(p,0,1.08,0);
  const orbit=(a,yaw,pitch,d)=>add(a,-d*cos(pitch)*sin(yaw),d*sin(pitch),d*cos(pitch)*cos(yaw));
  const transform=(q,yaw,fwd,right=0,rise=0)=>add(q,fwd*sin(yaw)+right*cos(yaw),rise,-fwd*cos(yaw)+right*sin(yaw));
  const bearing=(a,b)=>atan2(b.x-a.x,a.z-b.z);
  const relative=(a,b)=>point(b.x-a.x,b.y-a.y,b.z-a.z);
  const pitchOf=(a,b)=>atan2(b.y-a.y,hypot(b.x-a.x,b.z-a.z));
  const aimFrom=(a,yaw,pitch,d)=>orbit(a,yaw,-pitch,-d);
  const wrapApproach=(a,b,half)=>a+approach(0,wrap(b-a),half);
  const turn=(p,yaw)=>transform(p,yaw,2.4);
  const fmt=a=>round(a/deg,1)+'°';
  const dstr=d=>round(d,2)+' u';
  const yard=(
    sample,focus=2,labels=['Requested','Actual'],marks=[['Start',0],['Bend',1.45],['Crossing',3],['Finish',5.5]]
  )=>({sample,focus,labels,marks,spatial:true});
  const run=t=>point(2.6*sin((t-3)*1.25),0,4.5-1.5*t);
  const pathYaw=t=>atan2(3.25*cos((t-3)*1.25),1.5);
  const bodyYaw=t=>pathYaw(t)+.82*sin(t*3);
  const view=(p,eye,aim,trace,cue,metric,extra={})=>({
    p,eye,aim,trace,cue,metric,heading:0,ratio:16/9,fov:47,...extra
  });
  const rig=(t,yaw,d,pitch,trace,cue,metric,extra={})=>{
    const p=run(t),aim=pivot(p);
    return view(p,orbit(aim,yaw,pitch,d),aim,trace,cue,metric,{heading:bodyYaw(t),...extra});
  };
  Object.assign(C,{add3:add,pivot,orbit,transform,bearing,pitchOf,aimFrom,fmt,dstr,yard,run,pathYaw,bodyYaw,view,wrapApproach});

  R.binding=([m,range,angle])=>yard(t=>{
    const heading=bodyYaw(t),yaw=[0,heading,pathYaw(t),bodyYaw(0)][m]+angle*deg;
    const owner=['World north','Facing','Travel','First heading'][m];
    return rig(t,yaw,range*.1,16*deg,[heading/deg,yaw/deg],owner+' reference','Yaw   '+fmt(yaw));
  },2.63,['Face °','Camera °']);

  R.elevation=([mode,arm,peak,side])=>yard(t=>{
    const p=run(t),a=pivot(p),height=smooth(t,.3,2.9)*(1-smooth(t,3.3,5.8)),d=arm*.1;
    const yaw=side*deg,pitch=mix(5,peak,height)*deg;
    const h=d*sin(pitch),r=mode===0?d:mode===1?d*cos(pitch):d*(1-.48*height+.21*sin(height*PI));
    const eye=transform(a,yaw,-r,0,h);
    return view(p,eye,a,[r,h],'Horizontal radius   '+dstr(r),'Arm   '+dstr(distance(a,eye)),{heading:bodyYaw(t)});
  },2.05,['Radius','Rise'],[['Low',.3],['Climb',1.64],['High',3.1],['Lower',4.24]]);

  R.shoulder=([mode,offset,arm,height])=>yard(t=>{
    const p=run(t),yaw=.34*sin(t*1.1),a=add(p,0,height*.1,0);
    const side=mode===0?1:mode===1?-1:1-2*smooth(t,1.65,2.4)+2*smooth(t,4.05,4.8);
    const shoulder=side*offset*.1,aim=transform(a,yaw,0,shoulder),eye=orbit(aim,yaw,10*deg,arm*.1);
    return view(p,eye,aim,[0,shoulder],shoulder<0?'Left shoulder':shoulder>0?'Right shoulder':'Centered','Offset   '+dstr(shoulder),
      {heading:yaw,reticle:true,anchor:a});
  },2.35,['Body','Pivot shift'],[['Right',1.6],['Cross',2.03],['Left',2.42],['Return',4.42]]);

  R.look=([mode,delay,half,arc])=>yard((t,i,s)=>{
    const manual=arc*deg*(smooth(t,.3,1.33)-.6*smooth(t,4.5,5.1));
    const moving=t<1.33||t>=4.5&&t<5.1;
    const rest=t>=5.1?t-5.1:t-1.33;
    const target=[0,pathYaw(t),bodyYaw(t)][mode];
    s.yaw??=0;
    if(moving)s.yaw+=manual-(s.last??0);
    else if(rest>=delay*.001)s.yaw=wrapApproach(s.yaw,target,half*.001);
    s.last=manual;
    return rig(t,s.yaw,5.3,16*deg,[target/deg,s.yaw/deg],moving?'Manual input':rest>=delay*.001?'Returning':'Waiting','Yaw   '+fmt(s.yaw),{reticle:true});
  },2.9,['Center °','Camera °'],[['Look',1],['Release',1.34],['Return',2.9],['Interrupt',4.62]]);

  R.yaw=([mode,span,travel,height])=>yard(t=>{
    const u=smooth(t,1,1+travel*.001),a=(180-span)*deg,b=-a;
    const delta=mode===0?b-a:wrap(b-a);
    const yaw=a+delta*u;
    return rig(t,yaw,5.4,deg*height,[(a+wrap(b-a)*u)/deg,yaw/deg],
      'Total turn   '+fmt(delta),'Heading   '+fmt(yaw));
  },1+travel*.0005,['Short °','Actual °'],[['Before',1],['Halfway',1+travel*.0005],['After',1+travel*.001]]);

  R.input=([mode,speed,rise,release,range])=>yard((t,i,s)=>{
    const command=t>=.5&&t<1.35?1:t>=2.45&&t<3.65?-.9:t>=4.6&&t<5.04?.45:0;
    const goal=speed*command*deg;
    s.speed??=0;
    const towardGoal=command?rise:release;
    s.speed=mode===0?goal:mode===1?toward(s.speed,goal,speed*deg*dt/(towardGoal*.001)):approach(s.speed,goal,towardGoal*.001);
    s.yaw=(s.yaw??0)+s.speed*dt;
    return rig(t,s.yaw,range*.1,13*deg,[goal/deg,s.speed/deg],command?'Stick   '+round(command*100)+'%':'Stick released','Turn   '+fmt(s.speed)+'/s',{reticle:true});
  },1.53,['Demand °/s','Rate °/s'],[['Press',.58],['Lift',1.36],['Coast',1.56],['Reverse',2.68]]);

  R.units=([mode,rate,gain])=>yard((t,i,s)=>{
    const n=Math.floor(t*rate+1e-8),d=1/rate;
    // A prescribed mouse position gives an exact per-period delta.
    const cursor=u=>170*(smooth(u,.35,1.8)-1.4*smooth(u,2.42,3.72)+.7*smooth(u,4.4,5.6));
    const desired=cursor(n*d)*gain*.01;
    const input=cursor(n*d)-cursor((n-1)*d);
    s.yaw??=0;
    if(n!==(s.n??0)){
      s.yaw+=input*gain*.01*(mode===0?d*60:1);
      s.n=n;
    }
    return rig(t,s.yaw*deg,5.45,16*deg,[desired,s.yaw],'Mouse delta   '+round(input)+' px','Yaw   '+round(s.yaw)+'°',{reticle:true});
  },2.05,['Request °','Actual °'],[['Drag',1],['Release',1.84],['Reverse',3.08],['Stop',5.6]]);

  R.lock=([mode,spin,weight,range])=>yard(t=>{
    const p=point(0,0,2.4),a=pivot(p);
    const b=point(4.2*sin(t*spin*.01),1.4+.68*sin(t*2),-1.1-1.8*cos(t*spin*.01));
    const yaw=mode===2?bearing(a,b):0;
    const eye=orbit(a,yaw,15*deg,range*.1);
    const aim=mode===0?a:lerp(a,b,weight*.01);
    return view(p,eye,aim,[bearing(eye,b)/deg,bearing(eye,aim)/deg],
      mode===0?'Player pivot':mode===1?'Turn in place':'Orbit toward drone','Aim   '+fmt(bearing(eye,aim)),
      {heading:bearing(a,b),reticle:true,b});
  },1.25,['Drone °','Aim °'],[['Side',1.25],['Ahead',2.8],['Return',4.2]]);

  R.speed=([mode,peak,change,arm])=>yard(t=>{
    const s=clamp(sin((t-.3)*1.3));
    const x=0,z=3.75-1.22*t;
    const p=point(x,0,z);
    // Integrate the same positive speed pulse that drives the rig response.
    const u=clamp(t-.3,0,PI/1.3);
    const gain=peak*.01;
    p.z=4.3-.85*t-(1-cos(u*1.3))/1.3*gain*1.75;
    const boost=gain*s*Number(t<.3+PI/1.3);
    const factor=1+boost*change*.01;
    const distance=arm*.1*(mode===1?factor:1);
    const fov=mode===0?2*atan(tan(43*.5*deg)*factor)/deg:43;
    const a=pivot(p);
    return view(p,orbit(a,0,15*deg,distance),a,[1+boost,distance/(arm*.1)],
      'Vertical FOV   '+round(fov,1)+'°','Arm   '+dstr(distance),{fov});
  },1.58,['1 + boost','Arm scale'],[['Base',.26],['Sprint',1.58],['Return',2.8]]);

  R.aspect=([mode,aspect,fov,range])=>yard(t=>{
    const ratio=mix(1,aspect/100,smooth(t,.6,5.4)),base=16/9;
    const tanV=tan(fov*.5*deg)*(mode===0?1:mode===1?base/ratio:max(1,base/ratio));
    const vfov=2*atan(tanV)/deg,hfov=2*atan(tanV*ratio)/deg;
    const p=run(t),a=pivot(p);
    return view(p,orbit(a,0,12*deg,range*.1),a,[hfov,vfov],
      'Horizontal FOV   '+round(hfov,1)+'°','Vertical FOV   '+round(vfov,1)+'°',{heading:bodyYaw(t),fov:vfov,ratio});
  },1.85,['Horizontal °','Vertical °'],[['Square',.6],['Resize',2.16],['Wide',5.4]]);
})();
