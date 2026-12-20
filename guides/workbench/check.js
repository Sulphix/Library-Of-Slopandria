'use strict';
// Browser smoke test for the actual guide, including live DOM and WebGL examples.
(async()=>{
 const log=document.createElement('pre');log.id='check';document.body.prepend(log);
 const report=[],g=window.guide,view=window.testView,root=document.getElementById('after');
 const surface=document.createElement('canvas');surface.width=184;surface.height=105;
 const ctx=surface.getContext('2d',{willReadFrequently:true});
 const ids=new Set(),refs=new Set();
 let tests=0,pages=0,sliders=0;
 function hash(bytes){
   let x=0;
   for(let i=0;i<bytes.length;i++)x=Math.imul(x^bytes[i],16777619);
   return x
 }
 const studio=!!g.preview&&typeof g.add==='function';
 let conditioned=0,held=0;
 // Exercise inactive knobs in a reachable state. A disabled control cannot
 // pass just because its tooltip or accessibility text changed.
 function activeValues(s,v,i){
   if(!g.inactive?.(s,v)?.[i])return v;
   const queue=[[v,0]],seen=new Set([v.join(',')]);
   for(const [values,d] of queue){
     if(!g.inactive(s,values)[i]){conditioned++;return values}
     if(d===3)continue;
     s.fields.forEach((f,j)=>{
       if(j===i)return;
       const options=f[7]?f[7].map((_,k)=>k):[f[1],f[2]];
       for(const n of options){
         const tmp=values.slice();tmp[j]=n;
         const key=tmp.join(',');
         if(!seen.has(key)){seen.add(key);queue.push([tmp,d+1])}
       }
     });
   }
   throw Error('unreachable '+s.fields[i][0]);
 }
 function visibleDOM(){
   const page=root.querySelector('.fs-page');
   if(!page)return root.innerHTML;
   // Include rendered geometry, typography, color, focus and affordances.
   // HTML strings also contain unused CSS, a common source of false passes.
   return JSON.stringify([page,...page.querySelectorAll('*')].map(e=>{
     const cs=getComputedStyle(e),r=e.getBoundingClientRect();
     const attrs=['backgroundColor','borderRadius','borderTopWidth','borderTopColor','color','fontFamily','fontSize',
       'lineHeight','outlineWidth','opacity','transform','objectFit','objectPosition','fontWeight','display','boxShadow'];
     return [e.tagName,r.width,r.height,e.offsetLeft,e.offsetTop,e.scrollWidth,e.innerText||'',e.checked,
       e.disabled,e.value,e.getAttribute('aria-selected'),...attrs.map(x=>cs[x])];
   }));
 }
 async function liveDOM(item,v){
   const el=q=>root.querySelector(q);
   let out=visibleDOM();
   if(item.group==='Components and states'){
     const trigger=el('button,input');
     if(trigger){trigger.focus({preventScroll:true});out+=visibleDOM();trigger.click();out+=visibleDOM()}
   }
   if(item.group==='Pointer and keyboard states'){
     const button=el('button');
     button.focus({preventScroll:true});
     out+=visibleDOM()+getComputedStyle(button).transitionDuration;
     // The press preset exposes the actual translated box during this probe.
   }
   if(item.group==='Form validation'){
     const field=el('input');field.value='AB';
     field.dispatchEvent(new Event('input',{bubbles:true}));out+=visibleDOM();
     field.dispatchEvent(new Event('blur'));out+=visibleDOM();
     el('button').click();out+=visibleDOM();
   }
   if(item.group==='Panel navigation'){
     const first=el('button');first.focus({preventScroll:true});
     first.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
     out+=visibleDOM();
   }
   if(item.group==='Async content'){
     const action=el('button');action.click();out+=visibleDOM();
     const busy=()=>el('.results').getAttribute('aria-busy')==='true';
     if(!busy())throw Error('missing pending state');
     const start=performance.now();
     while(busy()&&performance.now()-start<v[1]+1500)await new Promise(r=>setTimeout(r,25));
     if(busy())throw Error('pending state never finished');
     if(performance.now()-start<v[1]-50)throw Error('wait skipped');
     out+=visibleDOM()+(performance.now()-start>1500?'slow':'quick');
   }
   return out;
 }
 const trials={
   'Core loops':[0,0,0,1,0,0,1,0],'Emergent rules':[0,0,0],'Risk and reward':[0,0,1,0],
   'Player motivation':[1,1,2,0],'Race feedback':[0,0,1,0],'Planning decisions':[1,0,0],
   'Shared decisions':[0,3,1,2],'Expedition risk':[0,1,0],'Chain reactions':[0,2,2],
   'Practice and mastery':[0,1,0]
 };
 async function snap(item,v){
   view.set(item,v.slice());view.reset();let result='';
   // Also sample the middle of short transitions, which can fall entirely between general motion probes.
   const phases=g.film?[.58,1.24,2.1,2.8,3,3.54,4.2]:g.noun==='drills'?[.75,.84,.9,.95,1.12,1.36,1.8,2.35,3.8]:g.animated?[.58,1.24,2.1,4.2]:g.games?[0,1]:[0];
   for(const time of phases){
    if(g.games&&time)view.receive({group:item.group,actions:trials[item.group]||[]});
    view.draw(time,false);
    const c=root.querySelector('canvas');
    if(c){
      if(studio)ctx.drawImage(c,0,98,c.width,704,0,0,184,105);
      else ctx.drawImage(c,0,0,184,105);
      const data=ctx.getImageData(0,0,184,105).data;
      if(data.every((val,i)=>val===data[i%4]))throw Error('blank frame');
      result+=hash(data);
      if(g.score){
        const score=g.score(item,v);
        result+=JSON.stringify([score.notes,score.step,score.length,score.type]);
      }
    }
    if(item.id==='accordion'){
      const trigger=root.querySelector('button[aria-expanded="false"]');
      if(!trigger)throw Error('Missing second disclosure');
      trigger.click();
    }
    if(!c)result+=studio?await liveDOM(item,v):root.innerHTML;
    else if(!studio)result+=root.innerHTML;
    tests++;
   }
   if(!root.clientHeight)throw Error('empty view');
   return result
 }
 function update(name){
   log.textContent=[name+' · '+pages+'/'+g.items.length+' topics · '+sliders+' controls ('+conditioned+' conditional'+(held?', '+held+' held by system':'')+') · '+tests+' frames · '+refs.size+' sources · '+report.length+' flags',...report].join('\n')
 }
 for(const s of g.items){
   update(s.id);
   try{
    if(ids.has(s.id)||!s.id||!s.title||!s.why||!s.watch||!s.limit||!s.prompt)throw Error('entry');
    ids.add(s.id);
    const studies=g.studies.filter(([topics])=>topics.split(' ').includes(s.id));
    if(studies.length!==1)throw Error('Missing or duplicate research note');
    for(const k of (s.refs+' '+studies[0][2]).split(/\s+/)){
       const [name,url]=g.sources[k];if(!name||!/^https?:/.test(url))throw Error('source '+k);refs.add(url);
    }
    const v=s.fields.map(f=>f[3]);
    await snap(s,v);
    for(const [i,[name,min,max,d,step]] of s.fields.entries()){
      if(!(min<=d&&d<=max&&min<max&&step>0))throw Error('limits '+name);
      if(g.extraFields&&i>=5)continue;
      if(s.group==='Pointer and keyboard states'&&i>=2&&matchMedia('(prefers-reduced-motion: reduce)').matches){
        // The system can lock these fields in every preset. Check the actual
        // motion-free pressed style even with maximum travel and duration.
        const press=[3,v[1],s.fields[2][2],s.fields[3][2],0];
        await snap(s,press);
        const style=getComputedStyle(root.querySelector('.act'));
        if(!g.inactive(s,press)[i]||style.transitionDuration.split(',').some(t=>parseFloat(t)!==0)||
            style.transform!=='none'&&new DOMMatrix(style.transform).m42!==0)
          throw Error('reduced motion ignored for '+name);
        sliders++;held++;continue;
      }
      const base=activeValues(s,v,i).slice();
      // A headline floor has no visual effect while the fluid size is above it.
      // Sparse auto-fit rows can also coincide with a fixed pair. Put those
      // controls on opposite sides of real layout thresholds before sampling.
      if(s.group==='Responsive composition'&&i===2)base[3]=3;
      if(s.group==='Responsive composition'&&i===1)base[0]=500;
      if(s.group==='Grid and flow'&&[1,3].includes(i)){base[4]=6;base[0]=780}
      if(s.group==='Pointer and keyboard states'&&i===2)base[0]=3;
      if(s.group==='Async content'&&i!==1)base[1]=200;
      const run=n=>{
        const values=base.slice();
        values[i]=n;
        // Match the guide's input handler, including its initial offbeat delay
        // when switching from straight eighths to swing.
        Object.assign(values,g.adjust?.(s,i,values));
        return snap(s,values);
      };
      if(await run(min)===await run(max))report.push(s.id+' · '+name+' · same sample');
      sliders++;
    }
   }catch(e){report.push(s.id+' · '+e.message)}
   pages++;
   await new Promise(resolve=>setTimeout(resolve,1));
 }
 for(const [a,b] of g.pairs)if(!ids.has(a)||!ids.has(b))report.push('pair '+a+'/'+b);
 update('Finished');
})()
