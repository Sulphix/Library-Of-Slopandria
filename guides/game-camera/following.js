// The same routes are reused within each group. References document the
// techniques. Timing, volumes and the response constants are original examples.
(() => {
  'use strict';
  const C=window.guide.camera;
  const docs='https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/';
  const unity='https://docs.unity3d.com/6000.0/Documentation/ScriptReference/';
  const godot='https://docs.godotengine.org/en/stable/';
  const src=C.sources={
    docs,unity,godot,
    keren:['Itay Keren · Scroll Back at GDC', 'https://www.gamedeveloper.com/design/scroll-back-the-theory-and-practice-of-cameras-in-side-scrollers'],
    composer:['Unity · Position Composer',docs+'CinemachinePositionComposer.html'],
    drag:['Godot · Camera2D drag margins and limits',godot+'classes/class_camera2d.html'],
    lerp:['Rory Driscoll · Frame rate independent damping','https://www.rorydriscoll.com/2016/03/07/frame-rate-independent-damping-using-lerp/'],
    springs:['Daniel Holden · Spring motion and damping ratios','https://theorangeduck.com/page/spring-roll-call'],
    steps:['Glenn Fiedler · Fixed updates and interpolation','https://gafferongames.com/post/fix_your_timestep/'],
    reset:['Godot · Resetting interpolation after a teleport',godot+'tutorials/physics/interpolation/using_physics_interpolation.html']
  };
  const pace=C.pace='Route scale/65 125 5/%/Stretch the run without changing the timing of stops and turns.';
  const half=C.half='Half-life/50 500 25/ ms/Time to halve the remaining error to a stationary goal.';
  const clock='Sample rate/5 60 5/ Hz/Change how often the recorded position is sampled. Playback stays at 60 ticks per second.';
  const teach=C.sideLesson=study=>C.add({...study,system:C.lateral[study.id]});
  teach({
    id:'window',group:'Horizontal framing',question:'How can the player take a few steps without moving the whole background?',
    selector:'Follow rule',controls:['Quiet width/5 60 5/%/Width of the inner band relative to the frame.',half,pace],
    defaults:[30,275,100],
    inactive:v=>v[0]===0?{2:'The view follows the edge immediately.'}:{},
    links:[src.keren,src.composer,src.drag],
    heading:'Give the player room before scrolling',
    evidence:'Keren describes the camera window in side-scrollers. Cinemachine distinguishes a quiet zone from absolute limits. Here, 30% of a 16-unit window gives 2.4 units of travel on either side of center. Only the hard-limit version caps the damped error another 1.6 units out. The band follows the view.',
    experiment:'At Cruise, compare all three. Widen the band and increase the half-life. In the hard-limit version the player marker must stop at the amber boundary.',
    check:'Walk in both directions. Measure how far the target can move before scrolling starts, then test a sprint, a sudden reversal and a step larger than the frame.',
    rows:[
      ['dead-zone','Camera dead zone','Small steps leave the horizon still. When the courier reaches the shaded edge, the view moves just enough to keep them inside.',
        'The player can end up near one side with very little advance warning of the next obstacle.',
        'Watch where the boots meet the dashed line. Stop, then reverse to see the free travel.',
        'Add a horizontal dead zone around the player. Keep vertical follow and movement unchanged. Verify zero scroll inside and minimal correction at either edge.'],
      ['soft-zone','Damped edge follow','The camera eases toward the nearest edge of the quiet band. The background starts more gently because speed grows with the excess distance.',
        'Fast movement can outrun the camera. A broad band and long half-life make this especially visible.',
        'Watch the courier escape the band while the background accelerates.',
        'Damp the excess offset beyond the horizontal dead zone. Preserve its width. Test a sprint to measure empty space remaining ahead.'],
      ['hard-limits','Outer framing limits','An outer boundary catches the courier when the damped response falls behind. This leaves a predictable amount of space before the edge of the screen.',
        'A fast enough dash will force an abrupt camera correction at the outer boundary.',
        'At Cruise, raise Half-life and compare the inner dashes with the amber lines.',
        'Keep the gentle follow inside a second pair of hard screen bounds. Preserve the inner band and verify the largest dash still leaves forward visibility.']
    ]
  });
  teach({
    id:'offset',group:'Seeing ahead',question:'Why does my view snap back toward the player every time I stop?',
    selector:'Lead source',controls:['Lead distance/5 45 5/ tenths of a unit/Forward offset at seven scene units per second.',half,pace],
    defaults:[25,175,100],inactive:v=>v[0]!==2?{2:'Only filtered speed has a running history.'}:{},
    links:[src.keren,src.composer],
    heading:'Decide which signal reveals the path',
    evidence:'Facing remembers the last movement direction. Velocity reflects actual travel and drops to zero at a stop. A forecast multiplies velocity by a time horizon. In this example that horizon is the chosen lead in units divided by seven. The filter smooths velocity before prediction. Cinemachine warns that lookahead can amplify noisy motion.',
    experiment:'Jump to Stop, then Turn. Switch from facing to velocity, then filtered velocity. During a direction change, check which way the ring still points.',
    check:'Stop, turn on the spot, reverse while sliding and run at two speeds. Inspect the lead source and the horizontal screen space ahead at each event.',
    rows:[
      ['facing-lead','Facing-based lead','A point ahead of the last facing direction stays put while the player waits. The camera can keep a doorway visible during a pause.',
        'A tiny input that flips the facing sign can throw the view to the opposite side.',
        'At Stop, look for the ring away from the motionless courier.',
        'Place the look target ahead of the last deliberate facing direction. Keep it through idle. Test stops and turns without moving the actor.'],
      ['velocity-lead','Velocity lookahead','Faster travel pushes the look point farther ahead. Slowing to a halt brings the player back to the middle.',
        'An abrupt stop removes the lead in a single frame. Sliding backward can also aim opposite the character’s gaze.',
        'Step across Stop. The gap between the courier and the ring vanishes.',
        'Predict the camera target from measured travel velocity. Preserve actual movement. Verify that doubling a steady speed doubles the lead before limits apply.'],
      ['filtered-lead','Smoothed prediction','A recent history of speed makes the forecast change gradually. A brief input interruption has less leverage over the frame.',
        'After a true reversal the view can keep looking the wrong way until the filter catches up.',
        'At Turn, reduce the half-life. Look for the frame where the ring passes the courier.',
        'Filter target velocity before projecting lookahead. Hold the forecast interval fixed. Measure how quickly the lead recovers after a reversal.']
    ]
  });
  teach({
    id:'turn',group:'Direction changes',question:'How do I stop a quick left tap from swinging the whole view around?',
    controls:['Facing offset/5 45 5/ tenths of a unit/Shift the aim point to the chosen side.','Commit time/100 500 25/ ms/The distance version converts time at six units per second.',pace],
    defaults:[25,300,100],inactive:v=>!v[0]?{2:'Immediate turns have no commitment test.'}:{},
    links:[src.keren,src.composer],
    heading:'Separate a correction from a change of plan',
    evidence:'Keren discusses delayed direction changes and edge-based lookahead. This drill compares two forms of hysteresis. One waits for opposite travel to persist. The other requires a displacement from the last extreme. A 300 ms setting corresponds to 1.8 units here. Neither criterion reads the human player’s intent.',
    experiment:'Scrub across the two brief taps and the longer turn. Change Route scale without changing the timestamps. Notice which test depends on speed.',
    check:'Replay a short correction, a slow turn and a fast turn. Confirm when the camera side changes, including during a pause before the commitment threshold.',
    rows:[
      ['instant-lead-flip','Instant lead reversal','The instant a movement sample changes sign, the look point changes sides. Full forward space returns without a wait.',
        'Small corrections can cause large back-and-forth shifts.',
        'Use Tap and Tap again. Compare the flat platform with the jumps in the mint trace.',
        'Switch the forward camera offset on the first opposite motion sample. Keep its distance fixed and inspect a run of rapid taps.'],
      ['turn-delay','Direction hold time','The current camera side survives a short reversal. A longer change passes the timer and turns the view.',
        'A fast genuine turn travels farther before the same waiting time expires.',
        'Inspect Turn, then Commit. The actor can face left before the camera does.',
        'Require sustained opposite motion before changing lead direction. Preserve movement responsiveness. Verify short taps keep the view and sustained motion turns it.'],
      ['turn-distance','Distance hysteresis','The courier must retreat a set distance from the last extreme before the view flips. Faster turns pass the test sooner.',
        'Slow movement near a ledge can leave the camera facing away from the new direction for a long time.',
        'At Turn, raise Route scale. The reversal distance stays fixed as the crossing moves earlier.',
        'Switch lead after a measured retreat from the last directional extreme. Keep lead magnitude fixed. Verify slow and fast reversals cross at the same displacement.']
    ]
  });
  teach({
    id:'stop',group:'Recentering',question:'Why does my character stay stuck near the edge after I release the controls?',
    controls:['Maximum drift/10 48 2/ tenths of a unit/Cap the allowed distance from the center.',half,pace],
    defaults:[32,225,100],links:[src.keren,src.lerp],
    heading:'Choose when the frame should settle',
    evidence:'Keren describes window drift and methods for restoring an anchor. Here all modes enforce the same maximum drift first. An exponential pull then runs continuously, after 200 ms of rest, or during travel alone. These timing choices isolate the trigger from the response curve.',
    experiment:'Pause at Wait. Step forward. See which background keeps moving after the courier has stopped. Compare a larger drift cap on the final run.',
    check:'Measure the offset at rest and after restarting. Repeat with a short hesitation and a full stop to verify exactly when correction begins and ends.',
    rows:[
      ['constant-recenter','Continuous recentering','Pulling toward the actor every tick lets the view settle even after small movements inside the limit.',
        'Every small positional change can move the background.',
        'Follow the green trace during the two pauses.',
        'Ease the view back toward the player every update while enforcing a maximum drift. Verify convergence after a short step.'],
      ['idle-recenter','Idle recentering','A brief pause is ignored. Once the courier stays still, the view restores space on both sides.',
        'A player who stops to line up a jump may see landmarks shift under them.',
        'At Pause the camera has only just started moving. At Wait the gap is smaller.',
        'Delay recentering until the player has remained idle. Preserve the running window and check a tap releases without a correction.'],
      ['motion-recenter','Recenter during motion','The frame corrects itself as the player travels and freezes on release. The player can study a still scene.',
        'Stopping with the character off-center leaves the view biased until movement resumes.',
        'Step through Wait and watch how the gap holds during a full stop.',
        'Recenter only during movement. Keep the drift ceiling unchanged. Confirm that stopping also freezes the view.']
    ]
  });

  teach({
    id:'chase',group:'Follow response',question:'Should a camera catch up at a steady speed or slow down as it gets closer?',
    controls:['Response time/10 45 5/ hundredths of a second/One interval sets the maximum step or halves a stationary error.',pace],defaults:[20,100],
    links:[src.lerp,[ 'Unity · MoveTowards',unity+'Vector3.MoveTowards.html']],
    heading:'A speed limit and a half-life answer different questions',
    evidence:'A fixed-speed chase moves at most one step toward the goal. Here that speed is 1.05 units per response interval. The exponential chase halves a stationary error in one such interval. A hybrid also caps each step at 5.5 units per second. Those constants are illustrative and can let the actor escape.',
    experiment:'At Stop compare how the camera closes the last few units. Double the response time. Check what happens when the avatar can move faster than the limit.',
    check:'Use small and large position steps. Plot error over time. Check the maximum camera speed, the last frame before settling and the behavior after the target reverses.',
    rows:[
      ['speed-follow','Constant-speed chase','Covering the same distance per tick keeps camera speed predictable, then stops exactly when the remaining gap fits in one step.',
        'A target traveling faster than the chase speed accumulates an ever larger lead.',
        'At Stop, watch the straight section of the green line until it meets the target.',
        'Advance the camera toward its target at a capped constant speed. Preserve the target path. Verify the last step never passes the goal.'],
      ['exponential-follow','Half-life damping','A large gap produces a quick correction. Small errors decay more slowly, so the view eases into a stop.',
        'An exponentially shrinking gap need not reach exactly zero. A large warp can also produce a very high first speed.',
        'Step through the long pause. The remaining distance halves in each response interval.',
        'Follow with an elapsed-time exponential damper. Retain the framing offset. Measure the error after one and two half-lives on a stationary step.'],
      ['capped-follow','Speed-limited damping','The cap limits sudden long moves. Inside that speed limit the camera uses exponential damping to settle.',
        'The cap can keep the view behind the player after an unusually long sprint.',
        'At the default setting compare the nearly straight approach with the curve near the end.',
        'Cap the displacement of an exponential camera step. Keep the existing near-target half-life. Verify the speed ceiling through a dash.']
    ]
  });
  teach({
    id:'spring',group:'Spring response',question:'Why does the view sway past the player after a sudden stop?',
    controls:['Natural frequency/6 32 2/ tenths Hz/Standstill response frequency before damping.',pace],defaults:[14,100],
    links:[src.springs],
    heading:'Measure a spring after the target stops',
    evidence:'The state includes velocity. Following Holden’s damping regimes, the lab solves the damped oscillator for a target held over each tick. The natural angular frequency is 2π times frequency in hertz. The model uses ratios 0.31, 1 and 1.85. It does not impose a separate speed cap.',
    experiment:'At Stop, follow the mint curve over the gold one. Step through its peak. Increase frequency and repeat with the same damping ratio.',
    check:'Record target, view and camera velocity for a step from rest and a moving stop. Inspect peak overshoot, settling time and stored velocity on interruption.',
    rows:[
      ['underdamped-follow','Underdamped spring','Stored velocity carries the camera through the target. A restoring force draws it back, producing progressively smaller swings.',
        'Alternating corrections can make stable platforms appear to sway.',
        'Step past Stop. Look for mint crossing gold and returning.',
        'Use an underdamped spring on camera position. Keep the original tracking path and measure the first overshoot and decay after a stop.'],
      ['critical-follow','Critically damped spring','At the critical ratio a step from rest settles without oscillation at the boundary between ringing and slower return.',
        'If the camera already has velocity, crossing a moving or suddenly changed goal is still possible.',
        'Compare how smoothly speed approaches zero at the end of the run.',
        'Use a critically damped tracking spring at the chosen natural frequency. Check a step from rest for overshoot and separately test an abrupt reversal.'],
      ['overdamped-follow','Overdamped spring','Extra damping resists movement so strongly that the camera returns slowly to the target without repeated oscillation.',
        'High damping can increase tracking error during long fast moves.',
        'Compare the space between the lines during Cruise at the same frequency.',
        'Raise the spring damping ratio above one. Hold the natural frequency fixed and measure the extra lag during sustained travel.']
    ]
  });
  teach({
    id:'clock',group:'Frame-rate sensitivity',question:'Why does smoothing feel slower at a lower frame rate?',
    controls:[clock,'Blend at 60 Hz/4 40 2/%/Fraction of the remaining gap removed by one 60 Hz step.',pace],defaults:[15,14,100],
    links:[src.lerp,src.steps],
    heading:'Give the blend fraction a time unit',
    evidence:'Driscoll derives exponential decay using elapsed time. If a blend removes fraction k at 60 Hz, a sample interval of d seconds should retain (1 − k) raised to 60d of a fixed error. Sampling a moving target less often still loses information. This emulates the camera update rate while the display clock stays fixed.',
    experiment:'Set Sample rate to 60 Hz. Both rules agree. Lower it to 15 Hz. Look for larger lag with the fixed fraction and steps in both traces.',
    check:'Compare 15, 30 and 60 updates per second with the same route. For a stationary goal reached from the same initial gap, verify equal-time decay across rates.',
    rows:[
      ['per-frame-blend','Fixed fraction per tick','Every sample removes the same share of the gap. A lower sampling rate therefore leaves more error after a second.',
        'Settings chosen at one frame rate can feel very different under load.',
        'Lower Sample rate and inspect the vertical gap at Cruise.',
        'Expose the fixed-per-tick follow fraction for a diagnostic. Replay a fixed route at multiple tick rates and measure the change in lag.'],
      ['time-correct-blend','Time-corrected blend','Elapsed time changes the per-step fraction so fewer steps can still remove the intended share of a fixed gap.',
        'A lower sample rate still makes moving input appear stair-stepped.',
        'Compare 15 and 60 Hz. The steps grow, but the larger time penalty from the fixed fraction shrinks.',
        'Convert the 60 Hz camera blend into exponential decay per elapsed second. Keep nominal response unchanged. Verify decay from a fixed gap at three tick rates.']
    ]
  });
  teach({
    id:'sync',group:'Between simulation ticks',question:'Why does the world judder while the player sprite looks smooth?',
    controls:[clock,pace],defaults:[15,100],
    links:[src.steps,['Godot · Physics and rendering clocks',godot+'tutorials/physics/interpolation/physics_interpolation_introduction.html']],
    heading:'Separate the simulation clock from the picture',
    evidence:'Fiedler describes blending the two most recent simulation states with the fraction of a step accumulated since the latest state. This costs one tick of history. Projecting the last difference forward avoids that delay while the motion stays linear. Only the camera reads samples here. The courier uses a continuous reference path.',
    experiment:'Set 10 Hz. Scrub one frame at a time near Stop. Compare a held sample, a trailing interpolation and a projection that keeps moving into the pause.',
    check:'Compare movement, sudden stops and reversals at mismatched simulation and rendering rates. Check both the world motion and the player’s screen displacement.',
    rows:[
      ['hold-sample','Hold the last camera sample','Reusing the newest simulation sample holds the world still between updates. The next update shifts it in a single jump.',
        'A smoothly drawn player can drift against scenery that advances in steps.',
        'Scrub Between ticks. The mint line makes small shelves.',
        'Show a last-sample follow mode for diagnosis. Keep player rendering independent and measure screen jumps at a lower simulation frequency.'],
      ['camera-interpolation','Interpolate camera samples','Blending between the last two samples spreads each position change across display frames.',
        'The camera trails a steady target by one simulation interval. Teleports need a history reset.',
        'Compare the parallel lines during a steady run. At Stop the camera arrives late.',
        'Interpolate between neighboring stored camera states using the simulation remainder. Retain the step rate. Check one-tick delay and reset history on cuts.'],
      ['camera-extrapolation','Extrapolate the last velocity','Projecting the last observed displacement forward follows constant speed without waiting for another sample.',
        'A reversal or impact makes that prediction wrong until a new sample arrives.',
        'Compare the traces just after Reverse. The camera can continue beyond a stop.',
        'Predict the camera pose from the last two simulation samples. Cap the prediction horizon at one tick. Test constant speed, a hard stop and a reversal.']
    ]
  });
  teach({
    id:'order',group:'Update order',question:'Why is a camera with no smoothing still one step behind?',
    controls:[clock,pace],defaults:[15,100],
    links:[['Unity · LateUpdate and following a target',unity+'MonoBehaviour.LateUpdate.html'],src.steps],
    heading:'Follow a pose after it has been written',
    evidence:'Unity gives a follow camera as a use for LateUpdate. Scheduling depends on the system that actually writes the final pose. This example holds both actor and camera outputs for one sample period. The difference is which pose the camera reads during that update.',
    experiment:'Scrub across Cruise at 10 Hz. If the camera samples first, the center guide and the courier separate by one movement step. Switching the order removes that gap.',
    check:'Log the actor pose version and camera input version per frame. Confirm the intended order when animation, physics and correction systems all write transforms.',
    rows:[
      ['stale-pose','Reading a stale pose','A camera that runs first sees the actor’s previous position. The displayed step then contains two different moments.',
        'At a standstill the error disappears and can hide the scheduling problem.',
        'During Cruise, compare the pixel error with a frame late in the pause.',
        'Instrument camera reads before the actor update. Keep smoothing disabled. Check for a one-step separation between rendered actor and camera.'],
      ['late-follow','Post-movement sampling','Reading the actor after movement gives the camera the same pose that will be drawn. The player stays on the center mark.',
        'This removes an ordering error. It cannot fill in movement missing between slow simulation steps.',
        'At low Sample rate the world still jumps, but the courier stays centered.',
        'Schedule the camera after the last relevant transform writer. Keep simulation rate fixed and verify the sampled and rendered pose IDs match.']
    ]
  });
  teach({
    id:'warp',group:'Teleport recovery',question:'How do I stop the camera flying across empty space after a teleport?',
    controls:['Portal gap/4 18 1/ u/Horizontal change in the courier’s world position.',half],defaults:[12,400],
    links:[src.reset,['Unity · Target warp notification','https://docs.unity3d.com/ja/Packages/com.unity.cinemachine%402.6/api/Cinemachine.ICinemachineCamera.OnTargetObjectWarped.html']],
    heading:'A discontinuity needs an explicit policy',
    evidence:'A warp changes where the actor is in a single tick. Godot describes resetting interpolation after teleportation. Cinemachine provides a warp notification with a displacement. This lab applies those ideas to a camera with one stored position. A real rig may also carry aim, velocity and obstruction history.',
    experiment:'Compare the frame Before and Warp. Inspect the offset before teleporting. Reset removes the old offset. Shifting history applies the ordinary follow update to the previous offset.',
    check:'Teleport with a nonzero follow offset. Compare the first frames on each side and after a second warp. Check stale obstacle, velocity and prediction history.',
    rows:[
      ['warp-catchup','Damping across a warp','A regular follow filter treats a teleport as a sudden large error. The view sweeps across the gap to catch up.',
        'Intermediate scenery can appear for a transition meant to be instant. The actor can leave the frame.',
        'At Warp the gold line jumps while the mint one starts a long curve.',
        'Expose normal damping across a teleport as a comparison. Hold velocity constant and measure how long the actor stays outside the frame.'],
      ['warp-reset','Snap and clear history','Replacing the stored camera position with the destination skips the intervening space.',
        'The old screen offset disappears. A running target starts building its usual lag again.',
        'At Warp, the two positions coincide before separating again.',
        'Reset the follow history to the destination on teleport. Preserve movement after arrival. Verify the very first destination frame is centered.'],
      ['warp-rebase','Shift the camera history','Translating the view by the portal displacement preserves the framing it had on entry.',
        'A different exit orientation also needs a rotation. A narrow exit may require a new visibility check.',
        'Compare Before with Warp. The courier keeps nearly the same spot in the picture.',
        'Apply the teleport displacement to the camera and its history. Preserve the relative follow offset. Compare screen position on entry and exit.']
    ]
  });
})();
