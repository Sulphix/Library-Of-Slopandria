// The same trail chooser supports four different models of pointer movement.
// Replay feeds timestamped positions to the live model. No input leaves the page.
(() => {
  'use strict';
  const g=window.guide;
  const flyout=['WAI · Fly-out menus','https://www.w3.org/WAI/tutorials/menus/flyout/'];
  const hover=['WCAG 2.2 · Content on hover or focus','https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html'];
  const floating=['Floating UI · Rest, delays and safe polygons','https://floating-ui.com/docs/usehover'];
  const andrei=['Andrei · Reading between the clicks','https://andrei.blog/inferring-user-intention/'];
  const topics=[
    {
      id:'safety-cones',title:'Safety cones · safe triangles',
      why:'A diagonal trip to a flyout can cross another row and replace the very choices you were aiming for. A safety cone protects the route from the departure point to the near corners of the open panel. Inside it, a crossed row has to wait.',
      watch:'From Coast, move diagonally down to Pier. Cross a neighboring row inside the shaded triangle, then try with protection off.',
      limit:'A broad cone can trap someone who meant to switch rows. Here moving back, leaving the triangle or running out of grace lets the other row open. A tap or key press takes priority.',
      prompt:'Keep the active flyout open during diagonal travel. Fit a temporary triangle to its actual near edge, release on reversal or timeout and let explicit activation win. Test a diagonal crossing, a deliberate row change and a flipped menu.',
      fields:[
        ['Protection',0,1,1,1,'','Compare immediate switching with geometric protection.',['Off','On']],
        ['Edge padding',-60,60,8,2,'px','Extend both ends of the panel edge. Negative values shrink the safe area.'],
        ['Grace period',0,1000,550,25,' ms','Maximum hold after leaving the active row.'],
        ['Panel gap',6,54,24,2,'px','Change the distance to the live flyout.']
      ],
      refs:[andrei,['Ben Kamens · Breaking down Amazon’s mega dropdown','https://bjk5.com/post/44698559168/breaking-down-amazons-mega-dropdown'],floating,hover],
      note:['What should happen when you cross a row?',
        'Kamens describes checking the next position against a triangle that follows the cursor. Floating UI also supports a polygon buffer. This variant freezes the last point in the active row and checks horizontal progress and a time limit. Its drawing is transparent to clicks. In production, recompute the near edge after layout changes and account for the opening direction.',
        'Replay once with protection off and once with it on. Check which list is open at the far end. Next stop over a neighbor until grace expires and try activating that row directly.']
    },
    {
      id:'hover-intent',title:'Hover intent · detect a pause',
      why:'Passing over a row should not always open it. This detector compares two pointer positions at regular intervals. A small displacement suggests a pause, even if the pointer is still moving a little.',
      watch:'Sweep across the rows, then rest on Woods. Each ring marks how far the pointer can move from the last sample and still count as quiet.',
      limit:'A fast loop ending near its starting point can look like a pause. A strict threshold can also reject genuine interest from someone with tremor. Keep click, touch and keyboard access independent of steadiness.',
      prompt:'Suppress flyouts on quick passes. Compare straight-line pointer displacement at a regular interval, cancel on row exit and allow explicit activation immediately. Test a stop, a slow drift, a loop and shaky movement.',
      fields:[
        ['Allowed drift',1,40,8,1,'px','Maximum displacement per observation interval.'],
        ['Sample interval',50,350,150,25,' ms','Wait this long between position checks.'],
        ['Quiet intervals',1,4,2,1,'','Require consecutive quiet checks. A large move restarts the count.']
      ],
      refs:[['Brian Cherne · hoverIntent sampling and sensitivity','https://briancherne.github.io/jquery-hoverIntent/'],andrei,floating,flyout],
      note:['Distinguish a pause from a timer',
        'The hoverIntent plug-in polls straight-line displacement. This exercise adds a consecutive-check requirement. The earliest opening is the sample interval multiplied by the number of required checks. At the same drift limit a longer interval allows less sustained speed. The pointer trail shows movement the two endpoints can miss.',
        'Match the earliest opening time to a fixed hover delay. Keep moving within one row for that duration. Record which method opens, then repeat with a tiny circle.']
    },
    {
      id:'cursor-trajectory',title:'Cursor trajectory prediction',
      why:'A moving pointer hints at where it might go next. This example estimates velocity from recent samples, extends it forward in time and outlines a nearby destination. The dashed segment is a forecast. Only an explicit action chooses a trail.',
      watch:'Aim at Pier, then turn toward Dunes. Compare the projected cross with the real pointer. Replay shows the error from earlier forecasts.',
      limit:'A quick turn or a stop invalidates constant velocity. Long look-ahead times can overshoot the panel. Keep guesses advisory and allow every route to be chosen directly.',
      prompt:'Predict near-future pointer position from recent motion and preview a plausible destination without changing focus or selection. Suppress stale predictions after a pause. Compare forecast error on straight paths and reversals. Keep touch and keyboard selection direct.',
      fields:[
        ['Look ahead',40,500,220,20,' ms','How far into the future to extend the velocity.'],
        ['History window',40,320,120,20,' ms','Longer windows smooth small changes but lag during a turn.'],
        ['Target reach',0,72,20,2,'px','Maximum distance outside a trail button for a forecast to count.']
      ],
      refs:[['Pasqual & Wobbrock · Mouse pointing endpoint prediction, CHI 2014','https://faculty.washington.edu/wobbrock/pubs/chi-14.02.pdf'],['MDN · Predicted pointer events','https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/getPredictedEvents'],['Ben Kamens · Directional menu switching','https://bjk5.com/post/44698559168/breaking-down-amazons-mega-dropdown']],
      note:['Predict a position, then measure the miss',
        'Pasqual and Wobbrock studied predicting final endpoints from velocity templates. This simpler exercise predicts a point a fixed time ahead. It adds average velocity times look-ahead time to the current position. Error is the distance from an earlier estimate to the observed pointer at the forecast time. The nearest button to the forecast can be wrong even with a small miss.',
        'Increase the history window, replay the sudden turn and watch the forecast trail behind. Compare the error near the turn with the straight segment. A dashed line ending at the board edge means the projection continues outside.']
    },
    {
      id:'hover-delays',title:'Hover delays · open, switch and close',
      why:'Three timers answer different questions. An opening delay filters accidental visits. A switch delay protects the current choices during a brief crossing. A closing delay bridges a gap between the row and its panel.',
      watch:'Replay a short pass followed by a stop. The timer fills while waiting. Leave a row through the gap and return before the close timer expires.',
      limit:'A stationary user pays the entire opening delay. A long closing delay can hide other choices. Cancel stale timers and let a click, tap or key press bypass the wait.',
      prompt:'Separate opening, switching and closing delays. Cancel a pending switch on exit and cancel closing on panel entry. Preserve explicit activation and Escape. Compare accidental opens and time to reach a known item with pointer and keyboard.',
      fields:[
        ['First open',0,900,350,25,' ms','Wait on a row while the panel is closed.'],
        ['Change row',0,700,200,25,' ms','How long the new row must stay under the pointer.'],
        ['Close after exit',0,800,250,25,' ms','Keep the panel available during brief gaps.']
      ],
      refs:[['Baymard Institute · Hover delays in e-commerce navigation','https://baymard.com/blog/dropdown-menu-flickering-issue'],flyout,hover,['WAI APG · Disclosure navigation and Escape','https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/']],
      note:['Which timer caused the delay?',
        'Baymard recommends testing an opening delay of 300–500 ms for hover-based shopping navigation. WAI separately illustrates delaying closure for imprecise paths. Those are different events in different contexts. A delay alone does not ensure hover content is dismissible, reachable and persistent where required by WCAG.',
        'Set only the opening delay to zero and replay the pass. Restore it, then set only closing to zero. Watch whether you can reach the same submenu across the gap. Test Escape and activation by keyboard.']
    }
  ];

  const groups=['Coast','Woods','Hills','Lakes'];
  const trails=[['Bay','Dunes','Cliffs','Pier'],['Grove','Cedar','Oak','Fern'],['Ridge','Crag','Peak','Vale'],['Cove','Reed','Pond','Weir']];
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const pos=(x,y,t)=>({x,y,t});
  const point=p=>p.x+','+p.y;

  g.intentCSS(`
    .ix-menu .ix-board{--gap:26px;padding:0;display:grid;grid-template-columns:40% 1fr;column-gap:var(--gap);position:relative;overflow:hidden;background:#e6eeea}
    .ix-menu .im-list{display:grid;grid-template-rows:repeat(4,48px);background:white;min-width:0}
    .ix-menu .im-children{background:#fbfdfb;box-shadow:-5px 0 12px #164c4412}
    .ix-menu .im-list button{display:flex;width:100%;align-items:center;justify-content:space-between;margin:0;padding:5px 10%;background:none;color:#254940;border:0;border-bottom:1px solid #dae7e0;border-radius:0;font:600 14px/1.2 "Segoe UI",sans-serif}
    .ix-menu .im-list button:focus-visible{outline-offset:-4px}
    .ix-menu .im-list [aria-expanded=true]{background:#155747;color:white}
    .ix-menu .im-list button:hover:not([aria-expanded=true]){background:#edf5ee}
    .ix-menu .im-list button:after{content:'›';font-size:18px;opacity:.8}
    .ix-menu .im-children button:after{content:'↗';font-size:14px}
    .ix-menu .im-children button[aria-pressed=true]:after{content:'✓';color:#155747}
    .ix-menu .im-board-ink{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}
    .ix-menu .im-empty{display:grid;align-content:center;text-align:center;padding:6px;color:#496359;background:#f7fbf8;font-size:13px}
    .ix-menu .im-result{font:600 14px/1.4 "Segoe UI",sans-serif;color:#155747;margin-top:8px}
    .ix-menu .im-key{font:400 12px/1.5 "Segoe UI",sans-serif;color:#526660;margin:5px 0}
    .ix-menu .im-progress{height:5px;border-radius:4px;background:#d7dfdc;overflow:hidden;margin-top:6px}
    .ix-menu .im-progress>div{height:100%;background:#6451d8}
    .ix-menu .im-legend{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:12px;margin:6px 0}
    .ix-menu .im-legend span:before{content:'';display:inline-block;width:8px;height:8px;background:#c15a13;border-radius:50%;margin-right:5px}
    .ix-menu .im-legend span+span:before{background:#6451d8}
    @container (max-width:330px){.ix-menu .im-list button{font-size:12px;padding:4px 6px}}
  `);

  function mount(kind,{root,values,uid,before}){
    const cone=kind==='safety-cones', rest=kind==='hover-intent', forecast=kind==='cursor-trajectory', delay=kind==='hover-delays';
    const hint=forecast?'Move toward a trail, then turn. Click or tap a region to change the list.':'Hover or tap a region. Right arrow enters its trails. Escape closes.';
    const legend=cone?'Safe route':rest?'Drift limit':forecast?'Forecast':'Wait in progress';
    root.innerHTML=`<div class="ix-menu">
      <div class="im-key">${hint}</div>
      <div class="ix-board" role="group" aria-label="Sample trail chooser">
        <div class="im-list im-parents">${groups.map((name,i)=>`<button type="button" aria-controls="${uid}trails" aria-expanded="false" data-region="${i}">${name}</button>`).join('')}</div>
        <div class="im-list im-children" id="${uid}trails">${groups.map((_,i)=>`<button type="button" data-trail="${i}"></button>`).join('')}</div>
        <div class="im-empty" hidden>Choose a region</div>
        <svg class="im-board-ink ix-debug" aria-hidden="true"></svg>
      </div>
      <div class="im-result"></div>
      <div class="ix-debug im-debug">
        <div class="im-progress" ${forecast?'hidden':''}><div></div></div>
        <div class="im-legend"><span>Pointer path</span><span>${legend}</span></div>
        <div class="ix-readout"></div>
        <div class="im-key im-settings"></div>
      </div>
      <div class="wm-live" role="status"></div>
    </div>`;
    const get=selector=>root.querySelector(selector);
    const board=get('.ix-board'),ink=get('svg'),panel=get('.im-children'),placeholder=get('.im-empty');
    const parents=[...root.querySelectorAll('[data-region]')],children=[...root.querySelectorAll('[data-trail]')];
    const line=get('.im-result'),progress=get('.im-progress div'),readout=get('.ix-readout'),live=get('.wm-live');
    const settings=get('.im-settings');
    let cfg=values.slice(),w,h,edge,leftBound,rowH;
    let mode='sample',active,pending,origin,last,history,quiet,trail,guess,miss,reason,chosen,explicit;
    let frame=0,dead=false,lastRendered=-2;
    const pathColor='#c15a13',ghost='#6451d8';
    const name=()=>active<0?'Closed':groups[active];
    const row=p=>p.x>=0&&p.x<leftBound&&p.y>=0&&p.y<h?Math.floor(p.y/rowH):-1;
    const reached=p=>p.x>=edge&&p.x<w&&p.y>=0&&p.y<h;
    const sampleTime=cone?510:forecast?600:rest?710:365;

    function measure(){
      board.style.setProperty('--gap',(cone?cfg[3]:26)+'px');
      w=board.clientWidth||350;
      h=board.clientHeight||192;
      leftBound=w*.4;
      edge=leftBound+(cone?cfg[3]:26);
      rowH=h/4;
      ink.setAttribute('viewBox',`0 0 ${w} ${h}`);
      settings.textContent=topics.find(t=>t.id===kind).fields.map(([label,,,,,unit,,opts],i)=>label+' '+(opts?opts[cfg[i]]:cfg[i]+unit)).join(' · ');
    }
    function reset(){
      active=delay||rest?-1:0;pending=origin=last=guess=miss=chosen=null;history=[];trail=[];quiet=0;explicit=false;
      reason='Ready';
    }
    function open(index,message){
      if(active!==index)explicit=false;
      active=index;pending=origin=null;quiet=0;reason=message;
    }
    function record(p){
      trail.push(p);trail=trail.filter(q=>p.t-q.t<580);
      if(trail.length>95)trail.shift();
    }
    function inside(p){
      if(!origin || p.x<origin.x || p.x<last.x || p.x>=edge)return false;
      const ratio=(p.x-origin.x)/(edge-origin.x);
      return p.y>=origin.y+ratio*(-cfg[1]-origin.y)&&p.y<=origin.y+ratio*(h+cfg[1]-origin.y);
    }
    // Forecasts remain distinct from the pointer. Error is sampled at the
    // forecast horizon by interpolating between the two enclosing observations.
    function predict(p){
      if(last&&p.t-last.t>cfg[1]){history=[];trail=[p];guess=null;miss=null;reason='New sample'}
      history.push(p);
      const start=p.t-cfg[1];
      while(history.length>2 && history[1].t<=start)history.shift();
      let first=history[0];
      if(first.t<start&&history.length>1){
        const second=history[1],k=(start-first.t)/(second.t-first.t);
        first=pos(first.x+k*(second.x-first.x),first.y+k*(second.y-first.y),start);
      }
      const dt=p.t-first.t;
      if(dt<=0)return;
      const scale=cfg[0]/dt;
      guess=pos(p.x+(p.x-first.x)*scale,p.y+(p.y-first.y)*scale,p.t+cfg[0]);
      p.guess=guess;
      const target=trail.findLast(q=>q.guess&&q.guess.t<=p.t);
      if(target && p.t>last.t && target.guess.t>=last.t){
        const k=(target.guess.t-last.t)/(p.t-last.t);
        miss=distance(target.guess,{x:last.x+(p.x-last.x)*k,y:last.y+(p.y-last.y)*k});
      }
      reason='Projecting motion';
    }

    function expire(now,p){
      if(!pending || now<pending.end)return;
      const {to,kind:action}=pending;
      if(action==='Sample'){
        quiet=distance(origin,p)<=cfg[0]?quiet+1:0;
        if(quiet<cfg[2]){
          origin=p;pending.start=now;pending.end=now+cfg[1];
          reason=quiet?'Quiet check passed':'Moved too far';return;
        }
      }
      open(to,action==='Hold'?'Grace expired':action==='Sample'?'Pause detected':action+' timer finished');
    }
    function process(p){
      record(p);
      const i=row(p),toPanel=active>=0&&reached(p);
      if(forecast)predict(p);
      else if(toPanel){
        if(!reached(last||p)||pending)open(active,'Reached the panel');
      }else if(cone){
        if(i===active && i>=0){
          origin=p;pending=null;reason='Start here';
        }else if(cfg[0]&&active>=0&&inside(p)){
          if(!pending)pending={kind:'Hold',start:p.t,end:p.t+cfg[2]};
          pending.to=i;
          reason='Holding the panel';
          expire(p.t,p);
        }else if(i>=0){open(i,'Switched immediately');origin=p}
        else open(-1,'Outside the route');
      }else if(i===active&&i>=0){
        if(pending)open(active,'Wait canceled');
      }else if(i!==active){
        if(!pending||pending.to!==i){
          quiet=0;origin=p;
          const action=i<0?'Close':rest?'Sample':active<0?'Open':'Switch';
          const wait=i<0?(rest?250:cfg[2]):rest?cfg[1]:active<0?cfg[0]:cfg[1];
          pending={kind:action,to:i,start:p.t,end:p.t+wait};
          reason=action==='Sample'?'Checking movement':action+' pending';
        }
        expire(p.t,p);
      }else pending=null;
      last=p;
    }

    function render(now){
      if(lastRendered!==active){
        parents.forEach((b,i)=>b.setAttribute('aria-expanded',i===active));
        panel.hidden=active<0;placeholder.hidden=active>=0;
        if(active>=0)children.forEach((b,i)=>b.textContent=trails[active][i]);
        lastRendered=active;
      }
      children.forEach((b,i)=>b.setAttribute('aria-pressed',active>=0&&chosen===trails[active][i]));
      const frac=pending?clamp((now-pending.start)/(pending.end-pending.start),0,1):0;
      progress.style.width=(100*frac)+'%';
      const remaining=pending?Math.max(0,Math.ceil(pending.end-now)):0;
      let marks='',details='';
      if(cone&&origin&&cfg[0]&&active>=0){
        marks+=`<polygon points="${point(origin)} ${edge},${-cfg[1]} ${edge},${h+cfg[1]}" stroke="${ghost}" stroke-width="1.5" fill="${ghost}" fill-opacity=".17"/>`;
      }
      if(rest&&pending?.kind==='Sample'){
        marks+=`<circle cx="${origin.x}" cy="${origin.y}" r="${cfg[0]}" stroke="${ghost}" stroke-width="2" fill="${ghost}" fill-opacity=".14"/>
          <line x1="${origin.x}" y1="${origin.y}" x2="${last.x}" y2="${last.y}" stroke="${ghost}" stroke-width="2"/>`;
        details=` · ${distance(origin,last).toFixed(1)} px drift · ${quiet}/${cfg[2]} quiet`;
      }
      if(delay&&pending){
        const x=pending.to<0?edge:0,y=pending.to<0?0:pending.to*rowH,width=pending.to<0?w-edge:leftBound,height=pending.to<0?h:rowH;
        marks+=`<rect x="${x+2}" y="${y+2}" width="${width-4}" height="${height-4}" rx="5" stroke="${ghost}" stroke-width="2" fill="none"/>
          <rect x="${x}" y="${y+height-5}" width="${width*frac}" height="4" fill="${ghost}"/>`;
      }
      if(guess&&last){
        const i=clamp(Math.floor(guess.y/rowH),0,3);
        const gap=distance(guess,{x:clamp(guess.x,edge,w),y:clamp(guess.y,0,h)});
        const hit=gap<=cfg[2]&&active>=0;
        if(hit)marks+=`<rect x="${edge+2}" y="${i*rowH+2}" width="${w-edge-4}" height="${rowH-4}" rx="5" fill="${ghost}" fill-opacity=".12" stroke="${ghost}" stroke-width="2"/>`;
        marks+=`<path d="M${point(last)} L${point(guess)}" fill="none" stroke="${ghost}" stroke-width="2.5" stroke-dasharray="5 3"/>
          <path d="M${point(guess)}m-7 0h14m-7-7v14" fill="none" stroke="${ghost}" stroke-width="3"/>`;
        details=` · ${hit?trails[active][i]:'No target'} · prior error ${miss===null?'—':Math.round(miss)+' px'}`;
      }
      if(last)marks+=`<polyline points="${trail.map(point).join(' ')}" fill="none" stroke="${pathColor}" stroke-width="2.5" stroke-linejoin="round"/>
        <circle cx="${last.x}" cy="${last.y}" r="5" stroke="white" fill="${pathColor}" stroke-width="2"/>`;
      ink.innerHTML=marks;
      readout.textContent=reason+(pending?' · '+remaining+' ms left':'')+details;
      line.textContent=(mode==='sample'?'Example':mode==='replay'?'Replay':mode==='finished'?'Replay finished':'Live')+' · '+name()+(chosen?' · '+chosen+' selected':'');
    }

    // Sample exactly every 10 ms in a replay, independent of display refresh.
    // Horizontal coordinates are fractions of the board, y values are row units.
    function route(){
      const crossing=(edge+12)/w;
      if(cone)return [[0,.07,.5],[180,.12,.5],[800,crossing,3.5],[1120,.77,3.5]];
      if(forecast)return [[0,.05,.6],[160,.1,.6],[820,.68,3.5],[1100,.75,1.5],[1350,.75,1.5]];
      // The timer and pause detector deliberately receive the same path.
      return [[0,.08,.5],[320,.09,1.5],[465,.07,1.5],[720,.33,1.5],[1100,.22,1.5],
        [1860,.22,1.5],[1960,.18,2.5],[2700,.18,2.5],
        [2790,(leftBound+edge)/2/w,2.5],[2920,(leftBound+edge)/2/w,2.5],[2980,.72,2.5],[3340,.72,2.5]];
    }
    let path,elapsed,started;
    function simulate(to){
      while(elapsed<=to){
        let i=1;
        while(i<path.length-1&&path[i][0]<elapsed)i++;
        const [t,x,y]=path[i-1],[t2,x2,y2]=path[i],k=(elapsed-t)/(t2-t);
        process(pos((x+(x2-x)*k)*w,(y+(y2-y)*k)*rowH,elapsed));
        elapsed+=10;
      }
    }
    function replayStep(now){
      const end=path.at(-1)[0],to=Math.min(end,now-started);
      simulate(to);
      if(to>=end)mode='finished';
      else frame=requestAnimationFrame(replayStep);
      render(to);
    }
    function sample(to=sampleTime){
      reset();path=route();elapsed=0;
      simulate(to);render(to);
    }
    function replay(){
      cancelAnimationFrame(frame);mode='replay';started=performance.now();
      sample(0);frame=requestAnimationFrame(replayStep);
    }
    function startLive(){
      cancelAnimationFrame(frame);
      if(mode!=='live'){
        const shown=active;
        reset();active=shown;mode='live';
      }
    }
    function tick(now){
      if(dead||mode!=='live')return;
      if(forecast&&last&&now-last.t>cfg[1]){
        history=[];guess=null;reason='At rest';
      }
      if(pending)expire(now,last);
      render(now);
      if(pending||forecast&&guess)frame=requestAnimationFrame(tick);
    }
    function input(e){
      if(e.pointerType==='touch'||panel.contains(document.activeElement)&&panel.matches(':has(:focus-visible)'))return;
      if(mode==='replay'&&e.type==='pointerleave')return;
      if(e.type==='pointerleave'&&mode!=='live')return;
      startLive();
      const rect=board.getBoundingClientRect(),now=performance.now();
      const p=pos(e.clientX-rect.left-board.clientLeft,e.clientY-rect.top-board.clientTop,now);
      if(e.type==='pointerleave'){
        if(forecast){history=[];guess=last=null;trail=[];reason='Left the board'}
        else process(pos(-10,-10,now));
      }else process(p);
      tick(now);
    }
    function activate(i){
      startLive();
      open(i,i<0?'Dismissed':'Opened directly');
      explicit=i>=0;
      last=guess=miss=null;history=[];trail=[];render(performance.now());
      live.textContent=i<0?'Panel closed':name()+' trails open';
    }
    parents.forEach((b,i)=>b.onclick=()=>activate(active===i&&explicit?-1:i));
    children.forEach((b,i)=>b.onclick=()=>{
      if(active<0)return;
      activate(active);chosen=trails[active][i];live.textContent=chosen+' selected';
      render(performance.now());
    });
    function dismiss(e){
      if(e.key==='Escape'&&(active>=0||pending)){
        if(!board.contains(document.activeElement)&&!board.matches(':hover'))return;
        e.stopPropagation();
        const i=active,restore=panel.contains(document.activeElement);
        activate(-1);
        if(i>=0&&restore)parents[i].focus();
      }
    }
    board.onkeydown=e=>{
      const i=parents.indexOf(e.target);
      if(i>=0&&e.key==='ArrowRight'){
        e.preventDefault();activate(i);children[0].focus();
      }
      if(e.key==='ArrowLeft'&&panel.contains(e.target)&&active>=0){
        e.preventDefault();parents[active].focus();
      }
    };
    if(!before){
      board.onpointermove=input;
      board.onpointerleave=input;
      document.addEventListener('keydown',dismiss,true);
    }
    function update(next){
      cfg=next.slice();measure();
      if(mode==='replay'||mode==='finished'){
        sample(mode==='finished'?route().at(-1)[0]:Math.min(route().at(-1)[0],performance.now()-started));
      }else{
        cancelAnimationFrame(frame);mode='sample';sample();
      }
    }
    const resize=new ResizeObserver(()=>{if(!dead&&board.clientWidth&&board.clientWidth!==w)update(cfg)});
    resize.observe(board);update(values);
    return {update,replay,dispose(){
      dead=true;resize.disconnect();cancelAnimationFrame(frame);
      document.removeEventListener('keydown',dismiss,true);
      board.onpointermove=board.onpointerleave=board.onkeydown=null;
      [...parents,...children].forEach(b=>b.onclick=null);
    }};
  }
  topics.forEach(topic=>g.intent({...topic,mount:ctx=>mount(topic.id,ctx)}));
})();
