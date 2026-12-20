// Coordinate helpers shared by the coverage tests, labels and software view.
// x and y are relative to the center of the image. Visible edges are −1, +1.
(() => {
  'use strict';
  const C=window.guide.camera;
  const {step:dt,clamp,mix,ease,smooth,approach,point,lerp,deg,round,distance,orbit,transform,pivot,yard,view,dstr,fmt,add3:add,wall,hit,sweep,bearing,pitchOf}=C;
  const {sin,cos,min,max,abs,atan2,PI,tan,atan,hypot}=Math;
  const R=C.rigs;
  function basis(f){
    const yaw=bearing(f.eye,f.aim),pitch=pitchOf(f.eye,f.aim);
    const x=sin(yaw),z=cos(yaw),u=sin(pitch),v=cos(pitch);
    const h=tan(f.fov*deg*.5);
    return p=>{
      const dx=p.x-f.eye.x,dy=p.y-f.eye.y,dz=p.z-f.eye.z;
      const forward=x*dx-z*dz;
      const depth=forward*v+dy*u;
      return {x:(z*dx+x*dz)/(h*depth*f.ratio),y:(dy*v-forward*u)/(h*depth),depth};
    };
  }
  C.basis=basis;
  C.visible=(f,p)=>{
    const q=basis(f)(p);
    return q.depth>.1&&abs(q.x)<=1&&abs(q.y)<=1&&!(f.walls||[]).some(w=>hit(f.eye,p,w)!=null);
  };
  const walk=t=>point(-5+10*t/6,0,-1.7);
  const passage=[['Approach',1.72],['Corner',2.4],['Behind',3],['Leave',4.04]];
  const probes=p=>[pivot(p),add(p,0,1.7,0),add(p,0,.2,0),add(p,-.37,1.1,0),add(p,.37,1.1,0)];
  C.probes=probes;
  R.coverage=([mode,width,high,arm])=>yard(t=>{
    const p=walk(t),a=pivot(p),eye=orbit(a,0,10*deg,arm*.1);
    const box=wall(0,.95,width*.1,high*.1,.48);
    const samples=probes(p).slice(0,[1,3,5][mode]);
    const exposed=samples.map(q=>hit(eye,q,box)==null);
    const n=exposed.filter(Boolean).length;
    const percent=100*n/samples.length;
    return view(p,eye,a,[100,percent],n+' of '+samples.length+' clear','Visibility   '+round(percent)+'%',
      {heading:PI/2,walls:[box],samples,exposed});
  },2.36,['Full %','Clear %'],passage);
  R.search=([mode,width,count,arc])=>yard(t=>{
    const p=walk(t),a=pivot(p),box=wall(0,.95,width*.1,2.95,.48);
    const choices=[];
    for(let i=0;i<=count;i++){
      const n=arc*i/count;
      for(const sign of i?[1,-1]:[1]){
        const yaw=sign*n*deg,eye=orbit(a,yaw,15*deg,6.1);
        const clear=probes(p).filter(q=>hit(eye,q,box)==null).length;
        choices.push({eye,yaw,clear});
      }
    }
    const selected=mode===0?choices[0]:mode===1?choices.find(q=>q.clear===5)||choices[0]:
      choices.reduce((best,q)=>q.clear>best.clear?q:best);
    return view(p,selected.eye,a,[choices[0].clear,selected.clear],
      selected.clear+' of 5 clear','Yaw   '+fmt(selected.yaw),
      {walls:[box],heading:PI/2,candidates:choices.map(q=>q.eye),requested:choices[0].eye});
  },3,['Center','Chosen'],passage);
  R.cost=([mode,width,turnCost,arm])=>yard((t,i,s)=>{
    const p=walk(t),a=pivot(p),box=wall(0,.95,width*.1,2.95,.48);
    const options=[0,24,-24,39,-39,65,-65].map(angle=>{
      const yaw=deg*angle;
      const eye=orbit(a,yaw,13*deg,arm*.1);
      const lost=probes(p).filter(q=>hit(eye,q,box)!=null).length;
      const deviation=abs(angle)/65;
      const movement=abs(angle-(s.last??0))/65;
      const price=mode===2?deviation*.45+movement:deviation;
      const cost=mode===0?(lost?10:0)+deviation:lost+turnCost*.01*price;
      return {angle,eye,lost,cost};
    });
    const best=options.reduce((a,b)=>a.cost<=b.cost?a:b);
    s.last=best.angle;
    return view(p,best.eye,a,[options[0].cost,best.cost],5-best.lost+' of 5 clear','Chosen cost   '+round(best.cost,2),
      {heading:PI/2,walls:[box],requested:options[0].eye,candidates:options.map(q=>q.eye)});
  },3.53,['Center cost','Min cost'],passage);
  R.meter=([mode,fov,spread,arm])=>yard((t,i,s)=>{
    const p=point(0,0,0),a=pivot(p);
    const eye=orbit(a,0,12*deg,arm*.1);
    const b=point(spread*.1*sin(t*1.7),1.25,1.4*cos(t*1.1));
    const b2=point(-spread*.1*cos(t),1.55,1.3*sin(t*1.8));
    const target=mode===0?a:mode===1?lerp(a,b,.5):lerp(a,lerp(b,b2,.5),.66);
    const f=view(p,eye,target,[0,0],'','',{fov,b,b2,heading:PI});
    const visible=[b,b2].map(q=>C.visible(f,q));
    s.count=(s.count??0)+visible.filter(Boolean).length;
    s.both=(s.both??0)+Number(visible.every(Boolean));
    f.trace=[2,visible.filter(Boolean).length];
    f.cue=round(s.both*100/(i+1))+'% with both so far';
    f.metric=f.trace[1]+' drones in frame';
    return f;
  },1.28,['Possible','In frame'],[['Separate',.62],['Count',1.28],['Switch sides',3.4],['Totals',6]]);

  const crossing=t=>point(-3.5+7*t/6,0,.75*sin(t*3));
  const angles=[['Enter',1.55],['Mix',2.55],['Center',3],['Exit',4.54]];
  R.transition=([mode,angle,seconds,range])=>yard(t=>{
    const p=crossing(t),a=pivot(p),d=range*.1;
    const half=seconds/2000;
    const u=smooth(t,3-half,3+half);
    const left=orbit(a,-angle*deg,18*deg,d),right=orbit(a,angle*deg,18*deg,d);
    const eye=mode===0?lerp(left,right,u):mode===1?orbit(a,(2*u-1)*angle*deg,18*deg,d):
      orbit(a,(2*u-1)*angle*deg,(18+42*sin(PI*u))*deg,d);
    return view(p,eye,a,[d,distance(a,eye)],'Blend   '+round(100*u)+'%','Actual arm   '+dstr(distance(a,eye)),
      {heading:PI/2,candidates:[left,right]});
  },3,['Nominal arm','Actual arm'],angles);

  R.volume=([mode,length,seconds,pace,angle])=>{
    const d=length*.1,scale=pace*.1;
    const enter=3-d*.5/scale;
    return yard((t,i,s)=>{
      const p=point((t-3)*scale,0,.4),a=pivot(p);
      const spatial=clamp((p.x+d*.5)/d);
      const u=mode===0?Number(p.x>0):mode===1?spatial:clamp((t-enter)*1000/seconds);
      const eye=orbit(a,mix(-.8,.85,u),mix(.24,angle*deg,u),mix(6.7,4.7,u));
      return view(p,eye,a,[100*spatial,u*100],p.x<0?'West path':'East path',
        'East view   '+round(u*100)+'%',{heading:PI/2,volume:[-d/2,d/2]});
    },2.74,['Zone %','Blend %'],[['Enter',enter],['Midpoint',3],['Exit',3+d*.5/scale]]);
  };

  R.selectionTime=([mode,wait,gap,arc,wobble])=>yard((t,i,s)=>{
    const q=.72*(t-3)+wobble*.01*sin(t*8);
    const p=point(q,0,-.8*t+2.4),a=pivot(p);
    const want=q>0?1:-1;
    s.side??=-1;
    if(want!==s.want){s.want=want;s.since=t}
    if(mode===0||mode===1&&t-s.since>=wait*.001-1e-8||mode===2&&q*s.side<-gap*.01)s.side=want;
    const l=orbit(a,-arc*deg,14*deg,5.75),r=orbit(a,arc*deg,14*deg,5.75);
    return view(p,s.side===1?r:l,a,[want,s.side],s.side===1?'East rig':'West rig',
      'Lead   '+round(q,2),{heading:0,candidates:[l,r]});
  },2.58,['Winner','Shown'],[['Approach',2.34],['Wobble',2.58],['Recover',3.66],['Settle',4.4]]);

  R.routing=([mode,priority,begin,arc])=>yard(t=>{
    const p=crossing(t),a=pivot(p),event=begin*.001;
    const active=t>=1.2&&t<4.2,spectate=t>=event&&t<event+1;
    const local=active&&priority>10?1:0;
    const selected=mode===0?(spectate?2:local):mode===1?local:Number(active);
    const eyes=[orbit(a,0,16*deg,6.6),orbit(a,arc*deg,10*deg,4.2),orbit(a,-.52,51*deg,8)];
    return view(p,eyes[selected],a,[active?priority:0,selected===2?30:selected?priority:10],
      ['Play rig','Inspect rig','Spectator rig'][selected],spectate?'Spectator active':active?'Inspect active':'Normal play',
      {heading:PI/2,candidates:eyes,signal:spectate});
  },begin*.001+.45,['Inspect','Shown'],[['Play',.68],['Inspect',1.33],['Overlap',begin*.001+.45],['Return',4.4]]);
  R.outgoing=([mode,length,speed,angle])=>{
    const duration=length*.001;
    return yard(t=>{
      const from=1.6;
      const at=t=>point((t-3)*speed*.1,0,1.3*sin(1.7*t));
      const p=at(t),a=pivot(p),old=pivot(mode===0?p:at(min(t,from)));
      const start=orbit(old,-angle*deg,12*deg,6.6);
      const end=orbit(a,angle*deg,23*deg,5.3);
      const u=smooth(t,from,from+duration);
      const eye=lerp(start,end,u);
      const aim=mode===1?lerp(old,a,u):a;
      return view(p,eye,aim,[p.x,aim.x],'Blend   '+round(u*100)+'%','Aim gap   '+dstr(distance(a,aim)),{heading:PI/2,candidates:[start,end]});
    },1.6+duration*.45,['Courier X','Aim X'],[['Begin',1.6],['Inside',1.6+duration*.45],['End',1.6+duration]]);
  };
  R.interrupt=([mode,duration,percent,angle])=>{
    const begin=.8,d=duration*.001,cut=begin+d*percent*.01;
    return yard(t=>{
      const p=point(0,0,0),a=pivot(p);
      const A=orbit(a,-angle*deg,14*deg,6),B=orbit(a,angle*deg,14*deg,6),D=orbit(a,0,52*deg,6.4);
      const pair=u=>lerp(A,B,smooth(u,begin,begin+d));
      const old=mode===0?B:mode===1?pair(cut):pair(t);
      const eye=t<cut?pair(t):lerp(old,D,smooth(t,cut,cut+d));
      return view(p,eye,a,[pair(t).x,eye.x],t<cut?'West to east':t<cut+d?'Redirecting':'Overhead','Eye X   '+dstr(eye.x),
        {candidates:[A,B,D]});
    },cut+d*.21,['Old move X','Actual X'],[['First',begin],['Reroute',cut],['Inside',cut+d*.21],['End',cut+d]]);
  };

  R.combine=([mode,arc,weight,radius])=>yard(t=>{
    const p=C.run(t),a=pivot(p);
    const drift=smooth(t,.6,2.38)*(1-smooth(t,3.8,5.6));
    const u=drift*weight/100;
    const left=orbit(a,-arc*deg,12*deg,radius*.1);
    const right=orbit(a,arc*deg,30*deg,radius*.073);
    const eye=mode===0?(u>=.5?right:left):
      mode===1?lerp(left,right,u):orbit(a,(2*u-1)*arc*deg,(12+18*u)*deg,radius*(.1-.027*u));
    return view(p,eye,a,[u*100,(bearing(eye,a)/deg+arc)*50/arc],
      'Influence   '+round(u*100)+'%','View yaw   '+fmt(bearing(eye,a)),
      {heading:C.bodyYaw(t),candidates:[left,right]});
  },2.28,['Weight %','Yaw %'],[['Start',.6],['Mix',1.8],['Hold',3.1],['Release',4.86]]);
})();
