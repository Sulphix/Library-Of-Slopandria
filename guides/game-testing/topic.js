(() => {
  window.atlas({
    title:'Game testing & QA', chapters:[], paint:window.testingPaint, setup:window.testingTools,
    description:'Pick a failure you want to catch. Each test checks a different promise the game makes to its players.',
    scope:'Lantern Run and the traces are synthetic examples. Recheck them against a real build on target hardware.'
  });
  const g=window.guide, questions=[];
  const sources={
    logic:['NASA · Structural coverage tutorial','https://ntrs.nasa.gov/citations/20010057789'],
    observe:['OpenTelemetry · Observability primer','https://opentelemetry.io/docs/concepts/observability-primer/'],
    trace:['OpenTelemetry · Trace spans','https://opentelemetry.io/docs/concepts/signals/traces/'],
    browser:['Unity · Analytics event browser','https://docs.unity.com/en-us/analytics/events/event-browser'],
    dedup:['Snowplow · Deduplication','https://docs.snowplow.io/docs/modeling-your-data/modeling-your-data-with-dbt/package-mechanics/deduplication/'],
    forecast:['Machinations · Running simulations','https://machinations.io/learn/running-simulations'],
    charter:['TMap · Exploratory testing charter','https://www.tmap.net/sites/tmap/files/files/Exploratory%20Testing%20Charter%20Explanation%20v1.2_0.pdf'],
    ci:['GameCI · Test runner','https://game.ci/docs/github/test-runner/'],
    foundation:['ISTQB · Foundation syllabus','https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf'],
    automation:['Epic · Test automation','https://dev.epicgames.com/documentation/en-us/unreal-engine/automation-test-framework-in-unreal-engine'],
    gauntlet:['Epic · Gauntlet sessions','https://dev.epicgames.com/documentation/en-us/unreal-engine/gauntlet-automation-framework-overview-in-unreal-engine'],
    games:['ISTQB · Game testing','https://istqb.org/certifications/certified-tester-game-testing-ct-game/'],
    screenshot:['Epic · Screenshot comparison','https://dev.epicgames.com/documentation/unreal-engine/screenshot-comparison-tool-in-unreal-engine?lang=en-US'],
    hypothesis:['Hypothesis · Stateful tests','https://hypothesis.readthedocs.io/en/latest/stateful.html'],
    nist:['NIST · Combinatorial testing','https://www.nist.gov/programs-projects/automated-combinatorial-testing-software-acts'],
    mutation:['Stryker · Mutation testing','https://stryker-mutator.io/docs/'],
    lockstep:['Gaffer on Games · Deterministic lockstep','https://gafferongames.com/post/deterministic_lockstep/'],
    unity:['Unity · Edit and Play Mode','https://docs.unity3d.com/Packages/com.unity.test-framework@1.4/manual/edit-mode-vs-play-mode-tests.html'],
    load:['Grafana k6 · Load test types','https://grafana.com/docs/k6/latest/testing-guides/test-types/'],
    playwright:['Playwright · Visual comparisons','https://playwright.dev/docs/test-snapshots'],
    pseudo:['Unity · Pseudo-localization','https://docs.unity3d.com/Packages/com.unity.localization@1.5/manual/Pseudo-Localization.html'],
    steam:['Valve · Steam Playtest','https://partner.steamgames.com/doc/features/playtest'],
    deck:['Valve · Device compatibility','https://partner.steamgames.com/doc/steamdeck/compat'],
    bisect:['Git · Bisect','https://git-scm.com/docs/git-bisect'],
    crash:['Epic · Crash reporting','https://dev.epicgames.com/documentation/en-us/unreal-engine/crash-reporting-in-unreal-engine'],
    pacing:['Android · Frame pacing','https://developer.android.com/games/sdk/frame-pacing'],
    memory:['Unity · Memory snapshots','https://docs.unity3d.com/Packages/com.unity.memoryprofiler@1.1/manual/snapshots-comparison.html'],
    net:['Epic · Network emulation','https://dev.epicgames.com/documentation/en-us/unreal-engine/using-network-emulation-in-unreal-engine'],
    bots:['Automated game testing with agents','https://arxiv.org/abs/2103.15819'],
    curiosity:['Curiosity-driven playtesting coverage','https://arxiv.org/abs/2103.13798'],
    interview:['Games User Research · Unbiased interviews','https://gamesuserresearch.com/how-to-run-unbiased-player-interviews/'],
    cloud:['Valve · Steam Cloud','https://partner.steamgames.com/doc/features/cloud'],
    captions:['Xbox · Captions','https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/104'],
    physics:['Godot · Physics interpolation','https://docs.godotengine.org/en/4.6/tutorials/physics/interpolation/using_physics_interpolation.html'],
    meta:['IEEE · Selecting metamorphic relations','https://ieeexplore.ieee.org/document/4020110/'],
    flaky:['pytest · Flaky tests','https://docs.pytest.org/en/stable/explanation/flaky.html'],
    analytics:['Unity · Funnels','https://docs.unity.com/en-us/analytics/funnels/create-funnels'],
    ab:['PlayFab · Experiments','https://learn.microsoft.com/en-us/gaming/playfab/live-service-management/game-configuration/experiments/quickstart'],
    console:['Xbox · Common certification failures','https://learn.microsoft.com/en-us/gaming/gdk/docs/store/policies/console/console-topfailingtestcases?view=gdk-2510'],
    timestep:['Gaffer on Games · Simulation steps','https://gafferongames.com/post/fix_your_timestep/'],
    input:['Unity · Input testing','https://docs.unity3d.com/Packages/com.unity.inputsystem@1.10/manual/Testing.html'],
    events:['Unity · Input events','https://docs.unity3d.com/Packages/com.unity.inputsystem@1.10/manual/Events.html'],
    audio:['Epic · Audio Insights','https://dev.epicgames.com/documentation/en-us/unreal-engine/audio-insights-in-unreal-engine'],
    atomic:['SQLite · Atomic commit','https://www.sqlite.org/atomiccommit.html'],
    store:['Valve · Testing on Steam','https://partner.steamgames.com/doc/store/testing'],
    contrast:['W3C · Minimum text contrast','https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html'],
    matrix:['GitHub · Job matrices','https://docs.github.com/en/actions/using-jobs/using-a-matrix-for-your-jobs'],
    focus:['Xbox · UI navigation','https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112'],
    life:['Android · Activity lifecycle','https://developer.android.com/guide/components/activities/activity-lifecycle'],
    research:['Games User Research · Playtesting','https://gamesuserresearch.com/what-do-we-mean-by-playtesting/'],
    power:['Android · Power efficiency','https://developer.android.com/games/optimize/power'],
    profile:['Unity · Profiling a player','https://docs.unity3d.com/2020.1/Documentation/Manual/profiler-profiling-applications.html']
  };
  function lab(key,group,question,refs,heading,evidence,experiment,controls,defaults,lessons){
    const rows=lessons.map(([id,title,...text],i)=>[id,title,[i,...defaults],...text]);
    const topics=g.add({group,controls:['Test/'+rows.map(r=>r[1]).join(','),...controls],
      links:refs.split(' ').map(k=>sources[k]),heading,evidence,experiment,rows,variants:true});
    for(const t of topics)t.lab=key;
    questions.push([topics[0].id,question]);
  }

  lab('run','Reproduce a bug','How can I test my game for bugs before release?','games foundation automation',
    'One key should survive a reload',
    'The gate needs the key from the path. The broken build forgets it on load. The duplicate build adds the saved key to the live inventory. Both can pass a launch check. Confirmation repeats the original failure after a fix. Regression checks look for collateral damage.',
    'Run the broken build through Reload and Open gate. Repeat on Fixed with identical inputs. Try two reloads and verify one key and an open exit.',
    ['Build/Broken restore,Fixed,Duplicate key','Step/0 6'],[0,6],[
      ['smoke','Smoke testing','A quick boot and movement check catches builds too broken for a longer session.','The gate can be impossible to open even when movement passes.','Run the smoke check, then switch Test to Bug reproduction.','Add a fast launch, spawn and movement check to the packaged build. Keep the existing level and flag the first failed action.'],
      ['walkthrough','Happy path','Walking straight to the exit checks whether the ordinary quest flow works.','Skipping a checkpoint reload hides a missing key.','Watch the Walk tile. This route never reads the save.','Automate a fresh run from spawn to the exit without debug skips. Assert the item count, gate and finish event.'],
      ['reproduce','Bug reproduction','Repeat the same steps from a known start. Here the key vanishes on reload, one action before the gate blocks you.','A late screenshot shows the closed gate but misses when inventory changed.','Restart and advance one action at a time. Compare the key count at Save and Reload.','Reproduce the stuck gate from a fresh slot. Preserve the failing build and input order. Record inventory before and after reload and the first unexpected state.'],
      ['confirmation','Confirmation testing','Replaying the failing route against the patch checks whether the original bug is gone.','One successful replay says little about neighboring routes or intermittent faults.','Switch to Fixed and compare the original outcome with the new route.','Keep the failing checkpoint as a fixture. Show a failure on the old build and a pass on the patch using the same inputs.'],
      ['regression','Regression testing','Nearby routes expose side effects. Loading twice should still leave exactly one key.','A suite can stay green while an untested branch breaks.','Choose Duplicate key. The exit works even though the count is wrong.','Add direct, single-load and repeated-load regression cases. Keep the existing save format. Assert exactly one key and a reachable exit.']
    ]);

  lab('shop','Choose a test level','Why does the shop pass tests when the lamp is missing?','foundation unity gauntlet',
    'Trace a purchase through the game',
    'The price rule accepts five coins. A receipt should debit the wallet, grant a lamp and update the HUD. A player can light the lamp even when the counter is wrong. These are sample contracts for one purchase.',
    'Start at five coins with a lost receipt. Move from rule to full purchase. Hide only the HUD update and compare the acceptance criterion.',
    ['Coins/0 10','Fault/None,Lost receipt,Stale HUD'],[5,1],[
      ['unit','Unit test','Checking a price rule alone makes failures cheap to isolate.','A correct price cannot guarantee delivery.','Cross from four to five coins and watch affordability.','Test the production price function in isolation. Keep prices unchanged. Assert both sides of the purchase threshold.'],
      ['integration','Integration test','Testing the wallet and inventory together catches a paid purchase with no delivery.','A correct inventory can still display a stale value.','Inspect the debit and the item count together.','Exercise the real wallet and inventory boundary with a test profile. Verify debit and grant together or neither.'],
      ['end-to-end','End-to-end test','A full purchase checks the visible result and whether the item works in play.','A failure along a long path needs logs to locate the broken link.','Compare the HUD with the ability to light the lamp.','Drive the packaged game through the shop using normal input. Keep the real scene loaded. Check wallet, inventory, HUD and item use.'],
      ['acceptance','Acceptance test','A specific player goal gives a release decision a clear pass condition.','A narrow goal like using the lamp can overlook a wrong price display.','Select Stale HUD and compare with End-to-end test.','Write acceptance cases for using a purchased lamp. Preserve the player rules. Verify successful use and the unaffordable case with the designer.']
    ]);

  lab('bounds','Edge cases','Which inventory values should I try first?','foundation games',
    'Spend a few tests on the edges',
    'An empty bag accepts whole quantities from one through its limit. The faulty comparison excludes the limit. A decision table crosses conditions, so a valid quantity also gets tested against a full bag.',
    'Keep the limit constant. Compare representative samples with the two neighbors of the maximum. Repeat with no space left.',
    ['Limit/3 20','Bag/Space available,Full'],[8,0],[
      ['partitions','Equivalence partitions','One sample from each group of similar inputs cuts down repeated work.','An ordinary valid amount hides a mistake at the maximum.','Find the sample inside the allowed range.','Partition pickup quantities into invalid, allowed and too large. Keep capacity fixed. Verify a representative of each group.'],
      ['boundaries','Boundary values','The last valid amount catches a strict comparison where equality should pass.','Checking the upper edge leaves the minimum and other conditions open.','Look at the row equal to the limit.','Test one below, at and above both stack limits. Preserve capacity rules. Assert the accepted amount and remainder.'],
      ['negative','Negative testing','Invalid quantities reveal whether rejected actions leave state intact.','Rejecting a bad value alone cannot show whether the wallet changed.','Try zero, a negative number, a fraction and an oversized stack.','Submit invalid item counts in a test save. Preserve valid behavior. Verify a useful error and no inventory changes.'],
      ['decision','Decision table','Crossing quantity with available space exposes rules that mask one another.','A table misses time order, such as a bag filling during a trade.','Compare the two rows at the limit across both bag states.','Build a table of valid amounts and bag occupancy. Preserve stack limits. Assert both outcomes for every feasible combination.']
    ]);

  lab('generate','Generated cases','How do I find a tiny example of a rare reward bug?','hypothesis meta foundation',
    'Use a rule to judge generated inputs',
    'The fixture pays one extra coin on awards of ten or more. A seeded generator samples amounts from 1 to 30. The reference pays exactly the requested amount. Splitting an award should preserve its total here. Some pairs of wrong answers still agree.',
    'Keep the seed fixed and increase the draws. Save a failing award, reduce it, then replay both the original and the reduced case.',
    ['Seed/1 99','Draws/1 50'],[17,20],[
      ['property','Property-based testing','An invariant checks a promise across many generated examples. Here every grant must conserve coins.','A generator can miss important inputs and a weak rule can miss a bug.','Red bars violate conservation. Reduce Draws to see sampling risk.','Generate seeded reward sequences. Preserve valid actions. Check conservation after each step and record the failing seed and input.'],
      ['shrink','Counterexample shrinking','Reducing a failing amount until the error disappears isolates the first bad value in this range.','A local reduction can stop early when failures are scattered.','Compare the first suspect with the reduced input.','Shrink a failing reward case by removing steps and reducing amounts. Keep the same failure and rerun the minimal trace.'],
      ['metamorphic','Metamorphic testing','A whole award and two parts should agree even without a known final total.','Rounding or intended bulk bonuses can invalidate that relation.','Compare split and whole. A match can hide the same extra coin on both sides.','Check whether splitting an award preserves the total. Keep the same starting wallet and exclude intentional bonuses. Report both traces when they differ.'],
      ['differential','Differential testing','Two implementations fed identical inputs expose disagreements quickly.','Shared mistakes can make two wrong implementations agree.','The reference grants exactly the requested number of coins.','Replay the same generated amounts through a simple reference and the production wallet. Preserve seed and ordering. Report the first divergent balance.']
    ]);

  lab('coverage','Test suite quality','Can every line run while my tests miss a bug?','foundation mutation flaky',
    'A test can execute a rule without checking its edge',
    'The rule allows a purchase at five. The mutant replaces greater-than-or-equal with greater-than. Both outcomes of the original rule can run without any test detecting the change. The isolation example leaves a used wallet dirty after a purchase.',
    'Start with three and seven. Compare branch coverage to mutation detection. Add five and reverse the order to look for leftover state.',
    ['Cases/Below,Both sides,Include equality','Order/Forward,Reverse'],[1,0],[
      ['statement','Statement coverage','An execution trace tells you whether a line ran at all.','A line can run without a single useful assertion.','The price rule runs even in the smallest suite.','Collect statement coverage for the shop logic without changing it. Identify unexecuted statements and add outcome assertions.'],
      ['branch','Branch coverage','Forcing both answers checks that tests reach both sides of a choice.','A true and a false result can both miss equality.','Try Both sides and compare with Mutation testing.','Exercise success and denial for the unchanged price rule. Verify both transitions and report any untested branch.'],
      ['mutation','Mutation testing','A small deliberate mistake tests whether an assertion would catch it.','Some mutations leave behavior unchanged for every valid input.','Add equality to catch the altered comparison.','Change one boundary comparison only in a disposable test copy. Confirm a test fails and rerun against the original.'],
      ['isolation','Test isolation','Changing order exposes a previous run that left bought items or spent coins behind.','Two orders cannot expose every dependency.','Reverse the two cases. Buying first dirties the next start.','Run purchase cases alone and in shuffled order. Reset fixtures between runs. Keep random seeds and compare starting balances.']
    ]);

  lab('maze','Procedural levels and bots','Can a generated map trap the player?','bots curiosity hypothesis',
    'Distinguish a missing path from an unlucky walk',
    'The same seed builds a four-neighbor grid. Breadth-first search expands one reachable tile per step. Walkers take one move per step. The novelty rule prefers unseen neighbors. It illustrates an exploration incentive with no trained model.',
    'Hold the seed fixed and raise the budget to 100. Compare a walker with a complete search. Save any unreachable seed and try it with actual movement rules.',
    ['Seed/1 99','Steps/1 100'],[12,40],[
      ['reachability','Reachability test','Visiting every reachable tile can prove whether this grid has a path to the exit.','Keys, one-way doors and jump limits require a richer state than position alone.','Raise Steps until the exit is reached or the frontier empties.','Sweep level seeds using legal movement. Preserve the generator. Save failed seeds and show reachable tiles, locked states and the path if found.'],
      ['random-bot','Random walk bot','Random legal moves exercise routes a scripted walkthrough might skip.','Running out of moves leaves the map unresolved.','Compare the tiles visited with the same budget in a directed search.','Run seeded random legal actions in a test build. Keep movement limits. Record visited states, stalls and replayable traces.'],
      ['novelty','Novelty-guided bot','Preferring new tiles reduces immediate backtracking and can reveal unexplored rooms.','Novelty can lead away from the goal and says little about fun.','Watch the explored area grow as you increase Steps.','Compare a novelty-seeking bot with random actions on identical maps and budgets. Report new states, goal completion and stuck paths separately.']
    ]);

  lab('tick','Physics and replay','Why does a fast object sometimes pass through a wall?','timestep physics lockstep',
    'Change the simulation step independently of drawing',
    'A point moves at constant speed past a wall from 49 through 51. A sampled check looks only at positions. A swept check inspects the interval. The replay example rounds distance each tick and compares with a 60 Hz reference. Actual simulations also depend on inputs, math, order and random state.',
    'At 120 units per second try 10 Hz, then 60 Hz. Compare sampled and swept hits. For replay, change speed by one and compare final positions.',
    ['Tick rate/10 120 5/ Hz','Speed/60 180/ units per second'],[10,120],[
      ['tunneling','Collision tunneling','A fast object can cross a thin wall between two sampled positions.','More ticks reduce gaps but cost more simulation time.','Find the red step that jumped over the wall.','Fire at a thin wall over several tick rates. Preserve geometry and speed. Record the first missed collision with positions and tick times.'],
      ['sweep','Swept collision test','Checking the segment between positions detects a wall even if neither endpoint is inside it.','A straight sweep misses curved motion and shape rotation.','Keep the same samples and compare Wall hit.','Add a collision regression using a sweep as the expected result. Keep the trajectory fixed. Verify the hit at low and high tick rates.'],
      ['replay','Replay divergence','Tiny rounding errors can accumulate when the same motion is split into different steps.','Matching final positions can hide earlier differences.','Compare the rounded run with the exact reference after one second.','Record tick inputs, build, seed and starting state. Replay twice at a fixed simulation rate with different rendering rates. Find the first divergent state hash.']
    ]);

  lab('save','Save integrity','Will players lose progress during an update or a crash?','atomic cloud life console',
    'Check the last durable checkpoint',
    'A v1 key field was renamed in v2. Reading with the new name alone loses it. The write examples stop at different points while replacing an old slot. The cloud example assumes an independent remote edit after a shared base. Its policy asks for conflict resolution when both sides commit.',
    'Try an old slot with and without migration. Stop mid-write and compare overwrite against staged replacement. Verify recovery after a fresh process starts.',
    ['Stop/Before write,Mid-write,After commit','Source/Old v1,Current v2'],[1,0],[
      ['roundtrip','Save round trip','Writing and reading back a slot exposes forgotten fields.','A current build can read its own slots and still lose old progress.','Switch to Old v1. The reader only knows the new field.','Round-trip a test save through disk and a clean launch. Preserve the source slot. Compare quests, inventory and spawn point.'],
      ['migration','Save migration','Translating the old key field before loading preserves progress across versions.','One old fixture cannot cover every shipped schema.','Compare the v1 result against a plain read.','Load copies of saves from every supported version. Keep originals intact. Verify the migrated state after another save and reload.'],
      ['interrupt','Interrupted write','Stopping midway exposes a partially overwritten slot that no longer contains a complete checkpoint.','Simulating a stop cannot establish how a real filesystem survives power loss.','Move Stop through all three points and look for Torn.','Inject interruptions into a disposable save during each write phase. Preserve user data. Restart and check whether either complete checkpoint survives.'],
      ['atomic','Atomic replacement','Staging a complete new copy keeps the previous slot available until commit.','Durability also depends on the platform and its flush guarantees.','Stop before commit and look for the old slot.','Test the platform save API at each commit boundary on disposable data. Verify recovery of one complete version with no mixed fields.'],
      ['cloud','Cloud conflict','Two independent edits need an explicit resolution policy to avoid silent progress loss.','A timestamp alone can mislead when device clocks differ.','Commit locally while the remote copy has already changed.','Edit copies of a test profile on two offline devices. Reconnect in both orders. Preserve both versions and verify the intended conflict flow.']
    ]);

  lab('net','Multiplayer faults','Does the game recover when packets arrive late or disappear?','net gauntlet',
    'Recreate a bad connection on purpose',
    'Eight events leave 50 ms apart. Jitter adds 90 ms to alternate packets. There are no retransmissions. A separate reliable full snapshot contains eight events in the recovery example. The 100 ms limit is an illustrative one-way budget.',
    'Keep the same packet stream. Add delay, vary the arrival order, drop one event and compare the last local count to the authoritative snapshot.',
    ['Delay/10 250 10/ ms','Drop packet/0 8//Zero keeps every packet.'],[80,4],[
      ['latency','Latency simulation','Adding transit time reveals how long feedback takes to reach the other player.','A constant one-way delay leaves jitter and return traffic out.','Push the first event past the 100 ms line.','Emulate latency on a private game session. Keep the same input trace. Measure local response, server confirmation and remote visibility separately.'],
      ['jitter','Jitter and reordering','Uneven delays let a newer update arrive before an older one.','This alternating pattern cannot represent every network.','Compare the late packet count with steady latency.','Vary transit times while preserving send order. Record sequence numbers and verify delayed updates cannot undo newer state.'],
      ['loss','Packet loss','Removing one event reveals state that depends on every update arriving.','Reliable delivery can turn loss into delay instead.','Change Drop packet from zero to any event.','Drop selected updates in a private test session. Keep server state authoritative. Check final inventory and position on all clients.'],
      ['resync','Reconnect and resync','Replacing an incomplete event count with a complete snapshot restores agreement.','The model assumes the snapshot arrives and ignores newer in-flight actions.','Compare arrivals with the count after full sync.','Disconnect mid-reward and reconnect to the same test session. Preserve completed progress. Verify a fresh snapshot and exactly one reward.']
    ]);

  lab('frames','Frame performance','Why does a smooth average still feel choppy?','pacing profile',
    'Compare the slowest frames with the target',
    'A frame at 60 fps has about 16.67 ms. The synthetic pipeline takes the slower of two overlapping stages. One CPU spike occurs at frame 65. The chart uses nearest-rank percentiles. Actual presentation timing includes queues, display sync and scheduling.',
    'At 60 fps increase Hitch. Compare mean, p95 and worst frame. Inspect both stage peaks before profiling a repeatable scene on the target device.',
    ['Target/30 120 15/ fps','Hitch/0 90/ ms'],[60,44],[
      ['budget','Frame time budget','A time budget gives every frame a deadline. An average can hide a single long pause.','Regular work times do not guarantee evenly spaced presentation.','Compare the average with the red spike at frame 65.','Capture frame times on a fixed camera path after warm-up. Keep resolution fixed. Report missed deadlines, worst frames and presentation pacing.'],
      ['percentile','Frame time percentiles','The 95th percentile shows a slow frame near the tail of the distribution.','A single severe hitch in 100 frames can leave p95 unchanged.','Raise Hitch and watch the maximum move while p95 stays put.','Report p50, p95, p99, maximum and hitch counts for the same route. Preserve raw timestamps and sample size.'],
      ['cpu','CPU profiling','A CPU trace locates a slow simulation or submission step.','A long CPU frame can include time waiting for the GPU.','Compare the CPU peak with the budget line.','Profile the same level and input recording on target hardware. Preserve visual settings. Separate CPU work from waits around the slow frame.'],
      ['gpu','GPU profiling','GPU timing separates expensive rendering from a simulation stall.','A GPU pass time alone misses presentation and CPU stalls.','Change Target to tighten the deadline for the same scene.','Measure GPU passes on a reproducible frame. Hold the camera fixed. Vary resolution alone and compare GPU time with CPU time.']
    ]);

  lab('endurance','Long sessions','Does the game get slower every time I reload?','memory power profile',
    'Return to the same scene repeatedly',
    'Each cycle loads and unloads a level. The cache example adds 5 MB for each of the first three visits. Retention adds a constant amount per visit. The thermal example uses an invented slowdown curve after five loops. No sensor is read.',
    'Set Growth to zero and inspect the cache plateau. Raise it and compare late snapshots. For a real soak, log device temperatures and frame times over a fixed route.',
    ['Loops/2 50','Growth/0 10//MB per loop for memory or 0.2 ms per loop for slowdown.'],[20,3],[
      ['leak','Memory leak testing','Repeated returns to the same state make steadily retained memory easier to spot.','Growth alone cannot tell a leak from a pool or a live reference.','Compare start and end memory against the 128 MB example budget.','Cycle the same level and return to the lobby. Take comparable snapshots after cleanup. Identify growing object counts and retention paths.'],
      ['cache','Cache warm-up','A cache can grow during the first few visits and then settle.','A short sample can make a plateau look like a leak.','Set Growth to zero and extend the run beyond three visits.','Measure cold and warm runs with identical assets. Preserve cache policy. Check for a plateau after repeated unloads.'],
      ['thermal','Thermal soak','Sustained play can expose missed frame deadlines after a device warms up.','A slowdown curve cannot diagnose heat without hardware readings.','Extend the run past five loops. Compare against 16.67 ms.','Repeat a fixed workload on the target device. Log frame time, power mode and thermal state from cold start through sustained play.']
    ]);

  lab('load','Server capacity','Can the server recover after a launch rush?','load',
    'Watch the queue after traffic drops',
    'One active user sends one request each second in this fixture. Demand uses 60% of the user count, a ramp, a one-second double burst or a constant full count. Each second the server drains up to its capacity. The 24-second trace compresses the idea of a long run.',
    'Set users and capacity to 100. Compare peak and remaining backlog for each traffic pattern. Lower capacity and check whether the queue drains.',
    ['Users/20 200 10','Capacity/20 200 10/ per second'],[100,100],[
      ['load','Load test','Expected traffic checks whether normal demand fits inside the service budget.','A zero queue can still hide slow individual requests.','Find the first capacity that handles 60 percent of the users.','Use an isolated test server with representative traffic. Keep the build fixed. Measure throughput, errors and tail latency against agreed budgets.'],
      ['stress','Stress test','Increasing demand past capacity shows when a queue begins to grow.','A simple rate model misses real bottlenecks such as database contention.','Find where the ramp outruns service.','Ramp a private staging workload within a safe ceiling. Preserve production isolation. Record the first missed service target and recovery after cooldown.'],
      ['spike','Spike test','A sudden burst tests how quickly spare capacity clears queued work.','A rapid recovery can still be too late for matchmaking deadlines.','Follow the queue down after the burst.','Send a bounded join burst to staging. Keep the same region and resource limits. Measure peak wait, timeouts and time to recover.'],
      ['soak','Server soak','Steady demand makes small deficits accumulate over time.','A short queue model cannot uncover a real overnight resource leak.','Set demand just above capacity and inspect the end of the run.','Hold a private test server near expected load for an extended run. Chart memory, queue depth, tail latency and errors at regular intervals.']
    ]);

  lab('pixels','Visual regression','Did a rendering change move my character or just change the tint?','screenshot playwright',
    'Compare the same pixels under controlled conditions',
    'The approved image and candidate are generated grayscale sprites. The candidate changes brightness by eight, updates four clock pixels and optionally moves the sprite. A pixel fails when its absolute difference exceeds the threshold. Amber means ignored.',
    'Set Shift to zero and Tolerance to eight. Mask only the clock. Move the sprite one pixel and verify that the remaining differences are real.',
    ['Shift/0 4/ px','Tolerance/0 180'],[1,8],[
      ['snapshot','Screenshot regression','A fixed baseline exposes a changed outline, misplaced HUD or missing asset.','Different fonts, drivers or animation times can produce noisy comparisons.','Inspect the red difference pixels with no shift.','Capture the same scene, render backend, resolution, camera and tick. Compare to a reviewed baseline and attach the diff before approving updates.'],
      ['tolerance','Pixel tolerance','Ignoring small brightness changes keeps a tiny tint difference from dominating the report.','Too much tolerance hides missing details.','Raise tolerance past eight, then inspect the silhouette.','Calibrate a pixel threshold using repeated unchanged captures. Keep the baseline fixed. Verify that a deliberate one-pixel shift still fails.'],
      ['mask','Region masking','Ignoring only the changing clock keeps the stable sprite under test.','A masked region can hide a genuine defect inside it.','Watch the upper-left clock turn amber.','Mask only known dynamic pixels in a screenshot test. Preserve the rest of the HUD. Verify movement still fails and test the clock separately.']
    ]);

  lab('inputs','Input timing','Why do quick taps fail and long presses jump twice?','input events',
    'Replay one button press at different times',
    'The simulation polls every 16 ms including time zero. The press covers its start and excludes its release. The event example assumes a press and release arrive in order. Dots show polling instants.',
    'Start a six-millisecond tap at 3 ms, then at 14 ms. Extend the hold to 40 ms and check for exactly one jump.',
    ['Start/0 30/ ms','Hold/1 50/ ms'],[3,6],[
      ['polling','Button polling','Sampling the held state can miss a tap that fits between two frames.','A long hold can fire once per poll.','Move the press until it crosses a sample dot.','Replay taps at several offsets within a frame. Keep the jump binding fixed. Check missed and duplicate activations at multiple frame rates.'],
      ['edge','Rising edge test','Comparing consecutive samples fires once when a held button first becomes visible.','A press and release between samples remain invisible.','Lengthen Hold and compare jump counts with Button polling.','Hold jump across multiple updates. Preserve repeated presses as separate inputs. Assert one jump per rising edge and rearming on release.'],
      ['event','Input event replay','An ordered event queue can preserve a short press between updates.','Lost focus or device changes can still interrupt delivery.','Try a press with no sample dots on it.','Replay timestamped input events through the real binding layer. Keep device mapping fixed. Verify one action per tap and no stuck action after focus loss.']
    ]);

  lab('access','Localization and readability','Will translated text stay visible and readable?','pseudo contrast deck',
    'Stress the text box before translation arrives',
    'Extra dots simulate expansion in a monospaced box. Real pseudo-locales can also expose missing glyphs, hard-coded strings and direction errors. The contrast example computes relative luminance against white and uses the WCAG normal-text reference of 4.5 to 1.',
    'Add five characters and compare one line to two. Raise the gray value to reduce contrast. Recheck with actual translations and moving backgrounds.',
    ['Extra characters/0 30','Gray/16 225'],[9,105],[
      ['pseudo','Pseudo-localization','Expanding a string reveals clipping before real translations arrive.','Padding cannot test meaning, shaping or right-to-left order.','Count the characters past the 20-character box.','Run expanded, accented and right-to-left pseudo-locales. Preserve placeholders. Verify no clipping and inspect real translations at the smallest supported size.'],
      ['wrap','Text reflow','A second line rescues a longer message within a fixed width.','The extra line can cover controls or still overflow at larger sizes.','Push the message beyond 40 characters.','Check translated prompts at supported font scales. Preserve reading order and buttons. Verify both width and height after wrapping.'],
      ['contrast','Contrast check','Measuring foreground against background exposes faint instructions.','A flat swatch misses changing scenery, glare and small type.','Raise Gray until the contrast reading falls below the example target.','Measure HUD text against the brightest and darkest gameplay frames. Preserve the palette where possible. Retest against the chosen accessibility target.']
    ]);

  lab('sound','Audio and captions','Can players follow a cue in a crowded scene or with audio off?','audio captions',
    'Trace the cue across audio and text',
    'The dialogue requests the last of four equal-priority voice slots. The example drops it if all slots are occupied. Its caption targets 250 ms and the hazard begins 100 ms later. The timing window is a teaching choice. This trace is silent.',
    'Request a fifth voice, then delay the caption by 150 ms. Compare voice delivery, caption timing and whether the warning arrives before the hazard.',
    ['Offset/-200 200 10/ ms','Voices/1 8'],[150,5],[
      ['voices','Voice limit test','Overlapping sounds can exhaust available voices and silence a line.','Real mixers may prioritize, virtualize or steal voices differently.','Lower Voices to four and watch the dialogue lane.','Trigger overlapping effects around a critical line. Keep mixer settings fixed. Inspect voice allocation, audibility and missing dialogue.'],
      ['captions','Caption sync','Comparing timestamps exposes captions that drift away from their cues.','Timing alone says nothing about accuracy or reading speed.','Move the caption start relative to the gold cue marker.','Capture dialogue and captions on the same timeline. Preserve playback speed. Check onset, duration, speaker identity and meaningful sound cues.'],
      ['muted','Sound-off test','A visible warning can preserve reaction time for players who cannot hear the cue.','Appearing at the deadline leaves no time to act.','Compare the caption start to the red hazard.','Play a hazard sequence with audio muted. Preserve difficulty. Verify that direction, meaning and enough reaction time remain available visually.']
    ]);

  lab('matrix','Device compatibility','Which platform combinations can I afford to test?','nist matrix deck',
    'Count combinations instead of counting devices',
    'Three binary factors give eight configurations. The four-case covering array includes all twelve two-factor value pairs when complete. The fault requires one exact triple. A job matrix schedules combinations, while real hardware still needs device checks.',
    'Select fault 7 and allow eight runs. Compare two extremes, four pairwise cases and all eight triples. Change the fault to 6 and repeat.',
    ['Run limit/1 8','Fault ID/0 7'],[8,7],[
      ['extremes','Configuration sampling','Two opposite setups exercise every individual option quickly.','Combinations between those extremes stay untested.','Inspect how many pairs the two filled tiles cover.','Pick a small device smoke suite spanning supported operating systems, input and graphics modes. Record all missing combinations.'],
      ['pairwise','Pairwise testing','A covering array can test every pair of options in fewer runs than the full matrix.','A fault requiring three settings can escape complete pair coverage.','Reach 12 pairs and look for the outlined tile.','Generate pairwise cases constrained to supported configurations. Verify pair coverage and add known risky triples explicitly.'],
      ['matrix','Full test matrix','Trying every listed combination exposes faults specific to one exact setup.','The matrix grows quickly and omits unlisted dimensions like drivers.','Raise Run limit until every tile is filled.','Run the same checkpoint on every supported combination in the chosen matrix. Preserve the build and fixtures. Report failures with exact device details.']
    ]);

  lab('session','Suspend and platform checks','What breaks after sleep or switching controllers and accounts?','life console focus store',
    'Return to the right state for the right person',
    'Player A suspends in a menu and owns an add-on. B has a separate profile without the add-on. The fixture injects one fault at a time. Actual resume, offline ownership and account policies vary by platform. Check current requirements for the release target.',
    'Resume with B and inject each fault. Check scene, focus, active profile and ownership separately. Repeat with A as a control.',
    ['Fault/Lost scene,Lost focus,Wrong profile,Stale add-on','Resume as/A,B'],[2,1],[
      ['resume','Suspend and resume','Interrupting play catches state that only survived in memory.','Returning from sleep can differ from a process restart.','Choose Lost scene and check where the game resumes.','Suspend during play, saving and menus on the target device. Preserve existing profiles. Test both warm resume and a cold restart.'],
      ['focus','Controller focus recovery','Reconnecting a controller should leave a reachable action selected.','Visible focus alone cannot prove every action works without a pointer.','Inject Lost focus. Check the first selected control.','Unplug and rebind a controller while paused. Keep custom mappings. Verify visible focus and a complete return path using only the controller.'],
      ['profile','Account switching','Checking the active profile before continuing prevents loading someone else’s progress.','One local switch omits guests and simultaneous sign-ins.','Switch to B with Wrong profile selected.','Use isolated test profiles with distinct saves. Switch during suspend. Verify the correct slot, settings and identity before continuing.'],
      ['entitlements','Add-on ownership','Refreshing ownership after a switch catches cached access from the previous profile.','Sharing and offline rights depend on storefront policy.','Choose Stale add-on and compare players A and B.','Use approved store test accounts with and without the add-on. Verify install, ownership refresh, offline behavior and safe loading without optional content.']
    ]);

  lab('people','Human playtesting','Can a new player understand the goal without help?','research interview steam',
    'Observe the first attempt before asking why',
    'The illustrative group of twenty uses fixed solo completion rates of 40% for new players and 90% for veterans, rounded down. Help converts up to the selected number of stalls per group. These invented rates illustrate bias. For real sessions, obtain consent, use neutral tasks and separate observation from interpretation.',
    'Keep the sample unchanged and add hints. Compare independent and assisted finishes. Change the audience mix, then plan one neutral follow-up question.',
    ['New players/0 20','Helped per group/0 10'],[12,3],[
      ['unmoderated','Unassisted playtest','Watching the first attempt without hints shows which clues players discover alone.','A stalled player may have misunderstood the task itself.','Set help to zero. Compare first attempts across groups.','Give first-time players a goal without naming the controls. Preserve onboarding. Record first actions, stalls and unassisted completion with consent.'],
      ['moderated','Moderated playtest','A facilitator can probe confusion after the first attempt and record when help was needed.','A hint can inflate completion if assisted results are pooled with solo ones.','Raise help while watching the solo counts.','Moderate a session with a neutral script. Keep the first attempt unassisted. Timestamp every intervention and separate assisted outcomes.'],
      ['recruitment','Recruitment bias','Changing the mix of new and experienced players can change the headline result without changing the game.','A small group cannot estimate the whole audience reliably.','Increase New players while keeping help fixed.','Recruit across the intended experience groups. Use identical tasks. Report counts and observed problems by group before pooling them.'],
      ['interview','Player interview','Asking what a player expected at a recorded stall helps explain a choice.','A later explanation can differ from what happened during play.','For a stall, ask “What did you expect there?” before suggesting a cause.','Follow an observed stall with open questions. Preserve the recording timeline. Separate player quotes, observed actions and hypotheses to retest.']
    ]);

  lab('funnel','Progression and experiments','Did a tutorial change actually help players finish?','analytics ab',
    'Locate the drop, then test one change',
    'Each arm starts with the same count. Four in five find the key. Half of those escape in A. The slider adds percentage points to that second transition in B. Counts are constructed and rounded down. The interval illustrates a large-sample normal approximation for two independent proportions, with no correction for repeated looks.',
    'Add ten points after the key. Compare the change across all starters with the change among key holders. Increase the sample and examine the interval.',
    ['Players per arm/100 2000 100','Gate lift/-25 25/ points'],[200,10],[
      ['funnel','Progression funnel','Counting players at each step shows where completion drops.','A drop alone cannot distinguish confusion from missing tracking or a voluntary exit.','Compare losses before and after the key.','Instrument ordered, deduplicated tutorial events with consent. Keep a common time window. Verify tracking on a known run before comparing drop-off.'],
      ['ab','A-B playtest','Randomly assigning eligible players to one version each can isolate the effect of one tutorial change.','Comparing different weeks allows audience changes to distort the result.','Compare escape rates using everyone assigned as the denominator.','Randomize players once between two tutorial variants. Preserve all other rules. Predefine the primary outcome, sample size, duration and guardrails.'],
      ['uncertainty','Effect uncertainty','An interval shows how imprecise a completion difference could be at a given sample size.','An interval cannot repair biased assignment, missing events or repeated peeking.','Hold Gate lift fixed and increase the players per arm.','Report completion counts, absolute lift and an appropriate interval. Keep the planned stopping rule. Check practical importance and data quality.']
    ]);

  lab('release','Release planning','I only have a few minutes before shipping. What should I test first?','foundation games automation',
    'Spend a fixed test window',
    'The example multiplies ordinal likelihood and impact scores to rank risks. The scheduler walks the list and skips checks that no longer fit. Time-based ranking divides the score by minutes. These simple estimates cannot override mandatory platform checks or release blockers.',
    'Give the team ten minutes. Compare the deferred cases across methods. Increase the likelihood of save loss and explicitly flag any untested blocker.',
    ['Minutes/2 24','Save risk/1 5'],[10,4],[
      ['checklist','Checklist testing','A repeatable list prevents routine checks from being forgotten.','A fixed order may postpone a serious risk until time runs out.','Look at which rows are deferred under a short deadline.','Create a build checklist for boot, save, input, menus and a full quest. Preserve required release gates. Mark skipped checks explicitly.'],
      ['risk','Risk-based testing','Ranking likely and damaging failures directs attention toward serious player harm.','Rough scores can underweight rare but irreversible progress loss.','Raise Save risk and watch the ordering.','Rank changed features by likelihood and player impact. Keep nonnegotiable release checks. Record residual risks, owners and release blockers.'],
      ['timebox','Time-boxed prioritization','Dividing a risk score by minutes favors checks that fit a short session.','A long critical route may keep losing its slot to cheap checks.','Compare Quest chain with the short launch check.','Fit checks to a time budget after reserving mandatory paths. Preserve evidence for each run. Report deferred risks before a release decision.']
    ]);

  lab('triage','Failure investigation','How do I turn an occasional failure into a useful bug report?','bisect flaky crash foundation',
    'Separate repeatability from version history',
    'The history fixture assumes build 0 passes, build 16 fails and one change introduced a lasting regression. The separate repeat fixture fails every third attempt with a phase determined by the chosen build number. A flaky result makes ordinary bisection unreliable. Collect sanitized traces before drawing conclusions.',
    'Increase Attempts to four to isolate a stable first failure. Switch to repeated runs and note the denominator. Attach the smallest verified reproduction and expected state.',
    ['First bad build/1 16','Attempts/1 12'],[9,4],[
      ['bisect','Build bisection','Testing the midpoint discards half a stable good-to-bad history at each step.','Flaky outcomes or later fixes can send the search into the wrong half.','Watch the good and bad bounds converge.','Bisect between verified good and bad builds using one deterministic reproduction. Keep fixtures fixed. Retest the candidate and its parent.'],
      ['flaky','Flaky test diagnosis','Repeating the same case exposes outcomes that vary without a code change.','Retrying until green can conceal a real race.','Increase Attempts beyond three. Compare the failed count with the total.','Repeat a failing case in isolation and shuffled suites. Preserve seeds, timestamps and each result. Investigate ordering and timing before enabling retries.'],
      ['report','Bug report and crash triage','A build, minimal steps, expected result and frequency make a failure easier to reproduce.','A stack trace may show the symptom while the cause occurred earlier.','Read the issue as another tester. Can you identify the checkpoint and failure rate?','Write a reproducible issue with build, platform, setup, steps, expected and actual state, frequency and player impact. Attach redacted logs, a clip and a symbolicated stack if available.']
    ]);

  lab('quest','Quest exploration','What happens if I change zones or claim the same quest twice?','foundation charter hypothesis',
    'Change the order of ordinary actions',
    'The quest progresses from idle through active and ready to paid. Travel should preserve readiness. A reward can pay only once. The sample has two planted bugs. The charter suggests an area to investigate, while the generated cases sample 24 actions and show a short trace around the first mismatch.',
    'Complete a normal run. Try claiming twice, then leaving before payment. Reproduce the earliest unexpected state with the shortest sequence you can find.',
    ['Route/Normal,Claim twice,Travel early,Claim early','Seed/1 99'],[1,8],[
      ['transitions','State transition testing','Checking each action against allowed quest states pinpoints the first invalid change.','A legal state label can hide an incorrect reward count.','Travel early and inspect the state immediately after leaving.','List legal and illegal quest transitions. Preserve the existing rules. Test each event from each reachable state and compare the resulting state and reward.'],
      ['duplicate','Repeated action test','Repeating a claim exposes rewards that are granted more than once.','A single local repeat misses concurrent requests and delayed retries.','Run Claim twice and look for two coins in a paid quest.','Repeat a completed claim before and after reload. Keep the same quest ID. Assert exactly one payment and a stable completed state.'],
      ['exploratory','Exploratory testing','A focused question gives you room to follow surprises as you play.','Without notes, an unusual sequence can be hard to reconstruct.','Use the route menu to probe what happens between winning and claiming.','Time-box an exploratory session around leaving a quest mid-reward. Keep a disposable baseline. Log paths, observations and open questions, then automate reproducible failures.'],
      ['fuzz','Gameplay action fuzzing','Seeded action sequences try unexpected orders such as claiming before accepting.','Random input can spend a long time in uninteresting states.','Change Seed and look for the first mismatch in the 24-action trace.','Generate seeded sequences of ordinary gameplay actions. Preserve quest rules. Check allowed states and reward counts after each step and shrink any failing trace.']
    ]);

  lab('balance','Game balance simulations','How many players get stuck waiting for a rare drop?','forecast games',
    'Test a progression target over many playthroughs',
    'Each of 1,000 simulated runs needs three independent drops in 30 turns. The last bar collects unfinished runs. Percentiles use all runs and report beyond 30 when the sample ends too early. These simulations assume identical behavior and cannot measure enjoyment.',
    'Keep the seed fixed and lower the chance. Compare median and slow-tail completion times with the percentage still waiting. Repeat with other seeds.',
    ['Drop chance/5 95 5/%','Seed/1 99'],[20,7],[
      ['monte-carlo','Monte Carlo balance test','Simulating many runs shows a typical completion time despite random rewards.','A median hides unlucky players and depends on the assumptions.','Look at where the middle completion falls.','Simulate the existing loot rules across many seeded runs. Hold the route fixed. Report median completion time and unfinished runs.'],
      ['long-tail','Unlucky player test','The 95th percentile reveals how long a slower group may wait for the same reward.','A test that stops too soon only gives a lower bound.','Lower the odds until the slow tail extends beyond 30 turns.','Estimate the slow tail of reward acquisition. Preserve real drop dependencies and guarantees. Report censoring and compare several seeds.'],
      ['pacing','Progression deadline','A deadline turns a pacing goal into a count of players still waiting.','A missed target cannot explain how players felt about the delay.','Watch the final red bar as you lower the chance.','Count simulated runs that miss the progression target. Preserve economy rules. Validate assumptions with observed sessions before changing rewards.']
    ]);

  lab('pipeline','Build and release gates','What should run automatically on every change?','foundation ci automation store matrix',
    'Separate failed checks from skipped work',
    'The fixture plants one detectable defect in a chosen stage. Stages cost 1, 2, 4, 5 and 8 minutes in order. A failure halts the run. The time limit can leave checks unfinished. Actual build costs and release requirements are project-specific.',
    'Place a fault in Upgrade. Compare the quick pipeline to the full gate at 20 minutes. Cut the budget to eight and verify the missing result remains visible.',
    ['Fault/Content review,Unit tests,Clean install,Upgrade,Full route','Minutes/1 20'],[3,20],[
      ['static','Static review','Checking missing assets, dialogue links and level references can catch mistakes before boot.','A valid asset reference may still render incorrectly.','Select a content fault, then a later runtime fault.','Review changed level references, quest links and localization keys without launching the game. Preserve content and report broken paths with file locations.'],
      ['ci','Continuous integration','Early automated checks make it easier to trace a failure to a small change.','A fast suite can skip critical upgrade and full-route coverage.','Try a unit fault and track which later checks run.','Run fast rules and packaged smoke tests per change. Keep deterministic fixtures. Publish logs and distinguish failures, timeouts and skipped cases.'],
      ['install','Clean install and update','A clean install and a patched older version can produce different files and settings.','One upgrade path misses older supported versions and download interruptions.','Plant an upgrade fault and compare the clean result.','Test the distributed package on clean and previously installed profiles. Preserve test saves. Verify launch, version, settings, content and uninstall behavior.'],
      ['release-gate','Release candidate gate','A release gate makes untested critical routes visible before a build goes out.','A completed pipeline cannot replace exploratory sessions or target-device checks.','Reduce Minutes until the final route is skipped.','Validate the exact release candidate against mandatory paths on target platforms. Preserve build IDs. Block on missing critical results and record accepted residual risks.']
    ]);
  lab('logic','Compound quest rules','How do I prove that every switch on a door matters?','logic foundation',
    'Change one switch at a time',
    'A, B and C are precomputed flags. Each three-digit number lists their values in that order. Condition coverage looks for both values of each flag. Unique-cause modified condition and decision coverage (MC/DC) needs a pair differing only in the flag under test that also flips the result. The stricter structural criterion is illustrated here as an optional design tool.',
    'Compare 000 and 111. Then try the four-case suite with A and (B or C). Pairs 010–110, 100–110 and 100–101 show each independent effect. Change the rule and check again.',
    ['Rule/A and (B or C),A or (B and C)','Cases/Extremes,Four cases,All eight'],[0,1],[
      ['condition-coverage','Condition coverage','Seeing each quest flag both false and true reveals untested values.','Changing several flags together can hide which one caused the door to open.','Choose Extremes and compare with Independent effect.','Record both values of each precomputed gate condition. Keep the rule fixed. Identify flags never exercised in both states.'],
      ['mcdc','Independent effect','To prove each switch independently changes the quest gate, compare two cases where only that switch and the door result change. This is the unique-cause form of modified condition/decision coverage (MC/DC).','Linked flags may make a particular pair impossible to reach through play.','Switch rules while retaining the four test cases.','Find a pair of legal states per quest condition where only that bit and the outcome change. Keep the real rule. Report unreachable pairs.','MC/DC modified condition decision coverage'],
      ['all-combinations','Multiple condition coverage','Exercising every flag combination exposes interactions that a reduced suite may omit.','Adding a binary flag doubles the candidate set. Some states may be impossible.','Compare missing triples in the four-case suite with All eight.','Enumerate feasible combinations for a small quest gate. Preserve prerequisites. Compare every result with the approved truth table.']
    ]);

  lab('trace','Observability','Which step makes loading a save slow?','observe trace',
    'Link one slow load to its operations',
    'A fictional load reads a slot, spawns the player and updates the HUD in sequence. The event log gives completion times. Metrics group nine 30 ms runs with one delayed run. The trace shows each span in that delayed run. Production spans can overlap, so their durations do not always add up.',
    'Add 100 ms to Spawn. Move that same delay to the slot read. Compare the identical aggregate with the changed operation trace.',
    ['Delay in/Read slot,Spawn,HUD update','Extra time/10 250 10/ ms'],[1,100],[
      ['event-log','Structured event logs','Named, timestamped events establish which steps completed and in what order.','Without a shared request ID, simultaneous loads can mix unrelated events.','Compare each completion timestamp with the one before it.','Instrument save loading with timestamps and a per-run correlation ID. Keep private save contents out of logs. Verify event order on one known run.'],
      ['metrics','Aggregated metrics','Counts and duration summaries reveal whether a slowdown affects many sessions or a few.','A mean cannot identify the slow operation in a particular load.','Move the same delay between stages. The aggregate stays unchanged.','Collect load durations and threshold counts by build. Preserve the same workload. Verify the count against a fixture with one delayed load.'],
      ['spans','Trace spans','Intervals attached to one operation show which stage consumed the time.','Missing instrumentation can leave gaps, and parallel spans can overlap.','Find the longest bar and compare its start with the previous end.','Trace a checkpoint load through read, spawn and UI setup. Preserve the parent operation. Verify a known injected delay appears in the right span.','distributed tracing profiling']
    ]);

  lab('events','Analytics integrity','Can I trust the reward counts in my dashboard?','browser dedup',
    'Validate the events against a known run',
    'Each real award has a unique ID and a numeric quantity. The example either repeats event 2, gives it a string quantity or drops it. The three checks cover type validity, duplicate valid IDs and agreement with the known run. It is a synthetic fixture with no collected player data.',
    'Keep six expected awards. Introduce each fault in turn and see which checks pass despite the problem. Compare raw, valid and unique event counts.',
    ['Fault/Retry duplicate,Wrong type,Missing event','Awards/3 10'],[0,6],[
      ['schema','Event schema validation','Checking field names and types catches an event the analytics pipeline cannot use.','Valid events can still be counted twice or describe the wrong action.','Choose Wrong type and compare raw and accepted counts.','Validate sample event payloads against the tracking schema. Preserve event IDs. Verify invalid types are flagged before reports use them.'],
      ['deduplication','Duplicate event detection','A network retry can count the same reward twice in analytics. Giving the event a stable ID lets the counter recognize duplicate deliveries while preserving two genuinely separate awards.','Reusing IDs for different awards can erase valid events.','Look for the repeated 2 and compare valid with distinct counts.','Replay a delivery retry with the same event ID. Preserve distinct rewards. Verify one counted award per unique event.'],
      ['telemetry-replay','Telemetry reconciliation','Comparing a known playthrough with the processed totals can reveal missing events.','Equal totals can conceal incorrect event identities or timing.','Choose Missing event and look for the gap in the ID sequence.','Run a fixture with known rewards. Compare processed IDs, quantities and timestamps with the game record. Report omissions and extras separately.']
    ]);

  g.questions(questions);
  g.keywords([
    ['smoke reproduce regression','QA quality assurance game testing find bugs test my game'],
    ['reachability','procedural generation seeds dungeon softlock unsolvable map'],
    ['budget percentile','frame drops stutter hitch FPS benchmarking'],
    ['confirmation','retest patch bug fix'],
    ['ci','automated testing CI pipeline'],
    ['unmoderated moderated','usability testing playtesting first time user'],
    ['ab','A/B split testing'],
    ['fuzz','random button mashing monkey testing']
  ],{smoke:'test my game',reproduce:'reproduce a bug'});
  // Open on the failure, leaving the experiment selector in execution order.
  g.items.unshift(...g.items.splice(g.items.findIndex(t=>t.id==='reproduce'),1));
  g.inactive=(item,[m])=>{
    switch(item.lab){
      case 'run': if(m<2)return {1:'This route never reloads. Try Bug reproduction.'};break;
      case 'bounds': if(m===3)return {2:'The table covers both bag states.'};break;
      case 'save': return m<2?{1:'The reader uses a complete slot.'}:{2:'This test uses the current schema.'};
      case 'frames': if(m===3)return {2:'The injected hitch affects only CPU time.'};break;
      case 'pixels': if(!m)return {2:'Exact comparison checks every difference.'};break;
      case 'quest': return m===3?{1:'Actions come from the seed.'}:{2:'Choose Gameplay action fuzzing to generate actions.'};
    }
    return {};
  };
})();
