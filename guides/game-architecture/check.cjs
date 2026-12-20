// Run node guides/game-architecture/check.cjs from the repository root.
// The demos execute as plain functions. No browser, engine or network required.
'use strict';
const assert=require('node:assert/strict');
global.window={};
for(const name of require('../studio-files.cjs')('game-architecture'))require('../'+name+'.js');
const g=window.guide;
const byId=new Map(g.items.map(item=>[item.id,item]));
assert.equal(byId.size,g.items.length);
assert.equal(g.problems.length,g.studies.length);
assert.equal(g.pairs.length,g.studies.length);
assert.equal(new Set(g.problems.map(q=>q.question)).size,g.studies.length);
for(const {question,item} of g.problems){
  assert.match(question,/\?$/);
  assert.equal(byId.get(item.id),item);
}
const ids=n=>Array.from({length:n},(_,i)=>i+1);
const same=assert.deepStrictEqual;

function checkExample(id,a,b,rows){
  const [,first,second,metric]=rows.at(-1);
  switch(id){
    case 'double-buffer':
      rows.forEach(([,before,after,count],t)=>{
        const wave=radius=>ids(a).map(i=>Number(Math.abs(i-b)<=radius));
        same(before,wave(t));same(after,wave(t+1));
        same(count,after.filter(Boolean).length);
      });break;
    case 'reverse-removal':case 'swap-remove':case 'deferred-removal':
      same(first.slice().sort((x,y)=>x-y),ids(a).filter(n=>n===1||n>b+1));break;
    case 'splice-skip':assert(metric>0);break;
    case 'deferred-spawn':case 'frozen-bound':same(second.length,a+Math.min(a,b));break;
    case 'timer-burst':same(second.reduce((x,y)=>x+y),7+Math.floor(b/a));break;
    case 'timer-skip':case 'timer-delay':same(second,[1,1,1,1,1,1,1]);break;
    case 'game-clock':same(metric,(9-a)*b);break;
    case 'paused-clock':same(metric,a);break;
    case 'active-clock':same(metric,9-a);break;
    case 'event-queue':case 'event-batches':
      same(second,ids(b).flatMap(n=>ids(a).map(i=>String.fromCharCode(64+i)+n)));break;
    case 'retained-listener':same(metric,a*(a+1)*b/2);break;
    case 'one-shot-listener':same(metric,a);break;
    case 'unsubscribe':same(metric,a*b);break;
    case 'queue-drop-write':same(second,ids(a));break;
    case 'queue-drop-oldest':same(second,ids(b).slice(-a));break;
    case 'queue-drop-newest':same(second,[...ids(a-1),b]);break;
    case 'queue-wait':same(second,ids(b));break;
    case 'inverse-command':case 'undo-snapshots':case 'command-replay':
      same(first.length,a-b);same(second,[first.reduce((sum,n)=>sum+n,0)]);break;
    case 'free-list':same(metric,a-1+b);break;
    case 'pool-elastic':same(metric,b);break;
    case 'pool-suppress':case 'voice-stealing':same(metric,a);break;
    case 'pool-state-leak':same(metric,a*b);break;
    case 'reset-on-return':same(metric,0);break;
    case 'generational-handle':case 'persistent-actor-id':
      for(const row of rows.slice(1))same(row[3],0);break;
    case 'resource-counting':
      for(const [,owners,[status,count]] of rows){
        same(count,owners.length);
        same(status,owners.length?'ready':'gone');
      }break;
    case 'aos':case 'soa':case 'aosoa':
      same(new Set([...first,...second]).size,a*2);
      if(id==='aos')same(metric,(a-1)*b+1);
      if(id==='soa')same(metric,a);break;
    case 'ecs-any':case 'ecs-all':case 'ecs-none':case 'ecs-optional':{
      const names=['DF','DR','FR'][b].split('');
      const count=first.filter(label=>{
        const matches=names.filter(name=>label.includes(name));
        return id==='ecs-optional'?matches.includes(names[0]):id==='ecs-all'?matches.length===2:
          id==='ecs-none'?matches.length===0:!!matches.length;
      }).length;same(metric,count);break;
    }
    case 'archetype-change':case 'enableable':same(second.length,first.filter(t=>t==='On').length);break;
    case 'value-flag':same(second,ids(a));break;
    case 'chunk-change':for(const [,writes,read] of rows)for(const addr of writes)assert(read.includes(addr));break;
    case 'dynamic-buffer':same(metric,a+b);break;
    case 'shallow-clone':same(first,Array(a).fill(8-b));break;
    case 'deep-clone':case 'path-copy':same(first.reduce((sum,n)=>sum+n,0),8*a-b);break;
    case 'type-object':same(second,Array(a).fill(5+b));break;
    case 'normalized-state':same(second,Array(a).fill(first[0]));same(metric,b);break;
    case 'dirty-flag':same(metric,1);break;
    case 'keep-world':same(metric,a+7);break;
    case 'singleton-service':same(metric,1);break;
    case 'scoped-service':same(metric,a);break;
    case 'transient-service':same(metric,a*b);break;
    case 'constructor-injection':same(metric,7);break;
    case 'system-dependencies':same(metric,2*a*b);break;
    case 'entity-command-buffer':case 'group-playback':case 'immediate-structural':
      same(second,ids(a));same(metric,id==='group-playback'?Math.ceil(a/b):id==='immediate-structural'?a:1);break;
    case 'latest-request':case 'cancel-request':same(metric,2);break;
    case 'last-completion':same(metric,a>3+b?1:2);break;
    case 'all-required':same(metric,b?0:a);break;
    case 'settled-results':same(metric,a);break;
    case 'schema-migration':same(first,[3,b]);same(metric,a*10);break;
    case 'parent-first-load':case 'two-pass-load':same(metric,a-1);break;
    case 'event-sourcing':same(metric,a);break;
    case 'snapshot-tail':same(metric,a%b);break;
    case 'staged-save':case 'undo-journal':same(new Set(first).size,1);break;
    case 'split-random-streams':same(second,byId.get(id).model(1,a,0).at(-1)[2]);break;
    case 'rng-state':case 'draw-fast-forward':same(first,second);break;
    case 'sparse-set':
      first.forEach((id,index)=>same(second[id],index));
      same(second[b],null);break;
    case 'ring-count':case 'ring-reserved':same(metric,0);break;
    case 'range-query':{
      const all=byId.get('linear-range-scan').model(0,a,b).at(-1);
      same(second,all[2]);assert(metric<=all[3]);break;
    }
    case 'pushdown':same(metric,Math.max(0,a-b));break;
    case 'consume-input':same(second,[a-b]);break;
    case 'weak-link':case 'disconnect-cycle':same(metric,0);same(new Set(second).size,a);break;
    case 'strong-cycle':same(metric,a);break;
    case 'detach-node':same(metric,a);break;
    case 'queued-destruction':same(metric,0);break;
    case 'event-snapshot':same(first,second);break;
    case 'coalescing':same(second,[a*b]);break;
    case 'unique-rule':if(first.length>1)same(second,['error']);break;
    case 'append-configuration':same(metric,2+b);break;
    case 'stack-machine':case 'register-machine':same(metric,2*a+b);break;
    case 'run-to-completion':case 'coroutine-yield':case 'budget-yield':
      same(rows.reduce((sum,t)=>sum+t[3],0),a*b);same(second,ids(a));break;
  }
}

