// Run with node guides/networking/check-networking.cjs.
// Illustrative fixtures use the same pure functions as the live diagrams.
const assert=require('node:assert/strict');
const files=require('../studio-files.cjs');
global.window={};
for(const name of files('networking'))require('../'+name+'.js');
const g=window.guide,m=g.models;
const modes=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const near=(x,y,tolerance=1e-8)=>assert(Math.abs(x-y)<=tolerance,x+' should be within '+tolerance+' of '+y);
const equal=assert.deepStrictEqual;

// Eligibility and wait time are separate from grouping, placement and acceptance.
equal(modes(4,i=>{
  const {first,pool}=m.ticketPool([i,35,7,45],30);
  assert(!pool[0].ready);
  return [first.id,first.first];
}),[['E',24],['D',12],['D',19],['D',13]]);
equal(modes(4,i=>{
  const {valid,best,splits}=m.draft([i,1750,1230],35);
  equal(new Set(splits.map(s=>s.side.join())).size,35);
  for(const s of valid){
    const t=s.side;
    equal(t.filter(Boolean).length,4);
    if(i>0){equal(t[0],t[1]);equal(t[5],t[6])}
    if(i>1)assert(t[0]!==t[5]);
    if(i>2)assert(t[2]!==t[7]);
  }
  return [valid.length,best.diff];
}),[[35,10],[7,40],[6,60],[4,80]]);
equal(modes(3,i=>m.placement([i,160,105,115],200).decision.id),[0,1,2]);
equal(m.placement([2,160,105,60],200).decision,undefined);
equal(modes(3,i=>m.invitation([i,10,7,5],7).joined),[3,0,3]);
equal(m.invitation([1,7,7,5],7).joined,4);
equal(m.invitation([2,10,7,5],12).joined,4);
equal(modes(3,i=>m.partyRating([i,1200,1800,75],7).best.r),[1500,1750,1250]);

// The rated period matches the numerical examples in Glickman's papers.
equal(modes(3,i=>m.eloSeason([i,1500,24,1500],1).rating),[1512,1500,1524]);
const one=m.glickman([0,200,300,.06,.5]),two=m.glickman([1,200,300,.06,.5]);
near(one.rating,1464.1,.05);near(one.now,151.4,.05);
near(two.rating,1464.06,.02);near(two.now,151.52,.01);near(two.vol,.059996,.000001);
assert(m.glickman([1,200,300,.06,.5],12).now>two.now);
for(const i of [0,1,2])for(const gap of [0,6,16]){
  const a=m.teamPrediction([i,gap,4,5,4]),b=m.teamPrediction([i,-gap,4,5,4]);
  near(a.win,b.loss);near(a.win+a.loss+a.tie,1);near(a.tie,b.tie);
  if(i<2)near(a.tie,0);
}

// A successful reconnect must beat both clocks. A delayed request holding
// an old revision must not win merely because the owner changed back.
equal(modes(3,i=>m.directory([i,3,1,2,4],16)[2].fits),[false,false,true]);
equal(modes(3,i=>m.lobbyChanges([i,4,7,5],18).cache.host),['Teo','Mira','Teo']);
equal(modes(3,i=>m.rejoin([i,6,2,12,7],8).returned),[false,true,false]);
equal(modes(3,i=>m.rejoin([2,6,2,12,7+i],20).returned),[false,false,true]);
equal(modes(3,i=>m.handoff([i,12,3,4],15).score),[0,8,11]);
equal(modes(3,i=>{
  const r=m.claim([i,3,8,6],12);return [r.owner,r.history.filter(a=>a.valid).length];
}),[['C',4],['C',3],['Free',2]]);

equal(modes(3,i=>m.beacon([i,5,9,2],20).actors.map(a=>[a.on,a.chime])),[
  [[true,true],[false,false]],[[true,false],[true,false]],[[true,true],[true,false]]
]);
equal(modes(3,i=>m.pulses([i,6,1,2],12).seen),[0,4,2]);
equal(modes(3,i=>m.gateControl([i,90,60,2,4],18).remote),[60,90,0]);
equal(m.gateControl([2,90,60,2,4],5).local,90);
equal(m.gateControl([2,90,60,2,4],6).local,0);
equal(modes(3,i=>m.identity([i,4,9,2],16).affected),['Fern',null,null]);
equal(modes(3,i=>m.spawnOrder([i,8,2,6,0],10).on),[false,true,true]);
equal(modes(3,i=>m.spawnOrder([1,8,2,4+i,0],10).on),[false,true,true]);
equal(modes(3,i=>{
  const log=m.deltaTrace([i,3,3,3],12);
  return [log[3].ok,log[5].ok,log[5].full];
}),[[false,false,false],[true,false,false],[true,true,true]]);

