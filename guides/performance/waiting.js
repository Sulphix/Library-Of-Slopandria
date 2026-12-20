// Competing requests and the time a thread spends doing nothing useful.
(() => {
  'use strict';
  const g=window.guide;
  const {seq,sum,part,track,series,note,result}=g.probes;
  const {min,max}=Math;
  const ms=x=>x+' ms',us=x=>x+' µs';
  const locks=['Oracle · Lock granularity and invariants','https://docs.oracle.com/cd/E19120-01/open.solaris/816-5137/6mba5vqln/index.html'];
  const waits=['Microsoft · Synchronization choices','https://learn.microsoft.com/en-us/dotnet/standard/threading/overview-of-synchronization-primitives'];

  function scope(mode,workers,prep,commit){
    const available=[0,0],delays=[],rows=[];
    for(let i=0;i<workers;i++){
      const channel=mode===2?i%2:0;
      const ready=mode===0?0:prep;
      const start=max(available[channel],ready);
      const update=start+(mode===0?prep:0),end=update+commit;
      const localStart=mode===0?start:0;
      delays.push(start-ready);
      available[channel]=end;
      rows.push(track('Job '+(i+1),[
        part('Prepare',localStart,localStart+prep,4,'Prep'),
        part('Waiting',ready,start,2,'Wait'),
        part('Write '+(channel?'B':'A'),update,end,channel?1:0,channel?'B':'A')
      ].sort((a,b)=>a.a-b.a)));
    }
    return result('µs',max(...available),rows,[
      ['All committed',us(max(...available))],['Lock hold per job',us(mode===0?prep+commit:commit)],['Summed waits',us(sum(delays))]],
      ['Preparation and update share a lock. Other jobs wait in red.',
       'The blue work can overlap. Only the green writes serialize.',
       'Independent buckets A and B accept writes simultaneously.'][mode],{available,delays});
  }
  g.lab('scope',scope,{
    group:'Lock contention',selector:'Ownership',question:'Why do more worker threads take turns instead of running together?',
    controls:['Writers/2 6','Private preparation/1 12/ µs','Protected write/1 12/ µs'],defaults:[4,6,3],
    links:[locks,waits],heading:'Reduce the work inside an exclusive section',
    evidence:'Each job can do its blue preparation privately. Its final update must be exclusive within its bucket. The first two policies use one lock, and the last separates even and odd writers. Waits are summed across threads, so they can exceed elapsed time. The model omits acquisition overhead and assumes enough cores.',
    experiment:'Set four writers, 6 µs of preparation and 3 µs per write. Follow the three completion times of 36, 18 and 12 µs. Check whether a real workload has independently writable buckets.',
    rows:[
      ['coarse-lock','Coarse-grained locking','One lock protects a whole update. Simple ownership also puts unrelated work behind the same gate.','If the protected invariant spans the whole operation, moving work outside the lock may be incorrect.','The next job cannot start its blue work until the preceding write finishes.','Trace acquisition, hold and release of the shared lock. Keep the protected invariant intact. Check queue depth and distinguish time spent waiting from time holding the lock.'],
      ['critical-section','Shorter critical section','Moving private preparation outside the lock lets several jobs compute while only their final writes take turns.','A value read before locking may go stale. Revalidate it before changing shared state.','Watch the blue spans align while green commits remain separate.','Narrow the critical section to shared updates. Keep required validation inside the lock. Verify correctness under contention and compare lock hold and wait times.'],
      ['lock-sharding','Lock sharding','Independent locks for disjoint data let two writes overlap when they target different buckets.','Skewed access can put everything in one bucket. Operations spanning buckets need an ordering rule.','Compare simultaneous A and B blocks with two A blocks.','Partition independently writable state across locks. Preserve cross-bucket invariants and lock order. Verify distribution, wait time and correctness under skewed access.']
    ]
  });

  function wait(mode,hold,wake,limit){
    const spin=mode===1?0:mode===0?hold:min(hold,limit);
    const sleep=hold-spin,latency=sleep?wake:0;
    const finish=hold+latency+2;
    return result('µs',finish,[
      track('Owner',[part('Lock held',0,hold,1)]),
      series('Waiter',[['Spin',spin,2],['Sleep',sleep,5],['Wakeup',latency,3],['Use',2,0]]),
      track('Waiter CPU',[part('Busy wait',0,spin,2,'Busy'),part('Use',finish-2,finish,0)])
    ],[['Waiter CPU',us(2+spin)],['Wake delay',us(latency)],['Done',us(finish)]],
      ['Spinning occupies a core until the lock becomes free.','Sleeping leaves the core available, then incurs wake delay.',
       'Spin first. A hold beyond the threshold turns into a blocking wait.'][mode],
      {marks:[note(hold,'Release')],spin,sleep});
  }
  g.lab('wait',wait,{
    group:'Waiting policy',selector:'While waiting',question:'Is it better to spin briefly or put this worker to sleep?',
    controls:['Remaining lock hold/1 32/ µs','Wake delay/1 16/ µs','Spin limit/1 12/ µs'],defaults:[11,5,4],
    links:[['Microsoft · Two-phase waits with SpinWait','https://learn.microsoft.com/en-us/dotnet/standard/threading/spinwait'],waits],
    heading:'A faster wake can consume more CPU',
    evidence:'Two different cores run owner and waiter here. Spinning polls continuously, while a blocked worker resumes after a fixed delay. A successful acquisition needs 2 µs of work. The CPU lane excludes sleep and wake latency. Actual runtimes can yield adaptively and single-core behavior differs.',
    experiment:'At 11 µs left on the lock, compare CPU time and completion. Select the two-phase wait and lower the hold below its 4 µs limit. Then move just beyond the limit and inspect the wake delay.',
    rows:[
      ['busy-wait','Busy waiting','Checking repeatedly can react as soon as the owner releases the lock, while consuming CPU the whole time.','On an oversubscribed system the waiter can prevent the owner from running.','Compare the red span with the owner’s remaining hold time.','Measure the cost of a busy wait in a controlled contention test. Preserve synchronization semantics. Verify CPU consumption and tail latency under short and long holds.'],
      ['blocking-wait','Blocking wait','Parking the worker frees its core during the wait. Waking and rescheduling can delay the handoff.','For a very short wait the handoff delay can exceed the remaining lock hold.','Compare the white sleep interval with the purple wakeup.','Test a blocking synchronization primitive. Keep the same protected update. Check that the worker leaves the CPU and measure the delay after release.'],
      ['spin-then-park','Two-phase waiting','A short spin can catch a quick release. A longer hold moves the waiter into a blocking state.','A poor threshold can pay both the spin cost and the full wake delay.','Change Remaining lock hold across Spin limit. Locate both transitions.','Use a bounded adaptive wait where supported. Preserve wakeup and cancellation behavior. Check CPU use and wake latency on either side of the threshold.']
    ]
  });

  function inheritance(mode,lock,other){
    // At t=1 an urgent request blocks on a lower-priority owner. A medium
    // priority thread becomes ready at the same time.
    const extra=mode===0?other:0,remaining=mode===2?1:lock;
    const release=1+extra+remaining;
    const high=release+2,mediumStart=mode===0?1:high;
    const end=1+lock+other+2;
    const owner=track('Low owner',[part('Take lock',0,1,1,'L'),part(mode===1?'Inherited priority':'Finish update',1+extra,release,mode===1?0:1,'Hold'),
      mode===2&&part('Private work',high+other,end,4,'Private')]);
    const med=track('Medium',[part('Independent work',mediumStart,mediumStart+other,3,'Other')]);
    const urgent=track('High request',[part('Waiting on low owner',1,release,2,'Blocked'),part('Use lock',release,high,0,'Use')]);
    return result('ms',end,[owner,med,urgent],
      [['High waits',ms(release-1)],['High finishes',ms(high)],['All done',ms(end)]],
      ['Medium work delays the owner while High is blocked.',
       'The owner inherits priority long enough to finish the update.',
       'Move private work after release so High needs a shorter hold.'][mode],
      {marks:[note(release,'Release')],focus:(release/2+.5)/end,release});
  }
  g.lab('inversion',inheritance,{
    group:'Priority inversion',selector:'Schedule',question:'How can a low-priority worker delay an urgent game task?',
    controls:['Remaining owner work/2 12/ ms','Medium task/1 16/ ms'],defaults:[5,9],
    links:[['Linux · RT mutex priority inheritance','https://docs.kernel.org/locking/rt-mutex-design.html'],
      ['Microsoft · Priority inversion','https://learn.microsoft.com/en-us/windows/win32/procthread/priority-inversion'],locks],
    heading:'A blocked high priority request depends on its lock owner',
    evidence:'One core is shared. At 1 ms the urgent task blocks on a lock held by Low, and Medium becomes ready. In the first policy Medium preempts the owner. In the other two, a temporary priority boost lets Low release first. The last policy also moves all but 1 ms of its remaining work outside the hold. These are illustrative schedules.',
    experiment:'Set Low’s remaining work to 5 ms and Medium to 9 ms. High waits 14 ms, 5 ms or 1 ms. The total work never changes. Double-check which version needs safe separation of private work.',
    rows:[
      ['priority-inversion','Priority inversion','A blocked urgent task cannot use its priority to run. Medium-priority work can preempt the lock owner and prolong the block.','An ordinary short lock wait alone is insufficient evidence. Establish which runnable task actually ran.','Follow the red blocked span across Medium and the owner’s return.','Correlate the high-priority wait with the low-priority lock owner. Preserve scheduler and lock events. Verify whether an unrelated runnable thread delayed the owner.'],
      ['priority-inheritance','Priority inheritance','Temporarily raising the lock owner’s priority helps it release a resource required by more urgent work.','Support depends on the lock and runtime. Inheritance does not remove a long critical section.','Increase Medium work and check whether High still finishes at the same time.','Evaluate a runtime-supported priority-inheriting mutex. Preserve lock ownership rules. Verify priority transfer, release and restoration in the scheduler trace.'],
      ['priority-hold','Bounded priority hold','Keeping only essential shared work in a boosted section lets the urgent task proceed sooner.','Deferring work that establishes the protected invariant can expose partially updated state.','Look for the private work after the other two tasks complete.','Shorten the boosted lock hold by deferring private work. Preserve all shared invariants. Check urgent-task completion and ensure deferred work still finishes.']
    ]
  });

  function pool(mode,workers,io,job){
    // One I/O operation per worker, one additional job ready at the start.
    const service=mode===0?io:0;
    const rows=seq(workers,i=>track('Worker '+(i+1),[
      mode===0&&part('Blocked on I/O',0,io,2,'Blocked'),
      i===workers-1&&mode!==2&&part('New job',service,service+job,0),
      part('Finish request',i===workers-1&&mode!==2?max(io,service+job):io,
        (i===workers-1&&mode!==2?max(io,service+job):io)+2,4,'End')
    ]));
    rows.unshift(track('Storage',[part('Reads in parallel',0,io,1,workers+' reads')]));
    if(mode===2){
      for(const row of rows.slice(1))row.spans.unshift(part('Blocked on I/O',0,io,2,'Blocked'));
      rows.push(track('Extra worker',[part('New job',0,job,0)]));
    }
    const last=max(...rows.flatMap(row=>row.spans.map(s=>s.b)));
    return result('ms',last,rows,
      [['Job starts',ms(service)],['Blocked capacity',ms(mode===1?0:workers*io)],['Threads',workers+(mode===2?1:0)]],
      ['All workers are tied up until a read returns.',
       'Pending reads do not occupy workers. Continuations still need CPU.',
       'A new worker lets the job start but leaves old workers blocked.'][mode]);
  }
  g.lab('pool',pool,{
    group:'Worker pool starvation',selector:'Pending reads',question:'Why do small jobs queue when overall CPU use is low?',
    controls:['Pool size/2 5','Read delay/2 22/ ms','New job/1 18/ ms'],defaults:[3,11,5],
    links:[['Microsoft · Diagnose thread pool starvation','https://learn.microsoft.com/en-us/dotnet/core/diagnostics/debug-threadpool-starvation'],
      ['Microsoft · Asynchronous file operations','https://learn.microsoft.com/en-us/dotnet/standard/io/asynchronous-file-i-o'],
      ['Microsoft · Minimum worker thread tradeoffs','https://learn.microsoft.com/en-us/dotnet/api/system.threading.threadpool.setminthreads']],
    heading:'A worker can be occupied without using a core',
    evidence:'Each original worker initiates one read at zero cost. Reads finish together after the chosen delay. The new job gets the last worker as soon as that worker is free, even before its 2 ms completion task. In the async view white space means available capacity. All concurrent CPU work has enough cores here. A real pool may resize itself.',
    experiment:'At three workers and an 11 ms read, find 33 worker-ms unavailable in the blocking version. Compare whether async release and an extra worker remove the queue by the same mechanism. Increase the new job length.',
    rows:[
      ['worker-starvation','Worker pool starvation','A queue can grow while processors sit idle if every eligible worker is waiting on a blocking operation.','A long queue may also come from CPU saturation. Check thread states before changing pool size.','All three red spans block the green job from starting.','Record queue length, worker states and processor use together. Preserve the request mix. Verify whether blocking calls tie up every eligible worker when delays grow.'],
      ['async-release','Async worker release','A pending asynchronous read can return a worker to the pool until its continuation is ready.','The work after completion still needs a thread. A job already running can delay the continuation.','Make New job longer than the read delay and inspect the last blue block.','Use supported asynchronous I/O so pending reads release workers. Preserve ordering, cancellation and error handling. Check queue age and completion dispatch under load.'],
      ['pool-expansion','Adding a worker','Spare worker capacity can admit urgent work while the original workers remain blocked.','More threads use memory and may cause extra switching. The blocking behavior remains.','Compare the new lane with the unchanged red spans.','Test extra worker capacity as a controlled diagnostic. Preserve the blocking workload. Verify queue delay, worker memory and switching before choosing a permanent fix.']
    ]
  });

  function yieldWork(mode,payload,arrival,chunk){
    const size=mode===0?payload:mode===1?1:chunk;
    const pieces=[];
    let left=payload,t=0,handoff=0,first;
    while(left>0){
      const run=min(left,size);
      pieces.push(part('Background task',t,t+run,4,'Job'));t+=run;left-=run;
      if(left>0){
        pieces.push(part('Handoff',t,t+.25,2,''));t+=.25;handoff++;
      }
      if(t>=arrival&&first==null){
        first=t;pieces.push(part('Input handler',t,t+2,0,'In'));t+=2;
      }
    }
    if(first==null){
      first=arrival;pieces.push(part('Input handler',arrival,arrival+2,0,'In'));t=arrival+2;
    }
    return result('ms',t,
      [track('Main thread',pieces),track('Input delay',[part('Waiting for next turn',arrival,first,1,'Queued')]),
       track('Handoffs',pieces.filter(p=>p.tone===2))],
      [['Delay to handler',ms(first-arrival)],['Handoff time',ms(handoff*.25)],['All done',ms(t)]],
      ['A long uninterrupted task can postpone the next input.',
       'Many small yields make more openings but add overhead.',
       'Group enough work per turn to balance latency and overhead.'][mode],{marks:[note(arrival,'Input')],first});
  }
  g.lab('yield',yieldWork,{
    group:'Cooperative scheduling',selector:'Break points',question:'Can I keep a loading screen responsive while it builds a preview?',
    controls:['Background work/16 64 4/ ms','Input arrives/1 15/ ms','Chunk budget/2 14/ ms'],defaults:[36,7,5],
    links:[['web.dev · Breaking up long tasks','https://web.dev/articles/optimize-long-tasks'],
      ['web.dev · Optimizing input delay','https://web.dev/articles/optimize-input-delay']],
    heading:'Make room for another task before the job is finished',
    evidence:'A long main-thread task can block an input handler. Yielding between resumable chunks gives the scheduler an opportunity to run something else. Here the handler takes 2 ms and runs at the first opportunity after its arrival. Each handoff costs a chosen 0.25 ms. A browser can choose a different order.',
    experiment:'Set a 36 ms build and input at 7 ms. Compare one task with 1 ms chunks. Then set the budget to 7, 8 and 9 ms. Read the handler delay separately from total time.',
    rows:[
      ['long-task','Run-to-completion work','An uninterrupted main-thread task keeps control until it returns, even if a player action has arrived.','A short task can be fine. The example uses a range of durations, below and above the web long-task threshold.','Follow the gold delay while the background job continues.','Locate the uninterrupted work covering the input timestamp. Preserve the same event sequence. Check how long the handler waits before it can start.'],
      ['yielding','Cooperative yielding','Returning control between resumable pieces lets another task run before the batch ends.','Too many handoffs can increase completion time. Yielding alone does not guarantee a particular task runs next.','Count the red handoffs and locate the first handler opportunity.','Break a large update into resumable pieces with genuine task yields. Keep the completed result identical. Verify both input delay and the full update duration.'],
      ['chunk-budget','Time-budgeted chunks','A per-turn budget limits how much optional work starts before the next chance to handle input.','A single indivisible operation can overshoot the budget. The example assumes exact chunk boundaries.','Change the budget around the input arrival and compare the two delay measures.','Apply a measured time budget to resumable background work. Preserve partial progress and eventual completion. Verify the longest unbroken burst, handler delay and total completion time.']
    ]
  });

  const previous=g.inactive;
  g.inactive=(s,v)=>{
    const off=previous?.(s,v)||{};
    if(s.lab==='wait'){
      if(v[0]===0||v[0]===2&&v[1]<=v[3])off[2]='A wakeup delay applies only after parking.';
      if(v[0]!==2)off[3]='Only the two-phase wait changes policy at a limit.';
    }
    if(s.lab==='yield'&&v[0]!==2)off[3]='Choose Time-budgeted chunks to vary the budget.';
    return off;
  };
})();
