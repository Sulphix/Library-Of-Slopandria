(() => {
  'use strict';
  const q=window.quay;
  Object.assign(q.sources,{
    generation:["IJCAI · Constructing solvable initial states","https://ijcai.org/proceedings/2019/646"],
    states:["Poole & Mackworth · State spaces","https://artint.info/3e/html/ArtInt3e.Ch3.S2.html"],
    planning:["Poole & Mackworth · Forward planning","https://artint.info/3e/html/ArtInt3e.Ch6.S2.html"],
    bfs:["Breadth-first search · Unit-cost shortest paths","https://cp-algorithms.com/graph/breadth-first-search.html"],
    dp:["Poole & Mackworth · Cost to goal and inverse graphs","https://artint.info/html1e/ArtInt_68.html"],
    mit:["MIT · Proving puzzle impossibility with invariants (PDF)","https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2005/f0868436f25f4159c6e761fe6083ab44_cp7fsol.pdf#page=2"],
    scoring:["Pelánek · Modeling puzzle difficulty against player data (PDF)","https://www.fi.muni.cz/~xpelanek/publications/flairs-sudoku.pdf#page=1"],
    hints:["Wauck et al. · Hints and player experience (PDF)","https://www.sift.net/sites/default/files/publications/wauck_iui2017hints.pdf#page=2"],
    guide:["Mehrvarz et al. · Review of hint modalities (PDF)","https://www.cs.cmu.edu/~bmclaren/pubs/MehrvarzEtAl-TheImpactOfHintModalityInDGBLSysLitReview-ICLS2025.pdf#page=1"]
  });
  const n='Ballast/3 6/ blocks/Change the total and its target together.';
  const goal='Target/At the far end,Split cargo,Leave one in A//Change the target counts printed below the hoppers.';
  const study=(key,config)=>q.series('cargo',key,{controls:[n,goal],defaults:[5,1],...config});
  study('operator',{
    group:'Defining a move',question:'Why does changing one transfer rule make a puzzle impossible?',start:'pour-to-limit',
    selector:'Transfer',sources:'states planning',
    heading:'One button, three different operations',
    evidence:'Each position records how many blocks sit in each hopper. The capacities are 4, 3, 3 and 4. Every press sends blocks between neighbors. It counts as one move even if several blocks move together. The solver creates an edge only when the operation is legal, then works backwards from the target.',
    experiment:'Keep five blocks and Split cargo. The shortest single-block finish takes 11 presses. Pouring to the limit takes 6. Pairs cannot reach this target. Try pairs again with four blocks at the far end.',
    rows:[
      ['unit-transfer','Single-unit move','Each legal press moves one block. A player can stop at an exact count without filling the next hopper.','Fine control can turn a known solution into many repetitive presses. Check action count separately from reasoning.','Press A→B. Only one block crosses and the destination can remain partly full.','Move one item per action between adjacent containers. Preserve capacities and totals. Check empty sources, full destinations and exact intermediate amounts.'],
      ['pour-to-limit','Pour to the limit','A transfer stops when its source empties or its destination fills. Intermediate amounts become inaccessible in a single move.','Combining several transfers into one action can remove solutions that depended on stopping halfway.','Press A→B from the opening. Count how many blocks moved in one press.','Make a transfer continue to the first capacity or depletion boundary. Keep container sizes fixed. Verify the amount, conservation and existence of a route to the goal.'],
      ['paired-transfer','Paired movement','Shifting two blocks together preserves whether each hopper holds an odd or even count. Some targets are excluded immediately.','A spare single block cannot move on its own. A capacity that looks sufficient may have only one free space.','Look at C and D on the five-block split. They start even and must end odd.','Require two items per transfer. Preserve the starting counts. Check capacity, parity and at least one reachable and one impossible target.']
    ]
  });
  study('direction',{
    group:'Recovering from a move',question:'Can a legal move leave a puzzle running but unwinnable?',start:'one-way-sink',
    selector:'Direction',sources:'states dp adventure',
    heading:'Reachable from here and able to finish',
    evidence:'A directed graph separates two questions. Which states can the player reach from here? Which states have a path to the goal? The stranded count includes reachable states outside the second set. It stops exploring a route when the goal is met. Undo is an external study tool and does not add reverse edges to the puzzle.',
    experiment:'Keep five blocks and Split cargo. Compare the three stranded counts. With No return from D, take B→C, C→D, then repeat A→B, B→C, C→D three times. D now has four blocks. Try Undo.',
    rows:[
      ['reversible-move','Reversible moves','Each unit transfer can be immediately reversed. When the initial state can finish, a detour can always return to it.','Cycles can make the puzzle feel repetitive even when no position is permanently lost.','Try A→B then B→A. The original state and shortest distance return.','Provide a true inverse for each legal transfer. Hold capacities fixed. Verify the inverse restores the complete prior state and count reachable positions without a finish.'],
      ['one-way-sink','Irreversible sink','Moving cargo into D removes it from circulation. Overshooting a target there can destroy every finish even when other moves remain.','Some irreversible moves are harmless. Test the specific target and the remaining resources before declaring a softlock.','Try overfilling D. The other hoppers still allow moves while the route count disappears.','Add one irreversible destination. Preserve all other transfers. Enumerate states reachable from the start that cannot reach the goal and provide a recovery policy.','softlock dead end'],
      ['one-way-flow','One-way progress','Every move sends a block farther east. There are no cycles, so the player cannot undo a poor placement through normal play.','Acyclic play can still reach a wrong terminal state. Unique direction does not imply a solution.','Compare stranded positions with the version where only D locks.','Allow transfers only toward the final end. Keep the target. Verify that every move advances a monotone measure and find each reachable dead end.']
    ]
  });
  study('proof',{
    group:'Proving impossibility',question:'Can I rule out an impossible puzzle before searching all positions?',start:'parity-proof',
    selector:'Check',controls:['Ballast/4 5/ blocks','Repair/Original,Repair//Restore a compatible target or enable the missing move.'],defaults:[5,0],
    sources:'mit states',
    heading:'Find a property every possible move respects',
    evidence:'An invariant stays unchanged through every legal move. A monotone quantity may move in only one direction. A capacity bound limits every legal state. Any violation proves impossibility. Passing an individual check is only necessary. These examples also enumerate the full state graph to test the repaired instance.',
    experiment:'Toggle Repair within each check. The total and capacity cases restore a compatible target. The parity case permits one-block transfers. The direction case enables reverse moves. Verify a finite route in each repair.',
    rows:[
      ['conserved-total','Conserved quantity','Every transfer subtracts and adds the same amount. The target asks for one extra block that no legal action can create.','Matching totals cannot identify distribution, capacity or directional conflicts.','Compare the board sum and target sum, then perform a transfer. The mismatch remains.','Identify the conserved total in a transfer puzzle. Keep every move balanced. Test a target with one extra item, then verify a corrected target with a real solution.'],
      ['capacity-bound','Capacity bound','A target demanding four blocks in a three-block hopper falls outside the legal state space even with the right overall total.','A legal target at capacity may still be unreachable under the transfer rules.','Read B’s three available spaces against its target of four.','Validate each target against its individual capacity before searching. Preserve the total. Test exactly full, one over and a capacity-valid unreachable case.'],
      ['parity-proof','Parity invariant','Adding or subtracting two preserves oddness in each hopper. One inconsistent parity is enough to rule out the goal.','An action that changes the affected count by one breaks this proof. Audit special moves as well as common ones.','Read E for even and O for odd. Move a pair and verify the letters stay the same.','Prove a parity invariant by checking every allowed action. Preserve the puzzle’s move set. Compare start and target, then test the proof after introducing a single-unit move.'],
      ['monotone-proof','Monotone obstruction','With only eastward moves, the final hopper’s count cannot decrease. Starting above its target rules out every solution.','The proof fails as soon as an action can remove cargo from D.','Compare D’s initial four blocks with its smaller target. Repair opens the return direction.','Find a quantity that never decreases. Preserve all stated actions. Reject a goal below the initial value and test a reverse action that invalidates the argument.']
    ]
  });
  study('construct',{
    group:'Generating starts',question:'How can I shuffle a puzzle without accidentally making it unsolvable?',start:'reverse-construction',
    selector:'Construction',controls:[n,'Setup steps/1 4//Also selects the exact shortest-path layer.'],defaults:[5,3],sources:'generation dp',
    heading:'Build from a valid predecessor',
    evidence:'Here only one-block eastward moves are legal. Walking forwards from a finished position makes eastward progress that cannot be undone. Instead, choose a state with a valid move into the current state. Repeating that process records a route back. The layer selector examines all states exactly the requested distance away and favors more shortest routes, breaking ties by the highest A-to-D count vector.',
    experiment:'Keep five blocks and three setup steps. The forward shuffle cannot finish. The reverse setup offers a three-step route. Compare its start and route count with the layer selector. Verify each proposed path in ordinary play.',
    rows:[
      ['forward-scramble','Forward scramble','Applying ordinary moves to the solved board is easy to generate. Under one-way rules, however, no legal step can return the moved cargo west.','A useful guarantee requires invertible moves or a separate solvability check. Even reversible shuffles can cancel themselves.','Compare the opening D count with the target after a forward shuffle.','Generate a starting position by legal forward moves from the target. Hold the move set fixed. Validate a real return path and reject failures before showing the level.'],
      ['reverse-construction','Reverse construction','Choosing predecessors creates a playable forward witness. Every generated step can legally return to the state it came from.','A known witness may be longer than the shortest path in a puzzle with shortcuts. Check its actual distance.','Use Hint to follow the return path. D’s missing cargo can arrive from the west.','Generate starts by walking valid predecessors from a target. Preserve all move restrictions. Replay the recorded solution forward and separately measure minimum distance.','backward generation inverse scramble'],
      ['distance-layer','Exact-distance selection','Computing distance from every state to the goal lets a generator choose among starts with a specified shortest path length.','A distance layer can be empty or contain many mechanically similar boards. Equal length is no guarantee of equal challenge.','Change Setup steps. Compare the number of eligible states with the selected board’s best-route count.','Choose a solvable state from a specified minimum-distance layer. Preserve the transition rules. Verify no shorter path exists and define behavior for an empty layer.']
    ]
  });
  study('tariff',{
    group:'What counts as optimal',question:'How can a longer puzzle solution be cheaper?',start:'action-cost',
    selector:'Objective',controls:[n,'Bridge toll/1 6//Direct A–D trips use this price under cost scoring.'],defaults:[5,4],sources:'dp planning',
    heading:'Choose the units before comparing plans',
    evidence:'Every move transfers one block. A direct bridge joins A and D. The first solver ignores price and reports what its shortest plan would cost under the displayed toll. The second pays one per neighboring trip plus the listed price for each bridge trip instead of one. The third adds the receiving hopper’s current load to either price. All prices are positive and illustrative.',
    experiment:'With five blocks and a toll of four, a shortest five-trip plan costs 14 under the posted prices. A neighboring-only plan can finish for 11. Lower the toll to one and compare the suggested arrows again.',
    rows:[
      ['action-count','Minimum action count','Treating every press equally favors short routes, including expensive shortcuts.','A shorter plan can cost more time or resources. Name the quantity that the solver optimizes.','Compare Trips left with the same plan’s price at the current toll.','Minimize the number of inputs. Keep each action atomic. Verify a shortest route, then score that same route under the actual resource prices.'],
      ['action-cost','Minimum path cost','Adding the prices over the whole route can justify several small transfers instead of one expensive shortcut.','Changing a price can create ties. Several different routes may be equally optimal.','Raise the price above three and see which first moves stop using the bridge.','Score complete routes by their sum of positive action costs. Keep legal moves fixed. Compare against unit-cost search and verify both sides of the break-even price.'],
      ['state-cost','State-dependent price','A crowded destination costs more to load. Reordering two otherwise similar moves can lower the total.','Using one fixed price per arrow discards the destination’s changing occupancy.','Press B→C and inspect the new price of A→B. Undo and compare.','Compute action costs from the state before each move. Preserve fixed base charges. Replay two different orders and independently sum their per-move prices.']
    ]
  });
  study('choices',{
    group:'Evaluating a choice',question:'Can a move be safe without being the fastest way to finish?',start:'viable-action',
    selector:'Highlight',controls:['Ballast/3 5/ blocks','Target/Two on the left,Split cargo,Two in B'],defaults:[5,1],sources:'states dp',
    heading:'Legal, viable and optimal are nested sets here',
    evidence:'Every legal arrow obeys the immediate transfer rules. A viable one also has a route to the goal afterward. A unit-cost optimum reduces the remaining distance by exactly one. This position is chosen to separate the three tests. The buttons always permit legal play, including mistakes.',
    experiment:'At the default split there are three available moves. A→B finishes. C→B needs a detour, but you can recover. C→D overshoots an irreversible target. Undo between trials.',
    rows:[
      ['legal-action','Legal action','An action is available when it has a block, a permitted direction and space at the destination.','Immediate legality cannot promise eventual success. Calling every highlighted move “safe” would mislead the player.','All three active buttons correspond to gold arrows in the default study.','Expose legal actions using local checks only. Preserve risky moves. Verify both a legal dead end and a blocked move that would exceed capacity.'],
      ['viable-action','Viable action','A viable move preserves at least one continuation. It need not advance the shortest available plan.','Checking every continuation can be expensive in large state spaces. An incomplete search cannot certify a dead end.','C→B remains highlighted even though it takes the long way around.','Mark actions whose successor can still reach the goal. Preserve detours. Verify that at least one continuation exists for every marked action.'],
      ['optimal-action','Optimal action','A unit move is on a shortest path if it lowers the remaining move count by exactly one.','An optimal-only hint can hide safe alternatives players might prefer. Include ties when several paths are equally good.','Only A→B finishes in one move in the default split.','Identify every move on a shortest solution. Preserve all valid alternatives in ordinary play. Verify the drop in distance and test a safe but slower option.']
    ]
  });
  study('metrics',{
    group:'Measuring a board',question:'Why can two equally long puzzles feel different?',start:'shortest-count',
    selector:'Inspect',sources:'scoring dp generation',
    heading:'Count decisions before interpreting difficulty',
    evidence:'Pelánek compared models with human puzzle performance and identified both the complexity of individual deductions and the dependencies among them. Here distance, route count and stranded states are exact properties of a different toy puzzle. They can suggest which cases to test. Player difficulty still needs observation. A different sequence of arrows counts as a different route, even when two transfers commute.',
    experiment:'Keep five blocks and Split cargo. The board has 1,840 shortest sequences, each 11 moves long. Of 46 positions reachable before or at the goal, three have no finish. Compare another target without changing the amount.',
    rows:[
      ['goal-distance','Remaining distance','Solving backwards assigns each position a minimum remaining move count. A legal detour can increase it.','Counting identical presses equally ignores the effort needed to discover each move.','Take an optimal arrow. The number of moves left drops by one.','Measure remaining minimum distance at each player action. Preserve the goal. Verify the distance for a known solution and compare detours with observed play.'],
      ['shortest-count','Number of optimal solutions','Summing the optimal continuations across all shortest first moves counts the distinct best action sequences.','Independent moves can be reordered without changing a player’s underlying insight. A large count may overstate variety.','Try the two opening arrows separately and add their remaining best-route counts.','Count shortest action sequences without enumerating every playthrough. Preserve ties. Verify the count against exhaustive small cases and label whether reordered moves count separately.'],
      ['stranded-states','Stranded positions','Comparing positions reachable during play with those that can still finish reveals traps that a winning path never visits.','Counting positions equally does not measure how often real players enter them. Collect play traces before assigning a failure rate.','Watch the stranded total after moving cargo into D. Gold marks immediate stranding moves.','Partition reachable positions by whether the target remains reachable. Stop exploration at the goal. Verify a witness path into each dead region and measure actual visits separately.']
    ]
  });
  study('coach',{
    group:'Hint specificity',question:'How much help can I offer without giving away the puzzle?',start:'focus-hint',
    selector:'Hint level',sources:'hints guide dp',
    heading:'Offer a ladder of help',
    evidence:'Wauck and colleagues examined player experience alongside behavior in a spatial puzzle. A 2025 review of learning games found mixed results for text hints. Here the four tiers are design choices to test with players. All but the first use one current shortest route. With the overlay off, press Hint to request help. The advice changes after a move.',
    experiment:'With the same starting position compare a reminder, a highlighted source, one transfer and the route. Turn Debug overlay off and try Hint after a detour. Check that the advice matches the new position.',
    rows:[
      ['goal-hint','Goal reminder','Restating the discrepancy directs attention without naming a move. The player still has to find a way to repair it.','Repeating a familiar objective may do little for a player who has misunderstood a transfer rule.','Compare the current stacks with the target strip. No particular arrow is selected.','Offer a first hint about the unmet goal. Preserve the player’s choice of move. Verify that it reveals no specific action and remains accurate after edits.'],
      ['focus-hint','Attention cue','Identifying a promising source reduces the search while leaving the destination for the player to infer.','If that source has only one outgoing move, this hint effectively gives away the action.','Look for the ring around the suggested source and count its legal exits.','Direct attention toward one useful object without moving it. Preserve all alternatives. Check that the highlighted object participates in a solution and count its available actions.'],
      ['next-hint','Next-step hint','A concrete transfer lets the player recover momentum while leaving the rest of the solution open.','Stale advice can lead to an illegal action after the player changes the board. Recompute it on every request.','Try a different legal move before asking again. The suggested source or destination can change.','Offer one legal move on a verified route. Keep the board unchanged until the player acts. Recompute after a detour and test a state with no possible finish.'],
      ['worked-route','Worked solution','A complete sequence makes the starting assumptions and the order of every step inspectable.','Revealing the full route can remove the discovery the player came for. Put it behind an explicit request.','Read the steps left to right. Perform the first transfer and compare the remaining plan.','Provide an optional worked solution from the current state. Keep the original puzzle playable. Replay each step and verify the goal, then test a changed start.']
    ]
  });
})();
