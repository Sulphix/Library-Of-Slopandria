const el=id=>document.getElementById(id)
const drafts=new Map(),viewer=el('viewer')
const byId=new Map(topics.map(t=>[t.id,t]))
let active,seed=firstSeed,mode='compare'
function link(item){
 const a=document.createElement('a')
 a.textContent=item.term
 a.href='#'+item.id
 a.onclick=()=>{if(item===active)show()}
 if(item===active)a.setAttribute('aria-current','page')
 return a
}
function menu(open){
 el('library').classList.toggle('open',open)
 el('browse').setAttribute('aria-expanded',open)
 if(open)el('query').focus()
}
el('browse').onclick=()=>menu(!el('library').classList.contains('open'))
const number=n=>String(n).padStart(2,'0')
for(const chapter of chapters){
 const group=document.createElement('details'),head=document.createElement('summary')
 group.name='chapters'
 head.innerHTML='<span>'+number(chapter.number)+'</span>'+chapter.title
 group.append(head)
 for(const t of chapter.items){t.anchor=link(t);group.append(t.anchor)}
 el('topics').append(group)
 chapter.group=group
}
function searchText(s){
 return s.toLowerCase().replace(/[^a-z0-9*∞]+/g,' ').trim()
}
function filter(){
 const q=searchText(el('query').value)
 el('results').replaceChildren()
 el('topics').hidden=!!q;el('results').hidden=!q
 const results=topics.map(t=>{
   const name=searchText(t.term)
   const full=searchText([t.term,t.why,t.watch,t.prompt,t.chapter.title,t.question,pairs[t.pair].cue].join(' '))
   return {t,score:name===q?0:name.includes(q)||searchText(t.question).includes(q)?1:full.includes(q)?2:q.split(/\s+/).every(w=>full.includes(w))?3:4}
 }).filter(o=>o.score<4).sort((a,b)=>a.score-b.score)
 el('count').textContent=results.length+(q?(results.length===1?' result':' results'):' techniques')
 if(q){
   el('library').scrollTop=0
   for(const {t} of results)el('results').append(link(t))
   if(!results.length)el('results').textContent='Try a shorter phrase or clear your search.'
 }
}
el('query').oninput=filter
el('query').onkeydown=e=>{
 if(e.key==='Enter')el('results').querySelector('a')?.click()
 if(e.key==='Escape'){el('query').value='';filter();menu(false)}
}
el('clear').onclick=()=>{
 el('query').value='';filter()
 for(const c of chapters)c.group.open=false
 el('library').scrollTop=0
}
function split(){
 const n=el('split').value
 el('b').style.clipPath='inset(0 0 0 '+n+'%)'
 el('divider').style.left=n+'%'
 el('split').setAttribute('aria-valuetext',n+'% before')
}
el('split').oninput=split
function choose(m){
 mode=m
 for(const id of ['before','after','compare'])el(id).setAttribute('aria-pressed',m===id)
 el('split').hidden=el('divider').hidden=m!=='compare'
 el('a').setAttribute('aria-hidden',m==='after')
 el('b').setAttribute('aria-hidden',m==='before')
 el('legend').dataset.mode=m
 if(m==='compare')split()
 else el('b').style.clipPath=m==='after'?'none':'inset(0 0 0 100%)'
}
for(const id of ['before','after','compare'])el(id).onclick=()=>choose(id)
el('expand').onclick=()=>{
 if(viewer.open){viewer.close();return}
 viewer.querySelector('.lab').append(el('visual'),el('controls'));el('expand').textContent='Close ×'
 viewer.showModal();el('expand').focus({preventScroll:true})
}
viewer.onclose=()=>{
 el('frame').append(el('visual'),el('controls'));el('expand').textContent='Enlarge ↗'
 el('expand').focus({preventScroll:true})
}
viewer.onclick=e=>{if(e.target===viewer)viewer.close()}
const registry={...reliefControls,...layoutControls,...dungeonControls}
const experiments=new Map()
const memory=window.guideState
const resuming=memory.resume(topics,drafts)
seed=memory.number(memory.saved.seed,0,999999,firstSeed)
if(!Number.isInteger(seed))seed=firstSeed
for(const t of topics){
 const stored=memory.record(t.id)
 if(!stored.values)continue
 const schema=registry[t.id]||registry[t.pair]
 experiments.set(t.id,{values:memory.sliders(schema,stored.values),
   pinned:stored.pinned?memory.sliders(schema,stored.pinned):null,
   mode:memory.mode(stored.mode),split:memory.number(stored.split,0,100,50)})
}
function rememberView(){
 if(active)Object.assign(experiments.get(active.id),{mode,split:+el('split').value})
}
let fields,values,pinned,settle,busyTimer
const drawing=makeRenderer((job,image,finished)=>{
 const c=el(job.side)
 c.getContext('2d').drawImage(image,0,0)
 c.style.visibility=''
 if(job.side==='b')el('scene').classList.remove('pending')
 if(finished&&!job.options.preview){
   clearTimeout(busyTimer)
   el('busy').hidden=true
   el('scene').setAttribute('aria-busy','false')
 }
},err=>{
 console.error(err)
 clearTimeout(busyTimer)
 el('busy').textContent='Could not draw. Try resetting the controls.'
 el('busy').hidden=false
 el('scene').setAttribute('aria-busy','false')
})
function numericLabel(field,value){
 const unit=field[1].match(/\((%|°|px|cells)\)$/)?.[1]
 return value+(unit==='%'||unit==='°'?unit:unit==='px'?' px':unit==='cells'?(value===1?' cell':' cells'):'')
}
function settingsSummary(params){
 return fields.map(f=>f[1].replace(/ \([^)]*\)$/,'')+' '+numericLabel(f,params[f[0]])).join(', ')
}
function afterLabel(p,o){
 switch(active.id){
 case 'weighted-region-growth':return 'Terrain cost'
 case 'a-and-dijkstra':return o.estimate?'A* search':'Dijkstra search'
 }
 switch(active.pair){
 case 'world-wrapping-and-tiled-noise':return o.wrapAmount+'% edge matching'
 case 'midpoint-displacement-and-diamond-square':return o.subdivisions+(o.subdivisions===1?' subdivision pass':' subdivision passes')
 case 'wave-function-collapse':return o.decisions+(o.decisions===1?' decision':' decisions')
 case 'ridge':return 'Ridge strength '+o.fold+'%'
 case 'stream-order':return 'Order '+o.minOrder+' and up'
 case 'fault':return o.cuts+' fault passes'
 case 'octaves':return o.octaves+(o.octaves===1?' layer':' layers')
 case 'gain':return 'Gain '+o.gain
 case 'gap':return 'Frequency ratio '+o.ratio
 case 'curve':return 'Exponent '+o.exponent
 case 'steps':return o.intervals+' steps per unit'
 case 'threshold':return o.threshold.toLocaleString('en-US')+' upstream cells'
 case 'seed':return 'Seed '+(seed+o.seedOffset)
 case 'freq':return 'Frequency ×'+o.frequency
 case 'sea':return 'Sea level '+o.level
 case 'ca':return o.passes+' smoothing passes'
 case 'loop':return o.links+' extra links'
 case 'wide':return o.passage+'-cell passage'
 case 'select':return 'At least '+o.minimum+' steps'
 case 'lloyd':return o.passes+' relaxation passes'
 case 'bridge':return o.crossings+(o.crossings===1?' bridge':' bridges')
 case 'rain':return o.reverse?'Wind from east':'Wind from west'
 default:return p.right
 }
}
function describe(){
 const p=pairs[active.pair]
 const reference=pinned?('Saved · '+afterLabel(p,pinned)):active.pair==='seed'?'Seed '+seed:p.left
 const cue=pinned?'Compare against your saved settings at the same seed. '+settingsSummary(pinned)+'.':
   active.id==='weighted-region-growth'?'Each region grows from a site. Increase the slope cost and check which borders follow ridges.':
   active.id==='a-and-dijkstra'?'Orange shows explored ground. Increase goal guidance and watch the search focus toward B.':p.cue
 el('cue').textContent=cue
 const labels=[reference,afterLabel(p,values)]
 for(const [j,id] of ['a','b'].entries()){
   el('legend').children[j].textContent=labels[j]
   el(id).setAttribute('aria-label',active.term+' · '+labels[j]+'. '+cue)
 }
 el('pin').textContent=pinned?'Use original Before':'Set as Before'
 el('compareHint').textContent=pinned?'Adjust After to compare with your saved settings.':'Only After changes as you adjust.'
 el('settingsText').textContent='Use my '+active.term+' example as a visual reference (guide seed '+seed+', '+settingsSummary(values)+'). Treat these values as starting points in the guide’s units.'
 el('status').textContent=''
}
function schedule(both=false,preview=false){
 clearTimeout(settle)
 const p=pairs[active.pair]
 if(both){
   drawing.clear()
   el('scene').classList.add('pending')
   drawing.submit({side:'a',kind:p.kind,name:pinned?p.b:p.a,seed,options:pinned?{...pinned,pair:active.pair,topic:active.id,reference:true}:{}})
 }
 drawing.submit({side:'b',kind:p.kind,name:p.b,seed,options:{...values,pair:active.pair,topic:active.id,preview}})
 if(el('scene').getAttribute('aria-busy')!=='true'){
   el('scene').setAttribute('aria-busy','true')
   el('busy').textContent='Updating…'
   busyTimer=setTimeout(()=>el('busy').hidden=false,180)
 }
 if(preview)settle=setTimeout(()=>schedule(),160)
}
function configure(reset=false){
 fields=registry[active.id]||registry[active.pair]
 if(reset||!experiments.has(active.id)){
   experiments.set(active.id,{values:Object.fromEntries(fields.map(f=>[f[0],f[5]])),pinned:null})
 }
 ;({values,pinned}=experiments.get(active.id))
 el('sliders').replaceChildren()
 for(const field of fields){
   const [key,label,lo,hi,step,,hint]=field
   const row=document.createElement('div'),title=document.createElement('label')
   const reading=document.createElement('span'),slider=document.createElement('input'),help=document.createElement('small')
   row.className='param'
   slider.id='control-'+key;slider.type='range'
   title.htmlFor=slider.id;title.textContent=label.replace(/ \([^)]*\)$/,'')
   reading.className='reading';reading.setAttribute('aria-hidden','true')
   title.append(reading)
   slider.min=lo;slider.max=hi;slider.step=step;slider.value=values[key]
   help.id='hint-'+key;help.textContent=hint
   slider.setAttribute('aria-describedby',help.id)
   function update(){
     const text=numericLabel(field,values[key])
     reading.textContent=text
     slider.setAttribute('aria-valuetext',text)
     slider.style.setProperty('--fill',100*(values[key]-lo)/(hi-lo)+'%')
   }
   slider.oninput=()=>{
     values[key]=slider.valueAsNumber
     update()
     if(mode==='before'||(mode==='compare'&&+el('split').value>95))choose('after')
     describe();schedule(false,true)
   }
   slider.onchange=()=>schedule()
   row.append(title,slider,help);el('sliders').append(row)
   update()
 }
 el('seed').value=seed
 el('restart').hidden=seed===firstSeed
 describe();schedule(true)
}
el('defaults').onclick=()=>{
 configure(true)
 if(mode==='before')choose('after')
 if(mode==='compare'){el('split').value=50;split()}
}
el('pin').onclick=()=>{
 pinned=pinned?null:{...values}
 experiments.get(active.id).pinned=pinned
 describe();el('split').value=50;choose('compare');schedule(true)
}
function setSeed(n){
 el('seed').value=n
 if(n===seed)return
 seed=n
 el('restart').hidden=seed===firstSeed
 describe();schedule(true)
}
el('seed').onchange=()=>{
 const input=el('seed')
 setSeed(input.validity.valid&&Number.isInteger(input.valueAsNumber)?input.valueAsNumber:seed)
}
el('seed').onkeydown=e=>{if(e.key==='Enter')el('seed').blur()}
el('shuffle').onclick=()=>setSeed((seed+1)%1000000)
el('restart').onclick=()=>setSeed(firstSeed)
el('include').onchange=()=>{
 el('settingsText').hidden=!el('include').checked
 el('status').textContent=''
}
function resize(){
 const box=el('request');box.style.height='auto';box.style.height=box.scrollHeight+3+'px'
}
window.addEventListener('resize',resize)
el('request').oninput=()=>{drafts.set(active.id,el('request').value);resize();el('status').textContent=''}
el('restore').onclick=()=>{drafts.delete(active.id);el('request').value=active.prompt;resize();el('status').textContent='Instructions restored'}
window.guideSkill.bind(()=>({
  topic:{...active,verify:active.verify||window.lessonNotes[active.id]?.verify,cue:pairs[active.pair].cue,refs:active.links.map(key=>sources[key])},
  settings:'- Seed '+seed+'\n- Target · '+settingsSummary(values)+(pinned?'\n- Before · '+settingsSummary(pinned):'')
}))
function show(){
 if(viewer.open)viewer.close()
 const first=!active
 rememberView()
 active?.anchor.removeAttribute('aria-current')
 active=byId.get(location.hash.slice(1))||topics[0]
 const c=active.chapter
 menu(false);if(!first||!resuming)el('query').value='';filter()
 c.group.open=true
 active.anchor.setAttribute('aria-current','page')
 document.title=active.term+' · Terrain & map generation'
 el('heading').textContent=active.term
 el('question').textContent=active.question
 el('area').textContent=number(c.number)+' / '+c.title
 el('counter').textContent=(c.items.indexOf(active)+1)+' / '+c.items.length
 el('why').textContent=active.why;el('watch').textContent=active.watch
 window.showLessonNote(active.id);
 el('sources').replaceChildren(...active.links.map(key=>{
   const a=document.createElement('a')
   a.href=sources[key][1];a.target='_blank';a.rel='noopener';a.textContent=sources[key][0]+' ↗'
   return a
 }))
 el('related').replaceChildren(...c.items.map(link))
 el('request').value=drafts.get(active.id)??active.prompt
 el('status').textContent=''
 configure()
 const experiment=experiments.get(active.id)
 el('split').value=experiment.split??50
 choose(experiment.mode??(['world-wrapping-and-tiled-noise','wave-function-collapse','kruskal-and-wilson-mazes','stream-order','key','tree','loop','wide','goal','label','route','seam','component','stats','select'].includes(active.pair)?'after':'compare'))
 resize()
 el('heading').focus({preventScroll:true});window.scrollTo(0,0)
 const panel=el('library')
 const y=active.anchor.getBoundingClientRect().top-panel.getBoundingClientRect().top
 if(panel.offsetHeight&&(y<163||y>panel.clientHeight-70))panel.scrollTop+=y-197
}
const tours=[
 ["Read a volcano","shield-volcano-profile","stratovolcano-profile","cinder-cone-rim","lava-dome","maar-crater","caldera-collapse"],
 ["Read wind from sand","barchan-dunes","parabolic-dunes","transverse-dune-ridges","linear-dune-ridges","star-dunes"],
 ["Follow old ice","glacial-cirque","tarn-lake","hanging-valley","lateral-moraines","terminal-moraine","esker-ridge","drumlin-field","kettle-ponds"],
 ["Trace the sediment","alluvial-fan","bajada","braided-river-channels","point-bars","natural-levees","delta-distributaries","coastal-spit","barrier-island-and-lagoon","tidal-inlet"],
 ["Survey to heightfield","inverse-distance-gridding","ordinary-kriging","kriging-prediction-uncertainty","interpolation-residual-map"],
 ["Separate trees from ground","ground-return-density","first-return-surface-model","classified-bare-earth-gridding","canopy-height-model"],
 ["Shape a mountain range","anisotropic-terrain-noise","ridged-multifractal-feedback","progressive-domain-warping","slope-guided-erosion-patterns"],
 ["Control cell edges","second-nearest-cellular-distance","f2-minus-f1-fracture-mask","exact-voronoi-edge-distance","power-diagram-territories"],
 ['Read the slopes','horn-slope-estimate','compass-aspect-raster','profile-curvature','gaussian-curvature','vector-ruggedness-measure'],
 ['Extract detail','gaussian-height-filtering','bilateral-height-smoothing','morphological-opening','black-top-hat-transform'],
 ['Follow a river','d-infinity-flow-splitting','pour-point-snapping','shreve-stream-magnitude','height-above-nearest-drainage','stream-power-index'],
 ['Place a lake','depression-depth-raster','seeded-lake-filling','connected-coastal-inundation'],
 ['Watchtower','topographic-position-index','terrain-ruggedness-index','terrain-viewshed','directional-horizon','sky-view-factor'],
 ['Maze shapes','binary-tree-maze','sidewinder-maze','recursive-division-maze','braided-mazes'],
 ['Island world','island-falloff','mountain-belts','depression-filling','flow-accumulation','temperature-and-moisture-biomes','settlement-suitability','least-cost-paths'],
 ['Dungeon','mission-graphs-and-spatial-grammars','binary-space-partitioning','loops-and-shortcuts','locks-keys-and-progression','agent-clearance-and-navigation-meshes','generate-and-test'],
 ['Real landscape','heightmaps-and-dems','coordinate-systems-and-scale','slope-and-material-masks','hillshade-and-shaded-relief','contours-and-elevation-tints','label-placement']
]
for(const [title,...ids] of tours){
 const row=document.createElement('div'),b=document.createElement('strong')
 b.textContent=title;row.append(b)
 ids.forEach((id,i)=>{if(i)row.append(' → ');row.append(link(byId.get(id)))})
 el('paths').append(row)
}
el('next').onclick=()=>location.replace('#'+topics[(active.index+1)%topics.length].id)
el('prev').onclick=()=>location.replace('#'+topics[(active.index+topics.length-1)%topics.length].id)
window.onhashchange=show
show()
el('include').onchange()
memory.bind(drafts,()=>{
 rememberView()
 const records={}
 for(const [id,item] of experiments)records[id]={...item}
 const typed=el('seed').valueAsNumber
 return {topic:active.id,records,seed:Number.isInteger(typed)&&el('seed').validity.valid?typed:seed}
})
