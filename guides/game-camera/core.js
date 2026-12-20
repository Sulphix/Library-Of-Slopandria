// The orchard route runs in world units on a fixed clock. Precompute every
// frame from the same input so scrubbing or pinning never alters the history.
(() => {
  'use strict';
  window.atlas({
    title:'Game camera systems',animated:true,chapters:[],
    description:'Follow a courier over the orchard path and around the clock yard. Scrub the same six seconds to see what the camera keeps in view.',
    scope:'These are original simulations. The traces come from fixed 60 Hz runs with scripted input. Positions use arbitrary scene units. The sources document techniques and tradeoffs. The routes, thresholds, colors and initial settings are teaching choices. The illustrated 3D fallback uses the same camera transforms without a depth buffer.',
    paint:(...args)=>window.guide.camera.paint(...args),
    setup:state=>window.guide.camera.tools(state)
  });
  const g=window.guide;
  const hz=60,duration=6,last=duration*hz,step=1/hz;
  const clamp=(a,b=0,c=1)=>Math.min(c,Math.max(b,a));
  const mix=(a,b,u)=>a+(b-a)*u;
  const ease=t=>clamp(t)**2*(3-2*clamp(t));
  const smooth=(t,a,b)=>ease((t-a)/(b-a));
  function ramp(t,keys){
    for(let i=1;i<keys.length;i++){
      const [a,x]=keys[i-1],[b,y]=keys[i];
      if(t<=b)return mix(x,y,clamp((t-a)/(b-a)));
    }
    return keys.at(-1)[1];
  }
  const toward=(a,b,maxStep)=>a+clamp(b-a,-maxStep,maxStep);
  const approach=(x,y,half,dt=step)=>half>0?mix(y,x,Math.pow(.5,dt/half)):y;
  const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  const deg=Math.PI/180;
  const round=(n,d=1)=>Number(n.toFixed(d));
  const point=(x,y,z=0)=>({x,y,z});
  const lerp=(a,b,u)=>point(mix(a.x,b.x,u),mix(a.y,b.y,u),mix(a.z,b.z,u));
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
  const records=new Map();
  function compute(item,values){
    const id=item.route;
    const key=id+':'+values.join(' ');
    if(records.has(key))return records.get(key);
    const frames=[],config=item.system(values.slice());
    const state={};
    for(let i=0;i<=last;i++){
      const t=i/hz;
      const frame=config.sample(t,i,state,frames.at(-1));
      const previous=frames.at(-1);
      const dx=previous?frame.p.x-previous.p.x:0;
      const dz=previous?frame.p.z-previous.p.z:0;
      const facing=Math.abs(dx)>1e-6?Math.sign(dx):(previous?.face||1);
      frames.push({t,face:facing,moving:Math.min(1,Math.hypot(dx,dz)*hz*.48),...frame});
    }
    const limits={};
    for(const axis of ['x','y','z']){
      const samples=frames.flatMap(f=>[f.p,f.eye,f.b,f.aim].filter(Boolean).map(p=>p[axis]));
      const lo=Math.min(...samples),hi=Math.max(...samples);
      limits[axis]=[lo,hi];
    }
    const traces=frames.flatMap(f=>f.trace);
    const floor=Math.min(...traces),ceil=Math.max(...traces);
    const run={...config,frames,limits,min:floor,max:Math.max(floor+.005,ceil)};
    records.set(key,run);
    if(records.size>8)records.delete(records.keys().next().value);
    return run;
  }
  function add({id,system,check,inactive,...study}){
    const rows=g.series(study);
    for(const item of rows){
      item.route=id;
      item.system=system;
      item.verify=check;
      item.off=inactive;
    }
  }
  g.camera={add,compute,hz,duration,last,step,clamp,mix,ease,smooth,ramp,toward,approach,wrap,deg,round,point,lerp,distance};
  const standardFormat=g.format;
  g.format=(f,x)=>{
    if(f[5]===' tenths of a unit')return (x/10).toFixed(1)+' u';
    if(f[5]===' tenths Hz')return (x/10).toFixed(1)+' Hz';
    if(f[5]===' hundredths of a second')return (x/100).toFixed(2)+' s';
    if(f[5]===' tenths speed')return (x/10).toFixed(1)+' u/s';
    if(f[5]===' hundredths of a degree per pixel')return (x/100).toFixed(2)+'°/px';
    if(f[5]===' hundredths of a radian per second')return (x/100).toFixed(2)+' rad/s';
    if(f[5]===' hundredths')return (x/100).toFixed(2)+' ∶ 1';
    if(f[5]===' hundredths of a unit')return (x/100).toFixed(2)+' u';
    if(f[5]===' hundredths cost')return (x/100).toFixed(2);
    if(f[5]===' hundredths lead')return (x/100).toFixed(2);
    return standardFormat(f,x);
  };
  g.inactive=(s,v)=>s.off?.(v)||{};
  g.openPausedAt=g.focusTime=(s,v)=>compute(s,v).focus;
  g.timeline=()=>({step,length:(last+1)*step,label:n=>(n/hz).toFixed(2)+' s · '+n+' f'});
})();
