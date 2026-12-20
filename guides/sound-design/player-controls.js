// Hearing a clip is always opt-in. The same buffer supplies the scope and WAV.
// One-shot edits retrigger the cue. A looping edit keeps transport position.
(() => {
  'use strict';
  const s=window.synth;
  function buffer(ctx,clip){
    const out=ctx.createBuffer(1,clip.pcm.length,s.sr);
    out.copyToChannel(clip.pcm,0);
    return out;
  }
  function mount(state){
    if(state.before)return;
    const g=window.guide;
    const tools=state.tools;
    const make=(tag,id,text='')=>{
      const e=document.createElement(tag);e.id=id;e.textContent=text;return e;
    };
    const after=make('button','hear','▶ Listen'),before=make('button','hear-before','▶ Before');
    const stop=make('button','stop-audio','■ Stop'),save=make('button','save-clip','↓ WAV');
    save.title='Save this sound as a mono WAV file';
    const looping=make('input','repeat-clip');looping.type='checkbox';
    const lab=make('label','repeat-label');lab.append(looping,document.createTextNode('Loop'));
    const status=make('output','audio-status');status.setAttribute('aria-live','polite');
    const probe=make('input','inspect');probe.type='range';probe.min=0;probe.max=2000;probe.step=5;
    const rail=make('label','inspect-rail','Inspect');
    const clock=make('output','inspect-at');
    clock.setAttribute('aria-live','off');rail.append(probe,clock);
    const metrics=make('span','measurements');
    const playing=make('span','playback-position');playing.setAttribute('aria-hidden','true');
    tools.append(before,after,stop,lab,save,status,playing,rail,metrics);
    const media=matchMedia('(prefers-reduced-motion: reduce)');
    let context,live,pending=null,generation=0,frame=0,redraw=0;
    const voices=new Set();
    function elapsed(isBefore){
      if(!live||live.before!==isBefore||media.matches)return null;
      const t=Math.max(0,context.currentTime-live.origin);
      return live.loop?t%s.seconds:Math.min(t,s.seconds);
    }
    function measure(){
      const paired=g.baseline();
      const read=src=>{
        const clip=s.render(src.item,src.values);
        const p=s.slice(clip,s.inspection).peak;
        return [p?p+' Hz peak bin':'quiet slice',clip.summary].join(' · ');
      };
      const was=paired?'Before · '+read(paired)+'\nAfter · ':'';
      metrics.textContent=was+read(state);
      clock.value=s.inspection.toFixed(3)+' s';
      probe.setAttribute('aria-valuetext',clock.value);
    }
    function ui(){
      const paired=!!g.baseline();
      before.hidden=!paired;
      after.textContent=paired?'▶ After':'▶ Listen';
      save.textContent=paired?'↓ After WAV':'↓ WAV';
      after.setAttribute('aria-pressed',String(!!live&&!live.before));
      before.setAttribute('aria-pressed',String(!!live?.before));
      stop.disabled=!live&&pending===null;
      status.value=pending!==null?'Starting sound…':live?
        (live.loop?'Looping ':'Playing ')+(live.before?'Before':paired?'After':'clip'):'Sound off';
      if(!live)playing.textContent='';
    }
    function discard(voice){
      voice.src.onended=null;
      voice.src.disconnect();voice.gain.disconnect();
      voices.delete(voice);
    }
    function silence(){
      generation++;pending=null;live=null;
      cancelAnimationFrame(frame);cancelAnimationFrame(redraw);
      for(const voice of voices){
        voice.src.stop();discard(voice);
      }
      ui();state.redraw();
    }
    function tick(){
      if(!live||media.matches)return;
      const at=elapsed(live.before);
      playing.textContent=at.toFixed(2)+' s';
      state.redraw();
      frame=requestAnimationFrame(tick);
    }
    function start(isBefore,keepTime){
      const selection=isBefore?g.baseline():state;
      if(!selection||document.hidden){silence();return}
      cancelAnimationFrame(frame);
      const clip=s.render(selection.item,selection.values);
      const src=context.createBufferSource(),gain=context.createGain();
      const loop=looping.checked;
      const origin=context.currentTime+.006;
      let offset=0;
      if(live){
        if(keepTime&&loop&&live.loop)offset=Math.max(0,origin-live.origin)%s.seconds;
        const old=live;
        old.gain.gain.cancelScheduledValues(origin);
        old.gain.gain.setValueAtTime(old.gain.gain.value,origin);
        old.gain.gain.linearRampToValueAtTime(0,origin+.008);
        old.src.stop(origin+.01);
      }
      src.buffer=buffer(context,clip);
      src.loop=loop;
      src.connect(gain);gain.connect(context.destination);
      if(live){
        gain.gain.setValueAtTime(0,origin);
        gain.gain.linearRampToValueAtTime(1,origin+.008);
      }
      const voice={src,gain,loop,origin:origin-offset,before:isBefore};
      voices.add(voice);
      src.onended=()=>{
        discard(voice);
        if(voice===live){
          live=null;cancelAnimationFrame(frame);ui();state.redraw();
        }
      };
      src.start(origin,offset);live=voice;pending=null;ui();tick();
    }
    function unavailable(){
      silence();status.value='Audio unavailable. The measurements and WAV still work.';
    }
    async function listen(isBefore){
      silence();
      const token=generation;
      pending=isBefore;ui();
      try{
        context??=new AudioContext();
        await context.resume();
        if(generation===token)start(isBefore,false);
      }catch{if(generation===token)unavailable()}
    }
    function updateCursor(position){
      probe.value=String(Math.round(position*200)*5);
      s.inspection=Number(probe.value)/1000;
      measure();state.redraw();
    }
    probe.oninput=()=>updateCursor(Number(probe.value)/1000);
    const point=e=>{
      const r=state.canvas.getBoundingClientRect();
      const x=(e.clientX-r.left)*720/r.width,y=(e.clientY-r.top)*460/r.height;
      if(y>=50&&y<=296&&x>=68&&x<=692)updateCursor((x-68)*s.seconds/624);
    };
    state.canvas.addEventListener('click',point);
    after.onclick=()=>listen(false);
    before.onclick=()=>listen(true);
    stop.onclick=silence;
    looping.onchange=()=>{
      if(live){live.loop=looping.checked;live.src.loop=live.loop;ui()}
    };
    save.onclick=()=>{
      const item=g.preview(state.item,state.values),clip=s.render(item,state.values);
      const url=URL.createObjectURL(new Blob([s.wav(clip.pcm)],{type:'audio/wav'}));
      const link=document.createElement('a');link.download='sound-design-'+item.id+'.wav';link.href=url;
      link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
    };
    function visibility(){if(document.hidden)silence()}
    function cancel(e){if(e.key==='Escape')silence()}
    function motion(){cancelAnimationFrame(frame);playing.textContent='';tick();state.redraw()}
    document.addEventListener('visibilitychange',visibility);
    document.addEventListener('keydown',cancel);
    window.addEventListener('pagehide',silence);
    media.addEventListener('change',motion);
    ui();
    s.player={elapsed};
    return {
      update(changed){
        if(changed){
          silence();
          updateCursor(s.render(state.item,state.values).probe??.23);
        }else{
          cancelAnimationFrame(redraw);
          redraw=requestAnimationFrame(()=>{
            measure();
            if(live&&!live.before)try{start(false,true)}catch{unavailable()}
          });
        }
      },
      reset:silence,
      comparison(){
        if(live?.before||pending===true)silence();
        ui();measure();
      },
      deactivate:silence,
      dispose(){
        silence();context?.close();
        state.canvas.removeEventListener('click',point);
        document.removeEventListener('visibilitychange',visibility);
        document.removeEventListener('keydown',cancel);
        window.removeEventListener('pagehide',silence);
        media.removeEventListener('change',motion);
        delete s.player;
      },
      promptSettings(){
        return 'These synthetic illustrations last 2 seconds and use mono audio at 24 kHz with the sample peak trimmed to −18 dBFS. Preserve the target project’s delivery specification and match perceived loudness for listening tests.';
      }
    };
  }
  Object.assign(s,{mount,buffer});
})();
