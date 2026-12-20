// Exact enumerations and simulated rolls share the scoring functions. A
// potential bonus die is reserved even when a rule ignores it, for replay.
(() => {
  'use strict';
  const g=window.guide;
  const {board,range,sum,random,milk,mint,peach,faded,sand,stone,tone}=g.table;
  const foundry=['Foundry Virtual Tabletop · Rerolls, explosions and counting successes','https://foundryvtt.com/article/dice-modifiers/'];
  const percent=p=>(p*100).toFixed(1)+'%';
  function pair(n,r){return [1+Math.floor(n*r.next()),1+Math.floor(n*r.next())]}
  const single=([m,n],a,b)=>[Math.max(a,3),a+2,a<=2?b:a,a===n?a+b:a][m];
  const pool=([m,,needed],a,b)=>+(a>=needed)+[0,+(a===6),-(a===1),+(a===6&&b>=needed)][m];
  function histogram(v,bunch){
    const sides=bunch?6:v[1],size=bunch?v[1]:1,award=bunch?pool:single;
    let dist=new Map([[0,1]]);
    for(let i=0;i<size;i++){
      const layer=new Map();
      for(const [prior,ways] of dist)for(let a=1;a<=sides;a++)for(let b=1;b<=sides;b++){
        const s=prior+award(v,a,b);
        layer.set(s,(layer.get(s)||0)+ways);
      }
      dist=layer;
    }
    const freq=Array((bunch?2*size:2*sides)+1).fill(0);
    for(const [s,n] of dist)freq[Math.max(0,s)]+=n;
    return freq;
  }
  g.rollHistogram=histogram;
  function diceRules(bunch){
    return {
      labels:['Roll','Roll ten','Roll 100'],
      init:()=>({next:random(54321),count:0,wins:0,last:[],kept:0}),
      describe:(r,v)=>{const a=histogram(v,bunch);return 'Exact chance '+percent(sum(a.slice(v.at(-1)))/sum(a))+'. Won '+r.wins+' of '+r.count},
      step(r,v,i){
        const n=bunch?6:v[1],size=bunch?v[1]:1;
        for(let t=0;t<[1,10,100][i];t++){
          r.last=range(size,()=>pair(n,r));
          r.kept=Math.max(0,sum(r.last.map(([a,b])=>(bunch?pool:single)(v,a,b))));
          r.wins+=Number(r.kept>=v.at(-1));r.count++;
        }
        const used=r.last.map(([a,b])=>bunch?(v[0]===3&&a===6):(v[0]===2&&a<=2||v[0]===3&&a===n));
        return 'Rolled '+r.last.map(([a,b],j)=>a+(used[j]?' and '+b:'')).join(', ')+' scored '+r.kept;
      }
    };
  }
  function dicePlot(k,r,v,bunch){
    const {label,word,center,box,chip,foot,note,ink,gold,teal}=k;
    const dist=histogram(v,bunch),n=sum(dist),limit=v.at(-1),first=bunch?0:1;
    const w=656/(dist.length-first),peak=Math.max(...dist);
    label(bunch?'Scored hits   ·   face ≥ '+v[2]:'Final value   ·   d'+v[1],33,80,18,ink);
    word('Gold passes  ≥ '+limit,684,80,18,ink,620,'right');
    dist.forEach((f,i)=>{
      if(i<first)return;
      const x=32+w*(i-first),h=137*f/peak,y=267-h;
      if(f){
        box(x+3,y,w-6,h,i>=limit?gold:teal,3);
        center(f/n<.01?'<1%':Math.round(100*f/n)+'%',x+w/2,y-9,15,stone,w-2);
      }else box(x+4,y-2,w-8,2,faded);
      center(i,x+w/2,291,16,ink);
    });
    if(r.count){
      label('Last',37,351,18,ink);
      r.last.forEach(([a,b],j)=>{
        const use=bunch?v[0]===3&&a===6:v[0]===2&&a<=2||v[0]===3&&a===v[1];
        chip(a+(use?' · '+b:''),94+j*77,317,71,52,milk,ink,19);
      });
      word('Score  '+r.kept,681,352,20,ink,690,'right');
    }else note(bunch?['One hit per qualifying face','Six scores two','Each one removes one hit','Each original six grants one extra die'][v[0]]:
      ['Minimum final value is three','Add two to the result','Replace a one or two once','Maximum adds one more roll'][v[0]],351);
    foot('Exact  '+percent(sum(dist.slice(limit))/n),'Observed  '+r.wins+' of '+r.count);
  }
  board({
    group:'Changing a roll',question:'How do I trim bad rolls without making every roll stronger?',start:'reroll-once',
    controls:['Sides/4 8 2','Pass at/3 9'],defaults:[6,5],
    links:[foundry,['AnyDice · Exploding dice and finite approximations','https://anydice.com/articles/exploding-dice/']],
    heading:'Change the distribution by changing the scoring rule',
    evidence:'Each check reserves a pair of independent faces. Most rules ignore the second one. A reroll replaces the first face once, even if worse. The explosion is capped at one extra roll so all possible results fit on screen. Bar heights use exact counts with a separate vertical scale in each chart. Percentages over bars are rounded.',
    experiment:'At six sides set the pass mark to seven. A floor or a low reroll cannot reach it. Compare adding two with an explosion. Then lower the target to three and inspect the bottom of the distribution.',
    rows:[
      ['roll-floor','Minimum roll floor','Replacing all lower rolls by the floor concentrates their probability at one value while leaving the upper end intact.','Challenges at or below the floor can no longer fail.','Look at the spike at three and the empty first two positions.','Clamp a roll from below at a stated floor. Preserve the upper faces. Enumerate outcomes and verify their lost probability moves to the floor.'],
      ['roll-modifier','Flat roll modifier','Adding the same bonus to every face shifts the whole range, including the maximum.','A small bonus has no effect on a target already guaranteed or still out of reach.','Compare where both ends of the bar sequence move.','Shift every rolled value by a fixed bonus. Preserve the die and raw log. Check both endpoints and the exact chance at two target values.'],
      ['reroll-once','Reroll low faces once','A second draw redistributes some low outcomes. A bad second roll is still possible because it is final.','Rerolling until success instead would remove outcomes and could loop forever if the condition cannot be met.','Find the small bars at one and two. Both can still happen.','Reroll only an original one or two. Keep the second result even if worse. Enumerate ordered pairs and verify two consecutive low faces never cause a third roll.'],
      ['exploding-die','Capped exploding die','A maximum roll adds another face. This opens a tail of possible scores above the original die.','The original maximum itself is skipped because the extra die adds at least one. Capping the explosion also removes longer chains.','On a d6 inspect the empty six and the bars from seven through twelve.','Add one extra roll when the first die reaches its maximum. Keep the cap at one bonus die. Verify the gap at the original maximum and a double maximum.']
    ],
    rules:diceRules(false),paint:(k,r,v)=>dicePlot(k,r,v,false)
  });
  board({
    group:'Dice pools',question:'How often will a handful of dice produce enough hits?',selector:'Hits',
    controls:['Dice/2 6','Hit on/3 6//This face or higher scores.','Hits needed/1 4'],defaults:[4,5,2],
    links:[foundry,['AnyDice · Counting successes and extra credit for a high face','https://anydice.com/articles/exalted2/'],
      ['AnyDice · Bonus rolls in a dice pool','https://www.anydice.com/articles/new-world-of-darkness/']],
    heading:'Count successes separately from the face total',
    evidence:'Each die is six-sided. Count each qualifying face, then apply the selected variation. One version subtracts one hit per one before clamping the total at zero. Another rolls a single extra die for each original six. The chart combines all independent ways of reaching each total. The exact pass percentage uses unrounded counts.',
    experiment:'With two dice hitting on five, demand three successes. Ordinary hits cannot pass. Compare double sixes with the bonus die. Reduce the target to one and test the cost of rolling a one.',
    rows:[
      ['success-pool','Success count','Counting faces above a threshold turns each die into one chance for a hit. The number of hits can express how well an action went.','A target above the number of dice is impossible under the one-hit rule.','Reduce the pool to two. Check where the outcomes stop.','Count one success per qualifying die without adding face values. Preserve pool size. Enumerate a small pool and verify impossible hit targets.'],
      ['double-success','Double success','A maximum face scores an additional hit immediately, so even a small pool can exceed its size.','One face now affects the chance of both an ordinary success and an exceptional result.','Compare the largest achievable hit count with the original pool size.','Let the highest face count twice. Keep the ordinary threshold fixed. Verify a six adds exactly one extra hit and no separate die.'],
      ['cancel-success','Cancel hits on ones','Each one removes a success earned elsewhere. Hits from different dice can now offset one another.','Applying a zero floor after every die can make the result depend on display order.','Look at how much probability returns to zero compared with simple counting.','Subtract one for every rolled one after counting all hits. Preserve the original pool. Clamp only the final total at zero and test both orders of one hit and one cancellation.'],
      ['bonus-die','Bonus die on a six','An original six adds a new chance of a success. The extra point depends on another roll.','Allowing bonus dice to trigger further dice would produce a different distribution.','Compare the upper tail with automatic double successes.','Grant one extra independent die per original six. Keep the hit threshold. Check that the extra die can fail and cannot spawn another die.']
    ],
    rules:diceRules(true),paint:(k,r,v)=>dicePlot(k,r,v,true)
  });

  // Longest suffix matching a prefix of the target. A completed match
  // stays complete, so total probability there means "at least once".
  const targets=['AAA','ABA','AAB'];
  function advance(target,progress,letter){
    if(progress===target.length)return progress;
    const tail=target.slice(0,progress)+letter;
    for(let j=target.length;j>0;j--)if(tail.endsWith(target.slice(0,j)))return j;
    return 0;
  }
  function completion(v){
    const [mode,n,pct]=v,target=targets[mode],p=pct/100;
    let dist=[1,0,0,0];
    const chance=[0];
    for(let t=0;t<n;t++){
      const next=[0,0,0,0];
      dist.forEach((weight,i)=>{
        next[advance(target,i,'A')]+=weight*p;
        next[advance(target,i,'B')]+=weight*(1-p);
      });
      chance.push(next[3]);dist=next;
    }
    return chance;
  }
  g.sequenceOdds=completion;
  board({
    group:'Patterns in chance events',question:'Why does a streak take longer than another equally likely three-roll pattern?',selector:'Trigger',
    controls:['Draw limit/4 18','Chance of A/20 80 5/%'],defaults:[12,50],
    links:[['Aldous and Fill · Overlapping coin-toss patterns','https://www.stat.berkeley.edu/users/aldous/RWG/Book_Ralph/Ch2.S2.html'],
      ['OpenStax · Independent events','https://openstax.org/books/statistics/pages/3-2-independent-and-mutually-exclusive-events']],
    heading:'A failed attempt can become the beginning of another one',
    evidence:'A and B are independent draws. The exact curve tracks whether the target has appeared anywhere by each draw. After a miss, keep the longest suffix that is also the beginning of the target. At equal odds every specific three-letter window has probability one in eight, but adjacent windows share draws. Treating them as independent attempts can give the wrong deadline chance.',
    experiment:'Set the limit to four at equal odds. AAA can appear in three of the sixteen possible strings. ABA and AAB each appear in four. Increase the window to five and compare again.',
    rows:[
      ['streak-trigger','Consecutive streak','Demanding three identical outcomes in a row makes successes cluster. A long run can contain several overlapping wins.','Counting those windows as separate independent chances overstates how often at least one streak appears.','At four draws compare the curve with the other patterns.','Require three consecutive successes by a deadline. Preserve per-draw odds. Verify a miss clears progress and enumerate all four-draw strings.'],
      ['overlap-trigger','Overlapping pattern','The last A of ABA can start another ABA. A second occurrence can therefore begin before the first one has fully left the window.','Resetting all partial progress after a mismatch can discard a valid start.','At five draws consider how ABABA contains two matching windows.','Detect an alternating three-event pattern in a stream. Preserve individual event probabilities. Test the overlapping case and count at least one occurrence only once per trial.'],
      ['suffix-trigger','Keeping a partial match','For AAB, an extra A leaves two useful As in place. The next B can still complete the chain.','A rule that resets all progress on the unexpected A would incorrectly reject AAAB.','Compare the deadline chances for AAB and AAA.','Track the longest usable suffix after each event. Keep the same target sequence. Check AAAB succeeds, ABB fails and no earlier match is lost when more events arrive.']
    ],
    choices:targets,
    rules:{
      labels:['Draw','Draw five','Finish'],init:()=>({next:random(1943),seq:'',progress:0,first:0}),
      locked:(r,[,n])=>r.seq.length===n,
      describe:(r,v)=>'Draws '+(r.seq.split('').join(' ')||'none')+'. Deadline chance '+percent(completion(v).at(-1)),
      step(r,[m,n,p],i){
        const count=Math.min([1,5,n][i],n-r.seq.length);
        for(let j=0;j<count;j++){
          const ch=r.next()<p/100?'A':'B';
          r.seq+=ch;r.progress=advance(targets[m],r.progress,ch);
          if(r.progress===3&&!r.first)r.first=r.seq.length;
        }
        return r.first?'First completed at '+r.first:'No match yet';
      }
    },
    paint(k,r,v){
      const {word,label,line,box,chip,center,note,foot,ink,gold,teal}=k,[m,n,p]=v;
      label('Goal   '+targets[m]+'     ·     A  '+p+'%',34,78,19,ink);
      word('At least one by draw '+n,684,78,17,stone,600,'right');
      const w=649/n;
      for(let j=0;j<n;j++){
        const c=r.seq[j];
        const hit=r.first&&j>=r.first-3&&j<r.first;
        chip(c||'·',36+w*j,100,w-4,38,hit?gold:!c?faded:c==='A'?mint:peach,ink,17);
      }
      const odds=completion(v);
      box(36,163,647,142,milk,7);
      const points=odds.map((p,j)=>[36+647*j/n,304-139*p]);
      line([[36,235],[683,235]],faded,1.8);
      line(points,teal,3.8);
      points.forEach(([x,y],j)=>{
        k.oval(x,y,4.2,4.2,j===r.seq.length?gold:teal);
        center(j,x,329,15,stone);
      });
      note('Chance by deadline   '+percent(odds.at(-1))+'    ·    Gray guide at 50%',373);
      foot(r.first?'First match  '+r.first:'Waiting for '+targets[m],'Draws  '+r.seq.length+' of '+n);
    }
  });
})();
