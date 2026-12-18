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
    const hz=440*2**((event.n-69)/12);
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
  let live=null;
  function mount(state){
    if(state.before)return;
    const btn=document.createElement('button'),prior=document.createElement('button'),msg=document.createElement('output');
    const tools=state.tools;
    tools.append(prior,btn,msg);
    let ctx,timer,voices=new Set(),generation=0;
    function ui(){
      const comparing=!!g.baseline();
      prior.hidden=!comparing;
      prior.textContent=live?.before?'■ Stop Before':'▶ Before';
      btn.textContent=live&&!live.before?'■ Stop':comparing?'▶ After':'▶ Listen';
      btn.setAttribute('aria-pressed',!!live&&!live.before);
      prior.setAttribute('aria-pressed',!!live?.before);
      msg.textContent=live?(live.before?'Before':'After')+' · '+live.score.bpm+' BPM':'Sound off';
    }
    function stop(){
      generation++;clearInterval(timer);timer=null;
      for(const {osc,gain} of voices){
        osc.onended=null;osc.stop();osc.disconnect();gain.disconnect();
      }
      voices.clear();live=null;state.redraw();ui();
    }
    function play(before){
      const src=before?g.baseline():state;
      if(!src)return;
      const score=g.score(src.item,src.values),origin=ctx.currentTime+.036;
      let index=0;
      live={score,before,beat:0};
      function tick(){
        const now=ctx.currentTime;
        live.beat=Math.max(0,(now-origin)/score.step)%score.length;
        state.redraw();
        while(true){
          const e=score.notes[index%score.notes.length];
          const at=origin+(e.x+Math.floor(index/score.notes.length)*score.length)*score.step;
          if(at>now+.11)break;
          index++;if(at<now-.06)continue;
          const voice=note(ctx,ctx.destination,e,score.step,at,score.type);
          voices.add(voice);
          voice.osc.onended=()=>{voices.delete(voice);voice.osc.disconnect();voice.gain.disconnect()};
        }
      }
      timer=setInterval(tick,24);tick();ui();
    }
    async function toggle(before){
      const same=live?.before===before;
      stop();if(same)return;
      const id=generation;
      try{
        ctx??=new AudioContext();await ctx.resume();
        if(id===generation&&!document.hidden)play(before);
      }catch{stop();msg.textContent='Audio unavailable. The score still shows timing and pitch.'}
    }
    prior.onclick=()=>toggle(true);btn.onclick=()=>toggle(false);
    function onVisibility(){if(document.hidden)stop()}
    document.addEventListener('visibilitychange',onVisibility);
    window.addEventListener('pagehide',stop);
    ui();
    return {
      reset:stop,
      update(changed){
        if(changed)stop();
        else if(live&&!live.before){stop();play(false)}
      },
      comparison(){if(live?.before)stop();else ui()},
      dispose(){
        stop();ctx?.close();document.removeEventListener('visibilitychange',onVisibility);
        window.removeEventListener('pagehide',stop);
      },
      promptSettings(){
        const score=g.score(state.item,state.values);
        return 'Loop length '+(score.length*score.step).toFixed(2)+' s. '+score.caption+'.';
      }
    };
  }
  g.audio={mount,note,beat:state=>live?.before===state.before?live.beat:null};
})();
