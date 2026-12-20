// A shot plan is independent of the renderer. Times here are 24 fps output
// frames. Source footage has handles before and after the six-second exchange.
(() => {
  'use strict';
  const g=window.guide;
  const {sin,cos,PI,atan,tan,hypot,min,max,round}=Math;
  const rad=PI/180,clamp=x=>max(0,min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
  const mix=(a,b,t)=>a+(b-a)*t;
  function action(frame,duration=52){
    const t=frame/24,u=clamp((frame-72)/duration+.5),push=.28;
    // Accelerate while Mira pushes, coast between hands and decelerate as
    // Teo catches the parcel. The first derivative is continuous at both joins.
    const ramp=q=>q*q/(2*push*(1-push));
    const at=q=>mix(-.67,.67,q<push?ramp(q):q>1-push?1-ramp(1-q):(q-.5*push)/(1-push));
    function hand(i){
      const sign=i?-1:1,phase=i?1-u:u;
      const approach=ease(((i?72-frame:frame-72)+duration*.5+23)/20);
      const reach=approach*(1-ease((phase-push)/.24));
      // Lift over the counter before extending, and slide alongside the parcel
      // only while in contact. The return arc clears the top of the desk.
      const palm=at(min(phase,push))-.285;
      return [sign*mix(-1.16,palm,reach*reach),
        mix(.747+.014*sin(3*t+i),1.125,reach)+.21*sin(PI*reach),mix(.309,.39,reach)];
    }
    return {t,u,x:at(u),hands:[hand(0),hand(1)],nod:[
      ease((frame-19)/22)*(1-ease((frame-94)/22)),
      ease((frame-44)/30)*(1-ease((frame-105)/26))]};
  }
  function camera(eye,target,height,label,x=0,y=0){
    const distance=hypot(...eye.map((v,i)=>v-target[i]));
    return {eye,target,distance,fov:2*atan(height/(2*distance))/rad,label,x,y,roll:0,hide:-1};
  }
  const master=(scale=100)=>camera([0,1.66,5.75],[0,1.08,.1],2.42*100/scale,'Pier');
  const face=i=>[i?.995:-.995,1.655,.076];
  function single(i,angle=43,side=1,scale=100){
    const d=i?-1:1,center=face(i);
    const shot=camera([center[0]+d*3.1*sin(angle*rad),1.71,center[2]+side*3.1*cos(angle*rad)],
      center,1.14*100/scale,i?'Teo':'Mira',-side*d*.12,.015);
    return shot;
  }
  const insert=(motion,scale=100,reverse=0)=>camera(reverse?[1.02,1.63,.18]:[-.12,1.87,1.53],
    [motion.x,1.04,.34],.91*100/scale,'Parcel');
  const clock=scale=>camera([2.11,1.78,1.05],[3.64,2.59,-1.62],1.29*100/scale,'Clock');
  const clips=(start,end,source,name,tone)=>({start,end,source,name,tone});
  function trim(mode,offset,length){
    const base=72-length/2;
    const start=base+(mode===2?0:offset),end=base+length+(mode===0||mode===3?offset:0);
    const last=144+(mode===0?offset:0);
    return [clips(0,start,0,'A',0),clips(start,end,base+(mode===1||mode===2?offset:0),'B',2),
      clips(end,last,base+length+(mode===3?offset:0),'C',1)];
  }
  // Each additional study supplies its own shot plan. Keeping the time mapping
  // here makes keyboard stepping, two-up comparisons and saved frames agree.
  const reels=Object.create(null);
  function addReel({draw,frames,focus,verify,inactive,...study}){
    const topics=g.series(study),id=topics[0].id;
    for(const t of topics){
      t.filmGroup=id;
      t.verify=typeof verify==='function'?verify(t):verify;
    }
    reels[id]={draw,frames,focus,inactive};
  }
  function length(item,v){
    return reels[item.filmGroup]?.frames?.(v)??(item.filmGroup==='ripple-edit'&&v[0]===0?144+v[1]:144);
  }
  function plan(item,v,t){
    const [mode,a,b,c]=v,group=item.filmGroup,n=length(item,v);
    const f=max(0,min(n-1,round(t*24)));
    let source=f,motion=action(f),shot=master(),second,detail='',trace='',band=[],upper=[],span,blend=0,transition='',guides=false,axis=false,gaze=false,ratio=2.2,audio=-1,labels=false;
    if(reels[group])return {
      filmGroup:group,f,n,shot,motion,source,detail,trace,band,upper,span,blend,transition,second,guides,axis,gaze,ratio,audio,labels,
      ...reels[group].draw(v,f,n,motion)
    };
    const swap=(cut,left,right)=>{
      band=[clips(0,cut,0,left.label,0),clips(cut,n,cut,right.label,1)];
      return f<cut?left:right;
    };
    const progress=()=>{
      const u=clamp(f/(24*b));
      return c===0?u:c===1?ease(u):u*u;
    };
    switch(group){
      case 'extreme-wide':{
        const target=[[0,1.14,0],[-1.02,1.03,0],[-1.02,1.39,0],[-.985,1.693,.08],[-.881,1.638,.13]][mode];
        shot=camera([.22,1.7,6.45],target,[6.8,2.41,1.5,.88,.316][mode]*100/a,'Mira',b/100);
        guides=c;detail=['Place and people','Head to shoes','Waist up','Face','Eyes'][mode];
        break;
      }
      case 'eye-level':{
        const angle=[7,-11,32,89.94][mode]*rad,R=4.65;
        shot=camera([R*sin(a*rad)*cos(angle),1.08+R*sin(angle),.1+R*cos(a*rad)*cos(angle)],[0,1.08,.1],2.6*100/b,'Pair');
        guides=c;detail='Camera height   '+shot.eye[1].toFixed(2)+' m';
        break;
      }
      case 'academy-frame':
        ratio=[1.37,16/9,2.39][mode];shot=master(a);shot.x=b/100;guides=c;detail='Width ÷ height   '+ratio.toFixed(2);
        break;
      case 'center-framing':
        shot=single(0,22,1,80);
        shot.x=[0,-1/6,-.26,0][mode]+a/100;
        shot.y=[0,-1/6,-.03,-.155][mode]+b/100;
        guides=c;detail='Face center   '+round(100*(.5+shot.x))+'% across';
        break;
      case 'camera-pan':{
        const angle=(progress()-.5)*a*rad,eye=[0,1.38,4.35];
        shot=camera(eye,[0,1.38,0],1.95,'Pier');
        if(!mode)shot.target=[4.35*sin(angle),1.38,4.35-4.35*cos(angle)];
        else if(mode===1)shot.target=[0,1.38+4.35*sin(angle),4.35-4.35*cos(angle)];
        else shot.roll=angle;
        detail='Turn   '+(angle/rad).toFixed(1)+'°';
        break;
      }
      case 'truck':{
        const u=progress(),amount=a/100,d=(u-.5)*amount;
        if(!mode)shot=camera([d*4.4,1.85,5.7],[d*4.4,1.2,0],2.9,'Pier');
        else if(mode===1)shot=camera([.65,1.85+1.6*d,5.7],[.65,1.12+1.6*d,0],2.93,'Pier');
        else if(mode===2)shot=camera([5.7*sin(d*1.94),1.88,5.7*cos(d*1.94)],[0,1.12,0],2.57,'Pair');
        else{
          const h=amount*u;
          shot=camera([.42+1.6*h,1.78+3.46*h,4.36+3.52*h],[0,1.09,0],2.22+2.42*h,'Pier');
        }
        detail='Along move   '+round(u*100)+'%';
        break;
      }
      case 'zoom-in':{
        const u=progress(),fraction=1-.5*u*a/100;
        const d=mode===0?1:fraction,h=mode===2?1:fraction,target=face(0);
        shot=camera([target[0]+.94*d,target[1]+.23*d,target[2]+5.7*d],target,1.95*h,'Mira',-.1);
        detail='Distance   '+shot.distance.toFixed(2)+' m';
        break;
      }
      case 'two-shot':{
        const i=a,d=i?-1:1;
        if(!mode){shot=master(b);shot.x=.051*d;shot.eye[0]=-.52*d}
        else if(mode===1)shot=single(i,38,1,b);
        else if(mode===2)shot=camera([1.98*d,1.84,.64],face(i),1.19*100/b,i?'Teo':'Mira',-.11*d,.026);
        else{
          shot=camera(face(1-i),face(i),1.18*100/b,i?'Teo':'Mira');
          shot.hide=1-i;
        }
        guides=c;detail='Featured   '+(i?'Teo':'Mira');
        break;
      }
      case 'insert-shot':{
        const other=[insert(motion,c),clock(c),single(1,43,1,1.12*c)][mode];
        shot=f<a||f>=a+b?master(c):other;
        band=[clips(0,a,0,'Master',0),clips(a,a+b,a,other.label,2),clips(a+b,n,a+b,'Master',0)];
        detail='Middle shot   '+a+'–'+(a+b-1);
        break;
      }
      case 'shot-reverse':{
        axis=c;
        if(mode<2)shot=swap(a,single(0,b),single(1,b,mode?-1:1));
        else{
          const u=ease((f-a+30)/60),yaw=b*rad+(PI-2*b*rad)*u;
          shot=camera([4.3*sin(yaw),1.89,4.3*cos(yaw)],[0,1.12,0],2.65,'Arc');
          span=[a-30,a+30];
        }
        detail=shot.eye[2]>0?'Camera on near side':'Camera on far side';
        break;
      }
      case 'eyeline-match':{
        gaze=c;
        const target=[motion.x,1.08,.34];
        const from=mode===0?0:1;
        const next=mode===2?clock(b):camera(face(from),target,.88*100/b,'Parcel');
        if(mode!==2)next.hide=from;
        shot=swap(a,single(0,31,1,b),next);
        detail=f<a?'Looking down':mode===2?'Up to the clock':from?'From Teo’s side':'From Mira’s side';
        break;
      }
      case 'small-angle':{
        const delta=[5,38,0][mode],add=mode===2?18:0;
        function side(yaw){return camera([4.6*sin(yaw*rad),1.55,4.6*cos(yaw*rad)],[0,1.25,0],1.89*100/c,'Pair')}
        shot=swap(a,side(b),side(b+delta));
        band[1].source+=add;
        if(f>=a)source+=add;
        motion=action(source);detail='Angle change   '+delta+'°   /   Skip   '+add+' f';
        break;
      }
      case 'match-action':{
        const skip=[0,16,-16][mode];
        source+=f>=a?skip:0;motion=action(source,b);
        shot=swap(a,master(),camera([1.37,2.1,2.1],[0,1.05,.34],1.22,'Slide'));
        band[1].source+=skip;
        trace=c?'Source frame '+source:'';
        detail=skip?Math.abs(skip)+(skip>0?' frames skipped':' frames repeated'):'Continuous action';
        break;
      }
      case 'dissolve':{
        const u=clamp(.5+(f-a)/b);
        shot=swap(a,single(0,39,1,c),single(1,39,1,c));
        if(u>0&&u<1){
          shot=single(0,39,1,c);second=single(1,39,1,c);blend=u;
        }
        span=[a-b/2,a+b/2];
        transition=['dissolve','black','wipe'][mode];
        detail='Transition   '+round(u*100)+'%';
        break;
      }
      case 'straight-cut':{
        const change=a+[0,-b,b][mode];
        shot=swap(a,single(0,36,1,c),single(1,36,1,c));
        upper=band;
        band=[clips(0,change,0,'Low',0),clips(change,n,change,'High',1)];
        audio=Number(f>=change);
        detail='Picture   '+shot.label+'   /   Sound   '+(audio?'High':'Low');
        break;
      }
      case 'slow-motion':{
        const start=a-b/2,end=a+b/2,speed=[.5,2,0,-1][mode];
        source=max(0,min(143,start+min(b,max(0,f-start))*speed+min(f-start,0)+max(0,f-end)));
        motion=action(source);shot=master(c);span=[start,end];
        trace='Source frame '+source;
        detail='Inside window   '+speed+'×';
        break;
      }
      case 'ripple-edit':{
        upper=trim(2,0,b);band=trim(mode,a,b);labels=!!c;
        const segment=band.find(clip=>clip.start<=f&&clip.end>f);
        source=segment.source+f-segment.start;motion=action(source);
        shot=[single(0,42),single(1,42),insert(motion)][segment.tone];
        trace=segment.name+' • Source '+source;
        detail='Edited length   '+n+' frames';
        break;
      }
    }
    return {filmGroup:group,f,n,shot,motion,source,detail,trace,band,upper,span,blend,transition,second,guides,axis,gaze,ratio,audio,labels};
  }
  g.timeline=(item,v)=>({length:length(item,v)/24,step:1/24,label:i=>'Frame '+i+' · '+(i/24).toFixed(2)+' s'});
  g.focusTime=(item,v)=>{
    const [,a,b]=v;
    const reel=reels[item.filmGroup];
    if(reel?.focus)return reel.focus(v)/24;
    switch(item.filmGroup){
      case 'insert-shot':return (a+b/2)/24;
      case 'straight-cut':return (a+[0,-b/2,b/2][v[0]])/24;
      case 'shot-reverse':case 'small-angle':case 'eyeline-match':case 'match-action':return (a+2)/24;
      case 'dissolve':return a/24;
      case 'slow-motion':return (a+b/3)/24;
      default:return 3.2;
    }
  };
  // A paused opening frame should show the edit, even with reduced motion.
  // Restored sessions keep their saved frame and Reset still starts at zero.
  g.openPausedAt=g.focusTime;
  g.inactive=(item,v)=>item.filmGroup==='straight-cut'&&v[0]===0?{2:'The sound changes on the picture cut in this version.'}:
    reels[item.filmGroup]?.inactive?.(v)||{};
  // Jump buttons use the same boundaries as the colored strips. They pause
  // on the first frame of the incoming shot, even when the edit is adjusted.
  function jumps(s){
    const pairs=[];
    const mark=(name,f)=>pairs.push([name,min(s.n-1,max(0,round(f)))]);
    if(s.marks){
      for(const [name,n] of s.marks)mark(name,n);
    }else if(s.audio>=0){
      const sound=s.band[1].start,picture=s.upper[1].start;
      if(sound===picture)mark('Cut',picture);
      else {mark('Sound',sound);mark('Picture',picture)}
    }else if(s.span){
      mark('Start',s.span[0]);
      if(s.transition)mark('Midpoint',(s.span[0]+s.span[1])/2);
      mark('End',s.span[1]);
    }else if(s.band.length>3){
      s.band.slice(1).forEach((clip,i)=>mark('Cut '+(i+1),clip.start));
    }else if(s.band.length===3){
      mark(s.upper.length?'A to B':'Cut in',s.band[1].start);
      mark(s.upper.length?'B to C':'Cut back',s.band[2].start);
    }else if(s.band.length===2){
      mark('Before cut',s.band[1].start-1);
      mark('Cut',s.band[1].start);
    }
    return pairs.sort((a,b)=>a[1]-b[1]);
  }
  g.film={plan,action,trim,jumps,addReel,
    set:{camera,master,face,single,insert,clock,clips,mix,ease,clamp,rad}};
})();
