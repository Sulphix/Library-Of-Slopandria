// Input labs use world units on an SVG stage. Only this bounded stage captures
// direct manipulation. All traces are transient and discarded when unmounted.
(() => {
'use strict';
const g=window.guide;
const {button,clamp,stop,esc}=g.workshop;
const palette={ink:'#153731',green:'#116658',amber:'#b85228',violet:'#6040bc',fog:'#d9e7df'};
const line=(a,b,color,width=2,dash='')=>`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}"/>`;
const disk=(x,y,r,fill,stroke='none',width=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const rect=(x,y,w,h,fill,stroke='none',r=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const label=(x,y,txt,color=palette.ink,size=16,align='middle')=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="${align}" dominant-baseline="middle">${esc(txt)}</text>`;
const path=(dots,color=palette.amber,w=2,dash='')=>`<polyline points="${dots.map(d=>d.x+','+d.y).join(' ')}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${dash}"/>`;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const trace=(...values)=>values.map(([t,x,y,phase='move',pressure=.5,tilt=0])=>({t,x,y,phase,pressure,tilt,device:'sample'}));
const point=(x,y)=>({x,y});
function practice({sample,help,view,start=point(200,114),initial=1,hold=false,multi=0,tail=0,...lesson}){
  g.intent({...lesson,mount:({root,uid,values,before})=>{
    root.innerHTML=`<div class="ix-board wx-board">
      <svg viewBox="0 0 400 228" tabindex="0" role="application" aria-label="${esc(lesson.title)}" aria-describedby="${uid}help"></svg>
      </div>
      <div class="ix-debug wx-trace"></div><p role="status" aria-atomic="true"></p>
      <div class="wx-scrub"><label for="${uid}time">Sample</label><input id="${uid}time" type="range" min="0" step="1"><output></output></div>
      <div class="wx-keys">${button('press','Press')}${button('release','Release')}${button('cancel','Cancel')}</div>
      <p>${esc(help)}</p>
      <small id="${uid}help">Use arrow keys to position the dot. Shift moves one unit. Space starts or ends a press. Escape cancels. Drag here or scrub the sample to inspect a different time.</small>`;
    const one=q=>root.querySelector(q);
    const stage=one('svg'),inspector=one('.wx-trace'),status=one('[role=status]'),scrub=one('input'),readout=one('output');
    const end=sample.at(-1).t+tail;
    let active=false,down=false,device=null,points=[],probe={...start},clock=Math.round(initial*end),origin=0,raf=0,replaying=false;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let disposed=false;
    scrub.max=end;
    function draw(){
      if(disposed)return;
      const history=active?points:sample.filter(p=>p.t<=clock);
      const last=history.at(-1)||sample[0],cancel=last.phase==='cancel';
      const cursor=active?probe:last;
      const pressed=!cancel&&last.phase!=='up'&&last.phase!=='idle';
      const model=view(values,history.length?history:[sample[0]],clock,{last,pressed,cancel,active,cursor});
      const pointer=disk(cursor.x,cursor.y,pressed?6:4,cancel?'#9d2f15':palette.ink,'white',2);
      stage.innerHTML=model.shape+`<g class="ix-debug">${model.debug||''}</g>`+pointer;
      inspector.textContent=model.trace;
      const summary=cancel?'Canceled · nothing applied':model.message;
      if(status.textContent!==summary)status.textContent=summary;
      readout.textContent=(active?'Live · ':'')+Math.round(clock)+' ms';
      if(!active)scrub.value=clock;
      scrub.setAttribute('aria-valuetext',active?'Move to restore sample':Math.round(clock)+' milliseconds');
    }
    function halt(){cancelAnimationFrame(raf);raf=0;replaying=false}
    function frame(){
      if(disposed)return;
      const now=performance.now()-origin;
      clock=replaying?Math.min(end,now):down?now:Math.min(points.at(-1).t+tail,now);
      draw();
      if(replaying?clock<end:down&&hold||!down&&clock<points.at(-1).t+tail)raf=requestAnimationFrame(frame);
      else halt();
    }
    function sampleAt(time){
      halt();active=down=false;device=null;clock=time;
      const last=sample.filter(p=>p.t<=clock).at(-1)||sample[0];
      probe=point(last.x,last.y);draw();
    }
    function replay(){
      sampleAt(reduced.matches?end:0);
      if(!reduced.matches){replaying=true;origin=performance.now();raf=requestAnimationFrame(frame)}
    }
    function record(phase,pos=probe,extra={}){
      if(disposed||before)return;
      if(phase==='down'){
        halt();
        const now=performance.now();
        if(!active||!multi||points.length===0||points.at(-1).phase!=='up'||now-origin-points.at(-1).t>multi||points.filter(p=>p.phase==='down').length>=2){
          points=[];origin=now;
        }
        active=down=true;
      }
      if(!active||!down)return;
      clock=performance.now()-origin;probe={...pos};
      points.push({...probe,phase,t:clock,pressure:.5,tilt:0,device:'keys',...extra});
      if(points.length>900)points.splice(1,1);
      if(phase==='up'||phase==='cancel'){halt();down=false;device=null}
      if(!raf&&(hold&&down||tail&&phase==='up'))raf=requestAnimationFrame(frame);
      draw();
    }
    function locate(e){
      const b=stage.getBoundingClientRect();
      return point(clamp((e.clientX-b.left)*400/b.width,0,400),clamp((e.clientY-b.top)*228/b.height,0,228));
    }
    const sensors=e=>({pressure:e.pressure,tilt:e.tiltX||0,device:e.pointerType||'pointer'});
    const begin=()=>{if(!down)record('down')},finish=()=>{if(down)record('up')},cancel=()=>{if(down)record('cancel');else sampleAt(0)};
    stage.onpointerdown=e=>{
      if(down||e.button!==0||before)return;
      e.preventDefault();device=e.pointerId;stage.setPointerCapture(device);stage.focus({preventScroll:true});
      record('down',locate(e),sensors(e));
    };
    stage.onpointermove=e=>{
      if(!down||device!==e.pointerId)return;
      const buffered=e.getCoalescedEvents?.()||[];
      // Capture the browser's real raw points when available, retaining group
      // boundaries for the coalescing study. Repaint only once per delivery.
      const packets=buffered.length?buffered:[e];
      const now=performance.now()-origin;
      for(const [i,p] of packets.entries()){
        probe=locate(p);
        points.push({...probe,...sensors(p),t:Math.max(points.at(-1).t,now-(e.timeStamp-p.timeStamp)),phase:'move',delivered:i===packets.length-1});
      }
      if(points.length>900)points.splice(1,points.length-900);
      clock=now;draw();
    };
    stage.onpointerup=e=>{if(device===e.pointerId)record('up',locate(e),sensors(e))};
    stage.onpointercancel=stage.onlostpointercapture=e=>{if(device===e.pointerId)record('cancel')};
    stage.oncontextmenu=e=>e.preventDefault();
    stage.onkeydown=e=>{
      if(e.altKey||e.ctrlKey||e.metaKey)return;
      if(e.key==='Escape'){stop(e);cancel();return}
      if(e.key===' '){stop(e);if(!e.repeat)(down?finish:begin)();return}
      const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
      if(!delta)return;
      stop(e);
      if(replaying)sampleAt(clock);
      const step=e.shiftKey?1:10;
      probe=point(clamp(probe.x+delta[0]*step,0,400),clamp(probe.y+delta[1]*step,0,228));
      if(down)record('move');
      else{
        halt();clock=0;active=true;points=[{...probe,t:0,phase:'idle',pressure:.5,tilt:0,device:'keys'}];draw();
      }
    };
    one('[data-do=press]').onclick=begin;one('[data-do=release]').onclick=finish;one('[data-do=cancel]').onclick=cancel;
    scrub.oninput=()=>sampleAt(+scrub.value);
    draw();
    return {replay,update(next){values=next;draw()},dispose(){disposed=true;halt()}};
  }});
}
g.workshop.pointer={practice,trace,line,disk,rect,label,path,point,distance,palette};
})();
