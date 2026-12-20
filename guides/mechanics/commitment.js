// Rules about commitments, hidden information and what can be recovered.
(() => {
  'use strict';
  const g=window.guide;
  const {board,range,sum,alphabet,signed,random,shuffle,tone,milk,mint,peach,faded,sand,stone}=g.table;
  const probability=p=>(p*100).toFixed(1)+'%';
  function channel(mode,state){
    if(mode===0)return 0;
    if(mode===1)return state===2?1:0;
    return state;
  }
  const packages=([,a,b])=>[a,b,2];
  function signals(v){
    const qty=packages(v);
    const sets=range(3,i=>range(3).filter(j=>channel(v[0],j)===i));
    const correct=sum(sets.map(set=>Math.max(0,...set.map(i=>qty[i]))));
    return {sets,correct,total:sum(qty)};
  }
  const sign=['●','▲','■'];
  board({
    group:'Messages between teammates',question:'Can a two-button ping system communicate three different tasks?',start:'partial-pooling',selector:'Signal mapping',
    controls:['A jobs/1 6','B jobs/1 6'],defaults:[4,3],
    links:[['Stanford Encyclopedia · Sender, receiver and pooling in signaling games','https://plato.stanford.edu/entries/game-evolutionary/'],
      ['DiGRA · Game design patterns for collaborative player interactions','https://dl.digra.org/index.php/dl/article/view/639']],
    heading:'A message can combine or distinguish hidden states',
    evidence:'The sender sees one of three jobs. The receiver sees only its ping. C has weight two. A and B have adjustable weights. Each job is drawn independently in proportion to these weights. The best possible average chooses the largest weight within each ping. These are imposed message mappings, with no claim that real players learn them automatically.',
    experiment:'At weights four, three and two, a single ping identifies no job. Always choosing A succeeds 4 times in 9 on average. A separate C ping raises the best achievable rate to 6 in 9. Try distinct pings for all three.',
    rows:[
      ['pooled-signals','Pooled signal','Sending the same ping in every situation tells a teammate nothing about which job is needed. The most frequent job is the best fixed guess.','A common ping might still tell players when to act, which this one-message-per-trial study holds constant.','Look at all the arrows arriving at one symbol.','Map every hidden job to the same message. Preserve job frequencies. Verify the message leaves the receiver’s prior chances unchanged.','uninformative communication'],
      ['partial-pooling','Partial pooling','One message distinguishes a specific job. Another combines the remaining jobs, leaving the receiver to resolve the ambiguity.','When the two combined tasks are equally frequent there is no better guess between them.','Compare which tasks share the circle. Change B’s frequency above A’s.','Reserve a dedicated signal for one task and combine two others. Keep the underlying jobs fixed. Verify the unique signal is unambiguous and calculate errors on the shared signal.'],
      ['separating-signals','Separating signals','A distinct message for each job lets a receiver who knows the code recover exactly what the sender saw.','Players still have to learn the mapping. A missed or confusing symbol can reintroduce errors.','Match each symbol to the task at its other end.','Give each hidden state a distinct, accessible ping. Preserve job frequency. Check one-to-one decoding and ask real partners whether they can learn it.','fully revealing message']
    ],
    rules:{
      labels:['Job A','Job B','Job C'],init:v=>{
        const draw=random(1978),[a,b,c]=packages(v);
        return {jobs:range(12,()=>{const p=draw()*(a+b+c);return p<a?0:p<a+b?1:2}),won:0};
      },
      describe:(r,[m])=>r.n===12?'Completed '+r.won+' jobs':'Ping '+['circle','triangle','square'][channel(m,r.jobs[r.n])]+'. Correct so far '+r.won,
      locked:r=>r.n===12,
      step(r,v,i){const answer=r.jobs[r.n-1];r.won+=Number(answer===i);return 'Sender saw '+alphabet(answer)}
    },
    paint(k,r,v){
      const {word,chip,disc,line,tile,label,center,foot,note,ink}=k;
      const weights=packages(v),{sets,correct,total}=signals(v);
      label('Hidden job',36,81,18,ink);label('Ping',312,81,18,ink);label('Your message',505,81,18,ink);
      weights.forEach((wt,i)=>{
        const y=136+76*i,z=channel(v[0],i);
        line([[158,y],[201,y],[279,136+76*z],[311,136+76*z]],tone[i],4);
        chip(alphabet(i)+'   × '+wt,35,y-23,128,46,tone[i]);
      });
      sets.forEach((s,i)=>{if(s.length)disc(sign[i],334,136+76*i,27,ink)});
      tile(458,111,225,182,mint);
      if(r.n<12){
        const id=channel(v[0],r.jobs[r.n]);
        center(sign[id],570,192,60,ink);
        center(['Circle','Triangle','Square'][id],570,241,20,ink);
      }else center('All jobs sent',570,210,20,ink);
      note('Best average   '+correct+' of '+total+'    ·    '+probability(correct/total),367);
      foot('Correct  '+r.won+' of '+r.n,'Messages  '+(v[0]+1));
    }
  });

  // One fixed inspector stream. Only the claim and settlement change.
  function payoffs([m,,reward],lie){
    if(!lie)return [2,m===2?4:2];
    return [reward,m===0?0:-2];
  }
  function average(v,lie){
    const [pass,called]=payoffs(v,lie);return (pass*(100-v[1])+called*v[1])/100;
  }
  board({
    group:'Bluffs and challenges',question:'When is a false claim worth the risk of being called?',start:'caught-bluff',selector:'If checked',
    controls:['Checks/0 100 5/%','Uncaught bluff/3 8/ points'],defaults:[50,5],
    links:[['Pagat · Challenging a face-down claim','https://www.pagat.com/beating/cheat.html'],
      ['Robert Gibbons · Bluffing and inspection incentives (PDF)','https://web.mit.edu/rgibbons/www/Gibbons_An%20Introduction%20to%20Applicable%20Game%20Theory.pdf#page=7']],
    heading:'Read the possible payoffs before the claim is challenged',
    evidence:'You can make a plain true claim for two points or risk a false one. A fixed teaching stream determines whether it is checked. The three payoff tables vary the cost of exposure and the reward for surviving an incorrect challenge. The expected scores assume a fixed independent inspection rate. Human opponents may adapt.',
    experiment:'At a 50% check rate with five points for an undetected bluff, compare its average when detection cancels the prize with the result when detection costs two. Make identical claims and compare the check markers.',
    rows:[
      ['bluff','Bluffing','A false claim can pay more than an honest one if the chance of being checked is small enough.','With no extra cost for exposure, an unchecked high reward can make bluffing too attractive.','Raise the check rate until the false claim has the lower average.','Allow a face-down false claim for a larger reward. Preserve the honest payoff and check stream. Verify caught claims pay zero and compare the two expected scores.'],
      ['caught-bluff','Penalty for a called bluff','Losing points on exposure makes even the same inspection rate a stronger deterrent.','A steep penalty can remove deceptive play entirely against frequent checks.','Compare the checked column and the average for the bluff row.','Apply a fixed penalty only when a false claim is exposed. Hold the checking probability fixed. Test always and never checked and identify where the preferred action changes.'],
      ['false-challenge','False challenge cost','Transferring two points from a mistaken challenger to the honest claimant raises the value of telling the truth.','A real challenger may inspect less often in response. The scripted checking rate here stays fixed.','Choose Truth on a checked turn. Its payoff now rises from two to four.','Make an incorrect challenge compensate the honest claimant. Retain the caught-bluff penalty. Test all four combinations of claim and challenge, then check whether human inspection rates change.']
    ],
    rules:{
      labels:['Truth','Bluff'],init:()=>({next:random(1370),score:0,log:[]}),
      locked:r=>r.n===12,
      describe:(r,v)=>'Average truth '+average(v,0).toFixed(2)+', bluff '+average(v,1).toFixed(2)+'. Score '+r.score,
      step(r,v,i){
        const audit=r.next()<v[1]/100,pay=payoffs(v,i)[+audit];
        r.log.push({audit,pay});r.score+=pay;
        return (audit?'Checked ':'Passed ')+signed(pay);
      }
    },
    paint(k,r,v){
      const {label,center,box,chip,foot,ink,gold,note,teal}=k;
      const x=[97,257,413,589];
      ['Claim','Pass','Check','Average'].forEach((t,i)=>center(t,x[i],84,17,stone));
      ['Truth','Bluff'].forEach((name,i)=>{
        const y=103+i*64,a=average(v,i),best=a>=average(v,1-i);
        box(33,y,651,55,best?mint:milk,7);
        [name,...payoffs(v,i).map(signed),a.toFixed(2)].forEach((s,j)=>center(s,x[j],y+35,20,best?teal:ink));
      });
      label('Payoffs     ·     Gold means checked',35,265,18,ink);
      range(12,i=>{
        const row=r.log[i];
        chip(row?signed(row.pay):'?',34+55*i,286,48,48,row?row.audit?gold:milk:faded,ink,18);
      });
      note(v[1]+'% checks   ·   Higher average shaded',379);
      foot('Your score  '+r.score,'Claims  '+r.n+' of 12');
    }
  });

  function recordOdds(n,sample){
    // If the best arrives at j, the best of its predecessors must lie in
    // the sample. Sum these mutually exclusive cases over all j.
    let p=0;
    for(let i=sample;i<n;i++)p+=sample/i/n;
    return p;
  }
  g.recordOdds=recordOdds;
  function bestSeen(r){
    const values=r.order.slice(0,r.index+1);
    return values.indexOf(Math.min(...values));
  }
  function candidate(r,v){return v[0]===0?r.index:bestSeen(r)}
  function relative(r,j){return 1+r.order.slice(0,j).filter(n=>n<r.order[j]).length}
  board({
    group:'One offer at a time',question:'Should a declined opportunity disappear forever?',start:'optimal-stopping',selector:'After passing',
    controls:['Offers/5 10','Observe first/1 4','Order seed/1 99'],defaults:[8,3,39],
    links:[['Wolfram MathWorld · Secretary problem and finite success probability','https://mathworld.wolfram.com/SecretaryProblem.html'],
      ['University of Vienna · No recall and free recall (PDF)','https://homepage.univie.ac.at/karl.schlag/research/decision/secretary-problem-1%20conf.pdf#page=6']],
    heading:'A disappearing opportunity makes waiting a real decision',
    evidence:'Only each offer’s rank among those seen at arrival is known. Rank one marks a new record. The first few are an observation period. With no recall the sample rule takes the next record, falling back to the last offer. With free recall the rule inspects everything and takes the best. The quoted success rate assumes distinct offers in a uniformly random order and use of the rule from the start.',
    experiment:'Choose Run rule for eight offers after three observations. Change only recall. Inspect the final ranks, then vary the seed. Compare the sampled result with the exact no-recall chance.',
    rows:[
      ['optimal-stopping','Optimal stopping problem','When a rejected offer vanishes, an early sample provides a benchmark. Taking the next record trades waiting against missing a good offer forever.','The best sample size depends on the number of offers and the objective. A fixed fraction is only an approximation for long sequences.','Compare the calculated chance at two, three and four observations before changing the seed.','Present random offers using only relative ranks. Forbid recall. Preserve the sequence and compare a sample-then-record policy with exact success probabilities across several cutoffs.','secretary problem best choice'],
      ['free-recall','Free recall','Keeping all offers available removes the cost of passing. Without a waiting penalty, inspecting every offer guarantees the best choice.','A deadline, waiting cost or expiring offer changes the reason to wait.','Pass until the final offer and compare the available pick with the latest arrival.','Retain access to all seen offers. Keep order and ranks fixed. Verify the best seen offer remains available after each pass and waiting to the end can recover the overall best.']
    ],
    rules:{
      labels:['Pass','Choose available','Run rule'],
      init:([,n,skip,seed])=>({order:shuffle(range(n,i=>i+1),random(seed)),index:skip,picked:-1}),
      locked:(r,[,n],i)=>r.picked!==-1||i===0&&r.index===n-1,
      describe:(r,v)=>r.picked===-1?'Offer '+(r.index+1)+', relative rank '+relative(r,r.index)+'. Available '+(candidate(r,v)+1):'Chosen final rank '+r.order[r.picked],
      step(r,v,i){
        if(!i){r.index++;return ''}
        if(i===2)while(r.index<v[1]-1&&(v[0]||relative(r,r.index)!==1))r.index++;
        r.picked=candidate(r,v);
        return r.order[r.picked]===1?'Best offer':'Chose offer '+(r.picked+1);
      }
    },
    paint(k,r,[m,n,skip,seed]){
      const {label,center,word,box,chip,foot,ink,teal,gold,note}=k;
      const done=r.picked>=0,win=done&&r.order[r.picked]===1,best=bestSeen(r),w=650/n;
      label('Arrival ranks   ·   1 means new record',35,78,18,ink);
      word('Seed  '+seed,682,78,16,stone,600,'right');
      range(n,i=>{
        const x=35+w*i,seen=i<=r.index;
        const chosen=done?i===r.picked:i===candidate(r,[m]);
        if(chosen)box(x-3,107,w-2,91,gold,7);
        center(i+1,x+(w-8)/2,131,16,stone);
        chip(seen?relative(r,i):'?',x,144,w-8,50,!seen?faded:i<skip?sand:mint,ink);
      });
      label(done?'Final ranks   ·   gold marks your choice':'Gold marks your available pick',35,236,18,ink);
      if(done)r.order.forEach((rank,i)=>chip(rank,35+w*i,253,w-8,44,rank===1?teal:milk,rank===1?milk:ink));
      else note('Current   '+(r.index+1)+'      ·      Best so far   '+(best+1)+'      ·      Observed first   '+skip,282);
      const p=m?1:recordOdds(n,skip);
      box(36,323,648,19,faded,5);box(36,323,648*p,19,teal,5);
      note('Rule from the start   ·   '+probability(p)+' chance of the best offer',381);
      foot(done?win?'Best offer selected':'Final rank  '+r.order[r.picked]:m?'Keep the best seen':'Current offer only','Offers  '+n);
    }
  });
})();
