// Three replenishing depots, with a reproducible reward stream for each.
// The arm chosen by the policy never reads the diagnostic success rates.
(() => {
  'use strict';
  const y=window.guide.yard;
  const {V,register,panel,status,seeded,green,ink,purple,amber,chalk,sea,slate,pale}=y;
  const {min,max,floor,round,sqrt,log}=Math;
  const colors=[green,purple,amber],pct=p=>Math.round(p*100)+'%';
  function beta(a,b,random){
    // For positive integer shapes use sums of unit-rate exponentials.
    function gamma(n){
      let sum=0;
      for(let k=0;k<n;k++)sum-=Math.log(1-random());
      return sum;
    }
    const l=gamma(a),r=gamma(b);
    return l/(l+r);
  }
  function bandits(id,[seed,c,swap,param]){
    const random=seeded(seed*3857+9),ties=seeded(seed*727+57);
    const outcomes=[0,1,2].map(j=>seeded(seed*25137+7313*j));
    const prior=id==='thompson'?param:1;
    const init=id==='optimistic'?param:0;
    const avg=[init,init,init],n=[0,0,0],wins=[0,0,0],history=[];
    let regret=0;
    for(let t=0;t<120;t++){
      const rates=swap&&t>=60?[c/100,.58,.34]:[.34,.58,c/100];
      let method='Highest estimate';
      let scores=avg.slice();
      const p=id==='epsilon'?param/100:id==='recency'?.15:0;
      if(id==='thompson'){
        scores=scores.map((v,j)=>beta(prior+wins[j],prior+n[j]-wins[j],random));
        method='Posterior draw';
      }
      if(id==='ucb'){
        scores=scores.map((v,j)=>n[j]?v+param*sqrt(log(t)/n[j]):Infinity);
        method='Upper bound';
      }
      const top=max(...scores);
      const equal=[0,1,2].filter(j=>scores[j]===top);
      let action=equal[floor(ties()*equal.length)];
      if(p&&random()<p){action=floor(random()*3);method='Random trial'}
      const won=+(outcomes[action]()<rates[action]);
      wins[action]+=won;n[action]++;
      const alpha=id==='recency'?param:id==='optimistic'?.25:1/n[action];
      avg[action]+=alpha*(won-avg[action]);
      regret+=max(...rates)-rates[action];
      const estimate=id==='thompson'?n.map((s,j)=>(prior+wins[j])/(2*prior+s)):avg.slice();
      history.push({action,won,rates,n:n.slice(),wins:wins.slice(),scores,estimate,regret,method});
    }
    return {history,swap};
  }
  function showBandit(o,d,u){
    const t=min(119,floor(120*u)),h=d.history[t];
    const label='ABC'[h.action],total=h.wins.reduce((a,b)=>a+b,0);
    status(o,label+(h.won?' · found':' · empty'),'Try '+(t+1)+' · '+total+' finds · gap '+h.regret.toFixed(1),u);
    panel(o,(b,debug)=>{
      b.plate(14,14,740,240);
      b.text('Depot',36,46,18,slate);
      b.right('Pick score',268,46,18,slate);b.right('Visits',365,46,18,slate);
      b.text('New estimate',416,46,18,slate);b.right('Actual',726,46,18,slate);
      for(let j=0;j<3;j++){
        const cy=99+57*j,col=colors[j],on=j===h.action;
        if(on)b.box(27,cy-24,711,48,9,pale);
        b.pawn(V(52,cy),col,17,'ABC'[j]);
        if(on)b.text('←',87,cy,26,col);
        b.right(isFinite(h.scores[j])?h.scores[j].toFixed(2):'new',268,cy,21,ink);
        b.right(h.n[j],365,cy,21);
        b.gauge(410,cy,110,h.estimate[j],col,16);
        b.right(h.estimate[j].toFixed(2),602,cy,20,col);
        b.right(debug?pct(h.rates[j]):'?',726,cy,20,slate);
      }
      b.plate(14,269,740,134);
      b.text('Choices · one column per trial',37,294,17,slate);
      b.right(d.swap?'A and C swap after 60':'Steady rates',727,294,17,slate);
      for(let j=0;j<120;j++){
        const x=38+j*5.77,h=d.history[j];
        b.box(x,317,4.8,62,1,pale);
        if(j<=t)b.box(x,h.won?317:347,4.8,h.won?62:32,1,colors[h.action]);
      }
      if(d.swap)b.line(V(384,312),V(384,388),ink,2,[5,3]);
      b.strip(h.method,'Tall mark = find');
    });
  }
  register('bandits',bandits,showBandit);
  y.beta=beta;
})();

