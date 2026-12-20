// The score is a list of events in grid units. Playback and the piano roll read the same list.
(() => {
  const g=window.guide;
  const colors={
    reed:[1,.11,.62,.045,.36,.025,.13],
    bow:[1,.72,.54,.42,.28,.19,.12,.08,.04],
    bell:[1,.04,.12,.28,.02,.08,.015],
    bass:[1,.42,.22,.11,.05]
  };
  const waves=new WeakMap();
  function note(context,destination,event,step,at,defaultType){
    const type=event.type||defaultType,osc=context.createOscillator(),gain=context.createGain();
    const length=event.w*step,attack=event.attack*step;
    const hz=event.hz??440*2**((event.n-69)/12);
    osc.frequency.value=hz;
    if(colors[type]){
      if(!waves.has(context))waves.set(context,new Map());
      const set=waves.get(context);
      if(!set.has(type)){
        const partials=Float32Array.of(0,...colors[type]);
        set.set(type,context.createPeriodicWave(new Float32Array(partials.length),partials));
      }
      osc.setPeriodicWave(set.get(type));
    }else if(type==='drum'){
      osc.type='sine';osc.frequency.setValueAtTime(hz*1.6,at);
      osc.frequency.exponentialRampToValueAtTime(hz*.65,at+length*.85);
    }else osc.type=type;
    const amp=.059*event.v;
    gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(amp,at+attack);
    if(type==='bow'||type==='reed')gain.gain.linearRampToValueAtTime(amp*.77,at+length*.79);
    if(type==='bell'||type==='drum')gain.gain.exponentialRampToValueAtTime(Math.max(.0001,amp*.08),at+length*.92);
    gain.gain.linearRampToValueAtTime(0,at+length);
    osc.connect(gain);gain.connect(destination);osc.start(at);osc.stop(at+length+.005);
    return {osc,gain};
  }
  // Group simultaneous attacks. A note that is still sounding is visible in
  // the reader, but is never struck a second time during a one-shot preview.
  function attacks(score,lane=-1){
    const groups=[];
    for(const n of score.notes){
      if(lane>=0&&n.lane!==lane)continue;
      if(!groups.length||Math.abs(groups.at(-1).x-n.x)>1e-8)groups.push({x:n.x,notes:[]});
      groups.at(-1).notes.push(n);
    }
    return groups;
  }
  let live=null,cursor=null;
  function mount(state){
    if(state.before)return;
    const get=id=>document.getElementById('score-'+id);
    const btn=document.createElement('button'),prior=document.createElement('button'),msg=document.createElement('output');
    const tools=state.tools;
    tools.append(prior,btn,msg);
    const reader=get('reader'),slider=get('position'),part=get('part'),solo=get('solo'),one=get('hear');
    let ctx,timer,voices=new Set(),generation=0,groups=[],score;
    const roleButtons={before:prior,after:btn,solo,attack:one};
    const positions=new Map();
    function ui(){
      const comparing=!!g.baseline();
      prior.hidden=!comparing;
      prior.textContent=live?.role==='before'?'■ Stop Before':'▶ Before';
      btn.textContent=live?.role==='after'?'■ Stop':comparing?'▶ After':'▶ Listen';
      one.textContent=live?.role==='attack'?'Stop attack':'Hear attack';
      solo.textContent=live?.role==='solo'?'Stop solo':'Solo loop';
      for(const [role,b] of Object.entries(roleButtons))b.setAttribute('aria-pressed',String(live?.role===role));
      const labels={after:'After',before:'Before',solo:'Solo',attack:'Attack'};
      msg.textContent=live?labels[live.role]+' · '+(live.score.tempoLabel||live.score.bpm+' BPM'):'Sound off';
    }
    function stop(){
      generation++;clearInterval(timer);timer=null;
      for(const {osc,gain} of voices){
        osc.onended=null;osc.stop();osc.disconnect();gain.disconnect();
      }
      voices.clear();live=null;state.redraw();ui();
    }
    function emit(event,step,at,type){
      const voice=note(ctx,ctx.destination,event,step,at,type);
      voices.add(voice);
      voice.osc.onended=()=>{
        voices.delete(voice);voice.osc.disconnect();voice.gain.disconnect();
        if(live?.role==='attack'&&!voices.size)stop();
      };
    }
    function play(role){
      const before=role==='before',src=before?g.baseline():state;
      if(!src)return;
      const music=g.score(src.item,src.values),origin=ctx.currentTime+.036;
      if(role==='attack'){
        const group=groups[+slider.value];
        if(!group)return;
        live={score:music,role,before,beat:group.x};
        for(const e of group.notes){
          const w=Math.min(e.w,1.5/music.step);
          emit({...e,w,attack:Math.min(e.attack,w*.5)},music.step,origin,music.type);
        }
        state.redraw();ui();return;
      }
      const events=role==='solo'?music.notes.filter(n=>n.lane===+part.value):music.notes;
      if(!events.length)return;
      let index=0;
      live={score:music,role,before,beat:0};
      function tick(){
        const now=ctx.currentTime;
        live.beat=Math.max(0,(now-origin)/music.step)%music.length;
        state.redraw();
        while(true){
          const e=events[index%events.length];
          const at=origin+(e.x+Math.floor(index/events.length)*music.length)*music.step;
          if(at>now+.11)break;
          index++;if(at<now-.06)continue;
          emit(e,music.step,at,music.type);
        }
      }
      timer=setInterval(tick,24);tick();ui();
    }
    async function toggle(role){
      const same=live?.role===role;
      stop();if(same)return;
      const id=generation;
      try{
        ctx??=new AudioContext();await ctx.resume();
        if(id===generation&&!document.hidden)play(role);
      }catch{stop();msg.textContent='Audio unavailable. The score still shows timing and pitch.'}
    }
    function show(){
      const i=+slider.value,event=groups[i];
      if(!event)return;
      const readout=get('readout');
      readout.replaceChildren();
      function text(tag,content){
        const el=document.createElement(tag);el.textContent=content;readout.append(el);
      }
      const elapsed=+(event.x*.5).toFixed(4),sec=(event.x*score.step).toFixed(3);
      const count=(i+1)+' of '+groups.length;
      get('count').value=count;
      get('prev').disabled=!i;get('next').disabled=i===groups.length-1;
      slider.setAttribute('aria-valuetext',count+' at '+sec+' seconds');
      const unit=score.tempoLabel?' reference beat':' beat';
      text('strong',elapsed+unit+(elapsed===1?'':'s')+' elapsed · '+sec+' s');
      const pitch=e=>e.hz?e.hz.toFixed(2)+' Hz':e.type==='drum'?'Drum sweep':g.music.label(score,e);
      for(const e of event.notes){
        const lane=score.lanes?.[e.lane]||'Score';
        const length=+(e.w*.5).toFixed(3);
        text('p',lane+' · '+pitch(e)+' · '+length+unit+(length===1?'':'s')+' · '+Math.round(e.w*score.step*1000)+' ms'+(e.annotation?' · '+e.annotation:''));
      }
      const held=score.notes.filter(n=>(+part.value<0||n.lane===+part.value)&&n.x<event.x-1e-8&&n.x+n.w>event.x+1e-8);
      if(held.length)text('p','Still sounding · '+held.map(pitch).join(', '));
      positions.set(state.item.id,[+part.value,i]);
      cursor=event.x;state.redraw();
    }
    function reload(force=false){
      if(!reader.open){cursor=null;state.redraw();return}
      score=g.score(state.item,state.values);
      const lanes=score.lanes||[];
      const [selected,prior]=force?(positions.get(state.item.id)||[-1,0]):[+part.value,+slider.value];
      part.replaceChildren(new Option('All parts','-1'));
      lanes.forEach((lane,i)=>{
        if(score.notes.some(n=>n.lane===i))part.add(new Option(lane,String(i)));
      });
      part.value=String(selected);
      if(part.selectedIndex<0)part.selectedIndex=0;
      part.disabled=part.options.length===1;
      solo.hidden=+part.value===-1;
      groups=attacks(score,+part.value);
      slider.max=groups.length-1;slider.value=Math.min(groups.length-1,prior);
      show();
    }
    function interruptPreview(){
      generation++;
      if(live?.role==='solo'||live?.role==='attack')stop();
    }
    prior.onclick=()=>toggle('before');btn.onclick=()=>toggle('after');
    one.onclick=()=>toggle('attack');solo.onclick=()=>toggle('solo');
    reader.ontoggle=()=>{interruptPreview();reload(true)};
    part.onchange=()=>{interruptPreview();slider.value=0;reload()};
    slider.oninput=()=>{stop();show()};
    get('prev').onclick=()=>{slider.stepDown();slider.oninput()};
    get('next').onclick=()=>{slider.stepUp();slider.oninput()};
    function onVisibility(){if(document.hidden)stop()}
    document.addEventListener('visibilitychange',onVisibility);
    window.addEventListener('pagehide',stop);
    ui();
    return {
      // Resume the selected note on return, but never start audio automatically.
      saveView(){
        if(positions.size)return {reader:reader.open,positions:Object.fromEntries(positions)};
      },
      restoreView(view,here){
        if(!view?.positions)return;
        for(const {id} of g.items){
          const pair=view.positions[id];
          if(Array.isArray(pair)&&pair.length===2&&pair.every(Number.isSafeInteger)&&pair[0]>=-1&&pair[1]>=0)
            positions.set(id,pair);
        }
        if(here&&view.reader===true){reader.open=true;reload(true)}
      },
      reset:stop,
      update(changed){
        const role=live?.role,previous=part.value;
        generation++;
        reload(changed);
        if(changed)stop();
        else if(role&&role!=='before'){
          stop();
          if(role==='after'||(role==='solo'&&previous===part.value))play(role);
        }
      },
      comparison(){if(live?.before)stop();else ui()},
      dispose(){
        stop();ctx?.close();document.removeEventListener('visibilitychange',onVisibility);
        window.removeEventListener('pagehide',stop);
      },
      promptSettings(){
        const music=g.score(state.item,state.values);
        return 'Loop length '+(music.length*music.step).toFixed(2)+' s. '+music.caption+'.';
      }
    };
  }
  g.audio={mount,note,attacks,beat:state=>live?(live.before===state.before?live.beat:null):state.before?null:cursor};
})();
