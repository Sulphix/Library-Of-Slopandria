// Run with node guides/game-ai/check-labs.cjs. Tests use the same local scripts
// as the browser and independent small oracles wherever a result has an optimum.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
global.window={};
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
for(const [,file] of html.matchAll(/<script defer src="([a-z-]+\.js)(?:\?[^"]*)?"/g))require('./'+file);
const g=window.guide,y=g.yard,{N,nx,cells,index,V}=y,goal=index(V(636,276));
const labs=new Map(g.items.filter(t=>t.lab).map(t=>[t.id,t]));
const sum=a=>a.reduce((s,n)=>s+n,0);
function near(a,b,tol=1e-8){assert(Math.abs(a-b)<tol,a+' vs '+b)}
function solve(id,k,end=goal){
  const t=labs.get(id);
  assert(t,id);
  return y.records[t.lab].solve(id,k||t.fields.map(f=>f[3]),end);
}
for(const t of labs.values()){
  assert(t.verify&&t.fields.length>=3,t.id);
  for(const i of [1,2,3])assert(solve(t.id,t.fields.map(f=>f[i])),t.id);
}

// Four-neighbor relaxed distances to the goal. The search implementation
// instead grows a frontier out from the start. Charge the tile entered.
const open=cells.map((p,i)=>i).filter(i=>y.valid(cells[i]));
const edges=open.map(i=>[i,open.filter(j=>y.dist(cells[i],cells[j])===y.tile)]);
function reference(end,fees){
  const d=Array(N).fill(Infinity);
  d[end]=0;
  let changed;
  do{
    changed=false;
    for(const [i,next] of edges)for(const j of next){
      if(d[i]>fees[j]+d[j]){d[i]=fees[j]+d[j];changed=true}
    }
  }while(changed);
  return d;
}
function pathCheck(d,turn=0){
  assert.equal(d.ids[0],d.start);
  assert.equal(d.ids.at(-1),d.end);
  let cost=0,prev;
  d.ids.slice(1).forEach((j,s)=>{
    const i=d.ids[s];
    if(d.link&&((i===d.link.a&&j===d.link.b&&d.link.dir!==1)||(j===d.link.a&&i===d.link.b&&d.link.dir!==0))){
      cost+=d.link.price;
    }else{
      assert(y.valid(cells[j]));
      assert.equal(y.dist(cells[i],cells[j]),y.tile);
      cost+=d.fees[j]+(s&&prev!==j-i?turn:0);
    }
    prev=j-i;
  });
  assert.equal(cost,d.cost);
}
const goals=[0,31,326,goal,index(V(396,252)),...open.filter((_,i)=>i%79===0)];
for(const end of goals){
  for(const sand of [1,2,5,12]){
    const fees=cells.map(p=>y.gold(p)?sand:1);
    const exact=reference(end,fees);
    for(const [id,options] of Object.entries({
      'tie-break':[0,1,2],'grid-metric':[0,1,2],landmarks:[0,4],
      'reverse-heuristic':[156],bidirectional:[156]
    }))for(const option of options){
      const d=solve(id,[option,sand,252],end);
      pathCheck(d);
      assert.equal(d.cost,exact[d.start],id);
      for(const i of open){
        assert(d.h[i]<=exact[i]+1e-9,id+' at '+i);
        if(id==='reverse-heuristic')assert.equal(d.h[i],exact[i]);
      }
    }
  }
  for(const id of ['exposure','zero-one']){
    const d=solve(id,null,end);
    pathCheck(d);
    assert.equal(d.cost,reference(end,d.fees)[d.start]);
    if(id==='zero-one')assert.equal(d.cost,d.ids.slice(1).filter(i=>d.exposed[i]).length);
  }
  for(const turn of [0,3,12])pathCheck(solve('turn-cost',[turn,5,252],end),turn);
  for(const dir of [0,1,2])pathCheck(solve('off-mesh',[dir,9,5],end));
  for(const padding of [0,6,12,16,22]){
    const results=['grid-bends','string-pulling','theta-star','visibility-graph'].map(id=>solve(id,[padding,156,36],end));
    for(const d of results){
      assert.deepEqual(d.points[0],cells[d.start]);
      assert.deepEqual(d.points.at(-1),cells[d.end]);
      assert(d.length+1e-7>=results[3].length);
      d.points.slice(1).forEach((p,i)=>{
        for(let j=1;j<=100;j++)assert(y.valid(y.toward(d.points[i],p,j/100),padding-1e-6));
      });
    }
    assert(results[1].length<=results[0].length+1e-7);
  }
}
assert.deepEqual(['grid-bends','string-pulling','theta-star','visibility-graph'].map(id=>Math.round(solve(id).length)),[622,605,587,570]);
assert.deepEqual(['turn-cost','off-mesh','exposure','zero-one'].map(id=>solve(id).cost),[48,18,53,3]);
assert.equal(solve('off-mesh',[1,9,5]).cost,33);
console.log('Route costs, admissibility, legal moves and continuous clearance passed for '+goals.length+' destinations.');

