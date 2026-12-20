// Manual input, keyboard probes and deterministic sample replays use one model.
(() => {
'use strict';
const g=window.guide;
const {range,pick,clamp,wc,mdn}=g.workshop;
const {practice,trace,line,disk,rect,label,path,point,distance,palette:{ink,green,amber,violet,fog}}=g.workshop.pointer;
const conf=['Android Developers · View configuration','https://developer.android.com/reference/kotlin/androidx/compose/ui/platform/ViewConfiguration'];
const detect=['Android Developers · Recognizing gestures','https://developer.android.com/develop/ui/views/touch-and-input/gestures/detector'];
const cancel=wc('pointer-cancellation','Pointer cancellation');
const gestures=wc('pointer-gestures','Pointer gestures');
const capture=mdn('API/Element/setPointerCapture','Pointer capture');
const aborted=mdn('API/Element/pointercancel_event','Pointer cancellation events');
const draw=wc('dragging-movements','Dragging alternatives');
const ms=(label,min,max,d,hint,step=50)=>range(label,min,max,d,' ms',hint,step);
const u=(label,min,max,d,hint,step=1)=>range(label,min,max,d,' u',hint,step);
const radius=(p,r)=>disk(p.x,p.y,r,'#efe5fc66',violet,1.5);
const lineTrace=events=>path(events,amber,2,'4 4');
const held=(events,clock)=>Math.max(0,(events.at(-1).phase==='up'?events.at(-1).t:clock)-events[0].t);
const trail=(x=200,y=114,title='Beacon')=>disk(x,y,31,'#eef5ef',green)+label(x,y,title,green,14);
const unit='The board spans 400 drawing units. ';
const group='Press, hold and release';
practice({
  id:'long-press',title:'Long press and movement tolerance',group,
  fields:[ms('Hold threshold',250,1200,650,'Prepare a secondary action after a stable hold.'),u('Allowed drift',2,45,17,'Leave the ring to permanently disarm this attempt.')],
  refs:[conf,detect,cancel],neighbors:['press-retention','drag-hysteresis','double-tap'],
  why:'A stable hold can reveal a secondary command without another visible button. A movement limit keeps the start of a drag from being mistaken for a long press.',
  watch:'Hold inside the ring, or replay a drift out and back. Raise tolerance above the farthest point. Release to open details.',
  limit:'Hidden holds are hard to discover. Provide the same action visibly and defer to platform timing and accessibility settings.',
  prompt:'Separate tap, long press and movement. Track maximum displacement, keep a visible alternate action and commit only on valid release.',
  check:'Try a short tap, a sustained hold, a large excursion returning to center and pointer cancellation. Confirm each gesture can perform at most one action.',
  note:['How long and how still?',unit+'Android exposes gesture timeouts and movement thresholds. This model measures the furthest point from the start and remembers a break even after re-entry. It arms on time and commits on release.',
    'Replay at 650 ms with 17 and 24 units of tolerance. Inspect the peak drift before the contact returns.'],
  sample:trace([0,200,114,'down'],[140,202,116],[340,220,114],[500,208,113],[700,205,115],[930,201,114,'up']),
  help:'Hold on Beacon. The bar fills over time. Returning after a movement breach keeps the hold canceled.',hold:true,
  view([duration,tolerance],points,clock,{last,pressed,cancel}){
    const first=points[0],peak=Math.max(...points.map(p=>distance(first,p)));
    const elapsed=held(points,clock),valid=distance(first,point(200,114))<=31&&peak<=tolerance;
    const ready=valid&&elapsed>=duration;
    const color=!valid||cancel?amber:ready?green:violet;
    return {
      shape:trail()+label(200,25,ready?'Details ready':valid?'Hold to inspect':'Movement canceled hold',color)+rect(55,181,290,13,fog)+rect(55,181,290*Math.min(1,elapsed/duration),13,color),
      debug:radius(first,tolerance)+lineTrace(points),
      trace:'Hold '+Math.round(elapsed)+' / '+duration+' ms   ·   peak '+peak.toFixed(1)+' / '+tolerance+' u',
      message:last.phase==='idle'?'Press on the target':!valid?'No action':pressed?(ready?'Release to inspect':'Holding…'):ready?'Route details opened':'Tap · route selected'
    };
  }
});

practice({
  id:'double-tap',title:'Double-tap disambiguation',group,
  fields:[ms('Maximum gap',100,650,300,'Measure first release to second press.'),u('Maximum separation',4,50,24,'Measure between press locations.')],
  refs:[conf,detect,gestures],neighbors:['long-press','gesture'],
  why:'Two nearby taps in a short interval can express one secondary command. Requiring both time and proximity leaves distant taps independent.',
  watch:'Replay two taps. Move the deadline across 260 ms, then set the radius below 18. Try two taps of your own on the map.',
  limit:'Waiting to disambiguate costs time. Keep a direct alternative, especially when timing two taps would exclude people.',
  prompt:'Resolve single and double taps using platform gesture settings and position. Preserve immediate reversible feedback and offer the secondary command directly.',
  check:'Test just inside and outside each limit. Include movement, interruption and distant rapid taps. Do not send both an irreversible single action and a double action.',
  note:['Which time gap counts?',unit+'Android defines double-tap timeout between the first release and second press. This simplified map additionally limits each tap to 250 ms and eight units of movement. It highlights points locally without changing real navigation.',
    'Use a 300 ms gap and 24 units of separation. Drop the gap to 250 ms or reduce separation to 17.'],
  sample:trace([0,191,114,'down'],[120,191,114,'up'],[380,209,114,'down'],[480,209,114,'up']),
  help:'Tap twice or press Space twice for each contact. The ring marks the allowed second start.',multi:1000,tail:680,
  view([timeout,tolerance],points,clock,{last,pressed}){
    const strokes=[];
    for(const p of points){if(p.phase==='down')strokes.push([]);strokes.at(-1)?.push(p)}
    const [a,b]=strokes,first=a?.[0]||last,second=b?.[0],gap=b?second.t-a.at(-1).t:null;
    const d=b?distance(first,second):null;
    const valid=s=>s&&s.at(-1).phase==='up'&&s.at(-1).t-s[0].t<=250&&s.every(p=>distance(s[0],p)<=8);
    const ok=valid(a)&&valid(b)&&gap<=timeout&&d<=tolerance;
    const msg=pressed?'Contact in progress':!a?'Position the probe':!valid(a)||b&&!valid(b)?'Contact outside tap rules':b?ok?'Double tap · zoom':'Two independent taps':clock-a.at(-1).t<=timeout?'Waiting for second tap':'Single tap';
    return {
      shape:path([point(36,179),point(95,99),point(190,114),point(299,47),point(370,143)],fog,18)+disk(first.x,first.y,9,green)+(second?disk(second.x,second.y,9,ok?green:amber):'')+label(200,28,msg),
      debug:radius(first,tolerance)+(second?line(first,second,violet,2,'4 4'):''),
      trace:'Gap '+(gap===null?'—':Math.round(gap))+' / '+timeout+' ms   ·   distance '+(d===null?'—':d.toFixed(1))+' / '+tolerance+' u',
      message:msg
    };
  }
});

practice({
  id:'dwell-selection',title:'Dwell activation and rest zones',group,
  fields:[ms('Dwell time',250,1500,750,'A full uninterrupted visit activates the target.'),u('Target radius',20,54,34,'The quiet area between targets resets dwell.')],
  refs:[['Microsoft Support · Eye control and dwell','https://support.microsoft.com/en-us/accessibility/windows/eye-control/eye-control-basics-in-windows'],['Jacob · Eye gaze in interfaces (PDF)','https://www.cs.tufts.edu/~jacob/papers/hot.pdf']],
  neighbors:['hover-intent','long-press','suggestion-threshold'],
  why:'Holding a pointer over a target can replace a separate press. A neutral place to rest lets someone look without selecting a command.',
  watch:'Press and keep the dot on Lake. Cross the neutral gap and hold over Pier. Compare a short visit with a complete dwell.',
  limit:'Looking and choosing are different intentions. Real eye-control users need calibration, pause and correction. This pointer exercise collects no gaze data.',
  prompt:'Offer an optional dwell mode with a progress cue, neutral space, explicit pause and a reversible outcome. Preserve ordinary keyboard and pointer access.',
  check:'Cross quickly, pause in the gap, dwell on one control and remain there. Verify a single activation per continuous visit and an immediate way to stop dwell.',
  note:['Can a person look without acting?',unit+'Windows eye control uses dwelling and provides pause controls. This model starts tracking only during a press and stops on release. The pointer represents a hypothetical gaze location. It is not measured eye tracking.',
    'Scrub to 550 ms and 1500 ms. Compare 450 and 750 ms thresholds. No time spent in the gap transfers to a neighbor.'],
  sample:trace([0,115,114,'down'],[300,110,117],[560,168,113],[680,200,114],[810,282,114],[1230,285,112],[1760,288,115,'up']),
  start:point(115,114),hold:true,help:'Press to simulate tracking. Move into the gap to reset progress. Release to stop.',
  view([wait,r],pts,clock,{pressed,last}){
    const dots=[point(115,114),point(285,114)];
    let current=-1,since=0,chosen=-1,progress=0,completed=0;
    for(let i=0;i<pts.length;i++){
      const p=pts[i],at=dots.findIndex(d=>distance(d,p)<=r);
      if(at!==current){current=at;since=p.t;progress=0}
      if(current<0||p.phase==='idle'||p.phase==='up'||p.phase==='cancel')continue;
      const duration=(pts[i+1]?.t??clock)-since;
      if(duration>=wait&&progress<1){chosen=current;completed++}
      progress=Math.min(1,duration/wait);
    }
    const names=['Lake','Pier'];
    return {
      shape:label(200,27,'Rest in the gap')+rect(183,54,34,120,'#e1eae4')+
        dots.map((d,i)=>disk(d.x,d.y,r,i===chosen?green:'#f4f6ed',green)+label(d.x,195,names[i])).join('')+
        rect(70,210,260,8,fog)+rect(70,210,260*progress,8,violet),
      debug:current>=0?radius(dots[current],r+6):'',
      trace:'Dwell '+wait+' ms   ·   radius '+r+' u   ·   activations '+completed,
      message:(pressed?'Tracking':'Stopped')+' · '+(chosen<0?'no route chosen':names[chosen]+' chosen')
    };
  }
});

practice({
  id:'pointer-capture',title:'Pointer capture during a drag',group,
  fields:[pick('Event delivery','Only inside handle|Capture pointer',1,'Compare a local listener with continued pointer delivery.'),
    u('Handle radius',12,40,22,'A move can leave the original hit area.'),u('Map margin',10,58,25,'The valid drop area is independent of pointer capture.')],
  refs:[capture,aborted,cancel],neighbors:['press-retention','drag-hysteresis'],
  why:'Capturing the active pointer lets a small handle continue receiving movement and release after the pointer leaves it. A separate drop rule decides where the action is valid.',
  watch:'Drag the marker quickly away from its starting ring. Switch delivery and replay. End near the border to cancel an invalid drop.',
  limit:'Capture is event routing. It does not grant permission to drop anywhere or prevent a platform cancellation. Touch input can also use implicit capture.',
  prompt:'Capture the initiating pointer for a drag. Preserve the original value until a valid release and clean up on pointercancel and lostpointercapture.',
  check:'Leave the original handle, return, release outside the drop area and cancel. Confirm no second pointer can steal the drag and invalid drops restore the original state.',
  note:['Who receives the last event?',unit+'The lab captures input on the whole board so it can compare two modeled handle listeners. The first stops forwarding updates once a sampled movement leaves the moving handle. The second keeps forwarding. Real platforms can supply implicit capture.',
    'Replay and inspect the first large step with a 22-unit handle. Compare final marker position and the actual release point.'],
  start:point(75,114),sample:trace([0,75,114,'down'],[160,83,115],[260,106,117],[360,166,135],[530,235,118],[720,290,94],[930,351,78,'up']),
  help:'Start on A. The orange trace is input. The dark green handle shows delivered motion.',
  view([keep,r,margin],pts,clock,{pressed,cancel,last}){
    const home=point(75,114),valid=p=>p.x>=margin&&p.x<=400-margin&&p.y>=margin&&p.y<=228-margin;
    let marker=home,delivered=0,tracking=distance(home,pts[0])<=r&&pts[0].phase!=='idle';
    for(const p of pts){
      if(!tracking||(!keep&&distance(marker,p)>r)){tracking=false;break}
      marker=p;delivered++;
    }
    const commit=!pressed&&tracking&&!cancel&&valid(marker);
    if(!pressed&&!commit)marker=home;
    return {
      shape:rect(margin,margin,400-2*margin,228-2*margin,'#e3f0e9',green)+disk(home.x,home.y,r,'none',ink)+disk(marker.x,marker.y,r,green)+label(marker.x,marker.y,'A','white'),
      debug:lineTrace(pts)+disk(last.x,last.y,7,'none',amber),
      trace:(keep?'Captured':'Handle only')+'   ·   radius '+r+' u   ·   margin '+margin+' u\nDelivered '+delivered+' / '+pts.length+' points',
      message:pressed?(tracking?'Dragging':'Handle lost the pointer'):commit?'Position saved':'Original position retained'
    };
  }
});

const aim='Aiming and dragging';
practice({
  id:'touch-callout',title:'Offset touch callout',group:aim,
  fields:[u('Finger radius',9,46,26,'The translucent disc stands for an occluding fingertip.'),
    range('Magnification',1,4,2,'×','The callout shows a magnified view of the point underneath.'),
    pick('Feedback','Direct touch|Offset detail',1,'The target coordinates stay the same.')],
  refs:[['Vogel & Baudisch · Shift, CHI 2007 (PDF)','https://www.cs.columbia.edu/~coms6998-11/papers/2007-Vogel-CHI07-Shift.pdf'],cancel],
  neighbors:['forgiving-hitboxes','target-spacing','bubble-cursor'],
  why:'A copy of the contact region drawn beside the finger reveals the target normally hidden underneath. Moving the contact adjusts the same point in both views.',
  watch:'Aim at the middle pin. Compare direct touch with the offset view while keeping the contact position fixed.',
  limit:'A detached preview covers another part of the screen and requires attention to move between two places. Prefer naturally large targets where space permits.',
  prompt:'Show an offset detail view for precise touch placement. Preserve the underlying target coordinates, allow adjustment before release and offer an alternate selection method.',
  check:'Validate the reticle at the center and edges under different scales. Test occlusion, release away from a pin and cancellation.',
  note:['What is underneath the finger?',unit+'The Shift research investigated a displaced callout for small targets. This adaptation always shows a magnified detail when enabled, and uses a simulated fingertip. The original paper describes additional activation behavior.',
    'Place the dot near the center with the arrows. Compare direct and offset feedback without changing the model’s hit radius.'],
  sample:trace([0,161,111,'down'],[200,180,102],[400,188,115],[630,203,116],[780,197,110],[980,200,114,'up']),
  help:'Use the arrow keys to inspect small changes. The black dot represents the center of the fingertip.',
  view([finger,zoom,lens],pts,clock,{cursor:p,pressed,cancel}){
    const dots=[point(178,106),point(200,114),point(222,108)],index=dots.findIndex(d=>distance(d,p)<=7);
    const place=point(p.x<200?326:74,p.y<110?164:62);
    let shape=label(200,25,'Three close trail pins')+line(dots[0],dots[2],fog,8);
    shape+=dots.map((d,i)=>disk(d.x,d.y,7,i===index?green:violet)+label(d.x,150,'ABC'[i])).join('');
    shape+=disk(p.x,p.y,finger,'#d39061ed','#9b572f');
    if(lens){
      shape+=line(p,place,amber,1,'4 4')+rect(place.x-60,place.y-53,120,106,'#fffcf6',ink);
      dots.forEach((d,i)=>{
        const x=(d.x-p.x)*zoom,y=(d.y-p.y)*zoom;
        if(Math.abs(x)<60&&Math.abs(y)<53){
          const radius=Math.min(7*zoom,60-Math.abs(x),53-Math.abs(y));
          shape+=disk(place.x+x,place.y+y,radius,i===index?green:violet);
        }
      });
      shape+=line(point(place.x-8,place.y),point(place.x+8,place.y),amber)+line(point(place.x,place.y-8),point(place.x,place.y+8),amber);
    }
    return {shape,debug:lineTrace(pts),trace:'Obstruction '+finger+' u   ·   detail '+zoom+'×   ·   hit radius 7 u',
      message:(pressed?'Pointing':'At release')+' · '+(index<0?'between pins':'pin '+'ABC'[index])};
  }
});

practice({
  id:'pie-menu',title:'Radial menu and neutral center',group:aim,
  fields:[range('Sectors',4,10,6,'','Each choice owns an equal angle.',2),u('Neutral radius',10,64,28,'Move back to the center to cancel.'),
    range('Rotation',-45,45,0,'°','Rotate boundaries without changing movement distance.',5)],
  refs:[['Callahan et al. · Pie and linear menus (PDF)','https://www.cs.umd.edu/users/ben/papers/Callahan1988empirical.pdf'],gestures,cancel],
  neighbors:['actions-menu','steering-law','gesture'],
  why:'Putting choices around a common origin lets direction select a sector. A neutral zone gives a place to cancel before release.',
  watch:'Move outward from the center. Rotate the boundaries under the same point and add sectors. Release in the center to cancel.',
  limit:'More sectors narrow the allowable angle. Long names need room. Provide ordinary named actions for people who cannot make the gesture.',
  prompt:'Prototype a direction-based command menu with a neutral center and explicit release. Preserve consistent command positions and a standard keyboard alternative.',
  check:'Sweep each boundary from both sides. Verify wraparound at zero degrees, cancellation in the center and stable labels when the menu reopens.',
  note:['Which part of the movement chooses the command?',unit+'Callahan and colleagues compared pie and linear menus. This demonstration isolates the angle rule and makes no speed claim. The sample uses numbered slots so their angular width is visible.',
    'Compare four with ten sectors at the same endpoint. Move back inside the center and release without choosing.'],
  sample:trace([0,200,114,'down'],[170,206,93],[330,226,76],[480,268,69],[610,246,57],[840,240,54,'up']),
  help:'Move through a sector and release. The inner circle cancels. Numbers mark practice commands.',
  view([n,dead,rotation],pts,clock,{cursor:p,pressed}){
    const center=point(200,114),width=2*Math.PI/n,base=rotation*Math.PI/180-Math.PI/2-width/2;
    const angle=(Math.atan2(p.y-114,p.x-200)-base+4*Math.PI)%(2*Math.PI);
    const selected=distance(center,p)<dead?-1:Math.min(n-1,Math.floor(angle/width));
    const at=(theta,r)=>point(200+r*Math.cos(theta),114+r*Math.sin(theta));
    let shape='',debug='';
    for(let i=0;i<n;i++){
      const a=base+i*width,x=at(a,108),y=at(a+width,108),z=at(a+width/2,85);
      shape+=`<path d="M200 114 L${x.x} ${x.y} A108 108 0 0 1 ${y.x} ${y.y} Z" fill="${selected===i?green:i%2?'#dceae0':'#eff3e9'}" stroke="#fff"/>`+label(z.x,z.y,i+1,selected===i?'white':ink,18);
    }
    shape+=disk(200,114,dead,'#fffaf0',amber);
    debug+=line(center,p,amber,2);
    return {shape,debug,trace:'Sector width '+360/n+'°   ·   rotation '+rotation+'°   ·   neutral '+dead+' u',
      message:selected<0?'No selection':(pressed?'Aiming at ':'Command ')+(selected+1)};
  }
});


function spacing(a,b,gap){
  const halfA=a<24?12:a/2,halfB=b<24?12:b/2;
  const centers=(a+b)/2+gap;
  return {clearance:centers-halfA-halfB,centers,needed:halfA+halfB-(a+b)/2};
}
function scroll(pts,clock,band,maxSpeed){
  const rate=y=>maxSpeed*(clamp((y-(228-band))/band,0,1)-clamp((band-y)/band,0,1));
  let offset=192;
  for(let i=0;i<pts.length;i++){
    const p=pts[i],dt=((pts[i+1]?.t??clock)-p.t)/1000;
    if(!['up','idle','cancel'].includes(p.phase))offset=clamp(offset+dt*rate(p.y),0,540);
  }
  return {offset,speed:rate(pts.at(-1).y)};
}
function coast(pts,clock,slowdown,threshold){
  const last=pts.at(-1),first=pts[0];
  const recent=pts.slice().reverse().find(p=>last.t-p.t>=70)||first;
  const elapsed=Math.max(.001,(last.t-recent.t)/1000);
  const speed=clamp((recent.x-last.x)/elapsed,-950,950);
  const start=clamp(380+first.x-last.x,0,760);
  const launch=last.phase==='up'&&Math.abs(speed)>=threshold?speed:0;
  const dt=Math.max(0,(clock-last.t)/1000);
  const time=Math.min(Math.abs(launch)/slowdown,dt);
  const delta=launch*time-Math.sign(launch)*slowdown*time*time/2;
  const offset=clamp(start+delta,0,760);
  const v=offset===0||offset===760||dt>=Math.abs(launch)/slowdown?0:Math.sign(launch)*(Math.abs(launch)-time*slowdown);
  return {speed,start,launch,offset,v};
}
g.workshop.gestures={spacing,scroll,coast};
practice({
  id:'target-spacing',title:'Spacing around small targets',group:aim,
  fields:[range('Target A',12,32,16,'px','Size of the square hit region in the fictional interface.'),
    range('Target B',12,36,32,'px','An undersized neighbor gets its own test circle.'),
    range('Edge gap',0,18,4,'px','The circles measure spacing and never increase the actual target.')],
  refs:[wc('target-size-minimum','Minimum target size and spacing')],neighbors:['targets','forgiving-hitboxes','touch-callout'],
  why:'A small control needs clearance from competing targets. The spacing test uses an imaginary circle around each undersized target. That circle does not make the button easier to hit.',
  watch:'Compare a 16 px square beside a 32 px one. Move the gap from 3 to 4. Set both to 16 and try an 8 px gap.',
  limit:'This checks identical-height center lines and two square targets only. WCAG 2.5.8 includes additional exceptions. Larger usable targets can still be preferable.',
  prompt:'Measure effective target boxes and neighboring gaps at each breakpoint. Preserve the icon positions where possible and increase active area or spacing where it is insufficient.',
  check:'Test each target below 24 CSS pixels using a centered 24 px diameter circle. Inspect neighboring targets and other undersized circles, including actual clipping and responsive variants.',
  note:['When does an undersized neighbor need another circle?','WCAG 2.2 criterion 2.5.8 at AA allows a spacing exception. This enlarged schematic uses CSS pixel dimensions for a hypothetical layout. The board scales the whole arrangement for inspection. The pass message applies only to the simplified size or spacing geometry.',
    'Press inside the outline circle but outside a square. Compare the spacing result with the actual hit. A 16 px square beside another 16 px square needs an 8 px gap here.'],
  sample:trace([0,61,97,'down'],[120,91,105],[350,119,108],[550,155,111],[760,186,111],[980,198,114,'up']),
  help:'Try a press between the green squares. Their colored area is the modeled hit region. Outlines show spacing only.',
  view([a,b,gap],pts,clock,{cursor:p}){
    const {needed,clearance,centers}=spacing(a,b,gap);
    const scale=3.5,ok=clearance>=0;
    let shape=label(200,24,'Gap '+gap+' px'),debug='',hit='Gap';
    for(const [i,w] of [a,b].entries()){
      const x=200+(i?1:-1)*scale*centers/2,r=w*scale/2;
      if(Math.abs(p.x-x)<=r&&Math.abs(p.y-114)<=r)hit='AB'[i];
      shape+=rect(x-r,114-r,2*r,2*r,green,'none',0)+label(x,114,'AB'[i],'white',19)+label(x,192,w+' px');
      if(w<24)debug+=disk(x,114,12*scale,'none',ok?violet:amber);
    }
    return {shape,debug,trace:'Needed gap '+needed+' px   ·   clearance '+clearance+' px   ·   test circle Ø 24 px',
      message:(ok?'Size or spacing met':'Spacing short')+' · '+(hit==='Gap'?'no hit':'on '+hit)};
  }
});

practice({
  id:'edge-autoscroll',title:'Edge scrolling during drag',group:aim,
  fields:[u('Edge zone',18,78,46,'The shaded top and bottom zones cause scrolling.'),
    range('Maximum speed',60,480,240,' u/s','Speed grows toward the edge.',20)],
  refs:[['Atlassian · Drag auto-scrolling','https://github.com/atlassian/react-beautiful-dnd/blob/master/docs/guides/auto-scrolling.md'],capture,draw],
  neighbors:['edge-resistance','reorder-listbox','drag-alternative'],
  why:'A drag can reach a destination beyond the visible list when the list scrolls under a stationary pointer. A speed ramp gives finer control near the inner boundary.',
  watch:'Drag toward the bottom and hold. Return to the middle to stop. Scrub the sample without moving the pointer.',
  limit:'Wide zones can leave no safe resting space. Fast scrolling makes it easy to overshoot. Offer explicit move controls as an alternative.',
  prompt:'Scroll the intended list near its edges while dragging. Preserve the grabbed item, stop immediately on release and expose equivalent move controls.',
  check:'Hold at the inner boundary, outer edge and scroll limit. Verify speed changes with depth and elapsed time, stops on cancellation and never moves an unrelated container.',
  note:['How far can a stationary pointer travel?',unit+'Atlassian documents auto-scrolling near an edge. This version uses a linear ramp and integrates the previous position over elapsed time. The list preview has sixteen rows and a bounded offset. It previews a landing row without modifying records.',
    'Replay with a 46-unit band and 240 units per second. Inspect the offset through the stationary interval. Reduce the band to 18 and repeat.'],
  sample:trace([0,200,112,'down'],[120,170,155],[280,175,196],[470,175,211],[1570,175,211],[1760,175,141],[2030,175,125,'up']),
  hold:true,help:'Hold near the top or bottom. The centered labels show which row is under the pointer.',
  view([band,max],pts,clock,{cursor:p,pressed,cancel}){
    const {offset,speed}=scroll(pts,clock,band,max);
    const row=Math.min(15,Math.floor((offset+p.y)/48));
    let shape='';
    for(let i=0;i<16;i++){
      const y=i*48-offset;
      if(y<-48||y>228)continue;
      shape+=rect(22,y+2,356,44,i===row?green:i%2?'#e0eee8':'#f3f5ef')+label(200,y+24,'Stop '+(i+1),i===row?'white':ink);
    }
    const debug=rect(0,0,400,band,'#d784332a','none',0)+rect(0,228-band,400,band,'#d784332a','none',0)+line(point(0,p.y),point(400,p.y),amber);
    const stopped=offset===0&&speed<0||offset===540&&speed>0;
    return {shape,debug,trace:'Zone '+band+' u   ·   cap '+max+' u/s\nOffset '+offset.toFixed(1)+' u   ·   speed '+(pressed&&!stopped?speed.toFixed(1):'0')+' u/s',
      message:(pressed?'Over ':'Release row · ')+'stop '+(row+1)};
  }
});

practice({
  id:'fling-scroll',title:'Fling threshold and deceleration',group:aim,
  fields:[range('Launch threshold',40,760,140,' u/s','A slow release stops immediately.',20),
    range('Deceleration',500,2800,1100,' u/s²','Larger values shorten the coast.',100)],
  refs:[['Android Developers · Scrolling and flinging','https://developer.android.com/develop/ui/views/touch-and-input/gestures/scroll'],detect],
  neighbors:['edge-resistance','axis-lock','edge-autoscroll'],
  why:'A quick release can keep a long list moving. A launch threshold separates a deliberate fling from a careful drag, and deceleration controls the stopping distance.',
  watch:'Replay a leftward swipe. Raise the launch threshold, then restore it and increase deceleration. Inspect the distance traveled after release.',
  limit:'A fixed slowdown is an approximation. Platform scrollers may use different velocity estimates, friction and boundary behavior. Respect motion preferences and direct input.',
  prompt:'Tune a scroll gesture using release velocity, a minimum launch speed and bounded deceleration. Preserve precise slow drags and allow a fresh press to stop motion.',
  check:'Compare slow and fast releases in both directions. Check the end stops, interruption, cancellation and reduced-motion behavior at multiple refresh rates.',
  note:['Where does the extra travel come from?',unit+'Android distinguishes dragging from a velocity-driven fling. Here the last roughly 70 ms estimate launch speed, capped at 950 units per second. A constant slowdown and hard limits make the model inspectable. Each new stroke starts a fresh trial.',
    'At 140 units per second minimum, compare 600 and 2200 units per second squared. Scrub beyond release to see where the cards stop.'],
  sample:trace([0,295,110,'down'],[100,268,110],[200,236,108],[300,199,112],[400,152,112],[500,96,112,'up']),
  start:point(295,110),tail:2000,help:'Swipe across the cards and release. A new press starts another trial. The purple line marks the frame center.',
  view([threshold,slow],pts,clock,{pressed}){
    const {speed,start,launch,offset,v}=coast(pts,clock,slow,threshold);
    let shape=label(200,32,'Trail cards');
    for(let i=0;i<10;i++){
      const x=12+i*115-offset;
      if(x<-100||x>400)continue;
      shape+=rect(x,59,101,110,i%2?fog:'#ebeed9')+label(x+50,114,String(i+1),green,28);
    }
    const debug=line(point(200,43),point(200,188),violet,2,'4 4')+lineTrace(pts);
    return {shape,debug,trace:'Minimum '+threshold+' u/s   ·   slowdown '+slow+' u/s²\nLaunch '+Math.round(launch)+' u/s   ·   now '+Math.round(v)+' u/s   ·   coast '+Math.round(offset-start)+' u',
      message:pressed?'Dragging':v?'Coasting':launch?'Stopped after fling':'Stopped on release'};
  }
});

g.pairs.push(
  ['long-press','dwell-selection','Stable hold or target visit?','Compare the largest displacement from the start with uninterrupted time inside one target.'],
  ['target-spacing','touch-callout','Clearance or visibility?','Separate nearby active regions from the fingertip hiding a precise contact point.'],
  ['edge-autoscroll','fling-scroll','Movement during or after a drag?','Track motion while the contact is held, then inspect what continues after release.']
);
})();
