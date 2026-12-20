// Distinguish frame production, display timing, pose age and profiler reads.
(() => {
  'use strict';
  const g=window.guide;
  const {n,seq,part,track,series,note,result}=g.probes;
  const ms=x=>n(x)+' ms',us=x=>n(x)+' µs';
  const latency=['NVIDIA · Markers along the PC latency path','https://developer.nvidia.com/blog/understanding-and-measuring-pc-latency'];
  const queues=['Microsoft · Pace work before taking input','https://learn.microsoft.com/en-us/windows/uwp/gaming/reduce-latency-with-dxgi-1-3-swap-chains'];
  const queries=['Khronos · Vulkan timestamp queries','https://docs.vulkan.org/samples/latest/samples/api/timestamp_queries/README.html'];
  const {ceil,floor,min,max}=Math;

  function path(mode,poll,cpu,gpu,row){
    const tick=1000/60,submit=poll+cpu,ready=submit+gpu;
    const flip=ceil(ready/tick-1e-8)*tick,arrival=flip+tick*row/100;
    const pieces=[part('Until sample',0,poll,1,'Poll'),part('Game work',poll,submit,4,'Game'),
      part('Present to flip',submit,flip,3,'Present to flip'),part('Scan to row',flip,arrival,0,'Scan')];
    const end=flip+tick;
    return result('ms',end,[
      track('Path',pieces),
      track('CPU',[pieces[1]]),
      track('Display path',[part('GPU tail',submit,ready,3),part('Wait for refresh',ready,flip,5,'Wait'),
        part('Scan from top',flip,end,0,'Scanout')]),
      track('Counted',[pieces[mode]])],
      [['Selected interval',ms(pieces[mode].b-pieces[mode].a)],['Input to flip',ms(flip)],['Input to row',ms(arrival)]],
      ['An input can arrive just after the previous sample.','Game work ends here when the frame is submitted.',
       'The render tail and the wait for refresh share this interval.','The row marker follows the flip. No pixel response is included.'][mode],
      {marks:[note(arrival,'Row')],focus:(pieces[mode].a+pieces[mode].b)*.5/end});
  }
  g.lab('latency',path,{
    group:'Input to display',selector:'Segment',question:'How much time passes between my click and the image reaching the middle of the screen?',
    controls:['Until input sample/1 12/ ms','Game work/2 12/ ms','GPU tail/2 16/ ms','Screen row/5 95 5/%'],
    defaults:[4,6,9,50],links:[latency,['Blur Busters · Observing display scanout','https://blurbusters.com/understanding-display-scanout-lag-with-high-speed-video/']],
    heading:'One input, four boundaries',
    evidence:'NVIDIA describes input-to-start, start-to-present and present-to-displayed intervals. The last of those stops at the flip. Here the GPU tail begins with Present and a 60 Hz display flips on the first eligible refresh. The fourth interval models an ideal rolling scan over one period. Peripheral delay before input receipt, transfer overhead, blanking and pixel response are outside this model.',
    experiment:'At 4 ms before sampling, 6 ms of game work and 9 ms of remaining rendering, the first refresh is missed. Change the row from 5% to 95%. The flip time stays fixed while row arrival changes.',
    rows:[
      ['input-to-frame','Input to frame start','A press can wait in a queue until the next update reads it. That wait happens before simulation starts.','A synthetic input time skips device scanning and transport. A single press can land at an unusual phase.','Trace the first gold block from receipt to the sample.','Measure input receipt to the first update that consumes it. Keep the same input path. Check multiple arrival phases and report the spread.'],
      ['frame-to-present','Frame start to present','Tagging one update through submission isolates game-side work before the presentation call.','Present may return well before this image reaches a display. Work on other threads may overlap.','Follow the blue Game interval and compare its end with the GPU tail.','Track an input frame through simulation and submission. Keep frame identifiers across threads. Verify that the end marker belongs to its own presentation call.'],
      ['present-to-flip','Present to displayed','A submitted frame can still need drawing and a turn at the next refresh. Both contribute to the wait before a flip.','This interval stops before the scan reaches a specific row. Extra compositor queues are omitted here.','Reduce GPU tail from 9 to 6 ms at the defaults. Watch a whole refresh disappear.','Measure presentation requests and actual flip times. Keep display mode fixed. Match the same frame and separate GPU completion from the wait for refresh.'],
      ['scanout','Display scanout','On a rolling display the scan reaches each row at a different instant. A lower patch can change later than one near the top.','Different panels may scan differently, buffer the signal or respond slowly. Row time alone is not total display latency.','Move Screen row. Only the last green interval on the Path grows.','Estimate and measure scanout at several screen positions. Keep the source transition and refresh fixed. Check top, center and bottom timing separately from pixel response.']
    ]
  });

  function pose(mode,prep,wait,sample){
    const render=prep+wait,done=render+6;
    const read=[0,prep,render][mode];
    const stamp=floor(read/sample)*sample;
    const sensor=seq(ceil(done/sample),i=>part('Pose '+i,i*sample,min((i+1)*sample,done),i*sample===stamp?1:5,String(i)));
    return result('ms',done,[track('Sensor',sensor),series('Work',[['Prepare',prep,4],['GPU queue',wait,3,'Queue'],['Draw',6,0]]),
      track('Stored pose',[part('Selected pose',stamp,read,1,'Sample'),part('Held until done',read,done,2,'Held')])],
      [['Pose age at end',ms(done-stamp)],['Sensor time',ms(stamp)],['Draw starts',ms(render)]],
      ['The entire update uses the pose sampled at its start.','A later pose can enter at submission after preparation.',
       'The final transform can use the newest pose before drawing.'][mode],
      {marks:[note(read,'Read')],focus:(read+done)/2/done});
  }
  g.lab('pose',pose,{
    group:'Pose freshness',question:'Can the displayed camera react sooner without rendering faster?',selector:'Read pose',
    controls:['Preparation/2 14/ ms','Queued work/1 15/ ms','Sensor period/1 6/ ms'],defaults:[6,5,2],
    links:[['Meta · Late latching for camera and controller transforms','https://developers.meta.com/vr/documentation/unreal/unreal-late-latching/'],queues],
    heading:'A newer observation can reach the same draw',
    evidence:'Meta’s late-latching documentation describes updating poses shortly before rendering. The sensor lane holds each observation until the next. The gold slot contains the chosen pose. Every version draws for 6 ms without prediction. Only a transform can change late. Gameplay state and prior visibility decisions stay untouched.',
    experiment:'At 6 ms preparation, 5 ms queued work and a 2 ms sensor period, the draw ends at 17 ms. Compare readings taken at 0, 6 and 11 ms. The newest actual sensor stamp in the last case is 10 ms.',
    rows:[
      ['early-pose','Simulation-time pose','Reading once at the start keeps simulation and drawing anchored to the same observation.','Every queued task ages that pose before it appears.','Increase Queued work. The gold sensor slot stays at zero.','Record the pose used at simulation start. Keep scene content fixed. Measure its age at drawing and compare it with the age at display.'],
      ['submit-pose','Submission-time pose','Refreshing a view transform when sending work to the GPU can recover some of the time spent preparing the frame.','If visibility used the earlier pose, objects near the edge can be missing.','Compare the selected slot with the Sensor interval active at the end of Prepare.','Refresh the view transform at submission where supported. Preserve gameplay state. Check pose age and inspect disoccluded edges under fast motion.'],
      ['late-latch','Late latching','A supported late update can supply fresher camera or controller data after queueing, just before drawing.','The renderer needs a safe update point. Data already consumed by the GPU cannot be changed this way.','Look at Read on the edge of Draw and find the preceding sensor stamp.','Use the runtime’s late-latch path for eligible transforms. Keep simulation time unchanged. Verify that pose age falls without introducing incorrect culling or synchronization errors.']
    ]
  });

  function copies(mode,duration,minHz){
    const slow=1000/minHz,high=144,fast=1000/high;
    const factor=ceil(duration/slow-1e-8);
    const step=mode===0?fast:mode===1?slow:duration/factor;
    const end=duration*4;
    const scans=seq(ceil(end/step-1e-8),i=>{
      const t=i*step,j=floor(t/duration+1e-8);
      return part('Scan image '+(j+1),t,min(end,t+step),j%2?1:0,''+(j+1));
    });
    let count=0,last='';
    const changes=scans.filter(s=>{
      if(s.name===last)return false;
      count++;last=s.name;return true;
    });
    return result('ms',end,[
      track('New images',seq(4,i=>part('Render '+(i+1),i*duration,(i+1)*duration,i%2?1:0,String(i+1)))),
      track('Scans',scans),
      track('Min Hz slot',seq(ceil(end/slow-1e-8),i=>part('Slowest supported slot',i*slow,min(end,(i+1)*slow),i%2?5:4,'')))],
      [['Scan rate',n(1000/step,1)+' Hz'],['Extra scans',scans.length-count],['Mean wait',ms(avg(changes.map((s,i)=>s.a-i*duration)))]],
      ['Fixed peak refresh can repeat an uneven number of times.','At a fixed floor rate each new image waits for the next scan.',
       'Repeat every image enough times to stay inside the range.'][mode],{factor,step});
  }
  const avg=arr=>arr.reduce((a,b)=>a+b)/arr.length;
  g.lab('repeat',copies,{
    group:'Below the refresh floor',selector:'Scan policy',question:'Why does my display report more refreshes than the game draws?',
    controls:['Image interval/26 64/ ms','Minimum refresh/40 68 2/ Hz'],defaults:[44,50],
    links:[['AMD · Low framerate compensation','https://www.amd.com/en/products/graphics/technologies/freesync.html'],
      ['Blur Busters · Scan timing','https://blurbusters.com/understanding-display-scanout-lag-with-high-speed-video/']],
    heading:'A scan can repeat an existing image',
    evidence:'AMD explains low framerate compensation as duplicating frames to reach a supported refresh rate. This ideal periodic source starts with image one ready. The display accepts rates between the chosen floor and 144 Hz. The first two comparisons use fixed rates. In the last, knowing the cadence lets the model divide every hold into the smallest valid number of equal scans. Hardware policies can differ.',
    experiment:'Set 44 ms per image with a 50 Hz floor. An equal two-way split would take 22 ms per scan, too slow. Three scans fit. Inspect the labels to verify that there are four distinct images.',
    rows:[
      ['refresh-repeat','Fixed-refresh repetition','A fast fixed display repeatedly reads the same image until a newer one is ready. Different images can get different scan counts.','Repeated scans do not improve the temporal detail of the game simulation.','At 144 Hz count how many slots carry image 1 and image 2.','Count repeated scanouts on a fast fixed-refresh display. Keep the render rate unchanged. Verify distinct image IDs separately from the reported refresh rate.'],
      ['refresh-floor','Minimum refresh interval','A lower bound on refresh rate sets an upper bound on the time between scans. A fixed scan at that floor may miss a new image.','This fixed-floor comparison is an illustrative fallback. Actual adaptive systems can change the schedule.','Read the Min Hz slot width against the first two new-image boundaries.','Test behavior below the display’s minimum adaptive rate. Preserve frame delivery times. Check the longest allowed scan gap and which frame IDs repeat.'],
      ['lfc','Low framerate compensation','Repeating each image at a multiple of the source rate can keep scan intervals within an adaptive display’s limits.','The multiplier must fit both limits. This idealized steady cadence avoids prediction errors and hysteresis.','Raise Minimum refresh until the repeat count changes.','Measure low framerate compensation with a slow, steady sequence. Preserve the number of unique frames. Verify repeated scans and check both ends of the supported refresh range.']
    ]
  });

  function query(mode,gpu,work,period){
    const ready=gpu,read=mode===0?0:mode===1?work:ceil(ready/period)*period;
    const stall=max(0,ready-read),available=max(read,ready);
    const tail=mode===0?work:0,end=max(available+1+tail,work);
    const c=[];
    if(mode===0)c.push(part('Consume query',available,available+1,0,'Get'),part('Independent work',available+1,end,4,'Work'));
    else{
      if(mode===2){
        c.push(part('Independent work',0,min(work,available),4,'Work'));
        if(work>available)c.push(part('Resume work',available+1,work+1,4,'Work'));
      }else c.push(part('Independent work',0,work,4,'Work'));
      c.push(part('Consume query',available,available+1,0,'Get'));
    }
    const finish=max(end,...c.map(e=>e.b));
    const stride=seq(ceil(finish/period),i=>part('Potential check '+i,i*period,min(finish,(i+1)*period),i%2?5:3,String(i+1)));
    return result('ms',finish,[track('GPU pass',[part('Draw',0,ready,1)]),
      track('CPU',[...c,part('CPU stall',read,available,2,'Wait')].sort((a,b)=>a.a-b.a)),
      track('Check slots',stride)],
      [['CPU blocked',ms(stall)],['Read starts',ms(available)],['All done',ms(finish)]],
      ['Waiting now leaves independent work until later.','Running useful work first can hide some or all of the wait.',
       'Check availability at each slot and consume only a ready query.'][mode],
      {marks:[note(ready,'Ready')],focus:min(1,ready/finish)});
  }
  g.lab('query',query,{
    group:'GPU result readback',selector:'Read policy',question:'Why does adding a GPU timer slow the CPU down?',
    controls:['GPU pass/2 24/ ms','Independent work/1 20/ ms','Poll interval/1 8/ ms/Polling only. The other modes show these slots for reference.'],
    defaults:[11,8,4],links:[queries,['Microsoft · GPU queries','https://learn.microsoft.com/en-us/windows/win32/direct3d12/queries']],
    heading:'A timestamp can be written before the CPU can read it',
    evidence:'The Vulkan sample distinguishes waiting for a query from polling availability. Here each result costs 1 ms to consume on the CPU. The first two policies use a blocking read, either now or after useful work. Polls are modeled as free, and independent work can pause at a check. A real system must also avoid reusing a slot too early.',
    experiment:'Use an 11 ms pass and 8 ms independent task. Compare 11 ms of blocking with 3 ms after deferral. Select availability polling and vary the interval to change the delay between ready and read.',
    rows:[
      ['blocking-query','Blocking query read','An immediate blocking read waits for GPU completion and can turn overlapping work into a serial chain.','Waiting can be correct if the result is required immediately, but the cost alters the trace.','The red CPU span matches the entire Draw block.','Locate any blocking timestamp read on the main thread. Preserve query placement. Measure CPU stall duration with and without synchronous collection.'],
      ['deferred-query','Deferred readback','Doing independent work before reading a GPU result hides the portion of the wait that overlaps.','Reading too soon still stalls. Delaying too far can run into query reuse.','Increase Independent work until the wait vanishes.','Move GPU result collection behind safe independent work. Preserve the frame ID. Check remaining stalls and verify query slots are released before reuse.'],
      ['poll-query','Query availability','A readiness check lets other work proceed without a blocking read. Poll frequency determines how late a ready result is noticed.','A busy polling loop can waste CPU. The example gives the checks zero cost.','Find Ready, then the first check boundary on or after it.','Use nonblocking result availability with a bounded polling cadence. Preserve pending results. Verify that unavailable entries are skipped safely and eventually collected.']
    ]
  });

  function clocks(mode,offset,deviation,delay){
    const submit=4,actual=submit+delay;
    const raw=actual+offset;
    const guess=mode===0?raw:actual;
    const lo=mode===2?guess-deviation:guess,hi=mode===2?guess+deviation:guess;
    const end=max(raw,hi)+5;
    return result('µs',end,[
      track('CPU clock',[part('Submit',0,submit,4)]),
      track('GPU clock',[part('GPU raw timestamp',raw,raw+4,3,'Raw')]),
      track('Aligned',[part('GPU start estimate',guess,guess+4,0,'GPU')]),
      track('Possible start',[part('Start range',lo,hi,1,'±')])],
      [['Inferred gap',us(guess-submit)],['Actual gap',us(delay)],['Possible order',lo>submit?'After':'Uncertain']],
      ['Comparing raw counters adds the clock offset to the gap.','Paired clock readings put both starts in CPU time.',
       'If the amber band reaches Submit, order is unresolved by timing alone.'][mode],
      {marks:[note(submit,'Submit')],chart:true});
  }
  g.lab('clock',clocks,{
    group:'Aligning clock domains',selector:'Conversion',question:'Can I subtract a CPU timestamp from a GPU timestamp?',
    controls:['Clock offset/1 14/ µs','Deviation bound/0.5 3.5 0.5/ µs/Used in the uncertainty view.','Submission gap/0.5 7 0.5/ µs'],
    defaults:[7,2,1.5],links:[['Khronos · Calibrated timestamps','https://docs.vulkan.org/samples/latest/samples/extensions/calibrated_timestamps/README.html'],
      ['Khronos · Maximum deviation','https://docs.vulkan.org/refpages/latest/refpages/source/vkGetCalibratedTimestampsEXT.html'],
      ['Microsoft · Queue clock calibration','https://learn.microsoft.com/en-us/windows/desktop/api/d3d12/nf-d3d12-id3d12commandqueue-getclockcalibration']],
    heading:'Convert to one clock and retain the error bound',
    evidence:'A timestamp has a unit and a clock domain. The CPU and GPU clocks here already use microseconds and differ only by a constant offset. The paired reading removes it exactly for illustration. The final view applies a symmetric uncertainty interval to the estimated start. This is a conservative teaching bound, not a probability distribution. Raw and aligned lanes use different origins.',
    experiment:'At 7 µs of offset and 1.5 µs of true gap, direct subtraction yields 8.5 µs. Correct the offset and set an error bound of 2 µs. The estimated start range reaches before Submit.',
    rows:[
      ['clock-domain','Mixed clock domains','An apparent delay can include an arbitrary difference between the origins of two counters.','Even matching tick units do not establish matching origins. Direct subtraction here is intentionally wrong.','Compare Inferred gap with Actual gap as Clock offset changes.','Audit the origin and frequency of each trace clock. Preserve raw timestamps. Verify that the pipeline never directly subtracts readings from unrelated clocks.'],
      ['clock-calibration','Clock calibration','A paired observation allows a timestamp from one clock to be expressed in another clock’s units and origin.','Drift can invalidate an old pairing. Real clocks can also use different tick periods.','Move Clock offset and compare the raw and aligned lanes.','Separate clock conversion from event measurement. Preserve raw counter values and calibrate near the events. Verify the converted interval against a known dependency.'],
      ['clock-deviation','Calibration uncertainty','A timing gap smaller than the calibration uncertainty cannot by itself resolve the order of close events.','A known signal or dependency can still determine order independently of the timestamps.','Increase the deviation until the gold band crosses Submit.','Report the timestamp calibration bound beside short gaps. Preserve dependency markers. Check that events with overlapping timing bounds are flagged as ambiguous.']
    ]
  });

  const previous=g.inactive;
  g.inactive=(item,v)=>{
    const off=previous?.(item,v)||{};
    if(item.lab==='query'&&v[0]!==2)off[3]='Only availability checks use polling. The reference slots keep their saved spacing.';
    if(item.lab==='clock'&&v[0]!==2)off[2]='Select Calibration uncertainty to plot the timing bound.';
    return off;
  };
})();
