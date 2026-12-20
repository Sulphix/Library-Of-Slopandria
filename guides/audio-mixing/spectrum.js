(() => {
  'use strict';
  const g=window.guide;
  const {R,N,D,pi,tau,db,gain,dec,fs,clamp,samples,empty,generate,combine,scale,delay,stats,biquad,filter,
    response,sum,mul,magnitude,phasor,sweep,ramp,series,freqPlot,bars}=g.signal;

  function allPass([mode,hz,q],{mix}){
    const c=biquad('all',hz,q),wet=filter(mix,c);
    const out=mode===0?wet:combine(mix,wet,.5,mode===1?.5:-.5);
    function at(f){
      const h=response(c,f);
      return mode===0?h:sum([.5,0],mul([mode===1?.5:-.5,0],h));
    }
    const plot=freqPlot('Magnitude · linear',[
      series('Output',sweep(f=>magnitude(at(f)))),
      series('Phase turn ÷ π',sweep(f=>{const [a,b]=response(c,f);return Math.abs(Math.atan2(b,a))/pi}),'rust',true)
    ],[0,1.05],[0,.25,.5,.75,1]);
    plot.guides=[hz];
    const center=magnitude(at(hz));
    return {source:mix,result:out,label:'All-pass at '+hz+' Hz',plot,
      readout:['Center gain '+(center<.000001?'null':dec(db(center))+' dB'),'Wet phase at center · 180°']};
  }
  g.study({
    name:'allpass',group:'Phase in parallel paths',question:'How can a flat filter create a hole when I blend it back?',selector:'Route',
    choices:['Wet only','Add dry','Subtract wet'],
    controls:[['Phase center/100 6000 50/ Hz/Set the 180 degree crossing.',950],
      ['Q/0.4 8 0.1//A higher Q concentrates the turn in a narrower band.',1.1]],
    links:'allpass cook phase',heading:'Magnitude alone cannot predict a sum',
    evidence:'An ideal all-pass filter changes phase while keeping the sinusoidal magnitude at one. The dashed trace shows the absolute principal phase divided by π. At one it opposes the dry component. Both parallel examples use equal half gains. The plotted response is the transfer function before any monitor trim.',
    experiment:'Compare the wet magnitude with the parallel sum. Move the center and see the notch follow it. Change Q to alter the width of the turn.',
    rows:[
      ['all-pass','All-pass phase rotation','A filter can move the relative timing of frequency components without boosting or cutting their sustained levels.','A solo sound can change very little. Transients and parallel paths often reveal the difference.','Watch the dashed phase trace move under a flat amplitude line.','Use an all-pass stage to rotate phase in the problem band. Keep sustained levels flat.','Measure magnitude across a sweep and inspect the impulse response. Then check the result against the neighboring path.'],
      ['parallel-cancellation','Parallel phase cancellation','Equal dry and rotated copies oppose one another at the phase center. Together they create a deep rejection.','Unequal path gains or extra latency move or weaken the cancellation.','Find the point where phase reaches one and output reaches zero.','Trace phase between the dry and processed paths. Preserve their intended weights while resolving the unwanted null.','Sweep the summed output, then solo each path. Verify that a dip appears only when the two paths interact.'],
      ['phase-difference','Phase difference signal','Subtracting the rotated copy keeps the bands where the paths disagree. The strongest difference is at the phase center.','A residual can reflect timing alone, even when both paths have identical magnitude response.','Watch the center become a peak when the wet polarity flips.','Audition half the difference between aligned dry and wet paths. Keep the delivery mix untouched.','Check a matched bypass for a null. Add a known phase turn and verify the residual peaks in the intended band.']
    ],model:allPass
  });

  function split([mode,hz,lag],{mix}){
    const lo=biquad('low',hz),hi=biquad('high',hz),sign=mode===2?-1:1;
    const pass=(x,c)=>mode===0?filter(x,c):filter(filter(x,c),c);
    const a=pass(mix,lo),b=delay(pass(mix,hi),lag,sign);
    const at=(f,c)=>{const h=response(c,f);return mode===0?h:mul(h,h)};
    const joined=f=>sum(at(f,lo),mul(at(f,hi),phasor(sign,lag,f)));
    const curve=sweep(f=>db(magnitude(joined(f))));
    curve.push([hz,db(magnitude(joined(hz)))]);curve.sort((x,y)=>x[0]-y[0]);
    const plot=freqPlot('Crossover gain · dB',[
      series('Low',sweep(f=>db(magnitude(at(f,lo)))),'grey',true),
      series('High',sweep(f=>db(magnitude(at(f,hi)))),'rust',true),
      series('Sum',curve)
    ],[-45,9],[-42,-30,-18,-6,0]);
    plot.guides=[hz];
    const n=magnitude(joined(hz));
    return {source:mix,result:combine(a,b),label:hz+' Hz split',plot,
      readout:['Sum at split '+(n<1e-5?'null':dec(db(n))+' dB'),'High band '+lag+' samples late']};
  }
  g.study({
    name:'split',group:'Band crossovers',question:'Why does the bass vanish at the crossover between two paths?',selector:'Crossover',
    choices:['Butterworth pair','Linkwitz-Riley 4','Reversed high band'],
    controls:[['Split/100 3600 50/ Hz/Divide the low and high bands.',1200],
      ['High path lag/0 24/ samples/Delay the high band before adding.',0]],
    links:'cross cook butter',heading:'Add the complex responses, including delay',
    evidence:'The two-pole Butterworth pair is about −3 dB per band at the split, with opposite phase there. A fourth-order Linkwitz–Riley pair cascades two Butterworth sections per path. At zero relative lag both bands meet at about −6 dB in phase. The demo sums electrical signals. Real drivers and rooms add their own responses.',
    experiment:'At zero lag switch between the second and third treatments. Then delay the high band by a few samples. Watch the green sum near the split.',
    rows:[
      ['butterworth-split','Butterworth band split','Two individually smooth, second-order bands can oppose each other where they meet. The combined level depends on phase.','A flat sum requires a compatible crossover design and alignment. The example uses matching output polarity.','Find the deep hole where the two dashed bands meet.','Inspect both branches of a second-order Butterworth crossover. Preserve the split frequency and report the summed response.','Measure the branch magnitudes and relative phase at the split. Compare the direct sum with a phase-aligned design.'],
      ['linkwitz-riley','Linkwitz–Riley crossover','At an aligned fourth-order split the two half-amplitude contributions add in phase. Their sum has flat magnitude.','Flat magnitude does not imply flat phase. Relative path delay can spoil the match.','Set lag to zero for the flat sum, then move it one sample at a time.','Use matched fourth-order Linkwitz–Riley branches at the chosen split. Keep path latency aligned.','Verify both branches are about 6 dB down at the split, with a flat in-phase sum. Repeat after any branch processing.'],
      ['crossover-polarity','Crossover polarity error','Inverting one matched band makes the two branches cancel near the frequency where their levels agree.','Flipping polarity cannot correct a general time delay over a wide band.','Toggle the reversed band at zero lag and watch the center null.','Check high and low branch polarity while keeping crossover coefficients and delays fixed.','Inject a sweep and verify a deliberate polarity reversal creates a null. Restore polarity, then test relative delay separately.']
    ],model:split,pair:['crossover-polarity','linkwitz-riley','Polarity at the split','Compare the sum at the split with zero relative lag.']
  });

  function carve([mode,hz,cut],{key,bell,bass}){
    const backing=combine(key,bass,1.7,.45),lead=scale(bell,.45);
    const focus=biquad('band',hz,1.3);
    const lift=mode===0?cut:mode===2?cut/2:0;
    const dip=mode===1?cut:mode===2?cut/2:0;
    const a=filter(lead,biquad('bell',hz,1.3,lift)),b=filter(backing,biquad('bell',hz,1.3,-dip));
    const level=x=>db(stats(filter(x,focus)).rms);
    const values=[level(lead),level(backing),level(a),level(b)];
    return {source:combine(lead,backing),result:combine(a,b),label:'Probe band '+hz+' Hz',
      plot:bars('Band-limited RMS · one bell against keys and bass',[
        ['Bell before',values[0],'grey'],['Backing before',values[1],'grey'],
        ['Bell after',values[2],'teal'],['Backing after',values[3],'rust']
      ],-90,0),readout:['Bell relative to backing','Before '+dec(values[0]-values[1])+' · after '+dec(values[2]-values[3])+' dB']};
  }
  g.study({
    name:'carve',group:'Making room in a mix',question:'How do I make the bell readable without just turning up the whole mix?',selector:'EQ placement',
    controls:[['Shared band/250 6000 50/ Hz/Center both the EQ and the measuring probe.',1300],
      ['Contrast/2 16/ dB/Spend the adjustment on the lead, the backing or both.',10]],
    links:'mask perception filters',heading:'Change the competition around a cue',
    evidence:'A louder sound can mask a quieter one nearby in frequency and time. This experiment measures the RMS of two stems through the same band-pass probe before and after shaping. Their level gap is a clue. It is not a threshold for what a particular listener can hear.',
    experiment:'Select a band where the chime is hard to follow. Compare boosting the chime with carving the keys. Match monitoring RMS and listen again.',
    rows:[
      ['lead-boost','Lead-band boost','A bell boost raises selected harmonics of the quiet part, increasing their contrast with the backing.','The sharper lead may consume headroom or become harsh when the backing stops.','Follow the green bar and the final peak.','Lift a narrow region that identifies the lead. Keep the backing and source timing fixed.','Compare the lead in context and alone. Check peak margin and listen for harsh notes outside the dense passage.'],
      ['masking-cut','Masking cut','A dip in the competing instrument can expose a quiet cue without raising the cue itself.','A permanent dip can hollow out the backing when the cue is absent.','The bell stays fixed while the backing changes. Listen between hits too.','Carve a small opening in the competing layer around the cue. Preserve the original cue level.','Check the cue in the busiest section, then mute it and verify the backing still sounds complete.'],
      ['reciprocal-eq','Reciprocal EQ','A smaller lift on one part and a matching cut on another divide the adjustment between two timbres.','The filters act across a range of frequencies. Equal and opposite settings do not guarantee constant bus energy.','Compare how both colored bars move against the two gray references.','Share the contrast adjustment between a lead boost and a backing cut. Keep the overall arrangement intact.','Measure both stems and the summed peak. Compare at matched level with a single larger adjustment.']
    ],model:carve
  });
})();

