// Run node check.cjs for an offline coverage, source and procedural smoke test.
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
const js=[...read('index.html').matchAll(/<script defer src="(.+?)"/g)].map(m=>m[1].split('?')[0])
const code=js.map(file=>read(file)).join('\n;\n')
new vm.Script(code)
const data=js.filter(f=>f!=='guide.js').map(read).join('\n;\n')+'\n'+code.slice(code.indexOf('const tours='),code.indexOf('for(const [title,...ids]'))+
 '\nreturn {topics,chapters,pairs,sources,tours,terrainEngine,createEngine,workerScript,registry:{...reliefControls,...layoutControls,...dungeonControls}}'
const {topics,chapters,pairs,sources,tours,terrainEngine,createEngine,workerScript,registry}=new Function(data)()
new vm.Script(workerScript())
const {base,drain,streamRanks}=terrainEngine(),draw=createEngine()
// Equal tributaries increase order. Adding a lower-ranked branch preserves it.
const network={order:[0,1,2,3,4],next:[-1,0,0,1,1],acc:[5,3,1,1,1]}
assert.deepEqual([...streamRanks(network,1)],[2,2,1,1,1])
assert.deepEqual([...streamRanks(network,2)],[1,1,0,0,0])
const ids=new Set(topics.map(t=>t.id)),used=new Set(),refs=new Set()
assert.equal(ids.size,topics.length)
for(const c of chapters)assert(c.items.some(t=>t.id===c.start),c.start)
for(const [, ...steps] of tours)for(const step of steps)assert(ids.has(step),step)
for(const t of topics){
 assert(t.question?.endsWith('?')&&t.why&&t.watch&&t.prompt&&pairs[t.pair],t.id)
 used.add(t.pair)
 for(const k of t.links){assert(sources[k]?.[0]&&new URL(sources[k][1]).protocol==='https:',k);refs.add(k)}
}
const crypto=require('node:crypto')
function test(kind,name,seed,options={}){
 const hash=crypto.createHash('sha256')
 const op=(...args)=>{assert(args.every(x=>typeof x!=='number'||Number.isFinite(x)),name);hash.update(args.join(','))}
 const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:img=>{hash.update(img.data);ctx.img=img},getImageData:()=>({data:new Uint8ClampedArray(960*648*4)}),beginPath(){},closePath(){},stroke(){},fill(){},moveTo:op,set lineWidth(w){op(w)},set font(f){op(f)},set strokeStyle(c){op(c)},set fillStyle(c){op(c)},lineTo:op,arc:op,fillText:op,fillRect:op}
 ctx.save=ctx.restore=()=>{}
 draw(ctx,{kind,name,seed,options})
 return hash.digest('hex')
}
const images=new Map()
function render(kind,key){
 if(!images.has(key))images.set(key,test(kind,key,17))
 return images.get(key)
}
for(const [key,p] of Object.entries(pairs)){
 assert(p.cue&&p.left&&p.right,key)
 assert.notEqual(render(p.kind,p.a),render(p.kind,p.b),key)
}
for(const seed of [17,18,19]){
 const h=base('river',seed),{next}=drain(h)
 for(let i=0;i<next.length;i++)if(next[i]>=0)assert(h[i]>h[next[i]],'uphill link')
}
assert.equal(test('Terrain render','chain',17),images.get('chain'))
const checked=new Set()
let sliders=0
for(const t of topics){
 const sample=registry[t.id]?t.id:t.pair
 if(checked.has(sample))continue
 checked.add(sample)
 const fields=registry[sample],p=pairs[t.pair]
 assert(fields?.length,t.id)
 assert.equal(new Set(fields.map(f=>f[0])).size,fields.length)
 const params={pair:t.pair,topic:t.id,...Object.fromEntries(fields.map(f=>[f[0],f[5]]))}
 const current=test(p.kind,p.b,17,params)
 for(const [key,label,lo,hi,step,value,help] of fields){
   assert(key&&label&&help&&lo<=value&&value<=hi&&step>0&&hi>lo,sample)
   assert(Math.abs((value-lo)/step-Math.round((value-lo)/step))<1e-6,key+' default not on step')
   sliders++
   if(process.argv.includes('--sliders')){
     const edge=value-lo>hi-value?lo:hi
     const changed=test(p.kind,p.b,17,{...params,[key]:edge})
     assert.notEqual(changed,current,sample+' / '+key+' did not change')
   }
 }
}
assert.equal(checked.size,Object.keys(registry).length)
console.log({sliders,controlSets:checked.size,techniques:topics.length,chapters:chapters.length,comparisons:used.size,views:images.size,sources:refs.size,unusedSources:Object.keys(sources).filter(k=>!refs.has(k)),unusedPairs:Object.keys(pairs).filter(k=>!used.has(k))})
