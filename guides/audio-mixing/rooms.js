(() => {
  'use strict';
  const g=window.guide;
  const {R,N,D,pi,tau,db,gain,dec,fs,level,clamp,samples,empty,generate,combine,scale,delay,read,stats,biquad,filter,
    response,sum,mul,magnitude,phasor,sweep,ramp,series,trace,timePlot,freqPlot,bars}=g.signal;
  const speed=343;
  const travel=metres=>Math.round(metres/speed*R);

  function field([mode,distance,ref],{pluck}){
    const value=gain(ref),at=r=>value/(mode===1?Math.sqrt(r):r);
    const dry=delay(pluck,travel(distance),at(distance));
    const wet=g.effects.tail(pluck,1.15,2);
    const refGain=stats(pluck).rms/stats(wet).rms;
    const out=mode===2?combine(dry,wet,1,value*refGain/3):dry;
    const lines=[series('Direct',ramp(.5,12,120,t=>db(at(t))))];
    if(mode===2)lines.push(series('Room',[[.5,db(value/3)],[12,db(value/3)]],'rust',true));
    return {source:pluck,result:out,label:'Direct arrival '+dec(distance/speed*1000)+' ms',
      plot:{title:'Relative level · dB',lines,xlim:[.5,12],ylim:[-41,16],xTicks:[.5,2,4,6,8,10,[12,'12 m']],yTicks:[-40,-30,-20,-10,0,10],guides:[distance]},
      readout:['Direct gain '+level(at(distance))+' dB',mode===2?'Direct vs room '+dec(db(3/distance))+' dB':'Free-field model']};
  }
  g.study({
    name:'field',group:'Distance and clarity',question:'Why does walking away make a voice less clear even when it stays audible?',selector:'Sound field',
    choices:['Point source','Long line source','Direct plus room'],
    controls:[['Listener distance/0.5 12 0.25/ m/Move along the direct path.',4],
      ['Reference level/-18 6/ dB/Set the direct level at one metre.',0]],
    links:'near sabine echo',heading:'Distance changes the balance of direct and diffuse sound',
    evidence:'In an ideal free field the pressure of a point source falls by about 6 dB for each doubling of distance. An infinite line source gives about 3 dB. The room illustration adds a diffuse tail whose RMS equals the one-metre direct RMS divided by three, so critical distance is set at 3 m. This is a level model. Early reflection paths are studied separately.',
    experiment:'Disable Match RMS. Compare 1, 2 and 4 metres with the same reference level. Switch to the room and move past the point where the lines cross.',
    rows:[
      ['point-source-distance','Point-source spreading','As sound spreads over a sphere, the same source power covers more area. Doubling distance halves the ideal direct pressure.','Nearby large sources, boundaries and reflections can break this simple distance law.','Check the gain drop between 1, 2 and 4 metres.','Apply inverse-distance pressure gain to a point emitter outside its near region. Preserve the reference level and bound the nearest distance.','Measure the direct level at successive doublings. Confirm the expected drop and any separately modeled propagation delay.'],
      ['line-source-distance','Line-source spreading','An ideal long line spreads sound over a cylindrical surface. The pressure falls more slowly than for a point.','A finite source eventually behaves more like a point source. This illustration does not model its transition frequency.','Compare the flatter slope against the point emitter.','Use a line-source approximation only over its supported range. Preserve the reference gain and document the far transition.','Check the predicted 3 dB drop per doubling in the modeled region and test the transition against measured behavior.'],
      ['critical-distance','Critical distance','A diffuse reverberant field can remain roughly steady while direct sound weakens. At critical distance their levels match.','The crossing depends on room absorption, source direction and frequency. The 3 m value is illustrative.','Move the listener past 3 m and hear the tail dominate the attacks.','Model direct and reverberant paths separately with a stated critical distance. Keep the source performance fixed.','Measure both paths independently at the chosen crossing and compare clarity on each side. Check decay and direct arrival separately.']
    ],model:field
  });

  function boundaryPath(mode,h){
    if(mode===0)return [2,2+2*h];
    const listener=mode===1?1.2:.32,range=mode===1?2.45:1.15;
    return [Math.hypot(range,h-listener),Math.hypot(range,h+listener)];
  }
  function boundary([mode,cm,amount],{mix}){
    const [direct,reflection]=boundaryPath(mode,cm/100);
    const n=travel(reflection-direct),multiple=amount/100*direct/reflection;
    const out=combine(mix,delay(mix,n),1,multiple);
    const at=f=>db(magnitude(sum([1,0],phasor(multiple,n,f))));
    const first=R/(2*n);
    const curve=sweep(at,25,4000,800);
    for(let i=first;i<4000;i+=2*first)curve.push([i,at(i)]);
    curve.sort((a,b)=>a[0]-b[0]);
    return {source:mix,result:out,label:'Extra path '+dec(reflection-direct,2)+' m',
      plot:{title:'Sum vs direct · dB',lines:[series('Direct + reflection',curve)],log:true,
        xlim:[25,4000],ylim:[-36,9],xTicks:[25,50,100,250,500,[1000,'1k'],[2000,'2k'],[4000,'4k Hz']],yTicks:[-36,-24,-12,0,6],guides:first<=4000?[first]:[]},
      readout:['First minimum '+dec(first,0)+' Hz','Reflection lag '+dec(n*1000/R,2)+' ms']};
  }
  g.study({
    name:'boundary',group:'Speaker boundary interference',question:'Why does moving a speaker change a missing bass note?',selector:'Reflecting boundary',
    choices:['Wall behind','Floor','Desk'],
    controls:[['Speaker clearance/10 150 5/ cm/Distance normal to the selected surface.',45],
      ['Reflected pressure/5 100 5/%/Scale reflected amplitude before distance loss.',90]],
    links:'boundary image studio',heading:'Use the extra distance of the reflected path',
    evidence:'An image source mirrored in one hard plane gives a reflected path. Its amplitude here is reduced by the pressure coefficient and by the direct-to-reflected distance ratio. The direct signal is the reference. Behind the speaker, the listener is 2 m straight ahead. Floor and desk examples use 2.45 and 1.15 m horizontal runs, with ears 1.2 and 0.32 m above the plane. Delay rounds to a sample.',
    experiment:'Choose the wall and compare 25 cm with 50 cm. The first minimum moves close to half its former frequency. Switch to the desk to test whether that shortcut still applies.',
    rows:[
      ['speaker-boundary','Speaker-boundary interference','The wall behind a speaker sends a copy along an extra path twice the wall gap. The first dip occurs near a quarter wavelength of clearance.','The shortcut assumes a straight listening path and a positive reflection. Several boundaries produce a more complicated response.','Double the clearance and inspect the first marked dip.','Include a reflected path from the wall behind the speaker. Preserve the direct path while adjusting wall distance.','Compare the first minimum with sound speed divided by four times clearance. Verify the notch moves when the speaker moves.'],
      ['floor-bounce','Floor bounce','A reflection from below can arrive out of phase with direct sound. Changing source height changes both path lengths.','A rug or soft surface may affect high frequencies more than low ones. The reflection coefficient here is constant.','Move speaker clearance through the 120 cm ear height and follow the dip.','Model the direct and floor-reflected paths using the source and ear heights. Preserve the horizontal separation.','Compare the path difference with the measured delay and first dip. Check more than one listening height.'],
      ['desk-reflection','Desk reflection','A nearby work surface adds a short reflected copy. Even a small delay can create a midrange dip.','A real desktop has edges and a limited area. The plane here extends indefinitely.','Try a 15 cm clearance and inspect the higher first dip.','Account for the short bounce from a monitor desk. Preserve the direct speaker angle and record surface height.','Compare direct and reflected arrival times. Move the speaker vertically and check whether the dip follows the predicted path.']
    ],model:boundary
  });

  function imagePaths(mode,x,y){
    const room=[7,5],src=[1.45,2.1],direct=Math.hypot(x-src[0],y-src[1]);
    const walls=mode===0?[[0,0]]:mode===1?[[1,0],[1,room[1]]]:[[0,0],[0,room[0]],[1,0],[1,room[1]]];
    return {direct,src,paths:walls.map(([axis,wall])=>{
      const img=src.slice(),receiver=[x,y];
      img[axis]=2*wall-img[axis];
      const u=(wall-img[axis])/(receiver[axis]-img[axis]);
      const bounce=img.map((p,j)=>p+u*(receiver[j]-p));
      const distance=Math.hypot(x-img[0],y-img[1]);
      return {delay:travel(distance-direct),bounce,distance};
    })};
  }
  function early([mode,x,y,k],{pluck}){
    const {direct,src,paths}=imagePaths(mode,x,y),r=k/100;
    const extra=empty();
    for(const path of paths){
      const offset=path.delay,v=direct/path.distance*r;
      for(let i=offset;i<N;i++)extra[i]+=v*pluck[i-offset];
    }
    const result=combine(pluck,extra);
    const first=Math.min(...paths.map(p=>p.delay));
    return {source:pluck,result,label:'Plan · 7 m by 5 m',
      plot:{title:'One bounce per selected wall',draw(k){
        const {box,word,line,oval,ink,teal,rust}=k;
        const pt=([a,b])=>[39+a*39,89+b*39];
        box(39,89,273,195,'#edf5ef',0,ink,2);
        for(const p of paths){
          line([pt(src),pt(p.bounce),pt([x,y])],rust,1.7);
          oval(...pt(p.bounce),3,3,rust);
        }
        line([pt(src),pt([x,y])],teal,3);
        oval(...pt(src),6,6,teal,'white',2);
        oval(...pt([x,y]),7,7,ink,'white',2);
        word('Arrival after direct',348,108,16,ink,650);
        word('Relative gain',676,108,15,ink,650,'right');
        const names=[['Front'],['Top','Bottom'],['Front','Rear','Top','Bottom']][mode];
        paths.forEach((p,j)=>{
          const y=144+j*40;
          word(names[j],348,y,15,ink,550);
          word(dec(p.delay*1000/R,2)+' ms',523,y,15,rust,650,'right');
          word(level(direct/p.distance*r)+' dB',676,y,15,teal,650,'right');
        });
      }},
      readout:['Green source to dark listener','First return '+dec(first*1000/R,2)+' ms']};
  }
  g.study({
    name:'image',group:'Early room reflections',question:'Which wall sends the first reflection to the listener?',selector:'Included walls',
    choices:['Front only','Opposite sides','All four walls'],
    controls:[['Seat from front/2 6.5 0.25/ m/Move the dark listener from left to right.',4.5],
      ['Seat from top/0.5 4.5 0.25/ m/Move the listener across the room.',3.25],
      ['Wall reflection/5 95 5/%/Select pressure gain before distance loss.',75]],
    links:'image studio convolve',heading:'Trace sound through a mirrored source',
    evidence:'For each wall, reflect the source in the wall and draw a straight line from that image to the listener. The intersection locates the bounce. The audio convolves the source with a sparse response consisting of the direct tap and the selected first-order paths. The room is a 2D plan. Ceiling, floor, multiple bounces and material filtering are omitted.',
    experiment:'Choose both side walls. Move the seat toward the top edge and compare the two arrival gaps. Add the front and rear walls and identify the earliest return.',
    rows:[
      ['image-source','Image-source method','Mirroring a source across a flat boundary turns a reflected route into a straight distance calculation.','The method here assumes a rigid flat wall with specular reflection. It omits edge diffraction and scattering.','Trace the rust line through its wall contact. Follow the first delay as the seat moves.','Use a mirrored source to position one specular reflection. Preserve the direct source and listener coordinates.','Check equal incidence and reflection angles and compare the broken path length with the mirrored distance.'],
      ['side-reflections','Lateral first reflections','Two side walls produce separate arrivals. An off-center seat makes the delays and levels unequal.','These returns are folded into one channel. They illustrate path timing without modeling ear directionality.','Move the seat up and down and watch which arrival becomes earliest.','Model the two first side-wall reflections independently. Keep the source fixed and scale each path by distance.','Check a centered symmetric fixture for matching paths. Offset the listener and verify the nearer return arrives sooner.'],
      ['sparse-room-response','Sparse room impulse response','Each wall contributes a delayed, scaled tap. Summing the taps with the direct signal creates the first part of a room response.','Four specular taps cannot reproduce a dense late tail or the sound of a furnished room.','Compare all four paths. Move near the rear wall and inspect its arrival.','Construct an impulse response from the direct arrival and selected first-order images. Preserve the dry timing reference.','Convolve an impulse and verify every tap time and gain, including taps that land on the same sample.']
    ],model:early
  });
  g.rooms={travel,imagePaths,boundaryPath};
})();

