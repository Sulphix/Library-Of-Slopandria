// Two couriers on a tiny graph, with waits and opposite-edge conflicts.
// A second board assigns up to six scouts to six tasks. Small instances
// make explicit enumeration practical and keep every result inspectable.
(() => {
  'use strict';
  const y=window.guide.yard;
  const {V,dir,dist,clamp,toward,register,panel,pointOn,polyline,status,seeded,
    green,red,ink,purple,amber,chalk,sea,sun,slate,pale}=y;
  const {min,max,round,abs,floor}=Math;
  const timeLimit=18;
  const idAt=(x,y)=>7*y+x;
  const row=x=>idAt(x,3);
  const x=i=>i%7,dy=i=>floor(i/7);
  const pos=i=>V(47+x(i)*46,47+dy(i)*46);
  const lastTick=path=>path.length-1;
  const cellAt=(path,t,leave=false)=>!path.length||leave&&t>=path.length?-1:path[min(t,lastTick(path))];
  function station(shape,bay,lag){
    const tiles=new Set();
    for(let i=0;i<7;i++){tiles.add(row(i));tiles.add(idAt(bay,i))}
    const moves=new Map();
    for(const i of tiles)moves.set(i,[i+1,i-1,i-7,i+7].filter(n=>tiles.has(n)&&abs(x(n)-x(i))<=1));
    const a={start:row(0),end:shape===3?row(bay):row(6),lag:0};
    const b={start:shape===0?idAt(bay,0):row(shape===2?5:6),end:shape===0?idAt(bay,6):row(0),lag};
    return {shape,bay,tiles,moves,agents:[a,b]};
  }
  function clash(a,b,p,q){
    if(a<0||b<0)return '';
    if(a===b)return 'Same tile';
    if(a===q&&b===p)return 'Swap';
    return '';
  }
  function conflicts(paths,leave=false){
    const [a,b]=paths,out=[];
    for(let i=0;i<max(a.length,b.length);i++){
      const u=cellAt(a,i,leave),v=cellAt(b,i,leave);
      const p=i?cellAt(a,i-1,leave):-1,q=i?cellAt(b,i-1,leave):-1;
      const type=clash(u,v,p,q);
      if(type)out.push({type,t:i,to:[u,v],from:[p,q]});
    }
    return out;
  }
  function options(net,i,t,p,wait=true){
    if(t<=net.agents[i].lag)return [p];
    if(!wait)return net.moves.get(p);
    return p===net.agents[i].end?[p,...net.moves.get(p)]:[...net.moves.get(p),p];
  }
  // With unit time per action a breadth-first search in (cell,tick)
  // minimizes arrival time subject to all reserved positions and edges.
  function timed(net,i,reserved=[],rules=[],edge=true,wait=true,leave=false){
    const {start,end}=net.agents[i];
    const queue=[[start]],seen=new Set();
    function allowed(p,q,t){
      const other=cellAt(reserved,t,leave);
      if(q===other||edge&&p===other&&q===cellAt(reserved,t-1,leave))return false;
      return !rules.some(r=>r.t===t&&r.to===q&&(r.from<0||r.from===p));
    }
    for(let h=0;h<queue.length;h++){
      const route=queue[h],t=lastTick(route),p=route[t];
      if(p===end){
        let ok=true;
        if(!leave)for(let k=t+1;k<=timeLimit&&ok;k++)ok=allowed(p,p,k);
        if(ok)return route;
      }
      if(t>=timeLimit)continue;
      for(const q of options(net,i,t+1,p,wait)){
        const key=q+49*(t+1);
        if(seen.has(key)||!allowed(p,q,t+1))continue;
        seen.add(key);queue.push([...route,q]);
      }
    }
    return [];
  }
  const metrics=paths=>({
    sum:paths.reduce((sum,p)=>sum+lastTick(p),0),
    finish:max(...paths.map(lastTick)),
    waits:paths.map(p=>p.filter((q,i)=>i&&p[i-1]===q).length)
  });
  // Every legal pair of simultaneous actions is a unit-duration edge. A
  // breadth-first search over pairs minimizes the last arrival (makespan).
  function together(net){
    const queue=[net.agents.map(s=>[s.start])],seen=new Set();
    for(let h=0;h<queue.length;h++){
      const paths=queue[h],[a,b]=paths.map(p=>p.at(-1)),t=paths[0].length;
      if(a===net.agents[0].end&&b===net.agents[1].end){
        for(const p of paths)while(p.length>1&&p.at(-1)===p.at(-2))p.pop();
        return {paths,work:h+1};
      }
      if(t>timeLimit)continue;
      for(const u of options(net,0,t,a))for(const v of options(net,1,t,b)){
        const key=u+49*v+2401*min(t,net.agents[1].lag);
        if(seen.has(key)||clash(u,v,a,b))continue;
        seen.add(key);queue.push([[...paths[0],u],[...paths[1],v]]);
      }
    }
    return {paths:[[],[]],work:queue.length};
  }
  // Constraint tree search ordered by the sum of individual arrival times.
  // An edge ban applies to one direction of travel for one named actor only.
  function cbs(net,cap=2048){
    const plan=[timed(net,0),timed(net,1)];
    const queue=[{paths:plan,rules:[[],[]],cost:metrics(plan).sum}];
    let work=0;
    while(queue.length&&work<cap){
      let next=0;
      for(let j=1;j<queue.length;j++)if(queue[j].cost<queue[next].cost)next=j;
      const node=queue.splice(next,1)[0],conflict=conflicts(node.paths)[0];
      work++;
      if(!conflict)return {...node,work};
      for(const i of [0,1]){
        const {t,to,from,type}=conflict;
        const rules=node.rules.slice(),paths=node.paths.slice();
        rules[i]=[...rules[i],{t,to:to[i],from:type==='Swap'?from[i]:-1}];
        paths[i]=timed(net,i,[],rules[i]);
        if(paths[i].length)queue.push({rules,paths,cost:metrics(paths).sum});
      }
    }
    return {paths:[[],[]],work,capped:work>=cap};
  }
  const modes={
    'path-conflicts':'Independent routes','swap-conflict':'Reserve tiles only',
    'priority-path':'Reserve tiles + edges','wait-action':'Wait permission',
    'goal-occupancy':'After arrival','joint-search':'Joint search',
    'conflict-based':'Conflict-based search'
  };
  function cooperate(id,k){
    const [shape,bay,lag,policy]=k,net=station(shape,bay,lag);
    const leave=id==='goal-occupancy'&&policy===1;
    const init=net.agents.map((s,i)=>timed(net,i));
    let paths,work=0,detail='',capped=false;
    if(id==='path-conflicts'){
      paths=init;detail='Each plans alone';
    }else if(id==='joint-search'||id==='conflict-based'){
      const search=id==='joint-search'?together(net):cbs(net);
      paths=search.paths;work=search.work;capped=!!search.capped;
      detail=work+(id==='joint-search'?' joint states':' tree nodes');
    }else{
      const first=id==='priority-path'?policy:0;
      const wait=id!=='wait-action'||!!policy;
      paths=[[],[]];paths[first]=timed(net,first,[],[],true,wait,leave);
      paths[1-first]=timed(net,1-first,paths[first],[],id!=='swap-conflict',wait,leave);
      detail=id==='goal-occupancy'?leave?'Remove on arrival':'Stay at goal':
        id==='wait-action'?wait?'Waiting allowed':'Moving every tick':
        first?'B plans first':'A plans first';
    }
    const blocked=paths.some(p=>!p.length),events=conflicts(paths,leave);
    const original=conflicts(init)[0];
    const result=metrics(paths);
    return {net,paths,leave,blocked,events,original,detail,work,capped,...result};
  }
  function showCooperation(o,d,u){
    const {net,paths,events,finish,sum,leave,blocked,original}=d;
    const span=max(15,finish+1);
    const t=min(u*span,max(finish+1,7)),tick=floor(t+1e-8),first=events[0];
    const label=blocked?d.capped?'Work limit':'No schedule':first?first.type+' at '+first.t:'Clear';
    const timing=blocked?d.detail:'Finish '+finish+' · sum '+sum;
    status(o,label,'Tick '+tick+' · '+timing,u,blocked||first?red:green);
    panel(o,(b,debug)=>{
      b.plate(14,14,342,342);b.plate(370,14,384,342);
      const hues=[green,purple];
      for(let i=0;i<49;i++){
        const p=pos(i);
        b.box(p.x-21,p.y-21,42,42,7,net.tiles.has(i)?'#d5e7db':'#e9ecdf');
        if(!net.tiles.has(i))b.dot(p,2,'#ced4c6');
      }
      for(const [a,actor] of net.agents.entries()){
        const end=pos(actor.end),tint=hues[a];
        b.box(end.x-19,end.y-19,38,38,8,null,tint,3);
        b.center(a?'B':'A',end.x,end.y,18,tint);
        if(debug){
          const pts=paths[a].map(id=>{const p=pos(id);return V(p.x,p.y+(a?5:-5))});
          polyline(b,pts,tint,3,[4,5]);
          if(!paths[a].length)b.dot(pos(actor.start),17,null,red,4,[4,4]);
        }
      }
      if(debug&&first){
        const p=pos(first.to[0]),q=pos(first.to[1]);
        b.dot(toward(p,q,.5),first.type==='Swap'?36:25,red+'27',red,3,[4,5]);
      }
      const pawns=paths.map((path,i)=>path.length?leave&&tick>lastTick(path)?null:pointOn(path.map(pos),t):pos(net.agents[i].start));
      if(pawns[0]&&pawns[1]&&dist(...pawns)<32){
        pawns[0].y-=10;pawns[1].y+=10;
      }
      pawns.forEach((p,i)=>{if(p)b.pawn(p,hues[i],16,i?'B':'A')});
      b.text(modes[o.id],391,43,23,ink,'left',730,342);
      b.text(d.detail,391,77,18,slate);
      b.line(V(391,103),V(733,103),'#dae3d8',2);
      b.text('Scout',391,127,17,slate);b.right('Waits',604,127,17,slate);b.right('Arrives',733,127,17,slate);
      for(const i of [0,1]){
        const row=166+42*i;
        b.pawn(V(407,row),hues[i],15,i?'B':'A');
        b.right(paths[i].length?d.waits[i]:'—',604,row,22,hues[i]);
        b.right(paths[i].length?lastTick(paths[i]):'Blocked',733,row,22,hues[i]);
      }
      b.line(V(391,238),V(733,238),'#dae3d8',2);
      b.text(original?'Alone · '+original.type+' at '+original.t:'Alone · clear',391,269,18,slate);
      b.box(388,293,348,46,9,first||blocked?'#ffe6d8':'#d9f0e2');
      b.text(label,401,316,19,first||blocked?'#973328':green);
      b.right('Tick '+tick,722,316,18,ink);
      const dx=652/span;
      for(let j=0;j<=span;j++){
        const mid=68+dx*j;
        b.center(j,mid,375,15,j===tick?green:slate);
        paths.forEach((path,i)=>{
          const y=401+i*36,v=cellAt(path,j,leave);
          if(v<0)return;
          const inactive=j>lastTick(path),wait=j&&v===path[j-1];
          const collision=events.some(c=>c.t===j);
          b.box(mid-dx*.43,y-14,dx*.86,28,5,collision?'#a8372c':inactive?'#ffffff8e':hues[i]);
          b.center(inactive?'·':wait?'II':j===lastTick(path)?'✓':debug?x(v)+','+dy(v):'•',mid,y,15,inactive?ink:chalk,650,dx*.78);
        });
      }
      for(let i=0;i<2;i++)b.center(i?'B':'A',25,401+i*36,18,hues[i]);
      b.line(V(68+t*dx,381),V(68+t*dx,453),amber,3);
      b.center('Tile x,y   ·   II wait   ·   ✓ arrival   ·   dot still parked',384,467,15,ink);
    });
  }
  register('cooperate',cooperate,showCooperation);
  y.team={station,timed,clash,conflicts,metrics,cellAt,options,timeLimit,cbs,together};
})();

