// Use a single trace for input timing and rendering. Values here are illustrative.
(() => {
'use strict';
const g=window.guide;
const {range,pick,clamp,mdn}=g.workshop;
const {practice,trace,line,disk,rect,label,path,point,distance,palette:{ink,green,amber,violet,fog}}=g.workshop.pointer;
const pressure=mdn('API/PointerEvent/pressure','Pointer pressure');
const tilt=mdn('API/PointerEvent/tiltX','Horizontal pen tilt');
const coalesced=mdn('API/PointerEvent/getCoalescedEvents','Coalesced pointer events');
const move=mdn('API/Element/pointermove_event','Pointer movement');
const euro=['Casiez, Roussel & Vogel · The 1€ filter (PDF)','https://direction.bordeaux.inria.fr/~roussel/publications/2012-CHI-one-euro-filter.pdf'];
const debounce=['MDN · Debounce','https://developer.mozilla.org/en-US/docs/Glossary/Debounce'];
const throttle=['MDN · Throttle','https://developer.mozilla.org/en-US/docs/Glossary/Throttle'];
const ms=(label,min,max,d,hint)=>range(label,min,max,d,' ms',hint,10);
const u=(label,min,max,d,hint)=>range(label,min,max,d,' u',hint);
const stroke=Array.from({length:109},(_,i)=>{
  const t=i/108;
  return {x:38+324*t,y:114-48*Math.sin(4*Math.PI*t),t:i*14,
    phase:i===0?'down':i===108?'up':'move',pressure:.12+.88*Math.sin(t*Math.PI),
    tilt:65*Math.cos(t*2*Math.PI),device:'sample'};
});
const noisy=Array.from({length:115},(_,i)=>{
  const f=clamp((i-20)/72,0,1);
  return {x:50+298*f+Math.sin(i*3.4)*6,y:165-110*Math.sin(f*Math.PI)+Math.cos(i*2.7)*6,
    t:i*16,phase:i===0?'down':i===114?'up':'move',device:'sample'};
});
const intro=point(38,114);
const raw=pts=>path(pts,amber,2,'4 4');
const sensors='Ink and pointer samples';
function smooth(pts,minimum,beta){
  // Two independent one-dimensional filters. Derivative cutoff is one Hz.
  const blend=(freq,dt)=>1/(1+1/(2*Math.PI*freq*dt));
  const result=[{x:pts[0].x,y:pts[0].y}],speed={x:0,y:0};
  for(let i=1;i<pts.length;i++){
    const dt=Math.max(.001,(pts[i].t-pts[i-1].t)/1000),out={};
    for(const axis of ['x','y']){
      const last=result.at(-1)[axis],delta=pts[i][axis]-last;
      speed[axis]+=blend(1,dt)*(delta/dt-speed[axis]);
      const cutoff=minimum+beta*Math.abs(speed[axis]);
      out[axis]=last+blend(cutoff,dt)*delta;
      out[axis+'Cutoff']=cutoff;
    }
    result.push(out);
  }
  return result;
}
function grouped(pts,size,live){
  return pts.filter((p,i)=>!i||i===pts.length-1||(live?p.delivered!==false:i%size===0));
}
function trailing(pts,t,wait,immediate){
  const output=[];
  for(const [i,p] of pts.entries()){
    if(immediate){if(!i||p.t-pts[i-1].t>=wait)output.push({...p,sent:p.t})}
    else if(p.t+wait<=(pts[i+1]?.t??t))output.push({...p,sent:p.t+wait});
  }
  return output;
}
function limited(pts,t,period,final){
  const output=[{...pts[0],sent:pts[0].t}];
  let pending=null;
  function flush(until){
    const due=output.at(-1).sent+period;
    if(final&&pending&&due<=until){output.push({...pending,sent:due});pending=null}
  }
  for(const p of pts.slice(1)){
    flush(p.t);
    if(p.t-output.at(-1).sent>=period){output.push({...p,sent:p.t});pending=null}
    else pending=p;
  }
  flush(t);
  return output;
}
g.workshop.sensorModels={smooth,grouped,trailing,limited};

practice({
  id:'pen-pressure',title:'Pressure response curves',group:sensors,
  fields:[range('Curve exponent',25,300,150,' %','100% means a linear response. Lower values amplify light contact.',25),
    u('Maximum width',6,42,28,'The sample stroke has a two-unit minimum.'),
    range('Fallback pressure',5,95,50,'%','For hardware without a pen, choose a fixed pressure.',5)],
  refs:[pressure,move],neighbors:['pen-tilt','coalesced-input','predictive-ink'],
  why:'A pressure curve maps the same physical input to a different stroke width. A curve below exponent one gives light strokes more weight, while a higher exponent reserves width for firmer contact.',
  watch:'Compare 50%, 100% and 200% at the same sample time. Draw with a pen or compare the explicit mouse fallback.',
  limit:'Normalized pen values differ across hardware and hands. A mouse can report a constant value while pressed. Provide a usable width control without requiring pressure.',
  prompt:'Apply an adjustable pressure response to measured pen input. Preserve the stroke centerline and offer an explicit width for other devices.',
  check:'Replay a fixed pressure ramp at minimum, half and maximum pressure. Verify monotonic widths, a usable fallback and no unexpected release blob.',
  note:['How much width does a light touch get?','PointerEvent.pressure uses a normalized range. This brush maps pressure p to a width of 2 + (maximum − 2) × p raised to the displayed exponent. The practice stroke uses a synthetic pressure wave. Widths are drawing units.',
    'At 50% pressure compare exponents one and two. The available width above the minimum changes from half to one quarter.'],
  sample:stroke,start:intro,initial:.72,help:'Draw with a pen or mouse. The sample has a pressure wave. The dashed line marks its unchanged center.',
  view([power,max,fallback],pts,clock,{last}){
    const width=p=>2+(max-2)*Math.pow(p,power/100);
    const sense=p=>['pen','sample'].includes(p.device)?p.pressure:fallback/100;
    const points=pts.filter(p=>p.phase!=='up'||p.device==='sample');
    const inked=points.map((p,j)=>j?line(points[j-1],p,green,width(sense(p)))+disk(p.x,p.y,width(sense(p))/2,green):disk(p.x,p.y,width(sense(p))/2,green)).join('');
    const p=sense(points.at(-1)||last);
    const curve=Array.from({length:26},(_,j)=>point(20+3*j,50-35*Math.pow(j/25,power/100)));
    return {shape:inked,debug:raw(points)+path(curve,violet,2)+disk(20+75*p,50-35*Math.pow(p,power/100),4,amber),
      trace:'Exponent '+power/100+'   ·   maximum '+max+' u   ·   fallback '+fallback+'%\nInput '+p.toFixed(2)+'   →   width '+width(p).toFixed(1)+' u',
      message:last.device==='sample'?'Synthetic pressure':last.device==='pen'?'Pen pressure':'Fixed fallback width'};
  }
});

practice({
  id:'pen-tilt',title:'Pen tilt and brush footprint',group:sensors,
  fields:[u('Footprint width',4,28,12,'Width of the tip when held vertically.'),
    range('Tilt response',0,300,180,'%','Increase sideways spread when the stylus leans.',20),
    range('Fallback tilt',-75,75,30,'°','Set the angle used by a keyboard or mouse.',5)],
  refs:[tilt,mdn('API/PointerEvent/tiltY','Vertical pen tilt')],neighbors:['pen-pressure','coalesced-input'],
  why:'A tilted tool can expose more surface than an upright tip. Mapping tilt to the brush footprint makes a change in posture visible even when the path stays the same.',
  watch:'Scrub past the first quarter of the stroke. Compare its width with the midpoint. With a mouse, adjust the fallback tilt.',
  limit:'This exercise maps one projected angle to horizontal spread. A physical brush also responds to azimuth, pressure, direction and material.',
  prompt:'Use available stylus tilt to vary the footprint independently of the centerline. Preserve upright behavior and supply an adjustable fallback for devices without tilt.',
  check:'Compare upright, equal opposite tilts and a missing sensor. Verify horizontal spread is symmetric for the same absolute tilt and endpoints remain on the input path.',
  note:['Which angle is coming from the device?','PointerEvent.tiltX gives an angle in degrees relative to the pen’s reference planes. Here a horizontal ellipse grows with the absolute sine of that angle. The sample curve is an artistic mapping, not a sensor calibration.',
    'Compare the synthetic stroke at tilt zero and ±65°. Draw on a mouse and change its fallback angle from 0 to 60°.'],
  sample:stroke,start:intro,initial:.55,help:'Inspect the same path with an upright and a leaning tip. The overlay marks the center path and latest footprint.',
  view([base,gain,fallback],pts,clock,{last}){
    const angle=p=>['pen','sample'].includes(p.device)?p.tilt:fallback;
    const width=p=>base*(1+gain/100*Math.abs(Math.sin(angle(p)*Math.PI/180)));
    const shape=pts.map(p=>`<ellipse cx="${p.x}" cy="${p.y}" rx="${width(p)/2}" ry="${base/2}" fill="${green}"/>`).join('');
    return {shape,debug:raw(pts)+line(point(last.x-width(last)/2,last.y),point(last.x+width(last)/2,last.y),amber,3),
      trace:'Base '+base+' u   ·   response '+gain+'%   ·   fallback '+fallback+'°\nTilt X '+Math.round(angle(last))+'°   →   width '+width(last).toFixed(1)+' u',
      message:last.device==='sample'?'Synthetic tilt':last.device==='pen'?'Pen tilt reported':'Fallback angle'};
  }
});

practice({
  id:'coalesced-input',title:'Coalesced pointer samples',group:sensors,
  fields:[range('Samples per event',2,18,10,'','Model a browser delivering several samples together. Real event groups come from the browser.'),
    pick('Draw path','Last sample only|Every sample',1,'Compare the same measured points without predicting new ones.')],
  refs:[coalesced,move],neighbors:['predictive-ink','one-euro','pen-pressure'],
  why:'A browser may combine movement samples before delivering an event. Reading the intermediate samples can recover curved detail that a line between event endpoints misses.',
  watch:'Increase the sample group size and compare both drawing modes. The purple dots mark event endpoints. Draw your own curve.',
  limit:'Availability and grouping vary by browser, permissions and device. Intermediates are recorded positions. They cannot reveal motion that was never sampled.',
  prompt:'Read coalesced samples where supported, in order, and fall back to the delivered pointer event. Preserve timestamps and avoid duplicating the final sample.',
  check:'Compare a curve with and without intermediate points. Test an unsupported browser, a single-sample delivery and a canceled stroke.',
  note:['Which points were measured before delivery?','The Pointer Events API can expose coalesced samples. Replay groups a known trace synthetically. Live drawing checks the method and falls back to one delivered event. The current endpoint is always drawn.',
    'Set 18 samples per event and compare modes at the same time. Look at the highest and lowest parts of the curve.'],
  sample:stroke,start:intro,help:'Draw a loop. The live path uses the sample groups received from your browser. The slider changes replay grouping.',
  view([size,all],pts,clock,{active}){
    const packets=grouped(pts,size,active),drawn=all?pts:packets;
    return {shape:path(drawn,green,7)+disk(drawn[0].x,drawn[0].y,4,green),
      debug:raw(pts)+packets.map(p=>disk(p.x,p.y,3.8,violet,'white',1)).join(''),
      trace:'Replay grouping '+size+'   ·   '+(all?'all recorded':'event endpoints')+'\nMeasured '+pts.length+'   /   endpoint count '+packets.length+'   /   drawn '+drawn.length,
      message:active?'Browser-delivered samples':'Synthetic sample batches'};
  }
});

practice({
  id:'one-euro',title:'1€ filter · speed-adaptive smoothing',group:sensors,
  fields:[range('Minimum cutoff',1,50,10,' tenths Hz','Lower values smooth slow movement more.'),
    range('Speed response',0,100,15,'','The slider value divided by 1000 scales the speed term.')],
  refs:[euro,move],neighbors:['predictive-ink','coalesced-input','drag-hysteresis'],
  why:'Filtering quiet hand motion reduces jitter but can make a fast gesture feel late. Raising the cutoff as speed increases lets more of a rapid change through.',
  watch:'Compare zero and 15 speed response at the same minimum cutoff. Inspect the noisy ends and the distance between the orange input and green output during the arc.',
  limit:'Smoothing can round intended corners. The useful speed scale depends on the units and sampling cadence. A filter cannot predict where the hand will move next.',
  prompt:'Add an adjustable speed-adaptive low-pass filter to the pointing trace. Preserve raw timestamps and reset state on a new stroke. Keep unfiltered data available for comparison.',
  check:'Replay a stationary noisy segment, a fast turn and an abrupt stop at several sample rates. Measure jitter and lag separately and verify a new stroke starts at its first sample.',
  note:['Where does smoothing help and where does it lag?','Casiez, Roussel and Vogel describe a first-order low-pass filter with a cutoff that depends on filtered speed. This implementation operates independently on both axes with a derivative cutoff of 1 Hz. It initializes derivative estimates at zero and floors the sample interval at one millisecond.',
    'Pause near 750 ms. Compare the gap to the current measured point. Inspect the ends separately before judging the rapid middle.'],
  sample:noisy,start:point(50,165),initial:.48,help:'The orange line is input and the green line is filtered output. Draw slowly, sweep quickly and stop.',
  view([base,gain],pts,clock,{last}){
    const points=smooth(pts,base/10,gain/1000),p=points.at(-1);
    return {shape:path(points,green,5)+disk(p.x,p.y,6,green),
      debug:raw(pts)+line(last,p,violet,3),
      trace:'Minimum '+base/10+' Hz   ·   β '+gain/1000+'   ·   X cutoff '+(p.xCutoff||base/10).toFixed(2)+' Hz\nCurrent gap '+distance(p,last).toFixed(1)+' u',
      message:'Adaptive filter · '+pts.length+' samples'};
  }
});

const timing='Event timing';
const input=trace(...[0,60,130,220,490,540,705,750,840,910,1150].map((t,i)=>[t,38+32*i,110,i===0?'down':i===10?'up':'move']));
function schedule(pts,events,clock,window,mode){
  const duration=Math.max(1750,clock,pts.at(-1).t+window),x=t=>22+356*t/duration;
  const strip=(y,arr,color)=>line(point(22,y),point(378,y),fog,4)+arr.map(t=>disk(x(t),y,5,color)).join('');
  return {
    shape:label(26,35,'Input · '+pts.length,ink,17,'start')+strip(69,pts.map(p=>p.t),amber)+label(26,143,'Updates · '+events.length,ink,17,'start')+strip(178,events.map(p=>p.sent),green),
    debug:line(point(x(clock),48),point(x(clock),201),violet,2,'4 3')+events.map(p=>line(point(x(p.t),75),point(x(p.sent),172),green,1)).join(''),
    trace:mode+'   ·   window '+window+' ms\nLatest update '+(events.length?Math.round(events.at(-1).sent)+' ms from input at '+Math.round(events.at(-1).t)+' ms':'pending'),
    message:events.length?'Latest applied X · '+Math.round(events.at(-1).x):'Waiting for the first update'
  };
}
practice({
  id:'debounce',title:'Debounce a burst of input',group:timing,
  fields:[ms('Quiet period',50,500,200,'A new event resets the quiet period.'),
    pick('Edge','Trailing|Leading',0,'Keep the final value after quiet or the first value that started a burst.')],
  refs:[debounce,throttle],neighbors:['throttle','stale-response','ime-composition'],
  why:'Several quick changes can represent a single unfinished intention. A trailing debounce waits for quiet and uses the last value. A leading one reacts at the start of the burst.',
  watch:'Replay and compare the two tracks. Move the quiet period past the gap from 220 to 490 ms. Drag across the board to create another stream.',
  limit:'Continuous input can postpone a trailing update indefinitely. A leading-only handler can leave the final value unapplied.',
  prompt:'Keep text editing immediate while delaying the expensive lookup until the selected quiet period. Preserve the latest input and cancel pending work on disposal.',
  check:'Test an isolated change, a burst, an event exactly at the boundary, clearing input and unmounting. Verify the intended first or last value is applied.',
  note:['When does a burst become a single action?','MDN distinguishes leading and trailing behavior. This model treats a gap equal to the wait as the beginning of a new burst. It counts only movement deliveries during a live drag, plus press and release.',
    'Set the quiet period to 200 ms. Compare the first update at the start of a burst with the final update after the last event.'],
  sample:input,tail:600,hold:true,help:'Each movement is a new value. The connecting line associates an applied update with the input it used.',
  view([wait,leading],points,t){
    const pts=points.filter(p=>p.delivered!==false);
    return schedule(pts,trailing(pts,t,wait,leading),t,wait,leading?'Leading debounce':'Trailing debounce');
  }
});
practice({
  id:'throttle',title:'Throttle continuous updates',group:timing,
  fields:[ms('Minimum interval',50,500,240,'Limit how often expensive work can run.'),
    pick('Pending value','Discard|Keep latest',1,'If input stops inside the interval, decide whether to deliver one more update.')],
  refs:[throttle,debounce],neighbors:['debounce','coalesced-input','response-time'],
  why:'A throttle limits how often expensive work runs while activity continues. Keeping the last pending value can bring the display up to date after activity stops.',
  watch:'Replay the burst and compare updates during movement. Discard the pending value and inspect the last applied position after release.',
  limit:'Too long an interval leaves tracking visibly behind the hand. Timing callbacks also cannot guarantee the browser paints on schedule.',
  prompt:'Bound expensive work during a continuous interaction. Preserve the immediate control feedback and specify whether the final pending value must be delivered.',
  check:'Replay dense and sparse input. Verify minimum update spacing, final value behavior and cancellation on disposal without duplicating a callback.',
  note:['Why does work still occur during a long burst?','MDN describes throttling as limiting execution frequency. This model fires on the first input and optionally keeps one pending update. A due update is processed before a new event at the same instant.',
    'Compare 240 ms with 400 ms. Count the green events and inspect which input each one used.'],
  sample:input,tail:600,hold:true,help:'Drag continuously, release and compare the last orange sample with the last green update.',
  view([period,final],points,t){
    const pts=points.filter(p=>p.delivered!==false);
    return schedule(pts,limited(pts,t,period,final),t,period,final?'Keep latest':'Discard pending');
  }
});
g.pairs.push(
  ['pen-pressure','pen-tilt','Pressure or tilt?','Compare the width at the same point in the synthetic stroke. The sample changes both sensors over time.'],
  ['debounce','throttle','Wait for quiet or limit update frequency?','Replay both tracks. Compare the input used for the last green update and how often the view changed before the pause.']
);
})();
