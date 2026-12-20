(() => {
  'use strict';
  const q=window.quay;
  Object.assign(q.sources,{
    cp:["Google OR-Tools · Enumerating feasible solutions","https://developers.google.com/optimization/cp/cp_solver"],
    arith:["MiniZinc · Variables, expressions and constraints","https://docs.minizinc.dev/en/stable/modelling.html"],
    count:["MiniZinc · Counting constraints","https://docs.minizinc.dev/en/stable/lib-globals-counting.html"],
    diff:["MiniZinc · All-different constraints","https://docs.minizinc.dev/en/stable/lib-globals-alldifferent.html"],
    logic2:["Oscar Levin · Propositional logic","https://discrete.openmathbooks.org/preview/sec_propositional.html"],
    implies:["Oscar Levin · Implications and their converses","https://discrete.openmathbooks.org/dmoi4/sec_logic-implications.html"],
    minimal:["McGuire, Tugemann & Civario · Minimum clue sets","https://arxiv.org/abs/1201.0749"],
    practice:["Research on feedback timing in mathematics practice","https://www.sciencedirect.com/science/article/pii/S0360131517300684"],
    sol:["UC Berkeley · Solving constraint problems","https://inst.eecs.berkeley.edu/~cs188/textbook/csp/solving.html"],
    filter:["UC Berkeley · Forward checking and arc consistency","https://inst.eecs.berkeley.edu/~cs188/textbook/csp/filtering.html"],
    order:["UC Berkeley · Variable and value ordering","https://inst.eecs.berkeley.edu/~cs188/textbook/csp/ordering.html"],
    regin:["Régin · All-different filtering via matchings (PDF)","https://cdn.aaai.org/AAAI/1994/AAAI94-055.pdf#page=1"]
  });
  const scene='Shipment/Dawn,Noon,Dusk,Night//Each manifest uses a different crate order.',
        width='Crates/4 6//Change the lineup length.',
        controls=[scene,'Extra clues/0 4//Add one more ticket at a time to the same lineup.'];
  function clue(study,options) {
    q.series('orders',study,{controls,defaults:[0,0],selector:'Lead ticket',...options});
  }
  clue('place',{
    group:'Placing a clue',question:'How much does one clue narrow a puzzle?',start:'fixed-position',
    heading:'One berth per crate',
    sources:'arith diff cp',
    evidence:'A constraint rules out assignments. Giving each crate a different slot leaves 5 × 4 × 3 × 2 × 1, or 120, complete orders. Every table cell counts complete orders with that particular placement. Gold means every remaining order agrees. The table enumerates the whole toy puzzle, which would become costly with many more objects.',
    experiment:'Set Extra clues to zero. A fixed slot leaves 24 orders. A ban on one slot leaves 96. Check that the counts for a given letter add up to the number of remaining orders.',
    rows:[
      ['fixed-position','Fixed-position clue','Giving one crate a slot also removes that slot from every other crate. A single fact starts several eliminations.','Strong anchors can settle the interesting choice before the player sees a second clue.','Find the gold cell. Read across its row, then down its column.','Give one item a fixed position. Keep the one-per-position rule. Count valid completions before and after the anchor and verify the reserved position.','direct anchor clue'],
      ['negative-clue','Negative clue','Forbidding one placement removes only orders that used it. The player still has to combine other facts.','Several exclusions can look informative while ruling out the same placements.','Look at the single blank cell for the named crate.','Replace the opening assignment with one exclusion. Preserve a legal solution. Count the rejected arrangements and verify each surviving position.'],
      ['either-slot','Two possible slots','A short list reduces the search while leaving a choice that another clue can resolve.','A listed slot can already be impossible under the other rules. Count actual completions before calling it a choice.','Add tickets until one of the two allowed slots loses support.','Allow an item in either of two specific slots. Preserve both initially. Verify which later clue disambiguates them and that the intended slot survives.'],
      ['end-clue','Endpoint clue','The two ends share a spatial property. Naming it restricts a crate without picking a side.','Many rules based on distance preserve a reflected answer. Add direction when orientation matters.','Compare the equal counts at the left and right ends before adding another ticket.','Confine one item to either end. Keep the row length fixed. Check both orientations, then test a directional clue that distinguishes them.']
    ]
  });
  clue('order',{
    group:'Relative position',question:'Why does my ordering puzzle still work backwards?',start:'precedence',
    heading:'Direction and distance answer different questions',
    sources:'arith cp',
    evidence:'Store each crate’s slot as an integer. A comparison sets direction, an absolute difference sets distance, and a signed difference of one sets both. Mirroring the row preserves an unsigned distance. The between rule here is strict and accepts either orientation.',
    experiment:'Start without extra clues. Compare 60 orders for precedence, 48 for adjacent crates and 24 for a directed adjacent pair. Turn off the overlay and try the same reversed pair.',
    rows:[
      ['precedence','Precedence clue','One item must come earlier. With no other clues, exactly half the orders put the pair in that direction.','Earlier does not specify how far apart the crates sit. Players may read “before” as “just before.”','See which last slot is impossible for the earlier crate.','Require one item before another. Preserve intervening slots. Verify both a separated and an adjacent legal arrangement and reject reversed order.'],
      ['adjacency','Undirected adjacency','Two crates form a movable block. Both internal orders survive because the clue describes contact.','At an endpoint there is only one possible neighbor. Adjacency loses much of its flexibility there.','Compare the number of placements at the ends with those in the middle.','Keep two pieces next to each other in either order. Verify both orientations at the ends and in the middle, and reject a gap.'],
      ['exact-gap','Exact gap','One intervening crate means the two named slot numbers differ by two. Either end can come first.','Counting the intervening positions as the distance creates an off-by-one error.','Look for more support at the middle slot, where either direction fits.','Write an exact intervening-item clue. Keep both directions legal. Check the index difference and reject one position too few and one too many.'],
      ['between-clue','Strict betweenness','A middle item must have one named neighbor somewhere on each side. The two outside items may swap sides.','Betweenness gives no immediate contact requirement. Using it to imply a three-item block is ambiguous.','The middle item cannot occupy either endpoint. Try separating it from both other items.','Require one item strictly between two others. Preserve spacing freedom. Test both orientations, nonadjacent witnesses and an invalid endpoint.'],
      ['immediate-successor','Immediate successor','A directed pair behaves like a single larger piece with its internal order fixed.','A chain of these clues can consume a whole row and remove the need for other deductions.','The first crate loses the last slot and its partner loses the first.','Make the second piece immediately follow the first. Keep other pieces movable. Reject reversal and separation, then count legal starting positions.']
    ]
  });
  clue('logic',{
    group:'Combining statements',question:'Can both halves of an either-or clue be true?',start:'exclusive-or',
    heading:'Test the cases where both statements agree',
    sources:'logic2 implies cp',
    evidence:'Think of the two assertions on a ticket as yes or no questions. Both OR variants admit one true answer. They differ when both answers are true. A conditional rules out a true premise paired with a false conclusion. A two-way conditional also rules out the reverse. These tickets use “last” for the OR pair and “second” for the other three.',
    experiment:'Choose Dawn and zero extra clues. Put C first and E last. Compare inclusive and exclusive OR. Next, try a row with E second and C away from first under the one-way and two-way rules.',
    rows:[
      ['conjunction','Conjunction','An AND clue needs both facts to hold, so the feasible orders are the intersection of two sets.','A single compound ticket can carry several facts. Ticket count alone can understate how much it reveals.','Two slots become fixed at once. Place one correctly and break the other.','Combine two facts into an AND clue. Keep their meaning independent. Test all four truth combinations and accept only the pair of true facts.'],
      ['inclusive-or','Inclusive OR','One true fact is enough. An arrangement that satisfies both facts still belongs in the answer set.','Everyday “either” can suggest that only one is allowed. Say explicitly that both can apply.','Find an arrangement with both named endpoints occupied as stated.','Write a clue that accepts one or both indicated facts. Keep the endpoints fixed. Check the overlap case and reject two false facts.'],
      ['exclusive-or','Exclusive OR','Exactly one assertion must hold. Satisfying both disqualifies an otherwise promising answer.','If the two assertions cannot coexist anyway, exclusive and inclusive OR have the same effect.','Compare the count with inclusive OR. Six orders disappear in the five-crate opening.','Require exactly one of two compatible statements. Keep their individual meaning. Verify one-true cases and reject both-true and both-false cases.','xor either but not both'],
      ['conditional-clue','One-way implication','A true premise forces the conclusion. With a false premise the clue imposes no restriction on the conclusion.','Reading the rule backwards unfairly removes cases where the conclusion has another cause.','Try satisfying the second statement without satisfying the first.','Make one placement imply another. Preserve all unrelated choices. Explicitly test the converse and the case where the premise is false.'],
      ['biconditional','If and only if','The two statements must agree. They can succeed together or fail together.','Players may assume that the rule requires both facts. Include an example where neither applies.','Compare with the one-way condition. The reverse implication removes another set of orders.','Link two conditions in both directions. Keep their truth tests explicit. Verify the both-false arrangement, the both-true arrangement and both mismatches.']
    ]
  });
  clue('quota',{
    group:'Counting clues',question:'How can I give a total without naming the exact pieces?',start:'exact-count',
    heading:'Count membership in a region',
    sources:'count diff',
    evidence:'Three named crates can sit anywhere. A counter tests how many land in slots 1 to 3. “At least two” admits two and three. “At most two” admits every attainable lower total as well. Fitting three named crates into five places with only two outside positions already rules out zero.',
    experiment:'Set extra clues to zero. Count the orders lost by changing the lower bound to equality. Those 12 orders have all three named crates in the front.',
    rows:[
      ['lower-bound','At least a quota','A lower bound leaves room for a third qualifying crate even after the second arrives.','Once the minimum is met, this clue alone cannot constrain the remaining pieces.','Try filling all three front slots with named crates.','Require at least a stated total in a region. Keep its capacity fixed. Verify one below the threshold, the threshold and a valid surplus.'],
      ['upper-bound','At most a quota','A cap closes the region to further qualifying crates as soon as the quota is reached.','The cap alone does not demand that even one crate qualify. Other rules may still force a minimum.','Place two named crates first and inspect the support for the third.','Cap the count of marked pieces in a zone. Preserve all lower feasible counts. Verify the last legal placement and reject the first excess.'],
      ['exact-count','Exact cardinality','An exact total imposes a minimum and a maximum. Too few remaining positions can make the minimum impossible before the zone is full.','Repeated exact totals can reveal a hidden placement through subtraction. Check intersections between zones.','Start with both unmarked crates. The remaining front slot cannot supply two marked ones.','Require an exact count in a defined set of positions. Keep the identities free. Verify early failure when too few positions remain, then count orders at equality.']
    ]
  });
  clue('math',{
    group:'Arithmetic restrictions',question:'Which arithmetic clue leaves several possible pairs?',start:'sum-clue',
    heading:'Numbers describe positions',
    sources:'arith diff',
    evidence:'A crate’s number is its one-based slot. Count the distinct ordered pairs that satisfy the equation. For each pair, the remaining three crates have six orders before other rules apply. Swapping the pair preserves addition and multiplication. It need not preserve subtraction or a directed ratio.',
    experiment:'At zero extra clues, sum 4 admits the ordered pairs (1,3) and (3,1). The tempting pair (2,2) would occupy the same slot twice. Compare with the difference of 2.',
    rows:[
      ['sum-clue','Sum clue','A fixed total ties a high position to a low one while leaving their orientation open.','One number can be counted twice by mistake. The distinct-slot rule can remove that apparent solution.','Track the absence of the midpoint where two positions would coincide.','Constrain two different slot numbers by their sum. Keep swaps legal. Enumerate ordered pairs, exclude collisions and verify the total completion count.'],
      ['signed-difference','Signed difference','Subtracting in a stated order gives a direction as well as a gap.','Replacing the signed difference with an absolute value admits reversed solutions.','Three ordered pairs fit a positive difference of two across five slots.','Give an ordered difference between two positions. Preserve the sign and range. Verify both boundary pairs and reject the reversed assignment.'],
      ['product-clue','Product clue','Only factor pairs inside the available range can satisfy the product. A large factor can eliminate an entire branch.','One surviving factor pair may reduce the puzzle to swapping two labels.','The product 12 excludes 2 × 6 on this five-slot pier.','Use a product to limit two item positions. Keep the slot bounds explicit. Check all factor pairs in both orders and reject factors outside the row.'],
      ['ratio-clue','Ratio clue','One slot must be a fixed multiple of another. The larger one can take only certain values.','A zero-based index gives a different puzzle. Fix the numbering that players see before doing the arithmetic.','Only even slots can serve as the doubled position.','Express a directed integer ratio between two labeled positions. Keep indexing consistent. Verify the smallest and largest allowed pairs and a nonmultiple.']
    ]
  });
  clue('proof',{
    group:'Verifying an answer',question:'How do I prove that my puzzle has exactly one solution?',start:'unique-solution',
    selector:'Last fact',controls:[scene,width],defaults:[0,5],sources:'cp diff',
    heading:'Find a second witness',
    evidence:'This board counts every order. A green light from one successful playthrough establishes feasibility. To prove uniqueness, exclude that whole order and finish searching for another. An interrupted search cannot certify uniqueness or impossibility. Crates here are labeled and mirrored arrangements count separately.',
    experiment:'Choose Dawn and five crates. The first three slots are fixed. The final two can swap. Compare the count before and after the last fact, then force two crates into slot 1.',
    rows:[
      ['contradiction','Contradictory clues','Two distinct crates require the same position. Even an empty board has no acceptable finish.','A failed attempt by itself proves little. Here the conflict was checked against every order.','Look at the two tickets naming slot 1. No cell has support.','Create an unsatisfiable test case by changing one constraint. Keep every other rule. Verify zero completions and restore a valid case by removing the conflict.','unsatisfiable impossible invalid puzzle'],
      ['second-solution','Alternative solution','Leaving two interchangeable positions unclaimed admits a second valid arrangement. A stored answer can accidentally reject it.','Two labeled arrangements may represent one outcome when the pieces are truly interchangeable. Decide what counts as different.','Place the first three crates as shown. Try both ways to finish using Undo.','Look for a second solution that satisfies all visible clues. Preserve the intended rules. Return both witnesses and verify them with the same acceptance test.','multiple solutions ambiguity'],
      ['unique-solution','Unique solution','Fixing all but one crate forces the last slot by elimination. Exhaustive counting confirms that exactly one order remains.','Uniqueness says nothing about whether a human can find the order without guessing. Test a deduction path separately.','Every row and column has one gold cell. Try violating one ticket.','Require exactly one solution under the stated equivalence rules. Keep the starting clues. Find one full witness, block it, then prove no second solution exists.','uniqueness check solver']
    ]
  });
  clue('strip',{
    group:'Editing the clue set',question:'If every remaining clue matters, is this the shortest clue list?',start:'minimum-clues',
    selector:'Editing pass',controls:[scene,width],defaults:[0,5],sources:'minimal cp',
    heading:'Removing one more clue and finding the fewest clues are different tasks',
    evidence:'Minimum-clue research asks for the smallest set that still identifies one answer. These original tickets demonstrate the distinction on a tiny deck. A run such as CE at 1–2 fixes two crates in that order. Each ticket counts as one unit. The greedy editor removes the run tickets first. The exhaustive editor checks subsets in order of size.',
    experiment:'Choose five crates. Compare six initial tickets, four after the greedy edit and two in the shortest subset. Verify all three retain one order. Count the facts inside the two runs as well.',
    rows:[
      ['redundant-clue','Redundant clue','A second fact can confirm something already forced by other clues. It adds a cross-check without excluding more answers.','Redundant evidence can reassure a player or hide the useful clue among repetitive text. Test readability with real players.','Read the order chain. Check how the two run tickets repeat information.','Add an independent check of a consequence already implied by the puzzle. Preserve the full answer set. Remove the check and verify that no new answer appears.'],
      ['irreducible-clues','Irreducible clue set','A deletion pass keeps a clue only when removing it would admit another answer. Each survivor matters within that particular set.','Deletion order can discard compact clues first. A different subset may be shorter.','Count the order tickets that survive after the runs are crossed out.','Delete redundant clues one at a time in a documented order. Preserve uniqueness. Remove each survivor independently and provide a newly admitted witness.','minimal clues deletion'],
      ['minimum-clues','Minimum clue set','Checking every smaller subset rules out a shorter sufficient list. The result can combine facts that a greedy pass discarded.','The number of subsets doubles with each additional candidate clue. Shortest by ticket count also ignores reading cost.','See how the two runs force the remaining gap. Compare kept tickets with trials.','Minimize the number of allowed clue cards for the same unique answer. Preserve the candidate pool and cost rule. Exhaust smaller subsets or provide a proof of the lower bound.']
    ]
  });
  clue('feedback',{
    group:'Checking player moves',question:'Should the puzzle warn me as soon as a move makes it impossible?',start:'finish-check',
    selector:'Feedback',controls:[scene,width],defaults:[0,5],sources:'sol cp practice',
    heading:'Decide which failure the interface is allowed to expose',
    evidence:'A local rule can be checked as soon as both of its crates have been placed. A stronger checker asks whether any full solution still extends the prefix. Final-only scoring waits for every crate. These are design policies. Research on feedback timing in mathematics practice gives context but does not choose a winning policy for this puzzle. Hint always provides optional help.',
    experiment:'Choose Dawn and five crates. Place E first. The full solver rejects this prefix. The placed-pair check waits until another crate breaks a pair. Try the same two choices with final-only feedback.',
    rows:[
      ['finish-check','Final-only feedback','Waiting until the row is complete lets players commit to an entire hypothesis before seeing a verdict.','A distant early mistake can make the final failure hard to trace. Allow review and undo.','Place E first at Dawn. The answer count stays hidden until the row is complete.','Delay correctness feedback until submission. Preserve edit and undo. Verify that partial attempts disclose no verdict and each full attempt receives one.'],
      ['local-check','Local rule feedback','Checking a pair once both ends are present can point to a specific broken rule.','An unplaced piece can make the current row impossible even when every filled pair agrees.','At Dawn, place E then C. Look for the first broken pair.','Check only constraints whose required inputs are present. Preserve the answer set. Test a locally consistent dead end and a directly broken rule.'],
      ['future-check','Completion feedback','Counting legal continuations catches an impossible placement even before its partner appears.','An instant global verdict can act like a solution oracle. Offer a quieter mode for players who want to reason unaided.','At Dawn the first E leaves zero orders. Undo restores one complete path.','Offer an optional solvability check after each edit. Preserve player control. Test a partial dead end, a valid prefix and recovery after undo.']
    ]
  });
})();
