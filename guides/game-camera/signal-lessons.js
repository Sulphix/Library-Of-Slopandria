(() => {
  'use strict';
  const C=window.guide.camera, cm=C.cinemachine, add=C.rigLesson;
  const shake=['Epic · Camera shake patterns and single-instance playback','https://dev.epicgames.com/documentation/en-us/unreal-engine/camera-shakes-in-unreal-engine'];
  const sender=cm('Impulse Source','ImpulseSource');
  const listener=cm('Impulse Listener','ImpulseListener');
  const strength='Strength/0 100 5/%/Scale the received motion. Set it to zero to switch off the effect.';
  const rate='Oscillation/10 45 1/ tenths Hz/Number of cycles per second inside a short fading envelope.';
  add({
    id:'pulse',group:'Impact motion',question:'How can a hit feel different if I move the camera, tilt it or change the lens?',
    selector:'Shake channel',controls:[strength,rate],defaults:[70,24],
    links:[shake,C.sources.access],
    heading:'Separate translation, rotation and lens changes',
    evidence:'Epic exposes separate location, rotation and field-of-view channels. Xbox guidance encourages control over camera motion. Here two sine bursts start 300 ms apart. Each fades to zero over a second using a squared falloff. The traces show normalized drives. One full unit moves the camera 0.2 units, offsets its aim by 0.2 units, or changes the vertical lens angle by 5°. The three effects need separate comfort checks.',
    experiment:'Pause on Hit. Watch the courier against the distant buildings as you switch channels. Set Strength to zero. The gold signal still arrives while the displayed scene stays steady.',
    check:'Replay a single impact and a burst. Confirm the selected property settles at its exact previous value. Verify that disabling motion leaves the original controls and event feedback usable.',
    rows:[
      ['positional-impulse','Positional shake','Sliding the viewpoint sideways shifts near objects farther across the screen than distant ones. The depth change makes a hit feel physical.',
        'A shift near a wall can put the eye inside it. Close objects can also cover the target.',
        'At Hit, watch the courier slide past the buildings while the crosshair stays fixed.',
        'Apply an optional, short translation to the view after following. Preserve yaw and lens. Verify clearance near a wall and zero residual offset after repeated impacts.'],
      ['angular-impulse','Rotational shake','Turning the view in place sweeps both the distant skyline and the courier past the center. The camera base stays where it was.',
        'A small angular change can knock a distant target out of a narrow sight. Aim-sensitive views need a cancellation or reduction option.',
        'Compare Yaw with the fixed mint camera dot. Look for the skyline moving with the courier.',
        'Add a brief optional yaw impulse to the view. Keep the camera base and gameplay aim unchanged. Check distant targets at normal and magnified settings.'],
      ['lens-impulse','Field-of-view kick','Briefly widening and narrowing the lens pushes the edges inward and outward around the same aim direction.',
        'Repeated changes can make the view pulse unpleasantly. Offer an off setting and another readable impact cue.',
        'At Overlap, watch the buildings near the edges. The center stays on the same point.',
        'Drive a small reversible lens change from the impact signal. Preserve the active lens setting and target. Test a zoom during the effect and verify the off setting removes all lens motion.']
    ]
  });
  add({
    id:'distance',group:'Local and traveling impulses',question:'Why does a distant event shake the screen just as much and just as soon as a nearby one?',
    selector:'Propagation',controls:['Source distance/10 120 5/ tenths of a unit/Ground distance from the courier to the blue drone.',strength,'Falloff range/3 16 1/ u/Distance at which the local signal falls to zero.'],
    defaults:[50,70,10],inactive:v=>v[0]?{}:{3:'Global delivery ignores distance.'},
    links:[sender,listener,C.sources.access],
    heading:'Set the strength and arrival time independently',
    evidence:'Cinemachine’s impulse source can apply distance falloff and finite propagation speed. A listener applies the signal. This example measures horizontal distance from the courier to a blue drone. Local gain falls linearly from one at the origin to zero at the chosen range. A traveling pulse covers ten scene units per second. These are demonstration choices.',
    experiment:'At Immediate, switch between the two local rules, then jump to Travel. Move the drone beyond Falloff range and look for the flat received trace. The gold source fires at one second in every case.',
    check:'Test an event beside the listener, midway to the cutoff and beyond it. Measure the first arrival and peak independently. Verify the effect vanishes at zero strength.',
    rows:[
      ['global-impulse','Global impulse','Every listener gets the same event at the same instant. That makes a shared, scene-wide cue easy to synchronize.',
        'A faraway event can feel as close as one beside the player. A private event can leak into the wrong view.',
        'Change Source distance. The blue drone moves while the two traces retain their timing and amplitude.',
        'Send the scene-wide event to the intended cameras at a common time. Preserve local strength preferences. Move one listener away and verify equal timing and unchanged gain.'],
      ['distance-attenuation','Impulse attenuation','Scaling the motion by distance makes a nearby source feel stronger. The immediate start keeps input feedback prompt.',
        'Distance alone treats solid walls and open space alike. An abrupt cutoff curve can make small listener movements audible or visible.',
        'Halve the source distance. Compare Gain and the first crest with the immediate global version.',
        'Attenuate shake by horizontal distance from the player to the event. Preserve onset and duration. Verify continuous decay to zero at the boundary and no motion beyond it.'],
      ['traveling-impulse','Impulse propagation delay','A finite travel speed separates the visible event from the felt vibration. Each extra unit adds the same delay.',
        'Late vibration can be mistaken for a second event. Keep immediate interaction feedback independent of distant effects.',
        'At Travel the mint peak arrives later. Increase Source distance by one unit and look for a tenth of a second of extra delay.',
        'Delay received vibration by distance divided by travel speed. Preserve the existing falloff. Log onset at two ranges and test that a late pulse cannot survive a scene change.']
    ]
  });
  add({
    id:'layer',group:'Overlapping events',question:'Why does a burst of impacts produce more camera motion than I expected?',
    selector:'Event policy',controls:['Hit spacing/100 600 20/ ms/Time between the first and second wave.',strength,rate],
    defaults:[300,70,25],links:[shake,listener,C.sources.access],
    heading:'Decide which events share the view',
    evidence:'Epic describes restarting a single instance of a shake. Cinemachine listeners can filter impulse channels. This replay treats two fixed pulses as two candidate channels. The second has 86% of the first amplitude. The gold line adds both before filtering. The mint line shows the listener output. A restarted wave begins at zero, even if the previous one was still moving.',
    experiment:'Set Oscillation to 2.5 Hz. Compare spacings of 200 and 400 ms at Together. The same amplitudes oppose or reinforce each other. Then inspect the moment of replacement with Step.',
    check:'Replay closely spaced events out of phase and in phase. Verify which offsets combine, which tails remain and whether an excluded source can affect the camera.',
    rows:[
      ['additive-shake','Additive impulses','Summing the waves preserves both events. Two crests can reinforce one another while opposite phases partly cancel.',
        'A setting that works for one event can produce much larger peaks during a burst. Measure the combined motion and provide a cap or reduced-motion option.',
        'At Together, move Hit spacing by half a cycle. Watch the new crest grow or shrink.',
        'Superpose the active impact waves. Keep each event’s envelope and phase. Check the peak of simultaneous hits, the reduced-motion setting and the return to rest.'],
      ['restart-shake','Single-instance restart','A new event replaces the unfinished pulse. Each hit gets a fresh attack without accumulating offsets from every earlier one.',
        'Restarting while the view is displaced can cause a step at the join. A short crossfade can soften it.',
        'Choose Second. Compare the mint line one frame later with the remaining gold tail.',
        'Restart one camera effect on retrigger. Preserve event timing and gain. Check the join at a crest and a zero crossing and remove any visible jump.'],
      ['impulse-filter','Impulse channel mask','The listener ignores the second source. Each player or camera can opt into just the events relevant to its view.',
        'Filtering can hide critical feedback when an event is assigned to the wrong channel. Keep a separate cue for essential information.',
        'Move Hit spacing. The unfiltered gold wave changes while the mint wave follows only the first hit.',
        'Separate the two impact sources by channel and subscribe each camera explicitly. Preserve both events in gameplay. Trigger them together and verify each camera accepts only its assigned motion.']
    ]
  });
  add({
    id:'aim',group:'Stabilizing a reticle',question:'How do I keep a distant target under the crosshair while the camera sways?',
    selector:'Aim correction',controls:['Sway width/0 60 2/ hundredths of a unit/Peak lateral displacement of the viewpoint.','Target depth/1 8 1/ u/Distance of the blue drone behind the yard origin.','Sway rate/120 300 5/ hundredths of a radian per second/Speed of the side-to-side oscillation.'],
    defaults:[38,5,205],links:[cm('Third Person Aim','ThirdPersonAim'),C.sources.access],
    heading:'Center a point at the right depth',
    evidence:'Cinemachine’s Third Person Aim can stabilize the center despite camera noise. Here a known drone position replaces a world hit test. Each tick moves the eye sideways. The three rules keep the original direction, rotate to the original target or rotate to a guessed point 5.4 units along the old ray. Reticle error measures horizontal drift as a percentage of the entire frame width.',
    experiment:'Pause at Sway with the drone at maximum depth. Compare the raw gold error with the mint result. Try the nearest depth, then remove sway completely. The courier can move even while the drone remains centered.',
    check:'Try near and distant points, then a background miss. Confirm which point stays centered, measure residual error and keep collision, input and gameplay aim consistent.',
    rows:[
      ['aim-drift','Uncorrected aim drift','Moving the eye and the aim point together keeps the viewing direction constant. The fixed drone then slides across the reticle through parallax.',
        'A fixed crosshair can suggest a different selection point from the one used by the game. The disagreement grows at close range.',
        'Increase Sway width. Compare drone drift at the nearest and farthest settings.',
        'Demonstrate uncorrected translation with a fixed viewing direction. Preserve the original aim target. Measure horizontal reticle error at both ends of a lateral sweep.'],
      ['reticle-stabilization','Target-point stabilization','Turning the displaced camera back toward the same world point puts that point at the center again. Nearer scenery still moves.',
        'A change in the selected surface can jump the aim point to a different depth. Define what to do on a miss or a foreground obstruction.',
        'Keep Sway width high. The mint error stays at zero while the courier moves beneath the blue drone.',
        'Keep the pre-sway target under the reticle by recomputing the camera orientation after translation. Preserve the base input ray. Check near and far targets at maximum sway.'],
      ['aim-convergence','Fixed convergence depth','A point along the original view ray provides an aim reference when the scene supplies no hit. The view stays correct at that chosen depth.',
        'The guessed distance can overcorrect a farther target and reverse the drift. Nearby objects need their own depth.',
        'At Sway, compare the signs of the raw and corrected errors with Target depth high.',
        'Use a documented convergence distance when the original aim ray misses. Preserve the base ray. Test a visible target at that depth and measure signed residuals beyond it.']
    ]
  });
})();