// Delivery order, feedback and rate accounting.
equal(modes(3,i=>m.receipts([i,5,5,6],12).entries.filter(e=>e.reported).length),[4,6,11]);
equal(m.receipts([2,5,5,6],12).runs,[[1,4],[6,12]]);
equal(modes(3,i=>m.serial([i,14,1,3],11).local),[15,24,24]);
assert(m.serial([1,14,8,3],11).history.some(h=>h.ambiguous&&!h.accepted));
equal(modes(3,i=>m.channels([i,6,5],4).used.map(e=>e.id)),[[],['G1'],['G1']]);
assert(!m.channels([2,6,5],12).used.some(e=>e.id==='M1'));
equal(modes(3,i=>{
  const b=m.pieces([i,3600,600,5],26);
  near(b.chance,.95**6);
  return [b.complete,b.data];
}),[[false,3600],[true,7200],[true,4200]]);
for(const i of [0,1,2])for(const rows of [[9,2,5],[14,1,3],[5,4,9]]){
  for(const a of m.pacer([i,...rows],24)){
    equal(a.total,a.queue+a.backlog+a.received+a.drops);
    assert(a.queue<=rows[2]&&a.drained<=rows[1]);
  }
}
const samples=m.delayStats([0,60,120,4],5);
near(samples[0].jitter,0);near(samples[0].raw,360);
near(samples[4].jitter,7.5);near(samples[4].srtt,135);
near(samples[5].jitter,14.53125);
equal(modes(2,i=>{
  const r=m.lossSignal([i,80,45,20,3],200);return [r.rule,r.spurious];
}),[[140,false],[100,true]]);

// A path and a rotation must preserve their endpoints. Packed rotations
// must remain finite unit quaternions around component and sign changes.
for(const i of [0,1])for(const t of [0,1])near(m.orbit([i,145,120,100],t).error,0);
assert(m.orbit([1,145,120,100],.5).error<m.orbit([0,145,120,100],.5).error);
equal(modes(3,i=>m.rotation([i,350,10],.5).turn),[-340,20,20]);
for(const mode of [0,1,2]){
  for(const t of [0,1])near(m.rotation([mode,350,10],t).heading,t?10:350);
  for(let n=0;n<=72;n++)for(const bits of [3,5,9])for(const axis of [0,28,45,90]){
    const a=m.packRotation([mode,bits,axis],n);
    near(Math.hypot(...a.decoded),1);
    assert(a.error>=0&&a.error<=180);
    assert(a.wire.every(p=>p===null||p>=0&&p<2**bits));
  }
}
equal(modes(3,i=>m.packRotation([i,5,28],17).total),[20,15,17]);
equal(modes(3,i=>m.selectionBits([i,9,0],21).total),[64,54,20]);
for(let n=0;n<=21;n++)for(let stride=0;stride<4;stride++){
  const a=m.selectionBits([2,19,stride],n);
  const decoded=[];
  let i=0;
  while(i<a.wire.length){
    if(i&&a.wire[i++]==='1')decoded.push(decoded.at(-1)+1);
    else {decoded.push(parseInt(a.wire.slice(i,i+6),2));i+=6}
  }
  equal(decoded,a.ids);
}

// Predicted movement can be replaced. Previously shown effects have a
// separate lifetime. Restarting a random sequence cannot undo prior score.
equal(m.stick([1,6,-50,3],6).delta,5);
equal(m.stick([1,6,-50,3],7).predicted,-3.5);
equal(modes(3,i=>m.replayFx([i,4,1,7],7).begun.length),[2,1,1]);
equal(modes(3,i=>m.replayFx([i,4,0,7],7).active.length),[1,0,0]);
equal(modes(3,i=>{
  const a=m.randomStream([i,42,3,2],9);return [a.a===a.b,a.totalA===a.totalB];
}),[[false,false],[true,true],[true,false]]);
equal(modes(2,i=>{
  const a=m.drift([i,13,10,5],20);return [a.largest,a.source,a.ideal];
}),[[20,260,260],[0,200,260]]);

