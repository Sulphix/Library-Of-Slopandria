// The same arrangement of tokens can reward very different next moves.
(() => {
  'use strict';
  const g=window.guide;
  const {board,range,sum,alphabet,signed,book,elements,tone,milk,mint,peach,faded,sand,stone}=g.table;
  function region(m,seats,worth){
    return seats.map(n=>{
      if(!n)return 0;
      if(m===0)return worth;
      if(m===2)return n*2>sum(seats)?worth:0;
      if(seats.filter(q=>q===n).length>1)return 0;
      const better=seats.filter(q=>q>n).length;
      return better===0?worth:m===3&&better===1?worth/2:0;
    });
  }
  g.areaPayout=region;
  const ratings=([,worth])=>[worth,4,2];
  function total(v,tokens){
    const awarded=tokens.map((seats,j)=>region(v[0],seats,ratings(v)[j]));
    return range(3,i=>sum(awarded.map(row=>row[i])));
  }
  board({
    group:'Holding territory',question:'How much influence do I need to control a region?',start:'area-plurality',selector:'Influence',
    controls:['Value of island A/5 9','Your markers/3 7'],defaults:[6,5],
    links:[['The Game Genome Project · Area control and majority scoring','https://boardgamegeek.com/blog/104/blogpost/7856/a-disambiguation-of-area-control'],
      ['OpenStax · Plurality versus majority','https://openstax.org/books/contemporary-mathematics/pages/11-1-voting-methods'],book],
    heading:'Presence, the outright lead and more than half are different tests',
    evidence:'You place teal markers while the red and blue counts stay fixed. Each island is scored separately. A tied position pays nothing in the two ranking rules. Second place pays half the value only to a sole runner-up behind one leader. Presence pays the full amount to each occupied color. The total is a live snapshot, so a held island is never paid twice.',
    experiment:'Place three on A. The counts are 3, 2 and 1. Compare a lead with a strict majority. Add a fourth marker and check which rules change. Start over and try to score with just one marker at each island.',
    rows:[
      ['area-presence','Presence scoring','One marker is enough to earn the location’s value. Several factions can score the same place.','Additional markers do nothing once a team has a presence, leaving no direct reason to contest a crowded region.','Spread the first three markers across the islands.','Award each faction its presence value once per region. Retain regional values. Verify multiple factions can score and extra markers do not score again.'],
      ['area-plurality','Area plurality','Holding more markers than any one rival gives a sole lead, even when opponents together match or exceed your strength.','A small group can lead a divided region. Equal leaders require an explicit tie rule.','Compare three teal markers with red two and blue one.','Award each region to its unique highest count. Keep marker totals fixed. Verify a lead with half the markers and no payout for tied first.','area majority influence'],
      ['area-majority','Strict area majority','A faction must exceed the combined count of all other factions. A lead over each rival alone is insufficient.','Several regions can end unclaimed, reducing the rewards available.','On A compare three markers with four.','Require a faction to hold more than half of all markers in the region. Preserve regional values. Check exactly half, one above and an empty region.'],
      ['runner-up','Second-place reward','Paying a smaller amount for second place gives a trailing faction a reason to remain in a contested area.','An equal count for second can deny both tied players a reward under this rule.','After taking first place on A, see whether red still scores.','Add a half-value reward for a sole runner-up. Keep full value for a unique leader. Verify tied positions and empty factions earn nothing.']
    ],
    rules:{
      labels:['Island A','Island B','Island C'],
      init:()=>({tokens:[[0,2,1],[0,1,1],[0,0,1]]}),
      locked:(r,v)=>r.n===v[2],
      describe:(r,v)=>'Scores '+total(v,r.tokens).join(', ')+'. '+r.tokens.map((p,i)=>alphabet(i)+' counts '+p.join('/')).join(', '),
      step(r,v,i){r.tokens[i][0]++;return 'Placed on '+alphabet(i)}
    },
    paint(k,r,v){
      const {word,label,center,box,line,oval,disc,foot,note,ink,teal}=k;
      box(27,65,667,240,'#d7e8e5',13);
      const points=ratings(v);
      r.tokens.forEach((seats,i)=>{
        const x=144+216*i,y=179;
        const coast=range(22,j=>{
          const a=j*Math.PI/11,t=.92+.055*Math.sin(i+5*a)+.034*Math.cos(8*a-i);
          return [x+101*Math.cos(a)*t,y+105*Math.sin(a)*t];
        });
        coast.push(coast[0]);
        line(coast,'#9bbaa8',4,'#e7d8aa');
        center(alphabet(i)+'   ·   '+points[i]+' pts',x,y-50,18,ink);
        seats.forEach((n,j)=>{
          const left=x-51+51*j;
          disc(n,left,y,21,tone[j]);
          center(['You','Red','Blue'][j],left,y+44,14,ink);
        });
        const pay=region(v[0],seats,points[i]),next=region(v[0],[seats[0]+1,seats[1],seats[2]],points[i]);
        center('You   '+pay[0]+(r.n<v[2]?' → '+next[0]:''),x,293,17,ink);
      });
      const totals=total(v,r.tokens);
      note(r.n<v[2]?'Your points here, now → after one more marker':'All markers placed',342);
      range(v[2],i=>oval(360+34*(i-(v[2]-1)/2),375,11,11,i<v[2]-r.n?teal:faded));
      foot('You  '+totals[0],'Red  '+totals[1]+'    ·    Blue  '+totals[2]);
    }
  });

  function sets(m,counts){
    switch(m){
      case 0:return sum(counts.map(n=>n*(n+1)/2));
      case 1:return sum(counts.map(n=>{const t=Math.min(4,n);return t*(9-t)/2}));
      case 2:return sum(counts.map(n=>5*Math.floor(n/2)));
      case 3:return 9*Math.min(...counts);
    }
  }
  const increment=(v,counts,i)=>sets(v[0],counts.map((n,j)=>n+Number(i===j)))-sets(v[0],counts);
  g.setPayout=sets;
  board({
    group:'Collecting sets',question:'Should I keep taking copies or complete a varied set?',start:'complete-set',selector:'Pay for',
    controls:['Picks/4 8','Starting A copies/0 3'],defaults:[6,2],
    links:[['BoardGameGeek · Set collection','https://boardgamegeek.com/boardgamemechanic/2004/set-collection'],book],
    heading:'Read what the next item adds to the total',
    evidence:'Take one stamp per pick. B begins with one copy and C with none. Here the increasing schedule adds 1, 2, 3 and so on within a type. The diminishing one adds 4, 3, 2, 1, then zero. A nonoverlapping pair pays five. A complete trio of different stamps pays nine. Each rule includes the starting collection.',
    experiment:'Start with two A stamps and one B. Compare the next values of A, B and C. Take C twice. When does its second copy complete something? Try to beat your previous score using the same six picks.',
    rows:[
      ['increasing-sets','Increasing set rewards','Each additional copy pays more than the previous one. Concentrating on a type raises the value of continuing with it.','An early lead can make the rest of the choices obvious.','Collect A repeatedly and read the rising right-hand number.','Award increasing marginal points for copies of a type. Keep picks and starting stocks fixed. Check totals against one plus two plus three for three copies.'],
      ['diminishing-sets','Diminishing set rewards','The next copy pays less than the last. A first copy of another type can become the better pick.','After every type reaches its cap, further choices stop mattering.','Compare the next value for A with the first C.','Reduce marginal points within each type to a floor of zero. Preserve the number of picks. Verify no negative value after the cap.'],
      ['pair-scoring','Nonoverlapping pairs','Every second matching stamp completes a pair. An unpaired stamp can be worth nothing now but enable a future reward.','Counting all possible pairs would reuse individual stamps and inflate the total.','Look at odd counts and their next values.','Score complete disjoint pairs. Keep leftover singletons. Verify three copies pay for one pair and four copies pay for two.'],
      ['complete-set','Complete varied sets','Each set spends one item of every type. The least common type limits the number of complete sets.','Extra copies of plentiful types can be worthless unless the missing type remains available.','Take C, then inspect which type is now scarce.','Count one of each required type per set. Keep surplus items. Check the total against the lowest category count before and after a completion.']
    ],
    rules:{
      labels:['Take A','Take B','Take C'],init:([,,a])=>({counts:[a,1,0]}),
      locked:(r,v)=>r.n===v[1],
      describe:(r,v)=>'Held '+r.counts.join(', ')+'. Score '+sets(v[0],r.counts)+(r.n===v[1]?'':'. Next values '+range(3,i=>increment(v,r.counts,i)).join(', ')),
      step(r,v,i){const delta=increment(v,r.counts,i);r.counts[i]++;return alphabet(i)+' added '+delta}
    },
    paint(k,r,v){
      const {center,label,word,tile,box,foot,note,ink}=k;
      label('Collection',38,82,18,ink);
      range(v[1],j=>k.oval(360+32*(j-(v[1]-1)/2),76,10,10,j<r.n?k.teal:faded));
      word(r.n===v[1]?'Final':'Next pick',678,82,18,ink,640,'right');
      r.counts.forEach((count,i)=>{
        const y=99+73*i;
        tile(34,y,650,61);
        k.disc(alphabet(i),69,y+30,20,tone[i]);
        range(count,j=>{
          const x=114+j*40;
          box(x,y+11,34,40,tone[i],4);
          center(['★','◆','●'][i],x+17,y+37,16,milk);
        });
        word(r.n===v[1]?'× '+count:signed(increment(v,r.counts,i)),661,y+39,22,tone[i],710,'right',75);
      });
      note(['Each copy pays one more','4, 3, 2, 1 then 0 per type','Five points for each matching pair','Nine points per A + B + C'][v[0]],363);
      foot('Total  '+sets(v[0],r.counts),'Picks  '+r.n+' of '+v[1]);
    }
  });

  // Simulate the next pose with the same function that actually scores it.
  function pose([m,base,cap],previous,next){
    const chain=next===2?0:m===2&&next===previous.pose?1:Math.min(cap,previous.chain+1);
    const points=chain?(m===0?base+chain-1:base*chain):0;
    return {pose:next,chain,points,total:previous.total+points};
  }
  board({
    group:'Style and streak scoring',question:'How can I reward variety without asking players to memorize a long sequence?',start:'variety-combo',selector:'Style bonus',
    controls:['Base points/2 6','Chain cap/2 6'],defaults:[3,4],
    links:[['Game Developer · Style meters and score multipliers','https://www.gamedeveloper.com/design/style-meters-and-play-aesthetics-in-death-of-a-wish'],
      ['Williams and colleagues · Risk and reward over a streak','https://gamestudies.org/1101/articles/williams_nesbitt_eidels_elliott']],
    heading:'Hold the performance still and change what counts as a chain',
    evidence:'Choose a step or a turn in an eight-beat routine. Missing scores zero and resets the chain. A new success begins at one. Flat growth adds one point per extra link. The other rules multiply the base points by the current chain, capped at the chosen length. The variety rule starts a new chain on an immediate repeat. This exercise scores poses and does not judge timing.',
    experiment:'Compare three Steps followed by a Turn with alternating poses. Then insert a Miss. Watch whether earlier points stay banked and when the next successful pose returns to the base score.',
    rows:[
      ['additive-streak','Additive streak bonus','A fixed extra point for each additional link rewards consistency without scaling the bonus by the base value.','The same small bonus can become unimportant when base scores grow large.','Raise base points. The difference between the first two hits stays one.','Add a fixed amount per consecutive success, up to a cap. Preserve base points and check a miss resets the next success to its starting value.'],
      ['chain-multiplier','Chain multiplier','Multiplying a successful action by the current chain makes later successes more valuable.','A single break near the cap can cost much more future score than an early break.','Compare repeated Steps with a miss after the third pose.','Multiply each success by its current capped chain length. Keep base value and past awards unchanged. Verify the cap and the first action after a miss.'],
      ['variety-combo','Variety multiplier','Changing poses keeps the chain growing. An immediate repeat starts at the base again, making a familiar high-value move less dominant.','With only two choices, alternating can replace one repetitive strategy with another.','Try Step twice, then alternate Step and Turn.','Grow a multiplier only when the successful action differs from the previous one. Preserve total past points. Verify that repeating restarts at one while missing clears the chain.']
    ],
    rules:{
      labels:['Step','Turn','Miss'],init:()=>({last:{pose:-1,chain:0,points:0,total:0},beats:[]}),
      locked:r=>r.n===8,
      describe:(r,v)=>'Total '+r.last.total+'. Chain '+r.last.chain+'. '+(r.n===8?'Routine complete':'Next Step '+pose(v,r.last,0).points+', Turn '+pose(v,r.last,1).points),
      step(r,v,i){r.last=pose(v,r.last,i);r.beats.push(r.last);return 'Earned '+r.last.points}
    },
    paint(k,r,v){
      const {label,center,box,chip,foot,note,ink,gold}=k;
      const example=[0,0,1,0,1,0,1,2],shows=r.beats.slice();
      for(let j=shows.length;j<8;j++)shows.push(pose(v,shows.at(-1)||r.last,example[j]));
      label('Points per beat     ·     Pale bars preview one continuation',34,79,17,ink);
      const scale=143/Math.max(1,...shows.map(b=>b.points));
      shows.forEach(({pose:p,chain,points},j)=>{
        const x=35+j*82,h=scale*points;
        const color=j<r.n?tone[p]:p===0?mint:p===1?peach:faded;
        box(x,263-h,70,Math.max(h,2),color,6);
        center(points,x+35,252-h,19,ink);
        chip(['Step','Turn','Miss'][p],x,275,70,41,color,j<r.n?milk:ink,17);
        center(chain,x+35,347,16,stone);
      });
      note('Lower numbers show chain length   ·   cap '+v[2],384);
      foot('Earned  '+r.last.total,'Beats  '+r.n+' of 8');
    }
  });
})();
