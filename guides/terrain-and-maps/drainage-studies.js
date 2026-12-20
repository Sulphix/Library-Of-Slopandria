// The same synthetic valley feeds every experiment in the drainage sequence.
{
 const grass='https://grass.osgeo.org/grass-stable/manuals/'
 const tau='https://hydrology.usu.edu/taudem/taudem5/help53/'
 Object.assign(sources,{
  metrics:['RichDEM · Single and multiple flow metrics','https://richdem.readthedocs.io/en/latest/flow_metrics.html'],
  facets:['Utah State · Steepest triangular facets','https://hydrology.usu.edu/taudem/taudem5/help/DInfinityFlowDirections.html'],
  contributions:['Utah State · Flow splitting and weights',tau+'DInfinityContributingArea.html'],
  decayFlow:['Utah State · Decaying accumulation',tau+'DInfinityDecayingAccumulation.html'],
  cargo:['Utah State · Supply, carrying capacity and deposition',tau+'DInfinityTransportLimitedAccumulation.html'],
  flowIndex:['GRASS · Contributing area and topographic indices',grass+'r.watershed.html'],
  flowDrop:['GRASS · Distance and height along a flow path',grass+'addons/r.stream.distance.html'],
  wetIndex:['Utah State · Topographic wetness index',tau+'TopographicWetnessIndex.html'],
  handIndex:['GRASS · Height above nearest drainage',grass+'addons/r.hand.html'],
  snapFlow:['Esri · Snap a pour point to the drainage network','https://pro.arcgis.com/en/pro-app/3.5/tool-reference/spatial-analyst/snap-pour-point.htm'],
  pourFlow:['GRASS · Watershed upstream of an outlet',grass+'r.water.outlet.html'],
  lengths:['Esri · Upstream and downstream flow lengths','https://pro.arcgis.com/en/pro-app/3.4/help/analysis/raster-functions/flow-length-function.htm'],
  canal:['GRASS · Cutting a channel into a DEM',grass+'r.carve.html'],
  riverGrade:['GRASS · Stream slope and gradient',grass+'addons/r.stream.slope.html'],
  rankStreams:['GRASS · Stream hierarchy and magnitude',grass+'addons/r.stream.order.html'],
  wetLake:['GRASS · Fill a lake from a source cell',grass+'r.lake.html'],
  wetEdge:['NOAA · Shoreline connectivity and inundation (PDF)','https://coast.noaa.gov/data/digitalcoast/pdf/slr-new-mapping-tool.pdf#page=8']
 })
 const tilt=['tilt','Eastward rise',-55,55,1,0,'Add this many hundredths of a height unit from the left edge to the right. Negative values reverse the tilt.']
 const soften=['soften','Smoothing radius (cells)',0,8,1,0,'Average over a square before routing. Zero preserves the fine relief.']
 const cap=['cap','Darkest flow',20,2000,20,600,'Compress larger totals into the same dark blue. This changes only the display.']
 const head=['head','Channel threshold',10,420,5,85,'A channel starts where at least this many cells drain through one site, counting the site itself.']
 const gamma=['gamma','Tone exponent (%)',30,200,5,75,'At 100% the color scale is linear. Reduce it to bring out short distances or small drops.']
 const east=['east','Position across (%)',0,100,1,51,'Move from west to east across the same valley.']
 const south=['south','Position down (%)',0,100,1,68,'Move from north to south along the valley.']
 const z=['z','Vertical scale',5,70,1,35,'Convert one height unit to this many cell widths before taking a slope.']
 const stroke=['stroke','Line width (%)',40,200,5,100,'Expand or narrow the lines only. The network stays in place.']
 const fieldnote='Every edge is an outlet here. The fill step adds a tiny downhill path across flat pools.'
 fieldChapter('water','Where runoff goes',[
  {
   mode:'d4',term:'D4 flow routing',links:'metrics sink',
   question:'How would runoff change if water could never cut a corner?',
   why:'A cell sends all its flow to the steepest lower neighbor across a shared side. This keeps a four-way channel network connected on a square tile map.',
   limit:'Diagonal valleys become staircases. A pit that drains through a corner in D8 needs a different fill under D4.',
   controls:[soften,tilt,cap],reference:'d8',labels:['Eight directions','Four directions'],
   cue:'Trace a dark blue diagonal. Look for its stair steps on the right, especially along tributaries.',
   note:'RichDEM defines D4 on the four cardinal neighbors. This comparison also changes the flood fill to use those same legal neighbors. '+fieldnote,
   experiment:'Pin radius zero. Smooth the valley and check which channels still need a right-angle turn. Lower Darkest flow to reveal smaller streams.',
   request:'Route across shared tile edges only. Keep the unfilled heights and rainfall fixed. Compare D4 with D8 and flag any disconnected channel.',
   verify:'Inspect every downstream step. The absolute row and column changes must add to one. Count runoff at outlets against the number of input cells.'
  },{
   mode:'rho',term:'Stochastic flow routing',links:'metrics',
   question:'How can one river wind through a smooth hillside without splitting?',
   why:'A Rho8-style rule picks one lower neighbor per cell. Steeper slopes have higher odds, so adjacent runs can take different downhill routes.',
   limit:'Slight changes can move a channel between valleys. This choice is repeatable for a fixed draw and terrain seed. It cannot represent a real split.',
   controls:[['draw','Routing draw',0,99,1,3,'Resample the choices while keeping the terrain and rainfall identical.'],soften,cap],
   reference:'d8',labels:['Steepest only','Slope-weighted draw'],
   cue:'Trace the dark threads through the valley. Only the routing draw changes which slope wins at each fork.',
   note:'The RichDEM description of Rho8 uses slope-weighted selection. This illustration samples a discrete distribution proportional to downhill drop divided by step length, using a separate repeatable draw at each location.',
   experiment:'Pin draw 3 and try 4. Compare the stable valley trunk with the tributaries that move, then repeat draw 3.',
   request:'Choose a single downhill neighbor using slope-weighted randomness. Keep terrain generation independent of the routing draw and compare paths at three draws.',
   verify:'Check repeatability, no uphill links and one receiver per interior cell. Over many draws, a slope twice as steep should win about twice as often.'
  },{
   mode:'dinfinity',term:'D-infinity flow splitting',links:'facets contributions',
   question:'Why do broad hillsides drain in unnaturally straight stripes?',
   why:'The steepest descent across a triangular patch can lie between two grid directions. Divide the outgoing flow between those neighbors according to the angle.',
   limit:'The two recipients still belong to the eight-cell ring. This routes across a surface and does not model water depth, speed or backflow.',
   controls:[soften,tilt,cap],reference:'d8',labels:['Single D8 route','D∞ angular split'],
   cue:'Compare the narrow dark paths with the wider blue fans on open slopes. The strongest channels still gather runoff.',
   note:'Tarboton’s D∞ method tests eight triangular facets around each cell. A direction outside a facet is constrained to its steepest edge. An angle midway between adjacent rays gives each neighbor half the load. '+fieldnote,
   experiment:'Soften the small channels with a radius of 5. Pin the result and change Eastward rise to redirect the incoming fans.',
   request:'Replace forced eight-way runoff with D-infinity routing. Preserve the same elevation field, unit input and outlet policy. Compare hillside striping and outlet totals.',
   verify:'On planar ramps test a cardinal slope, a 22.5-degree direction and an exact diagonal. Expect one recipient, an even pair, then one recipient.'
  },{
   mode:'freeman',term:'Freeman multiple flow routing',links:'metrics contributions',
   question:'How can I spread water across a fan instead of forcing a single channel?',
   why:'All lower neighbors can receive runoff. Raising each downhill slope to a power before normalizing lets the steepest path take a larger share as the exponent increases.',
   limit:'Diffuse routing can spread a narrow channel too widely. Very high exponents approach a single route only where one slope is uniquely steepest.',
   controls:[['exponent','Slope exponent',.2,8,.1,1.1,'Concentrate flow toward the steeper downhill steps.'],tilt,cap],
   reference:'d8',labels:['D8 winner','Multiple recipients'],
   cue:'Compare the dark valleys with the softer blue aprons between them. Raise the exponent and watch the aprons shrink.',
   note:'RichDEM describes Freeman’s multiple-flow method and cites 1.1 as a suggested exponent. The demo divides each slope power by the sum over all lower neighbors. Each cell begins with one unit of runoff.',
   experiment:'Pin exponent 1.1. Compare 0.3 and 7 on the same broad hill, keeping the color scale fixed.',
   request:'Route runoff to every downslope neighbor with the Freeman slope exponent exposed. Preserve unit input and boundary conditions. Compare a broad fan and a steep gully.',
   verify:'Use two slopes in a 2-to-1 ratio. At exponent two the fractions must be 0.8 and 0.2. Check conservation over all outlets.'
  },{
   mode:'rainInput',term:'Spatially weighted runoff',links:'contributions flowIndex',
   question:'Which rivers would respond to a storm over just one mountain?',
   why:'Give each cell its own input weight before adding contributions downstream. A large basin outside the storm can then carry less than a small wet one.',
   limit:'The storm is a smooth synthetic footprint. Widening it increases total input as well as range. There is no travel delay or soil model.',
   controls:[east,south,['spread','Storm spread (cells)',3,95,1,28,'Set the standard deviation of a circular rain field with a fixed peak of one.'],cap],
   reference:'d8',labels:['Uniform rain','Local rain'],
   cue:'Only the wet catchments turn dark blue. Move the storm across a divide and follow the change toward the lower edge.',
   note:'A weighted accumulation sums the local input and the shares arriving from above. This example uses a Gaussian storm and one D8 receiver per cell. The reference gives every cell one unit.',
   experiment:'Set spread to 10 and pin the map. Slide the storm across the valley. Check which downstream branches brighten or darken together.',
   request:'Use a movable rainfall mask as input to flow accumulation. Preserve the drainage graph and heightmap. Compare the receiving channels against uniform rain.',
   verify:'Sum all local weights and compare with the outlet total. For one loaded cell, only that cell and its downstream path may receive input.'
  },{
   mode:'decay',term:'Decaying flow accumulation',links:'decayFlow metrics',
   question:'How do I make nearby springs matter more than distant sources?',
   why:'Each step delivers a fraction of its load. Repeated losses make long paths contribute less at the receiving cell.',
   limit:'Loss here depends only on distance. It cannot explain storage, changing soil conditions or recovery after a storm.',
   controls:[['loss','Loss per cell (%)',0,20,.5,4,'Remove this share per cell width traveled. Diagonal steps cover more ground.'],tilt,cap],
   before:{loss:0},labels:['No losses','Distance decay'],
   cue:'Follow a long dark branch toward the bottom edge. At higher loss, the far end no longer carries every upstream contribution.',
   note:'TauDEM describes decaying accumulation along a flow network. This single-receiver example retains a constant fraction raised to path length. A 10% loss leaves 0.9 × 0.9 of the original contribution after two cardinal steps.',
   experiment:'Lower Darkest flow to 100. Pin zero loss, then increase to 10%. Compare the headwaters and the main channel.',
   request:'Apply distance-dependent loss to each drainage link. Preserve the input and route graph. Compare long and short paths with the same initial load.',
   verify:'At zero loss reproduce ordinary accumulation. With loss enabled verify that deposited or lost material plus all exports equals total input.'
  },{
   mode:'supply',term:'Transport-limited deposition',links:'cargo',
   question:'Where would a channel drop material when its carrying capacity runs out?',
   why:'A stream can pass on only as much as the local capacity allows. Excess supply stays behind, so a confluence can become a deposition site.',
   limit:'Capacity is constant here and every cell supplies one unit. This is a material budget for one pass, without erosion or a changing riverbed.',
   controls:[['capacity','Capacity per cell',3,300,1,34,'Cap the outgoing load. Excess stays at the current cell.'],tilt,
    ['cap','Red at load',2,100,1,28,'Use the strongest red at this much local deposition.']],
   before:{capacity:160},labels:['Capacity 160','Deposited material'],
   cue:'Yellow and red show local deposits. Follow the trunk and find patches immediately after a tributary joins it.',
   note:'TauDEM limits outgoing transport to the smaller of supply and capacity. This demonstration uses filled D8 routes. Only the retained difference is mapped. A large incoming load can leave a small deposit if capacity is sufficient.',
   experiment:'Pin a capacity of 160. Reduce it to 20 while keeping the same display scale. Trace where upstream deposits appear.',
   request:'Limit outgoing sediment by a local capacity field. Keep supply and terrain fixed. Display transport and retained material separately and check the budget.',
   verify:'Feed two branches carrying 6 and 7 units into a cell with no local source and capacity 10. Expect 10 outgoing and 3 stored.'
  },{
   mode:'burn',term:'Stream burning',links:'canal sink',
   question:'How can I make a river follow a line that I drew on the map?',
   why:'Lower the terrain along a chosen curve before routing. A sufficiently deep trench captures nearby water and moves the drainage network toward the intended channel.',
   limit:'A cut can steal runoff across a divide or create new pits. Depth alone does not guarantee a continuous downhill bed.',
   controls:[['burn','Carve depth',0,36,1,17,'Lower the centerline by this many hundredths of a height unit.'],
    ['width','Half width (cells)',1,22,1,5,'Taper the depth to zero at this distance from the channel center.'],cap],
   before:{burn:0},labels:['Original routes','Carved channel'],
   cue:'Watch for a new blue line that follows a long smooth bend through the central valley. Check the original tributaries too.',
   note:'GRASS r.carve lowers a DEM along supplied stream lines. Here an authored sinusoidal channel gets a triangular cross section before the priority flood. The blue field shows routed runoff after that step.',
   experiment:'Pin a shallow cut. Gradually deepen the trench and look for the first captured tributary, then check whether the lower course reconnects.',
   request:'Carve a tapered bed along the proposed river spline. Protect elevations beyond its banks. Rebuild drainage and compare upstream capture and downstream continuity.',
   verify:'Check a perpendicular section before filling. The center must receive the full cut, cells beyond the width zero. Confirm the final outlet and inspect new depressions.'
  }
 ])
 const maxRange=['high','Color scale (cells)',30,360,5,220,'Show paths of this length or longer in red. Each diagonal counts as √2 cell widths.']
 const hierarchyCap=['ceiling','Order scale',2,14,1,6,'Control how strongly the color and line width separate neighboring orders.']
 fieldChapter('water','River networks and catchments',[
  {
   mode:'pour',term:'Pour point snapping',links:'snapFlow pourFlow',
   question:'Why does clicking beside a river select the wrong catchment?',
   why:'An outlet placed one cell off the channel may drain just a tiny hillside. Snapping it to the highest accumulated flow within a search circle selects a better downstream target.',
   limit:'A large search circle can jump across a divide to a different stream. The highest flow can also be downstream of the intended site.',
   controls:[['snap','Search radius (cells)',0,58,1,21,'Move the outlet to the busiest drainage cell inside this circle.'],east,south],
   before:{snap:0},labels:['Raw outlet','Snapped outlet'],
   cue:'Orange marks the click. White marks the outlet actually used. The green area drains through the white ring.',
   note:'Esri describes snapping to the greatest accumulation in range. GRASS r.water.outlet labels cells contributing to a specified outlet. Here both steps use a filled D8 grid, and the click wins an exact tie with the best candidate.',
   experiment:'Choose After. Pin the current result, then set the radius to zero. Increase it one cell at a time until the catchment changes.',
   request:'Snap the selected outlet to the strongest flow within a bounded radius. Keep both markers visible. Explain any jump to another stream.',
   verify:'For radius zero, return the requested cell unchanged. Verify the selected cell lies within radius, has maximum accumulation there and receives exactly the highlighted upstream cells.'
  },{
   mode:'length',term:'Downstream flow length',links:'lengths flowDrop',
   question:'How far does runoff still have to travel before leaving this tile?',
   why:'Add the length of every downhill step to the distance already measured below it. A winding path can give a nearby cell a long journey.',
   limit:'The first boundary cell ends the path. Length is in grid widths. Equal distances do not imply equal travel times.',
   controls:[tilt,maxRange,gamma],reference:'longest',labels:['Longest path in','Remaining path out'],
   cue:'Dark blue marks short distances. The main river should get cooler as it approaches its exit on the After map.',
   note:'The flow length tool distinguishes downstream distance to an outlet from upstream distance to the farthest source. These examples sum horizontal map lengths, ignoring vertical fall and friction.',
   experiment:'Find a route that bends along the valley. Lower the color scale to separate the final 60 cells. Tilt the valley and look for a new outlet.',
   request:'Map downstream distance to the tile exits using the existing direction grid. Preserve real cell dimensions and compare a straight reach with a winding one.',
   verify:'Each boundary outlet must have distance zero. Along every link, subtract the downstream value from the upstream one and check for one or √2 on a square grid.'
  },{
   mode:'longest',term:'Longest upstream flow path',links:'lengths flowDrop',
   question:'Which watercourse has the most distant source?',
   why:'Carry the greatest incoming path length through each junction. The result identifies the farthest upstream contributor even where a shorter branch drains more area.',
   limit:'Only the longest arrival survives. An area with many short branches can look small under this measure.',
   controls:[soften,maxRange,gamma],reference:'length',labels:['Distance left','Longest path here'],
   cue:'Find the warm lines that develop from cooler headwaters. At each junction compare the two incoming distances.',
   note:'Esri defines upstream flow length relative to the longest route toward a divide. Here all grid cells count, even where runoff is too small to draw a stream. The recurrence takes a maximum at each receiving cell.',
   experiment:'Set the color scale to 120 and pin it. Smooth the surface. Look for an outer outlet whose longest contributing route becomes much shorter.',
   request:'Find the longest upstream route for each outlet. Keep the drainage topology fixed. Distinguish the farthest source from the tributary with the greatest area.',
   verify:'Feed paths of lengths 3 and 7 into a junction. The result there should be 7. A further cardinal step should read 8.'
  },{
   mode:'distanceTo',term:'Overland distance to a stream',links:'flowDrop',
   question:'Where would water have to run far across the hillside to reach a channel?',
   why:'Follow the downhill route only until its first channel cell. Raising the threshold that defines a channel removes the smallest tributaries and lengthens many hillslope paths.',
   limit:'A stream may be close across a ridge yet unreachable downhill. Exposed terrain colors mean the route leaves the tile without reaching a mapped channel.',
   controls:[head,['high','Color scale (cells)',4,80,2,34,'Color long slopes red at this distance.'],gamma],
   before:{head:15},labels:['Fine channel network','Distance to first stream'],
   cue:'Blue traces zero or short travel. Follow the warm patches that expand when small tributaries disappear.',
   note:'GRASS r.stream.distance differentiates distance to a stream from distance to an outlet. Our stream starts at a chosen D8 contributing-cell count. Travel ends on arrival and includes a diagonal length of √2.',
   experiment:'Pin threshold 15. Increase it to 250 and look for a small side valley that has lost its blue centerline.',
   request:'Compute the downhill path length to the first stream at two channel thresholds. Preserve the terrain and flag paths with no reachable channel.',
   verify:'The distance of every channel cell must be zero. After increasing the threshold, any cell with a target under both definitions should have the same or greater distance.'
  },{
   mode:'drop',term:'Height above nearest drainage',links:'handIndex flowDrop',
   question:'What is low ground relative to the local river, even high in the mountains?',
   why:'Subtract the height of the first channel reached downstream from the starting height. This HAND value places every slope relative to its own drainage line.',
   limit:'A low relative height alone does not establish flood risk. The selected streams and elevations control the result. Unconnected edge routes keep their terrain colors.',
   controls:[head,['high','Height scale',.02,.4,.01,.16,'Color the map red at this relative drop in synthetic height units.'],gamma],
   before:{head:15},labels:['Many reference channels','Relative height'],
   cue:'Follow blue strips along the river and into high valleys. A high valley floor can be as blue as a low downstream flat.',
   note:'HAND uses hydrologic connectivity to identify the relevant drainage. This demonstration measures vertical drop on the conditioned heightmap and gives zero to cells already in a channel. It has no water-level or discharge model.',
   experiment:'Pin a dense stream network. Raise the threshold until one upstream channel disappears. Check the height changes of the hillsides that drained into it.',
   request:'Map local height above drainage for a synthetic landscape. Keep the flow grid fixed. Show the selected channels and distinguish routes that leave the map.',
   verify:'Offset all heights by the same amount and recompute. Connected HAND values should remain unchanged. A drop of 4 over either a straight or a long route should read 4.'
  },{
   mode:'shreve',term:'Shreve stream magnitude',links:'rankStreams',
   question:'How do I make a river grow whenever a new tributary joins it?',
   why:'Give every headwater one unit. At each junction add the incoming magnitudes. Even the smallest side branch increases the downstream count.',
   limit:'This counts channel sources. A tiny spring and a large spring both start at one, and changing the channel threshold changes the count.',
   controls:[head,['ceiling','Darkest magnitude',2,110,2,28,'Map this many headwaters to the darkest ink on a logarithmic scale.'],stroke],
   reference:'strahler',before:{ceiling:5},labels:['Strahler order','Shreve magnitude'],
   cue:'Trace a thick river past a small tributary. Its Shreve count increases even if its Strahler order stays the same. The two ink scales differ.',
   note:'GRASS documents Shreve magnitude as an additive ordering. Strahler instead raises the highest incoming order only on a tie. The blue strokes here encode hierarchy, without measuring actual water volume.',
   experiment:'Lower Darkest magnitude to 8. Track the first few joins from a headwater. Pin the result and raise Channel threshold to remove short branches.',
   request:'Set stream hierarchy from the number of upstream sources. Use the same extracted channels for Shreve and Strahler. Label their different scales.',
   verify:'Merge two headwaters, then add a single tributary. Shreve should reach 3 while Strahler stays at 2. A mouth must count every upstream headwater once.'
  },{
   mode:'hack',term:'Hack stream hierarchy',links:'rankStreams',
   question:'How can I give one river a continuous name all the way upstream?',
   why:'Start a main stem at the outlet. At each fork, let the branch with the most upstream area continue the stem. Side branches receive the next order number.',
   limit:'Largest catchment and longest path can choose different continuations. A drainage order does not determine the historical name of a river.',
   controls:[head,hierarchyCap,stroke],reference:'links',labels:['Count every junction','Follow main stems'],
   cue:'Look for a continuous thick navy line. At each fork one upstream branch keeps that width. The other becomes lighter.',
   note:'GRASS r.stream.order offers Hack or Gravelius hierarchy and allows accumulation to select the main branch. This example starts at order one for each outlet, increments on side branches and breaks equal-area ties by traversal order.',
   experiment:'Reduce Order scale to 3. Pin the network, then increase Channel threshold. Track which trunk continues through the remaining junctions.',
   request:'Identify a continuous main stem for each catchment using upstream area. Preserve every flow link. Explain how ties and side tributaries are labeled.',
   verify:'Trace upstream from an outlet. Exactly one branch at each fork keeps the current order. Every other incoming stream increments by one.'
  },{
   mode:'links',term:'Topological stream distance',links:'rankStreams',
   question:'How many river junctions lie between here and the outlet?',
   why:'Count stream links instead of map distance. Move one order farther from the outlet whenever the upstream route crosses a junction.',
   limit:'A one-cell tributary and a long winding reach can each count as one link. This answers a branching question, not a journey time.',
   controls:[head,['ceiling','Link contrast',2,30,1,14,'Keep a visible difference for paths crossing many junctions.'],stroke],
   reference:'hack',before:{ceiling:6},labels:['Continuous stems','Links to outlet'],
   cue:'Start at a dark mouth and follow the river upstream. The line lightens at each fork even when it stays on the main stem.',
   note:'The topological ordering in GRASS measures distance through links to the catchment outlet. Our final reach counts as one. Crossing a confluence adds one regardless of how many tributaries meet in the cell.',
   experiment:'Keep the headwater threshold fixed and lower Link contrast to 5. Find the first reaches that have passed five junctions, then change the threshold.',
   request:'Label the number of channel links to the outlet. Keep the extracted channel graph unchanged and compare the result with a continuous main-stem order.',
   verify:'Stretch an unbranched reach without inserting a junction. Its topological order should stay fixed. Introduce a side branch and check both new upstream links.'
  }
 ])
 const stage=['stage','Water level',25,58,1,34,'Set the horizontal plane in hundredths of a height unit.']
 const gap=['gap','Cut through rim',0,35,1,0,'Lower a short section of the right-hand rim by this many hundredths.']
 const depth=['depth','Depth contrast',20,200,5,85,'Use darker blue for greater water depth. This only changes the colors.']
 fieldChapter('water','Wet ground and standing water',[
  {
   mode:'wetness',term:'Topographic wetness index',links:'wetIndex flowIndex',
   question:'Where might damp soil persist even away from a visible river?',
   why:'An area that receives a lot of runoff and drains gently scores high. The wetness index takes the logarithm of contributing area per contour width divided by local slope.',
   limit:'This is a terrain proxy. Rainfall, soil permeability and evaporation are absent. On near-flat ground the chosen minimum slope strongly affects the colors.',
   controls:[['floor','Minimum slope',1,100,1,8,'Use this many thousandths of rise per run as a lower bound before division.'],z,
    ['high','Darkest index',3,18,1,10,'Map the index from zero to this upper display limit. Negative values share the palest tone.']],
   before:{floor:95},labels:['High slope floor','Wetness proxy'],
   cue:'Compare the dark blue flats beside the valley trunk with the pale steep slopes. The bare rim has no downhill target.',
   note:'TauDEM defines the index as ln(a / tan β). Here unit cells give each site one unit of contributing area per unit width. The slope is the drop to its D8 receiver divided by step length, with an explicit floor to avoid division by zero.',
   experiment:'Pin minimum slope 95. Lower it to 2 with the same vertical scale and watch the flattest drainage paths darken.',
   request:'Build a wetness proxy using specific area and slope. Preserve the drainage grid, document the slope floor and compare the least steep valleys before painting damp ground.',
   verify:'Double the contributing area at a fixed positive slope. The unclipped index should increase by ln 2. Double an unclamped slope and check the opposite change.'
  },{
   mode:'power',term:'Stream power index',links:'flowIndex wetIndex',
   question:'Which slopes combine a large catchment with a steep drop?',
   why:'Multiply contributing area per contour width by downslope gradient. Steep channels with considerable upstream area stand out even when a flat valley carries more runoff.',
   limit:'The index only estimates where terrain might favor energetic flow. No velocity, stream width, actual rainfall or sediment strength is supplied.',
   controls:[z,tilt,['cap','Red at index',2,160,2,38,'Use a logarithmic color ramp to keep small branches visible.']],
   reference:'wetness',before:{floor:8,high:10},labels:['Wetness in blue','Power index in red'],
   cue:'Find a steep reach that turns red. Compare its position with the flatter blue reaches in the wetness map.',
   note:'GRASS reports the stream power index as a × tan β and the wetness index as ln(a / tan β). In this illustration both use unit cell widths, D8 accumulation and the grade of the next downhill step. Only the displayed power goes through a logarithmic color ramp.',
   experiment:'Hold Eastward rise fixed. Pin vertical scale 20, raise it to 60 and inspect the same channel at a steep step and at a flatter bend.',
   request:'Map a stream power index separately from the wetness field. Keep the terrain, cell size and contributing areas aligned. Identify reaches where their rankings differ.',
   verify:'With contributing area held fixed, doubling the gradient should double the raw power index. Verify this before applying a display transform.'
  },{
   mode:'gradient',term:'Channel gradient',links:'riverGrade flowDrop',
   question:'Where does a river suddenly steepen enough to suggest a rapid?',
   why:'Compare the vertical drop to the channel step length. A short steep reach can stand out from a long river that falls much farther in total.',
   limit:'One-step grades are sensitive to noise, terracing and depression filling. A large gradient is only a starting point for placing an illustrated rapid.',
   controls:[head,z,['high','Red at slope',.05,1,.05,.35,'A slope of 0.2 is a vertical drop of one fifth of the distance traveled.']],
   before:{head:20},labels:['Small and large streams','Selected channels'],
   cue:'Colored cells belong to the network. Blue means gentle and red means steep. Follow the color along one branch.',
   note:'GRASS r.stream.slope distinguishes a vertical difference from a gradient along a stream. Here the denominator is one cell or √2 cells according to the downstream direction. The terminal cell has no gradient.',
   experiment:'Set the threshold to 40 and pin it. Raise the vertical scale. Watch steep patches change color without moving the stream centerlines.',
   request:'Measure gradient along the existing channel graph. Preserve the map scale and path. Flag short steep sections for review before adding rapid effects.',
   verify:'A drop of one unit over a diagonal cell step should give a smaller gradient than the same drop over a cardinal step. Leave terminal sites unclassified.'
  },{
   mode:'fillDepth',term:'Depression depth raster',links:'sink',
   question:'How much terrain did the drainage repair actually raise?',
   why:'Subtract original elevations from a filled surface. The difference reveals hidden pits and the deepest parts of larger hollows.',
   limit:'The fill method treats pits as obstructions and may remove genuine lakes. The colors are hypothetical fill depths, not a measured water level.',
   controls:[['minimum','Smallest shown depth',1,40,1,4,'Hide fills smaller than this many thousandths of a height unit, including tiny flat-routing increments.'],tilt,depth],
   before:{minimum:34},labels:['Deeper hollows','Fill thickness'],
   cue:'Blue marks raised terrain. Lower the minimum depth to uncover shallow hollows that were also changed.',
   note:'Priority-Flood raises interior depressions to allow drainage to the boundary. This version adds a small increment over flat areas. The display threshold suppresses minor adjustments without altering the underlying filled surface.',
   experiment:'Pin a high minimum. Lower it gradually at a fixed tilt. Check whether the blue marks form isolated dots or broad basins.',
   request:'Preserve the raw DEM and show a difference layer after sink filling. Mark large edits for manual review and protect intentional closed lakes.',
   verify:'Every filled elevation must be at least its input height. On an open planar slope the difference should be zero. In a bowl verify the center rises to the spill elevation within the routing tolerance.'
  },{
   mode:'seaReach',term:'Connected coastal inundation',links:'wetEdge wetLake',
   question:'Why does a dry inland bowl turn into an ocean when I raise sea level?',
   why:'A height threshold paints every low cell. Starting from the map edge and growing only through submerged cells leaves a low inland bowl dry until a route opens.',
   limit:'This toy map treats all edges as possible sea and allows diagonal contact. Tides, defenses, groundwater, drainage infrastructure and time are absent.',
   controls:[stage,gap,depth],reference:'bathtub',labels:['All low cells','Reachable from sea'],
   cue:'Look inside the central ring of hills. Cut through the right-hand rim and watch for a sudden connection to the blue coast.',
   note:'NOAA’s mapping discussion separates water-connected areas from isolated low land. Here a synthetic rim surrounds a depression. Flood fill starts from every lower-than-level boundary cell and follows eight directions. The example is for fictional maps only.',
   experiment:'Choose After. Reset the rim cut to zero. Pin it, then deepen the cut until the inner basin joins the coast. Compare levels one step apart.',
   request:'Flood only below-level cells connected to an ocean seed. Preserve depressions that have no open path and state how corner contact is handled.',
   verify:'Create a low bowl enclosed by a rim above water level. It should stay dry until one opening falls below water level. Connected water must never exceed the simple height mask.'
  },{
   mode:'lake',term:'Seeded lake filling',links:'wetLake',
   question:'How do I fill one lake without flooding every valley at the same elevation?',
   why:'Grow water outward from one submerged point. A ridge stops the fill until the selected water plane reaches an opening.',
   limit:'The starting ring marks the lowest point on the current landscape. At high levels the lake can escape through the rim. A fixed level does not conserve a specified volume.',
   controls:[stage,gap,depth],reference:'bathtub',labels:['All low cells','One connected lake'],
   cue:'Find the white ring and follow its connected blue patch. Other low areas retain terrain colors until a route opens.',
   note:'GRASS r.lake accepts a seed and a water level. This illustration selects the lowest cell on the synthetic grid and fills lower-than-level neighbors in eight directions. Color encodes the difference between the level and the local ground.',
   experiment:'Keep the rim intact. Lower the plane until only a small patch remains beside the marker, then raise it gradually toward the spill point.',
   request:'Fill a single connected lake from a selected seed and level. Keep the original bed unchanged. Show depth and warn if the lake reaches a map edge.',
   verify:'Below the seed elevation there should be no wet cells. At a fixed seed and bed, raising the water level must keep every previously reached cell wet.'
  }
 ])
}
