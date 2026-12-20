(() => {
  'use strict';
  const g=window.guide;
  const {R,N,D,pi,tau,db,gain,dec,fs,level,clamp,samples,empty,generate,combine,scale,delay,read,stats,biquad,filter,
    series,ramp,trace,bars,timePlot}=g.signal;

  function echoes(x,mode,lag,feedback){
    const l=empty(x.length),r=empty(x.length);
    let muted=0;
    for(let i=lag;i<x.length;i++){
      const n=i-lag,tap=x[n];
      if(mode===0)l[i]=r[i]=tap;
      if(mode===1)l[i]=r[i]=tap+feedback*l[n];
      if(mode===2){
        muted+=.18*(l[n]-muted);
        l[i]=r[i]=tap+feedback*muted;
      }
      if(mode===3){l[i]=tap+feedback*r[n];r[i]=feedback*l[n]}
      if(mode===4){
        const second=i-Math.round(1.5*lag),third=i-Math.round(2.75*lag);
        l[i]=r[i]=tap+feedback*(x[second]||0)+feedback**2*(x[third]||0);
      }
    }
    return [l,r];
  }
  function delayLine([mode,ms,level,repeats],{pluck}){
    const lag=samples(ms);
    const wet=echoes(pluck,mode,lag,repeats/100).map(s=>scale(s,level/100));
    const result=wet.map(s=>combine(pluck,s));
    const curves=[series('Dry',trace(pluck,'db'),'grey',true),series(mode===3?'Left':'Return',trace(wet[0],'db'))];
    if(mode===3)curves.push(series('Right',trace(wet[1],'db'),'rust'));
    const tail=stats(result.map(s=>s.subarray(N/2)));
    return {source:pluck,result,label:'Playback window · 3.2 s',
      plot:timePlot('Path peaks · dBFS',curves,[-72,0],[-60,-40,-20,0]),
      readout:['First repeat '+ms+' ms after source','Last half RMS '+fs(tail.rms)]};
  }
  g.study({
    name:'echo',group:'Echo paths',question:'How do I make echoes fade, darken or bounce across the speakers?',selector:'Repeat route',
    choices:['Single','Feedback','Filtered feedback','Ping-pong','Three taps'],
    controls:[['Echo time/45 550 5/ ms/Delay the first repeat.',285],
      ['Return level/10 100 5/%/Set the first echo against the unchanged source.',70],
      ['Repeat gain/10 85 5/%/Scale each later repeat relative to the preceding one.',65]],
    links:'fx vary delayLine taps',heading:'Choose the feedback path before adjusting its level',
    evidence:'Each delayed sample is read from the same original performance. A feedback path returns some of its previous output to the line, while a tapped line reads selected past inputs directly. Here the dry performance stops halfway into the 3.2 s window. Long tails are cut at the loop boundary. The stereo example sends the first echo left.',
    experiment:'Set the time to 350 ms. Compare the space after the last note. In the feedback treatments, reduce Repeat gain without changing Return level.',
    rows:[
      ['single-echo','Single-tap delay','A delayed copy adds one answer to each source event. A short gap can thicken the note while a longer gap separates it.','A copy too close to the source can color it through interference. This path has no repeat loop.','Follow the second half of the plot and listen for one final reply.','Add one delayed return from the dry signal. Preserve the original timing and disable feedback.','Send one impulse and verify a single repeat at the selected offset and gain, followed by silence.'],
      ['feedback-delay','Feedback delay','Feeding part of each echo into the next creates evenly spaced repetitions with geometric decay.','High feedback can crowd the next phrase. A loop gain at or above unity may fail to decay.','Change Repeat gain and watch the tail after the dry signal ends.','Build a delay with feedback below unity and a separately controlled return level. Preserve the dry signal.','Check adjacent echo ratios and spacing with an impulse. Verify the tail decays and resets cleanly.'],
      ['filtered-feedback','Filtered feedback delay','A low-pass filter in the return loop removes more treble on every trip. Later repeats retreat behind the initial sound.','The filter also changes timing and the first echo here remains unfiltered.','Compare the attack brightness of the first and later replies with plain feedback.','Place a low-pass inside the feedback loop. Keep the first repeat and dry level unchanged.','Check the high-to-low energy ratio on successive repeats and verify stability at the highest return gain.'],
      ['ping-pong-delay','Ping-pong delay','Crossing the feedback paths sends successive echoes to alternate speakers.','The width disappears on mono playback and the first echo can bias one side.','Compare the green and orange traces after the last dry hit.','Cross-feed two delay lines for alternating repeats. Preserve the centered dry signal and decay.','Use a single hit and confirm the left-right order, repeat interval and measured mono sum.'],
      ['multitap-delay','Multi-tap delay','Independent read positions create a deliberate rhythm without an indefinitely repeating loop.','Dense taps can obscure the original pattern. Later positions may land outside a short playback window.','At 400 ms listen for replies after 400, 600 and 1100 ms.','Create an explicit set of delay taps with independent gains. Preserve the source and avoid recursive feedback.','Measure the impulse response. Verify every tap time and gain and check that no additional repeats appear.']
    ],model:delayLine,pair:['single-echo','feedback-delay','One reply or a trail?','Compare the final second with identical first-echo timing and level.']
  });

  function sync([mode,bpm,amount]){
    const beat=60/bpm;
    const interval=[.25,beat/2,beat*.75,beat/3][mode];
    const dry=generate((i,t)=>{
      const u=t%beat;
      return t<2.6?.46*Math.sin(tau*520*u)*Math.exp(-42*u)*clamp(u*2900):0;
    });
    const wet=delay(dry,Math.round(interval*R),amount/100);
    const plot=timePlot('Tap peaks · dBFS',[series('Beat',trace(dry,'db'),'grey',true),series('Echo',trace(wet,'db'))],
      [-56,0],[-50,-35,-20,-5]);
    plot.guides=Array.from({length:Math.ceil(D/beat)},(_,i)=>i*beat);
    return {source:dry,result:combine(dry,wet),label:bpm+' beats per minute',plot,
      readout:['Repeat '+dec(interval*1000)+' ms','Gap '+dec(interval/beat,3)+' beats']};
  }
  g.study({
    name:'sync',group:'Tempo and delay',question:'Why does the echo drift away from the beat when I change tempo?',selector:'Tap timing',
    choices:['Fixed milliseconds','Straight eighth','Dotted eighth','Eighth triplet'],
    controls:[['Tempo/70 180 5/ BPM/One source strike per quarter note.',100],['Echo gain/10 95 5/%/Set the level of the single reply.',60]],
    links:'fx sync',heading:'Use beat fractions for tempo-dependent echoes',
    evidence:'At a tempo measured in quarter notes per minute, one beat lasts 60 divided by BPM seconds. Straight, dotted and triplet eighth-note delays use one half, three quarters and one third of that beat. Fixed timing here is 250 ms. Each setting creates a single reply, making the offset easy to measure.',
    experiment:'At 120 BPM the fixed and straight delays coincide. Increase tempo and compare their positions against the vertical beat marks.',
    rows:[
      ['fixed-delay-time','Fixed-time delay','A delay specified in milliseconds keeps the same absolute separation even when the musical tempo changes.','The reply can move off the rhythmic grid as the song speeds up.','Adjust tempo and follow the gap in beats.','Keep the effect delay fixed in milliseconds across tempo changes. Preserve the dry beat positions.','Measure the impulse offset at two tempi. Confirm constant milliseconds and different beat fractions.'],
      ['eighth-delay','Straight eighth delay','A reply halfway to the next beat fills the offbeat at any tempo.','A regular offbeat can compete with existing accompaniment.','Check that every echo lies halfway between beat guides.','Tie a single echo to one half of the current quarter-note interval. Keep the source on the beat.','Verify the half-beat gap before and after a tempo change and check transitions for discontinuities.'],
      ['dotted-delay','Dotted eighth delay','A reply three quarters of a beat later clusters just ahead of the next strike.','It can collide with a pickup note or sound rushed at a fast tempo.','Compare the short remaining gap to the next beat.','Use a dotted-eighth delay to place a reply near the next beat. Preserve the main pulse.','Confirm a three-quarter-beat offset at several tempi and listen for overlap with pickups.'],
      ['triplet-delay','Triplet eighth delay','An echo one third of a beat later creates a triplet subdivision against the main pulse.','One echo alone leaves the third subdivision empty and can conflict with a straight pattern.','Find the early reply inside each beat.','Derive an eighth-triplet tap from one third of a quarter-note beat. Preserve the original accent pattern.','Check the tap fraction at multiple tempos and verify it lands on the intended subdivision.']
    ],model:sync
  });

  // One first-order all-pass stage per state entry. Four in series make
  // a moving phase turn. The dry path exposes it as frequency notches.
  function phaseStage(x,a,states){
    for(let k=0;k<states.length;k++){
      const y=a*x+states[k];states[k]=x-a*y;x=y;
    }
    return x;
  }
  function motion([mode,rate,percent],{music}){
    const d=percent/100;
    const left=empty(),right=empty(),a=empty(),b=empty(),states=new Float64Array(4);
    for(let i=0;i<N;i++){
      const t=i/R,osc=Math.sin(t*tau*rate),x=music[i];
      if(mode===0){
        a[i]=1-d*(1-osc)/2;
        left[i]=right[i]=x*a[i];
      }else if(mode===1){
        const angle=(1+d*osc)*pi/4;
        a[i]=Math.cos(angle);b[i]=Math.sin(angle);
        left[i]=a[i]*x;right[i]=b[i]*x;
      }else if(mode===2){
        a[i]=5+3*d*osc;
        left[i]=right[i]=read(music,i-R*a[i]/1000);
      }else if(mode===3){
        a[i]=16+6*d*osc;b[i]=24+4*d*Math.sin(t*tau*rate*1.17+.8);
        left[i]=.6*x+.4*read(music,i-R*a[i]/1000);
        right[i]=.6*x+.4*read(music,i-R*b[i]/1000);
      }else if(mode===4){
        a[i]=3+2.7*d*osc;
        left[i]=right[i]=.5*(x+read(music,i-R*a[i]/1000));
      }else{
        const f=850*2**(d*2*osc),k=Math.tan(pi*f/R);
        a[i]=f;
        left[i]=right[i]=.5*(x+phaseStage(x,(k-1)/(k+1),states));
      }
    }
    const dual=mode===1||mode===3;
    const ys=[[0,1.05],[0,1.05],[0,9],[0,30],[0,6],[0,3600]][mode];
    const ticks=[[0,.25,.5,.75,1],[0,.25,.5,.75,1],[0,3,6,9],[0,10,20,30],[0,2,4,6],[0,1200,2400,3600]][mode];
    const curves=[series(dual?'Left':'Modulation',trace(a))];
    if(dual)curves.push(series('Right',trace(b),'rust',true));
    return {source:music,result:[left,right],label:'Modulation · '+dec(rate)+' Hz',
      plot:timePlot(mode<2?'Amplitude gain':mode<5?'Delay · ms':'Stage frequency · Hz',curves,ys,ticks),
      readout:['Cycle '+dec(1000/rate,0)+' ms','Depth '+percent+'%']};
  }
  g.study({
    name:'motion',group:'Movement in a sustained sound',question:'What is moving when a track swells, wobbles or swirls?',selector:'Modulation target',
    controls:[['Modulation speed/0.1 6 0.1/ Hz/Set the primary oscillator frequency.',.8],
      ['Depth/5 100 5/%/Set the excursion within each effect’s range.',75]],
    links:'vary mod fx allpass',heading:'Change one property periodically',
    evidence:'Tremolo changes amplitude. Stereo panning moves energy between channels. A varying delay changes playback pitch. Mixing copies with different delays creates shifting interference. A phaser instead combines the original with a chain of four all-pass stages. The curves show active controls over time. Short delays use linear interpolation.',
    experiment:'Set the speed to 1 Hz. Follow one full cycle in the plot while listening to each technique. Increase speed and compare which treatments affect pitch.',
    rows:[
      ['tremolo','Tremolo','A repeating gain change makes the level swell and recede while the source timing stays fixed.','Deep modulation can hide quiet notes. At high speeds the gain changes can add audible sidebands.','Track the gain dips against the uniform beat.','Modulate amplitude with a periodic unipolar gain. Preserve source duration and channel balance.','Measure the modulation period and gain bounds. Confirm identical gain on both channels and no sample displacement.'],
      ['auto-pan','Auto-pan','Complementary gains repeatedly move the sound across the stereo field.','A summed speaker weakens the movement and may introduce a level variation.','Watch one side gain as the other falls.','Animate an equal-power pan with controllable rate and depth. Preserve the source audio.','Check both edges, central balance and summed squared gains. Compare headphones with a mono fold.'],
      ['delay-vibrato','Delay vibrato','Reading from a moving point in a delay line varies pitch. A changing delay produces the strongest pitch movement when its slope is steep.','Large depth or a fast rate can sound seasick. A fixed delay also adds latency.','Listen around the steep sections of the delay curve.','Use a modulated delay without the dry path for pitch vibrato. Keep the delay positive and smoothly interpolated.','Run a steady tone and check the pitch excursion, cycle length and absence of read discontinuities.'],
      ['chorus','Chorus','Two slightly different moving delays mix with a stable original. Their changing pitch and timing suggest several players.','Deep offsets can blur attacks and change the mono sum.','Compare the differently moving delay traces and listen to the stereo spread.','Blend separate gently modulated copies around a clean center. Preserve the original attack.','Check the two modulation rates, delay bounds and stereo width. Fold to mono and listen for excessive cancellations.'],
      ['flanger','Flanger','A very short moving delay mixes with the dry sound. The regularly spaced cancellations sweep through the spectrum.','Even without a feedback loop a deep sweep can hollow out the source.','Slow the movement and listen for a moving metallic comb.','Blend a short variable delay with the dry source. Preserve the dry timing and keep the delay above zero.','Freeze the delay at two points and measure notch spacing. Resume the sweep and check interpolation smoothness.'],
      ['phaser','Phaser','A moving chain of all-pass filters changes phase. Adding its output to the original creates moving dips with nonuniform spacing.','A wet-only all-pass path can lose the characteristic notches. Rapid sweeps can dominate the phrase.','Follow the stage frequency and compare the swirl with the flanger.','Sweep a chain of stable all-pass filters and mix it with the original. Preserve the dry path and bound the sweep.','Compare wet-only and blended frequency responses at a fixed setting. Verify the notches move smoothly when the sweep resumes.']
    ],model:motion
  });
  g.inactive=(s,v)=>s.mixKind==='echo'&&v[0]===0?{3:'A single echo has no later repeats.'}:{};
  g.effects={echoes,phaseStage};
})();

