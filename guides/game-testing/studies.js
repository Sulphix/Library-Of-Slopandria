// Synthetic participant and telemetry examples. No player data or live sessions.
(() => {
  'use strict';
  const {lab,range,sum,mean,fmt,pct,ratio,note,check,report,strips,paired,rng}=window.qaSuite;
  const design=['Research Methods in Psychology · Experimental design','https://pressbooks.bccampus.ca/rmethodspsych/chapter/experimental-design/'];
  const experiment=['Microsoft Research · Monitoring during an experiment','https://www.microsoft.com/en-us/research/articles/patterns-of-trustworthy-experimentation-during-experiment-stage/'];
  const sample=['Microsoft Research · Sample ratio mismatch','https://www.microsoft.com/en-us/research/publication/diagnosing-sample-ratio-mismatch-in-online-controlled-experiments-a-taxonomy-and-rules-of-thumb-for-practitioners/'];
  const broad=['Microsoft Research · Metric interpretation pitfalls (PDF)','https://www.microsoft.com/en-us/research/wp-content/uploads/2020/08/2017-08-KDDMetricInterpretationPitfalls.pdf#page=3'];
  const groups=['PlayFab · Analyzing experiments','https://learn.microsoft.com/en-us/xbox/playfab/live-service-management/game-configuration/experiments/analyze-experiments'];

  lab({
    id:'tasks',group:'Usability benchmarks',question:'Did players really equip the lantern or only think they had?',
    links:[['GOV.UK · Usability benchmarking','https://www.gov.uk/service-manual/measuring-success/usability-benchmarking-a-website-or-whole-service'],
      ['Nielsen Norman Group · Perceived usability and performance','https://www.nngroup.com/articles/measuring-perceived-usability/']],
    heading:'Define success before watching the trial',
    evidence:'The observed task ends when the lantern is equipped. In these eight synthetic sessions some players stop on a preview and say they finished. The time limit can also end a session before the action. The duration summary includes successful trials only and always reports the completion count. The confidence check compares a simple yes or no response with the actual inventory flag. No playtester data was collected.',
    experiment:'Set a 45-second limit and two mistaken previews. Compare reported and verified success. Shorten the limit. The time among finishers may improve simply because the slowest players disappeared from it.',
    controls:['Time limit/20 80 5/ s','Mistaken previews/0 4'],defaults:[45,2],
    rows:[
      ['observed-completion','Observed task completion','A concrete end state distinguishes equipping an item from opening the right menu or saying the task is done.','The final flag alone cannot explain a detour or an accidental success. Pair it with observation.','Compare the Said done row with the actual Equipped row.','Before the playtest, define the successful equip event and the allowed assistance. Keep prompts and starting inventory consistent.','Report verified unaided completions out of all starts. Separate timeouts and incorrect endings.'],
      ['time-on-task','Time on task','Timing the same start and finish events makes successful attempts comparable across rounds.','Timing only finishers can make a harder version look faster when slower players fail. Always report missing completions.','Reduce the deadline and compare the time estimate with the number still counted.','Define task start, end and timeout consistently. Preserve all unsuccessful attempts as separate outcomes.','Report completion and time among successful attempts together. Show the effect of excluding unfinished sessions.'],
      ['false-completion','False completion check','Comparing a player’s own completion claim with the actual state identifies feedback that confidently communicates the wrong outcome.','A small group of mistaken players warrants investigation. It does not estimate a population rate.','Look for a Yes above a missing equip flag.','After an unassisted task, record the player’s completion judgment without revealing the answer. Preserve the observed end state.','Identify mismatches and review the exact preview or confirmation cue that preceded each one.']
    ],
    model(m,limit,errors){
      const samples=[19,23,29,33,40,47,51,63].map((time,i)=>{
        const error=[1,4,0,6].slice(0,errors).includes(i);
        return {ok:time<=limit&&!error,claimed:time<=limit,seconds:Math.min(time,limit)};
      });
      const done=samples.filter(t=>t.ok),claimed=samples.filter(t=>t.claimed);
      const scores=[ratio(done.length,8)+' verified',done.length?fmt(mean(done.map(t=>t.seconds)))+' s among finishers':'No completed times',
        (claimed.length-done.length)+' incorrect claims'];
      return report(scores[m],(8-claimed.length)+' timed out',
        [note('Said done','Players',claimed.length),note('Equipped','Players',done.length),
          note('Selected',['Outcome','Duration','Mismatch'][m],scores[m])],
        strips('Each column is a session. An amber letter T means the time limit ended it.',
          ['Seconds',samples.map(t=>t.seconds)],['Said done',samples.map(t=>t.claimed?'Yes':['T','warn'])],
          ['Equipped',samples.map(t=>t.ok?['Yes','ok']:t.claimed?['No','fail']:['T','warn'])]));
    }
  });

  lab({
    id:'participants',group:'Playtest assignment',question:'Did players improve because they had already seen the puzzle?',
    links:[design,['GOV.UK · Designing benchmark tasks','https://www.gov.uk/service-manual/measuring-success/usability-benchmarking-a-website-or-whole-service']],
    heading:'Separate treatment from practice',
    evidence:'Eight fictional participants have different first-attempt times. Version B adds the chosen change. In repeat trials, doing either version second subtracts the practice amount. The separate-groups example intentionally gives A four slower players. The fixed-order example gives everyone A first. Counterbalancing gives each order to four players. Equal additive learning is a simplifying assumption. A memorable solution may invalidate a second attempt entirely.',
    experiment:'Start with identical versions and an eight-second practice gain. Inspect the apparent advantage for B in unmatched groups and in fixed order. Compare balanced orders, then add a real four-second penalty to B.',
    controls:['B change/-8 8/ s','Practice/0 16/ s'],defaults:[0,8],
    rows:[
      ['between-groups','Between-player study','Giving each player only one version prevents prior exposure to the other version from teaching the solution.','Different group skill can bias the comparison. The fixture deliberately assigns slower players to A.','Compare the separate groups with the same-player trials. No one gets a practice gain in the first case.','Use separate participants for a puzzle that can only be discovered once. Balance or randomize assignment and preserve instructions.','Compare experience levels and task times by group. Check whether an uneven mix could explain the observed difference.'],
      ['within-player','Within-player study','Comparing the same person twice removes their stable speed from the paired difference.','Trying B second can make practice look like a benefit of B. Fatigue can reverse the bias.','At zero B change, the entire apparent improvement comes from practice.','Pair each participant’s outcomes on comparable game tasks. Preserve the pairing and record order and prior exposure.','Calculate individual differences and compare orders. Avoid reusing a solved one-shot puzzle as an equivalent task.'],
      ['counterbalance','Counterbalanced playtest','Giving half the players each order can cancel a stable second-attempt advantage and expose order-sensitive results.','Balancing order cannot erase knowledge of a solution or guarantee equal carryover.','Observe the two alternating orders while the mean reflects only the designed B change.','Balance AB and BA orders with equivalent tasks and identical instructions. Keep first-time discovery tests in independent groups.','Compare both orders separately before combining. Report practice, fatigue and any treatment-by-order differences.']
    ],
    model(m,delta,practice){
      const base=[60,43,65,41,58,47,66,46];
      const a=m===0?base.filter((_,i)=>!(i%2)):base.map((t,i)=>t-(m===2&&i%2?practice:0));
      const b=m===0?base.filter((_,i)=>i%2).map(t=>t+delta):base.map((t,i)=>t+delta-(m===1||!(i%2)?practice:0));
      const estimate=mean(b)-mean(a);
      return report('B minus A · '+fmt(estimate,2)+' s',m===0?'Independent groups':'Paired participants',
        [note('One attempt','Known B change',delta+' s'),note('If repeated','Practice gain',practice+' s'),
          note('Apparent bias','Observed minus true',fmt(estimate-delta,2)+' s')],
        paired(m===0?'Unmatched players in seconds. Each bar is a different participant.':
          'Completion seconds. Each pair belongs to the same player.',['Version A','Version B'],a,b));
    }
  });

  lab({
    id:'allocation',choices:['A–A validation','Sample ratio mismatch','Assignment reconciliation'],group:'Experiment quality checks',question:'How can identical tutorials appear to have different completion rates?',
    links:[sample,groups,['Microsoft Research · A/A validation checklist (PDF)','https://www.microsoft.com/en-us/research/wp-content/uploads/2020/06/2019-FabijanDmitrievOlssonBoschVermeerLewis_Three-Key-Checklists_ICSE_SEIP.pdf#page=8']],
    heading:'Check assignments and missing data before comparing effects',
    evidence:'Two identical builds each have 200 synthetic players and 120 actual completions. The logging defect omits some nonfinishers in B or drops completion events. A separate inventory records exactly 200 assigned players per arm. The ratio screen calculates a two-sided exact binomial p-value under independent 50:50 assignments with a demonstration flag at 0.01. Exact ID reconciliation can catch omissions too small for that statistical flag. One A/A difference alone would not prove bias in a real random sample.',
    experiment:'Drop 20 B nonfinishers. Compare the apparent lift, the ratio screen and the known assignment ledger. Then lose 20 completion events instead. Balanced player counts alone cannot validate the metric.',
    controls:['Lost records/0 80 5','B loses/Nonfinishers,Completion events'],defaults:[20,0],
    rows:[
      ['aa-test','A/A validation','Routing identical builds through the experiment pipeline can expose spurious differences before a design change is tested.','Even honest random samples differ. Examine repeated calibration, allocation and logging before blaming the system.','The true completion count is equal in both groups. Inspect how missing records change the apparent difference.','Run identical game variants through the assignment and measurement path using known fixtures. Preserve real metric definitions.','Compare the calculated effect with ground truth and repeat calibration on independent data. Report unexpected systematic differences.'],
      ['sample-ratio','Sample ratio mismatch','Comparing observed allocation counts with a planned random split can flag selective losses or assignment errors.','A plausible allocation ratio cannot rule out equal losses on both sides or missing outcome events. Interpret small samples cautiously.','Increase missing nonfinishers and inspect the p-value. Losing only completion events leaves counts even.','Check observed group counts against the planned assignment process before evaluating an experiment. Preserve the original unit of randomization.','Validate the test on balanced and severely skewed fixtures. Investigate unexpected mismatches and missing IDs separately.'],
      ['assignment-reconciliation','Assignment reconciliation','Comparing observed participants with a known assignment ledger catches a missing player directly without waiting for a statistical imbalance.','An intact set of participant IDs says nothing about missing outcome events.','Compare missing players with lost completions while retaining the same assigned groups.','Reconcile assigned, exposed and measured participant IDs in a synthetic experiment. Keep eligibility and exclusion rules documented.','Report missing, duplicate and cross-assigned IDs by arm. Verify outcomes against an independent event fixture.']
    ],
    model(m,n,kind){
      const count=kind?200:200-n,success=kind?120-n:120;
      const diff=success/count-.6;
      // Equal split, so the two tails are symmetric. This range is small
      // enough to accumulate the binomial mass by its adjacent-term ratio.
      const total=200+count;
      let term=2**(-total),tail=term;
      for(let j=1;j<=count;j++){term*=(total-j+1)/j;tail+=term}
      const p=Math.min(1,2*tail);
      const selected=[note('A/A lift','Percentage points',fmt(100*diff,2)),check('Split p-value','≥ 0.01',p<.0001?'< 0.0001':fmt(p,4),p>=.01),
        check('Missing players',0,200-count)][m];
      return report(['Identical builds',p<.01?'Investigate allocation':'No ratio flag',count===200?'All IDs present':'Missing IDs'][m],fmt(100*diff,2)+' apparent points',
        [note('Lost player IDs','B',200-count),note('Lost completions','B',120-success),selected],
        strips('A and B actually have 120 completions each. Only the recorded data change.',
          ['Recorded',['Players','Completions','Rate']],['A',[200,120,'60%']],['B',[count,success,pct(success/count,2)]]));
    }
  });

  lab({
    id:'composition',group:'Audience mix',question:'Can the patch improve both skill groups and still look worse overall?',
    links:[['Microsoft · Simpson’s paradox in software testing','https://learn.microsoft.com/en-us/archive/msdn-magazine/2005/december/test-run-software-testing-paradoxes'],
      ['Microsoft Research · Interpreting aggregate metrics (PDF)','https://www.microsoft.com/en-us/research/uploads/prod/2020/08/2017-08-KDDMetricInterpretationPitfalls.pdf#page=7'],experiment],
    heading:'When the weights change, the headline can reverse',
    evidence:'The starting completion rates are 40% for beginners and 80% for veterans. Build A has 20% beginners. B gets the chosen share and adds the same percentage-point change in both groups. Comparing within groups or using a common reference mix can reverse the combined result. These are weighted arithmetic examples. Segment choice and appropriate causal adjustment depend on the assignment process.',
    experiment:'With 80% beginners on B and a five-point gain in both groups, the aggregate drops from 72% to 53%. Recalculate both builds with the same 50:50 mix, then give B the same audience as A.',
    controls:['B beginners/10 90 10/%','Within-group gain/-10 15/ points'],defaults:[80,5],
    rows:[
      ['simpson-paradox','Simpson’s paradox check','A harder-to-serve group can become more common in one build. The combined rate can move opposite to the rate in every group.','The mix might itself be an outcome of the release. A reversal prompts investigation before a causal conclusion.','Compare the direction in Beginners and Veterans with the combined rate.','Compare aggregate completion with rates in prespecified experience groups. Preserve group sizes and assignment details.','Report any reversal with raw denominators. Check whether audience composition or post-treatment selection changed.'],
      ['segment-comparison','Within-group comparison','Looking at each experience group on its own reveals effects that composition can conceal.','Small groups have wider uncertainty. Selecting segments after looking at outcomes can encourage misleading conclusions.','Change only the share of B beginners. The two within-group differences stay fixed.','Prespecify experience groups and compare outcomes within them. Keep the same eligibility logic across builds.','Report each group’s size, baseline and change. Examine uncertainty and the source of any group imbalance.'],
      ['standardized-rate','Standardized rate','Applying one declared player mix to both sets of rates removes the arithmetic effect of different weights.','The common mix is a choice. It may describe neither live audience and cannot correct unmeasured differences.','Compare the standardized difference with the intended within-group gain.','Reweight the same cohort rates to a shared reference population. Preserve raw counts and make the target weights explicit.','Verify the weights sum to one. Report the standardized and actual rates together under more than one plausible reference mix.']
    ],
    model(m,mix,gain){
      const totals=[72,80-.4*mix+gain],standard=[60,60+gain];
      const show=xs=>xs.map(t=>fmt(t)+'%').join(' / ');
      const raw=fmt(totals[1]-totals[0]);
      const choice=[raw,gain,standard[1]-standard[0]][m];
      const reversal=raw*gain<0;
      return report(reversal?'The direction reverses':'No direction reversal',choice+' points selected',
        [note('Audience A / B','Beginners',show([20,mix])),note('Observed','A / B',show(totals)),
          note('Selected change',['Aggregate','Both groups','Standardized'][m],choice+' points')],
        strips('Completion rates by group, observed audience and shared audience.',
          ['Group',['Beginners','Veterans','Actual mix','Equal mix']],
          ['Build A',['40%','80%','72%','60%']],['Build B',[(40+gain)+'%',(80+gain)+'%',[fmt(totals[1])+'%',reversal?'warn':'pick'],(60+gain)+'%']]));
    }
  });

  lab({
    id:'metrics',group:'Experiment decisions',question:'Should a faster tutorial ship if it also causes more crashes?',
    links:[broad,experiment,groups],
    heading:'One intended outcome and one protected outcome',
    evidence:'The example compares groups of 1,000 sessions. A declares 600 completions and ten crashes. B adds the selected completion gain and crash count. The fictional team requires at least a two-point completion gain and no more than three extra crashes per thousand. These thresholds illustrate a decision policy on known counts. A real decision needs sufficient data, uncertainty estimates and a prespecified design.',
    experiment:'Set a five-point gain and seven extra crashes. Compare the primary and protected outcomes. Reduce extra crashes to three, then drop the gain to one point.',
    controls:['Completion gain/-3 10/ points','Extra crashes/0 20'],defaults:[5,7],
    rows:[
      ['primary-outcome','Primary outcome check','Naming the main benefit in advance keeps the decision tied to the intended player outcome.','A gain on one metric can hide harm elsewhere. A point estimate alone is insufficient in a real trial.','The completion criterion depends on the gain, even as the crash count rises.','Specify the main player outcome and minimum meaningful improvement before collecting data. Keep eligibility and time windows aligned.','Check the calculation against raw events and report confidence limits alongside the practical threshold.'],
      ['guardrail-metric','Guardrail metric','A separate limit on unintended harm flags a harmful release even if tutorial completion rises.','A healthy guardrail cannot establish that the main change is beneficial. Missing crash reports can also bias it.','Watch the guardrail cross the boundary from three to four extra crashes.','Define an acceptable regression bound on a protected metric. Preserve the main outcome and compute both independently.','Inject a known adverse shift with a positive main effect. Verify the decision calls out harm and report guardrail precision.'],
      ['joint-decision','Joint decision rule','Requiring both the intended gain and bounded harm prevents either result from standing in for the other.','This illustrative pass rule omits sampling uncertainty, multiple testing and operational exceptions.','Find one setting that passes each criterion alone and one that passes both.','Prespecify a joint shipping decision for the main outcome and a protected outcome. Keep underpowered or missing evidence inconclusive.','Exercise all four pass and fail combinations with synthetic events. Verify the recorded decision explains every blocking reason.']
    ],
    model(m,lift,extra){
      const checks=[check('Gain in points','≥ 2',lift,lift>=2),check('Extra crashes','≤ 3',extra,extra<=3)];
      const verdict=[checks[0][3],checks[1][3],checks.every(r=>r[3])][m];
      return report(verdict?'Selected rule met':'Selected rule blocks','1,000 sessions per arm',
        [...checks,note('Policy',['Primary only','Guardrail only','Both required'][m],verdict?'Meets rule':'Blocked')],
        strips('A completion gain and a crash increase have opposite meanings.',
          ['Outcome',['Completions','Crashes']],['Build A',[600,10]],['Build B',checks.map((r,i)=>[i?10+extra:600+lift*10,r[3]?'ok':'fail'])]));
    }
  });

  lab({
    id:'multiplicity',group:'Multiple comparisons',question:'How likely is one exciting result when I check many unrelated metrics?',
    links:[['NIST · Bonferroni method','https://www.itl.nist.gov/div898/handbook/prc/section4/prc463.htm'],
      ['Microsoft Research · Experiment checklists (PDF)','https://www.microsoft.com/en-us/research/wp-content/uploads/2020/06/2019-FabijanDmitrievOlssonBoschVermeerLewis_Three-Key-Checklists_ICSE_SEIP.pdf#page=8'],broad],
    heading:'Count the opportunities for a false alarm',
    evidence:'Every null hypothesis is true in this illustration. With k independent, correctly calibrated tests at rate a, the chance of at least one false alarm is one minus (1 − a) raised to k. Bonferroni divides a family error budget by k. Its upper bound also holds without independence, although the exact plotted curve assumes independence. One primary outcome means one predeclared test. Selecting that outcome after inspecting results would invalidate the illustration.',
    experiment:'At five percent and ten independent null tests, the family chance rises to about 40%. Compare a single primary decision and a Bonferroni adjustment. Read the resulting per-test thresholds separately.',
    controls:['Metrics/2 20','Family budget/1 10/%'],defaults:[10,5],
    rows:[
      ['familywise-error','Family error risk','Inspecting many metrics gives chance more opportunities to produce at least one seemingly convincing result.','The exact independent-tests calculation changes for correlated metrics. It is not the probability that a particular finding is false.','Add metrics at the same per-test threshold and watch the family probability rise.','List all planned comparisons in the decision family. Preserve the hypothesis and define the error rate before analyzing results.','Show the independent null illustration and identify correlated metrics or other assumptions that invalidate its exact value.'],
      ['primary-preregistration','Single planned test','Choosing one primary test before seeing the outcomes limits the chance of selecting a lucky metric as the headline.','Other outcomes still matter for safety and diagnosis. Exploratory wins require confirmation.','Add exploratory metrics. The planned primary threshold remains unchanged.','Name a single primary comparison in advance and mark supporting measurements as exploratory where appropriate. Preserve planned guardrails.','Verify the reported primary metric matches the plan and label any post hoc discoveries for later confirmation.'],
      ['bonferroni','Bonferroni correction','Dividing a family error budget across planned tests bounds the chance of one or more false positives across that family.','A conservative threshold can miss real improvements. The definition of the test family still matters.','Increase the metric count and inspect the shrinking per-test threshold.','Allocate the family error budget across the predeclared comparisons. Keep the hypothesis list fixed and expose the threshold used for each.','Check that allocated rates sum to the family budget. Report adjusted results and discuss power for the smallest meaningful effect.']
    ],
    model(m,k,budget){
      const alpha=budget/100,c=m===1?1:k;
      const threshold=m===2?alpha/k:alpha;
      const plot=range(k).map(i=>100*(1-(1-threshold)**Math.min(i+1,c)));
      return report(['Each test at full budget','One planned comparison','Divided family budget'][m],fmt(plot.at(-1),2)+'% family risk',
        [note('Included','Decision tests',c),note('Threshold','Per comparison',pct(threshold,3)),
          note('Family risk','Independent nulls',fmt(plot.at(-1),3)+'%')],
        {plot,limit:budget,bad:plot.map(n=>n>budget+1e-10),caption:'Cumulative chance in %. The line shows the family error budget.'});
    }
  });

  lab({
    id:'matchups',group:'Competitive balance checks',question:'Can all three tactics win half their games while individual matchups are unfair?',
    links:[['Hernandez et al. · Metagame autobalancing','https://arxiv.org/abs/2006.04419'],
      ['Rupp et al. · Simulation-driven level balancing','https://arxiv.org/abs/2503.18748']],
    heading:'Compare the matchup table with the intended design',
    evidence:'The tournament has three synthetic tactics. Dash counters Guard, Guard counters Trap and Trap counters Dash. A designer chooses a target advantage of ten points in each favorable pairing. The rule scores each pair against 100 equally spaced rolls. These are exact illustrative rates, not measured player wins. Even overall scores can hide a counter cycle, which may be intentional. The skew option weights opponents two, one and one.',
    experiment:'Set the counter advantage to 30 points and keep the field even. All three average 50%, yet the favored pairings are 80–20. Switch to Mostly Guard and inspect how a different opponent mix changes the ranking.',
    controls:['Counter edge/0 40 5/ points','Opponent mix/Even,Mostly Dash,Mostly Guard,Mostly Trap'],defaults:[30,0],
    rows:[
      ['round-robin-audit','Round-robin test','Testing each tactic against every opponent reveals directional weaknesses that an average can hide.','Results depend on bot policies. A strong bot matchup may still be inaccessible or frustrating for players.','Read each row as the selected tactic’s score against the column opponent.','Run a fixed set of tactics against every opponent in both player positions. Preserve paired seeds and report each cell separately.','Check mirror results, reversed pairings and worst matchups. Replay outliers with representative players.'],
      ['roster-weight','Opponent mix sensitivity','Weighting the same matchup table by opponent frequency shows how a popular tactic can change the apparent ranking without any rules changing.','Live strategy frequencies can respond to the patch itself. A historical mix may stop being representative.','Compare the best and worst averages when one opposing tactic is twice as common.','Recompute the same matchup table under even and observed opponent frequencies. Keep outcomes fixed and normalize the weights.','Report which ranking changes came from the population mix. Check sensitivity to a plausible alternative distribution.'],
      ['balance-target','Matchup target test','Comparing each pairing to its intended advantage catches hard counters that still yield equal overall win rates.','An intended matchup graph is a design choice. Matching it does not demonstrate enjoyable play.','Set Counter edge to ten and compare the largest gap with the default.','Define the intended counter relationships and acceptable deviation per matchup. Preserve mirror symmetry where required.','Compare observed and target tables cell by cell. Evaluate sampling uncertainty before escalating a real violation.']
    ],
    model(m,edge,mix){
      const names=['Dash','Guard','Trap'];
      const weights=range(3).map(i=>i+1===mix?2:1);
      const sign=(i,j)=>i===j?0:(i+1)%3===j?1:-1;
      const outcomes=range(3).map(i=>range(3).map(j=>range(100).filter(roll=>roll<50+edge*sign(i,j)).length));
      const averages=outcomes.map(row=>sum(row.map((n,j)=>n*weights[j]))/sum(weights));
      const disparity=Math.max(...outcomes.flatMap((row,i)=>row.map((v,j)=>Math.abs(v-50-10*sign(i,j)))));
      const chosen=[note('Worst matchup','Win rate',Math.min(...outcomes.flat())+'%'),
        note('Weighted spread','Points',fmt(Math.max(...averages)-Math.min(...averages),2)),
        check('Target deviation','≤ 5 points',disparity,disparity<=5)][m];
      return report(['All pairings','Population weighted','Target is a ten-point edge'][m],'100 rolls per pair',
        [note('Opponents','D / G / T shares',weights.join(' / ')),
          note('Averages','D / G / T in %',averages.map(x=>fmt(x,2)).join(' / ')),chosen],
        strips('Columns are opponent Dash, Guard and Trap. Entries are win rates.',
          ...outcomes.map((row,i)=>[names[i],row.map(n=>[n+'%',n===50?'off':n>50?'ok':'warn'])])));
    }
  });

  lab({
    id:'evidence',group:'Requirements and results',question:'How can every automated test pass while a release requirement is still unchecked?',
    links:[['Microsoft · Requirements traceability','https://learn.microsoft.com/en-us/azure/devops/pipelines/test/requirements-traceability'],
      ['ISTQB · Foundation syllabus (PDF)','https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf'],
      ['GitHub · Required status checks','https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks']],
    heading:'An assigned test is only one part of release evidence',
    evidence:'Five requirements cover launching, saving, input, subtitles and offline play. A test link identifies planned coverage. A current execution proves the selected build was exercised. A pass records the observed verdict. The fixture injects one exception. Its complete-release policy needs a current passing result per requirement. Real traceability can include manual evidence and explicit, reviewed exceptions.',
    experiment:'Choose Old result. Every requirement is linked, but one passing result belongs to a previous build. Switch to Current failure and compare executed coverage with a passing gate.',
    controls:['Exception/None,Missing link,Old result,Skipped,Current failure','Affected/Boot,Save,Input,Subtitles,Offline'],defaults:[2,1],
    rows:[
      ['requirement-coverage','Requirement links','Mapping each player promise to its tests exposes an omitted behavior even if every implemented test passes.','A link can refer to an outdated case or a weak assertion. Inspect the content as well.','Select Missing link. Inspect which requirement disappears from the plan.','Link each approved release requirement to at least one relevant automated or manual test. Preserve stable requirement IDs.','Report unlinked requirements and verify the referenced case actually observes the promised behavior.'],
      ['execution-coverage','Current execution coverage','Matching the result to the intended build and test variant prevents an old pass from counting as current evidence.','Execution alone says nothing about whether the observed behavior met the requirement.','Compare an old result, a skipped job and a current failure.','Measure which linked requirements were exercised on the release artifact. Preserve build and platform identities and distinguish skipped work.','Reject stale or absent executions as current evidence. Verify current failures count as executed but remain visible as failures.'],
      ['release-evidence','Passing requirement coverage','A release check can require current passing evidence for every mandatory promise and distinguish missing evidence from an actual failure.','Green checks cannot prove the requirements capture every player need. Review untested risks and approved exceptions separately.','Current failure turns one final verdict red even though all five cases ran.','Reconcile required behaviors with linked, current and passing evidence for the selected artifact. Preserve any explicit waiver and its rationale.','Show independent counts for unlinked, stale, skipped and failed tests. Check a deliberate gap prevents an unconditional ready verdict.']
    ],
    model(m,issue,index){
      const labels=['Boot','Save','Input','Subtitles','Offline'];
      const states=range(5).map(i=>i===index?issue:0);
      const linked=states.map(n=>n!==1),ran=states.map(n=>n===0||n===4),passed=states.map(n=>n===0);
      const selected=[linked,ran,passed][m],n=selected.filter(Boolean).length;
      return report(n===5?'Chosen evidence complete':'Investigate evidence gap',ratio(n,5)+' requirements',
        [note('Linked','Planned',linked.filter(Boolean).length),note('Current','Ran / passed',ran.filter(Boolean).length+' / '+passed.filter(Boolean).length),
          check(['Linked','Executed','Approved'][m],5,n)],
        strips('The last row evaluates only the selected evidence criterion.',
          ['Promise',labels],['Evidence',states.map(v=>['Pass','None','Old pass','Skipped','Failed'][v])],
          ['Counted',selected.map(v=>v?['Yes','ok']:['No','fail'])]));
    }
  });
})();
