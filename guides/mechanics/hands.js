// Inspect legal replies, blocked chains and exact targets using small hands.
(() => {
  'use strict';
  const g=window.guide;
  const {board,range,sum,alphabet,tone,milk,mint,peach,faded,sand,stone}=g.table;
  const uri='https://www.pagat.com/';
  const trick=['Pagat · Trick-taking games',uri+'class/trick.html'];
  const management=['BoardGameGeek · Hand management','https://boardgamegeek.com/boardgamemechanic/2040/hand-management'];
  const slots=n=>range(n,i=>'Play '+(i+1));
  const color=id=>tone['ABCD'.indexOf(id[0])]||'#644683';
  function rack(k,list,available,tag,y=169){
    const w=664/list.length;
    list.forEach((face,i)=>{
      const x=28+i*w+4,w0=w-8;
      k.tile(x,y,w0,132,!face?faded:available(i)?milk:sand);
      k.center(i+1,x+w0/2,y+26,16,stone);
      k.center(face||'—',x+w0/2,y+72,Math.min(w0/2,36),face?color(face):stone,w0-9);
      k.chip(tag(i),x+6,y+89,w0-12,35,face&&available(i)?k.teal:faded,face&&available(i)?milk:stone,16);
    });
  }
  const short=(list,predicate)=>list.flatMap((f,i)=>f?[String(i+1)+' '+f+(predicate(i)?' available':' locked')]:[]).join(', ');
  const hand=['A5','B4','C6','A8','B5','B7'];
  const rank=c=>Number(c.slice(1));
  const accepts=(m,last,c)=>!!c&&[
    c[0]===last[0]||rank(c)===rank(last),
    rank(c)>rank(last),
    Math.abs(rank(c)-rank(last))===1
  ][m];
  function longest(m,last,list){
    let best=0;
    for(const [i,c] of list.entries())if(accepts(m,last,c)){
      const copy=list.slice();copy[i]=null;
      best=Math.max(best,1+longest(m,c,copy));
    }
    return best;
  }
  board({
    group:'Legal card chains',question:'Why does a legal card leave me with no next move?',start:'climbing',selector:'Legal move',
    controls:['Opening rank/3 6','Hand size/4 6/ cards'],defaults:[4,6],
    links:[['Pagat · Matching the preceding card',uri+'class/match.html'],['Pagat · Climbing games',uri+'climbing/'],
      ['CardgamesHub · Adjacent ranks in Golf Solitaire','https://cardgameshub.com/knowledge-center/golf-solitaire-card-game-rules/']],
    heading:'A legal move changes what can be played next',
    evidence:'Each face shows a suit letter and a rank. Play one card onto a single open card to change the next requirement. These are short solitaire studies of three restrictions. There is no draw pile or passing. Two decks can supply identical faces. The longest path checks all remaining legal sequences, with no wrap at the ends.',
    experiment:'Open on A4. Compare starting with A8 versus A5. Undo to try each start without changing the hand. Change the legal move selector and observe which parts of your history become blocked.',
    rows:[
      ['rank-or-suit','Match rank or suit','Allowing a match on either feature makes a card that shares two different neighbors a useful bridge.','Spending the bridge early can strand the rest of the hand.','A5 matches the suit of A4. B4 matches its rank.','Let a move match either the prior rank or suit. Keep the deal unchanged. Verify two single-feature matches and reject a card matching neither.','shedding cards'],
      ['climbing','Climbing ranks','Requiring a strictly higher card closes off lower ranks. Saving a high card can leave more plays available.','Playing the highest card can end the chain while many cards still remain.','Play A8 and check how many additional moves are possible.','Require each new single card to beat the previous rank. Preserve the hand and ignore suits. Verify equality is rejected and the maximum stops further plays.'],
      ['adjacent-rank','Adjacent rank','Moving one rank up or down creates narrow links that can be used in either direction.','A missing intermediate rank disconnects a whole section unless another rule supplies a bridge.','After A5, compare B4 with C6 and inspect the new longest path.','Allow rank differences of exactly one. Preserve the cards and forbid wraparound. Test both directions, a gap of two and an end rank.']
    ],
    rules:{
      labels:slots(6),
      init:([,n,size])=>({list:hand.slice(0,size),last:'A'+n,log:['A'+n]}),
      locked:(r,[m],i)=>!accepts(m,r.last,r.list[i]),
      describe:(r,[m])=>'Top '+r.last+'. '+short(r.list,i=>accepts(m,r.last,r.list[i]))+'. Possible further plays '+longest(m,r.last,r.list),
      step(r,v,i){r.last=r.list[i];r.log.push(r.last);r.list[i]=null;return 'Played '+r.last}
    },
    paint(k,r,[m,,size]){
      const {center,chip,label,foot,ink,note}=k;
      label('Chain so far',34,83,18,ink);
      r.log.forEach((v,i)=>chip(v,35+i*93,101,78,43,color(v)));
      rack(k,r.list,i=>accepts(m,r.last,r.list[i]),i=>!r.list[i]?'Used':accepts(m,r.last,r.list[i])?'Legal':'Blocked');
      const more=longest(m,r.last,r.list);
      note(r.n===size?'Hand cleared':!more?'No legal reply. Undo a move to try another route.':
        ['Share a suit or a rank with ','Play any rank above ','One rank up or down from '][m]+r.last,363);
      foot('Cards played  '+r.n+' of '+size,'Most extra plays  '+more);
    }
  });

  // Starting A4 is fixed. A wildcard may stand for any single missing face.
  const offer=['B4','C4','D4','A3','A5','A6','★'];
  function fits(m,pick){
    const known=pick.filter(x=>x!=='★');
    if(!m)return known.every(c=>rank(c)===4);
    return known.every(c=>c[0]==='A')&&Math.max(...known.map(rank))-Math.min(...known.map(rank))<pick.length;
  }
  function completions(m,n,pick,remaining){
    if(n===pick.length)return +fits(m,pick);
    return sum(remaining.map((v,i)=>v?completions(m,n,[...pick,v],remaining.slice(i+1)):0));
  }
  board({
    group:'Melds and wildcards',question:'Can one wild card fill the gap in a sequence?',start:'suit-run',selector:'Meld',
    controls:['Cards needed/3 4','Wildcard/Off,Available'],defaults:[4,1],
    links:[['Pagat · Sets, runs and melding',uri+'rummy/rummy.html'],['Pagat · Jokers and substitutions',uri+'rummy/hand.html'],management],
    heading:'Separate the accepted combination from the order cards were taken',
    evidence:'Start with A4. Add cards in any order to complete one group. Letters are suits. A star may stand for one missing card, subject to the same rank and suit rule as an ordinary card. The forecast counts unordered sets of remaining physical cards that would succeed. It counts a particular star once even when several substitutions work.',
    experiment:'For four cards, take A6 and A3. The run can be closed by A5 or the star. Disable the wildcard and check how many completions remain. Reset and compare the rank set.',
    rows:[
      ['rank-set','Rank set','The number repeats while the suits differ. Several cards that look unrelated by color can finish the same set.','Requiring different suits caps a natural set at four in this example.','Pick B4. Check how many four-card sets still fit.','Count equal-rank groups with distinct suits. Retain the same hand and allow one optional wildcard. Test a valid set and reject a mixed rank.'],
      ['suit-run','Suited run','Neighboring ranks of the same suit make a sequence. One wildcard can repair an internal gap.','The right numbers in another suit will not complete the run. One star cannot cover two holes.','Take A6 before A5. Look for an internal gap that can still close.','Accept a consecutive sequence in one suit, independent of pick order. Keep the target length fixed. Check a shuffled run, a one-gap wildcard and a mismatched suit.','meld straight sequence joker']
    ],
    rules:{
      labels:range(7,i=>'Take '+offer[i]),
      init:([,,joker])=>({list:offer.slice(0,6+joker),pick:['A4']}),
      locked:(r,[,n],i)=>r.pick.length===n||!r.list[i],
      describe:(r,[m,n])=>'Held '+r.pick.join(', ')+'. Valid completions '+completions(m,n,r.pick,r.list),
      step(r,[m,n],i){
        r.pick.push(r.list[i]);r.list[i]=null;
        return r.pick.length===n?(fits(m,r.pick)?'Meld complete':'No match'):'';
      }
    },
    paint(k,r,[m,n]){
      const {chip,label,note,foot,ink}=k;
      label(m?'One suit in sequence':'One rank in distinct suits',35,80,19,ink);
      range(n,i=>chip(r.pick[i]||'?',35+115*i,95,101,49,r.pick[i]?color(r.pick[i]):faded,r.pick[i]?milk:stone));
      const remaining=r.list.map((v,i)=>!v||r.pick.length===n?0:
        completions(m,n,[...r.pick,v],r.list.filter((_,j)=>i!==j)));
      rack(k,r.list,i=>remaining[i]>0,i=>!r.list[i]?'Used':r.pick.length===n?'Done':remaining[i]?'Fits':'Dead end');
      const count=completions(m,n,r.pick,r.list);
      note(r.pick.length===n?(count?'Meld complete':'Invalid group. Undo and try another card.'):count?'Choose '+(n-r.pick.length)+' more.'+(r.list.includes('★')?' The star can replace one card.':''):'No completion remains. Undo a choice.',358);
      foot('Held  '+r.pick.length+' of '+n,'Valid completions  '+count);
    }
  });

  // A scripted lead keeps the order of challenges independent of who wins.
  const follows=(m,lead,hand,i)=>!!hand[i]&&(m===0||hand[i][0]===lead[0]||!hand.some(c=>c&&c[0]===lead[0]));
  const beats=(m,lead,c)=>m===2&&c[0]==='C'&&lead[0]!=='C'||(m===0||c[0]===lead[0])&&rank(c)>rank(lead);
  board({
    group:'Taking a trick',question:'Why can’t I play my strongest card on this turn?',start:'follow-suit',selector:'Resolution',
    controls:['First lead/3 8','Your high A/5 9'],defaults:[6,8],
    links:[trick,['Pagat · Following suit and playing trumps',uri+'exact/truf.html'],management],
    heading:'First ask what is legal, then ask what wins',
    evidence:'One trick contains the rival lead and your reply. The rival always leads here so different choices face identical cards. Paired packs permit equal ranks. Ties go to the lead. In both suit-based rules, follow the lead suit when possible. Only in the trump version does a C win against another suit when you cannot follow.',
    experiment:'Play A3 against A6. The next lead is B5 and your hand has no B. Try C1 under both suit rules. Undo and check which replies were forbidden on the first trick.',
    rows:[
      ['high-card','Highest rank wins','Removing suit obligations lets any card compete immediately. A high card can be saved for a stronger lead.','When all suits are interchangeable, some reasons to track an opponent’s hand disappear.','Notice all four cards can be used on the opening lead.','Permit any reply and compare ranks only. Preserve the deal and lead order. Verify an off-suit win and a tie awarded to the lead.'],
      ['follow-suit','Follow suit','Requiring the same suit narrows your legal replies. Showing a different suit reveals that you had none left.','A strong off-suit card cannot win here even when it is the only legal discard.','Compare the first A lead with the following B lead.','Constrain replies to the led suit when held. Preserve turn order. Check that failing to follow is blocked and an off-suit discard is legal when void.'],
      ['trump','Trump suit','A trump can beat a higher card in the led suit when you are free to play it. Keeping a low trump can therefore matter.','Trump strength alone does not remove a requirement to follow suit.','Try C1 against B5, then check whether C1 is legal against the opening A.','Give a designated suit priority when played legally. Keep the follow-suit obligation. Verify a low trump against a high lead and a blocked trump while holding the led suit.']
    ],
    rules:{
      labels:slots(4),
      init:([,lead,high])=>({leads:['A'+lead,'B5','B8','A2'],list:['A3','A'+high,'C1','C9'],history:[],wins:0}),
      locked:(r,[m],i)=>r.n===4||!follows(m,r.leads[r.n],r.list,i),
      describe:(r,[m])=>r.n===4?'Won '+r.wins+' tricks':'Lead '+r.leads[r.n]+'. '+short(r.list,i=>follows(m,r.leads[r.n],r.list,i)),
      step(r,[m],i){
        const c=r.list[i],lead=r.leads[r.n-1],won=beats(m,lead,c);
        r.list[i]=null;r.wins+=Number(won);r.history.push(won);
        return c+' against '+lead+(won?' won':' lost');
      }
    },
    paint(k,r,[m]){
      const {label,chip,note,foot,ink}=k,lead=r.leads[r.n];
      label('Scripted leads   ·   gold is next',34,84,17,ink);
      r.leads.forEach((l,i)=>{
        if(i===r.n)k.box(31+164*i,96,152,52,k.gold,8);
        chip(l+(i<r.n?(r.history[i]?'  ✓':'  ×'):''),35+164*i,100,144,44,i<r.n?faded:milk,color(l),20);
      });
      const legal=i=>r.n<4&&follows(m,lead,r.list,i);
      rack(k,r.list,legal,i=>!r.list[i]?'Used':!legal(i)?'Blocked':beats(m,lead,r.list[i])?'Wins':'Loses');
      note(r.n===4?'All four tricks resolved':['Any suit, highest rank wins','Follow suit when held   ·   no trump','Follow suit when held   ·   C is trump'][m],359);
      foot('Won  '+r.wins+' of '+r.n,'Remaining  '+(4-r.n));
    }
  });

  // Enumerate all remaining hand orders. A mark means the final count is possible.
  const permits=(mode,goal,wins)=>[wins>=goal,wins===goal,wins<=goal][mode];
  function attainable(leads,list,wins){
    if(!leads.length)return new Set([wins]);
    const totals=new Set();
    list.forEach((v,i)=>{
      if(!v)return;
      const next=list.slice();next[i]=0;
      for(const n of attainable(leads.slice(1),next,wins+Number(v>leads[0])))totals.add(n);
    });
    return totals;
  }
  board({
    group:'Trick contracts',question:'When is winning one more round a mistake?',start:'exact-bid',selector:'Target',
    controls:['Bid/1 3/ tricks','Final lead/1 9'],defaults:[2,9],
    links:[trick,['Pagat · Exact bidding',uri+'exact/'],['Pagat · Contracts with upper and lower bounds',uri+'auctionwhist/skruuvi.html']],
    heading:'Keep the contest fixed while changing its objective',
    evidence:'Play one numbered card against each scripted lead. Higher wins, ties lose. The bid applies to your final trick count. Gold outlines show acceptable totals. Solid tokens mark reachable totals after considering every remaining play order. These figures express possibility, not the probability of winning against a human player.',
    experiment:'With bid two and last lead nine, play 4, 8, 6, 2. Compare the three objectives for the same three wins. Undo the third card and try to finish on two.',
    rows:[
      ['minimum-contract','Minimum contract','Once the required number of tricks is secured, extra wins do not undo the contract.','A binary target gives no extra reward for exceeding it.','Watch the outlined range from the bid upward.','Require at least the bid number of successes. Preserve legal moves. Verify a result below, on and above the threshold.'],
      ['exact-bid','Exact bid','An exact count turns losing a trick into a useful action after the target is reached.','One forced extra win can make the contract impossible even if the player is ahead.','Win the first two tricks. Look for a way to lose both remaining ones.','Require exactly the declared number of tricks. Keep normal trick resolution. Check both overshoot and undershoot against the same target.'],
      ['avoid-tricks','Avoidance contract','An upper bound makes avoiding penalty tricks valuable. Saving low cards provides a way to duck later high leads.','If a remaining trick cannot be lost, the player may be committed to failure before the last turn.','Compare the outlined totals with the filled ones after each card.','Accept at most the bid number of tricks. Preserve the lead order. Test zero, exact limit and limit plus one.','misère contract']
    ],
    rules:{
      labels:['Play 2','Play 4','Play 6','Play 8'],
      init:([,,last])=>({leads:[3,7,5,last],list:[2,4,6,8],wins:0}),
      locked:(r,v,i)=>!r.list[i],
      describe:r=>r.n===4?'Final wins '+r.wins:'Face '+r.leads[r.n]+'. Reachable totals '+[...attainable(r.leads.slice(r.n),r.list,r.wins)].sort().join(', '),
      step(r,[m,bid],i){
        const won=r.list[i]>r.leads[r.n-1];r.wins+=Number(won);r.list[i]=0;
        return r.n===4?(permits(m,bid,r.wins)?'Contract met':'Contract missed'):won?'Won a trick':'Lost a trick';
      }
    },
    paint(k,r,[m,bid]){
      const {label,chip,disc,note,foot,ink,gold,teal}=k;
      label('Leads',37,107,19,ink);label('Your cards',37,178,19,ink);
      r.leads.forEach((c,i)=>{
        chip(c,186+126*i,73,109,48,r.n===i?gold:i<r.n?faded:milk,ink);
        chip(r.list[i]||'–',186+126*i,145,109,48,r.list[i]?teal:faded);
      });
      label('Filled = reachable     ·     Gold ring = acceptable',36,245,18,ink);
      const totals=attainable(r.leads.slice(r.n),r.list,r.wins);
      range(5,j=>{
        const x=100+j*130;
        if(permits(m,bid,j))k.oval(x,300,33,33,null,gold,5);
        disc(j,x,300,27,totals.has(j)?teal:faded,totals.has(j)?milk:stone);
      });
      note(['At least','Exactly','At most'][m]+' '+bid+'    ·    '+([...totals].some(n=>permits(m,bid,n))?r.n===4?'Contract met':'Still possible':'Out of reach'),380);
      foot('Won  '+r.wins+' of '+r.n,'Remaining  '+(4-r.n));
    }
  });
})();
