(() => {
  'use strict';
  const g=window.guide;
  const {R,N,D,db,gain,dec,fs,clamp,samples,empty,generate,combine,scale,delay,stats,biquad,filter,
    series,ramp,trace,bars,timePlot}=g.signal;
  const threshold=['Threshold/-36 -6/ dBFS/Set the detector level at the change of slope.',-20];
  const ratio=['Ratio/1.5 8 0.5/ to 1/Increase the change in slope.',4];
  const release=['Release/10 500 10/ ms/Time constant as gain returns toward unity.',130];
  const pole=ms=>ms>0?Math.exp(-1/(ms*R/1000)):0;
  // Feed-forward design. The peak follower catches the absolute signal
  // immediately and decays with a 12 ms time constant. RMS mode averages power.
  function detect(x,rms=false,ms=12){
    const p=pole(ms),out=empty(x.length);
    let z=0;
    for(let i=0;i<x.length;++i){
      z=rms?p*z+(1-p)*x[i]**2:Math.max(Math.abs(x[i]),z*p);
      out[i]=(rms?10:20)*Math.log10(Math.max(rms?1e-14:1e-7,z));
    }
    return out;
  }
  function knee(x,threshold,ratio,width=0){
    const v=x-threshold;
    if(v<=-width/2)return 0;
    const slope=1/ratio-1;
    return v>=width/2?slope*v:slope*(v+width/2)**2/(2*width);
  }
  function dynamicGain(levels,curve,attack=3,release=100,look=0){
    const a=pole(attack),r=pole(release),offset=samples(look),changes=empty(levels.length);
    let z=0,lo=0,hi=0;
    for(let i=0;i<levels.length;i++){
      const target=curve(levels[Math.min(i+offset,levels.length-1)]);
      const p=Math.abs(target)>Math.abs(z)?a:r;
      z=p*z+(1-p)*target;
      changes[i]=z;lo=Math.min(lo,z);hi=Math.max(hi,z);
    }
    return {changes,lo,hi};
  }
  function apply(x,env){
    const y=empty(x.length);
    for(let i=0;i<x.length;i++)y[i]=x[i]*gain(env.changes[i]);
    return y;
  }
  function transfer(fn,mark){
    return {title:'Output · dBFS',lines:[series('Unity',[[-60,-60],[0,0]],'grey',true),
      series('Settled level',ramp(-60,0,320,n=>n+fn(n)))],
      xlim:[-60,0],ylim:[-66,18],xTicks:[-60,-48,-36,-24,-12,[0,'0 dBFS in']],yTicks:[-60,-40,-20,0,15],guides:[mark]};
  }
  function compression([mode,thresh,ratio],{mix}){
    const fn=x=>knee(x,thresh,ratio,mode?16:0);
    const env=dynamicGain(detect(mix),fn);
    return {source:mix,result:apply(mix,env),label:'Knee width '+(mode?16:0)+' dB',plot:transfer(fn,thresh),
      readout:['Gain at threshold '+dec(fn(thresh))+' dB','Max cut '+dec(-env.lo)+' dB']};
  }
  g.study({
    name:'knee',group:'Compressor curves',question:'How can I ease into compression before a loud note crosses the threshold?',selector:'Threshold transition',
    controls:[threshold,ratio],links:'auComp compress',heading:'Read the curve before listening to the timing',
    evidence:'The diagonal shows equal input and output. Above a hard knee, a 4 to 1 ratio turns 4 dB of excess into 1 dB at steady state. The soft curve uses a 16 dB quadratic transition. Playback uses a peak follower, 3 ms attack and 100 ms release on gain in dB. The graph shows the settled response without makeup gain.',
    experiment:'Set the threshold to −20 and ratio to 4. Read the output for an input of −12 dBFS. Switch knees and compare the bend near the threshold.',
    rows:[
      ['hard-knee','Hard-knee compression','An abrupt change of slope leaves levels below threshold alone and reduces each extra decibel above it.','Fast changes around the threshold can expose the transition. A finite attack can still let peaks through.','Locate the corner where the teal line leaves unity.','Use a hard-knee compressor for a defined threshold. Preserve quiet passages and disable automatic makeup while tuning.','Feed sustained levels just below and above threshold. Verify the ratio after settling and check transient overshoot separately.'],
      ['soft-knee','Soft-knee compression','Bending the curve across a range eases into gain reduction as the signal approaches the threshold.','Some gain reduction starts below the marked threshold. Exact knee conventions differ by processor.','Follow the bend on both sides of the vertical guide.','Round the transition into compression while preserving the upper ratio and release.','Sweep input across the knee. Check continuity, the low-level unity region and the upper slope.']
    ],model:compression,code:knee
  });

  function direction(mode,thresh,ratio,x){
    const quiet=Math.min(0,x-thresh),loud=Math.max(0,x-thresh);
    const delta=mode===0?loud*(1/ratio-1):mode===1?quiet*(1/ratio-1):
      mode===2?quiet*(ratio-1):loud*(ratio-1);
    return Math.max(-18,Math.min(18,delta));
  }
  function directionStudy([mode,thresh,ratio],{mix}){
    const fn=x=>direction(mode,thresh,ratio,x);
    const env=dynamicGain(detect(mix),fn,2,38);
    return {source:mix,result:apply(mix,env),label:'Gain range · ±18 dB',plot:transfer(fn,thresh),
      readout:['Deepest cut '+dec(-env.lo)+' dB','Largest lift '+dec(env.hi)+' dB']};
  }
  g.study({
    name:'direction',group:'Changing dynamic range',question:'Can I bring up quiet details while leaving the loud parts in place?',selector:'Direction',
    controls:[['Threshold/-36 -6/ dBFS/Choose which part of the range changes.',-16],['Ratio/1.5 5 0.5/ to 1/Compress or expand the distance from threshold.',2]],
    links:'expand compress',heading:'Choose the side of the threshold and the direction',
    evidence:'Compression brings levels closer together. Expansion separates them. Upward means adding gain and downward means removing it. In this example the change stops at 18 dB, where the curve resumes a unity slope. A 2 ms attack and 38 ms release smooth the actual gain.',
    experiment:'Keep the threshold fixed. Follow one level below it and one above it through all four curves. Listen with Match RMS checked to compare contrast.',
    rows:[
      ['downward-compression','Downward compression','Reducing the louder excursions makes the performance more even without directly lifting the quietest notes.','Long release can carry reduction into the next quieter note.','The right end bends below the diagonal.','Reduce loud excursions above threshold. Preserve quiet detail and source timing.','Measure the settled response on both sides of threshold and check recovery into the next soft entry.'],
      ['upward-compression','Upward compression','Adding gain below threshold brings subtle detail closer to the loud parts.','Room tone and noise can come up with the wanted detail. A gain cap keeps the quietest region bounded.','The left end rises above the diagonal. Listen to the decays.','Lift quiet passages with bounded upward compression. Keep loud notes at their original level.','Check the noise floor, maximum gain and the level of sustained loud notes.'],
      ['downward-expansion','Downward expansion','Lowering quiet portions farther below the threshold separates them from stronger events.','Faint wanted notes can fall away with the background.','Trace the steeper section below the threshold.','Reduce low-level background with downward expansion. Preserve the attacks and audible note endings.','Measure attenuation at two low input levels and listen for tails disappearing prematurely.'],
      ['upward-expansion','Upward expansion','Lifting the part above threshold increases the contrast of louder accents.','The larger peaks can exceed the remaining headroom even without raising the quiet material.','Watch the upper branch cross the zero line.','Increase accent contrast with bounded upward expansion. Keep the low-level body unchanged.','Measure peak margin, confirm the maximum boost and check that softer sustained notes retain their level.']
    ],model:directionStudy,code:direction
  });

  function timing([mode,attack,tail],{mix}){
    const detector=detect(mix,mode===1),fn=x=>knee(x,-24,5);
    const env=dynamicGain(detector,fn,attack,tail,mode===2?12:0);
    const target=generate(i=>fn(detector[i]));
    return {source:mix,result:apply(mix,env),label:'−24 dBFS · 5 to 1',
      plot:timePlot('Gain change · dB',[
        series('Static target',trace(target,'min'),'grey',true),series('Applied',trace(env.changes,'min'))
      ],[-20,0],[-20,-15,-10,-5,0]),readout:['Deepest cut '+dec(-env.lo)+' dB',mode===2?'12 ms preview':'Causal detector']};
  }
  g.study({
    name:'time',group:'Compression timing',question:'Why does the first hit slip past my compressor?',selector:'Level detector',
    choices:['Peak','RMS','Peak with preview'],
    controls:[['Attack/1 80/ ms/Time constant when gain reduction increases.',11],release],
    links:'compress auComp look',heading:'The detector and gain control both have memory',
    evidence:'The peak follower catches a rising sample immediately and then decays. The RMS detector averages squared samples exponentially. Both use a 12 ms time constant before the gain smoother. The preview version reads 12 ms ahead in the stored clip. The dashed trace remains aligned to the original event. These time constants are model choices.',
    experiment:'At 60 ms attack, compare the gain reduction on the first kick. Shorten attack, then lengthen release and inspect the next hit.',
    rows:[
      ['peak-detection','Peak detection','A peak detector reacts to a brief high sample. Attack controls how quickly the requested gain change reaches the audio.','Very fast gain changes can reshape individual waveform cycles. Peak sensing alone does not impose a ceiling.','Compare the gray request and the first applied dip.','Use a peak-sensitive detector to catch the sharpest accents. Preserve the release and the sustained level target.','Compare a short spike with a longer tone at the same peak. Measure the gain path and remaining overshoot.'],
      ['rms-detection','RMS detection','Averaging power gives sustained notes more influence than very brief peaks.','A spike can pass nearly unchanged. The power window adds its own timing to attack and release.','Compare the dashed requests for the narrow hits and the sustained bass.','Choose an RMS detector for steadier level control. Preserve the threshold reference and monitor peaks independently.','Use equal-peak bursts of different duration. Verify that longer bursts move the detector more strongly.'],
      ['compressor-lookahead','Compressor lookahead','Reading the detector ahead of playback lets reduction begin before a spike arrives.','Real-time use adds latency. The earlier reduction can also dim material just before the hit.','Inspect whether the green trace starts dropping ahead of a dashed event.','Add lookahead to the gain detector while keeping the main audio path synchronized with its peers.','Measure total latency and transient overshoot. Check the preceding audio for unintended dips.']
    ],model:timing
  });

  function limitedGains(x,ceiling,releaseMs,lookSamples){
    const y=new Float32Array(x.length);
    const rise=Math.exp(-1000/(48000*releaseMs));
    let g=1;
    for(let i=x.length-1;i>=0;i--){
      const limit=Math.min(1,ceiling/Math.max(1e-10,Math.abs(x[i])));
      g=Math.min(limit,lookSamples?g+1/lookSamples:1);
      y[i]=g;
    }
    g=1;
    for(let i=0;i<x.length;i++){g=Math.min(y[i],1-(1-g)*rise);y[i]=g}
    return y;
  }
  function limiter([mode,cap,tail],{mix}){
    const gs=limitedGains(mix,gain(cap),tail,samples(mode?15:0));
    const out=generate(i=>mix[i]*gs[i]);
    const changes=generate(i=>db(gs[i]));
    return {source:mix,result:out,label:'Ceiling '+cap+' dBFS',
      plot:timePlot('Limiter gain · dB',[series('Applied',trace(changes,'min'))],[-19,0],[-18,-12,-6,0]),
      readout:['Peak after limiting '+fs(stats(out).peak),mode?'15 ms maximum preview':'Immediate clamp']};
  }
  g.study({
    name:'limit',group:'Peak limiting',question:'How can a ceiling catch a spike without a sudden gain jump?',selector:'Gain schedule',
    controls:[['Ceiling/-18 -2/ dBFS/Constrain stored sample magnitudes.',-9],release],
    links:'look truePeak',heading:'Schedule enough reduction at the peak',
    evidence:'Both versions take the smaller of the required gain and the recovering gain. The anticipatory version scans backward first, limiting how fast the gain can fall over a preview of up to 15 ms. These are sample limiters. Reconstruction and later processing can create larger peaks.',
    experiment:'Set the ceiling to −12 dBFS. Compare the slopes at each kick. Increase release and listen for a sustained dip behind the hits.',
    rows:[
      ['sample-limiter','Sample-peak limiter','Reducing gain immediately when a sample crosses the ceiling keeps that sample inside the limit. Release determines how long the cut persists.','An abrupt gain jump can introduce distortion. The sample ceiling does not constrain the reconstructed signal.','Compare the peak reading with the ceiling and inspect how steeply gain falls.','Add a sample limiter with a defined ceiling and smooth recovery. Keep the timing of the original events.','Use isolated and repeated over-range samples. Verify the ceiling and recovery, then measure true peak separately.'],
      ['lookahead-limiter','Lookahead limiter','A preview of upcoming peaks spreads the required reduction across earlier samples. The gain can arrive at its limit more gradually.','Preview adds delay in a live path and may lower nearby sounds before the spike.','Look at the leading slope of each dip against the immediate version.','Schedule attenuation ahead of peaks with bounded lookahead. Preserve the requested ceiling and report added latency.','Verify the largest output sample, inspect gain before a known transient and test path alignment against bypass.']
    ],model:limiter,code:limitedGains
  });
  g.dynamic={detect,knee,dynamicGain,apply,direction,limitedGains,pole};
})();

