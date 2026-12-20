// Run node guides/ui-ux/check-models.cjs. Checks the quantitative examples
// independently of the shared browser's pixel and control tests.
'use strict';
const assert=require('node:assert/strict');
global.window={};
for(const name of ['topic','research',...require('./scripts.cjs')])require('./'+name+'.js');
const g=window.guide;
const ids=new Set(g.items.map(t=>t.id)),notes=new Map(),urls=new Set();
for(const note of g.studies){
  for(const id of note[0].split(' ')){
    assert(!notes.has(id)&&ids.has(id),'Unknown or repeated note '+id);
    notes.set(id,note);
  }
}
assert.equal(ids.size,g.items.length);
for(const t of g.items){
  const n=notes.get(t.id);
  assert(n,t.id);
  for(const r of t.related||[])assert(ids.has(r)&&t.id!==r,t.id+' related '+r);
  for(const ref of n[2].split(' ')){
    const [name,url]=g.sources[ref];
    assert(name&&new URL(url).protocol==='https:');
    urls.add(url);
  }
  assert(t.fields.length>=3&&t.why&&t.limit&&t.watch&&t.prompt,t.id);
  for(const [label,min,max,d,step] of t.fields){
    assert(min<max&&min<=d&&d<=max&&step>0,t.id+' '+label);
  }
}
const {metrics,gestures,sensorModels}=g.workshop;
const close=(a,b,tol=1e-8)=>assert(Math.abs(a-b)<tol,'Expected '+b+', got '+a);
const {wilson,median,mean,sus,reversal}=metrics;
for(let n=1;n<=200;n++)for(let x=0;x<=n;x++){
  const p=x/n;
  let previous=0;
  for(const z of [1.644853627,1.959963985,2.575829304]){
    const [lo,hi]=wilson(x,n,z);
    assert(lo>=0&&hi<=1&&lo<=p+1e-10&&hi>=p-1e-10&&hi-lo>=previous);
    // Endpoints solve the two-sided score-test boundary, including 0 and n.
    for(const k of [lo,hi])close((p-k)**2*n,z*z*k*(1-k));
    previous=hi-lo;
  }
}
assert.equal(median([1000,1,2]),2);
assert.equal(median([3,5,6,1]),4);
assert.equal(mean([0,5,10]),5);
for(const [a,b,score] of [[5,1,100],[3,3,50],[1,5,0],[4,2,75]]){
  assert.equal(sus(Array.from({length:10},(_,i)=>i%2?b:a)).score,score);
}
assert.equal(sus([]),null);
assert.equal(sus([1,1,1,1,1,1,1,1,1,0]),null);
for(let a=10;a<=90;a+=10)for(let b=10;b<=90;b+=10){
  const rows=reversal(a,b);
  close(rows[0].all,50+.4*a);
  close(rows[1].all,40+.4*b);
}
for(let a=12;a<=32;a++)for(let b=12;b<=36;b++)for(let gap=0;gap<=18;gap++){
  const {clearance,needed}=gestures.spacing(a,b,gap);
  // Two equal-height squares centered on the same row. The necessary extra
  // space is half the undersize of each affected target.
  close(needed,(Math.max(0,24-a)+Math.max(0,24-b))/2);
  assert.equal(clearance>=0,gap>=needed);
}
const p=(t,x,y=114,phase='move')=>({x,y,t,phase});
const one=[p(0,200,208,'down')];
close(gestures.scroll(one,500,40,200).offset,242);
close(gestures.scroll([...one,p(500,200,208,'up')],1000,40,200).offset,242);
close(gestures.scroll(one,9000,40,200).offset,540);
close(gestures.scroll([p(0,0,0)],9000,40,200).offset,0);
const fling=[p(0,200,100,'down'),p(100,160,100,'up')];
for(const [minimum,offset] of [[399,500],[400,500],[401,420]]){
  const c=gestures.coast(fling,1300,1000,minimum);
  close(c.offset,offset);
  close(c.v,0);
}
assert.equal(gestures.coast([p(400,152),p(500,96,114,'up')],2500,1100,140).v,0);
const {smooth,grouped,trailing,limited}=sensorModels;
const stationary=Array.from({length:80},(_,i)=>p(i*10,8,2));
for(const q of smooth(stationary,1,.05))assert(q.x===8&&q.y===2);
const ramp=Array.from({length:40},(_,i)=>p(i*20,i*5));
assert(smooth(ramp,1,0).at(-1).x<smooth(ramp,1,.05).at(-1).x);
assert.deepEqual(grouped(ramp,10,false).map(p=>p.x),[0,50,100,150,195]);
const events=[0,50,100,350,400].map(t=>p(t,t/10));
assert.deepEqual(trailing(events,1000,200,false).map(e=>e.sent),[300,600]);
assert.deepEqual(trailing(events,1000,200,true).map(e=>e.sent),[0,350]);
assert.deepEqual(limited(events,1000,200,true).map(e=>e.sent),[0,200,400,600]);
assert.deepEqual(limited(events,1000,200,false).map(e=>e.sent),[0,350]);
for(let period=50;period<=500;period+=10){
  const sent=limited(ramp,2000,period,true);
  assert.equal(sent.at(-1).x,195);
  assert(sent.every((p,i)=>!i||p.sent-sent[i-1].sent>=period));
}
const {distance,gap,subset,walks,sorted,nextPage,relax,dedupe,variants}=g.workshop.searchModels;
assert.equal(distance('brigde','bridge',true),1);
assert.equal(distance('brigde','bridge',false),2);
assert.equal(distance('🥾','',true),1);
assert.equal(distance('lake','lake',false),0);
assert.equal(gap(['a','x','a','b','b'],['a','b']),0);
assert.equal(gap(['a','x','y','b'],['a','b']),2);
assert.equal(gap(['a','x','y','b'],['b','a']),Infinity);
assert.equal(gap(['a'],['a','a']),Infinity);
for(const area of ['', 'Coast','Forest','Hills']){
  const tags=['Lake','Sea','River','Shade'];
  const n=selection=>subset(selection,area,false).length;
  const k=selection=>subset(selection,area,true).length;
  assert.equal(n([]),k([]));
  for(const a of tags)for(const b of tags){
    assert(n([a,b])>=n([a]));
    assert(k([a,b])<=k([a]));
    assert.equal(n([a,b]),n([a])+n([b])-k([a,b]));
  }
}
assert.deepEqual(sorted(walks,true),sorted(walks.slice().reverse(),true));
assert.notDeepEqual(sorted(walks,false),sorted(walks.slice().reverse(),false));
for(let n=2;n<=5;n++)for(const change of [0,1,2])for(const method of [0,1,2]){
  const {second,expected}=nextPage(n,method,change);
  if(!method&&change)assert.notDeepEqual(second,expected);
  else assert.deepEqual(second,expected);
}
assert.deepEqual(relax(['pine','bridge','loop'],'Forest',false,2).at(-1).terms,['pine','bridge']);
assert(relax(['pine','bridge','loop'],'Coast',false,2).every(a=>a.hits.every(w=>w.area==='Coast')));
for(const limit of [1,2,3]){
  const a=dedupe(variants,limit);
  assert.equal(a.length,5*limit);
  for(const row of a.filter(x=>x.start!=='North'))assert(a.some(x=>x.id===row.id&&x.start==='North'));
}
console.log(ids.size+' UI and UX lessons, '+g.studies.length+' notes, '+urls.size+' distinct note links. Metric, spacing, input and search models verified.');
