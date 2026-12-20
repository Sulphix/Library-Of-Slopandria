// Call attribution, sampling and trace capture.
(() => {
  'use strict';
  const g=window.guide;
  const {n,seq,sum,rate,part,track,series,note,result}=g.probes;
  const devtools=['Chrome DevTools · Read a performance trace','https://developer.chrome.com/docs/devtools/performance/reference'];
  const flames=['Brendan Gregg · CPU flame graphs','https://www.brendangregg.com/FlameGraphs/cpuflamegraphs.html'];
  const perfetto='https://perfetto.dev/docs/';

  function accounts(mode,calls,sort,logic) {
    // The map and bag both call Sort. The map also does its own logic.
    const child=sort*calls,map=logic+child,bag=sort+2,end=map+bag;
    const runs=seq(calls,i=>part('Map sort '+(i+1),logic/2+i*sort,logic/2+(i+1)*sort,1,'S'));
    const last=part('Bag sort',map+1,map+1+sort,1,'S');
    const self=[part('Prepare',0,logic/2),part('Finish',logic/2+child,map)];
    const all=[...runs,last];
    const value=[map,logic,child+sort,sort][mode];
    const titles=['Map inclusive','Map self','All sorts','One sort'];
    const selection=[[part('Map with children',0,map,0,'Map')],self,all,[runs[0]]][mode];
    return result('ms',end,[
      track('Frame',[part('Frame',0,end,5,'Frame')]),
      series('Callers',[['Map',map,4],['Bag',bag,3]]),
      track('Sort calls',all),
      track('Counted',selection)
    ],[[titles[mode],n(value)+' ms'],['Share of frame',rate(value,end)],['Frame',n(end)+' ms']],
    ['Nested sorts are already inside the map cost.','Only the two unoccupied ends belong to Map itself.',
      'Include the sort from the bag as well as each map sort.','Every sort here costs the same. Count just one width.'][mode],
    {focus:(logic/2+sort/2)/end});
  }
  g.lab('cost',accounts,{
    group:'Reading a call tree',selector:'Count',question:'Why do nested timings add up to more than a frame?',
    controls:['Map sorts/1 8/ calls','Time per sort/0.5 3 0.5/ ms','Map logic/2 10/ ms'],
    defaults:[3,2,4],links:[devtools,flames],
    heading:'One span can contain several smaller spans',
    evidence:'In Chrome’s call tree, total time includes called activities. Self time excludes them. The bottom-up view combines repeated work. These are nested calls on one thread. The bag adds two milliseconds of its own work and one more sort. Every sort has the same synthetic duration.',
    experiment:'Set three map sorts at 2 ms and 4 ms of map logic. Find 10 ms inclusive and 4 ms self. Include the bag and account for 8 ms of sorting across a 14 ms frame.',
    rows:[
      ['inclusive-time','Inclusive time','A parent stays open while a child runs. Its width already includes the work below it.','Adding every parent and child double-counts the overlap. This nesting assumes synchronous calls.','Match the Counted span to Map. The orange calls sit inside it.','Find the inclusive cost of updating the map. Preserve call nesting and the capture window. Verify each child lies inside its parent without summing it twice.'],
      ['self-time','Self time','Subtracting the nested calls reveals the work a function does directly.','A small self time can still hide an expensive pattern of calls to other functions.','Increase the number of sorts and watch the two green pieces.','Separate direct map work from sorting. Keep the same input and thread. Verify that self time plus the union of child spans reconstructs the parent.'],
      ['bottom-up','Bottom-up aggregation','Grouping the same routine across callers exposes a repeated cost that looks small at each site.','Merging callers too early can hide one unusual path that needs a different fix.','Count the gold block under Bag as well as the map blocks.','Aggregate sort time across callers. Preserve each call site so it remains inspectable. Check that the total matches all recorded sort durations.'],
      ['per-call','Cost per call','Dividing aggregate time by call count separates an expensive invocation from excessive repetition.','One average hides slow outliers. A sampled stack count is not an invocation count.','Leave the sort time alone and increase the call count.','Report sort cost per invocation alongside call frequency. Preserve individual durations. Check that the mean times the count recovers the total and inspect the slowest call.']
    ]
  });

  function stacks(mode,cycles,depth,ui){
    const stack=[];
    for(let i=0;i<cycles;i++){
      stack.push(['Frame','Map','Sort'],['Frame','Map','Cull']);
      for(let j=0;j<depth;j++)stack.push(['Frame','Map','Draw']);
      for(let j=0;j<ui;j++)stack.push(['Frame','Bag','Draw']);
      stack.push(['Frame','Bag','Sort']);
    }
    const names=['Frame','Map','Bag','Sort','Cull','Draw'],tones=[5,4,3,1,6,0];
    const seqs=stack.map(a=>mode===2?a.slice().reverse():a);
    if(mode)seqs.sort((a,b)=>a.join(' ').localeCompare(b.join(' ')));
    const tracks=seq(3,i=>{
      const spans=[];
      let j=0;
      while(j<seqs.length){
        const key=seqs[j].slice(0,i+1).join(' → '),name=seqs[j][i];
        let k=j+1;
        while(k<seqs.length&&seqs[k].slice(0,i+1).join(' → ')===key)k++;
        spans.push(part(key,j,k,tones[names.indexOf(name)],name));
        j=k;
      }
      return track((mode===2?['Leaf','Caller','Root']:['Root','Caller','Leaf'])[i],spans);
    });
    const direct=(depth+ui)*cycles;
    return result('samples',stack.length,tracks,[['Draw on top',rate(direct,stack.length)],['Draw samples',direct],['All samples',stack.length]],
      ['Read in capture order. A column is one stack sample.','Columns are regrouped by calling path. Width counts samples.',
       'Start at Draw and read down to see the mix of callers.'][mode],{chart:true});
  }
  g.lab('stacks',stacks,{
    group:'Sampled stacks',question:'How can I tell whether one wide block happened all at once?',
    selector:'Layout',controls:['Cycles/1 5','Map drawing/1 6/ samples','Bag drawing/1 5/ samples'],defaults:[3,3,1],
    links:[flames,devtools,['Python · Sampling profiler','https://docs.python.org/3/library/profiling.sampling.html']],
    heading:'Time order and frequency answer different questions',
    evidence:'Each vertical column here represents one evenly spaced stack sample. A chronological strip retains capture order. Folding groups identical stack prefixes. Gregg’s flame graphs use width for weight and typically put roots at the bottom. This view puts the starting frame at the top. The inverted view groups leaves first.',
    experiment:'Switch layouts without changing the trace. Count Draw samples in the separated blocks, then in the merged leaf. The total must agree. Change Bag drawing to see which branch widens.',
    rows:[
      ['stack-strip','Stack samples in time order','Keeping samples in their original order reveals repeating phases and the gaps between them.','Activity between probes can be invisible. A continuous block of samples may cover several calls.','Read left to right and watch Map give way to Bag each cycle.','Build a chronological sample strip. Preserve sample timestamps and thread identity. Check that the order follows the original recording.'],
      ['flame-graph','Flame graph','Folding repeated stacks combines their widths. A wide branch shows where samples concentrated.','Horizontal position loses time order. Repeated short visits can look like one long call.','Find the two Draw blocks under different callers and compare their widths.','Build a flame graph with equal weights for equally spaced CPU samples. Keep thread filters fixed. Verify that the root width equals the sample count.'],
      ['inverted-stacks','Inverted stacks','Grouping by the running leaf brings the cost of a shared routine together and splits it by caller.','Different call paths may need different remedies even when the hot instruction is shared.','Find Draw in the top row and follow its callers down.','Invert sampled stacks to inspect shared hot leaves. Keep the sample set unchanged. Verify that each leaf splits into the correct caller counts.']
    ]
  });

  function states(mode,work,wait,ready){
    const start=work/2,wake=start+wait,resume=wake+ready,end=resume+work/2;
    const running=[part('Run before request',0,start,0,'Run'),part('Finish',resume,end)];
    const blocked=part('Blocked on I/O',start,wake,1,'Blocked'),queue=part('Waiting for CPU',wake,resume,2,'Ready');
    const ranges=[[part('Elapsed',0,end,4)],running,[blocked],[queue]];
    const count=[end,work,wait,ready][mode];
    const label=['Wall time','CPU time','Blocked time','Ready time'][mode];
    return result('ms',end,[
      track('Thread',[running[0],blocked,queue,running[1]]),
      track('Storage',[part('Read',start,wake,1)]),
      track('Core',[running[0],part('Other task',start,resume,3),running[1]]),
      track('Counted',ranges[mode])
    ],[[label,n(count)+' ms'],['Share of wall',rate(count,end)],['Elapsed',end+' ms']],
      ['All three states contribute to elapsed time.','The core is busy during the gap, running another task.','The request completes at Wake. Ready time starts there.','The thread can run after Wake but has to wait for the core.'][mode],
      {marks:[note(wake,'Wake')],focus:(start+wait/2)/end});
  }
  g.lab('states',states,{
    group:'Thread states',selector:'Time to measure',question:'Why does my frame take longer than the CPU work I can see?',
    controls:['Useful work/2 14/ ms','Storage delay/1 16/ ms','Wake to run/1 9/ ms'],defaults:[8,5,3],
    links:[['Perfetto · CPU scheduling events',perfetto+'data-sources/cpu-scheduling'],['Brendan Gregg · Off-CPU flame graphs','https://www.brendangregg.com/FlameGraphs/offcpuflamegraphs.html']],
    heading:'Ready to run and running are separate states',
    evidence:'A wakeup can make a thread runnable before it actually gets a CPU. Off-CPU time here contains a storage wait and a second interval waiting for a turn. In this example one other task occupies the core throughout the gap. A CPU-only profile omits both intervals from the target thread.',
    experiment:'Keep work at 8 ms. Set delay to 5 ms and wake to run to 3 ms. Locate the wakeup at 9 ms and the return to execution at 12 ms. Shorten each gap separately.',
    rows:[
      ['wall-time','Wall time','Elapsed time includes every wait between the request and its completion.','Long wall time alone cannot identify what consumed a processor or why a thread stopped.','Read the full width of Counted including the gap in execution.','Measure the elapsed duration from request to completion. Keep the path and clock domain fixed. Verify that execution and waiting intervals cover the full duration.'],
      ['thread-cpu','Thread CPU time','The thread consumes processor time only while it is scheduled on a core.','A CPU profile can look cheap while the player waits for storage or another task.','Trace both green blocks on the core and skip the purple work.','Measure on-core execution for the target thread. Keep the same wall interval. Check that time on other tasks and blocked periods are excluded.'],
      ['blocked','Blocked thread','A blocking read suspends this thread until the data arrives. Other work can use the core during the gap.','A sleeping state alone cannot identify the dependency. Correlate a wakeup or a matching request.','The gold span ends at Wake before the thread resumes.','Link the blocked interval to the request that wakes the game thread. Keep asset contents fixed. Check that its end matches the completion signal.'],
      ['run-queue','Runnable delay','After a wakeup, a ready thread can still wait behind other work.','A wakeup delay on one core does not establish that the entire machine was saturated.','Follow the red Ready interval from Wake to Finish.','Correlate wakeups with the next switch onto a CPU. Preserve the thread and capture range. Verify the gap and inspect competing work on eligible cores.']
    ]
  });

  function sampling(mode,period,width,phase){
    const length=72;
    const trueSpans=seq(6,i=>part('Short work',i*12,i*12+width,1,'Burst'));
    const samples=[];
    let seed=127;
    for(let i=0;i<length/period;i++){
      seed=seed*16807%2147483647;
      const offset=mode===0?phase:mode===1?(phase+i)%period:(phase+Math.floor(seed/2147483647*period))%period;
      const x=i*period+offset;
      if(x>=length)break;
      const hit=x%12<width;
      samples.push(part(hit?'Hit':'Miss',x,x+1,hit?0:2,hit?'✓':'×'));
    }
    const count=samples.filter(s=>s.tone===0).length;
    return result('ticks',length,[track('Real bursts',trueSpans),track('Probe bins',samples),
      track('Captured',samples.filter(s=>!s.tone))],
      [['Sample estimate',rate(count,samples.length)],['True share',rate(width,12)],['Hits',count+' of '+samples.length]],
      ['A repeated phase can land inside every burst or miss them all.','Advance one tick within each window to visit more phases.',
       'The probe position varies. This seed can still overcount or miss.'][mode],{chart:true});
  }
  g.lab('sampling',sampling,{
    group:'Sampling bias',selector:'Probe timing',question:'Can a profiler miss work that happens every cycle?',
    controls:['Sample every/6 12/ ticks','Burst width/1 6/ ticks','Starting shift/0 5/ ticks'],defaults:[12,3,4],
    links:[['NIST · Uncertainty in application profiles','https://nvlpubs.nist.gov/nistpubs/technicalnotes/NIST.TN.1826.pdf#page=6'],
      ['Chalmers · Sampling strategies','https://publications.lib.chalmers.se/records/fulltext/117260.pdf#page=15'],flames],
    heading:'A repeated probe can agree with itself and still be wrong',
    evidence:'A three-tick burst every twelve ticks occupies one quarter of this trace. The probe reads the state at one integer instant per sampling window. Its box marks the inspected tick, with teal for a hit. Rotating the phase and drawing a seeded offset within each window are illustrative alternatives. A partial last window can lose a sample.',
    experiment:'Choose 12 ticks, a 3-tick burst and a shift of 4. Compare the missed samples with the actual share. Move the shift to zero. Now try the other schedules and inspect individual hits.',
    rows:[
      ['sampling-alias','Sampling aliasing','A regular probe can lock to the same part of a repeating loop, missing a real cost every time.','More samples at exactly the same phase can reproduce the same error.','Move Starting shift from 4 to 0 and compare the estimate with True share.','Check for periodic sampling bias in the frame loop. Keep the workload unchanged. Compare multiple probe intervals and phases with explicit timings.'],
      ['sample-phase','Rotating probe phase','Advancing the probe within each window visits phases that fixed sampling skips.','A short capture may visit only a few phases, and a new periodic alignment can still occur.','Follow the offsets of consecutive probe boxes relative to the gold blocks.','Test a rotating probe offset in a replay harness. Keep the average sampling budget. Verify the visited phases and compare the estimate with known burst time.'],
      ['sample-jitter','Jittered sampling','A seeded offset in each interval breaks the strict link between the loop and the probe.','One randomized trace can still be unlucky, especially with few observations.','Compare exact hits with the share occupied by gold bursts.','Vary sample placement within fixed windows. Preserve the total workload and record the seed. Compare estimates across seeds and against a timed reference.']
    ]
  });

  function overhead(mode,count,cost){
    const body=100,measure=mode===0?1:mode===1?count:Math.ceil(count/4);
    const group=mode===0?count:mode===1?1:4;
    const jobs=[];
    for(let i=0;i<count;i+=group){
      const size=Math.min(group,count-i);
      jobs.push(['Record',cost,2,'R'],[size+' calls',body*size,0,String(size)]);
    }
    const plain=count*body,total=plain+measure*cost;
    return result('µs',total,[
      track('Untraced',[part('Update',0,plain)]),
      series('Measured',jobs),
      track('Added time',[part('Cost difference',plain,total,2,'Extra')])
    ],[['Extra cost',rate(measure*cost,plain)],['Measured',total+' µs'],['Markers',measure]],
    ['One enclosing marker measures the whole update.','A marker per call shifts the end of the work.','Each marker covers up to four calls.'][mode],
    {marks:[note(plain,'Original end')]});
  }
  g.lab('overhead',overhead,{
    group:'Profiler overhead',selector:'Marker placement',question:'Did recording the capture cause the slowdown?',
    controls:['Update calls/4 24','Cost per marker/2 80 2/ µs'],defaults:[12,30],
    links:[['Unity · Deep profiling support','https://docs.unity3d.com/ScriptReference/BuildOptions.EnableDeepProfilingSupport.html'],
      ['Perfetto · Track events',perfetto+'instrumentation/track-events']],
    heading:'A marker has a cost each time it runs',
    evidence:'Unity documents extra checks when deep profiling support is enabled. This teaching model charges a fixed recording cost per measured region, drawn before the region. All calls take 100 microseconds. The bottom span compares completion times. It does not represent another task.',
    experiment:'At 12 calls and 30 µs per marker, compare one marker, twelve and three. Check the added times of 30, 360 and 90 µs. A real profiler may also change memory and compilation behavior.',
    rows:[
      ['outer-marker','Outer profiling marker','One region records an entire update while paying the example’s recording cost once.','A slow region may still contain many different causes.','Look at the small red marker before the group of calls.','Add one low-frequency span around the suspect update. Keep the build and scene fixed. Compare traced and untraced durations before drilling deeper.'],
      ['deep-profile','Deep profiling','Recording each invocation exposes individual costs while increasing the amount of measurement work.','Frequent instrumentation can change the very frame delay being investigated.','Count the red markers across the measured lane.','Use deep instrumentation for a short diagnostic run. Preserve workload and symbols. Confirm the bottleneck again with normal instrumentation.'],
      ['marker-groups','Grouped trace markers','One marker per small batch keeps some location detail while reducing the number of probes.','A spike inside a batch needs a narrower follow-up to identify the exact call.','Each green block contains up to four calls. Read the marker count.','Group related calls under named markers while keeping execution order. Verify marker frequency and compare overhead with the individual and outer spans.']
    ]
  });

  function retention(mode,capacity,issue){
    const size=28;
    const input=seq(size,i=>part((i===issue?'Hitch':'Event')+' '+(i+1),i,i+1,i===issue?2:4,i===issue?'!':''));
    const start=mode===0?0:mode===1?size-capacity:Math.max(0,issue-capacity+1);
    const stop=mode===2?issue+1:size;
    const retained=input.slice(start,Math.min(start+capacity,stop));
    return result('slots',size,[track('Source',input),track('In capture',retained.map(s=>({...s,tone:s.tone===2?2:0}))),
      track('Unavailable',input.filter(s=>!retained.includes(s)).map(s=>({...s,tone:3})))],
      [['Hitch saved',retained.includes(input[issue])?'Yes':'No'],['Retained',retained.length],['Out of view',size-retained.length]],
      ['A full discard buffer preserves the beginning.','Overwriting the oldest slot keeps the most recent history.',
       'The trigger stops the ring just after the event.'][mode],
      {marks:[note(issue,'Hitch')],chart:true,focus:(issue+.5)/size});
  }
  g.lab('retention',retention,{
    group:'Capture windows',selector:'Keep',question:'Why is the event that caused my hitch missing from the trace?',
    controls:['Buffer capacity/4 24/ slots','Hitch position/2 25/ slots/Number of events before the hitch.'],defaults:[10,13],
    links:[['Perfetto · Buffers and fill policy',perfetto+'concepts/config'],['Perfetto · Trace configuration',perfetto+'reference/trace-config-proto']],
    heading:'A capture must contain the cause as well as the symptom',
    evidence:'A discard buffer stops admitting new data when full. A ring overwrites the oldest data. The trigger example stops that ring on the hitch, leaving later events uncaptured. Perfetto supports buffer fill policies and tracing triggers. These events each occupy one slot with no readout until the end. Real chunks and flush delays vary.',
    experiment:'Place 13 events before the hitch in a ten-slot capture. Compare the beginning, the end and the triggered ring. Increase capacity until both untriggered policies include the hitch.',
    rows:[
      ['trace-discard','Discard on full','Keeping the first events preserves startup history even if later traffic floods the trace.','The failure may happen after recording space runs out.','The green window starts at the left even as the red hitch moves.','Capture startup with a bounded discard-on-full buffer. Preserve boot markers. Check event loss and whether the failure fits in the retained prefix.'],
      ['trace-ring','Rolling trace buffer','A circular buffer overwrites old events so the latest work remains available.','If you stop too late, the original trigger can disappear.','Move the hitch earlier until the red box leaves the retained suffix.','Keep a rolling trace before a reported hitch. Preserve the trigger timestamp. Verify that both the suspect work and the symptom remain in the capture.'],
      ['trace-trigger','Triggered capture','Stopping a rolling buffer near a known event keeps its immediate history without recording the whole session.','An immediate stop can miss the aftermath. A delayed trigger consumes some history.','Change capacity and watch the window extend back from the hitch.','Trigger a rolling capture from a reproducible spike. Keep lightweight context markers. Check that the pre-trigger interval reaches the suspected cause and preserve the needed aftermath.']
    ]
  });
})();
