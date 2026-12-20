// Waymark's experiments share the workbench, source notes and skill snapshots.
// Lesson data also loads in the offline search process without a document.
(() => {
'use strict';
const g=window.guide;
const pick=(label,names,d,hint)=>[label,0,names.split('|').length-1,d,1,'',hint,names.split('|')];
const range=(label,min,max,d,unit,hint,step=1)=>[label,min,max,d,step,unit,hint];
const debug=pick('Debug overlay','Off|On',1,'Show the state behind the preview. Switch this off without restarting the experiment.');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const button=(id,label,attributes='')=>`<button type="button" data-do="${id}" ${attributes}>${label}</button>`;
const chip=(label,kind='')=>`<span class="wx-chip ${kind}">${label}</span>`;
const stop=e=>{e.preventDefault();e.stopPropagation()};
const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
const pad=n=>String(n).padStart(2,'0');
const walks=['Cedar valley','Beacon ridge','River bend','Harbor steps','Juniper lake','Stone bridge','Fern meadow','Birch wood','Dune path','South pier','Cloud falls','Windmill lane'];
const wc=(slug,label)=>['WCAG 2.2 · '+label,'https://www.w3.org/WAI/WCAG22/Understanding/'+slug+'.html'];
const apg=(slug,label)=>['W3C APG · '+label,'https://www.w3.org/WAI/ARIA/apg/patterns/'+slug+'/'];
const gov=(slug,label)=>['GOV.UK · '+label,'https://design-system.service.gov.uk/'+slug+'/'];
const mdn=(path,label)=>['MDN · '+label,'https://developer.mozilla.org/en-US/docs/Web/'+path];
function group(name) {
  const members=[];
  return ({id,title,fields,refs,why,watch,limit,apply,check,note,experiment,related=[],keywords='',code},render)=>{
    const sourceKeys=refs.map(([label,url],i)=>{
      const key='wx-'+id+'-'+i;
      g.sources[key]=[label,url];
      return key;
    }).join(' ');
    const scene={
      render(v){
        return `<div class="wk wx"><p>${esc(watch)}</p><div class="wx-sample">Waymark · Practice data</div>
          <div class="wx-main"></div><div class="wx-response" role="status" aria-atomic="true"></div>
          <div class="wk-debug"${v.at(-1)?'':' hidden'}></div></div>`;
      },
      wire(body,state,draw,v,prefix){
        const box=body.querySelector('.wx-main');
        const status=body.querySelector('.wx-response');
        const inspector=body.querySelector('.wk-debug');
        const one=q=>box.querySelector(q);
        const all=q=>[...box.querySelectorAll(q)];
        const action=name=>one('[data-do="'+name+'"]');
        const show=(msg='',info='')=>{
          if(status.textContent!==msg)status.textContent=msg;
          inspector.textContent=info;
        };
        const before=!!box.closest('#before');
        return render({v:v.slice(0,-1),prefix,box,one,all,action,show,inspector,status,before});
      }
    };
    const item={id,title,group:name,fields:[...fields,debug],refs:sourceKeys,why,watch,limit,prompt:apply,
      verify:check,scene,aliases:keywords,code,related:[...related]};
    members.push(item);
    for(const entry of members)if(entry!==item){
      if(entry.related.length<4&&!entry.related.includes(id))entry.related.push(id);
      if(item.related.length<4&&!item.related.includes(entry.id))item.related.push(entry.id);
    }
    g.items.push(item);
    g.studies.push([id,note[0],sourceKeys,note[1],experiment||watch]);
  };
}
g.workshop={group,pick,range,button,chip,esc,stop,clamp,pad,walks,wc,apg,gov,mdn};
})();
