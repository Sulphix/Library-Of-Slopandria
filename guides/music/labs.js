(() => {
  const g=window.guide;
  for(const s of g.items){
    if(s.chapter!==3)s.variants=g.items.filter(r=>r.group===s.group).map(r=>r.id);
  }
  g.adjust=(s,i,v)=>s.group==='Rhythm'&&i===0&&v[0]===2&&!v[2]?{2:35}:{};
  g.inactive=(s,v)=>s.group==='Rhythm'&&v[0]!==2?{2:'Select Swing to delay the second eighth of each beat.'}:{};
  const source=(name,id)=>['Music Theory for the 21st-Century Classroom · '+name,'https://musictheory.pugetsound.edu/mt21c/'+id+'.html'];
  const meter=source('Meter','meter');
  const timbre=['MDN · Sequencing notes and envelopes','https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Advanced_techniques'];
  const strings=['Vienna Symphonic Library · Violin','https://www.vsl.co.at/academy/strings/violin/'];
  const reed=['Vienna Symphonic Library · Clarinet in B♭','https://www.vsl.co.at/academy/woodwinds/clarinet'];
  const tempo='Tempo/60 160 5/ BPM';
  const sound='Tone/Reed,Bowed string,Mallet';
  const family=['reed','bow','bell'],voiceName=['Reed','String','Mallet'];
  const names=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
  function pitch(n){return names[n%12]+(Math.floor(n/12)-1)}
  function score(bpm,length,lanes,caption,detail,grid=2){
    const step=30/bpm,notes=[];
    function add(lane,x,n,w,type='reed',v=.92){
      const seconds=({reed:.028,bow:.084,bass:.014,bell:.004,drum:.003})[type]||.01;
      notes.push({lane,x,n,w,type,v,attack:Math.min(w*.45,seconds/step)});
    }
    return {bpm,length,lanes,caption,detail,grid,step,notes,type:'ensemble',add};
  }
  function render(k,s,v,t,state){
    const {head,foot,word,box,line,teal,rust,ink,gold,paper}=k;
    const q=g.score(s,v),left=130,dx=558/q.length,top=86,height=262/q.lanes.length;
    const palette=[teal,rust,'#4e617c','#866116'];
    head(s.title,q.bpm+' BPM · '+(q.step*q.length).toFixed(2)+' s loop');
    for(let i=0;i<q.length;i+=q.grid){
      const x=left+i*dx;
      word(q.marks?.[i/q.grid]??1+i/q.grid,x+3,72,15,ink,650,'left',dx*q.grid-4);
    }
    q.lanes.forEach((lane,i)=>{
      const y=top+i*height,color=palette[i%4],events=q.notes.filter(e=>e.lane===i);
      const lo=Math.min(...events.map(e=>e.n)),hi=Math.max(...events.map(e=>e.n));
      const chordRow=lane==='Chords';
      const h=chordRow?13:Math.min(34,height*.55),space=height-16-h;
      const Y=e=>y+5+(hi===lo?.5:(hi-e.n)/(hi-lo))*space;
      box(left,y,558,height-6,'#e1e6e1',6);
      word(lane,23,y+height/2-3,16,color,700,'left',96);
      word(hi===lo?pitch(lo):pitch(lo)+' – '+pitch(hi),23,y+height/2+17,13,ink,500,'left',94);
      for(let j=0;j<q.length;j+=q.grid){
        const x=left+j*dx;
        line([[x,y],[x,y+height-6]],'#b5c5c2',1);
      }
      for(const e of events){
        const w=dx*e.w,x=left+dx*e.x;
        const thick=h*(.51+.43*e.v),a=Y(e)+(h-thick)*.5;
        box(x,a,w,thick,color,Math.min(4,w/3));
        if(w>18&&thick>13)word(pitch(e.n),x+w/2,a+thick/2+4.8,14,paper,620,'center',w-6);
      }
    });
    const beat=g.audio.beat(state);
    if(beat!=null)line([[left+beat*dx,76],[left+beat*dx,348]],gold,4);
    word(q.detail,26,382,17,ink,590,'left',668);
    foot(q.caption,'Wider bar = longer note');
  }
  // Other composition chapters share the same score, timbres and lane view.
  g.music={score,render,pitch,family,sound,tempo};
  function study(config){
    const items=g.add({...config,render,variants:config.variants??true});
    for(const s of items)s.arrange=config.arrange;
  }
  study({
    group:'Instrumentation and roles',
    controls:['Scoring/Lead and bass,Octave doubling,Full arrangement',sound,'Lead octave/4 5//Octave number of the first C.','Backing level/10 100 5/%',tempo],
    links:[strings,reed,['Vienna Symphonic Library · Cello','https://www.vsl.co.at/academy/strings/cello'],timbre],
    heading:'Separate the line, its sound and its job',
    evidence:'The same original melody is heard against the same bass. A second voice can follow it one octave below or fill in the harmony. The last arrangement adds a drum pulse. The reed, bowed and struck tones have different harmonic mixtures and onsets. These synthesized sketches teach placement and balance. They do not reproduce the range, fingering or resonance of a specific instrument. Read each lane in its own register.',
    experiment:'Pin the duo with the first C in octave 5. Switch to octave doubling and keep tempo and backing level fixed. Listen to Before and After individually, then try the full arrangement.',
    rows:[
      ['ensemble','Melody and bass',[0,0,5,55,90],
        'A lower line traces the chord roots while the upper voice carries the tune. Space between them helps each contour stand out.',
        'Two lines alone can leave a chord’s quality ambiguous. A loud bass can mask low melody notes.',
        'Follow the green tune against the four longer bass notes. Change only the lead tone.',
        'Arrange a clear melody over a separate bass. Preserve the tune and tempo, then listen for masking at the lowest note.','instrumentation orchestration woodwind clarinet strings timbre texture bass line'],
      ['doubling','Octave doubling',[1,0,5,55,90],
        'Two instruments tracing the same contour an octave apart reinforce the line while adding a different color.',
        'An overpowering lower layer can pull attention away from the lead. The same part may exceed an acoustic instrument’s comfortable range.',
        'Compare pitch names across the top two lanes. Their octave numbers differ by one.',
        'Double the lead one octave below in a contrasting timbre. Match attacks and release times, then compare the tune with and without the layer.','unison octave register orchestration layering'],
      ['arrangement','Accompaniment and pulse',[2,0,5,55,90],
        'A held inner part supplies chord color, the bass anchors the roots and a short drum marks the pulse. Each role carries different information.',
        'If every part is equally strong, the lead can lose its shape. Extra layers occupy space in pitch and time.',
        'Lower the backing level. Listen for the inner part when the lead rests.',
        'Assign melody, chord color, bass and pulse to four layers. Keep the lead intact and check its audibility with every part active.','orchestration texture ensemble rhythm section percussion instrumentation']
    ],
    arrange([mode,tone,octave,level,bpm]){
      const lead=12*(octave+1),weight=level/100;
      const lanes=[[voiceName[tone],'Bass'],[voiceName[tone],'Double','Bass'],[voiceName[tone],'Inner part','Bass','Drum']][mode];
      const q=score(bpm,16,lanes,['Duo','Lower octave added','Four independent roles'][mode],
        'Lead · '+voiceName[tone]+'    /    backing '+level+'%    /    C      G      A minor      F');
      const tune=[0,4,7,9,7,2,4,0,4,9,7,4,5,9,7,0];
      tune.forEach((p,i)=>{
        const w=i%4===3?.56:.91;
        q.add(0,i,lead+p,w,family[tone],1);
        if(mode===1)q.add(1,i,lead+p-12,w,tone===1?'reed':'bow',weight);
        if(mode===2&&i%2===0)q.add(3,i,36,.46,'drum',weight*(i%4?.7:1));
      });
      [36,43,45,41].forEach((n,j)=>{
        q.add(mode?2:1,4*j,n,3.55,'bass',weight);
        if(mode===2)q.add(1,4*j,[52,59,60,57][j],3.9,'bow',weight*.75);
      });
      return q;
    }
  });
  study({
    group:'Chord voicing',
    controls:['Voicing/Root positions,Nearby notes,Spread upper part','Register shift/-1 1/ oct','Note length/40 98 2/%',tempo],
    links:[source('Voice leading','VoiceLeading'),source('Inverted triads','InvertedTriads'),['Open Music Theory · Triads','https://openmusictheory.github.io/triads.html']],
    heading:'Follow a single player across the chords',
    evidence:'These are the same four triads, C, G, A minor and F. The lowest note determines the inversion. A slash in a chord label names the bass note. The nearby version keeps a common tone or moves a short distance. The spread version lifts only its top voice an octave. Total motion sums absolute semitone changes within all three lines and excludes the loop seam.',
    experiment:'Set the same tempo and note length on both sides. Compare the inner voice and the bass of C to G. Listen to the second chord before looking at its label.',
    rows:[
      ['root-position','Root-position triads',[0,0,90,90],
        'Putting each root at the bottom makes the chord sequence easy to follow by ear. All three notes move as a block in this example.',
        'The upper parts leap whenever the bass jumps. That can make a connected line harder to sing.',
        'Locate the leap from C to G in each lane. Read the total distance traveled.',
        'Score C, G, A minor and F as three root-position lines. Preserve the rhythm and mark leaps larger than a fourth.','triad bass root position harmony chord inversions'],
      ['voice-leading','Smooth voice leading',[1,0,90,90],
        'Keeping a shared pitch and moving other voices to nearby chord tones connects adjacent harmonies. Inverting a chord frees the bass to move by step.',
        'The new bass can weaken a desired root accent. Minimizing distance alone does not ensure independent lines.',
        'The top G stays while C and E move down to B and D. G over B is first inversion.',
        'Revoice the same four chords to retain common tones. Preserve chord identities and compare total movement and bass contour.','inversions first inversion smooth chords position'],
      ['open-voicing','Open voicing',[2,0,90,90],
        'Moving one part up an octave opens space above the two lower notes. The pitch classes and the bass stay the same as in the nearby version.',
        'The high line can detach from the chord or exceed a performer’s range. Octaves change register even when the harmony stays familiar.',
        'Compare with Nearby notes. Only the green line moves up an octave.',
        'Open the voicing by lifting the top line. Keep the two lower parts intact and verify that the high part stays playable.','wide voicing spread close spacing register']
    ],
    arrange([kind,shift,gate,bpm]){
      const root=[[48,52,55],[55,59,62],[57,60,64],[53,57,60]];
      const near=[[48,52,55],[47,50,55],[48,52,57],[48,53,57]];
      const chords=(kind?near:root).map(ns=>ns.map((n,j)=>n+12*shift+(j===2&&kind===2?12:0)));
      const total=chords.slice(1).reduce((sum,c,i)=>sum+c.reduce((a,n,j)=>a+Math.abs(n-chords[i][j]),0),0);
      const q=score(bpm,8,['Top','Inner','Bass'],'Total movement  '+total+' semitones',
        'Bass    '+chords.map(ns=>pitch(ns[0])).join('    →    ')+'     ·     Note length  '+gate+'%');
      q.marks=kind?['C','G/B','Am/C','F/C']:['C','G','Am','F'];
      chords.forEach((ch,i)=>ch.forEach((n,j)=>q.add(2-j,i*2,n,2*gate/100,'triangle')));
      return q;
    }
  });
  study({
    group:'Melodic tension',
    controls:['Approach/Hold over,Leap and resolve,Arrive early','Offset/0.25 1.5 0.25/ beats/Distance from the chord change.','Melody level/25 100 5/%',tempo],
    links:[source('Suspension','Suspension'),source('Appoggiatura','Appoggiatura'),source('Anticipation','Anticipation')],
    heading:'Is the note early, held over or newly attacked?',
    evidence:'The lower voices move from F major to C major at beat three. A 4–3 suspension preserves an F over the new bass C before stepping to E. An appoggiatura attacks F by leap on the change. An anticipation reaches the incoming E early. These examples use a simplified three-part texture and the same harmony throughout.',
    experiment:'Pause listening after one loop. Locate the start of the F in the upper lane. Compare the instant it is attacked against the bass change. Shorten the offset to a quarter of a beat.',
    rows:[
      ['suspension','4–3 suspension',[0,1,95,80],
        'An F that belonged to the first harmony lasts into the next. The ear hears it as a fourth above C until it settles down a step to E.',
        'Reattacking the F from another note changes the gesture. A very late release can hide the intended resolution.',
        'Follow the green bar across the C chord boundary. The bass moves first.',
        'Prepare F over F major, hold across the change to C and resolve to E. Keep the bass timing and verify the fourth resolves to a third.','nonchord tone dissonance prepared tension release'],
      ['appoggiatura','Appoggiatura',[1,1,95,80],
        'Leaping to a dissonant note on a strong beat makes the tension stand out. Stepping down to a chord note releases it.',
        'A weak attack or an indistinct beat can obscure the accent. The same F was prepared in the suspension study.',
        'This time the F starts when the bass changes. Listen for a fresh attack.',
        'Leap from C to an accented F above the new C bass and resolve to E. Compare the attack with a tied suspension.','accented non chord tone tension leap'],
      ['anticipation','Anticipation',[2,1,95,80],
        'A note of the coming chord arrives before its harmony. The bass catches up, so the melody can stay put at the change.',
        'Moving too early can suggest the harmony itself changed. The effect depends on a clear reference pulse.',
        'Trace the E back to the left of the C chord boundary.',
        'Let the melody reach E early. Preserve the lower voices and confirm that the harmonic change catches up on beat three.','anticipate early resolution melody']
    ],
    arrange([kind,offset,level,bpm]){
      const d=2*offset,t=kind===2?4-d:4+d;
      const q=score(bpm,8,['Melody','Inner','Bass'],['Prepared F resolves to E','Accented F resolves to E','E arrives before C'][kind],
        'Melody at '+level+'%   ·   E starts '+offset+(offset===1?' beat ':' beats ')+(kind===2?'before':'after')+' the bass changes');
      q.marks=['1    F','2','3    C','4'];
      q.add(1,0,57,3.98,'bow',.68);q.add(1,4,55,3.98,'bow',.68);
      q.add(2,0,41,3.98,'bass',.85);q.add(2,4,48,3.98,'bass',.85);
      if(kind===1){q.add(0,0,60,3.95,'reed',level/100);q.add(0,4,65,d,'reed',level/100)}
      else q.add(0,0,65,t,'reed',level/100);
      q.add(0,t,64,7.99-t,'reed',level/100);
      return q;
    }
  });
  study({
    group:'Meter and layers',
    controls:['Grouping/3 in a bar,2 in a bar,Three against two','Eighth notes per minute/120 300 10//Keep the slot speed fixed across the two meters.','Accent depth/0 90 5/%','Bass level/15 100 5/%'],
    links:[meter,['Open Music Theory · Meter','https://openmusictheory.github.io/meter.html'],['Open textbook · Beyond the Classroom','https://ecampusontario.pressbooks.pub/beyondtheclassroom/open/download?type=pdf#page=27']],
    heading:'Six slots can carry two different pulses',
    evidence:'Read two bars of six equal eighth notes. Three groups of two give a simple triple feel. Two groups of three give compound duple. The cross-rhythm plays three upper attacks against two bass attacks within each bar. We display quarter-note-equivalent BPM so the underlying eighth-note duration stays identical between settings.',
    experiment:'Keep the eighth-note rate fixed and tap the low pulse. Change the grouping. Count how often the accented upper notes and bass coincide.',
    rows:[
      ['triple','Simple triple meter',[0,180,60,75],
        'Grouping the six eighths in pairs makes three beats in each bar. A stronger first attack helps locate the downbeat.',
        'A repeating pair alone gives no clue where one bar ends. Remove the accents and the bar boundary gets harder to hear.',
        'Count three low attacks beneath each set of six.',
        'Write two bars in 3/4 with paired eighths. Keep the subdivision speed constant and make the downbeat audible.','3/4 triple meter rhythm waltz'],
      ['compound','Compound duple meter',[1,180,60,75],
        'Two pulses divide into three parts each. A dotted quarter occupies the time of three eighth notes in 6/8.',
        'The written signature alone cannot create a lilt if the performance stresses every second eighth.',
        'The lower attacks sit at one and four within each group of six.',
        'Regroup the same eighths into 6/8. Preserve their rate, then verify two dotted-quarter pulses per bar.','6/8 compound meter dotted quarter beat'],
      ['three-two','Three against two',[2,180,60,75],
        'Splitting the same time span equally into three and into two makes the parts drift apart and meet on the next downbeat.',
        'If one layer dominates, listeners can lose the second pulse. Unequal subdivisions blur the alignment.',
        'The green and red rows meet only on the first slot of each bar.',
        'Layer three even attacks against two over the same six-slot grid. Preserve the cycle duration and check both downbeats coincide.','3:2 polyrhythm cross rhythm polymeter']
    ],
    arrange([mode,rate,accent,bass]){
      const q=score(rate/2,12,['Upper','Bass'],['3/4 · three groups of two','6/8 · two groups of three','3 against 2'][mode],
        'Eighths '+rate+' per minute    /    accents '+accent+'%    /    bass '+bass+'%',1);
      q.marks=Array.from({length:12},(_,i)=>(i%6)+1);
      const spacing=mode===0?2:3;
      for(let j=0;j<12;j++){
        const weak=1-accent/100;
        if(mode!==2||j%2===0)q.add(0,j,72,.72,'bell',j%6===0?1:mode===2||j%spacing===0?(1+weak)*.5:weak);
        if(j%spacing===0)q.add(1,j,45,.85,'drum',bass/100*(j%6?1-.3*accent/100:1));
      }
      return q;
    }
  });
  study({
    group:'Minor colors',
    controls:['Pitch collection/Harmonic minor,Classical melodic minor,Dorian','Home pitch/A,D,E','Tonic pedal/15 100 5/%',tempo],
    links:[source('Minor scales','MinorScales'),['Open Music Theory · Collections and scales','https://openmusictheory.github.io/scales2.html']],
    heading:'Listen to degrees six and seven against a steady home pitch',
    evidence:'Harmonic minor raises scale degree seven relative to natural minor. A common classroom form of melodic minor raises six and seven on ascent and restores both on descent. Dorian keeps the natural-minor seventh and raises six in both directions. The drone is a listening reference. Composers can choose different forms within a single phrase.',
    experiment:'Choose A. Listen for F and G on the way down and compare the ascent. Hold tempo and drone at the same levels on both sides.',
    rows:[
      ['harmonic-minor','Harmonic minor',[0,0,45,95],
        'Raising the seventh puts a pitch just below home. It can supply a leading tone to a major dominant in minor.',
        'Leaving the sixth low creates a three-semitone gap before the seventh. Some melodies need a smoother ascent.',
        'In A, follow F to G♯ to A. The last step is one semitone.',
        'Build a minor line with a raised seventh. Keep the third minor and check the gap above degree six.','leading tone dominant minor key'],
      ['melodic-minor','Melodic minor',[1,0,45,95],
        'Raising the sixth as well as the seventh smooths the climb. Returning by natural minor gives the descent a different contour.',
        'This is one classical teaching form. Jazz practice often retains the raised notes in both directions.',
        'Compare ascending F♯ and G♯ with descending G and F in A.',
        'Use the ascending classical melodic minor form and descend in natural minor. Verify degrees six and seven in both directions.','ascending descending altered minor scale'],
      ['dorian','Dorian mode',[2,0,45,95],
        'A minor third and a higher sixth distinguish this color from natural minor. The drone makes that contrast easier to hear.',
        'Playing the same notes over another bass can make a different pitch feel like home.',
        'Listen for F♯ next to G natural in A Dorian in both directions.',
        'Keep a stable Dorian tonic and minor third. Feature the major sixth against the drone, then compare with natural minor.','mode modal scale natural sixth']
    ],
    arrange([kind,key,level,bpm]){
      const root=[57,62,64][key],up=[0,2,3,5,7,kind?9:8,kind===2?10:11,12];
      const down=kind===1?[10,8,7,5,3,2,0]:up.slice(0,7).reverse();
      const seq=[...up,...down];
      const q=score(bpm,16,['Scale','Pedal'],['Raised seventh','Raised sixth and seventh going up','Major sixth, minor seventh'][kind],
        'From home in semitones    '+up.join(' · ')+'     /     down   '+down.join(' · '));
      seq.forEach((v,i)=>q.add(0,i,root+v,i===14?1.8:.94,'reed'));
      q.add(1,0,root-12,15.92,'bow',level/100);return q;
    }
  });
  study({
    group:'Developing a motif',
    controls:['Variation/Sequence,Inversion,Retrograde,Augmentation','Start note/C,D,E,F,G','Answer shift/-5 7/ semitones',tempo],
    links:[source('Motive','MotiveSection'),source('Melodic alteration','MelodicAlteration')],
    heading:'Change one property of a recognizable idea',
    evidence:'An original four-note shape is answered by a second phrase. A real sequence repeats the intervals from a new pitch. Exact inversion flips the direction of each interval. Retrograde reverses the order of the note-duration pairs. Augmentation doubles their durations, including the spaces. The answer shift transposes the transformed phrase in semitones. No key correction is applied.',
    experiment:'Set answer shift to zero. Follow the first up-step and the longest note into the reply. Try inversion and retrograde with the same starting pitch and tempo.',
    rows:[
      ['sequence','Melodic sequence',[0,0,5,100],
        'A familiar idea at another pitch keeps the same contour and rhythm, making the new level easy to recognize.',
        'An exact shift can move notes outside the key. A zero shift gives a literal repeat.',
        'Compare the first and last pitch in each half. Both move by the same amount.',
        'Repeat the four-note motif a fourth higher, preserving interval sizes and durations. Check the notes against the accompaniment.','theme development real sequence motif transposition'],
      ['motif-inversion','Melodic inversion',[1,0,0,100],
        'Every rise becomes an equally sized fall around the opening pitch. The rhythm gives the ear a clue that it is the same idea.',
        'Flipping intervals can create accidentals. This operation changes a tune’s direction and differs from changing the bass of a chord.',
        'Trace the two-semitone rise and hear it become a two-semitone fall.',
        'Invert the motif’s intervals around its first note. Keep the rhythm and check every signed interval.','motif mirror contrary motion melodic inversion'],
      ['retrograde','Retrograde',[2,0,0,100],
        'Reversing the sequence makes the old ending the new opening. Here each pitch keeps its rhythmic value.',
        'A backward contour can hide the phrase’s original accent or make the ending weaker.',
        'The longest note moves with its pitch to the other end.',
        'Reverse the four pitch-duration pairs. Compare both orders with unchanged tempo and note lengths.','music reverse backwards motif theme'],
      ['augmentation','Rhythmic augmentation',[3,0,0,100],
        'Increasing every duration by the same ratio preserves relative timing while stretching the motif over a longer span.',
        'The slower phrase can outlast the harmony beneath it or move its accents to different beats.',
        'The first four beats carry the idea. Its answer takes eight beats at the same tempo.',
        'Double all note and rest durations in the answer while keeping the pulse and pitches fixed. Verify the total beat count doubles.','development stretch time motif rhythm']
    ],
    arrange([kind,base,shift,bpm]){
      const start=60+[0,2,4,5,7][base];
      const theme=[[0,1],[2,2],[7,1],[4,4]];
      const reply=theme.map(([d,w])=>[(kind===1?-d:d)+shift,kind===3?w*2:w]);
      if(kind===2)reply.reverse();
      const q=score(bpm,kind===3?24:16,['Idea','Answer'],['Same intervals','Intervals flipped','Order reversed','Durations doubled'][kind],
        'Idea    '+theme.map(([d])=>pitch(start+d)).join('  ·  ')+'        Answer    '+reply.map(([d])=>pitch(start+d)).join('  ·  '));
      let at=0;
      [theme,reply].forEach((part,i)=>part.forEach(([d,w])=>{q.add(i,at,start+d,w*.9,'reed');at+=w}));
      return q;
    }
  });
  const harmony='I · C,ii · Dm,iii · Em,IV · F,V · G,vi · Am,vii° · Bdim,V7 · G7';
  study({
    group:'Write a progression',variants:false,
    controls:['First chord/'+harmony,'Second chord/'+harmony,'Third chord/'+harmony,'Fourth chord/'+harmony,'Tune/Ascending,Pendulum,Descending',tempo],
    links:[source('Progressions','StandardChordProgressions'),['Open Music Theory · Harmonic function','https://openmusictheory.github.io/harmonicFunctions.html'],['Open Music Theory · Triads and sevenths','https://openmusictheory.github.io/triads.html']],
    heading:'Write a new harmony without changing the melody',
    evidence:'Each column lasts two quarter notes. The eight melody notes continue above your chosen C-major chords. The score counts notes that belong to their supporting chord. Notes outside can work as emphasis or passing motion. A higher count is not a quality score. Dominant seventh adds F to the G triad.',
    experiment:'Keep the pendulum tune and set the third chord to G7. Pin it, then replace only the final C with A minor. Compare the same final melody pitch over two bass notes.',
    rows:[
      ['progression-builder','Build a four-chord loop',[0,3,7,0,1,100],
        'Choosing each chord lets you test a prediction immediately. A dominant seventh adds two tones, B and F, that tend toward C and E in this major-key example.',
        'A chord-tone count ignores phrasing, timing and style. A loop also makes the join back to the first chord important.',
        'Try each final chord against the same melody. Then listen through the loop seam.',
        'Arrange a four-chord loop in C major with the selected chords. Preserve the eight-note tune and listen to both the cadence and the repeat.','interactive chord progression builder sequencer seventh chord'],
      ['reharmonization','Reharmonize the same tune',[0,3,7,5,1,100],
        'A held melody can change meaning when another chord arrives underneath. The final C belongs to both C major and A minor.',
        'Keeping one common tone does not guarantee every earlier note will fit. Check accented notes and bass movement separately.',
        'Replace the last A minor with C while the pendulum melody keeps playing.',
        'Reharmonize the final melody note with another chord containing it. Keep rhythm and pitches fixed and compare the ending.','chord substitution harmony accompaniment']
    ],
    arrange(v){
      const ns=[[48,52,55],[50,53,57],[52,55,59],[53,57,60],[55,59,62],[57,60,64],[59,62,65],[55,59,62,65]];
      const tune=[[0,2,4,5,7,9,11,12],[0,4,5,9,7,11,12,12],[12,11,9,7,5,4,2,0]][v[4]];
      const q=score(v[5],16,['Melody','Chords','Bass'],'', '',4);
      q.marks=v.slice(0,4).map(n=>harmony.split(',')[n]);
      let matches=0;
      for(let j=0;j<4;j++){
        const chord=ns[v[j]];
        q.add(2,4*j,chord[0]-12,3.8,'bass',.6);
        chord.forEach((n,i)=>q.add(1,j*4,n,3.8,'bow',.41));
        for(let r=0;r<2;r++){
          const m=72+tune[j*2+r];q.add(0,4*j+2*r,m,1.9,'reed',.94);
          if(chord.some(n=>n%12===m%12))matches++;
        }
      }
      q.detail='Chord tones in the melody    '+matches+' of 8    ·    '+tune.map(n=>pitch(72+n)).join('  ');
      q.caption=q.marks.map(l=>l.split(' · ')[1]).join('   →   ');
      return q;
    }
  });
  g.focusPairs([
    ["pluck","lead",[0],"Triangle vs sawtooth","Listen for the change in tone at the same note length, attack and tempo."]
  ]);
  g.keywords([
    ["primary four-chord ii-v-i progression-builder","chord progressions harmony Roman numeral tonic dominant composition"],
    ["major minor pentatonic","scales intervals key melodies pitch scale degrees"],
    ["syncopation swing pulse","rhythm beat timing accents groove eighth notes"],
    ["pluck pad lead","instrumentation articulation timbre envelope synth attack"],
    ["authentic deceptive half suspension","musical tension release resolution cadence ending phrase dominant"]
  ],{
    'progression-builder':'chord progressions',
    'major':'scales',
    'pulse':'rhythm',
    'ensemble':'instrumentation',
    'authentic':'musical tension'
  });
  g.questions([
    ["four-chord","Why does this chord loop feel like it can keep going?"],
    ["minor","How can I change the mood without changing the home note?"],
    ["swing","How do I make the beat swing without changing the tempo?"],
    ["pluck","Why does the same note sound sharp or soft at the start?"],
    ["deceptive","How do I make a phrase feel unfinished?"],
    ["arrangement","How can I add layers without hiding the tune?"],
    ["voice-leading","How do I make chord changes sound smoother?"],
    ["suspension","Why does a note sound tense after the chord changes?"],
    ["compound","How can six short notes feel like two beats or three?"],
    ["harmonic-minor","How do I get a stronger pull home in a minor key?"],
    ["motif-inversion","How do I vary a tune while keeping it recognizable?"],
    ["reharmonization","What happens if I change only the chords under a melody?"]
  ]);

  // Each added example feeds both the piano roll and the audio graph.
  function phrase({arrange,...chapter}){
    for(const entry of g.series({...chapter,render}))entry.arrange=arrange;
  }
  const register='Root/C4,D4,F4,G4',roots=[60,62,65,67];
  phrase({
    group:'Modal color',question:'How can I change one note in a major tune to make it sound less familiar?',
    controls:[register,sound,tempo],defaults:[0,0,100],
    links:[['Open Music Theory · Collections and scales','https://openmusictheory.github.io/scales2.html'],
      ['Open Music Theory · Modal harmony','https://openmusictheory.github.io/popRockHarmony-EverettSystem2.html']],
    heading:'Keep the tonal center audible',
    evidence:'Each loop emphasizes the same tonic with a low repeating anchor. Lydian and Mixolydian each differ from major at one degree. Phrygian differs from natural minor at the second. The piano roll uses sharp spellings for pitch labels, so a lowered degree may have an enharmonic name.',
    experiment:'Set the root to C and listen to all three loops. Locate the fourth, seventh and second degrees. Switch the tone without moving any notes.',
    rows:[
      ['lydian','Lydian mode','Raising the fourth of a major scale opens a whole step from the third before the half step to five.','If the bass pulls toward another root, the raised fourth can sound like part of a different key.','Listen to the climb from the third degree through the raised fourth.','Write a Lydian phrase over a steady tonic. Preserve tempo and contour. Compare the raised fourth with a major version.'],
      ['mixolydian','Mixolydian mode','Lowering the seventh of major leaves a whole step up to the tonic.','A dominant chord elsewhere may make the same pitches sound temporary.','Hear the wider step into the highest tonic.','Lower the seventh of a major melody while preserving the major third and tonic bass. Check the last step into the octave.'],
      ['phrygian','Phrygian mode','The second degree sits a semitone above the tonic, giving the opening move an unusually close rub.','The same pitch collection can suggest a different mode if another note dominates.','Listen to the first two notes over the sustained bass.','Use a Phrygian collection over the same root. Preserve the rhythm. Verify a minor second above the tonic and a minor third.']
    ],
    arrange([m,root,voice,bpm]){
      const intervals=[[0,2,4,6,7,9,11],[0,2,4,5,7,9,10],[0,1,3,5,7,8,10]][m];
      const q=score(bpm,16,['Line','Tonic'],['Raised fourth','Lowered seventh','Lowered second'][m],
        'Semitones above '+pitch(roots[root])+'    '+intervals.join('   ·   '));
      [0,1,2,3,4,5,6,7,6,4,3,2,1,0].forEach((degree,i)=>q.add(0,i,roots[root]+(degree===7?12:intervals[degree]),i===13?2.8:.91,family[voice]));
      for(let i=0;i<16;i+=4)q.add(1,i,roots[root]-12,3.8,'bass',.6);
      return q;
    }
  });
  phrase({
    group:'Embellishing notes',question:'How do I add motion between two stable notes?',
    controls:[register,'Middle note length/20 100 5/%',tempo],defaults:[0,85,90],
    links:[source('Non-chord tones','NonChordTonesIntroduction')],
    heading:'Trace the pitch before and after the decoration',
    evidence:'The harmony holds a major triad. A passing note connects two different chord tones by step. A neighbor leaves and returns to the same tone. Upper and lower describe the direction of the excursion. Length here changes the gap after the middle note, with all onsets fixed.',
    experiment:'Listen to the first three attacks. Compare where the third attack lands, then shorten only the middle note. Keep the triad audible below it.',
    rows:[
      ['passing','Passing tone','A step in the same direction on each side connects two stable pitches through an in-between note.','A leap into or out of the middle note changes its role.','Follow the line up two steps from the root to the third.','Connect two chord tones a third apart with a passing step. Keep the harmony still. Verify the line moves in the same direction twice.'],
      ['upper-neighbor','Upper neighbor','Going one step up and returning adds a small crest without moving the underlying target.','Accenting the upper note can make the ornament sound like the main event.','The first and third attacks share the root.','Decorate the root with its upper neighbor. Preserve the chord and pulse. Verify a step away and a step back to the same pitch.'],
      ['lower-neighbor','Lower neighbor','Dropping one scale step below the root and returning makes a dip that resolves upward.','The lower step can be a semitone or a whole tone depending on the collection.','Hear the semitone below this major tonic.','Add a lower neighbor before repeating the tonic. Keep the bass unchanged. Check that the melody returns by step.']
    ],
    arrange([m,root,gate,bpm]){
      const n=roots[root]+12,steps=[[0,2,4],[0,2,0],[0,-1,0]][m];
      const q=score(bpm,8,['Melody','Chords'],['Through','Up and back','Down and back'][m],
        'First figure    '+steps.map(i=>pitch(n+i)).join('  →  '));
      for(const start of [0,4])steps.forEach((v,j)=>q.add(0,start+j,n+v,[.92,gate/100,1.8][j],'reed'));
      for(const v of [0,4,7])q.add(1,0,n-12+v,7.9,'bow',.34);
      return q;
    }
  });
  phrase({
    group:'Musical texture',question:'How can a second line follow the tune without doubling every note?',start:'canon',
    controls:[register,sound,tempo],defaults:[0,1,115],
    links:[['Ithaca College · Musical texture','https://musictech.ithaca.edu/MusicTech/ICTheory/OnlineText/TheoryI/Unit%20I/Texture/Texture.html'],
      ['College Board · Music theory, texture and technique','https://apcentral.collegeboard.org/media/pdf/ap-music-theory-course-and-exam-description.pdf#page=269']],
    heading:'Count independent lines by ear',
    evidence:'The original eight-note phrase stays in the lead lane. The solo is monophonic. The chordal accompaniment puts one melody in the foreground. In the imitative example a delayed voice copies the whole phrase an octave lower. It is a short finite canon. Each lane uses its own pitch range.',
    experiment:'Listen to the lead alone first. Add held chords, then compare the delayed entrance. Follow the first four pitches in the second lane and verify the octave difference.',
    rows:[
      ['monophony','Monophony','Removing accompanying notes exposes one melodic line and its silences.','Without harmonic support some pitches can sound ambiguous.','Follow the single lane to the rest before the loop repeats.','Present the phrase as one unaccompanied melody. Keep every onset and duration. Verify no independent backing part remains.'],
      ['homophony','Melody with chords','Held chords support the tune while leaving the fastest movement in one voice.','A loud accompaniment can mask the lead despite its simpler rhythm.','Compare the long chord bars with the short notes above.','Set the same tune above quiet triads. Preserve the original melody and verify that the lead remains distinct.','homophonic texture'],
      ['canon','Imitative canon','A delayed copy turns one tune into two overlapping lines with separate positions in the phrase.','Copying mechanically can produce clashes where the voices meet.','The answer begins two grid units later and twelve semitones lower.','Write a two-voice canon at the octave. Preserve the first phrase. Check the delay, each interval and the sound where both lines overlap.','polyphony imitation round']
    ],
    arrange([m,root,voice,bpm]){
      const n=roots[root]+12;
      const q=score(bpm,10,m===0?['Lead']:['Lead',m===1?'Chords':'Answer'],
        ['One line','Harmonic support','Two imitative lines'][m],
        ['Solo followed by a rest','Two held triads under the same tune','The copy enters one beat late'][m]);
      [0,4,7,4,2,5,2,0].forEach((v,i)=>{
        q.add(0,i,n+v,.92,family[voice]);
        if(m===2)q.add(1,i+2,n-12+v,.92,'reed',.68);
      });
      if(m===1)for(const v of [0,4,7]){
        q.add(1,0,n-12+v,3.88,'bow',.28);
        q.add(1,4,n-17+v,3.88,'bow',.28);
      }
      return q;
    }
  });
})();
