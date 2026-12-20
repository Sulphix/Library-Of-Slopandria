(() => {
  'use strict';
  const g=window.guide;

  function serviceLife(kind,rooms,uses){
    const trace=[],instances=[],receipts=[],values=[];
    function make(){
      const counter={id:instances.length+1,value:0};
      instances.push(counter);
      return counter;
    }
    const shared=kind===0?make():null;
    for(let n=1;n<=rooms;n++){
      const local=kind===1?make():null;
      for(let j=1;j<=uses;j++){
        const service=shared||local||make();
        receipts.push(service.id);
        values.push(++service.value);
        trace.push(['Room '+n+' · request '+j,receipts.slice(-10),
          values.slice(-10),instances.length]);
      }
    }
    return trace;
  }

  g.lab({
    group:'Service lifetime',question:'Why does a new room start with a counter from the previous room?',
    model:serviceLife,axes:['Recent instance IDs','Recent results','Instances built'],
    selector:'Lifetime',controls:['Rooms/2 5//Each room is a separate lifetime scope.','Requests per room/2 5//Each request increments its resolved counter.'],
    defaults:[3,3],refs:'service di',start:'scoped-service',
    heading:'Who shares a service depends on how long it lives',
    evidence:'The .NET lifetime distinctions apply here to a tiny factory with one game and several room scopes. The last ten requests show instance identity and returned value. The counter reports constructions across the run, including earlier instances. It does not report live memory.',
    experiment:'Make three requests in each of three rooms. Compare the first result in room two. Then compare how many times the service was constructed.',
    rows:[
      ['singleton-service','Singleton lifetime',
       'Every room asks for the same counter. The new room sees the accumulated result of all previous requests.',
       'A long-lived service can accidentally hold short-lived room data or leak state between isolated runs.',
       'The top ID stays one while results grow across every room.',
       'Give session-wide progress one long-lived owner. Preserve separate room data and reset at the session boundary.',
       'Cross multiple rooms, then start a fresh session. Verify continuity inside one session and clean isolation across sessions.'],
      ['scoped-service','Scoped service',
       'Requests in one room share a counter. Entering a new room creates a separate instance and restarts the result.',
       'A longer-lived caller that stores the room instance can extend its lifetime beyond the intended boundary.',
       'Find the result returning to one at the first request of each room.',
       'Bind room state to an explicit lifetime scope. Reuse it inside that room and dispose it on exit.',
       'Resolve twice in one room and once in another. Check instance identity and cleanup when the first scope closes.'],
      ['transient-service','Transient service',
       'Every resolution builds a new counter. No request observes another request’s increments.',
       'Repeated construction has a cost. A transient object kept by a long-lived consumer may still live a long time.',
       'A new ID appears every time but each returned value is one.',
       'Construct independent per-use helpers. Preserve intended shared inputs without sharing mutable scratch fields.',
       'Resolve twice, alter the first helper and verify the second is independent. Count allocations at the expected call rate.']
    ]
  });

  function bindService(kind,swap,extra){
    class Booth {
      constructor(score){this.score=score}
      award(){return this.score()}
    }
    const original=()=>1,replacement=()=>1+extra;
    const registry={score:original};
    const booth=new Booth(kind===1?()=>registry.score():registry.score);
    const trace=[],results=[];
    let total=0;
    for(let tick=1;tick<=7;tick++){
      if(tick===swap)registry.score=replacement;
      if(tick===swap+1&&kind===2)booth.score=registry.score;
      const n=booth.award();
      total+=n;
      results.push(n);
      trace.push(['Delivery '+tick+' · award '+n,
        [registry.score()],results.slice(),total]);
    }
    return trace;
  }

  g.lab({
    group:'Binding a dependency',question:'Why did changing the reward provider affect some old callers but leave others unchanged?',
    model:bindService,axes:['Available reward','Rewards delivered','Awarded total'],
    selector:'Binding',controls:['Switch on delivery/2 5//The replacement is available before that award.','Extra reward/1 8//The original provider pays one.'],
    defaults:[3,3],refs:'di locator',
    heading:'Where does a caller get its collaborator?',
    evidence:'Fowler distinguishes service location from handing a collaborator to its consumer. Here the available function is pure. A fixed caller receives the original function, a lookup wrapper reads the registry on demand, and the explicit replacement arrives one delivery later. That delay is specific to this experiment.',
    experiment:'Switch on delivery three. Compare the available reward and the receipt for deliveries three and four. Change the switch point and see which caller keeps its original binding.',
    rows:[
      ['constructor-injection','Constructor injection',
       'Handing the booth its function at construction makes the dependency explicit. Changing a registry does not replace that captured function.',
       'A provider can still change its own behavior. Hot replacement needs another lifetime or a deliberately mutable collaborator.',
       'The available reward rises but the booth keeps paying one.',
       'Pass the reward service into the constructor. Preserve the existing payout policy and remove hidden access to global state.',
       'Construct two booths with different test providers. Verify replacing a global entry does not change the already injected collaborator.'],
      ['service-locator','Service locator',
       'Looking up the provider at each call lets all callers using the registry see a replacement immediately.',
       'The dependency becomes less visible at construction. An empty or unexpectedly replaced registry affects every lookup.',
       'Find the receipt that changes on the exact switch delivery.',
       'Isolate the necessary runtime lookup behind a narrow service boundary. Preserve caller behavior and handle an absent registration.',
       'Swap a provider between calls. Verify who picks it up and isolate the registry between tests.'],
      ['setter-injection','Explicit rebinding',
       'Replacing a collaborator on the live booth changes its next call without rebuilding the booth. Here rebinding waits one delivery.',
       'During the handoff the caller can still use the old service. A missing initial binding needs a clear policy.',
       'Compare the switch step with the following delivery.',
       'Expose an explicit service handoff at a named phase. Preserve the consumer’s accumulated state and retire the old provider safely.',
       'Call before, during and after rebinding. Check exactly which service handles each call and when the old one may be disposed.']
    ]
  });

  function pipeline(policy,deliveries,batch){
    // A shipment increases units. Billing computes twice the stock.
    const trace=[];
    let stock=0,bill=0,display=0;
    for(let tick=1;tick<=deliveries;tick++){
      const actions={
        ship:()=>stock+=batch,
        bill:()=>bill=stock*2,
        show:()=>display=bill
      };
      const pending=['show','ship','bill'];
      const dependencies={ship:[],bill:['ship'],show:['bill']};
      const done=[];
      while(pending.length){
        const index=policy===0?0:pending.findIndex(
          op=>dependencies[op].every(id=>done.includes(id)));
        if(index<0)throw Error('Cyclic dependencies');
        const op=pending.splice(index,1)[0];
        actions[op]();
        done.push(op);
        trace.push(['Tick '+tick+' · '+op,done.slice(),[stock,bill,display],display]);
      }
    }
    return trace;
  }

  g.lab({
    group:'System dependencies',question:'Why does my HUD always show the previous tick’s total?',
    model:pipeline,axes:['Completed systems','Stock · bill · HUD','Displayed bill'],
    selector:'Ordering',controls:['Deliveries/2 7//One shipment per tick.','Units per delivery/1 6//Each unit is worth two.'],
    defaults:[4,3],refs:'dependencies schedule jobs',start:'system-dependencies',
    heading:'Name which outputs must exist before a consumer runs',
    evidence:'Unity update groups and Bevy scheduling allow explicit ordering constraints. This single-threaded teaching scheduler repeatedly picks the first eligible system. It rejects a cycle when no operation can run. It models data arrival and omits wall time and parallel throughput.',
    experiment:'Set three units per delivery. At the end of tick one the bill is six. Check whether the display has already read it. Then compare which system ran first in each order.',
    rows:[
      ['incidental-order','Incidental system order',
       'Drawing the HUD before the shipment and bill calculations shows a coherent but older total.',
       'The apparent lag can return after a registration change even when no individual system is wrong.',
       'At each tick boundary compare bill and HUD. The first operation is show.',
       'Reproduce one-tick UI lag by recording actual registration order. Preserve the calculation and isolate the first stale read.',
       'Compare the produced value and consumer read at each tick. Vary registration order and identify dependencies that must be explicit.'],
      ['system-dependencies','Dependency-ordered systems',
       'Requiring shipment before billing and billing before display makes the new total available within the same tick.',
       'A cycle leaves no eligible next step. Extra ordering constraints can also prevent independent work from overlapping.',
       'Read the completed systems from left to right. Show is last.',
       'Declare producer-to-consumer dependencies. Preserve independent work and avoid relying on registration order.',
       'Shuffle registrations. Every legal schedule must present the same total at the end of the tick. Reject a cyclic graph.']
    ]
  });

  function visibility(policy,count,perGroup){
    const pending=[],published=[],log=[];
    let commits=0;
    function flush(){
      commits++;
      published.push(...pending);
      pending.length=0;
      log.push(['Publish batch '+commits,[],published.slice(),commits]);
    }
    for(let i=1;i<=count;i++){
      pending.push(i);
      if(policy===0)flush();
      else{
        log.push(['Record add '+i,pending.slice(),published.slice(),commits]);
        if(policy===1&&i%perGroup===0)flush();
      }
      if(i%perGroup===0)log.push(['Query after group '+i/perGroup,
        pending.slice(),published.slice(),commits]);
    }
    if(pending.length)flush();
    return log;
  }

  g.lab({
    group:'Structural command buffers',question:'When will another system see my queued component changes?',
    model:visibility,axes:['Waiting changes','Visible entities','Publications'],art:'fork',
    selector:'Publish changes',controls:['Add commands/6 11//Each command adds a component to a different entity.','Group size/2 5//Another system queries at the end of every complete group.'],
    defaults:[8,3],refs:'ecb structural',start:'entity-command-buffer',
    heading:'Recording a change and applying it have separate costs',
    evidence:'Unity entity command buffers record structural changes for later playback. The model records adding the same component type to consecutive entities. Publications count explicit flushes in this example. They are separate from the number of synchronization points a real engine would need.',
    experiment:'Record eight adds in groups of three. Pause at each query. The end-only policy still shows an empty visible set there. Compare final membership and how many times publication happened.',
    rows:[
      ['immediate-structural','Immediate structural edit',
       'Applying each command when it arrives exposes the new membership to every later query.',
       'Changing storage during iteration can invalidate references. Some engine contexts prohibit structural edits outright.',
       'Each publication grows the visible set immediately.',
       'Perform the required immediate structural change at a safe point. Preserve subsequent same-phase lookups and refresh invalid views.',
       'Query immediately before and after the edit. Check that no iterator or direct component reference crosses a relocation.'],
      ['group-playback','Phase-boundary playback',
       'Collecting a group of edits and publishing before its consumer gives that consumer one completed batch.',
       'Consumers earlier in the group still see the previous state. More flushes may reduce scheduling freedom.',
       'At each complete group the waiting row clears before the query.',
       'Place a structural playback boundary before the first dependent query. Preserve command order and batch independent records.',
       'Compare visible IDs just before and after each boundary, including the final partial group.'],
      ['entity-command-buffer','Entity command buffer',
       'Holding all structural commands until the final playback keeps earlier queries on the same membership snapshot.',
       'An earlier consumer cannot use an entity or capability that still exists only in the command list.',
       'Watch the waiting row grow through every mid-run query.',
       'Record structural edits and play them once after the update pass. Keep entity identity stable and postpone dependent queries.',
       'Inspect membership while recording and after playback. Confirm every command applies exactly once in the intended order.']
    ]
  });

  function requests(rule,first,second){
    // Delivery numbers are 1 for the old room and 2 for the new room.
    let pending=[],current=0,visible=0;
    const log=[];
    for(let tick=0;tick<=Math.max(first,3+second);tick++){
      if(tick===0||tick===3){
        current++;
        if(rule===2)pending=[];
        pending.push([current,tick+(current===1?first:second)]);
      }
      const events=[];
      const idle=pending.length?'waiting':'idle';
      pending=pending.filter(([room,due])=>{
        if(tick!==due)return true;
        const accept=rule===0||room===current;
        if(accept)visible=room;
        events.push((accept?'publish ':'ignore ')+room);
        return false;
      });
      const event='Tick '+tick+' · '+(events.join(' then ')||idle);
      log.push([event,pending.map(([id,due])=>id+'@'+due),[current,visible],visible]);
    }
    return log;
  }

  g.lab({
    group:'Stale asynchronous results',question:'Why did an older loading request replace the room I just selected?',
    model:requests,axes:['Pending · room@tick','Wanted · visible','Visible room'],
    selector:'Old request',controls:['First load/1 9/ ticks/Room one starts at tick zero.','Second load/1 6/ ticks/Room two starts at tick three.'],
    defaults:[8,2],refs:'race abort async',start:'latest-request',
    heading:'Finish order can differ from intent order',
    evidence:'React documents ignoring a stale result or aborting the underlying operation. The deterministic mock starts room two before delivering any completions due at tick three. A visible ID of zero means nothing is ready. Here cancellation succeeds immediately. Real operations may lack cancellation or complete during teardown.',
    experiment:'Let room one finish at eight and room two at five. Watch the final room. Then inspect pending requests at tick three to distinguish cancellation from ignoring a late result.',
    rows:[
      ['last-completion','Last completion wins',
       'Publishing every completion lets a slow first request overwrite the result of a newer choice.',
       'Testing only in request order masks the race. A fast cache hit can make it more likely.',
       'At tick eight the requested and visible room IDs diverge.',
       'Reproduce out-of-order scene completion with deliberately delayed loads. Preserve the sequence of player choices.',
       'Resolve the same two requests in both orders. Verify the final visible room matches the newest live intent.'],
      ['latest-request','Request generation guard',
       'Tagging a request lets the completion handler ignore an outdated result. The old work can still finish.',
       'Suppressing delivery does not stop the work or release its output. Clean up obsolete resources too.',
       'Both entries remain pending initially. The old one later finishes without publishing.',
       'Stamp loads with a request generation and publish only for the current one. Preserve the last valid view during loading.',
       'Complete a superseded request late and after leaving the view. Check that neither completion publishes or leaks its result.'],
      ['cancel-request','Cancel superseded work',
       'Canceling the old request when the new one starts removes unnecessary pending work in this model.',
       'Cancellation needs support from the operation. Keep a separate stale-result guard for completions that win the race.',
       'At tick three room one disappears from the waiting row even before completion.',
       'Cancel obsolete scene loads when supported. Keep an independent publication guard and preserve unrelated requests.',
       'Test cancellation before, during and just after completion. Count remaining work and check cleanup in every branch.']
    ]
  });

  function loading(policy,count,failed){
    // Index zero in the failure control means that every load succeeds.
    const states=Array(count).fill('…'),shown=Array(count).fill('–'),log=[];
    let rejected=false;
    for(let i=0;i<count;i++){
      const bad=i+1===failed;
      states[i]=bad?'fail':'ok';
      rejected=rejected||bad;
      if(policy===2)shown[i]=bad?'alt':i+1;
      if(i===count-1&&policy!==2&&(!rejected||policy===1)){
        states.forEach((s,j)=>shown[j]=s==='fail'?'alt':j+1);
      }
      const note=policy===0&&rejected?' · group rejected':'';
      log.push(['Asset '+(i+1)+' settles'+note,states.slice(),shown.slice(),
        shown.filter(item=>item!=='–').length]);
    }
    return log;
  }

  g.lab({
    group:'Publishing loaded assets',question:'Should a missing portrait stop my whole scene from appearing?',
    model:loading,axes:['Load outcomes','Published slots','Visible slots'],
    selector:'Publication',controls:['Assets/4 9//All loads begin together and finish in the listed order.','Failure/None,First,Second,Third,Fourth//A failed optional asset can use an alternate.'],
    defaults:[6,2],refs:'promises allsettled async',start:'settled-results',
    heading:'What does the consumer need before it can continue?',
    evidence:'Promise.all rejects when an input rejects. It does not cancel the other operations. Promise.allSettled waits for every outcome. The fallback and progressive publication rules here are application choices. Each step represents a completion, and alt stands for replacement art.',
    experiment:'Fail the second asset. Inspect what is visible immediately after failure, one completion later and at the end. Clear the failure and compare the first visible step.',
    rows:[
      ['all-required','All-required join',
       'A group that requires every result can stop accepting the batch when any required asset fails.',
       'A rejected join does not cancel the remaining work. One optional image should rarely block an essential scene.',
       'The outcome row continues filling after rejection but the published row stays empty.',
       'Group required assets behind a single readiness check. Keep incomplete scenes hidden and handle failure explicitly.',
       'Fail the first, middle and last dependency. Confirm failure is surfaced promptly and unfinished work is canceled or cleaned up.'],
      ['settled-results','Collect every outcome',
       'Waiting for all results lets the caller replace failed optional art and reveal a complete set together.',
       'The slowest operation delays the entire presentation. Required failures still need a separate policy.',
       'Find alt in the published row only after the final load settles.',
       'Collect each asset outcome before publishing. Retain successful results and insert explicit placeholders only for optional failures.',
       'Mix successes and failures with reversed completion order. Check that each result still occupies the correct requested slot.'],
      ['progressive-loading','Progressive publication',
       'Publishing individual results reveals usable parts early while slower assets continue loading.',
       'The view must tolerate gaps and changing readiness. Revealing controls early can invite actions before dependencies exist.',
       'Every completion adds a visible slot, including a fallback for a failure.',
       'Reserve stable slots and reveal independent assets when ready. Preserve the intended order and gate interactions on their real dependencies.',
       'Delay one result and fail another. Check visible placeholders, stable layout and correct behavior while partially loaded.']
    ]
  });
})();
