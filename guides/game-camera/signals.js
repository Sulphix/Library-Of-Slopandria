// Input, aiming and local camera effects. Impulses are fixed functions of
// the recorded clock, never a new random sample on each rendering pass.
(() => {
  'use strict';
  const C=window.guide.camera;
  const {step:dt,clamp,smooth,approach,point,lerp,deg,round,distance,orbit,transform,pivot,yard,view,dstr,fmt,add3:add,bearing}=C;
  const {sin,cos,min,max,abs,atan2,PI,tan,atan,hypot}=Math;
  const R=C.rigs;
  const marks=[['Start',.1],['Turn',1.45],['Cross',3.13],['Turn back',4.72]];
  R.pan=([mode,angle,half,reach,lens])=>yard((t,i,s)=>{
    const x=reach*.1*sin(t*1.35),p=point(x,0,0),eye=point(0,1.08,6.1),target=pivot(p);
    const yaw=bearing(eye,target);
    const v=s.yaw??0;
    const legal=clamp(v,yaw-angle*deg,yaw+angle*deg);
    s.yaw=mode===0?yaw:mode===1?legal:approach(v,legal,half*.001);
    const aim=transform(eye,s.yaw,6);
    return view(p,eye,aim,[yaw/deg,s.yaw/deg],'Bearing   '+fmt(yaw),'Yaw   '+fmt(s.yaw),{
      heading:Math.sign(cos(t*1.35))*PI/2,fov:lens,reticle:true,angularWindow:mode===0?0:angle
    });
  },.64,['Bearing °','Yaw °'],[['Start',0],['Sweep',.64],['Reverse',1.2],['Return',2.08]]);
  R.angular=([mode,limit,speed,arm])=>yard((t,i,s)=>{
    const p=point(0,0,0),a=pivot(p);
    const target=sin(t*speed*.01)*1.48;
    const raw=target-(s.yaw??0);
    const maxStep=limit*deg*dt;
    s.velocity??=0;
    if(mode===0)s.velocity=raw/dt;
    if(mode===1)s.velocity=clamp(raw,-maxStep,maxStep)/dt;
    if(mode===2){
      const desired=clamp(raw/(.22+dt),-limit*deg,limit*deg);
      s.velocity=C.toward(s.velocity,desired,dt*limit*deg*3.4);
    }
    s.yaw=(s.yaw??0)+s.velocity*dt;
    return view(p,orbit(a,s.yaw,12*deg,arm*.1),a,[target/deg,s.yaw/deg],
      'Yaw error   '+fmt(target-s.yaw),'Turn   '+fmt(s.velocity)+'/s',{heading:target,reticle:true});
  },.92,['Heading °','Yaw °'],marks);

  const wave=(age,freq)=>age<0||age>=1?0:sin(age*freq*2*PI)*(1-age)**2;
  const events=[['Before',.96],['Hit',1.08],['Overlap',1.38],['Tail',1.76]];
  const base=(t)=>{
    const p=point(0,0,.4),a=pivot(p),eye=orbit(a,0,13*deg,5.4);
    const b=point(0,.14,-4);
    return {p,a,eye,b};
  };
  R.pulse=([mode,strength,freq])=>yard(t=>{
    const {p,a,eye}=base(t);
    const u=wave(t-1,freq*.1)+.64*wave(t-1.3,freq*.1);
    const x=u*strength*.002;
    const eff=mode===0?add(eye,x,0,0):eye;
    const aim=mode===2?a:add(a,x,0,0);
    const fov=mode===2?47+x*25:47;
    const f=view(p,eff,aim,[u*100,u*strength],'Impulse   '+round(u*100)+'%',
      mode===0?'Shift   '+dstr(x):mode===1?'Yaw   '+fmt(bearing(eff,aim)):'FOV   '+round(fov,2)+'°',{reticle:true,fov});
    return f;
  },1.0833,['Signal %','Scaled %'],events);
  R.distance=([mode,span,strength,reach])=>yard(t=>{
    const {p,a,eye}=base(t);
    const far=span*.1;
    const b=add(p,far*sin(.96),1.14,-far*cos(.96));
    const q=clamp(1-far/reach);
    const lag=mode===2?far/10:0;
    const amp=mode===0?1:q;
    const u=wave(t-1-lag,2.1)*amp*strength*.01;
    return view(p,eye,add(a,u*.25,0,0),[100*wave(t-1,2.1),u*100],
      'Delay   '+round(lag,2)+' s','Gain   '+round(amp*strength)+'%',{reticle:true,b});
  },1.12,['Source %','Received %'],[['Emit',1],['Immediate',1.12],['Travel',1+span*.01+.1],['Tail',2.24]]);
  R.layer=([mode,spacing,strength,freq])=>yard(t=>{
    const {p,a,eye}=base(t);
    const second=1+spacing/1000;
    const A=wave(t-1,freq*.1),B=.86*wave(t-second,freq*.1);
    const u=mode===0?A+B:mode===1?t<second?A:B:A;
    const amount=.18*u*strength*.01;
    return view(p,add(eye,0,amount,0),add(a,0,amount,0),[100*(A+B),100*u*strength*.01],
      'Second at   '+round(second,2)+' s','Vertical offset   '+dstr(amount));
  },1+spacing*.001+.08,['Both %','Output %'],[['First',1.08],['Second',1+spacing*.001],['Together',1.08+spacing*.001],['Tail',1.64+spacing*.001]]);
  R.aim=([mode,amount,reach,rate])=>yard(t=>{
    const {p,a,eye}=base(t);
    const b=point(.65,2.38,-reach);
    const x=sin(t*rate*.01)*amount*.01;
    const actual=add(eye,x,0,0);
    const focus=mode===0?add(b,x,0,0):mode===1?b:lerp(eye,b,5.4/distance(eye,b));
    const f=view(p,actual,focus,[x,0],'Sway   '+dstr(x),'',{reticle:true,b});
    const error=C.basis(f)(b).x*.5*100;
    f.trace=[C.basis({...f,aim:add(b,x,0,0)})(b).x*50,error];
    f.metric='Reticle error   '+round(error,2)+'%';
    return f;
  },.68,['Raw %','Actual %'],[['Center',0],['Sway',.68],['Return',1.6],['Opposite',2.36]]);
})();
