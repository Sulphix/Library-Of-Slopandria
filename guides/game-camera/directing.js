(() => {
  'use strict';
  const C=window.guide.camera,{arm,cinemachine:cm,rigLesson:add}=C;
  const camera=cm('Cinemachine Camera and blend hints','Camera');
  const mixer=cm('Mixing Camera','MixingCamera');
  const blend=cm('Blends','Blending');
  const outgoing=['Epic Games · Lock outgoing view target','https://dev.epicgames.com/documentation/en-us/unreal-engine/BlueprintAPI/Game/Player/SetViewTargetwithBlend'];
  const arc='Side angle/20 75 5/°/Offset each side from the central direction.';
  add({
    id:'contact',group:'Position and visibility',question:'How can the camera be outside a wall and still lose sight of the player?',
    controls:['Blocker setback/-5 25 1/ tenths of a unit/Move the wall in front of the planned eye. Negative values move it behind.','Safety radius/15 90 5/ hundredths of a unit/Radius of a ball at the eye.','Blocker width/10 40 2/ tenths of a unit/Horizontal size of the wall.'],
    defaults:[12,50,24],inactive:v=>v[0]===1?{2:'A zero-width ray tests the sightline alone.'}:{},
    links:[cm('Decollider','Decollider'),cm('Deoccluder','Deoccluder')],
    heading:'Two different failure tests',
    evidence:'Unity distinguishes resolving overlaps at the camera from restoring a sightline. The first test checks a sphere only at the requested endpoint, then pulls toward the player if needed. The second tests a thin line. The final mode tests the entire arm with radius. Camera gap measures distance from the resolved center to the wall.',
    experiment:'At Blocked, set Blocker setback to 1.2 units. An overlap test leaves the wall between player and camera. Set the setback to zero and observe how the same test now pushes the eye inward.',
    check:'Use a wall beyond the camera, one intersecting the camera and one midway to the target. Record camera-body clearance and unblocked target rays independently.',
    rows:[
      ['camera-overlap','Endpoint overlap check','A sphere at the camera detects when scenery occupies the intended space. A wall farther ahead can hide the character while the endpoint stays clear.',
        'Checking the endpoint alone cannot guarantee an unblocked view or a collision-free path to it.',
        'At Blocked, compare the nonzero camera gap with the hidden courier.',
        'Check the final camera volume for overlap and retract when embedded. Keep sightline instrumentation separate. Verify both a wall at the eye and one farther away.'],
      ['camera-sightline','Visibility-only check','Testing the segment to the player detects a barrier even when the camera itself is clear.',
        'A ray is too thin to reserve a volume for the lens near edges or side walls.',
        'Watch where the camera stops relative to the obstacle edge and compare the reported gap.',
        'Add a line-of-sight test from target to camera. Preserve the requested pose if clear. Verify the test catches a wall midway along an otherwise legal arm.'],
      ['camera-clearance','Clearance along the arm','A swept volume checks the intervening space as well as the endpoint. The eye stops far enough from the first surface for this proxy.',
        'Its width can reject narrow openings. A straight sweep does not find a route around the wall.',
        'At the default setback compare the gap with Safety radius. Increase the radius and inspect the map.',
        'Test a camera-sized volume along the arm and resolve the nearest overlap. Keep the desired pose for clear frames. Check both sightline and minimum clearance.']
    ]
  });
  add({
    id:'transition',group:'Paths between rigs',question:'Why does changing sides briefly zoom in even with the lens locked?',
    selector:'Eye path',controls:[arc,'Blend duration/1000 3000 100/ ms/Duration centered on three seconds.',arm],defaults:[65,1800,65],
    links:[camera,blend],
    heading:'The straight path can pass too close',
    evidence:'Two camera positions matching the same subject distance can be connected by a shorter chord or by an arc. Unity provides spherical and cylindrical position blending hints. Here the raised route also adds up to 42° of elevation. Every pose aims at the same moving pivot and keeps a fixed field of view.',
    experiment:'Pause at Center. Increase Side angle while comparing Straight chord and Orbit blend. The straight move puts the eye closer to the courier halfway through.',
    check:'Log pivot distance and subject size throughout the entire blend. Verify center clearance, path collision, framing and arrival at the two original poses.',
    rows:[
      ['position-chord','Straight chord blend','A direct interpolation between the eye positions cuts inside the orbit. At mid-transition the camera can be much closer to the player.',
        'Wide changes in direction can cause an unintended enlargement or a path through the avatar.',
        'At Center, compare actual arm length with the flat gold nominal line.',
        'Interpolate two tracking positions along a straight segment relative to the moving pivot. Preserve lens angle. Measure the minimum distance during the handoff.'],
      ['orbit-blend','Orbit blend','Interpolating the angle about the player while holding arm length fixed avoids cutting inward.',
        'The longer route needs more lateral clearance and can cross scenery missed by a straight segment.',
        'Watch the camera draw an arc in the yard map. Both distance traces coincide.',
        'Blend around the tracked pivot at constant radius. Keep starting and ending poses. Verify distance through the middle and check obstacle clearance along the arc.'],
      ['elevated-blend','Raised orbit blend','Adding elevation to a constant-distance orbit can clear lower foreground objects while keeping the player in view.',
        'An overhead turn can change directional cues and still needs ceiling clearance.',
        'At Center inspect the ground compass from above. The horizontal footprint shrinks while arm length holds.',
        'Add a smooth vertical arch to the orbit blend. Preserve radius and endpoints. Test the highest point for ceiling contact and legible movement direction.']
    ]
  });
  add({
    id:'volume',group:'Camera regions',question:'How can entering a room change the camera at the same spot even if I move faster?',
    controls:['Zone length/10 35 1/ tenths of a unit/Length of the green influence strip.','Transition time/500 2400 100/ ms/Time to complete an entry-triggered move.','Travel speed/8 22 1/ tenths speed/Courier speed through the strip.','High angle/25 55 5/°/Elevation of the eastern camera.'],
    defaults:[25,1200,11,40],inactive:v=>v[0]===2?{}:{2:'This rule does not run a timed blend.'},
    links:[mixer,blend],
    heading:'Choose the clock for a transition',
    evidence:'Two virtual rigs can be combined by a supplied weight. This lab makes that weight depend on a boundary, normalized distance through a strip, or elapsed time since entering it. The green band in the plan is an authored trigger. Moving faster advances spatial progress faster but does not shorten the timer.',
    experiment:'Go to Midpoint. Change Travel speed. Spatial influence stays at 50% there. An entry timer can reach 100% before the midpoint or finish much later.',
    check:'Cross the zone at several speeds, stop midway and reverse. Verify whether the intended weight depends on location or elapsed time and what happens on reentry.',
    rows:[
      ['camera-trigger','Boundary switch','Crossing one coordinate transfers the shot immediately. The same side always owns the camera.',
        'A player moving back and forth across the line can cause repeated cuts.',
        'Step across Midpoint. The green trace switches between zero and full weight.',
        'Activate the adjacent fixed camera at an authored boundary. Keep player movement unchanged. Verify ownership immediately on either side.'],
      ['spatial-weight','Position-weighted camera','The path through the zone controls the blend. The same position gives the same mix regardless of travel speed.',
        'Fast movement compresses the transition into fewer frames. Reversing can visibly unwind it.',
        'At Midpoint the traces meet at 50% even when Travel speed changes.',
        'Drive the camera blend from normalized progress through a spatial volume. Preserve endpoints. Confirm equal weights at equal positions during slow and fast crossings.'],
      ['entry-timer','Timed entry blend','A trigger starts a fixed-duration move. The player can enter at different speeds while the camera uses the same transition time.',
        'The shot may finish after a fast player leaves the region or continue even if they stop.',
        'Compare Enter and Midpoint after changing speed. The green trace can lead or trail the gold progression.',
        'Start a fixed-duration camera blend at zone entry. Keep the two endpoint rigs. Verify elapsed duration at multiple travel speeds and define early exit behavior.']
    ]
  });
  add({
    id:'selectionTime',group:'Preventing camera chatter',question:'Why do two cameras keep cutting back and forth at the edge of a zone?',
    controls:['Activation wait/100 800 20/ ms/How long a new candidate must stay ahead.','Required lead/10 100 5/ hundredths lead/Score difference required to displace the current rig.',arc,'Signal wobble/12 96 2/ hundredths lead/Size of the oscillation around the boundary.'],
    defaults:[440,35,50,58],inactive:v=>({...v[0]!==1&&{1:'No activation timer in this rule.'},...v[0]!==2&&{2:'No score margin in this rule.'}}),
    links:[cm('Clear Shot waiting controls','ClearShot'),C.sources.soft],
    heading:'Wait for a durable winner',
    evidence:'Clear Shot exposes waiting controls. Here a synthetic lead signal combines eastward travel and a small oscillation. Positive favors the east rig, negative the west. A wait requires an uninterrupted winning interval. A score margin instead requires a strong enough lead over the current owner. These illustrative policies can disagree.',
    experiment:'At Wobble watch the difference between the gold winner and green displayed shot. Compare a small margin with a long wait. Count switches over the full trace.',
    check:'Replay a near tie, a one-frame score spike and a sustained change. Check switch count, delay and fallback if the current rig becomes invalid.',
    rows:[
      ['best-each-frame','Instant shot selection','Choosing the highest score every frame responds promptly to a new winner.',
        'Near a tie, small fluctuations can repeatedly switch the shot.',
        'Compare the repeated steps in both traces around Wobble.',
        'Record the highest-scoring valid shot at each update. Preserve the score inputs. Count cuts near a tie as a baseline for stability tuning.'],
      ['activation-delay','Candidate activation delay','The challenger must remain ahead for long enough to earn the shot. Brief score reversals disappear.',
        'A sudden important change can wait behind the timer unless it has an explicit override.',
        'At Wobble the green trace remains on the original shot despite the brief gold spike.',
        'Require a continuous winning interval before switching cameras. Keep the scoring rule. Verify a brief lead resets and a sustained lead succeeds.'],
      ['shot-hysteresis','Shot score hysteresis','The current camera keeps ownership until a rival wins by a margin. A large change can still win immediately.',
        'A small but persistent improvement may never cross the margin.',
        'Reduce Required lead and compare the number of short switches near Wobble.',
        'Retain the active camera until a challenger wins by the chosen margin. Preserve scores and verify small fluctuations stay put while a large change wins immediately.']
    ]
  });
  add({
    id:'routing',group:'Choosing the active rig',question:'Why did a spectator camera take over my player view?',
    controls:['Inspect priority/3 24 1/ points/Inspect competes with the normal play priority of ten.','Spectator start/1600 3000 100/ ms/Start of a one-second outside request.',arc],defaults:[14,2200,50],
    links:[camera,cm('Brain and channel mask','Brain'),cm('State-Driven Camera','StateDrivenCamera')],
    heading:'First decide which cameras are eligible',
    evidence:'Cinemachine’s brain considers channel membership before priority. State-driven cameras can select child cameras through a state machine. This lab uses a scripted Inspect state from 1.2 to 4.2 seconds. Play scores 10, Spectator scores 30 and Play wins an exact tie with Inspect. The shaded graph interval marks the spectator request. The input state and timestamps are examples.',
    experiment:'At Overlap, compare the three policies. Lower Inspect priority below ten. Observe the difference between a local priority contest and direct mapping from a state. Spectator start still marks the outside request.',
    check:'Log active candidates, permitted channels, state and winning rig. Activate a high-priority spectator while playing, then exit the temporary state and verify ownership returns.',
    rows:[
      ['camera-priority','Priority arbitration','Among eligible live cameras, the highest priority takes control. A temporary spectator request can override both play and inspection.',
        'Unrelated cameras in the same selection pool can steal the view.',
        'At Overlap, the green score rises to 30 and the view switches overhead.',
        'Select the highest-priority live camera and document tie behavior. Keep the candidate timings. Verify the normal view returns after temporary requests end.'],
      ['camera-channels','Camera channel filtering','Filtering candidates by output first prevents a spectator-only camera from competing for the player’s screen.',
        'A misassigned channel can leave an intended camera permanently unavailable.',
        'At Overlap lower Inspect priority. The player view changes while Spectator remains excluded.',
        'Filter camera requests by the destination viewport before ranking. Preserve local priorities. Verify a higher-priority spectator cannot override player output.'],
      ['camera-state','State-driven rig choice','Explicitly mapping the current action to a rig makes inspection own the shot for the exact duration of that state.',
        'Unmapped states or very brief transitions need a fallback to avoid surprise cuts.',
        'Lower Inspect priority below ten. At Overlap the Inspect state still owns the picture.',
        'Map gameplay states to camera rigs with a default fallback. Preserve external spectator output. Verify entering and leaving inspection chooses the documented rig regardless of score.']
    ]
  });

  add({
    id:'combine',group:'Mixing live rigs',question:'Why does a 50% blend put my camera closer to the player than either rig?',
    controls:[arc,'Maximum influence/10 100 5/%/Peak contribution from the east view.',arm],defaults:[45,65,60],
    links:[mixer,camera],
    heading:'A weight means different things in different spaces',
    evidence:'Cinemachine’s mixing camera normalizes child weights. Here two weights already add to one. The eastern camera sits at 73% of the western arm length and a higher elevation. Interpolating world positions moves along the chord. Interpolating yaw, elevation and radius follows a shaped arc. The mint trace converts actual yaw to a fraction of the interval.',
    experiment:'Set Maximum influence to 50%. At Hold, compare the active angle with the requested influence. Then turn influence slightly below and above 50% to see the winner switch.',
    check:'Verify each extreme reproduces its intended pose. At the midpoint log yaw, pitch and target distance. Confirm the chosen representation matches the desired interpolation.',
    rows:[
      ['rig-winner','Winner takes the shot','Selecting the stronger influence keeps an authored rig intact. At equal influence this example chooses the eastern rig.',
        'Crossing the midpoint causes a cut even when the influence changes smoothly.',
        'At Hold move Maximum influence from 45% to 55% and watch for a jump.',
        'Select one dominant rig by normalized influence. Keep both camera poses intact and define a tie rule. Verify the switch point.'],
      ['position-mix','Mix world positions','A weighted average puts the eye on the line between the two cameras. Different boom lengths can pull the image closer to one heading.',
        'The angular midpoint need not match the positional midpoint.',
        'At Hold compare the weight with the yaw percentage. Look for an unexpected change in arm length.',
        'Blend the two current eye positions with normalized weights. Preserve the pivot. Verify both endpoints and the actual distance at equal weights.'],
      ['parameter-mix','Mix rig parameters','Interpolating radius and angles before constructing the eye gives direct control over how far the orbit has turned.',
        'A path that preserves the desired radius can intersect obstacles beyond the straight route.',
        'Compare how the weight and normalized yaw traces stay together through Mix.',
        'Interpolate orbit angles and arm length before deriving camera position. Preserve both endpoint rigs. Check angular progress and clearance at intermediate weights.']
    ]
  });
  add({
    id:'outgoing',group:'Leaving a moving camera',question:'Why does my old camera keep tugging on the view during a handoff?',
    controls:['Handoff time/700 2800 100/ ms/Duration of the transition beginning at 1.6 seconds.','Travel speed/6 20 1/ tenths speed/Courier speed along the yard.',arc],
    defaults:[2100,16,45],links:[camera,outgoing],
    heading:'A moving endpoint changes the path',
    evidence:'Epic exposes Lock Outgoing and Unity offers Freeze When Blending Out. The live option updates both cameras throughout the handoff. A snapshot holds the last outgoing eye and its pivot, which this example blends separately. A third experiment freezes the outgoing eye but continues aiming at the live actor.',
    experiment:'At Inside, compare the departing candidate dot on the map with the courier. Observe the aim error and the actual framing. At End all three options must agree.',
    check:'Switch away from a moving rig and log both endpoints throughout. Verify the intended source holds or updates, the subject stays framed and the destination is reached exactly.',
    rows:[
      ['live-outgoing','Live outgoing rig','Continuing to update the old camera lets both endpoints follow a moving target during the handoff.',
        'A late input or collision correction on the old rig can still influence the new shot.',
        'Compare Begin and Inside. Both candidate positions move with the courier.',
        'Keep the outgoing rig live during the blend. Preserve the target path. Verify the old influence decays to zero at completion.'],
      ['freeze-outgoing','Frozen outgoing pose','Capturing the old camera once eliminates any later updates from that rig. Its old aim point can leave the moving player behind.',
        'Long transitions and fast movement can visibly pull the framing back toward an empty location.',
        'At Inside, watch the separation between courier and aim traces.',
        'Snapshot the departing eye and aim point at handoff. Keep the destination live. Verify later source movement cannot alter the transition and check subject drift.'],
      ['freeze-eye','Frozen eye with live aim','Keeping the old position while tracking the current player lets the camera look back toward a moving subject during a staged transition.',
        'The extra rotation can be fast if the actor approaches the held position.',
        'At Inside compare a fixed departing dot with a zero aim gap. Inspect the new perspective.',
        'Hold the old eye position and continue aiming at the actor. Preserve destination timing. Verify the actor remains centered and check the peak rotation rate.']
    ]
  });
  add({
    id:'interrupt',group:'Interrupting a blend',question:'Why does my view jump when another camera takes over halfway through a transition?',
    controls:['Blend time/600 2400 100/ ms/Time allotted to each of the two moves.','Interrupt at/10 90 5/%/Progress through the first move when the next request arrives.',arc],
    defaults:[1800,40,55],links:[blend,camera,outgoing],
    heading:'Pick the actual source for the second move',
    evidence:'Endpoint snapshots make a second decision possible when a request arrives mid-transition. This model compares three explicit policies. It can start at the unfinished destination, capture the displayed point, or continue to evaluate the first blend underneath a new one. The gold trace shows the uninterrupted first move.',
    experiment:'Go to Reroute and step across the event. Compare eye X with the prior frame. At Inside, inspect the difference between holding the displayed position as the new source and continuing the old move.',
    check:'Interrupt early and late. Record position immediately before and after each request. Check velocity separately because continuity of position alone cannot prevent a pause or kink.',
    rows:[
      ['unfinished-destination','Restart from the old destination','Using the first destination as the next starting point discards the unfinished part of the move. The eye jumps there before blending onward.',
        'This can create a visible cut when the original transition had much farther to travel.',
        'At Reroute inspect the step in the mint trace. Move Interrupt at earlier to enlarge it.',
        'Expose the interrupted destination as a diagnostic blend source. Preserve request timing and measure any discontinuity on the switch frame.'],
      ['capture-blend','Capture the displayed pose','The next request starts from the actual interpolated position. A new move can start anywhere along the first path without a positional jump.',
        'Starting a fresh ease can still discard the camera’s incoming velocity.',
        'Compare the first redirected frame with the preceding one. The green line begins to bend toward overhead.',
        'Capture the currently blended eye and aim when a higher-priority request interrupts. Preserve the new destination. Check continuity at early and late interruptions.'],
      ['nested-blend','Blend from a live transition','Continuing the original move as an input to the second gives it a diminishing influence while the new shot takes over.',
        'Repeatedly nesting blends can make the result hard to predict and requires a cleanup policy.',
        'At Inside, compare the remaining sideways movement with Capture the displayed pose.',
        'Blend from the live result of a previous transition. Preserve its timing while its weight decays. Verify it can no longer influence the camera after the second blend.']
    ]
  });
})();
