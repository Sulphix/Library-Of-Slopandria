// Acting keys are suggestions for a performance. The controls measure
// changes on this rig, never the mental state of a real person.
(() => {
  'use strict';
  const g=window.guide;
  const {rig,foot,floor,add,times,clamp,mix,ease,rot}=g.rig;
  const {sin,abs,round,PI,max}=Math;
  const faceShot=[3.35,226,114,252,205];
  const portrait=(h={},shape={})=>rig({x:226,y:213,tilt:0,neck:0,twist:0,yaw:0,head:h,
    feet:[{...foot(201),flip:true},foot(251)],...shape});
  function landmark(a,x,y){
    const h=a.head;
    return add(a.crown,rot([12*h.turn+(1-.24*abs(h.turn))*x,2+(h.nod||0)+y],h.angle||0));
  }
  g.portrait=portrait;g.landmark=landmark;g.faceShot=faceShot;
  function pupil(a){
    const h=a.head,scale=1-max(0,h.turn)*.45;
    return landmark(a,8.6+(h.eyeX||0)*2.45*scale,-.7+(h.eyeY||0)*2.25);
  }
  const blink=(f,at,down=3,closed=1,up=4)=>ease(f,at-down,at)-ease(f,at+closed,at+closed+up);
  const target=(k,x,y)=>{
    k.oval(x,y,3.8,3.8,'#fff6b8','#985338',.52);
    k.oval(x,y,1.9,1.9,'#bb482b');
    for(let i=0;i<4;i++){
      const delta=rot([5,0],90*i);
      k.line([add([x,y],delta),add([x,y],times(delta,1.4))],'#fff4be',.81);
    }
  };
  g.lesson({
    group:'Eyes and head',selector:'Who leads',question:'Which should turn first when the character notices something?',
    controls:['Head turn/35 90 5/%/Share of this rig’s available turn.','Head duration/6 18 2/ frames'],
    defaults:[75,12],view:0,citations:'gaze blink',heading:'An eye shift and a head turn have separate onsets',
    evidence:'Andrist and colleagues describe how the delay between eyes and head varies with task and target. Their review notes that eyes often lead for a visual target, while the head can lead for a sound. These three clips illustrate choices, not a universal delay. The chart compares progress through the eye and head channels.',
    experiment:'Pause on frame 13. Compare gaze direction and head direction. The pale line is head progress and the green line is eye progress. Move the head duration while keeping the eye shift unchanged.',
    rows:[
      ['eye-lead','Eyes lead the head','The pupils move first. A slower turn follows, so the new target reads before the face finishes turning.','With too long a lead, the eyes can appear stuck at an extreme.','Watch the pupils move before the nose starts across.','Lead the turn with a quick eye shift toward the visual target. Keep the final pose.','Compare the first changed frames of the pupils and nose.'],
      ['simultaneous-look','Shared gaze onset','Starting both channels together makes the change feel coordinated, even when the eyes finish first.','Matching every channel throughout can make the face feel mechanically linked.','The two curves leave zero together and finish at different times.','Start the eye shift and head turn on one cue. Preserve their different durations.','Check a shared onset and an earlier finish for the eyes.'],
      ['head-lead','Head leads the eyes','Beginning the turn while the eyes linger on the old direction delays the visible change of focus.','A long delay can make the viewer unsure where the character is looking.','Look at the nose just before the pupils begin to move.','Turn toward an offscreen cue before releasing the old gaze. Keep the target and final pose.','Verify the head begins first and both channels resolve in agreement.']
    ],
    clip([mode,amount,n]){
      const eyes=[10,10,16][mode],turn=[16,10,10][mode];
      return {n:46,focus:13,camera:faceShot,name:'Eye progress',chartLabel:'Pale · head turn',track:'Pupil',unit:'%',range:[0,100],
        marks:[[9,'Before'],[13,'Lead'],[18,'Follow'],[34,'Arrive']],
        sample(f){
          const q=ease(f,eyes,eyes+3),r=ease(f,turn,turn+n),look=-.82+q*1.65;
          const actor=portrait({turn:(2*r-1)*amount/100,eyeX:look,angle:5-8*r,smile:.2});
          return {actor,value:q*100,ref:r*100,focus:pupil(actor),phase:f<10?'Waiting':f<16?['Eyes first','Together','Head first'][mode]:r===1?'Arrived':'Orienting',
            note:'Head progress '+round(r*100)+'%'};
        }};
    }
  });
  g.lesson({
    group:'Eye targeting',selector:'Eye motion',question:'How do I make the character locate a small target with the eyes alone?',
    controls:['Eye range/45 100 5/%','Target reveal/8 24 2/ frames'],
    defaults:[95,14],view:0,citations:'blink dart gaze',
    heading:'A shift of attention can take more than one movement',
    evidence:'A saccade is a rapid change of gaze. A study of animated gaze models undershoots, in which the first movement stops short. Here a second shift makes up the difference. The numbers are expressive control values. The front view shows the timing of the eye shapes without reconstructing a 3D line of sight.',
    experiment:'Watch the target appear, then step through First look and Check. Inspect the pupil channel for a second correction. Check the same example at normal speed to see whether it is perceptible.',
    rows:[
      ['single-saccade','Single eye dart','One fast movement between held directions makes the new point of interest unmistakable.','A rigid hold can look vacant on a long shot.','The head stays still when the target appears on the right.','Shift the gaze in a short dart and hold the destination. Keep the head still.','Check that the eye channel has one transition and no drift after it.'],
      ['saccade-correction','Corrective saccade','A first glance stops short. A smaller adjustment then closes the remaining gap to the target.','An oversized correction can read as looking at two different objects.','Watch for the short plateau before the final shift.','Break a gaze shift into a primary movement and a smaller correction. Preserve the final target.','Check that the second movement is shorter and goes in the same direction.'],
      ['searching-look','Searching glance','A return toward the old side interrupts the new fixation before the gaze settles. It suggests comparison.','Unmotivated repeated darts can distract from the main action.','Look for a reversal after First look.','Stage a short visual check back toward the previous location. Preserve the head pose.','Verify the two clear directions and a final settled look at the intended target.']
    ],
    clip([mode,amount,at]){
      return {n:at+32,focus:at+8,camera:faceShot,name:'Eye position',unit:'%',track:'Pupil',range:[-100,100],
        marks:[[at,'Reveal'],[at+5,'First look'],[at+11,'Check'],[at+21,'Settle']],
        over(k,s,f){target(k,f<at?176:276,116)},
        sample(f){
          const a=ease(f,at+2,at+5),b=ease(f,at+10,at+12),c=ease(f,at+16,at+19);
          const q=[a,.73*a+.27*b,a-.74*b+.74*c][mode];
          const x=(q*2-1)*amount;
          const actor=portrait({eyeX:x/100,brow:.8*a,smile:.2,open:1+.16*a});
          return {actor,value:x,focus:pupil(actor),note:'Head fixed  /  pupil channel',phase:f<at?'Old target':f<at+20?'Finding':'Settled'};
        }};
    }
  });
  g.lesson({
    group:'Blink phrasing',selector:'Lids',question:'How can I give the blink a reason instead of repeating it on a timer?',
    controls:['Blink beat/12 28 2/ frames','Reopen duration/2 8/ frames'],
    defaults:[18,4],view:0,citations:'blink thought',
    heading:'Closing, holding and reopening are different edits',
    evidence:'Natasha Krinsky shows how to draw closure and reopening separately. Shawn Kelly recommends looking for a reason to interrupt the gaze. The four versions share a glance and differ in lid timing or depth. Interpretations such as hesitation are performance suggestions. The percentage is a rig opening, not an emotion scale.',
    experiment:'Choose frame 18 for the blink. Check frames 18, 21 and 26 while the eyes change direction. Keep the glance fixed, then move the blink beat away from it.',
    rows:[
      ['blink-closure','Full blink','Closing the lids interrupts the visible eye movement. Reopening reveals where the gaze landed.','A long blackout can obscure a crucial moment of recognition.','Check the pupil position immediately before and after the closed frame.','Place one full blink across the gaze change. Preserve the underlying target timing.','Inspect the closed frame and the direction revealed on reopening.'],
      ['partial-blink','Partial blink','A shallow dip in the eyelids punctuates the look without fully concealing the eyes.','Small lid changes may disappear on a distant face.','At Blink the opening stays above zero.','Lower the lids briefly without closing the eyes. Keep the attention cue.','Check that the pupils remain readable at the intended screen size.'],
      ['blink-hold','Held blink','Keeping the lids closed after the dip delays the reveal of the next look.','A lengthy hold can suggest sleep or a deliberate refusal to look.','Compare the flat interval at zero with the full blink.','Lengthen the closed portion of the blink while preserving the original gaze animation.','Count the hidden frames and inspect the first visible eye pose.'],
      ['double-blink','Double blink','A shorter second dip repeats the accent without repeating the head turn.','Making both dips identical can feel mechanical.','Look for two distinct troughs with an open interval.','Add a lighter second blink after the first has reopened. Preserve the head and gaze.','Confirm that the two dips remain distinct at playback speed.']
    ],
    clip([mode,at,n]){
      const closed=mode===2?6:1;
      return {n:at+n+22,focus:at+3,camera:faceShot,name:'Lid opening',track:'Upper lid',unit:'%',range:[0,100],
        marks:[[at-3,'Close'],[at,'Blink'],[at+3,'Reveal'],[at+n+5,'Later']],
        sample(f){
          const amount=blink(f,at,3,closed,n)*(mode===1?.57:1)+(mode===3?.8*blink(f,at+n+5,2,1,n):0);
          const q=ease(f,16,20),open=1-amount;
          const actor=portrait({open,eyeX:-.85+1.65*q,brow:-1.6*amount,turn:mix(-.15,.22,ease(f,17,28))});
          return {actor,focus:landmark(actor,8.6,-.7-4*open),value:100*open,
            note:'Gaze change · frames 16–20',phase:open<.05?'Closed':open>.98?'Open':'Lids moving'};
        }};
    }
  });
  g.lesson({
    group:'Reaction beats',selector:'Reaction',question:'How do I leave room for a thought before the face reacts?',
    controls:['Reaction beat/18 34 2/ frames/Move the strongest expression against a fixed cue.','Accent size/40 100 5/%'],
    defaults:[26,85],view:0,citations:'take face beats',
    heading:'Distinguish noticing a cue from reacting to it',
    evidence:'School of Motion describes the character take as a reaction built from a start, preparation, accent and settle. Animation Mentor also recommends leaving time for a change of thought. This silent exercise places a light cue at frame 10. Head movement, brow motion and the hold before an accent affect how the reaction reads.',
    experiment:'Keep the accent on frame 26. Jump to Cue and advance to Prepare. Compare whether the performer changes as soon as the light appears, holds, or dips before reacting.',
    rows:[
      ['gradual-reaction','Gradual reaction','The face starts changing as soon as the signal appears. One continuous rise connects noticing to understanding.','With little contrast between moments the decision can be hard to locate.','Follow the eyebrows from Cue to Accent.','Develop the reaction steadily from the visible cue. Preserve the destination pose.','Check a continuous change of expression with no intervening freeze.'],
      ['thought-beat','Thought beat','The eyes find the cue first. A quiet interval separates seeing from the stronger reaction.','A long empty interval may look like a missed response.','Look for the eyes reaching the light before the brows rise.','Insert a readable processing beat between the glance and the response. Keep the cue and final expression.','Time the gap and check that viewers can identify what prompted the reaction.'],
      ['reaction-take','Anticipated take','A brief dip precedes a larger upward accent. The reversal makes the reaction stand out.','A large preparation can turn a restrained response into broad comedy.','Pause on Prepare and Accent to compare head height and lids.','Compress the reaction before an upward facial accent and settle. Keep the initial glance.','Check that the dip, accent and settling pose read as a single response.'],
      ['double-take','Double take','A first look starts to withdraw before a second, stronger response brings attention back.','An unclear return direction can suggest two separate events.','Watch the eyes turn away briefly before the main accent.','Stage a first glance, partial turn away and second reaction to the same cue. Preserve the target location.','Verify two distinct responses with a readable reversal between them.']
    ],
    clip([mode,at,size]){
      return {n:at+24,focus:at-4,camera:[2.78,228,116,251,211],name:'Brow lift',track:'Brow',unit:' u',range:[-2,4.2],
        marks:[[10,'Cue'],[at-4,'Prepare'],[at,'Accent'],[at+13,'Settle']],
        over(k,s,f){if(f>=10)target(k,281,123)},
        sample(f){
          const look=ease(f,10,13);
          const first=mode===3?look-ease(f,14,at-2):0;
          const load=mode===2?ease(f,at-8,at-4)-ease(f,at-4,at):0;
          const accent=ease(f,mode?at-4:10,at),settle=ease(f,at+1,at+14);
          const q=(accent-(mode===2?.52:.32)*settle+.34*first-.48*load)*size/100;
          const gaze=mode===3?clamp(first+accent):look;
          const actor=portrait({turn:-.18+.48*gaze,eyeX:1.55*gaze-.62,angle:5-12*q,smile:1-1.6*gaze,
            brow:4*q,open:clamp(.87+q*.5-.5*load,0,1.35),mouth:max(0,q*5),width:4.7},
            {height:1+q*.12,tilt:2-5*q});
          return {actor,focus:landmark(actor,8.6,-8-q*4),value:4*q,note:'Light appears on frame 10',
            phase:f<10?'Waiting':f<at?'Notice':f<at+2?'Accent':'Settle'};
        }};
    }
  });
  g.lesson({
    group:'Holding a pose',selector:'Hold type',question:'How do I keep a pose alive without making the character fidget?',
    controls:['Held interval/26 58 4/ frames','Pointing angle/58 98 4/°'],
    defaults:[42,82],view:0,citations:'hold beats',
    heading:'Let the pose read before adding movement',
    evidence:'Shawn Kelly distinguishes freezing, easing into a hold, passing slightly beyond it and adding subtle ambient movement. Here the hand reaches a pointing pose and stays there before returning. The chart tracks its vertical height. The tiny breathing motion is a stylized performance choice.',
    experiment:'Pause at Arrival, then compare the hand at frames 19 and 24. Switch to Motion path to check whether the extra travel changes the intended line of the gesture.',
    rows:[
      ['dead-hold','Dead hold','Repeating an exact pose puts complete emphasis on its shape or a comic pause.','In a naturalistic performance it can look like playback stopped.','Step through the hold and check that no part moves.','Freeze the resolved pose for a deliberate pause. Preserve the surrounding beats.','Compare two frames inside the hold for identical silhouettes.'],
      ['moving-hold','Moving hold','A small tail of motion eases into the final pose while the main gesture already reads clearly.','Constant drift throughout a long hold can obscure the intended stop.','The wrist still creeps toward the target after Arrival.','Continue the pointing gesture by a small, diminishing amount into the hold. Keep the main beat.','Verify the pose reads on arrival and settles before the next gesture.'],
      ['overshoot-hold','Overshoot and settle','The wrist briefly crosses the target before easing back. The reversal helps a fast arrival feel controlled.','An oversized crossing makes the hand seem to miss its target.','Watch the small upward spike before the level part of the track.','Take the hand slightly through the resting pose and recover. Preserve the final aim.','Check a single overshoot and no drift after recovery.'],
      ['ambient-hold','Breathing hold','A slight rise of the torso carries the shoulders and hand without changing the basic gesture.','Large cycles can look like bouncing or shift a carefully aimed fingertip.','Watch the collar and hand rise together during the pause.','Add a low-amplitude breath underneath the held gesture. Keep the head direction and foot contacts.','Check that the rhythm is subtle and the hand stays inside its target region.']
    ],
    clip([mode,len,angle]){
      const end=16+len;
      return {n:end+19,focus:20,name:'Wrist height',track:'Wrist',
        marks:[[16,'Arrival'],[20,'Inspect'],[end,'Return']],
        sample(f){
          const u=ease(f,0,16)-ease(f,end,end+16);
          const a=mode===1?-.10*(ease(f,0,16)-ease(f,16,32)):mode===2?.11*(ease(f,8,16)-ease(f,16,27)):0;
          const breath=mode===3&&f>16&&f<end?.052*sin(PI*(f-16)/len)**2:0;
          const theta=16+(angle-16)*(u+a);
          const actor=rig({x:207,height:1+breath,head:{eyeX:.8,eyeY:.3-u*.57,angle:4-6*u},
            arms:[{upper:-15,lower:6},{upper:theta-12,lower:theta+12,wrist:theta,grip:'point'}]});
          const focus=actor.hands[1][2];
          return {actor,focus,value:floor-focus[1],phase:f<16?'Gesture':f<end?'Hold':'Return',
            note:'Hold window '+len+' frames'};
        }};
    }
  });
  g.lesson({
    group:'Gesture hierarchy',selector:'Phrasing',question:'Why do both hands hit every word like a metronome?',
    controls:['Accent interval/10 22 2/ frames','Reach angle/38 74 4/°'],
    defaults:[16,58],view:0,citations:'beats posture principles',
    heading:'Decide which action should lead',
    evidence:'Animators often layer small accents over a major pose. They can support the central idea or compete with it. Here the first beat lifts the near hand. The other hand either mirrors it, answers later, provides a small secondary accent or stays near the torso. The pale curve tracks the other arm.',
    experiment:'Jump to the first emphasis and check the outline of each hand. Scrub to the second. Ask which gesture appears to be the principal statement. Compare with Silhouette.',
    rows:[
      ['arm-twinning','Mirrored gesture','Starting and stopping both arms together makes a strong symmetrical shape.','Repeated symmetry can flatten conversational emphasis.','Both hands reach their widest point on one beat.','Mirror the arm gesture intentionally for a unified emphasis. Preserve the torso cue.','Compare hand heights and peak times across both sides.'],
      ['alternating-gesture','Alternating hand beats','The second hand answers after the first begins to fall. The accent changes sides.','Matching every phrase this way can look rehearsed and predictable.','Check which hand is highest at each beat.','Separate the two hand gestures across successive accents. Keep the first beat.','Verify distinct peaks without a long empty interval.'],
      ['secondary-gesture','Secondary hand action','A small movement of the other hand supports the main gesture without repeating its full range.','If the secondary action becomes larger or earlier it can claim the emphasis.','Compare the heights of the green and pale curves.','Follow a strong presenting action with a smaller supporting gesture. Keep the primary line of action.','Check which hand attracts attention first and whether the support obscures it.'],
      ['gesture-anchor','Quiet supporting hand','Holding the other hand near the torso leaves one moving silhouette to carry the emphasis.','A frozen support can feel rigid if the whole body is otherwise animated broadly.','Follow the still palm against the moving chest.','Give the gesture one active hand and a quiet support. Preserve the torso cue and lead-hand peak.','Check that the active side remains readable with the face hidden.']
    ],
    clip([mode,n,angle]){
      const beat=15+ n;
      return {n:beat+23,focus:15,name:'Near arm swing',unit:'°',track:'Wrist',chartLabel:'Pale · other arm',
        marks:[[6,'Prepare'],[15,'First'],[beat,'Second'],[beat+14,'Rest']],
        sample(f){
          const a=ease(f,3,15)-ease(f,15,beat+10),b=ease(f,15,beat)-ease(f,beat,beat+14);
          const q=[a,b,.36*b,0][mode];
          const actor=portrait({angle:3-6*a+2*b,eyeX:.5*a,smile:1},
            {arms:[{upper:-14-angle*q,lower:-7-angle*q},{upper:14+angle*a,lower:7+angle*a}],
              height:1+.05*a-.02*b});
          return {actor,value:a*angle,ref:q*angle,focus:actor.hands[1][2],note:'Other arm '+round(angle*q)+'°',
            phase:f<15?'Lead':f<beat?'Between beats':'Recovery'};
        }};
    }
  });
})();