// Independent enumeration of simultaneous moves. A courier may pass its
// destination or commit to staying there permanently, in which case its
// arrival cost freezes. Keep only the lowest sum per joint state each tick.
function oracle(net){
  const [a,b]=net.agents;
  let states=[{i:a.start,j:b.start,done:0,cost:0}],finish=Infinity,total=Infinity;
  for(let t=1;t<=18;t++){
    const layer=new Map();
    for(const {i,j,done,cost} of states){
      const next=cost+Number(!(done&1))+Number(!(done&2));
      if(next>=total)continue;
      const A=done&1?[i]:[i,...net.moves.get(i)];
      const B=done&2||t<=b.lag?[j]:[j,...net.moves.get(j)];
      for(const p of A)for(const q of B){
        if(p===q||(p===j&&q===i))continue;
        if(p===a.end&&q===b.end){
          finish=Math.min(finish,t);total=Math.min(total,next);continue;
        }
        const modes=[done];
        if(p===a.end&&!(done&1))modes.push(done|1);
        if(q===b.end&&!(done&2))modes.push(done|2);
        for(const m of modes){
          const key=p+49*q+49*49*m;
          if(!layer.has(key)||layer.get(key).cost>next)layer.set(key,{i:p,j:q,done:m,cost:next});
        }
      }
    }
    states=layer.values();
  }
  return {finish,total};
}
for(let shape=0;shape<4;shape++)for(let bay=1;bay<=5;bay++)for(let lag=0;lag<=3;lag++){
  const k=[shape,bay,lag],joint=solve('joint-search',k),cbs=solve('conflict-based',k);
  const optimal=oracle(joint.net);
  assert.equal(joint.finish,optimal.finish,k.join(','));
  assert.equal(cbs.sum,optimal.total,k.join(','));
  for(const d of [joint,cbs]){
    assert(!d.blocked&&!d.capped&&!d.events.length);
    d.paths.forEach((route,i)=>{
      const actor=d.net.agents[i];
      assert.equal(route.at(-1),actor.end);
      for(let t=0;t<=actor.lag;t++)assert.equal(route[t],actor.start);
      route.slice(1).forEach((p,k)=>assert(p===route[k]||d.net.moves.get(route[k]).includes(p)));
    });
  }
}
assert.equal(solve('swap-conflict').events[0].type,'Swap');
assert.deepEqual([0,1].map(m=>solve('goal-occupancy',[3,3,2,m]).blocked),[true,false]);
assert.deepEqual([0,1].map(m=>solve('priority-path',[1,2,0,m]).blocked),[true,false]);
assert.deepEqual([0,1].map(m=>solve('priority-path',[2,3,0,m]).blocked),[false,true]);
assert.deepEqual([0,1].map(m=>solve('wait-action',[0,3,0,m]).finish),[8,7]);
console.log('All 80 two-courier layouts matched exhaustive minimum finish time and minimum summed arrival times.');