(() => {
  'use strict';
  const g=window.guide;
  const {R,N,D,pi,tau,db,gain,dec,fs,clamp,samples,empty,generate,combine,scale,stats,series}=g.signal;

  // Direct evaluation at interpolated frequencies keeps the lesson independent
  // of FFT bin indexing. Normalize by window sum to preserve a bin-centered tone.
  function windowAt(kind,i,n){
    const t=2*Math.PI*i/(n-1);
    return kind===0?1:kind===1?.5-.5*Math.cos(t):.42-.5*Math.cos(t)+.08*Math.cos(2*t);
  }
  function analyze(input,window,frequencies){
    const n=input.length,work=new Float64Array(n);
    let sum=0;
    for(let i=0;i<n;++i){
      const w=windowAt(window,i,n);sum+=w;work[i]=input[i]*w;
    }
    return frequencies.map(hz=>{
      // Goertzel recurrence for a single point of the discrete-time spectrum.
      const k=2*Math.cos(tau*hz/R);
      let a=0,b=0;
      for(let j=0;j<n;++j){const t=work[j]+k*a-b;b=a;a=t}
      return [hz,db(2*Math.sqrt(Math.max(0,a*a+b*b-k*a*b))/sum)];
    });
  }
  function spectrum([mode,index,apart]){
    const length=512*2**index;
    const source=generate((i,t)=>.18*clamp(Math.min(t,D-t)*18)*
      (Math.sin(tau*t*440)+.08*Math.sin(tau*t*(440+apart))));
    const excerpt=source.subarray(samples(100),samples(100)+length);
    const curve=analyze(excerpt,mode,Array.from({length:341},(_,i)=>200+2*i));
    return {source,result:source,meterOnly:true,label:length+' samples · '+dec(1000*length/R)+' ms',
      plot:{title:'Amplitude · dBFS',lines:[series('Two tones',curve)],
        xlim:[200,880],ylim:[-105,0],xTicks:[200,320,440,560,680,[880,'880 Hz']],yTicks:[-100,-75,-50,-25,0],guides:[440,440+apart]},
      readout:['Tones at 440 and '+(440+apart)+' Hz','Bin spacing '+dec(R/length,2)+' Hz']};
  }
  g.study({
    name:'window',group:'Spectrum analysis',question:'Why does a spectrum show a skirt of frequencies around one clean tone?',selector:'Analysis window',
    choices:['Rectangular','Hann','Blackman'],
    controls:[['Window size/512,1024,2048,4096,8192//Inspect this many consecutive samples.',2],['Tone spacing/10 180 5/ Hz/Move a second tone roughly 22 dB below the first.',60]],
    links:'spec fft hamming blackman',heading:'Trade nearby detail against leakage',
    evidence:'A finite observation spreads the spectrum of a tone. A taper reduces distant sidelobes while broadening the main lobe. The vertical guides are the true tone frequencies. The curve samples the same windowed transform every 2 Hz for display. A finer plot grid cannot add information to a short recording. The audible signal stays unchanged.',
    experiment:'At 60 Hz spacing, switch windows and locate the weaker line. Shorten the excerpt to 512 samples and see whether the second tone still stands apart.',
    rows:[
      ['rectangular-window','Rectangular window','Giving every sample equal weight keeps a narrow main lobe, but abruptly cutting off the excerpt can spread energy into sidelobes.','An off-bin strong tone can conceal a weak neighbor in those sidelobes.','Follow the ripples away from the stronger line.','Add an untapered spectrum view with the exact observation length visible. Leave the source untouched.','Test a sinusoid both on and between frequency bins. Confirm the bin interval and explain any leakage.'],
      ['hann-window','Hann window','A raised-cosine taper softens the edges of the excerpt. Smaller distant sidelobes can make a weak neighboring tone easier to spot.','The widened central peak can merge close tones when the window is short.','Switch between the first two windows and compare both the skirt and peak width.','Use a Hann window for the diagnostic spectrum. Preserve the audio and compensate amplitude for the window sum.','Measure a known bin-centered tone and compare nearby leakage for a second off-bin tone.'],
      ['blackman-window','Blackman window','A second cosine term suppresses more distant leakage at the cost of a wider central peak.','A heavily tapered short excerpt can conceal the separation of two nearby notes.','Increase window size and check when the weaker peak emerges.','Offer a Blackman analysis window for weak tones near stronger components. Keep the time interval comparable.','Compare sidelobe levels and separation of two known close tones at multiple observation lengths.']
    ],model:spectrum,code:windowAt
  });

  function shape(x,mode,drive){
    const u=x*drive;
    if(mode===0)return Math.min(1,Math.max(-1,u));
    if(mode===1)return Math.tanh(u);
    return Math.tanh(u+.55)-Math.tanh(.55);
  }
  function saturation([mode,drive,wet],{mix}){
    const amount=gain(drive),fraction=wet/100;
    const apply=x=>(1-fraction)*x+fraction*shape(x,mode,amount);
    const out=generate(i=>apply(mix[i]));
    const tone=generate((i,t)=>apply(.5*Math.sin(tau*375*t)),4096);
    const points=analyze(tone,0,Array.from({length:14},(_,i)=>375*(i+1)));
    const bars=points.map(([hz,v])=>[hz/375,v]);
    return {source:mix,result:out,label:'375 Hz sine probe',
      plot:{title:'Harmonics · dBFS',draw(k){
        for(const y of [-80,-60,-40,-20,0]){
          const row=256-(y+80)*1.8;
          k.word(String(y),57,row+4,14,k.ink,550,'right');
          k.line([[68,row],[674,row]],'#dce4df');
        }
        for(const [h,mag] of bars){
          const x=88+(h-1)*43.3,height=clamp((mag+80)*1.8,0,160);
          if(height)k.box(x-12,256-height,24,height,h%2?k.teal:k.rust,3);
          k.word(String(h),x,280,14,k.ink,600,'center');
        }
        k.word('Odd',535,78,15,k.teal,650);k.word('Even',613,78,15,k.rust,650);
      }},
      readout:['Second '+(bars[1][1]<-110?'below −110':dec(bars[1][1]))+' dBFS','Third '+(bars[2][1]<-110?'below −110':dec(bars[2][1]))+' dBFS']};
  }
  g.study({
    name:'saturate',group:'Nonlinear color',question:'Why does one driven track buzz while another sounds rounded?',selector:'Transfer curve',
    choices:['Hard clip','Soft curve','Biased curve'],
    controls:[['Drive/0 24/ dB/Boost the wet input before the curve.',12],
      ['Parallel blend/5 100 5/%/Mix in the driven path alongside the clean one.',70]],
    links:'clip fx',heading:'New partials reveal the transfer curve',
    evidence:'The chart feeds a half-scale 375 Hz sine into the same shaper used on the audible music and measures its first fourteen harmonics. A symmetric odd transfer curve ideally adds only odd harmonics of a pure sine. An offset curve breaks this symmetry. There is no oversampling in these deliberate color examples. High partials can alias.',
    experiment:'Use 100% wet and vary drive. Compare even and odd bars on the test tone. Listen to the separate music signal with Match RMS checked.',
    rows:[
      ['hard-clipper','Hard clipping','A flat ceiling cuts off excursions abruptly. The sharp corners create many upper harmonics.','Strong clipping can alias, flatten attacks and make unrelated tones interact.','Compare the height of the higher odd harmonics with the soft curve.','Apply an intentional hard clip to a parallel effect path. Preserve the dry signal and output headroom.','Measure the transfer ceiling and harmonic spectrum on a sine. Check transients and aliasing at the project rate.'],
      ['soft-saturation','Soft saturation','A smooth curve bends toward its limits. Gradual rounding can reduce the stronger high harmonics of a hard corner.','Driving the curve heavily still produces distortion and can change the apparent loudness.','Lower drive and watch the upper odd bars recede.','Add a smooth symmetric saturation curve with a dry blend. Preserve attack timing and compensate the playback gain.','Inspect a sine spectrum and compare the driven and bypassed music at matched RMS.'],
      ['asymmetric-saturation','Asymmetric saturation','Biasing one side of the curve makes positive and negative swings compress differently, adding even harmonics.','The asymmetry can introduce a nonzero average signal and cost headroom.','Look at the orange even-numbered bars.','Use an asymmetric shaper on the chosen layer. Keep a clean bypass and check the output for DC offset.','Compare positive and negative limits, mean level and even partials of a test sine. Then recheck the full mix.']
    ],model:saturation,code:shape
  });
  g.analysis={analyze,windowAt,shape};
})();
