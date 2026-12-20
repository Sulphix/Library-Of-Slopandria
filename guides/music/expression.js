// The same eight notes make timing, strength and release independent choices.
(() => {
  'use strict';
  const g=window.guide;
  const {study,score,tempo,sound,family,name,theory}=g.music;
  const melody=[60,62,64,67,69,67,62,60];
  const notation=['Harmony and Musicianship with Solfège · Terms and symbols','https://pressbooks.pub/harmonyandmusicianshipwithsolfege/chapter/terminology/'];
  const dynamics=['Music in Motion · Articulation and dynamics','https://pressbooks.pub/musicinmotion/back-matter/articulation-and-dynamic-terms/'];
  const contrast=theory('Articulation and dynamics','The-Elements-of-Music');
  const db=v=>Math.round(20*Math.log10(v));
  function phrase(k,s,v,t,state){
    const {head,foot,word,box,line,teal,rust,ink,gold}=k;
    const q=g.score(s,v),left=34,width=652,dx=width/q.length;
    head(s.title,(q.tempoLabel||q.bpm+' BPM')+' · '+(q.step*q.length).toFixed(2)+' s loop');
    const X=x=>left+dx*x;
    box(left,82,width,126,'#e1e6e1',6);
    box(left,255,width,92,'#f1e7de',6);
    word(q.measure,33,240,16,ink,660);
    for(const [i,e] of q.notes.entries()){
      const x=X(e.x),w=e.w*dx,cell=dx*q.slots[i];
      word(String(i+1),x+2,71,16,ink,630);
      line([[x,79],[x,208]],'#b2c4bf',1.25);
      const y=174-(e.n-60)*9;
      box(x,y,w,23,teal,3);
      word(name(e.n),x+w/2,y+16,14,'white',600,'center',Math.max(12,w-5));
      line([[x,255],[x,347]],'#dac4b4',1.25);
      box(x+3,346-e.height*60,cell-6,e.height*60,rust,3);
      word(e.value,x+cell/2,277,15,ink,660,'center',cell-5);
    }
    const beat=g.audio.beat(state);
    if(beat!=null)line([[X(beat),79],[X(beat),350]],gold,4);
    word(q.detail,26,383,17,ink,590,'left',668);
    foot(q.caption,'Green = sounding length');
  }
  study({
    group:'Shaping a phrase',question:'How do I build intensity without speeding up or adding instruments?',
    selector:'Dynamics',choices:['Crescendo','Decrescendo','Swell','Terraced','Accent'],
    controls:['Contrast/3 24 3/ dB/Distance from the quietest note to the strongest.',sound,tempo],defaults:[15,0,120],draw:phrase,
    links:[contrast,dynamics,notation,['University of North Georgia · Terraced dynamics','https://web.ung.edu/media/university-press/Understanding%20Music-Past%20and%20Present-082817.pdf#page=119']],
    heading:'The phrase can grow in strength while the clock holds still',
    evidence:'Crescendo and decrescendo describe changes over time. An accent can single out just one attack. Here each bar below the melody shows its relative gain as a fraction of the strongest note. The numbers use decibels relative to that peak. These are illustrative gain settings. A live player might also change tone color, and perceived loudness can differ across pitches.',
    experiment:'Pin Crescendo at 15 dB. Compare Terraced at the same contrast. Count the levels you hear. Then select Accent and check that all eight notes still start at the same times.',
    rows:[
      ['crescendo','Crescendo','Each note starts a little stronger, so a line can approach a high point even as the melody comes down.','If the first note starts too close to the loudest available level, the line has little room to grow.','Hear the last C outrank the higher A. Each lower bar is taller than the last.','Build a crescendo over the phrase. Preserve pitches and timing, leave headroom and verify that the final note is strongest.','gradual rise dynamics louder'],
      ['decrescendo','Decrescendo','Successively softer notes let the phrase recede without stretching the beat.','Later notes may disappear behind a backing part, especially if their attacks are soft.','Listen through the final quiet C. Compare the spacing with Crescendo.','Taper the phrase gradually without changing its tempo or pitches. Check that the quiet ending still carries in context.','diminuendo gradual fade softer'],
      ['phrase-swell','Dynamic swell','A rise followed by a fall gives the phrase a local summit. Both halves can meet at the same quiet level.','A peak on the wrong syllable or harmony can compete with the intended emphasis.','The two notes in the middle share the strongest setting. Compare the equal outside levels.','Build to a central peak and recede to the starting level. Hold rhythm and instrumentation fixed. Listen for a clear crest at the intended note.','hairpin crescendo decrescendo'],
      ['terraced-dynamics','Terraced dynamics','One sustained level gives way to another at a clear boundary. The contrast can mark a new group of notes.','An abrupt jump can make a connected line sound broken. Decide whether the change belongs at that boundary.','Listen for one level change between notes four and five. There is no ramp between them.','Step the dynamics at the phrase boundary while keeping the melody and pulse. Verify each group has a stable level and compare with a gradual rise.','abrupt change soft loud'],
      ['dynamic-accent','Dynamic accent','Making one attack stronger draws attention to that note without changing its pitch, length or place in the beat.','An overly strong accent can suggest a different grouping or mask a simultaneous part.','Only the fourth note gets the full level. Count past it to check the beat stays even.','Accent one chosen note. Hold every onset and duration fixed. Check that the following note immediately returns to the previous level.','stress emphasis']
    ],
    checks:'Compare the attack levels in order and audition at one playback setting. Check that neither added notes nor timing changes account for the difference.',
    arrange([m,range,tone,bpm]){
      const q=score(bpm,16,['Melody'],['Rising','Falling','Rise and fall','One jump','Single emphasis'][m],
        'Dynamics vary by '+range+' dB   ·   the eight attacks stay one beat apart');
      q.measure='Relative level in dB   ·   0 marks the strongest attack';
      q.slots=Array(8).fill(2);
      melody.forEach((n,i)=>{
        const reduction=range*[1-i/7,i/7,Math.max(0,(Math.abs(i-3.5)-.5)/3),i<4?1:0,i===3?0:1][m];
        const v=10**(-reduction/20);
        q.add(0,i*2,n,1.66,family[tone],v);
        Object.assign(q.notes.at(-1),{height:v,value:String(db(v)),annotation:db(v)+' dB relative to peak'});
      });
      return q;
    }
  });
  study({
    group:'Connections between notes',question:'Why does the same rhythm sound clipped in one take and flowing in another?',
    selector:'Touch',choices:['Staccato','Tenuto','Legato'],
    controls:['Phrase entry/1 6//First note affected. Earlier notes keep a neutral touch.',sound,tempo],defaults:[3,0,105],draw:phrase,
    links:[contrast,dynamics,notation],
    heading:'Change when a note lets go and leave its start in place',
    evidence:'Staccato separates notes. Tenuto asks the player to hold a note, sometimes with a sense of weight. Legato connects successive pitches. Here a neutral note lasts 72% of a beat, clipped notes last 35%, and held notes reach the next beat. A short overlap illustrates the connection between legato notes. These percentages are demonstration choices, and distinct instruments make those transitions differently.',
    experiment:'Start at note three. Compare the first two untouched notes with the next two. Switch from Staccato to Legato and listen at the same tempo. Try a mallet to hear what the fast decay does to the connection.',
    rows:[
      ['staccato','Staccato','Releasing each pitch early leaves a short silence before the next attack. A quicker release can make a line feel lighter.','At high speed the shortened note can lose its pitch or character. Some resonant instruments keep ringing.','Check the gaps after the entry point. The attacks stay on their original beats.','Mark the selected notes staccato. Preserve their pitches and attacks and check that each release leaves an audible gap.','detached notes'],
      ['tenuto','Tenuto','Holding the note for its full value gives it room to sound, even with separate attacks.','A held value alone cannot capture every interpretation of tenuto. A performer may add weight or separate notes slightly.','From the selected note onward, each green bar reaches its next beat line.','Give the selected notes their full written value. Maintain the pulse and check the end of each note against the next attack.','hold note'],
      ['legato','Legato','A connected transition reduces the impression of silence or a new start between neighboring pitches.','Sustaining two pitches together too long can sound like an unintended chord. Connected bowing or breath needs instrument-specific handling.','Look at the ends extending past each line. The final C stops at the loop boundary.','Join the selected pitches smoothly without moving the onsets. Check the transitions for gaps and unwanted simultaneous pitches.','smooth connected articulation']
    ],
    checks:'Compare attack times and releases individually. Verify that only the marked portion changes and audition the gaps or joins with the intended instrument.',
    arrange([m,first,tone,bpm]){
      const q=score(bpm,16,['Melody'],['Detached','Held','Connected'][m],
        'First changed note   '+first+'    ·    fixed spacing   '+Math.round(60000/bpm)+' ms');
      q.measure='Length of each sound as a percentage of one beat';
      q.slots=Array(8).fill(2);
      melody.forEach((n,i)=>{
        const pct=i<first-1?72:[35,100,i===7?100:111][m];
        q.add(0,i*2,n,pct/50,family[tone]);
        Object.assign(q.notes.at(-1),{height:pct/111,value:pct+'%'});
      });
      return q;
    }
  });
  study({
    group:'Elastic tempo',question:'How can the line hesitate and still reach its target on time?',
    selector:'Timing',choices:['Accelerando','Ritardando','Ritenuto','Rubato'],
    controls:['Beat stretch/5 40 5/%/Change in one beat’s duration at the extreme of the curve.',sound,'Reference tempo/60 160 5/ BPM'],defaults:[25,0,105],draw:phrase,
    start:'rubato',links:[notation,['Music in Motion · Tempo terms','https://pressbooks.pub/musicinmotion/back-matter/tempo-terms/'],['Timmers and colleagues · The influence of musical context on tempo rubato','https://www.mcg.uva.nl/mmm-2003/papers/mmm-21/mmm-21.html']],
    heading:'A beat gets faster when its duration gets shorter',
    evidence:'The duration below each note runs to the next attack or loop end. Green bars fill 82% of that span. The reference tempo supplies the clock. Here gradual changes use equal steps in duration, while rubato adds time early and gives it back later. Pianists can shape the same line differently as the accompaniment changes. The curves here are original illustrations. Rubato need not balance exactly in a real performance.',
    experiment:'Pin Rubato with a 25% stretch. Compare the time from the first note to the last barline with eight even beats. Try Ritardando, then Ritenuto. Locate the first delay in each.',
    rows:[
      ['accelerando','Accelerando','Each beat takes less time than the last. The phrase gains momentum without adding attacks.','A small shortening at every beat can leave no time to play the end clearly or to meet a fixed sync point.','Follow the shrinking numbers. The final attack comes earlier than on an even grid.','Accelerate gradually while preserving the notated rhythm and pitches. Specify a starting and ending tempo and check that successive beat durations decrease.','speed up tempo ramp'],
      ['ritardando','Ritardando','Increasing the distance between successive beats lets a phrase slow into its ending.','Adding time across the phrase pushes later events back. A synchronized cut or looping join may need compensation.','The durations climb from beat one. The loop resets to its opening speed.','Slow gradually into the cadence. Hold the score and relative note lengths fixed. Measure the added time and verify the next cue still lines up.','slow down rallentando tempo ramp'],
      ['ritenuto','Ritenuto','A more immediate drop in pace can make a boundary stand out. Here the last four beats use a slower pulse.','A sudden change can sound like a missed beat. The intended scope and later return to tempo need to be clear.','The first four durations match. The next four match each other at a larger value.','Hold back the tempo directly at the marked entrance. Preserve the written pattern. Check the two steady rates on either side of the change.','immediate slower tempo'],
      ['rubato','Compensating rubato','Stretching some beats and shortening others lets the melody linger while keeping an agreed arrival time.','Rigid compensation can sound forced. Independent parts may require a shared cue to meet again.','The longer beats near the start have shorter partners near the end. Total drift stays zero.','Let the line linger before its high point and recover the time afterward. Preserve the endpoint. Check individual beat durations and measure the final arrival.','expressive timing give and take']
    ],
    checks:'Record each beat duration and arrival time. Verify the direction of change, the total time gained or lost and alignment at the next required synchronization point.',
    arrange([m,stretch,tone,bpm]){
      const slots=melody.map((n,i)=>2*(1+stretch/100*[-i/7,i/7,i>=4?1:0,[0,.5,1,.5,-.5,-1,-.5,0][i]][m]));
      const length=slots.reduce((a,b)=>a+b,0),change=Math.round((length-16)*30000/bpm);
      const q=score(bpm,length,['Melody'],['Gradually faster','Gradually slower','Suddenly slower','Time recovered'][m],
        'Difference from eight even beats   '+(change>0?'+':'')+change+' ms');
      q.tempoLabel='Ref. '+bpm+' BPM';
      q.measure='Time per beat in milliseconds   ·   even beat = '+Math.round(60000/bpm)+' ms';
      q.slots=slots;
      let at=0;
      melody.forEach((n,i)=>{
        const d=slots[i],ms=Math.round(q.step*d*1000);
        q.add(0,at,n,.82*d,family[tone]);
        Object.assign(q.notes.at(-1),{height:d/2.8,value:String(ms),annotation:'Beat '+(i+1)+' lasts '+ms+' ms'});
        at+=d;
      });
      return q;
    }
  });
  const instruments=['B♭ clarinet','F horn','E♭ alto sax','B♭ tenor sax'];
  const offsets=[2,7,9,14];
  function written(k,s,v,t,state){
    const {head,foot,word,box,line,teal,rust,ink,gold}=k;
    const q=g.score(s,v),left=103,width=586,dx=width/q.length;
    head(s.title,q.bpm+' BPM · '+(q.step*q.length).toFixed(2)+' s loop');
    q.sections.forEach((text,i)=>word(text,left+4+i*width/2,80,17,ink,660,'left',width/2-12));
    word('Written',17,119,16,ink,630);
    word('Heard',17,245,16,ink,630);
    const low=Math.min(...q.notes.map(e=>e.n)),high=Math.max(...q.notes.map(e=>e.n));
    q.notes.forEach(e=>{
      const x=left+dx*e.x,w=dx*2,c=e.x<8?teal:rust;
      box(x,95,w-4,38,'#dfe5df',4);
      word(e.written,x+w/2-2,120,17,ink,600,'center');
      line([[x,147],[x,340]],'#c5d2cb',1.25);
      const y=151+(high-e.n)*153/(high-low);
      box(x,y,dx*e.w,31,c,4);
      word(e.spelling,x+dx*e.w/2,y+21,16,'white',640,'center');
    });
    const beat=g.audio.beat(state);
    if(beat!=null)line([[left+beat*dx,89],[left+beat*dx,345]],gold,4);
    word(q.detail,25,382,17,ink,580,'left',668);
    foot(q.caption,'Same tone in both phrases');
  }
  study({
    group:'Transposing instruments',question:'Why does a clarinet part sound in a different key from the notes I typed?',
    selector:'Task',choices:['Read a part','Write a part','Duplicate conversion'],
    controls:['Instrument/'+instruments.join(','),sound,tempo],defaults:[0,0,120],draw:written,
    links:[['John Paul Ito · Transposition and reading an orchestral score','https://www.andrew.cmu.edu/user/johnito/music_theory/transp/Transposition.pdf#page=5'],['University of Texas at El Paso · Instrument transpositions','https://utminers.utep.edu/charlesl/transpose.html'],['Vienna Symphonic Library · Horn in F notation','https://www.vsl.co.at/academy/brass/horn-f']],
    heading:'Read from the part to the ear, then reverse direction to write',
    evidence:'Each selected instrument sounds below modern treble-clef notation. A B♭ clarinet sounds a major second lower, F horn a perfect fifth lower, E♭ alto saxophone a major sixth lower and B♭ tenor saxophone a major ninth lower. The same synthesized tone plays both phrases to isolate the pitch difference. Historical notation, other instruments in a family and range limits need separate checks.',
    experiment:'In Read a part, switch from B♭ clarinet to B♭ tenor sax. Observe the octave difference for the same written C. Select Write a part and inspect how high the tenor part must start to sound at middle C.',
    rows:[
      ['written-to-sounding','Written to sounding pitch','An instrument’s transposition tells you which concert pitch comes out when a player reads a note.','The letter on the instrument alone can leave an entire octave ambiguous. Check the specific instrument and notation.','The written C stays fixed. Compare the reference keyboard with the selected instrument.','Convert the written part to sounding pitch using the named instrument and clef. Keep the rhythm. Verify the first concert pitch, including its octave.','concert pitch transposing instruments'],
      ['sounding-to-written','Writing a transposed part','To sound a target melody on an instrument that plays lower than written, raise the printed notes by the same interval.','A correct interval can still produce an awkward or impossible register. Check range and the player’s notation convention.','The unadjusted part sounds too low. The corrected copy sounds C4, D4, F4, E4.','Prepare the individual part from a concert score. Preserve the sounding melody. Read the part back through the intended instrument and compare every pitch and octave.','orchestration score extraction'],
      ['double-transposition','Double transposition','If you compensate by hand and the notation program compensates again, the second adjustment moves the entire melody away from the target.','Some workflows store only concert notes. Establish where conversion actually happens before changing any pitches.','The first part is ready to play. The second has been raised by the same interval again.','Trace pitch conversion from the concert score to the player’s part. Keep a single conversion and verify the sounding line survives export and playback.','transposed score notation playback wrong key']
    ],
    checks:'Check four pitches against concert pitch after a round trip through part extraction. Compare octaves and interval direction, then confirm the written range for a real player.',
    arrange([m,player,tone,bpm]){
      const d=offsets[player],instrument=instruments[player];
      const q=score(bpm,16,['Phrase 1','Phrase 2'],instrument+' · down '+d+' semitones',
        ['Read the same written C4 on two instruments','Aim for concert C4   ·   write '+name(60+d)+' for the first note','A second correction raises the heard pitch by '+d+' semitones'][m]);
      q.sections=[['Keyboard',instrument],['Unadjusted part','Corrected part'],['Correct part','Raised twice']][m];
      q.flat=true;
      for(const section of [0,1]){
        const up=[0,section*d,(section+1)*d][m],down=m===0&&!section?0:d;
        [60,62,65,64].forEach((base,i)=>{
          const w=base+up;
          q.add(section,8*section+2*i,w-down,1.8,family[tone]);
          const spelling=name(w);
          Object.assign(q.notes.at(-1),{written:spelling,annotation:'written '+spelling,spelling:name(w-down,w-down<base)});
        });
      }
      return q;
    }
  });
})();
