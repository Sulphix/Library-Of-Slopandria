'use strict';
// node guides/combat/check.cjs
// Test the recorded gameplay itself, separately from browser pixel checks.
const assert=require('node:assert/strict');
global.window={};
require('./topic.js');
require('./research.js');
require('./exchange.js');
const all=window.guide.items,items=all.filter(item=>item.mode==='study'),run=window.makeExchange;
assert.equal(new Set(all.map(i=>i.id)).size,all.length);
const render=s=>JSON.stringify(s.frames.map(f=>[f.note,f.actors.map(p=>[p.x,p.y,p.hp,p.act,p.live,p.safe,p.label,p.energy,p.status,p.reach,p.h,p.dir]),f.shots,f.area,f.impact]));
let controls=0;
for(const item of items){
 const initial=item.fields.map(f=>f[3]);
 assert.ok(item.verify&&item.prompt&&item.limit&&item.why,item.id);
 assert.equal(item.keys.length,item.fields.length,item.id);
 const sample=values=>{
   const s=run(item,values);
   assert.equal(s.frames.length,240,item.id);
   assert.ok(s.frames[s.focus],item.id);
   for(const [,at] of s.marks)assert.ok(s.frames[at],item.id);
   for(const f of s.frames){
     assert.doesNotMatch(f.spoken,/NaN|undefined|Infinity/,item.id);
     for(const p of f.actors){
       assert.ok(p.x>=-4.5&&p.x<=4.5&&p.y>=0&&Number.isFinite(p.y),item.id);
       assert.ok(p.hp>=0&&p.energy>=0&&p.energy<=100,item.id);
     }
   }
   return s;
 };
 sample(initial);
 for(const [i,[name,min,max,d,step]] of item.fields.entries()){
   assert.ok(min<=d&&d<=max&&Math.abs((d-min)/step-Math.round((d-min)/step))<1e-6,item.id+' '+name);
   const endpoint=n=>render(sample(initial.map((v,j)=>i===j?n:v)));
   assert.ok(endpoint(min)!==endpoint(max),item.id+' '+name+' changed no gameplay frame');
   controls++;
 }
}
function plan(id,values={}){
 const item=items.find(i=>i.id===id);
 for(const key of Object.keys(values))assert.ok(item.keys.includes(key),id+' '+key);
 return run(item,item.keys.map((k,i)=>values[k]??item.fields[i][3]));
}
function health(id,values,jade,ember){
 assert.deepEqual(plan(id,values).frames.at(-1).actors.map(p=>p.hp),[jade,ember],id+' '+JSON.stringify(values));
}
health('overhead',{stance:0},100,100);
health('overhead',{stance:1},100,82);
for(const escape of [-1,0,6,7])health('throw-tech',{escape},100,escape<0||escape>=7?77:100);
for(const [follow,jade,ember] of [[17,100,100],[18,100,82],[23,100,82],[24,90,82],[25,90,100]])health('frame-trap',{follow},jade,ember);
health('guard-cancel',{reserve:49},100,82);
health('guard-cancel',{reserve:50},88,100);
health('projectile-expiry',{life:42},100,100);
health('projectile-expiry',{life:43},100,82);
health('deflection',{},82,100);
health('absorption',{},100,100);
health('ground-bounce',{},100,79);
for(const [id,hp] of [['refresh-duration',67],['stack-duration',58],['stack-intensity',55]])health(id,{},100,hp);
health('area-warning',{},100,100);
health('target-lock',{},100,84);
health('quarter-circle',{button:-1},100,100);
health('quarter-circle',{button:0},100,82);
health('charge-retention',{drop:5},100,82);
health('charge-retention',{drop:6},100,100);
health('crossup-protection',{grace:13},100,82);
health('crossup-protection',{grace:14},100,100);
health('auto-turn',{anticipate:8},100,100);
health('auto-turn',{anticipate:7},82,100);
console.log(items.length+' coached combat drills, '+controls+' controls and gameplay boundaries passed.');
