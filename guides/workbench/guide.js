'use strict';
(()=>{
const g=window.guide,styles=g.items,pairs=g.pairs||[],families=new Map();
const $=id=>document.getElementById(id);
const canvas=$('frame'),stars=new Set(),drafts=new Map();
let current,before=null,comparing=false,split=.5,starred=false,results=styles;
let hasMotion=!!g.animated;
let time=0,last=0,dirty=true,main,ghost,playing=!!g.animated&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
const defaults=s=>s.fields.map(f=>f[3]);
for(const item of styles){
  if(!families.has(item.group))families.set(item.group,[]);
  families.get(item.group).push(item);
  item.values=defaults(item);
}
const redraw=()=>{dirty=true};
// An optional baseline lets sound and action studies feed identical input into both versions.
if(g.preview)g.baseline=()=>comparing?(before||{item:current,values:defaults(current)}):null;
function refreshControls(){
  const blocked=g.inactive?.(current,current.values)||{},guidance=g.guidance?.(current,current.values)||{};
  current.fields.forEach((f,i)=>{
    const input=$('slider'+i),wrap=input.parentElement;
    const hint=wrap.querySelector('.hint'),reason=blocked[i];
    input.disabled=!!reason;
    wrap.classList.toggle('inactive',!!reason);
    if(reason||hint||guidance[i]){
      const label=hint||el('small','','hint');
      label.id='reason'+i;label.textContent=reason||guidance[i]||f[6]||'';
      if(!hint)wrap.append(label);
      input.setAttribute('aria-describedby',label.id);
    }
  });
}
function fail(e){
  playing=false;play();$('error').hidden=false;$('error').textContent=e.message;console.error(e);
}
function setView(instance,root,tools,item,values){
  if(!instance)instance=g.mount(root,tools,item,values.slice(),redraw);
  instance.set(item,values.slice());redraw();return instance;
}
function apply(){
  $('error').hidden=true;
  if(g.preview)syncLesson();
  if(g.inactive)refreshControls();
  try{main=setView(main,$('after'),$('extra'),current,current.values)}
  catch(e){fail(e)}
  $('status').textContent='';
}
function resetClock(){
  time=0;last=performance.now();redraw();
  main?.reset();if(comparing)ghost?.reset();
}
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
function el(tag,txt='',cls=''){
  const n=document.createElement(tag);n.textContent=txt;n.className=cls;return n;
}

// Research notes link comparable topics while keeping each illustration's own references.
const notes=new Map(),panel=el('section','','reading-note');
const head=el('h3'),evidence=el('p'),task=el('p'),links=el('div','','study-links'),related=el('div','','related');
panel.append(head,evidence,task,links,related);
$('sources').after(panel);
const library=el('details','','notes studies');
library.append(el('summary',g.studies.length+' research notes and tests'),el('p',g.scope));
$('others').before(library);
const index=el('div','','study-index');library.append(index);
function shortcut(label,s){
  const button=el('button',label);
  button.onclick=()=>{
    starred=false;$('query').value='';menu();choose(s);
    $('title').tabIndex=-1;$('title').focus({preventScroll:true});window.scrollTo(0,0);
  };
  return button;
}
for(const [ids,title,refs,body,how] of g.studies){
  const entries=ids.split(' ').map(id=>styles.find(s=>s.id===id));
  for(const entry of entries)notes.set(entry.id,{title,refs,body,how,entries});
  index.append(shortcut(title,entries[0]));
}
function reference(key){
  const [label,url]=g.sources[key],a=el('a',label+' ↗');a.href=url;a.rel='noopener';a.target='_blank';return a;
}
function showNote(s){
  const info=notes.get(s.id);
  head.textContent=info.title;evidence.textContent=info.body;
  task.replaceChildren(el('b','Try it. '),info.how);
  const keys=info.refs.split(' ');
  links.replaceChildren(...keys.map(reference));
  const other=s.refs.split(/\s+/).filter(k=>!keys.includes(k));
  $('sources').replaceChildren(...other.map(reference));
  $('sources').previousElementSibling.hidden=!other.length;
  const neighbors=s.related?s.related.map(id=>styles.find(entry=>entry.id===id)).filter(Boolean):info.entries;
  related.replaceChildren(...neighbors.filter(entry=>entry!==s).map(entry=>shortcut(entry.title,entry)));
}
const simplify=str=>str.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/colour/g,'color').replace(/[-·]/g,' ');
function menu(){

  const query=simplify($('query').value.trim()).split(/\s+/);
  const phrase=query.join(' ');
  // Put the matching lesson above incidental mentions in descriptions or controls.
  const rank=s=>{
    const title=simplify(s.title);
    return title===phrase||simplify(s.id)===phrase?0:s.entry===phrase?1:title.startsWith(phrase)?2:
      title.includes(phrase)?3:simplify(s.group)===phrase?4:5;
  };
  const ranked=g.preview&&phrase;
  const groups=[];
  const expanded=[...document.querySelectorAll('details[open]')].map(e=>e.dataset.group);
  $('families').replaceChildren();results=[];
  if(g.problems&&!phrase&&!starred){
    const questions=el('details','','questions');
    questions.append(el('summary','Start with a question'));
    for(const {item,question} of g.problems){
      const button=el('button',question);
      button.onclick=()=>{
        questions.open=false;
        choose(item);
        $('title').tabIndex=-1;
        $('title').focus({preventScroll:true});
      };
      questions.append(button);
    }
    $('families').append(questions);
  }
  for(const [name,list] of families){
    const hits=list.filter(s=>(!starred||stars.has(s.id))&&query.every(q=>simplify([s.title,s.group,s.id,s.aliases,notes.get(s.id).title,s.why,s.watch,s.prompt,s.limit,...s.fields.flatMap(f=>[f[0],...(f[7]||[])])].join(' ')).includes(q)));
    if(!hits.length)continue;
    if(ranked)hits.sort((a,b)=>rank(a)-rank(b));
    groups.push({name,hits});
  }
  if(ranked)groups.sort((a,b)=>rank(a.hits[0])-rank(b.hits[0]));
  for(const {name,hits} of groups){
    const d=el('details'),head=el('summary',name);
    d.dataset.group=name;
    head.append(el('small',hits.length));d.append(head);
    d.open=!!query[0]||starred||hits.includes(current)||expanded.includes(name);
    for(const s of hits){
      results.push(s);
      const b=el('button',(stars.has(s.id)?'★ ':'')+s.title,'style');
      b.dataset.id=s.id;
      b.dataset.n=String(styles.indexOf(s)+1).padStart(2,'0');
      if(s===current)b.setAttribute('aria-current','page');
      b.onclick=()=>choose(s);
      d.append(b);
    }
    $('families').append(d);
  }
  $('count').textContent=results.length+' of '+styles.length;
  if(!results.length)$('families').append(el('p',starred?'Star a topic with ☆ or clear the search.':'No matches. Try a shorter search.'));
  $('saved').setAttribute('aria-pressed',starred);$('all').setAttribute('aria-pressed',!starred);
}

function format(field,value){return g.format?.(field,value)??field[7]?.[value]??(value+(field[5]||''))}
function controls(){
  const fields=$('fields');
  const open=fields.querySelector('details')?.open;
  fields.replaceChildren();
  let box=fields;
  current.fields.forEach((f,i)=>{
    const [label,min,max,base,step,unit,hint,options]=f;
    if(i===5&&g.extraFields){
      box=el('details');box.open=!!open;
      box.append(el('summary',typeof g.extraFields==='string'?g.extraFields:'More building controls'));fields.append(box);
    }
    const wrap=el('div','','control'),l=el('label',label),n=el('output'),input=el(options?'select':'input');
    input.id=l.htmlFor='slider'+i;
    if(options)options.forEach((name,index)=>input.add(new Option(name,index)));
    else{
      input.type='range';input.min=min;input.max=max;input.step=step;l.append(n);
    }
    input.value=current.values[i];input.setAttribute('aria-label',label);
    const show=()=>{n.value=format(f,+input.value);if(!options)input.setAttribute('aria-valuetext',n.value)};
    input.oninput=()=>{
      current.values[i]=+input.value;show();
      const others=g.adjust?.(current,i,current.values)||{};
      for(const [j,n] of Object.entries(others)){
        current.values[j]=n;
        const el=$('slider'+j),f=current.fields[j],output=el.parentElement.querySelector('output');
        el.value=n;
        if(output){output.value=format(f,n);el.setAttribute('aria-valuetext',output.value)}
      }
      apply();
    };
    show();wrap.append(l,input);if(hint)wrap.append(el('small',hint,'hint'));box.append(wrap);
  });
}
pairs.forEach(([a,b,label],i)=>{const o=el('option',label);o.value=i;$('pairs').append(o)});
$('pairs').onchange=()=>{
  if($('pairs').value==='')return;
  const pair=pairs[+$('pairs').value],[a,b]=pair;
  const base=styles.find(s=>s.id===a),target=styles.find(s=>s.id===b);
  before=g.pairValues?g.pairValues(pair,target.values):{item:base,values:base.values.slice()};
  comparing=true;divide(.5);
  starred=false;$('query').value='';menu();
  choose(target);
  if(g.focusTime){
    time=g.focusTime(target,target.values);last=performance.now();redraw();
  }
  if(g.pairValues&&(preview().id!==target.id||target.values.every((n,i)=>n===before.values[i]))){
    $('watch').textContent='Saved changes affect this comparison. Reset returns the current study to its starting settings.';
  }
};

const fullViews=el('button','Show both views');
fullViews.hidden=true;
$('bar').prepend(fullViews);
fullViews.onclick=()=>{
  const show=$('frame').classList.toggle('stacked');
  fullViews.textContent=show?'Use divider':'Show both views';
  $('grip').hidden=show;
  updateToolbar();
  redraw();
};
function updateToolbar(){
  const moving=item=>g.motion?g.motion(item):!!g.animated;
  hasMotion=moving(current)||(comparing&&!!before&&moving(before.item));
  for(const id of ['play','advance','speed'])$(id).hidden=!hasMotion;
  $('download').hidden=canvas.classList.contains('stacked')||!$('after').querySelector('canvas')||hasMotion;
  if(g.preview){
    $('home').hidden=!hasMotion&&!g.html;
    if(g.html)$('home').textContent='Reset example';
  }
}
function comparison(navigation=false){
  fullViews.hidden=!comparing;
  if(!comparing&&$('frame').classList.contains('stacked'))fullViews.click();
  const saved=before||{item:current,values:defaults(current)};
  captions();
  $('wipe').hidden=$('before').hidden=!comparing;$('compare').textContent=comparing?'Hide split':'Compare';
  $('compare').setAttribute('aria-pressed',comparing);
  $('restore').hidden=!before;
  if(!comparing)ghost?.deactivate?.();
  if(comparing)try{ghost=setView(ghost,$('before'),el('div'),saved.item,saved.values);if(!g.animated&&!g.extraFields)ghost.reset()}catch(e){fail(e)}
  if(g.animated&&comparing&&(!g.timeline||navigation))resetClock();
  main?.comparison?.(comparing,ghost);
  updateToolbar();redraw();
}
function mark(){
  $('star').textContent=stars.has(current.id)?'★':'☆';$('star').setAttribute('aria-pressed',stars.has(current.id));
}

function preview(item=current,values=item.values){return g.preview?.(item,values)||item}
const delta=el('div','','study-delta');
delta.hidden=true;
if(g.preview){
  delta.setAttribute('role','status');
  delta.setAttribute('aria-atomic','true');
  $('bar').after(delta);
}
function showChanges(){
  const item=before?.item||current;
  delta.hidden=!comparing||item.chapter!==current.chapter;
  if(delta.hidden)return;
  const from=before?.values||defaults(current),to=current.values;
  const offA=g.inactive?.(item,from)||{},offB=g.inactive?.(current,to)||{};
  const changes=[];
  current.fields.forEach((f,i)=>{
    const a=offA[i]?'inactive':format(item.fields[i],from[i]);
    const b=offB[i]?'inactive':format(f,to[i]);
    if(a!==b)changes.push([f[0],a,b]);
  });
  const key=JSON.stringify(changes);
  if(delta.dataset.key===key)return;
  delta.dataset.key=key;
  if(!changes.length){
    delta.textContent='Both views use the same settings. Adjust one control to see its effect.';
    return;
  }
  delta.replaceChildren();
  for(const [name,a,b] of changes){
    const row=el('span');
    row.append(el('strong',name),document.createTextNode(' '+a+' → '+b));
    delta.append(row);
  }
}
function captions(){
  const live=preview(),base=before?preview(before.item,before.values):preview(current,defaults(current));
  const index=comparing?pairs.findIndex(([a,b])=>base.id===a&&live.id===b):-1;
  $('pairs').value=index<0?'':index;
  $('watch').textContent=index<0?live.watch:pairs[index][3];
  $('baseline').textContent='Before · '+(before?base.title:'Topic defaults');
  $('left').textContent='Before · '+base.title;$('right').textContent='After · '+live.title;
  if(g.preview){
    $('before').dataset.caption=$('left').textContent;
    $('after').dataset.caption=$('right').textContent;
    showChanges();
  }
}
let lastPreview;
function syncLesson(){
  const live=preview();
  if(live===lastPreview){if(comparing)captions();return}
  lastPreview=live;
  $('title').textContent=live.title;document.title=live.title+' · '+g.title;
  $('group').textContent=current.group+'  /  '+String(styles.indexOf(current)+1).padStart(3,'0')+' of '+styles.length+
    (live===current?'':'  ·  Preview in '+current.title);
  $('why').textContent=live.why;
  $('limit').textContent=live.limit;
  showNote(live);captions();
  // Never replace a draft. The restore button always returns to the visible experiment.
  $('request').value=drafts.get(live.id)??live.prompt;
}
function textPrompt(){return preview().prompt}
function browse(show){
  $('library').classList.toggle('open',show);
  $('browse').setAttribute('aria-expanded',show);
  $('browse').textContent=show?'Close menu ×':'Browse topics ▾';
  if(show){
    $('query').focus({preventScroll:true});
    $('families').querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
  }
}
function choose(s,link=true){
  if(link&&location.hash!=='#'+s.id){
    try{history.pushState(null,'','#'+s.id)}catch{location.hash=s.id}
  }
  current=s;document.title=s.title+' · '+g.title;
  $('title').textContent=s.title;
  $('group').textContent=s.group+'  /  '+String(styles.indexOf(s)+1).padStart(3,'0')+' of '+styles.length;
  if(g.preview)lastPreview=null;
  else {
    for(const key of ['why','limit','watch'])$(key).textContent=s[key];
    showNote(s);
  }
  $('request').value=drafts.get(s.id)??textPrompt();$('status').textContent='';
  browse(false);mark();controls();apply();comparison(true);if(g.animated&&!comparing)resetClock();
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
$('reset').onclick=()=>{current.values=defaults(current);controls();apply();if(g.animated)resetClock()};
$('restore').onclick=()=>{before=null;comparison()};
$('compare').onclick=()=>{comparing=!comparing;comparison()};
$('pin').onclick=()=>{before={item:current,values:current.values.slice()};comparing=true;divide(.5);comparison()};
$('home').onclick=resetClock;
$('full').onclick=()=>{$('full').textContent=document.body.classList.toggle('large')?'Exit large view':'Enlarge';window.scrollTo(0,0)};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){browse(false);if(document.body.classList.contains('large'))$('full').click()}});
function divide(p){
  split=clamp(p,0,1);$('before').style.clipPath='inset(0 '+(100-split*100)+'% 0 0)';$('grip').style.left=split*100+'%';$('grip').setAttribute('aria-valuenow',Math.round(split*100));dirty=true;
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

function play(){$('play').textContent=playing?'Ⅱ Pause':'▶ Play'}
$('play').onclick=()=>{playing=!playing;last=performance.now();redraw();play()};
const timeline=g.timeline?el('input'):null,readout=el('output');
if(timeline){
  const rail=el('label','Scrub','time-strip');
  timeline.type='range';timeline.id='scrub';timeline.min=0;timeline.step=1;
  timeline.setAttribute('aria-label','Simulation time');
  rail.append(timeline,readout);$('bar').before(rail);
  timeline.oninput=()=>{
    const band=clockBand();
    playing=false;time=(+timeline.value)*band.step;play();redraw();
  };
}
function clockBand(){
  const live=g.timeline?.(current,current.values);
  if(!live)return;
  // A shorter route should finish and wait for its partner. Otherwise the
  // next round trip starts on one side while the other is still in progress.
  const base=comparing&&before?.item.group===current.group?g.timeline(before.item,before.values):live;
  return {...live,length:Math.max(live.length,base.length),base,live};
}
function syncClock(){
  const band=clockBand();
  if(!band){timeline.parentElement.hidden=true;return [time,time]}
  timeline.parentElement.hidden=false;
  time%=band.length;
  const lastTick=b=>Math.max(0,Math.ceil(b.length/b.step-1e-7)-1);
  const n=Math.min(lastTick(band),Math.floor(time/band.step+1e-7));
  timeline.max=lastTick(band);
  timeline.value=n;
  const a=Math.min(n,lastTick(band.base)),b=Math.min(n,lastTick(band.live));
  const held=a<n?' · Before held':b<n?' · After held':'';
  readout.value=band.label(n)+held;
  timeline.setAttribute('aria-valuetext',readout.value);
  return [a*band.step,b*band.step];
}
$('advance').onclick=()=>{
  const band=clockBand();
  playing=false;
  if(band){
    const next=(Math.floor((time%band.length)/band.step+1e-7)+1)*band.step;
    time=next>=band.length-1e-7?0:next;
  }else time+=1/60;
  play();redraw();
};
$('home').textContent=g.animated||g.noun==='patterns'||g.noun==='scenes'?'Restart':'Reset view';
$('pairs').hidden=!pairs.length;
$('intro').textContent=g.intro;
$('after').setAttribute('role','group');$('after').setAttribute('aria-label',g.description);
$('download').onclick=()=>{
  const out=el('canvas'),source=$('after').querySelector('canvas'),a=el('a');
  out.width=source.width;out.height=source.height;
  const ctx=out.getContext('2d');main.draw(time,!playing);ctx.drawImage(source,0,0);
  if(comparing){
    ctx.beginPath();ctx.rect(0,0,out.width*split,out.height);ctx.clip();
    ghost.draw(time,!playing);ctx.drawImage($('before').querySelector('canvas'),0,0,out.width,out.height);
  }
  a.href=out.toDataURL();a.download=preview().id+'.png';a.click();
};
$('request').oninput=()=>{drafts.set(preview().id,$('request').value);$('status').textContent=''};
$('revert').onclick=()=>{drafts.delete(preview().id);$('request').value=textPrompt();$('status').textContent=''};
window.guideSkill.bind(()=>{
  const live=preview();
  const keys=new Set((live.refs+' '+notes.get(live.id).refs).trim().split(/\s+/));
  const refs=[...keys].filter(Boolean).map(key=>g.sources[key]);
  const active=(item,values,rich=false)=>{
    const skip=g.inactive?.(item,values)||{};
    return item.fields.flatMap((f,i)=>skip[i]?[]:['- '+(rich?'**'+f[0]+'**':f[0])+' '+format(f,values[i])+(rich&&f[6]?' — '+f[6]:'')]);
  };
  const settings=active(current,current.values,true);
  const extra=main?.promptSettings?.();
  if(extra)settings.push('',extra.trim());
  if(comparing&&before){
    settings.push('','Before · '+preview(before.item,before.values).title,'');
    settings.push(...active(before.item,before.values));
  }
  // Keep the main controls and every edited value. In a paired study the
  // shared controls only need to appear once. Include activation changes too.
  const paired=comparing&&before;
  const same=paired&&current.chapter===before.item.chapter&&
    current.fields.every((f,i)=>f[0]===before.item.fields[i]?.[0])&&current.fields.length===before.item.fields.length;
  const summarize=(item,values,base)=>{
    const inactive=g.inactive?.(item,values)||{};
    const off=base?g.inactive?.(base.item,base.values)||{}:{};
    const lines=[];
    let omitted=0;
    item.fields.forEach((f,i)=>{
      const now=inactive[i]?'inactive':format(f,values[i]);
      const old=base&&(off[i]?'inactive':format(base.item.fields[i],base.values[i]));
      if(base&&old!==now)lines.push('- '+f[0]+' '+old+' → '+now);
      else if(!inactive[i]){
        if(lines.length<5||values[i]!==f[3]||(base&&base.values[i]!==base.item.fields[i][3]))
          lines.push('- '+f[0]+' '+now);
        else omitted++;
      }
    });
    if(omitted)lines.push('Other active controls use the demo defaults.');
    return lines.join('\n');
  };
  const brief=[];
  if(same)brief.push(preview(before.item,before.values).title+' → '+live.title+'. Single values stay fixed.');
  brief.push(summarize(current,current.values,same?before:null));
  if(extra)brief.push(extra.trim());
  if(paired&&!same)brief.push('Before · '+preview(before.item,before.values).title,summarize(before.item,before.values));
  return {topic:{...live,refs},settings:settings.join('\n'),brief:brief.join('\n\n')};
});

function loop(ms){
  if(hasMotion&&playing){time+=Math.min(.1,(ms-last)/1000)*+$('speed').value;dirty=true}
  last=ms;
  if(dirty&&main){
    dirty=false;
    try{
      const [oldT,newT]=timeline?syncClock():[time,time];
      main.draw(newT,!playing);
      if(comparing)ghost?.draw(oldT,!playing);
    }catch(e){fail(e)}
  }
  requestAnimationFrame(loop);
}
const stage=document.querySelector('.stage');
function size(){stage.classList.toggle('long',stage.offsetHeight>innerHeight*.76);redraw()}
window.addEventListener('resize',size);
new ResizeObserver(size).observe(stage);
window.addEventListener('hashchange',fromURL);
window.addEventListener('popstate',fromURL);
const memory=window.guideState,saved=memory.saved;
const restored=memory.restoreStyles(styles,drafts,stars);
before=restored.pin;
starred=restored.starred;
comparing=restored.here && saved.comparing===true;
playing=g.animated && memory.flag(saved.playing,playing);
$('speed').value=memory.speed(saved.speed);
divide(memory.number(saved.split,0,1,.5));
menu();fromURL();play();
g.watchMotion?.(group=>{
  pairs.forEach((pair,i)=>$('pairs').options[i+1].textContent=pair[2]);
  if(current.group===group||comparing&&before?.item.group===group){
    apply();comparison();
  }
});
if(comparing && saved.stacked===true)fullViews.click();
const more=$('fields').querySelector('details');
if(more)more.open=memory.flag(saved.more);
if(restored.here && g.animated)time=memory.number(saved.time,0,30,0);
main?.restoreView?.(saved.view,restored.here);
memory.bind(drafts,()=>({
  ...memory.styles(styles,stars,before),topic:current.id,starred,comparing,split,playing,
  stacked:canvas.classList.contains('stacked'),speed:$('speed').value,
  more:$('fields').querySelector('details')?.open,view:main?.saveView?.(),
  time:g.animated ? (g.timeline ? time%(clockBand()?.length||30) : (main?.saveTime?.(time) ?? (time<=30 ? time : 0))) : 0
}));
if(location.search==='?check'){
  window.testView=main;
  const check=el('script');check.src='../workbench/check.js';document.body.append(check);
}else requestAnimationFrame(loop);
})();