// Slots are never counted twice. At cycle five old games release naturally.
equal(modes(3,i=>m.reserve([i,6,4,3,35],24).now),[0,9,16]);
equal(modes(2,i=>m.bins([i,13,6,0],24).hosts.map(a=>a.length)),[[6,6,1,0],[4,3,3,3]]);
equal(modes(3,i=>m.probes([i,5,4,3],13).restarts),[0,4,1]);
for(let mode=0;mode<3;mode++)for(let locked=1;locked<=7;locked++)for(let batch=1;batch<=5;batch++){
  const r=m.rollout([mode,locked,4,batch],54);
  equal(r.current,12);
  r.history.forEach((s,i)=>{
    equal(s.playing,i<5?locked:0);
    assert(s.total<=12+(mode===2?batch:0));
    if(mode===1)assert(12-s.old-s.playing-s.current<=batch);
    if(mode===2)equal(s.old+s.playing+s.current,12);
  });
}

// Spatial lookups and observer-specific delivery.
for(const cell of [20,45,95])for(let n=0;n<=30;n++){
  const r=m.cells([1,80,cell,115],n);
  equal([r.extra,r.missed],[0,0]);
}
equal(modes(3,i=>m.audience([i,6,6,2],5).total),[30,5,15]);
equal(m.views([1,95,75,215],28).blind,0);
assert(m.views([0,95,75,215],28).blind>0);
equal(modes(3,i=>m.attached([i,125,60,55],26).count),[1,2,1]);
// Network switching. One opportunity every 50 ms, with a half-open gap.
equal(modes(3,i=>m.handover([i,650,225,150],26).gap),[525,75,0]);
equal(modes(3,i=>m.handover([i,650,225,150],26).missing.length),[11,2,0]);
for(let loss=300;loss<=800;loss+=25)for(const setup of [50,225,400])for(const rtt of [25,75,200]){
  const modesAt=modes(3,i=>m.handover([i,loss,setup,rtt],loss/25));
  assert(modesAt[2].gap<=modesAt[1].gap&&modesAt[1].gap<=modesAt[0].gap);
  for(const [i,t] of modesAt.entries()){
    const args=[i,loss,setup,rtt];
    const missed=modes(32,n=>n).filter(n=>m.handover(args,2*n).path==='Waiting');
    equal(t.missing,missed);
    equal(m.handover(args,t.ready/25).path,'Cellular');
    assert(t.ready<=1600);
  }
}
for(let ports=3;ports<=6;ports++){
  const flood=modes(ports-1,i=>i+2);
  equal(m.ethernet([0,ports,3,6],6).outputs,flood);
  equal(m.ethernet([1,ports,3,6],2).outputs,flood);
  equal(m.ethernet([1,ports,3,6],3).outputs,[2]);
  equal(m.ethernet([2,ports,3,6],8).outputs,[2]);
  equal(m.ethernet([2,ports,3,6],9).outputs,flood);
}
for(let policy=0;policy<3;policy++)for(let burst=2;burst<=8;burst++)for(let period=2;period<=7;period++)for(let cap=2;cap<=12;cap++){
  const r=m.multiplex([policy,burst,period,cap],23);
  let queued=0;
  for(const frame of r.trace){
    queued+=frame.incoming.length;
    equal(frame.drops,Math.max(0,queued-cap));
    queued-=frame.drops;
    if(policy===0&&frame.packet)equal(frame.packet.src,frame.turn);
    if(policy>0)equal(!!frame.packet,queued>0);
    queued-=Number(!!frame.packet);
    equal(frame.waiting.length,queued);
  }
  equal(r.total,r.sent+r.lost+queued);
}
equal(modes(3,i=>m.multiplex([i,6,4,8],7).sent),[6,8,8]);
console.log('Networking model checks passed for '+Object.keys(m).length+' registered models.');
