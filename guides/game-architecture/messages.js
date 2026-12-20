(() => {
  'use strict';
  const g=window.guide;

  function dispatch(policy,senders,levels) {
    // Each event produces a numbered follow-up until the last level.
    const log=[],queue=[],stack=[],seen=[];
    let tick=1;
    function handle(letter,level){
      const name=letter+level;
      stack.push(name);
      seen.push(name);
      if(policy!==0&&level<levels)queue.push([letter,level+1]);
      const pending=policy===0?stack.slice():queue.map(([a,b])=>a+b);
      log.push(['Tick '+tick+' · deliver '+name,pending,seen.slice(),tick]);
      if(policy===0&&level<levels)handle(letter,level+1);
      stack.pop();
    }
    for(let i=0;i<senders;i++){
      const letter='ABCD'[i];
      if(policy===0)handle(letter,1);
      else queue.push([letter,1]);
    }
    while(queue.length){
      const end=queue.length;
      for(let i=0;i<end;i++)handle(...queue.shift());
      if(policy===2)tick++;
    }
    return log;
  }

  g.lab({
    group:'Messages during a callback',question:'Why does a new event interrupt the one I am handling?',
    model:dispatch,axes:['Stack or waiting queue','Delivery order','Game tick'],art:'fork',
    controls:['Senders/2 4//Each sender starts a chain at level one.','Chain length/2 3//Each event creates at most one follow-up.'],
    defaults:[3,3],refs:'listener event signals',start:'event-queue',
    heading:'Who runs before the caller returns?',
    evidence:'In the synchronous Observer pattern, a subject calls listeners directly. In an event queue, a consumer chooses when to drain work. Both queue variants here remove the oldest entry first. One drains everything in one tick. The other processes only the batch present at the start of a tick. The numbered rows represent dispatches rather than real milliseconds.',
    experiment:'Set three senders and three levels. Look at delivery two. Is it A2 or B1? Then inspect the game tick at A2. That separates waiting for another handler from waiting for another tick.',
    rows:[
      ['reentrant-callback','Synchronous observer',
       'A new notification can call another handler before its caller finishes. The stack grows while later senders wait.',
       'A slow listener blocks the sender. A cycle of callbacks can reenter a half-updated object.',
       'Watch A2 arrive before B1. The top row is the active call stack.',
       'Use direct callbacks for a short ordered notification. Preserve the completion guarantee and expose nested calls.',
       'Record entry and exit around a nested notification. Check that the sender returns only after listeners finish and guard any cycle.'],
      ['event-queue','FIFO event queue',
       'Appending follow-ups behind waiting messages lets all original senders get a turn before a second round starts.',
       'Draining until empty can still stall the current tick if handlers produce unbounded work.',
       'Read the waiting row from the left. B1 precedes A2 but both run on tick one.',
       'Queue follow-ups in first-in, first-out order. Preserve sender order and give the drain loop an explicit limit.',
       'Post a nested event during delivery. Verify earlier queued messages run first and the loop terminates under a producer burst.'],
      ['event-batches','Deferred event batches',
       'Taking one batch per tick keeps new messages out of the current pass. Later work sees a completed earlier phase.',
       'Each link adds a tick of latency. Queued references may be stale by the next pass.',
       'A2 reaches the head after the original senders and runs on tick two.',
       'Capture the pending event count at the tick boundary. Preserve FIFO order while delaying messages posted by handlers.',
       'Log enqueue and delivery ticks. A follow-up should never run in its parent batch.']
    ]
  });

  function subscription(policy,visits,signals){
    // A long-lived emitter keeps each callback alive until disconnected.
    const log=[],listeners=new Map(),calls=[];
    const note=label=>log.push([label,[...listeners.keys()],calls.slice(-8),calls.length]);
    for(let visit=1;visit<=visits;visit++){
      listeners.set(visit,()=>calls.push(visit));
      note('Open panel '+visit);
      for(let i=1;i<=signals;i++){
        for(const [id,notify] of listeners){
          notify();
          if(policy===2)listeners.delete(id);
        }
        note('Panel '+visit+' · emit '+i);
      }
      if(policy===1)listeners.delete(visit);
      note('Close panel '+visit);
    }
    return log;
  }

  g.lab({
    group:'Listener lifetime',question:'Why does the same reward popup appear more times after every visit?',
    model:subscription,axes:['Subscribed panels','Last eight calls','Calls so far'],
    controls:['Panel visits/2 5//Open and close a fresh panel each visit.','Events per visit/1 4//Every active callback receives each event.'],
    defaults:[3,2],refs:'listener signals',start:'unsubscribe',
    heading:'Closing a view may leave its handler behind',
    evidence:'Godot offers explicit disconnection and one-shot connections. Engines differ on freed targets. This fixture uses live callbacks in a JavaScript Map on a persistent emitter. Closing a panel here is an application action with no automatic memory cleanup.',
    experiment:'With three visits and two signals, count callbacks. A retained listener list reaches twelve, explicit cleanup reaches six and one-shot handlers reach three.',
    rows:[
      ['retained-listener','Retained event listener',
       'A persistent emitter still owns callbacks from earlier panels. Reopening the panel creates another receiver for the same signal.',
       'Cleaning up only when the emitter dies leaves duplicates active for its whole lifetime.',
       'After closing panel one, look for its number on the next visit.',
       'Reproduce repeated signal registration while preserving panel behavior. Track receiver identities and remove stale registrations.',
       'Open and close the view repeatedly. Confirm the final closed view has no active callbacks and each signal reaches the intended target once.'],
      ['unsubscribe','Scoped subscription',
       'Disconnecting on close removes only the old receiver. The current panel still sees every signal during its visit.',
       'All exit paths must release the registration, including abrupt scene changes.',
       'Watch the top row empty after each close while the call count remains.',
       'Pair every subscription with disposal at the view boundary. Keep the emitter alive and preserve repeated signals to active listeners.',
       'Compare normal close and forced unload. Count listeners before each open and after each exit.'],
      ['one-shot-listener','One-shot listener',
       'The first signal removes its listener. Later signals during that visit cannot repeat a one-time effect.',
       'A panel closed before its first signal still needs cleanup. One-shot behavior also drops legitimate repeated updates.',
       'The second event arrives after the listener has disappeared.',
       'Make the completion notification one-shot. Preserve repeatable progress updates on a separate channel.',
       'Send two completions, then repeat after cancellation before the first event. Check one callback for a completed action and none after cancellation.']
    ]
  });

  function fullQueue(rule,capacity,offers){
    // 0 discard the offer, 1 evict oldest, 2 evict newest, 3 wait for room
    const queue=[],out=[],log=[];
    const mark=label=>log.push([label,queue.slice(),out.slice(),queue.length]);
    const read=()=>{out.push(queue.shift());mark('Reader takes '+out.at(-1))};
    for(let i=1;i<=offers;i++){
      if(queue.length===capacity){
        if(rule===0){mark('Drop incoming '+i);continue}
        if(rule===3){mark('Producer waits with '+i);read()}
        else mark('Evict '+(rule===1?queue.shift():queue.pop()));
      }
      queue.push(i);
      mark('Accept parcel '+i);
    }
    while(queue.length)read();
    return log;
  }

  g.lab({
    group:'When a queue fills',question:'What happens when the game produces events faster than I can consume them?',
    model:fullQueue,axes:['Waiting · oldest first','Delivered parcels','Queue depth'],art:'fork',
    selector:'Full policy',controls:['Capacity/2 5/ slots/How many entries may wait.','Burst size/6 10//A single producer offers consecutive IDs.'],
    defaults:[3,7],refs:'bounded streams',start:'queue-wait',
    heading:'Bounded storage needs an overflow decision',
    evidence:'The four policies follow the distinctions in .NET bounded channels. In particular, dropping the newest waiting item makes room for the incoming one. The example uses a logical schedule. The reader runs during production only to release a blocked writer and otherwise drains after the burst.',
    experiment:'At capacity three, send seven parcels. Compare delivered IDs. Look for 1, 2, 3 versus 1, 2, 7. Then change to waiting and count how many times the reader must run before production ends.',
    rows:[
      ['queue-drop-write','Drop the incoming item',
       'Ignoring a new offer when full preserves earlier queued work and returns control to the producer.',
       'The receiver can stay far behind current input. Dropping required commands loses gameplay actions.',
       'The first parcels keep their places while later offers disappear.',
       'Bound optional work and drop incoming offers at capacity. Preserve the accepted prefix and report drops.',
       'Send more items than fit without a reader. Verify oldest accepted IDs remain and every rejection is accounted for.'],
      ['queue-drop-oldest','Drop the oldest item',
       'Discarding the front creates room for the latest sample. The consumer sees a recent window of the stream.',
       'An old item might be a required transition. This only works when dropped history is safe to lose.',
       'Watch the leftmost number advance when an arrival finds the queue full.',
       'Keep only the most recent replaceable samples. Preserve the ordering of retained values and isolate required events.',
       'Fill a queue and offer two more samples. Confirm only the oldest two disappear and the rest drain in order.'],
      ['queue-drop-newest','Drop the newest waiting item',
       'Evicting the tail preserves the older backlog and makes the last slot a place for the newest offer.',
       'Intermediate values disappear while earlier stale entries remain.',
       'The front holds steady and only the right edge changes under pressure.',
       'At capacity, replace the newest waiting sample. Leave the older prefix in place and verify the final tail value.',
       'Compare the retained IDs with a drop-incoming queue. The final accepted sample should differ.'],
      ['queue-wait','Backpressure',
       'Waiting for space slows the producer to the reader’s progress. All parcels can arrive within a fixed storage bound.',
       'Blocking the only thread that can drain the queue prevents progress. A game loop may need an asynchronous producer.',
       'Find the wait step before each forced read. The output keeps every ID.',
       'Apply asynchronous backpressure at capacity. Preserve every job and keep the game update loop responsive.',
       'Pause the reader during a burst. Verify bounded depth, eventual in-order delivery and cancellation of pending writers.']
    ]
  });

  function rewind(policy,count,undo){
    // History strategies for a reversible one-dimensional board.
    const moves=[],past=[0],log=[];
    let x=0,work=0;
    function mark(event){log.push([event,moves.slice(),[x],work])}
    for(let i=0;i<count;i++){
      const dx=[3,-1,2][i%3];
      moves.push(dx);
      x+=dx;work++;
      if(policy===1)past.push(x);
      mark('Move '+(dx>0?'+':'')+dx);
    }
    for(let j=0;j<undo;j++){
      const dx=moves.pop();
      if(policy===0){x-=dx;work++}
      if(policy===1){past.pop();x=past.at(-1)}
      if(policy===2){
        x=0;
        for(const value of moves){x+=value;work++}
      }
      mark('Undo move '+(count-j));
    }
    return log;
  }

  g.lab({
    group:'Undoing a move',question:'How can I undo a game action without resetting the whole level?',
    model:rewind,axes:['Remaining moves','Current position','Arithmetic steps'],
    selector:'Undo method',controls:['Moves/5 10//Repeat a fixed pattern of displacements.','Undo count/1 5//Remove this many moves from the end.'],
    defaults:[7,3],refs:'command undo history',
    heading:'Three ways back to the same board',
    evidence:'Command objects can keep the information needed to undo their own operation. Redux documents histories of states, and Nystrom describes replaying commands. All three return to the same scalar position here. The counter includes only position additions or subtractions, excluding history storage, copies and lookups.',
    experiment:'With seven moves, undo three. Compare the final position and arithmetic count separately. The position agrees even though replay re-executes earlier actions after every undo.',
    rows:[
      ['inverse-command','Inverse command',
       'Subtracting the recorded displacement reverses the last move directly. Earlier moves stay untouched.',
       'An action that discarded information must save the old value or an equivalent inverse. Clamping can break a naive subtraction.',
       'Every undo removes one move and adds one subtraction to the total.',
       'Attach an inverse to every undoable move. Preserve enough prior data to reverse clamping and side effects.',
       'Execute and reverse every legal move, including a move against a boundary. Compare the complete state to its starting snapshot.'],
      ['undo-snapshots','History of states',
       'Keeping the previous board makes an undo a switch to an earlier saved state. Movement arithmetic stops during rewind.',
       'A shallow copy of shared mutable data can corrupt earlier states. Full copies can consume substantial memory.',
       'The position changes during rewind while the arithmetic count stays flat.',
       'Save an isolated prior state at each accepted action. Preserve action order and define how a new action affects redo.',
       'Undo multiple steps, then branch. Check that older snapshots are unchanged and invalid redo states cannot return.'],
      ['command-replay','Command replay',
       'Starting over and replaying the surviving commands reconstructs the board without an inverse for each action.',
       'Old inputs may produce new outcomes after rule changes. Repeated long replays may need checkpoints.',
       'Each rewind now performs another pass over the remaining moves.',
       'Reconstruct a selected turn from a known starting state and recorded commands. Preserve input order and seed.',
       'Compare each reconstructed turn to a saved direct run, including the empty history and a long session.']
    ]
  });
})();
