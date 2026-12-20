// Baseline labels and cues for each comparison. Live values are shown by the guide.
const pairs={}
function examples(lines,kind='Terrain render'){
 for(const line of lines.trim().split('\n')){
  const [id,a,b,left,right,cue]=line.split('|')
  pairs[id]={a,b,left,right,cue,kind}
 }
}
examples(`
simplex-and-opensimplex|gradient|simplex|Square lattice|Simplex noise|Look for repeated directions in the hills. Turn the gradients to reshape the hills while keeping the triangular grid fixed.
midpoint-displacement-and-diamond-square|diamondBase|diamond|2 subdivision passes|Diamond–square|Start at two passes and add one at a time. Watch new ridges emerge between the existing high points.
world-wrapping-and-tiled-noise|unwrapped|periodic|Open edges|Wrapped edges|The left and right edges of the original tile meet at the center here. Move edge matching from 0% to 100% and watch the join disappear.
stream-order|river.channels|river.orders|Width by area|Strahler order|Follow two equally thick streams to a junction. Their combined stream is one order higher. Raise the minimum order to hide smaller branches.
glacial|valley|trough|V-shaped notch|Broad U-shaped floor|Inspect the central corridor. The broader floor and steeper shoulders are prescribed, without simulating ice.
fault|fewfault|fault|12 faults|120 faults|Trace the straight-edged breaks. Both maps use the same initial cuts and independently normalize their elevation range.
beach|isle|isle.beach|Original coastline|Beach agents|Compare the sandy fringe in full view. Short walkers flatten patches along the shore, leaving the northern strip alone.
diffuse|sketch|diffuse|Pinned lines|Interpolated ground|Two sinuous curves hold specific heights. Repeated averaging on a coarse grid fills in the terrain between them.
planet|flatworld|sphere|Flat coordinates|Spherical coordinates|This longitude-latitude map wraps left to right. In the second view both ends match and each pole has one height. The noise basis changes from 2D to 3D.
ridge|plain.view|ridge.view|Rounded hills|Ridged noise|Follow the skyline. Folding each noise layer around its midpoint makes narrow crests.
seed|chain|alt|Original seed|Alternate seed|Compare the positions of individual peaks. The broad mountain belt stays in the same place.
noise|white|single|Independent samples|Interpolated values|Look for continuous hills replacing salt-and-pepper heights.
gradient|single|gradient|Value lattice|Gradient lattice|Compare the shapes around the grid points. Both use a single layer with the same spacing.
octaves|single|plain|One layer|Six layers|The large landforms survive while smaller variations fill their slopes.
freq|broad|fine|Frequency ×0.47|Adjusted frequency|Count the hills across the width. The map extent stays fixed.
gain|plain|grain|Gain 0.52|Gain 0.77|Higher gain lets fine detail compete with the biggest hills.
gap|plain|gap|Frequency ratio 2.06|Frequency ratio 3.25|Look for a jump from broad slopes to much finer texture between successive layers.
fold|plain|billow|Plain sum|Absolute values|Follow the dark seams between rounded mounds. Folding the noise can create connected valleys.
warp|ridge|warp|Straight sampling|Warped coordinates|Trace a crest. The displacement field bends it without simply adding more height.
cells|cells|plates|Nearest-site peaks|Emphasized cell edges|On the right the two closest distances nearly tie along each ridge. Extra noise roughens the boundaries. This is a geometric proxy for plate edges.
chain|fold.view|chain.view|Ridges throughout|Mountain belt|The same ridge pattern is stronger along a winding spine and weaker near the sides.
rift|chain|rift|Continuous range|Lowered central strip|Follow the trough between two high shoulders. This is an authored rift shape.
uplift|chain|uplift|Base relief|Raised spine|A broad uplift mask raises the central band while the outer plains barely move. This illustrates the input to an erosion model.
island|land|isle|Unbounded terrain|Island falloff|Compare the frame edges. Lowering the perimeter separates a central landmass from the boundary.
sea|isle|sea|Sea level 0.29|Adjusted sea level|The same land surface is cut at two levels. Watch narrow land bridges and bays.
shelf|isle|shelf|Steep offshore gradient|Shallower shelf|The water tint encodes depth. Only submerged heights change.
bay|isle|bay|Original shore|Carved inlet|Look at the right coast. A height subtraction cuts inland along a horizontal band.
curve|plain|plain.exponent|Original height|Remapped height|Above one, the exponent lowers middle elevations. Below one, it raises them.
steps|chain|chain.steps|Continuous rise|Nine intervals per unit|Trace the level shelves and abrupt steps that replace steep slopes.
height|chain.height|chain|Height values|Shaded relief|White means high in the data view. Shadows and color translate the same field into landforms.
coarse|chain.coarse|chain|Coarse samples enlarged|Adjusted sampling|The same relief is sampled on two grids. Inspect the thin ridges and block-shaped edges.
lod|chain|chain.lod|Full sampling|Three density bands|The upper strip uses larger blocks. This deliberately visible example shows the detail tradeoff of distance-based sampling.
seam|chain.seam|chain|Mismatched coordinates|Adjusted coordinates|Inspect the central seam in full view. At zero offset the samples line up.
pad|chain.plain|chain.pad|Hard platform edge|Feathered platform|Check how the flat oval meets the existing slope. Its center stays level.
spline|chain|chain.spline|Original ground|Graded corridor|Follow the pale, sinuous bench across the range. A curve controls elevation and lateral falloff.
thermal|warp|warp.smooth|Sharp relief|Slope relaxation|Material passes from high cells to lower neighbors when the difference exceeds a threshold.
drops|chain|chain.drops|Original slopes|Particle erosion|Small descending paths remove or deposit material as the local slope changes. This simplified model stops at pits.
erode|chain|chain.erode|Uncut slopes|Flow-driven incision|Look for tributary cuts. This demonstration alternates drainage, slope-dependent cutting and relaxation.
dunes|plain|dunes|Omnidirectional texture|Wind-aligned bands|A warped wave creates repeating asymmetric-looking bands. This illustrates the target shape of dune modeling.
slope|chain|chain.slope|Altitude palette|Rock on steep terrain|Rock follows abrupt changes in height even below the highest summits.
aspect|chain|chain.aspect|Height colors|Slope orientation|The surface stays fixed. Opposite slope directions get different greens.
snow|chain|chain.snow|Height palette|Snow mask|The snow threshold increases on steep faces. Look for exposed rock among white caps.
rain|chain.temp|chain.rain|Uniform moisture|West wind proxy|Follow the color in the direction of the wind. Rising terrain depletes a simple moisture budget. The dry side turns ochre.
climate|chain.temp|chain.moist|Temperature alone|Moisture added|Compare lowland areas of similar elevation. A second field allows both dry and wet ground.
blend|chain.hard|chain.moist|Hard biome cutoff|Transition band|Look at the width of the green-to-ochre boundary. Both use the same humidity field.
wet|river|river.wet|Base surface|Accumulation tint|Dark green marks cells with larger uphill contributing areas. This is a wetness proxy.
hill|chain.gray|chain.hill|Flat material|Directional relief|A rotating light reveals slope orientation. The terrain itself stays fixed.
contour|chain|chain.contour|Shaded map|Height crossings|Dark marks sample equal-height crossings along rows. They are a raster preview of contours.
bands|chain|chain.bands|Continuous color|Elevation bands|A limited palette groups similar elevations without stepping the geometry.
flow|river|river.channels|Relief only|Downhill network|Follow tributaries toward the lower edge. The generator fills pits and selects the steepest of eight downslope directions.
sink|river.raw|river.channels|Pits left intact|Priority-Flood fill|Watch the short, disconnected paths join. A tiny extra gradient provides a route over filled flats.
width|river.thin|river.channels|Constant width|Width by accumulation|Compare tiny headwaters with the main stem. Width grows with the square root of contributing area.
threshold|river.channels|river.rare|205 upstream cells|1,850 upstream cells|Raising the threshold removes fine tributaries before the trunk disappears.
watershed|river.channels|river.watersheds|Stream paths|Outlet regions|Colors group cells that reach the same boundary outlet. Neighboring colors can meet at a divide.
`)
examples(`
square|square|hex|Square grid|Hex grid|Compare the directions available through shared edges. Both grids cover the same island.
vor|points|vor|Sites|Nearest-site regions|Each white border separates areas assigned to two different sites.
lloyd|vor|lloyd|Random sites|Relaxed sites|Tiny cells shrink in number as sites move toward the centers of their assigned areas.
dual|vor|tri|Region boundaries|Neighbor links|A line joins sites whose raster regions share an edge. This approximates a Delaunay graph.
jitter|points|jitter|Independent points|One per grid cell|Compare the largest empty patches. Both distributions contain 55 sites.
space|scatter|space|Independent positions|Minimum spacing|Compare overlaps and gaps. Random candidates closer than the chosen distance to any accepted tree are rejected.
cluster|scatter|cluster|Uniform sampling|Clustered stands|Look for clearings between groups. The same number of trees is requested in both views.
mask|space|mask|Spacing only|Height and slope filters|The summits become bare while trees occupy gentler ground.
sites|points|sites|Candidate pattern|Settlement study|The second map uses another candidate set, rejecting steep or high sites and spacing the survivors. The house markers indicate suggested sites.
route|direct|route|Straight connection|Least-cost path|Switch between full views. The computed road penalizes height changes and high elevations, so a longer route can win.
town|townGrid|townRadial|Rectangular blocks|Ring and spoke|Compare how many streets run straight through the center. These are authored street patterns on the same relief.
street|townGrid|townFlow|Rigid grid|River-aligned streets|Long streets follow offsets from the river. This is an example of a guiding field’s intended effect.
bridge|townFlow|townBridge|Many crossings|Limited crossings|Compare the number and positions of east–west connections along the same river.
lots|townGrid|townLots|Street blocks|Divided plots|Look between streets. The blocks away from water split into narrow parcels.
house|townLots|townHouse|Empty parcels|Building footprints|The building shapes leave strips of space around each footprint.
label|collide|label|Overlapping labels|Alternate positions|Compare each pair of town names. Alternating above and below the anchor resolves these staged collisions.
`,'Generated map')
examples(`
greedy-block-meshing|unitFaces|greedyFaces|Unit faces|Merged faces|The colored rock cells stay fixed. Thin outlines show the rectangles covering the same material pattern. Compare the counts above the cave.
marching-cubes|sectionBlocks|marchSquares|Block samples|Marching squares|Trace the pale contour along the tunnel. Smaller cells capture more bends. Changing the surface threshold shifts the boundary.
solid|sectionSolid|sectionCave|One surface|Underground cavity|Inspect the roof above the tunnel. This vertical slice shows why one height per horizontal position cannot describe a cave.
cave|sectionNoise|sectionTube|Thresholded noise|Swept passage|Scattered voids give way to a controlled centerline. These are sections through two different design approaches.
voxel|sectionBlocks|sectionCave|Block samples|Adjustable sampling|Compare the ceiling profiles. This cross-section illustrates resolution and the surface to reconstruct. It does not execute a 3D mesher.
`,'Terrain cutaway')
examples(`
kruskal-and-wilson-mazes|kruskal|wilson|Randomized Kruskal|Wilson walks|Both algorithms create one path between any two cells. Increase the horizontal weight to favor east–west passages.
wave-function-collapse|tiles|wfc|Independent tile ports|Weighted tile solver|Lower the decision count and step forward. Numbers show how many tiles still fit. Orange dots mark junctions. Look for paths lining up across tile edges.
walk|rock|walk|Scattered openings|One wandering digger|Cream marks floor. Each digger step touches the last, creating a connected trace.
ca|rock|ca|Random fill|Smoothed cave|A nine-cell majority rule rounds the edges of floor pockets. It can leave disconnected caves.
connect|ca|connect|Isolated pockets|Joined by tunnels|Orange marks new cuts connecting floor components by short right-angle paths.
component|ca|component|All floor|Largest reachable region|Cyan shows the biggest connected set of floor cells the player can occupy. Widening the player removes narrow passages.
maze|dfs|prim|Newest frontier cell|Mixed frontier|Compare winding runs with short branches. This growing-tree algorithm changes how it selects the next active cell.
braid|dfs|braid|Perfect maze|Extra openings|Orange shortcuts break some dead ends and create cycles in a previously tree-shaped maze.
bsp|bspRooms|bsp|Partitioned rooms|Sibling links|Each recursive split gets a connecting passage. Follow the links between large groups of rooms.
tree|rooms|tree|Separate rooms|Tree arrangement|S marks the start and E the exit. Six planned links span seven rooms. This authored topology illustrates a spanning tree.
loop|tree|loopy|Branching routes|Extra links|Inspect the lower and upper routes. The extra corridors give alternative ways to approach E.
wide|tree|wide|One-cell passage|Adjusted passage|The room centers stay fixed. Wider passages make more space for turning and passing.
key|locked|key|Key beyond lock|Adjusted key and lock|Start at S. Can you reach K without crossing L, then reach E?
goal|goal|fair|Reward near A|Adjusted reward|Compare the shortest walk from A and B to the star. The counts measure floor steps only.
tile|tiles|match|Independent tile ports|Shared edge rules|Look for cream paths ending at tile seams. Increasing port matching improves local continuity. This construction illustrates the rule without running a WFC solver.
weight|match|weights|Base edge rates|Adjusted edge rates|Compare east–west and north–south paths. Orange dots mark junctions of three or more paths.
`,'Generated layout')
examples(`
stats|stats|filtered|First 24 candidates|Solvable maps|The two orange squares must connect by cardinal steps. Red frames mark failures. Compare the accepted count with the candidate budget. The panel shows up to 24 successes.
select|filtered|archive|Any solution|Minimum route length|The search stops after 24 successes or 1,500 attempts. Few maps may qualify at high thresholds.
`,'Measured map samples')

