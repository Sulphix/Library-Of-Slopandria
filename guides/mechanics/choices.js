// Small playable models. Replaying a history consumes the same random stream.
(() => {
  const g=window.guide;
  const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const range=n=>Array.from({length:n},(_,i)=>i);
  const seed='Seed/1 99';
  function board({rules,paint,...series}){
    g.games[series.group]=rules;
    g.series({...series,tools:g.play,render(k,s,v,t,state){
      k.head(s.title,'Choices  '+state.run.n);
      paint(k,state.run,v);
    }});
  }
  const distribution=['OpenStax · Sampling with and without replacement','https://openstax.org/books/introductory-statistics/pages/1-2-data-sampling-and-variation-in-data-and-sampling'];
  board({
    group:'Random draws',question:'Can I keep a random reward from disappearing for too long?',start:'shuffle-bag',
    controls:['Symbols/3 7',seed],defaults:[5,28],
    links:[distribution,['TetrisWiki · The random bag as a game example','https://tetris.wiki/Random_Generator']],
    heading:'Give the draw a memory',
    evidence:'Each letter is equally available initially. Independent draws replace the last piece. A shuffle bag removes a letter until empty, then refills. The third rule excludes only the previous letter. These constraints affect streaks and waiting times differently. The preview below shows an entire seeded sequence so you can test the rules.',
    experiment:'Draw one complete bag, then a second. Each bag must contain each symbol once. Inspect the join for a possible repeat and compare it with a rule that forbids immediate repeats.',
    rows:[
      ['replacement','Draw with replacement','Returning the symbol after a draw keeps its next chance unchanged, even after a long streak.','Equal chances leave room for clumps and long droughts.','Draw five and watch how often the same letter can come back.','Choose independently from a fixed set of symbols. Keep odds equal. Replay a seed and compare frequencies and long gaps across many runs.'],
      ['shuffle-bag','Shuffle bag','Draw pieces at random without replacement until the bag empties. Every piece appears once per bag, which limits how long the player can wait for any particular piece.','The final draw becomes predictable and two identical letters can meet across a refill.','Count each letter between the vertical markers.','Refill a uniformly sampled bag only after every type appears. Preserve the seed. Verify one of each per bag and test the boundary between two bags.'],
      ['repeat-block','No immediate repeats','Leaving only the previous letter out guarantees a different next draw.','Preventing doubles cannot guarantee that any particular symbol will arrive soon.','Check adjacent letters, then look for long gaps between two As.','Exclude only the last reward from the next draw. Keep other weights equal. Verify no doubles and report the longest observed wait per reward.']
    ],
    rules:{
      labels:['Draw one','Draw five'],init:([m,n,seed])=>{
        const draw=rng(seed),list=[];
        let bag=[];
        for(let i=0;i<36;i++){
          if(!bag.length||m!==1)bag=range(n).filter(j=>m!==2||j!==list.at(-1));
          const pick=Math.floor(draw()*bag.length);
          list.push(bag.splice(pick,1)[0]);
        }
        return {list,taken:0};
      },
      locked:r=>r.taken===36,
      step(r,v,j){
        const prev=r.taken;r.taken=Math.min(36,prev+(j?5:1));
        return 'Drew '+r.list.slice(prev,r.taken).map(letter).join(' ');
      }
    },
    paint(k,r,[m,n]){
      const {word,line,box,teal,ink,paper,rust,foot}=k;
      word('Seed preview   ·   Filled tiles have been drawn',34,79,17,ink,600);
      const counts=range(n).map(()=>0);
      r.list.forEach((v,i)=>{
        const x=35+(i%12)*55,y=100+Math.floor(i/12)*59;
        if(i<r.taken)counts[v]++;
        if(m===1&&i%n===0)line([[x-4,y],[x-4,y+47]],rust,3);
        box(x,y,46,47,i<r.taken?teal:'#e2e5df',5);
        word(letter(v),x+23,y+31,21,i<r.taken?paper:ink,700,'center');
      });
      word('Totals so far',35,311,18,ink,650);
      counts.forEach((n,i)=>word(letter(i)+'  × '+n,37+94*i,358,19,teal,700));
      foot(r.taken+' of 36 drawn',['Independent draws','Bars mark bag starts','Last draw excluded'][m]);
    }
  });
  function letter(n){return String.fromCharCode(65+n)}

  const score=(m,a,b)=>[a,Math.max(a,b),Math.min(a,b)][m];
  g.diceCounts=(m,n)=>{
    const freq=Array(n).fill(0);
    for(let i=1;i<=n;i++)for(let j=1;j<=n;j++)freq[score(m,i,j)-1]++;
    return freq;
  };
  board({
    group:'Dice resolution',question:'How much does a second chance change a hard roll?',start:'keep-high',
    controls:['Sides/6 12 2','Target/2 6',seed],defaults:[6,5,11],
    links:[['Wolfram MathWorld · Counting dice outcomes','https://mathworld.wolfram.com/Dice.html'],distribution],
    heading:'Count equally likely ordered pairs',
    evidence:'Two fair independent dice produce N squared ordered pairs. Gold bars count successes for a target met or exceeded. Keeping the better result fails only when both dice fail. Keeping the worse succeeds only when both pass. The bar heights are exact counts. Actual trials use a seeded sequence.',
    experiment:'Use six sides and target five. The qualifying counts are 12, 20 and 4 out of 36. Roll a few times, then compare the noisy sample with the exact counts.',
    rows:[
      ['one-die','Single die','Scoring the first die alone makes each face equally likely. The second is shown for comparison.','A small sample rarely reproduces the exact distribution.','Count how many bars reach the target.','Make one fair die decide the check. Preserve the target and the roll log. Enumerate all faces to verify the exact success rate.'],
      ['keep-high','Keep the higher die','A second independent attempt rescues a failed first roll whenever the other die succeeds.','The size of the benefit varies with the target. It is not a fixed bonus.','Look at the taller bars for high results.','Roll twice and keep the higher result. Hold the target fixed. Count all ordered pairs and compare with the single-die check.','advantage best of two'],
      ['keep-low','Keep the lower die','A high result counts only if both dice reach it, making low scores more common.','Very high thresholds can make a challenge almost impossible.','Compare the highest bar on the right with Keep the higher die.','Use the lower of two independent rolls. Preserve the same seeded pairs and verify that both must meet the target.','disadvantage worst of two']
    ],
    rules:{
      labels:['Roll','Roll ten'],init:v=>({rand:rng(v[3]),wins:0,tries:0}),
      step(r,[m,n,target],key){
        const roll=()=>1+Math.floor(r.rand()*n);
        for(let i=0;i<(key?10:1);i++){
          r.a=roll();r.b=roll();r.kept=score(m,r.a,r.b);r.wins+=Number(r.kept>=target);r.tries++;
        }
        return 'Last pair '+r.a+' and '+r.b+' · scored '+r.kept;
      }
    },
    paint(k,r,[m,n,target,seed]){
      const {word,box,foot,ink,gold,teal,rust}=k;
      const freq=g.diceCounts(m,n),w=636/n;
      word('Pairs yielding each result',40,86,19,ink,650);
      word('Target ≥ '+target+'   ·   Seed '+seed,678,86,16,ink,600,'right');
      freq.forEach((a,i)=>{
        const x=40+w*i,y=288-162*a/(2*n-1);
        box(x,y,w-6,288-y,i>=target-1?gold:teal,4);
        word(a,x+(w-6)/2,y-8,16,ink,650,'center');
        word(i+1,x+(w-6)/2,317,18,r.kept===i+1?rust:ink,700,'center');
      });
      word(r.tries?'Rolled '+r.a+' and '+r.b+'    ·    Scored '+r.kept:'Roll to collect samples',42,369,20,ink,650);
      const count=freq.slice(target-1).reduce((a,b)=>a+b,0);
      foot('Exact  '+count+' of '+n*n+' pairs','Observed  '+r.wins+' of '+r.tries);
    }
  });

  // Row player chooses A or B without observing this turn's column.
  g.payoffs=(m,stake)=>[
    [[[3,3],[0,5]],[[5,0],[1,1]]],
    [[[4,4],[0,2]],[[2,0],[2,2]]],
    [[[1,-1],[-1,1]],[[-1,1],[1,-1]]]
  ][m].map(row=>row.map(pair=>pair.map(v=>v*stake)));
  board({
    group:'Simultaneous choices',question:'Why do two players both miss a better result?',
    controls:['Stake/1 5','Rival/Always A,Always B,Alternate,Mirror last choice'],defaults:[1,2],
    links:[['Stanford Encyclopedia · Prisoner’s dilemma and stag hunt','https://plato.stanford.edu/entries/prisoner-dilemma/index.html'],
      ['MIT · Matching pennies','https://web.mit.edu/course/other/sp.268/OldFiles/www/gametheoryI.pdf#page=8']],
    heading:'Read a payoff matrix from both seats',
    evidence:'Rows are your actions. Columns are the other player’s actions. Each cell shows your score first. Payoffs illustrate three classic one-turn incentives. Repeating the interaction creates a different game. The scripted mirror starts at A and copies your previous move. It cannot see your current choice.',
    experiment:'Fix the rival to A and try both actions. Repeat against B. Which response stays best in both columns? Now switch to Mirror and compare the totals after several turns.',
    rows:[
      ['dilemma','Prisoner’s dilemma','Choosing B pays more against either fixed rival choice, yet both players earn less at BB than at AA.','Repeated encounters and credible future responses can change the incentives.','Compare your first number down each column, then compare the diagonal.','Construct a one-round dilemma with a tempting individual move. Keep choices simultaneous. Verify both private incentives and the lower joint result.'],
      ['stag-hunt','Stag hunt','AA offers the biggest joint reward. B secures a smaller payoff even when the other player chooses B.','Players who doubt coordination can settle on the smaller reward.','Compare how much A risks when the rival switches to B.','Build a coordination challenge with a safe fallback. Hold the stakes fixed. Verify that matching at either diagonal is a best response.'],
      ['matching','Matching pennies','You benefit from matching while the other player benefits from differing. Every predictable choice has a counter.','The scripted rival is exploitable. It does not demonstrate optimal mixed play.','Look at the signs of both scores in each cell.','Create opposing match and mismatch goals. Preserve equal stakes. Verify zero total payoff and a counter to every fixed action.','zero sum strategy games']
    ],
    rules:{
      labels:['Choose A','Choose B'],init:()=>({sum:[0,0]}),
      step(r,[m,stake,policy],a){
        const b=[0,1,(r.n-1)%2,r.a??0][policy];
        const pay=g.payoffs(m,stake)[a][b];
        r.a=a;r.b=b;r.sum=r.sum.map((x,i)=>x+pay[i]);
        return letter(a)+' against '+letter(b)+' · '+pay.join(' / ');
      }
    },
    paint(k,r,[m,stake,policy]){
      const {word,box,foot,ink,teal,paper}=k;
      word('Your score first    ·    Rival '+['plays A','plays B','alternates','mirrors'][policy],35,80,18,ink,650);
      const matrix=g.payoffs(m,stake);
      for(let j=0;j<2;j++){
        word('Rival '+letter(j),267+j*259,126,17,ink,650,'center');
        word('You '+letter(j),50,199+114*j,18,ink,650);
        matrix[j].forEach((pair,i)=>{
          const active=j===r.a&&i===r.b,x=145+i*259,y=143+j*114;
          box(x,y,244,99,active?teal:'#dce4dd',8);
          word(pair.join('   /   '),x+122,y+61,27,active?paper:ink,700,'center');
        });
      }
      foot('You  '+r.sum[0]+'    ·    Rival  '+r.sum[1],'Joint  '+(r.sum[0]+r.sum[1]));
    }
  });
})();
