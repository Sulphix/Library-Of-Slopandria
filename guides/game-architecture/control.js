(() => {
  'use strict';
  const g=window.guide;

  function modal(policy,levels,backs){
    // State 0 is gameplay. Positive IDs are nested panels.
    let stack=[0];
    const current=[0],log=[];
    function mark(verb){
      const top=stack.at(-1);
      current.push(top);
      log.push([verb+' · '+(top?'panel '+top:'play'),
        stack.slice(),current.slice(-10),top]);
    }
    for(let i=1;i<=levels;i++){
      if(policy===0)stack=[i];
      if(policy===1)stack=[stack.at(-1),i];
      if(policy===2)stack.push(i);
      mark('Open');
    }
    for(let i=0;i<backs;i++){
      stack.pop();
      if(!stack.length)stack=[0];
      mark('Back');
    }
    return log;
  }

  g.lab({
    group:'Returning from nested modes',question:'Why does closing a nested menu dump the player back into gameplay?',
    model:modal,axes:['Stored states · top at right','Recent visible states','Current state ID'],
    selector:'State memory',controls:['Nested panels/3 7//Gameplay is state zero. Each new panel gets the next number.','Back actions/1 7//Back at the gameplay root stays there.'],
    defaults:[4,3],refs:'state history',start:'pushdown',
    heading:'Remember the state beneath a temporary mode',
    evidence:'The State chapter in Game Programming Patterns describes a pushdown automaton. Replacing the current state loses its predecessor. One previous field supports a single return. In this example a full stack resumes nested modes in reverse opening order and protects a gameplay root.',
    experiment:'Open four panels and press Back three times. Compare the first two Back actions for each approach. The full stack should finish on panel one.',
    rows:[
      ['replace-mode','Replace the active mode',
       'Replacing a mode discards its caller. Back needs an explicit destination, which here is always gameplay.',
       'This fits a one-way transition but loses the context of a temporary interruption.',
       'The top row has just one entry even after several panels open.',
       'Use replacement for permanent mode changes. Preserve a documented exit destination and keep temporary overlays separate.',
       'Transition through several permanent modes, then exit. Verify an obsolete mode cannot unexpectedly resume.'],
      ['previous-mode','Single return state',
       'Saving one predecessor lets one temporary screen return to its caller. Opening another overwrites the older return path.',
       'The second Back action cannot recover the history that no longer exists.',
       'After the first Back, inspect how much memory remains in the upper row.',
       'Store one explicit return state only for interactions that cannot nest. Preserve the caller and define a fallback on cancellation.',
       'Attempt a second interruption. Check it is rejected or deliberately replaces the saved return target.'],
      ['pushdown','Pushdown state stack',
       'Pushing an overlay preserves what was underneath. Popping it resumes exactly the previous mode, including another overlay.',
       'Paused states still hold data. Decide which callbacks, input and clocks remain active while covered.',
       'Watch the last stored number disappear on each Back action.',
       'Use a stack for nested temporary modes. Suspend covered input, preserve each caller’s local state and protect the root.',
       'Open three nested modes, pop one at a time and press Back at the root. Check resumed state, focus and exactly one input owner.']
    ]
  });

  function route(policy,overlays,offset){
    // A non-interactive overlay can let input pass to the next layer.
    const interceptor=overlays-offset;
    const order=Array.from({length:overlays+1},(_,i)=>overlays-i);
    const visited=[],acted=[],log=[];
    for(const id of order){
      const takes=id===interceptor||id===0;
      visited.push(id);
      if(takes)acted.push(id);
      log.push(['Layer '+id+(takes?' handles input':' passes input'),
        visited.slice(),acted.slice(),acted.length]);
      if(policy===1&&takes||policy===2)break;
    }
    return log;
  }

  g.lab({
    group:'Routing a single press',question:'Why does pressing confirm on an overlay also activate the game underneath?',
    model:route,axes:['Layers visited','Layers that acted','Actions fired'],
    selector:'Routing policy',controls:['Overlay depth/3 8//The highest number is on top. Zero means gameplay.','Layers above handler/0 2//Only the handler and gameplay can use the press.'],
    defaults:[5,2],refs:'route',
    heading:'An unhandled event is different from a broadcast',
    evidence:'Godot documents an input route with opportunities to consume events before unhandled input reaches gameplay. The example uses its own reduced stack. Two layers are capable of acting. An exclusive top layer intentionally blocks lower layers even when it does nothing.',
    experiment:'Choose depth three with one layer above the handler. Broadcast gives two actions, consumption gives one and an exclusive top gives none. Now move the capable layer to the top.',
    rows:[
      ['broadcast-input','Broadcast input',
       'Delivering one press to every layer lets multiple listeners act. A menu and gameplay can both accept confirm.',
       'Broadcasting is useful for independent observers. It can accidentally trigger two mutually exclusive actions.',
       'The lower row includes both a panel and layer zero.',
       'Trace input broadcasts and separate passive observers from action handlers. Preserve global logging and prevent duplicate commands.',
       'Press confirm with an overlay open. Count action starts separately from passive observations.'],
      ['consume-input','Consume handled input',
       'Passing a press down only until one layer accepts it lets transparent overlays coexist with exclusive actions.',
       'A handler that consumes a key it cannot use may hide a valid shortcut below it.',
       'The visited row ends at the capable layer. Gameplay never receives that press.',
       'Route input in priority order and stop after the first handler claims it. Preserve legitimate fallthrough from inactive layers.',
       'Check a transparent overlay, an active menu and gameplay alone. Require one action for each handled press.'],
      ['exclusive-focus','Exclusive input capture',
       'Restricting delivery to the top layer prevents even an unhandled press from reaching gameplay.',
       'If the top layer cannot act, the key does nothing. Essential escape and recovery paths must still work.',
       'Set the layers above the handler to zero, then try one.',
       'Give a blocking mode exclusive input ownership. Keep an accessible exit and restore the previous owner when the mode closes.',
       'Try a key the mode handles and one it ignores. Neither may leak to gameplay. Verify recovery after cancellation.']
    ]
  });

  function cycle(policy,n,external){
    // Explicit reference counts. A zero releases the next strong edge.
    const refs=Array(n).fill(1),freed=[],log=[];
    refs[0]=external+(policy===1?0:1);
    const note=label=>log.push([label,refs.slice(),freed.slice(),n-freed.length]);
    note('Create chain and root handles');
    if(policy===2){refs[0]--;note('Disconnect the strong back edge')}
    for(let i=1;i<=external;i++){
      refs[0]--;
      note('Release external handle '+i);
    }
    for(let i=0;i<n&&refs[i]===0;i++){
      freed.push(i);
      if(i+1<n)refs[i+1]--;
      note('Destroy '+i+' and release its child');
    }
    return log;
  }

  g.lab({
    group:'Reference cycles',question:'Why can objects stay alive after every external owner is gone?',
    model:cycle,axes:['Strong counts by ID','Released IDs','Objects alive'],art:'memory',
    selector:'Back edge',controls:['Objects/3 10//Each object strongly owns the following one.','External handles/1 5//All external owners hold object zero.'],
    defaults:[5,2],refs:'weak',start:'weak-link',
    heading:'A back edge can keep a whole chain alive',
    evidence:'Godot notes that RefCounted cycles need attention and can use weak references. This model explicitly simulates reference counting in JavaScript. It does not describe JavaScript garbage collection. A zero count schedules destruction, which then releases the next object. The release order is recorded one operation at a time.',
    experiment:'After the final external release compare the count on object zero. With a strong ring it remains one. In both corrected cases, follow the cascade as every object reaches zero.',
    rows:[
      ['strong-cycle','Strong reference cycle',
       'The tail holds the root alive and the root holds the rest of the chain. No count reaches zero after external owners leave.',
       'Tracing garbage collectors can reclaim unreachable cycles. This demonstration applies to plain reference counting.',
       'Look for all ones once the final external handle disappears.',
       'Reproduce a retained cycle in the project’s ownership model. Keep valid owners intact and trace the final incoming links.',
       'Release all external owners in a controlled fixture and inspect live objects. Distinguish an intentional root from an internal cycle.'],
      ['weak-link','Weak back reference',
       'A non-owning link lets the tail find the root without extending its lifetime. Releasing the last owner starts cleanup.',
       'The target may disappear before the next use. Resolve the weak link and handle an absent target.',
       'The root starts with only external claims and can reach zero.',
       'Make the parent lookup non-owning where ownership flows only to children. Preserve navigation while both objects are live.',
       'Release the root first, resolve the weak link afterward and confirm graceful absence and complete cleanup.'],
      ['disconnect-cycle','Explicit cycle teardown',
       'Breaking the strong return link before external release restores a one-way ownership chain.',
       'A forgotten exit path recreates the leak. Cleanup can also be requested more than once.',
       'Inspect object zero at the disconnect step, before any external owner leaves.',
       'Add a single idempotent teardown path for the strong cycle. Preserve normal live ownership until shutdown begins.',
       'Test normal exit, canceled startup and repeated disposal. Verify no reference count goes negative and all objects release.']
    ]
  });

  function tree(policy,count,at){
    let inTree=true,exists=true,queued=false;
    const ids=Array.from({length:count},(_,i)=>i+1),log=[];
    function record(label){
      const listed=ids.map(id=>queued&&id===1?'1*':id);
      log.push([label,inTree?listed:[],exists?ids.slice():[],exists?count:0]);
    }
    for(let i=1;i<=5;i++){
      if(i===at){
        if(policy===0)exists=inTree=false;
        if(policy===1)queued=true;
        if(policy===2)inTree=false;
      }
      record('Phase '+i+(i===at?' · removal requested':''));
    }
    if(queued)exists=inTree=false;
    record('End of frame');
    return log;
  }

  g.lab({
    group:'Removing a scene branch',question:'Why is a removed node still reachable later in the frame?',
    model:tree,axes:['In the tree','Still allocated','Live nodes'],
    selector:'Removal',controls:['Branch size/2 10//The first ID owns every other node in the branch.','Request phase/1 5//The frame has five phases before cleanup.'],
    defaults:[5,2],refs:'queuefree children',start:'queued-destruction',
    heading:'Detachment, requested deletion and destruction are separate',
    evidence:'Godot distinguishes removal from the tree, direct freeing and queued freeing. A node freed at the end of the frame can still be accessed before then. The fixture retains a separate handle to a detached branch. An asterisk marks a queued root. The model uses five illustrative phases.',
    experiment:'Request removal in phase two and examine phase three, then the end of the frame. Check membership and lifetime separately. A detached branch still has an owner here.',
    rows:[
      ['immediate-destruction','Immediate destruction',
       'Destroying the root immediately removes its owned branch. Later phases cannot safely use any node in it.',
       'Existing callbacks may still hold references or be iterating the branch.',
       'Both rows empty at the request phase itself.',
       'Release the branch immediately only at a safe ownership boundary. Preserve unaffected branches and invalidate all dependent handles.',
       'Inspect same-frame callbacks that might still run. Check the entire child set is gone and invalid handles are rejected.'],
      ['queued-destruction','Queued destruction',
       'Marking a node for deletion postpones actual destruction until a cleanup boundary. Other code may still see it in the meantime.',
       'A queued object may be physically live but already unsuitable for gameplay. Guard later work explicitly.',
       'The branch remains present after the request and vanishes at frame end.',
       'Queue destruction at the frame boundary and stop accepting new gameplay work for marked actors. Preserve traversal safety.',
       'Check existence immediately after the request and after cleanup. Issue the request twice and ensure effects do not repeat.'],
      ['detach-node','Detach without destruction',
       'Removing the branch from its parent stops tree membership while a separate owner keeps the objects alive.',
       'An unowned detached branch can remain allocated. Exit callbacks may already have changed its state.',
       'The top row empties. The bottom row is still full after cleanup.',
       'Detach the reusable subtree and explicitly retain one owner. Preserve needed state and define its final disposal path.',
       'Check membership and allocation before detachment, after reattachment and after final release.']
    ]
  });
})();
