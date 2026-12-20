// Each note names its source keys separately from the proposed experiment.
(()=>{
const guide=window.guide;
guide.scope="These are inspectable toy implementations, with different experiments sharing the same map. Read each note for the assumptions behind the numbers. Search costs are abstract movement costs. Animation duration, node count and CPU time are separate measurements.";
Object.assign(guide.sources,{
  "ta": [
    "Epic · Behavior tree walkthrough and blackboard keys",
    "https://dev.epicgames.com/documentation/unreal-engine/behavior-tree-in-unreal-engine-quick-start-guide?lang=en-US"
  ],
  "decision": [
    "Game AI Pro · AI level of detail (PDF)",
    "https://www.gameaipro.com/GameAIPro/GameAIPro_Chapter14_Phenomenal_AI_Level-of-Detail_Control_with_the_LOD_Trader.pdf#page=2"
  ],
  "wheur": [
    "Amit Patel · Choosing a heuristic",
    "https://theory.stanford.edu/~amitp/GameProgramming/Heuristics.html"
  ],
  "pathweight": [
    "ICAPS · Weighted search and suboptimality (PDF)",
    "https://cdn.aaai.org/ICAPS/2008/ICAPS08-044.pdf#page=1"
  ],
  "flowa": [
    "Game AI Pro · Flow field tiles (PDF)",
    "https://www.gameaipro.com/GameAIPro/GameAIPro_Chapter23_Crowd_Pathfinding_and_Steering_Using_Flow_Field_Tiles.pdf#page=3"
  ],
  "clearance": [
    "Unity · Baking the agent radius",
    "https://docs.unity3d.com/ja/6000.0/ScriptReference/AI.NavMeshBuildSettings-agentRadius.html"
  ],
  "rr": [
    "Epic · RVO and Detour Crowd avoidance",
    "https://dev.epicgames.com/documentation/unreal-engine/using-avoidance-with-the-navigation-system-in-unreal-engine"
  ]
});
guide.studies=[
  ["vision occlusion","A target can fail three different tests","perception eqs","The yard checks range, bearing and an unobstructed segment to the rover’s center. The angle control shows the full cone. Unreal’s peripheral vision property is measured to one side of the forward direction. A partly exposed target can fail this center-point test.","Park the rover behind a planter and widen the cone to 360°. Move it just clear of the obstacle. State whether a prompt should test the center or several body points."],
  ["hearing","What does a noise event reveal?","perception","A sound reports a location at emission time. This model shortens the hearing radius when an obstacle intervenes. A 25% loss leaves three quarters of the original radius. That percentage is a design choice, with no acoustic propagation or decibel model.","Trigger a ping and immediately move the rover. Watch which position the marker retains before the next ping."],
  ["reaction buildup","Consecutive exposure or accumulated evidence?","reaction perception","A continuous timer loses all progress as soon as sight breaks. A suspicion meter can keep some progress. If filling takes two seconds and decay takes four, one second visible adds half a bar and one second hidden removes a quarter.","Move across the boundary twice with a short gap. Predict whether the second glimpse starts at zero before you look at the readout."],
  ["memory prediction search","Last known is different from predicted","search memory","A last observation has a position and timestamp. Prediction here adds last observed velocity times elapsed time, capped by a horizon and clipped at a barrier. The search study instead probes a growing neighborhood. Neither should read the unseen target’s current position.","Hide the rover behind a planter, change its direction and compare the old marker with the inferred one. Ask for the condition that ends the search."],
  ["sampling decision-rate","Three clocks can disagree","reaction decision","Sensor sampling, decision updates and animation can run on separate clocks. A glimpse shorter than the interval between samples can be missed. Scheduling less frequent updates may save work, but this drawing does not measure CPU time.","Slow playback. Watch the marked observation and the actual rover between two reads. Then compare a continuously changing score with a decision that updates periodically."],
  ["fsm hysteresis","What prevents rapid switching?","fsm perception","A hold timer keeps a state for a period. Hysteresis instead makes the exit boundary depend on the previous state. In this example the release radius equals the acquire radius plus a margin.","Move into the gap between the rings from outside, then enter the inner ring and return to the same gap. The position matches but the remembered state differs."],
  ["selector sequence","The first child that matters","tree ta","A selector tries alternatives until a child succeeds or stays running. A sequence requires each step to succeed before advancing. Ordering is significant even if every condition and action stays the same.","Set battery below half and park the target in range. Reverse the priority to change the selected action. In Sequence, fail the battery test and watch the scan stop."],
  ["cooldown interrupt","Check on entry or monitor continuously?","guard ta","A cooldown prevents a new start until time passes. An observer can also terminate an action already running when its condition changes. These are separate rules, even if both use a condition attached to the same branch.","Move the rover outside the circle halfway through a scan. Compare the tag count with abort enabled and disabled."],
  ["blackboard","A stored key needs a freshness rule","ta memory","A blackboard gives tasks a named place to exchange facts. Its existence alone does not determine who writes to it, how widely it is shared or when a value expires. These two scouts share one observed position and timestamp by design.","Make expiry shorter than the write interval. Watch for empty reads even while the rover remains visible."],
  ["planning","Can the planner justify its choice?","goap","The goal requires installation. The possible totals here are Buy + 1 and Gather + Build + 1. Building requires parts and installation requires a ready beacon. These costs belong to actions, independent of the drawn travel distances.","Compare the two sums. Change one cost to move the cheapest plan across the tie and check which action sequence is displayed."],
  ["utility curve needs","Score shape changes the winner","utility factors","The proximity term falls from one to zero over 768 yard units. At half proximity, squaring gives 0.25 before weighting. Charging changes its own future score by raising the battery level.","Park the rover in one place. Increase the curve power and watch the score bars. Then let the battery change while keeping the target fixed."],
  ["inertia weighted-choice","Commitment and randomness answer different questions","utility raffle","Inertia adds a bonus to the current choice. The lottery instead divides each nonnegative score by their total. A score of two against a combined rival score of three gives a 40% chance, even if it is the largest individual score.","Replay the same seed. A repeated choice could be random. Check the displayed probability or stay bonus before attributing it to a rule."],
  ["seek arrive patrol","Steering toward a point is only half the task","steer path","Seek requests motion toward a point. Arrival tapers the requested speed near it. Patrol also needs a rule for declaring a waypoint reached. With limited acceleration, asking for zero speed too late can still cause overshoot.","Park the goal and increase braking distance. Check whether the scout settles, crosses the target repeatedly or advances to the next waypoint early."],
  ["pursue flee evade","Follow the marker that drives steering","chase steer","Pursuit and evasion both estimate a future target position. One aims toward the prediction and the other steers away. Extrapolating current velocity becomes unreliable when the target turns sharply.","Move the rover across the scout’s path, then stop it. Check whether the predicted point collapses back toward the current target."],
  ["wander orbit","Continuity gives movement a recognizable shape","steer wander","A persistent heading makes neighboring steps related. A circular path instead requires a tangential direction plus an inward or outward correction when the desired radius changes.","Inspect the trail over several turns. Distinguish an intentional orbit from repeated overshoot by moving the center."],
  ["avoid","Local avoidance versus route planning","avoid rr","The yard tests a short forward segment against stationary planters. Reciprocal avoidance methods also consider moving neighbors. Neither a short probe nor a local velocity choice guarantees a path out of a dead end.","Change the look-ahead distance at fixed speed. If the scout stalls, ask for a route planner plus local avoidance and a rule for replanning."],
  ["separation alignment cohesion boids neighborhood","One flock, three different causes","flock steer","Separation changes spacing, alignment changes velocity and cohesion pulls toward the local center. The neighbor test determines which scouts contribute. A convincing flock can emerge without global knowledge of the group.","Reduce one weight at a time. Look separately for overlap, unrelated headings and stragglers. Compare at the same playback time."],
  ["follow formation","Who owns each destination?","follow slots team","Followers can converge on a shared offset and rely on separation. Formation members receive individual target slots relative to the leader. Slot assignment and reaching that slot are separate problems.","Watch two neighbors through a turn. Does each preserve its place, or does the group merely stay near the leader?"],
  ["bfs dijkstra astar","A reproducible route-cost check","path cost wheur","Breadth-first search minimizes step count with uniform edges. Dijkstra ranks accumulated cost. A* adds a lower estimate of cost remaining. For this grid, straight moves cost one and diagonals cost √2 before the destination terrain multiplier. Diagonal corner cutting is disabled.","Choose Same cost, less searching? With the default four-way goal and sand ×5, the final counts are 506 cells for Dijkstra and 205 for A*. Both routes cost 33. Those are expanded cells in this example."],
  ["greedy weighted","Can the cheaper search give a costlier route?","wheur pathweight","Greedy search ignores the cost already paid. Weighted A* keeps that cost and multiplies the remaining estimate. The yard closes each cell on expansion. A larger multiplier can sacrifice optimality, and the demonstration makes no universal speed or error guarantee.","Start with weight zero, then one, then above one. Hold the goal and terrain fixed. Compare final route cost before comparing expanded cells."],
  ["clearance","A point route may fail for a body","clearance path","Expanding blocked areas by an agent radius approximates a center path with room for its body. The yard samples cell centers, so a corridor can vanish in discrete steps. A continuous navigation mesh can give a different boundary.","Raise clearance until the center passage closes. Check whether the path detours, disappears or snaps the goal to another walkable cell."],
  ["flow","One destination changes the calculation","flow flowa","A reverse search records a next step toward a common destination for many starts. The reversed edge must preserve the original entry cost. This example charges for the cell the agent would enter on its way toward the goal.","Add scouts while leaving the goal fixed. Change the destination and watch the entire arrow field update. Separate shared guidance from agents avoiding each other."],
  ["cover vantage flank","A good point may be unreachable","tactics eqs","The yard scores candidate points using sight, angle or straight-line distance. The travel estimate ignores obstacles. A nearby sample on the other side of a planter can take a long route to reach.","Move the rover until a planter lies between it and a candidate point. Ask for a navigation check on the finalists before committing the scout."],
  ["influence filters","When must a bad candidate be rejected?","eqs influence","A hard filter removes a point before ranking. A penalty leaves the point eligible if its other scores compensate. An influence field instead adds contributions over space. High value does not guarantee line of sight.","Compare a required sightline with a visibility penalty. Look for an obstructed sample that wins only when the constraint becomes a preference."]
];
})();

