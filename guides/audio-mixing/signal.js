// Compact offline signal engine. Samples remain floating point throughout,
// even above 0 dBFS, unless a lesson explicitly models a clipping boundary.
(() => {
  'use strict';
  const g=window.guide;
  const R=48000, D=3.2, N=R*D, pi=Math.PI, tau=2*pi;
  const db=v=>20*Math.log10(Math.max(1e-8,Math.abs(v)));
  const gain=d=>10**(d/20);
  const dec=(x,n=1)=>x.toFixed(n).replace(/^-0(?=\.0+$|$)/,'0').replace('-','−');
  const level=x=>Math.abs(x)<1e-8?'−∞':dec(db(x));
  const fs=x=>level(x)+' dBFS';
  const pct=x=>Math.round(x*100)+'%';
  const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n));
  const samples=ms=>Math.round(ms*R/1000);
  const empty=(n=N)=>new Float32Array(n);
  function generate(fn,n=N){
    const y=empty(n);
    for(let i=0;i<n;++i)y[i]=fn(i,i/R);
    return y;
  }
  function combine(x,y,a=1,b=1){
    const z=empty(x.length);
    for(let i=0;i<x.length;i++)z[i]=a*x[i]+b*y[i];
    return z;
  }
  function scale(x,gain){
    const y=empty(x.length);
    for(let i=0;i<x.length;i++)y[i]=x[i]*gain;
    return y;
  }
  function delay(x,n,volume=1){
    const y=empty(x.length);
    for(let i=Math.max(0,n);i<Math.min(x.length,x.length+n);i++)y[i]=x[i-n]*volume;
    return y;
  }
  function read(x,index){
    if(index<0||index>=x.length)return 0;
    const a=Math.floor(index),b=index-a;
    return x[a]*(1-b)+(x[a+1]||0)*b;
  }
  function stereo(x){return Array.isArray(x)?x:[x,x]}
  const amplify=(x,v)=>Array.isArray(x)?x.map(k=>scale(k,v)):scale(x,v);
  // RMS is the square root of the mean of both channel powers. A duplicated
  // mono signal keeps the same RMS here. LUFS sums weighted channel powers.
  function stats(signal){
    const [l,r]=stereo(signal);
    let peak=0,l2=0,r2=0,prod=0,clips=0,at=0;
    for(let i=0;i<l.length;++i){
      const a=l[i],b=r[i],high=Math.max(Math.abs(a),Math.abs(b));
      if(high>peak){peak=high;at=i}
      if(high>1)clips++;
      l2+=a*a;r2+=b*b;prod+=a*b;
    }
    const n=l.length*2;
    return {peak,at,clips,rms:Math.sqrt((l2+r2)/n),left:Math.sqrt(l2/l.length),right:Math.sqrt(r2/l.length),
      mid:Math.sqrt(Math.max(0,(l2+r2+2*prod)/(2*n))),side:Math.sqrt(Math.max(0,(l2+r2-2*prod)/(2*n))),
      corr:l2*r2>1e-22?clamp(prod/Math.sqrt(l2*r2),-1,1):null};
  }
  function random(seed=801){
    let state=seed>>>0;
    return ()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296};
  }
  let original;
  function stems(){
    if(original)return original;
    const rng=random(),bass=empty(),key=empty(),hat=empty(),kick=empty(),bell=empty(),room=empty(),air=empty();
    const melody=[330,440,494,660,554,494,440,370,330,247,294,370,440,330,294,247];
    const lows=[82.41,110,123.47,73.42,82.41,98,73.42,61.74];
    let last=0,hiss=0;
    for(let i=0;i<N;i++){
      const n=Math.floor(i/(R*.2)),beat=n>>1;
      const t=i/R, u=(i%(R*.2))/R,v=(i%(R*.4))/R;
      const a=lows[beat]*v*tau,b=melody[n]*u*tau;
      const tbar=clamp((D-t)*200);
      const noise=rng()*2-1;
      hiss=hiss*.88+noise*.12;
      const edge=noise-last;last=noise;
      const k=beat%4===0?1:beat%2?.54:.8;
      kick[i]=k*clamp(v*800)*Math.exp(-20*v)*(.74*Math.sin(tau*(54*v+2*(1-Math.exp(-56*v))))+.18*edge*Math.exp(-210*v));
      bass[i]=.22*clamp(v*150)*clamp((.4-v)*50)*(.97*Math.sin(a)+.21*Math.sin(a*2)+.09*Math.sin(a*3));
      key[i]=(.11+.055*Math.cos(n*1.63))*clamp(300*u)*clamp((.2-u)*130)*Math.exp(-6.8*u)*
        (Math.sin(b)+.41*Math.sin(2*b)+.22*Math.sin(4*b)+.13*Math.sin(6*b)+.10*Math.sin(13*b));
      bell[i]=(n%4===1?.26:n%4===3?.085:.025)*clamp(u*1000)*clamp((.2-u)*150)*Math.exp(-16*u)*
        (Math.sin(2*b)+.71*Math.sin(4.01*b)+.48*Math.sin(7.23*b)+.31*Math.sin(12.81*b));
      hat[i]=clamp(u*1600)*(n%2?.123:.024)*Math.exp(-37*u)*edge;
      room[i]=tbar*.011*(hiss+.19*noise)*(.83+.31*Math.sin(t*37));
      air[i]=.095*clamp(u*160)*clamp((.2-u)*40)*Math.exp(-8*u)*(n%4===3?1:.04)*edge;
    }
    const pad=combine(bass,key,1,1.35),kit=combine(kick,hat);
    const music=combine(pad,bell,.8,.82);
    const mix=combine(kit,music,.87,.82);
    const left=combine(mix,bell,.79,.51),right=combine(mix,delay(key,samples(11)),.79,.72);
    const pluck=generate((i,t)=>t<1.6?(key[i]+bell[i]+.7*hat[i])*clamp((1.6-t)*50):0);
    original={bass,key,hat,kick,bell,room,air,pad,kit,music,mix,left,right,pluck};
    return original;
  }
  // Coefficients [b0,b1,b2,a1,a2] divide the W3C cookbook by a0.
  // Shelves use S=1. The band-pass version peaks at unity.
  function biquad(type,hz,Q=Math.SQRT1_2,dB=0){
    const w=tau*hz/R,c=Math.cos(w),s=Math.sin(w),alpha=s/(2*Q);
    const A=10**(dB/40),u=A+1,v=A-1,h=Math.sqrt(2*A)*s;
    let a=1+alpha,b=-2*c,d=1-alpha,p,q,r;
    switch(type){
      case 'low':p=r=(1-c)/2;q=1-c;break;
      case 'high':p=r=(1+c)/2;q=-1-c;break;
      case 'band':p=alpha;q=0;r=-alpha;break;
      case 'notch':p=r=1;q=b;break;
      case 'all':p=d;q=b;r=a;break;
      case 'bell':p=1+alpha*A;q=b;r=1-alpha*A;a=1+alpha/A;d=1-alpha/A;break;
      case 'shelfLow':
        p=A*(u-v*c+h);q=2*A*(v-u*c);r=A*(u-v*c-h);
        a=u+v*c+h;b=-2*(v+u*c);d=u+v*c-h;break;
      case 'shelfHigh':
        p=A*(u+v*c+h);q=-2*A*(v+u*c);r=A*(u+v*c-h);
        a=u-v*c+h;b=2*(v-u*c);d=u-v*c-h;break;
      default:throw Error('Unknown filter '+type);
    }
    return [p/a,q/a,r/a,b/a,d/a];
  }
  function filter(x,coeff){
    const [p,q,r,b,d]=coeff,y=empty(x.length);
    let z1=0,z2=0;
    for(let i=0;i<x.length;++i){
      const sample=p*x[i]+z1;
      z1=q*x[i]-b*sample+z2;z2=r*x[i]-d*sample;
      y[i]=sample;
    }
    return y;
  }
  function response(coeff,hz){
    const [p,q,r,b,d]=coeff,w=tau*hz/R,c=Math.cos(w),s=Math.sin(w),cc=Math.cos(2*w),ss=Math.sin(2*w);
    const ar=p+q*c+r*cc,ai=-q*s-r*ss,br=1+b*c+d*cc,bi=-b*s-d*ss,den=br*br+bi*bi;
    return [(ar*br+ai*bi)/den,(ai*br-ar*bi)/den];
  }
  function sum([a,b],[c,d]){return [a+c,b+d]}
  function mul([a,b],[c,d]){return [a*c-b*d,a*d+b*c]}
  function magnitude(z){return Math.hypot(...z)}
  function phasor(gain,samples,hz){
    const a=samples*tau*hz/R;
    return [gain*Math.cos(a),-gain*Math.sin(a)];
  }
  function sweep(fn,min=25,max=20000,count=420){
    return Array.from({length:count+1},(_,i)=>{
      const x=min*(max/min)**(i/count);return [x,fn(x)];
    });
  }
  const ramp=(a,b,n,fn)=>Array.from({length:n+1},(_,i)=>{
    const x=a+(b-a)*i/n;return [x,fn(x)];
  });
  const series=(label,points,color='teal',dash=false)=>({label,points,color,dash});
  // Envelopes use peak magnitudes per column. RMS charts square samples first.
  function trace(x,mode='sample',block=384){
    const points=[];
    for(let i=0;i<x.length;i+=block){
      const end=Math.min(i+block,x.length);
      let value=x[i];
      if(mode==='rms'){
        value=0;
        for(let j=i;j<end;j++)value+=x[j]*x[j];
        value=Math.sqrt(value/(end-i));
      }else if(mode==='peak'||mode==='db'){
        value=0;
        for(let j=i;j<end;j++)value=Math.max(value,Math.abs(x[j]));
      }else if(mode==='min'){
        for(let j=i+1;j<end;j++)value=Math.min(value,x[j]);
      }
      points.push([i/R,mode==='db'?db(value):value]);
    }
    return points;
  }
  const timePlot=(title,lines,ylim,yTicks,seconds=D)=>({
    title,lines,ylim,yTicks,xlim:[0,seconds],xTicks:[0,seconds/4,seconds/2,seconds*3/4,[seconds,seconds+' s']],time:true
  });
  const freqPlot=(title,lines,ylim=[-36,12],yTicks=[-36,-24,-12,0,12])=>({
    title,lines,ylim,yTicks,xlim:[25,20000],xTicks:[25,100,500,[2000,'2k'],[8000,'8k'],[20000,'20k Hz']],log:true
  });
  const bars=(title,items,lo=-60,hi=6)=>({kind:'bars',title,items,lo,hi});
  // A small LRU keeps the current picture, its comparison and the source.
  // The key includes every parameter, so a saved preset cannot serve stale audio.
  const recent=new Map();
  function calculate(item,values){
    const id=item.mixKind+'|'+values.join(',');
    if(recent.has(id)){
      const cached=recent.get(id);recent.delete(id);recent.set(id,cached);return cached;
    }
    const result=item.model(values,stems());
    result.source=stereo(result.source);
    result.result=stereo(result.result);
    result.a=stats(result.source);result.b=stats(result.result);
    result.seconds=result.result[0].length/R;
    if(!Number.isFinite(result.b.rms)||result.source[0].length!==result.result[0].length)throw Error('Invalid audio for '+item.id);
    recent.set(id,result);
    if(recent.size>5)recent.delete(recent.keys().next().value);
    return result;
  }
  g.signal={R,D,N,pi,tau,db,gain,dec,level,fs,pct,clamp,samples,empty,generate,combine,scale,delay,read,
    stereo,amplify,stats,random,stems,biquad,filter,response,sum,mul,magnitude,phasor,sweep,ramp,series,
    trace,timePlot,freqPlot,bars,calculate};
})();
