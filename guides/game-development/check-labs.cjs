// Run node check-labs.cjs to exercise the example draws without browser dependencies.
// Canvas calls and pixel data are fingerprinted. Browser tests still cover actual
// compositing, playback, DOM input, audio and layout.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
const names=Array.from(read('index.html').matchAll(/<script defer src="(lab.*?\.js)"/g),m=>m[1])
let hash,depth
function record(...args){
 for(const a of args){
   if(typeof a==='number')assert(Number.isFinite(a),'Non-finite argument')
   if(typeof a==='object')continue
   const v=String(a)
   for(let j=0;j<v.length;j++)hash=Math.imul(hash^v.charCodeAt(j),16777619)
 }
}
function canvas(){
 const surface={width:800,height:540,getContext:()=>ctx}
 const pixels=(w,h)=>({data:new Uint8ClampedArray(w*h*4)})
 const gradient=(...a)=>{record(...a);return {addColorStop:record}}
 const ctx=new Proxy({canvas:surface,save(){depth++},restore(){depth--;assert(depth>=0)},
   createLinearGradient:gradient,createRadialGradient:gradient,createImageData:pixels,
   getImageData:(x,y,w,h)=>{
     const img=pixels(w,h)
     for(let i=0;i<img.data.length;i++)img.data[i]=(i*11+Math.floor(i/111))%256
     return img
   },
   putImageData(img){for(let i=0;i<img.data.length;i+=7)hash=Math.imul(hash^img.data[i],16777619)},
   measureText:t=>({width:String(t).length*11})
 },{get(o,k){return o[k]??record},set(o,k,v){record(k,v);o[k]=v;return true}})
 return surface
}
// The geometry labs share the same vector and matrix math without creating a WebGL context.
const threeContext={};require('node:vm').runInNewContext(read('vendor/three.min.js'),threeContext)
const labs=new Function('document','THREE',names.map(read).join('\n;\n')+'\nreturn labs')({createElement:canvas},threeContext.THREE)
const seen=new Set(),problems=[]
let sliders=0
for(const [id,s] of labs){
 if(seen.has(s))continue
 seen.add(s)
 const params=Object.fromEntries(s.fields.map(a=>[a[0],a[5]]))
 function draw(p,t){
   const ctx=canvas().getContext()
   ctx.globalAlpha=1
   hash=7;depth=0;s.draw(ctx,p,t);assert.equal(depth,0,id)
   return hash
 }
 try{
   const t=(s.duration||0)*.37
   const a=draw(params,t)
   if(s.duration&&a===draw(params,t*.38)&&a===draw(params,t*1.54))problems.push([id,'motion'])
   for(const [k,,lo,hi] of s.fields){
     sliders++
     if(a===draw({...params,[k]:lo},t)&&a===draw({...params,[k]:hi},t)){
       if(!s.duration||[.1,.24,.46,.59,.78].every(u=>draw({...params,[k]:lo},s.duration*u)===draw({...params,[k]:hi},s.duration*u)))problems.push([id,k])
     }
   }
 }catch(e){problems.push([id,e.stack.slice(0,200)])}
}
console.log({examples:seen.size,sliders,problems})
if(problems.length)process.exitCode=1
