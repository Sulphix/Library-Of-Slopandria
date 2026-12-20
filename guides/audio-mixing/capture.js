(() => {
  'use strict';
  const g=window.guide;
  const {R,N,D,pi,tau,db,gain,dec,fs,level,clamp,samples,empty,generate,combine,scale,delay,read,stats,series,ramp,trace,bars}=g.signal;
  const rad=a=>a*pi/180;
  const point=(x,y,r,d)=>[x+r*Math.sin(rad(d)),y-r*Math.cos(rad(d))];
  function polar(weight,angle){
    return weight+(1-weight)*Math.cos(angle*Math.PI/180);
  }
  function pickup([mode,angle,spill],{key,bell}){
    const a=[1,.7,.5,.37,.25,0][mode];
    const off=polar(a,angle),leak=scale(bell,gain(spill));
    const quiet=a>.5?null:Math.acos(-a/(1-a))*180/pi;
    const out=combine(key,leak,1,off);
    return {source:combine(key,leak),result:out,label:'Keys on axis · bell at '+angle+'°',
      plot:{title:'Ideal pickup · radius is sensitivity',draw(k){
        const {word,line,oval,box,ink,c,teal,rust}=k,x=158,y=185,r=82;
        for(const m of [.5,1])oval(x,y,r*m,r*m,null,'#cbdad4');
        for(const theta of [0,45,90,135])line([point(x,y,r,theta),point(x,y,r,theta+180)],'#cbdad4');
        const curve=Array.from({length:361},(_,i)=>point(x,y,r*Math.abs(polar(a,i)),i));
        line(curve,teal,2.4,'rgba(9,110,95,.13)');
        line([[x,y],point(x,y,r+6,angle)],rust,2.5);
        oval(...point(x,y,r+6,angle),5,5,rust);
        oval(...point(x,y,r,0),5,5,teal);
        word('0°',x-24,106,13,ink,600,'center');
        word('90°',x+r+19,y+5,14,ink,600,'center');
        word('180°',x-26,y+r+11,13,ink,600,'center');
        word('Keys · front',323,124,16,teal,650);word('Bell · off axis',323,180,16,rust,650);
        const metrics=[stats(key).rms,stats(leak).rms*Math.abs(off)];
        metrics.forEach((v,i)=>{
          const y=135+i*56;
          box(323,y,231,14,'#e1e9e3',3);
          if(v>1e-5)box(323,y,231*clamp((db(v)+75)/75),14,i?rust:teal,3);
          word(fs(v),680,y+12,15,ink,600,'right',118);
        });
        word('Bell polarity',323,252,16,ink,600);
        word(Math.abs(off)<1e-7?'Null':off<0?'Reversed':'Normal',680,252,16,rust,650,'right');
      }},
      readout:['Off-axis gain '+(Math.abs(off)<1e-7?'null':level(off)+' dB'),quiet==null?'No exact null':'First null '+dec(quiet)+'°']};
  }
  g.study({
    name:'pickup',group:'Microphone patterns',question:'Where should I place a noisy source to keep it out of the microphone?',selector:'Pickup pattern',
    controls:[['Bell angle/0 180/°/Move the competing bell around the microphone.',120],
      ['Bell level/-18 9/ dB/Adjust the spill before the microphone response.',0]],
    links:'polar patterns',heading:'Read the back of the pattern as well as the front',
    evidence:'These ideal first-order responses combine a constant and a cosine using the coefficients published by DPA. The diagram shows absolute sensitivity. A negative signed response flips polarity. The keys stay in front. Rotating the bell changes its pickup, except in the angle-independent omni. Real patterns also depend on frequency, distance and reflections.',
    experiment:'Set the bell angle to 180°. Compare cardioid and hypercardioid, then rotate toward the side until the bell nearly disappears. Check the polarity readout.',
    rows:[
      ['omnidirectional-mic','Omnidirectional microphone','Ideal pressure pickup accepts a source equally from every direction. Turning a nearby spill source around the capsule does not reject it.','Actual capsules can become directional at high frequencies. Distance still changes the sound level.','Rotate the bell marker. Its bar stays fixed until its level changes.','Model an omnidirectional pickup for the ambient channel. Preserve source levels when changing only angle.','Hold distance fixed and sweep the angle. Confirm equal ideal gain, then compare any measured frequency-dependent deviations.'],
      ['subcardioid-mic','Subcardioid microphone','A broad front lobe keeps off-axis performers audible while reducing the level directly behind the microphone.','The rear response never reaches a complete null in this model.','Compare the rear pickup with omni and cardioid at 180 degrees.','Use a wide cardioid for an ensemble spread across the front. Preserve useful off-axis room sound.','Check front, side and rear gains. Confirm the rear remains audible at reduced level.'],
      ['cardioid-mic','Cardioid microphone','Equal pressure and directional terms reinforce at the front and cancel directly behind.','The rear null cannot reject reflections arriving from the front or sides.','Place the bell at 180 degrees for the theoretical null.','Aim a cardioid at the desired performer and point its rear null toward the competing source. Preserve the desired distance.','Measure the on-axis and rear levels at several frequencies. Recheck in the actual room.'],
      ['supercardioid-mic','Supercardioid microphone','A narrower front pickup shifts the strongest rejection toward the rear sides. A small lobe remains behind.','Putting the unwanted source straight behind can pass more spill than an angled placement.','Move the bell around 126 degrees and watch the polarity switch.','Align a supercardioid null toward the spill while preserving the front target. Leave room for the rear lobe.','Sweep the rear quadrant to find minimum pickup and compare the rear level with a cardioid.'],
      ['hypercardioid-mic','Hypercardioid microphone','A stronger directional term narrows the front and moves the null closer to the side. The rear lobe grows.','A strong sound directly behind can be picked up with reversed polarity.','Find the minimum near 109 degrees, then compare the rear with supercardioid.','Choose hypercardioid pickup for narrow front coverage. Preserve intended on-axis gain while positioning the rear lobe carefully.','Verify the side-rear minimum and record the rear sensitivity and polarity. Check subject movement.'],
      ['figure-eight-mic','Figure-eight microphone','A pure cosine pattern hears front and back equally with opposite polarity. Sound directly at the side falls into a null.','An unwanted source behind is as strong as one in front in the ideal model.','Compare 0, 90 and 180 degrees. Check magnitude and polarity separately.','Use bidirectional pickup for opposite performers or a stereo side channel. Keep the side null aligned.','Check front and back for equal magnitude with opposite sign, and verify side rejection.']
    ],model:pickup,code:polar,pair:['cardioid-mic','hypercardioid-mic','Where is the quiet angle?','Rotate the bell past the rear-side null and compare the pickup directly behind.']
  });

  // Angle between axes, separation in metres, first-order pressure coefficient.
  const rigs=[[90,0,.5],[90,0,0],[110,.17,.5],[90,.20,.5],[90,.30,.5],[0,.5,1],[0,0,.5]];
  function channels(mode,azimuth){
    const [opening,separation,weight]=rigs[mode];
    const skew=separation*Math.sin(rad(azimuth))/343;
    if(mode===6){
      const m=polar(.5,azimuth),s=.75*Math.sin(rad(azimuth));
      return {l:m-s,r:m+s,skew};
    }
    return {l:polar(weight,azimuth+opening/2),r:polar(weight,azimuth-opening/2),skew};
  }
  function pair([mode,angle,trim],{pad,bell}){
    const lead=channels(mode,angle),other=channels(mode,-48),b=scale(bell,gain(trim));
    const [opening,gap]=rigs[mode],source=delay(combine(pad,b),48);
    const out=[-1,1].map(side=>{
      const key=side===-1?'l':'r',da=48-side*lead.skew*R/2,db=48-side*other.skew*R/2;
      return generate(i=>read(pad,i-da)*lead[key]+read(b,i-db)*other[key]);
    });
    const data=stats(out);
    return {source,result:out,label:mode===6?'Cardioid + side at 75%':opening+'° · '+Math.round(gap*100)+' cm',
      plot:{title:'Overhead · capsule spacing enlarged',draw(k){
        const {word,line,oval,box,ink,teal,rust}=k;
        const x=171,y=218;
        const leadPos=point(x,y,108,angle),otherPos=point(x,y,108,-48);
        line([[x,y],leadPos],teal,1.8);
        line([[x,y],otherPos],rust,1.8);
        oval(...otherPos,7,7,rust);oval(...leadPos,7,7,teal);
        for(const sign of [-1,1]){
          const xx=x+sign*gap*112;
          const aim=mode===6?(sign<0?90:0):sign*opening/2;
          const head=point(xx,y,35,aim),tail=point(xx,y,-17,aim);
          line([tail,head],ink,7);oval(...head,6.6,6.6,'#fbedd9',ink,2);
        }
        word('Keys',57,274,15,teal,700);word('Bell',240,274,15,rust,700);
        word('Front',x,98,13,ink,550,'center');
        word('Key sensitivity',338,115,16,ink,650);
        [lead.l,lead.r].forEach((v,i)=>{
          const yy=144+i*40;
          word(i?'R':'L',339,yy+5,15,ink,650);
          box(364,yy-7,200,14,'#e1e9e3',3);
          if(Math.abs(v)>1e-6)box(364,yy-7,Math.min(200,150*Math.abs(v)),14,v<0?rust:teal,3);
          word(dec(v,2),668,yy+5,16,ink,600,'right');
        });
        word('Key arrival gap',338,235,16,ink,600);
        word(dec(1000*Math.abs(lead.skew),3)+' ms',668,235,16,teal,650,'right');
        const first=lead.skew===0?'Coincident':lead.skew>0?'Right earlier':'Left earlier';
        word(first,668,263,15,ink,550,'right');
      }},
      readout:['Whole pair correlation '+(data.corr==null?'—':dec(data.corr,2)),'Mono RMS '+fs(data.mid)]};
  }
  g.study({
    name:'pair',group:'Stereo microphone arrays',question:'How does microphone spacing change width and mono compatibility?',selector:'Array',
    choices:['XY','Blumlein','ORTF','DIN','NOS','AB','Mid-side'],
    controls:[['Key direction/-75 75 5/°/Positive angles move the keys to the right.',35],
      ['Second player/-24 9/ dB/Balance the bell at a fixed 48 degrees left.',-3]],
    links:'mic rig ortf nearPair polar',heading:'Separate arrival gaps from sensitivity differences',
    evidence:'A plane wave reaches spaced capsules at slightly different times. This model uses spacing times the sine of the source angle divided by 343 m/s, plus a shared 1 ms buffer and linear interpolation. Angled capsules also change level. The room and head are omitted. The colored circles show sources. The bars show signed key gains, while the bottom readings include both players.',
    experiment:'Move the keys off center. Compare XY and AB, then compare ORTF with NOS. Follow the key arrival gap and listen for changes in the combined image.',
    rows:[
      ['xy-pair','Coincident XY','Two angled cardioids at one point turn direction into a level difference with no interchannel arrival gap.','The stereo image depends on the opening angle and real off-axis coloration.','Move the keys. The bars diverge while the arrival gap stays at zero.','Capture a stereo scene with coincident angled cardioids. Preserve the center aim and match channel gains.','Move a test source across the front and check level differences, near-zero arrival gap and the mono fold.'],
      ['blumlein-pair','Blumlein pair','Two crossed figure-eight patterns at 90 degrees produce opposite lobes and strong directional level changes.','Off-axis sources can enter a negative lobe. A real pair also hears the rear room.','Move past 45 degrees and look for the negative gain in one channel.','Use a coincident crossed figure-eight pair. Preserve the front orientation and polarity conventions.','Sweep a source through the front arc and verify the nulls and sign changes. Check rear pickup in the intended room.'],
      ['ortf-pair','ORTF pair','Two cardioids 17 cm apart with a 110 degree included angle combine a modest time gap with angled pickup.','The spacing introduces phase differences when channels are summed.','Compare the arrival gap and the level difference against XY.','Set a near-coincident ORTF pair with matched cardioids. Preserve the 17 cm spacing and 110 degree included angle.','Check a centered source for equal arrival and an offset source for the expected time difference. Audition mono.'],
      ['din-pair','DIN pair','A 20 cm spacing and 90 degree angle trade some of the angular contrast of ORTF for more arrival difference.','The extra delay can color a mono sum, especially for off-center sources.','Compare the bars and time readout with ORTF at the same source angle.','Use a DIN pair for the stereo recording. Preserve the 20 cm capsule spacing and 90 degree opening.','Verify spacing and aim, compare an offset source to ORTF and listen to each mono fold.'],
      ['nos-pair','NOS pair','At 30 cm and 90 degrees, the cardioids give the same ideal directional gains as DIN but a larger timing difference.','Greater spacing can increase mono coloration without improving a particular stereo image.','Switch between DIN and NOS. The timing gap changes while the bars hold.','Place a NOS pair with 30 cm separation and a 90 degree opening. Keep the array centered.','Compare arrival gaps against the same source on a 20 cm pair. Check center balance and mono compatibility.'],
      ['ab-pair','Spaced AB pair','Two spaced omnis encode direction mainly through arrival time in this far-field view. Their pickup gains stay equal.','Widely spaced copies can create combing in mono. The 50 cm spacing here is one example.','Move the keys without changing either sensitivity bar. Watch the time gap.','Use a spaced omni pair and state the capsule distance. Keep both paths at matched gain.','Test center and off-axis arrivals and compare a mono sum with a single capsule for coloration.'],
      ['mid-side-recording','Mid-side recording','A forward cardioid gives the shared component. A sideways figure-eight adds to one side and subtracts from the other, so the mono average keeps the forward pickup.','A sign error can reverse the image. Excessive side level can make off-center parts unstable.','Move through center and compare the signed gains without any arrival gap.','Decode a coincident forward and side microphone with opposite side polarity in left and right. Preserve the mid level.','Verify the channel orientation with a moving source. Average both channels and null the result against the mid microphone.']
    ],model:pair,pair:['xy-pair','ab-pair','Timing or level?','Move the keys to one side and compare the signed gains and arrival gap.']
  });
  g.capture={polar,channels,rigs};
})();

