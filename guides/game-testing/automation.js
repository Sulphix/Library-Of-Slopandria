// Executable substitutes and runner policies. Every run starts with local state.
(() => {
  'use strict';
  const {lab,range,sum,ratio,note,check,report,strips,rng,shuffle,unique}=window.qaSuite;
  const retries=['Playwright · Passed, failed and flaky tests','https://playwright.dev/docs/test-retries'];
  const isolation=['pytest · Sources of flaky tests','https://docs.pytest.org/en/stable/explanation/flaky.html'];
  const nondeterminism=['Martin Fowler · Non-deterministic tests','https://martinfowler.com/articles/nonDeterminism.html'];

  lab({
    id:'substitute',group:'Test doubles',question:'How do I test offline rewards before the real inventory service is ready?',
    links:[['Martin Fowler · Test doubles','https://martinfowler.com/bliki/TestDouble.html'],
      ['Pact · Consumer and provider boundaries','https://docs.pact.io/getting_started/conceptual_overview']],
    heading:'Choose the behavior to stand in for',
    evidence:'The reward screen asks the inventory to add gems, then announces success. A stub returns a canned answer. A spy records how it was called. A mock checks agreed interactions and order. The fake stores a working balance in memory. All four use isolated, synthetic data. This fixture intentionally gives the stub a fixed success response so a repeated call can go unnoticed.',
    experiment:'Choose Sent twice. Compare what each check proves. Now choose Announce first. A correct balance and call count can still leave the message in the wrong place.',
    controls:['Build/Working,Sent twice,Wrong amount,Announce first','Reward/1 9'],defaults:[1,3],
    rows:[
      ['stub','Response stub','A preset answer makes it easy to drive the success path without the real inventory server.','The stub can return success for a repeated call or the wrong amount.','Each credit returns OK, even if it happens twice.','Replace the inventory response with a deterministic stub. Preserve the client flow and keep the live service disconnected.','Assert the success response is handled. Add a separate rejection stub and verify it never displays a success message.'],
      ['spy','Call spy','A spy records how many grants were requested and the value passed to each call.','Matching arguments alone cannot tell you when the success message appeared.','Try Announce first after inspecting the duplicate request.','Spy on the inventory boundary and invoke one reward action. Preserve its actual payload.','Assert exactly one call carrying the intended amount. Report the captured arguments on failure.'],
      ['mock','Interaction mock','An ordered expectation can catch a success message sent before the inventory was updated.','Locking down incidental call order can make harmless refactors fail.','Check whether the announcement follows the sole correct credit.','Specify only the required credit-before-announcement interaction. Keep internal helper calls unconstrained.','Verify the contract accepts the valid sequence and catches early, missing and repeated notifications.'],
      ['fake','In-memory fake','A working substitute accumulates grants so the test can inspect the resulting balance.','An in-memory store may omit actual persistence, latency and conflict behavior.','Compare the granted amount with the stored balance.','Use an isolated in-memory wallet with the same grant interface. Preserve gameplay code and start from a known balance.','Check the balance change, reset between cases and confirm the same examples against a test instance of the real store.']
    ],
    model(m,mode,n){
      const calls=[],credits=[];let balance=0,result;
      const credit=qty=>{
        calls.push('Add '+qty);credits.push(qty);
        if(m===3)balance+=qty;
        return 'OK';
      };
      const announce=()=>calls.push('Announce');
      if(mode===3)announce();
      result=credit(mode===2?n+1:n);
      if(mode===1)credit(n);
      if(mode!==3&&result==='OK')announce();
      const test=[check('Response','OK',result),check('Grant arguments',String(n),credits.join(' + ')),
        check('Ordered calls','Add '+n+' → Announce',calls.join(' → ')),check('Wallet after grant',n,balance)][m];
      return report(test[3]?'Selected check passed':'Substitute exposed a fault',credits.length+' grant calls',
        [note('Reward','Requested',n+' gems'),note('Announcement','Call number',calls.indexOf('Announce')+1),test],
        strips('The harness shows all calls. Only the chosen contract is asserted.',
          ['Required',['Add '+n,'Announce']],['Executed',calls.map((x,i)=>[x,x===['Add '+n,'Announce'][i]?'ok':'fail'])]));
    }
  });

  lab({
    id:'contract',group:'Service compatibility',question:'Can a server update break only players on an old client?',
    links:[['Pact · Conceptual overview','https://docs.pact.io/getting_started/conceptual_overview'],
      ['Pact · Versioning and verification','https://docs.pact.io/getting_started/versioning_in_the_pact_broker'],
      ['Pact · Optional data and provider states','https://docs.pact.io/recipes/optional']],
    heading:'A contract names precisely what each client consumes',
    evidence:'The old quest client reads a numeric coins field. The new one reads numeric gems. A profile picture must be null for a guest and a string for a member. Extra fields are allowed. The lab runs small local contract checks against illustrative replies. Pact uses versioned interactions and real provider verification, which this browser does not perform.',
    experiment:'Send the Gems only reply. The new client passes. Compare both deployed clients, then restore both currencies. Try Always portrait for a guest and for a member.',
    controls:['Reply/Both fields,Gems only,Text gems,Always portrait','Profile/Guest,Member'],defaults:[1,0],
    rows:[
      ['consumer-contract','Consumer contract','A client can assert the fields and types it relies on while letting the provider add unrelated fields.','A compatible shape does not guarantee a correct balance or valid entitlement.','Try Text gems. The number 3 and the string containing 3 look similar to a player.','Write representative client interactions that specify only the fields and types the current game consumes. Keep optional additions compatible.','Replay the contract against a test provider. Verify missing required fields and wrong types fail, while harmless additions pass.'],
      ['provider-state','Provider state fixtures','The same request can need different replies for a guest and a member. A known account state makes both cases reproducible.','An unrealistic account fixture can turn a valid response into an apparent failure.','Compare the portrait value after changing the profile type.','Set up isolated guest and member states before provider verification. Keep the request and authentication flow unchanged.','Check nullable and populated fields for both states. Verify the setup cannot leak from one case into the next.'],
      ['version-matrix','Deployed version matrix','Replaying the contracts of every supported game client catches removals that the newest build no longer notices.','An incomplete inventory of deployed versions leaves compatibility gaps.','Compare the old and new results on Gems only.','Verify a server candidate against the client versions still in service. Keep the supported-version policy explicit.','Produce a version-by-version result including any missing verification. Confirm the old client works before dropping a legacy field.']
    ],
    model(m,version,member){
      const response={portrait:member||version===3?'fox':null,gems:version===2?'3':3};
      if(version!==1)response.coins=3;
      const portrait=member?typeof response.portrait==='string':response.portrait===null;
      const fields=['coins','gems'],types=fields.map(k=>k in response?typeof response[k]:'missing');
      const valid=types.map(t=>t==='number'),pass=valid.map(v=>v&&portrait);
      const checks=[check('New balance type','number',types[1]),check('Portrait',member?'string':'null',response.portrait===null?'null':'string'),
        check('Supported versions',2,pass.filter(Boolean).length)][m];
      return report(checks[3]?'Selected contract met':'Incompatible response',member?'Member':'Guest',
        [note('Old client','Reads coins',pass[0]?'Compatible':'Broken'),note('New client','Reads gems',pass[1]?'Compatible':'Broken'),checks],
        strips('The two clients require different numeric fields and a matching portrait.',
          ['Field',['coins','gems','portrait']],['Received',[...fields.map((k,i)=>[types[i],valid[i]?'ok':'fail']),
            [response.portrait===null?'null':'fox',portrait?'ok':'fail']]]));
    }
  });

  lab({
    id:'fixtures',group:'Repeatable setup',question:'Why does a bad save fixture spoil the next case?',
    links:[['pytest · Parameterized cases and IDs','https://docs.pytest.org/en/stable/example/parametrize.html'],
      ['pytest · Fixtures and safe cleanup','https://docs.pytest.org/en/stable/how-to/fixtures.html'],isolation],
    heading:'Separate the case data from the setup that owns it',
    evidence:'One check adds one key to starting inventories of zero through four keys. An injected assertion aborts a case after the write. A shared save slot with ordinary cleanup can keep that key. A fresh slot per case isolates the state, while protected cleanup restores a shared slot even on failure. Aborting a whole process is outside this model.',
    experiment:'Abort case 2 with shared setup and observe the next case. Inspect the same abort with a fresh slot or protected cleanup. Put the abort last to see a residue without any later failure.',
    controls:['Abort case/1 5','Order/Ascending,Descending'],defaults:[2,0],
    rows:[
      ['parameterized-test','Parameterized examples','Running the same assertion against named input rows isolates which starting inventory produced an unexpected count.','Different data rows can still share mutable setup and cause cascading failures.','The first failure is injected. A later one indicates contamination.','Convert repeated key-count cases into a parameterized table with stable IDs. Keep the same assertion and record the starting inventory.','Compare the exact failing IDs in forward and reverse order. Distinguish the injected failure from a later contaminated case.'],
      ['fixture-scope','Per-test fixtures','Giving every case a new slot prevents unfinished work in one profile from changing the next profile.','Fresh state costs setup time. A separate lifecycle test should still exercise deliberate sharing.','The injected abort remains visible while neighboring results recover.','Create a fresh save fixture for each independent case. Preserve the starting inventory and release resources after the test.','Inject a failed assertion after a write. Verify every later case sees its intended starting state in either order.'],
      ['teardown','Guaranteed teardown','Cleanup around the action restores the shared slot even when an assertion stops a case early.','The cleanup itself may fail. A hard process exit can prevent it from running at all.','Look for a zero residue after the aborted case.','Use a fixture finalizer or a finally block to restore prior state on assertion failure. Keep the original error visible.','Abort after the write and verify cleanup, subsequent case isolation and reporting of any cleanup failure.']
    ],
    model(m,abort,reverse){
      const ids=[1,2,3,4,5];
      if(reverse)ids.reverse();
      let residue=0,dirty=0;
      const trials=ids.map(id=>{
        const start=id-1+(m===1?0:residue);
        const observed=start+1;
        if(start!==id-1)dirty++;
        residue=m!==0||id!==abort?0:1;
        return {id,start,observed,ok:observed===id&&id!==abort};
      });
      return report('Aborted case '+abort+' after adding one key',dirty+' other cases affected',
        [note('Slots','Created',m===1?5:1),note('Failed cases','By ID',trials.filter(t=>!t.ok).map(t=>t.id).join(' ')),check('Dirty starts',0,dirty),check('Slot residue',0,residue)],
        strips('Case ID equals the expected final key count. The abort is deliberate.',
          ['Case ID',ids],['Start',trials.map(t=>t.start)],['Observed',trials.map(t=>[t.id===abort?'Abort':t.observed,t.ok?'ok':'fail'])]));
    }
  });

  lab({
    id:'await',group:'Waiting for the game',question:'Why does a test miss a toast that players can see?',
    links:[['Android · Synchronizing with idle work','https://developer.android.com/training/testing/espresso/idling-resource'],
      ['Playwright · Auto-waiting and assertions','https://playwright.dev/docs/actionability'],nondeterminism],
    heading:'Did it appear, is it visible, or did it stay?',
    evidence:'The reward toast is visible from its first millisecond up to but excluding its end. The fixed delay reads only at the deadline. The polling fixture samples every 50 ms including zero. A listener registered before the action records the first appearance. The stability check needs two consecutive positive samples. These timing rules are teaching choices. Match the strategy to the player-visible requirement.',
    experiment:'At 115 ms with a 25 ms toast the notification lies between polls. Compare the event record. Set the duration to 100 ms and check when the first two positive samples occur.',
    controls:['Appears/0 300 5/ ms','Duration/10 250 5/ ms','Deadline/100 500 50/ ms'],defaults:[115,25,300],
    rows:[
      ['fixed-wait','Fixed delay','Sleeping once makes the instant of observation predictable but ties the assertion to a single time.','A late result and a toast that already disappeared look identical at the deadline.','Move the deadline past the end of a long toast.','Capture one fixed-delay baseline around a known reward. Keep the same action and log the actual visibility interval.','Run early and late completions to reveal false negatives. Replace the delay with a check for the intended condition.'],
      ['condition-wait','Predicate wait','Retrying the visibility check until a deadline can finish early on a fast build and allow extra time on a slow one.','An entire flash can fit between polls. A passing sample says nothing about how long it lasted.','Look for the first poll inside the visible interval.','Wait for the actual reward visibility predicate with a bounded timeout. Preserve the triggering input and avoid blind retries of the purchase.','Test slow, immediate and missing responses. Report the first matching sample or a timeout with the last observed state.'],
      ['event-wait','Event-based synchronization','A listener installed before the action can catch an appearance even when no later sample sees it.','A notification event does not guarantee any frame was visible to a player. A late subscription can miss the signal.','Compare the 115 ms event with the samples at 100 and 150 ms.','Subscribe before triggering the reward, match its event ID and remove the listener on completion or timeout.','Verify the immediate event is captured once. Check an unrelated signal never satisfies the wait and a missing signal times out.'],
      ['stable-wait','Consecutive observations','Requiring successive positive samples distinguishes a fleeting result from one that survives multiple observations.','The element can disappear and return between samples. A minimum display time requires measuring the full interval.','Find the second consecutive matching sample.','Require a reward panel to remain observable across successive frame checks. Keep the overall timeout fixed.','Inject one isolated positive frame followed by a stable result. Verify the isolated frame alone does not pass.']
    ],
    model(m,start,length,deadline){
      const visible=t=>start<=t&&t<start+length;
      const probes=m===0?[deadline]:m===2?(start<=deadline?[start]:[]):range(1+deadline/50).map(i=>50*i);
      const hit=probes.find((t,i)=>visible(t)&&(m!==3||i>0&&visible(probes[i-1])));
      const used=probes.filter(t=>hit==null||t<=hit);
      return report(hit==null?'No match by deadline':'First match at '+hit+' ms',used.length+' observations',
        [note('Toast','Visible in ms',start+' to '+(start+length)),note('Last observation','Elapsed',used.length?used.at(-1)+' ms':'None'),
          check('Match',true,hit!=null)],
        strips('Times are in milliseconds. Green marks observations inside the interval.',
          ['Time',probes.length?probes:['No event']],['Result',probes.length?probes.map(t=>t>(hit??deadline)?'—':visible(t)?['Yes','ok']:['No','fail']):[['Miss','fail']]]));
    }
  });

  lab({
    id:'virtual',group:'Controlled time',question:'Why does a cooldown last too long after waking the game?',
    links:[['Playwright · Clock controls','https://playwright.dev/docs/clock'],
      ['Playwright · Clock operations','https://playwright.dev/docs/api/class-clock'],nondeterminism],
    heading:'Timer callbacks and elapsed time can part company',
    evidence:'This cooldown should expire according to elapsed time, including time away. The fixture compares advancing every scheduled one-second callback with jumping ahead and delivering at most one overdue callback. These are modeled after two Playwright clock operations. The third check computes the remaining time from a deadline after the jump. Pick a different rule for an in-world timer that pauses with play.',
    experiment:'Use a five-second cooldown and advance seven seconds. Compare seven callbacks with a single late wake-up. Inspect whether a deadline-based counter reaches zero on resume.',
    controls:['Cooldown/2 10/ s','Advance/1 12/ s'],defaults:[5,7],
    rows:[
      ['clock-step','Advance scheduled time','Moving the test clock through each callback reproduces the normal countdown without a real wait.','Processing every scheduled tick can hide a bug that appears only on resume.','Each step consumes one second until the timer reaches zero.','Inject a controllable clock for the cooldown and advance through each scheduled interval. Keep the player input unchanged.','Check one tick before expiry, the exact deadline and one tick after. Confirm no duplicate activation.'],
      ['clock-jump','Jump over callbacks','A time jump can leave just one pending callback. A counter that assumes each callback means one elapsed second now runs late.','Different timer implementations handle overdue work differently. Recheck on the supported device.','Compare the single delivered callback with the total elapsed seconds.','Simulate a long sleep with only one overdue callback on return. Preserve the cooldown policy and inspect the first playable frame.','Check the remaining time against elapsed time. Repeat on actual hardware with the platform lifecycle hooks.'],
      ['deadline-check','Deadline verification','Subtracting the observed time from the expiry instant lets one wake-up account for all the missed intervals.','A pause-aware cooldown or an adjustable wall clock may need a different time source.','Change Advance across the cooldown length. Remaining time should never drop below zero.','Test the stored expiry against a controllable elapsed-time source. Preserve whether sleep counts and limit the result to nonnegative time.','Jump before, onto and past the expiry instant. Assert the correct remaining value and only one readiness notification.']
    ],
    model(m,seconds,elapsed){
      const due=range(elapsed).map(i=>i+1),ticks=m===0?due:[elapsed];
      let counter=seconds;
      const display=due.map(t=>{
        if(!ticks.includes(t))return '…';
        counter=Math.max(0,m===2?seconds-t:counter-1);
        return [counter,counter===Math.max(0,seconds-t)?'ok':'fail'];
      });
      const expected=Math.max(0,seconds-elapsed);
      return report(counter===expected?'Timer agrees with elapsed time':'Timer is late',ticks.length+' callbacks',
        [note('Rate','Once per second','While running'),note('Wake at','Elapsed',elapsed+' s'),check('Seconds left',expected,counter)],
        strips('Each column is one elapsed second. Dots mean no callback ran.',
          ['Elapsed',due],['Expected',due.map(t=>Math.max(0,seconds-t))],['Shown',display]));
    }
  });

  lab({
    id:'flakiness',group:'Retry policy',question:'Did rerunning the test actually fix the intermittent failure?',
    links:[retries,isolation,nondeterminism],
    heading:'Record every attempt on the same build',
    evidence:'One fixture fails its first few attempts and then succeeds. A retry gate stops at its first success. A history-aware gate also distinguishes a recovered test from a clean first run. A repeat campaign uses the entire budget. The quarantine example keeps recording failures outside the required suite. Quarantine needs an owner and an exit condition. None of these policies repairs the underlying defect.',
    experiment:'Set two early failures and four attempts. Compare the last result, the history and the repeat campaign. Then let all attempts fail and inspect the quarantined result.',
    controls:['Early failures/0 8','Attempt limit/1 8'],defaults:[2,4],
    rows:[
      ['retry-on-failure','Retry until success','A bounded retry can distinguish a transient failure from one that survives every attempt.','Reporting only the final attempt hides intermittent breakage. A retry can also change the environment.','The first green result stops the run, leaving later attempts unused.','Bound retries for one isolated check. Keep the build, inputs and worker setup recorded, and preserve the original failure.','Compare a persistent failure with a fail-then-pass sequence. Confirm retries stop at the limit and no failed evidence disappears.'],
      ['flaky-classification','Recovered failure label','Reading the whole history separates a first-try pass from a pass that required a retry.','A recovered label gives no root cause. The game, harness or environment may have changed.','Compare the history label after setting Early failures to zero.','Record first-attempt status and classify recovered failures separately from clean passes. Keep retries bounded.','Exercise pass, fail then pass, and exhausted retries. Verify each has a distinct report and retains its first trace.'],
      ['repeat-campaign','Repeated execution','Running all planned attempts shows outcomes after the first success and preserves the denominator.','A few correlated runs cannot establish the true failure probability.','The trial count reaches the full limit even after a pass.','Schedule a fixed number of clean repetitions with recorded order and environment. Do not stop at the first success.','Report all outcomes and identify shared state. Compare with an isolated run before interpreting any frequency.'],
      ['quarantine','Test quarantine','A quarantined case keeps generating evidence while unrelated required checks continue to gate delivery.','A forgotten exclusion can conceal a real regression indefinitely. Keep critical promises covered elsewhere.','Make every attempt fail. Compare the visible failures with their effect on the gate.','Move a known unstable noncritical case to a tracked quarantine with an owner, deadline and separate alerts. Preserve required coverage.','Prove the failed run stays visible and triggers tracking. Verify the check returns to the required gate after a demonstrated fix.']
    ],
    model(m,failures,n){
      const length=m<2?Math.min(n,failures+1):n;
      const runs=range(length).map(i=>i>=failures);
      const count=runs.filter(t=>!t).length;
      const history=!count?'Clean':count===length?'Failed':'Recovered';
      const label=[runs.at(-1)?'Final result passed':'Final result failed',history,ratio(count,n)+' failed','Quarantined'][m];
      return report(label,length+' attempts executed',
        [note('Failures','Observed',count),note('First attempt','Outcome',runs[0]?'Pass':'Fail'),note('Policy',m===3?'Required gate':'Report',m===3?'Excluded':label)],
        strips('Red is a failure. A dash means the retry policy stopped earlier.',
          ['Attempt',range(n).map(i=>i+1)],['Outcome',range(n).map(i=>i>=length?'—':runs[i]?['Pass','ok']:['Fail','fail'])]));
    }
  });

  lab({
    id:'pollution',group:'Order dependence',question:'Why does the tutorial test fail in the suite but pass on its own?',
    links:[isolation,['pytest-randomly · Ordering and reproducible seeds','https://github.com/pytest-dev/pytest-randomly'],nondeterminism],
    heading:'A prior case leaves tutorial progress behind',
    evidence:'Five tests share a profile. Clear wipes it, Skip marks the guide complete and Intro expects a first visit. Shop and Map leave it alone. A seeded shuffle changes order without changing test code. Repeating Intro alone checks dependence on an earlier case. The reducer removes one predecessor at a time while preserving the failure. It finds an irreducible witness for this example, with no global minimality guarantee.',
    experiment:'Find an order where Skip comes before Intro without Clear in between. Replay Intro alone, then remove unrelated cases from the failing prefix. Switch to fresh profiles. Seed 8 reproduces a failure.',
    controls:['Order seed/1 64','Profiles/Shared,Fresh'],defaults:[8,0],
    rows:[
      ['order-randomization','Seeded test order','Shuffling the same cases exposes a test that silently depends on which profile ran first. Saving the seed makes the order repeatable.','A passing shuffle covers only one ordering. A different worker split may still break isolation.','Trace Skip and Clear before Intro.','Shuffle the independent tutorial suite with a recorded seed and log the exact execution order. Keep the build and initial data fixed.','Reproduce a failing order twice, then compare against clean per-test profiles.'],
      ['isolated-replay','Replay in isolation','A case that passes in an empty profile after failing in a sequence points to possible interference from other tests.','The standalone replay may also change timing or parallelism. Use it to narrow the investigation.','Compare the full order with Intro in a clean profile.','Replay the failing case in a fresh worker and again after its original predecessors. Preserve the game build and inputs.','Report the full and isolated outcomes and check whether restoring the prior profile reproduces the difference.'],
      ['predecessor-reduction','Reduce a failing order','Removing irrelevant earlier cases while the failure survives produces a short reproducer for shared state.','A greedy deletion pass can miss a shorter combination. Intermittent behavior makes a single reduction unreliable.','The reduced row retains only the cases still needed to trigger the mismatch.','Reduce the failing suite prefix by replaying after each deletion. Keep a clean initial profile and the target assertion fixed.','Verify the reduced order still fails, then remove each remaining predecessor individually and confirm the failure no longer appears.']
    ],
    model(m,seed,fresh){
      const order=shuffle(['Clear','Skip','Intro','Map','Shop'],rng(Math.imul(seed,0x9e3779b1)));
      function passes(list){
        let done=false;
        for(const x of list){
          if(fresh||x==='Clear')done=false;
          if(x==='Skip')done=true;
          if(x==='Intro')return !done;
        }
      }
      const ok=passes(order);
      let replay=order.slice(0,order.indexOf('Intro')+1);
      if(m===1)replay=['Intro'];
      if(m===2&&!ok){
        for(let i=0;i<replay.length-1;){
          const smaller=replay.filter((_,k)=>k!==i);
          if(!passes(smaller))replay=smaller;else i++;
        }
      }
      const track=xs=>xs.map(t=>[t,t==='Intro'?(passes(xs)?'ok':'fail'):t==='Skip'?'warn':'off']);
      return report(ok?'Intro passed in this order':m===1?'Only the suite failed':'Intro failed after Skip','Seed '+seed,
        [note('Profile policy','Between cases',fresh?'Reset':'Carried'),check('Full suite',true,ok),check('Focused run',true,passes(replay))],
        strips('Skip marks the tutorial done. Clear restores the initial state.',
          ['Full order',track(order)],[['Through Intro','Alone',ok?'No failure':'Reduced'][m],track(replay)]));
    }
  });

  lab({
    id:'impact',group:'Change impact',question:'Which regression tests can a one-line price change affect?',
    links:[['Microsoft · Test impact analysis and fallback','https://learn.microsoft.com/en-us/azure/devops/pipelines/test/test-impact-analysis?view=azure-devops'],
      ['GraphWalker · Test models','https://graphwalker.github.io/graphwalker-rs/']],
    heading:'Follow a change to the checks that exercise it',
    evidence:'In this dependency graph, Checkout calls Price. Receipt and HUD call Checkout. Spawn calls Inventory. Each of the six tests starts at its namesake component. A stale map omits the HUD dependency. The teaching model compares its selection to the known complete graph. The conservative policy runs everything on uncertain data. Actual impact tools can use execution history and other evidence.',
    experiment:'Change Price with a current map and compare direct and transitive selection. Remove the HUD link, then enable a fallback. Check how changing Inventory affects Spawn.',
    controls:['Changed/Price,Checkout,Inventory','Map/Current,Stale'],defaults:[0,1],
    rows:[
      ['direct-selection','Direct test selection','Selecting tests attached to the edited component is fast and easy to explain.','An indirect caller can observe the change even when its own code stayed untouched.','Find the red callers missing from a Price change.','Map the changed component to its direct tests. Preserve the baseline full suite and label this selection as a quick screen.','Compare the filtered results with a complete run and identify any failures exclusive to indirect callers.'],
      ['impact-analysis','Transitive test impact','Following dependencies onward includes callers several steps away from an edit.','A stale edge can make an affected test vanish from the selection.','Select Price, then compare the HUD check on Current and Stale.','Follow dependencies from changed components to all tests that can exercise them. Keep runtime asset relationships explicit.','Inject a price regression and check direct, receipt and HUD behavior. Validate the selected set against the complete suite.'],
      ['selection-audit','Full-suite fallback','An uncertain dependency map can trigger every test, revealing what selection would have missed.','A full suite still cannot detect an unasserted bug, and forcing it constantly eliminates the time saving.','Use Stale. Even unrelated tests run as an audit.','Add an explicit complete-run policy for unknown dependencies and planned audits. Keep ordinary incremental builds selective.','Remove a dependency from a test map and verify the uncertainty triggers a full run. Compare its results with the predicted subset.']
    ],
    model(m,edit,status){
      const names=['Price','Checkout','Inventory','Receipt','HUD','Spawn'];
      const dependencies=[[0,1],[1,3],[1,4],[2,5]];
      const closure=arcs=>{
        const set=new Set([edit]);
        for(const k of set)for(const [a,b] of arcs)if(a===k)set.add(b);
        return set;
      };
      const affected=closure(dependencies);
      const predicted=closure(dependencies.filter(([a,b])=>status!==1||b!==4));
      const chosen=m===0?new Set([edit]):m===2&&status!==0?new Set(range(6)):predicted;
      const miss=[...affected].filter(i=>!chosen.has(i));
      return report(miss.length?'Impacted tests missing':'All known callers covered',chosen.size+' of 6 run',
        [note('Affected','Known graph',affected.size),note('Map prediction','Tests',predicted.size),note('Missed callers','Tests',miss.map(i=>names[i]).join(', ')||'None'),
          check('Omissions',0,miss.length)],
        strips('Each column is a test. Red marks an affected test that was skipped.',
          ['Test',names],['Known impact',names.map((_,i)=>affected.has(i)?['Yes','pick']:'No')],
          ['Selection',names.map((_,i)=>chosen.has(i)?['Run','ok']:affected.has(i)?['Miss','fail']:'Skip')]));
    }
  });

  lab({
    id:'shard',group:'Parallel execution',question:'Why does one test worker keep the others waiting?',
    links:[['CircleCI · Split by name, size or timing','https://circleci.com/docs/guides/optimize/parallelism-faster-jobs/'],
      ['GitHub · Job parallelism','https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/run-job-variations']],
    heading:'A suite ends with its slowest worker',
    evidence:'The eight letters are independent test files. The first strategy distributes names round-robin. The next two assign the heaviest estimated file to the lightest current worker, using file size or previous runtime. These are local scheduling examples, not reproductions of vendor internals. Actual wall time is the longest worker total. Setup, contention and queueing are omitted.',
    experiment:'Use three workers. Compare the longest worker total after each split. Increase the new duration of H without updating the historical estimate. Inspect the idle time waiting for the slowest worker.',
    controls:['Workers/2 4','H runtime/1 30/ min'],defaults:[3,5],
    rows:[
      ['shard-name','Name-based sharding','Sorting the files and dealing them to workers gives a stable, nearly even count of files.','A few expensive tests can land on the same worker even when every worker has the same number.','Compare file counts with the minutes beneath each worker.','Distribute independent files by stable name across workers. Keep setup isolated and record the assignment.','Verify each case runs once. Measure the longest worker and total idle time rather than comparing case counts alone.'],
      ['shard-size','Size-based sharding','A size estimate can spread large suites when no timing history exists.','File size may measure the space taken by fixtures more accurately than the time spent playing a level.','Compare the slowest worker with the assignment based on duration.','Use suite size as a documented first estimate for parallel work. Preserve all cases and separate setup costs.','Measure actual worker times and identify files whose size predicts the wrong order.'],
      ['shard-time','Timing-based sharding','Previous durations let a scheduler spread slow suites across workers and reduce the longest queue.','A new performance regression or faster machine can make old timings inaccurate.','Increase H runtime. The historical estimate for that file stays at five minutes.','Partition suites using recorded runtime on comparable agents. Preserve isolation and keep an explicit policy for unseen files.','Confirm all tests execute once and compare predicted versus measured time on the slowest worker after a timing change.']
    ],
    model(m,workers,h){
      const prior=[13,3,2,12,8,2,9,5],size=[1,6,9,3,6,5,8,3],time=prior.slice();time[7]=h;
      const costs=[range(8).map(()=>1),size,prior][m];
      const buckets=range(workers).map(()=>[]),weights=buckets.map(()=>0);
      for(const i of range(8).sort((a,b)=>costs[b]-costs[a])){
        const j=weights.indexOf(Math.min(...weights));buckets[j].push(i);weights[j]+=costs[i];
      }
      const totals=buckets.map(set=>sum(set.map(i=>time[i]))),last=Math.max(...totals),idle=workers*last-sum(time);
      return report('All eight files run once',last+' min wall time',
        [note('Slowest worker','Number',totals.indexOf(last)+1),note('Work','Worker minutes',sum(time)),note('Idle time','Worker minutes',idle)],
        strips('One column per worker. H took five minutes in the previous build.',
          ['Worker',range(workers).map(i=>'W'+(i+1))],['Files',buckets.map(xs=>xs.map(i=>'ABCDEFGH'[i]).join(' '))],
          ['Minutes',totals.map(n=>[n,n===last?'warn':'ok'])]));
    }
  });

  lab({
    id:'failfast',group:'Platform jobs',question:'Should a broken experimental port cancel testing on the main platforms?',
    links:[['GitHub · Matrix jobs and failure policies','https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/run-job-variations'],
      ['GitHub · Continue on error and fail fast','https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax']],
    heading:'Keep failures separate from canceled work',
    evidence:'Desktop, handheld and console are required platforms. The fourth port is experimental. This fixture runs jobs in parallel and cancels still-running work at the first blocking failure when fail-fast is active. Simultaneous completions count before cancellation. In the last policy an experimental failure is recorded but cannot cancel required checks. A canceled or skipped job never earns a pass.',
    experiment:'Set the experimental port failure at two minutes. Compare the three policies. Break the console too, then wait until the port finishes after every required job.',
    controls:['Port fails at/1 9/ min','Console/Pass,Fail'],defaults:[7,0],
    rows:[
      ['fail-fast','Fail fast','Stopping still-running jobs after a blocking failure frees workers for the next build.','Canceled platforms supply no verdict and may conceal a second failure.','Compare elapsed time with the number of untested platforms.','Cancel outstanding matrix jobs after the first required failure. Preserve completed results and clearly label cancellation.','Inject an early failure and verify later jobs are canceled, never reported as passed. Measure time saved and verdicts lost.'],
      ['collect-all','Collect all failures','Letting every platform finish can uncover multiple defects before the next build.','Waiting costs worker time even after a release blocker is certain.','Break Console and look for two independent failures.','Run every supported platform to completion on an investigation build. Keep all required assertions and separate job logs.','Inject failures on two platforms and verify both are visible in the summary, including the later one.'],
      ['allowed-failure','Nonblocking job','A clearly marked experimental port can report a problem while required checks continue.','Classifying a supported target as optional can let a broken build through.','Make only Port fail. Its result stays red even if the required gate passes.','Mark explicitly experimental jobs as nonblocking. Keep every supported target required and retain experimental failures.','Verify an optional failure stays visible without canceling required work. Confirm a required failure still blocks the release.']
    ],
    model(m,at,also){
      const names=['Desktop','Handheld','Console','Port'],end=[4,8,6,at],bad=[false,false,!!also,true];
      const blocking=bad.map((state,i)=>state&&(m!==2||i!==3));
      const stop=Math.min(Math.max(...end),...end.filter((n,i)=>blocking[i]&&m!==1));
      const jobs=end.map((t,i)=>t>stop?'Canceled':bad[i]?'Fail':'Pass');
      const failures=jobs.filter(t=>t==='Fail').length;
      return report(blocking.some(Boolean)?'Gate blocked':'Required jobs passed',stop+' min wall time',
        [note('Failed','Visible',failures),note('Canceled','Without verdict',jobs.filter(s=>s==='Canceled').length),note('Port role','Gate',m===2?'Optional':'Required')],
        strips('Jobs start together. Yellow marks work canceled without a result.',
          ['Platform',names],['End minute',end],['Result',jobs.map(t=>[t,t==='Fail'?'fail':t==='Pass'?'ok':'warn'])]));
    }
  });

  lab({
    id:'capture',group:'Failure artifacts',question:'Why does my saved trace show a passing retry instead of the original bug?',
    links:[['Playwright · Recording options','https://playwright.dev/docs/test-use-options'],
      ['Playwright · Trace viewer','https://playwright.dev/docs/trace-viewer'],retries],
    heading:'Capture timing determines which attempt survives',
    evidence:'A synthetic stack of test cases fails at evenly spaced positions. Every failure passes once on retry. One policy records only the retry. Another records all attempts and retains failures. The third retains every trace. The fixture uses an illustrative size per recording and reports retained storage, excluding temporary files. Actual diagnostic traces should use test data and exclude private player information.',
    experiment:'Compare the number of original failures preserved with the volume retained. Raise the frequency of failures and note how many recordings are written even when passing ones are discarded.',
    controls:['Fail every/1 8','Trace size/1 20/ MB'],defaults:[3,4],
    rows:[
      ['retry-trace','Retry trace','Recording a retry saves routine overhead and can diagnose a repeatable failure.','A passing retry can omit the precise action that broke the first run.','Every retry here passes. Check the count of preserved first failures.','Record first retries for repeatable test failures and label the attempt number. Keep the original assertion log separately.','Force a fail-then-pass sequence. Confirm the saved trace is labeled as a retry and the original failure remains visible.'],
      ['retain-failure','Retain on failure','Capturing each attempt and keeping only failed recordings preserves the original failing sequence while limiting retained files.','Recording still costs time and temporary storage on passing attempts.','Compare the written count with the retained count.','Record synthetic test attempts and retain failure artifacts after removing sensitive data. Preserve build and seed metadata.','Inject a first-run failure that passes on retry. Confirm the original failing attempt can be inspected and passing recordings are discarded.'],
      ['trace-all','Capture all attempts','Keeping a passing trace next to a failing one lets a reviewer compare the first divergent action.','Large recordings can slow the test and increase retention costs. Restrict full capture to an investigation.','Inspect the storage change when all successful attempts are kept.','Enable full tracing for a bounded reproduction with synthetic data. Label build, seed, attempt and outcome.','Compare both traces at the first divergence. Measure overhead, verify the retention limit and turn full capture off after diagnosis.']
    ],
    model(m,interval,size){
      const failed=range(8).map(i=>(i+1)%interval===0),n=failed.filter(Boolean).length;
      const recorded=m===0?n:8+n,retained=m===2?recorded:n;
      const keep=failed.map(b=>m===2||m===1&&b);
      return report('Eight cases with '+n+' retries',retained*size+' MB retained',
        [note('Recordings','Written / kept',recorded+' / '+retained),note('Retry outcome','All retries','Pass'),note('Storage','Kept',retained*size+' MB'),
          check('Original failures',n,failed.filter((v,i)=>v&&keep[i]).length)],
        strips('The final two tracks show which attempt was kept for each case.',
          ['Initial',failed.map(v=>v?['Fail','fail']:['Pass','ok'])],['Keep first',keep.map(v=>v?['Yes','pick']:'—')],
          ['Keep retry',failed.map(v=>v&&m!==1?['Yes','pick']:'—')]));
    }
  });
})();
