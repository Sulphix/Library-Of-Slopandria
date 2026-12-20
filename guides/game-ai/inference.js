// A seven-stop tram seldom reports the wrong stop, but its position remains
// hidden. Estimate it from actual observation probabilities in a finite HMM.
(() => {
  'use strict';
  const y=window.guide.yard;
  const {V,register,panel,status,green,ink,purple,amber,chalk,sea,sun,slate,pale,seeded}=y;
  const {max,min,abs,round,floor}=Math;
  const size=7,stops=Array.from({length:size},(_,i)=>i);
  const reports=[
    [0,1,null,3,6,4,5,6],
    [1,2,null,null,null,5,5,6],
    [4,2,2,4,3,null,1,1]
  ];
  const sum=a=>a.reduce((n,v)=>n+v,0);
  const norm=a=>a.map(v=>v/sum(a));
  const mode=a=>a.indexOf(max(...a));
  const multiply=(a,b)=>a.map((v,i)=>v*b[i]);
  const sumProduct=(a,b)=>sum(multiply(a,b));
  function matrix(move,right=.5){
    return stops.map(i=>{
      const row=stops.map(()=>0);
      row[i]=1-move;
      row[max(i-1,0)]+=move*(1-right);
      row[min(i+1,size-1)]+=move*right;
      return row;
    });
  }
  function predict(b,m){
    return stops.map(i=>sum(b.map((p,j)=>p*m[j][i])));
  }
  const weights=(report,accuracy)=>stops.map(i=>report==null?1:report===i?accuracy:(1-accuracy)/(size-1));
  function sample(probability,rng){
    let u=rng();
    for(let i=0;i<probability.length;i++){
      u-=probability[i];
      if(u<0)return i;
    }
    return probability.length-1;
  }
  function particles(net,evidence,n,seed){
    const rng=seeded(seed*7063+87);
    let list=Array.from({length:n},()=>floor(rng()*size));
    return evidence.map((obs,t)=>{
      if(t)list=list.map(i=>sample(net[i],rng));
      const prior=norm(list.map(i=>obs[i]));
      if(obs.some(w=>w!==1))list=list.map(()=>list[sample(prior,rng)]);
      const counts=stops.map(()=>0);
      for(const i of list)counts[i]++;
      return counts.map(c=>c/n);
    });
  }
  function beliefs(id,[trace,move,accuracy,count,seed]){
    const empty=id==='markov-step',emissions=empty?reports[0].map(()=>null):reports[trace];
    const net=matrix(move/100,empty?accuracy/100:.5);
    const evidence=emissions.map(i=>weights(i,accuracy/100));
    const prior=stops.map(i=>empty?+(i===trace-1):1/size);
    const filters=[],predicted=[],paths=[],smooth=[];
    let best=prior;
    for(const [t,obs] of evidence.entries()){
      const p=t?predict(filters[t-1],net):prior;
      predicted.push(p);
      filters.push(norm(multiply(p,obs)));
      const candidates=stops.map(i=>t?best.map((v,j)=>v*net[j][i]):[prior[i]]);
      const back=candidates.map(mode);
      best=stops.map(i=>max(...candidates[i])*obs[i]);
      paths.push(stops.map(i=>t?[...paths[t-1][back[i]],i]:[i]));
      // The chosen path may revise an earlier step after a new observation.
      paths[t].sequence=paths[t][mode(best)];
    }
    let beta=stops.map(()=>1);
    for(let t=evidence.length-1;t>=0;t--){
      smooth[t]=norm(multiply(filters[t],beta));
      const message=multiply(beta,evidence[t]);
      beta=net.map(row=>sumProduct(row,message));
    }
    const hist=id==='particle-filter'?particles(net,evidence,count,seed):id==='smoothing'?smooth:filters;
    return {net,emissions,filters,hist,predicted,paths:paths.map(p=>p.sequence),smooth,count};
  }
  const titles={
    'markov-step':'Without new reports','bayes-filter':'Live estimate',
    smoothing:'With future reports',viterbi:'Best complete path','particle-filter':'Sampled estimate'
  };
  function show(o,d,u){
    const t=min(7,floor(8*u)),h=d.hist[t],route=d.paths[t],viterbi=o.id==='viterbi';
    const top=mode(h),diagnostic=o.id==='bayes-filter'?d.predicted[t]:o.id==='markov-step'?d.hist[max(0,t-1)]:d.filters[t];
    const report=d.emissions[t];
    const key=o.id==='particle-filter'?d.count+' samples':o.id==='bayes-filter'?'Dash · prediction':
      o.id==='markov-step'?'Dash · previous':viterbi?'Purple · joint path':'Dash · live estimate';
    const detail=viterbi?'Path ends '+(route.at(-1)+1)+' · local peak '+(top+1):'Stop '+(top+1)+' · '+round(100*h[top])+'%';
    status(o,'Update '+(t+1),detail+' · report '+(report==null?'none':report+1),u);
    panel(o,(b,debug)=>{
      b.plate(14,14,740,213);b.plate(14,241,740,224);
      b.text(titles[o.id],36,43,21);b.right(debug?key:'Estimated positions',729,43,18,slate);
      const x=j=>84+j*100;
      for(let j=0;j<size;j++){
        const ht=h[j]*94;
        b.box(x(j)-32,86,64,94,5,pale);
        if(ht>0)b.box(x(j)-32,180-ht,64,ht,min(5,ht*.5),j===top?green:'#66b39d');
        if(debug&&!viterbi){
          const cy=180-diagnostic[j]*94;
          b.line(V(x(j)-37,cy),V(x(j)+37,cy),amber,3,[4,4]);
        }
        b.center(round(h[j]*100)+'%',x(j),71,16,j===top?green:slate);
        b.center(j+1,x(j),203,18,ink);
      }
      b.text('Stop',34,267,16,slate);
      const sx=i=>132+i*83,sy=j=>294+j*24;
      const full=o.id==='smoothing';
      for(let j=0;j<size;j++)b.center(j+1,51,sy(j),16,slate);
      for(let i=0;i<8;i++){
        b.center('t'+(i+1),sx(i),267,16,i===t?green:slate);
        for(let j=0;j<size;j++){
          const fill=i<=t||full?'rgba(0,125,114,'+(.055+.78*d.hist[i][j])+')':pale;
          b.box(sx(i)-38,sy(j)-10,76,20,4,fill);
          if((i<=t||full)&&d.emissions[i]===j&&debug)b.dot(V(sx(i)-22,sy(j)),6,sun,amber,2);
        }
        if(i<=t||full)b.dot(V(sx(i),sy(mode(d.hist[i]))),6,chalk,green,2);
        if(i===t)b.box(sx(i)-40,281,80,170,6,null,ink,2);
      }
      if(viterbi){
        for(let i=1;i<=t;i++)b.line(V(sx(i-1)+16,sy(route[i-1])),V(sx(i)+16,sy(route[i])),purple,4);
        for(let i=0;i<=t;i++)b.dot(V(sx(i)+16,sy(route[i])),6,purple,chalk,1.5);
      }
    });
  }
  register('inference',beliefs,show);
  y.hmm={matrix,predict,weights,particles};
})();