(() => {
  'use strict';
  const g=window.guide;
  const {R,N,D,db,dec,fs,clamp,samples,empty,generate,combine,scale,delay,read,stats,series,ramp,trace,bars}=g.signal;
  function spacing([mode,close,ratio],{mix}){
    const shift=Math.round(R*(ratio-1)*close/100/343);
    const near=mode===2?delay(mix,shift):mix,far=delay(mix,shift);
    const level=mode===1?1:1/ratio;
    const out=combine(near,far,.5,.5*level);
    const at=f=>db(.5*Math.sqrt(Math.max(0,1+level**2+2*level*Math.cos(2*Math.PI*f*(mode===2?0:shift)/R))));
    return {source:mix,result:out,label:'Extra path '+dec((ratio-1)*close,0)+' cm · '+shift+' samples',
      plot:{title:'Summed gain · dB',lines:[series('Two microphones',ramp(0,3200,1200,at))],
        xlim:[0,3200],ylim:[-36,3],xTicks:[0,800,1600,2400,[3200,'3200 Hz']],yTicks:[-36,-24,-12,0]},
      readout:['Second path '+dec(db(level))+' dB','Direct distances '+close+' and '+dec(close*ratio,0)+' cm']};
  }
  g.study({
    name:'spacing',group:'Microphone spill',question:'When does the three-to-one microphone guideline help?',selector:'Second path',
    choices:['Same preamp gain','Match its level','Align arrivals'],
    controls:[['First distance/10 80 5/ cm/Distance from one point source to the near capsule.',30],
      ['Distance ratio/1.5 6 0.5/×/Second distance divided by first distance.',3]],
    links:'spill near phase',heading:'Distance helps when the spill stays quieter',
    evidence:'In this free-field point-source example, pressure is inversely proportional to distance. Three times the path gives about 9.54 dB less level. This is one reason the three-to-one spacing guideline can reduce combing. The near signal is the reference, both branches are halved before addition and delay rounds to the nearest sample. Real microphones hear other sources and reflections too.',
    experiment:'Set the distance ratio to three. Boost the second path to match the first and inspect the dips. Then restore the original gain difference and align the arrivals.',
    rows:[
      ['three-to-one-rule','Three-to-one guideline','A second microphone farther from the same source captures a weaker delayed copy. Unequal amplitudes keep the deepest cancellations from reaching zero.','This is a spacing guideline for spill. It does not guarantee phase alignment or apply unchanged to a stereo array.','Raise Distance ratio and watch the dips become shallower at equal gain.','Use microphone spacing to reduce correlated spill while keeping the intended sources close to their own microphones.','Measure the actual unwanted path level against the primary one. Listen to the sum and compare notch depth before and after repositioning.'],
      ['spill-gain','Spill gain compensation','Boosting a distant copy to match the near one removes the level difference that had limited cancellation.','Compensating for a quiet desired source also raises its spill. Raw distance alone cannot predict the final balance.','Compare the notch depth with the same physical distances at equal preamp gain.','Audit post-gain spill at the actual fader settings. Preserve the wanted source balance.','Measure both paths before and after compensation, then check whether the combined spectrum develops deeper cancellations.'],
      ['arrival-alignment','Arrival alignment','Delaying the earlier direct arrival until it matches the later one removes combing for this shared waveform.','Moving the entire channel can misalign other sources or reflections. The added latency must be acceptable.','The summed trace becomes flat. Moving the near distance changes alignment delay.','Delay the earlier path to align a documented shared transient. Preserve channel level and polarity.','Verify arrival sample indices, check the combined spectrum and repeat with a second source before applying a global correction.']
    ],model:spacing,pair:['three-to-one-rule','spill-gain','Same spacing, different gain','Compare the notch depth before and after level matching.']
  });
})();

