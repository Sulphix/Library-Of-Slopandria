
// Extended studies use one script per model and share the same 8-second clock.
// The catalog reads these definitions without invoking the renderers.
(()=>{
  'use strict';
  const g=window.guide;
  g.scope='Original simulations and decision diagrams. Timings, payoff values, and sensor errors are illustrative. Search visits, simulated movement cost and actual processor time measure different things. The algorithms use the assumptions stated next to each experiment.';
  const field=(name,min,max,base,step=1,unit='',hint='')=>[name,min,max,base,step,unit,hint];
  const choice=(name,base,labels,hint='')=>[name,0,labels.length-1,base,1,'',hint,labels];
  function study(group,lab,refs,heading,note,experiment,rows,options={}){
    const members=rows.map(([id,title,fields,why,watch,limit,prompt,verify])=>{
      const item={id,title,fields,why,watch,limit,prompt,verify,group,refs,lab,
        mode:options.yard?'yard-lab':'board-lab',hint:options.hint};
      g.items.push(item);
      return item;
    });
    g.studies.push([members.map(s=>s.id).join(' '),heading,refs,note,experiment]);
    if(options.question){
      const item=members[0],question=options.question;
      item.aliases=question;
      (g.problems??=[]).push({item,question});
    }
  }
  Object.assign(g.yard,{field,choice,study});
  Object.assign(g.sources,{
    direction:['Amit Patel · Costs for entering terrain','https://theory.stanford.edu/~amitp/GameProgramming/MovementCosts.html'],
    graph:['Amit Patel · Turning costs and special links','https://theory.stanford.edu/~amitp/GameProgramming/MapRepresentations.html'],
    netx:['NetworkX · Bidirectional shortest paths','https://networkx.org/documentation/stable/reference/algorithms/shortest_paths.html'],
    variants:['Amit Patel · Search variants','https://theory.stanford.edu/~amitp/GameProgramming/Variations.html'],
    alt:['Goldberg & Harrelson · Landmarks and triangle inequalities','https://www.microsoft.com/en-us/research/publication/computing-the-shortest-path-a-search-meets-graph-theory-2/'],
    differential:['Red Blob Games · Differential heuristics','https://www.redblobgames.com/pathfinding/heuristics/differential.html'],
    deque:['Algorithms for Competitive Programming · 0–1 BFS','https://cp-algorithms.com/graph/01_bfs.html'],
    link:['Unity · NavMesh Link','https://docs.unity3d.com/Packages/com.unity.ai.navigation@2.0/manual/NavMeshLink.html'],
    theta:['Nash et al. · Theta* and post-smoothing (PDF)','https://idm-lab.org/bib/abstracts/papers/aaai07a.pdf#page=1'],
    thetaDemo:['Koenig lab · Any-angle search visualization','https://idm-lab.org/applet2/'],
    visibility:['Red Blob Games · Visibility graphs','https://www.redblobgames.com/pathfinding/visibility-graphs/']
  });
  const footing=field('Sand cost',1,12,5,1,'×','Cost to enter each gold tile.');
  const sx=field('Launch X',36,276,156,24,' u','Move the scout horizontally. Blocked starts snap to open ground.');
  const sy=field('Launch Y',36,444,252,24,' u','Move the scout vertically. Blocked starts snap to open ground.');
  const tower=field('Lookout Y',60,420,252,24,' u','Shift the red post vertically, keeping its X coordinate fixed.');
  const reach=field('Sight radius',48,336,180,12,' u','Visible tile centers within this distance count as exposed.');
  const routeOrigin=[sx,footing,sy];
  const goalHint='Click or use arrows to move the goal. Scrub to trace the route.';
  const yard={yard:true,hint:goalHint};
  study('Search priorities','route','wheur path','Which frontier cell deserves attention?',
    'Every move here goes one tile north, south, east or west. Even the cheapest move costs one. The larger axis gap, straight-line distance and the sum of both gaps are all safe lower bounds. Ties occur when routes share the same cost so far plus the estimate. A second ranking key can change the number of visits without changing the best cost.',
    'Leave the goal in place. Compare the three distance rules, then the three tie policies. Let each replay finish before comparing final bill and visits.',[
    ['tie-break','A* tie-breaking',[choice('Equal estimates',1,['Oldest first','Nearest first','Farthest first'],'Use remaining estimated cost to resolve equal totals.'),footing,sy],
      'Several cells can look equally promising. Checking the one nearer the target first can shrink the final wave of exploration.',
      'Watch the teal front at the end of the search. Compare the visit count with Oldest first.',
      'This only reorders ties. Reweighting the whole estimate changes other priorities and can sacrifice the cheapest path.',
      'Break exact A* ties by smaller remaining estimate. Preserve the primary ordering, terrain and valid moves.',
      'Compare final route costs with Dijkstra. Record the expansion count for an open room, a narrow corridor and a blocked direct route.'],
    ['grid-metric','Grid distance heuristics',[choice('Distance estimate',2,['Largest gap','Straight line','Count both gaps'],'Compare Chebyshev, Euclidean and Manhattan distance on a four-way grid.'),footing,sy],
      'Adding horizontal and vertical gaps counts the steps a four-way mover must still take on open ground. A shorter straight-line estimate leaves more cells in contention.',
      'Compare the teal fringe beside the planters. The goal and movement costs stay put.',
      'Manhattan distance can overestimate a diagonal route. Changing the movement rules requires checking the bound again.',
      'Use Manhattan distance for the four-neighbor grid. Preserve the existing edge costs and report the minimum step price.',
      'Check the estimate against exact remaining costs before and after adding a diagonal shortcut. Count expansions separately.']
  ],{...yard,question:'Why does my pathfinder inspect so many equally good tiles?'});
  study('Search priorities','route','alt differential flow cost','How much work can another route reuse?',
    'A landmark stores distances to and from every tile. On a directed graph, each difference uses the same orientation for both distances. The largest of these bounds and the grid estimate guides the search. An exact backward search instead computes one table for one goal. Entry costs make crossing into sand more expensive than leaving, so the reversed edge charges the original destination. The visit counter excludes these table builds.',
    'Compare one and four purple landmarks, then try the exact field. Move the start or the goal and decide which table an engine could reuse. This demonstration rebuilds the tables for clarity.',[
    ['landmarks','Landmark A*',[field('Landmarks',0,4,4,1,'','Each purple corner adds one forward and one reverse table.'),footing,sy],
      'Distances from fixed landmarks encode obstacle detours. Their differences can give A* a stronger lower bound than counting tile gaps alone.',
      'Start with zero landmarks. Add corners and compare visits with the same destination and sand price.',
      'Extra tables take time and memory. Lowering a movement cost can make a stored bound unsafe.',
      'Add landmark estimates to A*. Keep directed travel prices and the old grid bound. Include the table refresh cost.',
      'Check each bound against a backward shortest-path table, including an uphill or expensive entry. Compare the final bill with Dijkstra.'],
    ['reverse-heuristic','Exact remaining-cost table',routeOrigin,
      'Working backward once gives the exact remaining cost to that goal from every reachable tile. A later search from a different start can use all of it.',
      'Change Launch X. Compare the search fringe with the landmark version. Several cheapest paths can still tie.',
      'For one route, making the table may cost more than it saves. A moving goal or changed terrain needs another pass.',
      'Build a reverse shortest-path table for a shared goal. Preserve the cost charged on each original edge and invalidate the table on changes.',
      'Match the cost from several starts to independent forward searches. Time preprocessing and route queries separately.']
  ],{...yard,question:'How can scouts share a map of distances when they start in different places?'});
  study('Search priorities','route','netx variants cost','When can two searches stop?',
    'One wave starts at each endpoint. Each connection offers an upper bound. The algorithm stops once the two cheapest unsettled distances sum to at least the best connection cost. The first overlap alone can mislead on uneven ground. The purple wave runs on reversed edges.',
    'Compare the two-front trace with one-front Dijkstra. Raise the sand price, then move the goal to one side of the upper planter. Check the bill before counting visits.',[
    ['bidirectional','Bidirectional Dijkstra',routeOrigin,
      'Searching forward from the scout and backward from the goal can leave distant regions untouched. The two waves join at a least-cost connection.',
      'Find the purple join ring. Watch both waves and compare their total visits with ordinary Dijkstra.',
      'Two fronts can still expand most of a compact map. Directed links require a correct reverse graph.',
      'Search from both ends of a route. Preserve directed edge costs. Stop only when the frontier bounds certify the best connection.',
      'Check unreachable and identical endpoints, then compare the bill against one-way Dijkstra on asymmetric edges.']
  ],yard);
  study('Route preferences','route','direction graph link','What else can an edge cost?',
    'A turn fee depends on the previous heading. This model therefore stores a separate state for each arrival direction at a tile. The first departure is free of turn charges. A traversal link instead adds a directed edge between the purple endpoints. It has a fixed price here, with no price for walking between them. The scout animation only shows the connection. A real game needs an action for crossing.',
    'Increase the turn cost until the direct sandy route beats a cheaper zigzag. Try a westbound link while the scout travels east. Compare its use with an eastbound link at the same price.',[
    ['turn-cost','Turn-aware A*',[field('Turn cost',0,12,5,1,'','Pay once whenever the heading changes.'),footing,sy],
      'A route with extra corners can take longer for a vehicle. Remembering the arrival direction lets the search price the next turn correctly.',
      'Every amber dot adds a turn fee. The search can visit the same tile from different directions.',
      'A flat charge cannot model a minimum turning radius. A legal grid path may still be impossible to steer.',
      'Include arrival heading in the search state and charge for changing direction. Preserve walk costs and keep the first departure neutral.',
      'Recount turns and tile-entry costs. Test arrivals from two headings at one junction where only one continues straight.'],
    ['off-mesh','Off-mesh links',[choice('Link direction',0,['East only','West only','Either way'],'Allow the transfer only in the arrow direction.'),field('Link price',1,42,9,1,'','Pay this once in place of the connecting walk.'),footing],
      'A jump, lift or portal joins two points the usual walking graph cannot connect directly. Its price competes with the cost of the detour.',
      'Reverse the purple arrow or increase the price. Look for Link used in the readout.',
      'A cheap shortcut can invalidate a distance estimate. This example uses a cost-only search and skips the jump animation.',
      'Add a directed traversal link with an explicit price and execution action. Preserve ordinary movement and check whether the active agent can use it.',
      'Test both travel directions, disable the link and compare with ordinary walking. Verify that traversal lands at the destination exactly once.']
  ],{...yard,question:'Why does my AI keep choosing a shortcut it cannot use?'});
  study('Route preferences','route','tactics direction deque','Should travel time matter in a stealth route?',
    'The red lookout marks visible tile centers. A weighted route pays for every step and an extra fee for each exposed destination. The 0–1 version pays one for exposure and zero for hidden movement. A double-ended queue handles a free edge immediately and a one-cost edge after the current layer. Equal exposure can leave a surprisingly long walk.',
    'Raise the exposure price. Compare the resulting route with the zero-one search, then move the lookout and count which cells are hidden by each planter.',[
    ['exposure','Exposure-aware routing',[field('Exposure surcharge',0,16,4,1,'','Extra cost when entering a visible tile.'),reach,tower],
      'Price every step in sight of the lookout and a longer hidden route can become worthwhile. The surcharge expresses the trade between time and exposure.',
      'Scrub to the end and count red tiles beneath the route. Gold sand has no special cost here.',
      'This lookout stays still and sees in all directions. A turning sentry would make arrival time matter too.',
      'Add an exposure term for each visible route step. Keep base travel costs and collision checks. Show the visibility mask used for scoring.',
      'At zero surcharge recover the minimum steps. At a positive surcharge compare path length and number of exposed entries on the same map.'],
    ['zero-one','0–1 breadth-first search',[sy,reach,tower],
      'When only exposure counts, hidden steps are free. A deque handles free and costly moves in the right order without sorting every path.',
      'Compare the route bill with its step count. The algorithm can travel far to save one visible step.',
      'This queue rule requires edge costs of zero or one. It gives no preference to the shortest among equally hidden walks.',
      'Minimize entries into watched cells with 0–1 BFS. Preserve walls and treat the start as already occupied. Report steps separately.',
      'Compare the number of exposed entries with Dijkstra using the same binary edge weights. Include a free cycle and a hidden detour.']
  ],{...yard,question:'How can a scout choose a longer route that stays out of sight?'});
  const freeAngle=[field('Wall margin',0,22,16,2,' u','Expand each planter rectangle on all sides.'),sx,field('Launch Y',12,444,36,24,' u','Starts and goals snap to the nearest usable tile center.')];
  study('Free-angle routes','angle','theta thetaDemo visibility','Which straight lines are allowed?',
    'Nash and colleagues compare paths restricted to grid edges with smoothing and Theta*. This adaptation uses tile centers and continuous rectangular obstacles. It permits tangency at expanded boundaries. All four studies use straight-line travel length with no sand penalty. Segment tests count collision queries, excluding setup of the grid. A vertex at an expanded obstacle corner can shorten a path even when no tile center lies there.',
    'Keep the default goal and margin. Compare the eight-way route with smoothing, Theta* and the corner graph. Count the segment tests separately from the distance traveled. Move the goal near an obstacle and inspect each bend.',[
    ['string-pulling','Path smoothing by sight',freeAngle,
      'Skipping intermediate waypoints removes grid-shaped bends. From each retained point the scout jumps ahead to the farthest visible waypoint on the original route.',
      'The dashed purple staircase is the original route. Compare its elbows with the solid shortcuts.',
      'This can only reuse the original waypoints. Taking a shortcut may also cross hazardous ground when movement prices vary.',
      'Smooth a planned route by retaining the farthest safely visible waypoint at each step. Preserve endpoint, footprint and forbidden areas.',
      'Sweep the footprint along every retained segment. Compare the distance and terrain bill with the original route.'],
    ['grid-bends','Eight-way grid paths',freeAngle,
      'Cardinal and diagonal moves give the search eight headings. An oblique line can still become a staircase made from those headings.',
      'Count the waypoint dots where the route bends around the planter. Diagonal steps are longer than axial steps.',
      'An optimal grid route can exceed the continuous distance. This version allows a diagonal if its straight segment clears the expanded rectangles.',
      'Find a route on an eight-way grid. Price diagonals at their Euclidean length and preserve footprint clearance on each segment.',
      'Verify every step against the geometry. Compare an unobstructed diagonal and an oblique line with their straight-line lengths.'],
    ['theta-star','Basic Theta*',freeAngle,
      'During search, a neighbor can connect directly to the current node’s parent if the line is clear. Long segments emerge before the route is finished.',
      'Compare the visited tiles and final bends with smoothing the completed grid path.',
      'Basic Theta* can miss the shortest continuous path. Extra visibility tests may dominate the search cost.',
      'Relax successors through their visible grandparent when running Basic Theta*. Preserve obstacle margins and keep a local-edge fallback.',
      'Check every final segment for visibility. Compare path length and collision queries with grid search followed by smoothing.'],
    ['visibility-graph','Visibility graph',freeAngle,
      'A shortest walk around polygonal obstacles can bend at a corner. Connecting visible corners lets the search use those positions directly.',
      'Thin purple lines are candidates. Follow the dark path through the selected corner points.',
      'Testing every pair can become expensive as the number of corners grows. This scene uses separate rectangles and a uniformly priced floor.',
      'Build a graph from the start, goal and visible corners of expanded obstacles. Preserve tangency rules and movement clearance.',
      'Compare distance with an unobstructed straight line and a known single-corner detour. Rebuild affected edges when a wall moves.']
  ],{...yard,question:'How do I remove staircase turns from a tile route?'});
  g.pairs.push(
    ['astar','tie-break','Same estimate, different order','Keep sand at five and compare the final visit counts. The cost should agree.'],
    ['landmarks','reverse-heuristic','Reuse corners or the goal?','Compare the table builds separately from visits during the final search.'],
    ['dijkstra','bidirectional','Search from one end or both?','Watch how much ground the two colors cover. Check the route bill before comparing work.'],
    ['exposure','zero-one','Avoid danger at any distance?','Count steps and exposed entries. The two bills use different units.'],
    ['grid-bends','string-pulling','Remove unnecessary bends','Compare the dark shortcut with the dashed staircase it replaces.'],
    ['string-pulling','theta-star','Shortcuts during or after search?','Check where the route turns beneath the planter and compare segment tests.'],
    ['theta-star','visibility-graph','Use the exact corner?','Follow the corner nearest the goal and inspect the distance in yard units.']
  );

  Object.assign(g.sources,{
    multiAgent:['Stern et al. · Multi-agent pathfinding conventions','https://arxiv.org/abs/1906.08291'],
    reservations:['Silver · Cooperative pathfinding (PDF)','https://cdn.aaai.org/ojs/18726/18726-52-22369-1-10-20210928.pdf#page=2'],
    cbs:['Sharon et al. · Conflict-based search (PDF)','https://cdn.aaai.org/ojs/8140/8140-13-11667-1-2-20201228.pdf#page=1'],
    assign:['Google OR-Tools · Assignment problems','https://developers.google.com/optimization/assignment'],
    bottleneck:['WAFR · Assignment for robot formations (PDF)','https://parasollab.web.illinois.edu/events/wafr/wafr2016/papers/WAFR_2016_paper_109.pdf#page=1'],
    attackSlots:['Game AI Pro · Managing NPC attacks (PDF)','https://www.gameaipro.com/GameAIPro/GameAIPro_Chapter28_Beyond_the_Kung-Fu_Circle_A_Flexible_System_for_Managing_NPC_Attacks.pdf#page=2'],
    attackTokens:['Game AI Pro · Combat AI and attack tokens (PDF)','https://www.gameaipro.com/GameAIPro3/GameAIPro3_Chapter33_Using_Your_Combat_AI_Accuracy_to_Balance_Difficulty.pdf#page=2']
  });
  const crossing=(kind,bay=3,lag=0)=>[
    choice('Routes',kind,['Crossing','Opposite ends','Offset start','A stops at junction'],'Both couriers move one edge per tick. B starts one tile closer in Offset start.'),
    field('Junction column',1,5,bay,1,'','Column zero is at the far left. The vertical lane doubles as a passing bay.'),
    field('B starts after',0,3,lag,1,' ticks','B reserves its starting tile during the delay.')
  ];
  const fleetHint='The rows show positions by tick. Scrub or step to follow A and B.';
  study('Shared paths','cooperate','multiAgent reservations','Can two individually legal routes collide?',
    'A vertex conflict puts both scouts on one tile at the same tick. A swap conflict sends them through the same edge in opposite directions between ticks. Following into a tile just vacated is allowed. The dots inside the rows indicate a parked scout. In this diagram the colored markers are offset slightly when they overlap.',
    'Begin with Crossing and no delay. Watch the red mark at tick three, then delay B by one tick. Choose Offset start in the tile-only example and look between ticks two and three.',[
    ['path-conflicts','Vertex conflicts in shared paths',crossing(0),
      'Two individually shortest routes can arrive at the same square simultaneously. Adding time to the position check reveals the crash before movement starts.',
      'Read the red cells in the two rows. An identical coordinate at one tick marks a shared tile.',
      'Checking only integer positions misses collisions between samples. These plans intentionally run without repair.',
      'Detect two agents booking the same vertex at the same tick. Preserve each independent route and log the conflicting agents and time.',
      'Cross two paths with equal arrival time, then delay one by a tick. The second fixture should allow following into an unoccupied tile.'],
    ['swap-conflict','Opposite-edge swaps',crossing(2),
      'Two agents can trade places through a narrow door while every destination appears free. Reserving tiles alone misses their opposing transitions.',
      'A and B exchange adjacent coordinates in the red columns. The ring marks the edge between them.',
      'Rejecting all reverse moves would also forbid safe traffic at a different time. Reserve the time interval along with the edge.',
      'Check whether a proposed step reverses a reserved edge in the same interval. Keep the existing vertex checks.',
      'Make two neighbors trade tiles and reject the pair. Permit the reverse crossing on a later tick after both endpoints clear.']
  ],{hint:fleetHint,question:'Why do my units collide even when both paths are valid?'});
  study('Shared paths','cooperate','reservations multiAgent','Which scout commits to a route first?',
    'A time-expanded path includes a tick in each state. A later scout tests earlier reservations before it enters a tile or traverses a reversed edge. With unit costs, breadth-first search finds an earliest allowed arrival for the later scout. These studies search through tick 18. Failure under a fixed priority or deadline does not prove that the two scouts can never pass.',
    'Place the junction in column three. At Offset start, try both priority orders. At Crossing, compare waiting with moving every tick. Finish with A at the junction and change what happens to its last reservation.',[
    ['priority-path','Prioritized space-time planning',[...crossing(2),choice('Reserve first',0,['Scout A','Scout B'],'Plan a complete route for this scout before attempting the other.')],
      'Planning one route first lets the next scout fit around its time slots. In a narrow lane, choosing who commits first can decide whether anyone needs to backtrack.',
      'Try B first. Look for an empty row, then switch to A first and watch B step into the side lane.',
      'The first route never changes. If that commitment blocks the second scout, another order or a joint planner can help.',
      'Reserve both vertices and directed transitions as each scout plans. Preserve the walk network and allow waiting.',
      'Replay both priority orders in a one-lane passage. Check for vertex and edge conflicts and report an unplanned route explicitly.'],
    ['wait-action','Wait as a path action',[...crossing(0),choice('After departure',1,['Keep moving','May wait'],'A voluntary pause spends one tick at the current place.')],
      'Standing still for one tick can let another scout clear the junction. Without a wait action the planner can spend two moves backing out and returning.',
      'The two bars in a tile indicate a pause. Compare B’s arrival with Keep moving.',
      'An agent waiting in a doorway still occupies it. A delay before departure is a separate constraint.',
      'Add a one-tick wait action to cooperative search. Preserve the timing of moves and reserve the occupied tile for the wait.',
      'Test a crossing where a single pause resolves the conflict. Check that nobody enters the waiting agent’s position during the hold.'],
    ['goal-occupancy','Reservations after arrival',[...crossing(3,3,2),choice('On arrival',1,['Stay at goal','Leave the board'],'Both scouts use the same policy. Removal takes effect after the arrival tick.')],
      'A finishing agent may keep blocking a lane. Releasing its tile lets later traffic through if the game actually removes the actor.',
      'Choose Stay at goal. Inspect B’s empty row while A occupies the junction.',
      'Releasing a tile before a visible actor leaves creates a collision. Holding a despawned actor’s reservation wastes space.',
      'Give goals an explicit occupancy policy that matches actor removal. Preserve the arrival tick and route order.',
      'Run a shared exit with a parked scout and a despawned scout. The next agent may enter only after the actual release.']
  ],{hint:fleetHint});
  study('Shared paths','cooperate','cbs multiAgent reservations','What does an optimal team plan minimize?',
    'A joint search treats both positions as one state and considers simultaneous actions. Each tick costs one, so its objective is the time until both finish. Conflict-based search branches on an actual clash and replans the constrained route. Its queue here minimizes the sum of arrival ticks, subject to the 18-tick horizon. The work guard is 2,048 constraint nodes. Equally good schedules can differ on the other objective.',
    'In the default opposite-ends case, compare Finish with sum. Slide the junction to column four and delay B by two ticks. Inspect a tie on one metric that leaves a difference on the other. The two work counters measure different kinds of nodes.',[
    ['joint-search','Joint-state search',crossing(1,2),
      'Searching pairs of positions lets both scouts give way. A breadth-first wave of simultaneous moves finds the earliest tick by which both are at their goals.',
      'Watch the scout leave the main aisle. Compare Finish with the sum of the two arrivals.',
      'The joint state space grows rapidly as more scouts join. A minimum finish time can still give one scout a longer route.',
      'Solve a small corridor in the combined space of scout positions. Preserve legal waits, movement durations and edge checks. Minimize the last arrival.',
      'Enumerate legal schedules on a tiny board and match the minimum finish tick. Measure state growth separately from route length.'],
    ['conflict-based','Conflict-based search',crossing(1,2),
      'Start with independent paths. For each clash, branch on which scout must give up its conflicting step. Replan that scout and explore the cheapest combined schedule next.',
      'Read the original conflict above the final status. Inspect the two arrival ticks and their sum.',
      'Many interacting conflicts can create a large constraint tree. A search cap may leave a feasible solution undiscovered.',
      'Use conflict-based search to minimize the sum of arrival times. Keep shortest individual replans and split both vertex conflicts and opposite-edge swaps.',
      'Check each route against the branch constraints. Compare the combined arrival cost with exhaustive search for a small crossing.']
  ],{hint:fleetHint,question:'Should a team finish together or minimize everyone’s combined travel time?'});
  const teamSize=field('Scouts and jobs',3,6,5,1,'','Every scout receives one distinct job.');
  const roomSeed=field('Room layout',1,36,3,1,'','Rebuild the same deterministic arrangement from this number.');
  const leadRate=field('A travel speed',6,18,7,1,' u/tick','The other scouts move ten units per tick. Travel times round to whole ticks.');
  const jobs=[teamSize,roomSeed,leadRate],jobHint='Rows are scouts. Columns are jobs. The selected costs are colored.';
  study('Assigning a squad','assignment','assign bottleneck team','How should a squad divide the work?',
    'A cost matrix gives the travel time for every scout and destination pair. Greedy assignment commits in letter order. The exact examples enumerate every one-to-one assignment, at most 720 for six scouts. The bottleneck objective minimizes the most expensive chosen entry, breaking ties on the total. These straight, independent trips can cross. A movement planner would resolve collisions afterward.',
    'With layout three, five scouts and A at seven units per tick, greedy costs 80 total ticks. The minimum sum is 75 with the last arrival at 23. The bottleneck version spends 79 in total and finishes at 18. Change the layout to test whether those objectives still disagree.',[
    ['sum-assignment','Minimum-cost assignment',jobs,
      'Handing each job to its nearest available scout can strand a teammate far away. Scoring complete assignments exposes a cheaper trade.',
      'Inspect the colored cells. Each row and each column must contain exactly one choice.',
      'A small total can hide a slow final scout. Full enumeration becomes impractical as the team grows.',
      'Assign tasks one-to-one at minimum total travel cost. Keep the same cost matrix and compare the result with local choices.',
      'Check one assignment per agent and task. Sum the chosen entries and compare a tiny fixture with all permutations.'],
    ['nearest-job','Greedy job claims',jobs,
      'Letting the next scout claim its cheapest unclaimed job produces a complete allocation in one pass on this unrestricted board.',
      'Start at row A and cross out each claimed column mentally. Check what remains for the last scout.',
      'The result depends on order. Early choices can force a long detour or leave no eligible assignment when roles are restricted.',
      'Assign the cheapest remaining job in stable roster order. Preserve exclusive claims and expose the order used.',
      'Reverse the roster, recompute totals and compare with a minimum-cost matching on the same matrix.'],
    ['bottleneck','Bottleneck assignment',jobs,
      'If a gate opens only after everyone arrives, the longest trip sets the wait. Minimizing that one trip can finish the whole group sooner.',
      'Find the largest colored number. Compare its size and the total with minimum-cost assignment.',
      'The plan can increase total travel. Congestion can also change the measured finish after assignment.',
      'Minimize the largest assigned travel time and use total travel as a tie-breaker. Preserve the same jobs and speeds.',
      'Compare the latest arrival and total time under both objectives. Verify no alternative assignment lowers the maximum.']
  ],{hint:jobHint,question:'Why does my squad send one scout all the way across the map?'});
  study('Assigning a squad','assignment','assign team','Which assignments must stay unavailable?',
    'An unavailable pairing removes an option outright. A reassignment fee keeps the option but makes switching less attractive. The starred job can only go to the first qualified scouts in letter order. The handover example starts with reversed jobs marked by dots. The added fee influences selection and never changes the animation speed.',
    'Restrict the star to A, then admit B. In the handover study, raise the fee and compare the number of changes with actual travel ticks. These constraints and prices are invented for the exercise.',[
    ['role-gate','Role eligibility',[...jobs,field('Qualified scouts',1,3,2,1,'','Only the first scouts in roster order can take the starred job.')],
      'An ineligible scout must never claim a specialist task. Removing forbidden pairings lets the team balance travel among legal options.',
      'Look for crosses in the final column. Lower the qualified count until only A can reach the starred job.',
      'Hard constraints can make a full assignment impossible. The demonstration always includes at least one qualified scout.',
      'Exclude ineligible pairs before allocating roles. Preserve the travel matrix and return an explicit failure if no legal matching exists.',
      'Test one qualified agent, then none. Verify the specialist task never falls to an unqualified fallback.'],
    ['role-switch','Reassignment cost',[...jobs,field('Handover fee',0,40,9,1,'','Each new pairing adds this many points to its travel cost.')],
      'A tempting shortcut can cost more than keeping the current task. Charging only for changed assignments gives a squad a reason to stick with its roles.',
      'The amber dots mark the old jobs. Raise the fee until more colored choices return to those cells.',
      'Large fees can keep a poor allocation in place. The amount here is an illustrative score, separate from elapsed travel time.',
      'Include a handover cost for each changed assignment. Preserve eligibility and show base travel and switching charges separately.',
      'At zero recover the minimum travel cost. Increase the fee with the same matrix and verify the number of switches does not rise.']
  ],{hint:jobHint});
  const tokenCap=field('Simultaneous attacks',1,6,2,1,'','Each in-progress attack holds one token.');
  const duration=field('Attack duration',2,7,4,1,' ticks','Release the attack permission after this many ticks.');
  const capacity=field('Capacity',1,10,5,1,'','Maximum combined cost in use at one time.');
  const heavy=field('Heavy cost',2,5,3,1,'','A and D use this cost. The other four need one unit each.');
  study('Coordinated attacks','attacks','attackSlots attackTokens','Who can approach, and who may strike?',
    'Game AI Pro describes both attack tokens and a system with separate limits for positions and attacks. Here six scouts request permission in order of readiness, with letter order breaking ties. A and D are heavy in the weighted examples. The ring example grants admission before a separate two-token attack check. Waiting actors may be skipped if their cost does not fit.',
    'Pause on the same tick in each version. Count how many actors are inside and how many are attacking. Reduce capacity below the heavy cost and watch the Starts column for A and D through a full round.',[
    ['attack-token','Attack tokens',[tokenCap,duration,field('Recovery',1,8,3,1,' ticks','Time after release before an attacker may participate again.')],
      'Only scouts holding a shared token may attack. Returning tokens on completion limits overlapping attacks without freezing the rest of the group.',
      'Count green attackers while changing the token limit. Purple scouts have a place but are waiting to strike.',
      'An interrupt or despawn can strand a token if release is tied only to normal completion. Equal counts also ignore attack severity.',
      'Require a shared attack token for each active strike. Keep individual recovery times and release on every exit path.',
      'Log grants and returns. Interrupt, despawn and finish attacks, checking the active count and the total token balance after each event.'],
    ['attack-budget','Weighted attack capacity',[capacity,heavy,duration],
      'A heavy move can consume as much shared capacity as several light moves. Limiting total weight changes which combinations can overlap.',
      'Compare the number attacking with the capacity gauge. Watch the larger markers for A and D.',
      'A move priced above the entire budget can never start. Even affordable heavy moves can be starved by smaller requests.',
      'Budget concurrent attacks by weight. Preserve movement and cooldown rules. Give rejected agents an explicit waiting or fallback behavior.',
      'Sum active attack weights at every grant and cancellation. Check that expensive moves eventually receive a chance under normal load.'],
    ['attack-slots','Weighted approach slots',[capacity,heavy,duration],
      'Reserving room near the target before allowing a strike keeps the approach ring from filling with too many large opponents.',
      'A and D cost more to enter. Compare the inner ring with the count actually attacking under the separate two-token limit.',
      'Logical capacity alone cannot prevent bodies clipping through one another. Each scout has a separate radial lane in this drawing.',
      'Allocate weighted approach positions independently of attack permission. Keep the attack limit and let waiting agents remain outside.',
      'Measure position capacity and attack tokens separately. Release both when an admitted agent exits or loses its target.']
  ],{hint:'P is the target. Each row records a scout’s cost and attack starts.',question:'How do I stop all enemies attacking at the same time?'});
  g.pairs.push(
    ['path-conflicts','wait-action','Let one courier wait','Check the two cells at tick three. One pause gives A time to clear the crossing.'],
    ['swap-conflict','priority-path','Do tile reservations suffice?','Compare the reverse edge in the middle with B’s trip into the side lane.'],
    ['joint-search','conflict-based','Finish time or sum of arrivals?','Compare the last arrival first. Then sum the two row totals.'],
    ['nearest-job','sum-assignment','Can a trade shorten total travel?','Follow the colored assignments for scouts A and B, then read the total.'],
    ['sum-assignment','bottleneck','Who reaches the last job?','Check the maximum highlighted matrix entry and compare the two finish ticks.'],
    ['attack-budget','attack-slots','Limit admission or strikes?','Observe which scouts stay outside while the larger markers wait for capacity.']
  );
})();
