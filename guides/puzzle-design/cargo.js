// A repair boat passes ballast among four hoppers. Positions are tiny
// integer vectors. The graph contains every legal position at that load.
(() => {
  'use strict';
  const q=window.quay,{range,name,act,sum,count}=q;
  const {accent,mint,mist,chalk,night,apricot}=q.palette;
  const maxes=[4,3,3,4],east=[1,12,23],both=[1,10,12,21,23,32],drain=[1,10,12,21,23],ferry=[...both,3,30];
  const id=p=>p.join('');
  const ends=key=>[Math.floor(key/10),key%10];
  const step=key=>ends(key).map(name).join('→');
  function transfer(p,key,mode){
    const [a,b]=ends(key),room=Math.min(p[a],maxes[b]-p[b]);
    const units=mode===0?1:mode===1?room:2;
    if(!units||room<units)return;
    const dest=p.slice();dest[a]-=units;dest[b]+=units;return dest;
  }
  function board(n,edges,mode,tariff,toll){
    const positions=new Map(),standard={positions,edges,mode,tariff,toll};
    for(let a=0;a<=4;a++)for(let b=0;b<=3;b++)for(let c=0;c<=3;c++){
      const d=n-a-b-c;
      if(d<0||d>4)continue;
      const p=[a,b,c,d];
      positions.set(id(p),{p,from:[],to:[]});
    }
    for(const root of positions.values())for(const key of edges){
      const p=transfer(root.p,key,mode);if(!p)continue;
      const node=positions.get(id(p)),[a,b]=ends(key);
      const cost=tariff===0?1:(Math.abs(a-b)===3?toll:1)+(tariff===2?root.p[b]:0);
      root.to.push({key,node,cost});node.from.push({key,node:root,cost});
    }
    return standard;
  }
  // Distances count one selected operation at a time, even when it shifts
  // a whole load. Shortest path counts accumulate only along optimal edges.
  function solve(map,goal){
    const nodes=Array.from(map.positions.values()),last=map.positions.get(id(goal));
    for(const node of nodes)Object.assign(node,{best:node===last?0:Infinity,ways:node===last?1:0,finish:[]});
    const pending=new Set(nodes);
    while(pending.size){
      let current;
      for(const node of pending)if(node.best<(current?.best??Infinity))current=node;
      if(!current)break;
      pending.delete(current);
      for(const {node,cost} of current.from)node.best=Math.min(node.best,current.best+cost);
    }
    const sorted=nodes.filter(n=>Number.isFinite(n.best)).sort((a,b)=>a.best-b.best);
    for(const node of sorted){
      if(!node.best)continue;
      const options=node.to.filter(e=>e.node.best+e.cost===node.best);
      node.ways=sum(options.map(e=>e.node.ways));
      node.finish=[options[0].key,...options[0].node.finish];
    }
    return sorted;
  }
  const fixture=q.memo((study,m,n,b)=>{
    let edges=both,move=0,tariff=0,toll=1;
    let start=[Math.min(4,n),Math.max(n-4,0),0,0];
    let goal=[[0,0,Math.max(0,n-4),Math.min(4,n)],[0,1,1,n-2],[1,0,n-3,2]][b];
    if(study==='operator')move=m;
    if(study==='direction')edges=[both,drain,east][m];
    if(study==='proof'){
      goal=[0,1,1,n-2];
      if(!b){
        if(m===0)goal[0]++;
        if(m===1)goal=[0,4,n-4,0];
        if(m===2)move=2;

      }
      if(m===3){edges=b?both:east;start=[0,0,n-4,4]}
    }
    if(study==='construct'){
      edges=east;goal=[1,1,n-3,1];
    }
    if(study==='tariff'){
      edges=ferry;tariff=m;toll=b;goal=[0,1,1,n-2];
    }
    if(study==='choices'){
      edges=drain;
      goal=[[1,1,1,n-3],[0,1,1,n-2],[0,2,1,n-3]][b];
      start=[goal[0]+1,goal[1]-1,goal[2],goal[3]];
    }
    if(study==='metrics')edges=drain;
    if(study==='coach'){
      edges=drain;
    }
    const map=board(n,edges,move,tariff,toll);
    const winners=solve(map,goal);
    let pool=[];
    if(study==='construct'){
      let node=map.positions.get(id(goal));
      pool=winners.filter(x=>x.best===b);
      if(m===2)node=pool.slice().sort((x,y)=>y.ways-x.ways||id(y.p).localeCompare(id(x.p)))[0]||node;
      else for(let j=0;j<b;j++){
        const next=(m===0?node.to:node.from).at(-1);
        if(!next)break;
        node=next.node;
      }
      start=node.p;
    }
    return {map,goal,start,n,pool,winners};
  },80);
  const number=v=>Number.isFinite(v)?String(v):'none';
  function audit(node){
    const seen=new Set([node]);
    for(const n of seen)if(n.best!==0)for(const edge of n.to)seen.add(edge.node);
    return {count:seen.size,losing:[...seen].filter(n=>!Number.isFinite(n.best)).length};
  }
  q.freight={fixture,transfer,board,solve,audit,step,ends,maxes};
  q.models.cargo=(study,[m,n,b],log)=>{
    const {map,goal,start,pool,winners}=fixture(study,m,n,b);
    let node=map.positions.get(id(start)),cost=0;
    const played=q.repeat(log,key=>{
      const edge=node.to.find(e=>e.key===key);
      if(!edge||node.best===0)return false;
      node=edge.node;cost+=edge.cost;return true;
    });
    const done=node.best===0,dead=!Number.isFinite(node.best);
    const first=node.finish[0],actions=done?[]:node.to;
    const safe=actions.filter(e=>Number.isFinite(e.node.best));
    const optimal=safe.filter(e=>e.node.best+e.cost===node.best);
    const {count:totalStates,losing}=audit(node);
    const total=done?'Goal reached':dead?'No route':number(node.best)+(study==='tariff'&&m?' cost left':node.best===1?' move left':' moves left');
    const trial=log.slice(0,played).map(step).join(' · ');
    const title={
      operator:['One block','Pour to capacity','Move in pairs'],direction:['Both directions','No return from D','East only'],
      proof:['Fixed total','Hopper limit','Odd or even','One-way progress'],
      tariff:['Fewest trips','Bridge toll','Loading surcharge'],
      construct:['Forward scramble','Reverse setup','Distance layer'],
      choices:['Available moves','Recoverable moves','Optimal moves'],
      coach:['Observe the goal','Point to a source','Give one move','Show a route'],
      metrics:['Distance to goal','Shortest routes','Stranded positions']
    }[study][m];
    const hint=done?'All four hoppers match. Undo a transfer and see which other moves could finish.':
      dead?(played?'Undo until a reachable position returns. Check D against its target.':
        study==='proof'?'Compare the starting total, capacities, parity of each hopper and direction with the target. Turn Repair on to check the diagnosis.':
        study==='construct'?'Starting at the target, moving east pushes a block past where it belongs. Inspect the reverse setup.':
        'Try single-block moves first. Check whether the stronger move can ever stop at the required amount.'):
      ['Look for a hopper with more blocks than its target. Keep the final D total in mind.',
       'One optimal continuation starts from '+name(ends(first)[0])+'. Look for space at a neighbor.',
       'Try '+step(first)+'. It leads to a position with an optimal continuation.',
       'One optimum is '+node.finish.map(step).join(', ')+'.'][study==='coach'?m:2];
    const highlight=study==='choices'?[actions,safe,optimal][m].map(e=>e.key):
      study==='coach'&&m<2?[]:study==='metrics'&&m===2?actions.filter(e=>!Number.isFinite(e.node.best)).map(e=>e.key):optimal.map(e=>e.key);
    const proof=[
      ['On board   '+sum(node.p),'Goal total   '+sum(goal)],
      ['Capacity of B   3','Goal B   '+goal[1]],
      ['Board   '+node.p.map(c=>c%2?'O':'E').join(' '),'Goal     '+goal.map(c=>c%2?'O':'E').join(' ')],
      ['Board D   '+node.p[3],'Goal D   '+goal[3]]
    ];
    const costName=study==='tariff'?'Cost':'Moves';
    const stats={
      operator:['Legal directions   '+actions.length,'Best trips   '+number(node.best),'Best routes   '+node.ways],
      direction:['Reachable   '+totalStates,'Stranded   '+losing,'Still safe   '+safe.length],
      proof:[...proof[m],b?'Repair active':'Rule unchanged'],
      construct:['Exact layer   '+b,'Setups in layer   '+pool.length,'Start   '+id(start).split('').join(' · ')],
      choices:['Available   '+actions.length,'Recoverable   '+safe.length,'Optimal   '+optimal.length],
      tariff:[m?'Paid   '+cost:'Plan at toll   '+sum(node.finish.map(key=>key===3||key===30?b:1)),
        (m?'Cost left   ':'Trips left   ')+number(node.best),'Trips in plan   '+node.finish.length],
      coach:done?['Finished']:dead?['No continuation']:m===0?['Compare each stack','with its target.']:m===1?['Start from '+name(ends(first)[0]),'Check its neighbors.']:
        m===2?['Next move   '+step(first),'Then check again.']:
        [node.finish.slice(0,4).map(step).join('   '),node.finish.slice(4,8).map(step).join('   '),node.finish.slice(8).map(step).join('   ')],
      metrics:['Best trips   '+number(node.best),'Best routes   '+node.ways,'Stranded   '+losing+' of '+totalStates]
    }[study];
    const tip=study==='choices'?['Any legal arrow','Keeps a finish','Improves best path'][m]:study==='coach'?'Help level '+(m+1):
      study==='operator'?['Move 1','Fill or empty','Move exactly 2'][m]:study==='proof'?['Count every block','Check the ceiling','E even · O odd','Compare D'][m]:
      study==='tariff'?['Every trip costs 1','Bridge fee '+b,'Add destination load'][m]:
      study==='construct'?count(node.ways,'best route'):study==='metrics'?['Fewest moves','Equal best plans','After legal moves'][m]:'Goal ends play';
    const wording=map.move===1?'Pour until empty or full.':map.move===2?'Move exactly two blocks.':'Move one block.';
    const status=(done?'Solved. ':wording+' Match the lower numbers. ')+(dead?'No legal finish from here. ':'')+
      (study==='tariff'?'Trip prices are in brackets. ':'')+costName+' spent '+cost+'.';
    const directions=map.edges.map(key=>{
      const e=actions.find(a=>a.key===key);
      return act(key,step(key)+(study==='tariff'&&e?' ('+e.cost+')':''),!!e);
    });
    return {station:'Ballast · '+n+' blocks',played,trial,node,actions,goal,map,total,title,highlight,stats,study,m,b,cost,tip,dead,done,first,
      foot:done?'Balanced · goal reached':dead?'No finish · undo or change a rule':wording,
      status,hint,buttons:directions,
      read:'Hoppers A to D hold '+node.p.join(', ')+'. Capacities 4, 3, 3, 4. Target '+goal.join(', ')+'. Available '+(actions.map(e=>step(e.key)).join(', ')||'none')+'.',
      debug:title+'. '+stats.join('. ')+'. '+(study==='choices'?'Highlighted '+(highlight.map(step).join(', ')||'none')+'.':'')};
  };

  q.paint.cargo=(k,r,inspect)=>{
    const {box,word,line,oval,c,teal,ink,rust}=k;
    word('A to D · match the targets',34,88,17,mint,650);
    word(r.cost+' spent',415,88,15,mist,600,'right');
    const source=inspect&&r.study==='coach'&&r.m===1&&r.first!==undefined?ends(r.first)[0]:-1;
    for(let i=0;i<4;i++){
      const x=45+i*100,num=r.node.p[i];
      word(name(i),x+27,129,20,i===source?accent:chalk,700,'center');
      if(i===source)oval(x+27,122,15,15,null,accent,2);
      const h=maxes[i]*30;
      box(x-3,269-h,62,h+7,'#234859',5);
      line([[x-3,269-h],[x-3,276],[x+59,276],[x+59,269-h]],mist,2);
      for(let j=0;j<maxes[i];j++){
        const y=246-j*30;
        if(j<num){
          box(x+3,y,50,24,mint,4);
          line([[x+14,y+3],[x+42,y+21],[x+42,y+3],[x+14,y+21]],'#438276',1.5);
        }else box(x+3,y,50,24,'#365867',4);
      }
      const match=num===r.goal[i];
      word(num,x+28,302,18,chalk,650,'center');
      box(x-2,317,61,36,match?mint:accent,6);
      word(r.goal[i]+(match?' ✓':''),x+28,341,18,night,700,'center');
    }
    for(const key of r.map.edges){
      const [a,b]=ends(key),x=73+a*100,X=73+b*100;
      const legal=r.actions.some(e=>e.key===key),good=inspect&&r.highlight.includes(key);
      const color=good?accent:legal?chalk:'#527585';
      const sign=a<b?1:-1;
      if(Math.abs(b-a)===1){
        const y=216-sign*14;
        line([[x+sign*36,y],[X-sign*36,y]],color,good?3:2);
        line([[X-sign*43,y-5],[X-sign*36,y],[X-sign*43,y+5]],color,2);
      }else{
        const y=a===0?99:94;
        line([[x,y],[X,y]],color,good?2.5:1.5);
        line([[X-sign*6,y-3],[X,y],[X-sign*6,y+3]],color,2);
      }
    }
    word('Target counts',225,377,15,mist,550,'center');
    word(r.title,468,88,18,teal,650,'left',218);
    if(inspect){
      word(r.tip,468,125,16,ink,600,'left',220);
      for(const [i,s] of r.stats.entries()){
        const on=r.study==='metrics'&&r.m===i||r.study==='choices'&&r.m===i;
        if(!s)continue;
        box(465,146+i*47,221,39,on?'#f5d490':'#e7efe8',6);
        word(s,475,172+i*47,16,ink,600,'left',201);
      }
      const coach=r.study==='coach';
      if(r.dead)word('No route to this target',468,329,16,rust,650);
      else if(r.done)word('All hoppers match',468,329,16,teal,650);
      else if(!coach){
        word(r.study==='choices'?'Highlighted moves':r.study==='metrics'&&r.m===2?'Stranding moves':'Optimal first moves',468,318,15,teal,650);
        word(r.highlight.map(step).join('   ')||'none',468,352,17,ink,700,'left',218);
      }else{
        word('Try it with the overlay',468,320,15,ink);
        word('off. Ask for a hint.',468,346,15,ink);
      }
    }else{
      ['Use the arrows below','to move the ballast.','Do all four target','numbers match?'].forEach((s,i)=>word(s,468,146+29*i,17,ink));
    }
  };
})();
