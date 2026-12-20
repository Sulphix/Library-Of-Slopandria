// Functional comparisons in C. The column widths are actual durations.
(() => {
  'use strict';
  const {study,grid,blocks,tempo,theory,omt}=window.guide.music;
  const change='Featured chord/1 3 0.5/ beats/Hold the chord under study longer while keeping the pulse fixed.';
  const bass='Bass level/15 100 5/%';
  const colors={
    'C':[48,55,64,72],'Cm':[48,55,63,72],'C7':[48,55,64,70],'Cmaj7':[48,55,64,71],
    'C/E':[52,55,60,67],'C/G':[43,55,60,64],'Cm/G':[43,55,60,63],
    'D':[50,57,62,66],'D7':[50,57,60,66],'Dm':[50,57,62,65],'Dm7':[50,57,60,65],
    'D♭7':[49,53,56,59],'D♭/F':[41,56,61,65],'Dm/F':[41,57,62,65],
    'E7':[40,56,59,62],'Em':[40,55,59,64],'E♭':[39,55,58,63],
    'F':[41,57,60,65],'Fm':[41,56,60,65],'F/C':[48,57,60,65],
    'F♯°':[42,57,60,66],'F♯°7':[42,57,60,63],
    'G':[43,55,59,62],'G7':[43,53,59,62],'G/B':[47,55,59,62],'G/D':[50,55,59,62],
    'A♭':[44,56,60,63],'A7':[45,55,61,64],'Am':[45,57,60,64],
    'B♭':[46,53,62,65],'B°':[47,53,59,62]
  };
  function chord(label,len=2){
    if(!colors[label])throw Error('Missing chord '+label);
    return [label,colors[label],len];
  }
  function progression({rows,labels,checks,controls=[change,bass,tempo],defaults=[1.5,65,90],make,extra,...chapter}){
    study({...chapter,rows,checks,controls,defaults,draw:grid,arrange(v){
      const [m,setting,level,bpm]=v;
      const {seq,detail,flat=false,spelling,gate=.94}=make(m,setting);
      const q=blocks({bpm,caption:labels[m],detail,bass:level/100,gate,flat,
        events:seq.map(c=>typeof c==='string'?chord(c):c.length<3?chord(...c):c)});
      if(spelling)for(const e of q.notes)if(spelling[e.n])e.spelling=spelling[e.n]+(Math.floor(e.n/12)-1);
      extra?.(q,v);
      return q;
    }});
  }
  const cadences=theory('Cadences','cadences');
  const classical=omt('Classical cadence types','cadenceTypes');
  progression({
    group:'Cadential strength',selector:'Arrival',choices:['Perfect authentic','Imperfect authentic','Plagal'],
    question:'Why do two phrases ending on the same chord feel differently settled?',
    controls:['Final chord/1 4 0.5/ beats',bass,tempo],defaults:[2,70,85],
    links:[cadences,classical,theory('Perfect authentic cadence','PerfectAuthenticCadence')],
    heading:'The top voice and the route home both matter',
    evidence:'In these major-key examples, a perfect authentic cadence has root-position V and I with the tonic on top at the end. Ending on a different chord tone weakens that test. IV to I gives the textbook plagal ending, although its role in a complete piece varies by style. Listen at the phrase boundary before the loop starts over.',
    experiment:'Set the last chord to three beats. Compare the first two arrivals, listening only to the highest note. Then keep the final C on top and compare the chords immediately before it.',
    rows:[
      ['perfect-authentic','Perfect authentic cadence','Both the bass and melody land on the tonic after a root-position dominant. Those lines reinforce the phrase boundary.','Playing V–I in the middle of a running idea may sound like a connection rather than an ending.','Follow high D to C while low G moves to C.','End the phrase with root-position V–I. Keep the tempo and place tonic in both outer voices at the arrival. Check that the melody comes to rest.','PAC'],
      ['imperfect-authentic','Imperfect authentic cadence','The same dominant and tonic bass can close under a melody that lands on the third. The ending leaves a different upper contour.','The strength of a cadence also depends on rhythm, placement and style.','The last upper note rises to E. Compare the bass with Perfect authentic.','Keep the root-position V–I cadence. Land the soprano on the third, then compare the ending against the same phrase with tonic on top.','IAC'],
      ['plagal','Plagal cadence','IV can return to I while retaining a common pitch. The final bass moves down a fourth in this voicing.','In some styles IV–I follows a stronger cadence as an added ending. Look at the larger phrase.','Listen for the F bass before the final C.','Close with IV–I. Keep the same final tonic voicing. Verify the fourth-degree bass and compare the approach with V–I.']
    ],
    checks:'At the phrase boundary, identify the two bass notes and highest pitch. Verify the root positions and final scale degree against the desired cadence.',
    labels:['V to I · tonic above','V to I · third above','IV to I'],
    make(m,hold){
      const last=m===1?[48,55,60,76]:[48,55,64,72];
      return {seq:['C','Dm',m===2?['F',[53,57,65,72],2]:['G',[43,55,59,74],2],['C',last,2*hold]],
        detail:['Highest line   D5 → C5','Highest line   D5 → E5','Highest line   C5 → C5'][m]};
    }
  });
  progression({
    group:'Six-four chords',selector:'Role',choices:['Cadential','Passing','Pedal'],
    question:'When is a second inversion a bridge between chords?',start:'passing-six-four',
    links:[classical,theory('Uses of the six-four','OtherOccurrencesofSixFourChords')],
    heading:'Inspect the bass on both sides of the second inversion',
    evidence:'Six and four refer to the intervals above the bass. In C over G, E and C sit a sixth and fourth above a G, with octave duplication allowed. Cadential motion resolves both down by step. A passing six-four connects two bass notes a third apart. A pedal six-four decorates a stationary bass.',
    experiment:'Give the middle chord two beats. Pin the passing example and compare the pedal version. Follow the three red bars first, then compare the upper voices.',
    rows:[
      ['cadential-six-four','Cadential six-four','Holding the dominant bass under a sixth and fourth delays the fifth and third before the cadence.','Treating the first sonority as full tonic arrival can hide the continued dominant bass.','Above G, follow E to D and C to B.','Place a six-four over the existing dominant bass. Keep that bass through V and verify the upper sixth and fourth each step down.'],
      ['passing-six-four','Passing six-four','A stepwise bass connects two positions of the same chord. The middle bass note supports another chord in second inversion.','A heavily accented middle chord can begin to sound like its own goal.','Read low C–D–E beneath C, G over D and C over E.','Connect root position to first inversion with a passing six-four. Preserve both endpoints. Check the bass moves by step twice.'],
      ['pedal-six-four','Pedal six-four','The bass stays fixed while neighboring notes above it move away and return.','Changing the low note at the same time removes the stationary reference.','The low C repeats while E and G move to F and A, then back.','Decorate a stationary tonic with a neighboring six-four. Hold the bass pitch and verify both moving voices return to their starting notes.']
    ],
    labels:['6–5 and 4–3','Passing bass','Stationary bass'],
    checks:'Isolate the middle sonority. Identify the fourth and sixth above the bass. Trace each part into the next chord.',
    make(m,beats){
      const c=['C',[48,55,60,64],2];
      return {seq:[['Dm',['C/G',2*beats],'G','C'],[c,['G/D',2*beats],'C/E'],[c,['F/C',2*beats],c]][m],
        detail:['G stays   ·   C → B   ·   E → D','Bass   C → D → E','Bass   C → C → C'][m]};
    }
  });
  const tonicization=theory('Tonicization','Tonicization');
  progression({
    group:'Temporary targets',selector:'Approach',choices:['Applied dominant','Applied leading tone','Diminished seventh'],
    question:'How do I make the dominant sound like home for a moment?',
    links:[tonicization,theory('Secondary diminished chords','SecondaryDiminishedChordSection'),theory('Tonicization and modulation','TonicizationVersusModulation')],
    heading:'Aim the chromatic pitch at the next chord',
    evidence:'The key center starts and finishes on C. All three approaches to G add F♯, a leading tone to G. D7 places it in the third of a dominant seventh. F♯ diminished places it at the root of a leading-tone triad. E♭ completes the fully diminished seventh. The final G7 and C quickly restore the first key.',
    experiment:'Use a slower tempo. Compare the second chord in all three loops. Locate the F♯ and then G in the next column. Listen through G7 back to C.',
    rows:[
      ['secondary-dominant','Secondary dominant','D7 supplies a leading tone to G and briefly gives the dominant its own dominant.','A single local resolution does not establish a lasting change of key.','From D7, the green F♯ climbs into G.','Insert V7 of V before the dominant. Preserve the final tonic cadence. Verify the new leading tone reaches the target before the home key returns.','applied dominant V7/V tonicize'],
      ['secondary-leading-tone','Secondary leading-tone triad','A diminished triad built a semitone below G points to the same target without the D root of D7.','A bare diminished chord can be ambiguous if the target never arrives.','The red F♯ moves to G while C can step down to B.','Approach the dominant with its leading-tone triad. Keep the target chord. Verify the bass resolves up a semitone.','vii diminished of V'],
      ['applied-diminished-seventh','Secondary diminished seventh','Adding E♭ to the F♯ diminished triad gives a second half-step approach to a member of G major.','The symmetry of a diminished seventh allows other readings. Spell and resolve it for this destination.','Listen for E♭ moving down to D above the rising F♯ bass.','Prepare G with its fully diminished leading-tone seventh. Preserve the outer cadence. Check F♯ rises to G and E♭ falls to D.']
    ],
    labels:['V7 of V','Leading tone of V','Diminished seventh of V'],
    checks:'Mark the destination chord, locate every accidental in the approach and check its next pitch. Confirm the original tonic is reasserted.',
    make(m,beats){
      return {seq:['C',[['D7','F♯°','F♯°7'][m],2*beats],['G',[43,55,59,62,67],2],'G7','C'],
        spelling:{63:'E♭'},detail:'Temporary target   G major   ·   Home   C major'};
    }
  });
  const mixture=omt('Modal mixture','modalMixture');
  progression({
    group:'Borrowing from a parallel key',selector:'Borrowed chord',choices:['Minor iv','Flat VI','Flat VII','Picardy third'],
    question:'How can one chord bring a minor color into major without changing the home note?',
    links:[mixture,theory('Mode mixture','ModeMixtureSection'),theory('Picardy third','Picardy3rd')],
    heading:'Keep the tonic, change the collection',
    evidence:'Parallel keys share the same tonic. C minor supplies A♭ for F minor and A♭ major, plus B♭ for the major chord on the lowered seventh. The Picardy ending reverses the exchange, closing a minor phrase on major. The same chord can have a different role in a modal loop or a longer modulation.',
    experiment:'Set Bass level to 50%. Compare F major and F minor in the first version. Then listen to C minor at the start of Picardy third and C major at its end.',
    rows:[
      ['minor-subdominant','Borrowed minor iv','Lowering the third of IV creates a descending chromatic line into the fifth of the tonic.','A melody that keeps the original sixth can clash with its lowered version.','Listen for A, A♭ and G over F, F and C.','Borrow minor iv between IV and I. Keep the bass plan. Check the line from degree six through lowered six to five.'],
      ['flat-six','Borrowed flat VI','A major triad on lowered degree six brings two pitches from the parallel minor into major.','A sustained major third of the key can rub against its lowered form in the new chord.','Find both A♭ and E♭ before G7.','Add the flat VI chord before the dominant. Preserve the home key. Check both altered pitches against the melody.','bVI'],
      ['flat-seven','Borrowed flat VII','A major chord built a whole step below the tonic permits an approach without the leading tone.','In a Mixolydian song this chord may belong to the prevailing mode. Context decides whether it sounds borrowed.','The last bass step is B♭ to C.','Lead to tonic from a major chord on lowered seven. Keep the major tonic. Verify the bass approaches by whole step.','bVII'],
      ['picardy-third','Picardy third','Changing only the last tonic’s third to major lets a minor phrase end with a different color.','Repeated major chords earlier can obscure the sense of a last-moment change.','Follow E♭ in the opening chord and E natural in the last.','Keep the phrase in minor until its final tonic. Raise only that chord’s third. Compare it with the original minor ending.']
    ],
    labels:['IV → iv → I','Flat VI before V','Flat VII → I','Minor opening · major ending'],
    checks:'Compare the borrowed pitch classes with those of the parallel key. Ensure the intended home pitch stays clear before and after the change.',
    make(m,beats){
      const picks=[['C','F',['Fm',2*beats],'C'],['C','F',['A♭',2*beats],'G7','C'],['C','F',['B♭',2*beats],'C'],['Cm','Fm','G7',['C',2*beats]]];
      return {seq:picks[m],detail:['A → A♭ → G','A♭ and E♭ enter together','B♭ sits two semitones below C','The final third rises from E♭ to E'][m],flat:true};
    }
  });
  progression({
    group:'Chromatic approaches to V',selector:'Predominant',choices:['Neapolitan sixth','Italian sixth','French sixth','German sixth'],
    question:'Which chromatic notes can squeeze toward the dominant from both sides?',start:'italian-sixth',
    links:[omt('Chromatic subdominants','alteredSubdominants'),theory('Types of augmented sixths','TypesOfAugmentedSixthChords'),
      theory('Neapolitan voice leading','VoiceLeadingNeapolitanChord'),theory('Augmented-sixth voice leading','VoiceLeadingAugmentedSixthChords')],
    heading:'Separate an inversion label from an altered interval',
    evidence:'In C minor, the Neapolitan sixth is D♭ major over F. The other three chords contain the augmented sixth A♭ to F♯. The two pitches move outward to a G octave. These short studies put a cadential six-four between the altered chord and V, which also avoids direct parallel fifths in the German example. The national names are conventional theory labels.',
    experiment:'Hold the second chord for three beats. Find A♭ and F♯. Listen for both arriving on G and compare the extra pitches. In the Neapolitan example, find D♭ moving down to C instead.',
    rows:[
      ['neapolitan-sixth','Neapolitan sixth','A major triad on lowered degree two puts a new half-step above the tonic. Its first inversion keeps degree four in the bass.','The word sixth here describes an inversion. Expecting an augmented sixth leads to the wrong notes.','Trace D♭ to C and the low F to G.','Place a Neapolitan in first inversion before the dominant area. Preserve the minor tonic. Verify lowered two steps down through the cadential six-four.','flat II N6'],
      ['italian-sixth','Italian augmented sixth','A♭ below and F♯ above approach two Gs in opposite directions. C fills the space between them.','Adding another distinct pitch can change the chord type. The doubled C here is a voicing choice.','A♭ drops while F♯ rises. Only three pitch classes sound in the second chord.','Approach the dominant octave with lowered six and raised four around the tonic. Keep the key fixed. Verify the two outward semitone resolutions.','It+6'],
      ['french-sixth','French augmented sixth','Adding degree two to the Italian collection introduces D while the same two pitches aim at G.','The added D can crowd the F♯ in a low register. Compare the inner lines separately.','Find D between C and F♯ before the bass reaches G.','Add the second scale degree to the augmented-sixth preparation. Preserve its two resolving pitches. Verify all four pitch classes.','Fr+6'],
      ['german-sixth','German augmented sixth','Adding the minor third places E♭ over A♭. Both it and C can remain as the G bass arrives under the minor six-four.','Moving directly into a root-position dominant can create parallel fifths. Check the intervening voices.','Follow C and E♭ into the next column while the outside pitches move.','Introduce a German augmented sixth in minor. Keep its C and E♭ through the intervening six-four. Check the resolution for parallel fifths.','Ger+6']
    ],
    labels:['D♭ major over F','A♭ · C · F♯','Add D','Add E♭'],
    checks:'Spell the predominant, trace every altered pitch into the cadence, then check the bass and upper parts separately for unintended parallel motion.',
    make(m,beats){
      const picks=[['N6',[41,49,53,56]],['It+6',[44,48,54,60]],['Fr+6',[44,48,50,54]],['Ger+6',[44,48,51,54]]];
      const c=['Cm',[36,48,51,55],2];
      return {seq:[c,[...picks[m],2*beats],['Cm/G',[43,48,51,55],2],['G',[43,47,50,55],2],c],
        flat:true,spelling:{54:'F♯'},detail:m?'A♭ falls to G   ·   F♯ rises to G':'D♭ → C → B   ·   Bass   F → G'};
    }
  });
  progression({
    group:'Changing key',selector:'Route',choices:['Common chord','Direct','Brief tonicization'],
    question:'How do I make a new chord feel like home instead of a short detour?',
    controls:['Destination hold/1 4 0.5/ beats',bass,tempo],defaults:[2,70,105],
    links:[theory('Diatonic pivot chords','ModulationsWithDiatonicPivotChords'),theory('Modulation without a pivot','ModulationsWithoutPivotChords'),
      theory('Tonicization versus modulation','TonicizationVersusModulation')],
    heading:'Listen past the first arrival',
    evidence:'C and G share A minor. As vi in C and ii in G it can become a pivot chord. The direct example closes in C and begins a new phrase in G after a gap. Both confirm G with an A minor–D7–G cadence. The temporary example returns to C. These compressed loops illustrate evidence for a key change, whose interpretation also depends on the larger piece.',
    experiment:'Lengthen the first G reached in the middle of the phrase. Compare the final two bass pitches in each version. Listen again from the start to hear whether A minor joins the keys.',
    rows:[
      ['pivot-chord','Pivot-chord modulation','A chord shared by both keys can change its job under the listener. A minor becomes the preparation for D7–G.','The shared chord alone leaves both keys possible. The cadence after it must do audible work.','Locate Am before D7 and hear the destination confirmed a second time.','Use a shared chord to move between related keys. Keep the meter. Label the chord in each key and check a clear cadence in the new one.','common chord modulation'],
      ['direct-modulation','Direct modulation','Ending one phrase and launching the next in another key makes the reset itself audible.','Closely related keys can still sound connected. A pause alone does not establish a new tonic.','Hear the gap after C, then a fresh G followed by a cadence in G.','Cut from the end of one phrase to the new tonic without a preparatory dominant. Preserve pulse spacing. Verify the new key in the next cadence.','phrase modulation key change'],
      ['brief-tonicization','Tonicization without modulation','An applied dominant can point to G briefly. Continuing through G7 back to C gives that arrival a local role.','A long stay and repeated cadences in G would support a stronger change of key.','Check whether the last red note is C or G.','Tonicize the original dominant, then return to the original key. Keep the pulse steady and verify the final cadence restores the starting tonic.']
    ],
    labels:['vi in C becomes ii in G','Fresh phrase in G','A detour through G'],
    checks:'Read the harmonic roles backward from the final cadence. Check for a shared chord, an unprepared entrance or a quick return, as intended.',
    make(m,beats){
      const end=[['Am','D7',['G',2*beats],'Am','D7','G'],[['Rest',[],2],['G',2*beats],'Am','D7','G'],['D7',['G',2*beats],'Dm','G7','C']][m];
      return {seq:['C','G7','C',...end],detail:['C   →   A minor as pivot   →   G','C closes   ·   new phrase begins in G','C   →   temporary G   →   C'][m]};
    }
  });
  const jazz=theory('Turnarounds and tritone substitution','StandardChordProgressions');
  progression({
    group:'Jazz substitutions',selector:'Dominant route',choices:['Diatonic ii','Chain of dominants','Tritone substitute'],
    question:'How can the bass slide down a semitone into the last chord?',
    start:'tritone-substitution',links:[jazz,theory('Guide tones','JazzChordVoicings'),tonicization],
    heading:'Change the root while following the two guide tones',
    evidence:'The turnaround starts at Cmaj7 and heads back to C through D minor and G7. Replacing Am7 and Dm7 with A7 and D7 produces a dominant chain. In the third version D♭7 replaces G7. They share F and an enharmonic B, spelled C♭ in D♭7. The bass moves D–D♭–C while the shared guide tones can still resolve.',
    experiment:'Compare the diatonic and substituted routes. Listen to the red bass going into C, then compare the F and B sounding in the penultimate chords. Try lowering the bass to hear the inner parts.',
    rows:[
      ['turnaround','Diatonic turnaround','The vi–ii–V route returns the ear to I through a chain of related roots.','Treating a turnaround as a full stop can weaken a loop that should keep moving.','Listen through A minor, D minor and G7 back to C.','End the cycle with a diatonic I–vi–ii–V turnaround. Keep the bar length. Verify the roots and audition its connection to the next tonic.'],
      ['dominant-chain','Chain of dominants','Changing minor sevenths to dominant sevenths adds chromatic pitches pointing to the next roots.','A melody that fits the original minor thirds may conflict with their raised replacements.','Find C♯ and F♯ in A7 and D7.','Turn the middle chords into a chain of applied dominants. Preserve the root path. Check the raised thirds against the melody.'],
      ['tritone-substitution','Tritone substitution','A dominant seventh a tritone away can retain the guide-tone pitches while replacing a bass leap with a half step.','Other chord tones change. A sustained G or D in the melody may clash with the new harmony.','Read D–D♭–C in red and compare F and C♭ with the original F and B.','Substitute the dominant seventh a tritone away for V7. Preserve its guide-tone pitches. Verify the semitone bass approach and check the melody.','subV7 flat two jazz chord']
    ],
    labels:['I · vi · ii · V · I','A7 · D7 · G7 · C','D♭7 replaces G7'],
    extra(q,[m]){
      if(m===2)q.notes.find(e=>e.x===q.boundaries[3][0]&&e.n===59).spelling='C♭4';
    },
    checks:'Check the root line with all upper parts muted. Then trace the thirds and sevenths and confirm their resolutions and compatibility with the tune.',
    make(m,beats){
      const common=['Am7',[45,55,60,64],2],first=m===1?'A7':common;
      return {seq:['Cmaj7',first,m===1?'D7':'Dm7',[m===2?'D♭7':'G7',2*beats],'Cmaj7'],
        spelling:m===2?{49:'D♭',56:'A♭'}:undefined,
        detail:m===2?'D♭7   ·   B3 on the keyboard is spelled C♭4 here':'Follow the bass roots   C → A → D → G → C'};
    }
  });
  progression({
    group:'Harmonic rhythm',selector:'Rate',choices:['Steady','Speed up','Slow down','Delayed changes'],
    question:'Can I make the phrase push forward without speeding up the beat?',
    controls:['Span per cycle/6 12 2/ beats',bass,tempo],defaults:[8,70,95],
    links:[theory('Harmonic rhythm','HarmonicRhythm'),theory('Functions of chords','HarmonicFunction')],
    heading:'A beat can pass without a chord change',
    evidence:'Harmonic rhythm is the rate of harmonic change. Each study uses the same four chords, total span and pulse. Their relative lengths change. A steady high tick marks the quarter-note beat. The delayed version places the inner changes halfway between beats. Longer or shorter time on a harmony can alter the effect even if all the pitches remain available.',
    experiment:'Leave the span at eight beats. Tap with the high tick. Compare the first two changes in the steady and accelerating loops. Tap through the final delayed change.',
    rows:[
      ['steady-harmonic-rhythm','Regular harmonic rhythm','Equally spaced changes let listeners anticipate when each new chord should arrive.','An even cycle may fight the accents of a melody. Uneven phrase lengths may need a different division.','At eight beats, count two clicks per chord.','Space four changes evenly across the same phrase. Keep tempo fixed. Measure equal intervals between attacks.'],
      ['harmonic-acceleration','Accelerating chord changes','Spending less time on each successive chord increases local activity against a steady beat.','Fast final chords may be too short to identify or play cleanly.','Compare the decreasing widths of the four chords with the unchanged ticks.','Move from long to short chord spans. Preserve chord order, tempo and total phrase duration. Verify each duration decreases.'],
      ['harmonic-deceleration','Slowing chord changes','Giving progressively more time to each harmony creates space near the end.','If the melody also stops moving, the final hold can drain forward motion.','The last column is four times the width of the first.','Lengthen successive harmonies while keeping phrase length, chord order and pulse. Verify the last chord has the longest span.'],
      ['delayed-harmony','Delayed chord attacks','Shifting changes half a beat behind the pulse separates the harmony from the clicks.','The shifted chords can disagree with melodic notes already expecting the new harmony.','At eight beats, the first change arrives just after the third click.','Place inner chord changes halfway between beats. Keep the pulse and phrase ends fixed. Verify each delayed attack against the beat grid.']
    ],
    labels:['Even chord lengths','Shorter and shorter','Longer and longer','Half a beat late'],
    checks:'Measure all chord onsets against a steady click. Confirm the pulse rate and overall length are unchanged while the spacing follows the requested pattern.',
    make(m,beats){
      const lengths=[[1,1,1,1],[4,3,2,1],[1,2,3,4]][m]||[1,1,1,1];
      const sum=lengths.reduce((x,y)=>x+y);
      let at=0;
      const seq=['C','Dm','G7','C'].map((sym,i)=>{
        const target=m===3&&i!==3?2*Math.round((i+1)*beats/4)+1:at+2*beats*lengths[i]/sum;
        const w=i===3?2*beats-at:target-at;at+=w;return [sym,w];
      });
      return {seq,detail:'Beats per chord    '+seq.map(([,w])=>+(w/2).toFixed(2)).join('  ·  ')+'    /    blue ticks = beats'};
    },
    extra(q,v){
      q.lanes.push('Beat');
      for(let at=0;at<2*v[1];at+=2)q.add(2,at,79,.32,'bell',.56);
    }
  });
})();
