(() => {
  'use strict';
  const g=window.guide;

  function acquire(method,capacity,rounds){
    // Head scan, rotating scan or stack of free indices.
    const slots=Array(capacity).fill(null),free=[],log=[];
    let tests=0,next=0;
    for(let i=capacity-1;i>=0;i--)free.push(i);
    function record(event){
      const available=method===2?free.slice():slots.flatMap((id,i)=>id===null?[i]:[]);
      log.push([event,slots.slice(),available,tests]);
    }
    function rent(id){
      let slot;
      if(method===2){slot=free.pop();tests++}
      else{
        slot=method===0?0:next;
        while(slots[slot]!==null){slot=(slot+1)%capacity;tests++}
        tests++;
        next=(slot+1)%capacity;
      }
      slots[slot]=id;
      record('Rent '+id+' in slot '+slot);
    }
    // Leave one spare throughout. No request waits for the pool to grow.
    for(let i=1;i<capacity;i++)rent(i);
    for(let i=0;i<rounds;i++){
      const index=slots.findIndex(id=>id!==null);
      slots[index]=null;
      if(method===2)free.push(index);
      record('Return slot '+index);
      rent(capacity+i);
    }
    return log;
  }

  g.lab({
    group:'Finding a free slot',question:'How do I reuse an effect without scanning every active object?',
    model:acquire,axes:['Pool · effect IDs','Free indices','Rent probes'],art:'memory',
    selector:'Slot lookup',controls:['Pool size/4 9/ slots/Fill all but one slot.','Reuse rounds/1 6//Each round returns the leftmost occupied slot.'],
    defaults:[6,4],refs:'pool',start:'free-list',
    heading:'A free list moves work to the return path',
    evidence:'Nystrom describes a pool with a linked free list. Dockside uses a stack of available indices for the same purpose. The counter measures inspected entries during acquisition, including the successful read. It excludes release work, the choice of a victim and display bookkeeping. The fixture always has space.',
    experiment:'At six slots, step through five rents. Count fifteen probes from the head and five from the rotating cursor or free stack. Then compare which slot is chosen on the next rent.',
    rows:[
      ['pool-scan','First free slot',
       'A search from the front reuses the lowest available slot. A long occupied prefix must be inspected on every rent.',
       'Most slots may be occupied during a burst. Production code must also handle a completely full pool.',
       'Watch the count grow faster while the first row fills.',
       'Start with a fixed pool and first-fit acquisition. Preserve object setup. Count occupied entries inspected during a burst.',
       'Compare an empty, nearly full and full pool. Require a defined full response and a finite search.'],
      ['rotating-pool','Rotating allocation cursor',
       'Continuing just past the last rent skips the same busy prefix during an initial fill.',
       'The cursor may pass an earlier hole and wrap around. Fragmentation can still force a long scan.',
       'After returning slot zero, see whether the next rent goes to the still-empty tail.',
       'Keep a rotating free-slot cursor in the effect pool. Preserve the capacity limit and constrain each search to one lap.',
       'Return a slot behind the cursor. Verify it becomes reachable after wrap and a full pool terminates.'],
      ['free-list','Free list',
       'Returning a slot puts its index on a stack. The next rent pops that index directly, independent of the occupied prefix.',
       'A duplicate return can hand the same slot to two owners. The free list and live set must stay disjoint.',
       'The last index in the free row disappears on the next rent.',
       'Track unused slot IDs in a free stack. Preserve the live object array. Protect against duplicate returns and exhaustion.',
       'After each operation verify that every slot appears exactly once in the union of live and free IDs.']
    ]
  });

  function burst(policy,limit,count){
    const slots=Array(limit).fill(null),lost=[],trace=[];
    for(let id=1;id<=count;id++){
      let i=slots.indexOf(null),event='Start effect '+id;
      if(i<0){
        if(policy===0){lost.push(id);event='Skip '+id}
        if(policy===1){
          i=slots.indexOf(Math.min(...slots));
          lost.push(slots[i]);
          event='Stop '+slots[i]+' to play '+id;
        }
        if(policy===2){i=slots.length;event='Grow for '+id}
      }
      if(i>=0)slots[i]=id;
      trace.push([event,slots.slice(),lost.slice(),slots.length]);
    }
    return trace;
  }

  g.lab({
    group:'Effect budget',question:'When every effect is busy, which sound or particle should give way?',
    model:burst,axes:['Live effects','Skipped or stopped','Pool capacity'],art:'memory',
    selector:'Full pool',controls:['Starting slots/2 5//No effect expires during this burst.','Requests/6 12//Each request has a later start than its predecessor.'],
    defaults:[4,8],refs:'pool',
    heading:'A full pool is a game design decision',
    evidence:'A queue holds pending work. A pool here holds already-playing effects. An overflow can decline an effect, interrupt one that is live, or reserve more slots. The example uses request order as age. Real mixers often account for priority, audibility and fades as well.',
    experiment:'Allow four voices and request eight. Compare the first four, last four and all eight still playing. Check the allocation bound separately from which effects the player would hear.',
    rows:[
      ['pool-suppress','Suppress an optional effect',
       'Ignoring a request when full lets the existing effects play uninterrupted and fixes the maximum slot count.',
       'A vital cue can be lost behind decorative sounds. Reserve capacity or give critical cues their own path.',
       'The second row fills with late requests and the first stays fixed.',
       'Decline nonessential effects at the active cap. Preserve live effects and always provide feedback for essential actions.',
       'Saturate the pool and request an essential cue. Check peak active count and whether the cue is still communicated.'],
      ['voice-stealing','Oldest voice stealing',
       'Stopping the oldest active effect makes room for a new one immediately while keeping the same slot bound.',
       'Age alone ignores importance and loudness. Abrupt replacement can click or visibly pop.',
       'The smallest live ID is replaced each time a request arrives at capacity.',
       'Steal an eligible old voice when the pool is full. Preserve high-priority feedback and give audible transitions a short fade.',
       'Compare victim IDs during a burst. Confirm the cap, priority exceptions and absence of audible clicks.'],
      ['pool-elastic','Elastic object pool',
       'Adding slots admits every request in the burst. The high-water mark shows how large the pool has grown.',
       'A sudden allocation wave can occur exactly when the scene is busiest. Without a limit, memory use can keep growing.',
       'Every late request now adds a new slot instead of removing an effect.',
       'Allow controlled pool growth up to a documented ceiling. Keep active objects stable and track peak capacity.',
       'Drive a burst above the prewarmed size. Record peak slots, policy at the hard limit and retention after the scene ends.']
    ]
  });

  function reuse(policy,visits,charge){
    const log=[],seen=[];
    const bot={owner:0,boost:0};
    function note(when){
      log.push([when,[bot.owner,bot.boost],seen.slice(),bot.boost]);
    }
    for(let id=1;id<=visits;id++){
      if(policy===1)bot.boost=0;
      bot.owner=id;
      seen.push(bot.boost);
      note('Rent to robot '+id);
      bot.boost+=charge;
      note('Charge robot '+id);
      bot.owner=0;
      if(policy===2)bot.boost=0;
      note('Return to pool');
    }
    return log;
  }

  g.lab({
    group:'Cleaning a pooled object',question:'Why does a new robot inherit the last one’s power-up?',
    model:reuse,axes:['Owner · boost','Boost at each rent','Stored boost'],art:'memory',
    selector:'Reset policy',controls:['Owners/2 7//One slot passes from owner to owner.','Boost received/1 8//Each owner adds the same charge.'],
    defaults:[4,3],refs:'pool',start:'reset-on-rent',
    heading:'A recycled object can contain plausible old values',
    evidence:'Nystrom explains why a reused object needs explicit initialization. Here owner zero means idle. Resetting when rented protects the next owner, while cleaning up on return also shortens the lifetime of references left in an idle slot.',
    experiment:'Check the stored boost both on return and on the next rent. The two reset strategies agree at rent time but differ while idle.',
    rows:[
      ['pool-state-leak','Stale pooled state',
       'Reassigning the owner alone leaves its old boost behind. Every new user starts stronger than the last.',
       'Values that happen to match defaults can hide the bug in a fresh session.',
       'The first row resets the owner to zero but retains its boost.',
       'Reproduce recycled actor state leaking across spawns. Keep the reuse policy fixed and inspect all transient fields.',
       'Set nondefault state, return the object and rent it again. Compare to a newly constructed instance.'],
      ['reset-on-rent','Initialize on rent',
       'Resetting just before assignment gives each owner a clean starting state regardless of what the previous owner did.',
       'Idle objects can still retain references, subscriptions or timers. Those often require release-time cleanup.',
       'Stored boost survives a return. Every entry in the rent row is still zero.',
       'Initialize transient gameplay fields before making each rented actor visible. Keep immutable asset references shared.',
       'Compare a fresh actor with a recycled one before any first-frame callbacks. Force a canceled previous lifetime too.'],
      ['reset-on-return','Clean on return',
       'Clearing transient state before the object becomes available keeps idle slots clean as well as future rentals.',
       'A bypassed return or a late callback can dirty the slot again. The initial construction path still needs defaults.',
       'The last step for each owner leaves both top values at zero.',
       'Release per-use state and listeners on return before advertising the slot as free. Preserve reusable resources.',
       'Check idle slots immediately after release and after a delayed callback. Then rent again and compare defaults.']
    ]
  });

  function delayedTarget(policy,slots,returns){
    const active=Array.from({length:slots},(_,i)=>({id:i+1,version:1}));
    const target={i:0,...active[0]},log=[];
    for(let i=0;i<=returns;i++){
      if(i)active[0]={id:slots+i,version:active[0].version+1};
      const found=policy===0?active[target.i]:
        policy===1?active[target.i].version===target.version&&active[target.i]:
        active.find(bot=>bot.id===target.id);
      const keys=active.map((a,i)=>[i,i+'.'+a.version,a.id][policy]);
      const event=found?'Old handle resolves to '+found.id:'Old handle rejected';
      log.push([event,active.map(a=>a.id),keys,found?.id||0]);
    }
    return log;
  }

  g.lab({
    group:'Identity after reuse',question:'Why did a delayed effect hit a newly spawned actor?',
    model:delayedTarget,axes:['Live actor IDs','Lookup keys','Resolved ID'],art:'memory',
    selector:'Target reference',controls:['Live slots/2 7//IDs start at one, slots at zero.','Replacements/1 8//Replace only the occupant of slot zero.'],
    defaults:[4,5],refs:'gen stable entt',start:'generational-handle',
    heading:'Same address, different lifetime',
    evidence:'Generational arenas and versioned slot maps combine a position with identity information. Reusing the position changes the generation. The alternative ID lookup here scans a short list with never-repeated IDs. The last metric is zero when an old reference cannot resolve. A dot separates slot and generation in the display.',
    experiment:'Capture actor one, reuse its slot and resolve the original handle again. Compare the effect of replacing the slot repeatedly. Only a bare index should resolve to a different actor.',
    rows:[
      ['slot-alias','Stale slot index',
       'A saved index points to a storage location. After recycling, the same index can resolve to a different actor.',
       'Bounds checks alone cannot detect this. The new occupant still lives inside the array.',
       'Slot zero stays zero while the resolved actor changes.',
       'Reproduce an old target index resolving after slot reuse. Preserve the allocation order and log the requested and actual IDs.',
       'Despawn a target before a delayed event and reuse its slot immediately. Verify no replacement receives the old effect.'],
      ['generational-handle','Generational handle',
       'Pairing a slot with its lifetime counter lets a lookup reject an old target even after the slot fills again.',
       'A finite counter can wrap. A handle also needs the correct world or arena and a live occupancy check.',
       'Watch key 0.1 become 0.2. The old handle now resolves to zero.',
       'Carry a slot and generation in delayed target references. Check both on use and keep storage reuse intact.',
       'Check a live handle, an empty slot and a recycled slot. Test the chosen counter width and cross-world policy.'],
      ['persistent-actor-id','Persistent actor ID',
       'Searching by an ID that each lifetime owns keeps an old reference from accidentally following a reused slot.',
       'IDs must remain unique across the relevant saves and worlds. This scan grows with the live list.',
       'The lookup keys change with the actors, independent of where they sit.',
       'Give persistent actors stable unique IDs. Rebuild the ID lookup on restore and leave missing references unresolved.',
       'Move actors to new slots and reload. Confirm references still find the same lifetime and missing IDs never select replacements.']
    ]
  });

  function assetUse(policy,rooms,rounds){
    let loaded=false,refs=0;
    const users=[],log=[];
    function state(event){
      log.push([event,users.slice(),[loaded?'ready':'gone',refs],loaded?1:0]);
    }
    for(let visit=0;visit<rounds;visit++){
      for(let i=1;i<=rooms;i++){
        users.push(i);
        refs++;
        loaded=true;
        state('Room '+i+' requests the atlas');
      }
      for(let i=1;i<=rooms;i++){
        users.shift();
        if(policy!==2)refs--;
        if(policy===0||refs===0)loaded=false;
        state('Room '+i+' closes'+(!loaded&&users.length?' · asset missing':''));
      }
    }
    return log;
  }

  g.lab({
    group:'Shared asset lifetime',question:'Why do sprites disappear when I unload a neighboring room?',
    model:assetUse,axes:['Open rooms','Atlas · references','Resident flag'],
    selector:'Release policy',controls:['Rooms sharing the atlas/2 5//All rooms open before any close.','Visits/1 3//Each visit opens and closes the same rooms.'],
    defaults:[3,2],refs:'asset resource',start:'resource-counting',
    heading:'A user can leave before the asset is free',
    evidence:'Unity Addressables tracks loads and releases and discusses the extra lifetime of bundles. This example removes an atlas immediately when eligible. Resident means the sprite data is available in this model. It does not measure native memory or predict when an engine actually releases bytes.',
    experiment:'Open three rooms. Close the first two in turn and check whether anyone still needs the atlas. Repeat the visit and compare the final count against the number of open rooms.',
    rows:[
      ['early-asset-unload','Premature asset unload',
       'The first room to close unloads the atlas for everyone. Other rooms keep references to data that is already gone.',
       'With only one room at a time this policy can appear correct.',
       'Find a zero in the chart while open rooms remain in the top row.',
       'Reproduce a shared asset disappearing after partial unload. Keep the scene transition and track every active consumer.',
       'Load two users and close them in both orders. Verify the survivor retains a working asset.'],
      ['resource-counting','Reference-counted asset',
       'Each room releases its own claim. Only the last release makes the shared atlas eligible for unloading.',
       'A missed release keeps resources alive. A bundle can also remain resident for other assets.',
       'The count follows the open rooms and reaches zero at the last close.',
       'Pair asset acquisition and release per successful owner. Keep dependent users valid through a scene transition.',
       'Record counts for overlapping and canceled loads. Verify every successful acquisition has exactly one release.'],
      ['unbalanced-release','Leaked asset reference',
       'A load with no matching release leaves a claim after its room closes. Repeating the visit accumulates more claims.',
       'A high resident count alone cannot separate an intentional cache from a leak. Inspect ownership.',
       'No rooms remain at the end but the second row has a positive count.',
       'Track unreleased asset handles across a repeated level transition. Preserve deliberate preloads while fixing leaked claims.',
       'Measure successful loads and releases by owner before and after each visit. The difference must return to the intended baseline.']
    ]
  });
})();