// A six-step path with a reward only at the exit. Each replay stores the
// changes made by each update. All methods use the identical trajectory.
(() => {
  'use strict';
  const y=window.guide.yard;
  const {V,register,panel,status,green,red,ink,purple,amber,chalk,sea,sun,slate,pale}=y;
  const {min,max,round,floor}=Math;
  const size=6;
  function delayed(id,[reward,alpha,gamma,extra]){
    const horizon=id==='n-step'?extra:id==='returns'?size:1;
    const lambda=id==='eligibility'?extra:0;
    const values=Array(size).fill(0),snapshots=[];
    for(let lap=1;lap<=8;lap++){
      const traces=Array(size).fill(0);
      for(let t=0;t<size;t++){
        const prior=values.slice(),updates=[];
        const from=id==='returns'?t===size-1?0:size:t-horizon+1;
        const to=t===size-1?size-1:t-horizon+1;
        if(id==='eligibility'){
          for(let j=0;j<size;j++)traces[j]=traces[j]*gamma*lambda+(j===t?1:0);
          const target=t===size-1?reward:gamma*values[t+1];
          const delta=target-values[t];
          for(let i=0;i<size;i++)if(traces[i]){
            values[i]+=alpha*traces[i]*delta;updates.push(i);
          }
        }else for(let i=max(0,from);i<=to;i++){
          const target=(i+horizon>=size)?gamma**(size-1-i)*reward:gamma**horizon*values[i+horizon];
          values[i]+=alpha*(target-values[i]);updates.push(i);
        }
        snapshots.push({lap,t,updates,prior,values:values.slice(),traces:traces.slice()});
      }
    }
    return {reward,gamma,snapshots,target:gamma**(size-1)*reward};
  }
  function showDelayed(o,d,u){
    const at=min(d.snapshots.length-1,floor(u*d.snapshots.length)),s=d.snapshots[at];
    status(o,'Lap '+s.lap,'Step '+(s.t+1)+' · start '+s.values[0].toFixed(2)+' · exact '+d.target.toFixed(2),u);
    panel(o,(b,debug)=>{
      b.plate(14,14,740,385);
      b.text('Estimated reward ahead',36,48,21);
      b.right('Exit +'+d.reward,726,48,20,green);
      const x=i=>84+i*118;
      for(let i=0;i<size;i++){
        const cy=282,h=s.values[i]/d.reward*162,goal=162*d.gamma**(size-i-1);
        b.box(x(i)-39,120,78,162,10,pale);
        if(h>0)b.box(x(i)-39,cy-h,78,h,min(9,h*.5),s.updates.includes(i)?purple:green);
        if(debug)b.line(V(x(i)-43,cy-goal),V(x(i)+43,cy-goal),amber,3,[4,4]);
        b.center(+s.values[i].toFixed(2),x(i),91,20,ink);
        b.center(i?'S'+(i+1):'Start',x(i),311,18,slate);
        if(i+1<size)b.arrow(V(x(i)+28,350),V(x(i+1)-28,350),'#92a9a0',2,5);
        if(s.t===i)b.pawn(V(x(i),350),green,18,i+1);
        else if(s.traces[i]&&debug)b.dot(V(x(i),350),4+12*s.traces[i],purple);
        else b.dot(V(x(i),350),7,slate);
      }
      b.strip(s.updates.length?'Updated · '+s.updates.map(i=>'S'+(i+1)).join('  '):'Collecting future steps',
        debug?'Dashed = exact':'Purple = update');
    });
  }
  register('delayed',delayed,showDelayed);
})();

