'use strict';
const $=id=>document.getElementById(id);
const canvas=document.querySelector('canvas'),stars=new Set(),drafts=new Map();
const initial=styles.find(s=>s.id==='original'),original={...initial,values:initial.values.slice()};
let current,before=original,comparing=false,split=.5,starred=false,results=styles;
let view=defaultView.slice(),time=0,last=0,dirty=true,render,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
function el(tag,txt='',cls=''){
  const n=document.createElement(tag);n.textContent=txt;n.className=cls;return n;
}
// Draw only visible thumbnails. The small renderer is independent of the live camera.
const previews=new Map(),queue=new Map();
let miniature,previewCanvas,scheduled=false,failed=false;
function nextPreview(){
  scheduled=false;
  const item=queue.entries().next().value;
  if(!item||failed)return;
  const [img,s]=item;queue.delete(img);
  if(img.isConnected){
    try{
      if(!miniature){
        previewCanvas=el('canvas');previewCanvas.width=372;previewCanvas.height=240;
        miniature=makeStudio(previewCanvas,true);
      }
      if(!previews.has(s.id)){
        miniature({...s,values:s.fields.map(f=>f[1])},0,[0,0,1,0]);
        const thumb=el('canvas');thumb.width=116;thumb.height=75;
        const ctx=thumb.getContext('2d');ctx.imageSmoothingQuality='high';
        ctx.drawImage(previewCanvas,0,0,116,75);
        previews.set(s.id,thumb.toDataURL());
      }
      img.src=previews.get(s.id);
    }catch{failed=true}
  }
  if(queue.size)schedule();
}
function schedule(){
  if(!scheduled){
    scheduled=true;
    if(window.requestIdleCallback)requestIdleCallback(nextPreview,{timeout:350});
    else setTimeout(nextPreview,64);
  }
}
const visible=new IntersectionObserver(items=>{
  for(const {target,isIntersecting} of items){
    if(isIntersecting&&!target.src)queue.set(target,styles.find(s=>s.id===target.parentElement.dataset.id));
    else queue.delete(target);
  }
  if(queue.size)schedule();
},{root:$('families')});
const simplify=str=>str.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/colour/g,'color').replace(/[-·]/g,' ');
function menu(){
  visible.disconnect();queue.clear();
  const query=simplify($('query').value.trim()).split(/\s+/);
  const expanded=[...document.querySelectorAll('details[open]')].map(e=>e.dataset.group);
  $('families').replaceChildren();results=[];
  for(const [name,list] of families){
    const hits=list.filter(s=>(!starred||stars.has(s.id))&&query.every(q=>simplify([s.title,s.group,s.id,s.aliases,s.why,s.watch,s.prompt,...s.fields.flat()].join(' ')).includes(q)));
    if(!hits.length)continue;
    const d=el('details'),head=el('summary',name);
    d.dataset.group=name;
    head.append(el('small',hits.length));d.append(head);
    d.open=!!query[0]||starred||hits.includes(current)||expanded.includes(name);
    for(const s of hits){
      results.push(s);
      const b=el('button',(stars.has(s.id)?'★ ':'')+s.title,'style');
      b.dataset.id=s.id;
      const img=el('img');img.alt='';b.prepend(img);
      if(previews.has(s.id))img.src=previews.get(s.id);else visible.observe(img);
      if(s===current)b.setAttribute('aria-current','page');
      b.onclick=()=>choose(s);
      d.append(b);
    }
    $('families').append(d);
  }
  $('count').textContent=results.length+' of '+styles.length;
  if(!results.length)$('families').append(el('p',starred?'Star a look with ☆ or clear the search.':'No matches. Try a colour or material.'));
  $('saved').setAttribute('aria-pressed',starred);$('all').setAttribute('aria-pressed',!starred);
}
function range(box,i,label,value,hint,change,sun=false){
  const wrap=el('div','','control'),l=el('label',label),n=el('output'),input=el('input');
  input.id=l.htmlFor='slider'+i;input.type='range';input.min=sun?-180:0;input.max=sun?180:100;
  input.value=value;input.setAttribute('aria-label',label);
  const show=()=>{n.value=input.value+(sun?'°':'%');input.setAttribute('aria-valuetext',n.value)};
  input.oninput=()=>{change(+input.value);show();dirty=true};
  show();l.append(n);wrap.append(l,input,el('small',hint,'hint'));box.append(wrap);
}
function controls(){
  $('fields').replaceChildren();
  current.fields.forEach(([label,n,hint],i)=>range($('fields'),i,label,current.values[i],hint,v=>current.values[i]=v));
  $('sun').replaceChildren();
  range($('sun'),3,'Sun direction',view[3],'Shared by both views. Unlit surfaces stay fixed.',v=>view[3]=v,true);
}
const pairs=[
 ['pixel-art','voxel','Pixels or voxels?','Orbit slowly. Pixels stay square against the screen. Cubes turn with the roof and reveal their sides.'],
 ['flat','cel','Flat colour or cel shading?','Turn the sun. The unlit tower keeps the same colours while cel shading groups the changing light into bands.'],
 ['clay','plastic','Clay or plastic?','Orbit to catch a sharp glint. Ask for the size of the reflection as well as the material name.'],
 ['paint-watercolor','paint-gouache','Watercolor or gouache?','Compare the roof edges. Ask for colour bleeding across the edge or opaque brush shapes that end cleanly.'],
 ['paint-oil','paint-impasto','Blended oils or impasto?','Look at the wall. Oil describes the medium. Impasto describes raised paint that catches light along its ridges.'],
 ['paint-impressionism','paint-pointillism','Strokes or dots?','Inspect the water. Ask for short directional marks to follow a wave or separate dots that blend at a distance.'],
 ['woodcut','engraving','Woodcut or engraving?','Look at the cliffs. Ask for pale cuts through solid dark areas or fine dark lines built up on pale paper.'],
 ['halftone','moire','Halftone or moiré?','Find the regular dot grid. A second grid meeting it at a small angle can create much larger interference bands.'],
 ['accent','complement','How can the roof stand out?','Compare two ways of directing attention. Mute everything except the red roof or give the sea a strong opposing colour.'],
 ['mist','dream','Mist or soft focus?','Check the close sail and the far ridge. Mist follows distance. Diffusion spreads bright detail even in front.'],
 ['golden-hour','blue-hour','Golden hour or blue hour?','Look at the lantern. Warm daylight blends its glow into the sky. Cool twilight makes it an accent.'],
 ['salt-print','platinum','Paper texture or tonal scale?','Check the roof edge and the transition between dark rocks and water.'],
 ['cyanotype','solarisation','Single blue or reversed tones?','Track the lightest part of the tower while adjusting the tonal response.'],
 ['lead-glass','cloisonne','Dark lead or bright wire?','Compare the boundaries between adjoining areas of color.'],
 ['tesserae','patchwork','Set pieces or sewn patches?','Compare the shape and spacing of the small joints.'],
 ['tapestry','cross-stitch','Rows or crossed threads?','Look closely at the sky and check which direction the yarn travels.'],
 ['noir','sepia','Noir or sepia?','A brown tint and dense black shadows are separate choices. Ask for the contrast and the tint independently.'],
 ...studyPairs
];
pairs.forEach(([a,b,label],i)=>{const o=el('option',label);o.value=i;$('pairs').append(o)});
$('pairs').onchange=()=>{
  if($('pairs').value==='')return;
  const [a,b]=pairs[+$('pairs').value];
  const base=styles.find(s=>s.id===a);
  before={...base,values:base.values.slice()};
  comparing=true;divide(.5);
  starred=false;$('query').value='';menu();
  choose(styles.find(s=>s.id===b));
};
function comparison(){
  const index=comparing?pairs.findIndex(([a,b])=>before.id===a&&current.id===b):-1;
  $('pairs').value=index<0?'':index;
  $('watch').textContent=index<0?current.watch:pairs[index][3];
  $('wipe').hidden=!comparing;$('compare').textContent=comparing?'Hide split':'Compare';
  $('compare').setAttribute('aria-pressed',comparing);
  $('baseline').textContent='Before · '+before.title;
  $('left').textContent='Before · '+before.title;$('right').textContent='After · '+current.title;
  $('restore').hidden=before===original;dirty=true;
}
function mark(){
  $('star').textContent=stars.has(current.id)?'★':'☆';$('star').setAttribute('aria-pressed',stars.has(current.id));
}
function textPrompt(){
  return artPrompt(current);
}
function browse(show){
  $('library').classList.toggle('open',show);
  $('browse').setAttribute('aria-expanded',show);
  $('browse').textContent=show?'Close menu ×':'Browse styles ▾';
  if(show){
    $('query').focus({preventScroll:true});
    $('families').querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
  }
}
function choose(s,link=true){
  if(link)memory.setTopic(s.id);
  current=s;document.title=s.title+' · Art styles & visual direction';
  $('unit-axes').hidden=true;
  $('title').textContent=s.title;
  $('group').textContent=s.group+'  /  '+String(styles.indexOf(s)+1).padStart(3,'0')+' of '+styles.length;
  for(const key of ['why','limit','watch'])$(key).textContent=s[key];
  window.showLessonNote(s.id);
  $('sources').replaceChildren();
  for(const [title,url] of s.refs){
    const a=el('a',title+' ↗');a.href=url;a.target='_blank';a.rel='noopener';$('sources').append(a);
  }
  $('request').value=drafts.get(s.id)??textPrompt();$('status').textContent='';
  browse(false);mark();comparison();controls();
  for(const b of document.querySelectorAll('.style')){
    if(b.dataset.id===s.id){
      b.setAttribute('aria-current','page');b.parentElement.open=true;
      const host=$('families'),y=b.getBoundingClientRect().top-host.getBoundingClientRect().top;
      if(y<0||y+b.offsetHeight>host.clientHeight)host.scrollTop+=y-host.clientHeight*.35;
    }else b.removeAttribute('aria-current');
  }
  if(scrollY)window.scrollTo(0,0);
}
function fromURL(){
  const s=styles.find(s=>s.id===location.hash.slice(1))||styles[0];
  if(s!==current)choose(s,false);
}
function step(n){
  const set=results.length?results:styles,i=set.indexOf(current);
  choose(set[i===-1?(n>0?0:set.length-1):(i+set.length+n)%set.length]);
}
$('query').oninput=menu;
$('query').onkeydown=e=>{if(e.key==='Enter'&&results.length)choose(results[0])};
$('star').onclick=()=>{if(stars.has(current.id))stars.delete(current.id);else stars.add(current.id);mark();menu()};
$('all').onclick=()=>{starred=false;$('query').value='';menu()};
$('saved').onclick=()=>{starred=true;$('query').value='';menu()};
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
$('browse').onclick=()=>browse(!$('library').classList.contains('open'));
$('reset').onclick=()=>{current.values=current.fields.map(f=>f[1]);controls();dirty=true};
$('restore').onclick=()=>{before=original;comparison()};
$('compare').onclick=()=>{comparing=!comparing;comparison()};
$('pin').onclick=()=>{before={...current,values:current.values.slice()};comparing=true;divide(.5);comparison()};
$('home').onclick=()=>{view=defaultView.slice();controls();dirty=true};
$('full').onclick=()=>{$('full').textContent=document.body.classList.toggle('large')?'Exit large view':'Enlarge';window.scrollTo(0,0)};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){browse(false);if(document.body.classList.contains('large'))$('full').click()}});
function divide(p){
  split=clamp(p,0,1);$('grip').style.left=split*100+'%';$('grip').setAttribute('aria-valuenow',Math.round(split*100));dirty=true;
}
function drag(n,fn){
  let x,y;
  n.onpointerdown=e=>{x=e.clientX;y=e.clientY;n.setPointerCapture(e.pointerId)};
  n.onpointermove=e=>{if(n.hasPointerCapture(e.pointerId)){fn(e.clientX-x,e.clientY-y,e);x=e.clientX;y=e.clientY}};
}
drag($('grip'),(x,y,e)=>divide((e.clientX-canvas.getBoundingClientRect().left)/canvas.clientWidth));
$('grip').onkeydown=e=>{
  const val={ArrowLeft:split-.03,ArrowRight:split+.03,Home:0,End:1}[e.key];
  if(val!==undefined){e.preventDefault();divide(val)}
};
function orbit(x,y,z=1){
  view[0]+=x;view[1]=clamp(view[1]+y,-.16,.83);view[2]=clamp(view[2]*z,.69,1.94);dirty=true;
}
drag(canvas,(x,y)=>orbit(-x*4/canvas.clientWidth,y*2/canvas.clientHeight));
canvas.onkeydown=e=>{
  const args={ArrowLeft:[-.09,0],ArrowRight:[.09,0],ArrowUp:[0,.06],ArrowDown:[0,-.06],'+':[0,0,1.12],'=':[0,0,1.12],'-':[0,0,1/1.12]}[e.key];
  if(args){e.preventDefault();orbit(...args)}
};
$('zoomIn').onclick=()=>orbit(0,0,1.12);$('zoomOut').onclick=()=>orbit(0,0,1/1.12);
function play(){ $('play').textContent=playing?'Ⅱ Pause':'▶ Play' }
$('play').onclick=()=>{playing=!playing;last=performance.now();play()};
$('download').onclick=()=>{paint();const a=el('a');a.href=canvas.toDataURL();a.download=current.id+(comparing?'-comparison':'')+'.png';a.click()};
$('request').oninput=()=>{drafts.set(current.id,$('request').value);$('status').textContent=''};
$('revert').onclick=()=>{drafts.delete(current.id);$('request').value=textPrompt();$('status').textContent=''};
window.guideSkill.bind(()=>({
  topic:{...current,verify:current.verify||window.lessonNotes[current.id]?.verify},
  settings:current.fields.map(([label,,hint],i)=>'- **'+label+'** '+current.values[i]+'%'+(hint?' — '+hint:'')).join('\n')+
    '\n- Sun direction '+view[3]+'°'+
    '\n- Camera offset '+(view[0]*180/Math.PI).toFixed(1)+'° horizontal, '+(view[1]*180/Math.PI).toFixed(1)+'° vertical, zoom '+view[2].toFixed(2)+'×'+
    (comparing&&before?'\n\nBefore · '+before.title+'\n\n'+before.fields.map(([label],i)=>'- '+label+' '+before.values[i]+'%').join('\n'):'')
}));
function paint(){
  try{
    const axes=render(current,time,view,comparing?before:null,split);
    const unit=$('unit-axes');
    unit.hidden=!axes;
    if(axes){
      const readout=(comparing?'After · ':'')+'Projected unit lengths · '+
        axes.map((n,i)=>['X circle','Y square','Z diamond'][i]+' '+n.toFixed(3)).join(' · ')+
        '. Reset view and Reset restore the named projection.';
      if(unit.textContent!==readout)unit.textContent=readout;
    }
    $('error').hidden=true;
  }
  catch(e){$('error').textContent=e.message;$('error').hidden=false;playing=false;play()}
  dirty=false;
}
function loop(ms){
  if(playing&&ms-last>66){
    time=(time+Math.min(.2,(ms-last)/1000))%12;last=ms;dirty=true;
  }
  if(dirty)paint();requestAnimationFrame(loop);
}
window.addEventListener('hashchange',fromURL);
const memory=window.guideState,saved=memory.saved;
const restored=memory.restoreStyles(styles,drafts,stars,true);
starred=restored.starred;
if(restored.pin)before={...restored.pin.item,values:restored.pin.values};
comparing=restored.here && saved.comparing===true;
playing=memory.flag(saved.playing,playing);
if(restored.here)time=memory.number(saved.time,0,12,0);
if(Array.isArray(saved.view)){
  view=[memory.number(saved.view[0],-1e8,1e8,0),memory.number(saved.view[1],-.16,.83,0),
    memory.number(saved.view[2],.69,1.94,1),memory.number(saved.view[3],-180,180,0)];
}
divide(memory.number(saved.split,0,1,.5));
menu();fromURL();play();
memory.bind(drafts,()=>({
  ...memory.styles(styles,stars,before===original?null:{item:before,values:before.values},true),
  topic:current.id,starred,comparing,split,view,playing,time
}));
try{render=makeStudio(canvas);requestAnimationFrame(loop)}
catch(e){$('error').textContent=e.message;$('error').hidden=false}