// Separate the allocation decision from motion. Distances are measured in
// an empty room, so crossing assignments are allowed in these experiments.
(() => {
  'use strict';
  const y=window.guide.yard;
  const {V,dir,dist,clamp,toward,register,panel,status,seeded,
    green,red,ink,purple,amber,chalk,sea,sun,slate,pale}=y;
  const {min,max,round,floor}=Math;
  const letter=i=>'ABCDEF'[i],tints=[green,purple,amber,'#426db2','#a9406d','#496830'];
  const names={'nearest-job':'First available','sum-assignment':'Lowest total','bottleneck':'Earliest finish',
    'role-gate':'Qualified scouts','role-switch':'Change fee'};
  // At most six jobs. Enumerating all bijections is simple enough to audit.
  function assign(cost,mode){
    let best=null,visited=0;
    function search(jobs,total,longest){
      const i=jobs.length;
      if(i===cost.length){
        visited++;
        const score=mode==='bottleneck'?longest:total;
        if(!best||score<best.score||score===best.score&&total<best.total){
          best={score,total,longest,jobs};
        }
        return;
      }
      const candidates=cost[i].map((c,j)=>j).filter(j=>!jobs.includes(j)&&isFinite(cost[i][j]));
      if(mode==='nearest-job')candidates.sort((a,b)=>cost[i][a]-cost[i][b]).splice(1);
      for(const j of candidates)search([...jobs,j],total+cost[i][j],max(longest,cost[i][j]));
    }
    search([],0,0);
    return best?{...best,visited}:null;
  }
  function allocate(id,[count,layout,rate,fee]){
    const random=seeded(layout*8233+7214);
    const list=Array.from({length:count},(_,i)=>i);
    const starts=list.map(i=>V(53+109*random(),98+245*i/(count-1)));
    const targets=list.map(i=>V(225+103*random(),98+245*i/(count-1)));
    const travel=starts.map((p,i)=>targets.map(q=>round(dist(p,q)/(i===0?rate:10))));
    const cost=travel.map((r,i)=>r.map((v,j)=>{
      if(id==='role-gate'&&j===count-1&&i>=fee)return Infinity;
      return v+(id==='role-switch'&&j!==count-1-i?fee:0);
    }));
    const best=assign(cost,id);
    const times=best.jobs.map((j,i)=>travel[i][j]),moved=best.jobs.filter((j,i)=>j!==count-1-i).length;
    return {...best,travel,starts,targets,cost,times,moved,fee,count};
  }
  function showJobs(o,d,u){
    const time=u*max(...d.travel.flat());
    const finish=max(...d.times),sum=d.times.reduce((a,b)=>a+b,0);
    const result=o.id==='role-switch'?d.moved+' changed · fee '+(d.fee*d.moved):'Total '+sum+' · finish '+finish;
    const done=d.times.filter(t=>time>=t).length;
    status(o,done+' of '+d.count+' in place',result+' · tick '+floor(time),u);
    panel(o,(b,debug)=>{
      b.plate(14,14,350,380);b.plate(376,14,378,380);
      b.text('Scouts',36,49,21);b.right('Jobs',339,49,21);
      const n=d.count;
      if(debug)for(let i=0;i<n;i++){
        b.line(d.starts[i],d.targets[d.jobs[i]],tints[i],3,[7,4]);
        b.dot(d.starts[i],16,null,tints[i],2);
      }
      for(let j=0;j<n;j++){
        const p=d.targets[j];
        b.box(p.x-17,p.y-17,34,34,7,pale,slate,2);
        b.center(j+1,p.x,p.y,18,ink);
        if(o.id==='role-gate'&&j===n-1)b.center('★',p.x,p.y-28,22,amber);
      }
      for(let i=0;i<n;i++){
        const p=toward(d.starts[i],d.targets[d.jobs[i]],clamp(time/d.times[i]));
        b.pawn(p,tints[i],16,letter(i));
      }
      b.text(names[o.id],395,44,22);b.right('Costs',732,44,17,slate);
      const sx=278/n,sy=249/n;
      for(let j=0;j<n;j++)b.center(j+1,444+(j+.5)*sx,85,18,slate);
      for(let i=0;i<n;i++){
        const y=103+(i+.5)*sy;
        b.pawn(V(416,y),tints[i],15,letter(i));
        for(let j=0;j<n;j++){
          const x=444+(j+.5)*sx,c=d.cost[i][j],chosen=d.jobs[i]===j;
          b.box(x-sx*.46,y-sy*.44,sx*.92,sy*.88,6,chosen?tints[i]:pale);
          if(chosen||debug)b.center(isFinite(c)?c:'×',x,y,19,chosen?chalk:ink);
          if(debug&&o.id==='role-switch'&&j===n-1-i)b.dot(V(x+sx*.32,y-sy*.26),3,amber);
        }
      }
      b.center(o.id==='role-switch'?'Dot marks old job · fees included':o.id==='role-gate'?'× cannot take the starred job':'Color marks the chosen job',565,371,16,slate);
      b.strip(result,o.id==='role-switch'?'Score '+d.total:d.visited+' plans scored');
    });
  }
  register('assignment',allocate,showJobs);
  y.assign=assign;
})();

