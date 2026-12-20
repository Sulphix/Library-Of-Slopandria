// Run from the repository root with node guides/architecture/check-forms.cjs.
// Use the actual batched geometry without requiring a graphics device.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const context=vm.createContext({window:{},THREE:require('../game-development/vendor/three.min.js')});
for(const f of ['topic','research','construction','forms']){
  let source=fs.readFileSync(path.join(__dirname,f+'.js'),'utf8');
  if(f==='topic')source=source.replace('  window.guide={','  window.construct=model;window.guide={');
  vm.runInContext(source,context,{filename:f});
}
const {guide:g,construct}=context.window;
const byID=new Map(g.items.map(t=>[t.id,t]));
const studies=g.items.filter(t=>t.study);
assert.equal(byID.size,g.items.length);
let runs=0,controls=0;
const mesh=(t,settings={})=>{
  const config={study:t.id,...Object.fromEntries(t.keys.map((k,i)=>[k,t.fields[i][3]])),...settings};
  delete config.sun;
  const geom=construct(config);
  const {position,normal,color}=geom.attributes;
  runs++;
  assert.equal(position.count%3,0);
  assert(position.count>6*36,t.id);
  assert.equal(position.count,normal.count);
  assert.equal(position.count,color.count);
  for(const a of [position,color,normal])for(const x of a.array)if(!Number.isFinite(x))assert.fail(t.id+' invalid geometry');
  let top=0,extent=0;
  // Skip the common ground plane, whose edge extends beyond the table.
  for(let i=36;i<position.count;i++){
    top=Math.max(top,position.getY(i));
    extent=Math.max(extent,Math.abs(position.getX(i)),Math.abs(position.getZ(i)));
  }
  assert(top>.36&&top<12&&extent<10.5,t.id+' unusual bounds '+top+' '+extent);
  return geom;
};
const differs=(a,b)=>['position','color'].some(key=>{
  const x=a.attributes[key].array,y=b.attributes[key].array;
  return x.length!==y.length||x.some((v,i)=>y[i]!==v);
});
for(const t of studies){
  assert(g.studies.filter(([ids])=>ids.split(' ').includes(t.id)).length===1,t.id+' note');
  assert(t.verify&&t.limit&&t.watch&&t.why&&t.prompt&&t.aliases,t.id+' text');
  for(const key of t.refs.split(' '))assert(g.sources[key]?.[1].startsWith('https://'),key);
  assert.equal(t.keys.length,new Set(t.keys).size);
  assert.equal(t.fields.length,t.keys.length);
  assert.equal(t.keys.at(-1),'sun');
  const stops=idx=>Object.fromEntries(t.keys.map((k,i)=>[k,t.fields[i][idx]]));
  mesh(t);mesh(t,stops(1));mesh(t,stops(2));
  t.fields.forEach(([label,min,max,d,step],i)=>{
    const key=t.keys[i];
    assert(min<=d&&d<=max&&min<max&&step>0,t.id+' '+label);
    const steps=(d-min)/step;
    assert(Math.abs(steps-Math.round(steps))<1e-6,t.id+' '+label+' off step');
    if(key!=='sun')assert(differs(mesh(t,{[key]:min}),mesh(t,{[key]:max})),t.id+' no change '+key);
    controls++;
  });
}
for(const [a,b] of g.pairs){
  if(byID.get(a).study)assert(differs(mesh(byID.get(a)),mesh(byID.get(b))),a+' and '+b);
}
// Check vertices at physically meaningful locations rather than relying only on pixel differences.
function point(id,coords,settings={},eps=.001){
  const pos=mesh(byID.get(id),settings).attributes.position;
  for(let i=0;i<pos.count;i++)if(coords.every((v,k)=>Math.abs(pos.array[i*3+k]-v)<eps))return true;
  return false;
}
assert(point('groin-vault',[3,5.8,0]));
assert(point('cloister-vault',[3,2.8,0]));
assert(point('barrel-vault',[0,5.8,3]));
assert(point('pendentive',[2,1.8,-2]));
assert(point('pendentive',[2,3.8,0]));
console.log(studies.length+' architectural studies, '+controls+' controls, '+runs+' geometry builds passed');