let count=0;
for(const item of g.items){
  const defaults=item.fields.map(f=>f[3]),[order,a,b]=item.fields;
  same(g.preview(item,defaults),item);
  assert(item.verify&&item.watch&&item.why&&item.limit&&item.prompt,item.id);
  for(const key of item.refs.split(' '))assert.match(g.sources[key][1],/^https:\/\//,item.id);
  // Only project-authored, static samples are executed here. The guide itself
  // never evaluates text. Catch missing closures, stale parameters or omissions.
  const body=item.code.split('\n').slice(1,-1).join('\n');
  const program=new Function('console','"use strict";\n'+body);
  let printed;
  program({table:rows=>printed=rows});
  same(printed,item.model(...defaults),item.id);
  for(let x=a[1];x<=a[2];x+=a[4])for(let y=b[1];y<=b[2];y+=b[4]){
    const values=[order[3],x,y];
    const rows=item.model(...values);count++;
    const band=g.timeline(item,values);
    assert(band.length>0&&band.length<=30,item.id);
    same(g.stepNumber(rows,g.focusTime(item,values)),rows.length-1,item.id);
    for(const [name,r1,r2,z] of rows){
      assert(name&&Number.isFinite(z)&&z>=0,item.id);
      for(const row of [r1,r2]){
        assert(row.length<=12,item.id);
        for(const v of row)assert(v===null||typeof v==='string'||Number.isFinite(v),item.id);
      }
    }
    try{checkExample(item.id,x,y,rows)}
    catch(e){throw Error(item.id+' '+values.join(', ')+'\n'+e.message,{cause:e})}
  }
  for(const [i,[name,min,max]] of item.fields.entries()){
    const l=defaults.slice(),r=defaults.slice();l[i]=min;r[i]=max;
    const visible=v=>{
      const rows=item.model(...v);
      return [rows.map(x=>x[3]),...[0,1,2,5].map(i=>rows[Math.min(i,rows.length-1)].slice(1))];
    };
    assert.notDeepStrictEqual(visible(l),visible(r),item.id+' '+name);
  }
}
console.log('Verified',count,'configurations,',g.items.length,'examples and',g.studies.length,'studies.');
