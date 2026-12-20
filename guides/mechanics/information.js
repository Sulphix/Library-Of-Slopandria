// The same hidden stream is replayed after a rule change. Only player-facing
// evidence appears in the readout until the decision actually resolves.
(() => {
  'use strict';
  const g=window.guide;
  const {board,range,sum,alphabet,signed,random,shuffle,elements,tone,milk,mint,peach,faded,sand,stone}=g.table;
  const chance=n=>(100*n).toFixed(1)+'%';
  const split=['Keith Burgun · Input and output randomness','https://keithburgun.net/good-randomness/'];
  const value=['UC Berkeley · Value of perfect information','https://inst.eecs.berkeley.edu/~cs188/textbook/vpis/vpi.html'];
  const probability=['OpenStax · Probability theory','https://openstax.org/books/principles-data-science/pages/3-4-probability-theory'];
  const prepare=n=>{const draw=random(923);return range(n,()=>draw())};
  const exposed=(r,m)=>m===0||r.peek;
  const berth=(r,v)=>Number(r.stream[r.log.length]>=v[1]/100);
  board({
    group:'When information arrives',question:'Should I show the random event before the player commits?',start:'input-randomness',selector:'Reveal',
    controls:['North chance/10 90 5/%','Reward for matching/2 9'],defaults:[50,4],
    links:[split,value,elements],
    heading:'Run the same arrivals with and without a preview',
    evidence:'Each boat arrives north or south. Choose the correct dock to score. Players see either the result first or the result after committing. The third option charges one point for an optional look. The game precomputes the same ten arrivals for comparison. From the player’s perspective only the reveal time changes. The value of a free, accurate look is the reward minus the best blind average.',
    experiment:'At equal odds and four points, the best blind average is two. A free look is worth two extra points. At 90% north, the extra value falls to 0.4. Is a one-point look worth paying for now?',
    rows:[
      ['input-randomness','Input randomness','Showing the event before the choice lets players adapt. Randomness changes the problem they face.','A visible event can turn the decision into a trivial match when there is no competing priority.','Match the revealed dock, then switch to hidden arrivals without changing your picks.','Reveal the random setup before enabling choices. Preserve the outcome stream and payoffs. Verify every decision can use the new information.'],
      ['output-randomness','Output randomness','Delaying the result until after commitment makes the same action uncertain. Players have to weigh both possible outcomes.','A plan can fail even when it used the better odds. Repeated surprises can obscure the reason for a loss.','Choose the more likely dock several times and compare your total with the blind average.','Commit a choice before revealing its random outcome. Preserve the shown odds. Replay the same event stream and ensure hints cannot reveal the next result.'],
      ['scouting','Paid scouting','Buying a preview can improve the decision when uncertainty is large enough to justify the cost.','When one outcome is already very likely, an accurate preview can cost more than it is worth.','Pay one to scout. Confirm the fee is spent even if you ignore the clue.','Add an optional one-time inspection before commitment. Keep both underlying outcomes and odds fixed. Verify the fee, the unchanged event and the expected value of the information.']
    ],
    rules:{
      labels:['North','South','Scout for 1'],
      init:()=>({stream:prepare(10),log:[],total:0,peek:false}),
      locked:(r,[m],i)=>r.log.length===10||i===2&&(m!==2||r.peek),
      describe:(r,v)=>'Score '+r.total+'. '+(r.log.length===10?'Complete':exposed(r,v[0])?'Boat at '+['North','South'][berth(r,v)]:'Boat hidden'),
      step(r,v,i){
        if(i===2){r.total--;r.peek=true;return 'Paid one'}
        const actual=berth(r,v),gain=i===actual?v[2]:0;
        r.total+=gain;r.log.push([i,actual]);r.peek=false;
        return ['North','South'][actual]+' paid '+gain;
      }
    },
    paint(k,r,v){
      const {word,label,chip,box,center,tile,note,foot,ink,gold,teal}=k;
      const [m,pc,pay]=v,n=r.log.length;
      const seen=exposed(r,m)&&n<10?berth(r,v):-1;
      const blind=pay*Math.max(pc,100-pc)/100;
      [pc,100-pc].forEach((p,i)=>{
        const x=34+i*338;
        tile(x,68,314,117,i===seen?mint:milk);
        label((i?'South':'North')+'     '+p+'%',x+18,100,19,ink);
        word(i===seen?'Boat here':'',x+293,99,17,teal,690,'right');
        box(x+18,117,277,19,faded,5);
        box(x+18,117,277*p/100,19,tone[i],5);
        label('Blind average    '+(p*pay/100).toFixed(2),x+18,167,17,stone);
      });
      const names=['N','S'];
      ['Boat','Choice'].forEach((name,i)=>{
        const y=209+50*i;
        label(name,33,y+28,17,ink);
        range(10,j=>{
          const val=j<n?r.log[j][1-i]:!i&&j===n?seen:-1;
          const x=118+57*j;
          if(j===n)box(x-3,y-3,56,48,gold,6);
          chip(val<0?'?':names[val],x,y,50,42,val<0?faded:tone[val],val<0?stone:milk);
        });
      });
      note(n===10?'All arrivals resolved':seen!==-1?'Boat revealed   ·   choose a dock':m===2?'Pay 1 to learn the dock or choose blind':'Boat hidden until you commit',345);
      note('Free information is worth up to '+(pay-blind).toFixed(2)+' per arrival',382);
      foot('Score  '+r.total+'     ·     Match pays '+pay,'Arrivals  '+n+' of 10');
    }
  });

  // 8,000 is a multiple of 20 cubed, so every displayed count at five-point
  // increments is integral even after two independent conditional reports.
  function alarms([m,prior,t,f]){
    const confirm=pc=>{
      const p=pc/100;
      return [p,p*p,1-(1-p)**2][m];
    };
    const a=80*prior,b=8000-a;
    const yes=Math.round(a*confirm(t)),falseYes=Math.round(b*confirm(f));
    return [[yes,falseYes],[a-yes,b-falseYes]];
  }
  g.alarms=alarms;
  board({
    group:'Imperfect signals',question:'Why does a reliable loot detector keep pointing to empty boxes?',start:'base-rate',selector:'Alert rule',
    controls:['Boxes with loot/5 80 5/%','Detector catches loot/60 95 5/%','False alarm on empty/5 40 5/%'],defaults:[20,80,20],
    links:[probability,['StatLect · Bayes’ rule','https://www.statlect.com/fundamentals-of-probability/Bayes-rule'],
      ['University of Illinois · Conditional independence','https://courses.grainger.illinois.edu/cs440/fa2025/lectures/bayes.html']],
    heading:'Count false alerts alongside true alerts',
    evidence:'Start with 8,000 illustrative boxes. The detector has different alert rates for stocked and empty boxes. Divide stocked alerts by all alerts to find the chance of loot after a ping. Two checks are independent given the contents. A copied report would give no fresh evidence. Buttons sample the selected group with replacement. Counts are exact model expectations.',
    experiment:'With 20% loot, 80% detection and 20% false alarms, half the alerts contain loot. Requiring two independent alerts raises that share to 80%. Compare the number of missed boxes under each rule.',
    rows:[
      ['base-rate','Base-rate effect','An alert can come from either a full box or an empty one. When empty boxes are plentiful, their false alerts can outnumber real ones.','The interpretation changes when the underlying mix of boxes changes, even with identical detector settings.','Lower the loot share. Compare the green and red counts in the alert row.','Display the chance of a reward conditional on an alert. Preserve detection and false-alarm rates. Verify the counts by enumerating stocked and empty boxes separately.','Bayesian update posterior probability false positives'],
      ['confirm-signal','Independent confirmation','Requiring both detectors to alert screens out many false reports. It also discards real leads that only one detector found.','Two alerts from the same underlying source cannot generally be treated as independent confirmations.','Compare the higher percentage among alerts with the extra loot in the quiet row.','Require two conditionally independent detections. Preserve the underlying loot frequency. Verify true and false rates are each squared and count missed rewards.'],
      ['either-signal','Either signal triggers','Accepting either detector catches more of the available loot. It also alerts on more empty boxes.','The added alerts can cost more attention than the recovered rewards justify.','Compare missed loot in the quiet row with a single detector.','Allow either detector to raise the alert. Preserve the base rate. Compute misses when both detectors stay quiet and count duplicate alerts only once.']
    ],
    rules:{
      labels:['Open alerted','Open quiet'],init:()=>({next:random(411),won:0}),
      describe:(r,v)=>alarms(v).map(([a,b],i)=>(i?'Quiet':'Alerted')+' loot '+a+' empty '+b).join('. ')+'. Loot found '+r.won,
      step(r,v,i){
        const [a,b]=alarms(v)[i],win=r.next()<a/(a+b);r.won+=+win;
        return win?'Found loot':'Empty';
      }
    },
    paint(k,r,v){
      const {label,box,center,word,note,foot,ink,teal,rust}=k;
      label('Among 8,000 boxes',35,77,18,ink);
      word('Full boxes in each group',680,77,17,stone,600,'right');
      alarms(v).forEach(([a,b],i)=>{
        const y=108+i*115;
        label(i?'Quiet':'Alert',36,y+25,20,ink);
        box(133,y,438,34,rust,5);box(133,y,438*a/(a+b),34,teal,5);
        word(chance(a/(a+b)),681,y+25,20,ink,690,'right');
        label(a+' stocked',133,y+68,18,teal);
        word(b+' empty',571,y+68,18,rust,630,'right');
      });
      note(['Single detector','Require two independent alerts','One or two alerts'][v[0]],363);
      foot('Sample loot  '+r.won+' of '+r.n,'Loot prior  '+v[1]+'%');
    }
  });

  const plans=([m,safe,rare])=>[[safe,safe],[0,rare],[10,1],[4,8]];
  function criteria(v){
    const data=plans(v),best=[0,1].map(i=>Math.max(...data.map(x=>x[i])));
    const numbers=data.map(row=>{
      const low=Math.min(...row),high=Math.max(...row);
      return [low,high,Math.max(...row.map((n,i)=>best[i]-n)),(low*6+high*4)/10][v[0]];
    });
    const target=v[0]===2?Math.min(...numbers):Math.max(...numbers);
    return {data,numbers,picks:range(4).filter(i=>numbers[i]===target)};
  }
  g.criteria=criteria;
  board({
    group:'Choosing under uncertainty',question:'Should I protect my worst case or chase the biggest outcome?',start:'minimax-regret',selector:'Advice',
    controls:['Safe payoff/3 7','B in a storm/9 15'],defaults:[5,12],
    links:[['Stanford Encyclopedia · Maximin, maximax and Hurwicz','https://plato.stanford.edu/entries/rationality-normative-nonutility/'],
      ['University of Delaware · Payoff tables and minimax regret (PDF)','https://www1.udel.edu/UMS/itv/2001S/buad346/lectures/lecture08/lecture08.pdf#page=13']],
    heading:'Change the decision criterion without changing the outcomes',
    evidence:'The forecast gives no odds for calm and storm. Choose a plan, then choose the weather to inspect its outcome. Regret is the gap from the best plan for that same weather. The compromise weights each plan’s minimum at 60% and its maximum at 40%. These weights describe a preference about extremes, not a weather forecast.',
    experiment:'At the defaults A has the best floor, B the highest ceiling and D the smallest worst regret. Choose each and reveal the condition that hurts it most. Compare what each criterion protects.',
    rows:[
      ['maximin','Maximin payoff','Looking at the worst outcome of each option protects the highest guaranteed floor.','An unlikely worst case can dominate the decision even when a different option has a much better upside.','Read the smaller number in each row. Which minimum is largest?','Rank each plan by its lowest payoff. Preserve the outcome table. Verify the selected floor is maximal and show ties.'],
      ['maximax','Maximax payoff','Choosing the highest possible outcome favors an option with an exceptional upside even when the downside is severe.','A spectacular outcome may be rare. This rule does not account for its likelihood.','Read the larger number of each pair and compare the other end of the winning row.','Rank each plan by its highest attainable payoff. Keep the table unchanged. Verify the top option and display the consequence in the alternate state.'],
      ['minimax-regret','Minimax regret','Scoring the largest missed opportunity in either state can favor a compromise that is never the best single outcome.','Adding an alternative can change the benchmark and therefore the ranking of existing plans.','Compare each state with its own best payoff. The smallest worst gap wins.','Subtract each payoff from the best achievable in the same state. Keep states fixed. Verify the selected plan minimizes its maximum gap.'],
      ['hurwicz','Hurwicz criterion','A weighted blend of a plan’s best and worst outcomes balances the floor against the ceiling.','The weights express a preference. Presenting them as event probabilities would be misleading.','Calculate 60% of the smaller number plus 40% of the larger one.','Blend each plan’s minimum and maximum by a documented optimism weight. Preserve the outcomes. Verify zero and full optimism recover maximin and maximax.']
    ],
    rules:{
      labels:['Pick A','Pick B','Pick C','Pick D','Calm','Storm'],init:()=>({pick:-1,event:-1}),
      locked:(r,v,i)=>i>=4&&r.pick<0,
      describe:(r,v)=>{const a=criteria(v);return 'Highlighted '+a.picks.map(alphabet).join(', ')+'. Outcomes '+a.data.map((x,j)=>alphabet(j)+' '+x.join(' or ')).join(', ')},
      step(r,v,i){
        if(i<4){r.pick=i;r.event=-1;return 'Pick weather'}
        r.event=i-4;return 'Outcome '+plans(v)[r.pick][r.event];
      }
    },
    paint(k,r,v){
      const {word,center,box,disc,foot,ink,gold,note,teal}=k;
      const a=criteria(v),head=['Minimum','Maximum','Worst regret','Blend'][v[0]];
      [88,246,413,589].forEach((x,i)=>center(['Plan','Calm','Storm',head][i],x,85,18,stone));
      a.data.forEach(([calm,storm],i)=>{
        const y=108+i*55;
        box(35,y,650,47,a.picks.includes(i)?mint:milk,7,i===r.pick?gold:null,3);
        disc(alphabet(i),88,y+23,19,tone[i]);
        [calm,storm,a.numbers[i]].forEach((x,j)=>center(x,[246,413,589][j],y+31,20,j===2?teal:ink));
      });
      note((v[0]===2?'Lowest':'Highest')+' '+head.toLowerCase()+' highlighted   ·   Gold outline is your pick',365);
      foot(r.pick<0?'Pick a plan':r.event<0?'Choose calm or storm':'Plan '+alphabet(r.pick)+' earns '+a.data[r.pick][r.event],'Advice   '+a.picks.map(alphabet).join(' + '));
    }
  });
})();
