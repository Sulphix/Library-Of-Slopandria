const $ = id => document.getElementById(id)
const number = i => String(i+1).padStart(2,'0')
const drafts = new Map()
const pages=assemble()
const rendered=pages.map(page=>!!comparisonFor(page)?.files)
const spatial=pages.map(has3D)
function allowed(i){
 return (!$('spatial').checked||spatial[i])&&(!$('renders').checked||rendered[i])&&(!$('moving').checked||!!labFor(pages[i])?.duration)
}
const fields=pages.map(prepareSearch)
const byId=new Map(pages.map((page,i)=>[page.id,i]))
const memory=window.guideState,originalViews=new Map()
const resuming=memory.resume(pages,drafts)
if(resuming)for(const id of ['spatial','renders','moving'])$(id).checked=memory.flag(memory.saved[id])
for(const page of pages){
 const view=memory.record(page.id).original
 if(view)originalViews.set(page.id,{mode:memory.mode(view.mode),split:memory.number(view.split,0,100,50)})
}
function rememberOriginal(){
 if(comparison)originalViews.set(pages[index].id,{mode,split:+$('split').value})
}
let index,mode,audio,comparison
function pageLink(page,caption=page.term){
 const a=document.createElement('a')
 a.textContent=caption
 a.href='#'+page.id
 if(page===pages[index]) a.setAttribute('aria-current','page')
 a.onclick=()=>{
   if($('query').value){$('query').value='';filter()}
   if(page===pages[index]) showLesson(index)
 }
 return a
}
const groups=chapters.map(({example,entries,area},i)=>{
 const group=document.createElement('details')
 const head=document.createElement('summary')
 head.innerHTML='<span>'+number(i)+'</span>'+area
 group.append(head,pageLink(example,'Visual example · '+example.term),...entries.map(p=>pageLink(p)))
 group.ontoggle=()=>{
   if(group.open) for(const other of groups) if(other!==group) other.open=false
 }
 $('topics').append(group)
 return group
})
function filter(){
 const q=normalize($('query').value)
 const only=$('spatial').checked||$('renders').checked||$('moving').checked
 $('topics').hidden=!!q
 $('matches').hidden=!q
 $('empty').hidden=true
 $('matches').replaceChildren()
 groups.forEach((group,i)=>{
   const chapter=chapters[i]
   const entries=[chapter.example,...chapter.entries]
   group.querySelectorAll('a').forEach((a,j)=>a.hidden=only&&!allowed(byId.get(entries[j].id)))
   group.hidden=only&&!group.querySelector('a:not([hidden])')
 })
 if(!q){
   const total=pages.filter((p,i)=>allowed(i)).length
   $('count').textContent=only?total+' pages':(total-chapters.length)+' entries'
   return
 }
 const found=fields.map((field,i)=>[i,score(field,q)]).filter(([i,s])=>isFinite(s)&&allowed(i)).sort((a,b)=>a[1]-b[1])
 for(const [i] of found){
   const page=pages[i],a=pageLink(page),label=document.createElement('small')
   label.textContent=chapters[page.section-1].area+(page.position?'':' · Example')
   a.append(label)
   $('matches').append(a)
 }
 $('empty').hidden=!!found.length
 $('count').textContent=found.length+(found.length===1?' result':' results')
 $('library').scrollTop=0
}
filter()
$('allChapters').onclick=()=>{
 $('query').value=''
 $('spatial').checked=$('renders').checked=$('moving').checked=false
 filter()
 for(const group of groups) group.open=false
 $('library').scrollTop=0
}
$('query').oninput=filter
$('moving').onchange=filter
for(const id of ['spatial','renders'])$(id).onchange=()=>{
 if($(id).checked)$(id==='renders'?'spatial':'renders').checked=false
 filter()
}
function menu(open){
 $('library').classList.toggle('open',open)
 $('browse').setAttribute('aria-expanded',open)
 if(open) $('query').focus()
}
$('browse').onclick=()=>menu(!$('library').classList.contains('open'))
$('query').onkeydown=e=>{
 if(e.key==='Enter') $('matches').querySelector('a')?.click()
 if(e.key==='Escape'){
   $('query').value=''
   filter()
   if($('library').classList.contains('open')){menu(false);$('browse').focus()}
 }
}
function resizePrompt(){
 const box=$('request')
 box.style.height='auto'
 box.style.height=box.scrollHeight+3+'px'
}
$('request').oninput=()=>{
 drafts.set(pages[index].id,$('request').value)
 $('status').textContent=''
 resizePrompt()
}
window.addEventListener('resize',resizePrompt)
$('reset').onclick=()=>{
 drafts.delete(pages[index].id)
 $('request').value=pages[index].prompt
 $('status').textContent='Instructions restored'
 resizePrompt()
}
window.guideSkill.bind(()=>({
  topic:{...pages[index],verify:pages[index].verify||window.lessonNotes[pages[index].id]?.verify,cue:labFor(pages[index])?.cue||pages[index].cue,refs:[pages[index].source]},
  settings:$('settingsText').textContent
}))
function slide(){
 const n=$('split').value
 $('divider').style.left=n+'%'
 $('result').style.clipPath='inset(0 0 0 '+n+'%)'
 $('split').setAttribute('aria-valuetext',n+'% before')
}
$('split').oninput=slide
function setMode(m){
 mode=m
 const lesson=comparison
 for(const id of ['before','after','compare']) $(id).setAttribute('aria-pressed',id===m)
 $('divider').hidden=$('split').hidden=m!=='compare'
 $('setting').hidden=!!lesson.files
 $('setting').textContent=lesson.labels[Number(m==='after')]
 $('legend').hidden=!lesson.files
 Array.from($('legend').children).forEach((span,i)=>{
   span.textContent=lesson.labels[i]
   span.classList.toggle('selected',m===(i?'after':'before'))
 })
 $('result').style.clipPath=m==='before'?'inset(0 0 0 100%)':'none'
 $('baseline').setAttribute('aria-hidden',m==='after')
 $('result').setAttribute('aria-hidden',m==='before')
 if(m==='compare') slide()
}
for(const id of ['before','after','compare']) $(id).onclick=()=>setMode(id)
const viewer=$('viewer')
$('expand').onclick=()=>{
 if(viewer.open){viewer.close();return}
 viewer.append($('visual'))
 $('expand').textContent='Close ×'
 viewer.showModal()
 $('expand').focus({preventScroll:true})
}
viewer.onclose=()=>{
 viewer.before($('visual'))
 $('expand').textContent='Enlarge ↗'
 $('expand').focus({preventScroll:true})
}
viewer.onclick=e=>{if(e.target===viewer)viewer.close()}

