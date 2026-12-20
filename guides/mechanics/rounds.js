// Original two- and three-seat experiments. An action means the current
// seat's decision, so a change of schedule may reassign the same button press.
(() => {
  'use strict';
  const g=window.guide;
  const {board,range,alphabet,book,elements,tone,milk,mint,peach,faded,sand,stone}=g.table;
  function contest(v,a,b,round){
    const val=[v[1],v[2],2];
    if(a!==b)return [val[a],val[b]];
    return [[0,0],[val[a],0],round%2?[0,val[a]]:[val[a],0],[val[a]/2,val[a]/2]][v[0]];
  }
  board({
    group:'Clashing choices',question:'What happens when two players pick the same reward?',start:'split-tie',selector:'Collision',
    controls:['A payout/6 14 2','B payout/3 5','Rival pattern/Cycle ABC,Repeat A,Repeat B,Alternate AB'],defaults:[8,5,0],
    links:[['BoardGameGeek · Simultaneous action selection','https://boardgamegeek.com/wiki/page/property%3A2020'],elements],
    heading:'Lock in both choices before paying either player',
    evidence:'Both seats choose a station. Different stations pay in full, with C always worth two. The middle numbers show what each player would receive if both chose that station. The rival’s schedule is fixed before your pick and visible for testing. These four settlement policies are alternatives for this example. The plan is never revised after seeing your action.',
    experiment:'Set the rival to Repeat A. Pick A twice and B once. Compare both totals and the value lost to conflict. Try an odd B payout with the rival repeating B.',
    rows:[
      ['mutual-cancellation','Mutual cancellation','Two competing claims can cancel each other. A smaller uncontested prize can then be better than the biggest one.','An opponent may deliberately collide to deny points even when they gain nothing.','Choose the rival’s station. Both entries for that turn read zero.','Resolve matching claims by denying both payouts. Keep the revealed choices simultaneous and test a clash at each station plus a clean round.'],
      ['fixed-priority','Fixed priority','A known seat always wins a tie. Players can predict the result without another decision.','An advantage tied permanently to a seat can distort an otherwise symmetric contest.','Force three clashes. Only the first total grows.','Give one seat priority only on equal claims. Preserve normal payouts elsewhere. Swap seats and compare the benefit over repeated conflicts.'],
      ['alternating-priority','Alternating priority','Passing the tie advantage each round changes when it pays to contest a reward.','Players may reserve clashes for high-value rounds. Taking turns at priority need not equalize the rewards.','Choose the same contested station on consecutive rounds.','Rotate priority every round, including peaceful ones. Retain the same payouts and test two clashes separated by a quiet round.'],
      ['split-tie','Split reward','Sharing one prize preserves its total value and lets both claimants keep something.','Half a large prize can still crowd out all smaller independent options. Fractional payouts need an explicit rounding policy.','Compare half of A with the full value of B.','Split a contested reward equally. Preserve the face value, permit half units and verify the two shares add back to the original prize.']
    ],
    rules:{
      labels:['Claim A','Claim B','Claim C'],
      init:v=>({script:range(8,i=>[i%3,0,1,i%2][v[3]]),sum:[0,0],history:[]}),
      locked:r=>r.n>=8,
      describe:r=>'Totals '+r.sum.join(' to ')+(r.n===8?'. Trial complete':'. Next rival choice '+alphabet(r.script[r.n])),
      step(r,v,a){
        const b=r.script[r.n-1],pay=contest(v,a,b,r.n-1);
        r.sum=r.sum.map((n,j)=>n+pay[j]);
        r.history.push([a,b]);
        return alphabet(a)+' against '+alphabet(b)+' paid '+pay.join(' / ');
      }
    },
    paint(k,r,v){
      const {word,chip,disc,center,tile,note,foot,ink,gold}=k;
      const val=[v[1],v[2],2];
      center('Station',116,80,17,stone);center('Same pick   ·   you / rival',357,80,17,stone);center('Separate picks',587,80,17,stone);
      val.forEach((value,i)=>{
        const y=96+i*62;
        tile(38,y,644,52,r.script[r.n]===i?sand:milk);
        disc(alphabet(i),116,y+26,20,ink);
        const [a,b]=contest(v,i,i,r.n%8);
        center(a,310,y+34,23,tone[0]);center('/',356,y+33,21,stone);center(b,400,y+34,23,tone[1]);
        center(value,587,y+33,21,ink);
      });
      k.label('You',41,318,17,tone[0]);k.label('Rival',41,365,17,tone[1]);
      r.script.forEach((b,i)=>{
        const x=128+i*69;
        if(i===r.n)k.box(x-4,288,68,95,gold,9);
        chip(r.history[i]?alphabet(r.history[i][0]):'·',x,292,60,40,r.history[i]?tone[0]:faded,r.history[i]?milk:stone);
        chip(alphabet(b),x,339,60,40,i<r.n?tone[1]:peach,i<r.n?milk:tone[1]);
      });
      foot('You  '+r.sum[0]+'    ·    Rival  '+r.sum[1],r.n<8?'Round  '+(r.n+1)+' of 8':'All choices scored');
    }
  });

  // One allowance limits the entire session. Burst play also has a
  // separate six-point allowance that refreshes when priority changes.
  function prohibited(r,[m,budget,long],i){
    const cost=i?long:1;
    return r.used[r.seat]+cost>budget||m===2&&r.burst+cost>6;
  }
  function task(r,[m,budget,long],i){
    const who=r.seat,other=1-who,cost=i?long:1;
    r.log.push({who,cost,from:r.used[who]});
    r.used[who]+=cost;
    r.score[who]+=i?4:1;
    r.burst+=cost;
    if(r.used[who]>=budget||!m||m===1&&r.used[who]>=r.used[other]||m===2&&r.burst===6){
      r.seat=r.used[other]<budget?other:who;
      r.burst=0;
    }
  }
  function forecast(r,v){
    const copy={...r,used:r.used.slice(),score:r.score.slice(),log:[]};
    for(let i=0;i<6&&!prohibited(copy,v,0);i++)task(copy,v,i%3===0&&!prohibited(copy,v,1)?1:0);
    return copy.log;
  }
  board({
    group:'Action budgets',question:'Why does taking a slow action let the next player act twice?',start:'time-track',
    controls:['Total time each/8 15','Long job/2 5/ steps'],defaults:[12,3],
    links:[elements,['Lookout Games · Time markers determine who acts next (PDF)','https://www.lookout-spiele.de/wp-content/uploads/Patchwork_Express_Regeln_EN_WEB.pdf#page=1'],
      ['BoardGameGeek · Action point allowance','https://boardgamegeek.com/wiki/page/Action_Point_Allowance_System']],
    heading:'Distinguish a turn from the time an action spends',
    evidence:'Choose jobs for the active seat. Quick costs one and pays one. Long pays four. Both seats have the same total time. The time track gives the next move to the least time spent, passing to the other seat on a tie. The burst rule grants six action points at once. Finish spending them with quick jobs when a long job will not fit. Exhausted players are skipped.',
    experiment:'Play Long once and Quick twice. Compare who took the two short jobs. Watch how the next long job can fit the total time but exceed the remaining allowance for this turn.',
    rows:[
      ['alternating-turns','Alternating turns','Passing control after one action gives each seat a frequent chance to respond even when their actions differ in duration.','Equal turns can consume very different amounts of time. A player may end up acting alone after the other runs out.','Look at the colors in the six-job preview.','Alternate one legal action per seat. Keep action durations and total time fixed. Check that the other seat can finish after the first one runs out.'],
      ['time-track','Time track','The player who has spent less time acts next. A long job can leave room for several short replies.','Repeated small actions can keep the other player waiting. Ties need an explicit order.','Play Long as A and count B’s consecutive Quick actions until control changes.','Choose the next actor by least time spent. Use the same job list and pass ties to the other player. Test consecutive cheap actions, equality and exhaustion.'],
      ['action-points','Action point allowance','Giving one seat a budget to spend in several ways makes a turn a small planning problem.','A job may fit the session but exceed the points left this turn. Long bursts can reduce the opponent’s chances to respond.','Try two long jobs with their cost set first to three, then to four.','Allow multiple actions within a six-point turn. Preserve the overall time limit. Verify exact spending, an over-budget attempt and a partial final turn.','action economy spend multiple moves']
    ],
    rules:{
      labels:['Quick','Long'],init:()=>({used:[0,0],seat:0,log:[],score:[0,0],burst:0}),
      locked:prohibited,
      describe:(r,v)=>'Scores '+r.score.join(' to ')+'. '+(prohibited(r,v,0)?'Jobs finished':'Seat '+alphabet(r.seat)+' acts. Time spent '+r.used.join(' and ')),
      step(r,v,i){const seat=r.seat;task(r,v,i);return alphabet(seat)+' earned '+(i?4:1)}
    },
    paint(k,r,v){
      const {label,center,word,disc,box,chip,foot,note,ink}=k;
      const [m,budget,long]=v;
      label('Quick   1 step  →  1 point',36,81,18,ink);
      word('Long   '+long+' steps  →  4 points',680,81,18,ink,610,'right');
      const w=548/budget;
      r.used.forEach((n,j)=>{
        const y=104+j*68;
        disc(alphabet(j),57,y+23,22,tone[j]);
        range(budget,i=>box(93+w*i,y,w-3,46,faded,5));
        r.log.filter(a=>a.who===j).forEach(({cost,from})=>chip(cost,93+w*from,y,w*cost-3,46,tone[j]));
        word(r.score[j],681,y+31,21,tone[j],700,'right',36);
      });
      label('If you repeat Long, Quick, Quick where possible',36,263,17,stone);
      const next=forecast(r,v);
      next.forEach(({who,cost},i)=>chip(alphabet(who)+'  '+cost,34+110*i,282,99,47,tone[who]));
      if(!next.length)center('Both budgets spent',360,315,21,ink);
      note(['Pass after each job','Least time spent acts next','Allowance left this turn  '+Math.min(6-r.burst,budget-r.used[r.seat])][m],375);
      foot(prohibited(r,v,0)?'Jobs finished':'Next seat  '+alphabet(r.seat),'Time each  '+budget);
    }
  });

  function closing(v,trigger){
    return v[0]===0?trigger:v[0]===1?Math.ceil(trigger/3)*3:trigger+3;
  }
  function leaders(r){
    return r.score.flatMap((s,i)=>s===Math.max(...r.score)?[alphabet(i)]:[]).join(' + ');
  }
  function outcome(r,v,value){
    const i=r.n%3;
    r.score[i]+=value;r.turns[i]++;r.n++;
    if(r.score[i]>=v[1]&&!r.trigger){r.trigger=r.n;r.finish=closing(v,r.n)}
  }
  board({
    group:'Ending the game',question:'Should everyone get a reply when someone reaches the target?',start:'finish-round',
    controls:['Trigger score/6 12','Head start for A/0 4'],defaults:[8,2],
    links:[['Hans im Glück · Immediate end after a trigger turn (PDF)','https://cdn.svc.asmodee.net/production-unboxnowcom/uploads/2022/02/Carcassonne-EN.pdf#page=6'],
      ['Space Cowboys · Complete the round (PDF)','https://cdn.svc.asmodee.net/production-unboxnowcom/uploads/2022/02/Splendor-EN.pdf#page=4'],
      ['Days of Wonder · One last turn each (PDF)','https://cdn.svc.asmodee.net/production-daysofwonder/uploads/2024/05/7201-T2R-Rules-EN-20240423_LOWRES.pdf#page=4']],
    heading:'A finish trigger and a scoring rule answer different questions',
    evidence:'Play all three seats in order. The first score at or above the target starts the ending. The leader when play stops wins, with shared ties. The sources illustrate different timing policies with their own triggers. Here the trigger stays fixed to isolate the response window. The preview assumes every remaining action gives two points.',
    experiment:'At the defaults give two points every turn. A triggers on turn seven. Compare stops on turns seven, nine and ten. Reset, then let B overtake A during the final responses.',
    rows:[
      ['immediate-end','Immediate ending','Stopping on the triggering action makes the timing of crossing the line decisive.','A late seat may never receive its matching turn. Equal scoring speed can still favor the opener.','Compare turn counts after everyone earns the same amount.','End immediately after the first qualifying action. Preserve target and seat order. Test an exact hit and an overshoot in each seat.'],
      ['finish-round','Finish the round','Letting the remaining seats finish gives every player the same number of turns before scoring.','The final player can see exactly what score is needed. The player who triggered the end may lose.','Compare an A trigger with a C trigger.','Finish the current seating cycle after a target is reached. Preserve the threshold. Verify equal turn counts and no extra turn when the last seat triggers.'],
      ['final-lap','One final turn each','Every player, including the one who triggered the finish, gets one more chance to act.','A full lap preserves any earlier difference in turn counts and gives the triggering player the last move.','Track the three turns after the gold marker.','Start one complete lap after the first threshold crossing. Preserve seat order. Verify that later crossings do not reset the countdown and that the original trigger acts last.']
    ],
    rules:{
      labels:['Give 1','Give 2','Give 3'],
      init:([,,a])=>({turns:[0,0,0],score:[a,0,0],finish:Infinity,trigger:0}),
      describe:r=>r.finish===r.n?'Winner '+leaders(r):'Seat '+alphabet(r.n%3)+' acts next. Scores '+r.score.join(', '),
      locked:r=>r.n===r.finish,
      step(r,v,i){
        const state={...r,n:r.n-1};
        outcome(state,v,i+1);
        Object.assign(r,state);
        return r.trigger===r.n?'End triggered by '+alphabet((r.n-1)%3):'';
      }
    },
    paint(k,r,v){
      const {label,center,word,box,disc,chip,foot,ink,teal,gold}=k;
      const ghost={...r,score:r.score.slice(),turns:r.turns.slice()};
      while(ghost.n<ghost.finish)outcome(ghost,v,2);
      label('Points    ·    trigger at '+v[1],33,84,17,ink);
      word('Actual turns',679,84,16,stone,600,'right');
      const w=423/(v[1]+5);
      r.score.forEach((score,i)=>{
        const y=103+i*51;
        disc(alphabet(i),56,y+16,20,tone[i]);
        box(97,y+1,423,30,faded,5);
        box(97,y+1,score*w,30,tone[i],5);
        box(95+w*v[1],y-3,4,38,gold);
        center(score,554,y+24,22,tone[i]);
        center(r.turns[i],640,y+23,20,ink);
      });
      label('If each next turn adds two   ·   gold marks the trigger',36,286,17,stone);
      const start=Math.max(0,ghost.finish-12),w2=Math.min(63,652/(ghost.finish-start));
      for(let j=start;j<ghost.finish;j++){
        const x=34+(j-start)*w2;
        if(j+1===ghost.trigger)box(x-3,302,w2+1,59,gold,7);
        chip(alphabet(j%3),x,305,w2-5,53,j<r.n?tone[j%3]:milk,j<r.n?milk:tone[j%3],19);
        center(j+1,x+(w2-5)/2,386,16,stone);
      }
      foot(r.n===r.finish?'Winner  '+leaders(r):'Next seat  '+alphabet(r.n%3),(r.trigger?'Last turn  ':'Projected stop  ')+ghost.finish);
    }
  });
})();