// A small stochastic grid used by both planning and learning experiments.
// Entry into a terminal pays its visible reward and ends that episode.
(() => {
  'use strict';
  const y=window.guide.yard;
  const {V,toward,register,panel,status,green,red,ink,purple,amber,chalk,sea,sun,slate,pale,seeded}=y;
  const {min,max,abs,round,floor}=Math;
  const cols=7,rows=5,n=cols*rows,start=14,near=29,far=20;
  const exits={20:10,29:3,23:-10,24:-10,25:-10};
  const walls=[9,12];
  const states=Array.from({length:n},(_,i)=>i).filter(i=>!walls.includes(i)&&!(i in exits));
  const names=['Right','Up','Left','Down'];
  const offsets=[1,-cols,-1,cols];
  const active=new Set(states);
  const maxIndex=a=>a.indexOf(max(...a));
  const zero=()=>Array(n).fill(0);
  function step(i,a){
    const j=i+offsets[a];
    if(j<0||j>=n||walls.includes(j)||abs(i%cols-j%cols)>1)return i;
    return j;
  }
  const transitions=Array.from({length:n},(_,i)=>offsets.map((_,a)=>[a,(a+1)%4,(a+3)%4].map(d=>step(i,d))));
  function backup(i,v,discount,slip,cost){
    return transitions[i].map(outcomes=>outcomes.reduce((sum,j,k)=>
      sum+(k===0?1-slip:slip/2)*(exits[j]??(discount*v[j]-cost)),0));
  }
  // Start policy: shortest safe deterministic walk to one chosen color.
  function baseline(goal){
    const queue=[goal],d=zero().fill(Infinity);
    d[goal]=0;
    for(let k=0;k<queue.length;k++){
      const i=queue[k];
      for(let j=0;j<4;j++){
        const s=step(i,j);
        if(active.has(s)&&d[i]+1<d[s]){d[s]=d[i]+1;queue.push(s)}
      }
    }
    return d.map((v,i)=>maxIndex(offsets.map((s,a)=>-d[step(i,a)])));
  }
  function sweep(v,policy,gamma,slip,cost){
    const next=zero(),actions=zero(),q=[];
    let delta=0;
    for(const i of states){
      q[i]=backup(i,v,gamma,slip,cost);
      const action=policy?policy[i]:maxIndex(q[i]);
      actions[i]=action;next[i]=q[i][action];
      delta=max(delta,abs(next[i]-v[i]));
    }
    return {v:next,actions,q,delta};
  }
  function converge(policy,gamma,slip,cost){
    let frame={v:zero(),delta:Infinity},k=0;
    while(frame.delta>1e-8&&k<2000){
      frame=sweep(frame.v,policy,gamma,slip,cost);
      k++;
    }
    return {...frame,passes:k};
  }
  function plans(id,[discount,noise,cost,option]){
    const slip=noise/100,frames=[];
    const policy=baseline(option?far:near);
    let focus=start;
    if(id==='policy-iteration'){
      let current=policy;
      // Evaluate to a tight residual before changing any actions.
      for(let k=0;k<40;k++){
        const f=converge(current,discount,slip,cost),next=current.slice();
        let changes=0;
        for(const i of states){
          const best=maxIndex(f.q[i]);
          if(f.q[i][best]-f.q[i][current[i]]>1e-7){next[i]=best;changes++}
        }
        frames.push({...f,changes});
        if(!changes)break;
        current=next;
      }
    }else if(id==='action-values'){
      const f=converge(null,discount,slip,cost);
      focus=[start,16,17,18,19,30][option];
      for(let a=0;a<4;a++)frames.push({...f,look:a});
    }else{
      const kMax=id==='policy-value'?30:option;
      let v=zero();
      for(let k=0;k<kMax;k++){
        const next=sweep(v,id==='policy-value'?policy:null,discount,slip,cost);
        frames.push(next);v=next.v;
      }
    }
    return {frames,focus,discount,slip,cost};
  }
  const add=(a,b)=>a.map((v,i)=>(v+b[i])/2);
  const meanPolicy=(q,epsilon)=>(1-epsilon)*max(...q)+epsilon*q.reduce((a,b)=>a+b)/4;
  function train(id,[seed,rate,alpha]){
    const slip=0,discount=.95,cost=.15,eps=rate/100;
    // Optimism makes it worth trying the long corridor before settling
    // permanently on the nearby +3 exit. Terminal states never bootstrap.
    const table=()=>Array.from({length:n},()=>[4,4,4,4]);
    const q0=table(),q1=table(),frames=[];
    const rng=seeded(seed*187+2471),backupRng=seeded(seed*487+77);
    const double=id==='double-q';
    const view=i=>double?add(q0[i],q1[i]):q0[i];
    const choose=i=>{
      if(rng()<eps)return floor(4*rng());
      const v=view(i),best=max(...v),ties=v.map((x,j)=>j).filter(j=>v[j]===best);
      return ties[floor(rng()*ties.length)];
    };
    let wins=0,falls=0;
    for(let episode=0;episode<300;episode++){
      const path=[start];
      let p=start,a=choose(p),delta=0;
      for(let t=0;t<70;t++){
        const j=step(p,a),terminal=j in exits;
        const reward=terminal?exits[j]:-cost;
        const next=terminal?0:choose(j);
        const first=!double||backupRng()<.5;
        const chosen=first?q0:q1,other=first?q1:q0;
        let future=0;
        if(!terminal){
          if(id==='sarsa')future=chosen[j][next];
          else if(id==='expected-sarsa')future=meanPolicy(chosen[j],eps);
          else if(double)future=other[j][maxIndex(chosen[j])];
          else future=max(...chosen[j]);
        }
        const error=reward+discount*future-chosen[p][a];
        chosen[p][a]+=alpha*error;
        delta=max(delta,abs(error));
        p=j;a=next;path.push(p);
        if(terminal)break;
      }
      if(p===far)wins++;
      if(exits[p]<0)falls++;
      const q=zero().map((_,i)=>view(i).slice());
      frames.push({v:q.map(v=>max(...v)),actions:q.map(maxIndex),q,path,delta,wins,falls,
        outcome:p===near?'Small goal':p===far?'Large goal':p in exits?'Pit':'Time cap'});
    }
    return {frames,focus:start,slip,discount,cost};
  }
  const point=i=>V(56+i%cols*64,98+floor(i/cols)*64);
  const namesOf={
    'value-iteration':'Value iteration','policy-value':'Fixed policy','policy-iteration':'Policy iteration',
    'action-values':'Action values','q-learning':'Q-learning',sarsa:'SARSA','expected-sarsa':'Expected SARSA','double-q':'Double Q'
  };
  function show(o,d,u){
    const t=min(d.frames.length-1,floor(u*d.frames.length)),f=d.frames[t];
    const learning=!!f.path,chosen=d.focus,label=f.look!=null?'Try '+names[f.look]:learning?'Run '+(t+1):f.changes!=null?'Policy '+(t+1):'Sweep '+(t+1);
    const readout=learning?f.outcome+' · big '+f.wins+' · pits '+f.falls:
      'Value '+f.v[chosen].toFixed(2)+' · '+names[f.actions[chosen]]+(f.changes!=null?' · '+f.changes+' changes':'');
    status(o,label,readout,u);
    panel(o,(b,debug)=>{
      b.plate(14,14,465,388);b.plate(491,14,263,388);
      b.text(namesOf[o.id],28,43,20,ink,'left',710,285);
      b.right(label,462,43,17,slate);
      for(let i=0;i<n;i++){
        const p=point(i),wall=walls.includes(i),end=i in exits;
        const v=end?exits[i]:f.v[i];
        const shade=wall?'#728887':end?v>=0?green:'#aa4739':v>=0?'rgba(26,162,124,'+(.08+.45*min(v/10,1))+')':
          'rgba(217,85,51,'+(.08+.4*min(-v/10,1))+')';
        b.box(p.x-30,p.y-30,60,60,6,shade,i===chosen?ink:null,3);
        if(wall)continue;
        if(end){
          b.center(v>0?'+'+v:v,p.x,p.y,21,chalk);continue;
        }
        if(debug)b.center(+v.toFixed(1),p.x,p.y-12,16,ink);
        const a=f.actions[i],dx=[1,0,-1,0][a],dy=[0,-1,0,1][a],z=p.y+(debug?11:0);
        b.arrow(V(p.x-11*dx,z-11*dy),V(p.x+11*dx,z+11*dy),ink,2.4,6);
      }
      if(learning&&debug){
        for(let i=1;i<f.path.length;i++){
          const a=point(f.path[i-1]),p=point(f.path[i]);
          const end=i===f.path.length-1?toward(p,a,.4):p;
          b.line(a,end,purple+'af',3,[4,3]);
        }
        b.dot(point(f.path.at(-1)),25,null,purple,3);
      }
      if(f.look!=null&&debug){
        const src=point(chosen);
        for(let i=0;i<3;i++){
          const p=point(transitions[chosen][f.look][i]);
          b.dot(p,26,null,i?purple:amber,i?2:4,i?[6,4]:[]);
          if(distinct(p,src))b.arrow(toward(src,p,.29),toward(src,p,.59),i?purple:amber,3,7);
        }
      }
      b.text('Boxed tile',511,45,21);
      b.text('Action',510,94,17,slate);b.right('Value',731,94,17,slate);
      for(let a=0;a<4;a++){
        const cy=137+a*49,chosenMove=f.actions[chosen]===a,seen=f.look===a;
        b.box(507,cy-20,228,40,8,chosenMove?green:pale,seen?amber:null,3);
        b.text(names[a],519,cy,18,chosenMove?chalk:ink);
        b.right(+f.q[chosen][a].toFixed(2),722,cy,19,chosenMove?chalk:ink);
      }
      b.text(learning?'Episode length':f.look!=null?'Intended move':f.changes!=null?'Policy changes':'Largest update',510,337,17,slate);
      b.text(learning?(f.path.length-1)+' steps':f.look!=null?names[f.look]:f.changes!=null?f.changes:f.delta.toFixed(3),510,369,20,ink);
      b.strip(learning?'Purple · sampled episode':f.look!=null?'Amber · intended    Purple · slip':'Numbers · immediate exit reward',
        learning?'Large goal '+f.wins+' / '+(t+1):'Slip '+round(d.slip*100)+'%');
    });
  }
  function distinct(a,b){return a.x!==b.x||a.y!==b.y}
  register('planningGrid',plans,show);
  register('trainingGrid',train,show);
  y.mdp={step,transitions,states,exits,start,near,far,backup,baseline,sweep,converge,meanPolicy};
})();

