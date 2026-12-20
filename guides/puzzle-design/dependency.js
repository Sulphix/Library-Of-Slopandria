(() => {
  'use strict';
  const q=window.quay;
  Object.assign(q.sources,{
    gilbert:["Ron Gilbert · Puzzle dependency charts","https://www.grumpygamer.com/puzzle_dependency_charts/"],
    adventure:["Ron Gilbert · Avoiding dead ends in adventures","https://grumpygamer.com/why_adventure_games_suck/"],
    nicholson:["Scott Nicholson · Escape-room organizations (PDF)","https://scottnicholson.com/pubs/erfacwhite.pdf"],
    topo:["NetworkX · All topological orders","https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.dag.all_topological_sorts.html"],
    anc:["NetworkX · Ancestors","https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.dag.ancestors.html"],
    desc:["NetworkX · Descendants","https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.dag.descendants.html"],
    reduce:["NetworkX · Transitive reduction","https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.dag.transitive_reduction.html"],
    scc:["NetworkX · Strongly connected components","https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.strongly_connected_components.html"]
  });
  const diagram=(study,options)=>q.series('workshop',study,{
    controls:['Clues supplied/0 3//Begin with A, then B, then C already known.','Inspect/A,B,C,D,E,F,G//Choose the discovery to explain. The gold outline marks it.'],
    defaults:[0,3],...options
  });
  diagram('layout',{
    group:'Discovery order',question:'How do I keep a puzzle moving while someone is stuck on one part?',start:'parallel-chains',
    selector:'Layout',sources:'gilbert nicholson topo',
    heading:'Sketch the final need and work backwards',
    evidence:'Ron Gilbert describes working back through puzzle needs. Scott Nicholson documents different ways escape-room puzzles connect. Here an arrow points from an earlier fact to the discovery it enables. Every incoming arrow is required. Each legal order lists the seven discoveries once. Different orders can reach the same set of known facts. No movement or reading time is modeled.',
    experiment:'Begin with no clues supplied. A chain admits one finish order. The open layout admits 720. Learn A then D in the parallel layout. Undo twice and reverse the moves. The same remaining facts are available.',
    rows:[
      ['clue-chain','Linear clue chain','A single next discovery keeps the required context close to the fact that uses it.','One unreadable clue can halt every other discovery. A second approach or an optional hint can help.','Follow the only ready node from A through G.','Give each step one clear predecessor. Preserve the final deduction. Verify the empty start, the single legal order and a recovery option at each bottleneck.'],
      ['open-clues','Open clue pool','Six independent observations can be gathered in any order. The final beacon still needs all six.','An unstructured pool may leave players unsure which facts still matter. Show progress without giving away the solution.','Read the count before and after the first discovery. Five remaining pieces can be ordered in 120 ways.','Allow independent evidence gathering. Preserve all requirements for the final synthesis. Check several discovery orders and confirm the last missing fact still blocks the finale.'],
      ['fan-out','Clue fan-out','One discovery enables many separate leads. The introductory fact can teach the rule before the board opens.','A common root is a bottleneck. A missed starting clue hides every possible branch.','Take A and watch five nodes become available together.','Use one introductory observation to open several independent leads. Keep the final requirements intact. Verify the frontier before and after the introduction.'],
      ['parallel-chains','Parallel clue chains','Independent strands give the player another thread to follow when one inference stalls. Their terminal facts meet at the beacon.','A shared hidden prerequisite can quietly make supposedly independent strands depend on one another.','Try alternating between the upper and lower chain. Then complete one before starting the other.','Design two independent discovery chains with a shared final inference. Keep their internal order fixed. Verify that every interleaving respecting those orders remains legal.'],
      ['nested-synthesis','Nested synthesis','Smaller groups of clues feed an intermediate conclusion. That result opens another group before the final synthesis.','A shared intermediate conclusion can become the only open problem halfway through the puzzle.','After A, B and C, only D is ready. Taking D opens E and F.','Add an intermediate synthesis between two groups of clues. Preserve the evidence behind each conclusion. Test both orders within each group and the central bottleneck.']
    ]
  });
  diagram('joins',{
    group:'Combining discoveries',question:'Can I let players miss a clue and still finish the puzzle?',start:'quorum-gate',
    selector:'Final condition',defaults:[0,6],sources:'gilbert count topo',
    heading:'How many strands must the final inference use?',
    evidence:'Three independent strands end at D, E and F. The final rule counts those endpoints. A discovery is essential if every finish from the current position includes it. A finish order stops immediately at G, even if some optional leads were already explored. Subset gates need this explicit rule because ordinary topological orders always include every node.',
    experiment:'With zero supplied clues, learn A then D. The one-of-three board allows G immediately. For two-of-three, also learn B and E. Compare shortest finish lengths of 3, 5 and 7.',
    rows:[
      ['and-gate','Require every strand','Requiring all terminal clues makes each investigation meaningful to the final inference.','A single inaccessible strand can block otherwise complete work. Check every prerequisite.','Watch the essential list shrink as clues are collected. G waits for the last endpoint.','Require all evidence strands before the synthesis. Keep each strand independent. Withhold each endpoint in turn and check that none can be silently skipped.'],
      ['quorum-gate','Require a subset','A two-of-three threshold tolerates one missing strand while still requiring players to combine evidence.','If the missing strand carries a necessary story fact, a legal finish can lack context.','Complete any two chains. G turns gold while the third can remain untouched.','Offer several equivalent evidence strands with a stated threshold. Preserve a reason for every accepted subset. Test every minimal winning subset and one fewer.','k of n alternative solutions'],
      ['or-gate','Any sufficient lead','One complete lead can establish the final answer. A player can recover from a missed clue by following a different strand.','One unusually obvious lead can bypass most of the intended practice. Compare the shortest paths for all choices.','Learn C then F and skip directly to G. Undo G to explore optional discoveries.','Permit any independently sufficient lead to establish the conclusion. Preserve optional discoveries. Test each lead alone, a mixture of incomplete leads and the empty start.']
    ]
  });
  diagram('boot',{
    group:'Circular requirements',question:'Why does every clue I need depend on another clue I cannot get?',start:'closed-cycle',
    selector:'Loop treatment',defaults:[0,0],sources:'gilbert adventure scc',
    heading:'Check whether a loop has a way in',
    evidence:'The relation A → B → D → A is a cycle. Every member can reach every other in the diagram. A cycle detector finds that pattern. The play model separately checks whether a fact is initially available, whether an outside clue can activate it and whether the goal even uses the loop. A label inside a structural cycle can be reachable under these rules.',
    experiment:'Supply zero clues. Complete C, E and F with a closed loop. G is still blocked. Supply A at the start, then try the external lead, optional loop and removed requirement at zero again.',
    rows:[
      ['closed-cycle','Closed prerequisite cycle','A waits for D, D waits for B and B waits for A. Without a starting fact, no member can become the first discovery.','A visible cycle alone cannot establish that the final goal is unreachable. The goal and entry conditions matter.','Follow the triangle. Even finishing the lower strand leaves zero finish orders.','Audit prerequisite cycles from an empty start. Preserve all visible clues. Show a blocked component with no eligible first action, then test an initial fact that opens it.'],
      ['outside-clue','Outside entry','A can be established by C or D. Finding C starts the cyclic chain without requiring its own conclusion.','An outside arrow helps only if the destination accepts it on its own and the source is reachable.','Choose C. Watch A become available despite the loop.','Give one member of a blocked dependency cycle an independently reachable alternative. Preserve the original relationship. Verify the entire chain can start and the goal remains meaningful.'],
      ['optional-cycle','Bypassable cycle','The final inference can accept F without D. The player can finish even with three permanently unavailable facts.','A solvable ending can hide inaccessible optional content. Audit the reachable discoveries separately.','Finish through C, E and F. The loop stays locked after G becomes ready.','Test final solvability and optional clue reachability separately. Preserve the bypass. List every stranded discovery and test an intentional route to each one.'],
      ['break-cycle','Remove a requirement','Making A independently discoverable removes the cyclic need itself. Both strands can now progress from the start.','Dropping a requirement without rewriting its explanation can make the story logic inconsistent.','Compare the arrows into A and the starting choices with those of the closed cycle.','Break a circular clue chain by moving one fact into the initial evidence. Keep its downstream uses. Verify both solvability and the revised explanation.']
    ]
  });
  diagram('trace',{
    group:'Tracing a clue',question:'Which later discoveries will break if I move one clue?',start:'clue-descendants',
    selector:'Trace',sources:'gilbert anc desc',
    heading:'Trace one hop or an entire chain',
    evidence:'The highlighted ring selects a discovery. Lighter outlines mark related facts from the dependency diagram. Immediate needs are one incoming edge away. Ancestors include longer paths into the selected fact. Descendants follow edges forward. This layout uses only required edges, so a descendant actually relies on the selected fact. Optional gates would require an additional reachability test.',
    experiment:'Inspect D without any supplied clues. B and C are direct needs. A is an indirect need. E, F and G depend on D. Supplying A changes play progress while these structural relationships remain.',
    rows:[
      ['direct-prerequisite','Direct prerequisites','Looking one step backwards reveals exactly which facts a player should consult for the next inference.','A visible direct clue may itself conceal several unsolved requirements.','Inspect D. Only B and C feed it directly.','List immediate prerequisites for each discovery. Preserve indirect dependencies separately. Verify that a missing direct fact blocks the step even when earlier context is known.'],
      ['clue-ancestors','All prerequisite ancestors','Following incoming arrows repeatedly reveals the full evidence chain needed for one conclusion.','A shared ancestor can appear along several routes. Count the fact once when estimating prerequisite load.','Inspect D, then G. The highlighted set includes earlier prerequisites only once.','Trace every required precursor of a chosen deduction. Keep direct and inherited needs distinguishable. Verify that a shared ancestor appears just once.'],
      ['clue-descendants','Downstream dependencies','Following outgoing arrows reveals which later facts could be affected by changing one early discovery.','A reachable descendant in a diagram with alternative gates may have another way to succeed. Test the actual rules.','Inspect A and then D. Compare how far each change can propagate.','Identify the downstream consequences of changing one clue. Preserve unaffected strands. Recheck each dependent step from the earliest modified fact through the final answer.']
    ]
  });
  diagram('trim',{
    group:'Cleaning a dependency chart',question:'Can I remove a dependency arrow without changing any solution order?',
    selector:'Graph',defaults:[0,6],sources:'reduce topo',
    heading:'A shorter diagram with the same reachability',
    evidence:'A transitive edge joins two nodes that already have a longer directed path between them. The reduced chart removes five such edges from the original 13. Both charts represent the same required ordering from a clean start. This reduction applies to the acyclic all-required chart. It is unsafe to apply the same shortcut to optional or consuming prerequisites without testing their rules.',
    experiment:'Set the initial clue count to zero. The chart loses five arrows while both versions keep four completion orders and ten reachable sets. Try the same discoveries under both.',
    rows:[
      ['transitive-edge','Transitive prerequisite','An explicit long arrow can remind a designer of an early fact that still matters at a much later step.','Showing every inherited requirement can bury the immediate evidence in crossings and duplicate checks.','Inspect G and locate the direct arrow from A, then follow a longer path from A to G.','Show indirect prerequisites as optional explicit links on a design chart. Preserve the basic graph. Verify which added edges are already implied by longer paths.'],
      ['transitive-reduction','Transitive reduction','Removing an edge already implied by a longer path can reveal the small set of immediate checks while preserving all required orders.','This assumes persistent facts, an acyclic diagram and mandatory prerequisites. A shortcut may encode a distinct cost elsewhere.','Compare the arrow count and the order count. Play A, C, B and D.','Reduce an acyclic prerequisite chart by removing transitive edges. Keep reachability intact. Compare all ancestor sets and valid orders before and after reduction.']
    ]
  });
})();