// Choose whether to open a supply crate or keep walking. A scout can report
// either a good or a bad signal. The policy responds after hearing the report.
(() => {
  'use strict';
  const y=window.guide.yard;
  const {V,register,panel,status,green,ink,purple,amber,chalk,sea,sun,slate,pale}=y;
  const {max,min,floor,round}=Math;
  const fmt=v=>String(+v.toFixed(2));
  function decision(id,[pct,prize,loss,accuracy,fee]){
    if(id==='perfect-info')fee=accuracy;
    const p=pct/100,a=id==='perfect-info'?1:accuracy/100;
    const value=q=>q*prize-(1-q)*loss;
    const open=value(p),base=max(open,0);
    const outcomes=[0,1].map(fail=>{
      const hit=fail?1-a:a,falseAlarm=1-hit;
      const chance=p*hit+(1-p)*falseAlarm;
      const posterior=p*hit/chance,score=value(posterior);
      return {chance,posterior,score,contribution:chance*max(0,score)};
    });
    const checked=outcomes[0].contribution+outcomes[1].contribution;
    const gain=checked-base,net=gain-fee;
    return {p,a,prize,loss,fee,open,base,outcomes,checked,gain,net};
  }
  function show(o,d,u){
    const scout=d.net>1e-8,perfect=o.id==='perfect-info';
    status(o,scout?'Scout first':d.open>0?'Open now':'Skip crate','Report worth '+fmt(d.gain)+' · fee '+d.fee+' · net '+fmt(d.net),u,scout?green:purple);
    panel(o,(b,debug)=>{
      b.plate(14,14,740,118);
      b.text('Without a report',37,44,21);
      b.text(round(100*d.p)+'% good   ·   +'+d.prize+' or −'+d.loss,37,93,19,slate);
      b.right('Open '+fmt(d.open)+'    Skip 0',725,44,20,slate);
      b.right('Best '+fmt(d.base),725,93,22,ink);
      for(let i=0;i<2;i++){
        const {posterior,score,chance,contribution}=d.outcomes[i];
        const left=14+376*i,mid=left+181,focus=u>.15&&u<=.8&&(u<.48?i===0:i===1);
        b.plate(left,150,364,247,focus?'#e7f8e9':chalk);
        b.text(i?'Bad report':'Good report',left+19,181,20,i?purple:green);
        b.right(fmt(chance*100)+'%',left+340,181,18,slate);
        b.text('Chance crate is good',left+19,224,17,slate);
        b.right(fmt(posterior*100)+'%',left+340,224,19,ink);
        b.gauge(left+20,253,322,posterior,green,16);
        b.center(score>0?'Open · '+fmt(score):'Skip · 0',mid,297,22,ink);
        if(debug){
          b.line(V(left+17,325),V(left+345,325),'#d0ddd1',2);
          b.center('Weighted value '+fmt(contribution),mid,358,18,slate);
        }
      }
      b.strip(perfect?'Perfect report · '+fmt(d.checked):'Noisy report · '+fmt(d.checked),'After fee '+fmt(d.checked-d.fee));
    });
  }
  register('information',decision,show);
})();

