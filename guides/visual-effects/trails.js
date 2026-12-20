// Animated strokes constructed from retained samples, with an explicit
// distinction between distances, sample indices and independent life clocks.
(() => {
  'use strict';
  const fx=window.guide.fx,{rand,noise,fract,clamp,mix,ease,smooth,ramp,tau,amber,mint,aqua,rose,ivory,purple}=fx;
  const {min,max,sin,cos,PI,floor,ceil,abs,round,exp,atan2,hypot,sqrt}=Math;
  const m=fx.models,draw=fx.scenes;
  const distance=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
  m.stroke=(t,h=113)=>[360+243*sin(t*PI/3),217+h*sin(t*tau/3+.6)];
  function points(start,end,at,steps){
    return Array.from({length:steps+1},(_,i)=>at(mix(start,end,i/steps)));
  }
  function lineError(p,a,b){
    const dx=b[0]-a[0],dy=b[1]-a[1];
    const u=clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1));
    return hypot(p[0]-a[0]-u*dx,p[1]-a[1]-u*dy);
  }
  // Iterative Ramer–Douglas–Peucker. A failed chord is split at the input
  // sample farthest from that chord. Endpoints are always retained.
  m.simplify=(raw,tolerance)=>{
    const last=raw.length-1,marks=new Set([0,last]),stack=[[0,last]];
    while(stack.length){
      const [a,b]=stack.pop();
      let error=tolerance,cut=-1;
      for(let j=a+1;j<b;j++){
        const d=lineError(raw[j],raw[a],raw[b]);if(d>error){error=d;cut=j}
      }
      if(cut>0){marks.add(cut);stack.push([a,cut],[cut,b])}
    }
    return raw.filter((_,i)=>marks.has(i));
  };
  m.trace=(mode,t,life,step)=>{
    const path=a=>m.stroke(a),raw=points(t-life,t,path,round(life*120));
    if(mode===0)return points(t-life,t,path,max(1,round(life*240/step)));
    if(mode===2)return m.simplify(raw,step/8);
    const kept=[raw[0]];
    for(let i=1;i<raw.length-1;i++)if(distance(kept.at(-1),raw[i])>=step)kept.push(raw[i]);
    kept.push(raw.at(-1));return kept;
  };
  function hollow(k,list,r,color){
    if(k.guides)for(const [x,y] of list)k.oval(x,y,r,r,'#0e2433',color,1.6);
  }
  function tube(k,list,width,col=mint,opacity=1){
    if(list.length<2)return;
    k.fade(opacity,()=>{
      k.line(list,col+'29',width*2.35);
      k.line(list,col+'9a',width*1.17);
      k.line(list,col,width*.7);
      k.line(list,ivory,max(.85,width*.21));
    });
  }
  fx.tube=tube;
  draw.trace=(k,[mode,duration,step],t)=>{
    const p=m.trace(mode,t,duration,step),raw=points(t-duration,t,u=>m.stroke(u),128);
    tube(k,p,9);
    k.dash(raw,'#fcaf6e',2.8);
    hollow(k,p,4,ivory);
    k.gem(...p.at(-1),11,amber);
    k.tagged('Original path',360,371,amber);
    let err=0;
    for(const a of raw)err=max(err,min(...p.slice(1).map((b,j)=>lineError(a,p[j],b))));
    return [p.length+' retained points','Max sampled gap  '+err.toFixed(1)+' px'];
  };

  draw.join=(k,[mode,width,angle],t)=>{
    const a=angle*PI/360,L=150;
    const tips=[[90,280],[221,280],[360-L*sin(a),300],[360,300-L*cos(a)],[360+L*sin(a),300],[499,280],[630,280]];
    k.c.save();k.c.lineJoin=['miter','round','bevel'][mode];k.c.miterLimit=4;k.c.lineCap='butt';
    k.line(tips,'#265771',width+5);
    k.line(tips,k.gradient(90,0,630,0,'#2baea1','#84faec','#39b1bb'),width);
    k.c.restore();
    k.dash(tips,'#13394fbd',2);
    hollow(k,tips,3.8,ivory);
    const i=floor(fract(t/3)*6),u=fract(t*2);
    k.spark(mix(tips[i][0],tips[i+1][0],u),mix(tips[i][1],tips[i+1][1],u),5,amber);
    k.tagged('Inside angle  '+angle+'°',360,367);
    const ratio=1/sin(a);
    return ['Stroke width  '+width+' px',mode===0?(ratio>4?'Bevel fallback':'Miter  '+ratio.toFixed(2)+'×'):['','Rounded join','Cut join'][mode]];
  };

  function strip(k,p,w,gradient,alpha=1){
    const left=[],right=[];
    for(let i=0;i<p.length;i++){
      const lo=p[max(0,i-1)],hi=p[min(i+1,p.length-1)];
      const l=max(.00001,distance(hi,lo)),nx=-(hi[1]-lo[1])/l,ny=(hi[0]-lo[0])/l;
      const half=w(i/(p.length-1),i)*.5;
      left.push([p[i][0]+half*nx,p[i][1]+half*ny]);
      right.push([p[i][0]-half*nx,p[i][1]-half*ny]);
    }
    right.reverse();
    k.fade(alpha,()=>k.line([...left,...right,left[0]],null,0,gradient));
  }
  fx.strip=strip;
  m.width=(mode,u,time)=>{
    if(mode===0)return 1;
    if(mode===1)return u;
    if(mode===2)return sin(u*PI);
    return clamp(distance(m.stroke(time+.005),m.stroke(time-.005))/3.42,.09,1);
  };
  draw.width=(k,[mode,w,history],t)=>{
    const a=t-history,p=points(a,t,u=>m.stroke(u),110);
    const width=u=>w*m.width(mode,u,a+u*history);
    strip(k,p,u=>width(u)*1.33,'#67cfd731');
    strip(k,p,width,k.gradient(132,350,582,129,'#1cc2ce','#8884f6','#62f8eb'));
    strip(k,p,u=>width(u)*.33,'#c7ffffcc');
    k.gem(...p.at(-1),11,amber);
    k.dash(p,'#203d66d8');
    if(k.guides){
      for(let i=0;i<p.length;i+=11)k.circle(...p[i],width(i/110)*.5,'#ffecbcaa',1.25);
      k.tagged('Tail',p[0][0],p[0][1]+32);
    }
    return ['Tail  '+round(width(0))+' px  ·  middle  '+round(width(.5))+' px','Head  '+round(width(1))+' px'];
  };

  m.lengths=p=>{
    const len=[0];
    for(let i=1;i<p.length;i++)len.push(len.at(-1)+distance(p[i],p[i-1]));
    return len;
  };
  m.tex=(mode,i,u,len)=>{
    const d=mix(len[i],len[i+1],u);
    return [d/len.at(-1),d/108,(i+u)/(len.length-1),i+u][mode];
  };
  draw.mapping=(k,[mode,height,n],t)=>{
    const p=Array.from({length:n+1},(_,i)=>{
      const u=(i/n)**1.92;
      return [85+550*u,224+height*sin(t*PI/3+u*tau)];
    });
    const length=m.lengths(p),total=length.at(-1);
    k.line(p,'#125976',28);k.line(p,'#3abfbe',20);
    const uv=x=>{
      const a=fract(x);
      return a<.07?ivory:a<.19?amber:a<.45?'#ff8b67':a<.7?'#7662c7':'#4a4893';
    };
    for(let i=0;i<n;i++){
      const steps=ceil(length[i+1]-length[i])+32;
      for(let j=0;j<steps;j++){
        const u=j/steps,v=(j+1)/steps;
        const lerp=a=>p[i].map((x,z)=>mix(x,p[i+1][z],a));
        k.line([lerp(u),lerp(v)],uv(m.tex(mode,i,u,length)),14);
      }
    }
    hollow(k,p,4.2,mint);
    k.tagged('Uneven vertex spacing',360,374);
    const copies=m.tex(mode,n-1,1,length);
    return [round(total)+' px  ·  '+n+' segments',copies.toFixed(2)+' texture repeats'];
  };

  // Each emitted object follows its own continuous trajectory. Connecting the
  // current objects and connecting past positions give different drawings.
  m.thread=(i,n,t,h)=>{
    const x=105+510*i/(n-1),y=220+h*sin(t*PI/1.5+i*.41+(i%2)*PI);
    return [x+17*sin(i+t*PI/1.5),y];
  };
  draw.connections=(k,[mode,n,h],t)=>{
    const p=Array.from({length:n},(_,i)=>m.thread(i,n,t,h));
    if(mode===0){
      for(let i=0;i<n;i++){
        const q=points(t-.72,t,u=>m.thread(i,n,u,h),28);
        strip(k,q,u=>13*u,i%2?purple:mint);
        k.dash(q,'#f3ecc6ca');
      }
    }else if(mode===1)tube(k,p,5,aqua);
    else for(const i of [0,1])tube(k,p.filter((_,j)=>j%2===i),7,i?purple:mint);
    for(let i=0;i<n;i++){
      k.spark(...p[i],5,i%2?purple:mint);
      if(k.guides&&i<4)k.tagged(String(i+1),p[i][0],p[i][1]-17);
    }
    return [[n+' separate trails','1 linked ribbon','2 interleaved ribbons'][mode],n+' moving points'];
  };

  m.releaseTrail=(mode,t,history,life)=>{
    const age=t%3;
    let first=max(0,age-history),last=min(age,life);
    const on=age<life;
    if(!on&&mode===0)return null;
    if(!on&&mode===2){first=max(0,life-history);last=life}
    if(first>=last)return null;
    return {first,last,alpha:mode===2?1-ease(life,life+history,age):1};
  };
  draw.tail=(k,[mode,history,life],t)=>{
    const age=t%3,project=a=>[111+468*a/life,290-145*sin(a*PI/life)];
    const section=m.releaseTrail(mode,t,history,life);
    k.dash(points(0,life,project,75));
    k.gem(111,290,11);k.gem(579,290,11,rose);
    if(section){
      const route=points(section.first,section.last,project,76);
      tube(k,route,16,amber,section.alpha);
    }
    if(age<life)k.star(...project(age),23,ivory,1,t*PI/2);
    k.tagged(age<life?'Source alive':'Source ended',360,352);
    return [section&&section.alpha>0?'Visible trail':'No trail','Source life  '+life.toFixed(1)+' s',[[0,life,mint],[3,life+3,mint]]];
  };

  m.bezier=(points,t)=>{
    const s=1-t,w=[s*s*s,3*s*s*t,3*s*t*t,t*t*t];
    return [0,1].map(j=>points.reduce((value,p,i)=>value+p[j]*w[i],0));
  };
  m.beam=(mode,width,height,t)=>{
    const p=[[360-width*.5,251],[240,251-height],[460,251-height*.72],[360+width*.5,213+32*sin(t*tau/3)]];
    let path=points(0,1,u=>m.bezier(p,u),48);
    if(mode===0)path=[p[0],p[3]];
    if(mode>=2)path=path.map(([x,y],i)=>{
      const f=sin(i*PI/48);
      return [x+f*(noise(i*2,t*6)-.5)*12,y+f*(noise(i*3+.4,t*5)-.5)*94];
    });
    return {path,p};
  };
  draw.beam=(k,[mode,width,height,core],t)=>{
    const {path,p}=m.beam(mode,width,height,t);
    if(mode!==0){
      k.dash(p);
      hollow(k,[p[1],p[2]],4,mint);
    }
    if(mode===3)for(const j of [9,20,34]){
      const root=path[j];
      const branch=points(0,1,u=>[root[0]+u*93,root[1]+u*(j===20?1:-1)*60+u*41*(noise(u*14+j,t*6)-.5)],16);
      tube(k,branch,core*.53,purple,.82);k.spark(...branch.at(-1),3,purple);
    }
    tube(k,path,core*1.6,purple,.52);
    tube(k,path,core,mint);
    for(const pt of [path[0],path.at(-1)]){
      k.glow(...pt,74,aqua);k.gem(...pt,17,amber,t*.5);
    }
    const length=m.lengths(path).at(-1);
    k.tagged('Endpoints fixed to beacons',360,365);
    return [round(length)+' px primary stroke',mode===3?'3 side branches':(path.length-1)+' segments'];
  };
})();
