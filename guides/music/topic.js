(() => {
const title="Music composition",description="Hear the same phrase in different arrangements. Change the chords, voice leading and rhythm.";
const theory=['MusicTheory.net · Chord progressions','https://www.musictheory.net/lessons/57'];
const tempo='Tempo/60 160 5/ BPM',root='Tonic/C,D,E,F,G,A,B',range='Register/Low,Middle,High';
const chords=['I–IV–V–I','I–V–vi–IV','ii–V–I–I','I–IV–V–vi','I–IV–I–V'];
window.atlas({title,description,scope:'The original loops use synthesized tones. Most examples use equal temperament. The tuning studies compare other ratios. The notes illustrate specific written, performed and game-music practices with simplified instruments. The rhythm and chord studies isolate one element of a style. Select Listen to hear the score, or Compare to audition Before and After individually.',chapters:[
['Chord progressions',['Sequence/'+chords.slice(0,3).join(','),root,tempo,range],
[theory,['Music Theory for the 21st-Century Classroom · Progressions','https://musictheory.pugetsound.edu/mt21c/StandardChordProgressions.html'],['MusicTheory.net · Chords','https://www.musictheory.net/lessons/40']],
'Read a chord as a vertical stack','Each column is a root-position triad. Uppercase numerals indicate major triads and lowercase indicate minor here. A new tonic transposes all voices together without changing interval patterns.','Follow the bass for four beats. Keep tempo fixed and compare the last two stacks.',[
['primary','Primary chords · I IV V I',[0,0,85,1],'Moving from tonic to subdominant to dominant sets up a strong return to the opening chord.','Root-position jumps can sound blocky. Real arrangements often redistribute pitches between voices.','Listen for the third stack pulling toward the first.','Write a major-key I–IV–V–I phrase. Keep tempo and voicing style constant. Verify that the final bass and chord return to the opening tonic.'],
['four-chord','Four-chord loop',[1,4,110,1],'The move from V to vi postpones a direct return to I. IV then leads into the next cycle.','An endlessly repeated loop can weaken the sense of an ending.','Compare the bass at the seam with the opening.','Loop I–V–vi–IV with equal chord durations and a steady tempo. Listen across the repeat and check that IV leads back to I without a pause.'],
['ii-v-i','ii V I turnaround',[2,1,100,1],'The roots of ii, V and I move by descending fifths or their octave equivalents. Repeating I leaves breathing room.','A triad exercise omits the sevenths and voicing choices common in jazz.','Check that the last two columns agree.','Write a ii–V–I turnaround at a constant tempo. Give the tonic another beat and verify the bass moves from scale degree two to five to one.']]],
['Scales',['Pitch set/Major,Natural minor,Major pentatonic',root,tempo,range],
[['Music Theory for the 21st-Century Classroom · Major','https://musictheory.pugetsound.edu/mt21c/TheMajorScale.html'],['Music Theory for the 21st-Century Classroom · Minor','https://musictheory.pugetsound.edu/mt21c/MinorScales.html'],['MusicTheory.net · Major scales','https://www.musictheory.net/lessons/21'],['MusicTheory.net · Minor scales','https://www.musictheory.net/lessons/22'],['Open Music Theory · Pentatonic collections','https://viva.pressbooks.pub/app/uploads/sites/12/2020/01/WK-Collections.pdf']],
'Hear distances between notes','One row equals a semitone. The phrase climbs to the octave then descends. For pentatonic, the octave arrives earlier because the scale contains fewer distinct pitches.','Keep the same tonic and register. Locate the third and the step just before the octave.',[
['major','Major scale',[0,0,85,1],'Whole and half steps place close neighbors between degrees three and four, then seven and eight.','A major scale alone does not determine emotional tone.','Count the adjacent rows just below the octave.','Play a major scale up and back at a steady tempo. Keep note lengths even. Check for half steps from three to four and seven to the octave.'],
['minor','Natural minor',[1,0,85,1],'Lowering degrees three, six and seven from parallel major changes the melodic intervals.','Natural minor lacks the raised leading tone often used in minor-key cadences.','Check the two-semitone gap below the octave.','Compare parallel major and natural minor scales with the same tonic, instrument and tempo. Mark the lowered third, sixth and seventh.'],
['pentatonic','Major pentatonic',[2,0,85,1],'Leaving out degrees four and seven removes semitone steps within this five-note set.','A five-note melody can still clash with the accompanying chord.','Look for two wider three-semitone gaps.','Limit a melody to major scale degrees one, two, three, five and six. Preserve the rhythm. Verify that neither the fourth nor the seventh appears.']]],
['Rhythm',['Pulse/Straight,Syncopated,Swing',tempo,'Offbeat delay/0 40 5/%/Fraction of one eighth-note slot.','Accent contrast/0 90 5/%'],
[['Open Music Theory · Syncopation','https://openmusictheory.github.io/syncopation.html'],['MDN · Sequencing audio','https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Advanced_techniques']],
'Separate placement from emphasis','The bass marks quarter notes. The upper voice plays eighths. Swing pushes every second eighth later. The tails of selected offbeats in the syncopated pattern carry over the next beat. At one third of an eighth the long and short gaps approach two to one. The straight pattern keeps even spacing.','Turn accent contrast to zero. Listen for timing differences that remain.',[
['pulse','Straight eighths',[0,105,0,45],'Even onsets establish a reference against the slower bass pulse.','Equal timing with identical accents can hide the beat grouping.','Compare the short notes to the bass.','Play even eighth notes over a quarter-note bass. Hold the tempo steady. Check that the second eighth falls halfway between bass attacks.'],
['syncopation','Syncopation',[1,105,0,65],'A stressed offbeat that carries across a stronger beat shifts emphasis against the underlying meter.','Without a steady reference the listener may hear a new downbeat.','Find the upper notes crossing a bass attack.','Stress selected offbeats and sustain them into the next strong beat. Keep the bass steady. Check that the upper voice crosses a bass attack without repeating it.'],
['swing','Swing ratio',[2,105,35,40],'Delaying the second eighth creates alternating long and short gaps while each beat stays put.','A single fixed ratio misses phrasing and tempo-dependent feel.','Watch the second onset slide right.','Delay the second eighth in each pair while preserving the bass grid and tempo. Measure the long and short gaps and check that each pair still occupies one beat.']]],
['Synth articulation',['Source/Sine,Triangle,Sawtooth','Attack/2 200 2/ ms','Sustain length/15 98/%',tempo],
[['MDN · Oscillator waveforms','https://developer.mozilla.org/en-US/docs/Web/API/OscillatorNode/type'],['MDN · Audio envelopes','https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Advanced_techniques']],
'Separate tone color from articulation','The oscillator supplies a spectrum. The gain envelope shapes the start and release. A slow onset is capped at half the sounding duration. Bars show note length and the pale wedge shows attack.','Keep the notes identical. Change only the source and compare edge, then change onset time.',[
['pluck','Plucked articulation',[1,4,33,90],'A quick onset and early release leave clear gaps around the melody.','A very short note may lose a clear pitch center.','Look for spaces between bars.','Use a short triangle-wave pluck on the existing melody. Hold pitch and tempo fixed. Check that every note ends before the next attack.'],
['pad','Sustained pad',[0,154,98,70],'A soft onset and long tail reduce the perceived edge between notes.','Slow attacks can obscure a fast figure.','Compare the attack wedge with total duration.','Give the same phrase a soft sine-wave onset and a long sustain. Preserve its rhythm. Check that each entrance stays audible at the chosen tempo.'],
['lead','Bright lead',[2,18,75,105],'The sawtooth adds many harmonics, making a single line more prominent.','Bright layers compete for space when doubled. Compare at a comfortable level.','Listen for the change in edge at the same register.','Bring the lead forward with a short onset and a bright sawtooth tone. Keep the pitches and tempo unchanged. Test clarity with the other parts playing.']]],
['Tension and release',['Ending/Authentic,Deceptive,Half cadence',root,tempo,range],
[['Music Theory for the 21st-Century Classroom · Cadences','https://musictheory.pugetsound.edu/mt21c/cadences.html'],theory],
'The last chord changes the question','In these exercises the last two chords suggest closure or continuation. The loop restarts after a short gap to make the boundary audible. A complete cadence also depends on phrase placement and voicing.','Stop after the fourth chord. Sing the pitch you expect next before restarting.',[
['authentic','Authentic ending',[0,0,80,1],'V moves back to I. The return of the tonic bass supports a sense of arrival.','The final melody note also affects strength. These voicings end with the fifth on top.','Find the repeated opening stack.','Close the phrase with V moving to root-position I. Keep the opening and pulse fixed. Verify that the tonic bass arrives at the phrase boundary.'],
['deceptive','Deceptive ending',[1,0,80,1],'V moves to vi, giving the phrase a plausible destination while withholding the expected tonic.','Repetition can make the surprise predictable.','Listen for a different bass under the last chord.','Redirect V to vi in a major key. Keep the approach and timing unchanged. Compare the last bass note and sense of closure against a V–I ending.'],
['half','Half cadence',[2,0,80,1],'Ending on V leaves the dominant unresolved at the phrase boundary.','A brief stop can be heard as a pickup if the surrounding meter is unclear.','Listen into the silence after V.','End the question phrase on V. Keep the key and tempo fixed. Leave a short pause and check that the next phrase supplies the expected resolution.']]]],
setup(state){return window.guide.audio.mount(state)},
paint(k,s,v,t,state){
 const {head,foot,word,box,line,teal,rust,ink,gold}=k,score=window.guide.score(s,v);
 head(s.title,score.bpm+' BPM · '+score.type);
 const low=Math.min(...score.notes.map(o=>o.n)),high=Math.max(...score.notes.map(o=>o.n)),dy=288/(high-low+1),dx=613/score.length;
 const flats=s.chapter===1&&v[0]===1?[0,1,3,4].includes(v[1]):[0,1,4].includes(s.chapter)&&v[1]===3;
 const names=flats?['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B']:['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
 for(let i=low;i<=high;i++){
 const y=79+(high-i)*dy;box(68,y,613,dy-.8,names[i%12].length===2?'#dddcd5':'#fffdf7');
 if(dy>=17||i%2===0)word(names[i%12]+(Math.floor(i/12)-1),58,y+dy*.68,14,ink,550,'right')
 }
 for(let i=0;i<score.length;i+=2){const x=68+i*dx;line([[x,79],[x,366]],'#b2c4c0');word(i/2+1,x+6,67,15)}
 for(const o of score.notes){
 const x=68+dx*o.x,y=79+(high-o.n)*dy+1;
 box(x,y,dx*o.w,dy-2,o.v<.7?'#6c9397':o.n===low?rust:teal,3);
 line([[x,y+dy-3],[x+dx*o.attack,y],[x,y]],null,0,'#ffffff8a');
 }
 const beat=window.guide.audio.beat(state);
 if(beat!=null){const x=68+beat*dx;line([[x,72],[x,374]],gold,4)}
 word('Loop  '+(score.length*score.step).toFixed(2)+' s',68,393,16,ink,650);
 if(s.chapter===3){
   const xy=Array.from({length:141},(_,i)=>{
     const u=i/35;
     return [470+i*1.5,386+10*[Math.sin(u*2*Math.PI),2/Math.PI*Math.asin(Math.sin(u*2*Math.PI)),2*(u%1)-1][v[0]]];
   });
   word(score.type+' wave',448,392,16,ink,600,'right');line(xy,teal,2);
 }else word('One row = one semitone',681,393,16,ink,550,'right');
 foot(score.caption,score.bpm+' BPM');
}});
function compose(ch,[a,b,d,e]){
 const bpm=ch===2?b:ch===3?e:d,step=30/bpm,notes=[],type=ch===3?['sine','triangle','sawtooth'][a]:'triangle';
 const tonic=ch===2||ch===3?60:48+(e-1)*12+[0,2,4,5,7,9,11][b];
 let caption,length=16;
 function add(x,n,w=1,v=1){notes.push({x,n,w,v,attack:Math.min(w/2,(ch===3?b:12)/1000/step)})}
 if(ch===0||ch===4){
 const j=ch===4?[0,3,4][a]:a,triads=[[0,4,7],[2,5,9],[],[5,9,12],[7,11,14],[9,12,16]];
 [[0,3,4,0],[0,4,5,3],[1,4,0,0],[0,3,4,5],[0,3,0,4]][j].forEach((q,i)=>triads[q].forEach(n=>add(i*2,tonic+n,1.9)));
 caption=chords[j];length=ch===4?10:8;
 }else if(ch===1){
 const scale=[[0,2,4,5,7,9,11,12],[0,2,3,5,7,8,10,12],[0,2,4,7,9,12]][a];
 const melody=scale.concat(scale.slice(1,-1).reverse());length=melody.length;
 melody.forEach((n,i)=>add(i,tonic+12+n,.93));caption=scale.join(' · ')+' semitones';
 }else if(ch===2){
 for(let i=0;i<16;i++){
 if(!(i%2))add(i,48,.65,.85);
 if(a===1&&i%4===2)continue;
 const accent=a===1?i%4===1:!(i%2);
 add(i+(a===2&&i%2?d/100:0),60,a===1&&i%4===1?1.5:.48,accent?1:1-e/100)
 }
 caption=a===2?'Long to short  '+((100+d)/(100-d)).toFixed(2)+' to 1 · accents '+e+'%':(a===1?'Anticipated beats':'Even eighths')+' · accents '+e+'%';
 }else{
 [60,64,67,72,71,67,64,62].forEach((n,i)=>add(i, n,d/100));length=8;caption='Attack setting  '+b+' ms · gate '+d+'%';
 }
 return {notes,bpm,step,type,length,caption}
}
window.guide.score=(s,v)=>{
 const score=s.arrange?s.arrange(v):compose(s.chapter,v);
 score.notes.sort((a,b)=>a.x-b.x||a.n-b.n);
 return score;
};
})();
