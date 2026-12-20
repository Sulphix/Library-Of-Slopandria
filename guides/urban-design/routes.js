(() => {
  'use strict';
  const {study,routeView:v}=window.guide.city;
  study({
    name:'Street networks',q:'Why do all my side streets lead back to the same road?',selector:'Network',
    fields:[['Divisions per side/4 8 2//Subdivide the same 600 by 300 m town.',6],['Destination on east edge/North,Middle,South',2]],
    links:[["England · National Model Design Code, part 2","https://www.gov.uk/government/publications/national-model-design-code/national-model-design-code-part-2-guidance-notes-html-accessible-version"],
    ["TU Wien · Layout patterns in virtual cities","https://repositum.tuwien.at/handle/20.500.12708/1345"],
    ["Library of Congress · L’Enfant’s Washington plan","https://blogs.loc.gov/loc/2025/08/lenfants-d-c-blueprint-still-shapes-modern-washington/"]],
    note:'Count possible journeys as well as streets',
    detail:'A street pattern sets which junctions connect. The National Model Design Code links connectivity with choice. L’Enfant’s Washington plan illustrates avenues over a grid. Here each road is a bidirectional link. A shortest path calculation counts ties and traces just one in red. Tiny roofs provide context only.',
    tryIt:'Keep the destination in the south. Compare the red distance and the number of ties. Move B north and see which layouts still offer a direct trip.',
    verify:'Measure total street length and shortest walking distance between the same two gates. Repeat with the exit on a different block. Check tied routes separately.',
    rows:[
      ['grid','Rectangular street grid','Repeated intersections let a traveler swap the order of turns while covering the same distance.','A rigid grid can cut across steep ground. Wide or hard-to-cross streets may divide a connected plan.','Count shortest routes to the far southeast corner.','Lay out a connected grid across the district. Keep the two gates fixed and check route choices and block dimensions.','orthogonal gridded city checkerboard'],
      ['dendritic','Branching street network','Side streets end in branches. Trips between them return to a common spine.','The spine concentrates trips and can force a long detour between nearby dead ends.','Move B north and follow the trip back to the center road.','Build a branching neighborhood on a single spine. Keep the site limits. Check adjacent branches for long walks.','cul de sac tree dendritic collector'],
      ['ring-radial','Radial and ring streets','Spokes meet at a center. Rings connect those spokes so some journeys can bypass the hub.','Large gaps between rings force detours. The model uses rectangular rings with extra junctions on their sides.','Trace the diagonals to the hub and find the rings that cross them.','Use radial streets with connecting rings. Preserve the town center. Verify a route through it and one that bypasses it.'],
      ['diagonal-avenue','Diagonal avenue','An avenue across the grid shortens some corner trips without removing the existing streets.','A diagonal creates angled lots and more approaches at junctions. Some destinations gain little.','Compare the southeast shortcut with the northern trip.','Connect opposite corners with diagonal avenues. Preserve the grid. Check the shorter trip, angled parcels and new junctions.']
    ],draw:v.patternDraw,move:true
  });
  study({
    name:'Block permeability',q:'How can I shorten the walk across a long block?',selector:'Public route',
    fields:[['Block length/100 200 5/ m',155],['South gate from west/30 85 5/%',75]],
    links:[["Cheshire West and Chester · Permeability","https://www.cheshirewestandchester.gov.uk/design-code/3-movement/3-2-street-network/3-2-3-permeability-and-walkability"],
    ["GDCI · Pedestrian networks","https://globaldesigningcities.org/publication/global-street-design-guide/designing-streets-people/designing-for-pedestrians/pedestrian-networks/"],
    ["ITDP · Transit-oriented development principles","https://tod.itdp.org/tod-standard/tod-standard-framework.html"]],
    note:'Test a shortcut from a particular pair of doors',
    detail:'Permeability describes which routes are open. Block length alone misses paths through a block. Here the block is 60 m deep. The detour factor divides the traced walk by the straight distance. The end gates are fixed across each comparison. Buildings and trees yield to the selected path.',
    tryIt:'Pin the perimeter walk. Add the central passage. Slide the south gate past the middle and watch when the route stops doubling back.',
    verify:'Check the actual door-to-door route with a walkable path graph. Compare distance with and without the passage, including any restricted opening hours.',
    rows:[
      ['perimeter-walk','Perimeter walk','A block with no public path through it sends walkers around the closer end.','Doors on opposite sides can look close while the legal walk is much longer.','Follow the red line around an end and compare it with the dashed line.','Keep the block interior private. Route walkers around its edges. Measure the extra distance between opposite doors.'],
      ['midblock-passage','Mid-block passage','A single opening through the block can turn two long edge walks into a short crossing.','A passage away from both entrances can require backtracking. Closed gates remove the shortcut.','Find the vertical path through the row of roofs.','Cut a public passage through the block center. Preserve the outer streets and verify a continuous path between the two doors.','mid block cut through pedestrian shortcut'],
      ['desire-line','Desire line','A path aligned with the two gates eliminates turns and reaches the geometric lower bound on level ground.','A straight connection can conflict with plots, trees or grade. A real desire line needs observation of where people travel.','The red walk sits on the direct line and the detour factor reaches one.','Draw the direct route between the gates. Preserve actual obstacles as constraints. Compare its length with accessible alternatives.']
    ],draw:v.passageDraw,move:true
  });
  study({
    name:'Access by mode',q:'How can buses and walkers take shortcuts that cars cannot?',selector:'Middle crossing',
    fields:[['Bypass span/65 150 5/ m',105],['Trip alignment/Upper,Center,Lower',1]],
    links:[["GDCI · Filtered permeability","https://globaldesigningcities.org/publication/global-street-design-guide/designing-streets-people/designing-for-cyclists/cycle-facilities/filtered-permeability/"],
    ["Lambeth · Traffic filters and bus gates (PDF)","https://love.lambeth.gov.uk/wp-content/uploads/2023/08/Streatham-Wells-FAQ-1.pdf#page=5"],
    ["England · National Model Design Code, part 2","https://www.gov.uk/government/publications/national-model-design-code/national-model-design-code-part-2-guidance-notes-html-accessible-version"]],
    note:'A line on the map can carry different permissions',
    detail:'A modal filter restricts through movement for selected modes. A bus gate is a filter that admits buses. Local exemptions differ. This example compares three hypothetical permissions at the same bridge. The bypass span moves both turnoffs symmetrically. Marker speeds are illustrative. Distances use street centerlines.',
    tryIt:'Change the middle crossing from open to a bus gate. Follow the navy car. Then remove bus access as well. Compare the trip lengths in the three boxes.',
    verify:'Run the same journey for each mode in both directions. Check both the permissions at the gate and the continuity of the alternative route.',
    rows:[
      ['open-link','Unrestricted link','One bridge connects all three routes when every mode may use the same direct link.','Sharing the shortest route tells you little about crowding, crossing comfort or delays.','All three lines cross the water together.','Allow all three modes on the bridge. Preserve the bypass and check which route each mode selects.'],
      ['bus-gate','Bus gate','The gate keeps a direct transit connection while general through traffic uses the long route.','Other streets may pick up the displaced movement. Loading access needs its own plan.','Compare the bus line in red with the navy car route.','Keep buses and walkers on the central bridge. Restrict through cars. Verify their alternative path and retained frontage access.'],
      ['modal-filter','Filtered permeability','Restricting motor vehicles at one point keeps the walking network connected while moving both vehicle routes.','A filter can also obstruct a bus route if buses have no exemption.','Only the teal walk continues straight across.','Create a walking shortcut with a point closure for general motor traffic. Preserve every entrance. Check separate vehicle and walking routes.'],
      ['severance','Street severance','Closing the link to everyone makes the next crossing the only route between both sides.','The burden depends on the mode and the location of the next usable connection.','All three lines bend north. Change trip alignment to vary the detour.','Stage a closed crossing during construction. Preserve one signed bypass and verify each mode reaches its destination.']
    ],draw:v.permissions,move:true
  });
  study({
    name:'Walking catchments',q:'Why are homes inside a five-minute circle still too far from the stop?',selector:'Reach test',
    fields:[['Walking budget/2 8/ min',5],['Start row/1 3//Move the starting junction down the west bank.',2]],
    links:[["England · National Model Design Code, part 2","https://www.gov.uk/government/publications/national-model-design-code/national-model-design-code-part-2-guidance-notes-html-accessible-version"],
    ["ONS Data Science Campus · Access to services","https://datasciencecampus.ons.gov.uk/access-to-services-using-multimodal-transport-networks/"],
    ["ITDP · Transit-oriented development principles","https://tod.itdp.org/tod-standard/tod-standard-framework.html"]],
    note:'A catchment is only as good as the paths used to calculate it',
    detail:'The English model code compares a circle with an isochrone, the places reachable within a time budget. Our example samples 35 junctions at an assumed 1 m per second. White circles mark misses, green marks hits. A final version adds one hypothetical minute for crossing the river. Actual crossing delay varies.',
    tryIt:'At five minutes compare the three tests. Move the start onto the bridge row. Count the far-bank junctions gained at the same walking speed.',
    verify:'Compare destinations inside a radius with those reached by walking links in the same time. Test one barrier and one slower walking speed.',
    rows:[
      ['walk-radius','Straight-line catchment','A radius shows how far someone could travel in any direction with no barriers.','The circle includes inaccessible points across the river and ignores turns around blocks.','Find a green point across the water with no bridge on its row.','Draw a radius from the stop using a stated walking speed. Keep trip time fixed. Flag destinations where the network walk is longer.','crow flies buffer'],
      ['network-catchment','Network walking distance','Measuring along actual links excludes nearby places whose walk around the river takes too long.','Distance alone misses waiting, steps, gradients and other impediments.','Look for white junctions inside the dashed circle.','Route from the stop through the pedestrian graph. Preserve the time budget and check every junction inside the radius against its network distance.'],
      ['isochrone','Walking isochrone','Charging extra time at the bridge shrinks the reachable area on the far bank alone.','A fixed delay hides the effect of signal timing. These samples do not trace an exact polygon.','Compare the far bank before and after the one-minute wait.','Build a travel-time catchment with an explicit bridge delay. Keep paths fixed. Check when each far-bank entrance falls outside the budget.','walkshed accessibility transit service area']
    ],draw:v.accessDraw
  });
  study({
    name:'Junction importance',q:'Which intersection matters most for movement through this district?',selector:'Importance',
    fields:[['Bridge row/1 3',1],['Missing link row/0 3//Remove one north–south segment on the east bank.',2]],
    links:[["NetworkX · Degree centrality","https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.degree_centrality.html"],
    ["NetworkX · Closeness centrality","https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.closeness_centrality.html"],
    ["NetworkX · Betweenness centrality","https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.betweenness_centrality.html"]],
    note:'Local choice, distance to others and passing trips are different questions',
    detail:'Each circle shows a junction’s score relative to the highest in that view. Degree uses immediate neighbors. Closeness uses the reciprocal of mean shortest distance. Betweenness splits each pair’s credit over tied shortest routes and excludes endpoints. Every pair of other junctions counts equally here.',
    tryIt:'Pin the degree view. Switch to betweenness. Move the bridge. Ask which red circles still mark the highest score and which metric fits a shop versus a crossing.',
    verify:'Check the measure against a tiny graph with known ties. Use the same nodes and distance weights. State whether trip endpoints and equal routes are counted.',
    rows:[
      ['degree','Degree centrality','A junction with several connected neighbors gives many immediate choices.','A four-way corner can be quiet if most trips happen elsewhere.','Red circles mark junctions with the most incident streets.','Mark local choice points using the count of adjacent streets. Preserve the original street graph and verify junctions by hand.'],
      ['closeness','Closeness centrality','Shorter average routes to the rest of the town raise the score.','A central point for junctions may be far from actual homes if people live unevenly across the map.','The footer converts the highest score back into mean travel distance.','Find the junction minimizing average shortest distance. Keep all destinations equally weighted. Check representative trips from the selected point.'],
      ['betweenness','Betweenness centrality','A bridge approach carries many shortest routes even if it has few local turns.','The score assumes shortest trips between all pairs. It cannot predict demand or queues on its own.','Move the bridge and watch where red concentrates.','Highlight the junctions lying on many shortest routes. Split credit over ties. Compare the same district with the bridge relocated.']
    ],draw:v.importance
  });
  study({
    name:'Route redundancy',q:'Will a shortcut still help when the river crossing closes?',selector:'Backup',
    fields:[['Candidate connection/North,South',0],['Trip row/1 3',2]],
    links:[["NetworkX · Bridges in a graph","https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bridges.bridges.html"],
    ["Road network redundancy and alternative routes","https://journals.sagepub.com/doi/10.1177/03611981241252767"]],
    note:'Test where the bypass actually reconnects',
    detail:'A cut edge is a link whose removal disconnects part of a graph. A loop on one bank may protect a local street while both banks still depend on the same bridge. These fictional layouts test one closure with no traffic or capacity model.',
    tryIt:'Look at the dashed candidate connection. Complete the west loop, then extend the loop across the river. Compare normal travel with travel after closure.',
    verify:'Remove the designated link from a copy of the street graph. Check connectivity and measure the detour between the same two destinations.',
    rows:[
      ['cut-edge','Cut edge','The sole crossing carries every trip between banks. Losing it separates the two halves.','A busy street need not be a cut edge if an alternative exists.','The cross removes the only route. The dashed segment is a proposal.','Build a town with one critical crossing. Preserve local streets. Close the bridge and verify the banks become separate components.'],
      ['local-loop','Local bypass loop','A secondary route on the west bank creates another way to reach the same bridge.','Both approaches still share the closed span. Two approaches can leave only one crossing.','Compare the new west-bank link with the gap across the river.','Add an approach loop to the bridge. Keep one crossing. Check which local closures are bypassed and which still break the trip.'],
      ['alternate-crossing','Independent crossing','A second connection across the river keeps a path open when the first one closes.','The alternative can be too far away to keep a short local journey practical.','Trace the teal detour and change the trip row.','Connect a second crossing to both street grids. Keep the first bridge. Close each in turn and check the remaining distance.']
    ],draw:v.detourDraw,move:true
  });
})();
