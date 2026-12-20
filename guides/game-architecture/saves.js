(() => {
  'use strict';
  const g=window.guide;

  function migrate(policy,coins,chapter){
    // v1 coins, v2 credits (renamed), v3 credits in tenths.
    let record={version:1,coins,chapter};
    const log=[];
    function view(event){
      const amount=record.credits??0;
      log.push([event,[record.version,record.chapter],
        [record.coins??null,record.credits??null],amount]);
    }
    view('Read a version one save');
    if(policy===0)record={version:3,credits:0,chapter};
    if(policy===1)record={version:3,credits:record.credits??record.coins,chapter};
    if(policy===2){
      if(record.version===1){
        record={version:2,credits:record.coins,chapter};
        view('Rename coins to credits');
      }
      if(record.version===2){
        record={...record,version:3,credits:record.credits*10};
      }
    }
    view('Open under the new units');
    return log;
  }

  g.lab({
    group:'Save migration',question:'Why does renaming a saved field reset player progress?',
    model:migrate,axes:['Version · chapter','Coins · credits','Credits field'],
    selector:'Old value',controls:['Saved coins/0 20//Version one stores whole coins.','Saved chapter/1 8//This unrelated value must survive the conversion.'],
    defaults:[7,3],refs:'migrate evolves eventsource',start:'schema-migration',
    heading:'A rename does not convert the units',
    evidence:'Unity documents handling former field names in its serializer. FlatBuffers describes absent fields and default values. Versioned transformations can upgrade old records one step at a time. These are separate ideas illustrated on a plain JavaScript record. Dockside version three stores ten units for each earlier coin.',
    experiment:'Open seven coins from chapter three. Compare zero, seven and seventy credits. The version label alone cannot tell you whether the balance was converted. Check chapter three throughout.',
    rows:[
      ['missing-default','Missing-field default',
       'A new reader can fill absent data with a documented default. Here treating a renamed balance as a new field loses the collected coins.',
       'A missing value and a legitimate zero can mean different things. Existing binary and text formats have different compatibility rules.',
       'The dash in the credits field becomes zero while the chapter survives.',
       'Add a default for a genuinely new save field. Preserve existing progress and distinguish absence from a valid stored zero.',
       'Load saves with the field absent, present at zero and present at a nondefault value. Check round-trip behavior on each.'],
      ['former-name','Former field name',
       'Accepting the previous name carries the old number into the new field. A simple alias can preserve a rename.',
       'Here the unit changed as well. Seven old coins become only seven tenths under the new interpretation.',
       'Compare the old coins field and the new credits field. Their digits agree.',
       'Accept the old serialized name as an alias when meaning and units are unchanged. Write only the canonical field on the next save.',
       'Load old, current and mixed-name records. Confirm the current value takes precedence, including zero.'],
      ['schema-migration','Versioned save migration',
       'Running explicit version steps separates renaming from converting units. Each step consumes the schema it understands.',
       'An incorrect version stamp can make a conversion run twice. Unsupported future versions need their own policy.',
       'Step from version one to two for the rename, then from two to three for the unit conversion.',
       'Upgrade known save versions through explicit transformations. Preserve the original until the upgraded result validates and handle unknown versions safely.',
       'Load fixtures for every supported version. Verify balances, unrelated progress and a second load of the upgraded save without double conversion.']
    ]
  });

  function restore(policy,count,rotation){
    // Root 1 has no parent. Each later object belongs to its predecessor.
    const all=Array.from({length:count},(_,i)=>i+1);
    const order=all.slice(rotation).concat(all.slice(0,rotation));
    const nodes=new Map(),log=[['Read IDs in file order',order.slice(),[],0]];
    const note=label=>{
      const linked=all.filter(id=>nodes.get(id)?.parent);
      log.push([label,[...nodes.keys()],linked,linked.length]);
    };
    for(const id of policy===1?all:order){
      const node={id};
      nodes.set(id,node);
      if(policy!==2)node.parent=nodes.get(id-1);
      note('Create node '+id);
    }
    if(policy===2)for(const id of order){
      nodes.get(id).parent=nodes.get(id-1);
      note('Resolve parent of '+id);
    }
    return log;
  }

  g.lab({
    group:'Restoring references',question:'Why are my saved children detached after loading a level?',
    model:restore,axes:['File, then created IDs','Children with parents','Links restored'],art:'fork',
    selector:'Restore strategy',controls:['Objects/5 10//Each object after one refers to the previous ID.','File rotation/0 4//Move the first records to the end of the file.'],
    defaults:[7,3],refs:'savegame refs serial',start:'two-pass-load',
    heading:'Reconstruct identities before relying on links',
    evidence:'Godot’s saving tutorial calls out parent order when persisted nodes nest. Unity explains the distinction between values and shared references. This model serializes IDs for a simple chain. A complete restore has one fewer link than nodes. The ordered strategy relies on prior knowledge of the chain order.',
    experiment:'Rotate seven objects by three records. Node four arrives before its parent. Compare the number of links restored and the moment when each becomes usable.',
    rows:[
      ['one-pass-load','One-pass reference lookup',
       'Resolving a parent while reading the child only works if that parent already exists. A forward reference can become an accidental orphan.',
       'A well-ordered test file can hide the failure until export or sorting changes the record order.',
       'Watch for a non-root ID created before its parent. It stays absent from the second row.',
       'Reproduce missing links with reordered save records. Keep stable IDs intact and report unresolved parent references.',
       'Rotate a valid save and compare the restored parent graph. Distinguish missing IDs from valid references that arrive later.'],
      ['parent-first-load','Parent-first loading',
       'Creating each parent first makes it available when its child asks for it. A known hierarchy can be rebuilt in one ordered pass.',
       'General graphs can have cycles or multiple dependencies. Sorting by numeric ID works here only because the fixture encodes the chain that way.',
       'The top row always starts with one, independent of file order.',
       'Order scene reconstruction by actual parent dependencies. Preserve stable object IDs and reject impossible cycles.',
       'Load reversed and shuffled records. Check every child and report missing or cyclic dependencies before activation.'],
      ['two-pass-load','Two-pass reference restore',
       'The first pass creates every identity. The next resolves links against the complete index, including forward references.',
       'Activation must wait until links are validated. Creating an index cannot replace a truly missing record.',
       'All IDs appear before the first restored child link.',
       'Create and index saved instances first. Resolve ID references in a second pass and defer activation until validation succeeds.',
       'Shuffle records, share one target between callers and omit a target. Check identity, order independence and explicit missing-link handling.']
    ]
  });

  function recovery(policy,count,interval){
    // A row records how many history entries are needed to reopen now.
    const log=[],events=[],snapshots=new Map([[0,0]]);
    let total=0;
    for(let i=1;i<=count;i++){
      const delta=[4,2,-1][(i-1)%3];
      total+=delta;
      events.push(delta);
      if(i%interval===0)snapshots.set(i,total);
      const start=policy===0?0:Math.floor(i/interval)*interval;
      let restored=snapshots.get(start);
      const tail=events.slice(start);
      for(const value of tail)restored+=value;
      log.push(['After '+i+' events · restored '+restored,
        [...snapshots.keys()],tail,tail.length]);
    }
    return log;
  }

  g.lab({
    group:'Rebuilding from history',question:'Can I keep a complete activity history without replaying it all at every load?',
    model:recovery,axes:['Stored checkpoints','Deltas replayed','Events reapplied'],
    selector:'Recovery source',controls:['Recorded events/6 12//The repeated changes are +4, +2 and −1.','Checkpoint interval/2 5/ events/Both runs retain the same snapshots.'],
    defaults:[10,4],refs:'eventsource',
    heading:'A checkpoint needs its exact position in the event stream',
    evidence:'Microsoft’s event sourcing guidance describes restoring a periodic snapshot and applying the subsequent events. Dockside preserves all events and checkpoints under both strategies. Each step asks what a load at that point would require. The counter excludes snapshot loading and creation.',
    experiment:'Use ten events and a checkpoint every four. On step ten the most recent checkpoint covers eight events. Compare the reconstructed totals, then compare how many deltas each strategy actually reapplies.',
    rows:[
      ['event-sourcing','Event-sourced state',
       'Replaying the complete ordered sequence reconstructs the balance and leaves a record of how it was reached.',
       'Long histories can be costly to rebuild. Old events must retain their meaning through rule and schema changes.',
       'The replay row grows even when stored checkpoints appear.',
       'Store accepted changes as ordered domain events. Derive state from a known baseline and keep old event interpretation explicit.',
       'At every event position compare the live balance with a full replay. Repeat without repeating external side effects.'],
      ['snapshot-tail','Snapshot plus event tail',
       'Restoring the latest valid checkpoint skips earlier changes. Applying only later events gives the current balance with less replay.',
       'An incorrect checkpoint position can duplicate or omit a change. Snapshots need validation and a recovery path.',
       'Each new checkpoint drops the replay count to zero.',
       'Persist a snapshot and last included event position together. Replay strictly later events while preserving the original history.',
       'Compare to full replay one event before, on and after a checkpoint. Remove the latest snapshot and verify fallback to an earlier one.']
    ]
  });

  function commit(method,count,stop){
    // A model of publication and recovery. No real file I/O.
    const old=Array(count).fill(1),next=Array(count).fill(2);
    let live=old.slice(),pending=method===1?old.slice():[];
    const undo=method===2?old.slice():[];
    const log=[];
    const inspect=step=>log.push([step,live.slice(),
      (method===2?undo:pending).slice(),live.filter(v=>v===2).length]);
    inspect('Open generation one');
    const limit=[1,Math.ceil(count/2),count,count][stop];
    for(let i=0;i<limit;i++){
      (method===1?pending:live)[i]=next[i];
      inspect('Write record '+(i+1));
    }
    if(stop===3){
      if(method===1){live=pending;pending=[]}
      undo.length=0;
      inspect('Commit generation two');
    }else{
      if(method===2)live=undo.slice();
      undo.length=0;pending=[];
      inspect('Recover before commit');
    }
    return log;
  }

  g.lab({
    group:'Save publication',question:'Can a failed save leave half the level new and half old?',
    model:commit,axes:['Main records','Stage or journal','New records'],art:'memory',
    selector:'Write policy',controls:['Records/3 10//A save changes every record from one to two.','Interrupt/After first write,Midway,Before commit,After commit//The final step shows the committed or recovered state.'],
    defaults:[6,1],refs:'sqlite atomic',
    heading:'Model the interruption points separately from disk guarantees',
    evidence:'SQLite describes how transactions and rollback journals protect all-or-nothing updates. This is an in-memory illustration. A staged handoff is assumed indivisible here. The journal case reveals an internal working file that isolated readers cannot see. Real durability depends on storage ordering, synchronization and platform behavior.',
    experiment:'Interrupt midway through six records. Compare the last row of the chart for direct writes, a separate staging copy and an undo journal. Then interrupt after commit and repeat.',
    rows:[
      ['partial-overwrite','In-place partial overwrite',
       'Changing the only copy one record at a time can leave a mixture of generations if the operation stops.',
       'Seeing a complete result after one late interruption does not establish safety at earlier points.',
       'At midpoint recovery, check for both ones and twos in the main row.',
       'Reproduce mixed-generation progress using a disposable in-memory save fixture. Preserve real player saves and record interruption points.',
       'Inject a stop after each logical record. After recovery require one complete old or new generation, never a mixture.'],
      ['staged-save','Staged save publication',
       'Preparing a separate candidate lets the main copy stay unchanged until one publication step.',
       'This model assumes a reliable handoff. A temporary file alone does not guarantee durable replacement on every platform.',
       'Only the second row changes until commit. An early recovery discards it.',
       'Prepare and validate the new save separately. Preserve the last known good copy and use a supported transactional publication mechanism.',
       'Test failures before and after the platform commit boundary. Reload independently and verify version and cross-record consistency.'],
      ['undo-journal','Undo journal',
       'Recording the old values before modification gives recovery enough information to restore an interrupted update.',
       'Losing the recovery data too early defeats the mechanism. The example uses a whole-copy journal and skips storage details.',
       'The main row changes during writes, then rolls back if the journal is still present.',
       'Use the platform’s transactional storage for related save records. Keep commit boundaries explicit and test rollback in a disposable fixture.',
       'Exercise interruption before and after commit and repeat recovery. Check all records and verify that a second recovery changes nothing.']
    ]
  });

  function streams(policy,seed,extras){
    // A tiny repeatable sequence for tracing consumption only.
    const make=initial=>{
      let value=initial;
      return ()=>value=(value*37+11)%101;
    };
    const game=make(seed),spark=policy===0?game:make(seed+40);
    const loot=[],effects=[],log=[];
    for(let turn=1;turn<=6;turn++){
      for(let i=0;i<extras;i++)effects.push(spark());
      loot.push(game());
      log.push(['Turn '+turn+' · '+extras+' visual draws',
        effects.slice(-8),loot.slice(),loot.at(-1)]);
    }
    return log;
  }

  g.lab({
    group:'Random stream ownership',question:'Why did adding a spark effect change the loot from the same seed?',
    model:streams,axes:['Recent effect draws','Loot sequence','Loot value'],
    selector:'Stream use',controls:['Game seed/1 24//Reuse the same starting value across both runs.','Visual draws/0 4//Extra draws before each gameplay decision.'],
    defaults:[7,2],refs:'rng stream parallel',start:'split-random-streams',
    heading:'A seed fixes a sequence, while callers choose who gets each value',
    evidence:'Godot and Unreal document repeatable generators. NumPy describes spawning independent streams for real applications. Dockside uses tiny deterministic integer sequences to show consumption, with no claim about distribution or statistical independence. A separate generator isolates consumption even if stream quality is poor.',
    experiment:'Pin two visual draws, then set the count to zero without changing the seed. Compare the six loot values under shared and separated ownership.',
    rows:[
      ['shared-random-stream','Shared random sequence',
       'Drawing effects and loot from one sequence lets extra visual calls move the next gameplay draw.',
       'The same initial seed is insufficient for a replay when call order changes.',
       'Change visual draws and compare the entire lower row.',
       'Trace who consumes randomness in the gameplay and presentation layers. Preserve the seed and isolate the first diverging call.',
       'Repeat with effects disabled. Compare draw order and state at the first differing gameplay event.'],
      ['split-random-streams','Separate random streams',
       'Giving presentation its own generator keeps its extra calls from advancing the gameplay sequence.',
       'Different seeds alone do not guarantee statistically independent streams. Reproducibility still depends on algorithm and call order.',
       'The top row changes with visual draws. The loot row stays fixed.',
       'Separate gameplay randomness from cosmetic draws with named streams supported by the project. Preserve deterministic gameplay replay.',
       'Change effect density, disable rendering and reload a checkpoint. Compare the gameplay stream and all resulting rewards.']
    ]
  });

  function resume(rule,seed,checkpoint){
    let state=seed,position=0;
    const trace=[];
    function pull(){position++;return state=(state*37+11)%101}
    for(let i=0;i<checkpoint;i++)pull();
    const saved=state;
    const expected=Array.from({length:4},()=>pull());
    position=0;state=seed;
    if(rule===1)for(let i=0;i<checkpoint;i++)pull();
    if(rule===2){state=saved;position=checkpoint}
    const actual=[];
    for(let i=0;i<4;i++){
      actual.push(pull());
      const match=actual.filter((x,j)=>x===expected[j]).length;
      trace.push(['Draw '+position+' · saved after '+checkpoint+' · '+match+' matched',
        expected.slice(),actual.slice(),(rule===1?checkpoint:0)+i+1]);
    }
    return trace;
  }

  g.lab({
    group:'Randomness across a save',question:'Why does loading a save restart the sequence of random rewards?',
    model:resume,axes:['Continued run','Restored run','Draws on load'],art:'bars',
    selector:'Restore',controls:['Initial seed/1 20//Both runs begin with the same sequence.','Saved after/1 8/ draws/Stop before the next four rewards.'],
    defaults:[9,5],refs:'rng stream',
    heading:'The beginning and the current position are different pieces of data',
    evidence:'Godot exposes both a seed and a restorable generator state. The tiny recurrence here uses a single state value. The counter includes skipped and displayed draws after loading. A real generator may need multiple fields and an algorithm version. Replaying a known number of raw draws works only when that count and the generator are identical.',
    experiment:'Save after five draws and compare the four future values. Reset to the seed, then compare advancing five times with restoring the saved state directly.',
    rows:[
      ['seed-restart','Reseed on load',
       'Restoring the seed restarts the stream at its beginning. Previously consumed values appear again.',
       'A matching first reward can happen by chance. Compare a sequence before trusting the restoration.',
       'The second row begins at draw one instead of following the checkpoint.',
       'Trace an unintended reseed on reload. Preserve the starting seed and capture both the consumed position and the next values.',
       'Save at several positions and compare a sequence of future draws to uninterrupted playback.'],
      ['draw-fast-forward','Advance to the saved draw',
       'Recreating the original stream and consuming the recorded draw count reaches the old position again.',
       'Long sessions require more work. One gameplay action may consume a variable number of raw draws.',
       'The first continued value matches, but the counter includes the skipped draws.',
       'When state export is unavailable, replay a known stream to its recorded raw draw position. Preserve the exact generator version.',
       'Compare immediately after loading and after several more draws. Include an action that can require multiple draws.'],
      ['rng-state','Restore generator state',
       'Restoring the checkpointed internal state continues with the next value without replaying the old draws.',
       'State formats can be engine-specific and version-sensitive. Restore only states produced by the appropriate generator.',
       'Compare the four matched values with the reseeded run.',
       'Save the supported state of every gameplay generator and restore it after initialization. Keep cosmetic streams separate.',
       'Resume from several checkpoints and compare future draws with an uninterrupted run. Handle incompatible generator versions explicitly.']
    ]
  });
})();