assert.deepEqual(['nearest-job','sum-assignment','bottleneck'].map(id=>{
  const d=solve(id);return [d.total,d.longest];
}),[[80,23],[75,23],[79,18]]);
for(let n=3;n<=6;n++)for(let seed=1;seed<=36;seed++){
  const k=[n,seed,7];
  const nearest=solve('nearest-job',k),total=solve('sum-assignment',k),finish=solve('bottleneck',k);
  assert(total.total<=nearest.total&&total.total<=finish.total);
  assert(finish.longest<=total.longest&&finish.longest<=nearest.longest);
  for(const d of [total,finish,nearest]){
    assert.equal(new Set(d.jobs).size,n);
    assert.equal(d.total,sum(d.times));
    assert.equal(d.longest,Math.max(...d.times));
  }
  for(const limit of [1,2,3])assert(solve('role-gate',[...k,limit]).jobs.indexOf(n-1)<limit);
  let previous=n;
  for(const price of [0,2,9,20,40]){
    const d=solve('role-switch',[...k,price]);
    assert(d.moved<=previous);previous=d.moved;
    assert.equal(d.total,sum(d.times)+price*d.moved);
  }
}
for(const id of ['attack-token','attack-budget','attack-slots']){
  for(const c of [1,2,3,6])for(const w of [2,3,5]){
    const d=solve(id,[c,w,4]);
    for(const f of d.frames){
      assert(f.used<=f.room&&f.active<=f.capacity);
      assert.equal(f.used,sum(f.roster.map(a=>a.entered>=0?a.place:0)));
      assert.equal(f.active,sum(f.roster.map(a=>a.since>=0?a.price:0)));
      for(const a of f.roster)if(a.since>=0){
        assert(a.entered>=0&&a.entered+(d.slots?1:0)<=a.since);
        assert(a.since<=f.t&&a.since+d.hold>f.t);
      }
    }
  }
}
console.log('Assignments, cost constraints and attack limits passed.');

// An explicit Max/Min evaluator, scoring everything for player one.
function minimax(row,max=true){
  if(!row.length)return 0;
  const s=max?1:-1;
  return (max?Math.max:Math.min)(row[0]*s+minimax(row.slice(1),!max),row.at(-1)*s+minimax(row.slice(0,-1),!max));
}
for(const a of [0,4,10])for(const b of [1,13,21])for(let c=-10;c<=10;c++){
  const full=solve('minimax',[a,b,c]);
  const expected=Math.max(...full.leaves.map(row=>Math.min(...row)));
  assert.equal(full.best,expected);
  assert.equal(solve('alpha-beta',[a,b,c]).best,expected);
  for(const order of [0,1,2])assert.equal(solve('move-order',[a,b,c,order]).best,expected);
}
assert.equal(solve('alpha-beta').visits.length,6);
assert.equal(solve('move-order').visits.length,9);
near(solve('expectimax').best,6.7);
assert.equal(solve('expectimax').chosen,1);
for(let seed=1;seed<=36;seed++){
  const row=solve('negamax',[seed,10,9]).row,score=minimax(row);
  const a=y.game.evaluate(row,row.length,false),b=y.game.evaluate(row,row.length);
  assert.equal(a.result.score,score);
  assert.deepEqual(b.result,a.result);
  assert(b.hits&&b.calls<a.calls);
  for(const budget of [5,125,12500]){
    const d=solve('iterative',[seed,10,budget]);
    assert(d.spent<=budget);
    assert.deepEqual(d.result,d.iterations.filter(f=>f.result).at(-1).result);
    if(d.depth===row.length)assert.equal(d.result.score,score);
  }
}
assert.deepEqual(solve('negamax').result.scores,[1,-1]);
assert.equal(solve('cutoff').result.moves[0],1);
for(const id of ['flat-mc','uct','rollout-policy']){
  const d=solve(id),n=[0,0],w=[0,0];
  assert.deepEqual(d.history,solve(id).history);
  d.history.forEach(f=>{
    const row=d.row.slice(),score=[0,0],first=f.moves[0];
    f.moves.forEach((move,i)=>score[i%2]+=move?row.pop():row.shift());
    assert(!row.length);
    assert.deepEqual(score,f.scores);
    n[first]++;w[first]+=score[0]>score[1]?1:score[0]===score[1]?.5:0;
    for(const j of [0,1])assert.deepEqual(f.stats[j],{n:n[j],w:w[j]});
  });
}
console.log('Exact adversarial decisions, pruning, iterative depth and rollout histories passed.');

