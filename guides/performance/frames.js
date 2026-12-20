// Timing illustrations for one serialized CPU queue and one graphics queue.
// A frame number follows its own work, even when frames overlap.
(() => {
  'use strict';
  const g=window.guide;
  const {n,seq,sum,rate,part,track,series,note,result}=g.probes;
  const pace=['Android Developers · Frame pacing','https://developer.android.com/games/sdk/frame-pacing'];
  const queues=['Microsoft · Waitable swap chains','https://learn.microsoft.com/en-us/windows/uwp/gaming/reduce-latency-with-dxgi-1-3-swap-chains'];
  const latency=['NVIDIA · Where input and display latency occur','https://developer.nvidia.com/blog/understanding-and-measuring-pc-latency'];
  const present=['Khronos · Vulkan present modes','https://docs.vulkan.org/refpages/latest/refpages/source/VkPresentModeKHR.html'];
  const surface=['Perfetto · Expected and actual frame timelines','https://perfetto.dev/docs/data-sources/frametimeline'];
  const upstream=['NVIDIA · Finding the limiting stage','https://developer.nvidia.com/gpugems/gpugems/part-v-performance-and-practicalities/chapter-28-graphics-pipeline-performance'];
  const {min,max,ceil,floor,abs}=Math;
  const ceilAt=(x,c)=>ceil(x/c-1e-10)*c;
  const ms=x=>n(x)+' ms';
  const job=(i,a,b,name='Frame')=>part(name+' '+(i+1),a,b,[4,1,0,3,6,2][i%6],String(i+1));
  const avg=a=>sum(a)/a.length;

  function pipe(mode,cpu,gpu){
    const c=[],q=[],r=[];
    let core=0,device=0;
    for(let i=0;i<5;i++){
      const a=mode===0?device:mode===1?core:max(core,device-cpu);
      core=a+cpu;
      c.push(job(i,a,core,'Prepare'));
      const start=max(core,device);
      q.push(job(i,core,start,'Queued'));
      device=start+gpu;
      r.push(job(i,start,device,'Draw'));
    }
    const last=r.at(-1),start=c.at(-1).a;
    // In the eager example several frames may be pending together. Draw each
    // queued frame on its own row so their waits never erase one another.
    const queued=q.flatMap(s=>s.b>s.a?[track('Wait · '+s.label,[s])]:[]);
    return result('ms',device,[track('CPU',c),track('GPU',r),...queued,
      track('Last frame',[part('Preparation to finish',start,last.b,5,'Age')])],
      [['Finish gap',ms(device-r[3].b)],['Last frame age',ms(device-start)],['Total GPU idle',ms(device-5*gpu)]],
      ['One frame finishes before the next can begin.','The CPU can prepare a later frame while the GPU draws.',
       'Known GPU finish times let the CPU prepare each frame just in time.'][mode],{focus:(start+device)*.5/device});
  }
  g.lab('pipe',pipe,{
    group:'Frames in flight',selector:'Submission',question:'Why does the frame rate look fine while my controls feel late?',
    controls:['CPU preparation/2 16/ ms','GPU drawing/2 18/ ms'],defaults:[6,11],
    links:[queues,latency,['Microsoft · Maximum frame latency','https://learn.microsoft.com/en-us/windows/win32/api/dxgi1_3/nf-dxgi1_3-idxgiswapchain2-setmaximumframelatency']],
    heading:'Follow a single input through overlapping frames',
    evidence:'Microsoft documents the trade between latency and CPU–GPU overlap. Here each CPU start samples input, then the GPU draws in order. The age ends at GPU completion, before display. The eager schedule permits all five frames in flight. The paced schedule knows the GPU finish exactly, an ideal bound for this exercise.',
    experiment:'Set CPU to 6 ms and GPU to 11 ms. Serialized frames finish 17 ms apart. Overlap brings the gap to 11 ms. Compare the age of frame five with and without the wait before input.',
    rows:[
      ['serial-frame','Serialized frames','Waiting for each draw to finish keeps the queue empty. It also leaves one processor idle while the other works.','This can reduce throughput enough to miss a refresh, even if each stage fits alone.','Follow the alternating CPU and GPU blocks for the same frame number.','Capture a reference with one frame in flight. Keep the scene and resolution fixed. Check GPU idle gaps and the time between completed frames.'],
      ['render-ahead','Render-ahead queue','Preparing another frame while the GPU draws can raise throughput. A faster CPU can also queue increasingly old input.','A display or a queue limit can block the producer earlier than this five-frame example.','Look at the wait for frame five and compare it with the finish gap.','Measure render-ahead depth under a GPU-heavy scene. Preserve rendering order. Check submission, GPU start and GPU finish for the same input frame.'],
      ['just-in-time','Paced CPU submission','Waiting before sampling input can keep the GPU busy while preparing each frame from fresher input.','Real work varies. Starting too late can starve the GPU or miss presentation.','Compare frame five with Render-ahead queue at the same costs.','Pace work before input sampling using actual readiness signals. Keep visual output identical. Verify both input age and completion cadence under variable load.']
    ]
  });

  function bottleneck(mode,cpu,gpu,reduction){
    const a=cpu*(mode===1?1:1-reduction/100),b=gpu*(mode===0?1:1-reduction/100);
    const prev=max(cpu,gpu),cur=max(a,b),end=prev*3;
    const blocks=(name,t,p,shade)=>track(name,seq(3,i=>part(name+' '+(i+1),p*i,p*i+t,i%2?5:shade,String(i+1))));
    return result('ms',end,[blocks('CPU before',cpu,prev,0),blocks('GPU before',gpu,prev,4),
      blocks('CPU after',a,cur,0),blocks('GPU after',b,cur,4)],
      [['New gap',ms(cur)],['Gap saved',ms(prev-cur)],['Limiting stage',abs(a-b)<1e-8?'Both':a>b?'CPU':'GPU']],
      ['Shortening CPU work only moves the gap if it limits output.','Shortening GPU work may shift the limit back to the CPU.',
       'Check how much each stage still contributes after both edits.'][mode],{marks:[note(prev,'Old gap')],focus:cur/end});
  }
  g.lab('bottleneck',bottleneck,{
    group:'Bottleneck experiments',selector:'Reduce',question:'Why did cutting my draw cost in half barely change frame rate?',
    controls:['CPU per frame/2 24/ ms','GPU per frame/2 24/ ms','Reduction/10 80 5/%'],defaults:[9,16,50],
    links:[upstream,queues],
    heading:'Change one cost and remeasure the finish gap',
    evidence:'A stage that can already keep up may have slack. In this ideal steady pipeline, one CPU stage and one GPU stage handle different frames concurrently. The longer duration sets the gap. Each lane numbers its own cycles, so the numbers are not matching frame IDs. No display cap, startup or resource conflict is included.',
    experiment:'Set 9 ms of CPU work and 16 ms of GPU work. Reduce one stage by half and then the other. The GPU edit saves 7 ms of the gap because the CPU takes over as the limit.',
    rows:[
      ['cpu-bound','CPU bottleneck probe','Shorter CPU work improves the rate when the GPU has to wait for new work.','A busy main thread can include waits on another thread. Check the actual runnable intervals.','Set CPU above GPU and watch the new gap reach the GPU floor.','Reduce CPU preparation in a controlled replay. Keep the GPU workload fixed. Check which stage limits output before and after the edit.'],
      ['gpu-bound','GPU bottleneck probe','Reducing drawing cost helps while the GPU sets the interval between results.','A display cap or a CPU limit can hide the gain in presented frame rate.','Raise GPU cost above CPU and compare the old gap with the new one.','Probe GPU pressure with an isolated draw-cost change. Preserve CPU work and camera path. Check GPU time, frame spacing and the next limiting stage.'],
      ['moving-limit','Bottleneck migration','Improving one stage can expose another limit. The combined experiment shows the remaining headroom.','Treating both cuts as independent can miss bandwidth contention or work shifted to another stage.','Compare the combined change with both single-stage probes.','Repeat a bottleneck sweep after each optimization. Hold the output contract fixed. Verify actual end-to-end time with the candidate changes together.']
    ]
  });

  function deadlines(mode,delay,hz){
    const slot=1000/hz,appStart=mode===0?delay:0,finishCPU=appStart+.32*slot;
    const gpuEnd=finishCPU+.28*slot+(mode===1?delay:0);
    const blendStart=max(.65*slot,gpuEnd),blendEnd=blendStart+.2*slot+(mode===2?delay:0);
    const visible=ceilAt(blendEnd,slot),end=max(slot*2,visible+slot*.38);
    const actual=track('Display',[part('Missed intervals',slot,visible,2,'Old frame'),part('New frame',visible,end,0,'New')]);
    return result('ms',end,[
      series('Plan',[['App window',.65*slot,4,'App'],['Blend',.2*slot,3],['Margin',.15*slot,5]]),
      track('CPU',[part('Late start',0,appStart,2,'Late'),part('Update',appStart,finishCPU,4)]),
      track('GPU',[part('Render',finishCPU,gpuEnd,1)]),
      track('Compositor',[part('Combine layers',blendStart,blendEnd,3,'Blend')]),actual],
      [['Presentation slip',ms(visible-slot)],['App ready',ms(gpuEnd)],['Blend done',ms(blendEnd)]],
      ['A late CPU start can use up both margins.','The CPU has returned but the GPU fence still matters.',
       'The app can finish on time while the compositor runs late.'][mode],
      {marks:[note(slot,'Target')],focus:slot/end});
  }
  g.lab('deadlines',deadlines,{
    group:'Missed presentation',selector:'Added delay',question:'Which part of my frame made the display repeat an image?',
    controls:['Extra time/1 12 0.5/ ms','Refresh/50 150 10/ Hz'],defaults:[5,60],
    links:[surface,pace],
    heading:'Line up prediction, app readiness and composition',
    evidence:'Perfetto’s Android FrameTimeline associates expected and actual work with frame tokens. This illustration assigns 65% of one interval to the app and 20% to combining layers. Composition waits for both its slot and the GPU. The next refresh at or after completion shows the image. Real compositor policies and offsets differ.',
    experiment:'At 60 Hz select 3 ms of delay. Compare app and compositor delays. Move to 4 ms and see when the app exhausts its smaller internal margin before presentation slips.',
    rows:[
      ['late-wakeup','Late frame start','A delayed start consumes budget before the first instruction of the update even runs.','Starting late does not identify a scheduler fault. Check whether the app was waiting or ready.','Follow the short red span before Update and the shifted GPU start.','Correlate expected frame start with the actual CPU start. Preserve frame identifiers. Verify whether later work grew or merely moved to the right.'],
      ['gpu-deadline','Late GPU completion','A CPU submission can be on time while the finished image arrives too late for composition.','A timestamp on the CPU submit call cannot establish when that draw completed.','Keep the CPU end fixed and watch the Render block push Blend later.','Capture GPU completion and submission markers for one frame. Preserve the workload. Check the GPU fence time against the composition deadline.'],
      ['compositor','Compositor deadline','Combining app layers can still take too long after the game hands over its image.','An app-only trace lacks the system work needed to verify this diagnosis.','The Blend block can cross Target while the GPU end stays fixed.','Match the app and display tokens in a system trace. Keep the same layers and display mode. Verify the app handoff separately from composition and actual presentation.']
    ]
  });

  function policies(mode,period,hz,hitch){
    const tick=1000/hz,ready=seq(7,i=>(i+1)*period+(i>=3?hitch:0));
    const paint=[];
    function display(i,x){
      paint.push({i,x});
    }
    let next=0;
    if(mode===3)ready.forEach((v,i)=>display(i,v));
    else if(mode===2){
      for(let f=1;next<ready.length;f++){
        let chosen=-1;
        while(next<ready.length&&ready[next]<=f*tick+1e-7)chosen=next++;
        if(chosen>=0)display(chosen,f*tick);
      }
    }else{
      let earliest=tick;
      for(const [i,t] of ready.entries()){
        const x=mode===1&&t>earliest+1e-7?t:max(earliest,ceilAt(t,tick));
        display(i,x);earliest=(floor(x/tick+1e-7)+1)*tick;
      }
    }
    const end=paint.at(-1).x+tick;
    const intervals=paint.map(({i,x},j)=>job(i,x,paint[j+1]?.x??end,'Visible'));
    const flips=paint.filter(s=>abs(s.x/tick-Math.round(s.x/tick))>1e-6);
    return result('ms',end,[
      track('Drawing',ready.map((t,i)=>job(i,ready[i-1]||0,t,'Render'))),
      track('Refresh',seq(ceil(end/tick-1e-8),i=>part('Scan '+(i+1),i*tick,min(end,(i+1)*tick),i%2?5:4,String(i+1)))),
      track('Image',intervals),
      track('Mid-scan',flips.map(({i,x})=>part('Image '+(i+1)+' changes during scan',x,min(x+tick*.072,end),2,'')))],
      [['Images used',paint.length+' of 7'],['Mean ready wait',ms(avg(paint.map(({i,x})=>x-ready[i])))],['Mid-scan flips',flips.length]],
      ['Each refresh takes the oldest ready image.','A late image after a missed refresh can flip during a scan.',
       'Each refresh uses the latest ready image and skips older ones.','Flip at completion, even inside a refresh interval.'][mode],
      {marks:[note(ready[3],'4 ready')],focus:ready[3]/end,paint,ready});
  }
  g.lab('present',policies,{
    group:'Presentation queues',selector:'Policy',question:'Why are some finished images skipped or torn?',
    controls:['Draw interval/5 23/ ms','Refresh/50 150 10/ Hz','Fourth frame hitch/0 60/ ms'],
    defaults:[10,60,30],links:[present,['Khronos · Swapchain images','https://docs.vulkan.org/samples/latest/samples/performance/swapchain_images/README.html']],
    heading:'Compare the number on the drawing lane with the image in use',
    evidence:'Vulkan defines several ways to select a pending image. The colored numbers follow seven requests, each ready at the end of drawing. This model allows enough images to avoid blocking and starts with an old image already on screen. Mid-scan markers flag a change during scanout, where tearing is possible. They do not predict whether the seam will be visible.',
    experiment:'Keep 60 Hz and 10 ms rendering. Compare FIFO and Mailbox at the second refresh. Raise the fourth-frame hitch until the queue runs dry and inspect Relaxed FIFO. Use Immediate to find mid-scan changes.',
    pair:['present-fifo','present-mailbox','FIFO vs mailbox','Follow image 2 to the second refresh. Compare the count of images used and mean wait.'],
    rows:[
      ['present-fifo','FIFO presentation','The display takes the oldest ready request at each refresh. This preserves order while postponing newer work.','A backlog increases the age of visible input. A finite image pool eventually slows the producer.','Read the Image lane in order and compare it with Drawing.','Test FIFO presentation at a fixed refresh. Retain every frame ID. Verify order, queue age and any wait for a free image.'],
      ['relaxed-fifo','Relaxed FIFO','When a refresh finds no waiting image, a late request can flip immediately instead of waiting for another refresh.','The mid-scan change can tear. If the queue stays full, this can look like ordinary FIFO.','Set the hitch to 50 ms and look for the red marker when image 4 arrives.','Test relaxed FIFO only if supported. Preserve frame order and the injected hitch. Check late flips against refresh boundaries and inspect tearing.'],
      ['present-mailbox','Mailbox presentation','Replacing a pending image lets the next refresh pick up fresher work. Earlier ready images may never appear.','Discarding a completed image does not recover the work used to draw it.','Watch for missing frame numbers on the Image lane.','Compare mailbox and FIFO on the same display. Preserve the simulation and render workload. Verify which frame IDs actually appear and how long each waited.'],
      ['immediate','Immediate presentation','Updating the image as soon as it is ready can remove the queue wait for the next refresh.','One scan may contain parts of different images. Actual compositors can impose another policy.','Find an image boundary inside one numbered refresh.','Measure immediate presentation where available. Keep rendering and refresh constant. Check which flips fall inside a scan and inspect moving edges for tearing.']
    ]
  });

  function cadence(mode,duration,hz){
    const target=1000/hz,hold=ceil(duration/target-1e-8),at=[];
    for(let i=0;i<7;i++)at.push(mode===0?ceilAt(duration*i,target):mode===1?i*hold*target:duration*i);
    const end=at.at(-1);
    const gaps=at.slice(1).map((b,i)=>b-at[i]);
    return result('ms',end,[
      track('Requested',seq(ceil(end/duration-1e-8),i=>job(i,i*duration,min((i+1)*duration,end)))),
      track(mode===2?'Active scan':'Scan slots',seq(ceil(end/(mode===2?duration:target)-1e-8),i=>{
        const slot=mode===2?duration:target;
        return part('Scan '+(i+1),i*slot,min(i*slot+target,end),i%2?4:5,'');
      })),track('On screen',gaps.map((_,i)=>job(i,at[i],at[i+1],'Shown')))],
      [['Interval spread',ms(max(...gaps)-min(...gaps))],['Mean hold',ms(avg(gaps))],['Output rate',n(1000/avg(gaps),1)+' fps']],
      ['Rounding to the next scan can alternate long and short holds.','Choose the next slower exact divisor of the display rate.',
       'An ideal adaptive display starts a new scan at each completion.'][mode],
      {marks:mode===2?[note(target,'Fastest')]:[],focus:.27,gaps});
  }
  g.lab('cadence',cadence,{
    group:'Display cadence',selector:'Pacing',question:'Why does a steady render rate still look uneven on my screen?',
    controls:['Requested hold/17 31/ ms','Peak refresh/60 160 10/ Hz'],defaults:[25,60],
    links:[pace,['AMD · Variable refresh and compensation','https://www.amd.com/en/products/graphics/technologies/freesync.html']],
    heading:'Check each time an image remains on the screen',
    evidence:'A fixed-refresh display can only hold intact images for whole refresh intervals. This model starts with one ready image and an ideal source. The paced case reschedules production on the next whole-slot cadence. The adaptive example assumes a 30 Hz floor and every requested hold is within range. Its marker shows the shortest possible scan interval. Each active scan is drawn at the peak rate with a variable blank gap.',
    experiment:'Compare a 25 ms target on a 60 Hz display with a 120 Hz display. At 60 Hz, fixed presentation alternates between one and two scans. At 120 Hz, each image takes three.',
    rows:[
      ['refresh-judder','Uneven refresh cadence','Rounding each target time to a refresh can alternate the time images spend on screen, even for evenly spaced work.','The six holds here are a short sample. Slow drift can require a longer capture.','Compare adjacent widths in On screen with those in Requested.','Plot actual presentation intervals beside target times. Keep the render rate fixed. Check the pattern across refresh rates including a non-divisible pair.'],
      ['refresh-divisor','Whole-refresh pacing','Choosing a whole number of scans per image can remove uneven hold lengths.','The steadier option can reduce the output rate and add response delay.','At 60 Hz compare the mean hold with a 25 ms target.','Choose a pacing rate that fits a whole number of refresh intervals. Preserve simulation speed. Verify even holds and measure the resulting input delay.'],
      ['adaptive-refresh','Variable refresh timing','Within its supported range, an adaptive display can adjust the time between scans to match image delivery.','Outside that range, the display or driver must use another policy. Uneven rendering is still uneven.','The scan boundaries follow Requested. Fastest marks the shortest allowed interval.','Test variable refresh over the supported range. Keep frame production unchanged. Check actual scan intervals and repeat above and below the range.']
    ]
  });
})();
