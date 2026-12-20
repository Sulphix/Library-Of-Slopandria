// An original rising call acts as the shared sample. Its pitch, color and attack
// change inside the file, so reversing or scanning it leaves a measurable trace.
(() => {
  'use strict';
  const s=window.synth;
  const {sr,seconds,count,tau,limit,mix,tone,windowed,gate,seed,fill,sample,add,register}=s;
  const {floor,round,exp,cos,abs}=Math;
  const call=fill(t=>{
    const p=175*t+180*t*t;
    const movement=.2+.8*(.5+.5*cos(tau*2.7*t))**2;
    return gate(t,.012,.09,1)*movement*(tone(p)+.43*tone(2*p)+.33*tone(3*p)*(1-t));
  },sr);
  register('tape',(m,speed,crop)=>{
    const rate=speed/100,first=crop/1000,d=(1-first)/rate;
    const y=fill(t=>{
      if(t>=d)return 0;
      const pos=m===0?first+t*rate:1-t*rate;
      return sample(call,pos*sr)*gate(t,.006,.008,d);
    });
    return {pcm:y,summary:'Playback · '+d.toFixed(2)+' s',probe:.15*d,marks:[d]};
  });
  register('loop',(m,start,length,overlap)=>{
    const a=round(start*.001*sr),n=round(length*.001*sr),w=round(n*overlap/100);
    const y=fill((t,i)=>{
      const j=i%n;
      let v=call[a+j];
      if(m===1&&j>=n-w){
        const u=(j-n+w)/w;
        v=mix(v,call[a+j-n],.5-.5*cos(Math.PI*u));
      }
      if(m===2&&floor(i/n)%2)v=call[a+n-1-j];
      return v*gate(t,.01,.09);
    });
    const marks=Array.from({length:Math.floor(1999/length)},(_,i)=>(i+1)*length/1000);
    return {pcm:y,summary:'Turn every '+length+' ms',marks,probe:length/1000};
  });
  register('grains',(m,width,hz,rate)=>{
    const y=new Float32Array(count),rand=seed(711),d=width/1000;
    for(let i=0;i<hz*seconds;i++){
      const start=(i+(m===1?.92*rand():0))/hz;
      const f=rate*(m===2?2**(rand()-.5):1);
      add(y,start,d,t=>windowed(t/d)*tone(t*f));
    }
    return {pcm:y,summary:(d*hz).toFixed(2)+' average overlap',probe:d*.5};
  });
  register('grainhead',(m,position,width,interval)=>{
    const y=new Float32Array(count),rand=seed(115),d=width/1000;
    const stride=d/4,ratio=2**(interval/12),p=position/1000;
    for(let i=0;i*stride<seconds;i++){
      const start=i*stride;
      // Four overlapping windows. Different read heads, same within-grain speed.
      const offset=m===0?p:m===1?mix(p,.84,start/seconds):
        m===2?mix(p,.07,start/seconds):limit(p+.36*(rand()-.5),.05,.84);
      add(y,start,d,t=>sample(call,(offset+t*ratio)*sr)*windowed(t/d));
    }
    return {pcm:y,summary:'Read speed · '+ratio.toFixed(2)+'×',probe:.21};
  });
  register('shepard',(m,hz,turns)=>{
    const y=new Float32Array(count);
    for(let octave=-4-turns;octave<=4;octave++){
      let p=0;
      for(let i=0;i<count;i++){
        const t=i/sr,k=t*turns/seconds;
        const x=octave+(m===0?floor(k*12)/12:k),f=hz*2**x;
        if(abs(x)>=3.6)continue;
        // The soft boundary keeps one octave stack in the same audible range.
        const level=exp(-.5*(x/1.1)**2)*limit((3.6-abs(x))*4);
        const beat=seconds/(turns*12),amp=m===0?gate(t%beat,.004,.012,beat):1;
        y[i]+=level*tone(p)*amp;
        p+=f/sr;
      }
    }
    return {pcm:y,summary:turns+' octave'+(turns===1?'':'s')+' in 2 seconds'};
  });
})();