(() => {
  'use strict';
  const g=window.guide;
  const {R,tau,db,dec,scale,filter,response,magnitude,sweep,series,freqPlot}=g.signal;
  // Ideal on-axis pressure plus a compensated radial gradient. The spherical
  // component contributes beta*c/(r*s). Follow with s/(s+2*pi*cutoff) and
  // use a bilinear transform. This is a didactic model, not capsule calibration.
  function nearField([mode,cm,hz],{pad}){
    const r=cm/100,beta=[0,.5,1][mode];
    const p=beta*343/r,w=tau*hz;
    const c=[(2*R+p)/(2*R+w),(-2*R+p)/(2*R+w),0,(w-2*R)/(2*R+w),0];
    const ratio=f=>db(magnitude(response(c,f)));
    const out=scale(filter(pad,c),.15/r);
    return {source:pad,result:out,label:'On axis · '+cm+' cm',
      plot:freqPlot('Color only · dB',[series('Pickup + low cut',sweep(ratio))],[-24,36],[-24,-12,0,12,24,36]),
      readout:['At 100 Hz '+dec(ratio(100))+' dB','Distance trim '+dec(db(.15/r))+' dB']};
  }
  g.study({
    name:'proximity',group:'Close microphone color',question:'Why does a close microphone make the same voice sound bassier?',selector:'Ideal capsule',
    choices:['Pressure','Cardioid','Figure eight'],
    controls:[['Source distance/5 120 5/ cm/Reference level is at 15 cm.',15],['Low cut/20 240 10/ Hz/First-order high-pass after pickup.',50]],
    links:'near gradient polar',heading:'Separate getting louder from gaining bass',
    evidence:'The simulated on-axis point source follows inverse-distance pressure. The chart excludes that level change so the spectral tilt remains visible. In this ideal low-frequency model a larger directional component adds more bass at short range. The listener also hears a first-order low cut. Capsule construction, vents, built-in compensation and source size change real results.',
    experiment:'Enable Match RMS and move from 60 cm to 10 cm with each capsule. On figure eight, raise the low cut and listen for a more even low end.',
    rows:[
      ['pressure-distance','Pressure pickup at close range','An ideal pressure microphone gets louder as the point source approaches. The pickup itself adds no gradient bass lift.','A room, an extended source or a real microphone can still change tone with position.','The distance trim changes while the fixed low-cut response holds still.','Separate geometric level change from pickup color in the pressure microphone model. Preserve the reference gain at the chosen distance.','Double the distance and check the roughly 6 dB level drop. Confirm a flat relative tonal change before room effects.'],
      ['proximity-effect','Microphone proximity effect','A directional microphone responds partly to pressure differences. Close to a point source that component lifts the low end relative to the highs.','A low cut can tame the rise but also remove wanted fundamentals. Real capsules vary in compensation.','Move close and follow the 100 Hz reading while ignoring the separate distance trim.','Model close-mic bass lift for a directional pickup. Preserve the direct distance gain as a separate stage.','Compare near and far captures after level matching. Verify that changing the directional component changes the bass lift.'],
      ['gradient-proximity','Pure-gradient proximity','A figure-eight model uses the full pressure-gradient component. The same close approach produces a stronger low-frequency rise.','This is a low-frequency point-source approximation. Wind, a large source and capsule spacing need a different model.','Compare figure eight and cardioid at 10 cm with the same low cut.','Account for stronger low-frequency buildup on a close bidirectional microphone. Preserve the front and back orientation.','Check response at several distances against a cardioid reference. Verify gain margin and retune the low cut at matched level.']
    ],model:nearField
  });
})();
