// Scheduling on identical synthetic workers. Queues are deterministic so a
// change in placement is visible independently of game randomness.
(() => {
  'use strict';
  const g=window.guide;
  const {n,seq,sum,rate,part,track,series,note,result}=g.probes;
  const {max,min,ceil,floor}=Math;
  const ms=x=>n(x)+' ms',us=x=>n(x)+' µs';
  const parallel=['Lawrence Livermore National Laboratory · Parallel computing','https://hpc.llnl.gov/documentation/tutorials/introduction-parallel-computing-tutorial'];
  const span=['OpenCilk · Measuring work, span and parallelism','https://www.opencilk.org/doc/users-guide/cilkscale/'];
  const schedule=['OpenMP · Worksharing schedules','https://www.openmp.org/spec-html/5.1/openmpsu48.html'];
  const tbb=['Intel · Scheduling overhead in oneTBB','https://www.intel.com/content/www/us/en/docs/vtune-profiler/cookbook/2025-0/intel-tbb-scheduling-overhead.html'];
  const ostep=['Arpaci-Dusseau & Arpaci-Dusseau · Scheduling fundamentals (PDF)','https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched.pdf'];

  function scaling(mode,workers,serial,cost){
    const fixed=serial,local=(100-serial)/(mode===1?1:workers);
    const overhead=mode===2?(workers-1)*cost:0;
    const end=fixed+local+overhead,base=fixed+local*workers;
    const ratio=base/end;
    const rows=[series('Serial stage',[['Fixed',fixed,1],['Setup',overhead,2]])];
    for(let i=0;i<workers;i++)rows.push(track('Worker '+(i+1),[part('Partition '+(i+1),fixed+overhead,end,i%2?4:0,'Work')]));
    return result('ms',end,rows,[['Elapsed',ms(end)],['One-core work',ms(base)],['Gain for this load',n(ratio)+'×']],
      ['Dividing the same work leaves the fixed stage intact.','Each worker gets a full partition. Total work grows.',
       'Each extra worker adds a setup cost before the parallel phase.'][mode],
      {focus:fixed/end,ratio});
  }
  g.lab('scaling',scaling,{
    group:'Scaling limits',selector:'Work model',question:'Why does doubling my worker count save so little time?',
    controls:['Workers/1 6','Serial stage/5 80 5/ ms','Setup per extra worker/1 12/ ms'],
    defaults:[4,25,5],links:[parallel,span,tbb],
    heading:'Say what stays constant before reporting a speedup',
    evidence:'Amdahl’s bound keeps the problem size fixed. A weak-scaling experiment grows work with the worker count. Here one partition plus serial work takes 100 ms on a single core. Perfect splitting and no contention are optimistic assumptions. The overhead view adds a sequential launch charge for each additional worker. Gain compares equal work at each setting.',
    experiment:'With four workers and 25 ms serial, the ideal fixed workload takes 43.75 ms. In weak scaling it still takes 100 ms but completes more work. Add 5 ms per extra worker and check the new fixed-work time.',
    rows:[
      ['amdahl','Amdahl’s law','Only the parallel part divides across workers. The unchanged serial part becomes most of what remains.','A perfect split ignores scheduling overhead, contention and load imbalance.','Raise Workers with the serial stage at 80 ms. Check the elapsed time.','Estimate a fixed-work speedup bound from the serial fraction. Keep the workload unchanged. Compare the bound with measured wall times at several worker counts.'],
      ['weak-scaling','Weak scaling','Growing the work with the worker count tests whether a larger scene can finish in roughly the same time.','Stable time under growing load does not imply a smaller fixed scene runs faster.','Compare One-core work with Elapsed as new lanes appear.','Run a weak-scaling study with equal work per worker. Preserve the workload mix. Check whether elapsed time stays steady as total output grows.'],
      ['scaling-overhead','Parallel setup overhead','Starting and coordinating extra workers can consume the time saved by dividing work.','This model charges a fixed serial cost. Persistent workers and parallel dispatch can have different costs.','Raise setup cost to 12 ms and look for the best worker count.','Measure scheduling overhead separately from job bodies. Keep the total work constant. Verify where additional workers stop reducing the end-to-end duration.']
    ]
  });

  function chunks(mode,workers,heavy,tax){
    const work=seq(24,i=>i<8?heavy:2),lanes=seq(workers,()=>[]),ready=seq(workers,()=>0);
    const queues=seq(workers,i=>seq(floor(24*(i+1)/workers)-floor(24*i/workers),j=>floor(24*i/workers)+j));
    let dispatched=0,stolen=0;
    function assign(w,ids,steal=false){
      const lane=lanes[w];
      lane.push(part(steal?'Steal':'Dispatch',ready[w],ready[w]+tax,steal?3:2,steal?'S':''));
      ready[w]+=tax;dispatched++;
      if(steal)stolen++;
      for(const i of ids){
        lane.push(part('Cell '+(i+1),ready[w],ready[w]+work[i],i<8?1:0,''+(i+1)));
        ready[w]+=work[i];
      }
    }
    const first=()=>ready.indexOf(min(...ready));
    if(mode===0)queues.forEach((jobs,w)=>assign(w,jobs));
    if(mode===1)work.forEach((_,i)=>assign(i%workers,[i]));
    if(mode===2||mode===3){
      let i=0;
      while(i<24){
        const length=mode===3?ceil((24-i)/workers):1;
        assign(first(),seq(length,j=>i+j));
        i+=length;
      }
    }
    if(mode===4){
      for(let j=0;j<24;j++){
        const w=first();
        if(queues[w].length)assign(w,[queues[w].shift()]);
        else {
          const lengths=queues.map(q=>q.length),victim=lengths.indexOf(max(...lengths));
          assign(w,[queues[victim].pop()],true);
        }
      }
    }
    const end=max(...ready);
    return result('µs',end,lanes.map((row,i)=>track('Worker '+(i+1),row)),
      [['Batch finish',us(end)],['Useful core time',rate(sum(work),workers*end)],mode===4?['Stolen cells',stolen]:['Dispatches',dispatched]],
      ['One contiguous block per worker can concentrate the heavy cells.','Cyclic placement spreads early cells but fixes each destination.',
       'The next available worker receives one new cell.','Larger early chunks shrink as fewer cells remain.',
       'Purple dispatches move a pending cell from another queue.'][mode],{ready,stolen,dispatched});
  }
  g.lab('chunks',chunks,{
    group:'Job placement',selector:'Assignment',question:'Why is one worker still busy after the others empty their queues?',
    controls:['Workers/2 6','Heavy cell/3 14/ µs','Dispatch cost/1 5/ µs'],defaults:[4,8,1],
    links:[schedule,['Oracle · Fork and join work stealing','https://docs.oracle.com/javase/tutorial/essential/concurrency/forkjoin.html'],tbb],
    heading:'Distribute 24 cells, including a dense first region',
    evidence:'The first eight cells cost more than the remaining sixteen, which take 2 µs each. Red is a dispatch and purple is a steal. This exercise charges each assignment the same local setup cost without serializing access to queues. It models static, cyclic, dynamic and one guided rule. The stealing policy picks the longest pending queue. Real runtimes vary.',
    experiment:'Keep four workers. Compare the long tail of a contiguous block with cyclic placement. Raise dispatch cost to 5 µs and compare one-cell dynamic scheduling with the guided chunks. Count the purple transfers in Work stealing.',
    rows:[
      ['block-schedule','Contiguous partitioning','Giving each worker one neighboring block keeps dispatch count small and preserves the local order of cells.','An expensive region concentrated in one block leaves other workers idle at the end.','Find the worker with the longest run of gold cells.','Partition a fixed cell list into contiguous ranges. Preserve update semantics. Verify complete coverage and compare the latest completion with the first idle worker.'],
      ['cyclic-schedule','Cyclic scheduling','Sending successive cells to successive workers spreads an expensive prefix across the team.','A repeating cost pattern can still align with one worker, and each worker jumps across memory.','Compare the gold prefix on every lane with the contiguous split.','Assign independent cells round robin. Keep the same input order and worker count. Check per-worker load and locality against a block partition.'],
      ['dynamic-schedule','Dynamic work queue','The next free worker takes the next job, so a busy worker does not keep a fixed share of pending work.','Tiny jobs can spend much of their budget acquiring work.','Look at the many red dispatches and compare the last finish times.','Schedule independent work from a shared queue. Preserve exactly-once processing. Verify the tail time and measure dispatch overhead separately.'],
      ['guided-schedule','Guided scheduling','Large chunks at the start reduce setup. Smaller chunks near the end can improve balance.','An expensive first chunk can still determine the finish time. Different runtimes choose different chunk formulas.','Each red block starts a chunk. Watch the chunk lengths shrink.','Try guided chunks sized from the remaining work. Keep workload and worker count fixed. Check coverage, number of launches and the slowest worker.'],
      ['stealing','Work stealing','An idle worker can take pending jobs from a busy worker’s queue. Work already running stays where it is.','A steal can move data away from its cache, and no steal can split the last running job.','Find purple dispatches after a worker finishes its original cells.','Profile work stealing on an uneven batch. Keep each job independent and process it once. Verify steals, locality and the final idle tail against static placement.']
    ]
  });

  function depend(mode,front,side,tail){
    const a=front,b=side;
    const continuation=(mode===0?max(a,b):a);
    const final=max(continuation+tail,b);
    const critical=mode===2;
    const head=track('Player',[part('Player pose',0,a,critical&&a+tail<b?5:0,'Pose')]);
    const background=track('World',[part('Weather',0,b,critical&&a+tail>b?5:4)]);
    const post=track('Attach gear',[part('Attach',continuation,continuation+tail,critical&&a+tail<b?5:1)]);
    const slack=mode===0?abs(a-b):abs(a+tail-b);
    const loss=final-max(a+tail,b);
    const wait=mode===0?
      track('Barrier wait',[part('Earlier arrival waits',min(a,b),max(a,b),2,'Wait')]):
      (a+tail>=b?track('World slack',[part('World slack',b,final,3,'Slack')]):
        track('Player slack',[part('Player slack',a+tail,final,3,'Slack')]));
    return result('ms',final+1,[head,background,post,wait,track('Submit',[part('Submit',final,final+1,0,'S')])],
      [['Frame complete',ms(final+1)],['Barrier penalty',ms(loss)],[mode?'Slack':'Arrival gap',ms(slack)]],
      ['A team barrier delays Attach until both original jobs finish.',
       'Attach needs Pose only. Submit still waits for both paths.',
       'Pale work has slack. Colored paths reach the join last.'][mode],
      {marks:[note(final,'Join')],focus:min(1,(a+tail/2)/(final+1))});
  }
  const abs=Math.abs;
  g.lab('dependencies',depend,{
    group:'The critical path',selector:'Constraint',question:'Which of these overlapping jobs actually delays the next frame?',
    controls:['Player pose/1 12/ ms','Weather/2 20/ ms','Attach gear/1 10/ ms'],defaults:[5,9,7],
    links:[span,parallel,['OpenMP · Worksharing barriers','https://www.openmp.org/spec-html/5.1/openmpsu48.html']],
    heading:'Follow prerequisites from the final join backward',
    evidence:'Attach consumes the player pose. Submit consumes both the equipped player and the world. In the first layout a barrier also delays Attach until Weather finishes. The other two use only the necessary dependencies on separate workers. Slack measures how late the shorter branch could finish without moving the join. The last millisecond is submission.',
    experiment:'At 5, 9 and 7 ms, removing the extra dependency saves 4 ms. In the critical-path view shorten Weather by 2 ms and check the finish time. Now shorten Attach by 2 ms.',
    rows:[
      ['team-barrier','Barrier wait','A shared barrier holds the next phase until every participant arrives. The slowest arrival sets the release time.','The wait itself may be required for correctness. Inspect what the next phase actually reads.','Compare the end of Pose with the start of Attach.','Mark the arrivals and release of a phase barrier. Preserve all true data dependencies. Check which worker arrives last and how much dependent work was delayed.'],
      ['dependency-release','Narrow task dependencies','Releasing a task as soon as its own input is ready lets unrelated work continue alongside it.','Hidden shared writes or ordering requirements can invalidate the narrower dependency.','Find Attach starting before Weather finishes and the final join waiting for both.','Release dependent jobs on their actual prerequisites. Preserve all reads, writes and ordering constraints. Verify output equivalence and the new overlap in a trace.'],
      ['critical-path','Critical path and slack','The longest dependent chain sets the earliest possible completion. A shorter branch can move within its slack.','The critical chain can switch as costs change. This illustration assumes enough workers to honor every release.','Raise Weather past Pose plus Attach and see which chain turns pale.','Trace back from frame submission to identify the longest prerequisite chain. Keep the same frame and dependencies. Verify the predicted finish after shortening both a critical job and a slack job separately.']
    ]
  });

  function order(mode,load,deadline,quantum){
    const jobs=[['Load',load,30,4],['Input',3,deadline,1],['Audio',2,6,0],['Log',1,21,3]]
      .map(([name,cost,due,tone])=>({name,cost,left:cost,due,tone}));
    const pending=jobs.slice();
    if(mode===1)pending.sort((a,b)=>a.cost-b.cost);
    if(mode===2)pending.sort((a,b)=>a.due-b.due);
    const spans=[];
    let now=0;
    while(pending.length){
      const job=pending.shift(),slice=mode===3?min(quantum,job.left):job.left;
      spans.push(part(job.name,now,now+slice,job.tone,job.name.slice(0,1)));
      if(job.start==null)job.start=now;
      job.left-=slice;now+=slice;
      if(job.left)pending.push(job);else job.finish=now;
    }
    const end=max(now,deadline,6);
    return result('ms',end,[track('Single core',spans),
      ...jobs.map(job=>track(job.name,spans.filter(s=>s.name===job.name)))],
      [['Input finished',ms(jobs[1].finish)],['Mean completion',ms(sum(jobs.map(j=>j.finish))/4)],
       ['Deadlines missed',jobs.filter(j=>j.finish>j.due).length]],
      ['The long load at the front delays every smaller job.','Short jobs finish early even when a longer job is urgent.',
       'The earliest deadline among ready jobs goes first.','A time slice gives unfinished jobs another turn.'][mode],
      {marks:[note(deadline,'Input due')],jobs});
  }
  g.lab('order',order,{
    group:'Choosing the next job',selector:'Queue rule',question:'Can I make controls respond sooner without reducing total work?',
    controls:['Load duration/4 18/ ms','Input deadline/2 15/ ms','Time slice/1 5/ ms'],
    defaults:[12,5,2],links:[ostep,['Linux · Earliest deadline selection','https://docs.kernel.org/scheduler/sched-deadline.html']],
    heading:'The first job affects every queued job behind it',
    evidence:'All four jobs arrive together on one core. Input costs 3 ms, Audio 2 ms and Log 1 ms. Audio is due at 6 ms, Log at 21 ms and Load at 30 ms. The marker gives the input deadline. Deadline order here is a simple ready-list choice. It omits kernel bandwidth controls. Only round robin preempts and context switches are free.',
    experiment:'At the defaults, compare Input completion and the mean finish time under all four rules. Lower the input deadline to 3 ms. Check which schedule can still meet it and how much other work waits.',
    rows:[
      ['head-of-line','Head-of-line blocking','A queue served in arrival order makes small jobs wait for the full cost of a long job at its head.','Strict order can be necessary when requests depend on earlier results.','Watch the empty Input lane while Load occupies the machine.','Trace arrival-to-start delay in an ordered queue. Preserve required dependencies. Verify whether an unrelated long job blocks an urgent short job.'],
      ['shortest-job','Shortest job first','With all lengths known and all jobs ready, the shortest-first order reduces average completion time.','Estimates can be wrong and a stream of small jobs can keep postponing longer work.','Compare Mean completion and the order of the four letters.','Compare shortest-job-first service for independent jobs. Keep the same arrivals and costs. Verify the mean and worst completion time and inspect starvation risk.'],
      ['earliest-deadline','Earliest deadline first','Giving the nearest deadline priority can put an urgent job before a shorter but less urgent one.','No ordering can meet an impossible workload. This example has no late arrivals or reservations.','Move Input deadline across 6 ms to swap its place with Audio.','Schedule eligible jobs by absolute deadline. Preserve prerequisites and work amounts. Check lateness by job and flag loads that cannot meet their deadlines.'],
      ['round-robin','Round-robin time slices','Rotating among unfinished jobs shares early access to the core without knowing how long each job will take.','Frequent changes consume time on a real processor. First response and completion can move in opposite directions.','Change Time slice and compare where Input begins and where it ends.','Try time-sliced service on independent resumable jobs. Preserve total work. Verify first service, completion times and measured switching cost.']
    ]
  });

  function reduction(mode,count,cost){
    // Full binary levels over a power of two. Parallel fan-in assumes enough slots.
    const items=2**(count+2),rows=[];
    const width=mode===0?items-1:count+2;
    const end=width*cost;
    if(mode===0)rows.push(track('Accumulator',seq(items-1,i=>part('Add '+(i+1),cost*i,cost*(i+1),i%2?0:4,'+'))));
    else for(let j=0;j<count+2;j++){
      const additions=items/2**(j+1);
      rows.push(track('Level '+(j+1),[part(additions+' concurrent adds',j*cost,(j+1)*cost,j%2?4:0,additions+'× +')]));
    }
    return result('µs',end,rows,[['Longest chain',us(end)],['All additions',items-1],['Peak lanes',mode===0?1:items/2]],
      [items+' values feed one sequential accumulator.',items+' values merge in pairs at each tree level.'][mode],
      {focus:1-.5/width});
  }
  g.lab('reduction',reduction,{
    group:'Combining worker results',question:'How can several workers combine totals without one long chain of adds?',selector:'Combine',
    controls:['Inputs/4,8,16,32,64','Time per add/1 6/ µs'],defaults:[2,2],links:[parallel,span],
    heading:'The same number of operations can have different dependency depth',
    evidence:'Count only additions over a power-of-two list. The accumulator performs one after another. In the tree each pair at a level is independent and each block is labeled with the number of concurrent operations. The illustration assumes enough lanes and no communication cost. Floating-point addition can give different rounded results when regrouped.',
    experiment:'Choose 16 inputs and 2 µs per addition. Both routes use 15 additions. Compare 30 µs with four levels taking 8 µs. Count the eight lanes needed at the first tree level.',
    rows:[
      ['serial-reduction','Serial reduction','One accumulator makes each addition depend on the result of the previous one.','It can be adequate for a short list, especially when stable evaluation order matters.','Count one block per addition and compare the longest chain with the input count.','Measure the serial merge after worker output is ready. Keep the value order fixed. Check addition count and the elapsed tail after the last worker.'],
      ['tree-reduction','Tree reduction','Merging independent pairs makes the list half as long at each level, reducing the depth of the final sum.','Coordination can exceed the arithmetic cost. Regrouping floating-point operations can change results.','Read the count of simultaneous additions on each successive level.','Combine partial totals with a balanced reduction tree. Preserve the numerical tolerance or exact integer semantics. Verify the final result and measure the merge depth.']
    ]
  });

  const previous=g.inactive;
  g.inactive=(s,v)=>{
    const off=previous?.(s,v)||{};
    if(s.lab==='scaling'&&v[0]!==2)off[3]='The ideal scaling models omit launch overhead.';
    if(s.lab==='scaling'&&v[1]===1)off[3]='An additional worker is needed for startup overhead.';
    if(s.lab==='order'&&v[0]!==3)off[3]='Only round robin splits an active job.';
    return off;
  };
})();
