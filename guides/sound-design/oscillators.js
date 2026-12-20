// Oscillator experiments. Phase is measured in cycles. Most periodic examples
// use finite Fourier sums so a sharp ideal edge cannot contribute unlimited highs.
(() => {
  'use strict';
  const s=window.synth;
  const {sr,seconds,count,tau,limit,mix,tone,gate,smooth,seed,fill,oscillator,normalize,fft,register}=s;
  const {floor,round,abs,cos,sin,PI}=Math;
  const table=(fn,n=2048)=>Float32Array.from({length:n},(_,i)=>fn(i/n));
  function lookup(w,p,linear=true){
    const u=(p-floor(p))*w.length,k=floor(u);
    if(!linear)return w[round(u)%w.length];
    return mix(w[k],w[(k+1)%w.length],u-k);
  }
  function series(mode,n=15){
    return normalize(table(p=>{
      let value=0;
      for(let h=1;h<=n;h++){
        if(mode===0&&h>1)break;
        if(mode>=2&&h%2===0)continue;
        const weight=mode===3?(-1)**((h-1)/2)/(h*h):1/h;
        value+=tone(h*p)*weight;
      }
      return value;
    }));
  }
  const waves=[0,1,2,3].map(i=>series(i));
  const saw=p=>lookup(waves[1],p);
  Object.assign(s,{table,lookup,series,waves,saw});
  register('wave',(m,hz,ms)=>{
    const y=fill(t=>lookup(waves[m],t*hz)*gate(t,.018,.12,ms/1000));
    return {pcm:y,summary:hz+' Hz · '+[1,15,8,8][m]+' component'+(m?'s':'')};
  });
  register('harmonics',(m,hz,amount,slope)=>{
    const y=new Float32Array(count);
    let first=0;
    for(let i=1;i<=amount;i++){
      const n=m===1?i+1:i;
      // The stretch coefficient is illustrative. Divide by the first ratio to anchor pitch.
      const f=hz*n*(m===2?Math.sqrt((1+.002*n*n)/1.002):1);
      const a=1/n**slope;
      for(let k=0;k<count;k++)y[k]+=a*tone(k*f/sr);
      if(!first)first=f;
    }
    for(let i=0;i<count;i++)y[i]*=gate(i/sr,.028,.25);
    return {pcm:y,summary:'Lowest component · '+round(first)+' Hz'};
  });
  register('phase',(m,hz,n)=>{
    const rand=seed(331);
    const phases=Array.from({length:n},(_,i)=>m===0?0:m===1?rand():i*(i+1)/(2*n));
    const w=table(p=>phases.reduce((v,r,i)=>v+cos(tau*((i+1)*p+r)),0));
    let peak=0,sum=0;
    for(const v of w){peak=Math.max(peak,abs(v));sum+=v*v}
    return {pcm:fill(t=>lookup(w,t*hz)*gate(t,.05,.22)),
      summary:'Cycle crest factor · '+(peak/Math.sqrt(sum/w.length)).toFixed(2)+'×'};
  });
  register('unison',(m,hz,spread)=>{
    const a=oscillator(),b=oscillator(),c=oscillator();
    const d=hz*(2**(spread/1200)-1);
    const y=fill(t=>{
      const upper=hz+d*(m===2?1+.7*tone(.78*t):1);
      let value=tone(a(hz))+tone(b(upper));
      if(m===1)value+=tone(c(hz/(2**(spread/1200))));
      return value*gate(t,.025,.165);
    });
    return {pcm:y,summary:'Upper gap · '+(m===2?'≈ ':'')+d.toFixed(2)+' Hz',probe:.14};
  });
  register('pulse',(m,hz,width,rate)=>{
    // A shifted pair of equal saw waves makes a finite pulse with zero DC.
    const ms=1/rate;
    const y=fill(t=>{
      const u=m===0?1:m===1?.5+.5*cos(tau*t*rate):1-(t%ms)*rate;
      const duty=mix(.5,width/100,u);
      const p=hz*t;
      return (saw(p)-saw(p-duty))*gate(t,.02,.17);
    });
    return {pcm:y,summary:m===0?'Fixed · '+width+'%':'Width · '+width+' to 50%'};
  });
  register('sync',(m,hz,ratio,fall)=>{
    let phase=0,sign=1,last=0;
    const y=fill(t=>{
      const master=t*hz,increment=hz*(ratio+fall*(1-t/seconds));
      if(floor(master)!==last){
        if(m===1)phase=0;
        if(m===2)sign*=-1;
        last=floor(master);
      }
      const x=tone(phase);
      phase+=sign*increment/sr;
      return x*gate(t,.012,.12);
    });
    return {pcm:y,summary:hz+' Hz clock · '+ratio.toFixed(2)+'× end'};
  });
  register('tables',(m,hz,size)=>{
    const wave=table(p=>.8*tone(p)+.45*tone(p*2)+.18*tone(p*3),size);
    const y=fill(t=>lookup(wave,hz*t,m===1)*gate(t,.02,.22));
    return {pcm:y,summary:size+' samples per cycle'};
  });
  register('morph',(m,hz,amount,rate)=>{
    const y=fill(t=>{
      const u=limit(1-abs(2*(t*rate%1)-1))*amount/100;
      const x=m===0?round(u*3):3*u;
      const i=floor(x);
      const next=Math.min(3,i+1);
      const order=[0,3,2,1];
      return mix(lookup(waves[order[i]],t*hz),lookup(waves[order[next]],t*hz),x-i)*gate(t,.01,.16);
    });
    return {pcm:y,summary:'Scan · '+amount+'% of 4 tables'};
  });
  register('noise',(m,low,high,repeat)=>{
    // Independent seeded phases and a power-law amplitude mask. Mirror the
    // complex spectrum to synthesize a real signal, then crop the 65,536 samples.
    const n=65536,rand=seed(repeat),power=[0,-1,-2,1][m];
    const r=new Float64Array(n),i=new Float64Array(n);
    for(let k=1;k<n/2;k++){
      const hz=k*sr/n,a=tau*rand();
      if(hz<low||hz>high)continue;
      const mag=(hz/1000)**(power/2);
      r[n-k]=r[k]=mag*cos(a);
      i[k]=mag*sin(a);i[n-k]=-i[k];
    }
    fft(r,i,true);
    return {pcm:fill((t,j)=>r[j]*gate(t,.075,.22)),summary:[0,-3,-6,'+3'][m]+' dB per octave · power density'};
  });
})();
