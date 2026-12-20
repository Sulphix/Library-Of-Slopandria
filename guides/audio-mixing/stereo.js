(() => {
  'use strict';
  const g=window.guide;
  const {R,N,D,pi,tau,db,gain,dec,fs,level,clamp,samples,empty,generate,combine,scale,delay,stats,biquad,filter,
    response,sum,mul,magnitude,phasor,sweep,ramp,series,trace,timePlot,freqPlot,bars}=g.signal;
  const {detect,dynamicGain,apply,knee}=g.dynamic;
  const rho=r=>r==null?'—':dec(r,2);
  // A rotated stereo scope. Vertical distance is the common component,
  // horizontal distance is the channel difference. Normalize both equally.
  function scope(result,title='Stereo scope · center up, difference across'){
    const [l,r]=result;
    return {title,draw(k,_,data){
      const {line,word,box,oval,c,ink,teal}=k;
      const xx=155,yy=184,rad=88;
      oval(xx,yy,rad,rad,'#ecf5f0','#c8dbd4',1);
      const n=rad/Math.SQRT2;
      for(const sign of [-1,1])line([[xx+sign*n,yy-n],[xx-sign*n,yy+n]],'#aec6bc',1.2);
      word('L',xx-n-16,yy-n+3,14,ink,650,'center');
      word('R',xx+n+16,yy-n+3,14,ink,650,'center');
      line([[xx-rad,yy],[xx+rad,yy]],'#9fbbb1',1.2);
      line([[xx,yy-rad],[xx,yy+rad]],'#9fbbb1',1.2);
      const norm=rad/(2*Math.max(.00001,data.b.peak));
      c.fillStyle='rgba(0,95,84,.34)';
      for(let i=0;i<l.length;i+=13)c.fillRect(xx+(r[i]-l[i])*norm-1,yy-(l[i]+r[i])*norm-1,1.9,1.9);
      const st=data.b;
      [st.left,st.right,st.mid,st.side].forEach((value,i)=>{
        const y=114+i*46;
        word(['Left','Right','Mid','Side'][i],309,y+5,16,ink,650);
        box(369,y-6,184,12,'#e1e9e3',3);
        if(value>1e-4)box(369,y-6,184*clamp((db(value)+75)/81),12,i===3?k.rust:teal,3);
        word(fs(value),680,y+5,15,ink,600,'right',118);
      });
      word('Channel RMS',680,78,15,teal,650,'right');
    }};
  }
  g.stereoScope=scope;
  function linking([mode,thresh,release],{kick,bell,pad}){
    const l=combine(pad,kick,.63,1),r=combine(pad,bell,.63,.74);
    const left=detect(l),right=detect(r);
    const detector=mode===0?left:generate(i=>mode===1?Math.max(left[i],right[i]):
      db(Math.hypot(gain(left[i]),gain(right[i]))/Math.SQRT2));
    const curve=x=>knee(x,thresh,5);
    const a=dynamicGain(detector,curve,3,release),b=mode===0?dynamicGain(right,curve,3,release):a;
    const out=[apply(l,a),apply(r,b)];
    let diff=0;
    for(let i=0;i<N;i++)diff=Math.max(diff,Math.abs(a.changes[i]-b.changes[i]));
    const lines=mode===0?[series('Left',trace(a.changes,'min')),series('Right',trace(b.changes,'min'),'rust',true)]:
      [series('Both channels',trace(a.changes,'min'))];
    return {source:[l,r],result:out,label:'Kick left · bell right',plot:timePlot('Gain change · dB',lines,[-37,0],[-36,-24,-12,0]),
      readout:['Largest L and R gain gap '+dec(diff)+' dB','Left cut up to '+dec(-a.lo)+' dB']};
  }
  g.study({
    name:'link',group:'Stereo dynamics',question:'Why does a centered instrument lurch sideways when a kick lands?',selector:'Link rule',
    choices:['Independent','Maximum','Mean power'],
    controls:[['Threshold/-36 -8/ dBFS/Set the onset of reduction.',-24],['Release/20 450 10/ ms/Control the recovery of the channels.',120]],
    links:'look compress',heading:'Share a gain decision across the stereo pair',
    evidence:'The keys are identical in both channels. The stronger kick enters only the left, while the bell enters the right. With independent detectors, even the common keys can receive different gains. These linked examples use the larger detector level or the mean of their powers, then apply one gain to both channels.',
    experiment:'Lengthen the release. Compare the gain gap with independent and linked paths. Then listen for the right channel dipping under the left kick.',
    rows:[
      ['dual-mono-compression','Independent stereo compression','Separate controls react to the peaks in each channel. A loud event on one side leaves more level available on the other.','Different gains can move a centered sound as the channels recover.','Inspect the gap between the two curves.','Allow independent gain control on two unrelated channels while preserving synchronization.','Feed a signal to one side only and check the opposite gain. Then test a shared center tone for unwanted image movement.'],
      ['stereo-link','Maximum stereo link','The stronger detector sets both gains. A centered part keeps its channel balance through a one-sided peak.','A peak on one side also lowers unrelated material on the other side.','The two gains coincide. Listen to the chime after a left kick.','Link the two channel gains using the stronger detector. Preserve instantaneous stereo ratios.','Check a common tone under alternating hard-panned hits. Verify identical gain values on both channels and check pumping.'],
      ['power-link','Power-averaged link','A shared detector averages channel power. A one-sided hit counts less than the same hit in both channels.','The quieter detector can dilute a strong isolated peak. A separate peak safeguard may be needed.','Compare the largest cut against the maximum link.','Link stereo compression using the mean detector power. Maintain equal gain on the two paths.','Compare one-sided and two-sided equal-amplitude events. Verify the detector level difference and inspect the highest channel peak.']
    ],model:linking
  });

  function panLaw(mode,p){
    if(mode===0)return [1-p,p];
    if(mode===1)return [Math.cos(p*Math.PI/2),Math.sin(p*Math.PI/2)];
    return [Math.min(1,2-2*p),Math.min(1,2*p)];
  }
  function pan([mode,pos,trim],{music}){
    const x=scale(music,gain(trim)),fraction=(pos+100)/200;
    const [a,b]=panLaw(mode,fraction),out=[scale(x,a),scale(x,b)];
    const curve=j=>ramp(-100,100,100,v=>panLaw(mode,(v+100)/200)[j]*gain(trim));
    return {source:music,result:out,label:'Position '+(pos===0?'center':Math.abs(pos)+(pos<0?' left':' right')),
      plot:{title:'Channel gain · linear',lines:[series('Left',curve(0)),series('Right',curve(1),'rust',true)],
        xlim:[-100,100],ylim:[0,1.5],xTicks:[[-100,'L'],[-50,'50'],[0,'Center'],[50,'50'],[100,'R']],yTicks:[0,.5,1,1.5],guides:[pos]},
      readout:['L '+level(a*gain(trim))+' dB   ·   R '+level(b*gain(trim))+' dB','Pair power '+dec(db(Math.hypot(a,b)))+' dB vs edge']};
  }
  g.study({
    name:'pan',group:'Panning a mono track',question:'Why does the level change as a sound moves across center?',selector:'Pan law',
    choices:['Linear','Equal power','Unity center'],
    controls:[['Position/-100 100 5//The guide marks the current left-to-right position.',-25],
      ['Input trim/-18 3/ dB/Scale both channels before panning.',0]],
    links:'pan web',heading:'Choose what stays steady through the center',
    evidence:'The linear law keeps the two gains adding to one. The equal-power law keeps the sum of squared gains at one. The unity-center example holds the nearer side at full level. These are illustrative gain curves. Loudspeaker interference, listening position and room reflections also influence loudness.',
    experiment:'Disable Match RMS. Compare the middle with either edge. Switch laws and read the channel gains at center.',
    rows:[
      ['linear-pan','Linear panning','Complementary gains keep the electrical sum constant. At the center each channel receives half the input amplitude.','Power falls by about 3 dB at center, which can create an audible dip.','Look at both gains where the lines meet.','Pan a mono source with complementary linear gains. Preserve the summed amplitude through the sweep.','Test both edges and center. Confirm the gains sum to one and measure the center power difference.'],
      ['equal-power-pan','Equal-power panning','Sine and cosine gains keep the sum of channel powers steady. Each channel is about 3 dB down at center.','A mono sum can rise at center. Equal electrical power does not guarantee equal perceived loudness.','Move from left through center and check the pair-power reading.','Use an equal-power pan for mono sources. Preserve source timing and avoid extra gain compensation.','Sweep the full range and verify the squared gains sum to one. Check the mono fold separately.'],
      ['unity-center-pan','Unity-center panning','Keeping the nearer channel full and raising the far channel gives both sides the full signal at center.','Two full channels can raise combined power and overload a summed path.','At center compare both output gains with either edge.','Use a unity-center law when the centered source must reach both channels at full level. Preserve edge isolation.','Measure the edge and center outputs, verify the expected power rise and check downstream peak margin.']
    ],model:pan,code:panLaw
  });

  function balance([mode,p,spread],{left,right}){
    const s=spread/100,mid=combine(left,right,.5,.5),side=combine(left,right,.5,-.5);
    const l=combine(mid,side,1,s),r=combine(mid,side,1,-s),d=p/100;
    const near=Math.cos(Math.abs(d)*pi/2),far=Math.sin(Math.abs(d)*pi/2);
    const out=d>0?[scale(l,near),combine(r,l,1,mode?far:0)]:[combine(l,r,1,mode?far:0),scale(r,near)];
    const result=stats(out);
    return {source:[l,r],result:out,label:'Stereo input · '+spread+'% width',plot:scope(out),
      readout:['RMS gap '+dec(db(result.left)-db(result.right))+' dB L minus R','Correlation '+rho(result.corr)]};
  }
  g.study({
    name:'balance',group:'Moving a stereo track',question:'Why does a part disappear when I pan a stereo recording?',selector:'Channel routing',
    controls:[['Position/-90 90 5//Move toward the left or right speaker.',65],['Input width/10 220 10/%/Scale the channel difference before the move.',140]],
    links:'pan mix web mid',heading:'Attenuating a channel and moving it give different results',
    evidence:'The left channel contains more bell and the right a delayed key layer. The balance treatment fades the opposite channel. The stereo move also routes part of the fading channel across using sine and cosine gains. Both keep the destination channel in place. The scope plots simultaneous sample pairs with common energy on the vertical axis.',
    experiment:'Move far to the right and follow the bell. Compare the two routing modes, then widen the source and check both output peaks.',
    rows:[
      ['stereo-balance','Stereo balance','Turning down one channel shifts the apparent balance while keeping the other channel untouched.','Details present only in the quieter channel can be lost.','Move right and listen for the left bell receding.','Use a stereo balance control to attenuate the far side. Preserve the other channel without crossfeed.','Inject distinct tones on the two sides. Verify which tone fades and confirm no tone crosses channels.'],
      ['stereo-pan','Stereo panning','Moving the far channel toward the near speaker keeps its unique details in the output as the image narrows.','Adding the two paths can raise peaks or cause partial cancellation.','Move right and compare the bell with the balance treatment.','Move a stereo source by repanning the far channel toward the near one. Preserve both musical parts and allow summing headroom.','Verify both stems remain audible near a hard edge. Check the centered state, channel peaks and mono sum.']
    ],model:balance
  });

  function width([mode,hz,amount],{left,right,bass}){
    const l=combine(left,bass,1,.54),r=combine(right,bass,1,-.38);
    const mid=combine(l,r,.5,.5),side=combine(l,r,.5,-.5);
    const h=biquad(['high','low','band'][mode],hz,.707);
    const altered=scale(filter(side,h),amount/100);
    const out=[combine(mid,altered),combine(mid,altered,1,-1)];
    const m=stats(out);
    return {source:[l,r],result:out,label:'Mid preserved · side filtered',plot:scope(out),
      readout:['Side RMS '+fs(m.side),'Correlation '+rho(m.corr)]};
  }
  g.study({
    name:'width',group:'Width by frequency',question:'How do I keep the bass centered and leave space above it?',selector:'Difference filter',
    choices:['Mono bass','Mono treble','Band focus'],
    controls:[['Boundary/75 2400 25/ Hz/Filter only the left-right difference.',375],
      ['Side gain/0 300 10/%/Zero collapses the image to the mid signal.',150]],
    links:'mid fx corr',heading:'Separate common and different information',
    evidence:'Mid is half the sum of the channels. Side is half their difference. Rebuilding left as mid plus side, and right as mid minus side, preserves the mono average even after side filtering. These second-order filters roll off gradually. The left-right coefficient is the normalized sample dot product over the phrase.',
    experiment:'Choose Mono bass, set Side gain to zero and watch the scope narrow to a vertical line. Increase side gain and check the Mid reading. Compare all three filters.',
    rows:[
      ['mono-bass','Mono bass','Cutting lows from the channel difference leaves the low end mostly common to both channels while upper differences retain width.','Bass that exists only in the difference signal will be attenuated. An unstable low end needs a source check too.','Listen to the centered bass and follow the Side bar as the boundary rises.','Filter low frequencies out of the side component. Preserve the mid signal and the upper stereo detail.','Null the mono average against the original. Measure low-band side energy and check the lowest notes in stereo.'],
      ['mono-treble','Narrow high frequencies','Removing high frequencies from the side component concentrates upper details toward the middle.','A wide low end can still weaken in mono and the top can lose ambience.','Listen to the chimes and watch the difference level fall as the boundary moves down.','Narrow high-frequency ambience with a side low-pass. Preserve mid content and the lower stereo region.','Measure side energy above and below the cutoff and verify the mono average stays unchanged.'],
      ['side-band','Band-limited width','Passing a selected range of the side component keeps stereo separation near the chosen material.','This cannot make a mono-only source wide by itself. Narrow bands can also color off-center details.','Move the boundary from the bass into the upper keys. Compare side level and correlation.','Concentrate stereo separation in a selected frequency band. Preserve the mono sum.','Test a mono input for unchanged output, then sweep an independent side signal and check the width profile.']
    ],model:width
  });

  function fold([mode,ms,dB],{music,hat}){
    const left=combine(music,hat,.8,.83),right=delay(left,samples(ms),gain(dB));
    const original=[left,right],mid=combine(left,right,.5,.5),side=combine(left,right,.5,-.5);
    const out=mode===0?original:mode===1?[mid,mid]:[side,scale(side,-1)];
    const s=stats(original);
    return {source:left,result:out,label:'Input correlation '+rho(s.corr),plot:scope(out),
      readout:['Original mid '+fs(s.mid)+' RMS','Original side '+fs(s.side)+' RMS']};
  }
  g.study({
    name:'fold',group:'Mono compatibility',question:'Why does my wide stereo effect sound hollow on one speaker?',selector:'Monitor path',
    choices:['Delayed stereo','Mono average','Side alone'],
    controls:[['Right delay/0 24 0.25/ ms/Delay a copy in the right channel.',5.5],
      ['Right trim/-18 3/ dB/Adjust the delayed copy before decoding.',0]],
    links:'corr phase mid',heading:'Check the mono average and the discarded difference',
    evidence:'The right channel is a delayed copy. The stereo scope uses a common scale for both axes. Positive correlation near one indicates very similar channels. A single number cannot locate a frequency-specific cancellation. The side-only output sends opposite polarities to the speakers and will vanish on a mono device.',
    experiment:'Set the delay to zero and trim to zero. Side alone should be silent. Restore 5.5 ms, compare the three paths and inspect the mid energy.',
    rows:[
      ['stereo-delay','Delayed stereo copy','A short offset between copies creates timing differences and can spread the apparent source toward one side.','The leading channel can dominate. A later mono sum may lose entire frequency regions.','Increase the delay and watch the vertical trace spread.','Create width from a delayed duplicate while preserving the original undelayed channel.','Compare stereo and mono playback. Check the leading side, correlation and the mono frequency response.'],
      ['mono-fold','Mono fold-down','Averaging left and right reveals exactly what remains when one playback path combines the two channels.','A loudness change alone is ambiguous. Fold coefficients vary among formats and playback systems.','Listen for changes in the notes as the offset moves. The scope becomes vertical.','Add an audition mode for the actual mono fold used by the target device. Preserve the stereo master.','Check equal in-phase channels, opposite-polarity channels and the real delayed material. Document the fold gains.'],
      ['side-solo','Side solo','Listening to half the difference isolates what a simple mono average discards. Identical channels cancel in this view.','The residual is not a separate instrument. Side-only monitoring can be silent in mono.','Set right trim and delay to zero for silence, then change only one.','Offer a side-only diagnostic with polarity-opposed stereo decoding. Keep the delivery mix untouched.','Confirm that equal channels null and the side-only result sums to zero. Return to the full stereo mix for the final judgment.']
    ],model:fold
  });

  function comb([mode,steps,amount],{mix}){
    const blend=gain(amount)*(mode?-1:1);
    const out=combine(mix,delay(mix,steps),.5,blend*.5);
    const spacing=R/steps;
    const at=hz=>db(magnitude(sum([.5,0],phasor(.5*blend,steps,hz))));
    const curve=ramp(0,5000,1000,at);
    for(let f=(mode?0:spacing/2);f<=5000;f+=spacing)curve.push([f,at(f)]);
    curve.sort((a,b)=>a[0]-b[0]);
    return {source:mix,result:out,label:dec(1000*steps/R,2)+' ms delay',
      plot:{title:'Comb response · dB',lines:[series('Summed paths',curve)],xlim:[0,5000],ylim:[-48,6],
        xTicks:[0,[1000,'1k'],[2000,'2k'],[3000,'3k'],[4000,'4k'],[5000,'5k Hz']],yTicks:[-48,-36,-24,-12,0]},
      readout:['Notch spacing '+dec(spacing,0)+' Hz','First dip '+dec(mode?0:spacing/2,0)+' Hz']};
  }
  g.study({
    name:'comb',group:'Copies in one channel',question:'Why does a second microphone turn the sound nasal?',selector:'Delayed path polarity',
    choices:['Same sign','Opposite sign'],
    controls:[['Offset/8 192 2/ samples/Change the path difference at 48 kHz.',48],
      ['Copy trim/-24 0/ dB/An equal copy gives the deepest notches.',0]],
    links:'phase vary',heading:'Time offset moves the holes, polarity shifts the pattern',
    evidence:'Adding one delayed copy creates regularly spaced peaks and dips. The spacing in hertz equals sample rate divided by delay in samples. Flipping the second path swaps peaks and dips. Both paths here have a half-gain trim before summation. Real microphones often capture different spectra as well.',
    experiment:'At 48 samples, locate the first dip at 500 Hz for equal positive paths. Invert one path, then reduce its level and inspect the depth.',
    rows:[
      ['comb-filtering','Comb filtering','A delayed copy lines up with some frequencies and opposes others. At equal levels the opposing frequencies can disappear.','An EQ boost cannot recover a perfect cancellation. The frequency pattern changes with delay.','Double the sample offset and count the dips below 5 kHz.','Measure and correct the delay between correlated paths before summing. Keep source polarity fixed.','Sweep the sum and compare notch spacing with the measured delay. Recheck after moving the source or microphone.'],
      ['polarity-inversion','Polarity inversion','Reversing the sign of a delayed path changes which frequencies cancel. It affects all samples at once.','Sign reversal does not move a path earlier or later. A low-frequency improvement can create another dip elsewhere.','Compare the response at zero and at the former first dip.','Provide a polarity switch separate from delay alignment. Preserve the sample offset while comparing signs.','Verify sign reversal on a known pulse and unchanged arrival time. Inspect the summed response across the full band.']
    ],model:comb
  });
  g.stereoTests={panLaw,comb};
})();
