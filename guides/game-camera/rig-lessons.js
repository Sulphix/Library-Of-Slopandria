(() => {
  'use strict';
  const C=window.guide.camera,src=C.sources;
  const cm=C.cinemachine=(name,id)=>['Unity · '+name,src.docs+'Cinemachine'+id+'.html'];
  const follow=cm('Follow binding modes','Follow');
  const orbit=cm('Orbital Follow','OrbitalFollow');
  const stick=cm('Input Axis Controller','InputAxisController');
  const pan=cm('Pan, tilt and recentering','PanTilt');
  const group=cm('Target groups','TargetGroup');
  const projection=['Godot · Camera3D field of view and aspect',src.godot+'classes/class_camera3d.html'];
  const comfort=src.access=['Microsoft · Xbox Accessibility Guideline 117','https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/117'];
  const arm=C.arm='Arm length/30 85 5/ tenths of a unit/Distance from shoulder or focus point to the planned camera.';
  const half=C.half;
  const side=C.yawOffset='Yaw bias/-60 60 5/°/Offset the entire path around the vertical axis.';
  const add=C.rigLesson=study=>C.add({...study,system:C.rigs[study.id]});
  add({
    id:'binding',group:'Follow coordinates',question:'Why does the view spin when my avatar turns to face a companion?',
    selector:'Reference',controls:[arm,side],defaults:[55,15],
    links:[follow,orbit],
    heading:'Decide which rotation the boom inherits',
    evidence:'Cinemachine distinguishes world-space binding, local binding and locking to the initial target frame. The courier sometimes looks away from the route. The travel version uses the tangent to the scripted path. All four cameras have a common yaw bias and elevation. The arrow shows the courier’s facing.',
    experiment:'At Crossing, compare the courier arrow with the field-of-view wedge. Change Yaw bias. The world and starting-frame alternatives differ by a constant angle, even during later turns.',
    check:'Walk forward, strafe, turn in place and stand still. Confirm which world, actor or travel axis defines the offset and how a missing direction is handled.',
    rows:[
      ['world-follow','World-space follow','A fixed world offset translates alongside the courier. Turning the body leaves the direction of the view unchanged.',
        'When travel reverses, the camera can end up looking back toward the player instead of along the route.',
        'Compare the changing facing arrow with the steady mint wedge on the yard map.',
        'Keep the camera boom in world axes while following position. Preserve distance. Verify an in-place turn cannot rotate the view.'],
      ['heading-follow','Actor-relative follow','The boom rotates with the courier’s heading, so the view stays on the same side of the body while turning.',
        'An animation-driven twist or a quick interaction can swing the entire camera.',
        'At Bend, watch the view follow the actor even while the route continues forward.',
        'Follow the actor’s yaw with a local horizontal offset. Preserve the vertical axis. Check a deliberate turn and a brief glance sideways.'],
      ['travel-follow','Travel-relative follow','The tangent of the route points the camera toward incoming scenery even if the actor looks across the path.',
        'At zero velocity there is no reliable movement direction. Store a previous heading or ease to another reference.',
        'Compare the mint wedge with the tangent of the gold trail near Crossing.',
        'Orient the boom from horizontal travel direction, retaining the last valid heading below a speed threshold. Preserve distance. Check strafing and stopping.'],
      ['initial-heading','Lock orientation on entry','Copying the heading once preserves the player’s approach angle as the action around them changes.',
        'Entering the same space from a different direction gives a different fixed shot.',
        'Return to Start. Note the initial direction, then watch the wedge stay fixed as the actor turns.',
        'Capture the actor’s horizontal heading when the camera activates. Preserve later translations without inheriting turns. Test entry from two directions.']
    ]
  });
  add({
    id:'elevation',group:'Orbit shapes',question:'Why does pitching upward put my camera much closer to the character?',
    selector:'Boom path',controls:[arm,'High angle/25 75 5/°/Highest elevation parameter of the sweep.',side],defaults:[55,55,20],
    links:[orbit,follow],
    heading:'Separate horizontal radius from total distance',
    evidence:'An orbit can sit on a sphere or follow a shaped surface. Unity exposes spherical and three-ring modes. Here the three alternatives share a vertical rise of arm length times sine of the control angle. A hand-shaped radial profile illustrates independent framing control. It does not reproduce an engine’s ring spline.',
    experiment:'At High, read the horizontal radius and total arm distance. The cylinder holds one constant and the sphere the other. Compare the three at Climb.',
    check:'Sample both elevation limits and the midpoint. Measure height, horizontal radius and distance to the pivot. Verify the desired invariant and clear the space swept by the boom.',
    rows:[
      ['cylindrical-orbit','Constant-radius orbit','Keeping the same horizontal radius while raising the camera moves it farther from the pivot. The character shrinks as the view rises.',
        'The upper view can feel too far away. The actual downward look angle is smaller than the control angle.',
        'Watch the horizontal radius stay flat while the total arm grows.',
        'Raise the camera while preserving the horizontal orbit radius. Keep lens angle fixed. Compare character height and boom length at both ends.'],
      ['spherical-orbit','Spherical orbit','A sphere keeps the same distance to the pivot. Raising the view shrinks its horizontal footprint.',
        'Near the pole the horizontal radius becomes small, so yaw gives little travel around the character.',
        'At High compare the narrower map radius with the unchanged full arm length.',
        'Move on a sphere around the player pivot. Preserve distance and verify the radius shrinks with the cosine of elevation.'],
      ['profiled-orbit','Profiled orbit','Choosing horizontal radius separately at different heights can leave extra space near eye level and move closer overhead.',
        'An aggressive change between heights can make the apparent scale pulse as the player looks around.',
        'Compare the radius at Climb and High. The middle of the sweep bows outward.',
        'Shape a height-dependent orbit with low, middle and high framing checks. Preserve the target and lens. Test scale changes and collisions throughout the sweep.']
    ]
  });
  add({
    id:'shoulder',group:'Third-person framing',question:'How can I see around either side of cover without turning my character?',
    selector:'Pivot',controls:['Shoulder offset/3 20 1/ tenths of a unit/Horizontal displacement from the local body axis.',arm,'Pivot height/8 23 1/ tenths of a unit/Height of the aim pivot above the floor.'],
    defaults:[10,45,15],links:[cm('Third Person Follow rig','ThirdPersonFollow')],
    heading:'Offset the pivot as well as the lens',
    evidence:'The Unity rig separates origin, shoulder, hand and camera. This simplified version moves both eye and aim along a horizontal axis fixed to the turning actor. It keeps the orientation unchanged when changing sides. The center reticle describes the view only. It makes no promise that an object held by the actor has a clear path.',
    experiment:'Compare the fixed offsets at one frame. Select Shoulder swap and jump to Cross. The actor moves across the frame while facing and travel stay fixed.',
    check:'Compare left and right with identical yaw. Verify target screen position, center ray direction and wall clearance. Confirm the transition itself does not pass through cover.',
    rows:[
      ['right-shoulder','Right shoulder camera','The camera sits to the courier’s right. The body shifts toward the left side of the image, clearing space along the center line.',
        'A right-side wall may block the camera even if the character fits.',
        'Check where the courier’s cap sits relative to the center reticle.',
        'Give the follow rig a positive local shoulder offset. Preserve view direction. Check the center line and right-side wall clearance while turning.'],
      ['left-shoulder','Left shoulder camera','Mirroring the local pivot puts the body on the other side of the reticle without rotating the actor.',
        'A left shoulder setup can expose a different patch of the world through the center ray.',
        'Compare the central landmark and body position against the right shoulder view.',
        'Mirror the camera’s lateral shoulder pivot. Preserve aim direction and height. Check the new line of sight around a left corner.'],
      ['shoulder-switch','Shoulder swap','Moving the eye and pivot together makes the side change continuous. The actor briefly crosses the sightline halfway through.',
        'A clear starting and ending pose does not guarantee clearance halfway across.',
        'Pause at Cross and inspect the reticle. Then step forward to see the body leave the center.',
        'Blend between signed shoulder offsets. Preserve camera direction and character pose. Check the entire sweep for wall contact and center obstruction.']
    ]
  });
  add({
    id:'look',group:'Releasing free look',question:'Where should a free camera return after I stop looking around?',
    controls:['Idle wait/0 1400 50/ ms/Delay automatic return after manual input stops.',half,'Look sweep/30 145 5/°/Maximum initial manual yaw.'],
    defaults:[400,325,95],links:[orbit,pan,comfort],
    heading:'Wait for idle, then choose a return direction',
    evidence:'Cinemachine lets an axis wait after manual input and then return toward a reference. This drill uses exponential return with shortest-angle errors. The last manual sweep interrupts it. A moving heading can keep changing during recovery. The gold trace is the requested center, even during manual look.',
    experiment:'Compare Release and Return. Increase Idle wait until the automatic correction begins later. Step across Interrupt and check who owns the view.',
    check:'Release the stick during a turn. Verify no correction before the idle delay, then give fresh input and confirm immediate manual control. Provide an option to disable unwanted motion.',
    rows:[
      ['axis-home','Fixed-axis recentering','Returning to a known compass heading restores a stable reference regardless of the character’s current pose.',
        'A fixed return can hide the intended direction of movement.',
        'At Return, compare the mint trace with the flat gold target at zero degrees.',
        'Return free look to a fixed world heading after the chosen idle period. Preserve movement. Verify that new manual input cancels the return.'],
      ['route-home','Recenter to travel','The camera eases behind the direction of travel so the upcoming path comes back into view.',
        'Following a rapidly turning route can keep moving the camera long after the player releases the stick.',
        'Compare the wedge with the trail at Return. Watch how the reference changes through the bend.',
        'Recenter toward the player’s travel heading after a look input ends. Keep the last valid heading at rest. Test a bend, a stop and an interruption.'],
      ['body-home','Recenter to facing','Returning behind the avatar reveals what the actor is looking toward, even while the body moves sideways.',
        'If a head or torso animation feeds the tracked heading, the return goal can oscillate.',
        'Watch the gold trace change when the courier looks across the path.',
        'Use the actor’s deliberate facing yaw as the idle center. Preserve the manual offset until timeout. Verify a stationary turn and a strafe.']
    ]
  });
  add({
    id:'yaw',group:'Angles at the seam',question:'Why does the camera spin almost a full turn when a target passes behind me?',
    controls:['Seam offset/5 80 5/°/Distance of each endpoint from the 180° seam.','Turn time/900 3600 100/ ms/Time between the two recorded directions.','Elevation/5 50 5/°/Downward angle of the tracking arm.'],
    defaults:[25,1800,20],links:[['Unity · Shortest angular difference',src.unity+'Mathf.DeltaAngle.html'],orbit],
    heading:'Two nearby headings can have distant numbers',
    evidence:'An angle repeats every 360°. At the default settings the requested change is from +155° to −155°. Ordinary subtraction gives −310°. Choosing the closest equivalent endpoint gives +50°. The chart keeps the short route unwrapped, so it ends at 205°.',
    experiment:'Pause at Halfway. Compare which side of the courier the camera occupies. At After, both paths face the same direction even though their angle numbers differ.',
    check:'Interpolate from +155° to −155° and back. Verify the shortest path changes by 50° in each direction and define what should happen for a tie at 180°.',
    rows:[
      ['raw-yaw','Raw angle interpolation','Blending signed numbers directly follows the number line through zero. Around a wrap seam this can be the long way around.',
        'A tiny change in heading across the seam can produce almost a full camera rotation.',
        'At Halfway read the signed turn and inspect which side of the courier is visible.',
        'Instrument raw angular blending across the signed seam. Keep the same start, finish and duration. Log total yaw travel to expose the unwanted spin.'],
      ['wrapped-yaw','Shortest-angle interpolation','Wrapping the difference before blending makes the camera travel the smaller arc across the seam.',
        'Intentional spins longer than half a turn require an authored unwrapped angle or a direction flag.',
        'At Halfway the camera crosses 180°. Afterward the graph continues above 180° without a jump.',
        'Blend yaw using the shortest signed angular delta. Preserve both endpoint directions and duration. Verify no long spin when heading crosses the wrap seam.']
    ]
  });
  add({
    id:'input',group:'Stick response',question:'Why does my view keep turning after I let go of the stick?',
    controls:['Peak turn rate/45 240 15/° per second/Speed requested at full stick travel.','Rise time/50 550 25/ ms/Time from rest to full speed, or one error half-life.','Release time/50 650 25/ ms/Time to brake from full speed, or one error half-life.',arm],
    defaults:[120,225,275,50],inactive:v=>v[0]?{}:{2:'Direct speed applies immediately.',3:'Release immediately sets zero speed.'},
    links:[stick,comfort,src.lerp],
    heading:'Measure rate separately from angle',
    evidence:'A stick can request angular speed. Unity exposes gain and separate acceleration and deceleration controls. Here Rise and Release mean full-range travel times for a ramp and half-lives for an exponential response. Identical numbers therefore need not feel identical. The peak-rate unit is degrees per second.',
    experiment:'Jump to Lift, then Coast. Compare the mint rate with the flat zero input. Lower only Release time and replay the change of direction.',
    check:'Measure time to turn, angular speed and extra rotation after release. Repeat for partial deflection and a fast reversal. Keep the direct option available.',
    rows:[
      ['direct-turn','Direct angular rate','The commanded speed becomes the view speed on the same tick. Releasing the stick stops rotation immediately.',
        'Sharp input changes transfer directly into the picture.',
        'At Lift, check that the green angle-rate line lands immediately on zero.',
        'Map stick deflection directly to angular rate. Preserve maximum sensitivity. Verify release stops rotation in the same update.'],
      ['ramped-turn','Angular acceleration ramp','Limiting the rate of change builds angular speed over a known interval. Braking can use a separate slope.',
        'A brief tap may finish before the camera reaches the requested speed.',
        'Compare the straight ramp after Press with the braking slope after Lift.',
        'Ramp toward the requested camera speed with separate acceleration and release times. Preserve maximum speed. Verify the rate never overshoots its target.'],
      ['filtered-turn','Filtered angular rate','An exponential filter smooths changes in requested speed. As input ends, each release half-life halves the remaining rotation rate.',
        'The remaining tail can undermine precise stopping unless it is short or explicitly cut off.',
        'At Coast, lengthen Release time while watching the marker after Lift.',
        'Smooth camera turn rate with elapsed-time half-lives. Preserve nominal peak sensitivity. Measure overshoot in degrees when releasing the stick.']
    ]
  });
  add({
    id:'units',group:'Pointer delta timing',question:'Why does the same mouse drag turn farther when the frame rate drops?',
    controls:['Input sample rate/15 60 5/ Hz/Accumulate mouse travel between input samples.','Sensitivity/15 75 5/ hundredths of a degree per pixel/Angle per horizontal input pixel.'],
    defaults:[30,50],links:[stick],
    heading:'An accumulated delta already spans time',
    evidence:'The scripted mouse drag advances 170 input pixels in its first sweep. The input system reports displacement accumulated over each sample. Scaling that displacement again by elapsed time, normalized to 60 Hz here, makes the total turn depend on the update rate. A rate input such as a stick has different units.',
    experiment:'At Release, change Input sample rate from 60 to 30. A direct displacement at 0.50° per pixel still produces 85°. The extra time factor produces 170°.',
    check:'Replay identical input displacement at 30 and 60 Hz. Compare total rotation. Verify that rate-based input still integrates elapsed time separately.',
    rows:[
      ['double-time','Double time scaling','Multiplying an already accumulated mouse delta by another frame interval gives slow frames too much influence.',
        'Testing only at the reference rate hides this error.',
        'At Release compare 30 and 60 Hz. Watch the requested and applied yaw separate.',
        'Audit the camera input units. Record accumulated pointer displacement and applied yaw at two rates. Identify unintended extra time scaling before changing sensitivity.'],
      ['mouse-delta','Pointer displacement mapping','Multiplying each reported displacement directly by degrees per pixel gives the same total turn for the same complete drag.',
        'Lower update rates still make individual steps larger. A velocity input requires a different calculation.',
        'At Release, vary the rate. Both traces finish the sweep together.',
        'Convert relative pointer deltas directly to angle using a configurable gain. Preserve stick behavior. Replay the same drag at several rates and compare total yaw.']
    ]
  });

  add({
    id:'lock',group:'Target lock',question:'Should a locked camera turn in place or move around my character?',
    controls:['Drone speed/65 155 5/ hundredths of a radian per second/Speed around the scripted loop.','Aim share/10 100 5/%/How far the look point moves from the courier to the drone.',arm],
    defaults:[115,55,55],inactive:v=>v[0]===0?{2:'Player focus ignores the drone.'}:{},
    links:[group,orbit,cm('Rotation Composer','RotationComposer')],
    heading:'The position of the eye and the aim point are separate controls',
    evidence:'Positioning a camera around a pivot changes perspective. Rotating a stationary eye changes its line of sight. A weighted target between two positions can keep both in play. Here the courier faces the drone in all three modes. The gold line shows the bearing from the current eye to the drone.',
    experiment:'At Side, compare the map’s camera dot across the three alternatives. Increase Aim share. In the orbit, the two actors line up horizontally and may hide each other.',
    check:'Circle a stationary actor with a moving target. Measure camera travel, actor framing and target visibility, then test a very close pass and a lost target.',
    rows:[
      ['player-pivot','Keep the player pivot','A fixed player-centered rig gives the courier a stable screen position while the companion moves around the frame.',
        'The target of interest may leave the picture during a wide maneuver.',
        'At Side, inspect the gap between the drone and center reticle.',
        'Preserve the player-centered pivot while displaying the tracked companion. Confirm player position stays fixed and measure when the companion leaves the frame.'],
      ['aim-lock','Aim-only target lock','Turning the view toward a blended aim point includes more of the companion without moving the camera through the world.',
        'Large turns can push the player off-center and cannot clear an obstacle between the camera and target.',
        'Watch the wedge rotate around a stationary camera dot. Change Aim share to move the reticle.',
        'Rotate the camera toward a weighted player and target point. Keep the eye fixed. Verify the player stays visible at the largest intended deflection.'],
      ['orbit-lock','Orbiting target lock','Orbiting behind the player along the player-to-target direction can keep both subjects close to a common line.',
        'The courier may conceal the target. A target that passes through the pivot makes a horizontal direction ambiguous.',
        'Watch the mint dot swing around the courier as the drone passes across the yard.',
        'Orbit behind the player toward a locked target. Preserve radius. Verify line of sight, close-pass stability and obstacle clearance before committing the pose.']
    ]
  });
  add({
    id:'speed',group:'Sprint response',question:'How do I widen the view during a sprint without moving the camera through a wall?',
    controls:['Speed boost/40 120 5/%/Scale the extra speed over the run.','Response/10 55 5/%/Maximum fractional change in visible width at 100% boost.',arm],
    defaults:[100,45,50],links:[projection,cm('Follow Zoom','FollowZoom'),comfort],
    heading:'Distinguish a lens change from a longer boom',
    evidence:'At the pivot depth the visible width is proportional to arm length times the tangent of half the vertical field angle for fixed aspect. Multiplying either factor by the same amount gives the same width there. Elsewhere, moving the eye changes the perspective. The game’s speed pulse drives both treatments.',
    experiment:'At Sprint, compare the size of the ground compass and background houses. Watch the arm on the map. A lens change keeps the planned eye at its usual distance from the courier.',
    check:'Freeze the same sprint frame. Compare subject scale, background magnification and collision sweep. Provide a control for automatic field-of-view changes.',
    rows:[
      ['sprint-fov','Speed-driven field of view','Widening the field angle with speed reveals more of the path while the camera remains on its regular boom.',
        'An automatic zoom can distract some players. A wide angle also stretches details near the edges.',
        'At Sprint, the boost rises while the green arm scale stays at one.',
        'Use a bounded, optional sprint field-of-view response. Preserve base camera distance and user preference. Compare viewport coverage at rest, sprint and release.'],
      ['sprint-boom','Speed-driven follow distance','Moving the eye backward opens the same width at the pivot while changing the size relationship between near and distant scenery.',
        'The extra path behind the player can intersect a wall or force a competing collision correction.',
        'At Sprint the arm grows but the vertical field stays at 43°. Compare the houses with the lens version.',
        'Extend the camera arm as sprint speed rises. Preserve lens angle and input response. Verify distance recovery and test a sprint away from a wall.']
    ]
  });
  add({
    id:'aspect',group:'Changing screen shape',question:'Why does a narrow game window cut off the sides of my scene?',
    controls:['Final width ratio/180 270 5/ hundredths/Width divided by height at the end of the resize.','Reference field/32 66 2/°/Vertical field of view at a 16 by 9 aspect.',arm],
    defaults:[240,48,50],links:[projection,comfort],
    heading:'Choose the angle that survives a resize',
    evidence:'The tangent of half the horizontal field equals aspect ratio times the tangent of half the vertical field. A fixed horizontal or vertical axis preserves different content. The third option treats the reference frame as a minimum. This preview resizes from a square to a wide window and uses dark bars for unused canvas.',
    experiment:'Jump from Square to Wide. Compare the angle values and the houses revealed at each edge. At the 16 by 9 reference the three rules coincide.',
    check:'Compare square, reference and wide windows with unchanged world poses. Record edge coverage and angular fields. Ensure key interactions remain visible on every supported shape.',
    rows:[
      ['vertical-fov','Fixed vertical field','A fixed vertical angle keeps the top and bottom directions steady. Narrowing the screen removes horizontal context.',
        'An important object near the left or right edge can be lost on a narrow device.',
        'Compare Square and Wide. The vertical field stays flat while the horizontal trace grows.',
        'Preserve vertical field when the viewport changes. Keep the same world pose. Test horizontal cropping at the narrowest supported shape.'],
      ['horizontal-fov','Fixed horizontal field','Preserving the horizontal angle keeps the same side coverage. A wider window reduces the available vertical angle.',
        'Overhead threats or the character’s feet can disappear near the top and bottom.',
        'Watch the flat horizontal field and the falling vertical field as the preview widens.',
        'Derive vertical field from a fixed horizontal angle and the active aspect ratio. Preserve side coverage and test headroom on a very wide view.'],
      ['minimum-frame','Expand the reference frame','Expanding the available direction keeps the entire reference view. Narrow windows gain height and wide windows gain side coverage.',
        'Extra visibility can expose unfinished art or give a wider view than intended in competitive play.',
        'At Square inspect the extra sky. At Wide inspect the extra side scenery.',
        'Preserve the full reference view by expanding one field angle when aspect changes. Keep the same world pose. Check all four reference corners remain inside.']
    ]
  });
  add({
    id:'pan',group:'Rotational framing',question:'Can a fixed lookout follow movement without panning at every step?',
    controls:['Angular margin/3 24 1/°/Quiet half-angle on either side of the sightline.',half,'Travel/20 75 5/ tenths of a unit/Horizontal excursion of the courier.','Lens/32 60 2/°/Vertical field of view.'],
    defaults:[12,175,55,46],
    inactive:v=>v[0]===0?{1:'Direct tracking follows every bearing.',2:'Direct tracking has no delay.'}:v[0]===1?{2:'The nearest edge is enforced in one tick.'}:{},
    links:[cm('Rotation Composer','RotationComposer'),src.composer],
    heading:'Move the direction of view without changing eye position',
    evidence:'A rotation composer can respond to screen displacement. This fixed lookout uses an angular threshold in degrees. Its image-space width depends on lens field. The target and the eye share a height, keeping this comparison in the horizontal plane.',
    experiment:'At Sweep compare the two dashed guides. Widen Lens and measure how the same margin occupies fewer screen pixels. Check the mint dot on the map stays fixed.',
    check:'Log world-space eye position and yaw separately. Compare the response to a short step, a sustained crossing and a direction reversal at two field settings.',
    rows:[
      ['bearing-pan','Direct bearing tracking','The lookout turns to point straight at the courier, keeping the pivot centered throughout the crossing.',
        'Every small movement of the target becomes a camera rotation.',
        'At Turn compare the courier marker with the reticle and the two traces.',
        'Rotate a fixed camera to follow the current target bearing. Preserve its world position and vertical aim. Verify horizontal centering through the crossing.'],
      ['angular-window','Angular dead band','The view turns only when the courier would move beyond the permitted angular margin.',
        'A target can remain off-center after stopping. The same angle occupies more of a narrow view.',
        'Watch the target reach a dashed edge before the camera begins panning.',
        'Allow small target bearing changes without turning. Clamp angular error at the chosen margin. Test a reversal and verify the eye does not translate.'],
      ['angular-soft-zone','Damped pan correction','A gradual correction toward the nearest angular limit softens the transition into a pan.',
        'A fast crossing can leave the actor outside the band or even out of view.',
        'At Sweep, increase Half-life and inspect how far the courier can pass the dashed marker.',
        'Turn gradually only for bearing error outside the quiet arc. Preserve lens and position. Verify the fastest crossing still keeps the subject visible.']
    ]
  });
  add({
    id:'angular',group:'Chase-camera limits',question:'How do I stop a fast turn from whipping the camera around my character?',
    controls:['Turn limit/40 240 10/° per second/Maximum camera yaw speed.','Turn frequency/70 180 5/ hundredths of a radian per second/Speed of the recorded left and right turn.',arm],
    defaults:[70,125,55],inactive:v=>v[0]?{}:{1:'Direct tracking imposes no rate limit.'},
    links:[follow,stick,comfort],
    heading:'Limit the rotation rate or how fast it changes',
    evidence:'These three angle controllers follow a recorded heading at 60 Hz. A speed cap constrains the angle advanced each tick. The last controller requests a speed from the remaining error, caps it, then limits the speed change to 3.4 times the turn limit per second. It can overshoot. This is a sample response law.',
    experiment:'At Turn compare the rotation rate and remaining heading error. Change Turn limit. Watch the traces through the next reversal.',
    check:'Replay a short turn and an abrupt reversal. Inspect angular speed and acceleration separately. Measure peak tracking error and overshoot under the chosen caps.',
    rows:[
      ['direct-heading','Direct heading match','The camera adopts the current heading on every tick. Turns transfer immediately to the world behind the player.',
        'Character turns can be far faster than the rotation the player expects to see.',
        'Compare the gold and mint curves during a fast reversal.',
        'Use exact yaw matching as a reference. Keep camera pitch and radius fixed. Record peak angular speed at the sharpest turn.'],
      ['yaw-speed-limit','Yaw speed ceiling','Each update can rotate by only a limited angle, keeping the camera’s maximum turn rate predictable.',
        'A rapid reversal of requested direction can still cause a sudden change in velocity.',
        'Lower Turn limit and compare the straight slopes of the mint trace with the gold peaks.',
        'Cap yaw change by angular speed times elapsed time. Preserve the target heading. Verify the cap through a rapid 180° change and recovery.'],
      ['yaw-acceleration','Yaw acceleration ceiling','A second limit on velocity change rounds the onset and reversal of rotation.',
        'Built-up speed has to be shed. The view can briefly continue in the wrong direction after a reversal.',
        'Look at the turns in the mint line. Compare their curvature with the rate-only version.',
        'Limit camera yaw speed and acceleration independently. Keep the target path. Verify the permitted rate change per tick and measure overshoot.']
    ]
  });
})();
