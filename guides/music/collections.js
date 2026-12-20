// New pitch collections, harmonic stacks and tuning comparisons.
(() => {
  'use strict';
  const g=window.guide;
  const {study,score,grid,tempo,sound,family,name,pc,theory,omt}=g.music;
  const sets=omt('Collections and scales','scales2');
  const jazz=theory('Blues, bebop and jazz scales','JazzScales');
  const tone='Tone/Reed,Bowed string,Mallet';
  study({
    group:'Repeating interval patterns',question:'Which scales repeat their pitch collection when I change the starting note?',
    selector:'Collection',choices:['Whole tone','Octatonic','Chromatic'],
    controls:['Answer shift/1 11/ semitones',sound,tempo],defaults:[3,0,125],
    links:[sets,jazz,omt('Pitch classes','atonal')],
    heading:'A different first pitch can give the same set of keys',
    evidence:'These scales repeat a small step pattern until they reach the octave. Whole-tone has two distinct collections under transposition. The octatonic pattern alternates one and two semitones and produces three distinct collections. A chromatic scale contains all twelve classes. The shared count compares pitch classes without regard to octave or order.',
    experiment:'Set the shift to two, then three semitones. Read the shared count for each collection. Check why the first pitch can change even when every pitch class is shared.',
    rows:[
      ['whole-tone','Whole-tone collection','Moving only in whole steps divides the octave into six equal gaps. Starting two semitones higher recycles the same six pitch classes.','Without a semitone or perfect fifth inside the set, familiar major-key cues can be hard to establish.','Set the shift to two and read six of six shared.','Use six whole steps per octave. Preserve the rhythm. Compare shifts by one and two semitones and count shared pitch classes.'],
      ['octatonic','Octatonic collection','Alternating a half step with a whole step creates eight pitches and a pattern that repeats every three semitones.','Reversing the opening pair changes which eight keys are selected for the same starting pitch.','The first ascent uses one, two, one, two. Shift by three to find the full set again.','Alternate half and whole steps to the octave. Keep the start fixed. Verify eight unique pitch classes and compare a shift by three semitones.','diminished scale half whole'],
      ['chromatic-scale','Chromatic scale','Every neighboring key is a semitone away, so any whole-semitone shift keeps the same twelve pitch classes.','A full chromatic collection does not decide which notes should receive the strongest emphasis.','The answer begins higher while the shared count always stays at twelve.','Fill one octave with all twelve equal semitone steps. Preserve duration per step and verify no pitch class is omitted.']
    ],
    checks:'Reduce both note lists to pitch classes. Compare their sizes and intersection after shifting. Confirm the step pattern also holds across the octave.',
    draw:grid,arrange([m,shift,voice,bpm]){
      const intervals=[[2],[1,2],[1]][m],line=[];
      let n=0;
      while(n<12){line.push(n);n+=intervals[(line.length-1)%intervals.length]}
      const common=line.filter(x=>line.includes(pc(x+shift))).length,len=line.length+2;
      const q=score(bpm,len*2,['Original','Shifted'],common+' of '+line.length+' pitch classes shared',
        'Step pattern    '+intervals.join('  ·  ')+' semitone'+(m===2?'':'s')+'    /    shift  +'+shift,len);
      q.marks=['Start on C4','Start on '+name(60+shift)];
      q.common=common;
      for(let j=0;j<2;j++)[...line,12].forEach((d,i)=>q.add(j,j*len+i,60+d+shift*j,d===12?1.7:.91,family[voice]));
      return q;
    }
  });
  study({
    group:'Scales above a chord',question:'Which changing note gives a solo more bite over the same dominant?',
    selector:'Collection',choices:['Minor pentatonic','Blues scale','Lydian dominant','Altered dominant'],
    controls:['Backing level/15 85 5/%',tone,tempo],defaults:[60,0,105],
    links:[jazz,theory('Chord and scale relationships','HowToDetermineChord-ScaleRelationships'),
      ['Berklee PULSE · Melodic minor modes','https://pulse.berklee.edu/content/practice/pdfs/PR_All_Scales_Arp_Bass_Clef.pdf#page=194']],
    heading:'Try different upper choices against C, E and B♭',
    evidence:'These short lines share a C7 skeleton, omitting the fifth. The minor pentatonic and blues examples place E♭ against E natural. Lydian dominant raises the fourth of Mixolydian. The altered collection adds altered ninths and fifths around the third and seventh. Equal-tempered keyboard steps approximate just one aspect of blues pitch. They leave out flexible intonation, phrasing and articulation.',
    experiment:'Pin Minor pentatonic. Compare Blues scale and listen for the extra pitch between F and G. Compare the last two versions over the same three backing pitches. Look for G natural.',
    rows:[
      ['minor-pentatonic','Minor pentatonic','Five pitch classes form a line with wider steps around the minor third and minor seventh.','The minor third against the major third in the backing is an expressive clash. It may be wrong for another style.','From C the upper notes are E♭, F, G and B♭.','Limit the tune to the minor pentatonic collection over the same backing. Verify five pitch classes and check how the minor third meets the chord.'],
      ['blues-scale','Six-note blues scale','Adding a pitch between the fourth and fifth of minor pentatonic creates a chromatic path through that gap.','A six-note pattern is a teaching model. It cannot supply the rhythmic feel and pitch inflections of a performance.','Follow F, G♭ and G over the held chord.','Add the lowered fifth as a passing color in the minor pentatonic line. Preserve the rhythm section and check its approach and resolution.','blue note'],
      ['lydian-dominant','Lydian dominant','A raised fourth and a lowered seventh combine a sharp-eleven color with the guide tones of a dominant chord.','The raised fourth can conflict with a natural fourth already in the arrangement.','Find F♯ below G and B♭ below the octave.','Use a dominant line with a raised fourth. Preserve the major third, perfect fifth and minor seventh. Verify the altered fourth against the accompaniment.','acoustic scale Mixolydian sharp four'],
      ['altered-scale','Altered dominant scale','Lowered and raised neighbors of the ninth and fifth give multiple half-step paths into the following harmony.','A backing that emphasizes the unaltered fifth can clash. This loop lets you inspect the tension but does not choose the next chord.','C, E and B♭ remain. Neither D nor G appears in the upper collection.','Write an altered dominant line using the third and seventh as anchors. Preserve the bass and verify the altered fifths and ninths against the next chord.','super Locrian diminished whole tone']
    ],
    checks:'List the chord and melody separately. Identify the defining scale degrees and audition sustained collisions at the intended duration and balance.',
    draw:grid,arrange([m,level,voice,bpm]){
      const set=[[0,3,5,7,10],[0,3,5,6,7,10],[0,2,4,6,7,9,10],[0,1,3,4,6,8,10]][m];
      const q=score(bpm,16,['Line','Backing'],['Five pitches','Extra passing pitch','Raised fourth','Altered fifths and ninths'][m],
        'Semitones above C    '+set.join('   ·   ')+'    /    C7 backing',4);
      q.flat=true;
      const seq=[...set,12,...set.slice().reverse()];
      seq.forEach((v,i)=>{
        q.add(0,i,60+v,i===seq.length-1?15.8-i:.91,family[voice]);
        if(m===2&&v===6)q.notes.at(-1).spelling='F♯4';
        if(m===3&&v===3)q.notes.at(-1).spelling='D♯4';
      });
      [48,52,58].forEach(n=>q.add(1,0,n,15.9,'bow',level/110));return q;
    }
  });
  study({
    group:'Eight-note jazz lines',question:'How do I keep chord tones on the beat while playing a descending run?',
    selector:'Passing note',choices:['Major bebop','Dominant bebop'],
    controls:['Entrance/On beat,Offbeat','Direction/Up,Down',tone,tempo],defaults:[0,1,0,120],
    links:[jazz,theory('Harmonizing the bebop major scale','harmonizing-bebop-scale'),
      ['Emory · Bebop scales and harmony','https://scholarblogs.emory.edu/jazztheory/files/2012/03/bebop-scale-harmony.pdf#page=1']],
    heading:'Try a passing note inside a steady stream of eighths',
    evidence:'In this major bebop version, G♯ lies between G and A, putting C, E, G and A on beats during a scalar run beginning on C. The dominant version adds B natural between B♭ and C, aligning C, E, G and B♭. A different entry point reverses that alignment. Real phrases can begin elsewhere and mix in rests or leaps.',
    experiment:'Set Entrance to On beat. Read the green pitch above each red low hit. Delay the entrance one eighth. Keep the pulse steady and check which pitches now receive those accents.',
    rows:[
      ['bebop-major','Major bebop scale','An extra chromatic pitch between five and six lets the tones of a major-sixth chord occupy successive beats.','The alignment depends on the opening pitch and subdivision. Starting off the beat puts the other notes on it.','Follow only C, E, G and A. Look for G♯ between the last two.','Fit an eight-note major bebop run to the original pulse. Add the passing pitch between five and six. Verify the accented pitches against the major-sixth chord.'],
      ['bebop-dominant','Dominant bebop scale','Both versions of degree seven fit in the line. B natural passes between the lowered seventh and C while the C7 tones can land on the pulse.','Holding the major seventh over a dominant can sound very different from passing it quickly.','B♭ and B natural occur in adjacent slots.','Place a major seventh as a passing note in the dominant scale. Preserve tempo. Verify C7 chord tones align with the intended beats.']
    ],
    checks:'Compare the pitch list at quarter-note attacks with the backing chord. Shift the run by one eighth to confirm which pitches change emphasis.',
    draw:grid,arrange([m,offset,down,voice,bpm]){
      const seq=m?[0,2,4,5,7,9,10,11,12]:[0,2,4,5,7,8,9,11,12];
      if(down)seq.reverse();
      const names=seq.filter((_,i)=>(i+offset)%2===0).map(n=>name(60+n,!!m));
      const q=score(bpm,10,['Run','Beat'],m?'C7 · B passes into C':'C6 · G♯ passes between G and A',
        'On numbered beats   '+names.join('   ·   '));
      q.flat=!!m;
      for(let j=0;j<10;j+=2)q.add(1,j,48,.67,'bass',.71);
      seq.forEach((n,j)=>q.add(0,j+offset,60+n,.91,family[voice],.8));
      return q;
    }
  });
  study({
    group:'Unstable centers',question:'What happens when the fifth above home is lowered?',
    selector:'Pitch set',choices:['Locrian','Locrian natural two','Jazz melodic minor'],
    controls:[sound,'Tonic level/15 100 5/%',tempo],defaults:[0,55,100],
    links:[sets,jazz,theory('Chord and scale relationships','HowToDetermineChord-ScaleRelationships')],
    heading:'Listen to the second, fifth and seventh over the same C',
    evidence:'Locrian has a lowered second and a diminished fifth. Raising the second produces Locrian natural two, also found as a mode of melodic minor. The jazz melodic-minor form used here keeps the raised sixth and seventh of ascending melodic minor on the descent. A sustained C gives a reference even where the pitches suggest other centers.',
    experiment:'Compare the first three attacks of the two Locrian versions. Check their fifths match. Switch to Jazz melodic minor and listen to the fifth and the descent into the last three notes.',
    rows:[
      ['locrian','Locrian mode','A minor second sits immediately above home, and the fifth is six semitones away. The resulting tonic triad is diminished.','A stable sense of home can be difficult to imply without a strong reference pitch.','Follow D♭ and G♭ over C.','Use a Locrian line above a persistent tonic. Preserve the pulse. Verify the lowered second, third and fifth and test whether the home note stays apparent.'],
      ['locrian-natural-two','Locrian natural two','Raising just the second widens the opening step. The minor third, diminished fifth and minor seventh still belong to a half-diminished chord.','Leaving the lowered second in the accompaniment can hide the intended change.','D natural replaces D♭. The fifth remains G♭.','Raise the second of the Locrian line. Keep the diminished fifth and tonic reference. Check the two openings side by side.','Locrian sharp two'],
      ['jazz-minor','Jazz melodic minor','Keeping degrees six and seven high in both directions makes the ascent and descent share the same seven pitch classes.','Treating this collection as mandatory for all minor-key melodies would erase other useful choices.','Listen for B and A natural immediately after the high C.','Use the ascending melodic-minor collection in both directions. Preserve the minor third. Verify the descending sixth and seventh stay raised.']
    ],
    checks:'Compare ascent and descent over one sustained tonic. Measure the second, fifth, sixth and seventh from that reference in both directions.',
    draw:grid,arrange([m,voice,level,bpm]){
      const notes=[[0,1,3,5,6,8,10],[0,2,3,5,6,8,10],[0,2,3,5,7,9,11]][m];
      const q=score(bpm,16,['Line','Tonic'],['Lowered fifth','Higher second','Perfect fifth'][m],
        'Semitones    '+notes.join('   ·   '),4);
      q.flat=true;
      [...notes,12,...notes.slice().reverse()].forEach((d,i)=>q.add(0,i,60+d,i===14?1.85:.94,family[voice]));
      q.add(1,0,48,15.85,'bow',level/100);return q;
    }
  });
  study({
    group:'Stacks beyond thirds',question:'How do I build a chord that sounds wide without a clear major or minor third?',
    selector:'Stack',choices:['Fourths','Fifths','Seconds'],
    controls:['Voices/3 5','Lowest note/C3,D3,E3,F3','Entry gap/0 2 0.25/ beats',tempo],defaults:[4,0,.5,95],
    links:[theory('Quartal, quintal and secundal harmony','QuintalHarmony')],
    heading:'One repeated distance can control the entire span',
    evidence:'These studies use exact perfect fourths, perfect fifths or whole steps. Other fourth, fifth and second sizes can occur in practice. Each note enters above the preceding one and holds while the stack grows. Adding one voice widens a fifth stack by seven semitones, compared with two for this close whole-step stack.',
    experiment:'Set four voices on C3. Compare the total span and the space between adjacent pitches. Set Entry gap to zero, then compare simultaneous attacks at the same register.',
    rows:[
      ['quartal','Quartal harmony','Stacking fourths gives the chord a consistent shape without the familiar major or minor third directly above the bass.','A different bass can make the same notes sound like an ordinary suspended or extended chord.','Each new bar sits five rows higher than the last.','Build the chord from perfect fourths. Preserve the bass and attack plan. Verify every adjacent pair is five semitones apart.'],
      ['quintal','Quintal harmony','Successive fifths spread a small number of tones across a large register.','An extra voice quickly takes the upper line beyond a comfortable range.','Compare the span with the fourth stack at the same voice count.','Stack perfect fifths over the same root. Check seven semitones between neighbors and verify the full span fits the instruments.'],
      ['secundal','Secundal harmony','Packing adjacent seconds keeps many pitches inside a narrow band.','A dense low stack can obscure the individual notes. Try a higher register or a staggered entry.','The top moves only two rows per added voice.','Build a close stack of seconds. Keep the same bass and number of voices. Check spacing and how clearly each entry can be heard.','tone cluster']
    ],
    checks:'Measure every adjacent interval and the total span. Check the lowest and highest pitches against the intended instruments.',
    draw:grid,arrange([m,count,low,gap,bpm]){
      const d=[5,7,2][m],n=[48,50,52,53][low],at=(count-1)*gap*2;
      const q=score(bpm,at+4,['Stack'],(count-1)*d+' semitones from bottom to top',
        'From '+name(n)+'   ·   '+count+' pitches   ·   '+d+' semitones per step');
      q.high=n+Math.max(12,(count-1)*d);q.flat=m===0;
      for(let j=0;j<count;j++){
        const start=j*gap*2;
        q.add(0,start,n+d*j,q.length-start-.1,'reed',.54);
      }
      return q;
    }
  });
  study({
    group:'Moving chord shapes',question:'Can I keep a chord shape intact as the melody changes?',
    selector:'Motion',choices:['Exact planing','Diatonic movement','Polychord layer'],
    controls:['Chord hold/1 3 0.5/ beats','Upper tone/Reed,Bowed string,Mallet','Upper octave/0 1/ oct',tempo],
    defaults:[1.5,0,0,100],
    links:[['University of Minnesota · Planing','https://open.lib.umn.edu/musiccomposition/open/download?type=pdf#page=141'],
      theory('Polychords','polychords'),theory('Diatonic triads','DiatonicChordsInMajor')],
    heading:'Compare literal transposition with movement inside one scale',
    evidence:'The upper chord roots spell C–D–E–F. Exact planing keeps major thirds and perfect fifths, bringing in F♯ and G♯. Staying within C major changes two chord qualities. The third version holds an independent lower C triad under the moving major shapes. That overlap is a polychord where the two triads differ. It need not imply two independent keys.',
    experiment:'Follow the middle pitch of the upper chords. Compare the second and third columns of Exact planing and Diatonic movement. Now keep the upper shapes and listen against the continuous lower triad.',
    rows:[
      ['exact-planing','Exact chord planing','Transposing every part by the same amount preserves a recognizable chord shape even when pitches leave the key.','A fixed shape can collide with an existing key or sustained melody.','In the upper triads the middle pitch rises E–F♯–G♯–A.','Transpose an intact chord shape along a given contour. Retain all internal intervals. Check resulting pitches against the other layers.','parallel harmony chromatic planing'],
      ['diatonic-planing','Diatonic chord movement','Moving each part by the same number of scale steps keeps the pitches inside one key while some thirds change quality.','If the exact sonority is essential, remaining in the scale can change too much of the chord.','The D and E chords have minor thirds. Their top notes still match the exact version.','Move a triad through successive scale degrees of one key. Keep the diatonic spacing. Verify the quality of each third and the pitch collection.','tonal planing parallel triads'],
      ['polychord','Polychord','Two separately recognizable chords can overlap. A low C major triad remains as a different major shape moves above it.','Hearing multiple simultaneous sonorities does not establish two keys. Crowded spacing can fuse them into one complex chord.','Hear the separate red triad under the upper D major chord.','Layer a second moving triad over the held first chord. Preserve both internal shapes. Verify the registers and listen to each layer separately.','superimposed triads']
    ],
    checks:'Track all chord pitches at each change. Compare interval sizes and scale membership, and verify any held layer stays independent.',
    draw:grid,arrange([m,len,voice,oct,bpm]){
      const q=score(bpm,len*8,m===2?['Moving','Fixed']:['Moving'],['Major shapes','Inside C major','Triads above C'][m],
        'Upper chords    '+(m===1?'C   Dm   Em   F':'C   D   E   F'),len*2);
      q.marks=m===1?['C','Dm','Em','F']:['C','D','E','F'];
      [0,2,4,5].forEach((root,i)=>{
        const third=m===1&&(i===1||i===2)?3:4;
        for(const d of [0,third,7])q.add(0,i*len*2,60+root+d+oct*12,len*1.9,family[voice],.58);
      });
      if(m===2)for(const d of [48,52,55])q.add(1,0,d,q.length-.06,'bow',.41);
      return q;
    }
  });
  study({
    group:'Twelve-tone rows',question:'How do I transform all twelve notes without losing or repeating any pitch class?',
    selector:'Row form',choices:['Prime','Inversion','Retrograde','Retrograde inversion'],
    controls:['Transposition/0 11/ semitones/Applied to the row after transformation.','Registration/One octave,Nearest note',tone,tempo],defaults:[0,0,0,130],
    links:[theory('Twelve-tone technique','TwelveToneTechnique'),omt('Twelve-tone basics','twelveToneBasics'),omt('Analyzing rows','twelveTone')],
    heading:'Pitch class counts the key name, register decides the octave',
    evidence:'Each twelve-note row uses all chromatic pitch classes once. Inversion reverses signed pitch-class intervals modulo twelve. Retrograde reverses order. A retrograde inversion combines both. The numerical labels use C as zero, showing the actual order rather than a row-form index. Nearest note chooses an octave for each pitch to reduce large jumps. The original row is a teaching example.',
    experiment:'Keep transposition at zero and read the first and last three numbers. Reverse the row, then invert it and compare with its reversed inversion. Change registration and verify that the twelve numbers stay unchanged.',
    rows:[
      ['prime-row','Prime row','An ordered run through twelve distinct pitch classes gives the transformations a common reference.','The ordering alone specifies neither register nor rhythm. Two settings of the same row can sound very different.','Read the pitch-class order below the grid. The first entry is zero before transposition.','Choose an original ordering of all twelve pitch classes. Preserve the rhythmic pattern. Verify every class occurs exactly once before the next row.','serialism P form'],
      ['row-inversion','Inverted row','Turning every directed interval around changes the sequence while keeping all twelve pitch classes.','Octave placement can conceal the mirrored contour. Compare pitch-class differences instead of just the drawn outline.','The opening rise from 0 to 4 becomes 0 to 8, equivalent to four steps downward.','Invert the row around its first class. Keep all durations fixed. Verify the signed intervals reverse modulo twelve.','twelve tone I form'],
      ['retrograde-row','Retrograde row','Reading the ordered classes backward moves the old ending to the front without changing membership.','Reversing the pitch order does not reverse the waveform or the envelope of each sound.','Compare the endpoints with Prime at the same transposition.','Reverse the row order while keeping the attack grid. Verify that output position one equals original position twelve and check the remaining pairs.','R form'],
      ['retrograde-inversion','Retrograde inversion','Reversing the inverted row combines a direction change with an exchange of the beginning and ending.','Reversing first and choosing a fresh axis can change the transposition. State the axis and order of operations.','Compare the numerical order against Inversion read backward.','Invert about the original first class and then reverse the order. Preserve the pulse. Check all twelve resulting classes against the reversed inversion.','RI form serialism']
    ],
    checks:'Reduce all pitches modulo twelve. Verify cardinality, transformation order, chosen transposition and the separation between row identity and octave choices.',
    draw:grid,arrange([m,t,near,voice,bpm]){
      const row=[0,4,1,7,10,5,11,3,6,2,9,8].map(n=>pc((m%2?-n:n)+t));
      if(m>=2)row.reverse();
      const q=score(bpm,12,['Row'],['Prime','Inversion','Retrograde','Retrograde inversion'][m],
        'Pitch classes    '+row.join('   ·   '),1);
      let previous=60+row[0];
      row.forEach((v,i)=>{
        const n=near?v+Math.round((previous-v)/12)*12:60+v;
        q.add(0,i,n,.9,family[voice]);previous=n;
      });
      return q;
    }
  });
})();