for(const id of ['epsilon','bandit-greedy','optimistic','recency','ucb','thompson']){
  const d=solve(id);
  const n=[0,0,0],wins=[0,0,0];
  let regret=0;
  assert.equal(d.history.length,120);
  for(const f of d.history){
    n[f.action]++;wins[f.action]+=f.won;
    regret+=Math.max(...f.rates)-f.rates[f.action];
    near(f.regret,regret);
    assert.deepEqual(f.n,n);
    assert.deepEqual(f.wins,wins);
  }
}
for(const gamma of [.4,.9,1]){
  const k=[10,.3,gamma],td=solve('td-zero',k).snapshots,mc=solve('returns',k).snapshots;
  assert.deepEqual(td[5].values,[0,0,0,0,0,3]);
  near(mc[5].values[0],3*gamma**5);
  for(const [id,arg,reference] of [['n-step',1,td],['n-step',6,mc],['eligibility',0,td],['eligibility',1,mc]]){
    const snapshots=solve(id,[...k,arg]).snapshots;
    for(let i=5;i<snapshots.length;i+=6)snapshots[i].values.forEach((v,j)=>near(v,reference[i].values[j]));
  }
}
const {mdp}=y;
near(mdp.meanPolicy([5,2,2,3],.25),4.5);
for(const noise of [0,5,15]){
  const k=[.90,noise,.15],values=solve('value-iteration',[...k,40]).frames.at(-1);
  for(const seed of [0,1]){
    const policy=solve('policy-iteration',[...k,seed]).frames.at(-1);
    assert(!policy.changes);
    for(const i of mdp.states){
      near(values.v[i],policy.v[i],1e-4);
      near(policy.v[i],Math.max(...policy.q[i]),1e-6);
    }
  }
}
for(const id of ['q-learning','sarsa','expected-sarsa','double-q']){
  const d=solve(id);
  let wins=0,falls=0;
  assert.equal(d.frames.length,300);
  for(const f of d.frames){
    assert.equal(f.path[0],mdp.start);
    const last=f.path.at(-1);
    if(last===mdp.far)wins++;
    if(mdp.exits[last]<0)falls++;
    assert.equal(f.wins,wins);assert.equal(f.falls,falls);
    assert(f.path.length<=71&&(last in mdp.exits||f.path.length===71));
    for(const i of mdp.states){
      assert.equal(f.v[i],Math.max(...f.q[i]));
      assert.equal(f.v[i],f.q[i][f.actions[i]]);
    }
  }
}
console.log('Bandit regret, learning limits, planning convergence and sampled episodes passed.');

// Enumerate entire position sequences and accumulate the matching marginals.
// This oracle never runs a forward or backward message update.
for(let trace=0;trace<=2;trace++){
  const d=solve('smoothing',[trace,70,75]);
  const totals=d.emissions.map(()=>Array(7).fill(0));
  const live=totals.map(row=>row.slice());
  let best=0;
  function weight(t,x,last){
    const obs=d.emissions[t];
    const emission=obs==null?1:obs===x?.75:.25/6;
    if(!t)return emission/7;
    const transition=x===last?(last===0||last===6?.65:.3):Math.abs(last-x)===1?.35:0;
    return transition*emission;
  }
  function visit(path,p){
    const t=path.length,last=path.at(-1);
    if(t===d.emissions.length){
      path.forEach((v,j)=>totals[j][v]+=p);
      best=Math.max(best,p);return;
    }
    for(let i=0;i<7;i++){
      const prior=p*weight(t,i,last);
      if(!prior)continue;
      live[t][i]+=prior;
      visit([...path,i],prior);
    }
  }
  visit([],1);
  const win=d.paths.at(-1);
  near(win.reduce((p,x,i)=>p*weight(i,x,win[i-1]),1),best,1e-14);
  for(let t=0;t<totals.length;t++){
    near(sum(d.smooth[t]),1);
    near(sum(d.filters[t]),1);
    for(let i=0;i<7;i++){
      near(d.smooth[t][i],totals[t][i]/sum(totals[t]));
      near(d.filters[t][i],live[t][i]/sum(live[t]));
    }
  }
  for(const n of [4,36,320]){
    const f=solve('particle-filter',[trace,70,75,n,3]);
    f.hist.forEach(row=>{near(sum(row),1);row.forEach(v=>near(v*n,Math.round(v*n)))});
  }
}
const drift=solve('markov-step',[3,50,100]);
assert.deepEqual(drift.hist[1],[0,0,.5,.5,0,0,0]);
near(solve('perfect-info').gain,4);
near(solve('sample-info',[40,10,8,50,1]).gain,0);
near(solve('sample-info').net,1.24);
for(const p of [5,40,50,80,95]){
  let gain=0;
  for(let accuracy=50;accuracy<=100;accuracy+=5){
    const d=solve('sample-info',[p,10,8,accuracy,1]);
    assert(d.gain>=gain-1e-10);
    gain=d.gain;
  }
  near(gain,solve('perfect-info',[p,10,8,1]).gain);
}
console.log('Full hidden-path enumeration agreed with filtering, smoothing and Viterbi. Information value checks passed.');