(() => {
  'use strict';
  const g=window.guide;
  const {R,N,D,db,gain,dec,fs,clamp,samples,empty,generate,combine,scale,stats,biquad,filter,
    series,ramp,trace,bars,timePlot}=g.signal;
  const {detect,knee,dynamicGain,apply,pole}=g.dynamic;
  const threshold=['Threshold/-40 -10/ dBFS/Set the detector threshold.',-26];
  const release=['Release/20 500 10/ ms/Control the recovery of the gain.',140];

  function routing([mode,thresh,tail],{music,kit}){
    const dry=combine(music,kit);
    const compress=(x,detector=x)=>dynamicGain(detect(detector),v=>knee(v,thresh,5),4,tail);
    const a=compress(mode===0?music:dry),b=mode===0?compress(kit):a;
    const wet=mode===0?combine(apply(music,a),apply(kit,b)):apply(dry,a);
    const result=mode===2?combine(wet,dry,.5,.5):wet;
    const curves=mode===0?[series('Music',trace(a.changes,'min')),series('Drums',trace(b.changes,'min'),'rust')]:
      [series('Shared cut',trace(a.changes,'min')),series('Dry branch',[[0,0],[D,0]],'grey',true)];
    if(mode===1)curves.pop();
    const st=stats(result);
    return {source:dry,result,label:mode===2?'50% dry · 50% wet':'Fully processed',
      plot:timePlot('Path gains · dB',curves,[-32,1],[-30,-20,-10,0]),
      readout:['Output RMS '+fs(st.rms),'Crest '+dec(db(st.peak/st.rms))+' dB']};
  }
  g.study({
    name:'buses',group:'Compression routing',question:'Why does a drum hit pull down the entire arrangement?',selector:'Where to compress',
    controls:[threshold,release],links:'parallel mix compress',heading:'Choose which tracks share gain changes',
    evidence:'Each active compressor uses a 5 to 1 ratio and 4 ms gain attack. The independent version measures drums and music separately. The bus version measures their sum. The parallel version combines half of the compressed bus with half of its time-aligned input. There is no makeup gain.',
    experiment:'At a long release, listen just after each kick. Switch between separate processing and a common bus. Then compare the dry blend at matched monitor RMS.',
    rows:[
      ['track-compression','Independent track compression','Separate detectors let the drum and music levels move independently. A drum peak does not directly turn down the keys.','The summed output still needs its own peak check. Independent gain changes can alter the arrangement balance.','Compare the two reduction curves when the loudest kick lands.','Use independent dynamics on drums and music while keeping the main bus linear. Preserve synchronization.','Solo the detector feeds and verify a drum-only spike leaves the music path gain unchanged. Check the combined peak.'],
      ['bus-compression','Bus compression','One gain change acts on the whole group. A strong hit briefly moves every part together.','A dominant drum can make unrelated instruments pump. Several individually quiet parts can also trigger a shared cut.','Listen to the sustained part as the single gain trace dips.','Use one compressor on the selected group. Preserve relative levels within each instant of the group.','Isolate a loud hit and measure the accompanying change on a steady backing tone. Check the release before the next beat.'],
      ['parallel-compression','Parallel compression','Blending the dry signal back into the compressed bus keeps some of the original attack while reducing the overall contrast.','Latency differences between the branches can cause comb filtering. A louder return can bias comparisons.','Compare crest factor with full bus compression. The dry path stays at unity before blending.','Blend an aligned dry branch with a compressed bus. Preserve transients and match the monitoring level for judgment.','Check dry and wet latency, inspect an isolated transient and compare crest factor at equal RMS.']
    ],model:routing
  });

  function sidechain([mode,thresh,tail],{music,kick,bass,bell}){
    const track=combine(music,bass,1,.6);
    const control=mode===0?track:mode===1?kick:filter(track,biquad('high',450));
    const env=dynamicGain(detect(control),x=>knee(x,thresh,7,3),2,tail);
    const out=combine(apply(track,env),kick),source=combine(track,kick);
    const events=trace(control,'db').map(([t,v])=>[t,v-thresh]);
    return {source,result:out,label:'Only the backing changes',
      plot:timePlot('Relative level · dB',[
        series('Key vs threshold',events,'grey',true),series('Backing gain',trace(env.changes,'min'))
      ],[-36,33],[-30,-15,0,15,30]),readout:['Deepest dip '+dec(-env.lo)+' dB','Release '+tail+' ms']};
  }
  g.study({
    name:'key',group:'Side-chain control',question:'How do I make the backing dip exactly when the kick lands?',selector:'Detector feed',
    choices:['Backing itself','External kick','High-passed backing'],
    controls:[threshold,release],links:'side drums duck',heading:'Separate the sound being measured from the sound being changed',
    evidence:'A side chain provides the detector signal. The gain still acts on the backing, while the kick travels straight to the output. The gray line is the detector feed peak per display column relative to threshold. A peak follower and gain smoothing then drive the teal line. Filtering the detector does not directly filter the audible backing.',
    experiment:'Select External kick and set release to 400 ms. Trace the backing dip through the next notes. Shorten it to 50 ms, then compare the two internal detector paths.',
    rows:[
      ['internal-detector','Internal detector','The backing controls its own level. A strong bass note can trigger a dip even without a separate cue.','The compressor cannot tell which backing event matters to the listener.','Find dips that follow the notes between kicks.','Drive the backing compressor from the backing itself. Preserve the separate percussion path.','Mute the percussion and verify that the gain trace stays unchanged. Check the strongest bass notes for overreaction.'],
      ['sidechain-ducking','Side-chain ducking','The kick triggers a brief drop in the backing. The two parts can share space without permanently lowering the music.','A long release can hide the following note. A missing trigger leaves the backing unattenuated.','Watch the teal dips under the kick peaks. Shorten the recovery and listen between hits.','Route the kick to the backing compressor’s detector. Preserve the direct kick level and let the backing recover between beats.','Bypass the trigger without removing the audible kick. Check that ducking stops, then measure recovery before the next hit.'],
      ['sidechain-filter','Side-chain high-pass','Removing low frequencies from the detector makes the compressor less sensitive to sustained bass while still turning down the full backing.','Uncontrolled bass peaks can remain. This treatment cannot reduce a single frequency band independently.','Compare the gray trigger trace with the unfiltered backing.','High-pass the detector feed to reduce bass-driven pumping. Preserve the full-band audible signal path.','Test with low and high tones at the same peak. Verify the low tone drives less reduction and passes unchanged with gain control bypassed.']
    ],model:sidechain,pair:['internal-detector','sidechain-ducking','Which part controls the dip?','Compare the gain under kicks and the notes between them.']
  });

  function gate([mode,thresh,releaseMs],{room,bell,key}){
    const x=combine(combine(bell,key,.91,.11),room,1,1.8);
    const detector=detect(x,false,3),attack=pole(1.5),release=pole(releaseMs);
    const changes=empty(),out=empty();
    let open=false,last=-N,smooth=-42,events=0,openTime=0;
    for(let i=0;i<x.length;++i){
      const on=detector[i]>=thresh;
      const keep=open&&detector[i]>=thresh-(mode===1?9:0);
      if(on)last=i;
      const next=on||keep||(mode===2&&open&&i-last<samples(95));
      if(next&&!open)events++;
      open=next;
      if(open)openTime++;
      const target=open?0:-42,p=open?attack:release;
      smooth=p*smooth+(1-p)*target;
      out[i]=x[i]*gain(smooth);changes[i]=smooth;
    }
    return {source:x,result:out,label:'Range 42 dB · attack 1.5 ms',
      plot:timePlot('Gate gain · dB',[series('Applied',trace(changes,'min'))],[-45,0],[-45,-30,-15,0]),
      readout:[events+' openings','Commanded open '+Math.round(openTime/N*100)+'%']};
  }
  g.study({
    name:'gate',group:'Opening and closing a gate',question:'How do I stop a gate chattering on quiet note endings?',selector:'Closing rule',
    controls:[['Open threshold/-54 -18/ dBFS/Raise the threshold above the noise bed.',-30],
      ['Closing time/5 250 5/ ms/Smooth the fall toward the closed gain.',40]],
    links:'gate fx',heading:'Closing later can mean two different things',
    evidence:'A plain gate uses one level for both transitions. Hysteresis lowers the close threshold here by 9 dB. Hold keeps the gate open until the detector has stayed below threshold for 95 ms. The release time smooths the level after a close command. The background noise is synthetic and the closed path retains a small signal.',
    experiment:'Set a threshold near −30 dBFS. Shorten Closing time and compare the number of openings. Follow a tail through the three closing rules.',
    rows:[
      ['noise-gate','Noise gate','Quiet sections are attenuated when the detector drops below threshold. Louder strokes open the path again.','Noise still passes with a wanted sound. A high threshold can cut off softer notes.','Shorten the closing time and listen for tails ending abruptly.','Gate the idle noise between selected events. Preserve the start and decay of wanted events.','Check quiet attacks, the shortest gaps and the closed attenuation. Verify the noise underneath a sustained event remains expected.'],
      ['gate-hysteresis','Gate hysteresis','Using a lower threshold to close than to open prevents repeated switching near the first threshold.','A noisy bed above the lower boundary can keep an already-open gate open.','Lower the opening threshold and watch for long stretches without a closure.','Give the gate distinct open and close thresholds. Preserve the current attack and release.','Sweep the detector slowly up and down. Verify both transitions, then test a fluctuating level between the thresholds.'],
      ['gate-hold','Gate hold','Waiting after the last above-threshold sample bridges brief gaps before release begins.','Too long a hold leaves noise between notes and may join separate events.','Look at the horizontal sections before the gain starts to fall.','Add a retriggerable hold before the gate release. Keep the level thresholds fixed.','Test two events separated by gaps just shorter and longer than the hold. Confirm the timer resets on a new crossing.']
    ],model:gate
  });

  function sibilance([mode,hz,thresh],{air,key,bass}){
    const dry=combine(combine(key,bass,1,.64),air,1,1.65);
    const high=filter(dry,biquad('high',hz)),probe=filter(dry,biquad('band',hz,1.2));
    const envelope=dynamicGain(detect(high),x=>Math.max(-18,knee(x,thresh,7)),1,55);
    const target=[dry,high,probe][mode];
    const out=combine(dry,combine(apply(target,envelope),target,1,-1));
    const rest=z=>stats(filter(z,biquad('low',600))).rms;
    return {source:dry,result:out,label:'Synthetic hiss over keys',
      plot:timePlot('Detector cut · dB',[series('Requested band gain',trace(envelope.changes,'min'))],[-19,0],[-18,-12,-6,0]),
      readout:['Low band change '+dec(db(rest(out)/rest(dry)),2)+' dB','Max cut '+dec(-envelope.lo)+' dB']};
  }
  g.study({
    name:'ess',group:'Selective dynamics',question:'Can I tame sharp consonants without making the whole line dip?',selector:'Where reduction applies',
    controls:[['Band edge/2000 10000 250/ Hz/High-pass the detector and set the moving EQ center.',5500],
      ['Threshold/-42 -12/ dBFS/Set how much high-band energy triggers a cut.',-27]],
    links:'deess dynamic multi',heading:'Keep the detector the same and change what it controls',
    evidence:'Bright synthetic noise marks every fourth note. The same high-pass detector controls all three examples. Split-band processing removes a variable fraction of the high branch. The dynamic EQ version subtracts a scaled band-pass signal around the selected frequency. These simple parallel paths can have phase effects and do not identify speech.',
    experiment:'Listen to the body of the keys under each hiss. Hold threshold fixed while switching treatment. Compare the measured change below 600 Hz.',
    rows:[
      ['wide-deessing','Wide-band de-essing','A bright burst triggers a short gain cut across the entire signal. A consonant and the sound beneath it move together.','The underlying voice or music can dip noticeably if the cut is too strong.','Listen to the low notes as the detector reacts.','Apply a wide-band de-esser keyed by the sibilant range. Preserve the gain between bursts.','Test bright and dark phrases. Check full-band attenuation during the burst and recovery before the next vowel.'],
      ['split-deessing','Split-band de-essing','The detector reduces the high branch while leaving most low-frequency energy in place.','Excessive high-band cuts can dull the phrase or create a lisp. Split design affects recombination.','Compare the change in the low band with the whole-signal treatment.','De-ess only the upper branch. Preserve the body and align the complementary paths.','Confirm flat recombination with no reduction. Measure changes below and above the split on the same sibilant.'],
      ['dynamic-eq','Dynamic EQ','A detector turns a localized cut up and down. Nearby detail outside the moving band can survive the burst.','A fixed center may miss a shifting resonance. A broad detector can also trigger an unnecessary narrow cut.','Move the center and listen for the parts of the hiss that stay.','Apply a bounded dynamic cut around the offending band. Keep the static EQ neutral between triggers.','Measure the response with and without a trigger. Check center attenuation, adjacent frequencies and release.']
    ],model:sibilance
  });
  Object.assign(g.dynamic,{gate,sibilance});
})();
