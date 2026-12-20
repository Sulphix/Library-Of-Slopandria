// Modal and source-filter models. Ratios and formant centers are tied to the
// cited references. Mode weights and damping are original teaching parameters.
(() => {
  'use strict';
  const s=window.synth;
  const {sr,seconds,count,tau,limit,mix,tone,gate,smooth,seed,fill,filter,register,table,lookup,normalize}=s;
  const {sin,cos,PI,exp,round,floor,sqrt,min}=Math;
  const modes=[
    [1,1.593,2.135,2.295],
    [1,sqrt(5/2),2,sqrt(5),sqrt(13/2),3],
    [1,2.32,4.25,6.63,9.38],
    [1,3.984,10.668,17.979,23.679],
    [1,1.00191,1.79367,1.80099,2.5202,2.52241,2.9907,2.99405,3.7855,3.8062]
  ];
  function strike(y,start,freq,ratios,decay,gain=1,loss=.23,tilt=.68){
    const from=round(start*sr),n=min(y.length-from,round(decay*sr*7));
    for(let i=0;i<ratios.length;i++){
      const r=ratios[i],h=freq*r;
      if(h>=11000)continue;
      let a=gain/(r**tilt);
      const damp=exp(-(1+loss*(r-1))/(decay*sr));
      for(let j=0;j<n&&a>1e-6;j++){
        y[j+from]+=a*tone(h*j/sr);
        a*=damp;
      }
    }
  }
  Object.assign(s,{modes,strike});
  register('modes',(m,freq,ms,loss)=>{
    const y=new Float32Array(count);
    strike(y,.06,freq,modes[m],ms/1000,1,loss/100,.44);
    return {pcm:y,summary:modes[m].length+' modes · '+freq+' Hz root',probe:.105,marks:[.06]};
  });
  register('strings',(m,freq,ms,position)=>{
    const y=new Float32Array(count);
    for(let i=1;i<=20;i++){
      const amplitude=sin(PI*i*position/100)/(m===0?i*i:i);
      const damp=(1+i*.09)*1000/ms;
      for(let k=0;k<count;k++){
        const t=k/sr,p=tau*i*freq*t;
        y[k]+=amplitude*(m===0?cos(p):sin(p))*exp(-damp*t);
      }
    }
    return {pcm:y,summary:'Contact · '+position+'% along string',probe:.064};
  });
  register('feedback',(m,freq,loss)=>{
    const rand=seed(812),size=round(sr/freq-.5*m);
    const line=fill(()=>rand()*2-1,size);
    let sum=0;
    for(const n of line)sum+=n/size;
    for(let i=0;i<size;i++)line[i]-=sum;
    let prev=0,prev2=0;
    const gain=1-loss/1000;
    const pcm=fill((t,i)=>{
      const j=i%size,x=line[j];
      const next=m===0?x:m===1?(x+prev)/2:(x+2*prev+prev2)/4;
      line[j]=gain*next;
      prev2=prev;prev=x;
      return x;
    });
    return {pcm,summary:'Loop · '+(size+m*.5)+' samples',probe:.063};
  });
  register('pipes',(m,length,brightness)=>{
    const fundamental=343/((m===0?2:4)*length/100);
    const rand=seed(3901);
    const bands=Array.from({length:7},(_,i)=>{
      const n=m===0?i+1:i*2+1;
      return {tick:filter('band',fundamental*n,32),a:n**(-brightness)};
    });
    const y=fill(t=>{
      const air=rand()*2-1;
      let sum=0;
      for(const band of bands)sum+=band.tick(air)*band.a;
      return sum*gate(t,.135,.275);
    });
    return {pcm:y,summary:'First resonance · '+round(fundamental)+' Hz'};
  });
  register('bottle',(m,volume,radius,length)=>{
    const frequency=343/tau*sqrt(PI*(radius*.001)**2/(volume*.000001*length*.001));
    const rand=seed(302),resonance=filter('band',frequency,28);
    const y=fill(t=>{
      const input=m===0?gate(t,.18,.27):gate(t,.004,.021,.032);
      return resonance(input*(rand()*2-1));
    });
    return {pcm:y,summary:'Cavity · '+round(frequency)+' Hz',probe:m===0?.45:.03};
  });
  // Rounded first three formants from Csound Appendix D, tenor A, I and U.
  const vowels=[
    [[650,80,0],[1080,90,-6],[2650,120,-7]],
    [[290,40,0],[1870,90,-15],[2800,100,-18]],
    [[350,40,0],[600,60,-20],[2700,100,-17]]
  ];
  function voice(hz,breath,from,to,scale=1,duration=1.1){
    const rand=seed(811);
    const voice=from.map(([f,w])=>filter('band',f*scale,f/w));
    const gains=[];
    const wave=normalize(table(p=>{
      let value=0;
      for(let h=1;h<=42;h++)value+=tone(h*p)/(h**.55);
      return value;
    }));
    const y=fill((t,i)=>{
      if(!(i%24)){
        const u=smooth((t-.3)/duration);
        for(let j=0;j<3;j++){
          const a=from[j],b=to[j],f=mix(a[0],b[0],u),w=mix(a[1],b[1],u);
          voice[j].tune(f*scale,f/w);
          gains[j]=10**(mix(a[2],b[2],u)/20);
        }
      }
      const pulse=lookup(wave,t*hz);
      const x=mix(pulse,rand()*2-1,breath);
      return gate(t,.085,.205)*(voice[0](x)*gains[0]+voice[1](x)*gains[1]+voice[2](x)*gains[2]);
    });
    return y;
  }
  Object.assign(s,{voice,vowels});
  register('formants',(m,hz,breath,scale)=>{
    const x=vowels[m];
    return {pcm:voice(hz,breath/100,x,x,scale/100),summary:'F1 · F2 · F3   '+x.map(v=>round(v[0]*scale/100)).join('  ')+' Hz'};
  });
  register('vocal',(m,scale,hz,ms)=>{
    const x=vowels[0],y=vowels[1];
    const breath=[0,1,.48][m];
    return {pcm:voice(hz,breath,x,y,scale/100,ms/1000),summary:'A → I · '+['pulses','noise','mixed source'][m],
      marks:[.3,.3+ms/1000],probe:.3+ms/2000};
  });
})();