const log=(id,k)=>solve(id,k).log.map(t=>t.rows.join(''));
assert.equal(log('reactive-sequence')[3],'FFX.F');
assert.equal(log('reactive-fallback')[3],'FSXSS');
assert.equal(log('conditional')[3],'F.R.R');
assert.equal(log('while-do')[3],'FFXRR');
assert.equal(log('sequence-memory').length,8);
assert.equal(log('sequence-memory',[2,2,2,0]).length,12);
assert.equal(log('inverter',[3,0,2]).at(-1),'FS.S');
assert.equal(log('force-failure',[3,0,2]).at(-1),'..SS');
assert.equal(log('retry',[3,3,2]).at(-1),'FF');
assert.equal(log('retry',[3,2,2]).at(-1),'SS');
assert.equal(log('run-once')[3],'S.K');
assert.equal(log('delay').findIndex(v=>v[1]==='R'),3);
assert.equal(log('until-failure').length,8);
assert.equal(log('parallel-threshold').at(-1),'..SXS');
assert.equal(log('parallel-all').at(-1),'...SS');
for(let energy=0;energy<=8;energy++)for(let cash=0;cash<=6;cash++)for(let first=0;first<3;first++){
  const k=[energy,cash,first],valid=[energy>=5,energy>=2&&cash>=3,energy>=1];
  const order=[first,(first+1)%3,(first+2)%3];
  const branch=order.find(i=>valid[i]),best=[0,1,2].find(i=>valid[i]);
  for(const plan of [solve('task-network',k),solve('backtrack',[...k,1]),solve('method-guards',[...k,1])]){
    assert.equal(plan.chosen?.branch,branch);
    for(const f of plan.traces)if(f.label.startsWith('Try '))assert.deepEqual(f.state,plan.initial);
  }
  assert.equal(solve('backtrack',[...k,0]).chosen?.branch,valid[first]?first:undefined);
  const full=solve('method-cost',[...k,1]);
  assert.equal(full.plans.length,valid.filter(Boolean).length);
  assert.equal(full.chosen?.branch,best);
  if(best!==undefined){
    const p=full.chosen.state;
    assert.equal(p.time,[4,5,7][best]);
    assert.equal(p.energy,energy-[5,2,1][best]);
    assert.equal(p.credits,cash-(best===1?3:0));
    assert(p.facts.includes('online'));
  }
}
console.log('Behavior-tree traces and 189 resource/order combinations passed.');

assert.equal(solve('direct-aim').hit,false);
assert.equal(solve('stale-aim').hit,false);
assert(solve('release-time').hit&&solve('intercept').hit);
assert.equal(solve('intercept',[40,40,12]).launched,false);
near(y.motion.intercept(V(10,0),V(-10,0),10).t,.5);
near(y.motion.intercept(V(10,0),V(-8,0),2).t,1);
for(const speed of [32,62,84,115])for(const rise of [5,36,62])for(const height of [-100,-42,35]){
  const d=solve('intercept',[speed,rise,height]);
  if(!d.launched)continue;
  near(y.mag(d.velocity),speed);
  near(y.dist(y.mult(d.velocity,d.end),y.plus(d.target,y.mult(d.v,d.end))),0);
}
for(const horizon of [1.5,2.5,2.6,2.7,2.8,3,4])for(let offset=-38;offset<=38;offset+=2)for(const r of [8,12,18]){
  const k=[horizon,offset,r];
  const solo=solve('velocity-obstacle',k),pair=solve('reciprocal',k);
  assert(!solo.after.risk&&!pair.after.risk);
  near(y.dist(y.minus(solo.va,solo.vb),y.minus(pair.va,pair.vb)),0);
  assert(!solve('sample-steering',[...k,24]).after.risk);
  assert.equal(solve('missing-yield',[...k,0]).after.risk,solo.before.risk);
  if(solo.before.risk)near(solo.after.gap,0);
}
console.log('Interception, contact and reciprocal velocity corrections passed. '+labs.size+' lab studies in '+g.items.length+' lessons.');
