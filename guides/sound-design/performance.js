// Event-level synthesis. All examples are original, with invented parameter
// ranges for listening. The same seeds, key presses and event times repeat.
(() => {
  'use strict';
  const s=window.synth;
  const {sr,seconds,count,gate,tone,smooth,mix,seed,limit,filter,register,oscillator,
    fill,add,waves,lookup,series,voice,vowels}=s;
  const {abs,exp,min,max,round,floor,ceil,log2}=Math;
  const blank=()=>new Float32Array(count);
  const hits=[.06,1.06];
  register('kick',(mode,hz,decay,snap)=>{
    const y=blank();
    hits.forEach(at=>{
      const phase=oscillator(),tick=filter('band',3400,1.35),rand=seed(910);
      add(y,at,.98,t=>{
        const extra=mode?3*hz*exp(-1000*t/snap):0;
        const thunk=tone(phase(hz+extra))*exp(-1000*t/decay);
        const click=mode===2?1.6*tick(rand()*2-1)*exp(-t/.008):0;
        return (thunk+click)*gate(t,.0007,.057,.98);
      });
    });
    return {pcm:y,summary:mode?4*hz+' → '+hz+' Hz':hz+' Hz · fixed',marks:hits,probe:.08};
  });
  register('snare',(mode,hz,decay,wire)=>{
    const y=blank();
    hits.forEach(at=>{
      const band=filter('band',3700,.85),hp=filter('high',1800),rand=seed(551);
      add(y,at,.98,t=>{
        const body=tone(hz*t)+.64*tone(1.81*hz*t);
        const rattle=hp(band(2*rand()-1))*wire/100;
        const response=mode===0?0:mode===1?1:max(0,body)*2;
        const signal=body*exp(-t*1000/decay)+1.85*rattle*response*exp(-t*750/decay);
        return signal*gate(t,.001,.025,.98);
      });
    });
    return {pcm:y,summary:mode===2?'Body pulses gate the wires':mode?'Body + independent wires':'Two body tones',marks:hits,probe:.105};
  });
  // An inharmonic pulse bank is a compact alternative to using white noise
  // alone. Band-limit each square to its first eight odd harmonics.
  function metal(mode,hz){
    const rates=[241,317,411,479,551,691],rand=seed(749),hp=filter('high',hz),again=filter('high',hz);
    return t=>{
      let value=0;
      if(mode)for(const f of rates)value+=lookup(waves[2],f*t);
      const n=2*rand()-1;
      return again(hp(mode===0?n:mode===1?value:value+.37*n));
    };
  }
  register('metal',(mode,hz,decay)=>{
    const y=blank(),marks=[.06,.56,1.06,1.56];
    marks.forEach(at=>{
      const source=metal(mode,hz);
      add(y,at,.98,t=>source(t)*exp(-1000*t/decay)*gate(t,.0005,.02,.98));
    });
    return {pcm:y,summary:['Noise','Six pulse trains','Pulse trains + hiss'][mode],marks,probe:.095};
  });
  register('choke',(mode,gap,ring)=>{
    const y=blank(),open=metal(2,2900),closed=metal(1,4900),lift=.07,shut=lift+gap/1000;
    const length=mode?gap/1000+.009:seconds-lift;
    add(y,lift,length,t=>open(t)*exp(-1000*t/ring)*gate(t,.001,.009,length));
    add(y,shut,.35,t=>closed(t)*exp(-t/.037)*gate(t,.0008,.009,.35));
    return {pcm:y,summary:'Close at '+round(1000*shut)+' ms',marks:[lift,shut],probe:shut+.16};
  });
  register('clap',(mode,spacing,tail,hz)=>{
    const y=blank(),marks=[];
    hits.forEach(at=>{
      const delays=mode===0?[0]:mode===1?[0,1,2,3]:[0,.62,2.38,3];
      const taps=delays.map(i=>spacing*i/1000);
      const band=filter('band',hz,1.18),rand=seed(229);
      marks.push(...taps.map(t=>t+at));
      add(y,at,.98,t=>{
        let a=0;
        for(const tap of taps)if(t>=tap)a+=exp(-(t-tap)/.005)*smooth((t-tap)/.0006);
        const u=t-taps.at(-1);
        if(u>=0)a+=.4*smooth(u/.002)*exp(-1000*u/tail);
        return a*band(2*rand()-1)*gate(t,.0003,.012,.98);
      });
    });
    return {pcm:y,summary:marks.length/2+' noise burst'+(mode?'s':'')+' per hit',marks,probe:.06+(mode?spacing*1.5/1000:.015)};
  });
  register('chipnoise',(mode,clock,decay)=>{
    // Deliberately use an original table of random signs, not a chip emulator.
    const rand=seed(153),pattern=Float32Array.from({length:mode===1?31:32767},()=>rand()<.5?-1:1);
    const y=blank();
    hits.forEach(at=>{
      const phase=oscillator();
      add(y,at,.98,t=>{
        const step=floor(phase(clock*(mode===2?2**(-3*limit(t/.47)):1)));
        return pattern[step%pattern.length]*exp(-t*1000/decay)*gate(t,.001,.03,.98);
      });
    });
    return {pcm:y,summary:mode===1?'Repeats near '+round(clock/31)+' Hz':mode===2?'Clock falls to '+round(clock/8)+' Hz':'Long noise table',marks:hits,probe:.225};
  });
  register('macro',(mode,hz,rate)=>{
    const phase=oscillator(),marks=[];
    for(let i=0;i<seconds*rate;i++)marks.push(i/rate);
    const y=fill(t=>{
      const step=floor(t*rate)%4;
      const pitch=mode===0?[0,4,7,4][step]:0;
      const width=mode===1?[.125,.25,.5,.25][step]:.25;
      const level=mode===2?[15,5,11,2][step]/15:1;
      const pulse=phase(hz*2**(pitch/12))%1<width?1:0;
      return (pulse-width)*level*gate(t,.002,.023);
    });
    return {pcm:y,summary:'Four steps · '+(rate/4).toFixed(1)+' cycles/s',marks,probe:1.55/rate};
  });
  // Events are [time, key offset in semitones, key down]. The lowest key is
  // pressed third. Release it and then release the upper key to hear fallback.
  const keys=[[0,0,true],[.37,7,true],[.73,-5,true],[1.09,-5,false],[1.38,7,false],[1.68,0,false]];
  function heldNotes(mode){
    const held=[],steps=[];
    for(const [at,n,down] of keys){
      if(down)held.push(n);
      else held.splice(held.indexOf(n),1);
      const chosen=!held.length?null:mode===1?max(...held):mode===2?min(...held):held.at(-1);
      if(steps.at(-1)?.chosen!==chosen)steps.push({at,chosen});
    }
    return steps;
  }
  s.heldNotes=heldNotes;
  function mono(priority,trigger,hz,glide,attack,sustain){
    const phase=oscillator(),steps=heldNotes(priority);
    let next=0,target=0,from=0,start=0,released=false,amp=0,lastAmp=0,level=0;
    const y=fill(t=>{
      if(next<steps.length&&t>=steps[next].at){
        const {at,chosen}=steps[next++];
        from=level;start=at;lastAmp=amp;
        if(chosen===null)released=true;
        else target=chosen;
      }
      const dt=t-start;
      level=mix(from,target,limit(dt/glide));
      const p=phase(hz*2**(level/12));
      const age=trigger===0?t:dt;
      // A tiny pre-fade avoids a discontinuity before a full re-attack.
      const dip=trigger===1&&steps[next]?.chosen!=null?smooth((steps[next].at-t)/.004):1;
      amp=released?lastAmp*smooth(1-dt/.245):
        age<attack?mix(trigger===2?lastAmp:0,1,age/attack):mix(1,sustain,smooth((age-attack)/.137));
      return amp*dip*(tone(p)+.35*tone(2*p)+.21*tone(3*p));
    });
    return {pcm:y,summary:steps.slice(0,-1).map(d=>round(hz*2**(d.chosen/12))).join(' › ')+' Hz',
      marks:keys.map(k=>k[0]),probe:.925};
  }
  register('priority',(mode,hz,glide)=>mono(mode,0,hz,glide/1000,.025,.74));
  register('legato',(mode,attack,hold)=>mono(0,mode,196,.022,attack/1000,hold/100));
  register('vocoder',(mode,bands,lag,hz)=>{
    // Track a synthetic A-to-I vowel through parallel filters and send the
    // rectified, smoothed levels to independently filtered carrier bands.
    const vowel=voice(127,.11,vowels[0],vowels[1],1,.78);
    const carrier=series(1,40),rand=seed(992);
    const drive=fill(t=>mode===1?rand()*2-1:lookup(carrier,t*hz));
    const y=blank(),factor=2**(log2(6000/115)/(bands-1)),q=1/(factor-1);
    const step=1-exp(-1/(sr*lag/1000));
    for(let b=0;b<bands;b++){
      const analyze=filter('band',115*factor**b,q);
      const emit=filter('band',115*factor**(mode===2?bands-1-b:b),q);
      let envelope=0;
      for(let i=0;i<count;i++){
        envelope+=step*(abs(analyze(vowel[i]))-envelope);
        y[i]+=envelope*emit(drive[i]);
      }
    }
    return {pcm:y,summary:bands+' bands · '+['tonal carrier','noise carrier','reversed routing'][mode],
      probe:1.33,marks:[.30,1.08]};
  });
  register('release',(mode,held,cycle)=>{
    const stop=held/1000,period=cycle/1000;
    // The looping section uses an integer number of cycles in each pass.
    const n=round(174*period),m=round(263*period);
    const exit=mode===2?ceil(held/cycle)*period:stop,marks=[];
    for(let i=0;i*period<exit-.000001;i++)marks.push(i*period);
    marks.push(stop);
    if(exit-stop>.000001)marks.push(exit);
    const ph=oscillator(),y=fill(t=>{
      const u=(t/period)%1;
      const bed=(tone(n*u)+.45*tone(m*u))*(.36+.64*smooth(1-u))*.72;
      const out=t-exit,blend=smooth(out/.025);
      const woop=mode===0||out<0?0:tone(ph(120+460*exp(-out/.094)))*exp(-out/.103);
      return mix(bed,woop,blend)*gate(t,.01,.03);
    });
    return {pcm:y,summary:'Release '+held+' ms · exit '+round(exit*1000)+' ms',marks,probe:stop+.085};
  });
})();
