// Finite signal scores, independent of speech and hardware vibration.
(() => {
  const h=window.guide.harbor,{navy,white,mint,gold,red,fog,sea,clay}=h.colors;
  const {middle,scene,wrap,clamp,terms}=h;
  const names=['Stand by','Send a boat','Clear the pier'];
  h.games.mix=([m,signal,harbor,call],events)=>{
    let code=call,result='Unanswered',correct=0;
    for(const a of events){
      if(a===3){code=(code+1)%3;result='Unanswered'}
      else if(result!=='Matched'){if(a===code){correct++;result='Matched'}else result='Try again'}
    }
    const tones=[],slots=[];
    for(let i=0;i<8;i++){
      const active=i>=2&&i<2+(code+1);
      const bed=harbor/100*(m===2?0:m===1&&active ? .18 : 1);
      const level=active?signal/100:0;
      slots.push([bed,level]);
      if(bed)tones.push([i%2?277:311,i*.26,.24,0,.66*bed]);
      if(level)tones.push([659,i*.26,.18,0,level]);
    }
    const title=['Separate levels','Duck the bed','Solo the call'][m];
    return {
      label:'Harbor signal',buttons:[...names,'Next call'],tones,
      goal:'Match the high pulses. One means stand by. Two means send a boat. Three means clear the pier. Hear cue plays one copy.',
      status:title+'. '+terms(code+1,'high pulse')+' in the signal track. '+(signal===0?'Signal muted. ':'')+result+'.',
      footer:result,measure:correct+' matched · '+(code+1)+' in code',
      slots,code,correct,
      draw(k){
        h.waves(k);
        middle(k,title,360,107,570,23,white);
        k.box(44,134,632,200,navy,13);
        k.word('Call',66,186,19,white,680);k.word('Harbor',66,273,19,white,680);
        k.word(signal+'%',66,212,16,mint);
        k.word(m===2?'Solo':harbor+'%',66,299,16,gold);
        slots.forEach(([bed,level],i)=>{
          const x=164+i*62;
          for(const [value,y,color] of [[level,223,mint],[bed,309,gold]]){
            k.box(x,y-65,44,65,'#355260',5);
            if(value)k.box(x,y-value*65,44,value*65,color,4);
          }
          if(i>=2&&i<3+code)k.oval(x+22,148,4,4,white);
        });
        middle(k,result==='Matched'?names[code]:'White dots mark intended pulses',360,371,616,17,white);
      }
    };
  };
  scene('mix',{
    group:'Hearing the signal',selector:'Playback',
    question:'Can I lower the harbor noise without losing the alert?',
    controls:['Call level/0 100 5/%','Harbor level/0 100 5/%','Initial call/One pulse,Two pulses,Three pulses'],
    defaults:[35,80,1],links:['x105','unique','x103','dHH'],
    heading:'A useful signal can be part of the effects bus',
    evidence:'Xbox distinguishes critical effects from ambient effects. These two synthesized tracks represent a bell and a rhythmic bed. White dots show the original message even when it is muted. Bars represent requested gain before the final soft playback level. Duck here multiplies the bed by 0.18 in occupied slots. It does not measure loudness or hearing.',
    experiment:'Play at a comfortable device level. Compare the three modes with two pulses. Set Call level to zero and complete the task from the visual or text cue. Change the initial call and replay the same response.',
    rows:[
      ['critical-effects','Separate critical effects','The alert has its own level. Reducing the ambient harbor track leaves the call intact.','A mixed recording cannot be separated by one slider. Route critical sounds separately during production.','Lower Harbor level. The green call bars stay the same height.','Split critical alerts and ambient effects into independent buses. Preserve master volume and the non-audio equivalent of each event.','Mute each bus separately. Verify all call categories remain available through their own level and their matching visual or text cues.'],
      ['alert-ducking','Priority ducking','The background drops only while an alert is sounding. That makes room for the alert without a permanent change to the bed.','Continuous alerts can make the background pump. Tune the transition and let the player choose independent volumes.','Compare amber bars directly below the call with the ones before and after it.','Lower nonessential ambience temporarily for critical cues. Preserve user levels as the ceiling and restore them after the last cue.','Trigger overlapping alerts at multiple settings. Check the bed never rises above its saved level or returns early, including when muted.'],
      ['audition-cue','Isolated cue rehearsal','A player can listen to just the alert, learn its meaning and answer without the surrounding mix.','Learning in isolation does not guarantee a cue remains legible in a busy scene. Return to the real mix for a second trial.','Choose Next call, listen, respond and switch to Separate levels.','Build a cue glossary with repeatable solo playback and a text meaning. Keep playback optional and preserve the player’s mix.','Rehearse each cue, stop it early and return to gameplay. Verify the same signal, meaning and saved mix persist.']
    ]
  });

  h.games.rumble=([m,level,alert],events)=>{
    let a=alert,answer=-1;
    for(const action of events){if(action===3){a=(a+1)%3;answer=-1}else answer=action}
    const label=['Wave','Pickup','SOS'][a];
    const eventsByKind=[
      [.28,.34,.39,.33,.28,.2,.11,0,0,0,0,0],
      [.52,0,.52,0,0,0,0,0,0,0,0,0],
      [1,1,.95,0,1,1,.95,0,1,1,.95,0]
    ];
    const multiplier=(m===2||m===1&&a!==2)?0:level/100;
    const pulses=eventsByKind[a].map(strength=>strength*multiplier);
    const title=['Scale everything','Critical only','Vibration off'][m];
    return {
      label:'Virtual motor',buttons:['Wave','Pickup','SOS','Next event'],
      goal:'Classify the event from the written cue or the pulse timeline. This illustration does not vibrate your device.',
      status:title+'. Event · '+label+'. '+(multiplier?'Peak '+Math.round(Math.max(...pulses)*100)+'%.':'No pulses.')+' '+(answer<0?'Choose an event.':answer===a?'Matched.':'Try again.'),
      footer:answer<0?'Waiting for response':answer===a?'Matched':'Try again',measure:'Requested '+level+'% · no hardware',
      a,pulses,answer,
      draw(k){
        h.waves(k);
        h.panel(k,43,78,632,286);
        k.word(title,68,119,21,white,720);
        k.word('Event · '+label,642,119,19,gold,670,'right');
        const icons=[0,3,1];
        h.icon(k,icons[a],112,221,41,[mint,gold,red][a]);
        pulses.forEach((v,i)=>{
          const x=191+i*38;
          k.box(x,149,28,138,'#365563',6);
          if(v)k.box(x,287-v*138,28,v*138,v>.65?gold:mint,4);
          if(eventsByKind[a][i])k.line([[x,287-eventsByKind[a][i]*138],[x+28,287-eventsByKind[a][i]*138]],white,2);
        });
        k.word('White line · original request',66,335,15,fog);
        k.word(m===2?'Off':level+'% scale',643,335,16,white,620,'right');
      }
    };
  };
  scene('rumble',{
    group:'Haptic alternatives',selector:'Motor routing',
    question:'Can I turn off vibration without missing a distress call?',
    controls:['Vibration scale/10 100 5/%','Event/Wave,Pickup,SOS'],
    defaults:[65,1],links:['x110','x103','dHH'],
    heading:'The message must survive a disabled motor',
    evidence:'Xbox recommends giving players control over haptics and conveying critical information through alternatives. The white ticks mark an invented motor request. Colored bars indicate the command after filtering. They are a timing diagram, not a physical output measurement. Actual devices differ in how pulses feel.',
    experiment:'Cycle through all three events. Filter out ordinary events, then disable every pulse. Identify the alert with only its symbol and name. Confirm that the event still occurs.',
    rows:[
      ['rumble-scale','Haptic intensity scale','A single multiplier changes the strength of the requested pulses while preserving their order.','Weak pulses can fall below a device’s useful range. Verify on supported hardware and provide a separate off switch.','Compare the original white marks to the colored bars at two scales.','Let the player scale haptic requests while preserving pulse timing, the original event and equivalent visible cues.','Inspect the requested output at two levels and off. Check representative devices and confirm no gameplay dependency on amplitude.'],
      ['critical-rumble','Filter incidental haptics','Only a distress event reaches the virtual motor. Frequent background pulses no longer compete with it.','Repeated urgent events can still be disruptive. Keep a complete disable option and redundant cues.','Choose Next event until SOS appears. Only SOS creates filled bars in this mode.','Separate urgent and ambient haptics. Keep user intensity limits and an accessible text or sound channel for every important message.','Test a noncritical pulse, an SOS and simultaneous events. Verify only enabled categories reach the output.'],
      ['silent-controller','Vibration-independent play','The event label and symbol remain available after every motor request is removed.','An important event may still be inaccessible if its only replacement is color or a tiny icon. Offer information through more than one sense.','Match the events while the motor timeline is empty. The white marks show suppressed requests.','Provide complete haptic disable while retaining named, perceivable equivalents for essential feedback. Preserve the same event rules.','Disable haptics before starting. Complete all required responses and verify no motor request escapes after reconnect or scene change.']
    ]
  });

  const base=window.guide.inactive;
  window.guide.inactive=(s,v)=>{
    if(s.scene==='mix'&&v[0]===2)return {2:'A solo mutes the harbor regardless of the saved level.'};
    if(s.scene==='rumble'&&v[0]===2)return {1:'This mode suppresses every motor request.'};
    return base(s,v);
  };
})();