function showPair(drawing){
 const pair=$('pair')
 pair.replaceChildren()
 drawing.halves.forEach(({icon,caption},i)=>{
   if(i){
     const symbol=document.createElement('span')
     symbol.textContent=drawing.contrast?'vs':'→'
     symbol.setAttribute('aria-label',drawing.contrast?'compared with':'leads to')
     pair.append(symbol)
   }
   const panel=document.createElement('figure')
   const img=new Image()
   img.alt=''
   img.src=pictureURI(icon)
   const text=document.createElement('figcaption')
   text.textContent=caption
   panel.append(img,text)
   pair.append(panel)
 })
}
function showLesson(i,initial=false){
 if(viewer.open)viewer.close()
 rememberOriginal()
 index=i
 const page=pages[i], section=page.section-1,chapter=chapters[section]
 const isTerm=!!page.position
 comparison=comparisonFor(page)
 menu(false)
 document.title=page.term+' · Game development'
 $('area').textContent=number(section)+'  /  '+chapter.area+(chapter.extension?' · Library extension':'')
 $('question').textContent=isTerm?page.term:page.question
 $('counter').textContent=isTerm?page.position+' / '+chapter.entries.length:'Example'
 $('term').textContent=isTerm?'Why it works':page.term+' · Why it works'
 $('noteHeading').textContent='Where it breaks down'
 $('why').textContent=page.why
 $('limit').textContent=page.limit
 $('vague').textContent=isTerm?'Adapt the instructions to your project.':'Starting point — “'+page.vague+'”'
 $('request').value=drafts.get(page.id)??page.prompt
 $('status').textContent=''
 window.showLessonNote(page.id);
 $('source').href=page.source[1]
 $('source').textContent=page.source[0]+' ↗'
 $('visual').hidden=!comparison
 $('pair').hidden=!!comparison
 if(comparison){
   $('cue').textContent=comparison.cue
   $('listen').hidden=page.id!=='sound'
   $('compare').hidden=!comparison.files
   $('expand').hidden=!comparison.files
   ;['baseline','result'].forEach((id,j)=>{
     $(id).src=comparison.files?'images/'+comparison.files[j]+'.jpg':diagram(page.id,!!j)
     $(id).alt=page.term+' — '+comparison.labels[j]
   })
   const original=originalViews.get(page.id)
   $('split').value=original?.split??50
   setMode(original?.mode??(comparison.files?'compare':'after'))
 }else showPair(page.drawing)
 player.load(page,comparison)
 $('relatedTitle').textContent=isTerm?'In this chapter':'Explore all '+chapter.entries.length+' entries in this chapter'
 const related=$('relatedLinks')
 related.replaceChildren()
 if(isTerm) related.append(pageLink(chapter.example,'Visual example · '+chapter.example.term))
 for(const entry of chapter.entries) related.append(pageLink(entry))
 const activeGroup=groups[section]
 groups.forEach((g,j)=>{g.open=j===section})
 $('topics').querySelector('[aria-current]')?.removeAttribute('aria-current')
 const current=activeGroup.querySelectorAll('a')[page.position]
 current.setAttribute('aria-current','page')
 if(!initial&&($('query').value||!allowed(i))){
   $('query').value=''
   if(!allowed(i)) $('spatial').checked=$('renders').checked=$('moving').checked=false
   filter()
 }
 const rail=$('library')
 if(rail.offsetHeight){
   const top=current.getBoundingClientRect().top-rail.getBoundingClientRect().top
   if(initial||top<236||top>rail.clientHeight-85) rail.scrollTop+=top-260
 }
 resizePrompt()
 if(!initial){
   $('question').focus({preventScroll:true})
   window.scrollTo(0,0)
 }
}
function readHash(initial=false){
 showLesson(byId.get(location.hash.slice(1))??0,initial)
}
function step(direction){
 let i=index
 do i=(i+direction+pages.length)%pages.length
 while(!allowed(i)&&pages.some((p,j)=>allowed(j)))
 location.replace('#'+pages[i].id)
}
$('prev').onclick=()=>step(-1)
$('next').onclick=()=>step(1)
window.onhashchange=()=>readHash()
readHash(true)
memory.bind(drafts,()=>{
 rememberOriginal()
 const records={},sessions=player.snapshot()
 for(const page of pages){
   const id=page.id,session=sessions.get(id)??memory.record(id).session
   if(session||originalViews.has(id))records[id]={session,original:originalViews.get(id)}
 }
 return {records,topic:pages[index].id,spatial:$('spatial').checked,renders:$('renders').checked,moving:$('moving').checked}
})

$('listen').onclick=async()=>{
 const muffled=mode==='after'
 audio??=new AudioContext()
 await audio.resume()
 const filter=audio.createBiquadFilter()
 filter.type='lowpass'
 filter.frequency.value=muffled?500:16000
 filter.Q.value=-3
 filter.connect(audio.destination)
 const now=audio.currentTime
 ;[220,330,440,277.18].forEach((freq,i)=>{
   const t=now+i*.235
   const osc=audio.createOscillator()
   osc.type='sawtooth'
   osc.frequency.value=freq
   const gain=audio.createGain()
   gain.gain.setValueAtTime(0,t)
   gain.gain.linearRampToValueAtTime(.09,t+.012)
   gain.gain.exponentialRampToValueAtTime(.0001,t+.22)
   osc.connect(gain).connect(filter)
   osc.start(t)
   osc.stop(t+.23)
   if(i===3) osc.onended=()=>{filter.disconnect();$('listen').disabled=false;$('listen').textContent='▷ Play sound'}
 })
 $('listen').disabled=true
 $('listen').textContent='Playing…'
}
