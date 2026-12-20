// The same depot evolves differently under a different update contract.
(() => {
  'use strict';
  const g=window.guide;

  function relay(order,count,source) {
    // 0 forward, 1 backward, 2 simultaneous
    const trace=[];
    let lamps=Array(count).fill(0);
    lamps[source-1]=1;
    for(let tick=1;tick<=6;tick++){
      const before=lamps.slice();
      const read=order===2?before:lamps;
      const visited=[];
      for(let j=0;j<count;j++){
        const i=order===1?count-j-1:j;
        if(!lamps[i]&&(read[i-1]||read[i+1])){
          lamps[i]=1;
          visited.push(i+1);
        }
      }
      trace.push(['Tick '+tick+' · '+(visited.length?'lit '+visited.join(', '):'steady'),
        before,lamps.slice(),lamps.filter(Boolean).length]);
    }
    return trace;
  }

  g.lab({
    group:'Who sees an update?',question:'Why does a signal cross the whole room in one game tick?',
    model:relay,axes:['Before the tick','After the tick','Lit lamps'],art:'lamps',start:'double-buffer',
    selector:'Update policy',controls:['Lamps/7 12//The lamps form a two-way chain.','First lit lamp/2 6//Positions start at one on the left.'],
    defaults:[10,4],refs:'update double unityupdate',
    heading:'A neighbor may already have moved',
    evidence:'Each lamp turns on if either neighbor is lit. Nystrom describes the order dependence of updates and a second buffer for simultaneous reads. In this example a copy freezes the inputs for one tick. Engines may impose a larger schedule around your own loop.',
    experiment:'Use ten lamps and light number four. On tick one, count which lamps join it. Reverse the loop, then read a frozen copy. Only positions three and five should join it in the frozen run.',
    rows:[
      ['forward-sweep','Forward in-place update',
       'Walking left to right exposes each fresh value to the next lamp. The same signal advances many places in one direction.',
       'Reordering a container can change gameplay even with the same starting state.',
       'Step to the first tick. Follow the orange lamps to the right.',
       'Use a documented left-to-right pass for the directional effect. Keep the neighbor rule and replay the same source.',
       'On tick one, compare cells on both sides. Confirm that only the forward side uses changes from the current pass.'],
      ['reverse-sweep','Reverse in-place update',
       'Walking right to left lets the just-updated right neighbor influence each lamp on its left immediately.',
       'The bias flips with the loop. A two-way rule still behaves unevenly.',
       'Look for the group lighting up on the left during tick one.',
       'Reverse the pass direction while keeping placement and propagation unchanged. Show a one-tick trace from a central source.',
       'Confirm that the long cascade flips direction with the traversal order.'],
      ['double-buffer','Double-buffered state',
       'Reading the old board and writing the next one lets every lamp see the same instant. Each tick adds one lamp per exposed end.',
       'A second state takes space. Two writers still need a rule if both target the same output.',
       'Compare the two rows. An unlit gap closes one position per side per tick.',
       'Read neighbors from a stable snapshot and publish a separate next state. Keep the rules and tick rate. Reverse iteration to test it.',
       'Compare outputs after each tick with forward, reverse and shuffled iteration. Each reachable edge should advance once per tick.',
       'simultaneous update snapshot double buffering']
    ]
  });

  function removal(method,count,expired) {
    // Expired crates occupy positions 2 through expired+1.
    const live=Array.from({length:count},(_,i)=>i+1),seen=[],trace=[];
    const dead=id=>id>=2&&id<=expired+1;
    const mark=event=>trace.push([event,live.slice(),seen.slice(),live.filter(dead).length]);
    mark('Expired crates · 2 through '+(expired+1));
    for(let i=method===1?count-1:0; i>=0&&i<live.length; ){
      const id=live[i];
      seen.push(id);
      const drop=dead(id);
      if(drop&&method===3){
        live[i]=live[live.length-1];
        live.pop();
      }else if(drop&&method!==2)live.splice(i,1);
      mark((drop?(method===2?'Mark ':'Remove '):'Keep ')+id);
      if(method===1)i--;
      else if(method!==3||!drop)i++;
    }
    if(method===2){
      const keep=live.filter(id=>!dead(id));
      live.splice(0,live.length,...keep);
      mark('Commit all removals');
    }
    return trace;
  }

  g.lab({
    group:'Removing actors',question:'Why does every second expired object survive cleanup?',
    model:removal,axes:['Crates still present','Visit order','Expired left'],art:'fork',
    selector:'Cleanup',controls:['Crate count/7 12//Each crate starts with its own number.','Expired together/2 5//The run of expired crates starts at two.'],
    defaults:[8,3],refs:'update',start:'deferred-removal',
    heading:'An index and an identity can part ways',
    evidence:'Compact arrays close a hole by moving elements. Nystrom describes skipping a shifted item, traversing backward and marking objects for later removal. Moving the last element into the hole is another option when order does not matter. This model removes only the item being visited.',
    experiment:'Expire crates two, three and four. Watch which number follows two in the visit row. Compare who survives and whether the remaining order changes.',
    rows:[
      ['splice-skip','Forward deletion bug',
       'Deleting a crate slides the next one under the cursor. Advancing the cursor again leaves that crate unchecked.',
       'The bug can hide when no two expired objects are adjacent.',
       'Find the number present in the top row that never appears below.',
       'Reproduce skipped deletions with adjacent expired actors. Preserve spawn order and isolate the first skipped index before fixing the loop.',
       'Test isolated, consecutive and all-expired runs. Every starting identity should be visited once.'],
      ['reverse-removal','Reverse removal',
       'Visiting the last crate first lets later deletions shift only crates already checked.',
       'Reverse callbacks may change game behavior. Deleting a different, earlier object can still disturb the cursor.',
       'The bottom numbers descend even as the top row becomes shorter.',
       'Remove expired entries backward while keeping survivor order. Check that removal callbacks can run in reverse.',
       'Compare surviving identities and order to an independent filter. Log callback order separately.'],
      ['deferred-removal','Deferred removal',
       'Marking during the walk keeps every index stable. A second pass drops all marked crates together.',
       'Until commit, other systems can still find the marked objects. Decide whether to skip them.',
       'The expired count falls to zero only on the final step.',
       'Queue actor removals during iteration. Preserve callback order and apply structural edits at a named phase boundary.',
       'Inspect membership before and after the boundary. Test an actor marked twice and listeners that run during removal.'],
      ['swap-remove','Swap and remove',
       'The tail crate fills a hole. Retesting that same position visits the moved crate before the cursor advances.',
       'This changes survivor order. Side tables keyed by position need to move with the crate.',
       'Watch the last number move into slot two, then look for it below.',
       'Use tail replacement on an unordered active list. Preserve stable actor IDs, repair moved indices and retest the replacement.',
       'Remove the first and last entries and consecutive expired entries. Check the ID-to-slot map after every swap.']
    ]
  });

  function spawning(policy,initial,budget) {
    // 0 extend the loop, 1 remember its end, 2 append at commit
    const agents=Array.from({length:initial},(_,i)=>i+1);
    const trace=[],visits=[];
    let left=budget;
    for(let tick=1;tick<=2;tick++){
      const end=agents.length,waiting=[];
      visits.length=0;
      for(let i=0;i<(policy===0?agents.length:end);i++){
        const id=agents[i];
        visits.push(id);
        let event='Tick '+tick+' · run '+id;
        if(left>0){
          const next=initial+budget-left--;
          const child=next+1;
          (policy===2?waiting:agents).push(child);
          event+=(policy===2?' · queue ':' · add ')+child;
        }
        trace.push([event,agents.slice(),visits.slice(),visits.length]);
      }
      if(waiting.length){
        agents.push(...waiting);
        trace.push(['Tick '+tick+' · publish children',agents.slice(),visits.slice(),visits.length]);
      }
    }
    return trace;
  }

  g.lab({
    group:'First update after spawning',question:'Why does a projectile fire its own child before its first draw?',
    model:spawning,axes:['Visible robots','Ran this tick','Calls this tick'],art:'fork',
    selector:'Spawn visibility',controls:['Starting robots/1 4//Active before the first tick.','Spawn budget/2 7//A running robot spawns once if any allowance remains.'],
    defaults:[2,5],refs:'update double',
    heading:'Being discoverable and getting a turn are separate choices',
    evidence:'Nystrom points out that appending during iteration can give a new object an update before its first appearance. Dockside uses one global spawn allowance across two ticks to bound this cascade. The visible row shows list membership, even before an agent runs.',
    experiment:'Begin with two robots and allow five births. Compare the last call of tick one. Count visible robots and calls separately, then check the first call of tick two.',
    rows:[
      ['live-iteration','Live loop bound',
       'Checking the current length on every visit gives newborn robots a turn immediately, including a chance to spawn again.',
       'A producer that always adds another producer can keep the tick from ending.',
       'Count how many numbers appear in both rows before tick two.',
       'Demonstrate immediate activation with a bounded work list. Preserve append order and expose the per-tick call count.',
       'Use one parent and a chain of births. Verify the hard stop when the allowance runs out.'],
      ['frozen-bound','Snapshot loop bound',
       'Capturing the initial length gives only original entries a turn, even though searches can already see new entries.',
       'The boundary assumes append-only changes. Removing or inserting before it invalidates that assumption.',
       'Compare visible and visited counts during the first tick.',
       'Capture the starting list length before updates. Keep newly appended actors discoverable but postpone their first turn.',
       'Check that a lookup can find a newborn while its update count stays zero until the next tick.'],
      ['deferred-spawn','Deferred spawn queue',
       'New robots wait outside the active list until a commit step. Earlier systems see one stable membership list.',
       'A system that needs the child immediately must wait or use a separate pending handle.',
       'Look for a jump in the top count at publish, with no extra visits.',
       'Stage creations in a spawn queue. Preserve request order and publish after active actors finish.',
       'Check both visibility and first update time across the publish boundary. Ensure every queued child appears exactly once.']
    ]
  });

  function deadlines(mode,period,hitch) {
    // Burst, delay or realign to the next original deadline.
    const log=[],fired=[];
    let next=period;
    for(let i=1;i<=7;i++){
      const now=i*period+(i>=3?hitch:0);
      const due=[];
      while(now>=next){
        due.push(next);
        if(mode===0)next+=period;
        if(mode===1)next=now+period;
        if(mode===2)next+=period*(1+Math.floor((now-next)/period));
      }
      fired.push(due.length);
      log.push(['At '+now+' ms · next deadline '+next+' ms',
        due,fired.slice(),due.length]);
    }
    return log;
  }

  g.lab({
    group:'Missed timer ticks',question:'Why does a timer fire in a burst after one slow frame?',
    model:deadlines,axes:['Deadlines delivered · ms','Calls at each wake','Calls now'],
    selector:'Late policy',controls:['Interval/10 25 1/ ms/Time between scheduled deliveries.','Third wake delay/31 75 1/ ms/The delay shifts all subsequent wakes together.'],
    defaults:[20,55],refs:'miss loop time',
    heading:'Three different promises after a stall',
    evidence:'Tokio documents burst, delay and skip for missed intervals. A real runtime may tolerate small timing errors. This integer model has exact millisecond deadlines, the first one after a full interval. It applies the policies explicitly, independent of engine defaults.',
    experiment:'At 20 ms intervals, add 55 ms to the third wake. At 115 ms compare the deliveries, then check whether the next deadline is 120 or 135 ms.',
    rows:[
      ['timer-burst','Catch-up burst',
       'Delivering every overdue deadline together preserves the event count. Several effects can land on the same frame.',
       'An expensive backlog can prolong the hitch that caused it.',
       'At wake three, count how many original deadlines are delivered.',
       'Drain elapsed timer deadlines in order. Preserve the target interval and record the work after a delayed frame.',
       'Compare delayed and steady runs at equal elapsed time. Check count, ordering and the worst single-wake workload.'],
      ['timer-delay','Delay from arrival',
       'Starting the next interval at the late wake leaves a full gap after it. The entire future schedule shifts.',
       'Repeated stalls drift away from a shared beat, and some deliveries disappear.',
       'Subtract wake three from its next deadline. The gap is one full interval.',
       'Move the next deadline to one interval after delivery. Preserve the post-event gap and check for drift.',
       'Inject a nonintegral interval delay. Verify one delivery and a new deadline exactly one interval past the wake.'],
      ['timer-skip','Skip to the next beat',
       'Delivering once and skipping missed slots returns the timer to its original beat with no backlog.',
       'The next delivery can be unusually close. Skipped calls cannot carry essential work.',
       'Check that every reported next deadline is a multiple of the interval.',
       'Coalesce an overdue wake and realign to the original period. Keep the phase and skip obsolete visual effects.',
       'Test wakes exactly on and between deadlines. The next deadline should be strictly later and aligned to the original phase.']
    ]
  });

  function clocks(mode,pauseLength,speed) {
    const trace=[],simulation=[],counter=[];
    let value=0,world=0;
    for(let i=1;i<=9;i++){
      const paused=i>2&&i<=2+pauseLength;
      const dt=paused?0:speed;
      world+=dt;
      value+=[dt,1,paused?1:0,paused?0:1][mode];
      simulation.push(world);
      counter.push(value);
      trace.push(['Second '+i+(paused?' · menu open':' · running'),
        simulation.slice(),counter.slice(),value]);
    }
    return trace;
  }

  g.lab({
    group:'Time domains',question:'Why does my cooldown finish while the pause menu is open?',
    model:clocks,axes:['World seconds','Timer seconds','Timer total'],art:'bars',
    selector:'Clock',controls:['Paused/2 5/ s/Open the menu after two seconds.','World speed/0.5 2 0.5/×/Applied to world time outside the pause.'],
    defaults:[3,.5],refs:'time pause',
    heading:'Decide when a timer runs and which interval it consumes',
    evidence:'Godot distinguishes pause processing from the time scale used by a timer. The model exposes both decisions. Each step represents one wall second. The world stops during the menu and otherwise advances by the speed multiplier. The second row shows the clock chosen for a separate feature.',
    experiment:'Pause for three seconds at half speed. Compare step five with step two. Switch clocks without changing the speed, then double the world speed and observe which clock follows it.',
    rows:[
      ['game-clock','Scaled game time',
       'Counting simulation seconds stretches a cooldown with slow motion. Opening the pause menu also freezes the count.',
       'The same clock would strand a menu animation that needs to run during pause.',
       'The timer and world rows climb and flatten together.',
       'Drive gameplay timers from scaled simulation time. Preserve duration in game seconds across pause and slow motion.',
       'Trace elapsed time over a pause and a speed change. Verify no progress during pause and proportional progress during play.'],
      ['unscaled-clock','Unscaled continuous time',
       'An always-running clock uses one second per wall second. A menu transition can finish while the world is frozen.',
       'Using this for a combat timer gives real time an effect during pause. Background suspension also needs an explicit policy.',
       'The lower row gains a second while the upper row stays flat.',
       'Run menu transitions on an unscaled clock that processes during pause. Keep gameplay clocks unchanged.',
       'Change game speed and pause mid-transition. Confirm the wall duration stays the same while the world stops.'],
      ['paused-clock','Pause-only processing',
       'A clock enabled only inside the menu measures time spent paused without counting play.',
       'Entering and leaving the menu within one update needs a documented boundary rule.',
       'Only the menu steps increase the lower row.',
       'Enable the menu timer only while paused. Keep gameplay time separate and check multiple menu visits.',
       'Open, close and reopen the menu. Compare the total against the sum of open intervals.'],
      ['active-clock','Unscaled play time',
       'Ignoring slow motion while still honoring pause measures active play in real seconds.',
       'A player given more real time to act through slow motion may expect a gameplay timer to slow too.',
       'Outside the pause, compare the slope of each row as world speed changes.',
       'Count unpaused wall time independently of world speed. Preserve the existing pause conditions.',
       'Compare runs at two play speeds for the same unpaused wall duration. The active clock should match.']
    ]
  });
})();
