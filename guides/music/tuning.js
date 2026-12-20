// Compare three ways to tune the same nominal A-major chord. Keep the
// unrounded frequency on each event all the way to Web Audio.
(() => {
  'use strict';
  const g=window.guide;
  const {score,study}=g.music;
  const ratios=[[1,2**(4/12),2**(7/12)],[1,5/4,3/2],[1,81/64,3/2]];
  const methods=['Twelve equal divisions','Just major triad','Pythagorean major triad'];
  const cents=ratio=>1200*Math.log2(ratio);
  const number=hz=>hz.toFixed(2)+' Hz';
  study({
    group:'Tuning a chord',question:'Why does the same major third shimmer with one tuning and settle with another?',
    selector:'Tuning',choices:['Equal temperament','Just intonation','Pythagorean'],
    controls:['Reference A/A2 · 110 Hz,A3 · 220 Hz,A4 · 440 Hz','Listen to/Triad,Major third,Two upper partials','Hold/2 6/ beats','Tempo/60 120 5/ BPM'],
    defaults:[1,0,4,80],
    links:[['John Baez · The mathematics of tuning systems','https://math.ucr.edu/home/baez/tuning_book/'],
      ['Stanford · Tuning and beats','https://theory.stanford.edu/~blynn/sound/tuning.html']],
    heading:'The fifth harmonic of A meets the fourth harmonic of C♯',
    evidence:'The same named third can have several widths. A major third of 5 to 4 makes the fifth harmonic of its root equal the fourth harmonic of its upper note. The other tunings here put them slightly apart. Choose Two upper partials to isolate those two sine waves. The marked difference is their predicted beat rate. The drawing is a frequency calculation, independent of room acoustics or the listener’s hearing.',
    experiment:'Choose A3 and a long hold. Compare two upper partials across all versions. At a fixed ratio, doubling the reference frequency doubles any nonzero gap in hertz. Then return to the whole chord.',
    rows:[
      ['equal-temperament','Twelve-tone equal temperament','Twelve equal frequency ratios span the octave. A transposed major third therefore keeps the same 400-cent width anywhere on this grid.','The major third is wider than a pure 5 to 4 third. Some harmonics that would line up now beat against each other.','Compare the 400-cent third against the two other tunings at A3.','Tune the score in twelve equal divisions of the octave. Preserve the reference pitch. Verify each semitone uses the twelfth root of two and each major third spans 400 cents.','12 TET equal tuning'],
      ['just-intonation','Just major triad','The frequencies of this triad follow a 4 to 5 to 6 ratio. The two selected upper harmonics meet at one frequency.','One fixed tuning cannot give every possible change of key the same pure relationships. Moving the root may require retuning.','In Two upper partials the two marks coincide and the frequency gap falls to zero.','Tune this sustained major chord to a 4 to 5 to 6 ratio. Keep the bass frequency. Check the fifth root harmonic equals the fourth harmonic of the third.','pure intervals just intonation'],
      ['pythagorean-tuning','Pythagorean major third','Four pure fifths reduced by two octaves give a major third with ratio 81 to 64. It is wider than the other thirds shown here.','Matching the fifth precisely leaves a larger gap between the chosen upper partials of the third.','The fifth stays at 3 to 2 as in the just chord. Follow the wider gap between the two markers.','Derive the third from four pure fifths. Keep the reference and reduce by two octaves. Verify 81 to 64 for the third and 3 to 2 for the fifth.']
    ],
    checks:'Compare actual oscillator frequencies at a shared reference pitch. Record the third and fifth in cents and inspect the two partial frequencies before comparing by ear.',
    arrange([m,root,audition,hold,bpm]){
      const rootHz=[110,220,440][root],freq=ratios[m].map(r=>r*rootHz);
      const q=score(bpm,hold*2,['A','C♯','E'],methods[m],'');
      q.frequencies=freq;q.ratios=ratios[m];
      q.partials=[freq[0]*5,freq[1]*4];q.gap=Math.abs(q.partials[1]-q.partials[0]);
      const pair=audition===2;
      if(pair)q.lanes=['A · fifth partial','C♯ · fourth partial'];
      else if(audition===1)q.lanes=['A','C♯'];
      const heard=pair?q.partials:freq.slice(0,audition?2:3);
      heard.forEach((hz,i)=>{
        const pitch=Math.round(69+12*Math.log2(hz/440));
        q.add(i,0,pitch,q.length-.07,pair?'sine':'bow',pair?.68:.72);
        q.notes.at(-1).hz=hz;
      });
      return q;
    },
    draw(k,s,v,t,state){
      const {head,foot,word,box,line,teal,rust,ink,gold}=k,q=g.score(s,v);
      head(s.title,'Reference   '+number(q.frequencies[0]));
      word('Tone',28,81,16,ink,650);
      word('Frequency',164,81,16,ink,650);
      word('Cents above A',374,81,16,ink,650);
      word('Ratio',605,81,16,ink,650);
      for(const [j,key] of ['A','C♯','E'].entries()){
        const y=95+40*j;
        box(25,y,670,36,j===1?'#e1ece5':'#e9e9de',6);
        word(key,40,y+25,19,ink,670);
        word(number(q.frequencies[j]),164,y+25,18,ink,580);
        word(cents(q.ratios[j]).toFixed(2),374,y+25,18,teal,650);
        word([['1','2^(4/12)','2^(7/12)'],['1','5 / 4','3 / 2'],['1','81 / 64','3 / 2']][v[0]][j],603,y+25,17,ink,580);
      }
      const x=45,range=620,max=30,p=x+range*q.gap/max;
      word('A · harmonic 5    '+number(q.partials[0]),27,261,17,teal,650);
      word('C♯ · harmonic 4    '+number(q.partials[1]),693,261,17,rust,650,'right');
      line([[x,299],[x+range,299]],'#92aaa2',3);
      for(let j=0;j<=3;j++){
        const point=x+j*range/3;
        line([[point,295],[point,308]],ink,1);
        word(j*10+' Hz',point,334,14,ink,560,'center');
      }
      line([[x,278],[x,299]],teal,5);line([[p,299],[p,314]],rust,5);
      if(q.gap>.05)line([[x,299],[p,299]],gold,4);
      word('Separation   '+number(q.gap),28,378,18,ink,690);
      word(['Full chord','A and C♯','Isolated partials'][v[2]],692,378,18,ink,600,'right');
      const beat=g.audio.beat(state);
      if(beat!=null)line([[27,395],[27+665*beat/q.length,395]],teal,4);
      foot(q.caption,'100 cents = one equal semitone');
    }
  });
})();
