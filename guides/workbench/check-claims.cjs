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
const ai=load('game-ai','route,fixedGoal,plan');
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
console.log(paths+' A* / Dijkstra comparisons, 768 planner cost checks passed');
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
console.log('Combat contact, parry, guard, armor, scaling, health, input and advantage examples passed');
