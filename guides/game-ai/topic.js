// The glasshouse yard. Coordinates are simulation units in the overhead plane.
(() => {
  'use strict';
  const sources = {
    perception: ['Epic · AI Perception', 'https://dev.epicgames.com/documentation/en-us/unreal-engine/ai-perception-in-unreal-engine'],
    search: ['Game AI Pro · NPC searches', 'https://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter27_Looking_for_Trouble_Making_NPCs_Search_Realistically.pdf#page=2'],
    memory: ['Game AI Pro · Knowledge representation', 'https://www.gameaipro.com/GameAIProOnlineEdition2021/GameAIProOnlineEdition2021_Chapter04_Knowledge_is_Power_an_Overview_of_AI_Knowledge_Representation_in_Games.pdf#page=14'],
    reaction: ['Game AI Pro · Reaction time', 'https://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter05_Agent_Reaction_Time_How_Fast_Should_An_AI_React.pdf#page=3'],
    fsm: ['Unity Learn · State pattern', 'https://learn.unity.com/tutorial/develop-a-modular-flexible-codebase-with-the-state-programming-pattern'],
    tree: ['Epic · Behavior tree composites', 'https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-behavior-tree-node-reference-composites'],
    guard: ['Epic · Decorators', 'https://dev.epicgames.com/documentation/en-us/unreal-engine/behavior-tree-node-reference-decorators?application_version=4.27'],
    goap: ['Game AI Pro · Practical planning', 'https://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter13_Optimizing_Practical_Planning_for_Game_AI.pdf#page=1'],
    utility: ['Game AI Pro · Utility theory', 'https://www.gameaipro.com/GameAIPro/GameAIPro_Chapter09_An_Introduction_to_Utility_Theory.pdf#page=1'],
    factors: ['Game AI Pro · Utility considerations', 'https://www.gameaipro.com/GameAIPro3/GameAIPro3_Chapter13_Choosing_Effective_Utility-Based_Considerations.pdf#page=1'],
    raffle: ['Game AI Pro · Dual utility', 'https://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter03_Dual-Utility_Reasoning.pdf#page=2'],
    steer: ['Reynolds · Steering behaviors', 'https://www.red3d.com/cwr/steer/gdc99/'],
    chase: ['Reynolds · Pursuit and evasion', 'https://red3d.com/cwr/steer/PursueEvade.html'],
    avoid: ['Reynolds · Obstacle avoidance', 'https://red3d.com/cwr/steer/Obstacle.html'],
    wander: ['Reynolds · Wander', 'https://www.red3d.com/cwr/steer/Wander.html'],
    flock: ['Reynolds · Boids', 'https://www.red3d.com/cwr/boids/'],
    follow: ['Reynolds · Leader following', 'https://www.red3d.com/cwr/steer/LeaderFollow.html'],
    slots: ['Game AI Pro · Group navigation', 'https://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter20_Hierarchical_Architecture_for_Group_Navigation_Behaviors.pdf#page=11'],
    path: ['Red Blob Games · Introduction to A*', 'https://www.redblobgames.com/pathfinding/a-star/introduction.html'],
    cost: ['Red Blob Games · Implementing A*', 'https://www.redblobgames.com/pathfinding/a-star/implementation.html'],
    flow: ['Red Blob Games · Flow fields', 'https://www.redblobgames.com/pathfinding/tower-defense/'],
    eqs: ['Epic · Environment query tests', 'https://dev.epicgames.com/documentation/unreal-engine/eqs-node-reference-tests-in-unreal-engine?lang=en-US'],
    tactics: ['Game AI Pro · Tactical position selection', 'https://www.gameaipro.com/GameAIPro/GameAIPro_Chapter26_Tactical_Position_Selection.pdf#page=2'],
    influence: ['Game AI Pro · Influence mapping', 'https://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter29_Escaping_the_Grid_Infinite-Resolution_Influence_Mapping.pdf#page=2'],
    team: ['Game AI Pro · Squad coordination', 'https://www.gameaipro.com/GameAIProOnlineEdition2021/GameAIProOnlineEdition2021_Chapter12_Squad_Coordination_in_Days_Gone.pdf#page=1'],
  };
  const items = [];
  let group, mode;
  function section(key, name) { mode = key; group = name; }
  function entry(id, title, refs, fields, why, watch, limit, prompt) {
    items.push({id,title,refs,fields,why,watch,limit,prompt,group,mode});
  }
  const field = (name, min, max, initial, step, unit, hint) => [name,min,max,initial,step,unit,hint];
  const length = (name, min, max, initial, hint) => field(name,min,max,initial,2,' u',hint);
  const sec = (name, value, hint, max=6) => field(name,0,max,value,.1,' s',hint);
  const weight = (name, value, hint, max=3) => field(name,0,max,value,.1,'×',hint);
  const choice = (name, value, hint, ...options) => [...field(name,0,options.length-1,value,1,'',hint),options];
  const speed = (value=94) => field('Cruise speed',24,204,value,2,' u/s','Maximum ground speed of a teal scout.');
  const range = (v=390) => length('Sight range',90,650,v,'Maximum distance before walls and angle are tested.');
  const fov = (v=72) => field('View angle',12,360,v,2,'°','Full width of the sight cone.');
  const block = choice('Wall test',1,'Only solid planters and crates stop a ray.','Ignore','Block');
  const drift = field('Scan sweep',0,90,26,2,'°','How far the fixed sensor turns to each side.');
  const position = (v=200) => length('Scout X',32,280,v,'Move the lookout along the center lane.');

  section('senses','Senses & memory');
  entry('vision','Field of view','perception',[fov(48),range(),drift],
    'The rover can be close and still go unnoticed. A field of view accepts targets inside an angular wedge. Range limits that wedge and a clear ray confirms the sighting.',
    'Drag the coral rover through the edge of the moving fan.',
    'A single ray to the center misses partial glimpses.',
    'Give the lookout a narrow sweeping view. Keep the walls opaque and verify that the rover disappears just outside either edge.');
  entry('occlusion','Line of sight','perception eqs',[block,position(),range(510)],
    'A wall cuts a bite out of the visible area. A line-of-sight test stops at the first obstacle between observer and target.',
    'Place the rover beyond the northern planter and switch the wall test.',
    'This overhead ray assumes every obstacle is tall enough to hide the rover.',
    'Clip sight against solid planters. Preserve range and facing and verify that moving behind cover breaks contact.');
  entry('hearing','Hearing radius','perception search',[
    length('Hearing',80,630,420,'Sound fades to silence at this distance.'),
    field('Wall loss',0,100,55,5,'%','How much effective reach a blocked sound loses.'),
    field('Ping gap',.5,6,2,.1,' s','Time between automatic sounds.')],
    'A sound can reveal a place behind the scout. Each pulse tests distance in all directions and leaves a marker at its source.',
    'Move behind the lookout, then ping. The ring illustrates a sound event.',
    'This example shortens reach behind walls. It does not simulate echoes or doorways.',
    'Let guards investigate sound from any direction. Keep their vision unchanged and check that a wall reduces hearing distance.');
  entry('buildup','Suspicion buildup','perception reaction',[
    sec('Notice time',.8,'Continuous exposure needed for confirmation.',4),
    sec('Fade time',2.4,'How long a full alert takes to decay.'),
    fov(54)],
    'A quick glimpse raises suspicion without immediately confirming a target. Exposure adds evidence and time out of sight removes it.',
    'Move in and out of the fan. Look for an amber partial reading.',
    'This meter is a design choice. Lingering evidence can make repeated peeks risky.',
    'Accumulate suspicion across brief glimpses. Keep the cone fixed and verify that one short peek leaves an incomplete alert.');
  entry('reaction','Reaction delay','reaction',[sec('Response delay',.8,'Require uninterrupted sight before reacting.',3),range(440),fov(54)],
    'Seeing and acting happen at different times. This timer demands continuous sight and resets the instant contact breaks.',
    'Compare a quick peek with an uninterrupted stop inside the fan.',
    'A hard reset lets a player exploit repeated short peeks. Suspicion can retain partial progress.',
    'Delay the first response to continuous sight. Keep perception instant and check that breaking contact cancels the timer.');
  entry('memory','Last known position','memory search',[
    sec('Retention',2.2,'How long a lost sighting remains useful.',10),fov(52),range(440)],
    'The marker stays behind as the rover moves away. Memory stores the last observed position and expires it after a timeout.',
    'Leave the cone and compare the coral rover with the hollow marker.',
    'Following a stale location can look foolish after a long delay.',
    'Store a timestamped sighting. Preserve wall occlusion and verify that an unseen turn never updates the stored point.');
  entry('prediction','Extrapolated memory','search memory',[
    sec('Forecast cap',1.7,'Maximum time to extend the last measured velocity.',4),
    sec('Retention',2.2,'Discard the prediction after this gap.',9),fov(52)],
    'An unseen rover may keep moving. Extending its last observed velocity gives a guess that diverges when it changes direction.',
    'Compare the cyan prediction with the last hollow sighting after a turn.',
    'A straight projection can cross a wall. This study clips the guess at the first obstacle.',
    'Predict briefly from the last observed velocity. Respect walls and verify that a hidden turn fools the prediction.');
  entry('search','Search after contact','search memory',[
    length('Search radius',24,176,112,'Spread candidate checks around the last sighting.'),
    sec('Search budget',4.2,'Stop checking after this many seconds.',10),
    field('Check interval',.3,2,.7,.1,' s','Delay between candidate inspections.')],
    'After contact, attention shifts from one point to a neighborhood. The lookout samples possible hiding places around the last sighting.',
    'Pull the rover out of view. Count the expanding checks near its old position.',
    'These are candidate queries, not proof the scout can see or reach every location.',
    'Probe successively wider positions after losing sight. Keep a fixed time budget and check that fresh evidence cancels the search.');
  entry('sampling','Perception polling','perception memory',[
    field('Poll interval',.05,2,.7,.05,' s','Seconds between sensor reads.'),fov(42),drift],
    'A sensor may read only a few times per second. Between samples the scout keeps its previous result even when the visible geometry changes.',
    'Watch the held reading lag behind the swinging cone.',
    'Polling saves checks but can miss a fast crossing altogether.',
    'Update perception on a timer. Preserve continuous movement and verify that a quick crossing between samples can be missed.');

  section('decide','States & behavior trees');
  const enter = length('Engage inside',90,540,356,'Enter the watch state at this distance.');
  const linger = sec('Hold time',1.2,'Time to keep looking after contact ends.');
  const power = field('Battery',0,100,35,5,'%','Available energy for the task.');
  const cost = field('Task requires',0,100,50,5,'%','Minimum battery needed before tagging.');
  const pause = sec('Scan duration',1.7,'Time to finish an uninterrupted scan.');
  entry('fsm','Finite state machine','fsm search',[enter,linger,drift],
    'One state runs at a time. This lookout sweeps, tracks a close rover, then holds the last heading for a short time before sweeping again.',
    'Drag out of range and wait for Track, Hold and Sweep.',
    'Every new exception needs a transition from the states it can interrupt.',
    'Give the scout sweep, track and hold states. Preserve the detection radius and check the transition back to sweep after losing range.');
  entry('hysteresis','Hysteresis','perception fsm',[
    enter,length('Release margin',0,180,24,'How much farther the rover must retreat before release.'),position()],
    'Two boundaries prevent rapid switching. A new contact must cross the inner ring, but an existing contact survives until it crosses the outer ring.',
    'Drag between the two circles from opposite directions.',
    'A wide margin can keep a target locked long after the player expects release.',
    'Add a larger release radius to proximity tracking. Preserve initial acquisition range and check that small boundary crossings no longer toggle tracking.');
  entry('selector','Priority selector','tree guard',[
    choice('First branch',0,'Try this valid action before the fallback.','Tag rover','Recharge'),power,enter],
    'A selector tries children in priority order until one runs or succeeds. Here the rover can be tagged in range and the charger is useful below half battery.',
    'Make both actions valid and swap their order. Follow the highlighted target.',
    'A permanently valid first action can starve the rest.',
    'Use a priority selector for tagging, charging and waiting. Preserve eligibility and verify that changing child order matters only when both qualify.');
  entry('sequence','Task sequence','tree guard',[field('Battery',0,100,65,5,'%','Available energy for the task.'),cost,pause],
    'A sequence proceeds only when each previous child succeeds. Battery check, scan and tag run in order, and a failed check stops the chain.',
    'Watch the scan finish before the tag, then lower battery below the requirement.',
    'This demo rechecks the guard each tick. A memory sequence can skip earlier checks.',
    'Chain an energy check, scan and tag. Keep the scan duration fixed and verify that a failed check prevents tagging.');
  entry('cooldown','Cooldown decorator','guard tree',[
    sec('Cooldown',2.7,'Time until another tag may start.'),enter,pause],
    'A decorator gates one branch. After a successful scan this cooldown locks only tagging, leaving the lookout free to observe.',
    'Leave the rover inside the circle and watch the lock count down.',
    'A zero cooldown can spam the same action.',
    'Gate repeated tags with a cooldown. Keep observation active and verify the minimum gap between tags.');
  entry('interrupt','Observer abort','guard ta',[
    choice('Abort on exit',1,'Stop the running task if its range condition becomes false.','Finish scan','Cancel now'),enter,pause],
    'A running task can become invalid. An observing decorator can cancel the scan immediately when the rover leaves its radius.',
    'Drag the rover outside halfway through a scan, then switch the policy.',
    'Frequent cancellations can prevent a long action from ever finishing.',
    'Interrupt an ongoing scan when its target leaves range. Preserve the scan length and verify that an interrupted scan cannot award a tag.');
  entry('blackboard','Shared blackboard','ta memory',[
    field('Write interval',.1,3,.8,.1,' s','How frequently the scout can publish a sighting.'),
    sec('Entry lifetime',2.6,'Time before the shared coordinate expires.'),range()],
    'One scout writes a coordinate and another reads it. This blackboard separates sensing from acting and lets several tasks use the same fact.',
    'Follow the violet scout’s heading as the first scout publishes a new marker.',
    'A shared board can spread knowledge unrealistically fast without range or delay rules.',
    'Publish timestamped sightings to a shared blackboard. Keep the receiver stationary and verify that it tracks the published point until expiry.');
  entry('planning','Goal-oriented planning','goap',[
    field('Buy cell',1,12,6,1,' pts','Cost of obtaining a ready cell.'),
    field('Collect parts',1,8,2,1,' pts','Cost to collect parts for assembly.'),
    field('Assemble',1,8,3,1,' pts','Cost to turn parts into a cell.')],
    'Ask for a powered beacon and the planner works out how. It searches combinations of facts for the cheapest valid action sequence.',
    'Push the price of a cell below the combined collection and assembly costs.',
    'The points are abstract action costs. They do not measure actual walking time.',
    'Plan from empty inventory to a powered beacon. Preserve the need for a cell and check that changing cost can replace two steps with one.');

  section('utility','Utility & needs');
  const tagWeight = weight('Rover priority',1.3,'Multiply the value of a nearby rover.');
  const chargeWeight = weight('Charge priority',1.1,'Multiply the value of a low battery.');
  const exponent = field('Response power',.25,4,1.75,.25,'','Values above one suppress moderate inputs.');
  const chooseEvery = field('Decision interval',.1,4,1.2,.1,' s','Minimum gap between decisions.');
  entry('utility','Utility scoring','utility factors',[tagWeight,chargeWeight,power],
    'Several actions compete on the same scale. The largest of proximity, low battery and a steady wait score wins after weighting.',
    'Raise the battery and see which of the three bars wins.',
    'An unbounded weight can make every other consideration irrelevant.',
    'Score tracking, charging and waiting together. Keep the wait baseline fixed and verify that filling the battery lowers charging priority.');
  entry('curve','Response curve','utility factors',[exponent,tagWeight,power],
    'A response curve turns distance into urgency. Raising normalized proximity to a power above one favors only very close targets.',
    'Place the rover halfway across the yard and vary the exponent.',
    'A steep curve may ignore all but the nearest targets.',
    'Shape proximity with a power curve. Keep full proximity worth the same and verify that medium distances matter less at high exponents.');
  entry('inertia','Decision inertia','utility',[weight('Stay bonus',.2,'Add to the score of the current action.',1),tagWeight,power],
    'A small score bonus rewards staying with the current task. A rival has to win by enough to justify switching.',
    'Move the rover around a close contest and compare switches at zero bonus.',
    'A bonus larger than all alternatives can trap the scout forever.',
    'Give the current action a small stay bonus. Preserve the base scores and test whether a much stronger need still interrupts it.');
  entry('weighted-choice','Weighted randomness','raffle utility',[chooseEvery,exponent,power],
    'A stronger option can be more likely without always winning. Each score contributes a share of the draw, and the same replay uses the same draws.',
    'Watch the selected action change even when another bar is taller.',
    'A weighted lottery can still pick a poor option. Filter unsafe actions before drawing.',
    'Choose among valid actions in proportion to adjusted scores. Keep a replayable seed and check that zero-score actions never win.');
  entry('needs','Changing needs','utility factors',[
    field('Battery drain',1,30,14,1,'%/s','Charge spent while doing other tasks.'),
    field('Charge rate',1,50,26,1,'%/s','Battery restored while charging.'),
    weight('Stay bonus',.3,'Allow time to refill before switching.',1)],
    'An action changes its own future value. Charging reduces the need to charge, while time spent watching the rover drains the battery again.',
    'Watch battery percentage and the charge bar move in opposite directions.',
    'Without commitment, two balanced needs can cause rapid switching.',
    'Let work drain charge and charging restore it. Preserve the same rover route and check that both activities recur.');
  entry('decision-rate','Decision cadence','utility reaction',[chooseEvery,tagWeight,power],
    'Scoring and committing can run at different rates. Bars update continuously here, but the selected action changes only on a decision tick.',
    'Move the rover away just after a tick. The tallest bar may lose until the next tick.',
    'Long intervals can feel sluggish unless urgent events can interrupt.',
    'Reconsider tasks on a fixed cadence. Keep sensor updates live and confirm that the selected task waits for the next tick.');

  section('steer','Individual steering');
  const accel = field('Acceleration',24,540,184,4,' u/s²','Limit the velocity change each second.');
  const lead = sec('Look ahead',1.5,'Extend the current target velocity into the future.',3);
  const brake = length('Brake radius',20,260,134,'Reduce desired speed inside this distance.');
  const gap = length('Stop short',0,120,28,'Keep a gap to the target center.');
  const buffer = length('Wall buffer',0,64,16,'Start steering this far outside a solid edge.');
  entry('seek','Seek','steer',[speed(130),accel,position(204)],
    'Aim straight for the target at cruising speed. Limited acceleration means the scout can overshoot and loop back even when the target stops.',
    'Click to park the rover in open ground. Watch the teal trail cross the target.',
    'Direct steering has no route planner. A wall can trap the scout.',
    'Seek the moving rover with capped acceleration. Keep cruise speed fixed and check for overshoot when the target stops.');
  entry('arrive','Arrival','steer',[speed(130),brake,gap],
    'The closer the scout gets, the slower it wants to move. A braking zone makes it easier to come to rest near a stationary goal.',
    'Park in the middle lane and compare a short and long braking zone.',
    'A very wide zone can make the final approach feel sluggish.',
    'Slow the scout smoothly near a parked rover. Preserve top speed and verify that it settles with a small gap.');
  entry('pursue','Pursuit','steer chase',[speed(130),lead,accel],
    'The aiming point moves ahead of a moving rover. Steering toward that prediction can cut a corner rather than following the same trail.',
    'Compare the hollow aiming marker with the moving rover.',
    'Long predictions overshoot sudden turns. The marker is clipped to the yard.',
    'Aim ahead using target velocity. Preserve acceleration and check that zero look-ahead restores direct pursuit.');
  entry('flee','Flee','steer',[speed(),length('Alarm radius',50,620,390,'Move away only inside this distance.'),accel],
    'The desired direction points away from the threat. A radius lets the scout stop retreating once enough space opens.',
    'Drag the rover toward the scout and watch the arrow reverse.',
    'Moving directly away can push the scout into a corner.',
    'Flee only inside an alarm radius. Preserve the speed limit and check that the scout brakes outside it.');
  entry('evade','Evasion','chase steer',[speed(),lead,length('Alarm radius',80,670,428,'Test the forecast position against this distance.')],
    'The scout flees a forecast position. A crossing rover can trigger a sideways escape before it gets close.',
    'Watch which side of the projected marker the scout chooses.',
    'A bad guess may send the scout closer to the real threat.',
    'Evade the projected path of a moving rover. Keep the alarm radius fixed and check that stopping the rover removes the lead.');
  entry('wander','Wander','wander steer',[speed(72),field('Turn rate',0,260,98,2,'°/s','Maximum steering drift per second.'),
    field('Change period',.1,3,.8,.1,' s','How long each random turn persists.')],
    'A little randomness changes a persistent heading. Holding each turn briefly gives wandering a curve instead of choosing a fresh direction every frame.',
    'Follow the teal trail as you lengthen the turn period.',
    'This local wandering has no guarantee of covering the whole yard.',
    'Give idle scouts smooth, seeded wandering. Preserve speed and verify that replay repeats the route.');
  entry('orbit','Orbit steering','steer',[speed(),length('Orbit radius',24,186,86,'Preferred distance to the rover.'),weight('Radial pull',1.6,'Correct inward and outward drift.')],
    'A sideways direction makes the scout circle. Blending in a correction toward the desired radius keeps it from spiraling away.',
    'Park near the center and compare the teal path against the ring.',
    'A blocked arc needs route planning. This example only handles local collisions.',
    'Blend tangent movement with radial correction. Keep speed capped and check for a stable orbit around a parked rover.');
  entry('avoid','Obstacle avoidance','avoid steer',[speed(118),length('Probe length',10,210,122,'Look this far along the desired heading.'),buffer],
    'A forward probe anticipates a collision. When it meets a planter, the scout steers toward a nearby free corner.',
    'Place the rover north of the large planter and follow the amber detour.',
    'A local dodge can choose the wrong end of a long wall. A global path can compare both routes.',
    'Probe ahead for obstacles and steer clear of corners. Preserve the goal and verify that longer probes trigger earlier turns.');
  entry('patrol','Waypoint patrol','steer path',[
    speed(),length('Arrival tolerance',16,94,34,'Accept each waypoint before reaching its center.'),
    sec('Dwell',1.1,'Time to wait at each waypoint.',4)],
    'A short ordered list turns steering into a patrol. Once inside a waypoint’s tolerance the scout waits, then advances to the next.',
    'Compare broad rounded corners against short, precise stops.',
    'Waypoints alone cannot recover if the route becomes blocked.',
    'Patrol a fixed loop with short stops. Preserve the waypoint order and check that increasing tolerance cuts the corners.');

  section('flock','Flocks & formation');
  const radius = length('Neighborhood',28,280,124,'Only scouts inside this distance influence one another.');
  const count = field('Scouts',2,14,9,1,'','Number of active teal and violet scouts.');
  const spread = weight('Separation',1.9,'Push nearby scouts apart.',5);
  const align = weight('Alignment',1.4,'Match the heading of nearby scouts.');
  const gather = weight('Cohesion',1.1,'Pull toward the local center.');
  const spacing = length('Slot spacing',18,100,48,'Distance between assigned places.');
  entry('separation','Separation','flock steer',[spread,radius,count],
    'Each neighbor creates a push away from itself. The nearest neighbors push hardest, opening space as the group follows the rover.',
    'Follow the lead teal scout’s circle. Vary repulsion while the scouts converge.',
    'Soft steering alone cannot guarantee collision-free movement.',
    'Increase short-range separation while preserving the shared destination. Check that the group leaves more room around each member.');
  entry('alignment','Alignment','flock steer',[align,radius,count],
    'The scout adjusts toward the average velocity nearby. Similar headings can spread through a group even when nobody commands a formation.',
    'Compare the direction arrows of neighbors inside the circle.',
    'Matching velocity alone does not pull separated groups back together.',
    'Align velocity with nearby scouts. Preserve speed and verify that agents outside the circle have no direct influence.');
  entry('cohesion','Cohesion','flock steer',[gather,radius,count],
    'Steering toward the local center brings neighbors together. Each scout computes a different center from its own neighborhood.',
    'Watch the line from the marked scout toward its local center.',
    'Cohesion without enough separation can collapse several scouts onto one point.',
    'Pull scouts toward their local center. Preserve the neighborhood radius and verify that an isolated scout receives no pull.');
  entry('boids','Boids','flock steer',[spread,align,gather],
    'Three local rules can produce a flock. Separation opens space, alignment matches motion and cohesion gathers stragglers.',
    'Reduce one rule at a time and compare the trails near a turn.',
    'These weights are specific to this yard. Very strong steering can fight the shared destination.',
    'Blend separation, alignment and cohesion while following the rover. Keep the route fixed and check that members can split and rejoin.');
  entry('neighborhood','Directional neighbors','flock steer',[
    field('Social arc',24,360,144,2,'°','Only count neighbors within this forward sector.'),radius,count],
    'A limited social field makes influence asymmetric. A scout ahead can guide the follower while remaining unaware of that follower.',
    'Check the teal links in the fan and compare them with neighbors directly behind.',
    'Blind spots can weaken separation at the rear.',
    'Restrict flocking to a forward neighborhood. Keep radius fixed and check which links disappear behind the scout.');
  entry('follow','Leader following','follow steer',[length('Follow gap',16,180,76,'Distance behind the coral leader.'),spread,count],
    'Followers aim behind a moving leader. A shared offset and short-range separation let them gather without all aiming at the leader’s center.',
    'Look for the dashed marker trailing the coral rover through a turn.',
    'An abrupt reversal can swing the offset straight through the group.',
    'Follow behind the leader with separation. Preserve its route and verify that the target point pivots as the leader turns.');
  entry('formation','Formation slots','slots team',[
    choice('Layout',0,'Assign each follower a persistent position.','Wedge','Column','Line','Ring'),spacing,count],
    'Each scout owns a slot relative to the leader. A rotating arrangement gives the group a recognizable shape without relying on local averages.',
    'Park the rover on open ground and watch the scouts reach their hollow slots.',
    'The layout can extend through a wall. Real squads need a fallback when a slot is blocked.',
    'Assign persistent formation slots behind the rover. Preserve membership and check whether spacing remains consistent around turns.');

  section('path','Pathfinding');
  const tempo = field('Search speed',40,1000,220,20,' cells/s','How quickly the recorded frontier is revealed.');
  const sand = field('Sand cost',1,12,5,1,'×','Cost of entering a gold tile relative to normal ground.');
  const eight = choice('Connectivity',0,'Diagonal steps cannot cut through blocked corners.','4 neighbors','8 neighbors');
  const heuristic = field('Heuristic weight',0,3,1,.1,'×','Scale the estimated distance to the goal.');
  const clearance = length('Clearance',0,56,16,'Expand obstacles by this radius before routing.');
  entry('bfs','Breadth-first search','path cost',[tempo,position(152),speed()],
    'A frontier spreads one step at a time. With equal edge costs, the first route found by breadth-first search uses the fewest grid steps.',
    'Watch the aqua wave expand in all directions until it reaches the goal.',
    'The gold sand costs one step here. Equal steps cannot express slower terrain.',
    'Find the fewest four-way steps on this grid. Preserve the walls and verify that the wave crosses costly-looking sand without a penalty.');
  entry('dijkstra','Dijkstra’s algorithm','path cost',[tempo,sand,eight],
    'Cheapest travel cost can differ from fewest steps. Dijkstra’s algorithm expands the cheapest accumulated route so far and updates neighbors when it finds a better way.',
    'Increase sand cost and watch the route bend around the planters.',
    'The wave can explore many cells that lie far from a single destination. Search speed controls playback of the recorded steps, not processor time.',
    'Find the lowest-cost route through weighted terrain. Keep the goal fixed and verify that expensive sand can make a longer path cheaper.');
  entry('astar','A* search','path cost',[tempo,sand,eight],
    'A* adds estimated cost remaining to cost already paid. This grid uses Manhattan distance for four-way movement and octile distance for eight.',
    'Compare visited cells and route cost against Dijkstra on the same settings.',
    'Overestimating can lose the cheapest route. The replay shows visited cells, not a timing benchmark.',
    'Use A* with a lower-bound grid estimate. Preserve terrain costs and check for the same final cost as Dijkstra with fewer explored cells.');
  entry('greedy','Greedy best-first','path cost',[tempo,sand,eight],
    'Chasing the apparently closest cell can reach the goal quickly. Greedy search ranks by estimated distance remaining and ignores the cost already spent.',
    'Change sand cost. Compare the bill with a cost-aware route.',
    'Fast goal discovery does not guarantee a cheap path.',
    'Preview greedy grid search. Keep the terrain and target fixed and compare explored cells and route cost against A*.');
  entry('weighted','Weighted A*','path cost',[heuristic,sand,eight],
    'The estimate can pull the frontier more strongly toward the goal. Zero gives cost-only search, one gives ordinary A* here, and larger weights favor apparent progress.',
    'Compare the cost and visited count as the weight crosses one.',
    'Increasing the weight can sacrifice optimality without saving work on every map.',
    'Expose the heuristic multiplier on the same grid. Preserve sand costs and check when a faster search begins returning a more expensive route.');
  entry('clearance','Agent clearance','path',[clearance,sand,eight],
    'A point can pass through a gap too narrow for a body. Expanding obstacles before search removes cells that would put the center too close.',
    'Increase clearance until the center lane closes. Expanded cells appear striped.',
    'This conservative square footprint can rule out a corner a round scout would fit through.',
    'Inflate obstacles for a larger scout. Keep the map fixed and verify that narrow passages stop appearing in its routes.');
  entry('flow','Flow field','flow cost',[count,sand,speed()],
    'One reverse search computes a route to the same destination from every cell. Each scout follows the next arrow instead of requesting a separate search.',
    'Drag the rover across the yard. Watch the field and the crowd turn together.',
    'One field fits one destination and one cost model. It does not prevent crowd overlap.',
    'Share a reverse cost field across the group. Preserve sand costs and verify that arrows lead downhill to a moved goal.');

  section('query','Spatial decisions');
  const desired = length('Ideal distance',32,360,168,'Preferred distance from the coral rover.');
  const travel = weight('Travel penalty',.6,'Penalize distance from the fixed launch pad.');
  const density = field('Grid spacing',24,96,48,8,' u','Distance between candidate locations.');
  const wallScore = weight('Cover value',1.1,'Reward a blocked ray to the rover.');
  entry('cover','Cover selection','tactics eqs',[wallScore,travel,density],
    'A good hiding spot breaks the line to the rover without requiring a long trip. Each sample scores both protection and travel.',
    'Move the rover around the planter. The highlighted point should slip behind an edge.',
    'A ray to one center says little about how much of a wider body is protected.',
    'Choose nearby cover against a moving observer. Preserve walls and check that the chosen point actually blocks the sightline.');
  entry('vantage','Vantage point','eqs tactics',[desired,travel,density],
    'A lookout needs a clear view as well as a useful range. Blocked candidates fail before distance and travel scores compete.',
    'Follow the highlighted sample near the ring. Crosses mark rejected locations.',
    'A clear ray does not prove a location is reachable.',
    'Choose a visible lookout near a preferred radius. Keep the observer fixed and verify that every blocked candidate fails.');
  entry('flank','Flank angle','eqs tactics',[
    field('Relative angle',0,180,96,6,'°','Zero is ahead of the rover and 180 is behind.'),desired,density],
    'The same distance can offer a very different angle. A directional score prefers a position beside or behind the rover relative to its heading.',
    'Follow the rover’s front light. Compare preferred points at zero and ninety degrees.',
    'Rapid heading changes can make the best side flip frequently.',
    'Score open positions by angle to the rover’s forward direction. Preserve preferred range and check that a side point wins near ninety degrees.');
  entry('influence','Influence map','influence tactics',[
    length('Falloff radius',40,480,250,'How far the rover’s repulsion extends.'),weight('Rover pressure',1.6,'Penalize positions near the rover.'),density],
    'A field adds local incentives across space. The cyan pad attracts while the coral rover repels, creating a ridge of safer choices between them.',
    'Drag the rover over the pad and watch the teal maximum move.',
    'Simple radial influence passes through walls. A travel-distance field would respect them.',
    'Combine a fixed attraction with moving repulsion. Preserve the yard and check that stronger pressure moves the best point away.');
  entry('filters','Filters versus scores','eqs',[
    choice('Blocked points',1,'Discard a hidden point or merely reduce its score.','Reject','Penalize'),
    weight('Visibility cost',.3,'Only applies when a blocked point remains eligible.'),desired],
    'A filter can disqualify an otherwise perfect point. A score leaves room for a different benefit to outweigh poor visibility.',
    'Lower the penalty until a point behind a planter wins, then switch to Reject.',
    'A soft penalty is risky for a mandatory requirement.',
    'Make clear sight a hard filter before scoring distance. Preserve the samples and check that an ideal but blocked point cannot win.');

  section('steer','Steering around limits');
  entry('offset-pass','Offset pursuit','steer',[speed(130),length('Side offset',10,136,68,'The aim point stays to one side of the projected target.'),sec('Lead',.4,'Seconds to extrapolate current velocity.',1.4)],
    'Aiming beside a projected target creates a passing route instead of a collision course.',
    'Watch the amber offset mark next to the rover’s projected position.',
    'A tight turn can shift the chosen point abruptly. This local rule has no route planner.',
    'Steer beside a moving target at a fixed offset. Preserve speed. Plot the projected point and check the passing distance.');
  entry('containment','Predictive containment','steer',[speed(128),length('Home radius',56,204,122,'Allowed distance from the home marker.'),sec('Look ahead',.6,'Predict the next position from current velocity.',1.5)],
    'Looking ahead lets a scout steer inward before momentum carries it beyond its home radius.',
    'Park the rover beyond the home ring. The small dot predicts where the scout will be.',
    'A steering correction can overshoot. A hard leash needs a separate constraint.',
    'Keep a pursuing scout near its home zone. Preserve acceleration limits. Measure the largest excursion while varying prediction time.');
  entry('corridor','Path corridor','steer',[speed(132),length('Half width',6,82,32,'Distance permitted on either side of the guide segment.'),sec('Look ahead',.5,'Project the current velocity.',1.6)],
    'A scout can use the whole path width until a predicted point leaves the corridor. It then steers back toward the guide line.',
    'Drag the endpoint off the center lane. Compare the projected dot with the two dashed edges.',
    'The corridor does not route around obstacles. Try the open center lane first.',
    'Follow a path tube with a look-ahead correction. Keep speed and path fixed. Verify lateral error against the half width.');

  section('fields','Movement maps');
  const budget=field('Travel budget',3,45,19,1,'','Total cost available to the wave.');
  const sandStep=field('Sand cost',1,12,4,1,'×','Cost to enter a yellow cell.');
  const diagonalStep=choice('Grid moves',0,'Diagonal steps cost the square root of two times the destination cost.','Four neighbors','Eight neighbors');
  entry('movement-budget','Movement range','early cost',[budget,sandStep,diagonalStep],
    'Stopping a cost search at a travel budget reveals every destination affordable this turn.',
    'Move the coral goal across the shaded boundary. Inspect cost through the sand.',
    'An affordable cell can be tactically poor. The map only counts walking cost.',
    'Draw the reachable cells for one turn on a weighted grid. Preserve obstacles. Verify the last affordable and first unaffordable step.');
  entry('nearest-source','Nearest-source regions','multi cost',[budget,sandStep,diagonalStep],
    'Each tile belongs to the base that can reach it at the lowest travel cost. Computing a cost map from each base reveals how walls and slow ground shift the border away from the midpoint.',
    'Move the rover and watch teal and purple territory compete around the walls.',
    'Ties go to the first source here. A different tie rule can move the seam.',
    'Seed a cost flood from two competing bases. Preserve destination costs and inspect the ownership seam at equal travel times.');
  entry('race-margin','Arrival time margin','early multi',[budget,sandStep,diagonalStep],
    'Subtracting two travel costs reveals where either actor can arrive first and where their times are close.',
    'Move the rover toward the scout. Gold cells are within two cost units when both actors can reach them.',
    'This assumes equal movement rates and independent paths. The two actors cannot block each other in the estimate.',
    'Compare two travel-time fields on the same map. Hold speed fixed and highlight reachable tiles where the arrival gap is at most two cost units.');

  section('decorators','Behavior tree decorators');
  const scanTime=field('Scan time',.2,3,1.2,.1,' s','How long a child task needs to finish.');
  const checkRange=range(360);
  entry('time-limit','Time limit decorator','guard tree',[scanTime,sec('Limit',.8,'Fail a scan that would exceed this duration.',3),checkRange],
    'A deadline prevents a slow child task from occupying its branch indefinitely.',
    'Compare the elapsed bar to the limit. A completed scan still needs the target in range.',
    'A deadline shorter than a required animation can make success impossible.',
    'Add a timeout to the scan task. Preserve its normal completion result. Log timeout versus failure to find a target.');
  entry('repeat-task','Loop decorator','guard tree',[scanTime,field('Passes',1,5,3,1,'','Number of scans before returning.'),checkRange],
    'A loop keeps a branch busy for a fixed number of child executions before the parent resumes.',
    'Count the sweeps. The pass index increments before the parent reports completion.',
    'A long uninterruptible loop can starve another branch. This example repeats scans regardless of detection.',
    'Repeat the scan a bounded number of times. Preserve the child duration and log each pass and the parent return time.');
  entry('force-success','Force success decorator','guard tree',[scanTime,choice('On failure',1,'Choose what the parent receives.','Propagate','Force success'),checkRange],
    'An optional task can fail while its parent sequence is allowed to continue.',
    'Park the rover outside the circle. Compare the child result with the result returned to the parent.',
    'Forcing success on required work can conceal a real failure.',
    'Make an optional scan return success to its parent on failure. Preserve the actual detection flag. Verify the parent advances without inventing a sighting.');

  const pairs=[
    ['pursue','offset-pass','Intercept or pass by?','Inspect where the aim mark sits relative to the predicted target.'],
    ['nearest-source','race-margin','Who wins or by how much?','Compare the region boundary with the gold close-arrival band.'],
    ['time-limit','force-success','Two different failure policies','Move the rover out of reach, then compare the parent results.'],
    ['reaction','buildup','Delay or accumulating suspicion?','Move in and out of the cone in short bursts. A delay resets on each exit while suspicion decays.'],
    ['memory','prediction','Memory or prediction?','When the rover leaves the cone, compare a frozen position with one projected from the last velocity.'],
    ['utility','inertia','Why does it keep switching?','Move the rover near the threshold where the bars are close. The stay bonus resists small changes.'],
    ['seek','arrive','Overshoot or settle?','Park the rover on the middle lane. Watch how braking changes the final approach.'],
    ['seek','pursue','Where is the scout aiming?','Let the rover move. Compare aiming at its current position with leading the turn.'],
    ['cohesion','boids','How does a group stay together?','Watch how matching velocity and separating change the cluster around the same destination.'],
    ['dijkstra','astar','Same cost, less searching?','Compare the revealed cells and final route costs for the same sand penalty.'],
    ['greedy','astar','Quick route or cheaper route?','Compare travel costs. The straight path can be expensive across sand.'],
    ['cover','vantage','Hide or watch?','Move the rover behind the long planter and compare a blocked line with an open one.']
  ];

  const W=768,H=480,PI=Math.PI,TAU=2*PI,RAD=PI/180,STEP=1/60;
  const {sin,cos,hypot,floor,round,min,max,abs,atan2}=Math;
  const clamp=(n,lo=0,hi=1)=>max(lo,min(hi,n));
  const V=(x,y)=>({x,y}),plus=(a,b)=>V(a.x+b.x,a.y+b.y),minus=(a,b)=>V(a.x-b.x,a.y-b.y);
  const polar=(a,r=1)=>V(cos(a)*r,sin(a)*r),mult=(a,k)=>V(a.x*k,a.y*k);
  const mag=a=>hypot(a.x,a.y),unit=a=>mult(a,1/(mag(a)||1));
  const heading=v=>atan2(v.y,v.x),dir=(a,b)=>heading(minus(b,a)),dist=(a,b)=>mag(minus(a,b));
  const diff=(a,b)=>atan2(sin(a-b),cos(a-b));
  const toward=(a,b,s)=>plus(a,mult(minus(b,a),s));
  const fmt=t=>max(0,t).toFixed(1)+' s';
  const zero=V(0,0),east=V(1,0),west=V(-1,0);
  const green='#007d72',cyan='#00a69b',lemon='#fef4bd',red='#e84938',ink='#143a43',purple='#6b53ae',amber='#b85d06';
  const walls=[[312,72,456,192],[336,288,456,408],[72,96,192,144],[624,336,696,384]];
  const base=V(204,240), pad=V(108,382),shop=V(660,223),parts=V(234,84),bench=V(514,102);
  const valid=(p,r=0)=>!walls.some(([x,y,u,v])=>p.x>x-r&&p.x<u+r&&p.y>y-r&&p.y<v+r);
  function bound(p,r=18){return V(clamp(p.x,r,W-r),clamp(p.y,r,H-r))}
  function legal(p,r=18){
    let t=bound(p,r);
    for(const [x,y,u,v] of walls){
      const d=[t.x-x+r,u+r-t.x,t.y-y+r,v+r-t.y],z=min(...d);
      if(z>0)t=[V(x-r,t.y),V(u+r,t.y),V(t.x,y-r),V(t.x,v+r)][d.indexOf(z)];
    }
    return t;
  }
  // Segment against axis-aligned planter boxes. Returns the first hit fraction.
  function hit(a,b,r=0){
    let t=1,wall=null;
    const dx=b.x-a.x||1e-8,dy=b.y-a.y||1e-8;
    for(const box of walls){
      const [x,y,u,v]=box;
      const l=(x-r-a.x)/dx,h=(u+r-a.x)/dx,d=(y-r-a.y)/dy,e=(v+r-a.y)/dy;
      const entry=max(min(l,h),min(d,e),0);
      if(entry<t&&entry<=min(max(l,h),max(d,e))){t=entry;wall=box}
    }
    return {t,wall};
  }
  function clip(a,b){return toward(a,b,hit(a,b).t)}
  const roverAt = t => V(534+46*sin(t*1.68),240+166*sin(t*.84));
  const input={park:null,ping:0,tracks:true,overlays:true};
  const fixedGoal=V(636,276);
  const tagName=['Track','Charge','Wait'];
  function scout(p,i=0){return {p,vel:V(0,0),trail:[],angle:0,i}}
  function move(a,desired,cap,dt){
    if(!dt)return;
    const delta=minus(desired,a.vel),v=plus(a.vel,mult(unit(delta),min(mag(delta),cap*dt)));
    const p=plus(a.p,mult(v,dt)),q=legal(p,14);
    a.vel=V(p.x===q.x?v.x:0,p.y===q.y?v.y:0);
    if(mag(a.vel)>1)a.angle=heading(a.vel);
    a.p=q;
    if(!a.trail.length||dist(q,a.trail.at(-1))>4){
      a.trail.push(q);if(a.trail.length>68)a.trail.shift();
    }
  }
  const go=(p,target,speed)=>mult(unit(minus(target,p)),speed);
  function seeded(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
  function reset(){
    return {t:0,step:0,a:scout(base),agents:[],random:seeded(9128),memory:null,at:-Infinity,next:0,
      was:false,alert:0,phase:'Sweep',facing:0,scan:0,tagged:0,cool:0,battery:27,
      pick:2,roll:0,changes:0,wander:0,turn:0,waypoint:0,hold:0,pings:input.ping};
  }
  function frame(s,item,k,dt){
    const id=item.id,t=s.t;
    const parked=input.park||(['path','fields','yard-lab'].includes(item.mode)?fixedGoal:null);
    const target=parked||roverAt(t),vel=parked?zero:mult(minus(roverAt(t+STEP),roverAt(t-STEP)),.5/STEP);
    const o={s,t,dt,id,k,target,vel,a:s.a,agents:[s.a],marks:[],lines:[],rings:[],fans:[],tags:[],arrows:[],bars:[],overlay:[],meter:0};
    if(item.lab){
      // These experiments replay a recorded decision. Unlike the 60 Hz
      // movement engine, an arbitrary frame needs no intermediate steps.
      if(!dt)window.guide.playLab(o,item);
    }else engines[item.mode](o);
    return o;
  }
  function status(o,action,reason,meter,color=green){
    Object.assign(o,{action,reason,meter:clamp(meter),color});
  }
  function observe(s,p,v,t){s.at=t;s.memory=p;s.lastVelocity=v}
  function senses(o){
    const {s,t,dt,id,k:[x,y,z],target:p,a,vel}=o;
    let r=440,angle=0,fov=60,solid=true;
    a.p=base;
    if(id==='vision'){fov=x;r=y;angle=z*RAD*sin(t*1.14)}
    if(id==='occlusion'){solid=x;r=z;fov=130;a.p=V(y,240)}
    if(id==='reaction'){fov=z;r=y}
    if(id==='buildup')fov=z;
    if(id==='memory'){fov=y;r=z}
    if(id==='prediction')fov=z;
    if(id==='sampling'){fov=y;angle=z*RAD*sin(t*1.14)}
    a.angle=angle;
    const d=dist(a.p,p),wall=hit(a.p,p).t<1,blocked=wall&&solid;
    const inAngle=abs(diff(dir(a.p,p),angle))<=fov*RAD/2;
    const visible=d<=r&&inAngle&&!blocked;
    if(id==='hearing'){
      const reach=x*(wall?1-y/100:1);
      const fired=input.ping!==s.pings;
      if(fired||s.pulse===undefined||t-s.pulse>=z-1e-6){
        s.pings=input.ping;s.pulse=t;s.source=p;s.heard=d<=reach;
        if(s.heard){s.point=p;s.heading=dir(a.p,p)}
      }
      const u=clamp((t-s.pulse)/.8);
      a.angle=s.heading||0;
      o.rings.push([a.p,x,cyan],[s.source,10+u*100,red,1-u]);
      if(wall)o.rings.push([a.p,reach,amber]);
      if(s.heard){o.lines.push([a.p,s.point,green]);o.marks.push([s.point,green])}
      status(o,s.heard?'Heard ping':'Missed ping','Reach here '+round(reach)+' u · wall loss '+y+'% · next '+fmt(z-t+s.pulse),1-(t-s.pulse)/z,s.heard?green:amber);
      return;
    }
    o.fans.push([a.p,r,angle,fov*RAD,solid,visible?cyan:amber]);
    const q=solid?clip(a.p,p):p;
    o.lines.push([a.p,q,visible?green:amber]);
    if(blocked){o.lines.push([q,p,red]);o.marks.push([q,red])}
    if(visible)observe(s,p,vel,t);
    const age=t-s.at;
    const reason=d>r?'Beyond range':!inAngle?'Outside fan':blocked?'Wall blocks':'Clear ray';
    status(o,visible?'In sight':'Unseen',reason+' · '+round(d)+' / '+r+' u',d/r,visible?green:amber);
    if(id==='reaction'||id==='buildup'){
      if(id==='buildup')s.alert=clamp(visible?(x?s.alert+dt/x:1):(y?s.alert-dt/y:0));
      else {s.scan=visible?s.scan+dt:0;s.alert=visible?(x?clamp(s.scan/x):1):0}
      status(o,s.alert>=.999?'Confirmed':s.alert>0?'Suspicious':'Idle',
        reason+' · '+round(s.alert*100)+'% · '+(id==='reaction'?'delay '+fmt(x):'fade '+fmt(y)),s.alert,s.alert>=.999?green:amber);
    }
    if(['memory','prediction','search'].includes(id)){
      const ttl=id==='memory'?x:y;
      const known=s.memory&&age<=ttl;
      if(known&&!visible){
        const m=s.memory;
        o.marks.push([m,ink]);
        if(id==='prediction'){
          const guess=clip(m,bound(plus(m,mult(s.lastVelocity,min(age,x)))));
          o.lines.push([m,guess,ink]);o.marks.push([guess,cyan]);
        }
        if(id==='search'){
          const n=floor(age/z),nMax=max(1,floor(ttl/z));
          o.rings.push([m,x,amber]);
          for(let i=0;i<=n;i++){
            const q=legal(plus(m,polar(i*2.4,x*(i+1)/(nMax+1))));
            o.marks.push([q,i===n?amber:ink,i===n?11:4]);
            if(i===n)o.lines.push([a.p,q,amber]);
          }
        }
      }
      const note=id==='prediction'?'Forecast '+fmt(x):id==='search'?'Probe '+x+' u · '+fmt(z):'Retain '+fmt(ttl);
      status(o,visible?'Tracking':known?(id==='search'?'Searching':'Remembered'):'Lost',note+' · '+(visible?'fresh sighting':known?fmt(ttl-age)+' left':'no current sight'),visible?1:known?1-age/(ttl||1):0,visible?green:amber);
    }
    if(id==='sampling'){
      if(t>=s.next-1e-6){s.next=t+x;s.was=visible;s.sample=p}
      o.marks.push([s.sample,purple]);
      status(o,s.was?'Seen on poll':'Missed on poll','Now '+(visible?'visible':'hidden')+' · next read '+fmt(s.next-t),1-(s.next-t)/x,s.was?green:amber);
    }
  }

  // Uniform-cost search over facts. The three bits stand for parts, cell, beacon.
  function plan([buy,collect,assemble]){
    const actions=[['Buy',0,2,buy,shop],['Gather',0,1,collect,parts],['Build',1,2,assemble,bench],['Install',2,4,1,pad]];
    const queue=[{facts:0,cost:0,path:[]}],seen=new Set();
    while(queue.length){
      queue.sort((a,b)=>a.cost-b.cost);
      const n=queue.shift();
      if(n.facts&4)return n;
      if(seen.has(n.facts))continue;
      seen.add(n.facts);
      for(const action of actions){
        const [,need,give,price]=action;
        if((n.facts&need)===need&&!(n.facts&give))
          queue.push({facts:n.facts|give,cost:n.cost+price,path:[...n.path,action]});
      }
    }
  }
  function decide(o){
    const {s,a,t,dt,id,k:[x,y,z],target:p}=o;
    a.p=id==='hysteresis'?V(z,240):base;
    const d=dist(a.p,p),r=id==='selector'||id==='cooldown'||id==='interrupt'?y:id==='blackboard'?z:x;
    const nearby=d<=r;
    let focus=null;
    if(id==='planning'){
      const best=plan(o.k),seq=best.path,now=floor(t/1.35)%seq.length;
      let prior=base;
      for(const [name,price,q] of [['Buy',x,shop],['Gather',y,parts],['Build',z,bench],['Install',1,pad]]){
        const index=seq.findIndex(step=>step[0]===name);
        o.tags.push([q,(index<0?'':(index+1)+' · ')+name+' +'+price,index===now?green:index<0?'#687477':ink]);
      }
      for(const step of seq){
        const q=step[4];
        o.lines.push([prior,q,step===seq[now]?green:ink]);
        prior=q;
      }
      focus=seq[now][4];
      status(o,'Plan · '+best.cost+' pts',seq.map(a=>a[0]).join(' → '),(now+1)/seq.length);
    }else if(id==='fsm'){
      if(nearby){s.phase='Track';s.facing=dir(a.p,p);s.at=t}
      else if(t-s.at<y)s.phase='Hold';
      else {s.phase='Sweep';s.facing=z*RAD*sin(t*2)}
      o.rings.push([base,x,cyan]);
      a.angle=s.facing;
      o.arrows.push([base,plus(base,polar(a.angle,96)),green]);
      if(nearby)focus=p;
      status(o,s.phase,'Gap '+round(d)+' u · hold '+fmt(y)+' · sweep ±'+z+'°',nearby?1:1-(t-s.at)/(y||1));
    }else if(id==='hysteresis'){
      if(d<=x)s.was=true;
      else if(d>x+y)s.was=false;
      o.rings.push([a.p,x,cyan],[a.p,x+y,amber]);
      if(s.was)focus=p;
      status(o,s.was?'Locked':'Released',round(d)+' u · acquire '+x+' · release '+(x+y),d/(x+y));
    }else if(id==='blackboard'){
      const b=scout(V(234,400),1);
      o.agents.push(b);o.rings.push([base,z,green]);
      if(t>=s.next-1e-6){
        s.next=t+x;
        if(nearby&&hit(base,p).t===1)observe(s,p,zero,t);
      }
      const known=t-s.at<=y;
      if(known){b.angle=dir(b.p,s.memory);o.lines.push([b.p,s.memory,purple]);o.marks.push([s.memory,purple])}
      if(nearby&&hit(base,p).t===1)focus=p;
      status(o,known?'Board read':'Board empty','Write '+fmt(x)+' · expiry '+fmt(y)+(known?' · age '+fmt(t-s.at):''),known?1-(t-s.at)/(y||1):0,purple);
    }else if(id==='selector'){
      const charge=y<50&&(x===1||d>z);
      focus=charge?pad:d<=z?p:null;
      o.rings.push([base,z,green]);
      o.tags.push([pad,'Charger',purple]);
      status(o,charge?'Recharge':focus?'Tag rover':'Wait',(x?'Charge first':'Tag first')+' · battery '+y+'% · '+(d<=z?'in range':'too far'),y/100);
    }else{
      const seq=id==='sequence',locked=s.cool>t;
      if(!seq)o.rings.push([base,y,cyan]);
      const allowed=seq?x>=y:nearby;
      if(!allowed&&(id!=='interrupt'||x||s.scan===0)){s.scan=0;s.scanning=false}
      if(!locked&&(allowed||s.scanning)){
        s.scanning=true;s.scan+=dt;focus=p;
        if(s.scan>=z-1e-6&&dt>0){
          s.tagged++;s.scan=0;s.scanning=false;s.cool=t+(id==='cooldown'?x:.65);
        }
      }
      const action=s.cool>t?id==='cooldown'?'Cooldown':'Tagged':s.scanning?'Scanning':seq?'Low battery':'Waiting';
      const reason=seq?'Battery '+x+'% · need '+y+'%':id==='interrupt'?(x?'Abort on exit':'Finish on exit'):'Lock '+fmt(x);
      status(o,action,reason+' · '+s.tagged+' tags · scan '+fmt(z),
        s.cool>t?1-(s.cool-t)/(id==='cooldown'?x||1:.65):s.scan/(z||1),s.scanning?green:amber);
    }
    if(focus){
      a.angle=dir(a.p,focus);o.lines.push([a.p,focus,green]);o.marks.push([focus,green,28]);
    }
  }

  function utility(o){
    const {s,a,t,dt,id,k:[x,y,z],target:p}=o;
    const weighted=id==='weighted-choice',scheduled=weighted||id==='decision-rate';
    const bias=id==='inertia'?x:id==='needs'?z:0;
    const power=id==='curve'?x:weighted?y:1;
    const chase=id==='utility'?x:id==='curve'||id==='inertia'||id==='decision-rate'?y:1.3;
    if(id==='needs')s.battery=clamp(s.battery+dt*(s.pick===1?y:-x),0,100);
    else s.battery=z;
    const scores=[chase*clamp(1-dist(a.p,p)/768)**power,(id==='utility'?y:1.1)*(1-s.battery/100),.26];
    if(weighted)for(let i=1;i<3;i++)scores[i]=scores[i]**power;
    if(s.chosen)scores[s.pick]+=bias;
    const sum=scores.reduce((a,b)=>a+b,0);
    if(!scheduled||t>=s.next-1e-6){
      s.next=t+x;
      const last=s.pick;
      if(weighted){
        s.roll=s.random()*sum;
        s.pick=s.roll<scores[0]?0:s.roll<scores[0]+scores[1]?1:2;
      }else s.pick=scores.indexOf(max(...scores));
      if(s.chosen&&last!==s.pick)s.changes++;
      s.chosen=true;
    }
    const focus=[p,pad,null][s.pick];
    if(focus){a.angle=dir(base,focus);o.lines.push([base,focus,green]);o.marks.push([focus,green,27])}
    o.tags.push([pad,'Charger',purple]);
    o.bars=scores.map((value,i)=>[tagName[i],weighted?value/sum:value,s.pick===i,weighted]);
    const note=scheduled?'next '+fmt(s.next-t):bias?'stay +'+bias:id==='curve'?'power '+power:s.changes+(s.changes===1?' switch':' switches');
    status(o,tagName[s.pick],'Battery '+round(s.battery)+'% · '+note,s.battery/100);
  }

  const patrol=[V(258,240),V(258,48),V(558,48),V(558,432),V(258,432)];
  function steer(o){
    const {s,t,dt,id,k:[x,y,z],target:p,a,vel}=o;
    if(id==='seek'&&s.origin!==z){
      a.p=legal(plus(a.p,V(z-(s.origin??204),0)));s.origin=z;a.trail=[];
    }
    if(id==='avoid'&&!s.initial){a.p=V(211,72);s.initial=true}
    let goal=p,rate=x,acc=184,label='',why='',v;
    if(id==='seek'){acc=y;label='Seek';why='Start X '+z+' · '}
    if(id==='arrive'){
      const d=dist(a.p,p);
      rate=x*clamp((d-z)/y);label=rate<1?'Settled':rate<x?'Braking':'Cruise';
      o.rings.push([p,y+z,cyan],[p,z,amber]);why='Desired '+round(rate)+' u/s · ';
    }
    if(id==='pursue'||id==='evade'){
      if(id==='pursue')acc=z;
      goal=bound(plus(p,mult(vel,y)));o.lines.push([p,goal,amber]);o.marks.push([goal,amber]);
      label='Intercept';why='Lead '+fmt(y)+' · ';
    }
    if(id==='flee'||id==='evade'){
      if(id==='flee')acc=z;
      const alarm=id==='evade'?z:y;
      const danger=dist(a.p,goal)<alarm;
      o.rings.push([goal,alarm,red]);
      label=danger?'Retreat':'Safe';
      v=go(goal,a.p,danger?x:0);
      why='Radius '+alarm+' u · ';
    }
    if(id==='wander'){
      if(t>=s.next-1e-6){s.turn=s.random()*2-1;s.next=t+z}
      s.wander+=dt*y*RAD*s.turn;
      const probe=plus(a.p,polar(s.wander,35));
      if(dt&&(!valid(probe,15)||dist(bound(probe,20),probe)>0)){
        s.wander=dir(a.p,V(384,240))+(s.random()-.5)*.8;
      }
      goal=plus(a.p,polar(s.wander,54));
      label='Wander';why='New turn in '+fmt(s.next-t)+' · ';
    }
    if(id==='orbit'){
      const n=unit(minus(p,a.p));
      const d=dist(p,a.p),f=clamp((d-y)/y*z,-1,1);
      const u=V(-n.y,n.x);
      v=mult(unit(plus(u,mult(n,f))),x);
      o.rings.push([p,y,cyan]);label='Orbit';
      why='Pull '+z+'× · ';
    }
    if(id==='avoid'){
      const probe=plus(a.p,go(a.p,p,min(y,dist(a.p,p))));
      const {wall,t:impact}=hit(a.p,probe,14);
      o.lines.push([a.p,probe,amber]);o.marks.push([probe,amber,7]);
      o.rings.push([a.p,z+14,amber]);
      if(wall){
        const [l,h,r,b]=wall,pad=17+z;
        const corners=[V(l-pad,h-pad),V(l-pad,b+pad),V(r+pad,h-pad),V(r+pad,b+pad)]
          .map(pt=>legal(pt)).filter(pt=>hit(a.p,pt,13).t===1);
        const price=pt=>dist(a.p,pt)+dist(p,pt)+1000*(hit(pt,p,13).t<1);
        corners.sort((a,b)=>price(a)-price(b));
        goal=corners[0]||a.p;
        o.marks.push([toward(a.p,probe,impact),red,7],[goal,amber]);
        rate=min(x,dist(a.p,goal)*4);
      }
      label=wall?'Detour':'Clear';why='Probe '+y+' u · ';
    }
    if(id==='patrol'){
      if(s.hold<=t&&dist(a.p,patrol[s.waypoint])<=y){
        s.hold=t+z;s.waypoint=(s.waypoint+1)%patrol.length;
      }
      goal=patrol[s.waypoint];rate=s.hold>t?0:min(x,dist(a.p,goal)*2.8);
      for(const [i,pt] of patrol.entries()){
        o.lines.push([pt,patrol[(i+1)%patrol.length],green]);
        o.rings.push([pt,y,cyan]);o.marks.push([pt,green,5]);
      }
      label=rate?'Patrol':'Waiting';why='Stop '+(s.waypoint+1)+' · dwell '+fmt(z)+' · ';
    }
    if(id==='offset-pass'){
      const predicted=plus(p,mult(vel,z)),axis=unit(minus(predicted,a.p));
      goal=legal(plus(predicted,V(-axis.y*y,axis.x*y)));
      o.marks.push([goal,amber]);o.lines.push([predicted,goal,amber],[p,predicted,cyan]);
      label='Pass beside';why='Offset '+y+' · lead '+fmt(z)+' · ';
    }
    if(id==='containment'||id==='corridor'){
      if(id==='corridor'&&!s.corridor){a.p=V(204,180);s.corridor=true}
      const next=plus(a.p,mult(a.vel,z));
      o.marks.push([next,amber,6]);
      if(id==='containment'){
        const outside=dist(base,next)>y;
        o.rings.push([base,y,cyan]);o.marks.push([base,cyan,5]);
        if(outside)goal=base;
        label=outside?'Turn inward':'Pursue';
      }else{
        const axis=unit(minus(p,base)),edge=V(axis.y*y,-axis.x*y);
        const delta=minus(next,base),along=clamp(delta.x*axis.x+delta.y*axis.y,0,dist(p,base));
        const projection=plus(base,mult(axis,along));
        o.lines.push([plus(base,edge),plus(p,edge),cyan],[minus(base,edge),minus(p,edge),cyan],[projection,next,amber]);
        if(dist(projection,next)>y)goal=plus(base,mult(axis,min(along+55,dist(p,base))));
        rate=min(x,dist(a.p,p)*2);
        label=goal===p?'Inside tube':'Rejoin path';
      }
      why='Limit '+y+' · lead '+fmt(z)+' · ';
    }
    if(!v)v=go(a.p,goal,rate);
    move(a,v,acc,dt);
    if(!['orbit','wander'].includes(id))o.lines.push([a.p,goal,green]);
    if(mag(v)>1)o.arrows.push([a.p,plus(a.p,mult(v,.52)),green]);
    status(o,label,why+round(mag(a.vel))+' / '+x+' u/s',mag(a.vel)/x);
  }

  function buildAgents(s,n,flow=false){
    while(s.agents.length<n){
      const i=s.agents.length;
      const p=flow?V(36+24*(i%4),204+24*floor(i/4)):legal(plus(base,polar(i*2.39,26*Math.sqrt(i))));
      const a=scout(p,i);
      a.angle=sin(i*4.29)*1.9;a.vel=polar(a.angle,60);
      s.agents.push(a);
    }
    s.agents.length=n;
    return s.agents;
  }
  function slot(i,n,kind,space){
    if(kind===1)return V(-(i+1)*space,0);
    if(kind===2)return V(-space,(i-(n-1)/2)*space);
    if(kind===3)return polar(TAU*i/n,max(1.2,n/TAU)*space);
    const row=floor(i/2)+1;
    return V(-row*space,space*row*(i%2?.63:-.63));
  }
  function flock(o){
    const {s,dt,id,k:[x,y,z],target:p,vel}=o;
    const formation=id==='formation',follow=id==='follow';
    const agents=buildAgents(s,id==='boids'?9:z);
    o.agents=agents;
    const fov=id==='neighborhood'?x*RAD:TAU;
    const radius=formation||follow||id==='boids'?124:y;
    const sep=id==='boids'||id==='separation'?x:follow?y:formation ? .2 : id==='cohesion' ? .4 : 1.55;
    const ali=id==='boids'?y:id==='alignment'?x:formation||follow?0:.45;
    const coh=id==='boids'?z:id==='cohesion'?x:formation||follow?0:.48;
    if(mag(vel)>1)s.facing=heading(vel);
    let links=0,avg=0;
    const f=polar(s.facing),side=V(-f.y,f.x);
    if(!follow&&!formation)o.fans.push([agents[0].p,radius,agents[0].angle,fov,false,cyan]);
    // Gather velocity changes first so later scouts see the same positions as earlier ones.
    const wants=agents.map((a,i)=>{
      let away=zero,sum=zero,center=zero,n=0;
      for(const b of agents){
        if(a===b)continue;
        const d=dist(a.p,b.p);
        if(d>radius||abs(diff(dir(a.p,b.p),a.angle))>fov/2)continue;
        n++;
        const separation=mult(unit(minus(a.p,b.p)),(1-d/radius)**2);
        away=plus(away,separation);sum=plus(sum,b.vel);center=plus(center,b.p);
        if(!i&&!formation&&!follow)o.lines.push([a.p,b.p,cyan]);
      }
      links+=n;
      avg+=mag(a.vel);
      const mean=n?mult(center,1/n):a.p;
      if(!i&&id==='cohesion'&&n){o.marks.push([mean,amber]);o.lines.push([a.p,mean,amber])}
      let goal=p;
      if(formation){
        const shift=slot(i,agents.length,x,y);
        goal=plus(p,plus(mult(f,shift.x),mult(side,shift.y)));
        o.lines.push([a.p,bound(goal),green]);o.marks.push([bound(goal),green,8]);
      }else if(follow){
        goal=minus(p,mult(f,x));
        if(!i){o.lines.push([p,goal,green]);o.marks.push([goal,green,13])}
      }
      const d=dist(a.p,goal);
      let v=go(a.p,goal,min(formation?147:96,d*(formation?2.45:.86)));
      if(n){
        v=plus(v,mult(away,sep*102));
        v=plus(v,mult(minus(mult(sum,1/n),a.vel),ali*.67));
        v=plus(v,mult(minus(mean,a.p),coh*1.65));
      }
      // A short whisker nudges the group away from the long planters.
      const probe=plus(a.p,mult(unit(v),43));
      const wall=hit(a.p,probe,13).wall;
      if(wall){
        const [l,h,r,b]=wall;
        const points=[V(l-25,h-25),V(l-25,b+25),V(r+25,h-25),V(r+25,b+25)]
          .filter(pt=>hit(a.p,pt,12).t===1);
        const value=pt=>dist(goal,pt)+dist(a.p,pt)*.85;
        points.sort((p,q)=>value(p)-value(q));
        if(points.length)v=go(a.p,points[0],95);
      }
      if(input.overlays)o.arrows.push([a.p,plus(a.p,mult(unit(v),31)),i?purple:green]);
      return mult(unit(v),min(mag(v),150));
    });
    agents.forEach((a,i)=>move(a,wants[i],238,dt));
    const note=formation?['Wedge','Column','Line','Ring'][x]+' · '+y+' u spacing':
      follow?'Offset '+x+' u · push '+y+'×':(links/agents.length).toFixed(1)+' neighbors on average';
    status(o,agents.length+' scouts',note+' · '+round(avg/agents.length)+' u/s',avg/(150*agents.length));
  }

  // Grid indices use tile centers. Reverse edges pay the cost of the cell
  // being left by the reverse search, the one entered by the actual traveler.
  const tile=24,nx=W/tile,ny=H/tile,N=nx*ny;
  const cells=Array.from({length:N},(_,i)=>V((i%nx+.5)*tile,(floor(i/nx)+.5)*tile));
  const index=p=>floor(p.y/tile)*nx+floor(p.x/tile);
  const gold=p=>p.x>288&&p.x<480&&p.y>192&&p.y<288;
  function route(id,k,goal){
    const bfs=id==='bfs',flow=id==='flow',greedy=id==='greedy';
    const factor=id==='weighted'?k[0]:bfs||flow||id==='dijkstra'?0:1;
    const diagonal=!bfs&&!flow&&k[2]===1;
    const r=id==='clearance'?k[0]:0;
    const open=cells.map(p=>valid(p,r)&&p.x>=r&&p.y>=r&&p.x<=W-r&&p.y<=H-r);
    const cost=cells.map(p=>gold(p)&&!bfs?k[1]:1);
    const closest=pt=>cells.reduce((best,p,i)=>open[i]&&(best===-1||dist(p,pt)<dist(cells[best],pt))?i:best,-1);
    const start=closest(V(bfs?k[1]:156,252)),end=closest(goal);
    const estimate=i=>{
      const dx=abs(i%nx-end%nx),dy=abs(floor(i/nx)-floor(end/nx));
      return dx+dy-(diagonal?(2-Math.SQRT2)*min(dx,dy):0);
    };
    const source=flow?end:start;
    const distances=Array(N).fill(Infinity),prev=Array(N).fill(-1),order=[];
    const queue=[{i:source,f:0}],closed=new Set();
    distances[source]=0;
    const dirs=[[1,0],[0,-1],[0,1],[-1,0]];
    if(diagonal)dirs.push([1,1],[1,-1],[-1,1],[-1,-1]);
    while(queue.length){
      let slot=0;
      for(let j=1;j<queue.length;j++)if(queue[j].f<queue[slot].f)slot=j;
      const {i}=queue.splice(slot,1)[0];
      if(closed.has(i))continue;
      closed.add(i);order.push(i);
      if(!flow&&i===end)break;
      for(const [x,y] of dirs){
        const a=i%nx+x,b=floor(i/nx)+y,n=b*nx+a;
        if(a<0||b<0||a>=nx||b>=ny||!open[n]||closed.has(n))continue;
        if(x&&y&&(!open[i+x]||!open[i+y*nx]))continue;
        const g=distances[i]+(x&&y?Math.SQRT2:1)*cost[flow?i:n];
        if(g>=distances[n])continue;
        prev[n]=i;distances[n]=g;
        queue.push({i:n,f:(greedy?0:g)+factor*estimate(n)});
      }
    }
    const points=[];
    if(!flow&&distances[end]<Infinity){
      let i=end;
      while(i!==-1){points.push(cells[i]);i=prev[i]}
      points.reverse();
    }
    const distancesAlong=[0];
    for(let i=1;i<points.length;i++)distancesAlong.push(distancesAlong.at(-1)+dist(points[i-1],points[i]));
    return {start,end,open,order,cost:distances[end],prev,distances,points,distancesAlong};
  }
  function path(o){
    const {s,id,t,dt,k:[x,y,z],target:p}=o;
    const key=[id,...o.k,p.x,p.y].join('/');
    if(key!==s.routeKey){
      s.routeKey=key;s.route=route(id,o.k,p);s.began=t;
      if(id==='flow'&&s.agents.length)s.agents.forEach(a=>a.cell=index(a.p));
    }
    const g=o.grid=s.route;
    o.target=cells[g.end];
    if(id==='flow'){
      const agents=buildAgents(s,x,true);
      o.agents=agents;
      let arrived=0;
      for(const a of agents){
        a.cell??=index(a.p);
        const dest=cells[a.cell],d=dist(a.p,dest);
        a.angle=d?dir(a.p,dest):a.angle;
        if(d<.1&&g.prev[a.cell]>=0)a.cell=g.prev[a.cell];
        if(a.cell===g.end&&d<.1)arrived++;
        if(dt&&d>.01){
          a.p=toward(a.p,dest,min(1,z*dt/d));
          if(!(s.step%6)){a.trail.push(a.p);if(a.trail.length>30)a.trail.shift()}
        }
      }
      status(o,'One field',arrived+' / '+x+' arrived · sand ×'+y+' · '+z+' u/s',arrived/x);
      return;
    }
    const rate=id==='clearance'||id==='weighted'?310:x;
    const speed=id==='bfs'?z:118;
    const duration=g.order.length/rate,total=g.distancesAlong.at(-1);
    const clock=(t-s.began)%(duration+total/speed+2.6);
    o.shown=min(g.order.length,floor(clock*rate)+1);
    const distNow=clamp((clock-duration)*speed,0,total);
    let a=s.a;
    a.p=cells[g.start];
    for(let j=1;j<g.points.length;j++){
      const before=g.distancesAlong[j-1],after=g.distancesAlong[j];
      if(distNow<before)break;
      a.p=toward(g.points[j-1],g.points[j],clamp((distNow-before)/(after-before)));
      a.angle=dir(g.points[j-1],g.points[j]);
    }
    if(id==='clearance')o.rings.push([a.p,x,red]);
    const note=id==='bfs'?speed+' u/s':id==='weighted'?'weight '+x:'sand ×'+y;
    status(o,!g.points.length?'No route':clock<duration?'Searching':distNow<total?'Following':'Arrived',
      o.shown+' cells · '+(isFinite(g.cost)?'cost '+(+g.cost.toFixed(1)):'blocked')+' · '+note,o.shown/g.order.length);
  }

  function query(o){
    const {s,id,k:[x,y,z],target:p,vel}=o;
    if(mag(vel)>1)s.facing=heading(vel);
    const spacing=id==='filters'?48:z,points=[];
    let best=null,passed=0;
    for(let u=36;u<=W-28;u+=spacing)for(let v=36;v<=H-28;v+=spacing){
      const q=V(u,v);
      if(!valid(q,14)||dist(p,q)<30)continue;
      const d=dist(q,p),wall=hit(p,q).t<1,walk=dist(base,q)/768;
      const ideal=id==='flank'?y:id==='filters'?z:x;
      const proximity=1-abs(d-ideal)/480;
      let score=0,ok=true;
      if(id==='cover')score=.4+(wall?x:0)-y*walk;
      if(id==='vantage'){ok=!wall;score=proximity-y*walk}
      if(id==='flank'){
        ok=!wall;
        const mismatch=abs(abs(diff(dir(p,q),s.facing))-x*RAD);
        score=proximity-mismatch/PI;
      }
      if(id==='influence')score=1-dist(q,pad)/640-y*max(0,1-d/x);
      if(id==='filters'){ok=x===1||!wall;score=proximity-walk*.35-(wall?y:0)}
      const candidate={q,score,ok,wall};
      points.push(candidate);
      if(ok){passed++;if(!best||score>best.score)best=candidate}
    }
    o.samples=points;o.best=best;
    if(id==='influence'){o.rings.push([p,x,red]);o.tags.push([pad,'Attractor',green])}
    if(id==='flank')o.arrows.push([p,plus(p,polar(s.facing,75)),red]);
    if(id!=='cover'&&id!=='influence')o.rings.push([p,id==='flank'?y:id==='filters'?z:x,amber]);
    if(best){
      o.marks.push([best.q,green,18]);
      o.lines.push([base,best.q,green]);
      if(id!=='influence')o.lines.push([p,best.q,best.wall?red:cyan]);
      o.a.angle=dir(base,best.q);
    }
    const extra=id==='filters'?x?'penalty '+y:'hard filter':id==='flank'?x+'°':id==='influence'?y+'× pressure':'travel ×'+y;
    status(o,!best?'No point':id==='influence'?'Best point':best.wall?'Blocked ray':'Clear ray',
      passed+'/'+points.length+' valid · '+extra+(best?' · '+best.score.toFixed(2)+' pts':''),passed/(points.length||1));
  }
  // One bounded Dijkstra search per source. Reuse it until the target changes tile.
  function flood(source,budget,sand,diagonal){
    const costs=Array(N).fill(Infinity),queue=[source];
    costs[source]=0;
    while(queue.length){
      let j=0;
      for(let i=1;i<queue.length;i++)if(costs[queue[i]]<costs[queue[j]])j=i;
      const i=queue.splice(j,1)[0],x=i%nx,y=floor(i/nx);
      for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
        if(!(a||b)||x+a<0||x+a>=nx||y+b<0||y+b>=ny)continue;
        if(a&&b&&(!diagonal||!valid(cells[i+a])||!valid(cells[i+b*nx])))continue;
        const n=i+a+b*nx;
        if(!valid(cells[n]))continue;
        const cost=costs[i]+(a&&b?Math.SQRT2:1)*(gold(cells[n])?sand:1);
        if(cost<=budget+1e-8&&cost<costs[n]-1e-8){
          costs[n]=cost;
          if(!queue.includes(n))queue.push(n);
        }
      }
    }
    return costs;
  }
  function fields(o){
    const {id,k,s,target}=o,end=index(target),key=[...k,end].join('/');
    const home=index(base);
    if(s.fieldKey!==key){
      s.fieldKey=key;s.home=flood(home,...k);s.other=flood(end,...k);
    }
    if(o.dt)return;
    const solo=id==='movement-budget',wave=min(k[0],(o.t*15)%(k[0]+22));
    o.a.p=cells[home];o.target=cells[end];o.areas=[];
    let close=0;
    for(let i=0;i<N;i++){
      const a=s.home[i],b=solo?Infinity:s.other[i];
      if(min(a,b)>k[0])continue;
      const contested=id==='race-margin'&&abs(a-b)<=2;
      if(contested)close++;
      o.areas.push([i,contested?amber:a<=b?green:purple,min(a,b)<=wave]);
    }
    const label=solo?(s.home[end]<Infinity?'Reachable':'Beyond range'):id==='race-margin'?close+' close':'Two bases';
    status(o,label,o.areas.length+' cells · budget '+k[0]+' · sand ×'+k[1]+' · '+(k[2]?8:4)+' ways'+
      (solo&&isFinite(s.home[end])?' · cost '+s.home[end].toFixed(1):''),wave/k[0]);
  }
  function decorators(o){
    const {id,t,k:[duration,policy,range],a,target}=o;
    const loops=id==='repeat-task'?policy:1;
    const timeout=id==='time-limit'&&duration>policy;
    const end=timeout?policy:duration*loops,elapsed=t%(end+1.25);
    const age=min(elapsed,end),pass=min(loops-1,floor(age/duration));
    const progress=clamp((age-pass*duration)/duration);
    a.angle=(progress-.5)*PI;
    const inside=dist(a.p,target)<=range;
    if(elapsed<end)o.s.detected=null;
    else if(o.s.detected==null)o.s.detected=inside;
    const ok=o.s.detected&&!timeout;
    const parent=ok||id==='repeat-task'||(id==='force-success'&&policy);
    o.rings.push([a.p,range,cyan]);o.arrows.push([a.p,plus(a.p,polar(a.angle,range)),green]);
    o.lines.push([a.p,target,inside?green:red]);
    o.tags.push([plus(a.p,V(0,49)),'Pass '+(pass+1)+' of '+loops,ink]);
    const phase=elapsed<end?'Scanning':timeout?'Timed out':ok?'Detected':'No target';
    const result=elapsed<end?'Running':parent?'Success':'Failure';
    status(o,result,phase+' · '+fmt(age)+' / '+fmt(end)+' · radius '+range+' · '+(id==='force-success'?(policy?'force':'propagate'):id==='time-limit'?'limit '+fmt(policy):loops+' passes'),progress);
  }
  const engines={senses,decide,utility,steer,flock,path,query,fields,decorators};

  // The garden is painted once at 1.5×. Physics and visibility share the
  // same four planter footprints drawn below.
  const scale=1.5;
  function paint(c){
    function stroke(color,w=1,dash=[]){
      c.strokeStyle=color;c.lineWidth=w;c.setLineDash(dash);c.stroke();c.setLineDash([]);
    }
    function box(x,y,w,h,r,fill,border,lineWidth=1){
      c.beginPath();c.roundRect(x,y,w,h,r);
      if(fill){c.fillStyle=fill;c.fill()}
      if(border)stroke(border,lineWidth);
    }
    function dot(p,r,fill,border,width=1,dash=[]){
      c.beginPath();c.arc(p.x,p.y,r,0,TAU);
      if(fill){c.fillStyle=fill;c.fill()}
      if(border)stroke(border,width,dash);
    }
    function line(a,b,color,w=1,dash=[]){
      c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);stroke(color,w,dash);
    }
    function polygon(points,color,border,width=1){
      c.beginPath();
      for(const p of points)c.lineTo(p.x,p.y);
      c.closePath();
      if(color){c.fillStyle=color;c.fill()}
      if(border)stroke(border,width);
    }
    function arrow(a,b,color,width=2,size=6){
      const theta=dir(a,b);
      line(a,b,color,width);
      line(b,plus(b,polar(theta-2.55,size)),color,width);
      line(b,plus(b,polar(theta+2.55,size)),color,width);
    }
    function pill(p,text,color){
      c.font='bold 17px system-ui, sans-serif';
      const w=c.measureText(text).width+20;
      const x=clamp(p.x,w/2+12,W-w/2-12),y=p.y<54?p.y+35:p.y-34;
      box(x-w/2,y-14,w,28,8,color,'#fffbee',1.7);
      c.textBaseline='middle';c.textAlign='center';c.fillStyle='#fffcf2';
      c.fillText(text,x,y);
    }
    return {box,dot,line,polygon,arrow,pill,stroke};
  }
  let garden;
  function background(){
    if(garden)return garden;
    garden=document.createElement('canvas');garden.width=W*scale;garden.height=H*scale;
    const c=garden.getContext('2d');
    c.scale(scale,scale);
    const {box,dot,line,polygon}=paint(c);
    const rng=seeded(457);
    c.lineJoin=c.lineCap='round';
    const bg=c.createLinearGradient(0,0,W,H);
    bg.addColorStop(0,'#e5e2c6');bg.addColorStop(.52,'#f1e7c9');bg.addColorStop(1,'#cbdcbd');
    box(0,0,W,H,0,bg);
    for(let i=0;i<32;i++)for(let j=0;j<20;j++){
      box(i*24+.6,j*24+.6,22.8,22.8,2,rng()<.5?'#4b705909':'#fffcee2e');
    }
    // Sunken gold gravel through the middle lane.
    box(288,192,192,96,0,'#eac491');
    for(let i=0;i<550;i++){
      const p=V(290+rng()*188,194+rng()*92);
      line(p,plus(p,V(2*rng(),1)),rng()<.5?'#ffe5ab':'#c1945c80',1.25);
    }
    for(const x of [289,477])for(let i=0;i<6;i++)line(V(x,196+15*i),V(x,203+15*i),'#b66f30',3);
    for(let i=0;i<1400;i++){
      const p=V(rng()*W,rng()*H);
      dot(p,.3+rng()*.82,rng()>.3?'#3a49391c':'#fff9e2b0');
    }
    // Painted lane markers and perimeter curb.
    for(const y of [204,276]){
      line(V(42,y),V(280,y),'#fffce9b3',3,[14,13]);
      line(V(486,y),V(726,y),'#fffce9b3',3,[14,13]);
    }
    for(const x of [18,W-18]){
      line(V(x,20),V(x,H-20),'#79918b',2,[1,11]);
      line(V(x,20),V(x,H-20),'#738b8080',1);
    }
    for(const y of [18,H-18])line(V(20,y),V(W-20,y),'#758b7887',1.7,[5,6]);
    for(const x of [24,744])for(const y of [24,456]){
      const dx=x<100?1:-1,dy=y<100?1:-1;
      line(V(x,y),V(x+22*dx,y),ink,3);line(V(x,y),V(x,y+22*dy),ink,3);
      dot(V(x+7*dx,y+7*dy),2,ink);
    }
    // A compact charging platform.
    dot(plus(pad,V(0,4)),32,'#59756d50');dot(pad,31,'#eef5dd','#819789',2);
    dot(pad,25,'#4c807c','#164e51',2);
    dot(pad,21,'#355d63','#7ae7ce',2);
    polygon([[-3,-14],[-10,1],[-1,1],[-4,14],[10,-3],[2,-3],[6,-14]].map(([x,y])=>plus(pad,V(x,y))),'#91fbcc');

    function plant(p,r){
      const palette=[['#2b615a','#438066','#82ad66','#b4cb79'],['#1b635d','#288570','#54a483','#8dcc83'],['#557439','#719747','#9cba55','#c7d766']][floor(rng()*3)];
      dot(plus(p,V(3,5)),r*.92,'#102e3066');
      const tilt=rng()*TAU;
      for(let j=0;j<11;j++){
        const a=tilt+j*2.39,b=r*(1-j*.049);
        const point=plus(p,polar(a,b*.47));
        c.beginPath();c.ellipse(point.x,point.y,b*.56,b*.305,a,0,TAU);
        c.fillStyle=palette[(j>6?1:0)+(sin(a)<0?1:0)+(rng()>.8?1:0)];c.fill();
        line(p,plus(p,polar(a,b*.8)),'#d7e99055',.97);
      }
      if(rng()<.48){
        for(let i=0;i<5;i++)dot(plus(p,polar(i*TAU/5,3)),2.55,'#fff4bf');
        dot(p,2.4,'#ff9348');
      }
    }
    for(const [x,y,u,v] of walls){
      const w=u-x,h=v-y;
      polygon([V(x,y),V(u,y),V(u+13,y+15),V(u+13,v+15),V(x+13,v+15),V(x,v)],'#33493845');
      if(h>=96){
        box(x,y+3,w,h,7,'#465f56','#445c4f',2);
        box(x,y-2,w,h,7,'#fff4d8','#9b947d',2);
        box(x+7,y+5,w-14,h-14,4,'#3f5041','#c7bb9c',3);
        for(let i=0;i<22;i++)plant(V(x+18+rng()*(w-36),y+18+rng()*(h-36)),12+rng()*12);
        for(let i=0;i<5;i++){
          const px=x+12+(w-24)/4*i;
          line(V(px,y-1),V(px,y+4),'#aa9f824d',1.8);
        }
        for(let i=0;i<3;i++)box(x+w*.5-15+i*11,v-5,8,4,1,'#425449');
      }else{
        const n=w>80?2:1;
        for(let i=0;i<n;i++){
          const a=x+i*w/n,b=w/n-2;
          box(a,y+4,b,h,6,'#465e56');
          box(a,y,b,h,5,'#c17744','#835131',2);
          box(a+5,y+5,b-10,h-10,2,'#de9d58','#f4be70',2);
          line(V(a+8,y+7),V(a+b-8,v-7),'#ab6934',5);
          line(V(a+8,v-7),V(a+b-8,y+7),'#ab6934',5);
          line(V(a+8,y+6),V(a+b-8,v-8),'#ffd78b',2);
          for(const px of [a+4,a+b-4])box(px-2,y,4,h,1,'#6f6556');
          box(a+b*.5-7,y+18,14,9,1,'#fff6da');
        }
      }
    }
    return garden;
  }

  function render(c,o){
    const {box,dot,line,polygon,arrow,pill,stroke}=paint(c);
    const {t,s,id,k,target:p}=o;
    const debug=input.overlays;
    if(o.board){
      c.save();o.board(c,debug);c.restore();
      return;
    }
    c.drawImage(background(),0,0,W,H);
    if(o.underlay){
      c.save();o.underlay(c,debug);c.restore();
    }
    if(o.areas&&debug)for(const [i,tone,lit] of o.areas){
      const q=cells[i];
      box(q.x-11,q.y-11,22,22,3,tone+(lit?'ac':'53'));
    }
    if(o.grid){
      const g=o.grid;
      for(let i=0;i<N;i++){
        const q=cells[i];
        if(!g.open[i]&&valid(q)){
          box(q.x-11,q.y-11,22,22,2,'#9666384a');
          line(plus(q,V(-9,8)),plus(q,V(8,-9)),'#974d39ad',2);
        }
        if(g.open[i]&&debug)box(q.x-11.5,q.y-11.5,23,23,1,null,'#8e745826');
        if(id==='flow'&&g.prev[i]>=0&&debug){
          const n=unit(minus(cells[g.prev[i]],q));
          arrow(minus(q,mult(n,6)),plus(q,mult(n,6)),'#1c5f6c91',1.7,4.2);
        }
      }
      if(id!=='flow'){
        if(debug)for(let i=0;i<o.shown;i++){
          const q=cells[g.order[i]];
          box(q.x-10.5,q.y-10.5,21,21,3,i<o.shown-10?'#23ab9c50':'#078977b5');
        }
        if(o.shown===g.order.length){
          for(let n=1;n<g.points.length;n++)line(g.points[n-1],g.points[n],ink,5);
          for(let n=1;n<g.points.length;n++)line(g.points[n-1],g.points[n],'#bffde1',2);
        }
        dot(cells[g.start],7,ink);
      }
    }
    if(o.samples&&debug){
      const {best,samples}=o;
      const scale=max(.01,(best?.score||0)-min(...samples.map(v=>v.score)));
      for(const {q,score,ok} of samples){
        if(!ok){
          line(plus(q,V(-3,-3)),plus(q,V(3,3)),'#6b574aa8',1.7);
          line(plus(q,V(-3,3)),plus(q,V(3,-3)),'#6b574aa8',1.7);
          continue;
        }
        const u=clamp(1-((best?.score||0)-score)/scale);
        dot(q,2+u*6,u>.68?'#007d72aa':u>.32?'#647c70aa':'#b9514280','#fffde4af',1);
      }
    }
    if(debug){
      for(const [origin,r,a,fov,solid,color] of o.fans){
        const points=[origin];
        const steps=max(48,round(fov*45));
        for(let i=0;i<=steps;i++){
          const q=plus(origin,polar(a+fov*(i/steps-.5),r));
          points.push(solid?clip(origin,q):q);
        }
        const tint=c.createRadialGradient(origin.x,origin.y,0,origin.x,origin.y,r);
        tint.addColorStop(0,color+'9a');tint.addColorStop(1,color+'24');
        polygon(points,tint,color,2);
      }
      for(const [q,r,hue,alpha=1] of o.rings){
        c.globalAlpha=alpha;
        if(r>0)dot(q,r,hue+'0e',hue,2,[8,5]);
        c.globalAlpha=1;
      }
      for(const [a,b,color] of o.lines)line(a,b,color,2.3,[6,6]);
      for(const [a,b,color] of o.arrows)arrow(a,b,color,2.8,7);
      for(const [p,color,size=13] of o.marks){
        dot(p,size,null,'#fffceb',5);dot(p,size,null,color,2.9);
        if(size<20)dot(p,2.5,color);
      }
    }
    function robot(p,angle,color,size,index){
      const isRover=index===-1;
      const dark=isRover?'#853029':index?'#3e2e68':'#10464a';
      c.save();c.translate(p.x,p.y);c.scale(size,size);
      dot(V(3,5),18,'#273b3a38');
      dot(V(2,3),16,'#273b3a48');
      if(isRover){
        const wave=.5+.5*sin(t*4);
        dot(zero,25+wave*3,null,'#fbfff0e3',4);
        dot(zero,25+wave*3,null,red,2.5,[8,6]);
      }
      c.rotate(angle);
      for(const j of [-1,1]){
        box(-12,j*14-4,24,8,3,ink,'#f7f5de',1.7);
        for(let i=-1;i<=1;i++)box(i*6-1.6,j*14-2,3.2,4,1,'#6c8382');
      }
      box(-16,-13,32,26,10,color,dark,2);
      box(-12,-10,20,20,8,'#ffffe9',dark,1.3);
      box(-4,-9,12,18,5,ink);
      for(const j of [-1,1])dot(V(2,j*4),2.1,isRover?'#ffbf6a':'#82f8ea');
      box(-10,-5,3.7,10,1.5,color);
      polygon([V(12,-5),V(20,0),V(12,5)],'#fffcec',dark,1);
      c.restore();
    }
    if(input.tracks)for(const a of o.agents){
      const hue=a.i?purple:green;
      for(let i=1;i<a.trail.length;i++){
        c.globalAlpha=.12+.62*i/a.trail.length;
        line(a.trail[i-1],a.trail[i],hue,a.i?2.3:4);
      }
      c.globalAlpha=1;
    }
    const showRover=o.showRover??!['planning','patrol','wander'].includes(id);
    if(showRover)robot(p,mag(o.vel)>.1?heading(o.vel):s.facing,red,1.08,-1);
    for(const a of o.agents.slice().reverse())robot(a.p,a.angle,a.i?purple:green,o.agentScale??(o.agents.length>2 ? .77 : 1.13),a.i);
    if(debug)for(const [q,name,color] of o.tags)pill(q,name,color);
    if(o.bars.length){
      const x=22,y=29;
      box(x,y,272,99,10,'#113a42ed');
      for(const [i,[name,v,selected,percent]] of o.bars.entries()){
        const a=y+21+i*28;
        c.fillStyle=selected?'#99ffda':'#f3f5e3';
        c.font=(selected?'bold ':'')+'17px system-ui,sans-serif';
        c.textBaseline='middle';c.textAlign='left';c.fillText(name,x+12,a);
        box(x+88,a-5,107,10,5,'#ffffff28');
        box(x+88,a-5,107*v/(percent?1:max(1,...o.bars.map(b=>b[1]))),10,5,selected?'#86f9ce':'#afbbb3');
        c.textAlign='right';c.fillText(percent?round(v*100)+'%':v.toFixed(2),x+257,a);
      }
    }
  }

  function mount(root,tools,initialItem,values,redraw){
    let item=initialItem,k=values,s=reset(),shown;
    const element=(parent,tag,name,text='')=>{
      const n=document.createElement(tag);
      n.className=name;n.textContent=text;parent.append(n);return n;
    };
    const panel=element(root,'div','ai-study');
    const hud=element(panel,'div','ai-readout');
    const state=element(hud,'strong','ai-state');
    const reason=element(hud,'span','ai-reason');
    const bar=element(hud,'div','ai-progress');
    const canvas=element(panel,'canvas','ai-yard');
    canvas.width=W*scale;canvas.height=H*scale;
    canvas.setAttribute('aria-label','Overhead garden. Click, drag or press arrow keys to park the coral rover. Press A to resume its route.');
    const c=canvas.getContext('2d',{alpha:false});
    c.scale(scale,scale);c.lineJoin=c.lineCap='round';
    const button=(text,handler)=>{
      const b=element(tools,'button','ai-button',text);
      b.type='button';b.onclick=()=>{handler();redraw()};return b;
    };
    const auto=button('Auto rover',()=>{input.park=null});
    const ping=button('Send ping',()=>input.ping++);
    const trails=button('Trails',()=>input.tracks=!input.tracks);
    const overlay=button('Overlays',()=>input.overlays=!input.overlays);
    const hint=element(tools,'span','ai-hint');
    const wantsRover=()=>item.mode!=='board-lab'&&!['planning','patrol','wander'].includes(item.id);
    const isGoal=()=>['path','fields','yard-lab'].includes(item.mode);
    function control(e){
      if(!wantsRover())return;
      const r=canvas.getBoundingClientRect();
      input.park=legal(V((e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height));
      redraw();
    }
    canvas.onpointerdown=e=>{
      if(!wantsRover())return;
      canvas.setPointerCapture(e.pointerId);control(e);
    };
    canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))control(e)};
    canvas.onkeydown=e=>{
      if(!wantsRover())return;
      const dir={ArrowRight:east,ArrowLeft:west,ArrowUp:V(0,-1),ArrowDown:V(0,1)}[e.key];
      if(dir)input.park=legal(plus(input.park||shown?.target||roverAt(0),mult(dir,e.shiftKey?48:24)));
      else if(e.key.toLowerCase()==='a')input.park=null;
      else if(e.key.toLowerCase()==='p'&&item.id==='hearing')input.ping++;
      else return;
      e.preventDefault();redraw();
    };
    function configure(){
      ping.hidden=item.id!=='hearing';
      trails.hidden=!['steer','flock'].includes(item.mode)&&item.id!=='flow';
      auto.hidden=!wantsRover();
      canvas.tabIndex=wantsRover()?0:-1;
      canvas.classList.toggle('ai-passive',!wantsRover());
      hint.textContent=item.hint||(wantsRover()?isGoal()?'Click or use arrows to move goal':'Drag or use arrows to park rover':'Teal scout · fixed exercise');
      if(!wantsRover())canvas.setAttribute('aria-label',item.lab?item.title+'. '+item.watch:'Fixed overhead simulation of '+item.title);
      else canvas.setAttribute('aria-label','Overhead garden. Click, drag or press arrow keys to move the coral rover. Press A to restore its default route.');
    }
    function draw(seconds){
      if(seconds<s.t-STEP)s=reset();
      const lastStep=floor(seconds*60+1e-6);
      if(item.lab){
        s.step=lastStep;s.t=seconds;
      }else while(s.step<lastStep){
        s.step++;s.t=s.step*STEP;
        frame(s,item,k,STEP);
      }
      shown=frame(s,item,k,0);
      render(c,shown);
      if(state.textContent!==shown.action)state.textContent=shown.action;
      if(reason.textContent!==shown.reason)reason.textContent=shown.reason;
      hud.style.setProperty('--reading',shown.color);
      bar.style.transform='scaleX('+shown.meter+')';
      const autoLabel=isGoal()?'Default goal':'Auto rover';
      if(auto.textContent!==autoLabel)auto.textContent=autoLabel;
      for(const [b,on] of [[auto,!input.park],[trails,input.tracks],[overlay,input.overlays]]){
        if(b.getAttribute('aria-pressed')!==String(on))b.setAttribute('aria-pressed',String(on));
      }
    }
    configure();
    return {
      set(next,v){
        const changed=item!==next;
        item=next;k=v;if(next.mode==='decorators')s.detected=null;
        if(changed){s=reset();configure()}
        // An edited interval applies from the next update.
        if(['sampling','blackboard','weighted-choice','decision-rate','wander'].includes(next.id))s.next=s.t;
      },
      reset(){
        s=reset();
        if(root.id!=='before')input.park=null;
      },
      draw,
      saveView:()=>({park:input.park,tracks:input.tracks,overlays:input.overlays}),
      restoreView(data,here){
        if(!data)return;
        input.tracks=data.tracks!==false;input.overlays=data.overlays!==false;
        const p=data.park;
        if(here&&Number.isFinite(p?.x)&&Number.isFinite(p?.y))input.park=legal(V(p.x,p.y));
      },
      dispose(){panel.remove();for(const n of [auto,ping,trails,overlay,hint])n.remove()}
    };
  }
  window.guide={
    title:'Game AI & NPC behavior',noun:'behaviors',animated:true,sources,items,pairs,mount,
    yard:{V,W,H,clamp,toward,dir,dist,polar,plus,minus,mult,unit,mag,seeded,paint,scout,status,hit,valid,
      green,cyan,lemon,red,ink,purple,amber,walls,base,pad,shop,parts,bench,tile,nx,ny,N,index,cells,gold},
    intro:'Original simulations. In the garden, drag the coral rover or use the arrow keys to move it. A restores its route or goal. Units (u) measure distance in this yard. In the decision diagrams, scrub to inspect a step. Overlays reveal calculations the scouts use. The top strip reports the current result.',
    description:'Scouts in an overhead garden and diagrams of the decisions behind their actions. The top strip explains the current choice.'
  };
})();
