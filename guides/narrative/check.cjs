// Exercise the actual graph at every default and at both ends of each control.
const assert=require('node:assert/strict')
global.window={}
require('./topic.js')
const {items,model:m}=window.guide
let cases=0,paths=0
for(const item of items){
 const defaults=item.fields.map(f=>f[3])
 const run=values=>{
   cases++
   const o=m.settings(item,values),all=m.routes(o)
   assert(all.length>0)
   const distinct=new Set()
   const trace=[]
   function visit(s,steps){
     assert(steps.length<=6)
     const opts=m.options(s,o)
     const choices=opts.filter(a=>!a.reason)
     trace.push([m.say(s,o),s,opts.map(a=>[a.name,m.detail(a,o)])])
     if(s.at==='end'){
       assert.equal(choices.length,0)
       assert.equal(typeof s.win,'boolean')
       assert(s.oil>=0)
       assert(!distinct.has(steps.join(',')))
       distinct.add(steps.join(','));return
     }
     assert(choices.length>0,'Dead end in '+item.id)
     for(const a of choices)visit(m.apply(s,o,a),steps.concat(a.id))
   }
   visit(m.begin(o),[])
   assert.equal(all.length,distinct.size)
   for(const r of all){
     assert(distinct.has(r.path.join(',')))
     const {state,log}=m.replay(o,r.path)
     assert.deepEqual(log,r.path)
     assert.equal(state.action,r.outcome)
     assert.equal(state.win,r.win)
     paths++
   }
   return JSON.stringify(trace)
 }
 run(defaults)
 item.fields.forEach(([label,min,max],i)=>{
    const at=v=>run(defaults.map((n,j)=>i===j?v:n))
    assert(at(min)!==at(max),item.id+' has no effect from '+label)
 })
}
function rule(id){
 const i=items.find(i=>i.id===id)
 return m.settings(i,i.fields.map(f=>f[3]))
}
const test=rule('delayed')
assert.equal(m.replay(test,['warn','go','sail']).state.at,'end')
assert.equal(m.replay({...test,gift:1},['warn','go','sail']).state.at,'departure')
assert.equal(m.replay({...test,logic:1},['warn','go','sail']).state.at,'departure')
assert.equal(m.replay({...test,logic:2},['warn','go','sail']).state.at,'end')
assert.equal(m.replay(rule('ties'),['warn','wreck']).state.oil,2)
console.log(cases,'configurations and',paths,'legal paths checked. All controls affect the story, its choices or its presentation.')
