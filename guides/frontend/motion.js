// Real browser timing effects. All examples start paused, including reduced motion.
// A pinned comparison follows the transport only while this chapter is active.
(() => {
  const g=window.guide;
  const {study,css,mdn,art,px}=g.shop;
  const animate=mdn('Element.animate and keyframes','API/Element/animate');
  const current=mdn('Seeking a paused animation','API/Animation/currentTime');
  const frameList={transform:['translateX(0px)','translateX(280px)']};
  const travel=280;
  function motionStudy({options,controls=[],defaults=[],at=36,...data}){
    let peer;
    const preset=v=>{
      const [,progress,duration]=v;
      const timing={duration,fill:'both',...options(v)};
      const total=(timing.delay||0)+duration*(timing.iterations||1)+(timing.endDelay||0);
      return {timing,total,sample:Math.round(total*progress/100)};
    };
    study({
      ...data,links:[...data.links,animate,current],
      controls:['Sample time/0 100 1/%/Position across the whole example, including any delays. Play runs from the beginning.','Cycle time/600 2000 100/ ms',...controls],
      defaults:[at,1200,...defaults],
      lang:'js',
      recipe(v){
        const {timing,sample}=preset(v);
        return `marker.style.transform = "translateX(140px)";
const move = marker.animate({
  transform: ["translateX(0px)", "translateX(280px)"]
}, ${JSON.stringify(timing)});
move.pause();
move.currentTime = ${sample};`;
      },
      page(v){
        const {timing,total,sample}=preset(v);
        const delay=timing.delay||0;
        const activeEnd=total-(timing.endDelay||0);
        const supported=typeof Element.prototype.animate==='function';
        return {
          w:436,unsupported:!supported&&'This browser needs the Web Animations API to play and measure this example.',
          html:`<div class="desk">
            <div class="sample-title">${data.rows[v[0]][1]} · starts paused</div>
            <div class="track"><div class="ruler">
              <i class="tick start"></i><i class="tick end"></i><i class="tick midpoint"></i>
              <div class="marker">${art(0)}</div></div></div>
            <div class="axis"><span>0</span><span>Rest · 140</span><span>280 px</span></div>
            <div class="clock" aria-hidden="true"><div class="elapsed"></div></div>
            <p class="reading"></p>
            <div class="transport"><button class="toggle">Play</button><button class="seek">Return to sample</button></div>
            <p class="shop-tip">Scrub with Sample time. The bar shows elapsed time. The pot shows distance.</p>
          </div>`,
          css:`& .track{border-radius:8px;background:#dfe9df;padding:0 60px}
            & .ruler{position:relative;width:${travel}px;height:108px;display:grid;align-items:center}
            & .tick{width:0;height:100%;position:absolute;top:0;border-left:2px solid #347562}
            & .end{left:100%}& .midpoint{left:50%;border-left-style:dashed}
            & .marker{width:76px;margin-left:-38px;position:relative;transform:translateX(140px)}
            & .axis{display:grid;grid-template-columns:repeat(3,120px);justify-content:space-between;font-size:14px;text-align:center;padding:6px 0}
            & .clock{border-radius:6px;background:#dcc9b4;overflow:hidden}
            & .elapsed{height:8px;background:#15584e}
            & .reading{font:600 15px/1.5 system-ui;margin:9px 0;font-variant-numeric:tabular-nums}
            & .transport{display:flex;gap:12px}& .seek{background:#e8dfd3;color:#144f45}`,
          mount({find,before,report,page}){
            const pot=find('.marker'),button=find('.toggle'),seek=find('.seek');
            const line=find('.reading'),bar=find('.elapsed');
            if(!supported){
              button.disabled=seek.disabled=true;
              return ()=>report('Static resting position');
            }
            const animation=pot.animate(frameList,timing);
            let raf=0,mode='Play',alive=true;
            const measure=()=>{
              if(!alive||!page.isConnected)return;
              const time=Math.round(animation.currentTime||0);
              const x=new DOMMatrixReadOnly(getComputedStyle(pot).transform).m41;
              const phase=time<delay?'Delay':time>=activeEnd?'After':timing.iterations?'Cycle '+(1+Math.floor((time-delay)/timing.duration)):'Moving';
              line.textContent=`${time} / ${total} ms · ${phase} · ${px(x)}`;
              bar.style.width=100*time/total+'%';
              if(mode!=='Pause')report('Time '+time+' ms',phase,'Position '+px(x));
            };
            const tick=()=>{
              if(!alive||mode!=='Pause')return;
              if(animation.playState==='finished')button.textContent=mode='Replay';
              measure();
              if(mode==='Pause')raf=requestAnimationFrame(tick);
            };
            const act=action=>{
              if(!alive)return;
              cancelAnimationFrame(raf);
              if(action==='sample'||action==='Pause'){
                animation.pause();
                if(action==='sample')animation.currentTime=sample;
                button.textContent=mode=action==='sample'?'Play':'Resume';
                measure();
              }else{
                if(action!=='Resume')animation.currentTime=0;
                animation.play();
                button.textContent=mode='Pause';
                tick();
              }
            };
            if(before)peer=act;
            const sync=action=>{
              if(!before&&g.baseline()?.item.group===data.group)peer?.(action);
              act(action);
            };
            button.onclick=()=>sync(mode);
            seek.onclick=()=>sync('sample');
            act('sample');
            return {measure,cancel(){
              if(!alive)return;
              alive=false;
              if(peer===act)peer=null;
              cancelAnimationFrame(raf);animation.cancel();
            }};
          }
        };
      }
    });
  }
  const curves=['linear','ease-in','ease-out','ease-in-out','cubic-bezier(.25,1.45,.42,1)'];
  motionStudy({
    group:'Timing curves',question:'Why does the same slide feel slow to start or overshoot the target?',
    links:[mdn('Easing functions','CSS/Reference/Values/easing-function'),mdn('Bézier controls and overshoot','CSS/Reference/Values/easing-function/cubic-bezier')],
    heading:'A curve turns elapsed time into distance',
    evidence:'These samples share two transform keyframes and a 280 px trip. A timing function maps the fraction of time to the fraction of travel. Linear gives a constant rate. A cubic Bézier curve can output values beyond one when a control point lies high enough. A translation can display that excess. A property with a capped range can hide it.',
    experiment:'Set Sample time to 36% and compare all five positions. Move through the second half slowly. Watch the pot cross the right tick on the overshoot curve. Play twice with different cycle lengths and compare the same percentage again.',
    rows:[
      ['linear-easing','Linear travel','Equal time intervals cover equal distances. That makes a timeline easy to follow against a clock.','Starting and stopping at full speed can feel abrupt on a large panel.','At one quarter of the time the pot should be 70 px along.','Move the marker at a constant rate. Preserve endpoints and duration. Verify quarter positions while paused and provide a low-motion alternative.'],
      ['ease-in','Ease in','The marker covers little distance at first and accelerates as it approaches the end. This can suit an object exiting the view.','A visible hard stop after acceleration can feel abrupt.','Compare the 25% position with the 75% position.','Accelerate the outgoing element. Preserve its final position and current duration. Verify the starting response and the last visible frame.'],
      ['ease-out','Ease out','Fast early movement makes the direction clear quickly. Deceleration allows a visible object to settle near its goal.','A long tail can delay access to a control if input waits for completion.','At 25% the pot is already well past the linear position.','Ease the incoming card into its final slot. Preserve layout and immediate control access. Verify the early position and the reduced-motion version.'],
      ['ease-both','Ease in and out','Slower endpoints move most of the travel into the middle. Both the start and the stop are visible.','At exactly half time this symmetric curve can look identical to constant motion.','Compare at 20%, 50% and 80% with the linear run.','Ease both ends of a position change. Keep the path and duration. Check the first and final fifths beside a linear reference.'],
      ['overshoot-curve','Bézier overshoot','A high control point carries the marker beyond its endpoint before it settles back onto the tick.','The extra distance can cross a neighboring control or a clipping edge.','Look at the sign of the excess beyond 280 px near two thirds of the time.','Use a bounded overshooting transform for the marker. Preserve its resting location and reduce motion on request. Measure the greatest excursion and check nearby targets.']
    ],
    options:([m])=>({easing:curves[m]})
  });
  const jumps=['jump-start','jump-end','jump-none','jump-both'];
  motionStudy({
    group:'Stepped motion',question:'Why does my frame sequence skip the first pose or show the last one too soon?',
    controls:['Intervals/2 10 1'],defaults:[4],at:39,
    links:[mdn('Steps and endpoint jumps','CSS/Reference/Values/easing-function/steps'),mdn('Discrete timing functions','CSS/Reference/Values/easing-function')],
    heading:'The number of jumps depends on the boundaries',
    evidence:'With N equal time intervals, jump-start and jump-end each have N jumps including one endpoint. Jump-none keeps both endpoint poses for a full interval and distributes the distance over N minus one jumps. Jump-both divides the distance into N plus one jumps. The demo holds the final result after the active time.',
    experiment:'Set four intervals. Scrub from 0% to 1%, 24%, 25%, 99% and 100%. Count the equal-distance jumps, including jumps at either endpoint. Then play more slowly with a longer cycle.',
    rows:[
      ['step-start','Jump at start','The first change takes effect immediately. With four intervals the initial displayed position is already a quarter of the trip.','A frame at zero can be skipped entirely.','Compare the positions at 0% and 1%. Both should be 70 px with four intervals.','Advance one step at the start of each interval. Preserve total timing. Verify the first image and confirm no frame extends past the sequence.'],
      ['step-end','Jump at end','Each position holds until the interval ends, so the first frame remains visible for the first beat.','The final frame may appear only at completion. A looping sequence can restart immediately.','Compare 99% and 100% and check for the final jump.','Hold each frame until its interval ends. Keep the frame rate and bounds. Check first, last and loop transition separately.'],
      ['step-none','Hold both poses','Keeping both endpoints visible removes the jumps at the boundaries. Four intervals spread the trip over three jumps.','This requires at least two intervals. Using the interval count as the distance divisor would misplace the frames.','At four intervals the marker reaches the destination at 75%.','Give the first and last poses a full hold with jump-none. Preserve duration. Verify that every interior position uses the correct spacing.'],
      ['step-both','Jump at both ends','An extra division creates an immediate first jump and a final change at completion. The interior plateaus become closer.','Neither endpoint receives a full hold during the active interval.','With four intervals compare 0%, 99% and 100% for positions 56, 224 and 280 px.','Use jump-both when both boundaries need an immediate change. Keep the timing. Count interior plateaus and verify endpoint behavior during replay.']
    ],
    options:([m,t,d,n])=>({easing:`steps(${n}, ${jumps[m]})`})
  });

})();
