// The same computed intervals feed the canvas, event list and downloadable trace.
// A synthetic clock belongs to the modeled workload, never to the user's computer.
(() => {
  'use strict';
  const ticks=1200, step=1/150, origin=154, scale=522;
  const colors=['#8cddc7','#fbca72','#ee967a','#bdb8f1','#90c9f8','#dee6e4','#a8cc8e'];
  const n=(x,d=2)=>Number(x.toFixed(d));
  const shown=x=>typeof x==='number'?String(n(x)):String(x);
  const sum=a=>a.reduce((s,v)=>s+v,0);
  const rate=(part,total)=>n(100*part/total,1)+'%';
  const fmt=(value,unit)=>shown(value)+(unit?' '+unit:'');
  const seq=(length,fn)=>Array.from({length},(_,i)=>fn(i));
  // Name, start, end, optional color index, short label and height fraction.
  const part=(name,a,b,tone=0,label=name,height=1)=>({name,a,b,tone,label,height});
  const track=(name,spans=[])=>({name,spans:spans.filter(s=>s&&s.b>s.a+1e-10)});
  function series(name,items,start=0){
    let t=start;
    return track(name,items.map(([label,span,tone,short])=>part(label,t,t+=span,tone,short)));
  }
  const note=(x,label='')=>({x,label});
  function result(unit,end,tracks,stats,caption,extra={}){
    const events=tracks.flatMap((row,i)=>row.spans.map(s=>({...s,track:row.name,i})))
      .sort((a,b)=>a.a-b.a||a.i-b.i);
    const marks=extra.marks||[];
    const stops=[...new Set([0,ticks,...events.flatMap(s=>[s.a,s.b]),...marks.map(m=>m.x)]
      .slice(2).map(x=>Math.min(ticks,Math.max(0,Math.ceil(x*ticks/end-1e-7))))
      .concat([0,ticks]))].sort((a,b)=>a-b);
    return {unit,end,tracks,stats,caption,events,marks,stops,...extra};
  }
  const read=r=>r.stats.map(([name,value])=>name+' '+shown(value)).join('  ·  ');
  const point=(r,t)=>r.end*Math.min(ticks,Math.max(0,Math.round(t/step)))/ticks;
  const at=(r,pos)=>r.events.filter(e=>pos+1e-9>=e.a&&pos+1e-9<e.b);
  const timeScale={'ms':1000,'µs':1,'s':1000000};
  function exportRows(item,r,values) {
    const factor=timeScale[r.unit];
    const settings=Object.fromEntries(item.fields.map((f,i)=>[f[0],window.guide.format(f,values[i])]));
    const header={example:item.title,synthetic:true,settings,results:Object.fromEntries(r.stats),note:r.caption};
    if(!factor||r.chart)return {...header,unit:r.unit,extent:r.end,tracks:r.tracks,marks:r.marks};
    const traceEvents=[{ph:'M',name:'process_name',pid:1,tid:0,args:{name:'Synthetic · '+item.title}}];
    for(const [i,row] of r.tracks.entries()){
      traceEvents.push({ph:'M',name:'thread_name',pid:1,tid:i+1,args:{name:row.name}});
      for(const s of row.spans)traceEvents.push({
        ph:'X',name:s.name,cat:'synthetic',ts:n(s.a*factor,5),dur:n((s.b-s.a)*factor,5),
        pid:1,tid:i+1,args:{illustration:item.title}
      });
    }
    for(const [i,m] of r.marks.entries())traceEvents.push({
      ph:'i',name:m.label||'Marker '+(i+1),cat:'synthetic',ts:n(m.x*factor,5),s:'p',pid:1,tid:0
    });
    return {traceEvents,metadata:header};
  }
  function draw(k,item,v,t,state,paused){
    const {head,box,word,line,oval,ink,teal}=k;
    const r=state.schedule,atX=point(r,t);
    const axis=x=>origin+scale*x/r.end;
    head(item.title,'SYNTHETIC  /  '+r.unit);
    box(16,54,688,234,ink,10);
    for(let i=0;i<=4;i++){
      const x=axis(i*r.end/4);
      line([[x,90],[x,274]],'#34505c',1);
      word(fmt(i*r.end/4,i===4?r.unit:''),x,80,15,'#c8dcd9',550,i===4?'right':i===0?'left':'center',108);
    }
    const rowHeight=176/r.tracks.length;
    r.tracks.forEach(({name,spans},i)=>{
      const y=94+rowHeight*i,h=Math.min(56,rowHeight-5);
      const top=y+(rowHeight-h)/2;
      const center=y+rowHeight/2;
      word(name,32,center+5,16,'#f1f8f3',620,'left',112);
      box(origin,top,scale,h,'rgba(104,146,153,.13)',4);
      for(const s of spans){
        const x=axis(s.a),w=axis(s.b)-x,height=Math.max(1,h*s.height);
        const live=atX+1e-9>=s.a&&atX+1e-9<s.b;
        box(x,top+h-height,Math.max(.9,w-Math.min(1.6,w*.12)),height,colors[s.tone],Math.min(3,w/4));
        if(live&&w>7)box(x+.5,top+h-height+.5,w-2,height-1,null,2,'#fffbea',1.8);
        if(w>=Math.max(18,9+s.label.length*5.25)&&height>=15)
          word(s.label,x+w/2-.6,top+h-height/2+5,Math.min(16,height*.82),ink,700,'center',Math.max(7,w-7));
      }
    });
    for(const mark of r.marks){
      const x=axis(mark.x);
      line([[x,91],[x,272]],'#ffe0a2',1.3);
      if(mark.label&&r.marks.length<=3){
        const left=mark.x<r.end*.6;
        word(mark.label,x+(left?5:-5),283,13,'#ffe0a2',650,left?'left':'right',144);
      }
    }
    const cx=axis(atX);
    line([[cx,92],[cx,271]],'#143442',4);
    line([[cx,92],[cx,271]],'#fff8df',1.7);
    oval(cx,91,4,4,'#fff8df');
    r.stats.forEach(([label,value],i)=>{
      const x=19+i*230;
      box(x,300,222,87,i===0?'#d9ece2':'#edece1',7);
      word(label,x+15,326,16,i===0?teal:'#45585a',650,'left',193);
      word(shown(value),x+15,368,31,ink,700,'left',193);
    });
    box(0,402,720,58,ink);
    word(r.caption,24,438,18,'#fffef7',640,'left',668);
    if(!state.before){
      const e=at(r,atX);
      const value=fmt(atX,r.unit)+' · '+(e.length?e.map(s=>s.track+' → '+s.name).join('  ·  '):
        (atX>=r.end?'End of trace':r.gap||'No block here'));
      if(state.probe.textContent!==value)state.probe.textContent=value;
      if(paused){
        document.getElementById('scrub')?.setAttribute('aria-valuetext',value);
      }
    }
  }

  function tools(state){
    const el=(name,label='')=>{const e=document.createElement(name);e.textContent=label;return e};
    const {canvas}=state;
    let summary,details,table,download,exportHelp;
    const cursor=()=>document.getElementById('scrub');
    const seek=x=>{
      const c=cursor();c.value=Math.max(0,Math.min(ticks,x));
      c.dispatchEvent(new Event('input',{bubbles:true}));
    };
    const tableRows=()=>{
      if(!details?.open)return;
      const r=state.schedule;
      const rows=el('table');
      const heading=el('tr');
      for(const tag of ['Lane','Block','From','To','Span'])heading.append(el('th',tag));
      rows.append(el('caption','Synthetic intervals in '+r.unit),heading);
      function add(fields){
        const row=el('tr');
        for(const value of fields)row.append(el('td',value));
        rows.append(row);
      }
      for(const e of r.events)add([e.track,e.name,n(e.a,4),n(e.b,4),n(e.b-e.a,4)]);
      for(const m of r.marks)add(['Guide',m.label||'Marker',n(m.x,4),'—','—']);
      table.replaceChildren(rows);
    };
    if(!state.before){
      const a=el('button','‹ Previous edge'),b=el('button','Next edge ›');
      const jump=dir=>{
        const current=+cursor().value,stops=state.schedule.stops;
        const target=dir>0?stops.find(x=>x>current)??0:[...stops].reverse().find(x=>x<current)??ticks;
        seek(target);
      };
      a.onclick=()=>jump(-1);b.onclick=()=>jump(1);
      canvas.onclick=e=>{
        const rect=canvas.getBoundingClientRect();
        const x=(e.clientX-rect.left)*720/rect.width,y=(e.clientY-rect.top)*460/rect.height;
        if(x>=origin&&x<=origin+scale&&y>=54&&y<288)seek(Math.round((x-origin)*ticks/scale));
      };
      state.probe=el('div');state.probe.className='probe';
      state.probe.setAttribute('aria-live','off');
      summary=el('p');summary.className='summary';
      details=el('details');details.className='intervals';
      table=el('div');table.tabIndex=0;
      table.setAttribute('role','region');table.setAttribute('aria-label','Computed intervals');
      exportHelp=el('p');
      download=el('button','Save example data');
      details.append(el('summary','Inspect all intervals'),table,exportHelp,download);
      details.ontoggle=tableRows;
      download.onclick=()=>{
        const r=state.schedule,item=window.guide.preview(state.item,state.values);
        const data=exportRows(item,r,state.values);
        const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
        const a=el('a');a.href=URL.createObjectURL(blob);
        a.download='synthetic-'+item.id+(data.traceEvents?'.trace':'')+'.json';
        a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
      };
      state.tools.append(state.probe,a,b,details,summary);
      cursor()?.setAttribute('aria-label','Scan the example from left to right');
    }
    return {
      update(){
        const r=state.schedule=state.item.model(...state.values);
        const description=read(r)+'. '+r.caption;
        canvas.setAttribute('aria-label',canvas.getAttribute('aria-label')+'. Synthetic example. '+description);
        if(state.before)return;
        summary.textContent=description;
        const trace=timeScale[r.unit]&&!r.chart;
        download.textContent=trace?'Save trace JSON':'Save data JSON';
        exportHelp.textContent=trace?'Synthetic lanes in Trace Event format. Open locally in a compatible trace viewer.':
          'A table of modeled intervals. Its axis uses '+r.unit+'.';
        tableRows();
      },
      promptSettings(){
        return 'Synthetic illustration only · '+read(state.schedule)+'. Verify with a capture on the target device.';
      }
    };
  }
  window.atlas({
    title:'Performance & profiling',chapters:[],animated:true,paint:draw,setup:tools,
    description:'Follow a frame through a small game engine. Scrub or click a lane to see which work overlaps and which work holds up the next result.',
    scope:'All traces and budgets here are synthetic. Units, costs, device limits and workloads belong to each model. Check the same path in a representative build on your target device. A smaller simulated bar is a hypothesis to test.'
  });
  const g=window.guide;
  g.timeline=()=>({step,length:(ticks+1)*step,label:i=>n(i/ticks*100,1)+'% scanned'});
  g.openPausedAt=g.focusTime=(s,v)=>step*Math.round(ticks*(s.model(...v).focus??.48));
  g.probes={n,sum,rate,fmt,seq,part,track,series,note,result,at,exportRows};
  g.labs={};
  g.lab=(id,model,description)=>{
    g.labs[id]=model;
    for(const item of g.series(description)){
      item.model=model;
      item.lab=id;
      // The experiment belongs to the demo. Export a project check, even
      // when the user replaces the default wording of the implementation.
      item.verify=item.prompt.slice(item.prompt.lastIndexOf('. ',item.prompt.length-3)+2);
    }
  };
})();
