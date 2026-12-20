// Side-view staging. Ground changes happen at explicit contacts. The platforms
// themselves never move, so an early reveal cannot improve the player's jump.
(() => {
  'use strict';
  const C=window.guide.camera;
  const {step:dt,clamp,mix,ease,smooth,ramp,toward,approach,point,round}=C;
  const {sin,cos,abs,min,max,sign,PI,sqrt,exp}=Math;
  const {walk,side,route,dir}=C.tracking;
  const S=C.lateral;
  const fixed=d=>round(d,2)+' u';

  const jumps=[[.62,1.58,0,1.8],[2.12,3,1.8,1.8],[3.52,4.92,1.8,-1.7]];
  const platforms=[[-24,2.95,0],[4.68,8.35,1.8],[10.45,13.4,1.8],[16,47,-1.7]];
  function jumper(t,power){
    const x=t*3.6;
    let base=0;
    for(const [a,b,y,z] of jumps){
      if(t<a)break;
      if(t<b){
        const u=(t-a)/(b-a);
        return {p:point(x,mix(y,z,u)+4*u*(1-u)*power),land:y,goal:z,air:true};
      }
      base=z;
    }
    return {p:point(x,base),land:base,goal:base,air:false};
  }
  C.jumper=jumper;
  const leap=(step,focus=2.61)=>route(step,focus,['Feet Y','View base Y'],[['Ascent',1.04],['Hop',2.57],['Drop',4.72],['Touchdown',4.92]]);
  S.vertical=([mode,high,half])=>leap((t,i,s)=>{
    const {p,land,air}=jumper(t,high/10);
    const target=[p.y,land,min(land,p.y)][mode];
    s.base=approach(s.base??0,target,half*.001);
    return side(p,p.x,s.base+1.6,{
      trace:[p.y,s.base],platforms,air,landing:land,
      cue:air?'Airborne':'Grounded',metric:'View base   '+fixed(s.base)
    });
  },4.18);
  S.axes=([mode,span,lift])=>leap((t,i,s)=>{
    const {p,air}=jumper(t,lift/10);
    const z=span*.1;
    const top=mode===2?z*.45:z,bot=mode===1?z*.45:z;
    s.base=clamp(s.base??0,p.y-top,p.y+bot);
    return side(p,p.x,s.base+1.6,{
      trace:[p.y,s.base],platforms,air,yband:[bot,top],
      cue:air?'Between platforms':'Feet on platform',
      metric:'Vertical gap   '+fixed(p.y-s.base)
    });
  },1.2);
  S.reveal=([mode,high,shift,half])=>leap((t,i,s)=>{
    const {p,land,goal,air}=jumper(t,high*.1);
    const vertical=mode===0?0:mode===1?goal-land:clamp((p.y-(s.y??0))/dt*.23,-1.6,1.6);
    s.y=p.y;
    const look=air?vertical*shift/100:0;
    s.base=approach(s.base??0,land+look,half/1000);
    return side(p,p.x,s.base+1.6,{
      trace:[p.y,s.base],platforms,air,goal:point(p.x,land+look),
      cue:air?'Landing at   '+fixed(goal):'On the ground',
      metric:'Requested lead   '+fixed(look)
    });
  },4.44);

  S.limits=([mode,edge,half,pace])=>route((t,i,s)=>{
    const x=walk(t,pace),right=edge-8;
    const target=mode===0?min(x,edge):min(x,right);
    s.cx=mode===2?approach(s.cx??0,target,half*.001):target;
    const excess=max(0,s.cx+8-edge);
    return side(point(x,0),s.cx,1.6,{end:edge,
      cue:excess>0?'World ends inside the frame':'Frame within level',
      metric:'Unbuilt strip   '+fixed(excess)
    });
  },5.1,['Courier X','Camera X'],[['Approach',4.25],['Boundary',4.88],['Far side',5.38]]);
  S.rooms=([mode,line,duration,pace])=>route((t,i,s)=>{
    const x=walk(t,pace);
    const room=x<line?0:1;
    const center=room?line+8:line-8;
    if(i===0){s.room=room;s.cx=center;s.from=center;s.began=-3}
    if(room!==s.room){
      s.room=room;s.from=s.cx;s.began=t;
    }
    const a=clamp((t-s.began)/(duration/1000));
    s.cx=mode===0?center:mode===1?mix(s.from,center,a):mix(s.from,center,ease(a));
    return side(point(x,0),s.cx,1.6,{door:line,
      cue:'Room   '+(room?'B':'A'),metric:mode===0?'Cut':'Progress   '+round(a*100)+'%'
    });
  },1.72,['Courier X','Camera X'],[['Through',1.72],['Back',2.82],['Forward',4.14]]);
  S.rails=([mode,bend,pace])=>{
    const f=x=>1.1+bend*.1*sin(x*.42);
    const track=Array.from({length:181},(_,i)=>point(i*.16-5,f(i*.16-5)));
    return route((t,i,s)=>{
      const x=walk(t,pace),p=point(x,0);
      let u=x;
      if(mode===1){
        let cost=Infinity;
        for(const candidate of track){
          const trial=(candidate.x-x)**2+(candidate.y-1.6)**2;
          if(trial<cost){u=candidate.x;cost=trial}
        }
      }
      if(mode===2){
        s.u=toward(s.u??0,x,4.5*dt);u=s.u;
      }
      return side(p,u,f(u),{
        track,trace:[x,u],cue:'Rail height   '+fixed(f(u)),metric:'Rail X   '+fixed(u)
      });
    },1.47,['Courier X','Rail X']);
  };

  S.group=([mode,part,spread,pace])=>route(t=>{
    const x=walk(t,pace),y=.5+.3*sin(t*4);
    const b=point(x+spread*.1*sin(t*1.1),y);
    const m=[0,.5,part*.01][mode];
    const focus=mix(x,b.x,m);
    const others=abs(b.x-focus);
    return side(point(x,0),focus,1.6,{
      b,cue:'Pair gap   '+fixed(abs(x-b.x)),
      metric:others>8?'Drone outside':'Drone offset   '+fixed(others)
    });
  },1.42,['Courier X','Camera X'],[['Separate',1.42],['Pass',2.86],['Opposite side',4.28]]);

  S.fit=([mode,padding,spread,half,pace])=>route((t,i,s)=>{
    const x=walk(t,pace);
    const sep=spread*.1*sin(t*1.1);
    const b=point(x+sep,1+sin(t*3)*.52);
    const extent=max(11,abs(sep)+1.4+padding*.2);
    const width=mode===0?16:mode===1?extent:approach(s.w??extent,extent,half/1000);
    s.w=width;
    const margin=(width-abs(sep)-1.4)/2;
    return side(point(x,0),x+sep*.5,1.6,{
      b,span:width,trace:[extent,width],padded:mode===0?null:padding*.1,
      cue:'Frame width   '+fixed(width),
      metric:margin<0?'Cropped by   '+fixed(-margin):'Edge reserve   '+fixed(margin)
    });
  },1.04,['Needed span','Shown span'],[['Moving apart',.72],['Widest',1.42],['Closing',2.27],['Cross',2.86]]);

  S.split=([mode,gap,spread,pace])=>route((t,i,s)=>{
    const x=walk(t,pace),sep=spread*.1*sin(t*1.1),d=abs(sep);
    const b=point(x+sep,1+.35*sin(t*3.8));
    s.split=mode===0?true:mode===1?d>gap:s.split?d>gap-3:d>gap;
    return side(point(x,0),x+sep*.5,1.6,{
      b,split:s.split,span:16,trace:[d,mode===2&&s.split?gap-3:gap],
      cue:s.split?'Two views':'Shared view',metric:'Separation   '+fixed(d)
    });
  },2.76,['Gap','Switch line'],[['Open',.72],['Far',1.42],['Return',2.4],['Merge',2.75],['Cross',2.86]]);

  S.progress=([mode,speed,allow,pace,bias])=>route((t,i,s)=>{
    const x=walk(t,pace);
    const target=t*speed/10;
    s.peak=max(s.peak??0,x);
    s.cx=mode===0?target:mode===1?s.peak:max(s.peak-allow*.1,x);
    const camera=s.cx+bias*.1;
    return side(point(x,0),camera,1.6,{
      cue:x<camera?'Courier behind center':'Courier ahead or centered',
      metric:'Center   '+fixed(camera)
    });
  },3.35);

  S.pixels=([mode,grid,pace,follow])=>route(t=>{
    const x=walk(t,pace);
    const q=n=>Math.round(n*grid)/grid;
    const ideal=x*follow/100,eye=mode===1?q(ideal):ideal,draw=mode===2?ideal+q(x-ideal):x;
    const err=(draw-eye)-(x-ideal);
    return side(point(draw,0),eye,1.6,{
      grid,trace:[0,err*grid],raw:x,
      cue:mode===0?'Continuous':mode===1?'Origin snapped':'Relative position snapped',
      metric:'Error   '+round(err*grid,2)+' px'
    });
  },1.2,['Ideal error','Pixel error']);
  S.parallax=([mode,rate,pace,near])=>route(t=>{
    const x=walk(t,pace);
    const factor=mode===0?0:mode===1?rate/100:1;
    return side(point(x,0),x,1.6,{
      parallax:factor,mid:near/100,trace:[x,x*factor],
      cue:'Far layer   '+round(factor*100)+'%',
      metric:'Layer scroll   '+fixed(x*factor)
    });
  },1.52,['Camera X','Far scroll']);
})();
