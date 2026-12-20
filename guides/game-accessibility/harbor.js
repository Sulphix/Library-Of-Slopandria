// The pilot house. A lesson supplies a pure replay from settings and a short,
// bounded list of button indices. Both comparison views get the same inputs.
(() => {
  'use strict';
  const gTitle='Game accessibility';
  window.atlas({
    title:gTitle,
    description:'Guide a rescue boat around Lantern Bay. Try the controls below the scene. The same button presses replay under different rules, so you can see exactly what a setting changed.',
    scope:'These are short original game tasks with invented distances, timings, layouts and scores. The sources explain barriers and options. A working demonstration cannot certify a game or predict who can play it. Keep alternatives available and test with disabled players, including people using their own inputs.',
    chapters:[],paint:(...args)=>paint(...args),setup:state=>mount(state)
  });
  const g=window.guide;
  const games={},traces=new Map(),h=g.harbor={games};
  const get=key=>traces.get(key)||[];
  const save=(key,events)=>traces.set(key,events);
  const model=(s,v)=>games[s.scene](v,get(s.scene));
  const options='ASDFGHJKL';
  const maxSteps=240;
  h.clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  h.wrap=(n,size)=>(n%size+size)%size;
  h.action=(events,index)=>events.filter(e=>e===index).length;
  h.last=a=>a[a.length-1];
  h.terms=(a,b)=>a===1?a+' '+b:a+' '+b+(b.endsWith('s')?'es':'s');
  h.scene=(scene,{links,rows,...study})=>{
    if(!games[scene])throw Error('Missing harbor scene '+scene);
    const topics=g.series({...study,links:links.map(key=>h.sources[key]),rows:rows.map(row=>[...row.slice(0,6),row[7]])});
    topics.forEach((s,i)=>{
      s.scene=scene;
      s.verify=rows[i][6];
      if(!s.verify)throw Error(s.id+' missing verification');
    });
  };
  function paint(k,item,v,_t,state){
    const game=model(item,v);
    h.reset(k,item.title,game.label);
    game.draw(k);
    k.foot(game.footer,game.measure);
    // Keep progress visible to screen readers without narrating the whole
    // illustration on every input. Commands are native buttons outside it.
    const short=item.title+'. '+game.goal+' '+game.status;
    if(state.canvas.getAttribute('aria-label')!==short)state.canvas.setAttribute('aria-label',short);
  }
  const tag=(type,text='',name='')=>{
    const node=document.createElement(type);
    node.textContent=text;node.className=name;return node;
  };
  const button=(label,fn)=>{const b=tag('button',label);b.type='button';b.onclick=fn;return b};
  function mount(state){
    if(state.before)return {};
    const root=tag('section','','ga-play');
    root.setAttribute('aria-label','Play the example');
    const goal=tag('p','','ga-goal');
    const inputs=tag('div','','ga-inputs'),extra=tag('div','','ga-more');
    const live=tag('div','','ga-status');
    live.setAttribute('role','status');
    live.setAttribute('aria-atomic','true');
    const current=tag('p'),previous=tag('p','','ga-prior');
    live.append(current,previous);
    const details=tag('details','','ga-steps');
    const help=tag('summary','Key controls and moves');
    const instruction=tag('p','Tab to a game button and use Enter or Space. Letter keys also work while these buttons have focus. Change an experiment setting to replay your moves. Undo removes one move. Start over clears this scene.');
    const log=tag('p');
    details.append(help,instruction,log);
    const stepBack=button('Undo',()=>apply('undo')),clear=button('Start over',()=>apply('clear'));
    const auto=button('Start scan',()=>{if(timer)stopTimer();else{startTimer();if(timer)inputs.children[0].focus()}});
    const listen=button('Hear cue',()=>nodes.length?stopSound():sound());
    const narrate=button('Read sample',()=>reading?stopSound():speak());
    extra.append(auto,listen,narrate,stepBack,clear);
    root.append(goal,inputs,extra,live,details);state.tools.append(root);
    let timer=0,context=null,nodes=[],game,comparing=false,before=null,reading=null;
    const which=()=>state.item.scene;
    const active=()=>g.preview(state.item,state.values);
    function stopTimer(){
      if(timer)clearTimeout(timer);
      timer=0;
      auto.textContent='Start scan';auto.setAttribute('aria-pressed','false');
    }
    function startTimer(){
      if(!game.auto||game.finished||document.hidden||get(which()).length>=maxSteps)return;
      auto.textContent='Stop scan';auto.setAttribute('aria-pressed','true');
      timer=setTimeout(()=>{timer=0;apply(game.auto.index,true);if(game.auto&&!game.finished&&get(which()).length<maxSteps)startTimer();else stopTimer()},game.auto.delay);
    }
    function stopSound(close=false){
      for(const node of nodes)try{node.stop()}catch{}
      nodes=[];
      listen.textContent='Hear cue';
      if(reading){
        reading=null;
        window.speechSynthesis?.cancel();
        narrate.textContent='Read sample';
      }
      if(close&&context){context.close().catch(()=>{});context=null}
    }
    function speak(){
      stopSound();
      const synth=window.speechSynthesis;
      // Use only an installed English voice. The complete sample remains
      // available in the DOM on devices without local speech synthesis.
      const voice=synth?.getVoices().find(v=>v.localService&&/^en(-|$)/i.test(v.lang));
      if(!voice||!window.SpeechSynthesisUtterance||synth.speaking||synth.pending){
        current.textContent='Local English voice unavailable. '+game.status;
        return;
      }
      const line=new SpeechSynthesisUtterance(game.speech);
      line.lang=voice.lang;line.voice=voice;line.volume=.45;
      line.onend=line.onerror=e=>{
        if(reading!==line)return;
        reading=null;narrate.textContent='Read sample';
        if(e.type==='error')current.textContent='Voice unavailable. '+game.status;
      };
      reading=line;narrate.textContent='Stop sample';synth.speak(line);
    }
    // A user gesture starts one finite cue. No microphone, remote speech,
    // autoplay, background loop or persistent AudioContext setting.
    function sound(){
      if(!game.tones?.length)return;
      stopSound();
      try{
        const Audio=window.AudioContext||window.webkitAudioContext;
        context??=new Audio();context.resume().catch(()=>{});
        const time=context.currentTime+.03;
        for(const [hz,at,length,pan,level=1] of game.tones){
          const osc=context.createOscillator(),gain=context.createGain();
          const start=time+at,end=start+length;
          osc.type='sine';osc.frequency.value=hz;
          gain.gain.setValueAtTime(0,start);
          gain.gain.linearRampToValueAtTime(.052*level,start+.012);
          gain.gain.setValueAtTime(.052*level,end-.024);
          gain.gain.linearRampToValueAtTime(0,end);
          osc.connect(gain);
          if(context.createStereoPanner){
            const stereo=context.createStereoPanner();stereo.pan.value=pan;
            gain.connect(stereo);stereo.connect(context.destination);
          }else gain.connect(context.destination);
          osc.start(start);osc.stop(end+.01);nodes.push(osc);
        }
        listen.textContent='Stop cue';
        for(const node of nodes)node.onended=()=>{
          nodes=nodes.filter(n=>n!==node);
          if(!nodes.length)listen.textContent='Hear cue';
        };
      }catch{stopSound();current.textContent='Audio is unavailable here. '+game.status}
    }
    function refresh(){
      const trace=get(which());
      game=model(active(),state.values);
      goal.textContent=game.goal;
      const keys=game.keys||options;
      if(inputs.children.length!==game.buttons.length){
        inputs.replaceChildren(...game.buttons.map((_,i)=>button('',()=>play(i))));
      }
      game.buttons.forEach((label,i)=>{
        const b=inputs.children[i];
        b.setAttribute('aria-keyshortcuts',keys[i].toLowerCase());
        const text=label==='Key '+keys[i]?label:label+' · '+keys[i];
        if(b.textContent!==text)b.textContent=text;
      });
      auto.hidden=!game.auto;auto.disabled=!!game.finished||trace.length>=maxSteps;
      listen.hidden=!game.tones?.length;
      narrate.hidden=!game.speech;
      stepBack.disabled=!trace.length;
      const prefix=trace.length>=maxSteps?'Move limit reached. Undo or start over. ':'';
      current.textContent=prefix+(comparing?'After · ':'')+game.status;
      previous.hidden=!before;
      if(before){
        const same=before.item.scene===which();
        previous.textContent='Before · '+(same?model(before.item,before.values).status:'This scene has its own moves. Compare within a group for the same inputs.');
      }
      log.textContent=trace.length?'Moves · '+trace.map(i=>keys[i]).join(' '):'No moves yet.';
      state.redraw();
    }
    function apply(action,ticking=false){
      const key=which(),events=get(key);
      if(!ticking)stopTimer();
      stopSound();
      if(action==='undo')save(key,events.slice(0,-1));
      else if(action==='clear')save(key,[]);
      else if(events.length<maxSteps)save(key,[...events,action]);
      refresh();
    }
    inputs.onkeydown=e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
      const i=(game.keys||options).indexOf(e.key.toUpperCase());
      if(e.key.length===1&&i>=0&&i<game.buttons.length){
        e.preventDefault();
        if(!e.repeat)play(i);
      }
    };
    // A single selection may change the scan level. Keep the clock running
    // until the final selection or until the player stops it explicitly.
    function play(i){
      const resume=timer&&i!==game.auto.index;
      apply(i);
      if(resume&&!game.finished)startTimer();
    }
    function stop(){stopTimer();stopSound(true)}
    function leave(){if(document.hidden)stop()}
    window.addEventListener('pagehide',stop);
    window.addEventListener('blur',stop);
    document.addEventListener('visibilitychange',leave);
    root.addEventListener('focusout',e=>{if(!root.contains(e.relatedTarget))stopTimer()});
    return {
      update(){stop();refresh()},
      comparison(open){
        comparing=open;before=open?g.baseline():null;
        refresh();
      },
      reset:()=>apply('clear'),
      saveView(){return {scene:which(),moves:get(which())}},
      restoreView(view,here){
        if(!here||view?.scene!==which()||!Array.isArray(view.moves))return;
        if(view.moves.length<=maxSteps&&view.moves.every(i=>Number.isInteger(i)&&i>=0&&i<game.buttons.length)){
          save(which(),view.moves.slice());refresh();
        }
      },
      promptSettings(){
        const trace=get(which());
        if(!trace.length)return '';
        const steps=trace.slice(0,24).map(i=>game.buttons[i]).join(' → ');
        return 'Trial actions in the example'+(trace.length>24?' (first 24)':'')+' · '+steps;
      },
      dispose(){stop();window.removeEventListener('pagehide',stop);window.removeEventListener('blur',stop);document.removeEventListener('visibilitychange',leave)}
    };
  }
})();
