// The same functions run in an offline Blob worker or on the page if the
// browser doesn't support worker canvases. No network request or build step.
const studyModels={sculpt:sculptModel,survey:samplingModel,patterns:patternModel,water:drainageModel,shape:landformModel}
function createEngine(){
 const terrain=terrainEngine()
 const dungeon=dungeonEngine(terrain)
 const layout=mapEngine(terrain,dungeon)
 const fields=fieldEngine(fieldPresets,studyModels)
 return function draw(ctx,job){
   ctx.save()
   try{
     if(job.kind==='Field study')fields.draw(ctx,job.name,job.seed,job.options)
     else if(job.kind==='Terrain render')terrain.paint(ctx,job.name,job.seed,job.options)
     else layout(ctx,job.name,job.seed,job.options)
   }finally{ctx.restore()}
 }
}
function workerMain(){
 const surface=new OffscreenCanvas(960,648)
 const ctx=surface.getContext('2d')
 const draw=createEngine()
 self.onmessage=({data})=>{
   draw(ctx,data)
   const frame=surface.transferToImageBitmap()
   self.postMessage(frame,[frame])
 }
}
function workerScript(){
 const modes=Object.entries(studyModels).map(([k,f])=>k+':'+f.toString()).join(',\n')
 return 'const studyModels={'+modes+'},fieldPresets='+JSON.stringify(fieldPresets)+';\n'+
   [terrainEngine,dungeonEngine,mapEngine,fieldEngine,createEngine].map(fn=>fn.toString()).join('\n')+
   '\n;('+workerMain.toString()+')()'
}

// One active draw and at most one waiting frame per side. During a long drag,
// show completed intermediate frames while coalescing any superseded inputs.
function makeRenderer(present,report){
 let worker=null,local=null,inFlight=null,scheduled=0,version=0
 const pending=new Map()
 function fallback(){
   worker?.terminate()
   worker=null
   if(inFlight&&inFlight.version===version&&!pending.has(inFlight.side)){
     pending.set(inFlight.side,inFlight)
   }
   inFlight=null
   pump()
 }
 if(typeof Worker==='function'&&typeof OffscreenCanvas==='function'){
   const src=URL.createObjectURL(new Blob([workerScript()],{type:'text/javascript'}))
   try{
     worker=new Worker(src)
     worker.onerror=fallback
     worker.onmessage=({data})=>{
       try{finish(data)}finally{data.close()}
     }
   }catch{worker=null}
   finally{URL.revokeObjectURL(src)}
 }
 function finish(image){
   const job=inFlight
   inFlight=null
   if(job.version===version)present(job,image,!pending.size)
   pump()
 }
 function pump(){
   if(inFlight||!pending.size||scheduled)return
   scheduled=requestAnimationFrame(()=>{
     scheduled=0
     const it=pending.values().next()
     if(it.done)return
     inFlight=it.value
     pending.delete(inFlight.side)
     if(worker){worker.postMessage(inFlight);return}
     try{
       if(!local){
         const canvas=document.createElement('canvas')
         canvas.width=960;canvas.height=648
         local={canvas,ctx:canvas.getContext('2d'),draw:createEngine()}
       }
       local.draw(local.ctx,inFlight)
       finish(local.canvas)
     }catch(err){
       inFlight=null;pending.clear();report(err)
     }
   })
 }
 return {
   clear(){version++;pending.clear()},
   submit(job){pending.set(job.side,{...job,version});pump()}
 }
}
