// Discrete task traces. One column is a tick of the teaching scheduler.
// S means success, F failure, R running, X halted, K skipped and . idle.
(() => {
  'use strict';
  const y=window.guide.yard;
  const {V,register,panel,status,green,ink,purple,amber,chalk,sea,slate,pale}=y;
  const {min,max,floor}=Math;
  const colors={'.':pale,S:green,F:'#a63e30',R:purple,X:amber,K:slate};
  const words={'.':'Idle',S:'Success',F:'Failure',R:'Running',X:'Halted',K:'Skipped'};
  function tree(id,[x,z,w,choice]){
    const log=[];
    let names;
    const record=(rows,reason)=>log.push({rows,reason});
    if(['reactive-sequence','reactive-fallback','conditional','while-do'].includes(id)){
      const conditional=id==='conditional'||id==='while-do',locked=id==='conditional',fallback=id==='reactive-fallback';
      names=['Signal',fallback?'Alarm?':'Clear?', 'Transmit',conditional?'Backup':'Respond', 'Parent'];
      let branch=0,progress=0;
      for(let t=1;t<=16;t++){
        const alarm=t>=x&&t<x+z;
        const test=locked&&branch?'.':alarm===fallback?'S':'F';
        const chosen=locked&&branch?branch:alarm?2:1;
        const stop=branch&&branch!==chosen;
        if(stop)progress=0;
        const rows=[test,'.','.','R'];
        if(stop)rows[branch]='X';
        let detail=alarm?'Signal lost':'Signal clear';
        if(chosen===2&&!conditional){
          rows[2]=fallback?'S':'.';
          rows[3]=fallback?'S':'F';
          detail+=stop?' · send halted':' · guard checked';
          branch=0;
        }else{
          branch=chosen;progress++;
          const needed=branch===1?w:4;
          rows[branch]=rows[3]=progress===needed?'S':'R';
          detail+=' · '+names[branch+1]+' '+progress+' / '+needed;
        }
        record([alarm?'F':'S',...rows],detail);
        if(rows[3]==='S'&&(conditional||branch===1))break;
      }
    }else if(id==='sequence-memory'){
      names=['Load','Probe','Deliver','Parent'];
      let load=0,attempt=0,probe=0,complete=false;
      for(let t=1;t<=16&&!complete;t++){
        const r=['.','.','.','R'];
        if(load<x){
          load++;r[0]=load<x?'R':'S';
        }else{
          probe++;
          if(probe<w)r[1]='R';
          else{
            attempt++;probe=0;
            if(attempt<=z){
              r[1]=r[3]='F';
              if(!choice)load=0;
            }else{
              r[1]=r[2]=r[3]='S';complete=true;
            }
          }
        }
        record(r,'Probes finished '+attempt+' · '+(choice?'resume at failure':'restart on failure'));
      }
    }else if(id==='retry'){
      names=['Request','Retry'];
      for(let t=1;t<=16;t++){
        const attempt=Math.ceil(t/w),end=t%w===0;
        const child=end?attempt<=z?'F':'S':'R';
        const parent=child==='F'&&attempt<x?'R':child;
        record([child,parent],'Attempt '+attempt+' of '+x);
        if(parent!=='R')break;
      }
    }else if(id==='inverter'||id==='force-failure'){
      names=['Probe','Decorator','Next task','Selector'];
      for(let t=1;t<=x+w;t++){
        const child=t<x?'R':z?'S':'F';
        const output=t<x?'R':id==='force-failure'||child==='S'?'F':'S';
        const next=output==='F'?t>=x+w-1?'S':'R':'.';
        const parent=output==='F'?next:output;
        record([t<=x?child:'.',t<=x?output:'.',next,parent],t<=x?'Probe '+t+' / '+x:'Next task '+(t-x+1)+' / '+w);
        if(parent==='S')break;
      }
    }else if(id==='run-once'){
      names=['Request','Initialize','Wrapper'];
      for(let t=0;t<16;t++){
        const call=t%x===0,reply=z?'S':'F';
        record(call?['S',t===0?reply:'.',t===0||!w?reply:'K']:['.','.','.'],
          !call?'No request':t===0?'Initialize once':w?'Skip this invocation':'Return stored result');
      }
    }else if(id==='delay'){
      names=['Delay','Probe','Parent'];
      for(let t=1;t<=x+z;t++){
        const child=t<=x?'.':t===x+z?w?'S':'F':'R';
        record([t<=x?'R':'S',child,child==='.'?'R':child],t<=x?'Waiting '+t+' / '+x:'Probe '+(t-x)+' / '+z);
      }
    }else if(id==='until-failure'){
      names=['Poll','Wrapper'];
      for(let t=1;t<=16;t++){
        const trial=Math.ceil(t/z);
        const child=t%z?'R':trial>=x&&w?'F':'S';
        record([child,child==='F'?'F':'R'],'Poll '+trial+(w?' · failure on '+x:' · no failure'));
        if(child==='F')break;
      }
    }else{
      names=['Signal','Map','Power','Door','Parent'];
      const duration=[2,4,w,9];
      const done=duration.map((v,i)=>i<z?'F':'S');
      const all=id==='parallel-all';
      for(let t=1;t<=16;t++){
        const successes=duration.filter((v,i)=>v<=t&&done[i]==='S').length;
        const failures=duration.filter((v,i)=>v<=t&&done[i]==='F').length;
        const parent=all&&successes+failures<4?'R':successes>=x?'S':failures>4-x?'F':'R';
        const r=duration.map((v,i)=>t<v?parent==='R'?'R':'X':t===v?done[i]:'.');
        record([...r,parent],successes+' passed · '+failures+' failed · need '+x);
        if(parent!=='R')break;
      }
    }
    return {log,names};
  }
  function show(o,d,u){
    const t=min(d.log.length-1,floor(16*u)),f=d.log[t],out=f.rows.at(-1),n=d.names.length;
    status(o,words[out],'Tick '+(t+1)+' · '+f.reason,u,colors[out]==pale?slate:colors[out]);
    panel(o,(b,debug)=>{
      b.plate(14,14,740,391);
      b.text('Node',35,50,18,slate);b.right('Now',731,50,18,slate);
      const sx=i=>195+i*28;
      for(let i=0;i<16;i++)b.center(i+1,sx(i),50,15,i===t?green:slate);
      const width=309/n;
      for(let r=0;r<n;r++){
        const yy=76+(r+.5)*width;
        if(r===n-1)b.box(29,yy-width*.43,710,width*.86,9,'#e1e9e4');
        b.text(d.names[r],38,yy,18,ink,'left',r===n-1?750:590,130);
        for(let i=0;i<16;i++){
          const value=d.log[i]?.rows[r]||'.';
          const color=colors[value];
          b.box(sx(i)-12,yy-18,24,36,5,i<=t?color:'#e4e6df');
          if(value!=='.'&&(i<=t||debug))b.center(value,sx(i),yy,15,i<=t?chalk:slate,720);
        }
        b.right(words[f.rows[r]],729,yy,16,f.rows[r]==='.'?slate:colors[f.rows[r]]);
      }
      b.box(sx(t)-14,69,28,318,5,null,ink,2.5);
      b.strip('R run · S pass · F fail · X halt · K skip','Tick '+(t+1)+' / '+d.log.length);
    });
  }
  register('ticks',tree,show);
})();