(() => {
  'use strict';
  const g=window.guide;
  const {R,N,D,pi,db,gain,dec,fs,level,clamp,samples,empty,generate,combine,scale,delay,stats,biquad,filter,
    series,ramp,trace,timePlot}=g.signal;
  const {travel}=g.rooms;
  function modalHz(indices,sizes){
    return 343/2*Math.hypot(...indices.map((order,i)=>order/sizes[i]));
  }
  function pressure([a,b,c],x,y,z){
    return Math.cos(a*pi*x)*Math.cos(b*pi*y)*Math.cos(c*pi*z);
  }
  function modes([mode,l,n,seat],{mix}){
    const indices=[n,mode>0?1:0,mode===2?1:0],size=[l,4.2,2.8];
    const hz=modalHz(indices,size);
    const src=[.13,.14,.20],listener=[seat/100,.28,.34];
    const q=pressure(indices,...src)*pressure(indices,...listener);
    const ring=filter(mix,biquad('band',hz,12));
    const out=combine(mix,ring,.7,3.8*q);
    return {source:scale(mix,.7),result:out,label:'Mode ('+indices.join(', ')+') · '+dec(hz)+' Hz',
      plot:{title:'Pressure at listening height · plan',draw(k){
        const {box,oval,line,word,ink,teal,rust,c}=k;
        const x=34,y=91,w=348,h=184;
        const tint=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')+')';
        for(let i=0;i<116;i++){
          for(let j=0;j<46;j++){
            const p=pressure(indices,(i+.5)/116,(j+.5)/46,listener[2]);
            c.fillStyle=tint([251,247,232],p>=0?[8,103,92]:[181,65,32],Math.abs(p));
            c.fillRect(x+3*i,y+4*j,3,4);
          }
        }
        box(x,y,w,h,null,0,ink,1.3);
        const xy=s=>[x+w*s[0],y+h*s[1]];
        box(x+w*src[0]-5,y+h*src[1]-5,10,10,ink,0,'white',2);
        oval(...xy(listener),6,6,'#edc657',ink,2);
        word('Positive',413,111,15,teal,650);word('Negative',576,111,15,rust,650);
        word('Pale bands are nodes',413,143,16,ink,600);
        box(415,168,10,10,ink);
        word('Fixed source',437,179,15,ink);
        oval(420,204,6,6,'#edc657',ink,1.5);
        word('Moving seat',437,209,15,ink);
        word('Room '+l+' × 4.2 × 2.8 m',413,248,16,ink,650);
      }},
      readout:['Seat pressure '+dec(pressure(indices,...listener),2),'Source × seat '+dec(q,2)]};
  }
  g.study({
    name:'modes',group:'Standing waves',question:'Why does a bass note almost disappear at one seat?',selector:'Standing wave',
    choices:['Axial','Tangential','Oblique'],
    controls:[['Room length/3 9 0.25/ m/Change the long axis and keep width and height fixed.',5.5],
      ['Length order/1 5//Count half wavelengths along the room length.',2],
      ['Seat position/0 100/%/Move from the front to the back wall.',45]],
    links:'modeMap shapes modes',heading:'Move through a standing wave',
    evidence:'In an ideal rigid box, each pressure pattern is a product of cosines. Its resonant frequency depends on the three room dimensions and integer orders. The plan shows one normalized mode at 34% of room height, with a source at 20%. Playback adds one band-pass resonance scaled by source and seat coupling. Its gain and Q are illustrative. Other modes and wall losses are omitted.',
    experiment:'Choose order two. Move to 25% of the room length, then to 50%. Watch the pressure and listen to the added resonance. Change length without changing the fractional position.',
    rows:[
      ['axial-mode','Axial room mode','A standing wave between one pair of parallel walls creates alternating high-pressure regions and quiet nodes.','Only the selected mode vanishes at its node. Other notes and the direct sound remain.','Move the gold seat through a pale vertical band.','Model one axial room mode with a position-dependent response. Preserve the dry signal and room dimensions.','Verify the fundamental against sound speed divided by twice the length. Move a receiver through the predicted nodes.'],
      ['tangential-mode','Tangential room mode','A pattern varying along two axes creates crossing nodal lines. Both width and length affect its frequency.','Changing seats along just one line can miss much of the pattern. Real walls also absorb energy.','Look at the horizontal node crossing the vertical ones.','Add two-axis room modes with the correct frequency and pressure pattern. Preserve the single-axis terms.','Vary each dimension independently. Verify both sets of nodal lines and their effect on source-to-seat coupling.'],
      ['oblique-mode','Oblique room mode','A mode involving all three dimensions changes with listening height as well as floor position.','The plan is one horizontal slice. It cannot show the whole vertical pattern at once.','Compare the paler cells and higher frequency against the two-axis pattern.','Include three-axis room modes with source and receiver height. Preserve the room scale and direct path.','Check the frequency against the three room dimensions. Compare pressure at floor, midpoint and ceiling for a first vertical order.']
    ],model:modes,code:modalHz
  });

  function roomTime(method,length,alpha){
    const w=5,h=3,volume=length*w*h,surface=2*(length*w+length*h+w*h);
    const loss=method===0?alpha:-Math.log(1-alpha);
    return .161*volume/(surface*loss);
  }
  function reverberationTime([mode,length,percent],{pluck}){
    const t60=roomTime(mode,length,percent/100);
    const wet=g.effects.tail(pluck,t60,2);
    const probe=empty();probe[0]=1;
    const trace=g.effects.decay(g.effects.tail(probe,t60,2));
    return {source:pluck,result:combine(pluck,wet,1,.65),label:'Volume '+dec(length*15,0)+' m³',
      plot:timePlot('Decay · dB',[
        series('Ideal slope',[[0,0],[D,-60*D/t60]],'grey',true),
        series('Impulse energy',trace.curve)
      ],[-80,1],[-80,-60,-40,-20,0]),
      readout:['Estimated RT60 '+dec(t60,2)+' s','Average absorption '+percent+'%']};
  }
  g.study({
    name:'decay',group:'Reverberation time',question:'How much shorter should the tail get if I add absorption?',selector:'Decay estimate',
    controls:[['Room length/4 12 0.5/ m/Width stays 5 m and height 3 m.',8],
      ['Mean absorption/8 85/%/Set one energy absorption coefficient for all six surfaces.',30]],
    links:'sabine eyring rt fdn',heading:'Predict decay from volume and absorption',
    evidence:'RT60 is the time for a 60 dB decay. Sabine uses 0.161 times volume divided by total equivalent absorption area in SI units. Eyring replaces the mean coefficient with minus the natural logarithm of its complement. Here the same ideal coefficient is used to illustrate the equations. Real coefficients, diffusion, air loss and frequency dependence require care. Playback drives the same delay network from each estimate.',
    experiment:'At 8% absorption, compare both predictions. Raise absorption to 70% without changing volume. The gray line is the target and the teal line measures remaining energy in the synthetic impulse.',
    rows:[
      ['sabine-rt60','Sabine reverberation time','More absorbing area removes energy more quickly in a diffuse room. Increasing volume tends to lengthen the decay.','The diffuse-field estimate becomes unreliable in highly absorptive, irregular or strongly modal spaces.','Increase absorption and watch the time to the −60 dB line shrink.','Estimate room decay with a documented equivalent absorption area. Preserve room dimensions and show frequency-band assumptions.','Check units and surface totals, then compare the predicted decay with an impulse-response measurement in each relevant band.'],
      ['eyring-rt60','Eyring reverberation time','A fractional loss at each reflection compounds. At high uniform absorption the logarithmic model predicts a shorter tail for the same nominal coefficient.','Surface coefficients measured under one convention may not transfer directly to another. Strongly nonuniform rooms need more detail.','At high absorption compare where the target slopes cross −60 dB.','Add an Eyring estimate for a uniformly absorbing room alongside the Sabine reference. Keep the geometry fixed.','Check that the estimates converge at low absorption. Verify the coefficient remains between zero and one and report the model limits.']
    ],model:reverberationTime,code:roomTime
  });

  function speakers([mode,offset,span],{mix}){
    const L=Math.hypot(span*.5+offset,1.85),Rr=Math.hypot(span*.5-offset,1.85);
    const left=travel(L),right=travel(Rr),latest=Math.max(left,right);
    const time=mode===1||mode===3,levelled=mode===2||mode===3;
    const a=levelled?1/Math.max(L,Rr):1/L;
    const b=levelled?1/Math.max(L,Rr):1/Rr;
    const l=time?latest:left,r=time?latest:right;
    const output=combine(delay(mix,l,a),delay(mix,r,b),.5,.5);
    return {source:mix,result:output,label:'Two monitors · one measurement point',
      plot:{title:'Overhead · direct paths',draw(k){
        const {box,oval,word,line,ink,teal,rust}=k;
        const pt=[186+offset*87,260];
        box(29,91,314,192,'#eff5ee',5);
        for(const [sign,color] of [[-1,teal],[1,rust]]){
          const x=186+sign*span*43.5;
          line([[x,103],pt],color,2.2);
          box(x-13,92,26,23,color,3);
          word(sign<0?'L':'R',x,109,14,'#fff',700,'center');
        }
        oval(...pt,7,7,ink,'white',2);
        const lines=[['Path length',dec(L,2)+' m',dec(Rr,2)+' m'],
          ['Added delay',dec((l-left)*1000/R,2)+' ms',dec((r-right)*1000/R,2)+' ms'],
          ['Trim',dec(db(a*L))+' dB',dec(db(b*Rr))+' dB']];
        word('Left',559,109,15,teal,650,'right');word('Right',681,109,15,rust,650,'right');
        lines.forEach(([s,x,y],j)=>{
          const v=151+48*j;
          word(s,362,v,15,ink,550,'left',105);word(x,560,v,15,teal,600,'right',92);word(y,681,v,15,rust,600,'right',99);
        });
      }},
      readout:['Arrival gap '+dec(Math.abs(l-r)*1000/R,2)+' ms','Level gap '+dec(Math.abs(db(a/b)),2)+' dB']};
  }
  g.study({
    name:'speaker',group:'Monitor alignment',question:'Will raising one monitor fix an off-center listening position?',selector:'Compensation',
    choices:['None','Delay closer side','Trim closer side','Delay and trim'],
    controls:[['Lateral seat offset/-1 1 0.05/ m/Zero is centered on the speaker pair.',.55],['Monitor spacing/1 3 0.1/ m/Keep the seat 1.85 m behind the speaker line.',2.2]],
    links:'position calibrate compensate phase near',heading:'Correct level and arrival independently',
    evidence:'The same source feeds two point radiators. Each path uses inverse-distance pressure and a whole-sample delay. Corrections can delay the nearer path, lower its gain or do both. The result is a mono virtual probe summing the paths with half gains. It illustrates interference at one seat, without room reflections or binaural cues.',
    experiment:'Move the seat right and compare the two arrival times. Apply level trim alone, then timing alone. Finally return the seat to the center.',
    rows:[
      ['monitor-offset','Unequal monitor distances','Moving off center changes both gain and arrival time. A shared event reaches the nearer side louder and earlier.','The room and speaker radiation pattern also affect the balance. One microphone point cannot represent both ears.','Move the seat marker and compare arrival and level gaps.','Model the direct path from each monitor to the listening point. Preserve speaker position and source gain.','Test the centered position for symmetry and a side offset for correct delay and inverse-distance changes.'],
      ['monitor-delay','Monitor delay alignment','Delaying the closer path lets the direct pulses meet at the chosen seat.','A time correction leaves the level difference in place and may be wrong at another seat.','Compare added delay with the remaining level gap.','Delay the earlier monitor channel to align direct arrivals at the chosen point. Preserve output trims.','Measure both impulses, verify aligned arrivals to sample precision and recheck adjacent positions.'],
      ['monitor-trim','Monitor level alignment','Turning down the closer channel compensates its stronger direct signal.','Matched levels do not remove a timing error. Equal delayed copies can create deeper cancellations.','The level gap reaches zero while the arrival gap remains.','Match monitor levels at the reference point without changing the time alignment. Keep the lower level as the reference.','Measure channels separately at the same position, confirm equal levels and then inspect the combined response.'],
      ['monitor-calibration','Time and level alignment','Matching both delay and gain lets the two direct signals reinforce at the selected point.','This correction is specific to one position and cannot fix reflection paths elsewhere in the room.','Check that both gaps reach zero while the nearer speaker receives correction.','Calibrate separate arrival and level trims for the reference seat. Preserve speaker orientation and document the measurement position.','Measure impulse times and individual levels again. Verify the combined signal at the reference position and compare nearby seats.']
    ],model:speakers
  });
  Object.assign(g.rooms,{modalHz,pressure,roomTime,speakers});
})();