(() => {
  'use strict';
  const g=window.guide;
  const {R,N,D,db,gain,dec,fs,level,clamp,samples,empty,generate,combine,scale,delay,stats,series,ramp,trace,timePlot}=g.signal;

  // Sparse comb, parallel bank, then a lossless 4-way Hadamard junction
  // with attenuation proportional to each line's transit time.
  function tail(x,t60,mode){
    const lengths=[1237,1543,1789,2081];
    const buffers=lengths.map(n=>empty(n)),out=empty(x.length);
    const gains=lengths.map(n=>10**(-3*n/(R*t60)));
    const [a,b,c,d]=buffers,[na,nb,nc,nd]=lengths,[ga,gb,gc,gd]=gains;
    const dull=mode===3?.72:0;
    let u=0,v=0,w=0,z=0;
    for(let i=0;i<x.length;i++){
      const ia=i%na,ib=i%nb,ic=i%nc,id=i%nd;
      const A=a[ia],B=b[ib],C=c[ic],E=d[id];
      if(mode===0){
        out[i]=A;a[ia]=x[i]+A*ga;continue;
      }
      out[i]=(A+B-C+E)*.5;
      if(mode===1){
        a[ia]=x[i]*.5+A*ga;b[ib]=x[i]*.5+B*gb;
        c[ic]=-x[i]*.5+C*gc;d[id]=x[i]*.5+E*gd;
      }else{
        u=dull*u+(1-dull)*A*ga;v=dull*v+(1-dull)*B*gb;
        w=dull*w+(1-dull)*C*gc;z=dull*z+(1-dull)*E*gd;
        a[ia]=.5*(x[i]+u+v+w+z);b[ib]=.5*(x[i]+u-v+w-z);
        c[ic]=.5*(-x[i]+u+v-w-z);d[id]=.5*(x[i]+u-v-w+z);
      }
    }
    return out;
  }
  // Estimate the time for a 60 dB decay using the slope from -5 to -25 dB.
  // This is an illustration of decay analysis on a known, noise-free impulse.
  function decay(impulse){
    const energy=new Float64Array(impulse.length);
    let sum=0;
    for(let i=impulse.length-1;i>=0;i--){sum+=impulse[i]**2;energy[i]=sum}
    let sx=0,sy=0,sxx=0,sxy=0,count=0,density=0;
    const curve=[];
    for(let i=0;i<energy.length;i++){
      const x=i/R,y=10*Math.log10(Math.max(1e-14,energy[i]/Math.max(1e-16,sum)));
      if(i%240===0)curve.push([x,y]);
      if(y<=-5&&y>=-25){sx+=x;sy+=y;sxx+=x*x;sxy+=x*y;count++}
      if(i>=R*.2&&i<R*.3&&Math.abs(impulse[i])>1e-7)density++;
    }
    const slope=(count*sxy-sx*sy)/(count*sxx-sx*sx);
    return {curve,density,t20:slope<0?-60/slope:null};
  }
  function reverb([mode,t60,amount],{pluck}){
    const probe=empty();probe[0]=1;
    const imp=tail(probe,t60,mode),measure=decay(imp);
    const wet=tail(pluck,t60,mode);
    const result=combine(pluck,wet,1,amount/100);
    return {source:pluck,result,label:'Nominal tail '+dec(t60)+' s',
      plot:timePlot('Impulse decay · dB',[
        series('Local peak',trace(imp,'db',240),'grey',true),series('Energy left',measure.curve)
      ],[-80,1],[-80,-60,-40,-20,0]),
      readout:['Slope estimate '+(measure.t20?dec(measure.t20,2)+' s':'unavailable'),measure.density+' active samples · 200–300 ms']};
  }
  g.study({
    name:'reverb',group:'Building a reverb tail',question:'How do discrete echoes turn into a wash of room sound?',selector:'Delay network',
    choices:['Single comb','Comb bank','Feedback network','Damped network'],
    controls:[['Decay target/0.3 2.4 0.1/ s/Set the nominal time to lose 60 dB in a delay path.',1.4],
      ['Return level/10 100 5/%/Scale the audible wet tail after the network.',65]],
    links:'delayLine fdn verb rt',heading:'More paths change density as well as length',
    evidence:'Each loop gain is ten raised to minus three times the travel time divided by the decay target. The network scatters returns among four unequal delays. The chart measures a unit impulse before return trim. Green integrates remaining energy backward. The estimate extends a straight fit between −5 and −25 dB to 60 dB. The activity count uses an absolute threshold of 0.0000001.',
    experiment:'Set the target to 1.4 s. Compare the number of active samples from 200 to 300 ms. Listen after the dry notes stop. The sparse tail can have a similar fitted slope to a dense one.',
    rows:[
      ['feedback-comb','Feedback comb reverb','One short recirculating delay rings on a fixed grid. Its repeated peaks make the tail sound pitched.','A decay time alone cannot make one delay resemble a diffuse room.','Compare the repeated spikes and staircase of remaining energy.','Build one stable feedback comb with a requested decay time. Keep the dry path separate.','Measure the impulse spacing and loop gain. Verify the decay rate and check that all feedback dies away.'],
      ['parallel-combs','Parallel comb bank','Several unequal delays produce different repeat grids. Their sum has more events than a single loop.','Each branch can still reveal regular ringing, especially on short percussion.','Compare the first 300 ms against one comb.','Use parallel unequal delays with a common decay target. Preserve input gain and normalize the combined return.','Check individual branch spacing and attenuation. Measure the combined tail and listen for persistent pitched repeats.'],
      ['feedback-delay-network','Feedback delay network','Mixing delay outputs before they recirculate creates paths with many combinations of lengths. The echoes build up into a denser tail.','A small network can still sound metallic. Stable gain and mixing matter as much as the number of delays.','Compare the active sample count and smoothness of the green decay curve.','Route unequal delays through an energy-preserving feedback matrix and apply controlled losses. Keep the direct path unchanged.','Impulse-test the return for stability, echo density and fitted decay. Check several target times.'],
      ['reverb-damping','High-frequency damping','A low-pass in each feedback path takes more high-frequency energy away with every circulation. The tail darkens as it decays.','The broadband decay estimate can shorten even when the low-frequency target stays fixed.','Listen to the brightness of the final chime and compare the fitted slope.','Damp treble inside the reverb feedback paths. Preserve the direct attack and low-frequency decay target.','Measure high- and low-band decay separately. Check stability and listen after the source stops.']
    ],model:reverb
  });

  function treatment([mode,ms,amount],{pluck}){
    const start=samples(550),x=delay(pluck,start);
    const shifted=mode===3?delay(tail(x.slice().reverse(),1.15,2).reverse(),-samples(ms)):delay(tail(x,1.15,2),samples(ms));
    const env=g.dynamic.detect(x,false,10);
    let opened=-N;
    const gate=empty(),dips=g.dynamic.dynamicGain(env,n=>Math.max(-24,g.dynamic.knee(n,-36,8)),3,150);
    for(let i=0;i<N;i++){
      if(env[i]>-21)opened=i;
      gate[i]=clamp(1-(i-opened-samples(135))/samples(15));
    }
    const wet=generate(i=>shifted[i]*amount/100*(mode===1?gate[i]:mode===2?gain(dips.changes[i]):1));
    return {source:x,result:combine(x,wet),label:mode===3?'Return leads by '+ms+' ms':'Added gap '+ms+' ms',
      plot:timePlot('Path peaks · dBFS',[series('Dry',trace(x,'db'),'grey',true),series('Reverb',trace(wet,'db'))],
        [-72,0],[-60,-40,-20,0]),
      readout:['Wet RMS '+fs(stats(wet).rms),'After 2.2 s '+fs(stats(wet.subarray(samples(2200))).rms)]};
  }
  g.study({
    name:'returns',group:'Shaping a reverb return',question:'How can I hear a spacious tail without burying the attacks?',selector:'Return treatment',
    choices:['Pre-delay','Gate','Duck','Reverse'],
    controls:[['Extra separation/0 120 5/ ms/Add to the network travel time. Reverse shifts earlier.',40],
      ['Return level/10 100 5/%/Scale only the wet signal.',85]],
    links:'returns gating duckVerb reverse',heading:'Decide when the return is allowed to be heard',
    evidence:'The dry sequence begins at 550 ms and finishes around 2.15 s. Each version uses the same four-line network. Pre-delay adds to the first path time. The gate holds for 135 ms after a detected hit and fades over 15 ms. Ducking turns down the tail during strong input. Reverse processes the reversed file, then flips the return back.',
    experiment:'Start with 40 ms of separation. Listen to the dry attacks and the final second. Compare the gate and ducking, then inspect the portion before the first note in reverse.',
    rows:[
      ['reverb-predelay','Reverb pre-delay','Delaying the wet return leaves a short gap where the original attack can speak on its own.','A long gap can sound like a separate echo. It does not shorten the rest of the tail.','Compare the first dry peak with the first green peak.','Delay only the reverb send or return. Preserve the original dry timing and decay settings.','Measure the dry-to-wet onset gap including the reverb’s own latency. Check the last tail still fits the render.'],
      ['gated-reverb','Gated reverb','Opening a return during the hit and closing it soon afterward gives a large early sound with a short ending.','The abrupt ending can feel unnatural. Quiet events may fail to open the gate.','Look at the quiet final second despite the long internal decay.','Gate the reverb return from the dry transient. Preserve the dry strike and use a short closing fade.','Check strong and weak triggers, the hold duration and any clicks as the wet path closes.'],
      ['ducked-reverb','Ducked reverb','The direct part turns down the return while it plays. The tail rises into the gaps as the detector recovers.','A release longer than the gaps can keep the reverb suppressed throughout the phrase.','Compare the final second with gated reverb and listen between strikes.','Side-chain the reverb return from the direct track. Keep the dry signal and room algorithm unchanged.','Check wet gain during each attack, between notes and after the last note. Verify the return recovers without pumping.'],
      ['reverse-reverb','Reverse reverb','Reversing the source, adding a tail and reversing the tail again creates a swell that leads into an event.','It requires future material or an offline render. The beginning can be truncated if there is no lead-in.','Look for green energy to the left of the first gray hit.','Print a reversed reverb on a separate track leading into the cue. Preserve the dry cue’s exact edit point.','Check the buildup, edge fades and dry onset against the original. Make sure the file includes enough pre-roll.']
    ],model:treatment
  });
  Object.assign(g.effects,{tail,decay});
})();
