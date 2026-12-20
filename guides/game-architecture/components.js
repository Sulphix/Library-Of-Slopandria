(() => {
  'use strict';
  const g=window.guide;

  function layout(form,count,width){
    // Offsets are indices into a flat array of equally sized words.
    function at(row,column){
      if(form===0)return row*width+column;
      if(form===1)return column*count+row;
      const block=Math.floor(row/2);
      return block*2*width+column*2+row%2;
    }
    const a=[],b=[],trace=[];
    for(let i=0;i<count;i++){
      a.push(at(i,0));
      b.push(at(i,width-1));
      trace.push(['Record '+i+' · '+width+' words each',a.slice(),b.slice(),a[i]-a[0]+1]);
    }
    return trace;
  }

  g.lab({
    group:'Data layout',question:'Why does reading one property jump past so much unrelated data?',
    model:layout,axes:['First field offsets','Last field offsets','First-field span'],art:'memory',
    selector:'Storage',controls:['Records/4 10 2//Each record represents one robot.','Words per record/2 6//Each field occupies one word with no padding.'],
    defaults:[8,4],refs:'intel cabana local',start:'soa',
    heading:'The same values can have a different stride',
    evidence:'Intel and Kokkos describe record, column and blocked layouts. This example computes word offsets in one packed allocation. Span counts every address from the first to the latest first-field read, including skipped words. A short span does not measure cache misses or prove a speedup.',
    experiment:'Set eight records with four words each. Compare first-field offsets 0, 4, 8 with 0, 1, 2 and 0, 1, 8. Then check the distance from a record’s first field to its last.',
    rows:[
      ['aos','Array of structures',
       'Each robot’s fields sit together. Reading the same property of the next robot skips the remaining fields of this one.',
       'A wide record spreads a single-field pass over many addresses. A pass needing whole records may suit it well.',
       'Compare the first and last offset at the same index, then look one robot ahead.',
       'Store whole records together where a pass consumes most fields. Preserve IDs and compare offsets for the real access pattern.',
       'Trace addresses for one full record and one field across records. Benchmark equivalent work on target hardware.'],
      ['soa','Structure of arrays',
       'Keeping one column per field puts consecutive robots’ values side by side for a pass over that property.',
       'Creating, reordering or deleting a robot must update every column consistently.',
       'The top row advances by one even as the record grows wider.',
       'Split the hot component fields into aligned columns. Keep ownership and entity order. Compare the same pass before and after.',
       'Test inserts, removals and reorders against the original records. Measure the actual pass and the update cost.'],
      ['aosoa','Array of structures of arrays',
       'Grouping records in small blocks keeps a short run of each field together. A gap appears at every block boundary.',
       'Block size and padding depend on the target workload. Here every block contains exactly two records.',
       'Read the top row in pairs and compare adjacent pairs.',
       'Prototype a blocked column layout for a repeated entity pass. Preserve results and make the partial last block explicit.',
       'Check all offsets for overlap and handle a count that is not a multiple of the block width. Compare several widths.']
    ]
  });

  function select(kind,count,pair){
    const labels=['DF','DR','FR'][pair],[first,second]=labels;
    const rows=['D','F','DF','R','DR','FR','DFR','–','F','D','R','DFR'];
    const found=[],trace=[];
    for(let i=0;i<count;i++){
      const a=rows[i].includes(first),b=rows[i].includes(second);
      const accepted=[a&&b,a||b,!a&&!b,a][kind];
      if(accepted)found.push(String(i+1)+(kind===3&&b?'+':''));
      trace.push(['Test robot '+(i+1)+' · '+first+' and '+second,
        rows.slice(0,i+1),found.slice(),found.length]);
    }
    return trace;
  }

  g.lab({
    group:'Finding matching entities',question:'How do I update only robots with a particular set of components?',
    model:select,axes:['Seen component sets','Selected robot IDs','Matches so far'],art:'packets',
    selector:'Query',controls:['Robot count/6 12//Robots have drive D, fuel F and radio R in varying combinations.','Component pair/Drive and fuel,Drive and radio,Fuel and radio//For optional access the first component is required.'],
    defaults:[8,0],refs:'querydocs bevy component',
    heading:'A filter decides membership before a system does work',
    evidence:'Unity documents WithAll, WithAny and WithNone. Optional access in Bevy changes what is returned without requiring that optional component. In the example a plus sign means optional data was available. A dash is an empty component set. IDs start at one.',
    experiment:'For drive and fuel, check robots one, two, three and four. They have D, F, DF and R respectively. Which ones remain in each query? Contrast accepting either with requiring drive and optionally reading fuel.',
    rows:[
      ['ecs-all','Required components',
       'An all-of query selects only entities that own every required component. The system can use both fields on each result.',
       'One extra requirement can quietly exclude actors that still need the update.',
       'Look for the first robot with both requested letters.',
       'Require the full component set for the system. Keep unrelated components optional and preserve the update order.',
       'Test every presence combination, including unrelated components. Assert that only the full required set matches.'],
      ['ecs-any','Any-of query',
       'At least one matching component gets an entity into the result. Owning both still gives it one place.',
       'The system cannot assume either specific field exists. Branch or split the query before reading it.',
       'Find the two one-letter robots admitted before the first two-letter robot.',
       'Select entities carrying either capability. Preserve one visit per entity and check each optional field before use.',
       'Include entities with neither, one and both capabilities. Verify no duplicate visit when both are present.'],
      ['ecs-none','Excluded components',
       'A none-of filter removes anyone carrying even one forbidden component. Unrelated or empty sets still pass.',
       'Exclusion alone imposes no positive requirement. It can select objects the system cannot process.',
       'Find a robot with neither letter and compare it to an empty set.',
       'Exclude the unwanted component set and name any required base fields separately. Preserve otherwise eligible entities.',
       'Test an entity carrying only an excluded tag, another with a forbidden and a required tag, and an unrelated entity.'],
      ['ecs-optional','Optional component access',
       'Requiring the first component selects the robots. The second adds information when present without narrowing membership.',
       'A missing value needs an explicit fallback. Optional access everywhere can turn one system into many scattered branches.',
       'A plus sign identifies matches that can also use the second field.',
       'Require the primary component and read the extra one optionally. Keep membership fixed when the extra component is removed.',
       'Toggle optional data alone. Check that the selected IDs stay fixed and the field-dependent result changes.']
    ]
  });

  function toggling(policy,count,rounds){
    // All robots begin active. One robot switches per step.
    const active=Array(count).fill(true),log=[];
    let moved=0;
    for(let t=0;t<rounds;t++){
      const i=t%count;
      active[i]=!active[i];
      if(policy===0)moved++;
      const layout=active.map(on=>on?'On':['–','Off','0'][policy]);
      const query=active.flatMap((on,j)=>on||policy===2?[j+1]:[]);
      log.push(['Robot '+(i+1)+(active[i]?' resumes':' stops'),layout,query,moved]);
    }
    return log;
  }

  g.lab({
    group:'Changing a capability',question:'Should a stunned actor lose a component or just stop using it?',
    model:toggling,axes:['Component state','IDs in the query','Archetype moves'],
    selector:'Inactive state',controls:['Robot count/3 9//All start with a drive component.','Switches/3 13//Toggle one robot at a time in a loop.'],
    defaults:[5,8],refs:'structural archetypes toggle',start:'enableable',
    heading:'Physical presence and query visibility can differ',
    evidence:'In Unity Entities, adding or removing a component changes the entity’s archetype, the set of its component types. Disabling an enableable component can hide it from a normal matching query without moving storage. A zero value in an ordinary component still matches. This trace counts the toggled entity’s moves only.',
    experiment:'Stop the first drive. A dash means absent, Off means disabled and zero means present with an inactive value. Compare robot one in the query and the move count.',
    rows:[
      ['archetype-change','Archetype migration',
       'Removing the component changes the entity’s set of types. An archetype store moves it to storage for that new set.',
       'Frequent changes can interrupt work and invalidate direct references. Restoring a removed value also needs a source.',
       'Every switch advances the move counter and a removed drive becomes a dash.',
       'Add or remove the component at a defined structural boundary. Preserve entity identity and migrate surviving data.',
       'Check query membership, retained values and any cached references after adding and removing the type.'],
      ['enableable','Enableable component',
       'Disabling the drive keeps its data resident while a normal drive query skips that robot.',
       'Queries can be configured to ignore enabled state. Data still occupies space while disabled.',
       'Off removes an ID from the lower row without increasing moves.',
       'Toggle enablement for a frequently suspended capability. Preserve component data and use a query that respects the flag.',
       'Disable and re-enable a nondefault value. Verify membership changes and the value survives without an archetype move.'],
      ['value-flag','Component value flag',
       'Writing zero to a field leaves the component present. The query still finds the robot, so the system must check the field.',
       'A consumer that checks presence alone can continue updating an inactive actor.',
       'A zero leaves the same robot in the lower list.',
       'Represent the temporary state in a component field and guard all consumers. Preserve the structural query.',
       'Toggle the field and verify unchanged query membership but no active work for disabled records.']
    ]
  });

  function writes(mode,count,start){
    // Each second write assigns the same value again.
    const touched=[],changed=new Set(),log=[];
    for(let i=0;i<count;i++){
      const id=(start+3*i)%12;
      const delta=i%2===0?1:0;
      touched.push(id);
      if(mode===0){
        const base=4*Math.floor(id/4);
        for(let j=base;j<base+4;j++)changed.add(j);
      }else if(mode===1||delta)changed.add(id);
      const ids=[...changed].sort((a,b)=>a-b);
      log.push([(delta?'Change ':'Reassign the same value to ')+id,touched.slice(),ids,ids.length]);
    }
    return log;
  }

  g.lab({
    group:'Tracking changed data',question:'Why did one write make a whole group of objects refresh?',
    model:writes,axes:['Attempted writes','Candidates to revisit','Unique candidates'],
    selector:'Invalidation',controls:['Writes/2 8//Every second write repeats the current value.','Starting ID/0 11//The next write skips ahead by three, wrapping at twelve.'],
    defaults:[5,1],refs:'filter bevyChange change',
    heading:'Changed can mean access, a write or an unequal value',
    evidence:'Unity change filters can return a whole chunk that might have been written. Bevy can flag a mutable dereference even if the value stays the same and offers value-aware operations. This model isolates those semantics using three blocks of four existing entities. It tracks writes within one observation window and excludes initial insertion.',
    experiment:'Start at ID one and make two writes. The second assigns the same value to ID four. Compare eight chunk candidates, two touched IDs and one unequal value.',
    rows:[
      ['chunk-change','Chunk change filter',
       'Tracking a block at a time lets the system skip whole untouched blocks. One touched field also brings its neighbors back.',
       'A returned entity may have the same value as before. Do not equate this candidate list with actual edits.',
       'IDs arrive in groups of four even after a single change.',
       'Use a block-level change filter before recalculating derived visuals. Keep a finer check where actual edits matter.',
       'Write one field in one block. Confirm the whole block is eligible and other blocks remain skipped.'],
      ['mutation-mark','Per-entity mutation mark',
       'An attempted write marks just its target. Reassigning the same value can still trigger downstream work.',
       'A broad mutable access can create false changes even when storage is unchanged.',
       'The second write adds a candidate even though its value did not change.',
       'Use per-entity change notification and keep read-only access read-only. Distinguish writes from value differences.',
       'Compare a read, a same-value write and a changed write. Document which operations flag the component.'],
      ['value-change','Set only if different',
       'Comparing before assigning avoids marking fields that already have the requested value.',
       'Equality can be expensive. Some repeated commands have a meaning beyond their final value.',
       'Look for unchanged counts on even-numbered writes.',
       'Skip equal assignments for idempotent data while preserving deliberate repeat events separately.',
       'Replay equal and unequal writes. Verify observers receive each real change exactly once per intended observation window.']
    ]
  });

  function waypoints(style,reserved,high){
    // Slots represent logical element capacity, never byte counts.
    const log=[],data=[];
    let inside=reserved,outside=0;
    const layout=(event)=>{
      const local=Array.from({length:inside},(_,i)=>outside?null:data[i]??null);
      const external=Array.from({length:outside},(_,i)=>data[i]??null);
      log.push([event,local,external,inside+outside]);
    };
    for(let id=1;id<=high;id++){
      if(data.length===reserved&&style===0){
        layout('Reject point '+id);
        continue;
      }
      if(data.length===reserved&&style!==0){
        if(style===2)inside=0;
        outside=high;
      }
      data.push(id);
      layout('Append point '+id);
    }
    while(data.length>1){
      data.pop();
      layout('Shrink to '+data.length+' point'+(data.length===1?'':'s'));
    }
    return log;
  }

  g.lab({
    group:'Variable-length components',question:'Why does shrinking a route leave its large allocation behind?',
    model:waypoints,axes:['Original slots','Overflow allocation','Slots reserved'],art:'memory',
    selector:'Storage policy',controls:['Initial capacity/2 6/ slots/The first allocation holds short routes.','Peak route/7 12/ points/The route grows and then shrinks to one point.'],
    defaults:[4,9],refs:'buffer vec',start:'dynamic-buffer',
    heading:'Length counts elements, capacity counts places for them',
    evidence:'Unity dynamic buffers can start inside a chunk, then move outside it and leave their original reserved portion unused. A separate growable array can replace its allocation instead. This fixture reserves exactly the known peak on its first overflow for comparison. No mode shrinks capacity when removing points.',
    experiment:'Start with four slots and append nine points. Compare the fifth append and the final one-point route. Count original slots as well as external ones.',
    rows:[
      ['fixed-array','Fixed-capacity array',
       'A hard limit bounds storage at the cost of refusing part of a long route.',
       'Truncating a route silently can strand an actor. A full result needs a fallback.',
       'At the first overflow, the original row stays full and no new row appears.',
       'Use a fixed path buffer with explicit overflow handling. Preserve valid waypoints and return a clear completion status.',
       'Test one below, exactly at and one above capacity. Check the caller distinguishes a complete path from a partial one.'],
      ['dynamic-buffer','Inline dynamic buffer',
       'Short paths fit beside the entity. Crossing capacity moves the data out but keeps the original inline space reserved.',
       'Sizing for rare long routes can waste chunk space. Shrinking the length does not necessarily restore inline storage.',
       'The original row empties when the overflow row fills. Both still count.',
       'Size the inline waypoint buffer from representative paths. Preserve long paths through spillover and account for unused inline space.',
       'Record both allocations before, at and after overflow. Shrink the path and check actual residency on the target engine.'],
      ['replacement-array','Growable external array',
       'A larger allocation can replace a smaller one. After the move the holder keeps only the replacement capacity.',
       'Resizing can move the data and invalidate references. Peak memory during the copy may exceed the final capacity.',
       'At the first spill, the original slots disappear and the new allocation keeps all points.',
       'Use replaceable contiguous storage for growing routes. Keep elements in order and invalidate stale views on resize.',
       'Check data and capacity before and after reallocation. Clear elements and measure whether storage remains reserved.']
    ]
  });
})();
