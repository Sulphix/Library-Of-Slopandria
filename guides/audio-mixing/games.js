(() => {
  'use strict';
  const g=window.guide;
  const {R,N,D,pi,tau,db,gain,dec,fs,level,clamp,samples,empty,generate,combine,scale,delay,read,stats,biquad,filter,
    response,sum,mul,magnitude,phasor,sweep,ramp,series,trace,timePlot,freqPlot,bars}=g.signal;

  function falloff(model,distance,ref,rolloff){
    const d=Math.max(distance,ref);
    if(model===0)return 1-rolloff*(Math.min(25,d)-ref)/(25-ref);
    if(model===1)return ref/(ref+rolloff*(d-ref));
    return (d/ref)**(-rolloff);
  }
  function attenuation([mode,ref,roll],{pad}){
    const at=r=>falloff(mode,r,ref,roll);
    const out=generate((i,t)=>pad[i]*at(25*t/D));
    return {source:pad,result:out,label:'Listener moves from 0 to 25 m',
      plot:{title:'Distance gain · dB',lines:[series('Emitter',ramp(.01,25,400,r=>db(at(r))))],
        xlim:[0,25],ylim:[-48,1],xTicks:[0,5,10,15,20,[25,'25 m']],yTicks:[-48,-36,-24,-12,0],guides:[ref]},
      readout:['At 10 m '+level(at(10))+' dB','At 25 m '+(at(25)<1e-8?'silent':level(at(25))+' dB')]};
  }
  g.study({
    name:'range',group:'Game emitter range',question:'How do I keep nearby sounds steady and fade distant ones?',selector:'Rolloff law',
    choices:['Linear','Inverse','Exponential'],
    controls:[['Reference distance/1 8 0.5/ m/Keep full gain inside this radius.',3],
      ['Rolloff factor/0.1 1 0.05//Steepen the drop after the reference radius.',.65]],
    links:'web atten',heading:'Specify the gain rule separately from the cutoff policy',
    evidence:'These are the Web Audio distance equations for a 25 m path, with a linear maximum distance of 25 m. Inverse and exponential rules can remain audible farther away. The listener travels at a constant speed and the signal stays centered. No direction, occlusion, propagation delay or Doppler shift is included.',
    experiment:'Set rolloff to one and compare inverse with exponential. They coincide at that setting. Reduce the factor and compare both the first few metres and the far edge.',
    rows:[
      ['linear-attenuation','Linear distance attenuation','The same extra metre removes the same amount of linear amplitude after the reference radius.','Equal amplitude steps are not equal decibel steps. A factor below one leaves a nonzero floor at maximum distance.','Watch the steeper decibel drop near the end.','Use a linear amplitude falloff between the reference and maximum distances. Preserve full near-field volume.','Check both edges, midpoint and the far clamp. Verify whether the emitter should actually go silent at the boundary.'],
      ['inverse-attenuation','Inverse distance attenuation','A reciprocal curve drops strongly just outside the near radius and retains a long tail farther out.','A faraway event can remain audible and consume a voice. Set any hard culling rule independently.','Compare the 10 m and 25 m levels with the linear law.','Use an inverse distance curve with a bounded near radius. Keep the source gain unchanged inside it.','Sample several radii and compare to the selected rolloff equation. Ensure any voice cutoff is separately defined.'],
      ['exponential-attenuation','Exponential distance attenuation','A power of the distance ratio sets a consistent decibel loss per doubling beyond the reference distance.','The tail has no finite zero. Adjusting the exponent can change the relative balance of many emitters.','Compare inverse and exponential once the factor moves below one.','Tune distance gain using a power law and a fixed reference radius. Preserve the near-field level.','Measure the dB change at successive distance doublings. Test both the intended audible range and the culling boundary.']
    ],model:attenuation,code:falloff
  });

  function resolve(mode,maximum,gap){
    // All candidate events are fixed before any rule runs. Ties use oldest.
    const priorities=[1,4,2,5,1,3,4,2,5,3,1,4];
    const volumes=[.52,.9,.42,.71,.85,.39,.61,.8,.67,.95,.43,.67];
    const distances=[7,12,4,3,17,5,13,16,6,9,15,3];
    const entries=[];
    for(let i=0;i<priorities.length;i++){
      const start=.07+gap*i/1000;
      const e={n:i,start,planned:Math.min(D,start+.92),priority:priorities[i],volume:volumes[i],distance:distances[i]};
      e.end=e.planned;
      const active=entries.filter(a=>a.end>start+1e-8);
      if(active.length>=maximum){
        if(!mode){e.end=start;e.skipped=true}
        else {
          const key=a=>mode===1?a.start:mode===2?a.volume:mode===3?a.priority:-a.distance;
          const victim=active.reduce((a,b)=>key(b)<key(a)?b:a);
          victim.end=start;victim.stolen=true;
        }
      }
      entries.push(e);
    }
    return entries;
  }
  function renderVoices(events,all){
    const y=empty();
    const notes=[220,330,440,660,277,494,370,554,740,330,247,440];
    for(const e of events){
      const start=Math.round(e.start*R),end=Math.round((all?e.planned:e.end)*R);
      for(let i=start;i<end;i++){
        const t=(i-start)/R,phase=tau*notes[e.n]*t;
        const envelope=clamp(t/.004)*clamp((end-i)/(.008*R))*Math.exp(-1.9*t);
        y[i]+=.19*e.volume*envelope*(Math.sin(phase)+.27*Math.sin(2.01*phase));
      }
    }
    return y;
  }
  function voices([mode,limit,gap]){
    const events=resolve(mode,limit,gap);
    const lost=events.filter(e=>e.skipped).length,cut=events.filter(e=>e.stolen).length;
    return {source:renderVoices(events,true),result:renderVoices(events,false),label:limit+' simultaneous · 12 requests',
      plot:{title:'Gray requested · green played · rust cut or skipped',draw(k,cursor){
        const {box,word,line,ink,teal,rust}=k,x=t=>112+547*t/D;
        const asset=['Request','Start','Gain','Priority','Range'][mode];
        word(asset,662,78,15,teal,650,'right');
        for(const t of [0,.8,1.6,2.4,3.2]){
          line([[x(t),91],[x(t),263]],'#e4e9e4',1);
          word(t+' s',x(t),283,13,ink,550,'center');
        }
        events.forEach((v,i)=>{
          const y=93+14*i;
          const value=[i+1,dec(v.start,2)+' s',dec(v.volume,2),'P'+v.priority,v.distance+' m'][mode];
          word(value,96,y+9,12,ink,550,'right');
          box(x(v.start),y,x(v.planned)-x(v.start),9,'#dbe3df',2);
          if(!v.skipped)box(x(v.start),y,x(v.end)-x(v.start),9,teal,2);
          if(v.skipped||v.stolen)box(x(v.end)-2,y-1,4,11,rust,2);
        });
        if(cursor!=null)line([[x(cursor),91],[x(cursor),263]],ink,1.4);
      }},
      readout:[lost+' requests skipped',cut+' earlier voices cut']};
  }
  g.study({
    name:'voices',group:'Game voice limits',question:'Why does a new game sound cut off a more important one?',selector:'At the voice limit',
    choices:['Reject new','Stop oldest','Stop quietest','Stop lowest priority','Stop farthest'],
    controls:[['Voice limit/1 6//Maximum simultaneous notes in this group.',3],
      ['Request gap/70 220 10/ ms/Time between twelve requests.',140]],
    links:'voice concurrent priority',heading:'Decide which sound loses its slot',
    evidence:'Each active sound occupies one slot. These examples compare resolution policies documented by Epic. The new sound either loses admission or replaces a currently active sound. Ties choose the oldest. Quietest means lowest assigned gain here, and a larger P number means higher priority. Distance is independent metadata. The 8 ms ending fade avoids hard cuts in the illustration.',
    experiment:'Set the limit to two. Find the first request that exceeds it and identify the losing row. Compare priority and distance. Increase the gap to reduce overlap.',
    rows:[
      ['reject-new-voice','Reject new voices','Once every slot is busy, the next request is discarded. Existing sounds keep their endings.','An important new cue can disappear completely if earlier sounds hold all the slots.','Find the rows with a rust mark at the very beginning.','Reject new requests when this voice group is full. Preserve active sounds to completion.','Fill all slots and issue another cue. Check the rejection log and confirm a request just after a slot frees is admitted.'],
      ['oldest-voice','Steal the oldest voice','Replacing the earliest active note guarantees a place for the newest one.','The oldest sound can still be the most important, especially during a long cue.','Compare the start times of active rows at each cut.','Evict the oldest active voice when the group reaches its cap. Preserve newer voices and fade the cut.','Replay a known request order. Verify the victim at each overflow and confirm the active count stays bounded.'],
      ['quietest-voice','Steal the quietest voice','Choosing the lowest-level active sound can hide a cut beneath louder material.','A fixed assigned gain can differ from instantaneous audibility. Quiet information can still matter.','Read the gain column and find the quietest row still active just before a request.','Define an audibility estimate and use it to release the least audible active voice. Keep starts deterministic for ties.','Replay different level orders and compare each victim with the logged gains at that instant. Verify protected cues separately.'],
      ['priority-voice','Voice priority','An explicit importance rank can protect an informative sound while ordinary effects compete for slots.','Here an incoming event always gets a slot. A complete policy may need to reject a low-ranked arrival too.','Follow P5 rows through several lower-priority overlaps.','Use explicit priority ranks when choosing an active voice to replace. Preserve a documented tie rule.','Fill the group with mixed ranks and verify the chosen victim. Test equal ranks and low-priority arrivals separately.'],
      ['distance-voice','Steal the farthest voice','Distance can select a distant event to drop before a nearby one.','Distance is only a proxy for importance. A distant warning can matter more than nearby ambience.','At each cut, compare the distance labels of the active rows.','Release the farthest eligible voice when the budget is exceeded. Preserve explicit exceptions for important events.','Move the listener through a repeatable scene and log candidate distances, ties and the actual released voice.']
    ],model:voices
  });

  function snapshot([mode,ms,dip],{music,kit}){
    const start=.6,duration=ms/1000,end=2.3;
    const weight=t=>Math.min(clamp((t-start)/duration),clamp((end+duration-t)/duration));
    const at=t=>{
      let p=weight(t);
      if(mode===2)p=p*p*(3-2*p);
      return mode===0?1-p+p*gain(dip):gain(dip*p);
    };
    const source=combine(music,kit,.95,.46);
    const result=generate((i,t)=>music[i]*.95*at(t)+kit[i]*.46);
    const plot=timePlot('Music trim · dB',[series('Snapshot',ramp(0,D,500,t=>db(at(t)))),series('Effects bus',[[0,0],[D,0]],'grey',true)],
      [-44,1],[-40,-30,-20,-10,0]);
    plot.guides=[start,end];
    return {source,result,label:'Focus starts at 0.6 s',plot,
      readout:['Halfway gain '+level(at(start+duration/2))+' dB','Return starts at 2.3 s']};
  }
  g.study({
    name:'snapshots',group:'Game mix snapshots',question:'How should the music fade behind a menu while effects stay clear?',selector:'Transition curve',
    choices:['Linear amplitude','Linear decibels','Smooth decibels'],
    controls:[['Transition/50 900 50/ ms/Use this duration entering and leaving the menu.',600],
      ['Music trim/-42 -3/ dB/Set the attenuation in the focused state.',-24]],
    links:'snap mixer fade',heading:'Interpolate the same two mix states in different units',
    evidence:'A mixer snapshot stores a state that can be blended with another. The three interpolation laws here are explicit choices for a game example. Music fades down at 0.6 s and returns at 2.3 s. The effects bus is held constant. The same weight produces different intermediate gains in linear amplitude and decibels.',
    experiment:'Set the destination to −24 dB. Compare the halfway gain and the slope near the end. Shorten the transition and listen to the unchanged percussion.',
    rows:[
      ['snapshot-amplitude','Amplitude snapshot blend','Moving equal distances in amplitude starts a deep fade gently and concentrates much of the decibel change near the end.','A large attenuation can feel abrupt just before the target, even on a mathematically straight ramp.','Compare the halfway gain with half the target in dB.','Interpolate the music bus in linear amplitude between game states. Preserve the effects bus and transition duration.','Check both endpoints and the arithmetic mean of the linear gains at halfway. Verify the effects bus remains unchanged.'],
      ['snapshot-decibels','Decibel snapshot blend','Equal decibel steps multiply the current gain by a consistent factor. A deep fade progresses evenly on a dB display.','A true mute cannot be represented by a finite dB value. A floor or a final mute is needed.','Look at the straight line between the two dB levels.','Ramp the music bus in decibels for the menu transition. Preserve the other mixer groups.','Verify the midpoint in dB and the return to gameplay gain. Define how silent endpoints and interrupted transitions behave.'],
      ['snapshot-easing','Eased snapshot blend','A smoothstep curve softens the start and end of the dB ramp, moving more quickly through the middle.','A short eased transition can still move very quickly at its steepest point.','Compare the flat slopes at either end with the straight dB ramp.','Ease the snapshot weight into and out of the focused mix. Keep the target trim and total duration fixed.','Measure gain continuity and endpoint slope. Reverse the transition partway through and verify no audible jump.']
    ],model:snapshot
  });
  g.gameMix={falloff,resolve,snapshot};
})();


