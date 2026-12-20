// The puzzles of Gull Wharf. Each board replays player actions under both rules.
// Numerical snapshots have no DOM dependency so the catalog can load them offline.
(() => {
  'use strict';
  const q=window.quay={models:{},paint:{},sources:{}};
  q.range=n=>Array.from({length:n},(_,i)=>i);
  q.name=i=>String.fromCharCode(65+i);
  q.sum=a=>a.reduce((x,y)=>x+y,0);
  q.count=(n,unit)=>n.toLocaleString('en-US')+' '+unit+(n===1?'':'s');
  q.act=(key,label,ok=true)=>({key,label,ok});
  q.repeat=(log,apply)=>{
    let n=0;
    for(const id of log){if(!apply(id))break;n++}
    return n;
  };
  // Compact entries, bounded because changing a control can create many positions.
  q.memo=(fn,max=30)=>{
    const entries=new Map();
    return (...args)=>{
      const key=JSON.stringify(args);
      if(!entries.has(key)){
        if(entries.size>=max)entries.delete(entries.keys().next().value);
        entries.set(key,fn(...args));
      }
      return entries.get(key);
    };
  };
  const accent='#efb84e',night='#143642',mint='#9fdec3',mist='#cce0db',chalk='#fffaf0',apricot='#ffac86';
  q.palette={accent,night,mint,mist,chalk,apricot};
  q.card=(k,x,y,w,h,title,sub,active=false)=>{
    k.box(x,y+3,w,h,'#09242d',8);
    k.box(x,y,w,h,active?accent:'#fcf7e9',8);
    k.word(title,x+w/2,y+h*.54,Math.min(25,h*.43),night,700,'center',w-8);
    k.word(sub,x+w/2,y+h*.83,Math.min(14,h*.27),night,550,'center',w-5);
  };
  // Picture, status and text transcript are views of the same solver result.
  function paint(k,item,v,t,state){
    const r=state.board;
    k.head(item.title,r.station);
    k.box(16,54,422,334,night,13);
    k.box(450,54,254,334,'#fffdf7',13,'#cbd7ce');
    q.paint[item.board](k,r,state.inspect);
    k.foot(r.played<state.log.length?'Replay paused at move '+(r.played+1):r.foot,r.total);
  }
  q.simulate=(item,v,log=[])=>q.models[item.board](item.study,v,log);
  function setup(state){
    let peer,active,log=[],inspect=true,hint=false;
    const history=Object.create(null),{canvas,tools,before}=state;
    const node=(name,cls,value='')=>{
      const el=document.createElement(name);el.className=cls;el.textContent=value;return el;
    };
    const status=node('output','pz-status'),extra=node('div','pz-extra'),actions=node('div','pz-actions');
    const desc=node('details','pz-notes'),transcript=node('p','');
    const reveal=node('p','pz-hint');
    const btn=(name,call)=>{
      const b=node('button','',name);b.type='button';b.onclick=call;return b;
    };
    const undo=btn('Undo',()=>{log.pop();hint=false;refresh()});
    const restart=btn('Start over',()=>{log.length=0;hint=false;refresh()});
    const help=btn('Hint',()=>{hint=!hint;showTools()});
    const show=btn('Debug overlay',()=>{inspect=!inspect;refresh()});
    if(!before){
      status.setAttribute('aria-live','polite');
      actions.setAttribute('role','group');actions.setAttribute('aria-label','Puzzle moves');
      extra.append(undo,restart,help,show);
      desc.append(node('summary','','Read board'),transcript);
      tools.append(status,actions,extra,reveal,desc);
    }
    function play(index){
      const option=state.board.buttons[index];
      if(!option?.ok || state.board.played>=100)return;
      log.length=state.board.played;
      log.push(option.key);
      hint=false;
      refresh();
    }
    function showTools(){
      const r=state.board;
      const focus=document.activeElement,wasFocused=actions.contains(focus);
      const note=r.played<log.length?'The revised board stops before move '+(r.played+1)+'. Select a move to replace the rest. ':'';
      status.textContent=note+r.status;
      restart.disabled=undo.disabled=!log.length;
      show.setAttribute('aria-pressed',String(inspect));
      help.setAttribute('aria-expanded',String(hint));
      reveal.hidden=!hint;reveal.textContent=hint?r.hint:'';
      reveal.setAttribute('role','status');
      transcript.textContent=r.read+' '+r.total+'.'+(inspect&&r.debug?' '+r.debug:'');
      if(log.length>=100&&r.played===100)status.textContent+=' The 100-move trial is full. Undo or start over.';
      while(actions.children.length>r.buttons.length)actions.lastChild.remove();
      r.buttons.forEach(({label,ok},i)=>{
        const b=actions.children[i]||btn('',()=>play(i));
        b.textContent=label;b.disabled=!ok||r.played===100;
        if(!b.isConnected)actions.append(b);
      });
      if(wasFocused&&(!focus.isConnected||focus.disabled)){
        (actions.querySelector('button:enabled')||undo).focus({preventScroll:true});
      }
    }
    function refresh(){
      const item=state.item;
      const r=state.board=q.simulate(item,state.values,log);
      state.log=log;state.inspect=inspect;
      canvas.setAttribute('aria-label',r.station+'. '+r.status+' '+r.read+(inspect&&r.debug?' '+r.debug:''));
      if(!before){
        history[item.id]=log;
        showTools();
        peer?.receive({group:item.group,log,inspect});
      }
      state.redraw();
    }
    function update(){
      if(active!==state.item.id){
        active=state.item.id;log=before?[]:history[active]||[];
      }
      hint=false;refresh();
    }
    return {
      update,reset(){if(before)log=[];refresh()},
      comparison(open,other){peer=open?other:null;refresh()},
      receive(event){
        log=event.group===state.item.group?event.log.slice():[];
        inspect=event.inspect;refresh();
      },
      promptSettings(){
        const r=state.board;
        return '- Puzzle trial · '+(r.trial||'Starting position')+'\n- Outcome · '+r.total+
          (r.played<log.length?' · replay stopped before move '+(r.played+1):'');
      },
      saveView(){return {inspect,history:Object.fromEntries(Object.entries(history).filter(([,v])=>v.length))}},
      restoreView(saved){
        if(!saved||typeof saved!=='object')return;
        inspect=saved.inspect!==false;
        for(const s of window.guide.items){
          const moves=saved.history?.[s.id];
          if(Array.isArray(moves)&&moves.every(x=>Number.isSafeInteger(x)&&x>=0&&x<5000))history[s.id]=moves.slice(0,100);
        }
        active=null;update();
      }
    };
  }
  window.atlas({
    title:'Puzzle design',
    description:'At Gull Wharf, build a puzzle, try a move and inspect what remains possible. Use the buttons below the picture to play. Turn off Debug overlay for fewer clues.',
    scope:'All fixtures are original teaching examples. Counts come from the rules on screen. Solver effort and the number of possibilities can identify design risks, but neither measures the difficulty a particular player will experience.',
    chapters:[],paint,setup
  });
  const g=window.guide;
  q.series=(board,study,config)=>{
    const {sources,checks,...options}=config;
    const topics=g.series({...options,links:sources.split(' ').map(key=>{
      if(!q.sources[key])throw Error('Missing reference '+key);
      return q.sources[key];
    })});
    for(const [i,t] of topics.entries()){
      t.board=board;t.study=study;
      if(checks?.[i])t.verify=checks[i];
    }
    return topics;
  };
})();