// Ordered task decomposition with isolated hypothetical states. The full
// search retains all viable schedules for comparison with the first solution.
(() => {
  'use strict';
  const y=window.guide.yard;
  const {register,panel,status,green,ink,purple,amber,chalk,sea,sun,slate,pale}=y;
  const {min,floor}=Math;
  const actions={
    Gather:{energy:2,credits:0,time:2,requires:[],adds:['parts']},
    Build:{energy:2,credits:0,time:1,requires:['parts'],adds:['kit']},
    Travel:{energy:1,credits:0,time:2,requires:[],adds:['shop']},
    Buy:{energy:0,credits:3,time:2,requires:['shop'],adds:['kit']},
    Request:{energy:0,credits:0,time:6,requires:[],adds:['kit']},
    Install:{energy:1,credits:0,time:1,requires:['kit'],adds:['online']}
  };
  const names=['Build','Purchase','Delivery'];
  function decompose(id,[energy,credits,first,option]){
    const order=[first,(first+1)%3,(first+2)%3];
    const methods={Restore:[['Supply','Install']],Supply:order.map(i=>['Assemble','Shop','Call'][i]).map(s=>[s]),
      Assemble:[['Gather','Build']],Shop:[['Travel','Buy']],Call:[['Request']]};
    const traces=[],plans=[];
    const strict=id==='method-guards'&&option;
    const full=id==='method-cost'&&option;
    const fallback=id!=='backtrack'||!!option;
    const initial={energy,credits,time:0,facts:[],plan:[]};
    function expand(stack,state,branch){
      if(!stack.length){
        traces.push({branch,state,label:'Complete plan',mark:'S'});
        plans.push({branch,state});
        return true;
      }
      const [task,...rest]=stack;
      if(methods[task]){
        let feasible=false;
        for(let i=0;i<methods[task].length;i++){
          const path=task==='Supply'?order[i]:branch;
          if(task==='Supply'){
            if(strict&&(state.energy<[5,2,1][path]||path===1&&state.credits<3)){
              traces.push({branch:path,state,label:'Guard rejects',mark:'F'});continue;
            }
            traces.push({branch:path,state,label:'Try '+names[path],mark:'R'});
          }
          if(expand([...methods[task][i],...rest],state,path)){
            feasible=true;
            if(!full)return true;
          }
          if(task==='Supply'&&!fallback)return feasible;
        }
        return feasible;
      }
      const a=actions[task];
      const fail=state.energy<a.energy?'energy':state.credits<a.credits?'credits':a.requires.some(x=>!state.facts.includes(x))?'input':'';
      if(fail){
        traces.push({branch,state,label:task+' · no '+fail,mark:'F'});
        return false;
      }
      const next={energy:state.energy-a.energy,credits:state.credits-a.credits,
        time:state.time+a.time,facts:[...state.facts,...a.adds],plan:[...state.plan,task]};
      traces.push({branch,state:next,label:task+' +'+a.time,mark:'R'});
      return expand(rest,next,branch);
    }
    expand(['Restore'],initial,null);
    const chosen=plans.reduce((a,b)=>a&&a.state.time<=b.state.time?a:b,null);
    return {traces,plans,initial,chosen,order};
  }
  function present(o,d,u){
    const at=min(d.traces.length-1,floor(u*d.traces.length)),f=d.traces[at];
    const complete=at===d.traces.length-1,answer=complete?d.chosen:null;
    const view=answer?.state||f.state;
    const hue=answer?green:f.mark==='F'?'#9e4031':purple;
    const key=answer?.branch??f.branch;
    status(o,complete?answer?'Plan found':'No plan':'Exploring',names[key]+' · '+(complete&&answer?view.time+' ticks':f.label),u,hue);
    panel(o,(b,debug)=>{
      b.plate(14,14,740,112);b.plate(14,140,740,262);
      b.text('Restore relay',35,47,24);
      b.text('Choose supply method → Install',35,88,18,slate);
      b.right('Energy '+view.energy+'    Credits '+view.credits,729,46,19);
      b.right('Time '+view.time,729,88,19,green);
      for(let row=0;row<3;row++){
        const k=d.order[row],yy=189+row*79;
        const history=d.traces.slice(0,at+1).filter(t=>t.branch===k);
        const current=history.at(-1),hot=k===key;
        b.box(29,yy-31,710,62,8,hot?'#e1efe6':pale);
        b.text(names[k],42,yy,18,ink,'left',hot?740:550);
        const acts=[['Gather','Build','Install'],['Travel','Buy','Install'],['Request','Install']][k];
        for(let j=0;j<acts.length;j++){
          const x=175+j*132,act=acts[j];
          const executed=current?.state.plan.includes(act),failed=current?.mark==='F'&&current.label.startsWith(act);
          const shade=executed?green:failed?'#9e4031':chalk;
          b.box(x,yy-22,119,44,7,shade);
          b.center(act+(debug?' +'+actions[act].time:''),x+59,yy,16,executed||failed?chalk:slate,670,108);
        }
        const label=!current?'Pending':current.mark==='F'?'Rejected':current.mark==='S'?current.state.time+' ticks':'Trying';
        b.right(label,722,yy,17,current?.mark==='F'?'#9e4031':ink);
      }
      b.strip(complete?answer?'Use '+names[key]:'Plan failed':f.label,'Step '+(at+1)+' of '+d.traces.length);
    });
  }
  register('htn',decompose,present);
  y.primitives=actions;
})();

