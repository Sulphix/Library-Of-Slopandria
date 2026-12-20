// Four views of a fictional trail map. All hit tests use board-local CSS pixels.
(() => {
  'use strict';
  const guide=window.guide;
  const pressable=['React Native · HitRect and PressRect','https://reactnative.dev/docs/pressable'];
  const cancellation=['WCAG 2.2 · Pointer cancellation','https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html'];
  const targetSize=['WCAG 2.2 · Target size, spacing and exceptions','https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html'];
  const px=(name,min,max,start,hint)=>[name,min,max,start,2,'px',hint];
  const choice=(name,labels,initial,hint)=>[name,0,labels.length-1,initial,1,'',hint,labels];
  const slop=px('Hit slop',0,24,10,'Add this much space on each side before a press starts.');
  const gap=px('Gap between pins',4,48,20,'Measure from one visible edge to the next.');
  guide.intent({
    id:'magnetic-buttons',title:'Magnetic buttons',
    why:'A button can lean toward a nearby pointer to signal that it responds. Here the artwork moves while a fixed circular hitbox decides whether the press counts. The pull peaks halfway through the attraction radius and fades to zero at the center.',
    watch:'Approach the pin from the side. Try pressing the moving edge just outside the dashed circle.',
    limit:'Strong travel can put visible artwork beyond the clickable edge. Keep movement inside a stable surface or turn it off. This example suppresses decorative travel when the system requests reduced motion.',
    prompt:'Add a subtle magnetic response to the map action. Anchor the hit area and focus ring, limit the moving artwork to the button, and preserve tap and keyboard activation. Test edge clicks, fast exits and reduced motion.',
    fields:[
      px('Attraction radius',40,120,88,'The outer ring marks where movement starts.'),
      px('Peak travel',0,22,12,'Maximum shift toward the pointer.'),
      choice('Moving part',['Button face','Inner symbol'],0,'Compare moving edges with a stable outer shape.')
    ],
    refs:[
      ['Manoela Ilic · Magnetic buttons on Codrops','https://tympanus.net/codrops/2020/08/05/magnetic-buttons/'],
      ['WCAG 2.2 · Animation from interactions','https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html'],
      ['MDN · Reduced motion preference','https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion']
    ],
    note:['Motion and targeting are separate choices',
      'Codrops illustrates magnetic hover effects. This experiment uses its own distance curve. A pin that appears closer can still miss a click. Compare the pointer position with the stationary acceptance boundary before claiming easier targeting.',
      'Replay with 88 px radius and 12 px travel. The first press lands 39 px from the center, beyond the fixed 32 px radius. Compare both moving parts, then set travel to zero.'],
    mount:mount('magnet')
  });
  guide.intent({
    id:'forgiving-hitboxes',title:'Forgiving hitboxes',
    why:'A small icon can have a larger interactive area. Hit slop adds invisible padding so a near miss still selects the intended pin. When two squares overlap, this demo picks the closer center and breaks an exact tie alphabetically.',
    watch:'Press in the margin beside B. Increase hit slop until an amber overlap appears, then cross its midpoint.',
    limit:'Two controls cannot both own the same tap. The highlighted overlap exposes the ambiguous region. Prefer space between controls and visible feedback. Other systems may use stacking order to break ties.',
    prompt:'Enlarge the effective targets of the map pins without scaling their artwork. Prevent neighboring hits from stealing taps and show the active pin. Test near misses, overlap, keyboard access and release outside the target.',
    fields:[px('Pin diameter',20,36,28,'Visible pin and base square width.'),slop,gap],
    refs:[pressable,targetSize,cancellation],
    note:['Measure the area that actually accepts input',
      'React Native calls the region where a press may start the HitRect. WCAG 2.2 AA sets a 24 by 24 CSS pixel minimum for pointer targets with exceptions, including a spacing test for undersized targets. A requested rectangle can be clipped by its parent or contested by a neighbor. Check actual target sizes and spacing separately for conformance.',
      'Replay with 28 px pins and zero slop, then use 10 px. The first press is 20 px above B. Narrow the gap to 4 px and compare the drawn squares with the winner on either side of the dividing line.'],
    mount:mount('hit')
  });
  guide.intent({
    id:'press-retention',title:'Press retention',
    why:'A press can start accurately and drift during release. A retention margin lets the original pin tolerate that drift once acquired. Starting outside the smaller hitbox still misses. Drag past the outer boundary and release to cancel.',
    watch:'Hold B, drift into its amber margin, then release. Start a fresh press in that same margin.',
    limit:'A very wide margin makes cancellation difficult. Here release over another pin cancels instead of transferring the action. The pointer can return to the original pin before release. Leaving the board and releasing always cancels.',
    prompt:'Separate initial hit slop from the extra tolerance after a press begins. Keep ownership on the starting control, commit on release, and cancel outside or on pointer cancellation. Verify drift, re-entry and release over a neighbor.',
    fields:[slop,px('Release tolerance',0,34,16,'Extra margin only after a pin owns the press.'),gap],
    refs:[pressable,cancellation],
    note:['Which pin owns the press?',
      'React Native separates hitSlop from pressRetentionOffset. The first affects acquisition, the second affects an existing press. This model adds a neighbor guard. Pointer capture delivers events during a drag, while geometry determines whether a release is accepted.',
      'Use Replay. Compare releasing 32 px above B after starting at its center with starting 32 px above B. Set release tolerance to zero and repeat.'],
    mount:mount('retain')
  });
  guide.intent({
    id:'bubble-cursor',title:'Bubble cursor',
    why:'A pointer in empty space can still acquire a nearby object. The bubble cursor selects the nearest pin by edge distance. Its radius grows until it encloses that pin or touches the next one. A halo completes the outline when the bubble alone cannot cover the winner.',
    watch:'Move through the gap from A to B. Enlarge B and watch the handoff move toward A. Compare with a point cursor.',
    limit:'In bubble mode even a click in open map space chooses a pin. That conflicts with placing new markers or clearing a selection. Restrict this technique to a dedicated target region and preview the winner before committing.',
    prompt:'Prototype an optional bubble cursor for selecting circular markers. Rank by edge distance, highlight only one candidate, and resolve ties consistently. Preserve direct selection and test sparse layouts, dense clusters and clicks in empty space.',
    fields:[
      choice('Acquisition',['Point cursor','Bubble cursor'],1,'Compare direct contact with nearest-edge selection.'),
      px('Horizontal spacing',36,98,80,'Distance between adjacent pin centers on the horizontal axis.'),
      px('B diameter',20,52,36,'Change B without moving its center.')
    ],
    refs:[
      ['Grossman & Balakrishnan · The Bubble Cursor, CHI 2005','https://www.tovigrossman.com/BubbleCursor/'],
      ['CHI paper · Cursor geometry and evaluation','https://doi.org/10.1145/1054972.1055012'],
      cancellation
    ],
    note:['A changing radius with one winner',
      'Grossman and Balakrishnan studied an area cursor that adapts to neighboring targets. For these disks, subtract each radius from its center distance to rank the candidates. The bubble radius uses the smaller of the winning disk’s far edge distance and the runner-up’s near edge distance. This simplified rendering highlights the winning disk separately and resolves ties alphabetically.',
      'With equal pin diameters of 28 px, move across the midpoint of A and B. Increase B to 52 px and repeat. In point mode, look for a gap where neither pin wins.'],
    mount:mount('bubble')
  });

  guide.intentCSS(`
    .ix-target .ix-board{overflow:hidden;isolation:isolate}
    .ix-target button.it-map{
      display:block;position:relative;width:100%;height:clamp(182px,44cqw,246px);
      border:0;padding:0;margin:0;background:#f4f6e8;color:#155747;touch-action:none;
      user-select:none;cursor:crosshair;outline-offset:-4px;overflow:hidden
    }
    .ix-target button.it-map:enabled:hover{background:#f4f6e8}
    .ix-target button.it-map:focus-visible{outline:3px solid #6451d8;outline-offset:-4px}
    .ix-target .it-map svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    .ix-target .it-map text{font:700 12px "Segoe UI",sans-serif;text-anchor:middle}
    .ix-target .it-key{display:flex;align-items:center;gap:6px 15px;flex-wrap:wrap;font-size:12px;padding:8px 0}
    .ix-target .it-key span{display:inline-flex;align-items:center;gap:6px}
    .ix-target .it-key i{width:12px;height:12px;display:inline-block;border:1.5px dashed #6451d8;background:#6451d81a;border-radius:3px}
    .ix-target .it-key span+span i{border-color:#ad4e0b;background:#ffb45658}
    .ix-target .it-result{font:600 13px/1.45 "Segoe UI",sans-serif;color:#155747;display:block;margin:7px 0}
    .ix-target .ix-readout{font-variant-numeric:tabular-nums}
    .ix-target .it-help{display:block;color:#54665d;font-size:12px;line-height:1.45}
  `);

  const legends={
    magnet:['Fixed hitbox','Attraction radius'],
    hit:['Start area','Overlap'],
    retain:['Start area','Release area'],
    bubble:['Bubble','Runner-up edge']
  };
  const map=`<svg aria-hidden="true" viewBox="0 0 480 230" preserveAspectRatio="none">
    <path d="M-10 2Q110 135 205 -2M320 240Q293 170 417 129T490 12V240" fill="#e1edd6"/>
    <g fill="none" stroke="#d7e2cf" stroke-width="1.2">
      <path d="M-8 22Q100 163 227 -12M-8 44Q98 178 252 -11M-8 74Q91 193 271 -10M294 238Q284 158 389 125T490 -10M265 240Q276 146 360 121T478 -16M239 238Q255 137 344 109T458 -16"/>
    </g>
    <path d="M138 245C116 191 276 201 298 130S234 29 337 -20" stroke="#bce3e1" stroke-width="22" fill="none"/>
    <path d="M-10 200Q71 135 128 165T228 118T358 80T490 20" fill="none" stroke="white" stroke-width="10"/>
    <path d="M-10 200Q71 135 128 165T228 118T358 80T490 20" fill="none" stroke="#a9baa1" stroke-width="2" stroke-dasharray="4 6"/>
    <path d="M31 38l7-16 7 16zm15 4 5-12 5 12zm364 138 8-16 8 16zm-10 3 6-12 6 12z" fill="#aac8a6"/>
  </svg>`;
  const violet='#6451d8',orange='#c15a13',green='#155747';
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi));
  const circle=(p,r,fill,stroke='none',more='')=>
    `<circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.6" ${more}/>`;
  const square=(p,r,color)=>`<rect x="${p.x-r}" y="${p.y-r}" width="${2*r}" height="${2*r}" fill="${color}" fill-opacity=".09" stroke="${color}" stroke-width="1.5" stroke-dasharray="4 3"/>`;
  const line=(a,b,color)=>`<path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="${color}" stroke-width="1.5" stroke-dasharray="4 3"/>`;
  const pxLabel=n=>Math.round(n)+' px';
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const within=(a,b,half)=>Math.abs(a.x-b.x)<=half&&Math.abs(a.y-b.y)<=half;

  function mount(kind){
    return ({root,values,uid})=>{
      const magnet=kind==='magnet',bubble=kind==='bubble',retain=kind==='retain';
      const [first,second]=legends[kind];
      root.innerHTML=`<div class="ix-target">
        <div class="ix-board"><button type="button" class="it-map" aria-label="Test map selection" aria-describedby="${uid}tips">
          ${map}<svg class="it-overlay" aria-hidden="true"></svg>
        </button></div>
        <div class="ix-debug it-key"><span><i></i>${first}</span><span><i></i>${second}</span></div>
        <div class="ix-readout ix-debug"></div>
        <span class="it-result" role="status"></span>
        <span class="it-help" id="${uid}tips">Tap or drag on the map. Arrow keys move the probe. Hold Space to press and release to select. Escape cancels.</span>
      </div>`;
      const board=root.querySelector('.it-map'),scene=root.querySelector('.it-overlay');
      const result=root.querySelector('.it-result'),metrics=root.querySelector('.ix-readout');
      const motion=matchMedia('(prefers-reduced-motion: reduce)');
      let params=values,owner=null,pressing=false,selected=null,probe={x:0,y:0};
      let frame=0,liveID=null,keys=false,demo=true,disposed=false,outside=false;
      const center=()=>({x:board.clientWidth/2,y:board.clientHeight/2});
      let previous=center();
      const inside=()=>!outside&&probe.x>=0&&probe.x<=board.clientWidth&&probe.y>=0&&probe.y<=board.clientHeight;
      function geometry(){
        const [a,b,c]=params,mid=center();
        const size=kind==='hit'?a:28;
        const half=size/2+(retain?a:b);
        const pitch=Math.min(bubble?b:size+c,Math.max(28,mid.x-(bubble?19:half)-4));
        const targets=magnet?[{...mid,r:32,id:'Pin'}]:['A','B','C'].map((id,i)=>({
          x:mid.x+(i-1)*pitch,y:mid.y+(bubble?(i===1?22:-22):0),
          r:bubble&&i===1?c/2:size/2,id
        }));
        const ranked=targets.map(t=>({...t,edge:distance(probe,t)-t.r})).sort((x,y)=>x.edge-y.edge);
        let candidate=null;
        if(inside()){
          if(magnet||bubble)candidate=(bubble&&a)||ranked[0].edge<=0?ranked[0]:null;
          else candidate=ranked.find(t=>within(probe,t,half));
        }
        const start=targets.find(t=>t.id===owner);
        let eligible=candidate?.id;
        if(pressing){
          eligible=start&&inside()&&(retain?within(probe,start,half+b)&&(!candidate||candidate.id===owner):candidate?.id===owner)?owner:null;
        }
        return {targets,ranked,half,pitch,eligible,start};
      }

      function paint(){
        if(disposed)return;
        const [a,b,c]=params;
        const {targets,ranked,half,pitch,eligible,start}=geometry();
        const mid=center(),near=ranked[0],distanceFromCenter=distance(probe,mid);
        let under='',over='',pins='',stats=[];
        if(magnet){
          const ratio=clamp(distanceFromCenter/a,0,1);
          const planned=inside()?Math.min(distanceFromCenter,4*b*ratio*(1-ratio)):0;
          const pull=motion.matches?0:planned;
          const scale=pull/(distanceFromCenter||1);
          const icon={x:mid.x+(probe.x-mid.x)*scale,y:mid.y+(probe.y-mid.y)*scale};
          const face=c?mid:icon;
          under=circle(mid,a,'#f3a34217',orange,'stroke-dasharray="5 5"')+(inside()?line(mid,probe,orange):'');
          pins=circle(face,32,eligible?violet:green,'white')+
            `<path transform="translate(${icon.x} ${icon.y})" d="M0 11Q-8 3-8-3a8 8 0 1 1 16 0Q8 3 0 11Z" fill="white"/>`+
            circle({x:icon.x,y:icon.y-3},3,green);
          over=circle(mid,32,'none',violet,'stroke-dasharray="5 3"');
          stats=[inside()?'Distance '+pxLabel(distanceFromCenter):'Pointer outside','Shift '+pxLabel(pull),c?'Inner symbol':'Moving face',motion.matches?'Reduced motion · '+pxLabel(planned)+' suppressed':'Radius '+pxLabel(a)];
        }else if(bubble){
          const runner=ranked[1],radius=a?Math.min(near.edge+2*near.r,Math.max(0,runner.edge)):0;
          if(a){
            const fraction=runner.edge/(runner.edge+runner.r);
            const edge={x:probe.x+(runner.x-probe.x)*fraction,y:probe.y+(runner.y-probe.y)*fraction};
            under=circle(probe,radius,'#6451d824',violet)+line(probe,edge,orange)+circle(edge,3,orange);
            if(radius<near.edge+2*near.r)under+=circle(near,near.r+3,'#6451d824',violet);
          }
          stats=[a?'Bubble '+pxLabel(radius):'Point cursor','Nearest '+near.id+' · '+pxLabel(Math.max(0,near.edge)),'B Ø '+pxLabel(c),'Spread '+pxLabel(pitch)];
        }else{
          under=targets.map(t=>square(t,half,violet)).join('');
          if(retain){
            under+=square(start||targets[1],half+b,orange);
            stats=['Start '+pxLabel(2*half),'Release '+pxLabel(2*(half+b)),'Gap '+pxLabel(pitch-28)];
          }else{
            const overlap=Math.max(0,2*half-pitch);
            if(overlap)for(const t of targets.slice(1)){
              const x=t.x-pitch/2;
              under+=`<rect x="${x-overlap/2}" y="${t.y-half}" width="${overlap}" height="${2*half}" fill="#f3a34266"/>`+line({x,y:t.y-half},{x,y:t.y+half},orange);
            }
            stats=['Start '+pxLabel(2*half),'Overlap '+pxLabel(overlap),'Gap '+pxLabel(pitch-a)];
          }
        }
        if(!magnet)for(const t of targets){
          const active=eligible===t.id;
          if(active)pins+=circle(t,t.r+3,'white',violet);
          pins+=circle(t,t.r,active?violet:green)+`<text x="${t.x}" y="${t.y+4}" fill="white">${t.id}</text>`;
        }
        if(selected){
          const t=targets.find(x=>x.id===selected);
          if(t)pins+=`<path d="M${t.x-5} ${t.y+t.r+12}l4 4 7-8" stroke="${green}" stroke-width="3" fill="none"/>`;
        }
        const marker=outside?'':circle(probe,pressing?7:5,pressing?orange:'#152d38','white');
        scene.innerHTML=`<g class="ix-debug">${under}</g>${pins}<g class="ix-debug">${over}</g>${marker}`;
        stats.push(eligible?'Target '+eligible:retain&&!pressing?'Outside start area':'No target');
        metrics.innerHTML=stats.map(v=>'<span>'+v+'</span>').join('');
      }
      function message(text){if(result.textContent!==text)result.textContent=text}
      function initial(){
        const mid=center();
        probe={x:mid.x+(magnet?39:bubble?-34:0),y:mid.y-(retain?32:kind==='hit'?20:0)};
        owner=retain?'B':null;pressing=retain;selected=null;
        message(retain?'Sample hold · B owns the press.':'Move the probe or try Replay.');
        paint();
      }
      function press(){
        pressing=false;owner=geometry().eligible;
        pressing=true;selected=null;
        message(owner?'Holding '+owner:'Press started outside a target.');
        paint();
      }
      function release(){
        selected=geometry().eligible;
        message(selected?'Selected '+selected:owner?'Canceled · released outside '+owner:'Miss · no pin acquired.');
        pressing=false;owner=null;paint();
      }
      function stop(){
        cancelAnimationFrame(frame);frame=0;pressing=false;owner=null;keys=false;
        if(liveID!=null&&board.hasPointerCapture(liveID))board.releasePointerCapture(liveID);
        liveID=null;
      }
      function manual(){
        outside=false;
        if(!frame&&!demo)return;
        stop();demo=false;selected=null;message('Choose a pin.');
      }
      function locate(e){
        const rect=board.getBoundingClientRect();
        probe={x:e.clientX-rect.left,y:e.clientY-rect.top};
      }
      board.onpointerdown=e=>{
        if(!e.isPrimary||e.button!==0)return;
        manual();stop();liveID=e.pointerId;board.setPointerCapture(liveID);locate(e);press();
      };
      board.onpointermove=e=>{
        if(!e.isPrimary||keys||liveID!=null&&e.pointerId!==liveID)return;
        manual();locate(e);paint();
      };
      board.onpointerup=e=>{
        if(liveID===e.pointerId){locate(e);liveID=null;release()}
      };
      board.onpointerleave=e=>{
        if(magnet&&e.pointerType==='mouse'&&liveID==null&&!keys&&!frame&&!demo){outside=true;paint()}
      };
      function cancel(){
        stop();demo=false;message('Canceled.');paint();
      }
      board.onpointercancel=board.onlostpointercapture=e=>{if(e.pointerId===liveID)cancel()};
      board.onblur=()=>{if(keys||liveID!=null)cancel()};
      board.onclick=e=>{if(e.detail===0&&!keys){manual();press();release()}};
      board.onkeydown=e=>{
        const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
        if(e.key==='Escape'){e.stopPropagation();cancel();return}
        if(!dir&&e.key!==' '&&e.key!=='Enter')return;
        e.preventDefault();manual();
        if(dir){
          const step=e.shiftKey?1:6;
          probe.x=clamp(probe.x+step*dir[0],0,board.clientWidth);
          probe.y=clamp(probe.y+step*dir[1],0,board.clientHeight);
          const target=geometry().eligible;
          message(target?'Target '+target:'Outside target');paint();
        }else if(!keys&&!e.repeat){keys=true;press()}
      };
      board.onkeyup=e=>{
        if(keys&&(e.key===' '||e.key==='Enter')){e.preventDefault();keys=false;release()}
      };
      function replay(){
        stop();demo=false;outside=false;selected=null;message('Replay in progress');
        // Offsets from the board center, with explicit press and release events.
        const path=magnet?[[0,102,0],[900,39,0,press],[1200,39,0,release],[2000,12,0,press],[2300,12,0,release]]:
          bubble?[[0,-96,-32],[850,-32,0,press],[1050,-32,0,release],[1900,36,0,press],[2200,36,0,release]]:
          retain?[[0,0,0,press],[850,0,-32],[1150,0,-32,release],[1950,0,-32,press],[2350,0,-32,release]]:
          [[0,0,-62],[800,0,-20,press],[1050,0,-20,release],[1950,22,0,press],[2250,22,0,release]];
        let next=0;
        const start=performance.now();
        function tick(now){
          const ms=now-start,mid=center();
          while(next<path.length&&ms>=path[next][0]){
            const [,dx,dy,action]=path[next++];
            probe={x:mid.x+dx,y:mid.y+dy};action?.();
          }
          if(next===path.length){frame=0;paint();return}
          if(next&&!motion.matches){
            const [t,x,y]=path[next-1],[end,u,v]=path[next],f=(ms-t)/(end-t);
            probe={x:mid.x+x+(u-x)*f,y:mid.y+y+(v-y)*f};
          }
          paint();frame=requestAnimationFrame(tick);
        }
        frame=requestAnimationFrame(tick);
      }
      const resize=()=>{
        const mid=center();
        if(!mid.x||!mid.y)return;
        if(!demo&&(mid.x!==previous.x||mid.y!==previous.y)){
          probe.x=clamp(probe.x+mid.x-previous.x,0,2*mid.x);
          probe.y=clamp(probe.y+mid.y-previous.y,0,2*mid.y);
        }
        previous=mid;
        if(demo)initial();else paint();
      };
      const observer=new ResizeObserver(resize);observer.observe(board);
      motion.addEventListener('change',resize);
      initial();
      return {
        update(v){params=v;resize()},
        replay,
        dispose(){disposed=true;stop();observer.disconnect();motion.removeEventListener('change',resize)}
      };
    };
  }
})();