(() => {
  'use strict';
  const g=window.guide,{field,choice,study}=g.yard;
  Object.assign(g.sources,{
    introductory:['Gettysburg College · Greedy decisions and moving estimates','https://cs.gettysburg.edu/~tneller/cs391/03sp/ch2.html'],
    bandits:['MIT 6.790 · Multi-armed bandits','https://gradml.mit.edu/reinforcement/bandit/'],
    exploration:['UC Berkeley CS 188 · Exploration and exploitation','https://inst.eecs.berkeley.edu/~cs188/textbook/rl/eae.html'],
    thompson:['Russo et al. · A tutorial on Thompson sampling (PDF)','https://web.stanford.edu/~bvr/pubs/TS_Tutorial.pdf#page=13'],
    planningValues:['UC Berkeley CS 188 · Value iteration','https://inst.eecs.berkeley.edu/~cs188/textbook/mdp/value-iteration.html'],
    planningPolicy:['UC Berkeley CS 188 · Policy iteration','https://inst.eecs.berkeley.edu/~cs188/textbook/mdp/policies-iteration.html'],
    sampleValues:['Yang · Value-based reinforcement learning','https://hankyang.seas.harvard.edu/OptimalControlReinforcementLearning/value-rl.html'],
    modelFree:['UC Berkeley CS 188 · Model-free learning','https://inst.eecs.berkeley.edu/~cs188/textbook/rl/mfl.html'],
    td:['Johns Hopkins · Temporal-difference learning (PDF)','https://mallada.ece.jhu.edu/docs/teaching/2025-summer%20school/Lecture%207%20-%20Notes.pdf#page=1']
  });
  const seed=field('Trial seed',1,36,1,1,'','Each depot has its own sequence of outcomes indexed by visit count.');
  const chance=field('C success rate',10,95,78,1,'%','A begins at 34% and B at 58%. Only the simulator knows these rates.');
  const swap=choice('After 60 trials',1,['Keep rates','Swap A and C'],'The scout receives no notice when a rate changes.');
  const depot=[seed,chance,swap];
  const depotHint='Scores precede the pick. Estimates include its result. The gap adds up missed expected reward.';
  study('Learning where to search','bandits','introductory bandits exploration','When should the scout try something new?',
    'A scout opens one depot per trial. It learns only that depot’s outcome. The Actual column is a diagnostic hidden from the policy. Greedy selection follows the highest observed average, breaking ties with a repeatable random draw. Epsilon-greedy sometimes picks any depot, including its current favorite. The gap adds the difference between the best true rate and the chosen rate at each step. It describes expected opportunity cost on this run.',
    'Use seed one and a rate swap after 60 trials. Watch C’s old successes keep attracting the greedy scout. Try 15% random choices. Repeat with another seed before comparing the totals.',[
    ['epsilon','Epsilon-greedy exploration',[...depot,field('Random choice',0,100,15,1,'%','Chance to draw uniformly from all three locations instead of taking the best current estimate.')],
      'Occasionally trying another location gives the scout evidence it could never collect by repeating its favorite. Epsilon is the chance of this random trial.',
      'Read the reason under the panel. At zero, compare the visit split with always choosing the highest estimate.',
      'A fixed exploration rate keeps spending trials on weak options. Luck can still leave a good depot unvisited in a short session.',
      'Mix greedy action selection with uniform exploration. Preserve reward rates and seed separate streams for outcomes and choices.',
      'At zero reproduce greedy behavior. At 100% inspect the long-run distribution and check that all legal actions remain eligible.'],
    ['bandit-greedy','Greedy bandit policy',depot,
      'Choosing the best observed average exploits known successes. A depot with an early win can keep beating alternatives with no observations.',
      'Watch for a row with zero visits. Change the seed and see whether the scout commits to a different location.',
      'A poor first impression can persist indefinitely. The action never receives counterfactual rewards for unchosen depots.',
      'Choose the highest estimated action value and update only the sampled action. Keep the initial values and tie policy explicit.',
      'Replay a fixed reward trace. Check the sample averages, including a never-visited option, then reverse two true success rates.']
  ],{hint:depotHint,question:'Why does my bot keep checking the same empty place?'});
  study('Learning where to search','bandits','introductory exploration','How much should yesterday’s results matter?',
    'A running average changes by one divided by visit count times the prediction error. A fixed update fraction keeps reacting to recent events. The optimistic example starts all estimates high and uses a fixed quarter-step correction. An untried location can look better than a disappointing first choice. Optimism is temporary and can fade before conditions change.',
    'In recency weighting, try 0.05 and 0.8 while leaving the swap enabled. Watch the estimate after one failure. In the optimistic version start above one and count how quickly each depot receives a trial.',[
    ['optimistic','Optimistic initial values',[...depot,field('Starting estimate',0,2,1.3,.1,'','Values above one are intentionally more attractive than a certain win.')],
      'An untested action retains a high starting estimate. Correcting a chosen action toward its observed reward can make an untested alternative attractive.',
      'The first scores can exceed one. Watch how the quarter-step updates draw them toward actual outcomes.',
      'An optimistic score is an incentive to explore and can sit outside the range of valid probabilities. It will not automatically return after a change.',
      'Initialize action values optimistically and use a fixed update fraction. Keep the reward scale, selection rule and outcomes unchanged.',
      'Compare early visit counts against zero initialization and test a late reward change after the initial bias has decayed.'],
    ['recency','Recency-weighted learning',[...depot,field('Update fraction',.05,1,.3,.05,'','Move this fraction of the way from old estimate to latest reward. Random choices remain at 15%.')],
      'A fixed fraction gives new results lasting influence even after many visits. Old observations fade each time the same action is sampled again.',
      'Compare a small update with one, where the newest outcome completely replaces the old estimate.',
      'Fast updates react to noise as well as real changes. An ignored action receives no fresh evidence.',
      'Use a constant step size to track changing rewards. Keep exploration and outcome streams fixed. Log each estimate before and after the reward.',
      'After one success and one failure, reproduce the weighted estimate by hand. Compare recovery after a rate switch and variation under steady rates.']
  ],{hint:depotHint});
  study('Learning where to search','bandits','bandits thompson mcts','How can uncertainty guide the next trial?',
    'The confidence rule adds a bonus proportional to the square root of log total trials divided by visits to that depot. An untried action goes first. Thompson sampling draws a possible success rate for each option from a Beta distribution and takes the highest draw. Successes and failures update the two shape parameters. Both examples retain old evidence when rates change.',
    'Turn off the rate swap. Compare the pick scores and the new estimates after ten visits. An upper confidence score can exceed one. The posterior draw stays inside the probability range. Repeat with the swap enabled.',[
    ['ucb','Upper confidence bound',[...depot,field('Uncertainty bonus',0,3,1,.1,'×','Multiply the exploration bonus for each sampled action.')],
      'A lightly sampled location gets an extra reason to be tried. The bonus shrinks as visits accumulate, so a well-tested favorite has to rely on its observed reward.',
      'Look for a score above the estimate on a rarely visited row. The first three picks each test a new option.',
      'These bonuses encourage exploration under specific assumptions. The score is a ranking device, and changing reward rates can invalidate the old history.',
      'Rank each option by observed mean plus a count-based uncertainty bonus. Preserve the rewards and visit each untested action before dividing by its count.',
      'Check zero-visit behavior, compare the bonus at one and many visits, and test both stationary and changing rates.'],
    ['thompson','Thompson sampling',[...depot,field('Prior count per side',1,12,1,1,'','Begin with this many successes and failures for every depot.')],
      'Drawing a possible success rate for each option lets uncertain alternatives win some trials. With more evidence the draws tend to cluster closer to the observed rate.',
      'Compare the changing Pick score with the smoother estimate. Increase the prior count and inspect the first few trials.',
      'The Beta model assumes binary outcomes and fixed unknown rates. A surprised scout keeps its old observations after the swap.',
      'Sample one success probability per legal option from its Beta posterior. Preserve the binary reward rule and update only the chosen option.',
      'Check that one success increments the first shape parameter and one failure increments the second. Confirm all sampled rates lie between zero and one.']
  ],{hint:depotHint});
  const discount=field('Discount',.4,.98,.95,.01,'','Each step multiplies future value by this factor.');
  const slip=field('Slip chance',0,50,15,1,'%','A slip rotates the intended move left or right with equal probability.');
  const cost=field('Ordinary step cost',0,1.5,.15,.05,'','Pay for a nonterminal move, including a bump into a wall.');
  const base=choice('Initial destination',0,['Small exit','Large exit'],'Start with shortest safe routes under deterministic movement.');
  const horizon=field('Sweeps',1,40,24,1,'','Each sweep uses the entire previous value map.');
  const gridHint='The boxed tile drives the table. Enter a numbered exit once. A wall bump stays in place.';
  study('Planning under uncertainty','planningGrid','planningValues planningPolicy','Which action is best when movement can slip?',
    'Each intended direction has three possible outcomes. The intended move gets one minus the slip probability. The two sides split the remainder. Entry into a numbered exit pays that number and ends play. Other moves pay the step cost and add discounted future value. An arrow picks a highest-scoring direction on the current map. At exact ties this board reads right, up, left and down.',
    'Start with no slip. Inspect the corridor above the three pits. Raise slip probability and look for the policy to take a safer route. Lower the discount separately and check whether the nearer exit wins.',[
    ['value-iteration','Value iteration',[discount,slip,cost,horizon],
      'Repeatedly replacing each tile’s value with its best expected next step carries distant rewards back toward the start. Early sweeps can only see a short way ahead.',
      'Scrub from sweep one. Watch the large exit influence more arrows and inspect the changing values in the boxed start tile.',
      'It needs a model of rewards and transitions. Too few sweeps can favor a nearby exit simply because the other reward has not reached the start.',
      'Compute synchronous Bellman optimality updates for a stochastic movement grid. Keep terminal rewards one-shot and log the largest update.',
      'Check one sweep by hand. Compare the converged value and greedy decisions with policy iteration under the same discount and movement noise.'],
    ['action-values','One-step action values',[discount,slip,cost,choice('Inspect tile',3,['Start','Left ledge','Center ledge','Right ledge','Before goal','Below pits'],'Highlight the possible destinations of one intended action at a time.')],
      'The best-looking neighboring tile can be a risky choice when a slip leads into a pit. Weighting all outcomes gives the value of attempting that action.',
      'The shaded table row is the best action. The amber outline cycles through intended steps while purple outlines mark possible slips.',
      'A one-step calculation depends on the continuation values. This board first solves those values to a small numerical tolerance.',
      'Show each action’s expected return on a solved value map. Preserve the movement probabilities and include blocked moves that stay on the same tile.',
      'Pick a tile beside a hazard. Recompute the three weighted outcomes manually and compare the selected action at zero and nonzero slip.']
  ],{hint:gridHint,question:'Why does my bot risk a pit for a shortcut?'});
  study('Planning under uncertainty','planningGrid','planningPolicy planningValues','When may a policy change?',
    'Evaluating a policy holds its arrows fixed and asks what return they produce. Policy iteration alternates evaluation with improvement. This model evaluates the current map until the largest change falls below one hundred-millionth or 2,000 passes, then changes actions with a clear advantage. The Changes number is the proposed update for the next policy.',
    'Begin with the small exit. Compare its fixed arrows with the first improved arrows. At the final policy look for zero proposed changes. Check whether a different initial destination reaches the same value.',[
    ['policy-value','Policy evaluation',[discount,slip,cost,base],
      'Following the same directions on every sweep isolates how valuable one fixed plan is. A poor return can reveal a problem even when the path looks sensible.',
      'Arrows stay fixed while values change. Compare the start value for each initial destination under the same slip chance.',
      'Even perfectly evaluated instructions can be poor instructions. This replay stops after 30 sweeps and shows the remaining update size.',
      'Evaluate a given navigation policy without modifying it. Preserve its actions, discount and transition model. Surface the residual after each pass.',
      'Check that every arrow is unchanged. For a known deterministic path, compare the start value with the discounted sum of its rewards.'],
    ['policy-iteration','Policy iteration',[discount,slip,cost,base],
      'Once a policy is evaluated, each tile can compare its current action with alternatives. Changing strictly better actions and evaluating again can improve the whole route.',
      'Step between policies and watch the proposed change count fall to zero. The initial destination sets the starting instructions only.',
      'Accurate evaluation can take many passes. A small action-value difference may be numerical noise, so ties retain their current direction here.',
      'Alternate policy evaluation and greedy improvement. Keep tied actions stable. Report evaluation tolerance and the number of proposed replacements.',
      'Compare final start values from different initial policies. Check that no legal one-step deviation improves the final value beyond tolerance.']
  ],{hint:gridHint});
  const learningSeed=field('Training seed',1,24,3,1,'','Controls random moves and tie-breaking over 300 episodes.');
  const randomStep=field('Explore',0,60,15,1,'%','Chance of a uniformly random move on each decision.');
  const gain=field('Learning rate',.05,.95,.3,.05,'','Fraction of the prediction error applied per update.');
  const train=[learningSeed,randomStep,gain];
  const learnHint='Purple shows the last training path. Arrows mark one highest-valued action, even when tied.';
  study('Learning which way to move','trainingGrid','sampleValues modelFree td','Which future action should teach the bot?',
    'The same board now learns from sampled play, with no slips, discount 0.95 and ordinary cost 0.15. Action values start optimistically at four. Each run ends at an exit or after 70 actions. The cap resets the scout without creating a terminal reward. Arrows display one greedy action after that episode. Actual choices can explore, and a tie is broken randomly during training. Totals describe this seed and do not rank the methods universally.',
    'Compare the policies at 15% exploration. Check the purple paths near the pits, the large-goal count and pit entries after 300 episodes. Set exploration to zero and repeat on several seeds.',[
    ['q-learning','Q-learning',train,
      'The scout updates a move from its reward plus the best estimated next action. It can learn about a greedy policy even while its own training moves sometimes explore.',
      'Compare the purple path with the arrows over the pits. An exploratory step can lose a run even when the greedy route succeeds.',
      'Taking a maximum over noisy values can favor lucky overestimates. A short training run with a fixed learning rate gives no convergence guarantee.',
      'Train a tabular Q-learning policy from sampled transitions. Preserve the exploratory behavior while using the highest next value for updates.',
      'Check a single update by hand and omit continuation value at a terminal. Report training outcomes separately from evaluation with exploration disabled.'],
    ['sarsa','SARSA',train,
      'A move is updated using the next action the scout actually chose. The value of walking beside a pit can therefore include the danger of an exploratory misstep.',
      'Compare the first arrow and pit count with Q-learning. Change the exploration rate while keeping the same seed.',
      'The target changes when exploration changes. A risky sample can shift values sharply at a large learning rate.',
      'Update the current action value from the sampled next action. Preserve that choice for the next move and use zero continuation at terminal states.',
      'Construct a transition where exploration picks a weaker action. Confirm the target uses that action and compare with a maximum-value update.'],
    ['expected-sarsa','Expected SARSA',train,
      'Averaging over the possible next choices includes exploration risk without depending on which single next action was sampled for the update.',
      'Check the start values against SARSA, then change Explore. The policy still takes random actions during play.',
      'This requires the correct behavior probabilities. Averaging the next choice does not remove uncertainty in the observed transition or reward.',
      'Use Expected SARSA with the exact behavior distribution. Preserve the action set and exploration rate. Continue sampling actual moves.',
      'At zero exploration recover the greedy target. With uniform exploration verify the target becomes the arithmetic mean of legal action values.'],
    ['double-q','Double Q-learning',train,
      'One table selects the next action and another estimates that action’s value. Separating the two can reduce optimism caused by picking the largest noisy estimate.',
      'The readout combines the tables by averaging. Compare early arrows and late results with a single table across several seeds.',
      'Only one table updates per transition. With limited data this can slow learning, and a single run cannot establish lower bias.',
      'Maintain two action-value tables. Randomly choose which one learns and use the other to evaluate its preferred next action. Preserve the reward model.',
      'Force the two tables to disagree. Check which action supplies the target, confirm only one table changes and compare prediction error across independent runs.']
  ],{hint:learnHint,question:'How can a bot learn from movement mistakes without a perfect map?'});
  const prize=field('Exit reward',1,20,10,1,'','Only the final step pays a reward.');
  const future=field('Discount',.4,1,.9,.05,'','How much of a later reward remains after each step.');
  const delayed=[prize,gain,future];
  study('Delayed rewards','delayed','sampleValues td','How far back does one reward travel?',
    'A scout visits six states once per lap and earns the exit reward on its last action. The exact starting value is the reward times the discount raised to the fifth power. Monte Carlo updates from complete returns. One-step temporal difference learning bootstraps from its next estimate. Longer targets combine observed rewards with a later estimate. Eligibility traces spread a single error backward in proportion to recent visits.',
    'Scrub to the end of the first lap. With learning rate 0.3, discount 0.9 and reward ten, one-step TD changes only the final state to three. Monte Carlo changes the start to about 1.77. Set trace decay to zero and compare with TD again.',[
    ['td-zero','One-step TD learning',delayed,
      'Each step teaches the previous state using an observed reward and the next estimate. A distant reward moves backward gradually across repeated visits.',
      'Purple marks the state receiving an update. Watch the bar beside the exit rise before the next lap carries value farther back.',
      'A poor estimate at the next state can bias the current update. Information travels slowly along a long unvisited path.',
      'Apply TD(0) state updates after every transition. Preserve the discount and reset continuation value at the terminal.',
      'Start from zero estimates on a chain with only a final reward. Confirm the first lap changes just the last preterminal state.'],
    ['returns','Monte Carlo returns',delayed,
      'Waiting for the whole episode reveals the actual discounted payoff from every visited state. One terminal reward can update the entire path at once.',
      'The bars stay still until exit. At the last step each state receives its own discounted target.',
      'The return is unavailable before the episode ends. In a random environment one complete trajectory can be unusually lucky.',
      'Update state estimates from complete discounted episode returns. Preserve the same observations and fixed learning rate as the comparison.',
      'Reconstruct the return backward. Verify there is no update before the episode ends and check the exponent on the starting reward.'],
    ['n-step','Multi-step TD targets',[...delayed,field('Steps before update',1,6,3,1,'','Combine this many observed transitions with the following estimate, stopping at exit.')],
      'Looking ahead several transitions carries a reward farther back on one visit while still allowing updates before a long episode ends.',
      'Watch when the first purple bar appears. At the exit, every pending short tail receives its update.',
      'Long targets delay learning. Failing to process the last few states at the terminal silently drops important transitions.',
      'Use n-step state targets with discounted observed rewards and one later estimate. Preserve terminal handling and flush remaining updates at the exit.',
      'At one step match TD(0). At a horizon covering this entire episode match the complete-return updates, including the final state.'],
    ['eligibility','Eligibility traces',[...delayed,field('Trace decay',0,1,.75,.05,'','Multiply earlier traces by discount times this decay after each move.')],
      'A fading trace records which recent states can share the latest prediction error. Credit can reach the start without waiting for another visit.',
      'The smaller purple markers show lingering traces. Compare the first-lap start value at decay zero and one.',
      'Long traces can spread an unusual error widely. This chain visits each state once per lap, so repeated-state complications are absent.',
      'Keep accumulating eligibility traces for recently visited states. Decay them with the discount and trace factor and reset them between episodes.',
      'Check decay zero against TD(0). Inspect the first-lap update at each earlier state and verify no trace leaks across the reset.']
  ],{hint:'S1 is the start. The dot advances one state at a time. Dashed marks show exact values.',question:'How does an AI learn which earlier step led to a late reward?'});
  g.pairs.push(
    ['bandit-greedy','epsilon','Should the scout still explore?','Check whether both scouts return to A after the rate swap. Compare the visit split.'],
    ['epsilon','recency','How much history should a choice retain?','Keep exploration at 15%. Compare the response to a new result after many visits.'],
    ['ucb','thompson','Bonus or posterior draw?','Inspect each score before a pick and compare it with the updated estimate.'],
    ['policy-value','policy-iteration','Evaluate or improve the policy?','Compare the arrows after the fixed policy has had time to propagate rewards.'],
    ['q-learning','sarsa','Best next step or actual next step?','Use the same seed and inspect pit entries, successful exits and the first arrow.'],
    ['sarsa','expected-sarsa','Sample or average the next choice?','Compare the early start estimates under the same exploratory policy.'],
    ['q-learning','double-q','One table or two?','Compare the resulting action values over several training seeds.'],
    ['td-zero','returns','How far can one reward reach?','Pause just after the first exit. Count the bars that have left zero.'],
    ['td-zero','eligibility','Let earlier states share an update','At the first exit, change trace decay to zero. Compare start and end values again.']
  );
})();
