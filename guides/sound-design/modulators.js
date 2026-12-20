// Route the same controls to different parts of a voice. A fixed noise seed
// makes comparisons repeatable. Any spectrum is measured from the final samples.
(() => {
  'use strict';
  const s=window.synth;
  const {sr,seconds,count,tau,limit,mix,tone,gate,smooth,seed,fill,oscillator,filter,register,saw}=s;
  const {floor,round,exp,cos,tanh,abs,log2}=Math;
  const key=(hz,semitones)=>hz*2**(semitones/12);
  const mellow=p=>tone(p)+.46*tone(2*p)+.24*tone(3*p)+.12*tone(4*p);
  function adsr(t,a,d,sustain,r,keyUp){
    if(t<a)return t/a;
    if(t<a+d)return mix(1,sustain,(t-a)/d);
    if(t<keyUp)return sustain;
    return sustain*limit(1-(t-keyUp)/r);
  }
  s.adsr=adsr;
  register('envelope',(m,a,d,sustain,r)=>{
    // Three common contour generators driven by the same trigger.
    const curve=t=>{
      if(m===0)return adsr(t,a/1000,d/1000,sustain/100,r/1000,1.2);
      if(m===1)return adsr(t,a/1000,d/1000,0,r/1000,1.2);
      return adsr(t,a/1000,d/1000,1,r/1000,1.2);
    };
    return {pcm:fill(t=>mellow(t*220)*curve(t)),summary:m===1?'One shot':'Key up · 1.20 s',probe:a/1000,
      marks:m===1?[a/1000,(a+d)/1000]:[a/1000,1.2]};
  });
  register('curve',(m,attack,decay)=>{
    const shape=x=>m===0?x:m===1?x**3:m===2?1-(1-x)**3:smooth(x);
    const y=fill(t=>{
      const ms=t*1000;
      const k=ms<attack?ms/attack:1-(ms-attack)/decay;
      return shape(limit(k))*mellow(t*230);
    });
    return {pcm:y,summary:'Crest at '+attack+' ms',marks:[attack/1000],probe:attack/1000};
  });
  register('sweep',(m,base,span,ms)=>{
    const p=oscillator();
    const y=fill(t=>{
      const u=limit((t-.18)*1000/ms);
      const hz=m===0?mix(base,key(base,span),u):key(base,m===1?span*u:round(span*u));
      return mellow(p(hz))*gate(t,.025,.21);
    });
    return {pcm:y,summary:base+' → '+round(key(base,span))+' Hz',marks:[.18,.18+ms/1000],probe:.69};
  });
  register('lfo',(m,hz,rate,percent)=>{
    const p=oscillator(),depth=percent/100,lp=filter('low',1000,1.5);
    const y=fill((t,i)=>{
      const l=tone(t*rate)*depth;
      const x=saw(p(hz*(m===1?1+.055*l:1)));
      if(m===2&&!(i%8))lp.tune(1300*2**(2.1*l));
      return (m===2?lp(x):m===0?x*(1+l):x)*gate(t,.01,.16);
    });
    return {pcm:y,summary:rate+' Hz · '+['level','pitch','cutoff'][m]};
  });
  register('random',(m,rate,span,repeat)=>{
    const rand=seed(repeat),p=oscillator();
    const targets=Array.from({length:Math.ceil(seconds*rate)+2},()=>rand()*2-1);
    const y=fill(t=>{
      const k=t*rate,i=floor(k),u=k-i;
      const x=mix(targets[i],targets[i+1],m===0?0:m===1?u:smooth(u));
      return mellow(p(key(340,x*span)))*gate(t,.02,.1);
    });
    return {pcm:y,summary:rate+' targets per second · seed '+repeat};
  });
  register('product',(m,hz,offset)=>{
    const y=fill(t=>{
      const a=tau*hz*t,b=tau*offset*t;
      const product=cos(a)*cos(b);
      const x=m===0?cos(a)+product:m===1?product:product+(m===2?-1:1)*Math.sin(a)*Math.sin(b);
      return x*gate(t,.03,.19);
    });
    return {pcm:y,summary:[(hz-offset)+' · '+hz+' · '+(hz+offset),(hz-offset)+' · '+(hz+offset),
      hz+offset,hz-offset][m]+' Hz'};
  });
  register('sidebands',(m,hz,index)=>{
    const ratio=[1,2,Math.SQRT2][m];
    const y=fill(t=>tone(hz*t+index*tone(hz*t*ratio)/tau)*gate(t,.03,.22));
    return {pcm:y,summary:'Modulator · '+(hz*ratio).toFixed(1)+' Hz'};
  });
  register('operators',(m,hz,amount,ms)=>{
    let prev=0;
    const y=fill(t=>{
      const a=tau*hz*t,depth=amount*exp(-t*1000/ms);
      const mod=Math.sin(3*a);
      if(m===0)prev=Math.sin(a+depth*mod);
      if(m===1)prev=Math.sin(a+depth*Math.sin(2*a+.68*depth*mod));
      if(m===2)prev=Math.sin(a+depth*mod)+.75*Math.sin(a+depth*Math.sin(2*a));
      if(m===3)prev=Math.sin(a+.3*depth*prev);
      return prev*gate(t,.009,.42);
    });
    return {pcm:y,summary:'Depth time constant · '+ms+' ms',probe:.07};
  });
  register('filter',(m,cut,amount,q)=>{
    // Four inputs in a fixed order. Raise the key, change strike strength,
    // then repeat both values in the opposite combination.
    const y=new Float32Array(count),marks=[];
    const routes=[[0,0],[1,1],[0,1],[1,0]];
    const paths=[];
    for(const [i,[high,hard]] of routes.entries()){
      const at=.035+i*.49;
      marks.push(at);
      const note=high?280:140;
      const offset=m===0?high:m===1?hard:m===2?.5*(high+hard):hard;
      const hz=cut*2**(offset*amount);
      paths.push(round(hz));
      const lp=filter('low',hz,q);
      s.add(y,at,.425,(t,j)=>{
        if(m===3&&hard&&!(j%12))lp.tune(cut*2**(amount*exp(-t/.098)));
        return lp(saw(t*note))*gate(t,.009,.075,.425);
      });
    }
    return {pcm:y,summary:'Start Hz · '+paths.join(' / '),marks,probe:.605};
  });
  register('dynamic',(m,hz,ratio,ms)=>{
    const lp=filter('low',hz,2.4),end=hz*ratio;
    const y=fill((t,i)=>{
      if(!(i%8)){
        const k=limit(t*1000/ms);
        const u=m===0?1-k:m===1?k:1-abs(2*k-1);
        lp.tune(hz*ratio**u);
      }
      return lp(saw(t*165))*gate(t,.012,.16);
    });
    return {pcm:y,summary:hz+'–'+end+' Hz · '+ms+' ms',probe:.16};
  });
  register('shape',(m,hz,amount)=>{
    const y=fill(t=>{
      const x=cos(tau*hz*t),u=x*3.4;
      const z=m===0?2*x*x-1:m===1?4*x*x*x-3*x:1-abs(u+1-4*floor((u+1)/4)-2);
      return mix(x,z,amount/100)*gate(t,.01,.19);
    });
    return {pcm:y,summary:'Shaped signal · '+amount+'%'};
  });
  register('quantize',(m,hz,bits)=>{
    const steps=2**(bits-1);
    const y=fill(t=>{
      const x=.72*tone(t*hz)*exp(-t*1.6);
      if(m===2){
        const code=round(Math.sign(x)*Math.sqrt(abs(x))*steps);
        return Math.sign(code)*(code/steps)**2*gate(t,.006,.1);
      }
      const bias=m===1?.4:0;
      const level=limit(round(x*steps+bias),-steps,steps-1);
      return level/steps*gate(t,.006,.1);
    });
    return {pcm:y,summary:2**bits+' code slots',probe:.24};
  });
  register('reduction',(m,hz,steps)=>{
    const p=oscillator(),rand=seed(87);
    let next=0,held=0;
    const y=fill((t,i)=>{
      const f=hz*2**(t/seconds);
      const phase=p(f);
      if(i>=next){
        held=saw(phase);
        // Keep a fractional event time. The internal clock is independent
        // of playback rate and can follow the known frequency without a tracker.
        const jitter=m===2?.52+rand()*.96:1;
        next+=sr*jitter/((m===1?f:hz)*steps);
      }
      return held*gate(t,.025,.22);
    });
    return {pcm:y,summary:'Clock starts at '+hz*steps+' Hz',probe:1.04};
  });
})();