(() => {
  'use strict';
  const g=window.guide,{field,choice,study}=g.yard;
  Object.assign(g.sources,{
    markov:['UC Berkeley CS 188 · Markov models','https://inst.eecs.berkeley.edu/~cs188/textbook/hmms/markov.html'],
    hidden:['UC Berkeley CS 188 · Hidden Markov models','https://inst.eecs.berkeley.edu/~cs188/textbook/hmms/hmm.html'],
    smooth:['Carnegie Mellon · Filtering and smoothing','https://www.cs.cmu.edu/~15281-f25/coursenotes/hmm_pf/index.html'],
    particles:['UC Berkeley CS 188 · Particle filters','https://inst.eecs.berkeley.edu/~cs188/textbook/hmms/particle-filtering.html'],
    viterbi:['UC Berkeley CS 188 · Viterbi decoding','https://inst.eecs.berkeley.edu/~cs188/textbook/hmms/viterbi.html'],
    information:['Poole & Mackworth · The value of information','https://www.cs.ubc.ca/~poole/aibook/html1e/ArtInt_223.html'],
    vpi:['UC Berkeley CS 188 · Value of perfect information','https://inst.eecs.berkeley.edu/~cs188/textbook/vpis/vpi.html']
  });
  const sequence=choice('Report sequence',0,['One outlier','Long gap','Contradictions'],'The same observations feed every tracking method.');
  const move=field('Attempt to move',10,95,70,5,'%','Otherwise stay. A move beyond an endpoint also stays in place.');
  const accuracy=field('Report accuracy',20,95,75,5,'%','A wrong report is equally likely at any of the other six stops.');
  const history=[sequence,move,accuracy];
  const trackingHint='Amber marks a report. A white dot marks the most probable stop. The outline shows the selected time.';
  study('Tracking a hidden target','inference','markov hidden smooth','What can a searcher infer without seeing the target?',
    'A hidden rover occupies one of seven stops. In a step it may move one stop or stay. The prediction sums incoming probability over possible previous stops. A received report multiplies each predicted weight by the chance of that observation, then the weights are rescaled to total one. A missing report is neutral in this model. Live tracking starts with equal weights and no knowledge of the actual route.',
    'Begin with the isolated outlier. Scrub to the fifth report and compare amber with the inferred peak. Lower report accuracy and repeat. In the motion-only study start at the edge and observe how blocked moves collect there.',[
    ['bayes-filter','Bayesian filtering',history,
      'A noisy report can disagree with where the rover could plausibly have moved. Combining motion and sensor evidence lets the tracker keep several possibilities alive.',
      'Dashed marks show the prediction before each reading. Compare them with the updated bars when a surprising report arrives.',
      'An incorrect motion model can make a true sighting look unlikely. A silent observation is only neutral when silence itself carries no information.',
      'Track a distribution over reachable target positions. Predict from movement rules and correct it with the sensor likelihood. Keep unseen ground truth inaccessible.',
      'After each update verify nonnegative probabilities that sum to one. Compare a missing report, a plausible report and a conflicting one.'],
    ['markov-step','Markov motion prediction',[field('Known starting stop',1,7,3,1,'','Begin with certainty at this numbered stop.'),move,field('Move right',0,100,60,5,'%','Given a move attempt, choose the rightward direction with this probability.')],
      'When contact is lost, each possible location passes its probability to reachable neighbors. The forecast can spread around the last sighting without inventing a new observation.',
      'Watch the dashed previous distribution. Change the rightward bias and inspect the two ends of the line.',
      'The next move depends only on the current stop. A target that keeps its momentum needs direction or speed in the state.',
      'Predict an unseen target with a one-step transition model. Preserve legal movement and keep blocked probability on the current tile.',
      'Start from a known stop. Check that the distribution cannot reach two stops away in one update and that no mass disappears at a wall.']
  ],{hint:trackingHint,question:'How can I track several possible locations after losing sight of a target?'});
  study('Tracking a hidden target','inference','smooth hidden particles viterbi','An estimate for now, an earlier moment or an entire route?',
    'Smoothing combines each live distribution with a backward message from later reports. Viterbi keeps the most likely predecessor path to each stop, then reconstructs one legal sequence for the available prefix. Particle filtering keeps a finite set of samples, moves them, weights by sensor likelihood and resamples on each reading. A rare but plausible state can disappear from that finite sample.',
    'Choose Long gap and pause on the fourth update. Compare the live tracker with smoothing, which has access to later reports. In Viterbi, compare the connected purple path with the independently chosen white peaks. Try the particle tracker across multiple seeds.',[
    ['smoothing','Forward-backward smoothing',history,
      'Later sightings can clarify where a rover probably was during an earlier gap. Combining past and future evidence revises the estimate at each stop in time.',
      'All eight report columns are available immediately. The dashed live estimate lacks the future evidence used by the solid bars.',
      'Using future reports in a live reaction would give the NPC impossible knowledge. This version belongs in a replay or delayed analysis.',
      'Reconstruct earlier target beliefs with a forward-backward pass over recorded observations. Keep the online filter unchanged.',
      'Verify that smoothing and filtering agree at the final observation. Remove a later report and check how earlier estimates change.'],
    ['viterbi','Viterbi route decoding',history,
      'Picking the most likely stop separately at each time can imply a teleport. Comparing complete paths links each stop to a possible predecessor.',
      'Follow the purple line to the current time. White dots are individual live peaks and may be several stops apart.',
      'One best sequence conceals alternative explanations. It may change earlier steps as new reports arrive.',
      'Decode a most likely sequence of hidden states with Viterbi backpointers. Preserve transition constraints and report probabilities.',
      'Check every decoded transition is legal. Compare its joint score with exhaustive enumeration on a short sequence, including tied paths.'],
    ['particle-filter','Particle filtering',[...history,field('Samples',4,320,36,4,'','Move and reweight this many possible rover positions.'),field('Sample seed',1,36,3,1,'','Change random propagation and resampling while keeping the reports fixed.')],
      'A cloud of sampled guesses can stand in for a large belief table. Likely explanations receive more copies after each report.',
      'Compare the sampled bars with the dashed exact filter. Reduce the sample count and look for a plausible stop disappearing entirely.',
      'More particles cost more work and do not guarantee a better single draw. A depleted cloud may miss an unlikely turn.',
      'Propagate seeded particles through the motion model and resample using sensor likelihoods. Keep the reports fixed and expose the sample count.',
      'Compare against an exact small-state filter over multiple seeds. Check normalization, zero-weight handling and recovery after an outlier.']
  ],{hint:trackingHint});
  const prior=field('Good crate chance',5,95,40,5,'%','Prior chance of a good crate, before any report.');
  const gain=field('Good crate gain',1,20,10,1,' pts','Reward for opening a good crate.');
  const loss=field('Bad crate loss',1,20,8,1,' pts','Penalty for opening a bad one. Skipping always scores zero.');
  const fee=field('Scouting fee',0,10,1,.25,' pts','Pay once to obtain a report before deciding whether to open.');
  study('Paying for information','information','vpi information','Should the AI spend a turn to scout?',
    'The scout can skip for zero or open a crate with an uncertain payoff. A free report is worth the average best result after responding to each signal, less the best result available before seeing it. In this example signals have equal accuracy on good and bad crates. The fee is paid even when the scout ultimately skips. A tie favors acting without the report.',
    'At a 40% good chance with +10 and −8 payoffs, skipping earns zero. A perfect report is worth four before its fee. At 50% accuracy the two signals carry identical information and the noisy report is worth zero.',[
    ['sample-info','Value of a noisy report',[prior,gain,loss,field('Signal accuracy',50,100,80,5,'%','Chance to report the correct type for either a good or bad crate.'),fee],
      'Information has value when the answer can change the best action. Paying a small fee may let the scout open a promising crate and skip a dangerous one.',
      'Read Open or Skip under each signal. If the decisions agree, the report adds no value under these payoffs.',
      'The calculation assumes known odds and linear point value. A delay, changing crate or risk-sensitive objective can change the answer.',
      'Estimate the expected value of a noisy signal before purchasing it. Preserve the outcome model and allow the same actions after either report.',
      'At chance-level accuracy recover zero gross information value. At perfect accuracy match the perfect-information bound. Deduct the fee exactly once.'],
    ['perfect-info','Value of perfect information',[prior,gain,loss,fee],
      'Knowing the contents in advance sets an upper bound on what scouting could achieve. If even perfect knowledge costs too much, a weaker report cannot justify that price.',
      'Compare the best score without a report with the sum of the two weighted decisions. Increase the fee past the difference.',
      'The bound assumes information is immediate and cannot make the world worse. It does not say that a real sensor reaches that value.',
      'Calculate the value of knowing the hidden state before choosing an action. Preserve the original prior, payoffs and legal choices.',
      'Verify that the free information value is nonnegative. Check an obvious action that wins in every state, then compare against a noisy signal.']
  ],{hint:'Each card is a possible signal. Weight its best action by the chance of receiving that signal.',question:'When should a bot spend resources to learn more before acting?'});
  g.pairs.push(
    ['bayes-filter','smoothing','What did later reports reveal?','Inspect a missing report. Compare live uncertainty with the hindsight estimate for the same moment.'],
    ['bayes-filter','viterbi','A likely stop or a likely route?','Compare the separate peaks with the legally connected purple path.'],
    ['bayes-filter','particle-filter','What is lost by sampling?','Change the simulation seed and look for bars that repeatedly miss the exact filter.'],
    ['sample-info','perfect-info','How much is a perfect clue worth?','Compare the expected value after paying the same fee.']
  );
})();
