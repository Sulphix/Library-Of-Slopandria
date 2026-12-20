// A clocked game event is a quiet, separately marked synthetic knock.
// Colored bars are musical events, all quantized from the same score time.
(() => {
  'use strict';
  const g=window.guide;
  const {study,score,tempo}=g.music;
  const trigger='Event time/0.25 7.75 0.25/ beats/Elapsed quarter notes from the start. The short high knock marks a simulated game event.';
  const prominence='Response level/25 100 5/%';
  const sync=['Audiokinetic · Music transition timing','https://www.audiokinetic.com/download/documents/WwiseProjectAdventure_en.pdf#page=170'];
  const punctuation=['Audiokinetic · Triggers and stingers','https://www.audiokinetic.com/download/documents/Wwise_Fundamental_Approach_en.pdf#page=43'];
  const bridge=['Audiokinetic · Musical bridges','https://www.audiokinetic.com/download/documents/WwiseProjectAdventure_en.pdf#page=168'];
  const transitions=['Game Sound Design · Transitions and stingers','https://gamesounddesign.com/making-interactive-music-for-games-part-three.html'];
  const hybrid=['Winifred Phillips · Combining horizontal and vertical game music','https://www.gamedeveloper.com/game-platforms/hybrid-horizontal-vertical-structure-for-game-music-composers-from-spyder-to-sackboy-gdc-2021-'];
  const vertical=['Winifred Phillips · Vertical layering','https://www.gamedeveloper.com/game-platforms/pure-vertical-layering-for-game-music-composers-from-spyder-to-sackboy-gdc-2021-'];
  const atOrAfter=(x,unit)=>Math.ceil(x/unit)*unit;
  // Three bars of 4/4. The response has at least one full bar available.
  function cue(bpm,event,response,caption,detail){
    const q=score(bpm,24,['Original','Response','Pulse','Event'],caption,detail,8);
    q.event=event;q.response=response;
    q.wait=(response-event)*q.step;
    q.add(3,event,84,.27,'drum',.47);
    for(let i=0;i<24;i+=2)q.add(2,i,41,.76,'bass',i%8?.56:.77);
    return q;
  }
  function line(q,lane,from,to,pattern,type,level,stretch=1,origin=from){
    for(let at=from;at<to;at+=stretch){
      const index=Math.round((at-origin)/stretch)%pattern.length;
      const weight=typeof level==='function'?level(at):level;
      q.add(lane,at,pattern[index],Math.min(to-at,stretch*.84),type,weight);
    }
  }
  const main=[60,64,67,64,62,67,64,62],action=[72,69,67,64,65,69,67,65];
  function draw(k,s,v,t,state){
    const q=g.score(s,v),{head,foot,word,box,line:stroke,teal,rust,ink,gold}=k;
    head(s.title,q.bpm+' BPM · '+(q.step*q.length).toFixed(2)+' s loop');
    const left=124,w=568,dx=w/24;
    const palette=[teal,rust,'#495f91','#735530'];
    for(let j=0;j<12;j++){
      const x=left+j*2*dx;
      word(''+(j%4+1),x+6,74,16,ink,650);
      stroke([[x,79],[x,347]],j%4?'#cad4ce':'#8fa59c',j%4?1:2);
    }
    const heights=[90,90,40,40];
    let y=87;
    q.lanes.forEach((lane,i)=>{
      const h=heights[i];
      word(lane,22,y+h*.5+3,16,palette[i],640,'left',95);
      box(left,y,w,h-5,'#dae3ddaa',5);
      for(const e of q.notes.filter(n=>n.lane===i)){
        const thickness=6+14*e.v,center=y+(h-5)/2+(i<2?(66-e.n)*3.1:0);
        box(left+dx*e.x,center-thickness/2,dx*e.w,thickness,palette[i],3);
      }
      y+=h;
    });
    const X=x=>left+dx*x;
    stroke([[X(q.event),276],[X(q.event),350]],palette[3],2.5);
    stroke([[X(q.response),85],[X(q.response),350]],rust,2);
    stroke([[X(q.event),350],[X(q.response),350]],rust,3);
    const beat=g.audio.beat(state);
    if(beat!=null)stroke([[X(beat),79],[X(beat),350]],gold,4);
    word(q.detail,25,382,17,ink,580,'left',668);
    foot(q.caption,'Wait   '+Math.round(q.wait*1000)+' ms');
  }
  study({
    group:'Music that follows play',question:'Should danger add another musical layer or change the tune?',
    selector:'Response',choices:['Add a layer','Change section','Change and layer'],
    controls:[trigger,prominence,tempo],defaults:[2.75,75,110],draw,
    links:[hybrid,vertical,sync],
    heading:'A change in orchestration and a change of section solve different problems',
    evidence:'In game composer Winifred Phillips’s terminology, vertical layering changes the parts heard together. Horizontal resequencing changes which passage plays next. A hybrid can do both. The simulated alarm here is a high knock in the Event lane. A fixed bass pulse keeps running. The response starts on the first bar boundary at or after the alarm. This loop models timing decisions without a game engine.',
    experiment:'Set the alarm just before beat four has elapsed. Compare all three versions. Move the event just past the four-beat boundary and listen for the longer wait before the arrangement changes.',
    rows:[
      ['vertical-layering','Vertical layering','A second synchronized part can add activity while the original melody continues in place.','The new part must fit every entry point. A layer that masks the original tune can defeat the purpose.','The green line continues underneath the red part. Compare the bar before and after the alarm.','Write an additional intensity layer on the existing musical grid. Preserve the base score and playhead. Verify the layer can enter cleanly at each allowed boundary.','vertical remixing adaptive music stems'],
      ['horizontal-resequencing','Horizontal resequencing','Choosing a new passage at a boundary changes the musical route while the shared pulse keeps time.','An event just after an exit point may wait nearly a full bar. Each possible join must fit musically.','The green melody ends exactly when the red melody begins. The pulse stays in place.','Branch to the new section at an allowed exit. Preserve the tempo. Check for overlap, gaps and the worst-case wait for the next boundary.','horizontal re-sequencing adaptive game score'],
      ['hybrid-scoring','Hybrid adaptive score','Replacing the phrase and adding a synchronized part together can mark both progress and intensity.','The combination creates more state and transition pairs to audition. A successful section change can still leave the extra part out of key.','Both the green pattern and the red layer change at one boundary.','Change sections and bring in a compatible extra part on the same downbeat. Keep the clock continuous. Check every allowed section and layer combination.']
    ],
    checks:'Record input time, scheduled boundary and first changed sound. Verify the unchanged tracks keep phase and test both sides of each allowed transition point.',
    arrange([m,beats,level,bpm]){
      const event=beats*2,join=atOrAfter(event,8);
      const q=cue(bpm,event,join,['Layer enters','New section','New section and layer'][m],
        'Alarm at '+beats+' beats   ·   change after '+join/2+' beats   ·   pulse continues');
      line(q,0,0,m?join:24,main,'reed',.68);
      if(m===2)line(q,0,join,24,[65,67,69,67,65,64,62,60],'reed',.68);
      if(m===1)line(q,1,join,24,action,'bell',level/100);
      else line(q,1,join,24,[72,76,72,76,72,74,72,74],'bell',level/100,.5);
      return q;
    }
  });
  study({
    group:'Scheduling a musical response',question:'Why does my reward sound arrive late when the player scores?',
    selector:'Start',choices:['Immediate','Beat','Bar','Custom cue'],
    controls:[trigger,prominence,tempo],defaults:[1.25,85,110],draw,
    links:[sync,punctuation,transitions],
    heading:'Measure the delay from the actual event',
    evidence:'A musical response can start immediately, on the beat, on a barline or on a prepared cue. Here each bar has four beats. Marks sit at three and seven elapsed beats, with an extra one at eleven. The first permitted point on or after the event wins. Wait is calculated on this score’s clock. Audio devices and game scheduling can add other delays.',
    experiment:'Set the event to 1.25 beats and compare the waits. For Bar, compare 3.75, 4 and 4.25. For Custom cue, locate the first available marker after the event. The high knock marks the input during listening.',
    rows:[
      ['immediate-cue','Immediate response','Launching the reward phrase on receipt gives the shortest scheduled wait.','The attack can cut across an existing beat or melodic accent. Real devices still add latency.','The red phrase and the short event mark begin together.','Start the musical response at the input time. Keep the existing music running. Measure audible latency separately from the scheduling decision.'],
      ['beat-quantization','Beat-synchronized response','Waiting for the next quarter-note boundary aligns the new attack with the pulse.','A score event just after a beat waits almost one full beat. That can feel late for a precision action.','The response starts directly above a blue pulse. Move the event between two beats.','Align a reward phrase to the first beat at or after the trigger. Keep the song clock. Test exact, early and late events and measure the delay.','music quantization sync'],
      ['bar-quantization','Bar-synchronized response','A phrase that expects the downbeat can join on beat one of the next bar without guessing its internal position.','The wait can approach a whole bar. Consider a separate immediate cue for an urgent action.','Compare the red line with the repeated number one. Slide the event across a barline.','Schedule a new phrase on the next available barline. Preserve tempo and phase. Check the maximum delay and give urgent actions timely feedback.'],
      ['music-marker','Custom music cue','Composer-placed markers can protect a melodic ending or leave room for an entrance at a chosen point inside the bar.','A segment with no later marker needs an explicit fallback. The last marker here always covers the available event range.','The response starts at three, seven or eleven elapsed beats.','Mark compatible entry points in each music segment. Keep the current playback position. Check which marker fires after each trigger and how a missing marker is handled.','custom cue sync points']
    ],
    checks:'Sweep the trigger across a boundary. Compare the measured payload start with the first allowed point and test how changing tempo affects the wait in seconds.',
    arrange([m,beats,level,bpm]){
      const x=beats*2;
      const at=[x,atOrAfter(x,2),atOrAfter(x,8),[6,14,22].find(j=>j>=x)][m];
      const q=cue(bpm,x,at,['No scheduling wait','On the beat','On the bar','Prepared marker'][m],
        'Elapsed beats   ·   event '+beats+'    /    response '+at/2);
      line(q,0,0,24,main,'reed',.59);
      line(q,1,at,at+2,[67,72,76,72],'bell',level/100,.5);
      return q;
    }
  });
  study({
    group:'Connecting game cues',question:'How can the score acknowledge a discovery without interrupting the music?',
    selector:'Connection',choices:['Stinger','Bridge segment','Overlapping fade'],
    controls:[trigger,'Gesture length/1 3/ beats',prominence,tempo],defaults:[2.75,2,85,105],draw,
    links:[punctuation,bridge,transitions,['Stuttgart Media University · Transitions in game audio','https://curdt.home.hdm-stuttgart.de/PDF/Game%20Audio_Maaroufi.pdf#page=9']],
    heading:'Follow what happens to the first tune after the event',
    evidence:'A stinger is a brief overlay. A bridge takes the original tune out of the way, plays connecting material and then starts a new passage. Overlap can instead soften the exchange. Here the fade changes individual note attack levels during the overlap. It is an illustration of score dynamics, without a continuous mixer gain curve. All versions begin their response on a beat.',
    experiment:'Select two beats. Pin the stinger and compare its ending to the bridge. In the fade version watch the thickness of both lines during the overlap. Reduce the gesture to one beat and compare.',
    rows:[
      ['stinger','Musical stinger','A short gesture over the playing score can mark an event and leave the underlying phrase intact.','The gesture must fit the harmony and avoid masking urgent feedback. Frequent triggers can crowd each other.','The red flourish ends and the original green line keeps going.','Add a one-shot musical accent over the current cue. Preserve the score’s position. Check harmonic fit, retrigger behavior and the return to the original texture.','game music sting reward fanfare'],
      ['transition-segment','Musical bridge segment','A short composed passage can connect two sections whose phrases would clash at a direct cut.','The bridge adds time before the destination music arrives. A new game event may happen during it.','Trace green to the brief red figure, then follow the different green melody.','Write a transition segment linking the two cues. Preserve the tempo. Verify both joins, measure time to the destination and test a second trigger during the bridge.'],
      ['overlap-fade','Overlapping cue fade','Letting one phrase grow softer while another grows stronger keeps musical activity going through the change.','Shared frequencies or clashing chords can become obvious during overlap. Attack changes alone cannot model the tails of a mixed recording.','Look at the narrowing green bars and growing red ones before the handoff.','Crossfade compatible cues over a measured number of beats. Keep their clocks aligned. Check the overlap for clashes and a level jump at either boundary.','musical crossfade']
    ],
    checks:'Track both musical parts from the event to the end of the transition. Verify which notes persist, which stop, and whether the destination begins on its intended beat.',
    arrange([m,beats,duration,level,bpm]){
      const event=2*beats,start=atOrAfter(event,2),end=start+duration*2;
      const q=cue(bpm,event,start,['Overlay','Bridge then destination','Dynamic handoff'][m],
        'Change starts after '+start/2+' beats   ·   gesture lasts '+duration+(duration===1?' beat':' beats'));
      line(q,0,0,m===0?24:start,main,'reed',.72);
      if(m<2){
        line(q,1,start,end,m===0?[72,76,74,72]:[64,67,69,71],'bell',level/100,.5);
        if(m===1)line(q,0,end,24,action,'reed',.72);
      }else{
        line(q,0,start,end,main,'reed',at=>.72*(end-at)/(end-start),1,0);
        line(q,1,start,24,action,'bell',at=>level/100*Math.min(1,(at+1-start)/(end-start)));
      }
      return q;
    }
  });
})();
