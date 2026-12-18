// Run from the repository root with node guides/workbench/check-studios.cjs.
// Numeric and state-machine checks complement the browser's ?check pixel tests.
const assert=require('node:assert/strict');
const files=require('../studio-files.cjs');
const list=require('../studios.cjs');
global.window={};
const models={};
const defaults=s=>s.fields.map(f=>f[3]);
const close=(a,b,tolerance=1e-8)=>assert(Math.abs(a-b)<=tolerance, a+' vs '+b);
const row=(g,id)=>g.items.find(r=>r.id===id);
let lessons=0,controls=0;
for(const [id] of list){
  for(const file of files(id))require('../'+file+'.js');
  const g=models[id]=window.guide;
  const questions=g.problems;
  assert.equal(new Set(questions.map(q=>q.item.group)).size,g.studies.length);
  for(const {item,question} of questions){
    assert(question.endsWith('?')&&item.aliases.includes(question));
  }
  for(const pair of g.pairs){
    const target=row(g,pair[1]),v=defaults(target);
    const {item,values}=g.pairValues(pair,v);
    assert.equal(g.preview(item,values).id,pair[0],pair[2]);
    assert.equal(item.chapter,target.chapter,pair[2]);
    assert.equal(values.filter((n,j)=>n!==v[j]).length,pair[0]==='gear-reduction'?2:1,pair[2]);
    assert.notEqual(values,v);
  }
  for(const item of g.items){
    lessons++;controls+=item.fields.length;
    const values=defaults(item);
    assert.equal(g.preview(item,values),item,id+'/'+item.id+' should start on its own lesson');
    assert.equal(new Set(item.fields.map(f=>f[0])).size,values.length,'Duplicate field in '+item.id);
    for(const variant of item.variants||[]){
      const sibling=row(g,variant),v=values.slice();v[0]=sibling.fields[0][3];
      assert.equal(g.preview(item,v),sibling,item.id+' → '+variant);
      assert.equal(sibling.group,item.group);
    }
    if(g.timeline){
      const timeline=g.timeline(item,values);
      assert(timeline&&timeline.step>0&&timeline.length>=timeline.step&&timeline.length<=30);
    }
  }
}
console.log(lessons+' studio lessons and '+controls+' field definitions · default and alternate topics agree');
{
  const g=models.fashion;
  assert.deepEqual(g.fit(90,96,6),{delta:6,extra:0,extension:0});
  assert.equal(g.fit(90,116,6).extra,20);
  close(g.fit(90,81,6).extension,100/9);
  for(const [a,id] of [[0,'straight'],[45,'bias'],[90,'crossgrain']])
    assert.equal(g.preview(row(g,'straight'),[a,0,20]).id,id);
  const mail=row(g,'mail');
  assert.equal(g.preview(mail,[3,25,40,15]).id,'scale');
  assert.equal(g.preview(mail,[2,25,40,15]).id,'plate');
  console.log('Fashion · ease, grain and four armor options verified');
}
{
  const g=models.vehicles,m=g.models;
  for(const z of [0,.1,.6,.95,1,1.05,1.5,2]){
    close(m.response(0,7,z),1);
    // Compare the closed form to independently integrated displacement and velocity.
    let x=1,u=0;
    for(let i=0;i<20000;i++){
      u+=(-49*x-2*z*7*u)*.0001;x+=u*.0001;
      if(i%100===0)close(x,m.response((i+1)*.0001,7,z),.0015);
    }
  }
  for(const speed of [20,45,95,110]){
    const a=m.aero(speed,1.3,36,.48,2),b=m.aero(speed*2,1.3,36,.48,2);
    close(a.F+a.R,a.force);close(b.drag/a.drag,4);close(b.force/a.force,4);close(b.drag*2*speed/(a.drag*speed),8);
  }
  for(let a=12;a<=48;a+=2)for(let b=12;b<=48;b+=2)for(const e of [60,85,100]){
    const r=m.gear(a,b,1200,80,e);
    close(r.rpmOut*b,1200*a);
    close(r.torqueOut*r.rpmOut*Math.PI/30000,r.powerOut);
    close(r.powerOut/r.input,e/100);
  }
  for(const mode of [0,1,2])for(const brake of [0,1])for(const demand of [10,55,100])for(const cap of [0,25,60]){
    const p=m.drive(mode,brake,demand,cap,85);
    close(p.motor+p.engine+p.brakes,demand);
    close(brake?p.battery:p.motor,(brake?p.motor:p.battery)*.85);
    if(!mode)assert.equal(p.motor,0);
    if(brake)assert(p.motor<=cap);
  }
  console.log('Vehicles · suspension, drag, load split, torque and conversion energy verified');
}
{
  const g=models.networking,m=g.models;
  let cases=0;
  for(let turn=3;turn<=10;turn++)for(let d=1;d<=8;d++)for(let history=0;history<=10;history++)for(let n=0;n<23;n++){
    const r=m.turn(2,d,turn,history,n),canRepair=n>=turn+d&&history>=d;
    assert.equal(r.replayed,canRepair?d:0);
    assert.equal(r.shown,n<=turn? n : canRepair?2*turn-n:n<=turn+d?n:2*(turn+d)-n);
    assert(r.states.length<=history);cases++;
  }
  for(let delay=0;delay<=300;delay+=10)for(let reject=0;reject<=10;reject++){
    const r=m.commands(2,delay,reject,120,2400);
    assert.equal(r.shown,10-Number(reject>0));assert.equal(r.server,r.shown);assert.equal(r.pending.length,0);
    const mid=m.commands(2,delay,reject,120,550);
    assert.deepEqual(mid.pending.map(c=>c.seq),Array.from({length:mid.sent-mid.ack},(_,j)=>mid.ack+1+j));
    assert.equal(mid.shown,mid.confirmed+mid.pending.length);
  }
  for(let planned=0;planned<=7;planned++)for(let travel=0;travel<=5;travel++)for(let jitter=0;jitter<=6;jitter++)for(let window=0;window<=8;window++){
    const p=m.playout([planned,travel,jitter,window],26);
    assert.equal(p.run.length,16);assert.equal(p.x,p.inputs.reduce((n,q)=>n+q.move,0));
    assert(p.run.every(e=>!e.predicted&&e.used===e.move));
  }
  for(let loss=0;loss<=9;loss++){
    const p=m.deliver([2,200,loss,350,500],1649);
    assert.deepEqual(p.delivered,[1,2,3,4,5,6,7,8,9]);assert.equal(p.queue.size,0);
    const fresh=m.deliver([1,60,loss,350,500],1649);
    assert(fresh.delivered.every((a,j)=>!j||fresh.delivered[j-1]<a));
  }
  for(let ms=0;ms<2500;ms+=5){
    const sample=m.clocks([60,20,90,72],ms);
    assert(sample.display<=sample.packet+1e-6&&sample.packet<=sample.frame+1e-6);
    assert(sample.tick<=ms+1e-6&&sample.frame<=ms+1e-6);
    const q=m.cost([5,50,20,10,5],ms);
    assert(Math.abs(q.at-q.decoded)<=q.halfStep+1e-8);
  }
  assert.equal(m.cost([12,100,20,10,5],0).bps,21760);
  assert(m.replicate([165,100,3,210],6).sent>0);
  assert.equal(m.replicate([165,100,3,210],5).sent,0);
  console.log('Networking · '+cases+' rollback states, input buffers, delivery, clocks and replication verified');
}
{
  const g=models.music;
  let scores=0;
  for(const s of g.items){
    const v=defaults(s);
    for(const values of [v,s.fields.map(f=>f[1]),s.fields.map(f=>f[2]),...s.fields.flatMap((f,i)=>{
      const options=f[7]?f[7].map((_,j)=>j):[f[1],f[2]];
      return options.map(n=>v.map((q,j)=>i===j?n:q));
    })]){
      const score=g.score(s,values);
      assert(score.notes.length);close(score.step*score.bpm,30);
      for(const [i,n] of score.notes.entries()){
        assert([n.x,n.w,n.v,n.attack,n.n].every(Number.isFinite));
        assert(n.x>=0&&n.w>0&&n.x+n.w<=score.length+1e-8,s.id+' note outside loop');
        assert(n.n>=0&&n.n<=127&&n.v>0&&n.attack<=n.w*.5);
        assert(!i||score.notes[i-1].x<=n.x);
      }
      scores++;
    }
  }
  const score=id=>g.score(row(g,id),defaults(row(g,id)));
  const straight=row(g,'pulse'),swing=defaults(straight);
  swing[0]=2;
  assert.deepEqual(g.score(straight,swing).notes,score('pulse').notes);
  Object.assign(swing,g.adjust(straight,0,swing));
  assert.equal(swing[2],35);
  assert(g.score(straight,swing).notes.some(n=>n.x===1.35));
  assert.equal(g.preview(straight,swing).id,'swing');
  const octaves=score('doubling').notes;
  for(const n of octaves.filter(n=>n.lane===0))assert(octaves.some(e=>e.lane===1&&e.x===n.x&&e.n===n.n-12));
  assert.deepEqual(score('three-two').notes.filter(n=>n.lane===0).map(e=>e.x),[0,2,4,6,8,10]);
  assert.deepEqual(score('three-two').notes.filter(n=>n.lane===1).map(e=>e.x),[0,3,6,9]);
  assert(score('syncopation').notes.some(e=>e.n===60&&e.x===1&&e.w>1));
  assert(score('suspension').notes.some(e=>e.n===65&&e.x<4&&e.x+e.w>4));
  console.log('Music · '+scores+' score variants, note bounds and phrase relationships verified');
}
{
  const g=models.mechanics;
  const game=id=>g.games[row(g,id).group];
  const risk=game('risk'),params=[25,5,100,8,7],trace=[0,0,1,0];
  const a=g.replay(risk,params,trace);
  assert.deepEqual(a,g.replay(risk,params,trace));
  assert.equal(a.draws,3);
  assert.equal(a.roll,g.replay(risk,[100,5,100,8,7],[0,0,0]).roll);
  assert.equal(g.replay(game('core-loop'),[2,6,0,4],[0,0,1]).blocked,1);
  assert.equal(g.replay(game('core-loop'),[2,6,0,4],[0,0,0,1]).built,1);
  const solo=g.replay(game('autonomy'),[3,8,1,0],[2,2,1,0]);
  assert.equal(solo.person,8);assert.equal(solo.blocked,1);
  for(let gap=1;gap<=8;gap++){
    const r=g.replay(game('firebreak'),[1,1,gap,2],Array(18).fill(0));
    assert(!r.grid.some(v=>v>0));assert.equal(r.grid.filter(v=>v===-2).length,9);
  }
  for(const id of ['asymmetric-roles','joint-goal','coordination']){
    const v=defaults(row(g,id));
    assert.equal(g.reach(v),v[0]);
  }
  assert(g.reach([12,3,1,4])<12);
  close(g.survival(20,5),.32768);
  function brute(v,left,level=0){
    if(!left)return 0;
    return Math.max(v[1]+level*v[2]+brute(v,left-1,level),level<v[3]?brute(v,left-1,level+1):0);
  }
  let plans=0,cascades=0;
  for(let n=2;n<=12;n++)for(let haul=1;haul<=9;haul++)for(let gain=0;gain<=6;gain++)for(let cap=1;cap<=5;cap++){
    const v=[n,haul,gain,cap];
    assert.equal(g.plan(v,n,0).total,brute(v,n));plans++;
  }
  for(let a=0;a<4;a++)for(let d=1;d<=12;d++)for(let k=0;k<3;k++)for(let i=0;i<2;i++){
    const r=g.replay(game('threshold'),[a,d,k],[i,3]);
    assert(!r.tiles.some(q=>q>=4));assert.equal(r.total,r.tiles.reduce((sum,n)=>sum+Math.max(n,0),0)+r.lost);cascades++;
  }
  console.log('Mechanics · '+plans+' plans, '+cascades+' cascades, replay, recovery and finish conditions verified');
}
{
  const g=models.frontend,white=[255,255,255];
  close(g.contrast([0,0,0],white),21);
  close(g.contrast(white,white),1);
  assert(g.contrast(white,[119,119,119])<4.5);
  assert(g.contrast(white,[118,118,118])>=4.5);
  assert.equal(g.preview(row(g,'auto-fit'),[500,190,20,2,3]).id,'fixed-grid');
  assert.equal(g.preview(row(g,'focal-point'),[1,440,1,100,50]).id,'contain');
  console.log('Frontend · sRGB luminance boundaries, grid and image modes verified');
}
{
  const g=models.illustration,s=row(g,'pressure');
  const v=defaults(s);v[1]=20;v[2]=100;v[4]=0;v[5]=50;
  const raw=[[20,75,.25],[70,75,1],[120,75,.5]];
  const stamped=g.stamps(raw,v);
  assert.equal(stamped.length,11);
  close(stamped[0][2],5);close(stamped[5][2],20);close(stamped.at(-1)[2],10);
  const constant=v.slice();constant[2]=0;
  assert(g.stamps(raw,constant).every(q=>q[2]===20));
  const spaced=v.slice();spaced[5]=100;
  assert.equal(g.stamps(raw,spaced).length,6);
  assert.deepEqual(g.stamps(raw,v),stamped);
  console.log('Illustration · stroke replay, pressure response and stamp spacing verified');
}
