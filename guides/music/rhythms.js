// Every beat below has an explicit duration. The high ticks, pulse and
// accents all use the same event coordinates as the listening exercise.
(() => {
  'use strict';
  const g=window.guide;
  const {study,score,tempo,theory}=g.music;
  const depth='Accent depth/10 80 5/%/Reduce the level of notes between accents.';
  const pulse='Reference level/15 100 5/%',rate='Eighth notes per minute/120 320 10';
  const meter=theory('Meter','meter');
  const unusual=['Integrated Music Theory · Advanced rhythm and meters','https://intmus.github.io/inttheory22-23/22-advanced-scales-and-meters/b1-ex-advancedmeterandrhythm.html'];
  const multi=['Christopher Dobrian · Polytemporal composition','https://music.arts.uci.edu/dobrian/polytemporal/polytemporaltechniques.htm'];
  const bars=['NYU Music Experience Design Lab · Polymeter and polyrhythm','https://wp.nyu.edu/musedlab/tag/polyrhythm/'];
  const click=['Ableton · Beat and tempo','https://learningmusic.ableton.com/make-beats/beat-and-tempo.html'];
  function rhythm(k,s,v,t,state){
    const q=g.score(s,v),{head,foot,word,box,line,teal,rust,ink,gold}=k;
    head(s.title,q.bpm+' BPM · '+(q.step*q.length).toFixed(2)+' s loop');
    const left=124,w=568,dx=w/q.length,top=86,height=262/q.lanes.length;
    const palette=[teal,rust,'#495f91','#715528'];
    const marks=q.boundaries||Array.from({length:Math.ceil(q.length/q.grid)},(_,i)=>[i*q.grid,q.marks?.[i]??i+1]);
    marks.forEach(([at,title],i)=>{
      word(title,left+at*dx+2,71,16,ink,650,'left',Math.max(3,((marks[i+1]?.[0]??q.length)-at)*dx-4));
    });
    q.lanes.forEach((lane,i)=>{
      const y=top+height*i,h=height-9,color=palette[i%4],events=q.notes.filter(e=>e.lane===i);
      box(left,y,w,h,'#e1e6e1',6);
      word(lane,22,y+h*.5-5,16,color,700,'left',95);
      word(events.length+(events.length===1?' hit':' hits'),22,y+h*.5+16,14,ink,500,'left',90);
      if(q.length<36){
        for(let j=1;j<q.length;j++)line([[left+j*dx,y+6],[left+j*dx,y+h-5]],'#cbd5d0',1);
      }
      marks.forEach(([at])=>line([[left+at*dx,y+2],[left+at*dx,y+h-2]],'#90aaa2',1.5));
      for(const e of events){
        const x=left+dx*e.x,a=Math.min(h-13,13+e.v*(h-26)),b=Math.min(dx*e.w,w+left-x);
        box(x,y+h-5-a,b,a,color,Math.min(4,b/3));
        if(b>24&&a>23&&e.count)word(e.count,x+b/2,y+h-.5*a,14,'white',680,'center',b-4);
      }
    });
    const beat=g.audio.beat(state);
    if(beat!=null)line([[left+beat*dx,76],[left+beat*dx,348]],gold,4);
    word(q.detail,25,381,17,ink,580,'left',669);
    foot(q.caption,'Taller mark = stronger hit');
  }
  function pattern(chapter){study({...chapter,draw:rhythm})}
  function tick(q,i,x,w=.50,amp=.72,part=i,count=''){
    const [n,sound]=[[77,'bell'],[49,'drum'],[66,'reed'],[43,'bass']][part];
    q.add(i,x,n,w,sound,amp);q.notes.at(-1).count=count;
  }
  pattern({
    group:'Unequal groups',question:'How do I count a bar that feels short, short, long?',
    selector:'Grouping',choices:['Five eighths','Seven eighths','Changing bar length','Eight split unevenly'],
    controls:['Long group/Last,First',rate,depth],defaults:[0,200,65],
    links:[unusual,meter,['College Board · Meter and grouping','https://apcentral.collegeboard.org/media/pdf/ap-music-theory-course-and-exam-description.pdf#page=264']],
    heading:'Tap the groups before counting the whole bar',
    evidence:'Groups of two and three can share an eighth-note duration while taking different amounts of time. This study marks every small division, each group start and the first attack in each bar. Moving a long group shifts the accents. The displayed BPM is a quarter-note equivalent, independent of how a performer conducts the pattern.',
    experiment:'Tap every low sound and count the small ticks between taps. Move the long group to the front without changing the speed. Compare 5/8 plus 7/8 with two bars of 7/8.',
    rows:[
      ['five-eight','Five-eight meter','Five eighths can group into a short pair and a longer triple, giving the bar two unequal beats.','At slow speeds a listener may count five separate beats. The written meter does not force the grouping.','Hear two short ticks then three before the next downbeat.','Write 5/8 as one pair and one triple. Preserve the eighth-note duration and verify the accents and bar reset.','5/8 asymmetrical meter'],
      ['seven-eight','Seven-eight meter','Two pairs and a triple give seven slots three unequal accents. Moving the triple changes where the longer wait falls.','The middle triple is another valid option. This comparison places it at either edge.','Count 2 + 2 + 3 and then turn the pattern around.','Group seven eighth notes into two pairs and one triple. Keep the subdivision speed. Check that the melody and bass agree on the group starts.','7/8 odd meter'],
      ['changing-meter','Changing meter','Alternating five and seven moves the next downbeat even though the small ticks never change speed.','A listener may hear one longer repeating bar. Make the two starting points audible.','Count the different spans between the dark blue attacks.','Alternate 5/8 with 7/8. Keep the eighth-note clock unchanged and verify the two bars fill twelve slots.','mixed meter alternating time signatures'],
      ['additive-eight','Additive grouping','Three, three and two fit into eight equal slots. The accents can suggest an uneven pattern inside an ordinary span.','The same attacks can sound like syncopation in four. Grouping and notated meter are separate decisions.','Listen for the short pair beside two long groups.','Arrange two groups of three and one of two over eight eighths. Keep the cycle length. Verify each accent against the unchanged subdivision.','additive meter 3+3+2']
    ],
    checks:'Count small pulses per group and groups per bar. Confirm the downbeat returns exactly at the intended total without stretching the small pulse.',
    arrange([m,first,speed,amount]){
      const groups=[[[2,3],[2,3]],[[2,2,3],[2,2,3]],[[2,3],[2,2,3]],[[2,3,3],[2,3,3]]][m];
      if(first)groups.forEach(a=>a.reverse());
      const total=groups.flat().reduce((a,b)=>a+b);
      const q=score(speed/2,total,['Eighths','Groups','Bar start'],groups.map(a=>a.join(' + ')).join('    /    '),
        'Equal eighths   ·   '+speed+' per minute    ·    '+total+' in the loop');
      q.boundaries=[];
      let at=0;
      for(const bar of groups){
        tick(q,2,at,.74,.62,3);
        for(const count of bar){
          q.boundaries.push([at,count+' eighths']);
          tick(q,1,at,.67,.95);
          for(let j=0;j<count;j++)tick(q,0,at+j,.73,j?1-amount/100:1,0,j+1);
          at+=count;
        }
      }
      return q;
    }
  });
  pattern({
    group:'Tuplets and beats',question:'Can I fit an odd number of quick notes into a single beat?',
    selector:'Division',choices:['Triplet','Quintuplet','Septuplet','Compound duplet'],
    controls:['Sounding length/30 90 5/%',depth,tempo],defaults:[70,60,90],
    links:[theory('Tuplets','Tuplets'),unusual],
    heading:'Hold the outer pulse while changing the division',
    evidence:'A tuplet replaces the usual division of a time span. The first three comparisons place three, five or seven equal attacks over a quarter note. In the compound example two replace the usual three in a dotted quarter. Here BPM always counts quarters, so the compound beat lasts longer at the same BPM.',
    experiment:'Tap the low attacks. Compare three, five and seven over each quarter note. For the duplet, count three reference ticks against two upper sounds and listen for the next shared attack.',
    rows:[
      ['eighth-triplet','Eighth-note triplet','Dividing a quarter note in three gives attacks one third of a beat apart.','Three ordinary eighths in compound meter take a dotted quarter. The same count can represent a different duration.','Find the three upper notes over the two blue ones.','Replace each pair of straight eighth notes with an even triplet. Keep the quarter-note beat. Verify three attacks per beat without drift.'],
      ['quintuplet','Quintuplet','Five attacks share the time occupied here by four sixteenths. The first attack still lands with the bass.','Rounding each spacing to the nearest sixteenth destroys the equal division.','Count five upper bars against the four blue references.','Place five evenly spaced notes in one quarter. Preserve tempo. Verify five equal gaps to the next downbeat.'],
      ['septuplet','Septuplet','Dividing a beat by seven fits a dense run inside a single pulse.','At high speeds the notes may blur or exceed a performer’s comfortable rate.','Slow the loop and count seven green sounds between low attacks.','Place seven equal attacks within the original quarter. Keep the next beat fixed and verify every subdivision and the playable speed.'],
      ['compound-duplet','Duplet in compound meter','Two equal attacks replace three ordinary divisions of a dotted beat. The second arrives midway through the beat.','Keeping the old eighth-note duration would make the pair finish early.','The second upper bar begins halfway between blue attacks two and three.','Fit two even notes into a dotted-quarter beat. Preserve the compound pulse and confirm the next group starts on time.']
    ],
    checks:'Divide the intended beat by the requested count and check attack times. Confirm the first note of the following beat stays on the pulse.',
    arrange([m,gate,amount,bpm]){
      const n=[3,5,7,2][m],ref=[2,4,4,3][m],span=m===3?3:2;
      const q=score(bpm,4*span,['Tuplet','Beat','Usual'],n+' against '+ref+' per beat',
        'One beat = '+(span===3?'a dotted quarter':'a quarter')+'   ·   gap '+(30000*span/(bpm*n)).toFixed(1)+' ms',span);
      for(let j=0;j<4;j++){
        tick(q,1,j*span,.55,.89);
        for(let i=0;i<n;i++)tick(q,0,j*span+i*span/n,span/n*gate/100,i?1-amount/100:1,0,i+1);
        for(let i=0;i<ref;i++)tick(q,2,j*span+i*span/ref,span/ref*.55,.39,2);
      }
      return q;
    }
  });
  pattern({
    group:'Backbeat and feel',question:'How can the groove seem twice as fast when the tempo stays the same?',
    selector:'Groove',choices:['Backbeat','Half time','Double time','Four on the floor'],
    controls:['Top ticks/Eighths,Sixteenths','Backbeat level/20 100 5/%',tempo],defaults:[0,85,105],
    links:[click,['Ableton · Backbeats','https://learningmusic.ableton.com/make-beats/backbeats.html'],
      ['Trevor de Clercq · Beat, meter and time feel in pop and rock','https://mtosmt.org/issues/mto.16.22.3/mto.16.22.3.declercq.html'],
      ['Kennan Wylie · Half-time grooves','https://hudsonmusic.com/wp-content/uploads/Kennan_Wylie_Drumset_Method_2-sample.pdf#page=5']],
    heading:'Listen to the lower parts against a constant bar',
    evidence:'A common four-beat backbeat accents two and four. Moving that emphasis to three stretches the pattern across more of the bar. Repeating the kick and answer twice as often compresses it. These two-bar sketches use synthesized high and low hits as stand-ins for a drum kit. Listeners can count the same groove at different metrical levels.',
    experiment:'Keep the tempo and top ticks unchanged. Pin Backbeat and compare Half time. Count the blue attacks within the same two bars. Switch to sixteenth-note ticks without moving the lower parts.',
    rows:[
      ['backbeat','Backbeat','Emphasizing two and four divides a four-beat bar between a low attack and a higher answer.','If the bass and harmony fail to establish one, the answer can sound like the downbeat.','The blue row answers the low sound twice per bar.','Place the backbeat on two and four. Preserve the tempo and high subdivision. Confirm the kick and answer alternate as intended.'],
      ['half-time','Half-time feel','Moving the higher answer to beat three doubles the wait between backbeats while the bar stays fixed.','Slowing the entire track also changes the melody and bar length, losing the fixed-clock comparison.','Hear one blue attack per bar below the unchanged upper ticks.','Move to a half-time groove with the answer on three. Preserve tempo, bar length and the high ticks. Compare two complete bars.'],
      ['double-time','Double-time feel','Alternating the low hit and answer twice as frequently squeezes two cycles into the space of one.','A fast high layer alone may sound like decoration if the lower pattern stays unchanged.','Each quarter now contains a kick and an answer.','Double the drum pattern’s event rate. Preserve the existing bar duration and chord changes. Verify four answers per bar.'],
      ['four-floor','Four on the floor','A low strike on every quarter gives a steady anchor under backbeats on two and four.','Unvaried low attacks can hide a bass line with the same register and timing.','Red hits occur under every numbered beat.','Place a kick on all four beats. Preserve the backbeat and tempo. Verify the low hits on two and four line up with the answer.','four to the floor']
    ],
    checks:'Measure beat and bar length independently of the drum attacks. Count backbeats in the same time window and listen to a fixed reference line.',
    arrange([m,sub,level,bpm]){
      const spacing=[4,8,2,4][m];
      const q=score(bpm,16,['Top','Kick','Answer'],['Two and four','Beat three','Four answers','Every quarter'][m],
        'Two bars in four   ·   '+(16/spacing)+' backbeats    ·    '+(480/bpm).toFixed(2)+' seconds');
      q.marks=[1,2,3,4,1,2,3,4];
      for(let i=0;i<16;i+=sub?.5:1)tick(q,0,i,.25,i%2?.34:.53,0);
      for(let i=0;i<16;i+=m===3?2:spacing)tick(q,1,i,.74,.95);
      for(let i=spacing/2;i<16;i+=spacing)tick(q,2,i,.49,level/100,2);
      return q;
    }
  });
  pattern({
    group:'Clave and direction',question:'Which side of the clave should the phrase start on?',
    selector:'Pattern',choices:['Son 3–2','Son 2–3','Rumba 3–2','Rumba 2–3'],
    controls:['Reference taps/Quarters,Eighths',pulse,tempo],defaults:[0,50,95],
    links:[['Berklee PULSE · The clave','https://pulse.berklee.edu/?id=4&lesson=14'],
      ['Berklee · Son and rumba clave grids','https://pulse.berklee.edu/content/public/pub_unit_assets/lessons/lesson5_banded/The%20Clave_lesson.pdf#page=3'],
      theory('Three-two son clave','ThreeTwoClave')],
    heading:'One side has three strokes and the other has two',
    evidence:'These two-bar grids illustrate common duple-pulse son and rumba clave patterns from Afro-Cuban practice. The last stroke on the three side falls on four in the son example and the offbeat after four in the rumba example. Ordering the sides changes the direction relative to a phrase. These clicks isolate the timeline. They leave out ensemble interplay, tone and performed timing.',
    experiment:'Tap quarters and speak “one and two and three and four and”. Compare the two son directions. Keep the three side first and switch to rumba. Listen for the shifted last stroke.',
    rows:[
      ['son-three-two','Son clave in 3–2','Starting on the three side places three strokes against the first bar, then two steady answers in the second.','Counting the five hits evenly erases the unequal spaces that define the pattern.','Hear one, the offbeat after two, and four in the first bar.','Establish a 3–2 son clave across two bars. Keep the subdivision and phrase entrance. Verify the three side first and the answer on two and three.'],
      ['son-two-three','Son clave in 2–3','Putting the two side first shifts the same repeating cycle by a bar relative to the phrase entrance.','Without an audible phrase start a continuous loop can hide which side comes first.','Use the stronger low tap at the start. The first high stroke waits until two.','Align a two-bar phrase to 2–3 son clave. Preserve the stroke spacings and check the phrase begins on the two side.'],
      ['rumba-three-two','Rumba clave in 3–2','Delaying the last stroke of the three side moves it close to the next barline while the two side stays put.','This duple-pulse grid represents one common pattern. Other rhythmic settings need their own reference.','The final green hit of bar one falls after four.','Use the 3–2 duple-pulse rumba pattern. Keep two and three on the answer side. Verify the third stroke of bar one lands on the offbeat after four.'],
      ['rumba-two-three','Rumba clave in 2–3','Beginning with the two side places the delayed third stroke just before the loop comes around.','If the loop is trimmed on the last quarter, the final stroke can disappear.','Follow the last offbeat through the repeat to the stronger low tap.','Place the two side of the duple-pulse rumba pattern first. Preserve the full second bar. Check the last offbeat and repeat boundary.']
    ],
    checks:'Compare both bars with a source grid. Check which side aligns to the phrase start, the spacing of all five strokes and the last stroke of the three side.',
    arrange([m,ref,level,bpm]){
      const three=[0,3,m>=2?7:6],two=[2,4],a=m%2?[two,three]:[three,two];
      const q=score(bpm,16,['Clave','Reference'],(m>=2?'Rumba':'Son')+'   ·   '+a.map(t=>t.length).join(' – '),
        'First bar    '+a[0].length+' strokes     /     second bar    '+a[1].length+' strokes');
      q.marks=['1','2','3','4','1','2','3','4'];
      a.forEach((hits,bar)=>hits.forEach(i=>tick(q,0,i+8*bar,.55,.95)));
      for(let j=0;j<16;j+=ref?1:2)tick(q,1,j,.47,level/100*(j===0?1:j%2?.42:.72));
      return q;
    }
  });
  pattern({
    group:'Timing within the beat',question:'What is the difference between a late solo and a delayed downbeat?',
    selector:'Solo delay',choices:['Beat attacks only','All attacks','Offbeats only'],
    controls:['Delay/0 60 5/ ms','Offbeat position/50 65 5/%/Location of the reference offbeat between two quarter notes.',pulse,tempo],
    defaults:[30,60,55,115],
    links:[['Communications Physics · Downbeat delays in jazz swing','https://www.nature.com/articles/s42005-022-00995-z'],
      ['Open Music Theory · Syncopation','https://openmusictheory.github.io/syncopation.html']],
    heading:'Keep a separate timing reference',
    evidence:'In a study using manipulated jazz performances, musicians rated swing higher with small solo downbeat delays and aligned offbeats. The authors also observed variation by player and tempo. This two-tone illustration isolates attack placement. It does not reproduce the listening study or predict which groove you will prefer. Thirty milliseconds is a starting point.',
    experiment:'First set Delay to zero and pin it. Increase to 60 ms so the offsets stand out. Compare the three choices, then return to 30 ms. Listen against the low line instead of measuring how far the whole loop shifted.',
    rows:[
      ['downbeat-delay','Delayed downbeats','When the solo starts each beat late but returns to the shared offbeat, its long and short gaps become more alike.','Too much delay can turn the pair around or make the line sound detached. A fixed value will not suit every tempo.','Compare the left edges of the green and red marks on numbered beats.','Delay solo notes on numbered beats by a small amount. Preserve the accompaniment and offbeat timing. Check both sets of offsets and audition at several tempos.'],
      ['track-delay','Whole-line delay','Shifting every attack equally keeps the solo’s internal spacing while moving it behind the accompaniment.','A delayed track can sound like an unintended echo. Check the end of the phrase for clipped releases.','Both the numbered beats and the offbeats move right together.','Offset one entire line by a fixed time. Preserve its internal spacing and the pulse. Verify equal delays on strong and weak subdivisions.'],
      ['offbeat-delay','Delayed offbeats','Delaying only the offbeats lengthens the first gap of every pair. The beat attacks stay aligned with the backing.','Large offsets can crowd the next beat. A longer first gap alone does not guarantee a convincing swing feel.','The second green mark in each pair shifts. The next numbered beat stays aligned.','Move only the solo offbeats later. Keep beat attacks and backing fixed. Measure each pair and check the shortest gap stays playable.']
    ],
    checks:'Compare lead and backing onset times on both subdivisions. Preserve the intended pulse and verify the offsets in milliseconds across the tempo range.',
    arrange([m,ms,off,level,bpm]){
      const q=score(bpm,8,['Solo','Reference'],['Delay beats','Delay both','Delay offbeats'][m],
        'Solo lag in ms   ·   on beats  '+(m===2?0:ms)+'    /    offbeats  '+(m===0?0:ms));
      const d=ms/1000/q.step;
      for(let i=0;i<8;i++){
        const at=i-i%2+(i%2?off/50:0),delay=m===1||(m===0&&i%2===0)||(m===2&&i%2!==0)?d:0;
        tick(q,0,at+delay,.34,i%2?.79:1);
        tick(q,1,at,.34,level/100*(i%2?.74:1));
      }
      return q;
    }
  });
  pattern({
    group:'Cycles against a pulse',question:'Why do two repeating lines meet only every few bars?',
    selector:'Relationship',choices:['Polyrhythm','Polymeter','Hemiola'],
    controls:['Repeats/2 4/ cycles',pulse,tempo],defaults:[2,75,105],
    links:[multi,bars,['Youngstown State University · Hemiola listening','https://jroot.people.ysu.edu/hemiola-list.html']],
    heading:'Compare a shared span with a shared step',
    evidence:'Here polyrhythm divides the same six-eighth span into four and three attacks. Polymeter repeats groups of four and three equal eighths until the group starts coincide after twelve. Hemiola changes the emphasis from two groups of three to three groups of two in successive six-slot bars. These definitions describe the relationships audible in the examples. Usage varies.',
    experiment:'Count the accented high attacks against the low line. In Polymeter, find where two accents coincide again. Compare the sequential regrouping in Hemiola with the simultaneous divisions in Polyrhythm.',
    rows:[
      ['four-against-three','Four against three','Two players can divide the same span into different numbers of equally spaced attacks. Their first notes coincide on every new cycle.','Rounding either spacing to a whole eighth pushes attacks off their intended positions.','Count four high attacks and three low ones per labeled span.','Layer four even events over three in the same time. Keep the cycle duration. Verify the first attacks coincide on every repeat.','4:3 polyrhythm'],
      ['polymeter','Polymeter','Groups of four and three that use the same small pulse put their accents on different ticks before lining up again.','Weak accents leave the listener with two identical click streams. Very long cycles make the return hard to follow.','Find the high accents every fourth slot and low ones every third.','Repeat a four-step part above a three-step part at one step speed. Check that the two strong starts coincide every twelve steps.'],
      ['hemiola','Hemiola','Alternating two triple groups with three pairs gives the same six slots two different accents.','A change of subdivision speed would break the equal-span comparison.','The high row changes from two strong attacks to three. The lower pulse stays in pairs of three slots.','Regroup two beats of three as three beats of two. Preserve the slot length. Check the accent pattern and total duration before and after the change.']
    ],
    checks:'Trace the smallest consistent time unit, each layer’s accent pattern and the shared return. Confirm the playback does not accumulate a timing error.',
    arrange([m,repeats,level,bpm]){
      const n=m===0?6:12;
      const q=score(bpm,n*repeats,['High','Low'],['Four over three','4-step and 3-step groups','Two then three'][m],
        ['Both divide a six-slot span','Group starts coincide every twelve eighths','The emphasis changes halfway through each cycle'][m],n);
      for(let i=0;i<repeats;i++){
        const at=i*n,w=level/100;
        if(!m){
          for(let j=0;j<4;j++)tick(q,0,at+j*1.5,.69,.88);
          for(let j=0;j<3;j++)tick(q,1,at+j*2,.81,w);
        }else for(let j=0;j<n;j++){
          const group=m===1?4:j<6?3:2;
          tick(q,0,at+j,.64,j%group?.37:1);
          tick(q,1,at+j,.61,w*(j%3?.37:1));
        }
      }
      return q;
    }
  });
  pattern({
    group:'Distributing hits',question:'How do I space a few hits evenly through a loop that does not divide neatly?',
    selector:'Treatment',choices:['Even distribution','Rotate hits','Fill gaps'],
    controls:['Green hits/2 7','Slots per loop/8 20',pulse,tempo],defaults:[5,16,60,110],
    links:[['Toussaint · Euclidean rhythms and pattern comparison','https://journal.iftawm.org/wp-content/uploads/2022/02/Toussaint_AAWM_Vol_2_2.pdf#page=10'],
      ['The distance geometry of music','https://arxiv.org/abs/0705.4085'],
      ['TidalCycles · Rotation and inverse patterns','https://tidalcycles.org/docs/patternlib/tutorials/course2/']],
    heading:'Distribute, rotate or answer the same attacks',
    evidence:'A Euclidean rhythm distributes a chosen number of hits as evenly as the grid permits. This implementation rounds each ideal attack down to a slot and anchors the first hit at zero. Rotating the result by one slot preserves the cyclic gaps. The complementary part fills the empty slots. A numerical pattern alone conveys little about a musical tradition.',
    experiment:'Select five hits across sixteen slots. Count the gaps, including the wrap to the next bar. Rotate and compare their lengths. Add the complementary voice and verify that every slot has one attack in the two upper rows combined.',
    rows:[
      ['euclidean-rhythm','Euclidean rhythm','Dividing a cycle as evenly as possible makes a repeatable pattern even when the number of hits does not divide the slot count.','Even spacing does not choose the best downbeat. Listen against the other layers before deciding where to start.','Read the cyclic gaps below the grid. They differ by at most one slot.','Distribute the chosen hit count evenly over a fixed loop. Keep the clock and measure every gap including the wrap. Verify the gaps differ by at most one slot.'],
      ['rhythm-rotation','Cyclic rotation','Shifting every attack forward one slot and wrapping the end changes the alignment with the low clock without reordering the gaps.','A rotated pattern can miss a strong downbeat. Preserve a clear point of reference elsewhere.','Compare the first green attack with the first red mark.','Rotate the original rhythm by one slot. Keep loop length and hit count. Check that the cyclic gap sequence is unchanged up to rotation.'],
      ['rhythm-complement','Complementary rhythm','A second sound occupying precisely the first part’s rests makes a continuous interlocking line.','Filling every silence can make the texture too busy. Leave space for the main tune.','Each blue attack sits in a green gap. Ignore the red reference clock.','Assign every empty slot to an answering part. Preserve the original pattern. Verify no slot is silent or doubled across those two parts.','inverse Euclidean rhythm interlocking hocket']
    ],
    checks:'Count attacks and wraparound gaps on a fixed grid. Compare their alignment with the reference and verify the intended rotation or complementary part.',
    arrange([m,k,n,level,bpm]){
      const hits=Array.from({length:k},(_,i)=>(Math.floor(i*n/k)+(m===1?1:0))%n).sort((a,b)=>a-b);
      const gaps=hits.map((h,i)=>(hits[(i+1)%k]+n-h)%n);
      const q=score(bpm,n,m===2?['Pattern','Clock','Answer']:['Pattern','Clock'],k+' hits across '+n+' eighths',
        'Green gaps in slots, including the return    '+gaps.join('  ·  '),1);
      for(let j=0;j<n;j++){
        tick(q,1,j,.52,level/100*(j?.45:1));
        if(hits.includes(j))tick(q,0,j,.65,.95);
        else if(m===2)tick(q,2,j,.65,.65);
      }
      return q;
    }
  });
  study({
    group:'Phase in a repeating line',question:'How can two copies of one riff drift out of step and lock together again?',
    selector:'Shift',choices:['Gradual drift','Sudden jump'],
    controls:['Gain on first part/1 3/ notes/How far the second player moves ahead by the end.','Second part level/20 100 5/%',tempo],
    defaults:[1,70,120],
    links:[['Steve Reich · Notes on the phasing process','https://stevereich.com/composition/piano-phase/'],
      ['Los Angeles Philharmonic · Gradual phase shifts','https://www.laphil.com/works/piano-phase-video-phase'],
      ['TidalCycles · Shifting time','https://tidalcycles.org/docs/patternlib/tutorials/course2/']],
    heading:'Two routes to the same offset',
    evidence:'Steve Reich describes two players beginning together before one moves ahead and settles at the same speed again. This original eight-note riff compresses that idea into four cycles. The second player adds the chosen number of notes within the middle sixteen slots, or skips them at the start of cycle two. The loop resets the two parts to unison.',
    experiment:'Choose one note of gain. Follow cycle one in unison, listen for doubled attacks in the middle and check cycle four. Switch to the jump and compare just the middle cycles.',
    rows:[
      ['gradual-phasing','Gradual phasing','A slightly faster copy gains a little time at every attack. Returning to the original rate at a new position makes another stable pattern.','Large gains over this short example create a conspicuous tempo change. A longer drift gives a subtler effect.','Follow the lower lane through the two middle cycles and watch the attack edges realign.','Start two copies of one riff together. Accelerate only the second until it gains the selected note count. Restore the first rate and verify the new alignment.','minimalism phase shifting'],
      ['phase-jump','Sudden phase shift','Skipping notes moves the second player to a new point in the pattern while every attack stays on the shared clock.','The skipped notes can create a conspicuous melodic leap. Preview the transition as well as the new loop.','The second line jumps immediately at cycle two. The final cycle matches the gradual version.','Jump one repeating line forward by whole slots. Keep both clocks and pitches fixed. Check the first new interval and stable offset.','abrupt phase shift']
    ],
    checks:'Count attacks before and after the shift. Verify the destination phase and the restored common speed independently of the transition.',
    arrange([m,d,level,bpm]){
      const riff=[60,67,64,69,67,62,65,64];
      const q=score(bpm,32,['Steady','Moving'],m?'Instant shift':'Temporary acceleration',
        'Cycle four   ·   both on the beat   ·   second part '+d+(d===1?' note':' notes')+' ahead',8);
      q.marks=['Unison',m?'Jump':'Gain',m?'Hold':'Gain','Locked'];
      for(let j=0;j<32;j++)q.add(0,j,riff[j%8],.74,'bell',.9);
      for(let j=0;j<32+d;j++){
        if(m&&j>=8&&j<8+d)continue;
        const moving=!m&&j>=8&&j<24+d;
        const x=j<8?j:moving?8+(j-8)*16/(16+d):j-d;
        q.add(1,x,riff[j%8],moving?.74*16/(16+d):.74,'reed',level/100);
      }
      return q;
    }
  });
  const arpeggio=theory('Arpeggios and Alberti bass','ArpeggiatedAccompaniments');
  study({
    group:'Accompaniment figures',question:'How can a keyboard part keep moving underneath a held tune?',
    selector:'Pattern',choices:['Rising arpeggio','Alberti bass','Repeated blocks','Afterbeats'],
    controls:['Backing octave/2 4','Backing level/15 90 5/%','Gate/30 95 5/%',tempo],defaults:[3,60,80,100],
    links:[arpeggio,theory('Repeated chord accompaniments','BlockChordAccompaniments'),theory('Afterbeats and offbeats','AfterbeatsOffbeats')],
    heading:'Keep the chord and listen to its delivery',
    evidence:'C, F, G and C each last four eighths. The melody holds above them. The rising version climbs through chord tones. Alberti bass alternates the highest note with the lowest and middle notes. The two block patterns sound several pitches at once, either with the beat or between beats. Attack level is reduced on simultaneous notes to allow headroom.',
    experiment:'Keep the backing register at three. Compare the first two figures by watching the order of the four lower attacks. Then compare both block versions and tap the difference in placement.',
    rows:[
      ['rising-arpeggio','Rising arpeggio','Playing a chord from low to high spreads one harmony over time and exposes a direction.','The upper octave can meet or cross the melody. The sustain of real instruments also changes how much the notes overlap.','Listen to root, third, fifth and octave in each span.','Break each harmony into a rising figure ending on the octave. Preserve the lead line and chord durations. Check register at the top.'],
      ['alberti-bass','Alberti bass','Returning to the high chord tone between the low and middle tones gives a recurring pivot inside the accompaniment.','A mechanical pattern can mask the tune if every attack has equal prominence.','Read low, high, middle, high under each melody note.','Use a low–high–middle–high accompaniment. Preserve the melody and harmonic rhythm. Verify the four-note order and balance.'],
      ['repeated-blocks','Repeated block chords','Attacking the chord tones together on each beat states the pulse and harmony at the same instant.','Sharp repeated attacks can compete with the start of every melody note.','The three notes in every lower stack begin together.','Repeat a compact chord on each beat under the same melody. Preserve harmony and check attack alignment and balance.'],
      ['afterbeats','Afterbeats','Short chords between the pulses leave the beat itself free for the melody or bass.','Without a clear reference the ear can mistake the in-between attacks for the beat.','The first chord arrives an eighth after the lead.','Move the backing chords onto the intervening eighths. Keep harmonic boundaries and lead attacks fixed. Verify the opening gap and final release.','offbeat accompaniment']
    ],
    checks:'Inspect both the chord-tone order and attack grid. Keep the original tune and harmony intact and audition the lead line with all parts present.',
    draw:g.music.grid,
    arrange([m,oct,level,gate,bpm]){
      const q=score(bpm,16,['Lead','Backing'],['Arpeggio','Alberti bass','On the beats','Between the beats'][m],
        'Four eighths per chord    ·    backing '+level+'%    ·    register '+oct,4);
      q.marks=['C','F','G','C'];q.legend='Red = backing · green = lead';
      [0,5,7,0].forEach((root,j)=>{
        const at=j*4,n=12*(oct+1)+root;
        q.add(0,at,[76,77,74,72][j],3.82,'reed',.94);
        if(m<2){
          const pitches=m===0?[0,4,7,12]:[0,7,4,7];
          pitches.forEach((v,i)=>q.add(1,at+i,n+v,gate/100,'bell',level/100));
        }else for(const i of [m-2,m])for(const v of [0,4,7])q.add(1,at+i,n+v,gate/100,'bell',level/155);
      });
      return q;
    }
  });
})();
