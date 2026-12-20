// All examples, measurements, Web Audio buffers and PCM downloads share these samples.
// No hardware or DOM is touched when this file runs in the skill indexer.
(() => {
  'use strict';
  const sr=24000,seconds=2,count=sr*seconds,tau=2*Math.PI;
  const {min,max,sin,cos,floor,round,sqrt,abs}=Math;
  const limit=(v,lo=0,hi=1)=>max(lo,min(hi,v));
  const mix=(a,b,t)=>a+(b-a)*t;
  const tone=x=>sin(tau*x);
  const windowed=x=>.5-.5*cos(tau*limit(x));
  const smooth=x=>.5-.5*cos(Math.PI*limit(x));
  const gate=(t,on=.01,off=.18,duration=seconds)=>smooth(t/on)*smooth((duration-t)/off);
  function seed(n=624){
    let x=(n^0x9e3779b9)>>>0;
    return ()=>{
      x^=x<<13;x^=x>>>17;x^=x<<5;
      return (x>>>0)/4294967296;
    };
  }
  function fill(fn,length=count){
    const y=new Float32Array(length);
    for(let i=0;i<length;i++)y[i]=fn(i/sr,i);
    return y;
  }
  // An event starts on a sample and contributes to the same output bus as its neighbors.
  function add(y,start,duration,fn){
    const offset=round(start*sr),n=min(round(duration*sr),y.length-offset);
    for(let i=max(0,-offset);i<n;i++)y[offset+i]+=fn(i/sr,i);
  }
  function sample(y,i){
    const a=floor(i),r=i-a;
    return mix(y[a]||0,y[a+1]||0,r);
  }
  function oscillator(){
    let phase=0;
    return hz=>{
      const t=phase;
      phase+=hz/sr;
      return t;
    };
  }
  function normalize(y,peak=1){
    let p=0;
    for(const n of y)p=max(p,abs(n));
    const scale=p>0?peak/p:0;
    for(let i=0;i<y.length;i++)y[i]*=scale;
    return y;
  }
  // Constant 0 dB peak-gain band pass, LP, HP and notch coefficients from
  // Robert Bristow-Johnson's Audio EQ Cookbook. New coefficients keep filter history.
  function filter(type,frequency,q=Math.SQRT1_2){
    let b0,b1,b2,a1,a2,x1=0,x2=0,y1=0,y2=0;
    function tune(hz,Q=q){
      const theta=tau*limit(hz,10,sr*.48)/sr,c=cos(theta),alpha=sin(theta)/(2*Q);
      const k=1/(1+alpha);
      a1=-2*c*k;a2=(1-alpha)*k;
      if(type==='low'){b0=b2=(1-c)*k/2;b1=2*b0}
      if(type==='high'){b0=b2=(1+c)*k/2;b1=-2*b0}
      if(type==='band'){b0=alpha*k;b1=0;b2=-b0}
      if(type==='notch'){b0=b2=k;b1=a1}
    }
    tune(frequency);
    const tick=x=>{
      const y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2;
      x2=x1;x1=x;y2=y1;y1=y;
      return y;
    };
    tick.tune=tune;
    return tick;
  }
  // Radix-2 Fourier transform. Use the same convention for noise generation and display.
  const twiddles=new Map();
  function fft(real,imag,inverse=false){
    const n=real.length;
    if(!twiddles.has(n)){
      const co=new Float64Array(n/2),si=new Float64Array(n/2);
      for(let i=0;i<n/2;i++){co[i]=cos(tau*i/n);si[i]=sin(tau*i/n)}
      twiddles.set(n,[co,si]);
    }
    const [co,si]=twiddles.get(n);
    for(let i=1,j=0;i<n;i++){
      let m=n>>1;
      while(j&m){j^=m;m>>=1}
      j^=m;
      if(j>i){
        const r=real[i],v=imag[i];real[i]=real[j];imag[i]=imag[j];real[j]=r;imag[j]=v;
      }
    }
    for(let width=2;width<=n;width*=2){
      const half=width/2,stride=n/width;
      for(let base=0;base<n;base+=width){
        for(let i=base,j=base+half,k=0;i<base+half;i++,j++,k+=stride){
          const c=co[k],s=inverse?si[k]:-si[k];
          const r=c*real[j]-s*imag[j],v=c*imag[j]+s*real[j];
          real[j]=real[i]-r;imag[j]=imag[i]-v;
          real[i]+=r;imag[i]+=v;
        }
      }
    }
    if(inverse)for(let i=0;i<n;i++){real[i]/=n;imag[i]/=n}
  }
  function analyzer(n){
    const w=Float64Array.from({length:n},(_,i)=>windowed(i/n));
    const r=new Float64Array(n),im=new Float64Array(n);
    return (pcm,at)=>{
      const start=round(at*sr)-n/2;
      im.fill(0);
      for(let i=0;i<n;i++)r[i]=w[i]*(pcm[start+i]||0);
      fft(r,im);
      const magnitude=new Float32Array(n/2);
      // The Hann window halves a centered tone's amplitude. Each real sinusoid
      // splits across positive and negative frequencies, except the DC term.
      for(let i=0;i<n/2;i++)magnitude[i]=(i===0?2:4)*sqrt(r[i]**2+im[i]**2)/n;
      return magnitude;
    };
  }
  const sources=new Map(),cache=new Map(),ceiling=10**(-18/20);
  function register(name,generator){
    if(sources.has(name))throw Error('Duplicate sound generator '+name);
    sources.set(name,generator);
  }
  function render(item,values){
    const key=item.bank+' '+values.join(' ');
    if(cache.has(key)){
      const clip=cache.get(key);
      cache.delete(key);cache.set(key,clip);
      return clip;
    }
    const build=sources.get(item.bank);
    if(!build)throw Error('Missing sound generator '+item.bank);
    const clip=build(...values);
    if(clip.pcm.length!==count)throw Error(item.bank+' has an invalid duration');
    const y=clip.pcm;
    // Keep signal endpoints quiet and suppress DC offset before the common peak trim.
    let mean=0;
    for(const v of y)mean+=v/count;
    for(let i=0;i<count;i++)y[i]=(y[i]-mean)*gate(i/sr,.002,.009,(count-1)/sr);
    normalize(y,ceiling);
    let sum=0;
    for(const v of y)sum+=v*v;
    clip.rms=sqrt(sum/count);clip.key=key;
    if(!(clip.rms>0&&Number.isFinite(clip.rms)))throw Error(item.bank+' has no usable signal');
    if(cache.size>=8)cache.delete(cache.keys().next().value);
    cache.set(key,clip);
    return clip;
  }
  function wav(y){
    const d=new DataView(new ArrayBuffer(44+2*y.length));
    const ascii=(offset,str)=>{for(let i=0;i<str.length;i++)d.setUint8(offset+i,str.charCodeAt(i))};
    const int=(i,n)=>d.setUint32(i,n,true),short=(i,n)=>d.setUint16(i,n,true);
    ascii(0,'RIFF');int(4,36+2*y.length);ascii(8,'WAVEfmt ');int(16,16);
    short(20,1);short(22,1);int(24,sr);int(28,sr*2);short(32,2);short(34,16);
    ascii(36,'data');int(40,2*y.length);
    for(let i=0;i<y.length;i++)d.setInt16(44+2*i,round(32767*limit(y[i],-1,1)),true);
    return d.buffer;
  }
  window.synth={sr,seconds,count,tau,limit,mix,tone,windowed,smooth,gate,seed,fill,add,sample,
    oscillator,normalize,filter,fft,analyzer,register,sources,render,ceiling,wav};
})();
