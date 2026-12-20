(() => {
  'use strict';
  const C=window.guide.camera,{arm,half,sources:src,cinemachine:cm,rigLesson:add}=C;
  const avoid=cm('Deoccluder','Deoccluder'),push=cm('Decollider','Decollider');
  const spring=['Godot · Camera spring arm and probe shape',src.godot+'tutorials/3d/spring_arm.html'];
  const paper=src.visibility=['Burelli & Yannakakis · Searching for visibility (PDF)','https://researcher.itu.dk/ws/files/32341278/Burelli_Yannakakis_2010_Global_Search_for_Occlusion_Minimisation_in_Virtual_Camera_Control.pdf'];
  const soft=src.soft=['Janzen, Horsch & Neufeld · Selecting cameras using soft constraints (PDF)','https://cdn.aaai.org/ocs/2554/2554-11095-1-PB.pdf'];
  const width='Screen width/8 42 1/ tenths of a unit/Width of the rust-colored wall across the route.';
  const boom='Arm length/40 80 5/ tenths of a unit/Distance planned before the wall test.';
  const activeIf=(i,value,message)=>v=>v[0]===value?{}:{[i]:message};
  add({
    id:'probe',group:'Boom collision',question:'Why does the camera clip a wall even when its center ray is clear?',
    selector:'Probe',controls:[width,boom,'Probe radius/10 95 5/ hundredths of a unit/Keep this much space around the moving camera center.'],
    defaults:[25,60,55],inactive:activeIf(3,2,'Only the spherical probe has a radius.'),
    links:[spring,avoid,push],
    heading:'A sightline is thinner than a camera',
    evidence:'A ray checks one line. The sphere test solves the first contact of a swept ball with an axis-aligned box and leaves another 0.04 units along the arm. Godot can use the actual near-plane pyramid for its spring arm. A sphere here is a clearance proxy. Neither test represents every route between two successive camera poses.',
    experiment:'At Blocked, compare full arm and shortened arm. Then scrub back to 2.1 s. The center line can pass beside the wall while the wider sphere already touches it.',
    check:'Replay a flat wall, a corner grazing just outside the center ray and an open path. Check clearance for the actual near plane at both the widest and narrowest field angles.',
    rows:[
      ['rigid-boom','Unconstrained boom','Keeping the requested arm length preserves the intended scale and exposes exactly where the environment interrupts it.',
        'The camera can pass into geometry or lose the actor behind scenery.',
        'At Blocked, the ring marks where the courier should be behind the rust screen.',
        'Record the ideal camera pose and target sightline without collision correction. Preserve the route. Mark the first frame where the wall interrupts the view.'],
      ['ray-probe','Ray-tested boom','A segment from the pivot to the requested eye finds a blocking wall. Pulling inward to the first hit restores the center sightline.',
        'A thin center ray misses obstacles beside it that can still intersect the visible near plane.',
        'At Blocked follow the dotted arm from the requested white point to the nearer green camera.',
        'Ray-test the intended follow segment and stop before its nearest hit. Keep the desired arm length for later recovery. Test a flat wall and a grazing corner.'],
      ['sphere-probe','Swept sphere probe','A probe with width contacts corners earlier than a single ray. That extra clearance can protect the sides of the image.',
        'A large sphere can shorten the boom in usable spaces. A small one may still miss the corners of a wide near plane.',
        'At 2.1 s increase Probe radius and compare the camera point with the end of the dashed arm.',
        'Sweep a sphere along the intended camera arm, with a small setback from the first hit. Preserve the original aim. Verify corners, close walls and open-space recovery.']
    ]
  });
  add({
    id:'detour',group:'Avoiding occluders',question:'Can the camera see around a post without zooming right into my back?',
    controls:[width,boom,'Avoidance angle/18 60 3/°/Alternative sideways angle or added elevation.'],
    defaults:[25,60,45],inactive:v=>v[0]?{}:{3:'A straight retraction stays on the original line.'},
    links:[avoid,paper],
    heading:'A shorter arm is one of several possible solutions',
    evidence:'Cinemachine offers multiple strategies for obstruction. Here the controller tests one alternate position on the original sphere. It pivots sideways toward the nearer clear side or raises elevation, then rechecks a 0.18-unit sphere. An obstructed alternative falls back to retraction. This is a per-frame choice with no travel-path solver.',
    experiment:'At Blocked compare the arm length across all three rules. Reduce the angle and widen the wall. Look for Fallback pull when a proposed detour also collides.',
    check:'Test side and overhead candidates against actual scene geometry and desired subject scale. Validate the path into a chosen pose, then force both alternatives to fail.',
    rows:[
      ['obstacle-pull','Pull in to restore sight','A nearer camera can stand between the actor and the blocker while keeping the original viewing direction.',
        'The character grows rapidly when there is little room behind them.',
        'Compare the courier’s height before the obstacle and at Blocked.',
        'Resolve a blocked shot by retracting along the original arm. Keep aim fixed. Confirm the near pose still frames enough of the actor.'],
      ['side-detour','Sideways detour','Orbiting around a blocker can preserve distance to the player. The view looks from a different side of the route.',
        'The chosen side can flip at the middle of the wall. A production controller needs side memory and a safe transition.',
        'Step through Blocked and inspect the change of side on the yard map.',
        'Search a lateral arm angle before shortening the shot. Preserve arm length when clear. Verify the alternate sightline, transition path and fallback.'],
      ['rise-detour','Higher detour','Raising elevation can reveal the target above an obstruction while keeping the same boom length.',
        'A ceiling or taller wall can block the high shot. The steep view changes the apparent direction of movement.',
        'At Blocked inspect the top surfaces and compare the readout for arm length with the outward footprint.',
        'Test a higher camera angle around the same pivot. Preserve distance if clear. Verify ceiling clearance, target visibility and fallback to retraction.']
    ]
  });
  add({
    id:'obstacle',group:'Seeing through scenery',question:'When should a foreground object fade instead of moving the camera?',
    controls:[width,boom,'Obstacle opacity/10 85 5/%/Opacity only while the direct line to the player is blocked.'],
    defaults:[32,60,25],inactive:activeIf(3,1,'This mode keeps the screen opaque.'),
    links:[['Opsive · Object Fader','https://opsive.com/support/documentation/ultimate-character-controller/camera/object-fader/'],avoid],
    heading:'Change the obstacle or change the shot',
    evidence:'Fading a foreground surface is a presentation decision. It does not remove its collision. The demonstration fades the entire wall immediately when a center ray hits it. A moving-camera alternative instead tests a sphere and retracts. The circle shows the hidden pivot in the diagnostic view.',
    experiment:'At Blocked, choose Scene only to hide markers. Compare the opaque and faded versions before selecting the moving camera. Verify that only the moving camera changes the size of the courier.',
    check:'Test an occluder entering and leaving the line of sight. Check both rendered visibility and collision state. Restore each changed surface when the camera or target switches.',
    rows:[
      ['opaque-cover','Keep the cover opaque','Leaving a wall fully visible preserves its role as a barrier and makes the blocked line easy to diagnose.',
        'The player can lose sight of their own avatar.',
        'At Blocked use Scene only to see how much information is actually missing.',
        'Keep intentional cover opaque. Add a diagnostic for blocked player visibility. Verify hidden gameplay information is not revealed through the wall.'],
      ['occluder-fade','Fade an occluding object','Reducing the foreground surface’s opacity reveals the courier without changing perspective or framing.',
        'Transparency can reveal more than intended, and multiple overlapping surfaces can still be hard to read.',
        'At Blocked lower opacity. The courier returns while the mint camera marker stays at the end of the arm.',
        'Fade only permitted foreground objects that obstruct the controlled character. Preserve collisions and camera pose. Check restoration once clear.'],
      ['physical-reframe','Preserve solid foreground','Moving between the courier and the foreground object restores a direct view without altering the surface.',
        'Losing the wider view can hide nearby hazards, and repeated poles can create rapid zoom-like changes.',
        'At Blocked compare the size of the cap and the ground compass with the fade technique.',
        'Keep the foreground opaque and move to a clear nearer pose. Preserve the focus point. Test a narrow gap and recovery after the obstruction passes.']
    ]
  });
  add({
    id:'restore',group:'After an obstruction',question:'How do I stop a third-person camera popping back out as soon as a wall clears?',
    controls:[width,boom,half,'Hold short/100 900 50/ ms/Extra wait after the probe clears.'],
    defaults:[24,60,300,450],inactive:v=>v[0]===0?{3:'Restoration is immediate.',4:'There is no waiting phase.'}:v[0]===1?{4:'This return begins immediately.'}:{},
    links:[avoid,src.lerp],
    heading:'Fast protection and slow recovery are separate choices',
    evidence:'A deoccluder may use different responses when obstructed and when returning. Here all modes shorten immediately. Once completely clear, they restore instantly, ease outward, or wait before easing. The hold timer restarts on every contact. The gold trace shows the current allowed length.',
    experiment:'At Clear, compare the two curves. Step to Wait and Recover. Raise Hold short, then try changing Half-life independently.',
    check:'Move past an isolated obstacle and a row of posts. Check that collision response is immediate while recovery follows the chosen delay, even if a new obstacle appears.',
    rows:[
      ['instant-release','Immediate boom recovery','The view regains full range at the first clear sample. The camera never spends extra time close to the actor.',
        'A row of small obstacles can make the shot pulse between two distances.',
        'At Clear, look for the jump to full arm length.',
        'Restore full allowed camera distance on the first clear tick. Keep inward protection unchanged. Check repeated contacts for abrupt scale changes.'],
      ['damped-release','Damped boom recovery','The boom shortens promptly but returns gradually once the path is clear. The image shrinks toward its usual scale.',
        'An overly slow return hides peripheral context after leaving cover.',
        'Compare Clear and Recover. The mint trace trails the allowed arm.',
        'Keep immediate camera retraction and damp the outward return only. Hold framing fixed. Verify a new contact interrupts restoration immediately.'],
      ['held-release','Hold before recovery','An additional wait after clearing cover keeps the view near the player across brief gaps.',
        'Holding too long keeps the view close after the last obstacle has already passed.',
        'At Wait, check that the green arm has not begun extending. Increase Hold short to stretch the shelf.',
        'Start an outward recovery timer only on a fully clear camera path. Restart it on a fresh hit. Verify a short gap causes no outward lurch.']
    ]
  });
  add({
    id:'brief',group:'Transient obstruction',question:'Can the camera ignore a thin post without ignoring a long wall?',
    controls:['Post width/2 20 1/ tenths of a unit/Horizontal size of the obstacle.',boom,'Required duration/50 700 25/ ms/Continuous coverage required before intervention.'],
    defaults:[5,60,350],inactive:v=>v[0]?{}:{3:'The first blocked sample triggers the response.'},
    links:[avoid,push],
    heading:'Measure how long the subject is hidden',
    evidence:'A minimum occlusion time can reject a short interruption. With a speed of 10 units in six seconds, the 0.5-unit post covers the center for about 0.3 seconds. This test concerns line of sight only. Physical camera collision would still need immediate independent protection.',
    experiment:'Pause Behind. With a 350 ms requirement, the default post passes too quickly to trigger a pull. Widen it to 1.5 units and step past the waiting period.',
    check:'Replay obstacles covering the target for just under and just over the chosen duration. Verify the timer resets when visibility returns and collision protection remains separate.',
    rows:[
      ['first-obstruction','First-hit response','Any blocked sample retracts the view. This limits how long the center of the actor can stay hidden.',
        'Very thin posts trigger a large one-frame change even if they would have passed almost immediately.',
        'At Behind inspect the green line and the apparent size of the courier.',
        'Respond on the first blocked sightline sample. Keep the default boom and compare time hidden against the size change caused by a narrow post.'],
      ['minimum-occlusion','Minimum occlusion time','A continuous blockage must outlast the timer. Short interruptions leave camera position untouched.',
        'The player remains temporarily hidden while the timer runs. This can be unacceptable during precise actions.',
        'Change Post width at Behind and scrub until the timer expires or the line clears.',
        'Require continuous sightline obstruction before repositioning. Preserve immediate camera-body collision checks. Test a thin post, a long wall and two brief separated hits.']
    ]
  });

  add({
    id:'coverage',group:'Partial visibility',question:'Why does a clear ray to my character still leave the feet hidden?',
    controls:[width,'Screen height/6 26 1/ tenths of a unit/Height of the screen above the ground.',boom],
    defaults:[24,15,55],links:[paper,soft,avoid],
    heading:'A sample count estimates how much of a subject survives',
    evidence:'Research on virtual cameras treats visibility as a constraint or optimization goal. Here each probe is an independent sightline to a body proxy. A mint marker is clear and a coral marker is covered. The percentage is the fraction of these rays that pass. It does not estimate a percentage of painted pixels.',
    experiment:'At Corner, compare one, three and five tested points. Raise Screen height until the head is the only clear point. Inspect the chart near both sides of the obstacle.',
    check:'Block the head, feet and one side separately. Compare the sampled visibility estimate to the actual subject at gameplay scale. Give critical body parts explicit requirements.',
    rows:[
      ['pivot-ray','Single visibility ray','One ray gives a fast yes-or-no check for the tracking pivot. The view can pass this test while the lower body is hidden.',
        'The result says nothing about parts of the silhouette far from that point.',
        'At Corner inspect the mint center dot and the hidden leg area together.',
        'Use one pivot ray as a diagnostic baseline. Preserve the camera pose. Check a low obstacle that hides only the feet.'],
      ['height-rays','Vertical visibility samples','Checking the head, center and feet separately detects a low wall or a beam above the waist.',
        'The samples still share one horizontal axis, so an exposed shoulder may go uncounted.',
        'Raise the screen until the lower two dots change while the highest stays clear.',
        'Test representative head, torso and foot points. Keep the existing blocker mask. Compare each ray with the matching body region in a low-wall case.'],
      ['silhouette-rays','Silhouette coverage samples','Adding lateral samples distinguishes partial side coverage from a blocked center. A score can decrease in smaller increments.',
        'Equal point weights can favor an unimportant edge over a face or an action cue.',
        'Scrub across the wall edge. The two outer markers change at different moments.',
        'Sample the silhouette at central, high, low and side points. Preserve the same candidate camera. Verify changing visibility on one side alters the score.']
    ]
  });
  add({
    id:'search',group:'Finding a clear view',question:'What happens when none of the available camera angles is fully clear?',
    controls:[width,'Trials per side/1 9 1/ poses/Number of angular steps on each side of the main camera.','Search arc/15 75 5/°/Maximum deviation from the preferred camera on either side.'],
    defaults:[35,4,35],
    links:[paper,soft],
    heading:'Evaluate a limited neighborhood of camera poses',
    evidence:'Burelli and Yannakakis investigate a global approach to escaping occlusion. This exercise is deliberately local. The pale dots are sampled positions along one orbit. Each can see zero to five character probes. Searching outward is cheap to understand but may miss a useful pose between samples. No travel path is generated.',
    experiment:'At Behind, keep a 35° search arc. Compare the first complete view with the best partial view. Widen the arc to include more options. The fixed view still draws the candidate set as a reference.',
    check:'Use a scene where every candidate is partly blocked, then add a narrow opening. Check fallback behavior, number of queries and path clearance before using the chosen pose.',
    rows:[
      ['preferred-shot','Preferred pose baseline','Showing the original shot alongside the candidate positions reveals what is lost if the controller does no search.',
        'The nominal pose can remain completely blocked even when a neighboring position sees the actor.',
        'At Behind, look at the pale candidates on the yard map and the central screen.',
        'Show the preferred camera and candidate viewpoints without changing the displayed pose. Verify the baseline visibility count against the rendered subject.'],
      ['first-valid-shot','First complete view','Testing nearby positions first preserves the smallest sampled deviation that clears all five points. A failed search falls back to the original view.',
        'An all-or-nothing test can discard a nearly complete view and return to a fully blocked one.',
        'At Behind, widen Search arc until the nearest fully clear camera replaces the fallback.',
        'Try camera candidates in ascending deviation until every required target point is visible. Preserve the reference pose on failure. Test a narrow opening and a complete blockage.'],
      ['best-partial-shot','Best partial view','Keeping the candidate with the most clear probes gives a useful fallback even when none sees everything.',
        'Two nearly tied positions can repeatedly exchange first place. A better endpoint may also have an obstructed approach.',
        'At Behind inspect the point count. Compare with First complete view at the same search settings.',
        'Score candidate views by visible body samples, preferring less deviation on ties. Keep the same search budget. Verify the best recoverable count when no pose is fully clear.']
    ]
  });
  add({
    id:'cost',group:'Shot scoring',question:'How much camera motion is worth one extra visible part of the player?',
    controls:[width,'Turn cost/0 650 5/ hundredths cost/Cost of a full 65° deviation or equivalent change of view.',boom],
    defaults:[24,245,65],inactive:v=>v[0]?{}:{2:'The strict rule only considers deviation after applying a visibility penalty.'},
    links:[soft,paper,avoid],
    heading:'Hard requirements and soft preferences differ',
    evidence:'Janzen and colleagues describe camera selection with soft constraints. This example samples seven yaw angles. A strict score adds 10 for any obstruction plus the absolute angle divided by 65°. The soft score counts hidden points plus turn cost times that deviation. The history version uses 45% of that deviation plus the angular move from the previous shot. Lower scores win.',
    experiment:'At Leave, compare the angle of the mint wedge with the dashed ideal arm. Raise Turn cost. Watch the tradeoff between visible samples and deviation. The numerical cost scale changes with the rule.',
    check:'Construct one clear but distant angle and one partly covered nearby angle. Log each cost component and the chosen camera. Repeat with the previous shot on the opposite side.',
    rows:[
      ['visibility-gate','Visibility-first selection','A dominant penalty for any blocked probe makes a fully clear camera outrank every partly covered one.',
        'When none is fully clear, this penalty treats all partial views alike and falls back toward the nominal angle.',
        'Inspect how far the selected pose moves at the first covered edge.',
        'Require all designated subject probes to be clear whenever possible. Preserve the sample set and rank remaining choices by angle. Test a case with no complete view.'],
      ['soft-shot-score','Soft shot constraints','Converting hidden points and turn distance to a common cost permits a deliberate compromise.',
        'A poor weight can preserve a blocked pose because moving away from the preferred angle is too expensive.',
        'At Corner raise Turn cost and compare the selected angle with the count of clear samples.',
        'Score candidate cameras by lost visibility and normalized angular deviation. Keep the candidate set fixed. Find the weight at which the preferred shot changes.'],
      ['continuity-cost','Temporal continuity cost','Penalizing the distance from the last chosen angle discourages unnecessary switches between similar shots.',
        'Too much history can leave the view stuck at an old angle even after the ideal shot is clear.',
        'At Leave compare the active angle with the now-clear original position.',
        'Add a previous-pose motion cost to camera selection. Preserve the visibility term and log shot changes. Check whether the reference view recovers after cover clears.']
    ]
  });
  add({
    id:'selection',group:'Choosing an aim target',question:'Why does lock-on choose the nearby character at the edge instead of the one ahead?',
    controls:['Lateral spread/12 50 2/ tenths of a unit/Scale the distance of each candidate from the corridor center.','Center weight/0 100 5/%/Balance normalized angle against distance.',arm],
    defaults:[28,65,55],inactive:activeIf(2,2,'Only the combined score uses an adjustable weight.'),
    links:[soft,cm('Rotation Composer','RotationComposer')],
    heading:'Distance from the player and angle from the reference view',
    evidence:'This drill adapts a weighted-constraint idea to choosing a subject. Cost is player-to-drone distance divided by seven scene units or absolute yaw error from the unturned view divided by 35°. The third option mixes the two. The chosen drone gets a ring. The eye stays fixed and turns partway toward it. There is no visibility test in this score.',
    experiment:'At Compete, compare the chosen ring. Move Center weight from zero to 100 and find where the lower cost changes sides. The reference heading stays fixed while the view turns.',
    check:'Place one candidate close and off-axis, another farther ahead. Verify which metric wins, log both normalized scores, then add eligibility checks for hidden or invalid targets.',
    rows:[
      ['nearest-lock','Nearest target priority','A short world-space distance favors the drone within reach of the player, even near the edge of the picture.',
        'A nearby but unimportant target can override a clearer candidate near the center.',
        'At Compete compare the drone positions on the yard map and the ring in the picture.',
        'Rank eligible focus targets by distance to the actor. Preserve camera position. Test a near off-axis target beside a farther central one.'],
      ['center-lock','View-axis priority','The smallest horizontal bearing from the unturned reference favors what lies ahead of the camera.',
        'A target can be straight ahead but far outside useful interaction range.',
        'Watch which cost dips as a drone passes closer to the center line.',
        'Prefer eligible targets with the smallest horizontal angle from the reference direction. Preserve world positions. Check the selection across a center-line crossing.'],
      ['weighted-lock','Weighted target ranking','Combining normalized distance and angular error gives the designer control over how much a close target can compete with a central one.',
        'Scores depend on the chosen distance and angle scales. A tie can cause repeated target switches.',
        'At Compete drag Center weight from zero to 100. Watch where the winner changes.',
        'Normalize travel distance and angle before mixing target costs. Preserve the eligible target list. Verify the two endpoint weights reproduce their respective rankings.']
    ]
  });
  add({
    id:'meter',group:'Information in the frame',question:'Can I measure how often two important objects are on screen together?',
    controls:['Field of view/27 73 2/°/Vertical field of the test camera.', 'Drone spread/20 65 5/ tenths of a unit/Scale the two looping horizontal paths.',arm],
    defaults:[37,40,50],
    links:[['Jhala et al. · Camera viewpoints, information and challenge (PDF)','https://ojs.aaai.org/index.php/AIIDE/article/download/12359/12218/15887'],cm('Target groups','TargetGroup')],
    heading:'Count visible information separately from player experience',
    evidence:'Jhala and colleagues compared camera profiles in a maze game. They reported no simple linear correlation between measured information features and reported challenge. This drill counts projected drone centers inside the frame at 60 Hz. It does not measure recognition, difficulty or enjoyment. A center at the edge can pass while part of the drone is cropped.',
    experiment:'At Totals compare the percentage of ticks containing both drones for each aim rule. Change only the field. Treat the result as a reason to run a player test.',
    check:'Count complete and partial visibility over an identical input trace. Test at gameplay size. Ask players to identify the relevant events separately from any rating of difficulty.',
    rows:[
      ['fixed-interest','Player-centered coverage','A camera that holds the player at the center gives both sides equal geometric room. The count reveals which moving targets still leave the frame.',
        'A balanced frame does not guarantee simultaneous visibility or attention.',
        'At Totals read the percentage with both drones in view. Compare the dips in the lower trace.',
        'Use fixed player framing as a baseline for a visibility audit. Record simultaneous target coverage over identical routes. Verify edge cases on the actual display.'],
      ['single-interest','Favor the main objective','Splitting the aim between the player and drone A gives A more central coverage, sometimes at the expense of B.',
        'A favored object can pull the view away from a second object that matters at the same time.',
        'Watch B near the edge as A pulls the camera to the opposite side.',
        'Bias the view toward the primary objective. Preserve the player route. Compare visibility time for both the favorite and the secondary objective.'],
      ['shared-interest','Shared-interest framing','Including both drones in the aim allows activity away from the player to steer the view.',
        'A shared average cannot guarantee that distant objects fit. An object center passing a test does not guarantee readability.',
        'At Count compare both drone labels and the number inside the frame. Use Totals for the full run.',
        'Center the view using player and objective weights. Preserve lens and movement. Compare simultaneous coverage against single-target framing and review player recognition.']
    ]
  });
})();