examples(`
tpi|chain|chain.tpi|Original relief|Position relative to neighbors|Orange is above its neighborhood average and blue below. Watch a small ridge change role as you increase radius.
tri|chain|chain.tri|Original relief|Ruggedness|Bright orange marks large changes around each cell. Test the one-cell stride before sampling farther out.
localRange|chain|chain.localRange|Original relief|Highest minus lowest|Orange marks a wider height range. Follow both sides of the central mountain belt as the window grows.
localMean|chain.spikes|chain.localMean|Shared spike pattern|Local average|Find an isolated sharp speck. A wider mean lowers it but spreads its influence.
localMedian|chain.spikes|chain.localMedian|Shared spike pattern|Local median|Check the specks on the outer plain and the fine crests near the middle. Pin a small radius before widening it.
localMin|chain|chain.localMin|Original relief|Neighborhood minimum|Look where lower areas expand and a narrow high point is lost. No cell should rise.
viewpoint|chain|chain.viewpoint|Original relief|Visible from the marker|Gold is visible from the ring and blue is hidden. Slide the eye across the ridge or raise its height in cell-width units.
horizonAngle|chain|chain.horizonAngle|Original relief|Direct light test|Blue is blocked, gold is clear. Rotate the light clockwise from north. A higher sun should leave fewer blue cells.
skyOpenness|chain|chain.skyOpenness|Original relief|Sky hemisphere fraction|Blue indicates enclosure and pale cream indicates open sky. Try more directions before increasing the radius.
`)
examples(`
binaryMaze|dfs|binaryMaze|Depth-first maze|Binary tree maze|Follow the two long outer corridors to the favored corner. Compare the dead ends as the vertical bias changes.
sideMaze|binaryMaze|sideMaze|Binary tree maze|Sidewinder maze|Follow the uninterrupted top row. Increase run length and look for the single upward passage out of each run below it.
divideMaze|dfs|divideMaze|Depth-first maze|Recursive walls|Look for long unbroken walls with a single gap. Change how often the first cuts run vertically.
`,'Generated layout')
