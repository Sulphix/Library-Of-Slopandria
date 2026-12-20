(() => {
  'use strict';
  const g=window.guide;
  const {R,N,D,pi,tau,db,gain,dec,fs,clamp,samples,empty,generate,combine,scale,delay,stats,biquad,filter,
    response,sum,mul,magnitude,phasor,sweep,ramp,series,freqPlot,bars}=g.signal;
  const magnitudeDb=z=>db(magnitude(z));
  const two=(x,h)=>filter(filter(x,h),h);
  const ticked=(fn,hz)=>[...sweep(fn),[hz,fn(hz)]].sort((a,b)=>a[0]-b[0]);

  function cuts([mode,hz,Q],{mix}){
    const coefficients=biquad(['high','low','band','notch'][mode],hz,Q);
    const audio=filter(mix,coefficients);
    const at=f=>magnitudeDb(response(coefficients,f));
    const plot=freqPlot('Filter gain · dB',[series('Response',ticked(at,hz))],[-48,24],[-48,-24,0,12,24]);
    plot.guides=[hz];
    return {source:mix,result:audio,label:hz+' Hz · Q '+dec(Q,1),plot,
      readout:['At half frequency '+dec(at(hz/2))+' dB','At twice '+dec(at(hz*2))+' dB']};
  }
  g.study({
    name:'pass',group:'Passing and rejecting bands',question:'How can I lose the rumble without dulling the chimes?',selector:'Filter shape',
    controls:[['Frequency/50 8000 50/ Hz/Move the marked frequency through the mix.',750],
      ['Q/0.4 8 0.1//Higher Q adds resonance at a cutoff or narrows a band.',.7]],
    links:'cook filters',heading:'Choose the side of the band to keep',
    evidence:'These are second-order biquads from the W3C Audio EQ Cookbook. The band-pass version peaks at unity. Near Q of 0.707 a single high-pass or low-pass is about 3 dB down at its marked frequency. At higher Q a cutoff can also boost a narrow region. The plot is the filter response, independent of how much music is present there.',
    experiment:'Set the frequency near 750 Hz. Listen to the kick and the bright hat while switching shapes. Then increase Q and inspect the response around the guide.',
    rows:[
      ['high-pass','High-pass filter','Rolling off the low end can remove rumble while keeping upper harmonics and attacks.','A cutoff that reaches the wanted bass removes weight. High Q can introduce a new low-frequency bump.','Lower the cutoff toward the kick until its body returns.','High-pass the unwanted low end. Preserve the lowest intended note and its attack.','Compare the filtered passband and stopband on a sweep. Listen to the lowest notes in the full mix.'],
      ['low-pass','Low-pass filter','Rolling off upper frequencies makes the sound darker while leaving low fundamentals in place.','Excessive filtering removes attack cues and can make separate parts harder to identify.','Move the guide left and listen for the hat to disappear.','Low-pass the abrasive high end while keeping the low-frequency timing and dynamics intact.','Compare at matched level using material with both transients and sustained tones. Check for resonance at the cutoff.'],
      ['band-pass','Band-pass filter','Passing a region between two rolloffs isolates the body of a sound or narrows it to a thin layer.','High Q can make one note ring. A band useful in isolation can disappear in the mix.','Raise Q and follow the narrowing peak around the guide.','Isolate a defined frequency band for the effect layer. Preserve the dry track on its own path.','Sweep across the center and verify both rolloffs, center gain and the decay after a short impulse.'],
      ['notch-filter','Notch filter','A deep, narrow rejection can remove a steady whistle while sparing nearby frequencies.','A fixed notch misses drifting noise. It can also cut a desired note that crosses the same frequency.','Raise Q, then move the notch near a recurring bell partial.','Place a narrow notch at the measured interference frequency. Preserve neighboring harmonics and the source timing.','Use a steady test tone plus two nearby tones. Measure rejection and adjacent loss, then check drift over time.']
    ],model:cuts,code:biquad
  });

  function tones([mode,hz,amount],{mix}){
    const h=mode===3?[biquad('shelfLow',hz,1,-amount/2),biquad('shelfHigh',hz,1,amount/2)]:
      [biquad(['bell','shelfLow','shelfHigh'][mode],hz,.86,amount)];
    const out=h.reduce(filter,mix);
    const at=f=>magnitudeDb(h.reduce((z,c)=>mul(z,response(c,f)),[1,0]));
    const plot=freqPlot('Tonal balance · dB',[series('Response',ticked(at,hz))],[-18,18],[-18,-9,0,9,18]);
    plot.guides=[hz];
    return {source:mix,result:out,label:'Anchor '+hz+' Hz',plot,
      readout:['At 80 Hz '+dec(at(80))+' dB','At 8 kHz '+dec(at(8000))+' dB']};
  }
  g.study({
    name:'tone',group:'Tonal balance',question:'Should I lift one band or brighten everything above it?',selector:'Tone control',
    controls:[['Anchor/100 6000 50/ Hz/Set a bell center, shelf midpoint or tilt pivot.',1000],
      ['Change/-15 15/ dB/Tilt divides the change between two opposite shelves.',9]],
    links:'cook filters',heading:'Listen beyond the frequency you selected',
    evidence:'A bell returns toward unity on both sides. A shelf approaches a different fixed gain at one end. These shelves use slope parameter one. The tilt is a deliberate combination of two opposing half-gain shelves. Other tilt designs may distribute their change differently.',
    experiment:'Set the anchor to 1 kHz and change to +9 dB. Compare the gain at 80 Hz and 8 kHz. Reverse the sign and inspect the pivot.',
    rows:[
      ['bell-eq','Bell EQ','Raising or lowering a localized band can bring a detail forward or tame one resonant region.','A fixed center may favor one note and miss the next. Boosting also consumes headroom.','Find the peak near the anchor and both ends returning to zero.','Apply a parametric bell around the identified detail. Preserve the bass and high-frequency balance outside the band.','Check the gain at center and on both sides. Listen across several notes at matched output level.'],
      ['low-shelf','Low shelf','A low shelf shifts the bass broadly while approaching a flat gain at the bottom.','Boosting the shelf can raise unwanted vibration along with the instruments.','Listen to the kick and inspect the low-frequency plateau.','Use a low shelf to adjust overall weight below the chosen transition. Keep the high end unchanged.','Measure the low plateau and retained treble. Check output headroom with the strongest bass event.'],
      ['high-shelf','High shelf','A high shelf changes a wide region of detail above a transition, including the air above the notes.','It also raises hiss and sharp consonants when present.','Listen for the hat after the bell and inspect the right edge of the graph.','Adjust a broad high shelf while preserving low mids and the original attack timing.','Compare the top plateau with the untouched low band and check bright transients at equal monitoring level.'],
      ['tilt-eq','Tilt EQ','Opposing shelves shift emphasis from dark to bright around a nearly stationary pivot.','Balanced gains on paper can still change loudness if one side contains more energy.','Check where the curve crosses zero as the sign changes.','Tilt the overall color around a fixed pivot. Preserve the central gain and the source dynamics.','Measure both extremes and the pivot. Compare perceived brightness after matching levels.']
    ],model:tones
  });

  function phase([mode,hz,q],{mix}){
    const h=biquad('low',hz,q);
    function treatment(x){
      if(mode===0)return two(x,h);
      if(mode===1)return filter(filter(x,h).reverse(),h).reverse();
      return two(x.slice().reverse(),h).reverse();
    }
    const imp=empty(4096);imp[2048]=1;
    const wave=treatment(imp),size=stats(wave);
    const around=Math.round(clamp(R/hz*1.35,20,280));
    const ticks=[-around, -Math.round(around/2),0,Math.round(around/2),[around,'+'+around+' samples']];
    let before=0,total=0;
    for(let i=0;i<wave.length;i++){total+=wave[i]**2;if(i<2048)before+=wave[i]**2}
    return {source:mix,result:treatment(mix),label:'Impulse · same filter magnitude',
      plot:{title:'Relative amplitude',lines:[series('Filtered pulse',ramp(-around,around,2*around,i=>wave[2048+i]/size.peak))],
        xlim:[-around,around],ylim:[-1,1],xTicks:ticks,yTicks:[-1,-.5,0,.5,1],guides:[0]},
      readout:['Energy before impulse '+dec(100*before/total)+'%','Peak offset '+dec((size.at-2048)*1000/R,2)+' ms']};
  }
  g.study({
    name:'phase',group:'Filter timing',question:'Why does a filter change the attack even when its EQ curve matches?',selector:'Processing direction',
    choices:['Two forward passes','Forward and backward','Two backward passes'],
    controls:[['Cutoff/300 5000 100/ Hz/Lower cutoffs spread the response in time.',800],
      ['Resonance Q/0.5 4 0.1//Increase ringing without changing the pass directions.',1.4]],
    links:'zero linear cook',heading:'Move ringing across a transient',
    evidence:'The same low-pass section runs twice. Far from the file edges, two forward passes, a forward and a reversed pass, or two reversed passes have the same magnitude response. They distribute energy at different times. This offline experiment starts each pass at rest. The chart normalizes each impulse response by its own peak.',
    experiment:'Increase Q and locate the first wiggle relative to sample zero. Switch direction, then decide which techniques could run without future samples.',
    rows:[
      ['causal-filter','Causal filtering','A forward filter uses the present and past. Its ringing arrives on the trailing side of a sharp event.','Its frequency-dependent delay can alter a transient or interfere with an unfiltered parallel path.','Follow the impulse from sample zero toward the right.','Filter in the forward direction with no future samples. Preserve the target frequency response.','Run an impulse through the actual streaming path. Verify zero pre-response, time to peak and the passband gain.'],
      ['zero-phase-filter','Zero-phase filtering','A forward pass followed by a reverse pass cancels phase rotation and centers the response on the impulse.','It needs future samples. A response that starts before an attack can create audible pre-ringing.','Compare the two sides of the pulse around sample zero.','For offline processing, use a forward-backward filter and design for its squared magnitude. Preserve event alignment.','Check the impulse for symmetry and the target cutoff for combined gain. Inspect file boundaries and listen for pre-ringing.'],
      ['reverse-filter','Reverse-time filtering','Processing backward places the filter tail ahead of its cause when the file plays forward.','It requires the future part of the recording and can blur anticipation of the beat.','Inspect the negative sample offsets and compare with forward processing.','Render an intentional pre-echo using reversed filtering on a copy. Preserve the original edit points.','Compare magnitude to the forward version and verify that the impulse tail flips direction. Check both file ends.']
    ],model:phase
  });
})();
