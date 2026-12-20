{
 Object.assign(sources,{
  noiseReview:['Lagae et al. · Survey of procedural noise (PDF)','https://graphics.cs.kuleuven.be/publications/LLCDDELPZ10STARPNF/LLCDDELPZ10STARPNF_paper.pdf#page=6'],
  bands:['GRASS · Procedural noise and fractal surfaces','https://grass-tutorials.osgeo.org/content/tutorials/noise/noise.html'],
  gabor:['Lagae et al. · Sparse Gabor convolution','https://graphics.cs.kuleuven.be/publications/LLDD09PNSGC/'],
  phaseNoise:['Inria · Procedural phasor noise','https://radar.inria.fr/report/2019/mfx/uid34.html'],
  phasor:['Galin · Phasor noise kernels','https://perso.liris.cnrs.fr/eric.galin/Doc/Core/class_phasor2.html'],
  slopeWave:['Grenier et al. · Controlled terrain patterns','https://onlinelibrary.wiley.com/doi/10.1111/cgf.14992'],
  fractals:['Blender · Musgrave fractal families','https://docs.blender.org/manual/en/latest/render/materials/legacy_textures/types/musgrave.html'],
  signal:['Blender · Layering noise textures','https://docs.blender.org/manual/en/5.3/modeling/geometry_nodes/texture/noise.html'],
  fast:['Godot · FastNoiseLite settings','https://docs.godotengine.org/en/stable/classes/class_fastnoiselite.html'],
  curl:['Bridson-style flow fields · Improving curl noise (PDF)','https://people.compute.dtu.dk/jerf/papers/dfvn_lowres.pdf#page=2'],
  siteEdges:['Blender · Voronoi distance outputs','https://docs.blender.org/manual/en/4.3/render/shader_nodes/textures/voronoi.html'],
  vorMath:['Brown University · Voronoi diagrams and nearest sites (PDF)','https://cs.brown.edu/courses/cs252/misc/resources/lectures/pdf/notes09.pdf#page=1'],
  siteWeight:['CGAL · Regular triangulations and weighted points','https://doc.cgal.org/latest/Triangulation_2/index.html'],
  disks:['CGAL · Apollonius diagrams of disks','https://doc.cgal.org/latest/Apollonius_graph_2/group__PkgApolloniusGraph2Ref.html'],
  rasterDist:['GRASS · Distance transforms','https://grass.osgeo.org/grass-stable/manuals/r.grow.distance.html'],
  normDist:['SciPy · Distance metrics','https://docs.scipy.org/doc/scipy/reference/generated/scipy.spatial.distance.cdist.html']
 })
 const spots=['sites','Impulse count',20,200,5,85,'Add more repeatable kernel centers. Earlier centers stay put.']
 const radius=['radius','Kernel spread (cells)',5,23,1,13,'Expand the Gaussian envelope. The example stops each kernel after three standard deviations.']
 const wave=['wave','Wavelength (cells)',4,44,1,19,'Increase the distance between two consecutive wave crests.']
 const angle=['angle','Wave bearing (°)',0,345,15,45,'Rotate the direction in which wave phase changes, clockwise from north. Crests run across it.']
 const jitter=['scatter','Orientation spread (%)',0,100,5,35,'Vary local wave directions by up to a quarter turn on either side at the maximum setting.']
 const contrast=['amp','Height amplitude (%)',10,170,5,100,'Scale the signed deviation from a height of one half before shading.']
 fieldChapter('patterns','Waves and local kernels',[
  {
   mode:'impulses',term:'Sparse convolution noise',links:'noiseReview gabor',
   question:'How do I build a surface from scattered bumps without a visible grid?',
   why:'Scatter signed points and give each a smooth mound-shaped influence. Where influences overlap they add or cancel, creating continuous height changes.',
   limit:'A sparse set leaves large quiet areas. Near the edge this finite example lacks points from outside the tile.',
   controls:[radius,spots,contrast],before:{radius:5},labels:['Small kernels','Overlapping kernels'],
   cue:'Compare the empty gaps between small mounds with the blended hills that appear under wider kernels.',
   note:'Sparse convolution sums scaled copies of a kernel around random impulses. This variant uses a finite number of seeded positions and signed Gaussian mounds. A count-dependent gain reduces contrast changes when more kernels overlap.',
   experiment:'Pin 20 impulses. Increase the count at fixed spread and look for the empty areas filling in. Compare this with widening the original kernels.',
   request:'Generate a smooth height field from signed Gaussian kernels at scattered points. Keep the point sequence stable. Compare coverage and contrast as support grows.',
   verify:'A single isolated positive kernel must peak at its center. Equal and opposite kernels at identical coordinates should cancel. Check boundaries separately.'
  },{
   mode:'gabor',term:'Gabor noise',links:'gabor noiseReview',
   question:'How do I make irregular ridges that still share a direction and spacing?',
   why:'Place short waves inside soft local envelopes. Their frequency sets the crest spacing. Their orientations organize the field without forcing a single uninterrupted stripe.',
   limit:'Identical bearings can resemble fabric. Opposing phases also create quiet gaps. This finite tile does not repeat seamlessly.',
   controls:[wave,angle,jitter,radius,spots],reference:'impulses',labels:['Scattered kernels','Local waves'],
   cue:'Follow a group of crests. Rotate Wave bearing, then change only Wavelength to separate direction from spacing.',
   note:'Sparse Gabor convolution combines a Gaussian envelope and a sinusoidal carrier. This example sums a finite, seeded set of real-valued kernels with independent phases. It uses no erosion model.',
   experiment:'Pin Orientation spread at zero. Raise it to 90 and compare how long the ridges remain parallel. Keep the impulse count and wavelength fixed.',
   request:'Create oriented terrain detail with Gabor kernels. Preserve the seed and coarse land shape. Expose wave spacing separately from directional variation.',
   verify:'On one unclipped kernel, doubling the wavelength should double the distance between carrier cycles. Rotating the bearing by 90 degrees should rotate the crests accordingly.'
  },{
   mode:'phasor',term:'Phasor noise',links:'phaseNoise phasor gabor',
   question:'How can I keep ridges strong where ordinary waves cancel?',
   why:'Sum local waves as two-component vectors. Read the direction of the combined vector and use it to drive a fresh periodic profile. Most crests keep similar strength.',
   limit:'Where the sum is nearly zero, its angle is unstable. Pinches and pattern defects can remain even when the amplitude seems uniform.',
   controls:[wave,jitter,angle,radius,spots],reference:'gabor',labels:['Real Gabor sum','Phase-only profile'],
   cue:'Inspect places where the left pattern fades. The right side often keeps a strong crest, sometimes ending in a pinch.',
   note:'Phasor noise takes the phase of a complex Gabor sum. Here the cosine of that phase equals the real component divided by vector length. The height falls back to the midpoint when the length is effectively zero.',
   experiment:'Pin one orientation, then widen Orientation spread. Look for phase defects where differently oriented groups meet.',
   request:'Use the phase of a local wave sum to drive the terrain profile. Preserve wave centers and frequency. Compare amplitude loss and phase defects with the original Gabor field.',
   verify:'Scale both vector components by the same positive factor. The phase-only result should stay fixed away from the zero guard. Check a cancellation site for finite heights.'
  },{
   mode:'gullies',term:'Slope-guided erosion patterns',links:'slopeWave phasor',
   question:'How can I add small grooves that run down existing mountain slopes?',
   why:'Aim each wave across the local slope. The elongated crests and cuts then tend to run downhill, adding directional detail to the original mountain belt.',
   limit:'These are decorative cuts. They may stop on a slope or cross a divide. They do not enforce a downhill river path or conserve sediment.',
   controls:[['cut','Groove depth',0,160,5,75,'Lower crests of the phase pattern by up to this many thousandths of a height unit.'],
    ['wave','Wavelength (cells)',4,30,1,10,'Set the approximate spacing of the cuts.'],spots,radius],
   reference:'base',labels:['Mountain belt','Slope-guided cuts'],
   cue:'Look at the flanks rather than the skyline. Short grooves change direction along with the larger slopes.',
   note:'Grenier and colleagues use phasor-derived patterns for terrain enhancement. This smaller illustration samples a local gradient at each kernel center, turns the wave normal across it and subtracts a squared periodic profile with reduced weight in low-amplitude regions.',
   experiment:'Pin zero Groove depth. Increase it to 75 and halve Wavelength. Compare an open flank with a place where the terrain changes direction sharply.',
   request:'Align secondary grooves to the original local downhill direction. Preserve the large ridges. Separate decorative detail from any surface used for flow routing.',
   verify:'With depth zero return the original heights. Compare local groove orientation with the coarse gradient on an isolated sloping plane. Confirm that the detail never raises a sample.'
  },{
   mode:'spectrum',term:'Spectral terrain synthesis',links:'noiseReview bands',
   question:'How can I control whether the landscape is dominated by broad swells or fine ripples?',
   why:'Sum waves of known frequencies with different directions and phases. Reduce the amplitude at each doubling of frequency to favor larger landforms.',
   limit:'A small wave set can leave visible interference patterns. High frequencies near the sampling limit can alias. This finite sum does not reproduce a full random Fourier spectrum.',
   controls:[['fall','Amplitude falloff',0,240,5,100,'At 100, doubling frequency halves the amplitude. Zero gives every component the same amplitude.'],
    ['count','Wave count',4,80,2,38,'Distribute the waves across the same four frequency doublings.'],
    ['wave','Longest wave (cells)',48,288,8,192,'Scale all wavelengths. The shortest is one sixteenth of this length.']],
   before:{fall:0},labels:['Flat amplitudes','Frequency falloff'],
   cue:'Look for a broad hill under the ripples. Raise Amplitude falloff and observe which feature scales survive.',
   note:'The procedural-noise survey describes noise through its spectrum. This direct synthesis uses logarithmically spaced sinusoidal waves, randomized phase and orientation, and an amplitude power law. Total squared component amplitude is normalized.',
   experiment:'Pin a falloff of zero. Compare 100 and 200 at the same seed and wave count. Then reduce the count and check for visible repeated bands.',
   request:'Build terrain from random-phase spectral components with adjustable amplitude falloff. Preserve wavelength bounds and component directions. Compare broad and fine detail at matched energy.',
   verify:'At a falloff exponent of one, a component with twice the frequency should have half the amplitude. Verify the smallest wavelength remains resolvable by the grid.'
  }
 ])
 const octaves=['octaves','Layers',2,7,1,5,'Double coordinate frequency for each extra layer. Very fine detail can be too small to resolve.']
 const freq=['freq','Base frequency',.3,2.4,.1,1,'Scale the base coordinates before all layers. Higher values fit more features into the same map.']
 const gain=['gain','Amplitude retained',.2,.9,.05,.55,'Give each successive layer this fraction of the preceding amplitude.']
 const feedback=['feedback','Feedback gain',.1,4,.1,1.8,'Pass more of the current signal into the next layer’s local weight, up to a weight of one.']
 const strength=['strength','Warp amplitude',0,320,5,135,'Scale the coordinate offset. Zero reads the original ridge field.']
 const rate=['rate','Warp frequency',10,180,5,65,'Increase the spatial frequency of the displacement field relative to the base ridges.']
 fieldChapter('patterns','Controlling fractal detail',[
  {
   mode:'rotate',term:'Octave rotation',links:'bands noiseReview',
   question:'How do I stop the small hills from repeating the axes of the broad ones?',
   why:'Rotate coordinates between noise layers. Successive lattices no longer lay their directional artifacts along the same axes.',
   limit:'Rotation can complicate seamless repetition on a square tile. If the underlying noise has little directional bias, the main effect may just be a new pattern.',
   controls:[['spin','Turn per layer (°)',0,175,5,35,'Rotate the coordinates before evaluating the next finer layer.'],octaves,gain,freq],
   before:{spin:0},labels:['Aligned layers','Rotated layers'],
   cue:'Compare the large humps first. Then look for the smaller ridges that have moved or turned on top of them.',
   note:'Layered procedural noise combines signals at different scales. Here each subsequent octave receives a scaled, translated and rotated input. Rotation changes the orientation of its sampling lattice while preserving local distances within that octave.',
   experiment:'Pin zero turn. Try 35 and 90 degrees. A quarter turn realigns the square grid axes even though the feature values change.',
   request:'Rotate successive terrain-noise octaves around a stable origin. Preserve the coarsest layer, seed and amplitude sequence. Compare directional repetition and tile seams.',
   verify:'The first octave must remain identical. With turn zero the full field should equal an unrotated stack. Test tile boundaries explicitly if repetition is required.'
  },{
   mode:'stretch',term:'Anisotropic terrain noise',links:'noiseReview bands',
   question:'How can I stretch a landscape into long hills without stretching the entire map?',
   why:'Compress one component of the sampling coordinates. The field changes more slowly in that direction, lengthening the hills while preserving the map dimensions.',
   limit:'One fixed axis gives the whole map the same grain. This can conflict with ridges that turn or with a river that should cut across the structure.',
   controls:[['stretch','Stretch factor',1,7,.25,3.5,'Increase wavelength along the chosen axis.'],
     ['angle','Long axis (°)',0,165,15,45,'Rotate the stretched axis clockwise from north.'],freq,gain],
   before:{stretch:1},labels:['Equal wavelengths','Elongated detail'],
   cue:'Look for elongated rises along the selected axis. A larger factor changes their proportions without moving the map edges.',
   note:'Anisotropy means directional dependence. This coordinate transform resolves each position into components along and across the chosen axis, then divides only the along-axis component by Stretch factor before sampling layered noise.',
   experiment:'Set Stretch factor to four and pin the map. Rotate the long axis by 90 degrees. Compare feature length parallel and perpendicular to the axis.',
   request:'Stretch only the terrain noise along a named world-space axis. Preserve map size and prop transforms. Compare crest lengths across two perpendicular directions.',
   verify:'Two samples separated along the selected axis should move through noise coordinates at one divided by the stretch factor. Across the axis the sampling rate should be unchanged.'
  },{
   mode:'fold',term:'Ping-pong fractal noise',links:'fast n',
   question:'Why do nested ridges follow the same winding shape?',
   why:'Fold each noise value through a repeating triangular profile before adding it. A single smooth rise can cross the same output height several times, creating nested crests.',
   limit:'Tight folds can look like stacked contours. As the input varies rapidly, some ridges become thinner than the grid can represent.',
   controls:[['folds','Triangle drive',1,9,.25,3.5,'Scale the incoming value before it bounces between zero and one.'],freq,octaves,gain],
   reference:'plain',labels:['Ordinary sum','Triangular folds'],
   cue:'Look for repeated outlines inside one broad hill. Increase Triangle drive to create additional turns.',
   note:'FastNoiseLite exposes a ping-pong fractal type. This illustration applies a triangle wave with period two to each scaled octave and averages the results using the same amplitude schedule as the baseline.',
   experiment:'Lower the layers to two. Pin Triangle drive one, then raise it to five and trace the neighboring contours carved from a broad slope.',
   request:'Fold octave values through a controllable triangular wave for nested terrain ridges. Keep the coordinate seed and base frequency fixed. Check small-feature aliasing.',
   verify:'The triangle profile must map inputs zero, one, two and three to zero, one, zero and one. Confirm each folded octave stays in range.'
  },{
   mode:'multiply',term:'Multiplicative multifractal terrain',links:'signal fractals',
   question:'How do I make fine variations build more strongly on high ground?',
   why:'Use noise layers as factors in a product. A later factor changes a large accumulated height by more than a small one, producing variable roughness across the map.',
   limit:'Several large factors can create extreme peaks. Very small factors can suppress detail. Here each factor has a positive floor and the palette saturates at the extremes.',
   controls:[['modulation','Factor strength (%)',0,140,5,85,'Increase how far each layer can move its factor from one.'],gain,octaves,freq],
   reference:'plain',labels:['Add layers','Multiply factors'],
   cue:'Compare crests and flats. The product gives some hills a stronger fine structure while other regions become subdued.',
   note:'The Blender noise references distinguish additive and multiplicative fractal combinations. This teaching variant multiplies one plus each weighted signed octave, with a minimum factor of 0.05, then maps the product around a midpoint height.',
   experiment:'Pin Factor strength at 40 and raise it to 110. Compare the tallest white regions with the green areas between them.',
   request:'Build spatially variable roughness with multiplicative factors. Preserve frequency bands and seed. Report the unclipped elevation range before coloring.',
   verify:'At zero modulation every factor should be one. Apply an identical last factor to two different partial products and verify their absolute changes scale with their prior values.'
  },{
   mode:'hybrid',term:'Hybrid multifractal terrain',links:'signal fractals',
   question:'How do I keep rough peaks but let small foothills fade into smooth plains?',
   why:'Add each layer using a weight inherited from earlier signals. A low early value leaves less room for later detail. A high value can pass the full amplitude through.',
   limit:'An overly low offset or gain can erase nearly all fine layers. A large gain can saturate the weights and leave the surface equally rough everywhere.',
   controls:[feedback,['offset','Signal offset',-25,35,1,0,'Add this many hundredths to the raw octave before it controls later detail.'],gain,octaves,freq],
   reference:'plain',labels:['Fixed amplitudes','Inherited weights'],
   cue:'Check where fine texture stops partway down the mountain. Raise Feedback gain until more of the plains take on detail.',
   note:'Hybrid multifractals combine addition with multiplication. In this example the current nonnegative octave is added at its local weight. That weight is multiplied by the signal and feedback gain, then clamped for the next octave.',
   experiment:'Pin a feedback gain of 0.6. Raise it to three while keeping the offset fixed. Compare the same summit and the quiet area next to it.',
   request:'Use earlier noise values to gate fine terrain detail. Preserve the primary shape and expose the feedback gain. Compare relief on lowlands with high slopes.',
   verify:'A zero inherited weight must silence all following layers in this model. Check that the local weight stays between zero and one at every layer.'
  },{
   mode:'ridgeLoop',term:'Ridged multifractal feedback',links:'signal fractals',
   question:'How do I make narrow secondary ridges gather along larger ones?',
   why:'Fold each signed octave toward a crest, square it, then use the resulting crest strength to control the next octave. Strong coarse ridges invite finer ridges.',
   limit:'Too much feedback can fill every slope with competing wrinkles. Low offsets can remove entire areas of smaller structure.',
   controls:[['offset','Crest offset',50,125,5,95,'Set the height, in hundredths, from which the absolute signal is subtracted before squaring.'],feedback,gain,octaves,freq],
   before:{feedback:.2},labels:['Weak feedback','Nested ridges'],
   cue:'Follow a major crest across the split. Look for branching detail along its shoulders and for quieter valley floors.',
   note:'Ridged multifractals fold a signal and feed weighted ridge strength into later layers. Here each contribution starts with the squared positive remainder of the offset minus the absolute signed noise. This is a geometric procedure, independent of water flow.',
   experiment:'Pin Feedback gain at 0.2. Increase it gradually without changing Crest offset. Then lower only the offset to narrow the active area.',
   request:'Gate small ridged octaves with previous crest strength. Preserve the coarse ridge field. Compare valley roughness with the amount of branching near high crests.',
   verify:'At a fixed offset, opposite signed inputs of the same magnitude should produce equal folded values. Check that a zero crest suppresses later contributions at that location.'
  },{
   mode:'weighted',term:'Weighted fractal amplitude',links:'fast n',
   question:'Can I fade just the noisy detail over low patches of a terrain field?',
   why:'Multiply the next amplitude by a blend between one and the current signal. Turning up the weighting gradually ties detail to earlier heights.',
   limit:'Repeated attenuation can leave distant octaves almost silent. This control changes roughness in addition to the ordinary gain shared by all locations.',
   controls:[['weight','Local weighting (%)',0,100,5,80,'At zero the same amplitude schedule applies everywhere. At full strength each octave scales the following weight.'],gain,octaves,freq],
   before:{weight:0},labels:['Global gain','Local weighting'],
   cue:'Keep the broad hills in view and check whether fine texture survives in the lower green pockets.',
   note:'FastNoiseLite exposes weighted fractal strength. This implementation compounds the local attenuation while keeping the global normalization fixed. At zero weighting it reduces to an ordinary weighted sum of signed gradient noise.',
   experiment:'Pin zero Local weighting. Raise it to 100 and increase Amplitude retained. Compare the high areas with the quiet ones.',
   request:'Expose a continuous strength for local octave attenuation. Preserve the first octave, frequency progression and global gain. Compare the effect at both weighting limits.',
   verify:'Weight zero must recover the baseline sum. At full weighting, a current value of zero should remove every later contribution at that location.'
  }
 ])
 fieldChapter('patterns','Bending coordinate fields',[
  {
   mode:'parallel',term:'Independent domain warping',links:'fast n',
   question:'How do I bend ridges with several displacement scales that stay independent?',
   why:'Sample every displacement octave at the original position, then add the offsets before looking up the terrain. A large bend does not move the smaller displacement fields themselves.',
   limit:'The sum can still fold a feature or move it across a protected boundary. Independent sampling does not guarantee a one-to-one mapping.',
   controls:[strength,rate,octaves],reference:'cascade',labels:['Progressive displacement','Original coordinates'],
   cue:'Inspect the bends inside a large curve. The small displacement pattern is anchored to the map on the right.',
   note:'FastNoiseLite distinguishes independent and progressive warp octaves. Here both use the same seeded value fields and halve the amplitude at each doubling of frequency. Independent sampling keeps all inputs in the original coordinates.',
   experiment:'Set Warp amplitude to zero and pin it. Raise it to 150 with two layers, then increase the number of layers. Look at a ridge beside a major bend.',
   request:'Accumulate independent domain-warp octaves at original world coordinates. Preserve the base terrain seed. Compare with a progressive warp of the same amplitudes.',
   verify:'Reorder the sampling and summation of a fixed set of independent displacement fields. Apart from floating-point error the sum should stay the same.'
  },{
   mode:'cascade',term:'Progressive domain warping',links:'fast n',
   question:'How can tiny bends follow a larger twist instead of cutting across it?',
   why:'Pass the displaced coordinates into the next, finer warp. Each new detail follows a location already shifted by broader bends.',
   limit:'Small changes to an early displacement can radically change later samples. Tight folds can stretch map detail and break route masks.',
   controls:[strength,rate,octaves],reference:'parallel',labels:['Independent offsets','Progressive displacement'],
   cue:'Look where the same major bend acquires a curled edge. Increase the layer count and watch the finer twists inside it.',
   note:'In a progressive warp, the second offset is read at the result of the first warp. The order of operations therefore matters. This example uses the same component seeds and amplitudes as the independent version.',
   experiment:'Pin two layers. Increase to six and compare a quiet stretch with a tight bend. Lower Warp amplitude until the two methods nearly agree.',
   request:'Feed each warp into the next sampling coordinate. Preserve the base noise and amplitude schedule. Inspect protected landmarks and route continuity under stronger warps.',
   verify:'With one displacement layer the progressive and independent algorithms should agree. At zero amplitude both must recover the unwarped source.'
  },{
   mode:'curl',term:'Curl-noise displacement',links:'curl noiseReview',
   question:'How can I swirl a pattern around hills without pointing everything into their centers?',
   why:'Rotate the gradient of a smooth scalar field by a quarter turn. The resulting vectors run along equal-value lines and create a circulating displacement.',
   limit:'A divergence-free velocity does not make one large displacement exactly area preserving. Large offsets can fold the texture. No fluid dynamics are solved.',
   controls:[strength,rate,['octaves','Reference layers',2,7,1,4,'Set how many layers build the ridged terrain sampled by the circulating displacement.']],
   before:{strength:0},labels:['Straight sample','Curl displacement'],
   cue:'Look for hooked strokes around the centers of circulation. Smaller amplitudes reveal where the field begins to turn.',
   note:'Curl-noise methods construct a velocity from a potential. In two dimensions the perpendicular gradient is divergence free for a smooth scalar field. This illustration evaluates a central difference in noise coordinates and applies one coordinate offset.',
   experiment:'Pin Warp amplitude at zero. Increase it slowly with Warp frequency below 50. Inspect how curls tighten as frequency rises.',
   request:'Use a perpendicular-gradient velocity field to swirl decorative relief. Preserve the potential and base noise seeds separately. Compare the unwarped and displaced shapes.',
   verify:'On a linear potential the field should be constant and perpendicular to its gradient. Test interior divergence with the same central stencil before using finite displacements.'
  }
 ])
 const cols=['cols','Site columns',3,13,1,7,'Put one site in each lattice cell. The row count follows the map aspect ratio.']
 const spread=['jitter','Site scatter (%)',0,100,5,85,'Move the sites away from cell centers without changing the lattice count.']
 const width=['width','Edge width (cells)',1,14,1,4,'The height above the base falls to roughly 37% when the input distance equals this width.']
 const siteScale=['amp','Height scale (%)',25,150,5,90,'Scale the displayed distance relative to site spacing before coloring.']
 const strengthSite=['weight','Radius scale (%)',0,160,5,95,'Set the maximum site radius relative to the average horizontal spacing.']
 const reach=['limit','Red at distance (cells)',4,65,1,26,'Show red at this distance or farther from every site.']
 fieldChapter('patterns','Cell edges and territories',[
  {
   mode:'runner',term:'Second-nearest cellular distance',links:'siteEdges fast',
   question:'How do I locate places with two nearby centers instead of just one?',
   why:'Rank the distances to all sites and read the second one. A low value requires a second nearby site, so pairs of close points form distinctive troughs.',
   limit:'Two distant sites can tie along a boundary. A large second distance does not tell you whether the nearest distance is also large.',
   controls:[spread,cols,siteScale],reference:'nearest',labels:['Nearest distance F1','Second distance F2'],
   cue:'Compare low green dimples at individual sites with the lower shapes that appear between close pairs.',
   note:'Cellular noise calls the nearest distance F1 and the next F2. This evaluation tests all finite sites on the tile, including distant candidates. Values are scaled by column spacing for display.',
   experiment:'Pin Site scatter at zero. Increase it to 100 and look for places where two centers move unusually close together.',
   request:'Expose first- and second-nearest distance fields over one seeded set of sites. Preserve positions across outputs. Inspect close pairs and empty zones.',
   verify:'F2 must never be smaller than F1. At a midpoint between two isolated sites they should agree. At either site F1 is zero but F2 remains the separation.'
  },{
   mode:'cellGap',term:'F2 minus F1 fracture mask',links:'siteEdges fast vorMath',
   question:'How do I turn the ties between neighboring cells into visible seams?',
   why:'At a cell boundary the nearest and next-nearest distances match. Make small differences bright and the shared edges rise into a connected ridge network.',
   limit:'Equal differences need not mean equal physical distance to an edge. Narrowly spaced sites can produce thicker ridges than more distant sites.',
   controls:[width,spread,cols],reference:'nearest',before:{amp:95},labels:['Nearest distances','Distance gap'],
   cue:'Trace a pale ridge midway between two sites, then compare its width close to a corner and along a long straight stretch.',
   note:'The distance difference vanishes at a Euclidean Voronoi boundary. Here an exponential falloff maps that difference to height. Its width is measured in units of the distance gap, not perpendicular map distance.',
   experiment:'Pin a width of two. Raise Site scatter until some neighboring centers lie close together. Check whether their shared seam becomes wider.',
   request:'Generate a fracture mask from the difference between the two shortest site distances. Preserve sites and compare apparent edge width in crowded and open areas.',
   verify:'At a tie the seam should reach full strength. Test two nearly coincident sites against a widely spaced pair and document how the same gap cutoff changes visible width.'
  },{
   mode:'bisector',term:'Exact Voronoi edge distance',links:'siteEdges vorMath',
   question:'Why do some procedural cracks look twice as wide as others?',
   why:'Measure the shortest perpendicular distance to any boundary of the current cell. A fixed distance falloff then produces more uniform border widths.',
   limit:'Testing every site pair costs more than tracking two nearest distances. The outside edge of this finite map is not treated as an additional fracture.',
   controls:[width,spread,cols],reference:'cellGap',before:{width:8},labels:['F2 minus F1','Perpendicular distance'],
   cue:'Compare narrow cells with wide ones. Both versions use matched widths along the line between site centers. Check the corners.',
   note:'For the nearest site A and a competitor B, subtract squared distances and divide by twice the site separation to get distance to their bisector. The minimum over all competitors is the distance to the cell boundary. The reference uses twice the width parameter for the raw distance gap.',
   experiment:'Pin Edge width at four. Increase Site scatter and inspect thin and wide cells side by side. Look for an even border away from junctions.',
   request:'Use perpendicular Voronoi boundary distance for constant-width seams. Preserve the existing site set. Compare edge thickness at several angles and site separations.',
   verify:'For two sites at horizontal positions zero and ten, a sample at three should report two units from the bisector. Moving parallel to that boundary must preserve the distance.'
  },{
   mode:'disks',term:'Voronoi inscribed disks',links:'siteEdges vorMath',
   question:'How can I give each scattered dome its own size without overlapping its neighbor?',
   why:'Use half the distance from each center to its nearest other center as its radius. Close neighbors get small footprints while isolated points can grow larger.',
   limit:'This is a conservative spacing rule. It leaves gaps and does not maximize the total packed area. A footprint can also be clipped at the map edge.',
   controls:[['fill','Radius used (%)',20,100,5,95,'Use this share of the safe radius for the dome.'],spread,cols],
   before:{fill:35},labels:['Small footprints','Neighbor-limited disks'],
   cue:'Inspect the domes around a closely spaced pair. Increase Radius used until the closest mutual neighbors nearly touch.',
   note:'Blender’s N-sphere radius uses half the nearest-neighbor separation. Any pair of radii computed this way sums to at most the distance between their centers. The demo gives each disk a rounded cap profile.',
   experiment:'Pin Radius used at 100. Vary Site scatter. Look for tangent pairs and for larger quiet spaces around a small group.',
   request:'Size each dome from half its nearest-neighbor distance. Preserve the sampled centers. Check non-overlap and flag footprints extending past the map boundary.',
   verify:'For every pair, test that the sum of radii never exceeds center separation. A pair that are each other’s nearest neighbor should touch at full radius.'
  },{
   mode:'power',term:'Power diagram territories',links:'siteWeight vorMath',
   question:'Can I grow important provinces while keeping straight borders?',
   why:'Assign each location to the site with the smallest squared distance minus squared site radius. Weights shift the bisectors but keep the pairwise boundaries straight.',
   limit:'A sufficiently weak site can lose its entire territory. The rule ignores actual travel time and terrain barriers.',
   controls:[strengthSite,cols,spread],reference:'voronoi',labels:['Equal influence','Power diagram'],
   cue:'White rings mark the sites. Watch straight boundaries slide away from stronger sites. Some rings may lose their own colored area.',
   note:'Power diagrams use the power distance to a weighted point. Subtracting the competing squared-distance expressions cancels the shared quadratic term, leaving a line. Each site receives a deterministic radius scaled by Radius scale.',
   experiment:'Pin zero radius. Increase the radius scale to 130. Inspect a border between two neighboring sites and look for hidden sites.',
   request:'Use a power diagram for weighted territory growth. Keep centers and weights inspectable. Report sites with no area and compare against an ordinary Voronoi diagram.',
   verify:'At equal weights the ordinary Voronoi partition must return. Two sites at zero and ten with radii six and zero on a line meet at 6.8.'
  },{
   mode:'additive',term:'Additively weighted Voronoi regions',links:'disks vorMath',
   question:'How do I make stronger towns push curved borders into nearby territory?',
   why:'Subtract a site’s radius from its ordinary distance. This grants a fixed head start. With unequal radii the line of equal adjusted distance usually curves.',
   limit:'The adjusted distance can be negative inside a site disk. Large head starts may hide another site completely. Barriers and road costs are absent.',
   controls:[strengthSite,cols,spread],reference:'power',labels:['Squared power rule','Additive head start'],
   cue:'White rings stay fixed. Look at borders far from the line joining two centers. Curvature is easiest to see with unequal weights.',
   note:'CGAL calls the additively weighted construction an Apollonius diagram of disks. It compares distance minus radius. Power diagrams compare squared distance minus squared radius. They need not give the same territory to a site.',
   experiment:'Pin Radius scale near 100 and compare the curved and straight edges. Return to zero to recover equal influence.',
   request:'Grow territories from disks using a fixed distance head start. Preserve site locations. Compare the borders with squared weighting and report hidden territories.',
   verify:'Along the line from zero to ten with radii six and zero, adjusted distances must tie at eight. Equal radii must reproduce unweighted membership.'
  }
 ])
 fieldChapter('patterns','Distance fields for maps',[
  {
   mode:'taxicab',term:'Manhattan distance field',links:'rasterDist normDist',
   question:'Why should a movement radius look diamond-shaped on a square map?',
   why:'With only cardinal movement, a journey requires horizontal steps plus vertical steps. Equal-cost boundaries around one site form diamonds.',
   limit:'This formula assumes every step is legal and equally expensive. Walls, roads and slopes need a route search or cost-distance field.',
   controls:[reach,spread,cols],reference:'euclidean',labels:['Straight line','Cardinal steps'],
   cue:'Blue areas lie near a white site. Compare the diagonal corners of their reach with the round straight-line neighborhoods.',
   note:'GRASS supports Manhattan distance to a nearest feature. The continuous version here adds the absolute coordinate differences to each site and keeps the minimum. The sites can sit between cell centers.',
   experiment:'Set Site columns to three and pin a small distance limit. Increase the limit until neighboring blue diamonds approach each other.',
   request:'Compute the nearest-site distance mask for cardinal movement. Keep the sites and grid fixed. Compare against straight-line distance and document the lack of obstacles.',
   verify:'A displacement of three columns and four rows should cost seven cardinal steps. With the same points Euclidean distance should be five.'
  },{
   mode:'chess',term:'Chebyshev distance field',links:'rasterDist normDist',
   question:'Why does a unit with equally cheap diagonal moves cover a square?',
   why:'A diagonal can reduce both coordinate differences at once. The longer difference sets the step count, so equal-cost neighborhoods are squares.',
   limit:'If diagonal steps cost more than cardinal steps, this underestimates their cost. It also ignores corner blocking and barriers.',
   controls:[reach,spread,cols],reference:'taxicab',labels:['Four directions','Equal-cost diagonals'],
   cue:'Compare the corners of the cool neighborhoods. Reach grows fastest along diagonal directions when each move costs one.',
   note:'Chebyshev distance is the maximum absolute coordinate difference. GRASS also names this the maximum metric. Here the displayed value is the minimum over the same continuous site positions used in the cardinal comparison.',
   experiment:'Pin a small distance limit and try fewer sites. Check whether equal-color bands around isolated sites become axis-aligned squares.',
   request:'Use Chebyshev reach for unobstructed eight-way movement with equal step costs. Preserve the sites and grid. Compare corner coverage against four-way movement.',
   verify:'From a tile displaced by three columns and four rows, three diagonal steps and one cardinal step should reach the target in four moves.'
  },{
   mode:'minkowski',term:'Minkowski distance field',links:'normDist',
   question:'How do I blend a diamond-shaped influence area into a circle or rounded square?',
   why:'Change the power used to combine axis distances. One gives Manhattan diamonds, two gives Euclidean circles and larger exponents approach square neighborhoods.',
   limit:'A continuous shape parameter is useful for masks. An actual movement system needs a matching cost rule before these colors can represent reachable tiles.',
   controls:[['norm','Distance power',1,8,.25,3.5,'Raise each absolute coordinate difference to this power and take the matching root of their sum.'],reach,spread,cols],
   reference:'euclidean',labels:['Euclidean reach','Adjustable metric'],
   cue:'Look at an isolated white ring. Watch its equal-color outline change shape while the axis-aligned radii remain fixed.',
   note:'SciPy defines Minkowski distance from the p-norm. The demo restricts p to one or greater and uses identical units on both axes. It evaluates every site to avoid assuming Euclidean ownership.',
   experiment:'Pin power one. Compare two and eight at the same seed. Look for a boundary where the identity of the nearest site changes.',
   request:'Build a nearest-site falloff mask using an adjustable Minkowski norm. Keep axis units and sites fixed. Compare the contours at powers one, two and eight.',
   verify:'Check the displacement three by four. Expect seven at power one and five at power two. At larger powers the result should approach four from above.'
  }
 ])
}
