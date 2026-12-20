(() => {
  'use strict';
  const q=window.quay;
  Object.assign(q.sources,{
    decision:["Cicalese, Laber & Saettler · Worst and expected decision costs","https://arxiv.org/abs/1309.2796"],
    entropy:["Google · Entropy and information gain","https://developers.google.com/machine-learning/decision-forests/binary-classification"],
    split:["Google · Greedy splits and decision trees","https://developers.google.com/machine-learning/decision-forests/growing"],
    fault:["Poole & Mackworth · Consistency-based diagnosis","https://artint.info/2e/html2e/ArtInt2e.Ch5.S5.SS3.html"],
    faults:["IJCAI · Model-based diagnosis with multiple observations (PDF)","https://ijcai.org/proceedings/2019/0155.pdf#page=2"]
  });
  const file='Case/1 7//Switch to another hidden pair. The first AD survey is free.';
  function survey(study,options) {
    // Zone 0 is the first report. The selector positions start at zone 1.
    const sector='Inspect zone/2 8//Survey numbers follow the log from left to right. Highlight a test without using it.';
    q.series('survey',study,{controls:[file,sector],defaults:[2,2],...options});
  }
  survey('reading',{
    group:'Designing a test',question:'How much should one observation reveal in a deduction puzzle?',start:'exact-reading',
    selector:'Report type',sources:'entropy decision',
    heading:'One hidden pair and three kinds of report',
    evidence:'Two seals occupy two distinct coves among six. There are 15 possible pairs. A report partitions these pairs by what a player would observe. Select a group of coves to receive the actual report for this case. The first report surveys A and D. Numbers on the islands are counts of surviving pairs that use each cove. An illustrated seal appears when all surviving pairs require it.',
    experiment:'In case 2 the AD survey finds one seal. An any-present reading leaves 9 pairs, a both-present reading leaves 14 and the exact count leaves 8. Read another zone and check its actual branch against the forecast.',
    rows:[
      ['presence-reading','Presence test','A yes answer rules out pairs entirely outside the surveyed area. It leaves open whether one or both seals are inside.','A very large area can produce the same answer for every remaining pair.','The ABC survey gives just two branches. Check how many pairs lead to each.','Give the player a yes or no test for the presence of at least one hidden item. Keep the candidate pairs fixed. Verify the partition for both answers.'],
      ['threshold-reading','Threshold test','Only a pair entirely within the area triggers yes. A rare positive can be decisive, but a negative may reveal little.','Frequent negative results can leave players with very similar choices for a long time.','Compare cases 1 and 2. A yes on the two-cove AD test identifies a pair immediately.','Change a presence probe to require two objects in the region. Preserve the region. Count candidates after both a rare positive and a common negative.'],
      ['exact-reading','Exact count test','Distinguishing zero, one and two occupants splits an ambiguous yes into two separate outcomes.','A stronger report can skip the inference a later clue was meant to teach.','Compare the 0, 1 and 2 bars before surveying ABC.','Reveal the number of hidden objects in a chosen zone. Hold the board fixed. Verify that the count branches are disjoint, exhaustive and never exclude the true pair.']
    ]
  });
  survey('split',{
    group:'Choosing the next clue',question:'Which question should I ask to rule out the most possibilities?',start:'split-gain',
    selector:'Scoring rule',sources:'decision entropy split',
    heading:'Inspect the same three branches in different units',
    evidence:'Each still-possible pair counts equally. A group of b among N pairs has probability b divided by N. The worst branch has the largest b. Expected survivors are the sum of b² divided by N over branches. A deterministic report gives information equal to the sum of −p log₂ p over nonempty branches. These are one-step scores. Hint suggests a best unused test under the selected score.',
    experiment:'Choose case 2 and inspect ABC. The 8 pairs divide into groups of 2, 4 and 2. The largest branch is 4, expected survivors are 3 and information gain is 1.5 bits. Check what happens after you actually read ABC.',
    rows:[
      ['largest-branch','Largest surviving branch','The largest branch tells you how many possibilities the least helpful report can leave. Minimizing it limits a single bad turn.','This score ignores the chance of each report and the difficulty of all later questions.','Compare the orange maximum after changing the inspected zone. Lower is better for this score.','Rank possible clues by their largest remaining branch. Keep all possible answers in scope. Verify the worst count by simulating every report independently.','worst case split'],
      ['expected-survivors','Expected survivors','A large branch is both more likely and more expensive in remaining candidates. Its size therefore enters the average twice.','If the generator favors some pairs, weighting each pair equally overstates or understates the likely remaining work.','The small orange lines show answer probabilities. The tall branch counts more often.','For a uniform candidate set, weight each report’s remaining count by its probability. Preserve all legal candidates. Compare the result against the mean over actual hidden cases.'],
      ['split-gain','Information gain','A report that separates many plausible outcomes reduces uncertainty. With equally likely pairs a balanced split can be especially informative.','Information in bits measures uncertainty under this model. It does not measure effort spent understanding the clue.','The thin orange strips show each answer’s contribution in bits. A repeated test gives zero gain.','Compute information gain for each available clue under a stated prior. Keep the hidden cases fixed. Verify zero gain for a constant clue and one bit for a balanced binary split.','Shannon entropy of answers']
    ]
  });
  survey('cost',{
    group:'Pricing a question',question:'When does the best immediate clue make the whole puzzle take longer?',start:'mean-tree',
    selector:'Planning rule',controls:[file,'Travel times/Equal,West launch,East launch//The minutes are fictional test costs. See each button for the next fare.'],
    defaults:[2,2],sources:'decision entropy split',
    heading:'Pay for a whole decision tree',
    evidence:'Only the initial report is free. The local rule divides information gain by trip cost. The two planning rules price each candidate trip plus its future branches, using either their probability-weighted mean or their maximum. All three choose among informative trips. Times are synthetic costs. The plans assume honest reports and equal chances for surviving pairs. Ties use survey-book order.',
    experiment:'Choose case 2 and East launch. The local score suggests BDF. The mean planner suggests ABDE and reports 4 minutes to finish on average. The worst-case planner can guarantee a finish in 6. Follow Hint to see how the costs change.',
    rows:[
      ['gain-per-cost','Information per cost','A quick question can be worthwhile even if it gives fewer bits than a long excursion. Dividing by cost makes that trade visible.','The best rate now can lead to branches that require expensive follow-up tests.','Inspect the suggested trip. Change the launch point without changing the report.','Rank possible questions by information gain per positive cost. Keep candidate probabilities fixed. Verify the ranking and compare with full future costs.'],
      ['mean-tree','Lowest expected total cost','Pricing every later branch can favor a less revealing first trip if it makes the remaining tests cheaper.','The average can hide a very long branch. The ranking depends on the assumed probabilities.','Try the suggested first trip. The number of minutes left depends on the answer received.','Minimize expected total test cost over the complete decision tree. Preserve the observation model. Enumerate true cases and verify average cost against the proposed plan.'],
      ['worst-tree','Guaranteed total cost','Pricing the most expensive branch at each decision gives a budget that covers every truthful case.','Protecting the slowest case can increase the average. A guarantee is valid only for the cases and actions modeled.','Compare the remaining budget with the mean planner on the same board.','Choose a plan that minimizes the maximum total cost. Keep each action’s price and possible outcomes. Verify every leaf against the guarantee and return a worst-case path.','minimax query budget']
    ]
  });
  survey('fault',{
    group:'Conflicting evidence',question:'How can one bad clue make a puzzle look uniquely solvable?',start:'false-certainty',
    selector:'Trust policy',controls:[file,'Initial reports/1 8//Read more of the survey book before choosing the next test.'],
    defaults:[2,3],sources:'fault faults',
    heading:'A single faulty report',
    evidence:'The first count is deliberately increased by one, wrapping two back to zero. Other counts are accurate. The bars sort all 15 pairs by how many reports disagree with them. Discarding a named fault and allowing a fault anywhere are different assumptions. A disagreement count alone cannot identify the cause. The true answer is shown after all eight reports.',
    experiment:'Choose case 2 with three reports. Trusting all three gives one candidate. Increase to five and it disappears. Ignore AD to recover one candidate, or permit any one faulty report to keep two. Compare with the true pair after eight reports.',
    rows:[
      ['false-certainty','False certainty','An erroneous report can eliminate the true answer but leave one plausible rival. Formal uniqueness can coexist with a broken clue.','A solver only knows the supplied constraints. Validate the observation process independently.','Read the candidate after three reports, then move to eight. Match it against the true pair.','Inject one known faulty observation. Keep the ground truth separate. Verify whether an apparently unique answer is actually correct and record when a contradiction first appears.'],
      ['discard-report','Retire a faulty clue','When a particular report is known to be invalid, removing just that constraint can restore the correct solution.','Silently dropping a clue to force a desired answer is unjustified without evidence that the report is faulty.','Compare the surviving pair count with five reports. The bars still count every original disagreement.','Allow an author to mark a verified bad clue as unusable. Preserve it in the audit log. Recompute the solution set and verify the target independently.'],
      ['bounded-errors','Allow one bad clue','Keeping any pair that disagrees with at most one report protects against one unknown failure. More candidate explanations remain open.','Two bad reports can still eliminate the truth. A relaxed checker cannot promise a unique answer.','Track the sum of the first two bars. The final count equals the number of pairs kept.','Allow at most one inconsistent report in this educational puzzle. Preserve the original readings. Verify the surviving pairs against all ways to ignore one report or none.']
    ]
  });
})();
