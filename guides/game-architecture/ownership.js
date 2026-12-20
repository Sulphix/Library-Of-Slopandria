(() => {
  'use strict';
  const g=window.guide;

  function copy(policy,count,edits){
    const original={tank:{fuel:8},skin:{paint:'blue'}};
    const bots=Array.from({length:count},()=>policy===1?
      {tank:{...original.tank},skin:{...original.skin}}:{...original});
    const trace=[];
    function record(label){
      const tanks=bots.map(bot=>bot.tank);
      const identities=[...new Set(tanks)];
      trace.push([label,tanks.map(t=>t.fuel),tanks.map(t=>identities.indexOf(t)+1),identities.length]);
    }
    record('Construct all robots');
    for(let i=0;i<edits;i++){
      const n=i%count;
      if(policy===2)bots[n]={...bots[n],tank:{...bots[n].tank}};
      bots[n].tank.fuel--;
      record('Spend one fuel on robot '+(n+1));
    }
    return trace;
  }

  g.lab({
    group:'Mutable copies',question:'Why does editing one cloned robot change every other robot?',
    model:copy,axes:['Fuel in each tank','Shared tank groups','Distinct tanks'],
    selector:'Copy depth',controls:['Robots/3 8//All use the same starting template.','Fuel edits/1 8//Spend one unit per step, cycling through robots.'],
    defaults:[5,3],refs:'shallow structured immutable mutable',
    heading:'Copying a container may leave its contents shared',
    evidence:'MDN explains why shallow copies share nested identities. Deep copying this fixture means copying both of its plain nested records. In the path-copy case, only the branch about to change is replaced. Group numbers are reassigned for each row and indicate which robots share the very same tank at that step.',
    experiment:'Spend fuel on robot one. Compare how many tanks change and how many distinct tanks existed before the first edit. Two policies isolate the edit but start with different ownership.',
    rows:[
      ['shallow-clone','Shallow copy',
       'Each clone gets its own outer record, but its tank still refers to the same nested object. One spend reaches the whole fleet.',
       'Sharing immutable art can be useful. Mutable runtime state needs an ownership rule.',
       'All tank group numbers match, even though each robot is a different object.',
       'Trace nested reference sharing in cloned actors. Keep immutable assets shared while isolating mutable gameplay fields.',
       'Mutate a nested field on one instance. Compare its siblings and the source template before and after the edit.'],
      ['deep-clone','Deep copy',
       'Copying all nested records upfront gives every robot its own tank from the start.',
       'Blindly copying large immutable resources wastes space. Some engine handles cannot be copied as ordinary records.',
       'Count the distinct tank groups before any robot spends fuel.',
       'Clone the complete owned data graph at creation. Preserve intentional external asset references and validate isolation.',
       'Check nested edits, repeated references and cycles according to the chosen clone contract. Confirm the original remains intact.'],
      ['path-copy','Copy the changed path',
       'Replacing only the branch being written lets unedited robots share a tank until their first change.',
       'One in-place write to a still-shared branch can change an older version unexpectedly.',
       'Follow the growing count of distinct tanks as different robots spend.',
       'Copy each changed level from the state root to the edited field. Preserve unchanged branches by reference.',
       'Compare references along the edited and untouched paths. Verify previous snapshots retain their original values.']
    ]
  });

  function catalog(policy,robots,bonus){
    const type={capacity:5};
    const fleet=[],trace=[];
    const capacity=bot=>bot.own??bot.type.capacity;
    function record(message){
      const values=fleet.map(capacity);
      trace.push([message,[type.capacity],values,values.reduce((sum,n)=>sum+n,0)]);
    }
    for(let i=1;i<=robots;i++){
      if(i===robots){
        type.capacity+=bonus;
        record('Patch the shared type by +'+bonus);
      }
      const bot={type};
      if(policy===0||policy===2&&i===1)bot.own=type.capacity;
      fleet.push(bot);
      record('Spawn robot '+i);
    }
    return trace;
  }

  g.lab({
    group:'Configuring a robot type',question:'Should a balance patch affect robots already in the level?',
    model:catalog,axes:['Shared capacity','Capacity per robot','Fleet total'],art:'bars',
    selector:'Rule lookup',controls:['Spawn count/3 10//A patch lands just before the last robot.','Patch bonus/1 8//Add this amount to the type’s capacity.'],
    defaults:[5,3],refs:'type fly resource proxy',start:'type-object',
    heading:'Separate shared definitions from instance choices',
    evidence:'The Type Object pattern moves varying rules into shared definitions. Flyweight separates common data from per-instance data. The live patch here is an illustrative policy. It changes the capacity, while a game would still need to decide how to handle already stored cargo.',
    experiment:'Start at capacity five and add three before the fifth spawn. Compare the first four robots just after the patch and again once the last robot joins.',
    rows:[
      ['spawn-default','Defaults copied at spawn',
       'Writing the initial capacity into the robot preserves the conditions under which it was created.',
       'Patching a type leaves existing instances behind. Two visually identical robots can now follow different rules.',
       'Only the last robot receives the new capacity.',
       'Snapshot the type’s runtime defaults at spawn. Keep existing actors stable when their template changes.',
       'Spawn actors before and after editing the type. Verify only new actors receive the new defaults and saves preserve the choice.'],
      ['type-object','Live type object',
       'Reading capacity from a shared definition gives all existing robots the same updated rule immediately.',
       'Changing shared rules mid-action may invalidate an inventory or change a replay. Decide when patches can land.',
       'At the patch step, every lower value changes together.',
       'Move shared robot rules into a data-defined type. Keep per-instance cargo separate and publish validated edits at a safe boundary.',
       'Change one type while two types are present. Verify only its instances update and all per-instance data remains separate.'],
      ['instance-override','Per-instance override',
       'An explicit local value wins when present. Other robots fall back to the shared definition as it changes.',
       'An old override can mask a designer’s fix. Distinguish an intentional zero from a missing field.',
       'Robot one keeps its local value while the rest inherit the patch.',
       'Resolve a local override first and the shared value second. Preserve intentionally set zeroes and support removing the override.',
       'Test missing, zero, edited and cleared overrides. Confirm only inheriting instances follow subsequent type changes.']
    ]
  });

  function views(mode,panels,changes){
    // Each panel shows the same inventory item.
    let stock=4,writes=0;
    const copies=Array(panels).fill(stock),trace=[];
    for(let i=1;i<=changes;i++){
      stock++;
      writes++;
      if(mode!==2){
        const n=mode===0?panels-1:panels;
        for(let j=0;j<n;j++){copies[j]=stock;writes++}
      }
      const display=mode===2?copies.map(()=>stock):copies.slice();
      trace.push(['Receive parcel '+i,[stock],display,writes]);
    }
    return trace;
  }

  g.lab({
    group:'One authoritative value',question:'Why does my inventory disagree with its quickbar?',
    model:views,axes:['Owned total','Displayed counts','State writes'],
    selector:'View state',controls:['Panels/2 7//Inventory and shortcut panels refer to one item.','Deliveries/2 8//Each delivery adds one parcel.'],
    defaults:[4,5],refs:'identity selector side',
    heading:'Keep facts in state and compute what the interface needs',
    evidence:'Normalized state gives one record a stable identity. Selectors can derive the view from that record. This fixture has a single item, so every ID resolves to the same stock value. One deliberately stale implementation skips its last panel. Counts are writes to authoritative or copied state and exclude display work.',
    experiment:'After one delivery compare the final panel with the owned total. Now increase the panel count. Both corrected versions agree visually, but their numbers of stored updates differ.',
    rows:[
      ['split-authority','Divergent copies',
       'A stored count in each panel can drift. Forgetting one update leaves the last panel behind even though delivery succeeded.',
       'Temporary copies for editing are useful when they have an explicit commit or discard step.',
       'The last panel keeps the starting count of four.',
       'Trace a count discrepancy between panels. Preserve delivery rules and identify every independently writable copy.',
       'Change inventory while one panel is hidden and reopen it. Compare each value to authoritative stock.'],
      ['synchronized-views','Synchronized projections',
       'Updating every stored projection alongside the main value keeps reads simple and consistent in this example.',
       'Each new view adds a write path. Partial updates or a missed subscriber can leave a stale projection.',
       'Panel counts agree while the write total grows with the number of views.',
       'Maintain explicit inventory projections from a single update path. Preserve the canonical record and make projection repair possible.',
       'Compare projections after a normal action, an interrupted rebuild and a full refresh from the source.'],
      ['normalized-state','Normalized state and selectors',
       'Reading the same underlying record for each panel removes the need to keep separate counts in step.',
       'The reads still cost work. A computed view over many records may need indexing or caching.',
       'Add several panels and check that state writes stay at one per delivery.',
       'Normalize inventory by stable item ID and derive each panel from the same authoritative count. Preserve interaction behavior.',
       'Update, remove and restore an item. Verify all consuming views agree after each change and no duplicate count survives.']
    ]
  });

  function derive(policy,edits,reads){
    const log=[];
    let mass=2,dirty=false,work=0,version=0;
    const total=policy===3?[4,4]:[4],calculated=total.map(()=>0);
    function calc(i){
      work++;total[i]=mass*2;dirty=false;calculated[i]=version;
    }
    function note(what){log.push([what,[mass,...total],[version,...calculated],work])}
    for(let i=0;i<edits;i++){
      mass++;dirty=true;version++;
      if(policy===0)calc(0);
      note('Set mass to '+mass);
    }
    for(let j=1;j<=reads;j++){
      const i=policy===3?(j-1)%2:0;
      if(policy===1||policy===2&&dirty||policy===3&&calculated[i]!==version)calc(i);
      note('Read '+j+' · total '+total[i]);
    }
    return log;
  }

  g.lab({
    group:'Derived values',question:'Why recompute a whole score when nobody has read it yet?',
    model:derive,axes:['Mass · cached totals','Input · cached versions','Recalculations'],
    selector:'Refresh strategy',controls:['Edits/2 8//Increase the mass of two identical parcels together.','Reads/2 7//Query the combined mass repeatedly after the edit burst.'],
    defaults:[4,3],refs:'dirty selector',start:'dirty-flag',
    heading:'What triggers a recalculation?',
    evidence:'A dirty flag records that cached data may be out of date. A version comparison stores which revision produced a result. The first three strategies share a total across readers. Versioned mode shows two readers taking turns with independent caches. Total mass is deliberately cheap so call counts stay easy to verify. More elaborate bookkeeping only pays if the work avoided is worthwhile.',
    experiment:'Make four edits before three reads. Compare four eager recalculations, three direct calculations one shared repair and two separate repairs. Inspect the cache just before the first read.',
    rows:[
      ['eager-derive','Eager recalculation',
       'Refreshing the total on every edit makes it current for any later reader.',
       'Several edits before one read repeat work whose intermediate results may never be used.',
       'The cached version advances on every edit. Reads add no work.',
       'Update the derived value with its input mutation. Preserve immediate consistency and count repeated work during batch edits.',
       'Inspect the value after each edit, including between two writes. Compare recomputations with direct evaluation.'],
      ['derive-on-read','Compute on demand',
       'Calculating from source data for each request avoids tracking whether the last result is valid.',
       'Repeated reads can duplicate the same work in one frame.',
       'Each read increments the count even with an unchanged input version.',
       'Compute the value from authoritative inputs on request. Keep it free of side effects and measure repeated reads.',
       'Compare each read with a fresh calculation. Check that edits with no reads do no derivation work.'],
      ['dirty-flag','Dirty flag',
       'An edit marks the total stale. The first later read repairs it and later reads reuse the repair.',
       'A missing invalidation path silently returns old data. The first reader may also inherit a large update cost.',
       'The cached version trails through the edit burst and catches up on the first read.',
       'Mark the cached value dirty whenever an input changes. Repair it once on the next read while preserving the original calculation.',
       'Exercise every write path. Compare against direct evaluation and verify one calculation after a burst followed by multiple reads.'],
      ['revision-cache','Versioned cache',
       'Saving the input revision beside the result lets each reader tell whether its own cached answer is still current.',
       'A revision must cover every dependency and avoid ambiguous wraparound. Independent caches can duplicate repairs.',
       'Compare each cached version with the first number. Only the current reader repairs its result.',
       'Stamp each derived result with its input revision. Preserve independently refreshed readers without a shared clear operation.',
       'Interleave two readers with a batch of edits. Verify each detects stale data even after the other has refreshed.']
    ]
  });

  function parent(policy,offset,other){
    let local=offset,base=2;
    const trace=[];
    function record(event){
      trace.push([event,[base,local],[base+local],base+local]);
    }
    record('Start on platform A');
    base+=2;
    record('A moves right');
    const old=base+local;
    base=other;
    if(policy===1)local=old-base;
    if(policy===2)local=0;
    record('Attach to platform B');
    base+=3;
    record('B moves right');
    return trace;
  }

  g.lab({
    group:'Scene graph handoff',question:'Why does an item jump when I attach it to a moving platform?',
    model:parent,axes:['Parent X · local X','World X','World position'],
    selector:'Attachment',controls:['Local offset/1 6/ units/Starting distance right of the first parent.','Second platform X/6 13/ units/Position at the instant of reparenting.'],
    defaults:[3,10],refs:'unitytransform queuefree transforms',start:'keep-world',
    heading:'Choose the coordinate space that must stay fixed',
    evidence:'Unity and Godot let callers specify whether reparenting preserves the world transform. A snap instead authors a new local transform. This fixture uses translation on one axis. A general implementation also accounts for orientation, scale and whether the parent transform can be inverted.',
    experiment:'At handoff, platform A is at four and the item is three units to its right. Attach to B at ten. Compare world positions thirteen, seven and ten. Watch what happens when B then moves.',
    rows:[
      ['keep-local','Keep local transform',
       'Keeping the old offset applies it in the new parent’s space. An item can jump in world space even with no change to its local values.',
       'An offset suitable for one socket may not fit another with a different scale or orientation.',
       'At attachment, local X stays fixed while world X jumps.',
       'Retain the local transform when changing the parent. Preserve the relative placement and show the world-space change.',
       'Record local and global transforms before and after reparenting. Move the new parent and confirm the child follows.'],
      ['keep-world','Keep world transform',
       'Computing a new local offset from the old world position prevents a visible jump during the handoff.',
       'A singular parent transform has no inverse. Some engines also limit which transform components are preserved.',
       'The new offset can be negative while the world position stays the same.',
       'Reparent without a world-space jump. Recompute the local transform and keep subsequent parent motion active.',
       'Compare the child’s world transform immediately before and after transfer, then move and rotate the new parent.'],
      ['snap-socket','Snap to socket',
       'Setting the new local offset to zero places the item at the socket itself. Future parent movement carries the item along.',
       'An off-center mesh pivot can misalign a grip even when its transform is exactly at the socket.',
       'On attachment world X becomes the second parent’s X.',
       'Attach the item to a named socket with an explicit local pose. Preserve the parent’s animation and check the item pivot.',
       'Inspect the world pose against the socket during several animation frames. Confirm the authored local grip remains fixed.']
    ]
  });
})();
