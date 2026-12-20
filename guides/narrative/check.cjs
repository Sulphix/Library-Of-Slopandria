// Exercise the actual graph at every default and at both ends of each control.
const assert=require('node:assert/strict')
global.window={}
const source=require('fs').readFileSync(require('path').join(__dirname,'index.html'),'utf8')
for(const [,file] of source.matchAll(/<script defer src="([a-z-]+\.js)(?:\?[^"]*)?"/g))require('./'+file)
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
     assert(steps.length<=m.routeLimit, item.id+' exceeds saved action limit')
     const opts=m.options(s,o)
     assert.equal(new Set(opts.map(a=>a.id)).size,opts.length,item.id+' duplicate actions')
     const choices=opts.filter(a=>!a.reason)
     const script=m.plays.get(item.id)
     let page
     if(script){
       page=script.scene(s,o)
       assert(page.place&&page.text&&page.speaker&&page.goal&&page.stats.length,item.id+' incomplete scene')
       const rendered=[page.place,page.text,page.aside,page.goal,page.stats,page.track,opts.map(a=>[a.name,m.detail(a,o)])]
       assert(!/\b(NaN|undefined|Infinity)\b|\[object Object\]/.test(JSON.stringify(rendered)),item.id+' '+steps+' invalid text')
       for(const action of opts){
         assert(/^[a-z0-9-]{1,48}$/.test(action.id)&&!/^route-/.test(action.id)&&action.name&&action.short,item.id+' invalid button ID or label')
         if(page.interpret){
           assert(action.words?.length)
           for(const word of action.words){
             const result=page.interpret(' '+word.toUpperCase()+'! ')
             if(action.reason)assert.equal(result.error,action.reason)
             else assert.equal(result.id,action.id,item.id+' alias conflict for '+word)
           }
         }
       }
       if(page.interpret){
         const invalid=page.interpret('<img src=x>')
         assert(invalid.error&&!invalid.id&&!invalid.error.includes('<img'))
       }
     }
     trace.push([m.say(s,o),s,opts.map(a=>[a.name,m.detail(a,o)]),page?.stats,page?.track,page?.aside])
     if(s.at==='end'){
       assert.equal(choices.length,0)
       assert.equal(typeof s.win,'boolean')
       if(!script)assert(s.oil>=0)
       else assert(script.endings[s.action],item.id+' unknown ending '+s.action)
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
// Text perspective, awareness and repetition must preserve every playable route.
for(const id of ['focalization','dramatic-irony','unreliable','stopping-lines','cycling-lines','once-lines']){
 const o=rule(id)
 assert.deepEqual(m.routes(o),m.routes({...o,lens:2,secret:0,proof:1,reveal:2,witness:2,heard:3}))
}
for(const [id,prefix] of [['stopping-lines','A second note follows.'],['cycling-lines','A bell rings out.'],['once-lines','']]){
 const o={...rule(id),lines:2,heard:2,sound:0}
 const text=m.say(m.begin(o),o)[1]
 if(prefix)assert(text.startsWith(prefix),id)
 else assert(!/bell|second note/.test(text))
}
const danger=rule('danger-clock'),attempt=['warn','wreck','go','sail']
assert.equal(m.replay(danger,attempt).state.at,'departure')
assert.equal(m.replay(danger,['warn','go','sail']).state.at,'end')
assert.equal(m.replay(danger,['warn','wreck','go','light']).state.at,'end')
const deal=rule('mixed-success')
const [miss,partial,clean]=[0,1,2].map(result=>m.replay({...deal,result},['warn','wreck']).state)
assert.equal(partial.oil,clean.oil)
assert.equal(partial.oil-miss.oil,deal.bonus)
assert.equal(clean.trust-partial.trust,deal.strain)
const past=rule('flashback'),path=['warn','go','light']
const before=m.replay(past,path.slice(0,2)).state,after=m.replay(past,path).state
assert(after.collected&&!before.collected)
assert.equal(after.hours,before.hours-past.effort)
assert.equal(after.oil,before.oil+past.cache-past.price)
assert.deepEqual(m.replay({...past,clock:1},path).log,path.slice(0,2))
assert.deepEqual(m.replay(past,path.slice(0,2)).state,before)

// Reproduce particular examples independently of the generic graph checks.
for(const [id] of m.plays){
 const item=items.find(i=>i.id===id)
 assert(item.verify&&item.prompt&&item.watch&&item.limit&&item.why&&item.keys.length>=3,id)
 for(const ref of item.refs.split(' '))assert(/^https:\/\//.test(window.guide.sources[ref]?.[1]),id+' missing source '+ref)
}
function scene(id,steps=[],settings={}){
 const o={...rule(id),...settings}
 const {state:s,log}=m.replay(o,steps)
 assert.deepEqual(log,steps)
 return {...m.plays.get(id).scene(s,o),s}
}
const result=(...args)=>scene(...args).s
const wins=(id,change={})=>m.routes({...rule(id),...change}).filter(r=>r.win)
assert.equal(new Set(m.routes(rule('time-cave')).map(r=>r.outcome)).size,8)
assert.equal(wins('gauntlet').length,1)
assert.equal(wins('three-clue',{lost:2}).length,1)
assert.equal(wins('shared-clue-gate',{inside:3}).length,0)
for(const roll of [1,6])assert(result('core-clue',['tag','visit','look'],{roll}).win)
assert.equal(result('investigative-spend',['tag','buy','visit','bonus']).points,0)
assert(result('investigative-spend',['tag','visit','look'],{points:0}).win)
assert.equal(scene('disambiguation').interpret('TAKE KEY').id,'which')
assert.equal(scene('disambiguation',['which']).interpret('iron').id,'take-1')
assert.equal(scene('pronoun-reference',['read-1']).interpret('take it').id,'take-1')
assert.equal(scene('pronoun-reference',['read-1'],{focus:1}).interpret('take it').id,'take-0')
assert.match(scene('parser-feedback').interpret('SHOUT').error,/RING TELEPHONE/)
const bag=result('auto-stow',['pick-1','pick-2'])
assert.deepEqual([bag.pack,bag.held],[[0],[1,2]])
assert.deepEqual([2,4,5].map(water=>m.routes({...rule('racing-clocks'),water})[0].outcome),['late','tie','saved'])
assert.equal(result('tug-of-war',['calm','appeal']).support,3)
for(const resist of [1,4,6]){
 const {damage,stress}=result('resistance',['resist'],{resist})
 assert.deepEqual([damage,stress],[1,6-resist])
}
assert.equal(result('group-action',['cross']).stress,2)
assert.equal(result('group-action',['cross'],{pilot:4,deck:4}).stress,0)
assert(!scene('lost-opportunity',['channel']).choices.some(a=>a.id==='retry'))
assert.equal(scene('adjacency-pair',['gulls']).stats[0][1],'Open')
assert(result('show-give',['show']).held&&!result('show-give',['give']).held)
assert.equal(scene('metalepsis',['page-0']).track[1][1],'now')
const stack=['order-0','check-1','check-2','return','return','return','do-0']
assert.deepEqual(stack.map((_,i)=>result('nested-tunnels',stack.slice(0,i+1)).stack.length),[1,2,3,2,1,0,0])
assert(scene('turns-since',['ask-0']).choices[0].reason)
assert(!scene('turns-since',['ask-0','wait']).choices[0].reason)
assert.deepEqual(result('least-viewed',['listen','listen']).seen,[1,1,2])
for(const topic of ['grammar-expansion','shuffle-lines']){
 const page=topic==='grammar-expansion'?'next':'listen'
 assert.deepEqual(scene(topic,[page,page]),scene(topic,[page,page]))
}
assert.equal(result('false-belief',['ask','follow']).win,false)
assert.equal(result('false-belief',['ask','follow'],{source:1}).win,true)
assert.equal(result('hearsay-update',['report','follow'],{trust:0}).source,'prior')
assert.equal(result('second-order-belief',['brief','kit'],{assumes:0}).win,true)
assert.equal(result('second-order-belief',['brief','kit'],{assumes:1}).win,false)
assert.deepEqual([1,2,5,12,22].map(tickets=>scene('cardinal-plurals',[],{tickets}).text),['1 bilet','2 bilety','5 biletów','12 biletów','22 bilety'])
assert.equal(scene('cardinal-plurals',[],{tickets:0,language:1}).text,'0 billet')
assert.equal(scene('cardinal-plurals',['remove'],{tickets:1,zero:1}).text,'Brak biletów')
for(const [rank,suffix] of [[11,'th'],[12,'th'],[13,'th'],[21,'st'],[22,'nd'],[23,'rd']])assert(scene('ordinal-forms',[],{rank}).text.includes(rank+suffix))
assert.equal(scene('plural-offset',[],{travelers:1}).text,'Mara boards alone.')
console.log(items.length,'topics,',cases,'configurations and',paths,'legal paths checked. All controls affect the story, its choices or its presentation.')
