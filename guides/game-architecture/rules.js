(() => {
  'use strict';
  const g=window.guide;

  function payload(policy,count,stride){
    const actor={x:0},sent=[],received=[],queue=[],log=[];
    const note=label=>log.push([label,sent.slice(),received.slice(),queue.length]);
    for(let i=0;i<count;i++){
      actor.x+=stride;
      sent.push(actor.x);
      if(policy===2)queue.length=0;
      queue.push(policy===0?actor:{x:actor.x});
      note('Emit position '+actor.x);
    }
    while(queue.length){
      received.push(queue.shift().x);
      note('Deliver position '+received.at(-1));
    }
    return log;
  }

  g.lab({
    group:'Queued payloads',question:'Why do all my footprint effects appear at the final position?',
    model:payload,axes:['Positions at emit','Positions received','Pending events'],art:'fork',
    selector:'Payload',controls:['Footsteps/3 9//All steps occur before the effect system drains the queue.','Stride/1 6/ units/Advance by the same amount at each emission.'],
    defaults:[6,3],refs:'event shallow',start:'event-snapshot',
    heading:'A past event needs enough past information',
    evidence:'Nystrom distinguishes notification time from later processing. Dockside moves one actor before each emission. Queuing a reference to that same actor differs from storing a position value. Coalescing deliberately keeps only the last position, suitable for a latest-value display but insufficient for a trail.',
    experiment:'At stride three, emit six steps before reading any. Compare six copies of eighteen, six distinct locations and just one final location. Look at peak queue depth as well.',
    rows:[
      ['live-payload','Live reference payload',
       'Every queue entry points to the same moving actor. When effects finally read it, all entries see its last position.',
       'A live reference can be correct for a current-state query. It loses the historical location of an event.',
       'Compare the different top positions with repeated copies below.',
       'Reproduce delayed effects reading a moving reference. Preserve actor motion and log positions at emission and delivery.',
       'Move between posting and handling. Determine which consumers need the old location and which require the current state.'],
      ['event-snapshot','Event value snapshot',
       'Copying the event position at emission preserves each footprint even when the actor moves before delivery.',
       'A snapshot may carry more data. Copying an outer object alone does not freeze its nested mutable fields.',
       'The lower row should reconstruct the top row one value at a time.',
       'Record the immutable event facts needed for deferred effects. Preserve movement and avoid retaining the whole source actor.',
       'Move or destroy the actor after posting. Check that events still reproduce their original positions in order.'],
      ['coalescing','Latest-value coalescing',
       'Replacing a pending position keeps the newest sample and bounds the queue at one entry for this actor.',
       'A trail, purchase or one-time transition needs history that coalescing would erase.',
       'Only the last position makes it to the lower row.',
       'Coalesce replaceable updates by actor and property. Keep irreversible gameplay events on an ordered path.',
       'Burst updates to two actors. Verify one latest value per key and no loss of required discrete events.']
    ]
  });

  function reward(policy,weight,fragile){
    const rules=[
      ['heavy',weight>=5,4],
      ['glass',!!fragile,3],
      ['small',weight<=3,2]
    ];
    const hits=[],log=[];
    for(const [name,match,reward] of rules){
      if(match)hits.push(reward);
      const invalid=policy===1&&hits.length>1;
      const sum=hits.reduce((s,n)=>s+n,0);
      const value=invalid?0:policy===2?sum:hits[0]??0;
      log.push([name+(match?' matches':' misses')+(invalid?' · overlap':''),
        hits.slice(),[invalid?'error':hits.length?value:'none'],value]);
    }
    return log;
  }

  g.lab({
    group:'Overlapping data rules',question:'What happens when two reward rules both match the same delivery?',
    model:reward,axes:['Matching bonuses','Result so far','Bonus points'],
    selector:'Hit policy',controls:['Parcel weight/1 8//Heavy starts at five. Small ends at three.','Fragile/No,Yes//The glass rule adds a separate match.'],
    defaults:[6,1],refs:'hits',
    heading:'Choose how multiple matches combine',
    evidence:'Camunda documents first, unique and collect policies for decision tables. Dockside checks heavy for four points, glass for three and small for two, in that order. The second row distinguishes error from no match, although the chart uses zero for both. Intermediate results aid inspection. Only the final result counts.',
    experiment:'Send a fragile parcel weighing six. Both heavy and glass match. Compare four points, an overlap error and seven points. Then try weight four without the fragile flag to see a genuine no-match result.',
    rows:[
      ['first-rule','First matching rule',
       'Taking the earliest satisfied row gives table order a gameplay meaning. A later match cannot replace the first bonus.',
       'A broad early rule can hide a more specific one. Reordering the sheet can change results.',
       'The glass bonus joins the matches but the chosen number remains four.',
       'Evaluate ordered rewards with a documented first-match policy. Preserve designer priority and keep fallback rules last.',
       'Test overlapping and unmatched inputs. Swap two matching rows and verify the resulting priority change.'],
      ['unique-rule','Unique hit policy',
       'Treating multiple matches as an error exposes overlapping rules that should have been mutually exclusive.',
       'At most one is not the same as exactly one. A no-match case still needs a game policy.',
       'Look for error on the second match and compare it with none.',
       'Validate exclusive decision rules before granting a reward. Preserve zero-match behavior and report overlapping rule IDs.',
       'Enumerate boundary values and categories. Assert no duplicate match and handle gaps separately.'],
      ['collect-rules','Collect and sum',
       'Summing all matching outputs lets separate properties contribute independent bonuses.',
       'Overlapping conditions can pay twice for the same underlying action. Some bonuses need caps or exclusion groups.',
       'The top row shows separate bonuses. The lower result is their sum.',
       'Collect intended additive bonuses before applying the total. Preserve each contribution in a diagnostic breakdown.',
       'Compare zero, single and multiple matches to the explicit sum. Check whether duplicate data rows must be rejected.']
    ]
  });

  function patch(policy,size,added){
    const base={stats:{size:4,cost:7},parts:['A','B']};
    const edit={stats:{size},parts:['C','D','E','F'].slice(0,added)};
    function row(label,x){
      return [label,[x.stats.size,x.stats.cost??null],x.parts.slice(),x.parts.length];
    }
    const result={...base,...edit};
    if(policy>0)result.stats={...base.stats,...edit.stats};
    if(policy===2)result.parts=base.parts.concat(edit.parts);
    return [row('Starting definition',base),row('Incoming change',edit),row('Resolved definition',result)];
  }

  g.lab({
    group:'Layering configuration',question:'Why did changing one robot stat erase the rest of the template?',
    model:patch,axes:['Size · cost','Part IDs','Parts present'],art:'fork',
    selector:'Merge policy',controls:['New size/1 9//The patch supplies size and leaves cost unspecified.','Incoming parts/1 4//The old list contains A and B.'],
    defaults:[6,2],refs:'dictionary merge prefab',start:'nested-merge',
    heading:'Define what an omitted nested field means',
    evidence:'Godot documents a nonrecursive dictionary merge. RFC 7396 defines recursive object merging and replacement of arrays. The middle example follows that behavior for this fixed record only. Appending arrays is a custom game rule. None of the examples implements a general patch format.',
    experiment:'Change size to six and send two new parts, C and D. Inspect whether cost seven survived and whether the final list contains two or four parts.',
    rows:[
      ['replace-branch','Top-level overwrite',
       'Replacing the entire stats field with a smaller object loses its omitted siblings, including the old cost.',
       'This is useful for complete replacements. Partial edits need either validation or a different merge rule.',
       'Compare the cost field before and after the patch. A dash means absent.',
       'Treat selected configuration branches as whole replacements. Preserve unrelated branches and reject incomplete required records.',
       'Replace a nested record with a missing field. Verify that validation reports the omission rather than silently using an unintended value.'],
      ['nested-merge','Nested object merge',
       'Merging individual stat keys keeps cost when only size changes. The incoming list still replaces the earlier list as a unit.',
       'Array identity, deletion and explicit nulls need their own documented semantics.',
       'Cost seven survives. Only the new part letters remain.',
       'Merge partial stat changes at the owned field level. Keep omitted siblings and define arrays as replacements.',
       'Test an omitted sibling, an explicit zero and an empty replacement list. Confirm the base definition stays unchanged.'],
      ['append-configuration','Append configuration lists',
       'Keeping the base parts and adding the new parts lets a variant extend its parent without listing everything again.',
       'Applying the same append twice duplicates entries. A variant may also need a way to remove inherited parts.',
       'The final list starts with A and B, followed by every new part.',
       'Append ordered variant additions to inherited parts. Keep the parent definition immutable and define duplicate and removal rules.',
       'Resolve the same variant twice from its original base. Verify stable order and no unintended repeated entries.']
    ]
  });

  function expression(machine,amount,bonus){
    // Both programs evaluate amount multiplied by two, then add a bonus.
    const stack=[['push',amount],['push',2],['mul'],['push',bonus],['add']];
    const registers=[['load',0,amount],['load',1,2],['mul',0,0,1],
      ['load',1,bonus],['add',0,0,1]];
    const data=[],log=[];
    for(const [op,a,b,c] of machine===0?stack:registers){
      if(machine===0){
        if(op==='push')data.push(a);
        else{
          const y=data.pop(),x=data.pop();
          data.push(op==='mul'?x*y:x+y);
        }
      }else{
        if(op==='load')data[a]=b;
        else data[a]=op==='mul'?data[b]*data[c]:data[b]+data[c];
      }
      const args=[op,a,b,c].filter(x=>x!=null);
      log.push(['Execute '+args.join(' '),args,data.slice(),data[0]]);
    }
    return log;
  }

  g.lab({
    group:'Interpreting a formula',question:'How does a game run an ability formula stored as instructions?',
    model:expression,axes:['Instruction · operands','Working values','First value'],art:'memory',
    selector:'Operand storage',controls:['Parcel count/1 9//The program doubles this argument.','Bonus/1 7//Add the bonus after multiplication.'],
    defaults:[4,3],refs:'stack lua classfile',
    heading:'Where does an operation find its inputs?',
    evidence:'WebAssembly documents stack operations, while the Lua 5.0 implementation paper discusses register-based execution. Dockside uses short named instruction arrays for readability. These illustrative interpreters use fixed programs and omit real binary encoding. Only the final first value is the formula result.',
    experiment:'For four parcels and a bonus of three, step through multiplication. The stack contracts to one result. The register file still contains two values. Both should finish with eleven in slot zero.',
    rows:[
      ['stack-machine','Stack machine',
       'Pushing values and popping the last two gives arithmetic instructions their inputs without naming storage slots.',
       'The program needs valid operand order and sufficient stack depth. A missing input can make later instructions meaningless.',
       'Watch the two working cells shrink to one on mul and add.',
       'Represent a small data-defined formula as bounded stack operations. Preserve expression order and validate the stack before execution.',
       'Compare known formulas with direct arithmetic. Check maximum depth, operand underflow and exactly one final result.'],
      ['register-machine','Register machine',
       'Naming a destination and source slots lets an operation reuse values without consuming its inputs by default.',
       'Every register use needs a valid prior write. Choosing destinations carelessly overwrites values still needed later.',
       'Read mul 0 0 1 as writing slot zero from slots zero and one.',
       'Represent the same authored formula with explicit input and output slots. Preserve dependencies and validate slot usage.',
       'Compare each intermediate result with direct evaluation and reject reads from uninitialized slots.']
    ]
  });

  function sequence(policy,count,work){
    // Cooperative slices simulate an engine resuming a script each frame.
    function* script(){
      for(let id=1;id<=count;id++){
        for(let part=1;part<=work;part++)yield [id,part];
      }
    }
    const actions=script(),done=[],log=[];
    let frame=0;
    while(done.length<count){
      const step=[];
      frame++;
      const budget=[count*work,work,3][policy];
      for(let j=0;j<budget&&done.length<count;j++){
        const [id,part]=actions.next().value;
        step.push(id);
        if(part===work)done.push(id);
      }
      log.push(['Frame '+frame+' · '+step.length+' units',
        step.slice(-10),done.slice(),step.length]);
    }
    return log;
  }

  g.lab({
    group:'Cooperative scripts',question:'How can I split a scripted setup across frames without changing its order?',
    model:sequence,axes:['Last ten work-unit IDs','Completed robots','Units this frame'],art:'fork',
    selector:'Yield boundary',controls:['Robots/3 10//Build robots in ascending order.','Work per robot/1 6/ steps/This number counts synthetic work units.'],
    defaults:[6,4],refs:'coroutines update loop',start:'budget-yield',
    heading:'Yielding changes when work is performed',
    evidence:'Unity documents how yielding suspends a coroutine and resumes it on a later update. The JavaScript generator exposes one unit at a time. A toy driver decides how many units it consumes per frame. Yielding does not move work onto another processor. These units do not represent milliseconds.',
    experiment:'Build six robots with four units each. Compare the maximum work per frame and total frames. The three-unit policy can leave a robot partly assembled between frames.',
    rows:[
      ['run-to-completion','Run to completion',
       'Finishing every build before returning publishes the entire set in the first frame.',
       'A large workload can delay the next frame and block other updates sharing the thread.',
       'The chart has one bar and the full completed list appears together.',
       'Keep short setup work synchronous when the whole result must be ready together. Preserve construction order and measure the longest frame.',
       'Check the largest intended workload on target hardware. Verify no partial object becomes visible to a consumer.'],
      ['coroutine-yield','Yield between objects',
       'Giving control back after each complete object spreads setup over frames and keeps individual objects intact.',
       'One expensive object can still exceed the frame budget. Cancellation needs a policy for completed objects.',
       'Every frame adds one robot to the lower row.',
       'Build one complete object per coroutine slice. Preserve creation order and clean up correctly when canceled between objects.',
       'Count completed objects per frame and cancel halfway through. Confirm no half-initialized object escapes.'],
      ['budget-yield','Work-unit budget',
       'Pausing after a fixed amount of work splits even a single expensive robot across frames.',
       'Equal unit counts need not take equal time. Keep partial state private until the object is ready.',
       'With four steps per robot, the first three-unit frame completes none.',
       'Cap cooperative work per update and keep a resumable cursor. Preserve result order and publish only completed objects.',
       'Compare output to a synchronous run for several budgets. Check that no unit is skipped or repeated across resumptions.']
    ]
  });
})();
