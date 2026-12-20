// Tracking laws. The recorded actor travels the same way regardless of which
// view is active. One world unit spans 30 logical pixels at the default scale.
(() => {
  'use strict';
  const C=window.guide.camera;
  const {step:dt,clamp,mix,smooth,ramp,toward,approach,point,round}=C;
  const {sin,cos,abs,min,max,sign,PI,sqrt,exp}=Math;
  const path=[[0,0],[.4,0],[1.9,10],[2.25,10],[3.1,5],[3.65,5],[5.3,17],[6,17]];
  const walk=(t,pace=100)=>ramp(t,path)*pace/100;
  const side=(p,x,y=1.6,info={})=>({
    p,eye:point(x,y),span:16,trace:[p.x,x],...info
  });
  const dir=(s,x)=>{
    if(s.previous!=null&&abs(x-s.previous)>1e-5)s.facing=sign(x-s.previous);
    s.previous=x;
    return s.facing??1;
  };
  const walkEvents=[['Cruise',1.45],['Stop',1.9],['Reverse',2.55],['Return',4.4]];
  const route=(sample,focus=2.55,labels=['Courier X','Camera X'],marks=walkEvents)=>({sample,focus,labels,marks});
  C.tracking={walk,side,route,dir};
  const fixed=(d)=>round(d,2)+' u';
  const S=C.lateral={};

  S.window=([mode,band,half,pace])=>route((t,i,s)=>{
    const x=walk(t,pace),h=band*.08;
    s.cx??=x;
    const target=clamp(s.cx,x-h,x+h);
    const outer=h+1.6;
    if(mode===0)s.cx=target;
    else if(mode===1)s.cx=approach(s.cx,target,half/1000);
    else s.cx=clamp(approach(s.cx,target,half/1000),x-outer,x+outer);
    const error=x-s.cx;
    return side(point(x,0),s.cx,1.6,{
      bandX:h,outerX:mode===2?outer:null,
      cue:abs(error)<h-1e-7?'Inside the quiet band':mode===2&&abs(error)>outer-1e-6?'At the outer limit':'At or beyond the band',
      metric:'Offset   '+fixed(error)
    });
  },1.65);

  S.offset=([mode,lead,half,pace])=>route((t,i,s)=>{
    const x=walk(t,pace),speed=(x-walk(t-dt,pace))/dt,facing=dir(s,x);
    const distance=lead/10;
    s.v=approach(s.v??0,speed,half/1000);
    const look=mode===0?facing*distance:mode===1?speed*distance/7:s.v*distance/7;
    return side(point(x,0),x+look,1.6,{
      goal:point(x+look,.8),face:facing,
      cue:abs(speed)<.01?'Stopped':speed<0?'Moving left':'Moving right',
      metric:'Lead   '+fixed(look)
    });
  },2.27,['Courier X','Look point X'],[['Run',1.6],['Stop',1.92],['Turn',2.27],['Run again',3.69]]);

  S.turn=([mode,reach,delay,pace])=>route((t,i,s)=>{
    // Small corrective taps interrupt two long runs.
    const x=ramp(t,[[0,0],[1.25,8],[1.38,7.3],[1.54,8.1],[1.65,7.45],[1.9,8.7],[3.18,1.1],[3.75,1.1],[5.6,13],[6,13]])*pace/100;
    const face=dir(s,x),seconds=delay/1000;
    s.sign??=1;s.peak??=x;
    if(face===s.sign){s.timer=0;s.peak=x}
    else{
      s.timer+=dt;
      if(mode===0||mode===1&&s.timer>=seconds-1e-8||mode===2&&abs(x-s.peak)>=seconds*6){
        s.sign=face;s.peak=x;s.timer=0;
      }
    }
    const lead=reach*.1*s.sign;
    return side(point(x,0),x+lead,1.6,{
      face,goal:point(x+lead,.75),cue:'Facing '+(face>0?'right':'left')+' · view '+(s.sign>0?'right':'left'),
      metric:mode===2?'Travel   '+fixed(abs(x-s.peak)):'Reversal   '+round(s.timer,2)+' s'
    });
  },1.33,['Courier X','Look point X'],[['Tap',1.33],['Tap again',1.61],['Turn',2.18],['Commit',2.6]]);

  S.chase=([mode,scale,pace])=>route((t,i,s)=>{
    const x=walk(t,pace),v=scale/100;
    s.cx??=x;
    if(mode===0)s.cx=toward(s.cx,x,dt*1.05/v);
    if(mode===1)s.cx=approach(s.cx,x,v);
    if(mode===2){
      const target=approach(s.cx,x,v);
      s.cx=toward(s.cx,target,dt*5.5);
    }
    return side(point(x,0),s.cx,1.6,{
      cue:abs(x-s.cx)<1e-6?'At the target':'Closing a gap',metric:'Error   '+fixed(x-s.cx)
    });
  },2.23,['Courier X','Camera X']);

  // Exact damped oscillator for a target held over one 60 Hz interval.
  function spring(y,speed,w,z,step){
    const c=z*w,e=exp(-c*step);
    if(z===1){
      const h=speed+w*y;
      return [(y+h*step)*e,(speed-w*h*step)*e];
    }
    const q=w*sqrt(abs(1-z*z));
    const a=z<1?cos(q*step):Math.cosh(q*step);
    const b=(z<1?sin(q*step):Math.sinh(q*step))/q;
    return [e*(y*a+(speed+c*y)*b),e*(speed*a-(w*w*y+c*speed)*b)];
  }
  C.spring=spring;
  S.spring=([mode,hz,pace])=>route((t,i,s)=>{
    const x=walk(t,pace);
    const z=[.31,1,1.85][mode],w=hz*.1*2*PI;
    const [error,speed]=spring((s.cx??x)-x,s.speed??0,w,z,dt);
    s.cx=x+error;s.speed=speed;
    return side(point(x,0),s.cx,1.6,{
      cue:'Damping ratio   '+z,metric:'Speed   '+round(speed,1)+' u/s'
    });
  },2.2,['Courier X','Camera X']);

  S.clock=([mode,rate,percent,pace])=>route((t,i,s)=>{
    const x=walk(t,pace);
    const count=Math.floor(t*rate+1e-7);
    s.cx??=0;
    const k=percent/100;
    if(count!==(s.count??0)){
      const sample=walk(count/rate,pace);
      s.cx=mix(s.cx,sample,mode===0?k:1-(1-k)**(60/rate));
      s.count=count;
    }
    return side(point(x,0),s.cx,1.6,{
      cue:'Camera tick   '+count,metric:'Behind   '+fixed(x-s.cx)
    });
  },1.7);

  S.sync=([mode,rate,pace])=>route(t=>{
    const x=walk(t,pace),n=Math.floor(t*rate+1e-7),u=t*rate-n;
    const x0=walk((n-1)/rate,pace),x1=walk(n/rate,pace);
    const view=mode===0?x1:mode===1?mix(x0,x1,u):mix(x1,2*x1-x0,u);
    return side(point(x,0),view,1.6,{
      cue:'Snapshot   '+n,metric:'Error   '+fixed(x-view),subticks:rate
    });
  },2.32,['Courier X','Camera X'],[['Between ticks',1.35],['Stop',1.96],['Reverse',2.3],['Run',4.28]]);

  S.order=([mode,rate,pace])=>route(t=>{
    const n=Math.floor(t*rate+1e-7);
    const x=walk(n/rate,pace),old=walk((n-1)/rate,pace);
    const cx=mode===0?old:x;
    return side(point(x,0),cx,1.6,{
      cue:mode===0?'Camera reads first':'Actor moves first',
      metric:'Screen error   '+round((x-cx)*30)+' px'
    });
  },1.4);

  S.warp=([mode,delta,half])=>route((t,i,s)=>{
    const teleported=i>=132;
    const x=t*1.65+(teleported?delta:0);
    s.cx??=0;
    if(i===132){
      if(mode===1)s.cx=x;
      if(mode===2)s.cx+=delta;
    }
    if(i!==132||mode!==1)s.cx=approach(s.cx,x,half*.001);
    return side(point(x,0),s.cx,1.6,{
      gate:[3.63,3.63+delta],cue:teleported?'Beyond the portal':'Approaching portal',
      metric:'Error   '+fixed(x-s.cx)
    });
  },2.2,['Courier X','Camera X'],[['Before',131/60],['Warp',2.2],['Recover',2.52]]);

  S.stop=([mode,band,half,pace])=>route((t,i,s)=>{
    const x=walk(t,pace),lim=band/10;
    const f=clamp((abs((x-walk(t-dt,pace))/dt)-.2)/5.5);
    s.wait=f?0:(s.wait??0)+dt;
    s.cx=clamp(s.cx??0,x-lim,x+lim);
    if(mode===0||mode===1&&s.wait>=.2||mode===2&&f>0)s.cx=approach(s.cx,x,half/1000);
    return side(point(x,0),s.cx,1.6,{bandX:lim,
      cue:f?'In motion':'Still for   '+round(s.wait,2)+' s',
      metric:'Offset   '+fixed(x-s.cx)
    });
  },3.57,['Courier X','Camera X'],[['Move',1.2],['Pause',2.15],['Wait',3.57],['End',6]]);
})();
