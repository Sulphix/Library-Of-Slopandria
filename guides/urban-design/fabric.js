(() => {
  'use strict';
  const {study,formView:v}=window.guide.city;
  study({
    name:'Block form',q:'Why does one building layout make a courtyard and another leave scattered gaps?',title:'Massing',
    selector:'Layout',fields:[['Building depth/8 18/ m',13],['Floors/2 7',4]],
    links:[["Cheshire West and Chester · Example block patterns","https://www.cheshirewestandchester.gov.uk/design-code/5-built-form/5-1-urban-design-principles/5-1-9-example-block-patterns"],
    ["London City Hall · Building types and site capacity","https://www.london.gov.uk/publications/optimising-site-capacity"],
    ["England · National Model Design Code, part 2","https://www.gov.uk/government/publications/national-model-design-code/national-model-design-code-part-2-guidance-notes-html-accessible-version"]],
    note:'Read the space between buildings',
    detail:'A perimeter block puts fronts on the street and a quieter space inside. Slabs and separate buildings admit views through the site. On this 100 by 64 m site, the ground footprint determines coverage. The sum of floor areas divided by the same site gives floor area ratio. Both change with building depth.',
    tryIt:'Set four floors and compare the shapes. Raise only the floor count. Watch the floor area ratio rise while site coverage stays constant.',
    verify:'Compare public access, street frontage, footprint and total built area on the same site. Flag corners where the building plan or sight lines need checking.',
    rows:[
      ['perimeter-block','Perimeter block','A continuous outer ring creates a clear street edge and separates the center from passing traffic.','A very deep ring leaves little space in the middle. Entrances to the court still need a route.','Look at the green court. Increase building depth and watch it shrink.','Wrap the block around a shared courtyard. Preserve the street boundary. Check the clear courtyard size and how residents enter.'],
      ['open-block','Open courtyard block','An opening in the ring gives the inner space a visible connection to the street.','An exposed court may lose privacy. A visual opening alone need not grant public access.','Find the pale path between the two short wings.','Open one side of the court toward the street. Preserve the other wings. Verify a sight line and decide where public access stops.'],
      ['slab-block','Parallel slab blocks','Long parallel buildings leave a continuous strip of open ground between them.','The ends of the strip can feel unclaimed without doors or a clear route into it.','Trace the unbuilt strip from end to end.','Set two parallel residential slabs on the parcel. Keep depth and height. Check both the space between them and the narrow end elevations.','linear bar buildings'],
      ['point-block','Point blocks','Separate compact footprints leave several ways to move or look between buildings.','Open ground can break into awkward scraps. Widely spaced buildings also weaken the street wall.','Trace gaps across both rows of compact blocks.','Distribute compact point blocks on the same parcel. Preserve the street grid and height. Check where gaps form continuous walkways.']
    ],draw:v.massing
  });
  study({
    name:'Density and height',q:'How can two sites have the same floor area but completely different skylines?',title:'Equal floor area',
    selector:'Stacking',fields:[['Floor area ratio/0.6 1.6 0.1//Total floor area divided by the 6,400 m² site.',1.2],['Floor height/2.5 3.5 0.25/ m',3]],
    links:[["New York City · Floor area ratio","https://zr.planning.nyc.gov/article-i/chapter-2"],
    ["England · National Model Design Code, part 2","https://www.gov.uk/government/publications/national-model-design-code/national-model-design-code-part-2-guidance-notes-html-accessible-version"],
    ["London City Hall · Housing design case studies","https://www.london.gov.uk/publications/housing-design-case-studies-and-appendices"]],
    note:'Separate floor area ratio from site coverage',
    detail:'Floor area ratio, or FAR, compares floor space with land area. The drawing counts every plate in full, without exclusions. At FAR 1.2, all four layouts provide 7,680 m². Floor height changes the skyline without changing that space. Actual planning rules define what counts locally.',
    tryIt:'Pin the two-storey version. Select the tower without changing FAR. Compare the ground coverage and height, then vary only the floor height.',
    verify:'Sum each floor plate exactly once and divide by the unchanged site area. Compare the independent footprint and roof height. State the area convention.',
    rows:[
      ['site-coverage','Site coverage','Spreading floor area over only two floors occupies more of the ground, leaving shorter walls and less yard.','A very deep floor plate may leave its center far from an outside wall.','Read the percentage under the broad low roof.','Spread the same gross floor area over two levels. Preserve lot size. Check the footprint percentage and depth of the resulting plan.','ground coverage'],
      ['floor-area-ratio','Floor area ratio','Four identical floors need half the footprint of two for the same total area. Splitting them into two bars opens a path.','The ratio cannot tell you whether the space houses one business or many homes.','Compare the floor area with the two-floor version.','Build two four-storey bars at a stated floor area ratio. Preserve site area. Verify gross space and actual ground coverage separately.','FAR plot ratio floor space index FSI'],
      ['vertical-stacking','Vertical stacking','Putting the same floor space into eight levels frees more of the site at ground level.','Tall buildings need circulation and services. Counting gross plates overstates usable space.','Compare the high roof and small square base with the lower bars.','Stack the target gross area into a compact tower. Keep the lot fixed. Check open ground and the height implied by the floor spacing.'],
      ['tower-podium','Tower on a podium','The broad base holds 40% of the floor area. Six smaller floors above it concentrate the rest.','Open roof space on the podium may be inaccessible from the street.','Find the ledge where the broad first level ends.','Build a broad podium with a slimmer tower above. Preserve total area. Verify the tower starts above the base and only the base counts as ground coverage.']
    ],draw:v.envelope
  });
  study({
    name:'Housing arrangements',q:'What can replace a row of detached houses without changing the home count?',title:'Equal home count',
    selector:'Housing',fields:[['Homes/4 8 2',6],['Base unit width/4 8/ m/Each home receives the same gross floor area within a comparison.',6]],
    links:[["Portland · Middle housing and infill","https://www.portland.gov/ppd/zoning-land-use/zoning-code-overview/residential-infill"],
    ["London City Hall · Housing design case studies","https://www.london.gov.uk/publications/housing-design-case-studies-and-appendices"],
    ["Wakefield · Forms and typologies","https://districtdesigncode.wakefield.gov.uk/part-b-codes-and-guidance/b3-welcoming-places/b32-blocks-and-typologies/b321-form-and-typologies/"]],
    note:'Count homes separately from buildings',
    detail:'The examples hold dwelling count and total floor area constant on 0.64 ha. One base unit has two floors of the chosen width and 16 m depth. In the stacked pair, each home takes a wider single floor. These schematic arrangements illustrate types. Local definitions and access rules vary.',
    tryIt:'Compare six homes. Count roofs and front doors. Switch from side-by-side to stacked pairs and look for the pale line separating floors.',
    verify:'Count independent dwellings, entrances and buildings separately. Compare the gross floor area per dwelling and show how each one reaches shared or public space.',
    rows:[
      ['detached','Detached houses','Each home has its own exterior walls. Gaps run from the street toward the gardens.','Repeated side gaps can use much of a narrow lot without making a useful shared space.','Compare gaps between homes with front door spacing.','Give each household its own detached building. Preserve the dwelling count. Check side gaps, door paths and garden space.'],
      ['duplex','Side-by-side duplex','Two homes share a wall and roofline while keeping separate front doors.','Two doors may still need separate paths and utility connections.','Count two doors and a dividing line on each roof.','Pair adjacent homes along a shared wall. Preserve floor area per home. Check separate entrances and the clear ground between pairs.','semi detached'],
      ['terrace','Terraced houses','A row of attached homes concentrates the gaps at its ends and repeats doors along the street.','Access to rear yards can become difficult when the row has no break or back lane.','Follow the vertical party walls along one continuous roof.','Join the same homes into a terrace. Preserve individual entries. Test rear access from the two ends of the row.','rowhouse townhouse'],
      ['stacked-flats','Stacked flats','Each wider floor holds one home. A shared entrance can serve the pair.','Stairs or lifts need space and affect how independently the upper home can be reached.','Look for one doorway and a pale floor division on each pair.','Stack one home over another. Keep the total dwelling area. Verify the shared entrance and draw an access route to both floors.'],
      ['cottage-cluster','Cottage cluster','Separate small homes face a common garden path, placing shared space between two rows.','An inward focus can leave a weak street edge. The cluster needs a clear public entrance.','Trace the pale side connection into the shared center.','Turn the homes inward around a common green. Keep the outer street in place. Check the path from the sidewalk into the court and to every door.']
    ],draw:v.homes
  });
  study({
    name:'Building lines',q:'How do I make a street feel coherent without repeating one facade?',selector:'Alignment',title:'Street edge',
    fields:[['Front setback/2 14/ m',6],['Side gap/0 8/ m',2]],
    links:[["England · National Model Design Code, part 2","https://www.gov.uk/government/publications/national-model-design-code/national-model-design-code-part-2-guidance-notes-html-accessible-version"],
    ["Victoria · Buildings in activity centres","https://www.planning.vic.gov.au/guides-and-resources/guides/urban-design-guidelines-for-victoria/buildings/buildings-in-activity-centres"]],
    note:'A building line is a shared alignment',
    detail:'The front setback moves a reference line away from the property edge. The sum of walls on that line gives one measure of continuity. Each facade is 20 m less the selected side gap. Moving a building behind the line changes that sum without changing its floor area.',
    tryIt:'Keep the side gap at two metres. Move the entire row back. Now indent only the center and check which change reduces the measured frontage.',
    verify:'Draw a common reference line and measure the length of wall coincident with it. Check the depth of every exception and continuity of the pedestrian route.',
    rows:[
      ['building-line','Consistent building line','Shared front alignment gives a street a continuous boundary even when materials vary.','A wall can be straight and still offer very few doors or reasons to stop.','Follow the dashed line along all five fronts.','Align the front walls to a shared setback. Keep their finishes varied. Check how much of the frontage actually meets the line.','build to line street wall'],
      ['staggered-setback','Staggered setbacks','Alternating setbacks break a long row into smaller front spaces.','Repeated recesses may make doors harder to see from a distance.','Locate the two buildings held behind their neighbors.','Alternate the setback of neighboring buildings. Preserve their size. Compare the repeated recesses with the original street edge.'],
      ['irregular-line','Irregular building line','Several different front depths can accommodate local exceptions while the end buildings anchor the street.','Variation without a reason can leave slivers of space with no clear use.','Compare the three different entrances in the middle.','Vary front depths to retain site features. Keep the end buildings on the original line. Check that each new gap has a use.'],
      ['forecourt','Forecourt','A deliberate gap at one entry creates an outdoor threshold before a prominent building.','An oversized void can separate the door from the passing path.','Find the longer approach to the center door.','Pull one civic entrance back to form a forecourt. Preserve adjoining walls. Verify the door stays visible and the public path remains continuous.']
    ],draw:v.placement
  });
  study({
    name:'Mix of uses',q:'Why do whole streets go quiet together when the shops close?',selector:'Use pattern',title:'Occupancy sketch',
    fields:[['Floors per building/3 6 3',3],['Hour of day/8 23/ h',19]],
    links:[["American Planning Association · Mix of uses","https://www.planning.org/blog/9227408/supporting-active-living-through-mixed-use-developments/"],
    ["England · National Model Design Code, part 2","https://www.gov.uk/government/publications/national-model-design-code/national-model-design-code-part-2-guidance-notes-html-accessible-version"]],
    note:'Where uses meet matters as much as the total mix',
    detail:'The same amount of each use can sit in clusters, neighboring buildings or vertical layers. Gold windows follow invented schedules. Shops run from 09 to 21, workplaces from 08 to 18 and homes are marked occupied from 18 to 09. The sketch counts active ground floors only. It does not estimate footfall.',
    tryIt:'Move from noon to 22 h. Which streets keep lit ground floors? Compare with the vertically mixed version where every building has shops below.',
    verify:'Count floor area by use and compare which frontages remain occupied at opening, midday and closing. State the assumed schedules.',
    rows:[
      ['use-clusters','Single-use clusters','Grouping similar activities together gives neighboring buildings the same daily rhythm.','Closing times can leave a whole cluster inactive despite a balanced district-wide mix.','Find adjacent buildings with the same wall color and window state.','Group similar uses into small zones. Preserve the total area of each use. Verify which frontages go quiet together.'],
      ['horizontal-mix','Horizontal mixed use','Different uses in adjacent buildings bring different routines onto the same street.','Short distances alone cannot overcome a blocked corner or an inaccessible entry.','Read the three uses across the front row.','Interleave shops, work and housing along a block. Keep total floor space per use fixed. Compare opening times on one street.'],
      ['vertical-mix','Vertical mixed use','Different floors of one building can host different activities while the street level stays continuous.','A single ground-floor use can still shut down everywhere at once. Upper floors need their own access.','At 22 h look for lit homes over closed shops.','Stack uses with shops at street level. Preserve total area by use. Check late access to the upper floors after shops close.']
    ],draw:v.program
  });
})();