// A scheduled attack and a reserved place on the ring are separate resources.
(() => {
  'use strict';
  const y=window.guide.yard;
  const {V,polar,plus,clamp,register,panel,status,green,red,ink,purple,amber,chalk,sea,sun,slate,pale}=y;
  const {min,max,floor}=Math;
  function attackRoster(id,[limit,weight,length]){
    const slots=id==='attack-slots',unit=id==='attack-token';
    const capacity=slots?2:limit,room=slots?limit:6,hold=unit?weight:length,recovery=unit?length:3;
    const agents=Array.from({length:6},(_,i)=>({i,heavy:i%3===0,place:slots&&i%3===0?weight:1,
      price:!unit&&!slots&&i%3===0?weight:1,entered:-1,since:-1,ready:0,turns:0}));
    const frames=[];
    for(let t=0;t<32;t++){
      for(const a of agents)if(a.since>=0&&t>=a.since+hold){
        a.since=-1;a.entered=-1;a.ready=t+recovery;
      }
      const priority=agents.slice().sort((a,b)=>a.ready-b.ready||a.i-b.i);
      let used=agents.reduce((n,a)=>n+(a.entered>=0?a.place:0),0);
      let active=agents.reduce((n,a)=>n+(a.since>=0?a.price:0),0);
      for(const a of priority)if(a.ready<=t&&a.entered<0&&a.place+used<=room){
        a.entered=t;used+=a.place;
      }
      for(const a of priority)if(a.entered>=0&&a.entered+(slots?1:0)<=t&&a.since<0&&a.price+active<=capacity){
        a.since=t;a.turns++;active+=a.price;
      }
      frames.push({t,used,room,active,capacity,roster:agents.map(a=>({...a}))});
    }
    return {frames,slots,unit,hold};
  }
  const names={'attack-slots':'Places on the ring','attack-token':'Attack tokens','attack-budget':'Move budget'};
  function combat(o,d,u){
    const at=min(d.frames.length-1,u*d.frames.length),i=floor(at),f=d.frames[i];
    const act=f.roster.filter(a=>a.since>=0);
    const used=d.slots?f.used:f.active,capacity=d.slots?f.room:f.capacity;
    status(o,act.length+' attacking','Tick '+i+' · '+names[o.id]+' '+used+' / '+capacity,u);
    panel(o,(b,debug)=>{
      b.plate(14,14,385,385);b.plate(413,14,341,385);
      const center=V(206,206);
      if(debug){
        b.dot(center,116,pale,green,2,[7,7]);
        b.dot(center,167,null,slate,2,[4,6]);
      }
      b.pawn(center,red,25,'P');
      b.text(names[o.id],432,47,22);
      b.text('Scout',432,86,16,slate);
      b.right('Cost',657,86,16,slate);b.right('Starts',734,86,16,slate);
      for(const a of f.roster){
        const playing=a.since>=0,inside=a.entered>=0,rest=a.ready>i;
        const tint=playing?green:inside?purple:rest?slate:amber;
        const phase=playing?(at-a.since)/d.hold:0;
        const name='ABCDEF'[a.i],theta=(a.i/3-.5)*Math.PI;
        const p=plus(center,polar(theta,playing?116-46*Math.sin(Math.PI*phase):inside?116:167));
        if(playing)b.arrow(p,plus(center,polar(theta,33)),green,5,10);
        if(debug&&inside)b.dot(plus(center,polar(theta,116)),23,null,tint,2);
        b.pawn(p,tint,a.heavy&&!d.unit?22:17,name);
        const row=124+43*a.i;
        b.pawn(V(447,row),tint,14,name);
        b.text(playing?'Attack':inside?'Inside':rest?'Rest':'Outside',473,row,17,tint);
        b.right(d.slots?a.place:a.price,650,row,18);b.right(a.turns,725,row,18);
      }
      b.gauge(436,375,291,used/capacity,green);
      b.strip('Outside → inside → attack → rest',used+' of '+capacity+' in use');
    });
  }
  register('attacks',attackRoster,combat);
})();
