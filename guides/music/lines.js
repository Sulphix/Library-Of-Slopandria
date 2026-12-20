// Two-voice exercises use a common semitone scale when the vertical
// interval matters. The fugal sketches instead separate the two entries.
(() => {
  'use strict';
  const g=window.guide;
  const {study,score,grid,tempo,sound,family,name,theory,omt,degree}=g.music;
  const lower='Lower part level/20 95 5/%';
  study({
    group:'Motion between voices',question:'How can two lines move together without sounding like a copy?',
    selector:'Motion',choices:['Parallel','Similar','Contrary','Oblique'],
    controls:['Widen by octave/0 1/ oct/Move only the high voice up one octave.',lower,tempo],defaults:[0,70,100],
    links:[theory('Types of motion','TypesOfMotion'),omt('Strict voice leading','speciesIntro')],
    heading:'Follow each voice separately across a pair of notes',
    evidence:'Similar motion means both parts go the same way. Parallel motion is a special case. This study uses exact parallel intervals in semitones, then shows similar motion with changing gaps. Contrary motion separates the directions. Oblique motion holds one pitch. These are descriptions of motion, independent of style rules about particular intervals.',
    experiment:'Set Widen by octave to zero. Follow the three upward moves of the green line. Compare the direction of each red move and the semitone distances. Then raise only the upper part.',
    rows:[
      ['parallel-motion','Parallel motion','Moving two parts the same distance in the same direction keeps their separation constant.','Matching every change can reduce the sense of two independent voices. Some styles restrict parallel perfect intervals.','Read the four equal gaps between the parts.','Move both parts by the same signed interval at each attack. Preserve their spacing and verify the pitch gap stays constant.'],
      ['similar-motion','Similar motion','Two parts can rise together while one takes larger steps, so the gap changes as they climb.','A common direction can still expose a leap into an octave or fifth. Check arrivals separately.','Both colors rise, but compare the distance at each attack.','Give the two parts the same direction with different step sizes. Keep their rhythm and check the changing distance.','direct motion'],
      ['contrary-motion','Contrary motion','A rising part and a falling one pull the lines apart, making their contours easier to distinguish.','Sustained divergence can eventually push one line out of its useful register.','Compare the narrow opening gap to the wide ending.','Write one rising and one falling part. Preserve the shared attack grid. Check the signed steps oppose each other and both ranges remain playable.'],
      ['oblique-motion','Oblique motion','One continuous pitch makes the changing distance to the moving line easy to hear.','The sustained note can rub against pitches approached along the way. Check each landing.','Follow the unbroken red note under all four high attacks.','Sustain one voice while the other moves. Keep both registers fixed. Confirm the held line has no new attacks and inspect each resulting interval.']
    ],
    checks:'Compare pitch changes separately in each part. Verify direction, held notes and the intended change or constancy of the interval between them.',
    draw:grid,arrange([m,shift,level,bpm]){
      const lead=[60,62,64,65].map(n=>n+12*shift);
      const low=[[53,55,57,58],[53,57,60,64],[53,52,50,48],[53,53,53,53]][m];
      const q=score(bpm,8,['High','Low'],['Constant gap','Both rise','Rise and fall','One voice holds'][m],
        'Semitones between parts    '+lead.map((n,i)=>n-low[i]).join('   →   '));
      lead.forEach((n,j)=>{
        q.add(0,2*j,n,1.9,'reed',.83);
        if(m!==3||!j)q.add(1,2*j,low[j],m===3?7.9:1.9,'bow',level/100);
      });
      return q;
    }
  });
  study({
    group:'Species counterpoint',question:'How can I write a moving line against a much slower one?',start:'second-species',
    selector:'Exercise',choices:['One to one','Two to one','Four to one','Ties across bars','Mixed figures'],
    controls:['Upper tone/Reed,Bowed string,Mallet',lower,tempo],defaults:[0,60,140],
    links:[theory('Species counterpoint','SpeciesCounterpoint'),omt('First species','firstSpecies'),
      omt('Second species','secondSpecies'),theory('Third species','ThirdSpecies'),omt('Fourth species','fourthSpecies'),
      theory('Fifth species','FifthSpecies')],
    heading:'Keep the lower melody fixed and change the upper line',
    evidence:'Species counterpoint isolates the relationship between a moving line and a fixed melody called the cantus firmus. Here three whole notes, C–D–C, support a short closing gesture. The ratios describe the writing before the final whole note. Listen for a prepared seventh resolving to a sixth in the tied versions. These are cadence studies. A full exercise also needs a longer contour and checks for parallel perfect intervals.',
    experiment:'Listen to the C–D–C bass first. Count upper attacks over the first two bars. Switch to Ties across bars and locate the first C held into bar two, then its B resolution.',
    rows:[
      ['first-species','First species','One note against one makes every vertical interval exposed. Here the voices approach their final octave in opposite directions.','A consonant stack at each attack does not guarantee a good independent melody.','Listen to C–B–C above C–D–C.','Set one note against each note of the fixed line. Retain the bass. Verify the consonances and approach to the final octave by contrary motion.'],
      ['second-species','Second species','Two notes over each long note allow a weaker intervening position while the downbeats keep the structure clear.','A dissonance on the weaker position still needs a controlled approach and departure. This example uses consonances.','The second bar has A and B above D before the closing C.','Write two notes against each fixed whole note up to the cadence. Preserve the bass and check all downbeats and any passing dissonance.'],
      ['third-species','Third species','Four shorter notes let a line pass through dissonant intervals on its way between stable ones.','The extra activity can hide the shape of the line. Random offbeat dissonances do not become passing tones automatically.','B passes from C to A in bar one. G passes from F to A in bar two.','Write four quarter notes against each whole note before the cadence. Keep the fixed part. Mark consonant downbeats and verify the passing motions step by step.'],
      ['fourth-species','Fourth species','A tied note prepared over one bass becomes dissonant after the bass changes. Its step down creates a delayed arrival.','Reattacking the upper note at the bar line removes the preparation heard in this exercise.','Above D, held C forms a seventh and B resolves it to a sixth.','Prepare a consonance and tie it across a bass change. Keep the lower line steady and verify the upper 7–6 suspension resolves down by step.'],
      ['fifth-species','Florid counterpoint','Mixing shorter figures with a held suspension changes the density within one melodic line.','An arbitrary mixture of durations can obscure which dissonance is passing and which is tied.','Follow the short E–D figure into the longer C that spans the bar line.','Mix a quick passing figure and a prepared suspension. Preserve the fixed lower melody and check the treatment of every dissonance.','fifth species mixed']
    ],
    checks:'Count attacks against each fixed note. Check the strong intervals, treatment of dissonances, ties, melodic ranges and closing contrary motion separately.',
    draw:grid,arrange([m,voice,level,bpm]){
      const parts=[
        [[0,60,8],[8,59,8]],
        [[0,60,4],[4,64,4],[8,57,4],[12,59,4]],
        [60,59,57,55,53,55,57,59].map((n,j)=>[j*2,n,2]),
        [[4,60,8],[12,59,4]],
        [[0,60,2],[2,64,1],[3,62,1],[4,60,8],[12,59,4]]
      ];
      const q=score(bpm,24,['Upper','Fixed'],['One against one','Two against one','Four against one','Tie and resolve','Mixed note lengths'][m],
        'Fixed line   C3 → D3 → C3    ·    closing octave by contrary motion',8);
      q.marks=['Bar 1','Bar 2','Cadence'];q.legend='Each bar holds four beats';
      [48,50,48].forEach((n,j)=>q.add(1,j*8,n,7.96,'bow',level/100));
      for(const [x,n,w] of [...parts[m],[16,60,8]])q.add(0,x,n,w-.04,family[voice],.82);
      return q;
    }
  });
  study({
    group:'Decorating one pitch',question:'Should a fast ornament circle the note or alternate above it?',
    selector:'Ornament',choices:['Upper mordent','Lower mordent','Turn','Trill'],
    controls:['Main note/C4,D4,E4,F4,G4','Quick figure/0.5 2 0.25/ beats/Take this much time from the sustained note.',sound,tempo],
    defaults:[2,1.5,0,95],
    links:[['Indiana University Press · Class Piano, ornaments','https://publish.iupress.indiana.edu/read/class-piano/section/d320c5e8-6439-402e-928e-55c672cd3387'],
      ['Music Encoding Initiative · Common music notation ornaments','https://music-encoding.org/guidelines/v3/content/cmnornaments.html']],
    heading:'Listen to the main note before adding the figure',
    evidence:'These are explicit realizations in C major. The original held note comes first, then the ornament fits inside the same span. A mordent takes one quick excursion, a turn uses both neighbors and a trill alternates. Ornament names, starting pitches and timing differ by period and editor. The labels here specify the actual direction.',
    experiment:'Set the principal note to E. Compare the upward half step to F with the downward whole step to D. Shorten Quick figure and verify that the final beat still arrives at the same time.',
    rows:[
      ['upper-mordent','Upper mordent','One quick step up and back puts a small accent at the start of a longer note.','The term mordent has changed meaning over time. Give the direction and pitches when asking for one.','The main pitch sounds first. Its upper neighbor appears once.','Start the held note with a quick move to its upper scale neighbor and back. Keep the original duration and verify the neighbor direction.'],
      ['lower-mordent','Lower mordent','Dropping briefly below the main pitch gives a downward flick before the sustained return.','The lower neighbor may be altered in a particular edition. Confirm the intended accidental.','Listen for the lower note before the long return.','Decorate the note with its lower neighbor and return at once. Preserve the full beat span and verify the lower pitch in context.'],
      ['ornament-turn','Turn','Beginning above the main note, crossing it and returning from below creates a compact curve.','A delayed turn sits later in the note. This example begins on the beat.','Read the four attacks as upper, main, lower, main.','Use an on-beat turn around the target pitch. Preserve the total duration. Verify the order of the four notes.','gruppetto'],
      ['trill','Trill','Rapid alternation between the principal and neighboring pitch keeps activity going inside one sustained harmonic slot.','The starting note and ending flourish vary with style. A fixed count can sound mechanical.','Count repeated visits to the upper neighbor before the final hold.','Alternate the main pitch and its upper neighbor. Keep the harmonic slot fixed. Specify the start and end pitches and check every subdivision fits.']
    ],
    checks:'Inspect the ordered pitch list and duration sum. Verify the ornaments fit inside the original note and follow the intended performance convention.',
    draw:grid,arrange([m,root,span,voice,bpm]){
      const seq=[[0,1,0],[0,-1,0],[1,0,-1,0],[0,1,0,1,0,1,0,1,0]][m],n=60+degree(root);
      const q=score(bpm,12,['Main','Neighbor'],['Above and back','Below and back','Around both sides','Four alternations'][m],
        'Main pitch   '+name(n)+'    ·    '+seq.map(d=>name(60+degree(root+d))).join('   '),6);
      q.marks=['Plain · three beats','Ornamented · three beats'];
      q.low=n-3;q.high=n+3;
      q.add(0,0,n,5.9,family[voice]);
      const unit=span*2/(seq.length-1);
      seq.forEach((d,i)=>q.add(d?1:0,6+i*unit,60+degree(root+d),i===seq.length-1?5.9-2*span:.94*unit,family[voice]));
      return q;
    }
  });
  const embellishment=theory('Non-chord tones','NonChordTonesIntroduction');
  study({
    group:'Connecting chord tones',question:'What is the little leap that leaves a note outside the chord?',
    selector:'Decoration',choices:['Escape tone','Double neighbor','Passing ascent'],
    controls:['Figure length/1 3 0.5/ beats',sound,'Chord level/15 75 5/%',tempo],
    defaults:[2,0,45,95],links:[embellishment,theory('Escape tones','EscapeTone'),theory('Double neighbors','DoubleNeighbor')],
    heading:'Find the stable pitches on either side of the extra notes',
    evidence:'Each short line starts on E over a C major triad. An escape reaches F by step and leaves for C by a leap the other way. Double neighbors surround E with F and D. The last line adds chromatic F♯ to a stepwise ascent toward G. Its two passing notes let the line continue in one direction.',
    experiment:'Keep the chord still. Stop at F in each version and predict which pitch follows. Lengthen the figure so the next note is easier to distinguish.',
    rows:[
      ['escape-tone','Escape tone','Stepping away from a chord tone and leaving by a leap in the opposite direction gives a small change of course.','Leaping into the dissonance and stepping out would be a different figure.','Trace E up to F and then down to C.','Place an escape tone over a stable chord. Preserve the bass. Verify the approach is a step and the departure an opposite leap.','echappée'],
      ['double-neighbor','Double neighbor','Two pitches on opposite sides of E delay the return to E without changing the harmony.','Without the return the two notes can sound like an unrelated melodic leap.','Follow E to F, down to D and back to E.','Surround the target note with its upper and lower neighbors. Preserve the chord and check that both excursions lead back to the original note.','changing tones'],
      ['chromatic-passing','Chromatic passing notes','An added semitone fills the space between F and G while the melody continues to rise.','Accenting the chromatic pitch too heavily can imply a new harmony.','F♯ occupies the gap between F and the target G.','Fill a rising line with a chromatic passing pitch. Keep the accompaniment fixed. Verify the line approaches and leaves the added pitch in the same direction.']
    ],
    checks:'Identify the two chord tones that bound the figure. Check each intermediate interval, direction and relationship to the held harmony.',
    draw:grid,arrange([m,beats,voice,back,bpm]){
      const seq=[[64,65,60],[64,65,62,64],[64,65,66,67]][m];
      const q=score(bpm,8,['Line','Chord'],['Step then leap','Two neighbors','Successive passing notes'][m],
        'Over C major    '+seq.map(n=>name(n)).join('  →  '),2);
      [48,52,55].forEach(n=>q.add(1,0,n,7.95,'bow',back/100));
      const d=2*beats/(seq.length-1);
      seq.forEach((n,i)=>q.add(0,i*d,n,i===seq.length-1?7.9-2*beats:d*.94,family[voice]));
      return q;
    }
  });
  study({
    group:'Held dissonances',question:'Can a note held through a chord change resolve upward?',start:'retardation',
    selector:'Resolution',choices:['Ninth to octave','Seventh to sixth','Retardation','Bass suspension'],
    controls:['Delay/0.25 1.5 0.25/ beats',sound,lower,tempo],defaults:[.75,0,65,90],
    links:[embellishment,theory('Suspension types','Suspension'),theory('Retardation','Retardation')],
    heading:'A held note can settle above or below its starting pitch',
    evidence:'The numbers describe intervals before and after the late move. For the upper line, they are measured over C. In the bass example, the low A holds under B, then moves down to G. The interval grows from a second to a third because the moving voice is below. A retardation resolves upward.',
    experiment:'Set Delay to one beat. Listen for the simultaneous pitch change at beat three and the delayed one at beat four. Compare both seventh examples and then transfer attention to the bass.',
    rows:[
      ['ninth-suspension','9–8 suspension','A D prepared over G hangs a ninth above the new C before descending to its octave.','The effect needs a clear lower C. Doubling the resolution too prominently can obscure the delay.','The green D continues through beat three and falls to C.','Tie a prepared upper D across the bass change to C. Preserve the bass attack. Verify the ninth resolves down to the octave.'],
      ['seventh-suspension','7–6 suspension','Held B over C creates a seventh. A step down to A fills out the new A minor chord over C.','The resolution lands on a sixth. Check that the surrounding notes actually support the intended chord.','Trace B down to A while C and E remain in place.','Write a 7–6 suspension in the upper line. Keep the bass C through the resolution. Check that B is prepared and steps down to A.'],
      ['retardation','Retardation','A B held across the change to C rises a semitone to the octave. This upward resolution delays arrival on the tonic.','A fresh attack on the dissonance would lose the carryover from the earlier chord.','Compare the 7–6 ending. The green B now steps upward.','Hold a prepared leading tone over the tonic bass and resolve upward. Preserve the beat of the bass change. Verify the seventh opens to an octave.'],
      ['bass-suspension','2–3 bass suspension','A delayed step down in the bass widens its distance to a fixed upper note. The second becomes a third.','Reading only the interval numbers can make the bass seem to move upward. Follow the actual low pitches.','The red A stays under B and then falls to G.','Prepare the low A and hold it while B enters above. Resolve A down to G. Check the upper voice stays put as the second becomes a third.']
    ],
    checks:'Locate the prepared note before the harmonic boundary. Verify it sustains through the change, then measure its direction and final interval.',
    draw:grid,arrange([m,delay,voice,level,bpm]){
      const q=score(bpm,8,['Upper','Lower'],['9–8','7–6','7–8','2–3 in the bass'][m],
        'Other voices move on beat three   ·   delayed step after '+delay+(delay===1?' beat':' beats'));
      const handoff=4+2*delay;
      const tones=(lane,at,ns,duration,type,weight)=>ns.forEach(n=>q.add(lane,at,n,duration,type,weight));
      if(m===3){
        tones(0,0,[60,64],3.98,family[voice],.58);
        tones(0,4,[59,62],3.98,family[voice],.58);
        q.add(1,0,57,handoff,'bass',level/100);
        q.add(1,handoff,55,7.99-handoff,'bass',level/100);
      }else{
        tones(1,0,[55,m?62:59],3.98,'bow',level/100);
        tones(1,4,[60,64],3.98,'bow',level/100);
        q.add(0,0,m?71:74,handoff,family[voice],.88);
        q.add(0,handoff,m===1?69:72,7.99-handoff,family[voice],.88);
      }
      return q;
    }
  });
  study({
    group:'Sustained anchors',question:'How can one pitch connect several chords that do not all contain it?',
    selector:'Pedal',choices:['Low tonic','High tonic','Double pedal'],
    controls:['Pedal level/10 90 5/%','Chord length/1 3 0.5/ beats',tempo],defaults:[60,1.5,95],
    links:[theory('Pedal point','PedalPoint'),embellishment],
    heading:'A continuous note can belong to one chord and rub against the next',
    evidence:'One or two pitches last across C, D minor, G and C. Low C is a tonic pedal. High C is a pedal above the moving harmony. C and G together form a double pedal. The symbols identify the changing triads independently of the held pitches. The result is a continuous tone in the audio, without fresh attacks at chord boundaries.',
    experiment:'Hold each chord for two beats. Pin the low tonic, then move it above the chords. Compare the second chord in all three versions. Listen for the shared C joining the harmony again at the end.',
    rows:[
      ['tonic-pedal','Tonic pedal','A sustained root in the bass keeps the home pitch audible while upper chords move away and return.','A strong low pedal can obscure the roots of the changing chords.','The long red C stays in place under all four harmonies.','Sustain the tonic below the moving chords. Keep the progression intact. Check the pitch is uninterrupted and resolves into the final chord.','drone pedal point'],
      ['inverted-pedal','Inverted pedal','Placing a continuous note above the chords creates a high reference while the bass can still outline roots.','A loud high pedal can take the role of the melody.','Find the continuous C above D minor and G.','Keep the same tonic pitch class sounding above the progression. Preserve the moving bass. Verify the high pedal stays distinct without masking the tune.'],
      ['double-pedal','Double pedal','Holding the root and fifth together gives the changing harmonies a fixed interval to play against.','Two held tones increase the chance of a clash in the middle chords. Balance each against the moving parts.','The two red pitches keep their spacing through every chord change.','Add a continuous open fifth below the progression. Preserve the changing chords. Verify both pedals return to chord tones at the end.']
    ],
    checks:'Separate held events from moving harmony. Confirm the anchors have no retriggers and listen to all dissonances and returns.',
    draw:grid,arrange([m,level,beats,bpm]){
      const q=score(bpm,8*beats,['Chords','Pedal'],['C below','C above','C and G below'][m],
        'Sustained tones across four changing triads',2*beats);
      q.marks=['C','Dm','G','C'];q.legend='Red = sustained pitches';
      const anchors=[[48],[84],[48,55]][m];
      for(const n of anchors)q.add(1,0,n,q.length-.06,'bow',level/100);
      for(const [i,ns] of [[60,64,67],[62,65,69],[67,71,74],[60,64,67]].entries())
        for(const n of ns)q.add(0,2*i*beats,n,1.93*beats,'reed',.43);
      return q;
    }
  });
  study({
    group:'Changing a small idea',question:'How can the same idea turn into a quicker reply?',
    selector:'Development',choices:['Diminution','Fragmentation','Tonal inversion','Interval expansion'],
    controls:['Starting degree/C,D,E,F,G','Answer level/25 100 5/%',tempo],
    defaults:[0,80,105],links:[theory('Melodic alteration','MelodicAlteration'),theory('Fragments','FragmentSection')],
    heading:'Check what survives the change',
    evidence:'The first idea has four attacks. Diminution halves both note values and intervening spaces. Fragmentation takes just the opening pair. Tonal inversion reverses scale-degree motion in C major, so whole steps can become half steps. The expanded version enlarges a central leap while retaining the rhythm. Compare the reply at the same tempo.',
    experiment:'Tap the first four starts. Compare the shortened and fragmented replies. Change the starting degree and listen for whole and half steps exchanging places in tonal inversion.',
    rows:[
      ['diminution','Rhythmic diminution','Halving all durations fits the same four-note shape twice into its original time.','The denser reply can move accents onto weak parts of the beat.','Count eight attacks in the reply and compare their order with the first four.','Halve every note and rest in the idea. Keep the pitch order and pulse. Verify two copies fill the original time.'],
      ['motif-fragment','Motivic fragmentation','Repeating only the opening pair keeps a recognizable detail while discarding the rest of the idea.','A generic two-note fragment may lose its connection to the longer theme.','Follow the opening leap into both halves of the answer.','Extract the first two attacks. Preserve their timing and repeat the fragment across the reply. Check whether it still recalls the full theme.'],
      ['tonal-inversion','Tonal inversion','Mirroring scale steps reverses the contour while staying in C major. Half steps move with the scale.','The semitone sizes can differ from an exact mirror. Check whether tonal or exact inversion suits the phrase.','From C the first rise to E becomes a fall to A below.','Invert each scale-degree move about the first note. Stay in the same diatonic collection. Verify the directions flip and check which semitone distances changed.'],
      ['interval-expansion','Interval expansion','Enlarging one internal leap puts a higher peak into the reply without changing the onset pattern.','The new leap can break the phrase’s singable range or clash with the chord.','The green and red lines share the first two pitches. Compare the third.','Raise the peak of the reply by two scale steps. Keep the other pitches and all onsets. Check the new leap and landing.']
    ],
    checks:'Compare pitch order, scale degrees, onset times and durations between original and reply. Confirm only the intended properties changed.',
    arrange([m,root,level,bpm]){
      const q=score(bpm,16,['Idea','Reply'],['Half durations','Opening pair','Steps mirrored','Larger central leap'][m],
        'Compare attack order and the leap into note three',4);
      q.marks=['Idea','','Reply',''];
      const idea=[[0,3],[2,1],[4,2],[3,2]];
      const reply=[
        [...idea,...idea].map(([n,w])=>[n,w/2]),
        [...idea.slice(0,2),...idea.slice(0,2)],
        idea.map(([n,w])=>[-n,w]),
        idea.map(([n,w],i)=>[n+(i===2?2:0),w])
      ][m];
      const play=(lane,notes,x,volume)=>{
        for(const [d,w] of notes){q.add(lane,x,60+degree(root+d),w*.92,'reed',volume);x+=w}
      };
      play(0,idea,0,.9);play(1,reply,8,level/100);return q;
    }
  });
  study({
    group:'Fugal entries',question:'Should the second voice copy every interval or adjust to the key?',
    selector:'Entry',choices:['Real answer','Tonal answer','Overlapping entry','Countersubject'],
    controls:['Answer tone/Reed,Bowed string,Mallet','Answer level/20 95 5/%',tempo],defaults:[1,75,105],
    links:[theory('Fugue analysis','FugueAnalysis'),['Youngstown State University · A practical guide to fugue','https://jroot.people.ysu.edu/Mus3-Instructor%20package/Mus3-PracFinal/Fugue-guideCOMPLETE.pdf#page=1'],
      ['Pearson · Fugal entries and stretto','https://www.pearsonschoolsandfecolleges.co.uk/asset-library/pdf/Secondary/music/edexcel-gcse-music/section-3-area-of-study-1-bach-sample.pdf#page=7']],
    heading:'Track the first leap of the subject into the answer',
    evidence:'A fugue introduces a subject and answers it in another voice. A real answer transposes its intervals exactly. A tonal answer can adjust a prominent tonic–dominant leap. A stretto entry starts before the earlier statement finishes. A countersubject is a recurring partner. These brief entry exercises omit the longer development and tonal plan of a complete fugue.',
    experiment:'Compare the first two notes of each reply at a slow tempo. In the overlapping example, count how long two statements coexist. In Countersubject, follow the accompanying notes across two statements.',
    rows:[
      ['real-answer','Real answer','A subject transposed exactly to the dominant preserves its interval sizes. Here the answer starts a fifth higher.','The copy can point away from the original tonic more strongly than intended.','C–G becomes G–D. Compare the two seven-semitone leaps.','Answer the subject a fifth higher. Keep every interval and duration. Verify each pitch differs from its original by seven semitones.'],
      ['tonal-answer','Tonal answer','Changing the answer’s opening fifth to a fourth brings the dominant back to the tonic. The rhythm keeps the imitation audible.','The change depends on the subject and key. Altering every fifth mechanically can distort the line.','G–C answers the opening C–G. Compare the second attack against Real answer.','Adjust the opening leap in the dominant answer to lead back to the tonic. Preserve the subject rhythm. Verify the altered notes and surrounding harmony.'],
      ['stretto','Stretto','Starting a new statement before the previous one finishes makes the two recognizable entries overlap.','The overlap creates new vertical intervals. Inspect clashes and the audibility of both beginnings.','The second line enters at beat three, halfway through the subject.','Bring the second subject entry in two beats early. Preserve the subject. Verify the overlap duration and check the new vertical intervals.'],
      ['countersubject','Countersubject','A recurring companion gives listeners another line to recognize when the subject comes back.','An unrelated accompaniment heard only once cannot establish the same recurring role.','Listen for the lower companion under the answer, then under the returning subject.','Write a companion line that returns with subsequent subject entries. Keep the subject recognizable and verify the companion transposes coherently in the next entry.']
    ],
    checks:'Map the subject and following entries by pitch and onset. Verify any altered interval, overlap or recurring companion against the intended design.',
    arrange([m,voice,level,bpm]){
      const at=m===2?4:8,end=m===3?24:at+8;
      const q=score(bpm,end,m===3?['Subject','Answer','Partner']:['Subject','Answer'],
        ['Exact fifth','Adjusted leap','Two beats overlap','Companion returns'][m],
        'First leap    C4 → G4    /    answer    G4 → '+(m===1?'C5':'D5'),4);
      const lead=[60,67,64,65,62,60],durations=[2,2,1,1,1,1];
      function play(lane,start,notes,type,volume){
        notes.forEach((n,j)=>{q.add(lane,start,n,durations[j]*.93,type,volume);start+=durations[j]});
      }
      play(0,0,lead,'reed',.87);
      play(1,at,lead.map((n,j)=>n+7-(m===1&&j===1?2:0)),family[voice],level/100);
      if(m===3){
        play(0,16,lead,'reed',.87);
        const partner=[59,57,55,57,54,55];
        play(2,8,partner,'bass',.6);
        play(2,16,partner.map(n=>n-7),'bass',.6);
      }
      return q;
    }
  });
})();
