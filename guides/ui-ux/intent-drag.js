// Three decisions about one proposed pin position. Geometry uses CSS pixels.
(() => {
  'use strict';
  const {intent,intentCSS}=window.guide;
  const alternative=['WCAG 2.2 · Dragging movements','https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html'];
  const cancellation=['WCAG 2.2 · Pointer cancellation','https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html'];
  intent({
    id:'drag-hysteresis',title:'Drag hysteresis',
    why:'A shaky press can still count as a tap. The pin waits until travel from the press crosses a threshold, then stays in drag mode even if it returns inside. This memory of the crossing is hysteresis.',
    watch:'Press the pin and move a few pixels. Cross the amber boundary, then move back inside before releasing. Compare the state with a short tap.',
    limit:'A small threshold can turn a tap into a move. A large one swallows precise adjustments. A diagonal move counts more under the Manhattan rule than under the radial rule.',
    prompt:'Separate pin selection from repositioning. Preserve the grab offset, keep drag mode active once engaged and cancel without committing on Escape or pointer cancellation. Verify a shaky tap, an out-and-back drag and an alternative that needs no dragging.',
    fields:[
      ['Start threshold',0,36,14,1,'px','Distance from the original press. Zero reacts to any movement.'],
      ['Distance rule',0,2,0,1,'','Compare straight-line distance, the sum of axis distances and the larger axis distance.',['Radial','Manhattan','Largest axis']],
      ['At activation',0,1,0,1,'','Follow the full movement or start moving from the threshold crossing.',['Catch up','Subtract threshold']]
    ],
    refs:[
      ['Qt · Start drag distance','https://doc.qt.io/qt-6/qstylehints.html#startDragDistance-prop'],
      ['Android Developers · Touch slop','https://developer.android.com/develop/ui/views/touch-and-input/gestures/viewgroup'],
      ['Chromium · Historical drag thresholds by content','https://chromium.googlesource.com/chromium/src/%2B/4c156f720034dbc6d6c29fd0409c01dda73ccb8f/third_party/WebKit/Source/core/input/MouseEventManager.cpp#63'],
      cancellation,alternative
    ],
    note:['When does a press become a move?',
      'Qt illustrates a Manhattan distance check. Android uses a device-dependent movement tolerance for gestures. A historical Chromium implementation even distinguished links and images. The sizes and activation policies here are teaching choices. Subtract threshold keeps the first crossing offset for the rest of the gesture.',
      'Set 14 px and replay. The first excursion is 9 px across and 9 px up. Radial distance is about 12.7 px, while Manhattan distance is 18 px. Compare the moment each starts moving, then inspect the return leg.'],
    mount:mount('drag')
  });
  intent({
    id:'smart-snapping',title:'Smart snapping',
    why:'A near miss can land exactly on a waypoint. The nearest point inside the capture radius wins. Once acquired, it holds the pin until the proposed position leaves a larger release radius. This reduces flicker near a boundary.',
    watch:'Approach B from below and move away slowly. The solid circle shows where it catches. The dashed circle shows how far you must travel to escape.',
    limit:'Overlapping zones can attract the wrong waypoint. An excessive release margin can keep B selected even when C is closer. Zero capture disables snapping for precise free placement.',
    prompt:'Snap the map pin to the nearest eligible waypoint, show which point owns the snap and provide a free-placement option. Preserve the raw input position separately. Test overlapping zones, deliberate release and tap-to-place with the same targets.',
    fields:[
      ['Capture radius',0,44,22,1,'px','Acquire an eligible waypoint inside this distance. Zero disables snapping.'],
      ['Release margin',0,32,12,1,'px','Extra distance required to leave an acquired waypoint.'],
      ['Horizontal spacing',22,94,68,2,'px','Bring neighboring anchors together to test ambiguous intent.']
    ],
    refs:[
      ['Eric A. Bier · Snap-Dragging, UC Berkeley','https://www2.eecs.berkeley.edu/Pubs/TechRpts/1988/5858.html'],
      ['interact.js · Snap targets, range and relative points','https://interactjs.io/docs/snapping/'],
      ['snap-guides · Release and switching rules','https://kaierikniermann.github.io/snap-guides/docs/guide/concepts'],
      alternative
    ],
    note:['Acquisition and release are separate decisions',
      'Bier describes alignment objects for precise construction. interact.js documents nearest targets within range. The snap-guides example adds a release multiplier and a switching advantage. This map uses circular distances and an additive margin instead. A held anchor wins until release. Exact ties on first entry follow A, B, C order.',
      'Set spacing to 22 px, capture to 22 px and release margin to 20 px. Start at B and pass through C. Compare with a fresh tap at C. Explain the two results using the previous target.'],
    mount:mount('snap')
  });
  intent({
    id:'edge-resistance',title:'Edge resistance',
    why:'The pin slows only after reaching the editing boundary. Resisting the excess movement gives the hand feedback that it has reached a limit. Release returns the pin to the nearest allowed point.',
    watch:'Pull the pin through the right edge of the green zone. Compare the amber proposed position with the pin, then release to see the return.',
    limit:'A flexible edge can make an invalid location appear available. Use a hard stop when that ambiguity is costly. This model has no fling or momentum. The outer map frame also clips extreme pulls.',
    prompt:'Apply resistance only to the part of each drag axis beyond the allowed region. Keep saved coordinates inside, honor reduced motion and provide direct placement. Test a diagonal pull, release, cancellation and another drag during return.',
    fields:[
      ['Resistance',0,100,70,5,'%','100% stops at the limit. 0% follows the full pull until release.'],
      ['Boundary inset',28,70,56,2,'px','Distance from the map edge to the allowed region for the pin center.'],
      ['Return duration',0,1000,450,50,' ms','Time for a damped return on release. Reduced motion makes it instant.']
    ],
    refs:[
      ['GSAP Draggable · edgeResistance','https://gsap.com/docs/v3/Plugins/Draggable/'],
      ['Motion · Elastic drag constraints','https://motion.dev/docs/drag'],
      ['MDN · Reduced motion preference','https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion'],
      cancellation,alternative
    ],
    note:['Compare what the hand does with what the map stores',
      'GSAP expresses resistance as the fraction suppressed outside a boundary. Motion expresses elasticity as the fraction allowed. Here each axis displays the legal coordinate plus the excess multiplied by one minus the resistance fraction. The return is a separate, critically damped illustration.',
      'Set resistance to 75% and the inset to 56 px. Pull 40 px beyond a single edge. Expect 10 px of visible overshoot, then zero after release. Change only the duration and compare the stored position.'],
    mount:mount('edge')
  });

  intentCSS(`
    .ix-drag .ix-board{height:clamp(188px,35cqw,238px);overflow:hidden;isolation:isolate;user-select:none;background:#ecf0dd;cursor:crosshair}
    .ix-drag .ix-board svg{position:absolute;inset:0;display:block;width:100%;height:100%;pointer-events:none}
    .ix-drag .ix-board .ix-pin{position:absolute;display:grid;place-items:center;transform:translate(-50%,-50%);width:40px;height:40px;min-height:0;padding:0;border:0;border-radius:50%;background:transparent;box-shadow:none;touch-action:none;cursor:grab}
    .ix-drag .ix-board .ix-pin:active{cursor:grabbing}
    .ix-drag .ix-pin:before{content:'';display:block;width:19px;height:19px;box-sizing:border-box;border-radius:50%;background:#6451d8;border:3px solid white;box-shadow:0 0 0 1px #3b2b9e,0 3px 6px #372d764a}
    .ix-drag .ix-pin:focus-visible{outline:2px solid #39288e;outline-offset:-4px}
    .ix-drag .ix-actions{display:flex;align-items:center;flex-wrap:wrap;gap:6px 12px;margin:9px 0}
    .ix-drag .ix-actions b{flex:1 0 auto;font-size:14px;color:#155747}
    .ix-drag .ix-actions button{font-size:13px;padding:4px 10px;min-height:32px}
    .ix-drag .ix-hint{font:13px/1.45 "Segoe UI",sans-serif;color:#465b58;margin:6px 0 0}
    .ix-drag .ix-debug svg{overflow:hidden}
    .ix-drag .ix-board .ix-debug{position:absolute;inset:0;pointer-events:none}
    .ix-drag .ix-readout{font-variant-numeric:tabular-nums}
    .ix-drag .ix-key{display:flex;align-items:center;flex-wrap:wrap;gap:3px 15px;color:#3e5652;font-size:12px;padding:5px 0 2px}
    .ix-drag .ix-key span:before{content:"";display:inline-block;width:9px;height:9px;vertical-align:1px;margin-right:5px;border-radius:100%;background:#6451d8}
    .ix-drag .ix-key span+span:before{background:none;border:2px solid #c15a13;box-sizing:border-box}
  `);

  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const point=(x,y)=>({x,y});
  const move=(p,x,y)=>point(p.x+x,p.y+y);
  const mix=(a,b,t)=>point(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t);
  const px=n=>Math.round(n*10)/10+' px';
  const amber='#c15a13',violet='#6451d8';
  function mount(kind){
    return ({root,values,uid,before})=>{
      const snap=kind==='snap',edge=kind==='edge',drag=kind==='drag';
      root.innerHTML=`<div class="ix-drag">
        <div class="ix-board"><svg aria-hidden="true" class="ix-map"></svg>
          <button type="button" class="ix-pin" aria-label="Move violet route pin" aria-describedby="${uid}move"></button>
          <div class="ix-debug"><svg aria-hidden="true"></svg></div>
        </div>
        <div class="ix-debug"><div class="ix-key"><span>Pin</span><span>Proposed center</span></div>
        <div class="ix-readout"></div></div>
        <div class="ix-actions"><b role="status"></b><button type="button" data-undo>Undo move</button></div>
        <div class="ix-hint" id="${uid}move">Drag the pin or tap the map to place it. Focus the pin and use arrows, Shift for 10 px, Enter to release or Esc to cancel.</div>
      </div>`;
      const find=q=>root.querySelector(q);
      const board=find('.ix-board'),pin=find('.ix-pin'),map=find('.ix-map'),debug=find('.ix-debug svg');
      const readout=find('.ix-readout'),status=find('[role=status]'),undo=find('[data-undo]');
      let w,h,anchors,bounds,committed,previous,origin,raw,shown,held,active,bias,phase;
      let input=null,frame,preset=true,disposed=false,trail=[];
      const limit=p=>point(clamp(p.x,12,w-12),clamp(p.y,12,h-12));
      const inside=p=>edge?point(clamp(p.x,bounds,w-bounds),clamp(p.y,bounds,h-bounds)):limit(p);
      const metric=(a,b)=>{
        const x=Math.abs(a.x-b.x),y=Math.abs(a.y-b.y);
        return values[1]===1?x+y:values[1]===2?Math.max(x,y):Math.hypot(x,y);
      };
      function configure(){
        const gap=snap?Math.min(values[2],w*.37):w*.24;
        const c=point(w*.5,h*.51);
        anchors=[move(c,-gap,20),c,move(c,gap,-20)];
        bounds=Math.min(values[1],w*.38,h*.38);
        const route=`M-8 ${h*.8} Q${w*.06} ${h*.36} ${anchors[0].x} ${anchors[0].y} L${c.x} ${c.y} L${anchors[2].x} ${anchors[2].y} Q${w*.87} ${h*.03} ${w+8} ${h*.21}`;
        map.innerHTML=`<svg width="100%" height="100%" viewBox="0 0 600 220" preserveAspectRatio="none">
          <rect width="600" height="220" fill="#eff3e5"/>
          <path fill="#dbe9d1" d="M0 0H330Q250 92 143 79T0 145ZM600 99Q519 84 429 149T290 220H600Z"/>
          <g stroke="#c1d6b7" fill="none">${Array.from({length:7},(_,i)=>`<ellipse cx="70" cy="-60" rx="${97+i*28}" ry="${51+i*15}"/><ellipse cx="590" cy="275" rx="${100+i*26}" ry="${58+i*15}"/>`).join('')}</g>
          <path d="M338 -20Q312 49 372 79T352 169Q321 183 303 242" stroke="#abd8db" fill="none" stroke-width="16"/>
          <path d="M-5 36L161 84L197 159L340 197L522 176L611 195" stroke="white" stroke-width="7" fill="none"/>
        </svg>
        ${edge?`<path fill="#164b4930" fill-rule="evenodd" d="M0 0H${w}V${h}H0Z M${bounds} ${bounds}H${w-bounds}V${h-bounds}H${bounds}Z"/>
        <rect x="${bounds}" y="${bounds}" width="${w-2*bounds}" height="${h-2*bounds}" fill="none" stroke="#155747" stroke-width="2" stroke-dasharray="6 3"/>`:''}
        <path d="${route}" fill="none" stroke="white" stroke-width="6"/><path d="${route}" fill="none" stroke="#155747" stroke-width="2.5" stroke-dasharray="5 3"/>
        ${anchors.map(({x,y},i)=>`<circle cx="${x}" cy="${y}" r="5" stroke="white" stroke-width="2" fill="#155747"/>${snap?`<text x="${x}" y="${y-15}" text-anchor="middle" fill="#155747" font-weight="700" font-size="13">${'ABC'[i]}</text>`:''}`).join('')}`;
      }
      function begin(p){
        origin=p;shown=p;raw=p;held=-1;active=false;bias=point(0,0);trail=[p];
      }
      function resolve(p){
        raw=p;
        if(distance(trail.at(-1),p)>1){trail.push(p);if(trail.length>80)trail.shift()}
        if(drag){
          const d=metric(p,origin);
          if(!active && d>0 && d>=values[0]){
            active=true;
            if(values[2])bias=point((p.x-origin.x)*values[0]/d,(p.y-origin.y)*values[0]/d);
          }
          shown=active?limit(move(p,-bias.x,-bias.y)):origin;
        }else if(snap){
          if(held!==-1 && distance(anchors[held],p)>values[0]+values[1])held=-1;
          if(held===-1 && values[0]){
            const nearest=anchors.reduce((best,a,i)=>distance(a,p)<distance(anchors[best],p)?i:best,0);
            if(distance(anchors[nearest],p)<=values[0])held=nearest;
          }
          shown=held===-1?limit(p):anchors[held];
        }else{
          shown=limit(mix(inside(p),p,1-values[0]/100));
        }
      }
      function grab(){
        begin(inside(shown));
        // Acquire on press, even if the first move skips the capture circle.
        if(snap)resolve(origin);
      }
      const circle=(p,r,color,fill='none',dash='')=>
        `<circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${fill}" stroke="${color}" stroke-width="1.5" stroke-dasharray="${dash}"/>`;
      function threshold({x,y},r){
        if(!values[1])return circle({x,y},r,amber,'#ffb86a29');
        const path=values[1]===1?`M${x-r} ${y}l${r} ${-r} ${r} ${r} ${-r} ${r}Z`:
          `M${x-r} ${y-r}h${2*r}v${2*r}h${-2*r}Z`;
        return `<path fill="#ffb86a29" stroke="${amber}" stroke-width="1.5" d="${path}"/>`;
      }
      function lens(){
        // Zoom only a near-press sample. Do not cover the pin or the pointer.
        const center=point(origin.x>=w/2?57:w-57,60);
        const scale=Math.min(4,Math.floor(36/Math.max(values[0],1)));
        const relative=p=>move(center,(p.x-origin.x)*scale,(p.y-origin.y)*scale);
        if(scale<2||distance(origin,raw)*scale>40||distance(shown,center)<75)return '';
        return `<rect x="${center.x-46}" y="7" width="92" height="102" rx="9" stroke="#cadbd5" fill="#fffffff5"/>
        <text x="${center.x-38}" y="22" font-size="11" fill="#385751">${scale}×</text>
        ${threshold(center,values[0]*scale)}
        ${circle(relative(shown),5,violet,violet)}
        ${circle(relative(raw),4,amber,'#fffbef')}`;
      }
      function paint(label){
        pin.style.left=shown.x+'px';pin.style.top=shown.y+'px';
        undo.disabled=!previous||!!input;
        let guides='',stats=[],state='';
        if(drag){
          const r=values[0];
          guides=threshold(origin,r);
          stats=['Travel '+px(metric(raw,origin)),'Start '+px(r),'Pin moved '+px(distance(origin,shown)),values[2]?'Subtract threshold':'Catch up'];
          state=active?'Dragging':'Below threshold';
        }else if(snap){
          if(values[0])guides=anchors.map(a=>circle(a,values[0],violet,'#6451d816')).join('');
          if(held!==-1)guides+=circle(anchors[held],values[0]+values[1],violet,'none','4 3');
          const nearest=Math.min(...anchors.map(a=>distance(a,raw)));
          stats=[held===-1?'Nearest '+px(nearest):'To '+'ABC'[held]+' '+px(distance(anchors[held],raw)),'Catch '+px(values[0]),'Release '+(values[0]?px(values[0]+values[1]):'off')];
          state=held===-1?'Free movement':'Snapped to '+'ABC'[held];
        }else{
          const legal=inside(raw);
          guides=circle(legal,7,'#155747','none','2 2');
          stats=['Pull '+px(distance(raw,legal)),'Overshoot '+px(distance(shown,inside(shown))),'Return '+values[2]+' ms'];
          state=distance(raw,legal)>0?'Outside boundary':'Inside boundary';
        }
        debug.innerHTML=guides+`<polyline points="${trail.map(p=>p.x+','+p.y).join(' ')}" fill="none" stroke="${amber}" stroke-dasharray="3 3"/>
          <path stroke="${amber}" stroke-width="1.5" d="M${raw.x} ${raw.y}L${shown.x} ${shown.y}"/>`+circle(raw,5,amber,'#fffbef')+circle(raw,1.4,amber,amber)+(drag?lens():'');
        readout.innerHTML=stats.map(v=>'<span>'+v+'</span>').join('');
        const msg=label||((phase?phase+' · ':'')+state);
        if(status.textContent!==msg)status.textContent=msg;
        pin.setAttribute('aria-label',`Route pin at ${Math.round(shown.x)}, ${Math.round(shown.y)}. ${msg}`);
      }
      // Reconstruct from keyframes so fast and slow displays see the same crossings.
      function sample(t){
        const c=anchors[1];
        const points=drag?[c,move(c,9,-9),c,move(c,65,-32),move(c,5,0),move(c,45,20)]:
          snap?[move(c,0,72),move(c,0,16),move(c,0,4),move(c,0,28),move(c,0,54),move(c,0,15)]:
          [c,point(w-bounds,c.y),point(w-10,c.y),point(w-10,c.y),point(w-10,c.y),point(w-10,c.y)];
        begin(points[0]);
        const tick=Math.min(5,t*5);
        for(let i=1;i<=tick;i++)resolve(points[i]);
        const j=Math.floor(tick);
        if(j<5)resolve(mix(points[j],points[j+1],tick-j));
        paint();
      }
      function stop(){
        cancelAnimationFrame(frame);
        const id=input?.id;
        input=null;phase='';
        if(id!=null && pin.hasPointerCapture(id))pin.releasePointerCapture(id);
      }
      function reset(){
        stop();previous=null;preset=true;phase='Example';
        sample(edge ? .55 : drag ? .45 : .2);committed=inside(shown);
      }
      function finish(label){
        stop();preset=false;
        const next=inside(shown);
        if(distance(next,committed)>.01)previous=committed;
        committed=next;
        const end=label||(drag?(active?'Move complete':'Tap · pin stayed put'):snap?(held<0?'Free placement':'Placed at '+'ABC'[held]):'Inside boundary');
        const start=shown,time=performance.now(),duration=values[2];
        if(edge && distance(start,next)>.01 && duration && !matchMedia('(prefers-reduced-motion: reduce)').matches){
          const step=now=>{
            const t=8*Math.max(0,now-time)/duration;
            shown=t>=8?next:mix(next,start,(1+t)*Math.exp(-t));
            paint(t>=8?end:'Returning to boundary');
            if(t<8)frame=requestAnimationFrame(step);
          };
          step(time);
        }else{shown=next;paint(end)}
      }
      function cancel(){
        if(!input)return;
        stop();begin(committed);paint('Move canceled');
      }
      function replay(){
        stop();preset=false;phase='Replay';
        const time=performance.now();
        const step=now=>{
          const t=Math.min(1,Math.max(0,now-time)/(edge?1900:3500));
          sample(t);
          if(t<1)frame=requestAnimationFrame(step);else finish('Replay complete');
        };
        step(time);
      }
      function measure(){
        const width=board.clientWidth,height=board.clientHeight;
        if(disposed||!width||!height||w===width&&h===height)return;
        const oldW=w,oldH=h;
        w=width;h=height;
        configure();
        if(preset || !committed)return reset();
        const resize=p=>inside(point(p.x*w/oldW,p.y*h/oldH));
        stop();committed=resize(committed);if(previous)previous=resize(previous);
        begin(committed);paint('Frame resized');
      }
      function update(next){
        values=next;
        if(!w)return measure();
        configure();
        if(preset)return reset();
        if(phase==='Replay')return; // the next animation frame resamples all crossings
        stop();committed=inside(committed);
        if(previous)previous=inside(previous);
        begin(committed);paint('Ready');
      }
      const observer=new ResizeObserver(measure);
      measure();observer.observe(board);
      if(!before){
        const coords=e=>{const r=board.getBoundingClientRect();return point(e.clientX-r.left-board.clientLeft,e.clientY-r.top-board.clientTop)};
        pin.onpointerdown=e=>{
          if(!e.isPrimary || e.button!==0)return;
          e.preventDefault();stop();preset=false;pin.focus({preventScroll:true});
          input={id:e.pointerId,at:coords(e)};
          pin.setPointerCapture(e.pointerId);
          grab();paint('Pressed');
        };
        const dragTo=e=>{
          const p=coords(e);
          resolve(move(origin,p.x-input.at.x,p.y-input.at.y));paint();
        };
        pin.onpointermove=e=>{if(input?.id===e.pointerId)dragTo(e)};
        pin.onpointerup=e=>{if(input?.id===e.pointerId){dragTo(e);finish()}};
        pin.onlostpointercapture=pin.onpointercancel=e=>{if(input?.id===e.pointerId)cancel()};
        board.onclick=e=>{
          if(e.target!==board)return;
          stop();preset=false;begin(committed);
          const p=coords(e);
          if(snap)resolve(p);else begin(inside(p));
          finish(snap?'':'Placed directly');
        };
        pin.onkeydown=e=>{
          const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
          if(e.key==='Escape'&&input){e.preventDefault();e.stopPropagation();cancel();return}
          if(input?.id!=null)return;
          if(delta){
            e.preventDefault();
            if(!input){stop();preset=false;input={};grab()}
            const step=e.shiftKey?10:1;
            resolve(point(clamp(raw.x+step*delta[0],0,w),clamp(raw.y+step*delta[1],0,h)));paint();
          }else if(['Enter',' '].includes(e.key)){e.preventDefault();if(input)finish();else paint('Use arrows to move')}
        };
        pin.onblur=()=>{if(input&&input.id==null)cancel()};
        undo.onclick=()=>{
          if(!previous)return;
          stop();committed=previous;previous=null;begin(committed);paint('Move undone');pin.focus({preventScroll:true});
        };
      }
      return {update,replay,dispose(){disposed=true;observer.disconnect();stop()}};
    };
  }
})();