// Further readings tied to the interactive studies below.
(() => {
  const g=window.guide;
  Object.assign(g.sources,{
    "multi":["Red Blob Games · Many starting points","https://www.redblobgames.com/pathfinding/distance-to-any/"],
    "early":["Red Blob Games · Early exits and movement budgets","https://www.redblobgames.com/pathfinding/early-exit/"]
  });
  g.studies.push(
    ["offset-pass containment corridor","Steer toward a point or stay inside a region?","steer chase","Reynolds distinguishes offset pursuit, path following and containment. The scout extrapolates velocity for a short interval. It either aims beside the target, turns back toward a home center or corrects a predicted departure from a straight corridor. These are local controls with bounded acceleration.","Move the rover to the far end of the center lane. Increase look ahead and compare the predicted mark with the boundary. Inspect overshoots using Trails."],
    ["movement-budget nearest-source race-margin","Where can an actor arrive first?","early multi cost","The model computes one cost-limited Dijkstra field per source. Comparing two fields gives the least cost owner or a near-tie band. The full region appears faintly and the moving fill reveals cost in ascending order. Diagonal corner cutting is forbidden.","Set sand cost to one and compare four and eight neighbors. Increase the cost and inspect the boundary around the yellow strip. Move the rover and watch the region change."],
    ["time-limit repeat-task force-success","How does the parent see a failed task?","tree guard","A decorator modifies how a behavior tree executes or reports a task. The exercise tests range at the end of a scan. The rotating line shows progress and the circle defines detection. The loop completes a fixed count of scans. The optional scan can report success without claiming it detected the target.","Keep the rover outside the radius for a full cycle. Compare the child result, the parent state and the elapsed time. Move the rover inside for the next cycle."]
  );
})();
