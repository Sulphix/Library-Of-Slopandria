// Four small exercises in target acquisition, constrained motion and prediction.
// ViewBox coordinates are model units. All sampling stays inside the preview.
(() => {
  'use strict';
  const g=window.guide;
  const law=['MacKenzie · Fitts’ law, equation 17.6','https://www.yorku.ca/mack/hhci2018.html'];
  const tunnel=['Accot & Zhai · Beyond Fitts’ Law, CHI 1997','https://research.cs.vt.edu/ns/cs5724papers/2.humanperf.fitts.accot.beyondfitts.pdf'];
  const events=['W3C · Pointer Events Level 3','https://www.w3.org/TR/pointerevents3/'];
  const dimensions=[
    ['Distance',120,396,336,12,' u','Horizontal travel in diagram units.'],
    ['Width',16,112,64,4,' u','Size of the landing area or passage.']
  ];
  g.intent({
    id:'fitts-law',title:'Fitts’ law · target acquisition',
    why:'A distant, narrow target usually takes more effort to acquire. The Shannon formulation summarizes the starting distance D and the target width W in the direction of travel as log₂(1 + D/W).',
    watch:'Press Start, then land on the green strip. Narrow it and replay the same slightly inaccurate approach.',
    limit:'This is a nominal difficulty index in bits. It does not predict an individual’s time in milliseconds. A timing model needs comparable trials and fitted coefficients.',
    prompt:'Review important targets from their typical starting locations. Compare distance and width along the movement axis, preserve comfortable separation, and measure misses as well as time on actual devices.',
    refs:[law,['MacKenzie · Fitts’ law in HCI','https://www.yorku.ca/mack/hci1992.html']],
    note:['A point has a destination','This horizontal exercise uses center-to-center distance and the nominal width along that axis. Participants in a formal study can spread their endpoints differently. The replay offset is a constructed miss, independent of the difficulty index.','Double distance and width together. Compare the index with a trial where only the width changes.'],
    fields:[...dimensions,['Replay offset',-60,60,24,4,' u','Endpoint error along the direction of travel.']],
    mount:create('point')
  });
  g.intent({
    id:'steering-law',title:'Steering law · narrow paths',
    why:'A flyout can close halfway to a perfectly reachable item. Steering demands accuracy throughout the path. For a straight constant-width tunnel, the steering model uses length divided by width.',
    watch:'Start on the dot and trace the lane to the flag. Bring the lane edges closer until Replay touches the outside.',
    limit:'This straight corridor isolates one constraint. A widening triangle, a bend and a time-based grace period change the task. The ratio is not a time estimate.',
    prompt:'Check the full path to a submenu. Widen the passage or shorten the crossing without hiding adjacent commands. Test diagonal entry, reversals, keyboard navigation and a direct tap path.',
    refs:[tunnel,law],
    note:['A path constrains every sample','Accot and Zhai model steering through a straight tunnel with a term proportional to length over width. Here an excursion outside the lane counts even if the pointer returns to the endpoint. The lesson checks sampled positions, so a sparse input stream may miss brief excursions.','Keep the same endpoints and increase the bend in the replay. Check whether a successful landing also stayed in bounds.'],
    fields:[...dimensions,['Replay bend',0,84,24,4,' u','Maximum deviation from the center line.']],
    mount:create('steer')
  });
  g.intent({
    id:'axis-lock',title:'Directional locking · swipe or scroll?',
    why:'Early movement often mixes horizontal and vertical travel. A dead zone ignores the first few units. Once one axis leads by the chosen ratio, this example holds that decision until release to avoid switching mid-gesture.',
    watch:'Start a shallow diagonal and then turn sharply. Compare the actual path with the axis chosen near the start.',
    limit:'An early decision can trap a deliberate turn. This isolated surface models a recognizer. Native browser scroll arbitration also depends on touch-action and can cancel the application’s pointer stream.',
    prompt:'Separate horizontal carousel swipes from vertical page scrolling. Preserve native vertical scrolling and zoom, handle pointer cancellation, and offer previous and next buttons. Test ambiguous diagonals and reversals.',
    refs:[['Android Developers · Track movement and touch slop','https://developer.android.com/develop/ui/views/touch-and-input/gestures/movement'],events,['W3C · Alternatives to dragging','https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html']],
    note:['Wait for evidence before choosing an axis','The radius is the minimum movement. The ratio compares the absolute horizontal and vertical displacements since press. A diagonal can exceed the radius and still be undecided. These thresholds are illustrative, not platform constants.','Replay the same turn with a low and high ratio. Then try a nearly vertical stroke. Check that a new gesture always starts undecided.'],
    fields:[['Dead zone',0,60,16,2,' u','Motion ignored at the start.'],['Axis ratio',1,3,1.5,.1,'×','The stronger axis must lead by this factor.'],['Replay angle',0,90,25,5,'°','Zero starts horizontally. The trace then bends.']],
    mount:create('axis')
  });
  g.intent({
    id:'predictive-ink',title:'Predictive ink · latency compensation',
    why:'A delayed pen stroke can trail a moving hand. Extending the latest visible segment by a short time gives immediate visual feedback. Fresh measurements replace the provisional tail so an incorrect guess never becomes permanent ink.',
    watch:'Draw a sharp corner or replay the switchbacks. The dashed line projects from delayed samples. Look for overshoot at each turn.',
    limit:'This teaching model uses constant velocity and a simulated delay. It is not a device latency test or the browser’s native predictor. A stale prediction can be more distracting than a gap.',
    prompt:'Render measured pen samples separately from temporary predictions. Discard provisional points whenever real data arrives, commit only measured positions, and test sudden stops, corners and cancellation.',
    refs:[['Android Developers · Motion prediction','https://developer.android.com/develop/ui/views/touch-and-input/stylus-input/advanced-stylus-features'],events],
    note:['Render a guess, save a measurement','The projected point is the newest visible sample plus estimated velocity times the horizon. Velocity uses a recent window of measured points. The overlay compares the projection with the present input, which the simulated renderer has not seen yet. The vector is capped at 130 diagram units to keep extreme moves readable.','Match the horizon to the simulated delay, then double it. Compare the remaining gap on straight runs and at turns. After release check that only the measured trail remains.'],
    fields:[['Simulated delay',0,180,90,10,' ms','How far the rendered trail lags behind.'],['Forecast horizon',0,220,90,10,' ms','How far ahead to project. Set zero for no prediction.'],['Velocity window',10,140,40,10,' ms','Longer windows smooth noise but respond slowly to turns.']],
    mount:create('ink')
  });

  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const circle=(p,r,fill)=>`<circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${fill}" stroke="white" stroke-width="2"/>`;
  const line=(points,color,width,dash='')=>`<polyline points="${points.map(p=>p.x+','+p.y).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${dash}"/>`;
  const violet='#6451d8',green='#155747',orange='#b64913';
  const spot=(x,y,t=0)=>({x,y,t});
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const caption=(x,y,str)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#22443c" font-size="17" font-weight="600">${str}</text>`;
  function create(mode){
    return ({root,values,uid})=>{
      const ink=mode==='ink',axis=mode==='axis',steer=mode==='steer',point=mode==='point';
      const start=axis?spot(250,158):spot(70,132);
      const hint=ink?'Draw in the grid. Purple is measured ink, orange is a temporary projection.':
        axis?'Drag from anywhere in the grid. For a single tap, choose Start first. Purple shows the chosen axis.':
        steer?'Start at A and stay inside the lane until B. Use Replay for a fixed path.':
        'Select Start, then click or tap the green target. The last press sets the result.';
      root.innerHTML=`<div class="ix-motion">
        <div class="ix-board"><svg tabindex="0" role="application" aria-label="Interactive motion plot" aria-describedby="${uid}help" viewBox="0 0 560 266"></svg></div>
        <div class="ix-readout ix-debug"></div>
        <p role="status"></p><div class="im-actions"><button>Start</button><button>Finish</button></div>
        <p id="${uid}help">${hint} Keyboard controls use arrows to move, Enter to start or finish and Escape to cancel.</p>
        </div>`;
      const svg=root.querySelector('svg'),stats=root.querySelector('.ix-readout'),msg=root.querySelector('[role=status]');
      const [begin,end]=root.querySelectorAll('button');
      let trace=[],key={...start},phase='sample',pointer=null,frame=0,origin=0,elapsed=0;
      function demo(ms){
        const u=Math.min(1,ms/2600),[d,,error]=values;
        if(ink){
          const vertices=[[42,198],[138,54],[230,197],[334,44],[423,199],[520,74]];
          const j=Math.min(4,Math.floor(u*5)),f=u*5-j;
          return spot(...vertices[j].map((a,i)=>a+(vertices[j+1][i]-a)*f),ms);
        }
        if(axis){
          const theta=error*Math.PI/180,r=94*Math.min(1,2*u);
          return spot(start.x+r*Math.cos(theta)+100*Math.max(0,2*u-1),start.y-r*Math.sin(theta)+90*Math.max(0,2*u-1),ms);
        }
        return spot(start.x+(d+(point?error:0))*u,start.y+(steer?error*Math.sin(Math.PI*u):32*Math.sin(Math.PI*u)),ms);
      }
      function sample(ms){
        trace=[];
        for(let t=0;t<ms;t+=10)trace.push(demo(t));
        trace.push(demo(ms));
      }
      function draw(){
        const [a,b,c]=values,p=trace.at(-1),first=trace[0];
        let art='',overlay='',info='',status='';
        const final=phase==='done'||(phase==='sample'&&!ink);
        if(point||steer){
          const x=start.x+a,y=start.y;
          const missed=steer?trace.find(q=>q.x>=start.x&&q.x<=x&&Math.abs(q.y-y)>b/2):null;
          const hit=steer?!missed&&p.x>=x&&Math.abs(p.y-y)<=b/2:Math.abs(p.x-x)<=b/2&&Math.abs(p.y-y)<=65;
          art=steer?`<rect x="${start.x}" y="${y-b/2}" width="${a}" height="${b}" fill="#dbece5" stroke="${green}" stroke-width="2"/><path stroke="${green}" stroke-width="6" d="M${x} ${y-b/2}v${b}"/>`:
            `<rect x="${x-b/2}" y="${y-65}" width="${b}" height="130" rx="3" fill="#b9e6d3" stroke="${green}" stroke-width="2"/>`;
          art+=circle(start,21,green)+caption(start.x,46,'A · Start')+caption(x,46,'B · Target');
          overlay=line([start,spot(x,y)],green,1.5,'5 5')+line(trace,violet,3);
          if(missed)overlay+=circle(missed,8,orange);
          overlay+=caption((start.x+x)/2,244,a+' u');
          const score=steer?a/b:Math.log2(1+a/b);
          info=`<b>${steer?'L / W':'log₂(1 + D/W)'} = ${score.toFixed(2)}${steer?'':' bits'}</b><span>Width ${b} u</span><span>${steer?'Bend':'Offset'} ${c} u</span>`;
          status=missed?'Left the lane':final?(hit?'Target reached':'Missed target'):steer?'Stay inside the lane':'Aim for the green strip';
        }else if(axis){
          let lock=null;
          for(const q of trace){
            const dx=Math.abs(q.x-first.x),dy=Math.abs(q.y-first.y);
            if(dist(first,q)<a||dx+dy===0)continue;
            if(dx>=b*dy){lock='Horizontal';break}
            if(dy>=b*dx){lock='Vertical';break}
          }
          const output=lock==='Vertical'?spot(first.x,p.y):lock?spot(p.x,first.y):first;
          for(const k of [-1,1]){
            const h=320*k,w=320/b;
            overlay+=`<path fill="#ede9ff" d="M${first.x} ${first.y} l${h} ${w} v${-2*w}Z"/><path fill="#d5efe4" d="M${first.x} ${first.y} l${w} ${h} h${-2*w}Z"/>`;
          }
          overlay+=`<circle cx="${first.x}" cy="${first.y}" r="${a}" fill="#fff" stroke="${green}" stroke-width="2" stroke-dasharray="4 3"/>`+line(trace,orange,3,'5 5');
          art=line([first,output],violet,5)+circle(output,10,violet);
          info=`<b>Δx ${Math.round(p.x-first.x)} · Δy ${Math.round(p.y-first.y)}</b><span>Radius ${a} u</span><span>Ratio ${b}×</span><span>Replay ${c}°</span>`;
          status=lock?lock+' locked':'Undecided';
        }else{
          const visible=trace.filter(q=>q.t<=elapsed-a);
          const tip=visible.at(-1)||first;
          const old=visible.find(q=>q.t>=tip.t-c)||first;
          const scale=final||old.t===tip.t||elapsed-tip.t>a+45?0:Math.min(b/(tip.t-old.t),130/Math.max(.01,dist(old,tip)));
          const guess=spot(tip.x+(tip.x-old.x)*scale,tip.y+(tip.y-old.y)*scale);
          art=line(final?trace:visible,violet,5)+line([tip,guess],orange,4,'7 5');
          overlay=line([guess,p],green,2,'3 4')+circle(guess,7,orange)+circle(tip,6,violet);
          info=`<b>Tip gap ${Math.round(dist(guess,p))} u</b><span>Delay ${a} ms</span><span>Horizon ${b} ms</span><span>Window ${c} ms</span>`;
          status=final?'Measured trail only':'Temporary forecast';
        }
        svg.innerHTML=(axis?'':'<g>'+art+'</g>')+'<g class="ix-debug">'+overlay+'</g>'+(axis?art:'')+circle(p,7,'#162e29');
        stats.innerHTML=info;
        const label=(phase==='sample'?'Example · ':phase==='replay'?'Replay · ':'')+status;
        if(msg.textContent!==label)msg.textContent=label;
        end.disabled=phase!=='live';
      }
      function stop(){
        cancelAnimationFrame(frame);
        if(pointer!=null && svg.hasPointerCapture(pointer))svg.releasePointerCapture(pointer);
        pointer=null;
      }
      function example(){stop();phase='sample';elapsed=ink?1100:2600;sample(elapsed);draw()}
      function loop(now){
        elapsed=Math.max(0,now-origin);
        if(phase==='replay'){
          sample(Math.min(elapsed,2600));
          if(elapsed>=2600+(ink?values[0]:0))phase='done';
        }else if(phase==='settling'&&elapsed>=trace.at(-1).t+values[0])phase='done';
        draw();
        if(phase==='replay'||phase==='settling'||(ink&&phase==='live'&&elapsed<trace.at(-1).t+values[0]+60))frame=requestAnimationFrame(loop);
      }
      function startAt(q){
        stop();origin=performance.now();elapsed=0;phase='live';key={...q,t:0};trace=[key];draw();
      }
      function move(q){
        if(phase!=='live')return;
        elapsed=performance.now()-origin;
        key={...q,t:elapsed};
        trace.push(key);
        draw();
        if(ink){cancelAnimationFrame(frame);frame=requestAnimationFrame(loop)}
      }
      function finish(){
        stop();phase=ink?'settling':'done';loop(performance.now());
      }
      function local(e){
        const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
        return spot(clamp(pt.x,0,560),clamp(pt.y,0,266));
      }
      svg.onpointerdown=e=>{
        if(e.button!==0||pointer!=null)return;
        const q=local(e);
        if(phase!=='live'){
          if((point||steer)&&dist(q,start)>35){msg.textContent='Select Start first.';return}
          startAt(axis||ink?q:start);
        }
        pointer=e.pointerId;svg.setPointerCapture(pointer);move(q);
      };
      svg.onpointermove=e=>{
        if(phase!=='live')return;
        if(e.pointerId===pointer)move(local(e));
        else if(pointer==null&&e.pointerType==='mouse'&&(point||steer)){
          const q=local(e);
          if(steer&&trace.length===1&&dist(q,start)>25)return;
          move(q);
        }
      };
      svg.onpointerup=e=>{
        if(pointer!==e.pointerId)return;
        move(local(e));pointer=null;
        if((point||steer)&&dist(start,key)<35)return;
        finish();
      };
      svg.onlostpointercapture=svg.onpointercancel=e=>{if(pointer===e.pointerId)example()};
      begin.onclick=()=>{startAt(start);svg.focus({preventScroll:true})};
      end.onclick=finish;
      svg.onkeydown=e=>{
        if(e.key==='Escape'){e.stopPropagation();example();return}
        if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)phase==='live'?finish():startAt(start);return}
        const step=e.shiftKey?24:6;
        const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
        if(!dir)return;
        e.preventDefault();
        if(phase!=='live')startAt(start);
        move(spot(clamp(key.x+dir[0]*step,0,560),clamp(key.y+dir[1]*step,0,266)));
      };
      example();
      return {
        update(v){values=v;if(phase==='sample'||phase==='done')example();else draw()},
        replay(){stop();phase='replay';origin=performance.now();loop(origin)},
        dispose:stop
      };
    };
  }
  g.intentCSS(`
    .ix-motion .ix-board{overflow:hidden;background-color:#fff;background-image:radial-gradient(#d5deda 1px,transparent 1px);background-size:16px 16px}
    .ix-motion svg{display:block;width:100%;height:clamp(170px,41cqw,310px);touch-action:none;cursor:crosshair;user-select:none}
    .ix-motion svg:focus-visible{outline-offset:-4px}
    .ix-motion [role=status]{font-weight:650;margin:12px 0;color:#155747}
    .ix-motion .im-actions{display:flex;gap:8px}
    .ix-motion p:last-child{font-size:13px;color:#425950;margin-top:12px}
  `);
})();