(() => {
  'use strict';
  const g=window.guide,{field,choice,study}=g.yard;
  Object.assign(g.sources,{
    sequenceCpp:['BehaviorTree.CPP · Sequence and memory','https://behaviortree.dev/docs/nodes-library/SequenceNode/'],
    fallbackCpp:['BehaviorTree.CPP · Reactive fallback','https://behaviortree.dev/docs/nodes-library/FallbackNode/'],
    conditionCpp:['BehaviorTree.CPP · Conditional control nodes','https://behaviortree.dev/docs/nodes-library/ConditionalControlNodes/'],
    decorateCpp:['BehaviorTree.CPP · Decorator results','https://www.behaviortree.dev/docs/nodes-library/DecoratorNode/'],
    parallelCpp:['BehaviorTree.CPP · Parallel completion rules','https://www.behaviortree.dev/docs/nodes-library/ParallelNode/'],
    shopPlanner:['University of Maryland · Ordered task decomposition','https://www.cs.umd.edu/projects/shop/description.html'],
    hybridPlanner:['Gerevini et al. · Hierarchical and action planning (PDF)','https://www.cs.umd.edu/~nau/papers/gerevini2008combining.pdf#page=3']
  });
  const loss=field('Signal lost at',1,10,4,1,' ticks','Tick one starts with a failed signal. Later values allow transmission to begin.');
  const span=field('Outage length',1,5,3,1,' ticks','The signal returns after this many failed observations.');
  const job=field('Transmit time',2,10,7,1,' ticks','A halted send loses its progress. Backup takes four ticks.');
  const event=[loss,span,job];
  const report=choice('Probe result',1,['Failure','Success'],'A probe reports Running until its final tick.');
  const ticks=field('Probe time',1,7,4,1,' ticks','Time before the probe returns a terminal result.');
  const alternative=field('Next task time',1,6,3,1,' ticks','Length of the selector’s fallback work when it gets a turn.');
  const trace={hint:'Read down a column for one tick. Faint letters preview later ticks. Empty cells receive no call.'};
  study('Behavior execution','ticks','sequenceCpp fallbackCpp','Will earlier tests run again?',
    'A reactive sequence restarts its checks on each tick, so a failed guard can halt its running action. A reactive fallback checks the higher-priority option first and halts lower work if that option succeeds. A sequence with memory can resume at a failed child when invoked again. The traces follow these return rules with a teaching scheduler that yields between timed operations and displays up to 16 ticks.',
    'Compare the outage at tick four. Both reactive versions stop the send. Read the parent row to distinguish failure from successful alarm handling. Then compare a repeated load with a remembered successful load after the probe fails.',[
    ['reactive-sequence','Reactive sequence',event,
      'Rechecking a prerequisite on every tick catches changes during a long action. A lost signal fails the guard and halts transmission before completion.',
      'Read the Clear? and Transmit rows at the first red signal. X marks a halted task. The next send begins from zero.',
      'Repeatedly ticking a costly or side-effecting guard can be expensive or unsafe. This example uses a pure signal test.',
      'Wrap the send in a reactive sequence with a cheap signal check. Preserve send duration and define cleanup on interruption.',
      'Lose connectivity halfway through. Verify the parent reports failure immediately, cleanup runs once and any later attempt starts cleanly.'],
    ['reactive-fallback','Reactive fallback',event,
      'A higher-priority alarm can take control while a lower-priority send is still running. Handling that alarm successfully also makes the fallback succeed.',
      'The Signal and Alarm? rows have opposite meanings. Compare the parent result at the first X with the reactive sequence.',
      'A permanently successful high-priority branch can starve everything below it. A response here is immediate and repeats while the alarm stays active.',
      'Give urgent responses priority through a reactive selector. Keep normal work interruptible and preserve the high-priority action’s result.',
      'Trigger an alarm while sending. Check that the normal branch is halted, the response succeeds and sustained alarms follow an explicit repeat policy.'],
    ['sequence-memory','Sequence with memory',[
      field('Load duration',1,4,2,1,' ticks','A completed load can be reused after a failed probe.'),
      field('Early failures',0,3,2,1,'','How many probes fail before success.'),
      field('Probe duration',1,3,2,1,' ticks','Each probe can be running for several ticks.'),
      choice('On next invocation',1,['Restart sequence','Resume failed child'],'Revisit Load or keep the earlier success.')],
      'Remembering a completed prefix lets a sequence retry only its failed step. The parent can still report failure on the original attempt.',
      'Count successful loads before Deliver. Switch to Restart sequence and look for the repeated purple cells.',
      'Remembered work can become stale. A battery check that must remain true belongs in a monitored guard.',
      'Keep the completed prefix of a retried sequence. Preserve child failure reporting and expose the condition that clears memory.',
      'Fail the middle task twice. Confirm the setup runs once until reset, then verify a reset forces setup again.']
  ],{...trace,question:'Why does my behavior tree keep restarting a finished task?'});
  study('Behavior execution','ticks','conditionCpp','Can a choice change before its task finishes?',
    'IfThenElse reads the condition once per invocation and lets the chosen task continue. WhileDoElse reads it repeatedly and can switch between branches. Signal is the external input. Clear? records only actual evaluations. This board stops at the first completed branch, and an interrupted branch discards its partial work.',
    'Begin with an outage on tick four for three ticks. Compare the blank condition cells in the committed branch with repeated checks in the reactive branch. Extend the outage until Backup can finish.',[
    ['conditional','If-then-else task',event,
      'Choosing one branch when work starts keeps a short interruption from redirecting the task. The choice holds until that task returns.',
      'Compare Signal with Clear? during the outage. The transmit row can finish even after the initial condition changed.',
      'An initial test is insufficient for a condition that must remain true throughout an action. This demo assumes the chosen task can finish independently.',
      'Select a task once at entry with an if-then-else node. Preserve the selected task across later ticks and recheck on a fresh invocation.',
      'Change the condition while the child is running. Count one evaluation and verify no alternate task starts before completion.'],
    ['while-do','While-do-else task',event,
      'Reevaluating the condition every tick lets an NPC leave its current task and immediately begin the alternative. A second change can switch it back.',
      'Follow the X marks between Transmit and Backup. Both use the same signal, with no delay before switching.',
      'A flickering condition can prevent either task from finishing. Important work may need a stable window or an explicit commitment rule.',
      'Use a reactive conditional to change tasks as the signal changes. Preserve branch durations and halt the old child before beginning the new one.',
      'Toggle twice during an action and verify the start and halt order. Repeat with a sustained signal long enough to finish the selected task.']
  ],trace);
  study('Task result policies','ticks','decorateCpp','Which result should the selector receive?',
    'The selector tries the second task only when the first reports failure. An inverter exchanges terminal success and failure. ForceFailure always returns failure when the probe finishes. Both relay Running while work is in progress. This lets a completed side effect differ from the branch result.',
    'Choose a failed probe. With inversion the selector succeeds immediately. With forced failure the next task receives a turn. Compare the intermediate Running cells too.',[
    ['inverter','Inverter decorator',[ticks,report,alternative],
      'Negating a check lets the same node guard either condition. A failed probe becomes a successful test for absence, and success becomes failure.',
      'Compare the final Probe and Decorator cells. Watch whether Next task starts on that tick.',
      'A failed sensor can mean a hardware error rather than absence. Inverting an ambiguous result can make the branch unsafe.',
      'Invert only terminal success and failure on a condition. Preserve Running and distinguish an unavailable sensor from an ordinary negative.',
      'Exercise both terminal outcomes and an asynchronous probe. Verify that the next branch cannot start while the probe is still running.'],
    ['force-failure','Force failure decorator',[ticks,report,alternative],
      'A selector normally stops on success. Forcing failure after an optional side effect lets the selector continue to its next action.',
      'Switch the probe between success and failure. The child result changes, while the parent still starts Next task.',
      'The wrapper removes useful success information. A required action needs its original result or a separate state record.',
      'Run an optional side effect and deliberately pass control to the next selector child. Preserve the side effect itself and any running state.',
      'Complete and fail the child separately. Confirm the next action starts exactly once after either terminal result.']
  ],trace);
  study('Task result policies','ticks','decorateCpp','When should a child receive another tick?',
    'Retry counts finished attempts and stops on the first success or when the budget is spent. Delay waits before the first call. RunOnce preserves the first terminal result and can skip later calls. KeepRunningUntilFailure allows successful polls to continue. This trace gives each retry a fresh simulation tick. Real tree libraries can repeat synchronous children within one tick, so check the scheduler too.',
    'Set two early failures and allow two attempts. Add one more and inspect the parent result. Compare the blank child cells during a delay with the wrapper’s Running cells. A trace ending in Running has reached the display limit.',[
    ['retry','Retry until successful',[
      field('Attempt limit',1,5,3,1,'','Includes the first attempt.'),
      field('Early failures',0,5,2,1,'','Requests after these failures succeed.'),
      field('Ticks per attempt',1,3,2,1,'','A running request consumes time without counting as a new attempt.')],
      'A failed request can try again without failing its parent immediately. A bounded retry policy gives transient conditions time to clear.',
      'Count terminal child results. Purple Running ticks are part of the same request.',
      'Retrying a permanent error wastes time. The trace has no backoff, jitter or external cancellation.',
      'Retry a transient action with an explicit attempt limit. Preserve a running child between calls and stop on first success.',
      'Test success on the final attempt, exhaustion and a long-running first attempt. Count starts separately from update ticks.'],
    ['delay','Delay decorator',[
      field('Wait before call',0,8,3,1,' ticks','The child is not called during this wait.'),ticks,report],
      'Holding a task before its first tick separates anticipation from actual execution time. The parent can keep reporting Running during the delay.',
      'Count the blank Probe cells before the first call. Change the task duration separately from the delay.',
      'A delay alone never interrupts an already running child. A deadline needs a timeout or external cancellation.',
      'Delay the first child tick for a fixed interval. Preserve its own execution duration and final result.',
      'Check zero delay and a nonzero wait. Confirm no side effects occur before the first call and the child result propagates unchanged.'],
    ['run-once','Run once decorator',[
      field('Request interval',1,5,3,1,' ticks','Issue repeated initialization requests at this interval.'),report,
      choice('Later requests',1,['Stored result','Skip'],'Return the original result or a distinct skipped status.')],
      'Caching the first result prevents a repeated branch from performing its setup effect more than once. Subsequent requests can replay that result or report a skip.',
      'Follow Request and Initialize separately. Only the first call reaches Initialize even when it fails.',
      'A failed first attempt can also become permanent. Define when this wrapper is reset and whether failure should be retried.',
      'Wrap one-time setup and specify how later invocations report their status. Preserve the original initialization effect and define the reset boundary.',
      'Invoke repeatedly after success and failure. Count side effects and verify replayed results differ from skipped calls.'],
    ['until-failure','Keep running until failure',[
      field('First failed poll',1,6,4,1,'','Select the first unsuccessful poll when failures are enabled.'),
      field('Poll duration',1,3,2,1,' ticks','A successful poll starts another on the following tick.'),
      choice('Signal',1,['Always valid','Eventually fails'],'The wrapper remains running while the signal succeeds.')],
      'A successful poll can mean monitoring should continue. Returning Running after each success keeps the branch active until a failed poll ends it.',
      'Count green child results above a purple wrapper row. Turn off failures to keep the monitor active throughout.',
      'Without a failure or outside cancellation the task never releases control. The visible trace only covers 16 ticks.',
      'Keep a monitor running through successive successful polls. Propagate its first failure and expose an explicit cancellation path.',
      'Test a permanently valid signal, a failed poll and an external halt. Check no new polling begins after cancellation.']
  ],trace);
  const parallel=[
    field('Required passes',1,4,2,1,'','Failure becomes certain when too few remaining tasks can pass.'),
    field('Failing children',0,4,1,1,'','Failures are assigned from the first row downward.'),
    field('Power duration',1,12,6,1,' ticks','Signal, Map and Door finish at ticks two, four and nine.')
  ];
  study('Concurrent tasks','ticks','parallelCpp','Must every concurrent child finish?',
    'Multiple children can remain Running during one tree update even when the engine calls them sequentially on a single thread. Here a threshold parent succeeds as soon as enough tasks pass, or fails when that becomes impossible. Its alternative waits for all results. Both use the same required number of successes and record each completion once.',
    'Choose two required passes and one failure. Compare the Door task at the tick of the second success. Raise the requirement to four and inspect when failure becomes certain.',[
    ['parallel-threshold','Parallel completion threshold',parallel,
      'The parent can stop when enough work has succeeded, even if slower children still have time left. Early failure is possible when too many have failed.',
      'Watch for an X in an unfinished child when the parent reports a terminal result.',
      'Halting an unfinished action may lose its final side effect. Concurrent ticks do not guarantee simultaneous processor execution.',
      'Tick concurrent tasks under an explicit success threshold. Preserve a completed child’s result and halt outstanding work on a decisive outcome.',
      'Check early success and impossible success. Verify completed tasks never count twice and interrupted tasks release resources once.'],
    ['parallel-all','Wait for all children',parallel,
      'Waiting for every result lets slow side effects finish even after the eventual outcome is already known.',
      'Compare the last parent tick with the slowest task. Finished rows stay empty while the remaining work runs.',
      'One stalled task can block all progress. Waiting for all is costly when unfinished work is safe to cancel.',
      'Let every concurrent child finish before applying a failure threshold. Preserve individual results and avoid repeating completed work.',
      'Compare the return tick with the latest child completion. Force an early failure and verify later work still finishes.']
  ],{...trace,question:'How do I let several NPC tasks run without repeating completed ones?'});
  const energy=field('Energy',0,8,3,1,'','Building needs five including installation, shopping two and delivery one.');
  const credits=field('Credits',0,6,3,1,'','Buying a kit consumes three credits. The two other methods use none.');
  const order=defaultMethod=>choice('First method',defaultMethod,['Build','Purchase','Delivery'],'Try methods in this cyclic order. Each restores a complete relay.');
  const supplies=[energy,credits,order(0)];
  const relay={hint:'Green actions are hypothetical. A failed attempt leaves the next method’s initial resources intact.'};
  study('Hierarchical plans','htn','shopPlanner hybridPlanner','How can one task expand into alternative jobs?',
    'A hierarchical task network (HTN) replaces an abstract job with ordered subtasks until primitive actions remain. Here Restore means Supply followed by Install. Supply can use building, purchasing or delivery. Gathering and building each consume two energy. Travel and installation need one each. Buying costs three credits. The numbers printed beside actions are time costs. Only the search state changes during planning.',
    'Start with three energy and three credits. Build reaches Gather but cannot afford the next step. Purchase remains possible because the search restores the original energy. At four energy the first branch can build but still fails the later Install step.',[
    ['task-network','Hierarchical task networks',supplies,
      'A high-level job can have several recipes. Expanding one recipe at a time gives the planner concrete tasks whose prerequisites it can check.',
      'Read each candidate row in order. A kit alone is insufficient until Install can run too.',
      'The planner can only discover methods present in its library. The first workable method need not be the fastest.',
      'Break a compound NPC objective into ordered methods with explicit primitive requirements and effects. Preserve the original goal.',
      'Replay a successful plan from the initial state. Check every precondition immediately before execution and verify the final goal is achieved.'],
    ['backtrack','Planner backtracking',[...supplies,choice('On dead end',1,['Stop','Restore and retry'],'Retry the next alternative from the original planning state.')],
      'A branch can look promising until a later task fails. Restoring its earlier hypothetical world lets the planner try another method without losing resources.',
      'Watch Energy just after the rejected branch. Toggle Stop and compare whether another candidate receives a turn.',
      'Restoring a planning state cannot undo purchases or animation events already sent to a live game.',
      'Backtrack over hypothetical task effects when a later prerequisite fails. Preserve actual game state until the plan is committed.',
      'Make a branch spend resources and fail at the last step. Verify the next method sees the original values and the live ledger has no duplicate effects.'],
    ['method-guards','Method preconditions',[...supplies,choice('Check method early',1,['Primitive checks only','Reject unaffordable method'],'The guard includes the cost of the eventual Install action.')],
      'A reliable early test can reject an impossible method before exploring its subtasks. A later primitive check remains necessary.',
      'Compare the step count with and without early guards. A rejected row can remain entirely unexpanded.',
      'An overly strict guard can hide a feasible recipe, especially if a later action can replenish a resource.',
      'Add safe necessary conditions to high-level planner methods. Keep primitive checks and the reachable plan set unchanged.',
      'Enumerate small inventories with and without guards. Verify identical feasibility and compare how many subtasks were expanded.'],
    ['method-cost','First feasible or cheapest plan',[
      field('Energy',0,8,6,1,'','Include one energy for installation after acquiring the kit.'),credits,order(2),
      choice('Selection',1,['First feasible','Lowest time'],'Stop at the first complete result or score all complete candidates.')],
      'Trying delivery first finds a valid job quickly. Continuing through the other methods can uncover a plan with less in-game travel and waiting.',
      'Compare the number of search steps with the time printed on the winning row. They measure different costs.',
      'Searching every alternative scales poorly. Minimum duration ignores the remaining credits and energy unless they enter the objective.',
      'Compare first-feasible HTN planning with minimum-duration selection over the same legal methods. Preserve action prices and task order.',
      'Sum primitive durations independently and check the chosen total. Reverse the method order and verify the cheapest score is unchanged.']
  ],{...relay,question:'Why does the planner abandon a job even when another recipe would work?'});
  g.pairs.push(
    ['reactive-sequence','reactive-fallback','Does the interruption count as success?','Compare the parent row at the first lost signal. Both halt the same send.'],
    ['conditional','while-do','Commit or reconsider?','Compare which ticks actually check the condition when the signal drops.'],
    ['inverter','force-failure','Reverse or discard the result?','Set both probes to fail and observe which version runs the fallback.'],
    ['parallel-threshold','parallel-all','May the slower child stop?','Compare Door when the other children have already decided the outcome.'],
    ['task-network','method-guards','Can a method fail earlier?','Keep the same resources and compare the number of attempted primitive actions.']
  );
})();
