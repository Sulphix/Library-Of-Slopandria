// Original two-seat card studies. Each press commits a slot or changes
// the composition of a deck. Positions stay fixed in the two-seat draft.
(() => {
  'use strict';
  const g=window.guide;
  const {board,range,sum,alphabet,random,shuffle,book,tone,milk,mint,peach,faded,sand,stone}=g.table;
  const sample=['OpenStax · Hypergeometric sampling without replacement','https://openstax.org/books/introductory-business-statistics-2e/pages/4-1-hypergeometric-distribution'];
  const card=(k,x,y,w,h,face,caption,accent,active=true)=>{
    k.tile(x,y,w,h,active?milk:faded,active?accent:'#ccd4cd');
    k.box(x+5,y+5,w-10,6,active?accent:stone,5);
    k.center(face,x+w/2,y+h*.54,Math.min(w*.33,31),active?accent:stone,w-10,710);
    k.center(caption,x+w/2,y+h*.84,Math.min(w*.19,17),active?k.ink:stone,w-8,610);
  };

  const value=(n,bonus)=>n===bonus?2*n:n;
  const isMine=(r,m,i)=>m===0||Math.floor(i/3)===r.pocket;
  board({
    group:'Drafting cards',question:'Should a rejected card go to the rival or stay available to me?',start:'pick-pass',selector:'Distribution',
    controls:['Deal seed/1 99','Double this rank/1 6'],defaults:[16,3],
    links:[['BoardGameGeek · Open drafting','https://boardgamegeek.com/boardgamemechanic/2041/open-drafting'],
      ['Wizards of the Coast · Taking and passing cards','https://magic.wizards.com/en/formats/booster-draft'],
      ['Wizards of the Coast · Draft versus a sealed pool','https://magic.wizards.com/en/news/feature/basics-booster-draft-2014-11-03']],
    heading:'Who can take the card you leave?',
    evidence:'Six numbered tiles are dealt once. The indicated rank pays double. A common display lets the rival take the best remaining value after you pick. With separate packets both select independently. The rival takes its highest value and breaks ties by first slot. The demonstration reveals both packets for inspection. Keeping private packets is a control with no draft between players.',
    experiment:'Find the rival’s strongest card. Can you take it directly, divert it by passing a packet, or never reach it? Change only the distribution and replay your slot choices. Check which become blocked.',
    rows:[
      ['open-draft','Open draft','Picking from a shared face-up supply scores a reward and removes it from the rival’s choices.','An early seat can take the best card before another player has any say.','Notice all six slots are initially available. Take the rival’s highest-value option.','Offer a common pool of visible cards. Keep the deal and scoring fixed. Verify that a taken card immediately disappears for both seats.','public market card denial'],
      ['sealed-pool','Private card pool','Keeping your own packet lets you plan around cards that will still be there next turn.','Here every card will eventually be used, so choosing the order cannot improve the final total.','Inspect the dividing line and look for the unchosen cards on the next turn.','Give each seat a fixed private pool. Preserve the same deal. Verify a rival pick cannot change another player’s remaining options.'],
      ['pick-pass','Pick and pass','You keep one card and send the rest away. Taking one card changes the options that arrive at the other seat next turn.','With only two players, passing a packet back can reveal exactly what the opponent took.','Watch the teal border switch packets after a pick.','Let both seats choose independently, then exchange the remaining cards. Preserve slot identities. Verify neither sees the new packet before both old choices are locked.','closed drafting passing hands']
    ],
    rules:{
      labels:range(6,i=>'Slot '+(i+1)),
      init:([,seed])=>({cards:shuffle([1,2,3,4,5,6],random(seed)),owner:range(6,()=>-1),scores:[0,0],pocket:0}),
      locked:(r,[m],i)=>r.owner[i]!==-1||!isMine(r,m,i),
      describe:(r,[m,,b])=>'Scores '+r.scores.join(' to ')+'. Available '+(r.cards.flatMap((x,i)=>r.owner[i]===-1&&isMine(r,m,i)?[(i+1)+' pays '+value(x,b)]:[]).join(', ')||'none'),
      step(r,[m,,b],i){
        r.owner[i]=0;
        const offered=range(6).filter(j=>r.owner[j]===-1&&(!m||!isMine(r,m,j)));
        const rival=offered.sort((x,y)=>value(r.cards[y],b)-value(r.cards[x],b))[0];
        r.owner[rival]=1;
        r.scores[0]+=value(r.cards[i],b);r.scores[1]+=value(r.cards[rival],b);
        if(m===2)r.pocket=1-r.pocket;
        return 'You took slot '+(i+1)+', rival took '+(rival+1);
      }
    },
    paint(k,r,[m,,bonus]){
      const {word,chip,box,center,label,note,foot,ink,teal}=k;
      label('Slot numbers stay in place',36,79,18,ink);
      word('Double rank  '+bonus,683,79,18,teal,650,'right');
      const boxes=m?2:1;
      for(let j=0;j<boxes;j++){
        const w=m?323:664,x=28+j*341,mine=!m||j===r.pocket;
        box(x,103,w,200,mine?mint:peach,13,mine?tone[0]:tone[1],1.7);
        center(!m?'Shared display':mine?'Your packet':m===2?'Rival packet  ·  will pass':'Rival packet  ·  stays',x+w/2,135,17,mine?tone[0]:tone[1],w-20);
      }
      r.cards.forEach((v,i)=>{
        const x=43+i*100+Math.floor(i/3)*40;
        const owner=r.owner[i];
        const fg=owner===-1?(isMine(r,m,i)?teal:tone[1]):tone[owner];
        card(k,x,153,93,123,v,owner===-1?'Pays '+value(v,bonus):owner?'Rival':'You',fg,owner===-1);
        chip(i+1,x+13,316,68,35,owner===-1?fg:faded,owner===-1?milk:stone,18);
      });
      note(r.n===3?'All six cards scored':['Choose before the rival','Pick one, keep the rest','Pick one, pass the rest'][m],385);
      foot('You  '+r.scores[0],'Rival  '+r.scores[1]);
    }
  });

  // Probability of at least one mark is one minus drawing blanks throughout.
  const odds=(good,blank,n)=>{
    let miss=1;
    for(let i=0;i<n;i++)miss*=Math.max(0,blank-i)/(good+blank-i);
    return 1-miss;
  };
  g.markOdds=odds;
  const percent=p=>(100*p).toFixed(1)+'%';
  const shift=([m])=>[[1,0],[0,-1],[1,-1],[0,1]][m];
  const canEdit=(r,v)=>{
    const [a,b]=shift(v);
    return r.edits<5&&r.blank+b>=0&&r.good+r.blank+a+b>=v[2];
  };
  board({
    group:'Changing a deck',question:'How do I make a key card show up more often?',start:'deck-thinning',selector:'Edit',
    controls:['Opening deck/8 14/ cards','Hand size/2 5/ cards'],defaults:[10,4],
    links:[['ROK Games · Designer notes on removing cards','https://www.rok-games.com/post/designer-notes-itm-4-removing-cards-in-deck-building'],sample],
    heading:'Count targets and total cards separately',
    evidence:'Two marked cards start in a deck of blanks. The first bar gives the exact chance of seeing at least one mark in a hand drawn without replacement. The second forecasts a single edit. Each sample begins with the entire deck shuffled anew. The fixed teaching sequence lets you replay a trial. The trial allows five edits, keeping at least one full hand.',
    experiment:'With ten cards and four drawn, compare the starting 66.7% with adding a mark, removing a blank or converting a blank. Deal samples. Changing the deck clears earlier sample totals.',
    rows:[
      ['deck-building','Adding a target card','Adding one desired card raises its count, but also makes the deck bigger. Both changes matter for the next hand.','The deck can take longer to cycle even as a particular opening improves.','Edit once. Count the new marked card and the new slot.','Add a desired card to the playable deck. Keep the hand size and previous contents. Compare the exact opening probability and sampled results before and after the edit.'],
      ['deck-thinning','Deck thinning','Removing an unwanted card makes each remaining mark a larger fraction of the available draws.','There is less improvement when most hands already contain a mark. A shrinking deck also runs out sooner.','Only the blank count falls. Compare the change with adding a second copy.','Remove one non-target card. Keep target count and hand size fixed. Verify the deck never drops below the legal hand size and compare the next-hand odds.','trash remove weak cards'],
      ['card-upgrade','Card conversion','Changing a blank into a mark improves the target count without lengthening the deck.','Replacing a useful support card can break a combination even as the target becomes easier to find.','The number of slots stays constant while one dot turns into a star.','Convert one card into a target in place. Preserve deck length and hand size. Verify only the intended card changes and count hands with a target.'],
      ['deck-dilution','Deck dilution','An extra off-target card competes for a slot. The desired cards stay in the deck, yet become less reliable.','A card that looks like filler in this single-target test could enable a different winning line.','Add two blanks. Watch the probability fall with no change in mark count.','Add one off-target card. Preserve the original copies and draw count. Check that draws remain without replacement and compare opening consistency.']
    ],
    rules:{
      labels:['Edit deck','Deal hand','Deal 50'],
      init:([,n])=>({good:2,blank:n-2,edits:0,samples:0,hits:0,hand:[]}),
      locked:(r,v,i)=>!i&&!canEdit(r,v),
      describe:(r,v)=>r.good+' marks, '+r.blank+' blanks. At least one mark in '+percent(odds(r.good,r.blank,v[2]))+' of hands. '+r.hits+' of '+r.samples+' samples.',
      step(r,v,i){
        if(!i){
          const [a,b]=shift(v);r.good+=a;r.blank+=b;r.edits++;
          r.hits=r.samples=0;r.hand=[];
          return 'Edited '+r.edits+' of 5';
        }
        const deck=range(r.good+r.blank,j=>+(j<r.good));
        for(let t=0;t<(i===1?1:50);t++){
          const next=random(37813+Math.imul(++r.samples,2654435761));
          r.hand=shuffle(deck.slice(),next).slice(0,v[2]);
          r.hits+=Number(r.hand.includes(1));
        }
        return sum(r.hand)+' marked in the last hand';
      }
    },
    paint(k,r,v){
      const {label,word,box,chip,center,foot,gold,ink,teal,note}=k;
      const n=r.good+r.blank,w=654/n,[a,b]=shift(v);
      label('Deck   ·   '+r.good+' marks in '+n+' cards',33,80,19,ink);
      word('Draw '+v[2],681,80,18,ink,600,'right');
      range(n,j=>chip(j<r.good?'★':'·',34+w*j,96,w-4,56,j<r.good?gold:faded,ink,17));
      const bar=(y,text,p,fill)=>{
        label(text,35,y+22,18,ink);
        box(196,y,383,30,faded,6);
        box(196,y,p*383,30,fill,6);
        word(percent(p),681,y+23,21,ink,680,'right');
      };
      bar(174,'Now',odds(r.good,r.blank,v[2]),teal);
      if(canEdit(r,v))bar(223,['Add ★','Remove blank','Blank → ★','Add blank'][v[0]],odds(r.good+a,r.blank+b,v[2]),tone[2]);
      else label('Edit limit reached',35,247,18,stone);
      label('Last hand',34,310,17,ink);
      range(v[2],i=>chip(!r.hand.length?'?':r.hand[i]?'★':'·',191+74*i,273,66,59,r.hand[i]?gold:milk,ink,21));
      note('One mark or more   ·   everything returns before the next deal',375);
      foot('Sample hits  '+r.hits+' of '+r.samples,'Edits  '+r.edits+' of 5');
    }
  });
})();
