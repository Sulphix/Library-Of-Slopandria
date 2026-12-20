// Isolate a pitch relation, then put the same notes back in musical time.
(() => {
  'use strict';
  const {study,score,grid,blocks,tempo,theory,omt,name}=window.guide.music;
  const intervals=omt('Intervals and dyads','intervals');
  const triads=omt('Triads and seventh chords','triads');
  const seventh=theory('Seventh chords','SeventhChordsIntroduction');
  const jazz=theory('Jazz chord basics','JazzChordBasics');
  const inv=theory('Inverted triads','InvertedTriads');
  const gate='Sounding length/40 100 5/%/Leave the attacks in place and shorten each sound.';
  const spacing='Arpeggio gap/0 4/ slots/Each slot is an eighth note. Zero sounds all initial notes together.';
  const start='Reference note/C4,D4,F4,G4',roots=[60,62,65,67];
  study({
    group:'Hearing an interval',question:'How can two pitches sound like a leap in one phrase and a chord in another?',
    selector:'Presentation',choices:['Up','Down','Together'],
    controls:['Distance/1 12/ semitones',start,gate,tempo],defaults:[7,0,85,90],
    links:[intervals,theory('Interval sizes','IntervalsIntroduction')],
    heading:'Separate the size of the gap from the order of the attacks',
    evidence:'An interval measures the distance between two notes. With tones tuned in equal temperament, counting semitones fixes the sound of the gap. A written interval also depends on letter names. These labels give one common spelling for each distance. The red reference tone and green upper tone stay in the same register.',
    experiment:'Set the distance to seven semitones. Sing the second pitch of the rising pair. Switch to Together and try to follow just that pitch. Repeat at one semitone.',
    rows:[
      ['rising-interval','Ascending melodic interval','Hearing the lower pitch first gives the ear a starting point for the upward leap.','An octave can sound like a return home even though the line has moved up twelve semitones.','Follow red then green. Increase Distance until the gap sounds like a leap.','Place the lower note before the higher one. Preserve both pitches and the pulse. Check that the signed interval is positive and the attacks are separate.'],
      ['falling-interval','Descending melodic interval','Starting on the upper pitch reverses the direction without changing the distance between the notes.','Reversing the order does not turn a fifth into a fourth. That change would require moving one note by an octave.','The green note now starts first. Compare the number of rows with the rising pair.','Reverse the attack order of a two-note rise. Keep pitches and rhythmic slots fixed and verify equal distance in the opposite direction.'],
      ['harmonic-interval','Harmonic interval','Starting both pitches together turns the gap into a two-note chord, also called a dyad.','Close pitches may blend or beat against each other. A rolled entrance weakens the shared attack.','The red and green bars line up. Listen for the shared attack on beats one and three.','Sound both pitches together with the same timbre and tuning. Preserve the interval and check onset alignment and release by ear.']
    ],
    checks:'Compare MIDI pitches and attack times. Confirm the intended order or simultaneity and count the semitones in the gap.',
    draw:grid,arrange([m,d,root,duration,bpm]){
      const names=['','minor second','major second','minor third','major third','perfect fourth','tritone','perfect fifth','minor sixth','major sixth','minor seventh','major seventh','octave'];
      const q=score(bpm,8,['Higher','Lower'],names[d],d+' semitone'+(d===1?'':'s')+'   ·   '+name(roots[root])+' to '+name(roots[root]+d));
      q.low=roots[root];q.high=q.low+12;
      q.marks=['1','2','3','4'];
      for(const at of [0,4]){
        q.add(1,at+(m===1?2:0),q.low,duration*.02,'triangle',.85);
        q.add(0,at+(m===0?2:0),q.low+d,duration*.02,'triangle',.85);
      }
      return q;
    }
  });
  study({
    group:'Octave displacement',question:'What happens to an interval when one note moves by an octave?',
    selector:'Reply',choices:['Invert','Extend','Raise both'],
    controls:['Starting gap/1 11/ semitones',start,'Hold reply/1 3 0.5/ beats',tempo],defaults:[4,0,2,80],
    links:[intervals,theory('Interval inversion','InversionOfIntervals')],
    heading:'Listen to the order as well as the distance',
    evidence:'These pairs begin within one octave. Raising the lower note past its partner inverts the interval. The two distances sum to twelve semitones. Raising only the upper note adds an octave to make a compound interval. Raising both moves the register without changing the gap.',
    experiment:'Use a four-semitone major third. Compare eight semitones after inversion with sixteen after extension. Try the six-semitone case, whose inversion has the same size.',
    rows:[
      ['interval-inversion','Interval inversion','Moving the low note above the high one swaps their order. A major third becomes a minor sixth.','The arithmetic alone cannot distinguish an augmented fourth from a diminished fifth. Check notation separately.','Follow the red pitch up an octave while the green pitch stays.','Invert a simple dyad by raising the lower pitch one octave. Preserve its partner. Verify the starting and ending gaps sum to one octave.'],
      ['compound-interval','Compound interval','Raising the upper note by an octave keeps the pitch classes and increases the space between them.','A wide interval can leave a missing middle or exceed the range of a live performer.','The red pitch stays low while the green one rises.','Expand the existing third into a tenth. Keep the low voice fixed. Check that the upper voice rises twelve semitones and stays playable.'],
      ['octave-transpose','Octave transposition','Moving both pitches the same distance preserves the internal gap and places the pair in another register.','An instrument may change tone or run out of range when the notes move up.','Both colors rise together. The measured gap stays the same.','Transpose both voices up one octave. Keep rhythm and interval sizes fixed and confirm the new range fits the ensemble.']
    ],
    checks:'Trace the two parts individually and compare their pitch classes, order and distance before and after the octave shift.',
    draw:grid,arrange([m,d,root,hold,bpm]){
      const lo=roots[root],hi=lo+d,a=m===1?lo:lo+12,b=m===0?hi:hi+12;
      const q=score(bpm,4+2*hold,['Upper start','Lower start'],d+'   →   '+Math.abs(a-b)+' semitones',
        name(lo)+' + '+name(hi)+'    →    '+name(Math.min(a,b))+' + '+name(Math.max(a,b)));
      q.boundaries=[[0,'First pair'],[4,'Reply']];
      for(const [lane,first,answer] of [[1,lo,a],[0,hi,b]]){
        q.add(lane,0,first,3.8,'reed',.67);
        q.add(lane,4,answer,1.9*hold,'reed',.67);
      }
      return q;
    }
  });
  // Play a chord first as a stack built one pitch at a time, then in one
  // attack. Chord spellings are attached to sounding notes, including B♭♭.
  function stack({patterns,...chapter}){
    study({...chapter,controls:[spacing,'Bass octave/2 4','Together length/1 4/ beats',tempo],defaults:[1,3,2,95],
      checks:'Identify the lowest note, then the third, fifth and any extensions by ear or score. Verify the interval pattern before changing register or instrumentation.',
      draw:grid,arrange([m,delay,octave,hold,bpm]){
        const [symbol,offsets,spell]=patterns[m],n=12*(octave+1),at=2+delay*(offsets.length-1);
        const q=score(bpm,at+hold*2,['Other notes','Lowest'],symbol+'   ·   '+offsets.join('  ' )+' semitones',
          spell+'    ·    measured above the bass');
        q.boundaries=[[0,delay?'Build':'Together'],[at,symbol]];
        q.flat=spell.includes('♭');
        for(const [i,d] of offsets.entries()){
          const label=spell.split(' ')[i]+(octave+Math.floor(d/12));
          for(const [x,w] of [[i*delay,at-i*delay-.15],[at,hold*2-.18]]){
            q.add(i===0?1:0,x,n+d,w,'reed',.61);
            q.notes.at(-1).spelling=label;
          }
        }
        return q;
      }});
  }
  stack({
    group:'Triad quality',question:'Which note turns a major chord minor and which changes its stability?',
    selector:'Triad',choices:['Major','Minor','Diminished','Augmented'],
    links:[triads,theory('Introduction to triads','TriadsIntroduction')],
    heading:'Measure both the third and the fifth from C',
    evidence:'Stacking two thirds gives four familiar triads. The lower third decides major or minor for a triad with a perfect fifth. Diminished narrows the fifth and augmented widens it. Listen to the separate entries and the repeated chord. The name describes the intervals, without prescribing a mood or a resolution.',
    experiment:'Pin C major and change only to C minor. Find the one bar that moved. Compare C minor to C diminished next, then C major to C augmented.',
    rows:[
      ['major-triad','Major triad','A four-semitone third and a seven-semitone fifth give the root a major quality.','Removing the third makes major and minor hard to distinguish.','Listen for E entering between C and G.','Build a major triad above the given root. Keep the register steady. Confirm the third and fifth lie four and seven semitones above it.'],
      ['minor-triad','Minor triad','Lowering only the third of a major triad narrows the first gap and widens the second.','Moving the fifth too changes the quality again. A minor chord alone does not establish a minor key.','E becomes E♭ while G stays in place.','Lower only the major third by a semitone. Preserve the root and fifth and compare each pitch against the original.'],
      ['diminished-triad','Diminished triad','Two minor thirds stack into a tritone between the outer notes. Both gaps are three semitones.','The tritone can pull toward more than one destination. The next chord supplies context.','The top pitch is G♭ instead of G.','Stack two minor thirds from the original bass. Preserve timing. Measure the six-semitone outer interval and audition its resolution.'],
      ['augmented-triad','Augmented triad','Two major thirds divide the octave into equal four-semitone steps if the root repeats above.','Its symmetry can make the root ambiguous without bass or harmonic context.','Hear the top G♯ one semitone above the major chord’s fifth.','Raise the fifth of a major triad by one semitone. Preserve the third. Check the two four-semitone gaps and clarify the bass.']
    ],
    patterns:[['C',[0,4,7],'C E G'],['Cm',[0,3,7],'C E♭ G'],['C°',[0,3,6],'C E♭ G♭'],['C+',[0,4,8],'C E G♯']]
  });
  stack({
    group:'Replacing the third',question:'Why does a chord sound open when the third goes missing?',
    selector:'Chord',choices:['Suspended second','Suspended fourth','Added ninth','Added eleventh'],
    links:[theory('Simple sus chords','SimpleSusChords'),theory('Chord symbol specifics','ChordSymbolSpecifics'),jazz,
      ['Open Music Theory · Lead sheet symbols','https://openmusictheory.github.io/Graphics/Handouts/LSandFBsymbols.pdf#page=1']],
    heading:'A replacement removes a note, an addition keeps it',
    evidence:'In these lead-sheet symbols, sus2 and sus4 take the place of the third. An added ninth or eleventh sits above a complete major triad. Neither added-tone symbol requires a seventh. A written sus chord can stay in place. A prepared melodic suspension has a distinct approach and resolution.',
    experiment:'Keep the bass at C3. Compare the second and the ninth, then the fourth and the eleventh. In which versions can you hear E?',
    rows:[
      ['sus-two','Suspended second','Replacing the third with D places a close pair at the bottom and leaves major or minor open.','A low register can make the close spacing muddy.','Count two semitones from C to D and look for the missing E.','Replace the third with a major second. Keep the root and perfect fifth. Verify the third is absent throughout.','sus2 Csus2'],
      ['sus-four','Suspended fourth','Replacing E with F places the upper two pitches just a whole step apart.','A fourth can suggest a step down to the third, but the chord symbol does not require that motion.','Listen for F and G together above C.','Use a sus4 in place of the major chord. Preserve the bass and fifth. Confirm the fourth sounds while the third is absent.','sus4 Csus4'],
      ['add-nine','Added ninth','Adding D an octave above the second leaves the original major triad audible below it.','A plain ninth chord symbol usually implies a seventh. An add9 leaves it out.','Locate both E and the high D.','Add the ninth to an intact major triad. Keep the bass. Verify the third remains present and there is no seventh.','add9'],
      ['add-eleven','Added eleventh','Keeping E while adding the higher F makes a close pitch-class clash audible across an octave.','A prominent eleventh can mask the major quality. Check the balance against the melody.','E and the high F are thirteen semitones apart.','Add an eleventh over the existing triad. Preserve the third. Check the register and the rub between those two parts.','add11']
    ],
    patterns:[['Csus2',[0,2,7],'C D G'],['Csus4',[0,5,7],'C F G'],['Cadd9',[0,4,7,14],'C E G D'],['Cadd11',[0,4,7,17],'C E G F']]
  });
  stack({
    group:'Seventh chord quality',question:'Which extra pitch distinguishes a major seventh from a dominant seventh?',
    selector:'Seventh',choices:['Major seventh','Dominant seventh','Minor seventh','Half diminished','Fully diminished','Minor major seventh'],
    links:[seventh,triads,jazz],
    heading:'Identify the triad first, then measure the last note',
    evidence:'The bottom three notes define a triad. A seventh can be major, minor or diminished above the root. On C the possibilities are B, B♭ and B♭♭. The last spelling sounds like A on this keyboard. The symbol ø means half diminished. The final example combines a minor triad with a major seventh.',
    experiment:'Compare the major and dominant versions at the same bass octave. Listen for the upper note moving a semitone. Next compare the two diminished versions and find the same size change.',
    rows:[
      ['major-seventh','Major seventh chord','A major triad gains a pitch one semitone below its next root.','If the melody doubles the higher root, the top pair can form a conspicuous rub.','The last entry sits eleven rows above C.','Add a major seventh to a major triad. Preserve the lower voices and check its distance from the octave.','maj7'],
      ['dominant-seventh','Dominant seventh chord','A major triad with a minor seventh contains a tritone between its third and seventh.','The chord quality does not prove a dominant function. Blues harmony can put it on the tonic.','Listen for E and B♭ together on the repeated chord.','Lower the seventh of a major seventh chord by one semitone. Keep the third high. Verify the inner tritone.','V7 dom7'],
      ['minor-seventh','Minor seventh chord','Lowering both the third and the seventh relative to a major seventh chord leaves its perfect fifth intact.','Keeping a major seventh accidentally changes the sonority.','Find E♭ and B♭ above the same C.','Place a minor seventh over a minor triad. Hold the root and fifth. Check for the three-semitone third and ten-semitone seventh.','min7 m7'],
      ['half-diminished','Half-diminished seventh','A diminished triad with a minor seventh gives two narrow lower gaps and a wider top one.','The half-diminished symbol is easy to confuse with a fully diminished chord.','The gap between G♭ and B♭ is four semitones.','Build a diminished triad with a minor seventh above the root. Keep the bass. Verify the fifth is lowered but the seventh is ten semitones up.','m7b5 ø7'],
      ['fully-diminished','Diminished seventh chord','Three equal minor thirds put four pitch classes at equal intervals around the octave.','The same keys can support different written roots. Check the spelling and destination.','Read B♭♭ as the seventh. It sounds at the same height as A.','Stack three minor thirds without changing the root. Verify nine semitones to the top note and spell it as a seventh.','dim7 fully diminished'],
      ['minor-major-seventh','Minor-major seventh','The low third gives a minor triad while the high seventh sits a semitone below the next root.','Lowering the seventh out of habit loses the close pull toward the octave.','Compare E♭ below with B natural above.','Add a major seventh to the existing minor triad. Keep the fifth. Verify three semitones to the third and eleven to the seventh.','mMaj7']
    ],
    patterns:[['Cmaj7',[0,4,7,11],'C E G B'],['C7',[0,4,7,10],'C E G B♭'],['Cm7',[0,3,7,10],'C E♭ G B♭'],['Cø7',[0,3,6,10],'C E♭ G♭ B♭'],['C°7',[0,3,6,9],'C E♭ G♭ B♭♭'],['Cm(maj7)',[0,3,7,11],'C E♭ G B']]
  });
  study({
    group:'Inversions and bass notes',question:'How can the same chord connect to three different bass lines?',
    selector:'Lowest note',choices:['Third','Fifth','Seventh','Nonchord bass'],
    controls:['Bass level/15 100 5/%','Bass down/0 1/ oct','Upper note length/40 100 5/%',tempo],
    defaults:[75,0,85,90],
    links:[inv,theory('Figured bass symbols','FiguredBassInversionSymbols'),seventh,
      ['Open Music Theory · Slash symbols and bass','https://openmusictheory.github.io/Graphics/Handouts/LSandFBsymbols.pdf#page=1']],
    heading:'Listen below the chord symbol',
    evidence:'The first attack is Cmaj7 in root position. First, second and third inversion put the third, fifth or seventh in the bass while retaining the other members. The final option adds D under an intact Cmaj7. A slash names the actual bass. It can name a pitch outside the chord.',
    experiment:'Pin the chord with E below it. Change only the bass choice. Follow each red note and check whether it belongs to C, E, G and B. Lower the bass another octave to hear its line more clearly.',
    rows:[
      ['first-inversion','First inversion','Placing the third at the bottom keeps the chord identity while changing the bass movement.','The new low note can weaken a desired root accent.','After C, the bass rises to E.','Move the third to the bass of the second chord. Preserve pitch classes and check the new bass line independently.'],
      ['second-inversion','Second inversion','Putting the fifth at the bottom places the root a fourth above it in this spacing.','A classical six-four often depends on preparation and resolution. A bare inversion supplies neither.','Compare the bass G with the C above.','Set the fifth below the other chord tones. Preserve the notes. Verify the bass and check its role in the surrounding progression.'],
      ['third-inversion','Third inversion','A four-note seventh chord has one more available bass note than a triad. The seventh can sound below the root.','In tonal part writing the bass seventh usually needs a downward step next. This isolated comparison stops earlier.','The bass B sits immediately below C.','Revoice the seventh chord over its own seventh. Keep all four chord tones. Check the bass resolution at the following chord.'],
      ['slash-bass','Nonchord slash bass','A separate bass can add a new pitch beneath an intact chord, changing the harmony without redistributing the upper notes.','A slash alone does not tell you if the bass belongs to the chord. Compare its pitch class with every member.','Cmaj7 over D adds a fifth distinct pitch.','Set the entire chord over an external bass. Preserve all upper pitch classes. Verify the new bass is outside the original chord.','slash chord alternative bass']
    ],
    checks:'List the chord members and lowest sounding pitch. Verify the requested bass and confirm whether it belongs to the original chord.',
    draw:grid,arrange([m,level,down,gate,bpm]){
      const bass=[52,55,59,50][m],upper=[60,64,67,71].filter(n=>n!==bass+12);
      const q=score(bpm,8,['Upper','Bass'],'Cmaj7   →   Cmaj7/'+['E','G','B','D'][m],
        'Red bass   '+name(48-down*12)+'   →   '+name(bass-down*12)+'     ·     Upper notes   '+upper.map(n=>name(n)).join('  '),4);
      q.marks=['Root position','Cmaj7/'+['E','G','B','D'][m]];
      for(const [j,notes] of [[0,[48,64,67,71]],[1,[bass,...upper]]]){
        notes.forEach((n,i)=>q.add(i?0:1,4*j,i?n:n-12*down,i ? .04*gate : 3.88,i?'reed':'bass',i ? .52 : level/100));
      }
      return q;
    }
  });
  study({
    group:'Jazz chord spacing',question:'How do I keep a jazz progression clear with fewer notes?',
    selector:'Voicing',choices:['Guide tones','Close upper voices','Spread voices'],
    controls:['Bass level/10 100 5/%','Upper octave/0 1/ oct',gate,tempo],defaults:[70,0,90,90],
    links:[theory('Jazz chord voicings','JazzChordVoicings'),jazz,
      ['Berklee Online · Voice leading for guitar','https://online.berklee.edu/takenote/voice-leading-for-guitar/']],
    heading:'Trace just the thirds and sevenths of ii–V–I',
    evidence:'Over Dm7, G7 and Cmaj7 the guide tones form two lines, F–F–E and C–B–B. A bass player can supply roots separately. In the fuller versions a ninth and other chord colors fill out the upper parts. The close and spread versions keep the same pitch classes but redistribute them by octaves.',
    experiment:'Set the upper octave to zero. Follow the F and C through the guide-tone version. Compare the close and spread versions at matched bass level. Listen for the same two lines inside each chord.',
    rows:[
      ['guide-tones','Jazz guide tones','The third and seventh outline a chord’s quality and can connect by small steps while the roots leap.','Without a clear bass the two-note shapes can suggest several different harmonies.','Follow F–F–E and C–B–B in the green parts.','Reduce the upper keyboard part to thirds and sevenths. Preserve the bass and pulse. Verify each guide tone stays or moves by a semitone in this ii–V–I.','shell voicing'],
      ['rootless-voicing','Close rootless voicing','Leaving roots to the bass makes room in one hand for guide tones and color notes.','Without the bass, the same upper notes may sound like another chord.','The upper group spans less than an octave. The root appears only in red.','Arrange compact rootless upper voices over the existing bass. Include thirds and sevenths. Check hand span and listen with the bassist.'],
      ['spread-jazz','Spread jazz voicing','Moving the upper color notes farther from the low guide tones opens the chord while the bass stays put.','A large span may require two hands or several instruments. The upper notes can compete with the melody.','Compare against Close upper voices. The red notes and pitch classes stay unchanged.','Spread the same jazz voicing across registers. Retain all chord tones and root motion. Check the range of each assigned part.']
    ],
    checks:'Compare upper voices separately from the bass. Locate every third and seventh, then check whether changes of register affect the intended density.',
    draw:grid,arrange([m,bass,octave,duration,bpm]){
      const sets=[
        [[53,60],[53,59],[52,59]],
        [[53,57,60,64],[53,57,59,64],[52,55,59,62]],
        [[53,60,64,69],[53,59,64,69],[52,59,62,67]]
      ][m];
      const labels=m?['Dm9','G9(13)','Cmaj9']:['Dm7','G7','Cmaj7'];
      return blocks({bpm,caption:labels.join('   →   '),detail:'Thirds and sevenths   ·   F  F  E    /    C  B  B',gate:duration/100,bass:bass/100,
        events:sets.map((ns,i)=>[labels[i],[[38,43,36][i],...ns.map(n=>n+12*octave)],i===2?4:2])});
    }
  });
})();
