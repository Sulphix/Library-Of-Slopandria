// Run "node check.cjs" from any directory. No browser, server, or dependencies needed.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
const scripts=Array.from(read('index.html').matchAll(/<script defer src="(.+?)"/g),m=>m[1].split('?')[0])
const context=vm.createContext({})
for(const name of scripts){
 const script=new vm.Script(read(name),{filename:name})
 if(!['guide.js','player.js'].includes(name))script.runInContext(context)
}
const {chapters,pages,pictures,pictureURI,diagram,prepareSearch,normalize,score,comparisonFor,comparisons,aliases}=vm.runInContext('({chapters,pages:assemble(),pictures,pictureURI,diagram,prepareSearch,normalize,score,comparisonFor,comparisons,aliases})',context)
const {labFor,labs,has3D,models3D}=vm.runInContext('({labFor,labs,has3D,models3D})',context)
const titles=new Set(),ids=new Set(),sources=new Set(),images=new Set(),icons=new Set(),prompts=new Set()
assert.equal(chapters.length,17)
for(const ch of chapters){
 assert.equal(ch.terms.length,ch.entries.length,ch.area)
 assert.equal(ch.terms.length,ch.drawings.length,ch.area)
 for(const [i,entry] of ch.entries.entries()){
   assert.equal(entry.term,ch.terms[i])
   titles.add(entry.term)
   assert.equal(entry.drawing.halves.length,2,entry.term)
   for(const {icon,caption} of entry.drawing.halves){
     assert.ok(pictures[icon]&&caption,entry.term+' / '+icon)
     icons.add(icon)
   }
 }
}
assert.equal(labs.size,pages.length)
let animated=0,controls=0,audible=0
for(const p of pages){
 const spec=labFor(p)
 assert(spec?.fields?.length&&spec.cue&&typeof spec.draw==='function',p.id)
 if(spec.duration){animated++;assert(spec.duration>0)}
 if(spec.sound)audible++
 const keys=new Set()
 for(const [key,label,min,max,step,value,unit,help] of spec.fields){
   assert(key&&label&&help&&min<max&&step>0&&value>=min&&value<=max&&!keys.has(key),p.id+' '+key)
   assert(Math.abs((value-min)/step-Math.round((value-min)/step))<.00001,p.id+' '+key+' default')
   keys.add(key);controls++
 }
}
for(const [key,factory] of models3D){
 assert(labs.has(key)&&typeof factory==='function',key)
}
const in3D=pages.filter(has3D)
for(const page of pages){
 const diagram=page.section===17||page.section===14&&page.position===11||
   page.section===15&&![1,2,6].includes(page.position)
 assert.equal(has3D(page),!diagram,page.id)
}
console.log({examples:new Set(labs.values()).size,animated,controls,audible,webGL:models3D.size,rayCast:in3D.length-models3D.size,animated3D:in3D.filter(p=>labFor(p).duration).length})
const fields=pages.map(prepareSearch)
const pairs=new Set(),renderedTerms=[],renderedExamples=[]
const keys=new Set(pages.map(p=>p.section+'-'+p.position))
for(const key of Object.keys(comparisons))assert(keys.has(key),'No page at '+key)
for(const page of pages){
 assert(!ids.has(page.id),page.id)
 ids.add(page.id)
 for(const k of ['term','why','limit','prompt']) assert(page[k]?.trim(),page.id+' missing '+k)
 assert(!prompts.has(page.prompt),page.term+' duplicate prompt')
 prompts.add(page.prompt)
 assert(page.source?.[0]&&new URL(page.source[1]).protocol==='https:',page.term)
 sources.add(page.source[1])
 const view=comparisonFor(page)
 if(view?.files){
   assert.equal(view.files.length,2,page.id)
   assert.notEqual(view.files[0],view.files[1],page.id)
   assert.equal(view.labels.length,2,page.id)
   assert(view.labels.every(x=>x.trim())&&view.cue.trim(),page.id)
   pairs.add(view.files.join('/'))
   ;(page.position?renderedTerms:renderedExamples).push(page.id)
 }
 if(view?.files)for(const f of view.files){
   const b=fs.readFileSync(path.join(__dirname,'images',f+'.jpg'))
   assert.equal(b.readUInt16BE(),0xffd8)
   images.add(f)
 }
 if(view&&!view.files){
   assert(['sound','time'].includes(page.id),page.id)
   assert.notEqual(diagram(page.id,false),diagram(page.id,true))
 }
 const query=normalize(page.term)
 assert.equal(score(fields[pages.indexOf(page)],query),0)
}
for(const t of Object.keys(aliases)) assert(titles.has(t),t)
for(const [query,target] of [['point light','Point / Spot / Rect / Area Lights'],['jump','Coyote Time'],['PSO','PSO Precaching'],['HRTF','HRTF'],['AgX','AgX'],['shadow bias','Shadow Bias / Slope Bias']]){
 const results=fields.map((f,i)=>[pages[i].term,score(f,normalize(query))]).sort((a,b)=>a[1]-b[1])
 assert.equal(results[0][0],target,query+' ranked '+results[0][0])
}
assert.equal(pages.length,362)
assert.equal(titles.size,344)
assert.equal(images.size,fs.readdirSync(path.join(__dirname,'images')).length)
assert.equal(renderedExamples.length,15)
assert(renderedTerms.length>=278)
console.log({entries:pages.length-chapters.length,titles:titles.size,pages:ids.size,prompts:prompts.size,sources:sources.size,icons:icons.size,images:images.size,renderedTerms:renderedTerms.length,renderedExamples:renderedExamples.length,distinctPairs:pairs.size})
