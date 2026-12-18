// A single clock drives both sides of the comparison. A saved take holds
// the parameter values, so it remains in sync during playback and scrubbing.
const player=(()=>{
 const el=id=>document.getElementById(id)
 const sessions=new Map(),panel=el('workbench'),modal=el('theater')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const image=el('output').getContext('2d'),ref=el('saved').getContext('2d')
 let page,spec,comparison,state,frame,last,visible=true,active=false,audio,sound
 const viewport=createViewport(queue)
 const stage=el('stage')
 let kind=null,drag=null,description
 function displayKind(next,cue){
   if(next===kind&&cue===description)return
   kind=next;description=cue
   const usable=kind.endsWith('3D')
   stage.classList.toggle('orbit',usable)
   el('orbitbar').hidden=!kind
   el('engine').textContent=kind
   el('orbitHelp').hidden=el('homeCamera').hidden=!usable
   el('output').tabIndex=usable?0:-1
   if(usable)el('output').setAttribute('aria-describedby','orbitHelp')
   else el('output').removeAttribute('aria-describedby')
   el('watch').textContent=cue
   sync()
 }
 function orbit(x,y){
   const tilt=spec.rayScene?[-16,22]:[-16,18]
   state.yaw=Math.round(Math.max(-38,Math.min(38,x)))
   state.pitch=Math.round(Math.max(tilt[0],Math.min(tilt[1],y)))
   sync();queue()
 }
 el('homeCamera').onclick=()=>orbit(0,0)
 el('output').onkeydown=e=>{
   const delta={ArrowLeft:[-4,0],ArrowRight:[4,0],ArrowUp:[0,3],ArrowDown:[0,-3]}[e.key]
   if(!delta)return
   e.preventDefault();orbit(state.yaw+delta[0],state.pitch+delta[1])
 }
 stage.onpointerdown=e=>{
   if(!stage.classList.contains('orbit')||e.button!==0||!e.isPrimary)return
   if(e.target===el('portion')){e.preventDefault();el('portion').focus({preventScroll:true})}
   else el('output').focus({preventScroll:true})
   stage.setPointerCapture(e.pointerId)
   drag={x:e.clientX,y:e.clientY,yaw:state.yaw,pitch:state.pitch,id:e.pointerId,split:e.target===el('portion')}
 }
 stage.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return
   const rect=stage.getBoundingClientRect()
   if(drag.split){
     el('portion').value=100*(e.clientX-rect.x)/rect.width
     split()
   }else orbit(drag.yaw+(drag.x-e.clientX)*105/rect.width,drag.pitch+(e.clientY-drag.y)*52/rect.height)
 }
 stage.onlostpointercapture=()=>drag=null
 const defaults=()=>Object.fromEntries(spec.fields.map(f=>[f[0],f[5]]))
 const label=(v,f)=>v+(f[6]&& !/^[%°×]/.test(f[6])?' ':'')+(f[6]||'')
 const summary=o=>spec.fields.map(f=>f[1]+' '+label(o[f[0]],f)).join(', ')
 function sync(){
   el('settingsText').textContent='Use the '+page.term+' live example as a reference. '+(state.pin?'Before ('+summary(state.pin)+'). After (':'Settings (')+summary(state.p)+'). These are starting values in the guide’s units.'
   if(kind?.endsWith('3D')&&(state.yaw||state.pitch))el('settingsText').textContent+=' Camera orbit '+state.yaw+'° horizontal, '+state.pitch+'° vertical.'
   el('settingsText').hidden=!active||!el('attach').checked
   el('status').textContent=''
   el('snapshot').hidden=!state.pin
   const both=!!state.pin&&state.both
   el('snapshot').textContent=state.pin?'Before on the left · '+summary(state.pin)+(both?'.':'. Drag the divider to compare.'):''
   el('arrange').hidden=!state.pin
   el('arrange').textContent=both?'Use divider':'Side by side'
   el('stage').classList.toggle('both',!!both)
   el('pin').textContent=state.pin?'Clear Before':'Set as Before'
   el('portion').hidden=el('wipe').hidden=!state.pin||!!both
   el('saved').hidden=!state.pin
   el('output').setAttribute('aria-label',page.term+'. '+(description||spec.cue)+' '+summary(state.p)+(state.pin?'. Before on left, '+summary(state.pin):''))
   split()
 }
 function split(){
   const x=el('portion').value
   el('portion').setAttribute('aria-valuetext',x+'% before')
   el('saved').style.clipPath=state.both?'none':'inset(0 '+(100-x)+'% 0 0)'
   el('wipe').style.left=x+'%'
   el('portion').style.left=stage.classList.contains('orbit')?x+'%':'0'
 }
 el('portion').oninput=split
 el('attach').onchange=sync
 function queue(){
   if(active&&!frame&&!document.hidden)frame=requestAnimationFrame(paint)
 }
 function render(ctx,p){
   ctx.save()
   try{
     ctx.clearRect(0,0,800,540)
     const result=viewport.draw(ctx,p,state.t,state)
     displayKind(result.kind,result.cue)
   }finally{ctx.restore()}
 }
 function paint(now){
   frame=0
   if(!active)return
   const running=spec.duration&&state.playing&&visible&&!document.hidden
   if(running&&last!=null){
     state.t=(state.t+Math.min(.15,(now-last)/1000)*Number(el('speed').value))%spec.duration
   }
   last=running?now:null
   render(image,state.p)
   if(state.pin)render(ref,state.pin)
   if(spec.duration){
     el('scrub').value=state.t
     el('seconds').textContent=state.t.toFixed(2)+' s'
     el('scrub').setAttribute('aria-valuetext',state.t.toFixed(2)+' seconds')
   }
   stage.setAttribute('aria-busy','false')
   if(running)queue()
 }
 function play(value){
   state.playing=!!value;last=null
   el('playback').textContent=value?'Pause':'Play'
   queue()
 }
 el('playback').onclick=()=>play(!state.playing)
 el('scrub').oninput=()=>{state.t=+el('scrub').value;play(false)}
 motion.onchange=()=>{if(motion.matches&&state)play(false)}
 if(typeof IntersectionObserver==='function')new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting;last=null
   if(visible)queue()
 }).observe(el('stage'))
 document.addEventListener('visibilitychange',()=>{
   last=null
   if(document.hidden){stopSound();cancelAnimationFrame(frame);frame=0}
   else queue()
 })
 function stopSound(){
   sound?.stop();sound=null;el('audition').textContent='Play sound'
 }
 el('audition').onclick=async()=>{
   if(sound){stopSound();return}
   const current=page
   try{
     audio??=new AudioContext()
     await audio.resume()
     if(active&&current===page&&!sound){
       sound=spec.sound(audio,state.p)
       el('audition').textContent='Stop sound'
     }
   }catch(e){stopSound();el('audition').textContent='Audio unavailable';console.error(e)}
 }
 el('arrange').onclick=()=>{state.both=!state.both;sync()}
 el('pin').onclick=()=>{
   state.pin=state.pin?null:{...state.p}
   state.both=!!spec.duration&&window.innerWidth>760
   el('portion').value=50;sync();queue()
 }
 function controls(){
   el('sliders').replaceChildren()
   for(const f of spec.fields){
     const [key,title,lo,hi,step,,,help]=f
     const row=document.createElement('div'),lab=document.createElement('label')
     const input=document.createElement('input'),hint=document.createElement('small'),value=document.createElement('span')
     input.type='range';input.min=lo;input.max=hi;input.step=step;input.value=state.p[key]
     input.id='live-'+key;lab.htmlFor=input.id;lab.textContent=title
     value.setAttribute('aria-hidden','true');lab.append(value)
     hint.id='help-'+key;hint.textContent=help;input.setAttribute('aria-describedby',hint.id)
     function display(){
       value.textContent=label(state.p[key],f)
       input.setAttribute('aria-valuetext',value.textContent)
       input.style.setProperty('--pos',100*(state.p[key]-lo)/(hi-lo)+'%')
     }
     input.oninput=()=>{
       state.p[key]=input.valueAsNumber
       if(state.pin&&+el('portion').value>95)el('portion').value=50
       display();sync();sound?.update(state.p);queue()
     }
     display();row.append(lab,input,hint);el('sliders').append(row)
   }
   sync()
 }
 el('defaults').onclick=()=>{
   state.yaw=state.pitch=0;state.p=defaults();state.pin=null;state.both=false;state.t=0
   el('speed').value=1
   controls();sound?.update(state.p);queue()
 }
 function small(){
   if(modal.open)modal.close()
   el('mount').append(panel);el('big').textContent='Enlarge ↗'
 }
 el('big').onclick=()=>{
   if(modal.open){small();return}
   modal.append(panel);el('big').textContent='Close ×'
   modal.showModal();el('big').focus({preventScroll:true})
 }
 modal.onclose=()=>{if(!modal.open&&panel.parentElement===modal)small()}
 modal.onclick=e=>{if(e.target===modal)small()}
 function change(live){
   stopSound();last=null
   active=live&&!!spec
   el('live').setAttribute('aria-pressed',active)
   el('original').setAttribute('aria-pressed',!active)
   el('visual').hidden=active||!comparison
   el('pair').hidden=active||!!comparison
   panel.hidden=el('include').hidden=!active
   el('notes').parentElement.classList.toggle('lab-notes',active)
   el('settingsText').hidden=!active||!el('attach').checked
   el('credit').textContent=active?'Live simulation in illustrative units.':comparison?.files?'Original 3D renders.':'Original explanatory diagram.'
   if(active){sync();queue()}
 }
 el('original').onclick=()=>change(false)
 el('live').onclick=()=>change(true)
 function remember(){
   if(spec)Object.assign(state,{speed:el('speed').value,portion:+el('portion').value,live:active})
 }
 function snapshot(){
   remember()
   return sessions
 }
 function load(next,original){
   remember()
   if(modal.open||panel.parentElement===modal)small()
   page=next;spec=labFor(page);comparison=original
   kind=null;description=null;drag=null
   viewport.select(page,spec)
   stage.setAttribute('aria-busy','true')
   el('switch').hidden=!spec
   if(spec){
     if(!sessions.has(page.id)){
       const memory=window.guideState,r=memory.record(page.id).session||{}
       sessions.set(page.id,{
         p:memory.sliders(spec.fields,r.p),pin:r.pin?memory.sliders(spec.fields,r.pin):null,
         yaw:memory.number(r.yaw,-38,38,0),pitch:memory.number(r.pitch,-16,spec.rayScene?22:18,0),
         t:memory.number(r.t,0,spec.duration||0,motion.matches&&spec.duration?spec.duration*.35:0),
         playing:!!spec.duration&&memory.flag(r.playing,!motion.matches),
         both:memory.flag(r.both),live:memory.flag(r.live,true),
         speed:memory.speed(r.speed),portion:memory.number(r.portion,0,100,50)
       })
     }
     state=sessions.get(page.id)
     el('watch').textContent=spec.cue
     el('portion').value=state.portion;el('speed').value=state.speed
     el('audition').hidden=!spec.sound
     el('pin').hidden=!!spec.sound
     el('transport').hidden=!spec.duration
     el('scrub').max=spec.duration||1
     el('scrub').step=spec.duration ? .01 : 1
     el('original').textContent=original?.files?'Render comparison':'Reference diagram'
     controls();play(state.playing)
   }
   change(!!spec&&!el('renders').checked&&state.live)
 }
 return {load,snapshot}
})()
