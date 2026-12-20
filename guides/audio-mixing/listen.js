// User-triggered, local-only audition. Replacing a loop preserves transport
// phase and crossfades so changing a knob need not restart the passage.
(() => {
  'use strict';
  const g=window.guide;
  const {calculate,R,db,dec,fs}=g.signal;
  let playing=null;
  g.audioCursor=state=>{
    if(!playing||playing.reduced||state.before!==(playing.mode==='before'))return null;
    return Math.max(0,playing.context.currentTime-playing.origin)%playing.seconds;
  };
  function monitor(data,baseline,mode,matched){
    const choices=[data.a,data.b];
    if(baseline)choices.push(baseline.b);
    const chosen=mode==='before'?baseline.b:mode==='source'?data.a:data.b;
    // Use one monitor trim for every listen button. In matched mode use a
    // separate RMS trim per signal. Very quiet signals can hit the boost cap.
    const normalize=s=>matched?Math.min(2,.015/Math.max(1e-8,s.rms)):.105;
    const safety=Math.max(1,...choices.map(s=>normalize(s)*Math.max(s.peak/.19,s.rms/.035)));
    return normalize(chosen)/safety;
  }
  g.monitor=monitor;
  g.mountAudio=state=>{
    if(state.before)return;
    const add=(tag,txt,id)=>{
      const element=document.createElement(tag);element.textContent=txt;
      element.id='mix-'+id;state.tools.append(element);return element;
    };
    const source=add('button','▶ Source','source'),current=add('button','▶ Result','result');
    const before=add('button','▶ Before','before'),stop=add('button','Stop','stop');
    const match=add('label',' Match RMS','match');
    const input=document.createElement('input');input.type='checkbox';match.prepend(input);
    match.title='Apply monitoring gain for similar average power. The signal measurements stay unchanged.';
    const sound=add('output','Sound off','sound'),summary=add('div','','summary');
    const buttons={source,current,before};
    const labels={source:'Source',current:'Result',before:'Before'};
    let context,busy=0,live,handle,changedFrame,pending;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const session=()=>calculate(state.item,state.values);
    function ui(){
      before.hidden=!g.baseline?.();
      for(const [mode,button] of Object.entries(buttons)){
        const active=live?.mode===mode;
        button.setAttribute('aria-pressed',String(active));
        button.textContent=(active?'■ ':'▶ ')+labels[mode];
      }
      stop.disabled=!(live||pending);
      sound.textContent=live?labels[live.mode]+' · monitor '+dec(db(live.trim))+' dB':pending?'Starting audio…':'Sound off';
    }
    function release(voice,immediate=false){
      if(!voice)return;
      const at=context.currentTime;
      const g=voice.volume.gain;
      if(immediate){
        voice.volume.disconnect();voice.source.stop();return;
      }
      if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(at);
      else {g.cancelScheduledValues(at);g.setValueAtTime(g.value,at)}
      g.linearRampToValueAtTime(0,at+.013);voice.source.stop(at+.015);
    }
    const voices=new Set();
    function stopAll(immediate=false){
      busy++;pending=null;
      cancelAnimationFrame(changedFrame);clearInterval(handle);
      if(immediate){for(const v of voices)release(v,true)}
      else release(live);
      live=playing=null;ui();state.redraw();
    }
    function start(mode){
      const data=session(),pin=g.baseline?.();
      const saved=pin&&calculate(pin.item,pin.values);
      if(mode==='before'&&!saved){stopAll();return}
      const which=mode==='before'?saved:data;
      const channels=mode==='source'?which.source:which.result;
      const trim=monitor(data,saved,mode,input.checked);
      const n=channels[0].length,buffer=context.createBuffer(2,n,R),fade=Math.round(R*.004);
      for(const j of [0,1]){
        const v=buffer.getChannelData(j);v.set(channels[j]);
        for(let i=0;i<fade;i++){v[i]*=i/fade;v[n-1-i]*=i/fade}
      }
      const source=context.createBufferSource(),volume=context.createGain();
      source.buffer=buffer;source.loop=true;source.connect(volume);volume.connect(context.destination);
      const at=context.currentTime,origin=live?.origin??at;
      volume.gain.setValueAtTime(0,at);volume.gain.linearRampToValueAtTime(trim,at+.014);
      const voice={context,origin,mode,trim,seconds:n/R,volume,source,reduced:reduced.matches};
      voices.add(voice);
      source.onended=()=>{source.disconnect();volume.disconnect();voices.delete(voice)};
      source.start(at,(at-origin)%voice.seconds);
      release(live);live=playing=voice;
      clearInterval(handle);
      if(!voice.reduced)handle=setInterval(state.redraw,34);
      ui();state.redraw();
    }
    function unavailable(){
      stopAll(true);sound.textContent='Audio unavailable. The measurements still work.';
    }
    async function listen(mode){
      cancelAnimationFrame(changedFrame);
      if(live?.mode===mode||pending===mode){stopAll();return}
      const ticket=++busy;pending=mode;ui();
      try{
        context??=new AudioContext();
        await context.resume();
        if(ticket!==busy)return;
        if(document.hidden){stopAll(true);return}
        pending=null;start(mode);
      }catch{if(ticket===busy)unavailable()}
    }
    function refresh(){
      cancelAnimationFrame(changedFrame);
      if(!live)return;
      changedFrame=requestAnimationFrame(()=>{
        if(!live)return;
        try{start(live.mode)}catch{unavailable()}
      });
    }
    function explain(){
      const data=session();
      summary.textContent=data.readout.join(' · ')+'. Sample peaks from '+fs(data.a.peak)+' to '+fs(data.b.peak)+'.';
      if(data.meterOnly)summary.textContent+=' Listening plays the same signal in both modes.';
    }
    for(const [key,button] of Object.entries(buttons))button.onclick=()=>listen(key);
    stop.onclick=()=>stopAll();input.onchange=refresh;
    const hide=()=>{if(document.hidden)stopAll(true)};
    const away=()=>stopAll(true);
    const escape=e=>{if(e.key==='Escape')stopAll()};
    document.addEventListener('visibilitychange',hide);window.addEventListener('pagehide',away);
    document.addEventListener('keydown',escape);reduced.addEventListener('change',refresh);
    return {
      update(changed){
        if(changed)stopAll(true);
        explain();
        if(live)refresh();
      },
      reset:()=>stopAll(),
      comparison(){
        if(live?.mode==='before'||pending==='before')stopAll();
        else if(live)refresh();
        ui();
      },
      dispose(){
        stopAll(true);
        document.removeEventListener('visibilitychange',hide);window.removeEventListener('pagehide',away);
        document.removeEventListener('keydown',escape);reduced.removeEventListener('change',refresh);
        context?.close();
      }
    };
  };
})();
