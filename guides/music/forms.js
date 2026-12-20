// Tiny original phrases, with one continuous time axis for every section.
(() => {
  'use strict';
  const g=window.guide;
  const {study,score,sound,family,tempo,theory,omt}=g.music;
  const levels='Backing level/15 85 5/%';
  const cadence=theory('Open and closed endings','HarmonicallyClosedAndOpenSections');
  // Each short bar is in two, with four eighth-note slots. The accompaniment
  // has a bass and two upper voices. A single pitch fills a complete bar.
  const harmony={
    C:[48,55,64],F:[41,57,60],G:[43,55,59],Am:[45,57,60],Dm:[50,57,65],Em:[40,55,59],
    G7:[43,53,59],C7:[48,52,58],F7:[41,51,57]
  };
  const phrase={
    a:[['C',72,76,79],['G',74,71,74]],b:[['Am',76,72,69],['F',72,69,65]],
    x:[['F',77,76,72],['C',76,79,76]],c:[['Dm',77,74],['G',74]],
    p:[['G',79,77,74],['C',72]],w:[['G',79,77,74],['C',76]],
    seq:[['Dm',74,77,81],['Am',76,72,76]],
    frag:[['Dm',74,77,74,77],['G7',74,71,74,71]],
    echo:[['C',72,76,79],['C',79,76,72]],tail:[['F',77,76,72],['G',74,71],['C',72]],
    bridge:[['Am',69,72,76],['Em',71,76,79],['F',77,72],['G7',74]]
  };
  const join=(...ids)=>ids.flatMap(id=>phrase[id]);
  function draw(k,s,v,t,state){
    const q=g.score(s,v),{head,foot,word,box,line,teal,rust,ink,gold}=k;
    head(s.title,q.bpm+' BPM · '+(q.step*q.length).toFixed(2)+' s loop');
    const left=28,width=664,dx=width/q.length,bars=q.chords.length,bar=width/bars;
    const palette=[teal,rust,'#495f91','#745327'];
    for(const [text,start,end,color] of q.sections){
      const x=left+dx*start,w=dx*(end-start);
      box(x,68,w-2,41,palette[color],5);
      word(text,x+w/2,95,17,'white',680,'center',Math.max(3,w-7));
    }
    const lead=q.notes.filter(e=>e.lane===0);
    const lo=Math.min(...lead.map(e=>e.n)),hi=Math.max(...lead.map(e=>e.n));
    const baseline=n=>248-108*(n-lo)/Math.max(1,hi-lo);
    for(let i=0;i<bars;i++){
      const x=left+i*bar;
      box(x,117,bar-1,151,i%2?'#e4e9e3':'#ecede6');
      box(x,272,bar-1,36,'#e0e0d7');
      word(q.chords[i],x+bar/2,297,16,ink,710,'center',bar-4);
      word(i+1,x+bar/2,331,15,ink,550,'center',bar-4);
    }
    for(const e of lead){
      const x=left+dx*e.x;
      box(x,baseline(e.n)-5,dx*e.w,11,palette[e.section],2.5);
    }
    for(const n of q.notes)if(n.lane===2){
      box(left+n.x*dx,257,n.w*dx,6,rust,2);
    }
    const beat=g.audio.beat(state);
    if(beat!=null)line([[left+beat*dx,60],[left+beat*dx,340]],gold,4);
    word(q.detail,27,376,17,ink,590,'left',665);
    foot(q.caption,q.legend);
  }
  function chapter({tracks,captions,details,...spec}){
    study({...spec,draw,controls:[sound,levels,tempo],defaults:[0,50,135],
      arrange([m,voice,level,bpm]){
        const sections=tracks[m],length=sections.reduce((n,s)=>n+4*s[2].length,0);
        const q=score(bpm,length,['Tune','Harmony','Bass'],captions[m],details[m],4);
        q.sections=[];q.chords=[];q.legend='Red line = bass · 2/4';
        let at=0;
        for(const [title,color,part] of sections){
          q.sections.push([title,at,at+4*part.length,color]);
          for(const [chord,...pitches] of part){
            q.chords.push(chord);
            harmony[chord].forEach((n,j)=>q.add(j?1:2,at,n,3.83,j?'bow':'bass',level/(j?145:90)));
            pitches.forEach((n,j)=>{
              const durations=pitches.length===3?[1,1,2]:pitches.map(()=>4/pitches.length);
              const x=durations.slice(0,j).reduce((a,b)=>a+b,0);
              q.add(0,at+x,n,.9*durations[j],family[voice],.91);
              q.notes.at(-1).section=color;
            });
            at+=4;
          }
        }
        return q;
      }});
  }
  const op=['Question',0,join('a','c')],close=['Answer',0,join('a','p')];
  const period=theory('The period','PeriodForm');
  chapter({
    group:'Phrase design',question:'How do I make a musical question feel answered?',
    selector:'Phrase plan',choices:['Parallel period','Contrasting period','Sentence'],
    links:[period,omt('The period','period'),theory('Sentence construction','SentenceStructure'),theory('Perfect authentic cadence','PerfectAuthenticCadence')],
    heading:'A return can answer a question or launch a continuation',
    evidence:'In these eight-bar examples a period pairs an opening phrase ending on G with a stronger answer ending on C. Parallel describes matching beginnings. A contrasting period begins the answer with another idea. A sentence instead repeats or sequences a short idea, continues with fragments and reaches its main cadence at the end. The tiles mark the melody and each chord below it lasts one bar.',
    experiment:'Tap the eight bars. Compare bars one and five, then compare the ending notes in bars four and eight. In Sentence listen for the repeated two-note fragments after the second idea.',
    rows:[
      ['parallel-period','Parallel period','A familiar opening returns after a weaker close. Changing the second ending lets the same beginning point home.','If both endings feel equally final, the two halves may sound like unrelated repeats.','Bars one and five start alike. The fourth bar rests on G and the eighth on C.','Write an antecedent and consequent with matching beginnings. Preserve the opening motif and check that the second cadence is more conclusive.'],
      ['contrasting-period','Contrasting period','A different opening to the answer changes the contour while the stronger final cadence still links the two halves.','Too little shared pulse or key can make the answer sound like the start of another piece.','The answer begins above F instead of C. Compare the endings with Parallel period.','Begin the answering phrase with a new idea. Keep the key and phrase length. Verify the second cadence answers the first.'],
      ['musical-sentence','Musical sentence','A short idea repeated at a new level establishes a pattern. Shorter fragments then accelerate activity into a cadence.','Two complete balanced phrases can suggest a period instead. Listen for a full stop halfway through.','Hear two bars, two related bars, two bars of fragments and the closing two.','Present and repeat a short idea before fragmenting it into a continuation. Preserve the pulse. Verify the strongest cadence falls at the end.','presentation continuation 2+2+4']
    ],
    checks:'Map ideas, partial returns and cadence points by bar number. Verify the relationship of the opening phrases and the location of the strongest arrival.',
    tracks:[[op,close],[op,['New answer',1,join('x','p')]],[['Idea',0,phrase.a],['Sequence',0,phrase.seq],['Fragments',1,phrase.frag],['Close',2,phrase.p]]],
    captions:['Parallel beginnings','New opening in the reply','Presentation and continuation'],
    details:['Same start   ·   compare bars 4 and 8','Different start   ·   stronger finish','2 + 2 bars of presentation   ·   4 bars of continuation']
  });
  chapter({
    group:'Joining phrases',question:'Can the end of one phrase also start the next?',
    start:'phrase-elision',selector:'Join',choices:['Shared bar','Asymmetrical period','Double period'],
    links:[theory('Elision','Elision'),theory('Asymmetrical periods','AsymmetricalPeriod'),theory('Double periods','DoublePeriodForm')],
    heading:'Count both arrivals and beginnings',
    evidence:'An elision lets a single bar do two jobs. The asymmetrical period here has two open phrases before one conclusive answer. The double period groups four phrases into two larger halves. Each half opens with the same four bars. Its second idea returns with a stronger cadence at the end. The term asymmetrical follows this textbook’s phrase-count usage.',
    experiment:'Find the C in bar four of the shared-bar example. Hum the ending, then start humming the new phrase on that same C. Compare the total bar count and final cadence across the three plans.',
    rows:[
      ['phrase-elision','Phrase elision','Landing on the first beat of the next phrase joins two four-bar thoughts in seven bars.','A disappearing cadence can make the shared boundary impossible to hear. Preserve a clear arrival.','The Shared bar ends the first phrase and launches the second.','Overlap two four-bar ideas by one bar. Preserve the cadential attack and verify that the same bar begins the next phrase, with seven total.'],
      ['asymmetrical-period','Asymmetrical period','An additional question extends the wait before a single conclusive reply.','A second equally conclusive answer changes the grouping. Mark the cadence of each phrase before naming it.','Two phrases end on G before the final C.','Build two open antecedents leading to one closing consequent. Preserve their shared meter. Verify the cadence order by listening to the three endings.'],
      ['double-period','Double period','Two pairs of phrases can form a larger question and answer. A stronger close in the last pair gives it more weight.','If both pairs resolve just as conclusively, they may sound like two independent periods.','Hear the return at bar nine. Compare the endings of bars eight and sixteen.','Arrange four phrases as two larger groups. Keep corresponding openings related. Check that the last cadence is stronger than the end of the first group.']
    ],
    checks:'Count separate phrases, shared attacks and total bars. Identify each cadence and verify the largest grouping by ear.',
    tracks:[
      [['First',0,[...phrase.a,phrase.p[0]]],['Shared',2,[phrase.p[1]]],['Second',1,phrase.tail]],
      [op,['Question 2',1,join('x','c')],close],
      [['a',0,join('a','w')],['b',1,join('x','c')],['a',0,join('a','w')],['b′',1,join('x','p')]]
    ],
    captions:['4 + 4 − 1 bars','Two questions · one answer','Two phrases in each half'],
    details:['Bar 4 belongs to both phrases','G   →   G   →   C','The second pair returns with a stronger final cadence']
  });
  const a=['A',0,join('a','p')],b=['B',1,phrase.bridge],c=['C',2,join('b','p')];
  chapter({
    group:'Two parts or three',question:'Does bringing the opening back automatically make a piece three parts?',
    selector:'Structure',choices:['Simple binary','Rounded binary','Ternary'],
    links:[theory('Simple binary','SimpleBinary'),theory('Rounded binary','RoundedBinary'),theory('Ternary','TernaryForm'),
      theory('Hearing boundaries','DistinguishingBetweenRoundedBinaryAndTernary')],
    heading:'Find out how much returns and where',
    evidence:'A simple binary gives two parts without a return of the opening idea. A rounded binary brings that idea back inside its second part. This opening is shortened to a compact closing gesture. Ternary gives the opening a full section of its own on return. Proportion and the independence of the middle matter. These studies omit optional repeats.',
    experiment:'Listen to the first two bars and watch for their outline later. In the rounded version the short contrast runs directly into the return. In the ternary form compare the complete first and final four bars.',
    rows:[
      ['simple-binary','Simple binary','Two contrasting sections can make a complete route without bringing back the opening gesture.','Two parts alone do not rule out a rounded or balanced design. Inspect the material at both ends.','The final section ends in C without repeating the opening figure.','Organize the piece into two connected parts. Keep the key plan and verify the opening theme does not return inside the second part.'],
      ['rounded-binary','Rounded binary','Bringing opening material back inside the second part ties the end to the start without needing a full third section.','A long self-contained middle and a full reprise can suggest ternary instead.','The little contrast gives way to a shortened return, both inside part two.','Bring back a compact version of the opening in the second part. Preserve the two main sections and verify the reprise flows out of the contrast.'],
      ['ternary-form','Ternary form','A contrasting middle sits between two complete statements of the opening. The final statement restores the larger shape.','A passing contrast inside an otherwise continuous second part may sound like rounded binary.','Compare all four opening bars with the last four.','Build a complete A section, a distinct middle and a full A return. Preserve the opening identity. Verify the two outer spans and the middle boundary.','ABA']
    ],
    checks:'Mark large section boundaries by cadences and thematic identity. Compare the span and independence of the return with the opening.',
    tracks:[
      [['I · A',0,op[2]],['II · B',1,join('x','p')]],
      [['I · A',0,op[2]],['II · b',1,phrase.b],['II · a′',0,[phrase.a[0],...phrase.p]]],
      [a,b,a]
    ],
    captions:['A | B','A | b a′','A | B | A'],
    details:['Two parts   ·   opening stays away','Two parts   ·   the return sits inside the second','Three sections   ·   four full bars return']
  });
  const formats=['Ithaca College · Repetition, variation and contrast','https://musictech.ithaca.edu/IPWASite/IPWA/CCPacket/CC103.pdf#page=5'];
  const varied=[
    ['C',72,74,76,79],['G',74,72,71,74],['G',79,77,76,74],['C',72]
  ];
  const altered=[['C',72,76,79],['Am',76,72,69],['Dm',77,74,69],['C',72]];
  chapter({
    group:'Returns and variations',question:'How often can a familiar idea return without playing the same passage every time?',
    selector:'Return plan',choices:['Rondo','Theme and variations','Strophic repetition'],
    links:[formats,theory('Rondo form','RondoForm'),['Ithaca College · Rondo','https://musictech.ithaca.edu/MusicTech/Form/Handouts/Rondo.html'],
      ['Carnegie Mellon · Repetition and variation','https://www.cs.cmu.edu/~music/cmp/archives/cmsip/readings/music-theory.htm']],
    heading:'Separate the returning material from the episodes',
    evidence:'The same four-bar theme anchors all three sketches. In a five-part rondo it alternates with distinct episodes. Variations keep recognizable details while changing the surface. Strophic songs set successive verses to the same music. The instrumental strophic example represents the repeating music alone and has no words.',
    experiment:'Hum the first four bars. Count how often they return intact, with changes or under fresh words that you imagine. In the variation study, check the harmonic path and melody separately.',
    rows:[
      ['rondo','Rondo form','A recognizable refrain alternates with different episodes. Its return provides a point of orientation after each contrast.','If the episodes all sound alike, the pattern can feel like a simple alternation.','Find all three A statements. Compare B and C.','Write an ABACA rondo. Keep the refrain recognizable and give the episodes distinct material. Verify the three A statements and their boundaries.'],
      ['theme-variations','Theme and variations','A decorated line can keep the harmonic outline. A later variation can change the support while retaining the opening and end.','Changing every parameter together can make the link to the original hard to hear.','Variation one adds passing notes. Variation two changes the middle chords.','State a theme and vary one musical property at a time. Preserve its opening and closing cues. Verify what survives in each variation.'],
      ['strophic','Strophic form','Repeating the music under successive verses lets changing words carry the story while the tune stays familiar.','New syllables may need a different rhythm or stress. This instrumental study cannot check lyric fit.','Each four-bar musical span is identical. Try singing a different line over each.','Reuse the tune for consecutive verses. Preserve the phrase lengths. Check new syllables and stresses against the recurring melody.','AAA song']
    ],
    checks:'Map exact returns, varied returns and contrasting material. Verify the intended opening survives and that each section has a clear place in the plan.',
    tracks:[[a,b,a,c,a],[a,['Var. 1',0,varied],['Var. 2',0,altered]],[a,a,a]],
    captions:['A B A C A','A A′ A″','A A A'],
    details:['The refrain separates two different episodes','Denser melody, then changed harmony','Same music   ·   three equal spans']
  });
  const hook=['Chorus',1,join('x','p')];
  chapter({
    group:'Song sections',question:'Where could the bridge or chorus go in a short song?',
    selector:'Song plan',choices:['Verse and chorus','AABA','ABAC'],
    links:[theory('Verse and chorus','VerseChorusForm'),theory('AABA form','AABAForm'),theory('ABAC form','ABACForm'),cadence],
    heading:'Follow the return of the hook or opening phrase',
    evidence:'The verse–chorus sketch alternates a lower verse with a higher refrain. AABA puts a contrasting bridge before the final return. ABAC brings back the opening before a different closing idea. Each section is compressed to four bars for listening. These are formal maps, without the lyric or production changes of a full song.',
    experiment:'Keep the sound and tempo constant. Name the first and third sections by ear. In AABA follow the bridge’s G7 back to C. In ABAC listen for the unique ending.',
    rows:[
      ['verse-chorus','Verse and chorus','A recurring high phrase can mark the hook while a lower repeated verse leaves room for changing words.','Register alone will not make a chorus memorable. Check the tune and lyric with the backing removed.','The same high opening marks both chorus entries.','Alternate verse and chorus twice. Preserve the verse length and recognizable hook. Verify the same chorus arrives at both intended boundaries.'],
      ['aaba','AABA song form','Two statements establish A. A contrasting bridge changes the route before the familiar section returns.','An independent chorus after every A would create a different grouping. Listen to the larger section order.','The bridge starts in bar nine and ends on G7.','Compose two related A statements, a contrasting bridge and a final A. Preserve the main phrase and verify the bridge leads back into it.','middle eight bridge'],
      ['abac','ABAC song form','The first phrase returns in the third slot, but the second pair closes with a new response.','Reusing both halves exactly would create ABAB. Make the ending distinguishable from the second section.','Compare the harmonic endings of B and C after the same lead-in.','Return to the first section after B, then add a distinct C closing section. Keep both A statements related. Verify the closing route differs from B.']
    ],
    checks:'Label the sections without looking at the intended map. Confirm where the recognizable hook returns and where contrast occurs.',
    tracks:[
      [['Verse',0,join('b','c')],hook,['Verse',0,join('b','c')],hook],
      [a,a,['B · bridge',1,phrase.bridge],a],[a,b,a,c]
    ],
    captions:['Verse · chorus · verse · chorus','A A B A','A B A C'],
    details:['Two verses   ·   one returning hook','A bridge separates the second and third A','A returns once before a distinct close']
  });
  study({
    group:'Blues cycles',question:'Which bar changes in a quick-change blues?',start:'quick-change',
    selector:'Chorus',choices:['Twelve bars','Quick change','Turnaround','Sixteen bars'],
    controls:['Chord color/Triads,Dominant sevenths','Bass strikes per bar/1 4',tempo],defaults:[1,2,145],
    links:[theory('Twelve-bar blues','TwelveBarBlues'),omt('Blues progressions','popRockHarmony-blues'),
      ['Trinity College London · Quick change in bar two','https://www.trinitycollege.com/resource?id=10703#page=45']],
    heading:'Count four-bar groups before changing the chords',
    evidence:'This listening map reduces a blues chorus to the I, IV and V chords in C. The first group establishes home. The middle moves to IV and back. The final group turns through V and IV. A quick change inserts IV in the second bar. An optional V in the last bar leads into the next cycle. Each tile represents four beats. These chord maps leave out the vocal phrasing, pitch inflection and touch of a performed blues.',
    experiment:'Leave the tempo high for the long cycle. Compare bars two, five and twelve across versions. In Sixteen bars, locate the extra four bars of I before the move to IV.',
    rows:[
      ['twelve-bar-blues','Twelve-bar blues','Three four-bar phrases place tonic, subdominant and dominant at recognizable landmarks in a repeating cycle.','Blues practice includes many reharmonizations and other lengths. Twelve bars alone cannot define the style.','Listen for F in bar five and G in bar nine.','Lay out a twelve-bar blues in three four-bar spans. Keep the pulse steady and verify the IV and V arrivals before adding the tune.'],
      ['quick-change','Quick-change blues','A visit to IV in bar two introduces contrast early, then returns home for bars three and four.','Keeping IV for the rest of the phrase would move the next structural change.','Compare the second bar with Twelve bars. The fifth remains F.','Replace only bar two with IV in the same twelve-bar blues. Preserve every other chord. Check the third bar returns to I.'],
      ['blues-turnaround','Blues turnaround','A final dominant points into the next chorus. The same twelve-bar grid can now sound less like a stopping point.','A last chorus intended to stop may need a tonic ending or a separate tag.','Listen to G in bar twelve leading back to C in bar one.','Place V in the last bar of the repeated chorus. Keep earlier changes fixed and verify the connection into the next I.'],
      ['sixteen-bar-blues','Sixteen-bar blues','A second four-bar tonic span delays the familiar move to IV, giving a longer opening statement.','Other sixteen-bar designs expand different parts. Preserve the phrasing of the specific tune.','The first F arrives in bar nine. Compare the final eight bars to Twelve bars.','Extend the initial tonic area by four bars. Preserve the final eight-bar route. Verify the resulting sixteen-bar cycle and the new IV entrance.']
    ],
    checks:'Count complete four-beat bars and label I, IV and V. Verify each landmark, the ending and the next downbeat against the requested chorus variant.',
    draw,arrange([m,sevenths,pulses,bpm]){
      const names=['C',m===1?'F':'C','C','C',...(m===3?['C','C','C','C']:[]),'F','F','C','C','G','F','C',m===2?'G':'C'];
      const q=score(bpm,names.length*8,['Top','Inner','Bass'],['12 bars','IV in bar 2','V in bar 12','16 bars'][m],
        'Four beats per bar   ·   red = '+pulses+' bass '+(pulses===1?'attack':'attacks')+' per bar',8);
      q.chords=names.map(n=>n+(sevenths?'7':''));
      q.legend='Columns = bars in 4/4';
      q.sections=[];
      const groups=['Home',...(m===3?['Home again']:[]),'Away and back','Return'];
      for(let j=0;j<groups.length;j++)q.sections.push([groups[j],j*32,j*32+32,j===groups.length-1?2:j===groups.length-2?1:0]);
      names.forEach((_,j)=>{
        const slots=8/pulses;
        const root=names[j]==='C'?48:names[j]==='F'?41:43;
        for(let i=0;i<pulses;i++)q.add(2,j*8+i*slots,root,slots*.76,'bass',.82);
        const middle={C:[52,55],F:[57,60],G:[59,62]}[names[j]];
        for(const n of middle)q.add(1,j*8,n,7.63,'bow',.41);
        const top={C:sevenths?70:72,F:sevenths?75:77,G:sevenths?77:79}[names[j]];
        q.add(0,j*8,top,7.63,'reed',.54);
        q.notes.at(-1).section=names[j]==='C'?0:names[j]==='F'?1:2;
      });
      q.flat=true;
      return q;
    }
  });
})();
