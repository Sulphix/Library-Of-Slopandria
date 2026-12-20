// Original two-second sound effects. Seeded events make A/B comparisons repeatable.
// Times, modal weights and motion mappings below are design choices for these fixtures.
(() => {
  'use strict';
  const s=window.synth;
  const {sr,seconds,count,tau,limit,mix,tone,gate,smooth,windowed,seed,fill,oscillator,
    filter,register,saw,strike,modes}=s;
  const {min,max,floor,round,exp,abs}=Math;
  const blank=()=>new Float32Array(count);
  function burst(y,start,freq,decay,gain,rand,q=2){
    const tick=filter('band',freq,q);
    s.add(y,start,decay*5,t=>tick(rand()*2-1)*gain*exp(-t/decay));
  }
  register('impact',(m,hz,ms,lag)=>{
    const y=blank(),start=.1,rand=seed(764),marks=[start];
    if(m>0)burst(y,start,3900,.009,3.8,rand,.68);
    const at=start+(m>0?lag/1000:0);
    if(at>start)marks.push(at);
    strike(y,at,hz,[1,1.58,2.4],ms/1000,1,.65,1.5);
    if(m===2){
      for(let j=0;j<7;j++){
        const when=at+.08+j*.073+.035*rand();
        burst(y,when,2300+2400*rand(),.013,1.05-j*.12,rand);
        strike(y,when,560+350*rand(),[1,2.67],.075,.23-j*.02);
      }
    }
    return {pcm:y,summary:['Body alone','Snap + body','Snap + body + fragments'][m],marks,probe:at+.01};
  });
  register('motion',(m,hz,rate,rough)=>{
    const y=blank(),marks=[],rand=seed(79);
    if(m===0){
      const restitution=.47+.0044*rough;
      let gap=1/rate,amp=1;
      for(let t=.06;t<1.96&&gap>.018;t+=gap,gap*=restitution,amp*=restitution){
        strike(y,t,hz,modes[2],.085,amp);
        marks.push(t);
      }
    }else if(m===1){
      for(let t=.055;t<1.97;t+=1/rate){
        marks.push(t);
        strike(y,t,hz,[1,1.83,2.07],.045,.76);
      }
      for(let i=0;i<rough*3;i++){
        const t=rand()*seconds;
        strike(y,t,hz,[1,1.85,3.19],.008,.18*rand());
      }
    }else{
      const bp=filter('band',hz,5),bp2=filter('band',hz*4,2);
      for(let i=0;i<count;i++){
        const t=i/sr;
        const x=(rand()-.5)*(.53+.4*tone(t*rate))*(.5+.5*abs(tone(t*rate*1.1)));
        y[i]=gate(t,.12,.19)*(bp(x)+.01*rough*bp2(x));
      }
    }
    return {pcm:y,summary:m===0?marks.length+' contacts':m===1?marks.length+' turns':'Continuous friction',marks,probe:.09};
  });
  register('steps',(m,gap,toe,repeat)=>{
    const y=blank(),marks=[],rand=seed(repeat);
    let step=0;
    for(let t=.045;t<1.82;t+=gap/1000){
      marks.push(t);
      const power=(step++%2?.84:1)*(.83+.34*rand());
      for(const [at,volume] of [[t,power],[t+toe/1000,power*.59]]){
        if(m===0){
          strike(y,at,142+rand()*16,[1,1.95,2.46,6.63],.046,volume);
          burst(y,at,1550,.014,volume,rand);
        }else if(m===1){
          for(let j=0;j<16;j++){
            const start=at+.09*rand(),hz=570+rand()*1100;
            strike(y,start,hz,[1,2.46],.004+.009*rand(),volume*rand());
          }
        }else{
          for(let j=0;j<7;j++){
            burst(y,at+.08*rand(),340+rand()*2000,.01+rand()*.015,volume,rand,.72);
          }
        }
      }
    }
    return {pcm:y,summary:marks.length+' steps · '+toe+' ms heel to toe',marks,probe:.078};
  });
  register('weather',(m,activity,color,repeat)=>{
    const rand=seed(repeat),k=color/100,amount=activity/100;
    const bp=filter('band',780,.9),low=filter('low',450*k,.8),high=filter('high',1800*k);
    const y=blank();
    if(m===0){
      const phase=rand();
      for(let i=0;i<count;i++){
        const t=i/sr,gust=.55+.35*tone(t*(.4+amount)+phase)+.1*tone(t*1.2);
        if(!(i%16))bp.tune((310+890*gust)*k,1.5+5*gust);
        const air=rand()-.5;
        y[i]=(.35+.65*gust)*(.33*low(air)+bp(air));
      }
    }else if(m===1){
      for(let i=0;i<count;i++)y[i]=.13*high(rand()-.5);
      for(let j=0;j<round(120*amount);j++)
        burst(y,rand()*seconds,(900+3100*rand())*k,.005+rand()*.018,.3+.8*rand(),rand,4);
    }else if(m===2){
      for(let j=0;j<round(45*amount);j++){
        const at=rand()*1.93,f=k*(270+rand()*1100),d=.033+.09*rand();
        const amp=.2+.8*rand();
        s.add(y,at,d,t=>amp*tone(f*(t+.35*t*t/d))*gate(t,.002,d*.86,d));
      }
    }else{
      for(let i=0;i<count;i++){
        const x=rand()-.5;
        y[i]=low(x)*(.62+.3*tone(i*1.75/sr))+.045*high(x);
      }
      for(let j=0;j<round(42*amount);j++)
        burst(y,rand()*seconds,(1200+3600*rand())*k,.001+.004*rand(),.44+rand(),rand,.8);
    }
    for(let i=0;i<count;i++)y[i]*=gate(i/sr,.025,.05);
    return {pcm:y,summary:['Gusts','Drops','Bubbles','Crackles'][m]+' · seed '+repeat};
  });
  register('motor',(m,cylinders,speed,load)=>{
    const y=blank(),p=oscillator(),rand=seed(311),air=filter('band',760,.8);
    const a=1200*cylinders/120,b=speed*cylinders/120;
    for(let i=0;i<count;i++){
      const t=i/sr,u=smooth(t/seconds),power=(load/100)*u;
      const phase=p(mix(a,b,u)),base=tone(phase);
      const high=.79*tone(2*phase)+.41*tone(3*phase)+.36*tone(4*phase);
      const texture=saw(phase)+.26*air(rand()-.5);
      const value=m===0?base*(.32+.68*power):m===1?base+power*high:
        mix(base+.3*high,texture,power);
      y[i]=value*gate(t,.02,.1);
    }
    return {pcm:y,summary:'Firing rate · '+round(a)+' → '+round(b)+' Hz',probe:1.55};
  });
  function sequence(m,pool,n,repeat){
    const rand=seed(repeat),chosen=[];
    const all=Array.from({length:pool},(_,i)=>i);
    let bag=[];
    for(let j=0;j<n;j++){
      if(m===0){chosen.push((j+repeat-1)%pool);continue}
      if(m===1)bag=all.slice();
      if(m===2)bag=all.filter(i=>i!==chosen.at(-1));
      if(!bag.length)bag=all.slice();
      const index=floor(rand()*bag.length);
      chosen.push(bag.splice(index,1)[0]);
    }
    return chosen;
  }
  s.sequence=sequence;
  register('repeats',(m,pool,gap,repeat)=>{
    const y=blank(),marks=[],ids=sequence(m,pool,9,repeat);
    ids.forEach((v,i)=>{
      const t=.04+i*gap/1000;
      marks.push(t);
      strike(y,t,310*2**(v/6),[1,2,4.14],.053);
    });
    return {pcm:y,summary:ids.map(x=>String.fromCharCode(65+x)).join('  ·  '),marks,probe:.063};
  });
  function allocate(m,maxVoices,gap,lifetime){
    const voices=[],skips=[];
    for(let j=0;j<10;j++){
      const start=.04+j*gap/1000;
      const active=voices.filter(e=>e.end>start+1e-8);
      if(active.length>=maxVoices){
        if(m===0){skips.push(start);continue}
        const level=v=>v.gain*exp(-2.2*(start-v.start)/lifetime);
        const old=m===1?active[0]:active.reduce((a,b)=>level(a)<level(b)?a:b);
        old.end=start;
      }
      voices.push({start,end:start+lifetime,hz:275*2**(j/6),gain:[1,.34,.88,.42,1][j%5]});
    }
    return {voices,skips};
  }
  s.allocate=allocate;
  register('voices',(m,cap,gap,lifetime)=>{
    const y=blank(),d=lifetime/1000,{voices,skips}=allocate(m,cap,gap,d);
    for(const v of voices){
      const len=v.end-v.start;
      s.add(y,v.start,len,t=>v.gain*tone(v.hz*t)*exp(-2.2*t/d)*gate(t,.004,.012,len));
    }
    return {pcm:y,summary:voices.length+' starts · '+skips.length+' blocked',marks:voices.map(v=>v.start),probe:.49};
  });
  register('earcon',(m,hz,gap)=>{
    const y=blank(),marks=[];
    for(let side=0;side<2;side++){
      const timbre=side&&m===1?modes[2]:[1,2,3];
      const rhythm=side&&m===2?[0,.5,2]:[0,1,2];
      const pitch=hz*(side&&m===0?2:1);
      rhythm.forEach((beat,j)=>{
        const t=.07+side+beat*gap/1000;
        marks.push(t);
        strike(y,t,pitch*[1,1.25,1.5][j],timbre,.066,1,.18,.55);
      });
    }
    return {pcm:y,summary:'Compare the two groups of three',marks,probe:1.105};
  });
  register('parameter',(m,ms,depth,hz)=>{
    const y=blank(),p=oscillator(),clock=oscillator(),lp=filter('low',400,1.45);
    for(let i=0;i<count;i++){
      const t=i/sr,z=limit((t-.12)*1000/ms)*depth/100;
      const phase=p(hz*(m===0?2**(z*1.6):1));
      if(!(i%12))lp.tune(310*2**(3.2*z));
      const beat=clock(2+12*z);
      y[i]=gate(t,.03,.095)*(m===0?tone(phase):m===1?lp(saw(phase)):tone(phase)*windowed(beat%1));
    }
    return {pcm:y,summary:'Input rises to '+depth+'% in '+ms+' ms',marks:[.12,.12+ms/1000],probe:.8};
  });
})();
