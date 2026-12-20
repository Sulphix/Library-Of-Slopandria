// Run the actual guide logic with deterministic inputs. Only the test process
// exposes the local functions. Browser builds keep the simulation private.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
function load(name,internals){
  const window={};
  const source=fs.readFileSync(path.join(__dirname,'..',name,'topic.js'),'utf8');
  const end=source.lastIndexOf('})();');
  assert(end>0);
  vm.runInNewContext(source.slice(0,end)+'window.test={'+internals+'};'+source.slice(end),{window});
  return {...window.test,items:window.guide.items};
}
const ai=load('game-ai','route,fixedGoal,plan,flood,decorators');
function pathResult(id){
  const item=ai.items.find(i=>i.id===id);
  const r=ai.route(id,item.fields.map(f=>f[3]),ai.fixedGoal);
  return [r.order.length,r.cost];
}
assert.deepEqual(pathResult('astar'),[205,33]);
assert.deepEqual(pathResult('dijkstra'),[506,33]);
let paths=0;
for(const x of [36,156,276,396,516,636])for(const y of [36,156,276,396]){
  for(let sand=1;sand<=12;sand++)for(const diagonal of [0,1]){
    const cost=id=>ai.route(id,[100,sand,diagonal],{x,y}).cost;
    assert(Math.abs(cost('astar')-cost('dijkstra'))<1e-8);
    paths++;
  }
}
for(let buy=1;buy<=12;buy++)for(let parts=1;parts<=8;parts++)for(let build=1;build<=8;build++){
  assert.equal(ai.plan([buy,parts,build]).cost,Math.min(buy,parts+build)+1);
}
// Cross-check the budget field against an independently implemented full route.
for(const sand of [1,4,10])for(const diagonal of [0,1]){
  const opts=[100,sand,diagonal];
  const {start}=ai.route('dijkstra',opts,ai.fixedGoal);
  const all=ai.flood(start,100,sand,diagonal),near=ai.flood(start,12,sand,diagonal);
  for(const x of [36,156,276,396,516,636])for(const y of [36,156,276,396]){
    const {end,cost}=ai.route('dijkstra',opts,{x,y});
    assert(Math.abs(cost-all[end])<1e-8);
    if(cost<=12)assert(Math.abs(cost-near[end])<1e-8);
    else assert.equal(near[end],Infinity);
  }
}
function scan(id,t,policy,distance){
  const o={id,t,k:[1,policy,100],target:{x:distance,y:0},s:{},a:{p:{x:0,y:0}},rings:[],arrows:[],lines:[],tags:[]};
  ai.decorators(o);
  return [o.action,o.reason.split(' · ')[0]];
}
assert.deepEqual(scan('time-limit',.8,.8,90),['Failure','Timed out']);
assert.deepEqual(scan('time-limit',1,1,100),['Success','Detected']);
assert.deepEqual(scan('repeat-task',2.99,3,200),['Running','Scanning']);
assert.deepEqual(scan('repeat-task',3,3,200),['Success','No target']);
assert.deepEqual(scan('force-success',1,1,200),['Success','No target']);
assert.deepEqual(scan('force-success',1,0,200),['Failure','No target']);
console.log(paths+' A* / Dijkstra comparisons, 768 planner checks, movement fields and decorators passed');
const duel=load('combat','setup,fresh,step');
function run(id,overrides={},tick=239){
  const item=duel.items.find(i=>i.id===id);
  const k=duel.setup(item,item.fields.map((f,i)=>overrides[item.keys[i]]??f[3]));
  const s=duel.fresh(k);
  while(s.tick<tick)duel.step(s,k,item.mode,null);
  return s;
}
const hp=(id,o)=>run(id,o).actors[1].hp;
assert.equal(run('phases').impact,54);
assert.equal(run('phases',{},53).actors[0].live,false);
assert.equal(run('phases',{},54).actors[0].live,true);
assert.equal(hp('hitbox',{reach:2.30}),100);
assert.equal(hp('hitbox',{reach:2.35}),82);
assert.equal(hp('parry',{parry:7}),100);
assert.equal(hp('parry',{parry:6}),82);
assert.equal(hp('break',{reserve:37}),82);
assert.equal(hp('break',{reserve:38}),97);
assert.equal(run('armor',{armor:24}).actors[0].hp,100);
assert.equal(run('armor',{armor:25}).actors[0].hp,82);
assert.equal(hp('scaling'),69);
assert.equal(run('health',{health:78}).impact,158);
assert.equal(run('health',{health:79}).impact,210);
assert.equal(run('buffer',{buffer:7}).events.length,2);
assert.equal(run('buffer',{buffer:8}).events[2][0],84);
const advantage=run('advantage',{},84);
assert.equal(advantage.actors[0].act,'idle');
assert.equal(advantage.actors[1].life-advantage.actors[1].age,7);
assert.deepEqual([hp('tipper'),hp('sour-spot'),hp('close-hit')],[71,90,71]);
assert.equal(hp('tipper',{gap:1.55}),82);
assert.equal(hp('close-hit',{gap:2.55}),82);
const firstHit=(id,o)=>run(id,o,55).actors[1];
const protectedHit=firstHit('flat-reduction',{damage:8});
assert.equal(protectedHit.hp,100);
assert.equal(protectedHit.act,'stun','Damage mitigation must not confer reaction armor');
assert.equal(firstHit('flat-reduction',{damage:9}).hp,99);
assert.equal(firstHit('percent-reduction',{damage:23,reduce:50}).hp,88);
assert.equal(firstHit('barrier',{}).shell,6);
assert.equal(run('barrier',{},114).actors[1].hp,82);
assert.deepEqual([83,84,114,144].map(t=>run('periodic',{},t).actors[1].hp),[82,78,74,70]);
const gray=firstHit('recoverable',{}),recovered=run('recoverable',{},115).actors[1];
assert(gray.gray>recovered.gray&&gray.hp<recovered.hp);
assert.equal(gray.hp+gray.gray,recovered.hp+recovered.gray);
assert.equal(run('lifesteal',{}).actors[0].hp,79);
assert.equal(run('lifesteal',{steal:100,missing:3}).actors[0].hp,100);
console.log('Combat contact, parry, guard, armor, scaling, input, advantage, damage regions and recovery passed');
