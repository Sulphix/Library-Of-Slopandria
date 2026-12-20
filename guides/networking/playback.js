// Give every new network experiment a deterministic timeline, useful stop
// points and a selectable text result that also works with a screen reader.
(() => {
  const g=window.guide;
  const previous={timeline:g.timeline,focus:g.focusTime,inactive:g.inactive};
  g.timeline=(item,v)=>item.trace?.clock??previous.timeline(item,v);
  g.focusTime=(item,v)=>item.trace?item.trace.at(v)*item.trace.clock.step:previous.focus(item,v);
  g.openPausedAt=(item,v)=>item.trace?g.focusTime(item,v):0;
  g.inactive=(item,v)=>item.trace?(item.trace.inactive?.(v)??{}):previous.inactive(item,v);
  function tools(state){
    if(state.before)return;
    const param=document.createElement('span');
    param.className='net-summary';
    state.tools.append(param);
    state.report=text=>{if(param.textContent!==text)param.textContent=text};
    const button=document.createElement('button'),end=document.createElement('button');
    state.tools.append(button,end);
    function jump(tick){
      const scrub=document.getElementById('scrub');
      scrub.value=tick;
      scrub.dispatchEvent(new Event('input',{bubbles:true}));
    }
    button.onclick=()=>jump(state.item.trace.at(state.values));
    end.onclick=()=>jump(state.item.trace.last);
    return {update(){
      const tr=state.item.trace;
      button.textContent='Inspect · '+tr.clock.label(tr.at(state.values));
      end.textContent='Final · '+tr.clock.label(tr.last);
    },dispose(){delete state.report}};
  }
  g.networkLesson=({last,step=.2,label=i=>i+' s',inspect,inactive,paint,verify,model,...lesson})=>{
    const clock={length:(last+1)*step,step,label};
    const trace={last,clock,inactive,at:v=>typeof inspect==='function'?inspect(v):inspect};
    const render=(k,s,v,t,state)=>{
      const tick=Math.max(0,Math.min(last,Math.floor(t/step+1e-6)));
      const text=paint(k,s,v,tick);
      state?.report?.(text);
      return text;
    };
    const topics=g.series({...lesson,render,tools});
    for(const [i,item] of topics.entries()){
      item.trace=trace;
      if(model)item.run=model;
      item.verify=Array.isArray(verify)?verify[i]:verify||lesson.experiment;
    }
  };
  // Shared labels stay inside the 720 by 460 logical drawing area. Values
  // are always carried in text as well as color, including inactive entries.
  g.netInk={
    gray:'#dbe3df',amber:'#915b0a',mist:'#ecede5',
    count:(n,single,plural=single+'s')=>n+' '+(n===1?single:plural),
    tile(k,x,y,w,text,bg,fg=k.paper,height=38,size=16){
      k.box(x,y,w,height,bg,6);
      k.word(text,x+w/2,y+height/2+size*.35,size,fg,650,'center',w-10);
    },
    ruler(k,x,y,w,tick,last,keys=[]){
      k.line([[x,y],[x+w,y]],'#a4b5b2',3);
      for(const [a,caption] of keys){
        const left=x+w*a/last;
        k.line([[left,y-6],[left,y+6]],k.ink,2);
        k.word(caption,left,y-14,15,k.ink,600,'center',140);
      }
      k.oval(x+tick*w/last,y,7,7,k.gold,k.ink,2);
    }
  };
})();
