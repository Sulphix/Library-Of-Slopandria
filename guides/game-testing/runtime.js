// Failure injection and recovery fixtures. These model state transitions locally.
// No device clock, file, store, network account or player profile is modified.
(() => {
  'use strict';
  const {lab,range,sum,ratio,note,check,report,strips,unique}=window.qaSuite;
  const lifecycle=['Android · Save UI states','https://developer.android.com/topic/libraries/architecture/saving-states'];
  const snapshots=['Google Play Games · Save conflicts','https://developer.android.com/games/pgs/android/saved-games'];
  const staged=['SQLite · Atomic commit','https://www.sqlite.org/atomiccommit.html'];
  const testing=['SQLite · How the engine is tested','https://www.sqlite.org/testing.html'];
  lab({
    id:'savecuts',group:'Fault injection in saves',question:'Does the game ever say Saved before the whole checkpoint is safe?',
    links:[testing,staged],
    heading:'Fail each operation in turn',
    evidence:'The checkpoint has two to six records. A trial fails immediately before each successive write or the final publication, plus one clean run. Direct writes update the visible slot one record at a time. Staging keeps earlier writes private. An early success badge appears after the first write. This is a reduced model of fault injection. It omits filesystem buffering, durability barriers and recovery after a confirmed commit.',
    experiment:'Set four records. With direct writes, fail before record three and inspect the mixed slot. Switch to Early badge. The old save survives, yet an acknowledged checkpoint can be lost. Finish with Staged.',
    controls:['Writer/Direct,Early badge,Staged','Records/2 6'],defaults:[0,4],
    rows:[
      ['write-sweep','Write fault sweep','Interrupting each write separately can reveal a partial slot at an intermediate boundary that a single mid-save test misses.','A small list of modeled writes excludes actual filesystem and hardware failure modes.','Each column is a clean run stopped before one operation. Find a mixed slot.','Inject one failed storage operation at each step of a disposable checkpoint write. Preserve the old and intended full snapshots.','Reopen the slot in a new process after every trial. Verify it contains one full version and record the first mixed state.'],
      ['commit-ack','Save acknowledgment test','A visible Saved message creates a promise. Comparing it to the reopened slot catches an early success indicator even when storage remains internally consistent.','Silence before a failure is insufficient if the player needs a recovery choice. Test the actual status UI separately.','With Early badge, find columns where the badge says Yes but recovery reads Old.','Record the first success indicator alongside the actual publication of a checkpoint. Preserve the presentation flow and test slot.','Interrupt immediately before and after each status change. Verify every acknowledged save reopens as the intended new snapshot.'],
      ['aborted-write','Abort rollback check','A canceled operation can have a stricter promise than atomicity. The old version may be required to survive even if all new records reached storage.','Some real failures leave a commit outcome unknown. Define which interruption points guarantee rollback.','On Direct, stop before Publish. The slot is complete but the aborted write has replaced the old version.','Test rollback at each documented precommit failure boundary. Keep an independently verified previous slot.','Assert the prior version is unchanged after an explicit abort. Treat indeterminate commit outcomes separately from confirmed rollback.']
    ],
    model(m,layout,count){
      const trials=range(count+2).map(index=>{
        const complete=index===count+1;
        const stagedRecords=Math.min(index,count);
        const current=layout===0||complete?stagedRecords:0;
        const badge=complete||layout===1&&index>=1;
        const state=current===0?'Old':current===count?'New':'Mixed';
        return {state,badge,ok:[state!=='Mixed',!badge||state==='New',complete?state==='New':state==='Old'][m]};
      });
      const breaks=trials.filter(t=>!t.ok);
      const names=[...range(count).map(i=>'W'+(i+1)),'Publish','Clean'];
      return report(breaks.length?'Recovery contract failed':'All trial boundaries pass',trials.length+' trials',
        [note('First failure','Stop before',names[trials.findIndex(t=>!t.ok)]||'None'),
          note('Checkpoint','Records',count),check(['Mixed slots','False success','Wrong versions'][m],0,breaks.length)],
        strips('W means write. The last column runs without interruption.',
          ['Stop before',names],['Saved badge',trials.map(t=>t.badge?'Yes':'No')],['Reopened',trials.map(t=>[t.state,t.ok?'ok':'fail'])]));
    }
  });

  lab({
    id:'writefail',group:'Storage exhaustion',question:'What happens when the checkpoint is just larger than the free space?',
    links:[testing,staged],
    heading:'Account for space while keeping the old slot',
    evidence:'This storage fixture keeps an existing slot in place and needs a separate temporary file of the selected size. Each one-MB write can succeed while space remains. The test stops when the next block will not fit, then checks the error message, whether temporary bytes are reclaimed and whether a second attempt works after adding exactly the original shortfall. No real files are touched.',
    experiment:'Set a five-MB checkpoint and three MB free. Compare Clean refusal with Leaked temporary data. Add the exact missing space in the simulated retry. Increase original free space to five and test the boundary.',
    controls:['Free/0 10/ MB','Slot/1 8/ MB','Failure handling/Clean refusal,Leaked temporary data,Silent failure'],defaults:[3,5,1],
    rows:[
      ['disk-full','Disk-full reporting','A failed allocation needs a visible, accurate outcome. A game can keep running even though progress could not be stored.','A visible error does not guarantee old data was preserved or temporary storage released.','Choose Silent failure with less free space than the slot size.','Use a bounded disposable storage fixture to test below, exactly at and above the documented save headroom. Keep the prior slot intact.','Verify the UI reports the real outcome and never acknowledges a failed checkpoint. Reopen the prior save.'],
      ['temporary-cleanup','Temporary storage cleanup','Checking available space after a failed staged write reveals abandoned intermediate files. These can make the next attempt fail even sooner.','Background writes or delayed reclamation can change real free-space readings. Track owned files too.','Compare the original shortfall with the amount still missing after the first failure.','Interrupt a staged save after allocating part of the temporary slot. Preserve other files and inventory the fixture-owned temporary data.','Verify released bytes or a documented recovery file after failure. Confirm repeated attempts cannot accumulate unused temporary files.'],
      ['space-retry','Retry after freeing space','Restoring the original shortfall checks whether a previously failed save can succeed without restarting the game.','The real writer may need metadata and safety margins beyond the raw payload size. Estimate required headroom first.','Try Leaked temporary data after a partial write and compare the retry with Clean refusal.','Repeat a failed checkpoint after making the required storage available in the test fixture. Keep player progress and the save request unchanged.','Verify one complete checkpoint is published on retry, no duplicate rewards occur and the previous error state clears.']
    ],
    model(m,free,size,handling){
      const written=Math.min(free,size),success=written===size;
      const residue=!success&&handling===1?written:0;
      const shortfall=size-written,after=free-residue+shortfall;
      const shown=success?'Saved':handling===2?'None':'No space';
      const checks=[check('Message',success?'Saved':'No space',shown),check('Abandoned MB',0,residue),
        success?note('Retry','First save worked','Not needed'):check('Second save',true,after>=size)];
      return report(checks[m][3]===null?'No failure to retry':checks[m][3]?'Selected check passed':'Storage check failed',shortfall+' MB initially short',
        [note('Write','Blocks completed',ratio(written,size)),note('Temporary data','Left behind',residue+' MB'),
          ...(m?[note('Feedback','Status',shown)]:[]),checks[m]],
        strips('Each block represents one MB of the new slot. Amber marks retained data.',
          ['Attempt',range(size).map(i=>i<written?['Wrote','ok']:['Full','fail'])],
          ['Afterward',range(size).map(i=>success?['Saved','pick']:i<residue?['Left','warn']:'—')],
          ['Retry',range(size).map(i=>success?'—':i<after?['Fits','ok']:['Full','fail'])]));
    }
  });

  lab({
    id:'stateowner',group:'Lifecycle restoration',question:'Why does progress survive a resize but disappear when I return later?',
    links:[lifecycle,['Android · Testing activity recreation','https://developer.android.com/guide/components/activities/testing'],
      ['Android · Processes and app lifecycle','https://developer.android.com/guide/components/activities/process-lifecycle']],
    heading:'Know which objects survive each interruption',
    evidence:'Android distinguishes activity recreation, system-initiated process death and complete dismissal. The fixture keeps the selected menu tab in UI state and the unlocked room in game progress. A retained in-process object can survive a view rebuild. A saved UI snapshot can restore state on system recreation. Only a durable record is expected to preserve room progress after an intentional task dismissal. The fixture explicitly models each lifetime.',
    experiment:'Choose Memory only and compare resize with process death. Switch to UI snapshot and compare system recovery with a new launch. Finally split saved UI state from durable progression.',
    controls:['Storage/View only,Memory only,UI snapshot,Split stores','Unlocked room/2 8'],defaults:[2,5],
    rows:[
      ['activity-recreation','Activity recreation test','Rebuilding the view while retaining the process isolates state owned only by the destroyed screen.','A passing resize does not establish recovery after memory eviction. Some devices avoid recreating the activity.','View only loses the tab on resize. Memory only restores it.','Recreate the active game screen with the process retained. Preserve the current profile, selected menu tab and unlocked room.','Confirm that the view was actually recreated. Compare the restored UI and game state with the pre-recreation values.'],
      ['process-recreation','Process recreation test','Recreating the task after the system removes its process catches data that existed only in live memory.','Relaunching after a force stop or an intentional dismissal can follow a different restoration policy.','Compare the restored room in Memory only with UI snapshot.','Simulate system-initiated background process loss in a supported test environment. Keep the task restoration path distinct from a normal exit.','Verify the restored checkpoint, tab and input state. Document which data must survive independently of the operating system snapshot.'],
      ['fresh-task','Fresh-task persistence','A deliberate dismissal clears temporary UI context while durable game progress should remain available on a new launch.','A profile that explicitly opts out of saving needs a separate expectation.','Select Split stores. The tab resets and the unlocked room survives.','Dismiss the task normally and start a fresh session with the same test profile. Keep the committed checkpoint unchanged.','Verify durable progress survives while session-only UI state resets according to the design. Compare against a fresh profile.']
    ],
    model(m,storage,n){
      const room=[storage>=1,storage>=2,storage===3].map(kept=>kept?n:1);
      const tab=[storage>=1,storage>=2,false].map(flag=>flag?'Map':'Home');
      const checks=[check('Room',n,room[m]),check('Selected tab',m===2?'Home':'Map',tab[m])];
      return report(checks.every(r=>r[3])?'Selected state restored':'Restoration mismatch',['Rebuild','System restore','Fresh task'][m],
        [note('Before','Room / tab',n+' / Map'),...checks],
        strips('Each column starts independently from the same checkpoint.',
          ['Interruption',['View rebuild','Process loss','New task']],
          ['Room',room.map(t=>[t,t===n?'ok':'fail'])],['Tab',tab.map((t,i)=>[t,t===(i===2?'Home':'Map')?'ok':'fail'])]));
    }
  });

  lab({
    id:'revision',group:'Cloud save collisions',question:'Can a later sync erase an unlock from the other device?',
    links:[snapshots,['PlayFab · Expected profile versions','https://learn.microsoft.com/en-us/xbox/playfab/api-references/c/pfdatatypes/structs/pfdatasetobjectsrequest'],
      ['Valve · Steam Cloud','https://partner.steamgames.com/doc/features/cloud']],
    heading:'Replay two devices from the same original version',
    evidence:'Both devices start with unlock A and profile revision 1. The first device writes its own unlocks and advances to revision 2. The second uploads an edit based on revision 1. A version precondition can reject that stale edit. In this example permanent unlocks can be merged by set union after a fresh read. That operation would be unsafe for spending, revocations or mutually exclusive story choices.',
    experiment:'Use distinct unlocks and swap which device uploads last. Check the lost letters on blind replacement. Then inspect a version rejection before simulating a reread and merge.',
    controls:['Uploads/Phone first,Desktop first','Progress/Different,Shared and new,Identical'],defaults:[0,1],
    rows:[
      ['stale-overwrite','Stale overwrite test','Two valid saves from the same starting revision can overwrite each other. Replaying both upload orders reveals which progress is lost.','If both edits are identical, this test cannot reveal a destructive merge rule. Use disjoint changes too.','Compare the retained letters after reversing the device order.','Diverge two offline test devices from a common save and apply their uploads in both orders. Preserve both originals.','Compare final permanent unlocks with the agreed merge policy. Report any silent loss and the exact version chain.'],
      ['optimistic-update','Version precondition test','Checking the expected profile revision can reject a stale save before it overwrites more recent progress.','Rejecting a write alone leaves one device unsynchronized. It needs a visible path to resolve the conflict.','The rejected upload should leave the first writer’s data untouched.','Test a stale profile update with an explicit expected version in a sandbox. Keep the accepted first update intact.','Verify the second write reports a conflict and leaves the current revision unchanged. Show the player the unresolved state.'],
      ['merge-idempotence','Merge replay test','Combining independently earned permanent unlocks by unique ID can preserve both branches. Repeating the same merge should leave the set unchanged.','A set union cannot represent consumable balances, revoked items or incompatible saves. Use a domain-specific policy.','Try Shared and new. The common B should appear once after either upload order.','Reread the current revision after a conflict and merge only compatible permanent unlocks. Preserve the original snapshots.','Verify both upload orders converge to the same set. Replay the merge and confirm no duplicate changes or unlocks.']
    ],
    model(m,reverse,progress){
      const branches=[['AB','AC'],['ABC','ABD'],['AB','AB']][progress];
      const first=branches[reverse],second=branches[1-reverse];
      const union=(a,b)=>unique(Array.from(a+b)).sort().join('');
      const expected=union(first,second);
      const result=[second,first,expected][m];
      const lost=Array.from(expected).filter(k=>!result.includes(k)).join('');
      const version=m===1?2:3;
      const tests=[check('Lost unlocks','None',lost||'None'),check('After rejection',first,result),
        check('Merge again',result,union(result,second))];
      return report(['Blind replacement','Stale edit rejected','Reread and merge'][m],'Cloud revision '+version,
        [note('Second edit','Based on','Revision 1'),note('Pending resolution','Upload',m===1?'Second device':'None'),tests[m]],
        strips('Each letter represents one permanent unlock. Both edits started at A.',
          ['Upload order',reverse?['Desktop','Phone','Cloud']:['Phone','Desktop','Cloud']],
          ['Contents',[first,second,[result,m===1?'warn':lost?'fail':'ok']]],['Revision',[1,1,version]]));
    }
  });

  lab({
    id:'syncprobe',group:'Replay checkpoints',question:'How do I find the first simulation tick where two clients disagree?',
    links:[['Factorio · Desync reports and per-tick comparison','https://wiki.factorio.com/Desynchronization'],
      ['Gaffer on Games · Deterministic lockstep','https://gafferongames.com/post/deterministic_lockstep/']],
    heading:'Keep temporary differences in the evidence',
    evidence:'Two deterministic actors follow the same 12 inputs. One candidate can apply an extra move, momentarily alter a quest flag or drop it for several ticks. The comparison reads the position and the flag directly. This small trace shows how a disagreement can heal before a periodic observation. Real desync investigations preserve inputs, initial state, build identity and the differing state fields.',
    experiment:'Inject a one-tick flag mismatch at tick five. Compare the final state, every third tick and every tick. Shift the mismatch to tick six, then switch to an extra move.',
    controls:['Fault starts/1 10','Change/Extra move,One-tick flag,Three-tick flag'],defaults:[5,1],
    rows:[
      ['final-state-oracle','Final state comparison','Comparing the final game state catches a lasting discrepancy with little stored trace data.','A temporary divergence can disappear before the final observation even after it affected players.','Switch the injected error from a lasting move to a one-tick flag change.','Replay the same input sequence from identical state on both builds. Compare a declared set of final gameplay fields.','Demonstrate sensitivity to a persistent mismatch and explicitly record which transient changes the final check cannot see.'],
      ['periodic-oracle','Periodic state comparison','Comparing selected intermediate ticks narrows the search interval without saving every state.','A brief disagreement can start and finish between checkpoints. The first observed gap may be later than its cause.','Move the flag error from tick five to six and watch the third-tick sample.','Compare synchronized gameplay snapshots at a known tick interval. Keep the same seed, input schedule and simulation tick numbering.','Inject discrepancies on and between sample ticks. Report the last matching observation and the first mismatch.'],
      ['first-desync','First divergent tick','Comparing each tick identifies the earliest observed state mismatch before later errors obscure its origin.','The first differing field may reflect an earlier cause. Missing fields or nondeterministic instrumentation can still mislead.','Follow the first rust cell to its exact position and flag value.','Replay both simulations tick by tick with the same initial conditions. Record comparable gameplay state separately from cosmetic state.','Stop at the earliest difference. Report tick, input, last equal state and differing fields, then rerun the minimal prefix.']
    ],
    model(m,start,change){
      const states=range(12).map(index=>{
        const tick=index+1,x=Math.ceil(tick/2),flag=tick>=4&&tick<=8;
        const other=x+Number(change===0&&tick>=start);
        const swapped=change>0&&tick>=start&&tick<start+(change===1?1:3);
        const label=(n,f)=>n+(f?'*':'');
        const sampled=m===2||m===1&&tick%3===0||tick===12;
        return {tick,a:label(x,flag),b:label(other,flag!==swapped),sampled};
      });
      const observations=states.filter(t=>t.sampled),failure=observations.find(t=>t.a!==t.b);
      const last=observations.filter(t=>!failure||t.tick<failure.tick).at(-1)?.tick||0;
      return report(failure?'Mismatch at tick '+failure.tick:'Checked ticks matched',observations.length+' observations',
        [note('Last match','Before mismatch',last||'Initial'),note('First mismatch','Observed tick',failure?.tick||'None'),
          check('Snapshot',failure?.a||'Match',failure?.b||'Match')],
        strips('Columns are ticks. The number is position. An asterisk marks the flag.',
          ['Reference',states.map(t=>t.a)],['Candidate',states.map(t=>t.b)],
          ['Compared',states.map(t=>!t.sampled?'—':t.a===t.b?['OK','ok']:['Diff','fail'])]));
    }
  });

  lab({
    id:'reuse',group:'Reused game objects',question:'Why does a new projectile inherit the last one’s effects?',
    links:[['Unity · Object pool lifecycle','https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Pool.ObjectPool_1.html'],
      ['Unity · Return checks and pool size','https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Pool.ObjectPool_1-ctor.html']],
    heading:'Return used objects and borrow them again',
    evidence:'In this local pool a burst emits marked projectiles, returns them, then simultaneously borrows another burst. Reused projectiles should lose their old marks, each live borrower needs a different instance and the number of retained inactive objects should fit the declared limit. The limit here applies after return. It does not impose a cap on active gameplay. Real pool APIs vary in when they report an invalid release.',
    experiment:'At five projectiles and a cache size of three, compare stale marks, double return and excess retention. Follow the instance IDs into the second burst. Both fresh and reused objects should appear.',
    controls:['Build/Working,Stale effects,Double return,Ignore limit','Burst/2 8','Cache limit/1 6'],defaults:[1,5,3],
    rows:[
      ['pool-reset','Reuse reset test','A second use exposes mutable state that a fresh instance never carried, such as a glow or an old damage target.','Resetting the visible effect alone leaves hidden timers and subscriptions unchecked.','Read the old marks on the second burst. A fresh object has none.','Borrow, customize, release and immediately reuse a projectile. Keep a clean allocation as the reference.','Compare pose, effects, damage state, timers and event listeners before the new shot starts.'],
      ['double-return','Duplicate return test','Returning a single instance twice can make two live borrowers share an object. Checking active identities reveals this before the shots affect each other.','A small retention limit may discard the duplicate and hide this failure. Validate the release itself as well.','Use at least two cache slots and inspect repeated numbers in the second burst.','Exercise a duplicated return in a disposable object pool. Preserve ordinary release behavior and monitor object identity.','Verify the duplicate is rejected or safely ignored. Confirm no two simultaneous borrowers receive the same live instance.'],
      ['pool-limit','Retained pool limit','Comparing a completed burst with the inactive retention limit catches a cache that keeps all historical peak allocations.','A small cache can still allocate frequently during play. Retained count alone says little about frame cost.','Raise Burst above Cache limit. Compare retained and newly allocated counts.','Generate a controlled burst larger than the inactive pool limit. Preserve the active gameplay capacity.','After returning every object, count retained instances and verify overflow follows the intended disposal policy. Measure new allocations on the next burst.']
    ],
    model(m,mode,n,limit){
      const pool=[],ids=range(n).map(i=>({id:i+1,dirty:true}));
      for(const obj of ids){
        if(mode!==1)obj.dirty=false;
        if(mode===3||pool.length<limit)pool.push(obj);
        if(mode===2&&obj.id===1&&pool.length<limit)pool.push(obj);
      }
      const kept=pool.length;
      let next=n;
      const active=range(n).map(()=>pool.pop()||{id:++next,dirty:false});
      const names=active.map(t=>t.id),count=unique(names).length;
      const test=[check('Old effects',0,active.filter(t=>t.dirty).length),check('Distinct live IDs',n,count),
        check('Inactive before use','≤ '+limit,kept,kept<=limit)][m];
      return report(test[3]?'Selected pool check passed':'Pool invariant broken',kept+' inactive after return',
        [note('New instances','Second burst',next-n),note('Second burst','Live IDs',names.join(' ')),test],
        strips('Each column is a simultaneous borrower. Repeated IDs indicate aliasing.',
          ['First burst',ids.map(t=>t.id)],['Second burst',names.map(id=>[id,names.indexOf(id)!==names.lastIndexOf(id)?'fail':'pick'])],
          ['Old marks',active.map(t=>t.dirty?['Yes','fail']:['No','ok'])]));
    }
  });

  lab({
    id:'devicesleep',group:'Clock source tests',question:'Why does changing the phone clock instantly finish a mission timer?',
    links:[['Android · System clock choices','https://developer.android.com/reference/android/os/SystemClock.html'],
      ['Playwright · Controlled time','https://playwright.dev/docs/clock']],
    heading:'Wall time, awake time and elapsed time',
    evidence:'A local 60-minute mission timer counts 15 awake minutes and all time asleep. The operating system can adjust the wall clock in either direction. A clock like Android uptime excludes deep sleep, while elapsed realtime includes it. All three are illustrated, with remaining duration clamped at zero. The test stays within one boot. Account-wide deadlines require a separate time authority.',
    experiment:'With 20 minutes asleep, move the wall clock ahead by an hour. Compare the three countdowns. Then set the adjustment to zero and vary only the sleep duration.',
    controls:['Asleep/0 60 5/ min','Clock adjustment/-60 60 5/ min'],defaults:[20,60],
    rows:[
      ['wall-clock-change','Wall-clock adjustment test','Moving the reported calendar time reveals a duration calculation that can jump forward or backward without any additional play.','A wall-time change is appropriate for some calendar events. Decide whether this is an interval or a scheduled date.','Try both signs of the adjustment. A backward jump can even add more than the starting duration.','Inject a wall-clock change into a local countdown test without changing real elapsed time. Preserve the timer policy and device settings.','Verify the defined remaining duration after positive and negative jumps. Record the time source actually used.'],
      ['sleep-clock','Sleep exclusion test','Comparing elapsed and awake time reveals a timer that stops during deep sleep even though the mission should continue.','A gameplay timer designed to pause may intentionally ignore sleep. A suspended app is not always a sleeping device.','Set the adjustment to zero and increase the asleep period. Awake time stays at 15.','Advance a test clock through explicit awake and deep-sleep phases. Preserve the rule about whether the mission should continue.','Compare remaining time with the expected duration in both phases. Repeat with a real device lifecycle test.'],
      ['monotonic-clock','Monotonic interval test','A monotonic elapsed clock that includes sleep tracks this timer without reacting to calendar edits.','A time-since-boot value cannot be carried across reboot without an explicit restoration policy.','Keep Asleep fixed and drag Clock adjustment. Only the wall-clock observation changes.','Test the elapsed-time source through sleep and wall-clock edits. Keep the same initial timer and remaining-time display.','Verify a nonincreasing countdown to zero and one completion. Separately specify how persisted timers recover across boots.']
    ],
    model(m,sleep,adjustment){
      const times=[15+sleep+adjustment,15,15+sleep],left=times.map(t=>Math.max(0,60-t));
      const expected=left[2];
      return report(left[m]===expected?'Matches timer policy':'Unexpected remaining time',left[m]+' min left',
        [note('Awake / sleep','Minutes','15 / '+sleep),note('Clock change','Minutes',adjustment),
          check('Minutes left',expected,left[m])],
        strips('A 60-minute mission continues through sleep. Columns are clock sources.',
          ['Source',['Wall','Awake','Elapsed']],['Time read',times],['Minutes left',left.map(t=>[t,t===expected?'ok':'fail'])]));
    }
  });

  lab({
    id:'latejoin',group:'Join-in-progress tests',question:'Why does a late player see a closed gate that everyone else opened?',
    links:[['Unity Multiplayer · Persistent state for late joiners','https://mp-docs.dl.it.unity3d.com/netcode/current/basics/networkvariable/index.html'],
      ['Epic · Remote calls and transient events','https://dev.epicgames.com/documentation/unreal-engine/remote-procedure-calls-in-unreal-engine']],
    heading:'A gate needs its current state, a chime needs its moment',
    evidence:'The server opens at ticks two and eight, closing again at five. Each opening emits one chime for players already present. A late client joins immediately after its selected tick. It should see the latest gate state without hearing historical sounds. Later events are reliable and immediate in this fixture. A snapshot of persistent properties and a replay of every event have different consequences.',
    experiment:'Join just after tick three. Compare Events only with State plus events and Replay all. At tick six the gate currently agrees on all builds, but a historical sound can still leak through.',
    controls:['Build/Events only,State plus events,Replay all','Join after/0 9/ ticks'],defaults:[0,3],
    rows:[
      ['late-state','Late-join state test','A new player needs the state resulting from past actions even when the action stream began before the connection.','Looking only at the eventual state can miss a gate that became correct after another update.','At tick three the server is open. Inspect the first client observation.','Join a second client after a persistent world change. Keep the authoritative timeline and snapshot the first usable client frame.','Check open and closed states before any later event arrives. Verify entities and their state are consistent.'],
      ['historical-events','Historical event suppression','A one-shot effect that happened before joining usually should not play while the new client reconstructs the world.','Some games intentionally replay a short history. Define which cues are still relevant to the joining player.','On Replay all, count the old chimes even when the current state is right.','Join after several door sound effects. Preserve current gate state and track one-shot event IDs separately.','Verify no historical cue plays unless the design requests it. Confirm each subsequent new opening sounds once.'],
      ['postjoin-parity','Post-join convergence test','Comparing both clients at every later tick catches temporary mismatches that disappear by the end of the run.','Equal final state cannot show whether either client experienced a stale collision or missed a sound.','With Events only, observe the mismatch from joining after tick two until the next closing update.','After joining a live game, compare the newcomer and authority across subsequent simulation ticks. Keep the same scripted world changes.','Report the first mismatch, total incorrect observations and time to converge. Include a join after the final change.']
    ],
    model(m,build,join){
      let open=false;
      const server=range(10).map(i=>{
        if([2,5,8].includes(i))open=!open;
        return open;
      });
      const old=build===2?[2,8].filter(t=>t<=join).length:0;
      let client=build!==0&&server[join];
      const seen=range(10).map(t=>{
        if(t<join)return null;
        if(t>join&&[2,5,8].includes(t))client=server[t];
        return client;
      });
      const wrong=seen.filter((s,i)=>s!=null&&s!==server[i]).length;
      const checkRow=[check('First frame',server[join]?'Open':'Shut',seen[join]?'Open':'Shut'),
        check('Old chimes',0,old),check('Incorrect ticks',0,wrong)][m];
      return report(checkRow[3]?'Selected test passed':'Late-join discrepancy',wrong+' ticks out of sync',
        [note('Client starts','After tick',join),note('Sound','Old chimes played',old),checkRow],
        strips('Open and shut states after each tick. Dashes come before the client joins.',
          ['Tick',range(10)],['Server',server.map(s=>s?'Open':'Shut')],
          ['Client',seen.map((s,i)=>s==null?'—':[s?'Open':'Shut',s===server[i]?'ok':'fail'])]));
    }
  });

  lab({
    id:'orders',group:'Sandbox order recovery',question:'Can a test order grant the same item again after the game reopens?',
    links:[['Google Play · Billing test scenarios','https://developer.android.com/google/play/billing/test'],
      ['Google Play · Purchase lifecycle','https://developer.android.com/google/play/billing/integrate'],
      ['Apple · Interrupted test purchases','https://developer.apple.com/help/app-store-connect/test-in-app-purchases/manage-sandbox-apple-account-settings']],
    heading:'One simulated order, several possible notifications',
    evidence:'There is no store connection or real payment. The synthetic order begins pending, then completes, cancels or completes while the game is closed. On resume the game queries the current state. Confirmed notifications have the same order ID each time. This fixture grants one item for a completed order, grants nothing while pending or after cancellation, and prevents duplicate delivery. Use the platform test environment for real integration checks.',
    experiment:'Choose Completed away. Compare rechecking order status with ignoring the resumed session. On Completed, replay the same notification and inspect repeated grants. Try an early grant on Canceled.',
    controls:['Build/Working,Grant early,Skip resume,Repeat grant','Order/Completed,Canceled,Completed away'],defaults:[3,0],
    rows:[
      ['pending-order','Pending entitlement test','A pending order can still be canceled. Checking the inventory before confirmation prevents an unearned grant.','A successful final flow alone cannot reveal an early temporary grant.','Choose Grant early and inspect the first quantity before the outcome arrives.','Exercise a pending transaction in the official test environment. Keep real accounts and charges out of the test.','Assert no grant while pending or after cancellation. Complete a separate test order and verify exactly one item.'],
      ['order-resume','Interrupted order recovery','An order can finish while the client is closed. Comparing inventory after resume with the confirmed order catches missed delivery.','A duplicate notification arriving later can disguise a broken resume path. Inspect the first refreshed state.','Select Completed away and Skip resume. The item appears only on a later repeat.','Use a sandbox order that completes while the game is suspended. Preserve the same test account and entitlement ID.','Verify the first refreshed state includes the item exactly once. Test a canceled order with the same interruption.'],
      ['order-idempotence','Repeated fulfillment test','Two notifications bearing one order identity should produce the same final inventory as a single successful fulfillment.','Using a product ID alone could collapse legitimate repeat purchases of a consumable. Distinguish orders.','Inspect the final two quantities after the same outcome is delivered twice.','Replay a confirmed sandbox order notification after a successful grant and a cold restart. Keep its transaction identity unchanged.','Verify the inventory changes once for that order. Confirm a second distinct valid order can still grant a second item.']
    ],
    model(m,mode,path){
      let amount=0;
      const done=new Set(),confirmed=path!==1;
      function receive(status){
        if((status==='Paid'||mode===1&&status==='Pending')&&(!done.has(1)||mode===3)){
          done.add(1);amount++;
        }
        return amount;
      }
      const outcome=confirmed?'Paid':'Cancel';
      const steps=['Pending',path===2?'Away':outcome,mode===2?'Skipped':outcome,outcome];
      const actual=steps.map(receive),expected=[0,Number(path===0),Number(confirmed),Number(confirmed)];
      const i=[0,2,3][m];
      const selected=check(['Pending items','After resume','Final count'][m],expected[i],actual[i]);
      return report(selected[3]?'Selected quantity correct':'Grant mismatch','One synthetic order',
        [note('Final outcome','Order',outcome),note('After resume','Balance',actual[2]),selected],
        strips('Pending is followed by an outcome, a resume check and a repeat.',
          ['Observed',steps],['Expected',expected],['Items',actual.map((n,j)=>[n,n===expected[j]?'ok':'fail'])]));
    }
  });
})();
