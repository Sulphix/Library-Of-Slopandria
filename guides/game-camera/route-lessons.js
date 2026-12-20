(() => {
  'use strict';
  const C=window.guide.camera;
  const {pace,half,sideLesson:add,sources:src}=C;
  const jump='Arc lift/10 40 2/ tenths of a unit/Height above the line joining the two platforms at mid-flight.';
  const far='Separation/60 220 10/ tenths of a unit/Maximum horizontal distance between the courier and the drone.';
  const group=['Unity · Target groups and weights',src.docs+'CinemachineTargetGroup.html'];
  const fit=['Unity · Group Framing',src.docs+'CinemachineGroupFraming.html'];
  const parallax=['Godot · 2D parallax',src.godot+'tutorials/2d/2d_parallax.html'];
  const confine=['Unity · 2D camera confinement',src.docs+'CinemachineConfiner2D.html'];
  add({
    id:'vertical',group:'Platform jumps',question:'How do I keep the horizon still when the character hops in place?',
    controls:[jump,half],defaults:[22,125],links:[src.keren,src.drag],
    heading:'Follow a contact or follow the feet',
    evidence:'Keren describes platform snapping, where a landing can reset vertical framing. These examples apply one damper to three different target signals. The vertical trace subtracts the same 1.6-unit rise above the ground from every camera. The last jump drops 3.5 units.',
    experiment:'At Hop, compare following feet with remembering the last platform. At Drop, see which one hides the lower route. Then switch to downward tracking and watch the descent.',
    check:'Replay a level hop, an upward transfer, a long fall and a missed jump. Verify when the vertical anchor changes and whether the landing patch is visible in time.',
    rows:[
      ['vertical-follow','Continuous vertical follow','A camera that tracks foot height keeps the character near the same row of pixels as they rise or fall.',
        'Frequent jumps move the entire background even when the path returns to the same height.',
        'Watch the center of the mint trace rise and fall through Hop.',
        'Track the player’s foot height with vertical damping. Preserve horizontal travel. Check that the player remains visible at the apex and on landing.'],
      ['platform-anchor','Platform anchoring','Remembering the last grounded height keeps level jumps from bobbing the view. A landing supplies a new reference.',
        'The camera can hold too high when the player drops to a lower floor.',
        'Watch the last takeoff line stay put through Hop. Check how much of the lower platform is visible at Drop.',
        'Anchor the view to the most recent grounded height. Preserve horizontal follow and update on confirmed contact. Verify complete stillness during a level hop.'],
      ['fall-follow','Downward-only air tracking','Keeping the old anchor on ascent and following below it on descent reveals a lower floor before contact.',
        'A tall upward jump can still leave the top of the frame. A gentle response may be too slow for a long fall.',
        'At Drop, step forward and watch the view base move before the feet reach the ground.',
        'Hold the vertical anchor through upward jumps and release it below takeoff height. Keep the landing response. Check that falling reveals the next safe floor.']
    ]
  });
  add({
    id:'axes',group:'Vertical windows',question:'How do I reveal a lower platform earlier without tracking every small jump?',
    controls:['Free travel/10 38 2/ tenths of a unit/Distance from the foot anchor to an unmodified edge.',jump],
    defaults:[24,24],links:[src.drag,src.keren],
    heading:'The first boundary reached determines the scroll',
    evidence:'Godot provides independent drag margins on each side. In this example the feet stay between two horizontal lines. A shorter margin in one direction is 45% of the normal allowance. Unlike a landing rule, the view has no ground-contact memory.',
    experiment:'Watch Ascent and Drop with Free travel set to 2.4 units. Compare when the boots first touch an edge. Then raise the jump and repeat.',
    check:'Mark the top and bottom movement thresholds. Record the first camera correction on ascent and descent, and verify that motion strictly inside the window does not scroll.',
    rows:[
      ['vertical-window','Symmetric vertical window','A vertical band gives a jump room to play out before the camera moves. Either edge can pull the view along.',
        'After the jump the player may finish at a different screen height from where they started.',
        'Follow the boots between the two dashed horizontal guides.',
        'Add a symmetric vertical window around the foot anchor. Keep the route unchanged. Verify that a small jump fits inside the window.'],
      ['lower-threshold','Early downward scroll','A shorter lower margin starts the camera descending after a smaller drop. More of the route below becomes visible.',
        'Stepping off even a small curb can now move the horizon.',
        'At Drop, compare the height of the landing platform with the symmetric window.',
        'Shorten only the lower vertical allowance. Keep upward framing fixed. Verify the descent begins revealing the next platform earlier.'],
      ['upper-threshold','Early upward scroll','A shorter upper margin pulls the view upward sooner, leaving room to see what the character is jumping toward.',
        'The landing surface below can disappear from the bottom of the frame.',
        'At Ascent, check which upper threshold the boots have already crossed.',
        'Tighten the upper camera margin to reveal overhead platforms. Preserve the lower allowance. Inspect a tall leap and the return to ground.']
    ]
  });
  add({
    id:'reveal',group:'Landing preview',question:'Can a jumping camera reveal where I will land before I start falling?',
    controls:[jump,'Prediction mix/20 100 5/%/How much of the anticipated height to include in the aim point.',half],defaults:[26,80,100],
    inactive:v=>v[0]===0?{2:'Holding the last anchor uses no forecast.'}:{},
    links:[src.keren,src.composer],
    heading:'Separate an authored destination from a motion estimate',
    evidence:'The level designer can supply an intended destination. A velocity estimate instead looks 0.23 seconds ahead and caps the change at 1.6 units here. This example uses scripted landings as known targets. An unscripted game would need a way to choose or reject a destination.',
    experiment:'At Ascent, see which aim ring points toward the next platform. During Hop, a known landing stays level. Velocity changes direction during that same jump.',
    check:'Compare an expected landing, an unexpected turn and a cancelled jump. Confirm that invalid targets release immediately and that the preview never changes player physics.',
    rows:[
      ['no-preview','Takeoff reference','The view treats the last contact height as the best available information until the next one arrives.',
        'Keeping a fixed reference provides no advance information about a change in elevation.',
        'During Drop, compare the ring with the height of the incoming platform.',
        'Use the takeoff level as a fallback while no landing can be predicted. Preserve movement. Verify that loss of a target cancels any speculative offset.'],
      ['landing-target','Landing-target framing','A known endpoint pulls the view toward the next floor before the courier arrives.',
        'If a player can cancel the jump or choose a different landing, an incorrect destination can mislead them.',
        'Step through Drop and see the ring shift before the courier starts descending.',
        'Blend a confirmed landing height into the airborne shot. Preserve takeoff framing when the prediction is uncertain. Check a cancelled jump.'],
      ['air-lead','Vertical motion forecast','A projection from current vertical speed gives extra space in the direction the character is traveling.',
        'Upward speed can aim away from a lower landing. A change at the apex can produce an unwanted tilt.',
        'Compare the ring at the start and end of Hop. Its direction reverses as velocity changes.',
        'Use a bounded vertical velocity forecast to frame airborne movement. Preserve horizontal framing. Inspect the change of direction at the apex.']
    ]
  });
  add({
    id:'limits',group:'Edges of the level',question:'Why can I see empty space past the end of the map?',
    controls:['Right edge/18 26 1/ u/The edge of the art in world space.',half,'Route scale/95 110 5/%/Change how near the actor gets to the edge.'],
    defaults:[21,250,105],inactive:v=>v[0]===2?{}:{2:'Only the damped constraint takes time to settle.'},
    links:[confine,src.drag],
    heading:'Confine the screen footprint',
    evidence:'A visible frame has area. Unity’s 2D confiner accounts for the footprint and aspect ratio to derive a smaller allowed region. Here the frame spans 16 units, so its center must stop eight units before the painted edge. The striped strip is missing scenery.',
    experiment:'At Far side compare a center clamp with the viewport clamp. Move Right edge. A correctly confined camera should stop eight units before the striped area.',
    check:'Sweep both horizontal boundaries at each supported aspect ratio and zoom. Measure exposed background. Decide how to handle a room narrower than the view.',
    rows:[
      ['center-clamp','Clamping the camera point','Limiting only the camera’s center allows the level boundary to slide into the picture. The colored strip exposes how much coverage is missing.',
        'The view extends beyond its center on both sides, so this alone cannot keep all four edges inside a map.',
        'At Far side read the width of the striped region.',
        'Expose the current point-based camera bound and draw the viewport extent. Compare the screen edge to the level art before changing the clamp.'],
      ['viewport-clamp','Viewport-aware bounds','Subtracting half the view width from the right limit brings the screen edge to rest exactly at the end of the art.',
        'A fixed inset goes stale when view size changes. Complex rooms need more than two end stops.',
        'At Far side the courier advances toward the right while the view stays inside the level.',
        'Clamp camera center using the current viewport half-extents. Preserve world geometry and movement. Verify no exposed strip at narrow and wide aspect ratios.'],
      ['damped-limits','Damped boundary approach','Damping toward a legal target eases the final approach to the boundary. A stationary legal interval contains each intermediate step if the start is inside.',
        'If zoom suddenly changes the legal interval, smoothing alone can leave a previously legal camera outside it.',
        'Compare Boundary and Far side. The view slows before reaching its final legal position.',
        'Apply damping to a confined target. Preserve the footprint clamp. Check a sprint into the boundary and project the final view back inside after a zoom change.']
    ]
  });
  add({
    id:'rooms',group:'Room transitions',question:'How do I show the next room without following every step through a doorway?',
    controls:['Door position/7 9 1/ u/Location of the seam between two 16-unit rooms.','Transition/250 1000 50/ ms/Time to move between adjacent room centers.','Route scale/95 110 5/%/Change when the courier crosses the seam.'],
    defaults:[8,600,105],inactive:v=>v[0]===0?{2:'A cut has no travel duration.'}:{},
    links:[src.keren,['Unity · Camera blends',src.docs+'CinemachineBlending.html']],
    heading:'Change the active room at a crossing',
    evidence:'This two-room test selects a new center at the dotted doorway. A cut goes there immediately. Timed versions interpolate the centers, either at constant speed or with a cubic ease. The contiguous corridor is fully painted, so intermediate views can show both rooms.',
    experiment:'At Through, switch the transition law. Increase the duration. Inspect what is visible either side of the door halfway through a move.',
    check:'Record both crossing directions, then reverse during a transition. Confirm the new move starts at the displayed pose and never exposes missing art.',
    rows:[
      ['room-cut','Doorway cut','The camera stays fixed until a crossing replaces the entire room. The new play space appears at once.',
        'The actor’s screen position jumps from one side to the other. The doorway needs a clear visual relationship across the cut.',
        'Scrub one frame across the seam and track the courier against the frame edges.',
        'Swap fixed room cameras on doorway crossing. Preserve travel direction. Verify the courier is identifiable immediately before and after the cut.'],
      ['room-scroll','Constant room scroll','A continuous move shows the distance and direction between rooms at a predictable speed.',
        'The start and stop have abrupt speed changes. Long scrolls can reveal an unsafe area outside a room.',
        'Watch the straight mint segment crossing the doorway.',
        'Slide between room centers at constant speed over the chosen duration. Preserve control during travel. Test an immediate return through the doorway.'],
      ['room-ease','Eased room scroll','Starting and ending with low speed makes it clear when the new room settles. The middle moves faster to keep the duration.',
        'An interrupted ease can still change velocity suddenly. Fast players can outrun the slow beginning.',
        'Compare the curve near Through with the straight scroll at the same duration.',
        'Ease a fixed-duration room transition at both ends. Retain the same centers and time. Measure starting and ending camera speed.']
    ]
  });
  add({
    id:'rails',group:'Rail tracking',question:'Why does a camera following a curved rail sometimes jump along it?',
    controls:['Rail lift/5 24 1/ tenths of a unit/Amplitude of the curved path.',pace],defaults:[18,100],
    links:[['Unity · Spline Dolly and nearest points',src.docs+'CinemachineSplineDolly.html'],src.keren],
    heading:'Pick a position along a path',
    evidence:'A rail constrains where the camera may travel. The position along it still needs a rule. Unity describes nearest-point and custom control, and warns about ambiguous nearest points. The demo samples a sine curve every 0.16 units for the nearest search, using a reference 1.6 units above the path floor.',
    experiment:'Increase Rail lift. Compare the top-down marker and mint trace. The nearest point can accelerate on curved sections even at constant horizontal player speed.',
    check:'Move along and across bends. Record distance along the rail, look for discontinuities and verify visibility at the speed limit in both directions.',
    rows:[
      ['rail-progress','Progress-driven rail','Using the actor’s horizontal progress as the rail parameter gives a predictable shot for each location.',
        'Equal horizontal steps can cover unequal path lengths on a steep segment.',
        'Trace the rising and falling camera center on the map while both horizontal curves coincide.',
        'Drive the rail from signed progress through the level. Preserve the authored path. Verify backtracking returns to the same pose at the same location.'],
      ['nearest-rail','Nearest rail point','The closest sampled point lets the camera respond to both the actor’s height and the curvature of the track.',
        'Two nearby parts of the rail can compete. A global nearest search can switch branches at a tiny change in position.',
        'Look for a jump or speed change in the mint trace near a rail bend.',
        'Find the nearest compatible rail point to a reference above the actor. Preserve framing. Test tight curves and nearby branches for abrupt jumps.'],
      ['limited-rail','Rate-limited rail progress','Limiting each update along the horizontal parameter smooths abrupt changes in requested progress.',
        'The rider can lag behind a fast target. A horizontal limit does not cap total speed on a steep rail.',
        'At Cruise, compare the camera marker with the courier’s path position.',
        'Limit horizontal rail progress per second. Keep the authored heights. Check accumulated lag in a sprint and recovery after the player stops.']
    ]
  });

  add({
    id:'group',group:'Two targets',question:'How can a companion influence framing without stealing the camera?',
    controls:['Drone share/10 90 5/%/Share of the horizontal position contributed by the drone.',far,pace],
    defaults:[25,110,100],inactive:v=>v[0]===2?{}:{1:'This rule has a fixed contribution from each target.'},
    links:[group,fit],
    heading:'The point you follow is a design decision',
    evidence:'Cinemachine offers a bounding-box center and a weighted average. For two equal horizontal point targets, the extent center is exactly halfway between them. The third option combines positions with a chosen weight. None of these rules changes the 16-unit view width.',
    experiment:'At Separate, compare a solo anchor, a midpoint and a 25% drone share. Move the weight toward 50% and observe where the two-target results agree.',
    check:'Swap left and right targets. Compare screen margins at equal weights and near-zero companion weight. Verify behavior when the companion is removed.',
    rows:[
      ['solo-priority','Single-target framing','A single owner keeps the familiar player position while a companion moves independently.',
        'An important partner can leave the frame when separation exceeds the available margin.',
        'At Separate, locate the teal dot on the map even if the drone is off screen.',
        'Keep the camera anchored to the primary player. Preserve the companion route and record the separation at which it first leaves the view.'],
      ['group-center','Group bounds center','The midpoint of the two outer positions distributes horizontal space equally around the pair.',
        'An isolated target pulls the framing even when it has little gameplay importance.',
        'Compare the space outside each character as they pass one another.',
        'Place the camera at the center of the group’s horizontal bounds. Preserve the current view width. Verify balanced margins on a two-player crossing.'],
      ['weighted-focus','Weighted target focus','An intermediate weight lets the drone pull the view toward a clue while keeping the main courier closer to center.',
        'A weighted average can still crop a low-weight target. It makes no promise about visibility.',
        'At Separate, move Drone share from 10% through 50% to 90%. The center shifts continuously.',
        'Combine the player and companion positions with explicit nonnegative weights. Preserve view size. Check 50% against the two-point midpoint.']
    ]
  });
  add({
    id:'fit',group:'Fitting the group',question:'Why does a shared camera zoom in and out every time the players cross?',
    controls:['Outside padding/5 40 5/ tenths of a unit/Extra world space on each side of the pair.',far,half,pace],
    defaults:[20,180,325,100],inactive:v=>v[0]===2?{}:{3:'Only the damped fit filters the view span.'},
    links:[fit,group],
    heading:'The required width can change faster than the zoom',
    evidence:'Orthographic framing can widen the view to keep a group visible. This horizontal test uses the center distance plus two 0.7-unit proxy radii and two padding allowances. An 11-unit minimum prevents unbounded enlargement at a crossing. The gold trace shows that request even for the fixed-width comparison.',
    experiment:'Go to Moving apart. Raise Separation. Inspect the requested width and compare the edge reserve in the damped and instant versions. At Cross, look for the minimum width.',
    check:'Test separating, joining, a sudden distant spawn and an aspect change. Measure the smallest screen margin during expansion and the largest actor scale at a crossing.',
    rows:[
      ['fixed-group-span','Fixed shared width','Keeping the same scale lets players judge distances consistently as their separation changes.',
        'The frame cannot fit an arbitrarily distant pair. The requested width can grow beyond what is displayed.',
        'At Widest, check the edge reserve and compare required span with the flat mint line.',
        'Hold orthographic width steady at the group midpoint. Preserve movement. Measure the separation where either target is cropped.'],
      ['group-fit','Instant group fit','Changing view width to the current group bounds plus padding keeps both proxies covered as the players move apart.',
        'Small changes in separation can continually resize the scenery unless a minimum width or tolerance absorbs them.',
        'Compare the size of the windmill at Widest and Cross. Look for the frame holding at 11 units.',
        'Fit the horizontal group extent plus margins and two target radii. Clamp the tightest view. Check edge reserve through separation and a crossing.'],
      ['damped-group-fit','Damped group zoom','Letting the visible span ease toward the requested span smooths scale changes as players move.',
        'Fast separation can outrun the zoom and crop a target. Extra padding or faster outward response may be needed.',
        'Look for mint falling below gold as the pair moves apart. Then observe the reverse when they approach.',
        'Damp changes in group framing while preserving the center and minimum width. Measure transient cropping and add an outward safety bound if needed.']
    ]
  });
  add({
    id:'split',group:'Local co-op views',question:'How do I stop split screen flashing on and off as players move apart?',
    controls:['Split distance/5 13 1/ u/Separate the views when horizontal spacing exceeds this value.',far,pace],defaults:[9,160,100],
    inactive:v=>v[0]?{}:{1:'Permanent split reserves each half for its owner.'},
    links:[['Unity · Per-player split screens','https://docs.unity3d.com/ja/Packages/com.unity.inputsystem%401.4/api/UnityEngine.InputSystem.PlayerInputManager.html'],['PH3 · Shared and divided co-op viewpoints','https://ph3at.github.io/posts/Ray-Coop-Camera/']],
    heading:'A second threshold remembers the current view',
    evidence:'Multiple cameras can give local players independent views. The drill uses a vertical divider and keeps a fixed screen side for each owner. Two thresholds are an illustrative stability policy. The views separate above the chosen distance and join again three units below it. A single threshold can chatter under noisy movement.',
    experiment:'Use Return, then Merge. With the default split distance, inspect the difference between a 9-unit and a 6-unit return threshold. At Cross, the courier keeps the left half in Permanent split.',
    check:'Move apart, then oscillate around the split distance before returning together. Count transitions and confirm each input stays associated with the same viewport.',
    rows:[
      ['permanent-split','Permanent split screen','Each player has a consistent view with an independent center, even when both occupy the same place.',
        'Each half loses horizontal context. Close players can see two almost identical pictures.',
        'At Cross compare the repeated scenery on each side of the divider.',
        'Give each local player a permanent half-width camera. Preserve input ownership at crossings and verify both players stay centered in their own views.'],
      ['distance-split','Distance-triggered split','A shared view becomes two personal views when separation exceeds a threshold. Crossing back immediately reunites them.',
        'Small movements across a single threshold can alternate layouts every frame.',
        'At Return, compare the gap with the horizontal split line.',
        'Switch between shared and divided views at a visible distance threshold. Preserve movement. Test crossings from both directions and count toggles near the threshold.'],
      ['split-hysteresis','Split and merge hysteresis','A lower merge distance keeps the views apart until the players have genuinely regrouped.',
        'Players may stay split longer than expected. A wide gap between thresholds can make the rule hard to infer.',
        'At Return the active threshold is lower. At Merge, see it rise after the shared view returns.',
        'Separate the split and merge thresholds. Preserve the split distance. Verify repeated small movements near it do not repeatedly change the layout.']
    ]
  });
  add({
    id:'progress',group:'Forward pressure',question:'How can a level keep moving forward when the player turns back?',
    controls:['Scroll speed/10 48 2/ tenths speed/Fixed world travel per second.','Backtrack allowance/5 45 5/ tenths of a unit/Maximum retreat behind the furthest recorded position.',pace,'Forward bias/0 30 5/ tenths of a unit/Shift the entire framing rule forward.'],
    defaults:[28,25,100,10],
    inactive:v=>({...v[0]&&{1:'Progress comes from the player.'},...v[0]!==2&&{2:'Only the bounded retreat allows a partial return.'}}),
    links:[src.keren,src.drag],
    heading:'The camera can remember the furthest point reached',
    evidence:'Automatic scrolling imposes a pace. One-sided scrolling records progress. The partial return here clamps the camera’s underlying target to a chosen distance behind the historical maximum. This demonstration never kills, pushes or teleports the actor if the view moves away.',
    experiment:'Go to Reverse, then scrub to the pause at 3.35 seconds. Compare the increasing, flat and descending segments. Turn Forward bias to zero to isolate the progress rule.',
    check:'Stop moving, retreat a long distance, then resume forward travel. Verify the designed retreat limit separately from collision and offscreen rules.',
    rows:[
      ['auto-scroll','Automatic scrolling','A time-driven view keeps moving regardless of player speed. The advancing frame makes the available route time-dependent.',
        'Without a catch-up or failure policy the character may disappear behind the frame.',
        'At the first stop, compare the moving view with the stationary courier.',
        'Advance the camera at a constant world speed independent of the player. Keep movement unchanged. Check visibility after an extended stop.'],
      ['one-way-scroll','One-way progress','Remembering the furthest horizontal position prevents the view from undoing progress during a retreat.',
        'Backtracking can move the player out of sight unless the level also constrains movement.',
        'During the long reversal the mint trace stays at its last peak.',
        'Keep the camera target at the furthest reached position. Retain the framing offset. Verify a retreat cannot rewind the camera.'],
      ['bounded-return','Limited backtracking view','Allowing a small retreat from the furthest point gives room for corrections while retaining a forward bias.',
        'Once the allowance runs out, further backtracking still leaves the frame behind.',
        'Pause at 3.35 seconds and compare the height of the mint shelf with the previous peak.',
        'Allow the camera to retreat a bounded distance from its furthest target. Keep the route unchanged. Measure the plateau after a long reversal.']
    ]
  });
  add({
    id:'pixels',group:'Pixel alignment',question:'Why does a smoothly tracked sprite still jitter by a pixel?',
    controls:['Grid density/2 10 1/ px per unit/Set a coarse reference grid for the position measurements.',pace,'Follow share/60 95 5/%/Amount of courier travel transferred to the camera.'],
    defaults:[4,100,80],
    links:[['Godot · Pixel snapping and smoothing',src.godot+'classes/class_projectsettings.html#class-projectsettings-property-rendering-2d-snap-snap-2d-transforms-to-pixel']],
    heading:'Round one coordinate space at a time',
    evidence:'The reference is the continuous relative position. Rounding the camera origin changes the apparent position of every world object. Rounding just the actor after subtraction changes only that sprite. The grid is deliberately coarse. The diagram measures the horizontal anchor and does not quantize the artwork itself.',
    experiment:'Set Grid density to two and step through a steady run. Compare the boot position, the nearby fence and the signed error. Increasing density reduces each step in world units.',
    check:'Track pixel coordinates of a world landmark and sprite separately. Confirm which transform is snapped, and verify an individual rounding error stays within half a grid cell.',
    rows:[
      ['continuous-position','Subpixel position','Continuous camera and sprite coordinates preserve their exact relative displacement until the image is sampled.',
        'A low-resolution sprite can change apparent sharpness as it travels across the grid.',
        'The error stays at zero even when the boots lie between guide lines.',
        'Keep subpixel camera and player transforms until drawing. Preserve the output resolution and compare slow pans against the reference grid.'],
      ['origin-snap','Snap the camera origin','Rounding the view position aligns world landmarks to discrete scrolling steps.',
        'A continuously moving sprite can shift relative to the snapped scenery.',
        'Step through Cruise. Watch the fence advance in small jumps and check the signed pixel error.',
        'Quantize the camera origin to the render grid. Keep actor coordinates precise. Compare a static tile edge with the player during a slow pan.'],
      ['screen-snap','Snap the rendered sprite','Rounding the sprite after subtracting the view position aligns its anchor to a screen grid while the world keeps sliding.',
        'The sprite can appear to slide relative to a moving platform that uses different rounding.',
        'Watch the boots step between guide lines as the fence continues to move.',
        'Round the sprite’s final screen-space anchor only. Preserve world physics and camera motion. Verify the residual stays within half a grid cell.']
    ]
  });
  add({
    id:'parallax',group:'Background travel',question:'How do I make distant hills feel farther away during a side scroll?',
    controls:['Far travel/5 90 5/%/Fraction of the camera shift applied to the distant ridge.',pace,'Middle travel/25 95 5/%/Fraction applied to the closer trees.'],
    defaults:[20,100,60],inactive:v=>v[0]===1?{}:{1:'This comparison fixes the far layer to the screen or world.'},
    links:[parallax,src.keren],
    heading:'A layer’s apparent speed suggests depth',
    evidence:'Godot describes a scroll multiplier for each layer. Multiplying camera displacement by zero fixes a layer on screen. Multiplying by one moves it with the ground. Here the orange ridge and the trees can slide by different amounts. These layers illustrate apparent depth without a perspective camera.',
    experiment:'Watch the ridge peak through Cruise. In Fractional parallax, increase Far travel beyond Middle travel. The presumed distance order can appear reversed.',
    check:'Track one landmark per layer during an identical pan. Measure the displacement ratios and verify repeats remain continuous when travel reverses.',
    rows:[
      ['sky-anchor','Screen-locked distance','A far ridge anchored to the frame acts like a backdrop at an enormous distance.',
        'A stationary nearby landmark can appear attached to the screen.',
        'Watch the orange ridge stay under the same point in the frame.',
        'Lock the distant skyline to the screen while the terrain scrolls. Preserve the player camera. Verify the peak retains its horizontal pixel position.'],
      ['fractional-parallax','Fractional parallax','A distant layer that moves less than the ground separates the apparent depths during travel.',
        'A faster far layer can reverse the intended depth order. Excessive movement can compete with the action.',
        'Compare a ridge peak with the nearer trees and the fence as the courier turns.',
        'Move background layers by separate fractions of camera displacement. Keep collisions fixed. Verify distant peaks move less than nearer trees throughout the pan.'],
      ['world-layer','World-locked backdrop','Applying the full camera displacement keeps the backdrop registered to landmarks in the level.',
        'A ridge moving at ground speed can read as a painted wall beside the character.',
        'Trace the peak against the fence through a turn.',
        'Attach one backdrop to world coordinates at the same rate as the ground. Preserve other layers. Verify that its alignment with a post survives a reversal.']
    ]
  });
})();
