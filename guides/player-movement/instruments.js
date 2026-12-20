(() => {
  'use strict';
  const g=window.guide;
  const {course,dt,clamp,pad,deg}=g.movement;
  g.movementTools=state=>{
    if(state.before)return {};
    const node=(name,css,text)=>{
      const elem=document.createElement(name);
      elem.className=css;
      if(text)elem.textContent=text;
      if(name==='button')elem.type='button';
      return elem;
    };
    const tools=state.tools;
    const value=node('span','movement-readout'),marks=node('div','movement-marks');
    const capture=node('button','duration-key','Hold to time a press');
    const measure=node('span','press-readout');
    measure.setAttribute('role','status');
    capture.setAttribute('aria-label','Hold with pointer, Space or Enter to set the press duration. The slider also works.');
    const detail=node('span','movement-detail');
    const steer=node('button','movement-steer','Steer the stick');
    const help=node('span','steer-help','Drag the gold input. With this button focused, press arrows to steer, Home to center or Escape to finish.');
    help.id='steer-help';
    steer.setAttribute('aria-describedby',help.id);
    tools.append(value,detail,marks,capture,measure,steer,help);
    let latest,recording;
    const canvas=state.canvas;
    let active=false,drag;
    function disarm(){
      if(drag!=null&&canvas.hasPointerCapture(drag))canvas.releasePointerCapture(drag);
      drag=null;
    }
    function steering(on){
      disarm();
      active=!!on;
      canvas.classList.toggle('steer',active);
      steer.setAttribute('aria-pressed',String(active));help.hidden=!active;
      if(active)seekStick();
    }
    function seekStick(){
      // The sweeping stick crosses its center heading at 0.75 seconds.
      const run=course(state.item,state.values);
      seek(Math.round((run.angle?.75:run.focus)/dt));
    }
    function setField(label,n){
      const idx=state.item.fields.findIndex(f=>f[0]===label);
      const slider=document.getElementById('slider'+idx);
      slider.value=n;
      if(+slider.value!==state.values[idx])slider.dispatchEvent(new Event('input',{bubbles:true}));
    }
    function drive(x,y){
      const run=course(state.item,state.values);
      if(run.square){
        setField('Horizontal',Math.round(100*x));
        setField('Vertical',Math.round(100*y));
      }else{
        const angle=Math.round(Math.atan2(y,x)/deg),length=Math.round(100*Math.hypot(x,y));
        if(length)setField(run.angle?'Center heading':'Direction',angle===-180?180:angle);
        setField('Stick reach',length);
      }
      seekStick();
    }
    function point(e){
      const b=canvas.getBoundingClientRect();
      return [((e.clientX-b.left)*720/b.width-pad.x)/pad.radius,(pad.y-(e.clientY-b.top)*460/b.height)/pad.radius];
    }
    canvas.onpointerdown=e=>{
      if(!active||!e.isPrimary||e.button!==0)return;
      const [x,y]=point(e);
      if(Math.max(Math.abs(x),Math.abs(y))>1.25)return;
      e.preventDefault();
      steer.focus({preventScroll:true});
      drag=e.pointerId;
      canvas.setPointerCapture(drag);
      drive(x,y);
    };
    canvas.onpointermove=e=>{if(e.pointerId===drag)drive(...point(e))};
    canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=disarm;
    steer.onclick=()=>steering(!active);
    steer.onkeydown=e=>{
      if(!active)return;
      const keys={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,-1],ArrowUp:[0,1]};
      if(!Object.hasOwn(keys,e.key)&&e.key!=='Home'&&e.key!=='Escape')return;
      e.preventDefault();e.stopPropagation();
      if(e.key==='Escape'){steering(false);return}
      if(e.key==='Home'){drive(0,0);return}
      const run=course(state.item,state.values);
      const p=run.points[Math.round((run.angle?.75:run.focus)/dt)];
      const [dx,dy]=keys[e.key],step=e.shiftKey?.01:.05;
      drive(p.x+dx*step,p.y+dy*step);
    };
    steering(false);
    const cancel=()=>{
      recording=null;
      capture.textContent='Hold to time a press';
    };
    const begin=()=>{
      if(recording!=null||!state.item.measure)return;
      recording=performance.now();capture.textContent='Release to set time';
      measure.textContent='';
    };
    function release(){
      if(recording==null)return;
      const elapsed=performance.now()-recording;
      const id=state.item.measure,field=state.item.fields[id],slider=document.getElementById('slider'+id);
      cancel();
      const [,min,max,,step]=field;
      const used=clamp(min+Math.round((elapsed-min)/step)*step,min,max);
      slider.value=used;
      slider.dispatchEvent(new Event('input',{bubbles:true}));
      measure.textContent='Held '+Math.round(elapsed)+' ms · using '+used+' ms';
      const run=course(state.item,state.values);
      seek(Math.round(run.focus/dt));
    }
    function seek(i){
      const scrub=document.getElementById('scrub');
      scrub.value=i;
      scrub.dispatchEvent(new Event('input',{bubbles:true}));
    }
    capture.addEventListener('keydown',e=>{
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();cancel();return}
      if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)begin()}
    });
    capture.addEventListener('keyup',e=>{
      if(e.key===' '||e.key==='Enter'){e.preventDefault();release()}
    });
    capture.onpointerdown=e=>{
      if(e.button!==0||!e.isPrimary)return;
      capture.setPointerCapture(e.pointerId);begin();
    };
    capture.onpointerup=e=>{if(e.isPrimary)release()};
    capture.onblur=capture.onpointercancel=capture.onlostpointercapture=cancel;
    window.addEventListener('blur',cancel);
    state.updateMeter=(text,i,summary)=>{
      if(text!==value.textContent)value.textContent=text;
      if(summary!==detail.textContent)detail.textContent=summary;
      for(const b of marks.children)b.classList.toggle('at-mark',+b.dataset.tick===i);
    };
    return {
      update(){
        const item=g.preview(state.item,state.values),run=course(item,state.values);
        if(item!==latest){cancel();latest=item;steering(false)}
        steer.hidden=run.kind!=='stick';
        capture.hidden=!item.measure;
        measure.textContent='';
        marks.replaceChildren();
        const unique=new Map();
        for(const [label,i] of run.marks)unique.set(i,unique.has(i)?unique.get(i)+' + '+label:label);
        for(const [i,label] of unique){
          const seconds=(i*dt).toFixed(2);
          const btn=node('button','movement-go',label+' · '+seconds);
          btn.dataset.tick=i;
          btn.setAttribute('aria-label',label+' · pause at '+seconds+' seconds');
          btn.onclick=()=>seek(i);
          marks.append(btn);
        }
        marks.hidden=!unique.size;
      },
      promptSettings(){
        const run=course(state.item,state.values);
        return 'Illustrative replay at 120 Hz · '+run.summary+'. Recheck these measurements in the target project.';
      },
      deactivate(){cancel();steering(false)},
      dispose(){
        cancel();steering(false);
        canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=null;
        window.removeEventListener('blur',cancel);
      }
    };
  };
})();