(() => {
  'use strict';
  const g=window.guide;
  const {R,N,D,clamp,samples,empty,dec,timePlot,series}=g.signal;

  function voiceTime(mode,begin,gap,time){
    if(time<begin)return time;
    const end=begin+gap;
    if(time<end||mode===3)return null;
    if(mode===0)return time;
    if(mode===1)return time-gap;
    return time-end;
  }
  function returnVoice([mode,when,duration],{music}){
    const a=samples(when),gap=samples(duration),b=a+gap,fade=samples(5);
    const y=empty();
    for(let i=0;i<N;i++){
      const index=voiceTime(mode,a,gap,i);
      if(index!==null)y[i]=music[index]*clamp((i<a?a-i:i-b)/fade);
    }
    const resume=voiceTime(mode,a,gap,b);
    const label=resume===null?'No return':'Rejoin at '+dec(resume/R,2)+' s in clip';
    // The broken line distinguishes an inaudible span from source position 0.
    const active=[[0,0],[a/R,a/R],[a/R,NaN]];
    if(resume!==null)active.push([b/R,resume/R],[D,(resume+N-b)/R]);
    const plot=timePlot('Clip position · s',[series('Uninterrupted',[[0,0],[D,D]],'grey',true),
      series('Audible playback',active)],[0,D],[0,.8,1.6,2.4,3.2]);
    plot.guides=[a/R,b/R];
    return {source:music,result:y,label,plot,readout:['Slot lost at '+dec(a/R,2)+' s','Slot available at '+dec(b/R,2)+' s']};
  }
  g.study({
    name:'virtual',group:'Virtual voices',question:'Should a loop restart or stay in sync after losing a playback slot?',selector:'When a slot returns',
    choices:['Elapsed time','Paused position','Restart loop','Discard event'],
    controls:[['Slot lost/300 1300 50/ ms/Start the interval without a playback slot.',750],
      ['Slot unavailable/200 1500 50/ ms/Set how long another sound holds the slot.',900]],
    links:'visibility virtual priority',heading:'Keep audio rendering and event time separate',
    evidence:'Virtualization can keep track of a sound without mixing its samples. Epic documents looping sounds that restart and an experimental option to seek to elapsed time. The paused position and discarded event are comparison policies in this model. Engine options and supported source types differ. This example uses a seekable music loop with 5 ms fades and one unavailable interval per repeat.',
    experiment:'Match the silent interval to two 400 ms beats. Compare the next melody note in each policy. Shorten the gap by 100 ms and check which return still aligns with the unbroken phrase.',
    rows:[
      ['elapsed-voice','Elapsed-time virtualization','The event clock advances while the sound has no slot. Returning at the current position keeps the loop aligned with the rest of the scene.','A decoder may be costly to seek, and events that fell in the gap are still missing.','Look for the resumed line on the original diagonal.','Resume a virtual music loop at its elapsed position. Preserve phase relative to the transport and fade the return briefly.','Force an interval without a voice. Compare the source position after the return against an uninterrupted reference, including a loop wrap.'],
      ['paused-voice','Resume a paused virtual voice','Holding the position saves the unheard material and continues the phrase where it left off.','The event can fall behind the animation, beat or conversation it accompanies.','Check that the line resumes at the same height as the end of the first segment.','Hold a virtual cue at the lost position and continue there on return. Preserve its remaining content.','Simulate two different gap lengths. Verify the same next sample position and check when the delayed ending occurs.'],
      ['restart-voice','Restart a virtual loop','Returning to the first sample repeats a recognizable entrance every time a slot becomes available.','Repeated short interruptions can trap playback in its introduction.','Listen for the opening pattern twice and watch the second segment start at zero.','Restart this looping effect when it receives a voice again. Retain its loop boundaries and playback rate.','Force release and reacquisition at several positions. Confirm each return starts at the intended entrance without an extra voice.'],
      ['discard-voice','Discard an expired event','Removing the event prevents an old sound from reappearing after the moment it described has passed.','A persistent loop can disappear forever unless something explicitly triggers it again.','The dashed clock runs on. The playback line ends at the first marker even when another slot becomes available.','Discard the interrupted one-shot permanently when its playback slot is reclaimed. Preserve later independent requests.','Free a slot and check that the old event never restarts. Then issue a new request and verify it plays.']
    ],model:returnVoice,code:voiceTime
  });
  g.gameMix.voiceTime=voiceTime;
})();
