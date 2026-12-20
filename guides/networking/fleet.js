// Discrete fleet experiments. One server process holds one match here.
// No cloud resources, network requests or real pricing are involved.
(() => {
  const g=window.guide,m=g.models;
  const {tile,gray,amber}=g.netInk;
  const fleet=['Agones · Fleet configuration and updates','https://agones.dev/site/docs/reference/fleet/'];
  const schedule=['Agones · Allocation and scheduling','https://agones.dev/site/docs/advanced/scheduling-and-autoscaling/'];
  const cycle=i=>'Cycle '+i;

  m.reserve=([mode,burst,boot,spare,pct],n)=>{
    const goal=busy=>!mode?busy:mode===1?busy+spare:Math.ceil(100*busy/(100-pct));
    let active=6,ready=goal(active)-active,paidIdle=0,wait=0,now=0;
    const queue=[],history=[];
    let starting=[];
    for(let i=0;i<=n;i++){
      const before=starting.length;
      starting=starting.filter(due=>due>i);
      ready+=before-starting.length;
      if([2,7,14].includes(i))for(let j=0;j<burst;j++)queue.push(i);
      while(ready>0&&queue.length){
        ready--;active++;
        const age=i-queue.shift();
        wait=Math.max(age,wait);
        if(!age)now++;
      }
      const target=goal(active+queue.length);
      while(active+ready+starting.length<target)starting.push(i+boot);
      paidIdle+=ready;
      if(queue.length)wait=Math.max(wait,i-queue[0]);
      history.push({active,ready,starting:starting.length,waiting:queue.length});
    }
    return {history,paidIdle,wait,now,...history[n]};
  };
  g.networkLesson({
    group:'Ready match servers',start:'ready-buffer',question:'Why does a matched group still have to wait for a server?',
    selector:'Capacity target',choices:['On demand','Fixed spares','Percentage free'],
    controls:['Matches per wave/2 8','Startup time/1 8/ cycles','Spare servers/1 8','Free share/10 50 5/%'],
    defaults:[6,4,3,35],last:24,step:.3,label:cycle,inspect:7,model:m.reserve,
    inactive:([mode])=>({...mode===1?{}:{3:'Only a fixed reserve uses this count.'},...mode===2?{}:{4:'Only proportional reserves use this share.'}}),
    links:[['Agones · Ready buffer autoscaling','https://agones.dev/site/docs/reference/fleetautoscaler/'],['Amazon GameLift Servers · Target-based autoscaling','https://docs.aws.amazon.com/gameliftservers/latest/developerguide/fleets-autoscaling-target.html']],
    heading:'A spare process buys time while more processes start',
    evidence:'Six matches are running before three equal waves arrive on cycles 2, 7 and 14. All games continue past this short test. One process serves one match. Each cycle this model counts players already matched and waiting, assigns ready processes in arrival order, then orders capacity for all demand plus the target reserve. For a free fraction f, total capacity rounds demand divided by (1 − f) upward. Startup time is fixed. Idle server-cycles measure spare capacity, not a provider bill. Real scaling can also have service limits, slower sampling and scale-down delays.',
    experiment:'Inspect the second wave. Compare the waiting queue and idle capacity with the same startup time. Jump to Final for the longest wait. Increase startup time beyond the interval between waves and compare again.',
    rows:[
      ['on-demand-servers','On-demand match servers','Launching a process only when a game needs one avoids running extra ready processes between bursts.','A matched group can spend the full startup time in the placement queue. This model assumes capacity can always be requested.','The first wave waits while the gold startup bars rise. Compare the first ready cycle with the request cycle.','Model on-demand game processes with the measured startup distribution. Preserve match order and record placement wait separately from matchmaking time through a burst.'],
      ['ready-buffer','Fixed ready buffer','A standing pool of spare game processes lets some matches start as soon as the group is formed.','Idle processes consume capacity. A second burst can arrive before the first set of replacements is ready.','Set spares equal to the burst size, then lengthen startup until two waves overlap.','Maintain a bounded count of ready game processes. Preserve ongoing matches. Check immediate placements, worst wait and idle process time across repeated bursts.'],
      ['target-availability','Target free capacity','A percentage target makes the reserve grow with the loaded fleet. The same size burst can be absorbed later even if the first burst queued.','A quiet region may have almost no spare capacity. A busy region can keep many expensive processes idle.','Compare ready processes just before the first and third waves. Check the idle total against a fixed reserve.','Test a free-capacity target for each region. Preserve fleet limits and ongoing sessions. Compare placement wait and idle processes with fixed reserves at low and high demand.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,box,line}=k,r=m.reserve(v,n);
      head(s.title,'Cycle  '+n);
      const x=i=>180+20*i;
      [2,7,14].forEach(t=>{
        word('+'+v[1],x(t)+8,86,16,ink,700,'center');
        line([[x(t)+8,94],[x(t)+8,351]],gray,2);
      });
      const names=['Playing','Ready','Starting','Waiting'],keys=['active','ready','starting','waiting'];
      const colors=[ink,teal,amber,rust];
      keys.forEach((key,j)=>{
        const y=147+j*68;
        word(names[j],23,y-13,17,colors[j],700);
        word(r[key],151,y-13,21,colors[j],700,'right');
        line([[174,y],[682,y]],gray,1.5);
        r.history.forEach((d,i)=>{
          const height=1.9*d[key];
          if(height)box(x(i),y-height,16,height,colors[j],1.5);
        });
      });
      line([[x(n)+17,98],[x(n)+17,360]],ink,2);
      word('Immediate starts  '+r.now,24,386,16,ink,650);
      word('Idle server-cycles  '+r.paidIdle,679,386,16,teal,650,'right');
      foot('Longest wait  '+g.netInk.count(r.wait,'cycle'),'Queue  '+r.waiting);
      return 'Playing '+r.active+', ready '+r.ready+', starting '+r.starting+', waiting '+r.waiting+'. Longest wait so far '+r.wait+(r.wait===1?' cycle.':' cycles.')+' Idle server-cycles '+r.paidIdle+'.';
    }
  });

  m.bins=([mode,demand,slots,inspect],n)=>{
    const hosts=[[],[],[],[]];
    let waiting=0;
    const count=Math.min(n,demand);
    for(let i=1;i<=count;i++){
      let chosen=-1;
      for(let j=0;j<hosts.length;j++){
        if(hosts[j].length>=slots)continue;
        if(chosen<0||(mode?hosts[j].length<hosts[chosen].length:hosts[j].length>hosts[chosen].length))chosen=j;
      }
      if(chosen===-1)waiting++;
      else hosts[chosen].push(i);
    }
    return {hosts,waiting,count,active:hosts.filter(h=>h.length).length,impact:hosts[inspect].length,peak:Math.max(...hosts.map(h=>h.length))};
  };
  g.networkLesson({
    group:'Placing match processes',start:'packed-allocation',question:'How many matches would one unavailable host affect?',
    selector:'Placement',choices:['Pack hosts','Spread load'],
    controls:['Requested matches/5 24','Slots per host/3 6','Inspect host/A,B,C,D'],
    defaults:[13,6,0],last:24,step:.34,label:i=>'Arrival '+i,inspect:([,d])=>d,model:m.bins,
    links:[schedule,['Agones · GameServerAllocation','https://agones.dev/site/docs/reference/gameserverallocation/']],
    heading:'A free slot can be on a busy machine or an empty one',
    evidence:'Four hosts have equal slot counts and receive one request per step until demand is met. Packing chooses the busiest host with a free slot. Spreading chooses the least occupied. Ties use alphabetical order. Cards are match numbers. The selected row shows how many games depend on that host. No failure, recovery, resource contention or billing is simulated. Real placement also considers eligibility and what is already running on a node.',
    experiment:'Inspect the final placement of thirteen games. Compare Host A with Host D and count completely unused hosts. Reduce slots to three and verify that both strategies exhaust the same aggregate capacity.',
    rows:[
      ['packed-allocation','Packed server allocation','Filling busy hosts first can leave entire machines free for other work or removal.','Several matches may share one point of disruption. An empty node saves money only if the infrastructure can release it.','Read the numbers across Host A. Look for an entirely empty host and compare the busiest row.','Prefer eligible busy nodes for match allocation. Preserve per-node capacity limits and count busy nodes, stranded slots and matches affected by removing the busiest node.'],
      ['distributed-allocation','Distributed server allocation','Assigning each game to a least-loaded host spreads running matches over available machines.','More hosts can remain partly occupied. Equal match counts can still hide unequal CPU or memory use.','Follow matches one through four down the rows. Compare the peak matches sharing a host.','Distribute eligible sessions by host utilization. Keep match requests and capacity fixed. Compare peak occupancy, unused nodes and disruption if one host fails.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,box}=k,r=m.bins(v,n);
      head(s.title,'Requests  '+r.count+' / '+v[1]);
      word('Host',38,88,16,ink,700);
      word('Match number in each slot',145,88,16,ink,650);
      word('Occupied',677,88,16,ink,650,'right');
      r.hosts.forEach((row,j)=>{
        const y=107+62*j,test=j===v[3];
        if(test)box(21,y-7,676,57,'#f3e5d6',9,rust,2);
        word('ABCD'[j],53,y+28,21,test?rust:ink,700);
        for(let i=0;i<v[2];i++)tile(k,126+i*73,y,61,row[i]||'–',!row[i]?gray:test?rust:teal,row[i]?paper:ink,42,18);
        word(row.length+' / '+v[2],674,y+28,17,ink,650,'right');
      });
      word('Hosts used  '+r.active+' of 4',26,383,17,ink,650);
      word('Peak  '+r.peak,356,383,17,ink,650,'center');
      word('Waiting  '+r.waiting,682,383,17,r.waiting?rust:ink,650,'right');
      foot('Inspect  ·  Host '+'ABCD'[v[3]],'Games on host  '+r.impact);
      return 'Occupancy by host '+r.hosts.map(h=>h.length).join(', ')+'. Host '+'ABCD'[v[3]]+' supports '+g.netInk.count(r.impact,'match','matches')+'. Waiting '+r.waiting+'.';
    }
  });

  m.rollout=([mode,locked,boot,batch],n)=>{
    let old=12-locked,playing=locked,current=0,peak=12,least=12-locked,finished=null;
    let starting=[];
    const history=[];
    for(let i=0;i<=n;i++){
      if(i===5){old+=playing;playing=0}
      const ready=starting.filter(due=>i>=due).length;
      current+=ready;
      if(mode===2)old-=ready;
      starting=starting.filter(due=>due>i);
      const free=mode===2?old-starting.length:old;
      const change=mode?Math.min(batch-starting.length,free):free;
      if(mode!==2)old-=change;
      for(let j=0;j<change;j++)starting.push(i+boot);
      const total=old+playing+current+starting.length;
      least=Math.min(least,old+current);
      peak=Math.max(peak,total);
      if(finished===null&&current===12)finished=i;
      history.push({old,playing,current,starting:starting.length,total});
    }
    return {history,peak,least,finished,next:starting[0],...history[n]};
  };
  g.networkLesson({
    group:'Updating game servers',start:'surge-rollout',question:'Can I roll out a patch without ending games already in progress?',
    selector:'Replacement',choices:['Replace free slots','Stop first','Start first'],
    controls:['Live matches/1 7','Startup time/1 4/ cycles','Batch limit/1 5/ servers'],
    defaults:[4,3,2],last:54,step:.15,label:cycle,inspect:1,model:m.rollout,
    inactive:([mode])=>!mode?{3:'This rollout replaces all idle processes together.'}:{},
    links:[fleet,['Agones · Game server states and lifecycles','https://agones.dev/site/docs/guides/client-sdks/']],
    heading:'Changing versions affects both available slots and peak capacity',
    evidence:'The target is twelve server processes. Every game already in progress finishes on cycle five. No new games arrive. Replacing all idle servers starts their replacements together. A stop-first rollout limits missing slots. A start-first rollout uses temporary processes and retires an old process only when a new one is ready. This is a simplified model of update budgets. Both old and new builds count as usable here. Real clients may require a particular version.',
    experiment:'At cycle one compare the ready pool and total processes. Jump to Final for peak capacity and completion time. Reduce the batch limit to one and watch the effect on both. Verify that every original match is still active on cycle four.',
    rows:[
      ['recreate-fleet','Recreate idle game servers','Retiring all unused old processes together can refresh many idle slots in one startup interval. Live games keep their processes.','The ready pool may drop to zero while replacements boot. A quick update can still strand a newly matched group.','Check the empty ready rows at the start and the old games still playing above them.','Replace idle game servers together while preserving allocated processes. Check join availability through startup and verify that no in-progress match ends early.'],
      ['unavailable-budget','Rolling update with an unavailable limit','Stopping a few idle servers at a time bounds how far usable capacity can dip without needing extra hosts.','Small batches stretch the rollout. Both versions may have to serve players for longer.','Watch the initial dip in old ready slots. Compare the minimum ready pool and completion cycle for two batch limits.','Limit simultaneous unavailable game processes during a rollout. Keep active matches and total capacity fixed. Verify the smallest ready pool, version overlap and time to replace the last idle process.'],
      ['surge-rollout','Rolling update with surge capacity','Starting replacements before retiring old processes keeps the combined ready pool available while new servers load.','Surge needs spare capacity. Counting both versions as available is misleading if updated clients can use only the new one.','The starting row grows while the old ready count holds. Watch total processes rise above twelve.','Start bounded batches of new game processes before retiring idle old ones. Preserve allocated matches and measure peak capacity, compatible ready slots and completion time per build.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,box}=k,r=m.rollout(v,n);
      head(s.title,'Cycle  '+n);
      ['Live games','Old ready','Starting','New ready'].forEach((name,j)=>{
        const count=[r.playing,r.old,r.starting,r.current][j],color=[ink,rust,amber,teal][j],y=87+j*58;
        word(name,25,y+27,17,color,700);
        for(let i=0;i<12;i++){
          box(172+39*i,y,32,38,i<count?color:gray,4);
          if(i<count)word(['●','1','…','2'][j],188+39*i,y+26,18,paper,650,'center');
        }
        word(count,686,y+27,19,color,700,'right');
      });
      const stage=r.finished!==null?'Complete on cycle '+r.finished:'Next ready on cycle '+r.next;
      word(stage,25,348,18,ink,700);
      word('Processes  '+r.total+' / 12 target',685,348,17,ink,650,'right');
      word('Original games end on cycle 5',25,383,16,ink,600);
      foot('Lowest ready count  '+r.least,'Peak processes  '+r.peak);
      return stage+'. Playing '+r.playing+', old ready '+r.old+', new ready '+r.current+', starting '+r.starting+'. Peak process count '+r.peak+'.';
    }
  });

  m.probes=([mode,warm,stall,threshold],n)=>{
    let launched=0,failed=0,restarts=0,online=0,guard=mode===2;
    const history=[];
    for(let i=0;i<=n;i++){
      const loaded=i-launched>=warm;
      const stalled=i>=9&&i<9+stall,ready=loaded&&!stalled;
      if(loaded)guard=false;
      failed=mode&&!guard&&!ready?failed+1:0;
      const restart=failed>=threshold;
      if(ready)online++;
      history.push({loaded,stalled,ready,restart,guard,failed});
      if(restart){
        restarts++;launched=i+1;guard=mode===2;failed=0;
      }
    }
    return {history,restarts,online,...history[n]};
  };
  g.networkLesson({
    group:'Process health and startup',start:'startup-probe',question:'Why does a slow-loading server keep restarting before it can accept players?',
    selector:'Checks',choices:['Readiness','Add liveness','Guard startup'],
    controls:['Loading time/1 6/ cycles','Service stall/1 7/ cycles','Restart after/1 6/ failures'],
    defaults:[5,4,3],last:23,step:.31,label:cycle,inspect:13,model:m.probes,
    inactive:([mode])=>mode?{}:{3:'Readiness alone can withhold work but does not restart this process.'},
    links:[['Kubernetes · Liveness, readiness and startup probes','https://kubernetes.io/docs/concepts/workloads/pods/probes/'],['Agones · Readiness and health checks','https://agones.dev/site/docs/guides/client-sdks/'],['Agones · Health checking configuration','https://agones.dev/site/docs/reference/gameserver/']],
    heading:'A check must distinguish loading, temporary unavailability and failure',
    evidence:'In this simplified process, loading takes a fixed number of cycles. A separate service stall begins on cycle nine. The first policy stops new assignments while the process cannot serve them. The second also restarts after consecutive failed checks, including load time. The third waits for initialization before enabling those checks, with enough startup budget for any load shown. Restarts begin loading again next cycle. An actual health check should distinguish a stalled dependency from a process that needs restarting. This illustration does not model any games already allocated.',
    experiment:'Inspect cycle thirteen. Compare the first ready cycle and restart count. Reduce the loading time below the restart threshold. Increase the stall beyond that threshold and check whether restarting restores availability sooner.',
    rows:[
      ['readiness-gate','Readiness gating','Temporarily withholding new work gives a loading or busy process a chance to become available without throwing away its progress.','A permanently stuck process can stay out of service indefinitely. Readiness alone gives no recovery action.','The ready row goes quiet during a stall. Check that the restart row remains empty.','Gate new game assignments on readiness. Keep existing sessions separate from the admission check. Simulate slow initialization and a transient dependency pause, then verify when assignments resume.'],
      ['liveness-threshold','Liveness failure threshold','Waiting for consecutive failed health checks tolerates a short hiccup while allowing a stuck process to be replaced.','If the check fails during normal loading, repeated restarts can prevent a process from ever becoming ready.','Compare loading time with the consecutive-failure threshold. Look for an uninterrupted sequence of restarts with no ready slots.','Give the process a liveness signal for failures that a restart can fix. Preserve normal startup. Test transient stalls, a permanent hang and load time beyond the failure threshold.'],
      ['startup-probe','Startup probe','A startup check lets initial loading finish before liveness checks begin counting failures. A later stall can still trigger recovery.','A startup budget set too low still kills a slow process. A very long budget delays detection of startup failure.','Compare the first five cycles with unguarded liveness. After the stall check when the second load begins.','Separate startup completion from ongoing liveness and readiness. Set the startup allowance from observed load times. Verify delayed startup, a later hang and time until new sessions can be served.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,box,line}=k,r=m.probes(v,n);
      head(s.title,'Cycle  '+n);
      const x=i=>166+21.4*i;
      word('Service stall',x(9),90,16,rust,650);
      box(x(9),99,21.4*v[2]-3,8,rust,4);
      const labels=['Loading','Guarded','Ready','Check failed','Restart'];
      const colors=[ink,amber,teal,rust,rust];
      labels.forEach((text,j)=>{
        const y=122+46*j;
        word(text,23,y+23,16,colors[j],700);
        for(let i=0;i<24;i++){
          const a=r.history[i];
          const on=a&&[!a.loaded,a.guard,a.ready,a.failed,a.restart][j];
          box(x(i),y,18,30,on?colors[j]:a?gray:'#ecede5',3);
          if(on&&j===3)word(a.failed,x(i)+9,y+20,15,paper,700,'center');
        }
      });
      line([[x(n)+19,115],[x(n)+19,342]],ink,2);
      const text=r.restart?'Restarting next cycle':r.ready?'Available for new matches':!r.loaded?'Loading game data':'Unable to serve new matches';
      word(text,23,380,17,ink,650);
      foot('Ready cycles  '+r.online,'Restarts  '+r.restarts);
      return text+'. Ready cycles '+r.online+'. Restart decisions '+r.restarts+'.';
    }
  });
})();
