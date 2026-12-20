(() => {
  'use strict';
  const M=window.guide.maps;
  const {chapter,orientation,offscreen,routeMark,exploration}=M;
  chapter({
    group:'Minimap orientation',legend:'Kestrel Sound  ·  eastbound',selector:'Top of map',
    question:'Why does my minimap swivel when I look around while moving sideways?',start:'heading-up',
    controls:['Journey/2 98/%','Face relative to travel/-120 120 5/°/Positive turns clockwise from the direction of motion.','Zoom/1 3 0.1/×'],
    defaults:[35,55,1.4],render:orientation,
    links:[['Apple · Heading and course','https://developer.apple.com/library/archive/documentation/UserExperience/Conceptual/LocationAwarenessPG/GettingHeadings/GettingHeadings.html'],
      ['Human Factors · Performance on different map tasks','https://journals.sagepub.com/doi/10.1177/0018720812439413'],
      ['Aretz · The design of electronic map displays','https://ntrs.nasa.gov/citations/19910046677']],
    heading:'The player can look one way and travel another',
    evidence:'The orange arrow faces where the player looks. The blue arrow follows the road. Both start in a world frame with bearings clockwise from north. A single rotation then moves all map geometry around the player. A controlled navigation study found a track-up advantage for route following and a north-up advantage for reconstructing the map. This example borrows the task distinction. It does not measure game performance.',
    experiment:'Set the facing offset to zero and compare track up with heading up. Then face 90° to the right while keeping progress fixed. Step across a bend and check which arrow, compass and labels rotate.',
    checks:'At zero offset confirm that heading and track agree. Test sideways motion, a standstill and a turn across north. Keep labels upright and preserve the world position through mode changes.',
    rows:[
      ['north-up','North-up minimap','A fixed compass frame keeps distant landmarks in consistent directions. The player marker turns in place as their facing changes.',
       'Southbound players must mentally reverse the map to match left and right on the ground. This can add work at a fork.',
       'Scrub across the bend at 38%. North stays above the player, while both arrows change orientation.',
       'Build a north-up minimap anchored on the player. Keep world positions and label orientation stable. Rotate the player arrow only and verify southbound left and right turns.','static minimap orientation north'],
      ['track-up','Track-up minimap','The direction of travel points to the top. A left bend now appears on the left even when the player aims across the road.',
       'Travel direction becomes unstable near a stop. A stationary point has no direction of travel. The sample follows straight segments and jumps at their joins. A live map needs a hold or easing rule.',
       'Move the facing slider. The road and compass hold still and only the orange marker turns.',
       'Orient the minimap along the movement vector. Preserve independent aim and camera arrows. Define the low-speed fallback and verify a stop, a reverse and a 90° strafe.','course over ground motion up orientation'],
      ['heading-up','Heading-up minimap','Rotating the whole map opposite the facing angle puts whatever the player looks toward above the player. A compass restores a world reference.',
       'Frequent camera sweeps rotate the whole neighborhood. An aim direction can send the actual route toward the bottom while the player keeps moving forward.',
       'Turn the facing offset past 90°. The orange arrow stays up as the blue arrow drops below it.',
       'Align the top of the minimap with the player’s facing direction. Rotate geometry about the icon and keep labels upright. Turn in place and verify that route direction, north and world coordinates still agree.','rotating minimap heading vs course']
    ]
  });
  chapter({
    group:'Out-of-view goals',legend:'Kestrel Sound  ·  north up',selector:'Edge cue',
    question:'How do I point to a destination beyond the minimap without zooming out?',start:'map-halo',
    controls:['Goal bearing/0 355 5/°','Goal distance/3.2 12 0.2/ km','Cue inset/20 68 2/ units/Depth inside the frame. The wedge also reserves space for its base.'],
    defaults:[55,5,32],render:offscreen,
    links:[['Baudisch and Rosenholtz · Halo','https://www.patrickbaudisch.com/publications/2003-Baudisch-CHI03-Halo.pdf'],
      ['Gustafson et al. · Wedge','https://www.patrickbaudisch.com/publications/2008-Gustafson-CHI08-WedgeClutterFreeVisualizationOfOffScreenLocations.pdf']],
    heading:'A clipped shape can carry information about its missing center or tip',
    evidence:'The small overview reveals the goal and the viewport for checking the cue. The main panel shows one target, 10 metres per drawing unit and no obstacles. The arrow uses a ray from the center. The arc is a circle around the target large enough to enter the view by the chosen inset. The wedge has an offscreen tip and a fixed 62-unit base. These geometry studies omit multi-target collision handling and the papers’ adaptive sizing.',
    experiment:'Keep the bearing fixed. Move the goal farther away and compare the edge arrow, arc curvature and the angle between the two sides. Swing the goal past a corner and inspect the nearest visible cue.',
    checks:'Overlay a full overview and verify every cue against its target. Sweep through corner bearings and multiple ranges. Check that icons stay inside safe padding and that overlapping goals can be distinguished.',
    rows:[
      ['edge-ray','Edge arrow','A ray from the player meets an inset viewport boundary at the arrow. Taking the first intersection preserves bearing, including near corners.',
       'Two goals on the same ray share an arrow location whatever their distances. A distance label, range ring or other cue is needed to tell them apart.',
       'Increase distance without changing bearing. The goal moves in the overview and the main arrow stays put.',
       'Place a directional arrow where the player-to-goal ray first reaches the padded viewport. Preserve the true bearing. Verify diagonal approaches to each corner and pair collinear goals with separate ranges.','clamp waypoint to screen bounds'],
      ['map-halo','Offscreen halo','Part of a circle centered on the missing target enters the view. Its inward curvature gives a clue to distance and the center lies beyond the arc.',
       'Very distant circles look almost flat. Multiple overlapping arcs can be hard to pair with destinations. This halo differs from the outline around a text label.',
       'Follow the arc as the goal slides near a corner. Its closest edge can switch before its bearing crosses the diagonal.',
       'Draw an offscreen destination as a clipped circle centered on its true location. Keep viewport size and bearing fixed while testing two ranges. Check that far arcs remain interpretable and expose a text range.','halo off-screen object distance curvature'],
      ['map-wedge','Offscreen wedge','Two visible sides of a triangle converge on its hidden tip. The base joins the sides so a reader can mentally extend them toward the goal.',
       'Near-parallel sides give weak distance information. A fixed base can cover other clues on a small map, especially with several destinations.',
       'Extend both red sides mentally to the small overview’s orange dot. Compare the opening angle at 4 and 11 km.',
       'Represent an offscreen goal with a clipped isosceles triangle. Preserve the true offscreen tip. Verify that both legs meet that goal after the view expands and test close bearings for clutter.','triangulation off-screen indicator']
    ]
  });
  chapter({
    group:'Following a route',legend:'Kestrel Sound  ·  route',selector:'Route overlay',
    question:'Which part of this line do I still need to follow?',start:'maneuver-arrow',
    controls:['Journey/1 88/%','Zoom/1 2.2 0.1/×','Route width/4 15/ units'],
    defaults:[16,1.8,8],render:routeMark,
    links:[['Mapbox · Traveled route line','https://docs.mapbox.com/android/navigation/guides/ui-components/route-line/'],
      ['Google Maps · Repeated line symbols','https://developers.google.com/maps/documentation/javascript/symbols'],
      ['Mapbox · Upcoming maneuver arrow','https://docs.mapbox.com/android/navigation/v2/guides/ui-components/route-arrow/']],
    heading:'One path can answer progress, direction or next action',
    evidence:'The route is fixed. Progress is length along its centerline, with the player interpolated inside one segment. The next junction is the next waypoint in this exercise. Blue follows the remaining route. Repeated arrows use equal screen distances, while the bend cue covers a short section around the next waypoint. The inset shows the turn relative to travel even though the main map stays north up.',
    experiment:'Step from 16 to 31% and watch which junction is ahead. Zoom in and count repeated arrows on the same road. Raise the width and check whether side roads remain distinct.',
    checks:'At each route join verify progress, remaining distance and signed turn angle. Walk both directions and check narrow crossings at the smallest supported view size.',
    rows:[
      ['route-trim','Traveled route trim','Splitting the line at the player lets the completed segment recede. The blue segment starts at the player and shows what remains.',
       'A nearest-point snap can jump ahead when a real route doubles back. The demonstration gets its progress directly from the journey slider.',
       'Follow the transition from muted dashes to blue. It should stay under the player, even halfway between junctions.',
       'Split the route by cumulative distance at the current position. Keep the original route vertices and dim completed geometry. Check continuity halfway through a segment and at a self-crossing.','vanishing route line progress remaining'],
      ['line-arrows','Repeated direction arrows','Evenly spaced arrowheads communicate direction away from the player marker. Sampling by path length avoids piling arrows onto densely digitized bends.',
       'Short sections may fall between samples. Very wide arrows can hide the shape of the turn and conflict with road labels.',
       'Zoom in over a fixed segment. More arrows appear as that segment occupies more screen space.',
       'Place repeated direction markers by screen distance along the route. Orient each from nearby path samples. Preserve the underlying path and verify uniform spacing across dense bends and long straights.','route chevrons along polyline'],
      ['maneuver-arrow','Next maneuver arrow','A contrasting segment enters the upcoming corner and leaves along its outgoing road. It isolates one decision from the rest of the route.',
       'A shape vertex may represent a bend with no possible choice. A real navigator needs maneuver metadata before highlighting it as a decision.',
       'Scrub through a junction. The accent should advance to the next bend and match the turn shown at right.',
       'Highlight only the next actionable maneuver with an arrow that follows incoming and outgoing geometry. Preserve later route context. Test two close turns and a bend that requires no decision.','turn-by-turn junction cue']
    ]
  });
  chapter({
    group:'Exploration memory',legend:'Kestrel Sound  ·  game map',selector:'Map memory',
    question:'How do I separate the places I know from what I can see right now?',start:'map-fog',
    controls:['Journey/7 98/%','Sight radius/400 2200 100/ m','Cell side/4 24 2/ units/Each unit covers 20 metres. The circle marks the continuous sight radius.'],
    defaults:[58,1300,10],render:exploration,
    links:[['OpenRA · Shroud and fog traits','https://docs.openra.net/en/release/traits/#hiddenunderfog'],
      ['Blizzard · Exploration and fog of war','https://ftp.blizzard.com/pub/misc/Warcraft%202%20Battlenet%20edition.PDF#page=11']],
    heading:'Store what has been seen separately from what is visible now',
    evidence:'Each grid cell uses its center. The thin ring shows the current circular view. The shortest distance to any completed road segment determines past exploration. Changing the radius recalculates the entire trip. The readout weights clipped boundary cells by area. This flat example has no blockers, stealth or moving units. It illustrates how a game can combine two visibility masks on a map.',
    experiment:'Set the journey beyond halfway and keep the radius fixed. Compare the road far behind the player. Increase cell size and compare the staircase boundary with the ring. Change radius to see how quickly the remembered corridor widens.',
    checks:'Walk a loop through explored territory. Verify the current mask can shrink as remembered terrain accumulates. Check edge cells and ensure hidden actors and their labels cannot leak through the minimap.',
    rows:[
      ['sight-mask','Current sight mask','Showing only cells inside the current sight radius provides an immediate view of the player’s surroundings. The map forgets the trail as the player moves.',
       'A player can lose a known return route. A circular field also reveals through walls unless the visibility calculation includes occlusion.',
       'Follow the ring. Any cell that leaves the radius becomes as dark as an unvisited one.',
       'Clip a local map to current visibility. Preserve the established world coordinates and occlusion rules. Verify cells behind the player disappear when they leave sight and test thin walls.','current visibility radius'],
      ['map-shroud','Persistent exploration','The union of all past sight circles creates a trail of known terrain. Visited roads stay clear so the player can plan a return trip.',
       'Equally bright old and current terrain can imply live information. Moving markers need their own visibility test to avoid revealing unseen changes.',
       'Compare the first explored road with the current circle. Both have the same brightness after discovery.',
       'Accumulate discovered terrain in a persistent exploration mask. Keep moving entities under a separate live visibility rule. Save, reload and verify that the return route remains mapped without revealing hidden actors.','remove shroud reveal visited map'],
      ['map-fog','Fog of war','A dim layer marks terrain the player has explored but cannot see now. Areas never visited stay opaque. Clear cells show current sight.',
       'Dim and opaque areas can merge at low contrast. Treating the dim map as a live data layer would silently reveal changes made outside sight.',
       'Watch the same patch move from hidden to clear to dim as the player passes it.',
       'Compose unknown, remembered and visible map cells from separate exploration and current sight masks. Preserve last-known terrain. Verify that updates outside sight do not change icons, labels or tooltips.','fog of war minimap exploration memory']
    ]
  });
})();
