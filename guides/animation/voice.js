// Optional synthetic rehearsal tones. A small additive oscillator bank
// approximates three vowel colors. No files, recording or speech service.
(() => {
  'use strict';
  const g=window.guide;
  const {ease,tau}=g.rig;
  const {sin,abs,round,exp,max,min,sqrt}=Math;
  const syllables=['AH','EE','OO'];
  // Formant centers from the Princeton reference in the guide. Amplitudes,
  // pitch, widths, transitions and pulse lengths are instructional choices.
  const peaks=[[730,1090,2440],[270,2290,3010],[300,870,2240]];
  const sampleRate=24000;
  const generated=new Map();
  function vowel(i,n,rate){
    const base=132+i*14,frequencies=peaks[i];
    const buffer=new Float32Array(n);
    const amplitude=f=>frequencies.reduce((s,r,k)=>s+[1,.7,.33][k]*exp(-.5*((f-r)/[71,93,154][k])**2),0);
    for(let h=1;h<=26;h++){
      const weight=(amplitude(base*h)+.125/h)/sqrt(h);
      const delta=tau*h*base/rate;
      for(let j=0;j<n;j++)buffer[j]+=weight*sin(delta*j);
    }
    let peak=.001;
    for(const v of buffer)peak=max(peak,abs(v));
    for(let j=0;j<n;j++)buffer[j]*=.16/peak*min(1,j/(rate*.022),(n-1-j)/(rate*.032));
    return buffer;
  }
  g.cueSamples=plan=>{
    const key=plan.n+'|'+plan.tones.join(',');
    if(generated.has(key))return generated.get(key);
    const buffer=new Float32Array(round(plan.n*sampleRate/24));
    for(const [i,t] of plan.tones.entries()){
      const start=round(t*sampleRate/24);
      const release=round((t+8)*sampleRate/24);
      buffer.set(vowel(i,release-start,sampleRate),start);
    }
    generated.set(key,buffer);
    return buffer;
  };
  g.audioTool=state=>{
    let ctx=null,button=null,enabled=false,source=null,bufferData=null,buffer=null;
    let rate=1,start=0,last=-1,epoch=0;
    const stop=()=>{
      if(source){source.stop();source.disconnect();source=null}
      last=-1;
    };
    const mute=()=>{
      epoch++;enabled=false;stop();
      if(button){button.textContent='Hear vowel cues';button.setAttribute('aria-pressed','false')}
    };
    const hide=()=>{if(document.hidden)mute()};
    const activate=async()=>{
      if(enabled){mute();return}
      const token=++epoch;
      try{
        ctx??=new AudioContext();
        await ctx.resume();
        if(token!==epoch||document.hidden||button.hidden)return;
        enabled=true;
        button.textContent='Mute vowel cues';button.setAttribute('aria-pressed','true');
        document.getElementById('home').click();
        if(document.getElementById('play').textContent.includes('Play'))document.getElementById('play').click();
        state.redraw();
      }catch{button.textContent='Audio unavailable';button.disabled=true}
    };
    return {
      update(plan){
        if(!plan.tones){if(button&&!button.hidden){mute();button.hidden=true}return}
        if(!button){
          button=document.createElement('button');button.type='button';
          button.title='Replay with three synthetic vowels. Changing speed also changes pitch.';
          button.onclick=activate;
          state.tools.append(button);mute();
          document.addEventListener('visibilitychange',hide);
          window.addEventListener('pagehide',mute);
        }
        button.hidden=false;
      },
      tick(plan,f,paused){
        if(!enabled)return;
        if(!plan.tones||paused||document.hidden){stop();return}
        const data=g.cueSamples(plan),speed=+document.getElementById('speed').value;
        const offset=f/24;
        if(!source||data!==bufferData||speed!==rate||f<last||abs((ctx.currentTime-start)*rate-offset)>.095){
          stop();
          if(data!==bufferData){
            buffer=ctx.createBuffer(1,data.length,sampleRate);buffer.copyToChannel(data,0);bufferData=data;
          }
          source=ctx.createBufferSource();source.buffer=buffer;rate=speed;
          source.playbackRate.value=speed;source.connect(ctx.destination);
          start=ctx.currentTime-offset/rate;source.start(0,offset);
        }
        last=f;
      },
      dispose(){
        mute();ctx?.close();document.removeEventListener('visibilitychange',hide);window.removeEventListener('pagehide',mute);
      }
    };
  };
  const time='Cue spacing/14 24 2/ frames/Distance between the starts of the optional synthetic vowels.';
  const amount='Jaw range/50 115 5/%';
  function script(spacing){
    const tones=[10,10+spacing,10+spacing*2],n=tones[2]+17;
    const marks=tones.map((f,i)=>[f,syllables[i]]);
    return {n,tones,marks};
  }
  function shapes(f,cues,{anticipation=0,mode=1,range=1,closure=3}={}){
    let mouth=0,width=5.5,teeth=false,smile=0,label='Rest';
    for(const [i,t] of cues.entries()){
      const distance=f-t;
      const envelope=ease(distance,-1,2)-ease(distance,5,9);
      const lips=ease(distance,-1-anticipation,2-anticipation)-ease(distance,6,9);
      if(distance>=-closure&&distance<0)label='Seal';
      if(distance>=0&&distance<9)label=syllables[i];
      mouth+=envelope*range*[8.5,3.8,5.9][i];
      if(mode){
        width+=lips*[.7,3.2,-2.5][i];
        if(envelope>.36&&i===1)teeth=true;
        smile+=lips*[.1,.45,-.1][i];
      }
    }
    return {mouth,width,teeth,smile,label};
  }
  const cueAt=(f,cues)=>syllables[cues.findIndex(t=>f>=t&&f<t+8)]||'quiet';
  g.lesson({
    group:'Speech shapes',selector:'Animation pass',question:'Why does the jaw open on every sound but the mouth still looks wrong?',
    controls:[amount,time],defaults:[95,18],view:0,citations:'lip dialogue viseme jali vowel',
    heading:'Separate opening the jaw from shaping the lips',
    evidence:'A viseme is a visible speech pose. Multiple sounds can share one. The JALI paper separates jaw and lip controls. This simplified performance adds width and rounding to the same jaw pass, then starts the next shape earlier. Hear vowel cues plays three synthetic timbres based on nominal resonances from Peterson and Barney. These are timing aids, not a recording.',
    experiment:'Keep the jaw range fixed and jump to EE and OO. Compare the lip width before the sound starts. Enable the vowel cues at normal speed to hear the same pulses under each face.',
    rows:[
      ['jaw-pass','Jaw timing pass','Opening on the major vowel beats creates a readable rhythm before shaping individual sounds.','A vertical flap alone cannot distinguish rounded from spread vowels.','The jaw changes height while mouth width stays fixed.','Block the jaw to the main vowel accents. Preserve the audio and head motion.','Check each opening against the corresponding sound before adding lip detail.'],
      ['viseme','Viseme pass','Spreading the lips for EE and rounding them for OO adds recognizable shapes to the vertical rhythm.','A single fixed pose per phoneme ignores neighboring sounds and the performer’s delivery.','Compare EE and OO two frames after their cue buttons.','Layer mouth shapes over the jaw rhythm. Preserve the main openings and sound timing.','Inspect the spread and round shapes at the stressed vowels.'],
      ['coarticulation','Anticipatory lip shaping','The lips begin preparing a new vowel while the jaw is still quiet. Overlap reduces the impression of separate switches.','Early rounding can spoil a preceding shape. Use the actual speaker as reference.','Step back two frames from OO and watch the corners narrow.','Prepare the next lip shape slightly ahead of the jaw change. Keep the existing vowel timing.','Check that the preceding shape remains clear and the transition stays continuous.','coarticulation overlapping visemes']
    ],
    clip([mode,size,spacing]){
      const info=script(spacing);
      return {...info,focus:info.tones[2]-1,camera:g.faceShot,name:'Lip width',unit:' u',range:[0,19],track:'Mouth corner',
        sample(f){
          const h=shapes(f,info.tones,{anticipation:mode===2?3:0,mode,range:size/100});
          const actor=g.portrait(h);
          return {actor,value:h.width*2,focus:g.landmark(actor,1+h.width,11),phase:'Cue · '+cueAt(f,info.tones),
            note:'Jaw opening '+h.mouth.toFixed(1)+' u'};
        }};
    }
  });
  g.lesson({
    group:'Dialogue timing',selector:'Mouth edit',question:'How can I isolate a sync error without moving the audio?',
    controls:['Mouth shift/-5 5/ frames/Negative shifts lead the first cue and positive shifts lag it.',time],defaults:[-3,18],view:0,
    citations:'dialogue viseme lip vowel',
    heading:'Find out whether the offset changes across the line',
    evidence:'The pale curve is the on-cue jaw guide. The green trace shows the edited motion. A uniform offset is different from accumulated drift or a shift isolated to one syllable. This synthetic exercise makes the placement exact. Visible mouth preparation can legitimately precede a real speech sound.',
    experiment:'Set Mouth shift to −3 frames. Compare the two curves at all three vowel cues. Set the shift back to zero. The traces should coincide in each mode.',
    rows:[
      ['uniform-dialogue-shift','Uniform mouth offset','Moving every key by the same number of frames preserves mouth rhythm while shifting it against the track.','A single shift cannot fix a mismatch that grows across a line.','Look at the horizontal gap between pale and green peaks.','Move the mouth channels as a group while leaving sound and acting keys fixed.','Measure the remaining offset at the first and last accent.'],
      ['dialogue-drift','Dialogue drift','Adding an interval error at each beat pulls later mouth shapes progressively farther from their cue.','Pushing the keys far enough can crowd two neighboring shapes together.','Compare the first and third onset gaps.','Correct cumulative timing drift without moving the audio. Preserve the first reliable mouth cue.','Compare early, middle and late synchronization after retiming.'],
      ['local-dialogue-edit','Local mouth retime','Moving just the middle shape lets the outer beats stay locked. The two surrounding gaps change in opposite directions.','A large local edit can leave too little time for the lips to travel.','The pale and green traces separate at EE only.','Retime the isolated middle shape. Keep both neighboring accents and the sound unchanged.','Verify the outer beats still align and the connecting poses remain readable.']
    ],
    clip([mode,shift,spacing]){
      const info=script(spacing);
      const offsets=[[shift,shift,shift],[0,shift,shift*2],[0,shift,0]][mode];
      const gates=info.tones.map((t,i)=>t+offsets[i]);
      return {...info,n:info.n+8,focus:info.tones[1]+1,camera:g.faceShot,
        name:'Jaw opening',chartLabel:'Pale · on cue',track:'Lower lip',range:[0,12],
        sample(f){
          const h=shapes(f,gates),actor=g.portrait(h);
          return {actor,value:h.mouth,ref:shapes(f,info.tones).mouth,
            focus:g.landmark(actor,1,11+h.mouth*.72),phase:'Cue · '+cueAt(f,info.tones),
            note:'Shifts '+offsets.join('  /  ')+' frames'};
        }};
    }
  });
  g.lesson({
    group:'Spoken accents',selector:'Body emphasis',question:'How do I keep dialogue from looking like nothing but talking lips?',
    controls:['Emphasis/30 100 5/%',time],defaults:[85,20],view:0,citations:'dialogue beats posture vowel',
    heading:'Give the body a phrase to play',
    evidence:'Animation Mentor recommends planning attitude, hands and head before polishing lips. This example holds the three vowel cues and mouth track fixed. One version marks every sound, another saves a gesture for the middle beat, and the third prepares that gesture in advance. The intended emphasis is a directing choice.',
    experiment:'Play once muted and guess which vowel the body emphasizes. Jump to the frame just before EE, then enable the synthetic cues and compare when the hand and jaw change.',
    rows:[
      ['beat-punching','Marking every beat','Accenting each sound gives the gestures an explicit rhythm. It can suit a rehearsal count.','A mechanical rise on every syllable can flatten conversational emphasis.','The same wrist peak repeats at every vowel.','Mark the three rhythmic cues with equivalent arm beats. Preserve the mouth track.','Verify one equal gesture per sound and judge whether the speech needs a hierarchy.'],
      ['phrase-accent','Phrase accent','One stronger gesture can organize several syllables around a central idea.','The wrong choice of accent can change the apparent meaning of the line.','Only the middle cue gets a full hand lift.','Choose one principal spoken accent for the presenting gesture. Preserve the other mouth beats.','Review the performance without audio and check where attention lands.'],
      ['gesture-lead','Gesture leading speech','The hand reaches its emphasis just before the central syllable. The body appears to prepare the line.','A large lead can make the gesture look like a response to an earlier sound.','Step back four frames from the middle cue.','Lead the important spoken word with a prepared gesture. Keep the sound and mouth timing.','Count the lead frames and verify that the gesture remains associated with the intended word.']
    ],
    clip([mode,amount,spacing]){
      const info=script(spacing);
      const beats=mode===0?info.tones:[info.tones[1]-(mode===2?4:0)];
      return {...info,focus:info.tones[0],name:'Arm accent',track:'Wrist',unit:'%',range:[0,100],
        camera:[1.38,234,159,257,194],
        sample(f){
          const q=beats.reduce((sum,t)=>sum+ease(f,t-6,t)-ease(f,t,t+7),0)*amount/100;
          const h=shapes(f,info.tones);
          const actor=g.portrait({...h,angle:q*7,brow:q*2.15},{arms:[{upper:-11,lower:-4},{upper:20+27*q,lower:35+82*q,wrist:39+74*q}]});
          return {actor,value:100*q,focus:actor.hands[1][2],phase:'Cue · '+cueAt(f,info.tones),
            note:'Same three synthetic vowels'};
        }};
    }
  });
})();
