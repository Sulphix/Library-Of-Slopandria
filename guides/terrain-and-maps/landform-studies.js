{
 const docs='https://grass.osgeo.org/grass-stable/manuals/'
 Object.assign(sources,{
  hornSlope:['Esri · Calculating a slope from elevation differences','https://pro.arcgis.com/en/pro-app/3.6/tool-reference/spatial-analyst/how-slope-works.htm'],
  demSlope:['GDAL · Slope operators and units','https://gdal.org/en/stable/programs/gdal_raster_slope.html'],
  angleSlope:['GRASS · Aspect, slope and curvature conventions',docs+'r.slope.aspect.html'],
  northness:['GRASS · Northness and eastness',docs+'addons/r.northerness.easterness.html'],
  shadeMany:['Relief Visualization Toolbox · Hillshading techniques','https://rvt-py.readthedocs.io/en/latest/listofvis_hillshade.html'],
  vrm:['GRASS · Vector ruggedness',docs+'addons/r.vector.ruggedness.html'],
  scales:['GRASS · Scale-dependent terrain parameters',docs+'r.param.scale.html'],
  forms:['Esri · Surface geometry and curvature types','https://pro.arcgis.com/en/pro-app/3.4/tool-reference/spatial-analyst/how-surface-parameters-works.htm'],
  geoshape:['GRASS · Geomorphons from sightlines',docs+'r.geomorphon.html'],
  ternary:['Esri · Directional comparisons in a geomorphon','https://pro.arcgis.com/en/pro-app/3.6/tool-reference/spatial-analyst/how-geomorphon-landforms-works.htm'],
  zenith:['Relief Visualization Toolbox · Positive and negative openness','https://rvt-py.readthedocs.io/en/latest/listofvis_openness.html'],
  slopeLaplace:['SciPy · Discrete Laplacian','https://docs.scipy.org/doc/scipy/reference/generated/scipy.ndimage.laplace.html'],
  bell:['SciPy · Gaussian kernel radius and spread','https://docs.scipy.org/doc/scipy/reference/generated/scipy.ndimage.gaussian_filter.html'],
  bilateral:['scikit-image · Bilateral filtering','https://scikit-image.org/docs/stable/api/skimage.restoration.html#skimage.restoration.denoise_bilateral'],
  sharpMask:['scikit-image · Unsharp masking','https://scikit-image.org/docs/stable/auto_examples/filters/plot_unsharp_mask.html'],
  morph:['scikit-image · Grayscale morphology','https://scikit-image.org/docs/stable/api/skimage.morphology.html']
 })
 const z=['z','Vertical scale',5,75,1,35,'Convert a unit of height to this many cell widths before measuring.']
 const step=['step','Derivative step (cells)',1,8,1,2,'Sample this far on each side of the center. Farther steps skip intermediate points.']
 const smooth=['soften','Pre-smoothing (cells)',0,8,1,0,'Average over a square of this radius first. Zero keeps the original samples.']
 const steep=['high','Red at slope (°)',15,90,1,55,'Use red for this slope angle and anything steeper.']
 const wide=['radius','Window radius (cells)',1,22,1,6,'Measure a square centered on this cell and clipped at the map edge.']
 const arc=['azimuth','Bearing (°)',0,345,15,0,'Rotate clockwise from north. East is 90 degrees.']
 const bend=['high','Full color',.01,.6,.01,.23,'Use full blue or red at this absolute curvature in inverse cell widths.']
 const curvature='The surface is sampled on a planar grid. Central differences estimate the derivatives, with nearest-edge extension. Sign conventions and the fitting procedure can differ between tools.'
 const open=['radius','Ray length (cells)',3,65,1,16,'Search this far along eight rays, stopping at the map edge.']
 const skip=['skip','Skip near cells',0,2,1,0,'Exclude samples up to this distance from the center to reduce the influence of the immediate surroundings.']
 const angle=['angle','Flat tolerance (°)',.5,35,.5,5,'Treat within-tolerance differences between nadir and zenith angles as level in that direction.']
 const shade=['scale','Full color (°)',4,50,1,19,'Color saturates this many degrees above or below a flat 90-degree reference.']
 fieldChapter('shape','Slope and surface direction',[
  {
   mode:'horn',term:'Horn slope estimate',links:'hornSlope demSlope',
   question:'How do I measure steepness when isolated samples make the slope jump?',
   why:'The Horn operator combines three parallel estimates of each horizontal derivative. The central line gets twice the weight of either neighboring line, reducing the impact of a single rough sample.',
   limit:'Averaging across the slope can mute a sharp break. A large sampling step can skip an entire cut bank.',
   controls:[step,z,steep],reference:'center',labels:['Four cross samples','Eight weighted samples'],
   cue:'Orange and red mean steeper ground. Inspect the speckled flanks of the central ridge at a one-cell step.',
   note:'GDAL offers Horn and Zevenbergen–Thorne gradient choices. For the Horn estimate this grid uses differences of opposite columns and rows, weighted 1, 2, 1. The angle comes from the arctangent of the combined gradient magnitude.',
   experiment:'Pin step one. Increase it to four and inspect a narrow slope. A broader sampling footprint can smooth the angle without changing the displayed elevation source.',
   request:'Compute a Horn slope raster using the physical grid spacing. Preserve the source DEM. Compare sharp banks and noisy ground against central differences.',
   verify:'On a plane rising one unit per horizontal unit in a single axis, every interior slope should be 45 degrees. Check this at two sample spacings.'
  },{
   mode:'center',term:'Central-difference slope',links:'demSlope angleSlope',
   question:'How steep is this terrain without averaging nearby rows?',
   why:'Subtract heights at opposite ends of a horizontal and vertical cross. Divide by the distance between each pair, then combine the two gradients to recover slope angle.',
   limit:'A thin crest can sit at the center of two equal samples and report zero slope. A large step measures across small changes.',
   controls:[z,step,steep],reference:'horn',labels:['Weighted stencil','Central cross'],
   cue:'Compare warm pixels at the edges of the summit. The central cross excludes the four diagonal samples.',
   note:'The first derivatives here use the cardinal differences of a central stencil, corresponding to the slope part of a Zevenbergen–Thorne operator on a complete uniform grid. Boundary samples use the nearest edge cell.',
   experiment:'Increase Vertical scale while holding step constant. Check which locations change slope angle and which remain nearly flat.',
   request:'Estimate slope from the four cardinal neighbors. Preserve source spacing and elevation units. Compare with an eight-neighbor estimate over a small rocky ridge.',
   verify:'A planar gradient of 0.3 east and 0.4 north has magnitude 0.5. Check the interior slope against arctan of 0.5, about 26.6 degrees.'
  },{
   mode:'aspect',term:'Compass aspect raster',links:'angleSlope',
   question:'Which direction does each hillside actually face?',
   why:'The downhill gradient is a compass direction. A cyclic palette gives opposite sides of a mountain different hues while neighboring directions near north stay similar.',
   limit:'Nearly flat terrain has unstable aspect. Exact flats retain the original land color. The compass convention differs across software.',
   controls:[step,smooth,['rotate','Hue offset (°)',0,345,15,0,'Rotate only the legend. At zero, north is rust, east yellow, south teal and west purple.']],
   reference:'relief',labels:['Elevation','Downhill bearing'],
   cue:'At zero offset, look for rust on north-facing slopes and teal on south-facing ones. Hue is direction, not slope strength.',
   note:'GRASS documents both mathematical and compass aspect conventions. This grid uses clockwise degrees from north, so a descending path toward the right reads 90 degrees. Palette rotation leaves the underlying bearing unchanged.',
   experiment:'Set the step to one. Raise Pre-smoothing and look for broader coherent patches. Return to zero pre-smoothing before rotating the hues.',
   request:'Color terrain by downhill compass bearing using a cyclic palette. Preserve elevations and distinguish flat cells. Document where zero degrees points.',
   verify:'Check four planar ramps descending north, east, south and west. Expect 0, 90, 180 and 270 degrees. A constant patch must have no assigned bearing.'
  },{
   mode:'align',term:'Northness and directional alignment',links:'northness angleSlope',
   question:'How do I find mostly north-facing hillsides without a seam at zero degrees?',
   why:'Project the downhill direction onto a chosen compass bearing. Facing toward it gives one, facing away gives minus one and a perpendicular slope gives zero.',
   limit:'Normalizing the direction ignores slope steepness. A barely tilted surface can have the same alignment as a cliff. Flat cells use a neutral score here.',
   controls:[arc,step,smooth],reference:'aspect',before:{rotate:0},labels:['Compass direction','Alignment score'],
   cue:'Warm slopes face the chosen bearing, blue slopes face away. Turn the bearing 180 degrees to exchange them.',
   note:'GRASS uses trigonometric components to turn circular aspect into comparable northness and eastness values. For a clockwise compass aspect the north component is its cosine. Setting Bearing to 90 selects eastness.',
   experiment:'Pin Bearing zero. Rotate to 180 and inspect both sides of one ridge. Try a more gradual change near 345 degrees.',
   request:'Generate a continuous aspect-alignment mask for a chosen bearing. Preserve geometry and treat very flat cells separately. Check continuity across north.',
   verify:'At a north target, 359 and 1 degrees must score alike. At opposite target bearings, the signed scores should sum to zero.'
  },{
   mode:'multi',term:'Multidirectional hillshade',links:'shadeMany',
   question:'Why do ridges parallel to the light almost disappear?',
   why:'Average light from several bearings so a feature missed by one direction can still have contrast under another. The heights stay fixed.',
   limit:'A very wide arc weakens the sense of a single light source. This illustration uses local surface normals and ignores cast shadows.',
   controls:[['span','Light arc (°)',15,330,15,150,'Spread the sampled bearings around the chosen center.'],
    ['lights','Light samples',2,14,1,5,'Average this many uniformly spaced directions including both ends of the arc.'],
    ['azimuth','Center bearing (°)',0,345,15,315,'Turn the center of the light arc clockwise from north.'],
    ['alt','Light elevation (°)',5,80,5,30,'Move the lights higher above the horizon.']],
   reference:'single',labels:['One light','Average of lights'],
   cue:'Follow a faint crease running toward the upper left. Check whether its sides become easier to distinguish under a wider arc.',
   note:'The Relief Visualization Toolbox discusses directional bias and multiple shaded relief images. This example averages positive normal-light dot products at equal angular intervals. The ink ramp maps dark to low illumination.',
   experiment:'Use a low light elevation and pin a narrow arc. Widen it, then rotate the center. Compare a broad valley with a sharp transverse ridge.',
   request:'Combine multiple hillshades of the same DEM to reveal features aligned with the main light. Preserve scale and compare the result against a single direction.',
   verify:'Every planar patch should retain constant interior tone. A horizontal surface should respond to elevation alone, with identical brightness across bearings and sample counts.'
  },{
   mode:'vrm',term:'Vector ruggedness measure',links:'vrm angleSlope',
   question:'How can I tell a smooth steep wall from broken rock?',
   why:'Average unit vectors that point out of the surface. A smooth tilted plane keeps them aligned. Broken terrain points them in different directions, shortening the average vector.',
   limit:'The measure cannot distinguish every pattern of roughness. Slope changes from a single sharp ridge can also produce a large spread in surface directions.',
   controls:[wide,step,z],reference:'center',before:{high:55},labels:['Slope angle','Variation of normals'],
   cue:'Red highlights disagreement between nearby normals. Find a slope that looks warm on the left but cool on the right.',
   note:'The vector ruggedness measure is one minus the length of the average unit normal. It ranges from zero for aligned normals toward one as directions cancel. The display reaches red near 0.29 to reveal subtle variation.',
   experiment:'Pin a radius of two. Increase the window to twelve cells and compare a long slope with a ridgeline surrounded by oppositely facing sides.',
   request:'Measure normal dispersion separately from steepness on the terrain. Preserve heights. Map both and compare continuous slopes against rocky crests.',
   verify:'Check a flat plane and a uniformly steep plane away from edges. Both should have zero vector ruggedness. A neighborhood spanning a sharp fold should score higher.'
  }
 ])
 fieldChapter('shape','Bends in the surface',[
  {
   mode:'profile',term:'Profile curvature',links:'forms scales',
   question:'Where does the ground change from a steep descent to a gentle runout?',
   why:'Take a vertical section along the downhill direction. Profile curvature measures how that slope bends as you move along it.',
   limit:'A perfectly flat point has no preferred downhill direction. Small height errors can swing the result. Check the sign convention before comparing tools.',
   controls:[step,z,bend],reference:'tangent',labels:['Across the slope','Along the slope'],
   cue:'Orange marks an upward bend like a footslope. Blue marks a downward bend like a shoulder. Follow the line of descent.',
   note:'Esri distinguishes curvature along a slope line from curvature tangent to a contour. This lesson uses an upward normal, with positive values for a bowl. '+curvature,
   experiment:'Pin the one-cell estimate and increase the step. Follow a downhill section to see which fine bends survive broader sampling.',
   request:'Measure normal curvature along the gradient and flag transitions from steep banks to flatter ground. Keep the DEM and spacing fixed and state which sign denotes a bowl.',
   verify:'Test a planar slope and a cylindrical bowl descending across its axis. Profile curvature should be zero on the plane and positive across the bowl away from its flat bottom.'
  },{
   mode:'tangent',term:'Tangential curvature',links:'forms angleSlope',
   question:'Where does the ground curve across the slope like a shallow trough?',
   why:'Measure normal curvature perpendicular to the downhill line. The cross-slope bend distinguishes a hollow that gathers nearby paths from a spur that separates them.',
   limit:'A hollow does not guarantee a stream. A perfectly flat point has no unique downhill direction. Noise and sample spacing matter.',
   controls:[step,z,bend],reference:'profile',labels:['Along the slope','Across the slope'],
   cue:'Orange marks concave cross sections and blue marks rounded spurs. Trace a side valley across several changes of grade.',
   note:'Tangential curvature is normal curvature along the contour tangent. Profile curvature uses the perpendicular tangent instead. Here a concave section has positive sign. '+curvature,
   experiment:'Identify an orange trough and pin step two. Increase the step and check whether small tributary hollows merge into the larger one.',
   request:'Mark across-slope hollows with tangential curvature. Preserve the source DEM. Compare against profile curvature before deciding where to add channel detail.',
   verify:'Use a channel with constant downhill grade and a parabolic cross section. Along its centerline expect positive tangential curvature and nearly zero profile curvature.'
  },{
   mode:'plan',term:'Plan curvature',links:'forms scales',
   question:'Where do contour lines turn sharply on the map?',
   why:'Follow a contour in plan view. A tight turn means greater projected curvature. Straight contour lines have zero plan curvature even when close together.',
   limit:'The estimate divides by slope magnitude. A barely sloping surface can exaggerate tiny height errors. Flat cells retain the original terrain color.',
   controls:[step,['high','Full color',.05,2,.05,.85,'Clip projected curvature at this absolute inverse radius in cell widths.'],
    smooth],reference:'tangent',before:{high:.23},labels:['Surface bend','Contour turn'],
   cue:'Blue denotes outward bulges and orange denotes inward bends. The two sides use separate scales. Look for tight turns beside a gentle slope.',
   note:'Plan curvature describes the horizontal projection of a contour. Tangential curvature describes a normal section of the 3D surface. Uniform vertical scaling cancels in the projected formula. '+curvature,
   experiment:'Smooth the source slightly, then compare steps one and four at the same color limit. Inspect turns on low ground for speckled estimates.',
   request:'Calculate projected contour curvature in horizontal distance units. Preserve the grid. Check low slopes and report any masking or smoothing used.',
   verify:'Test nested circular contours on a radially rising bowl. The magnitude should approach the inverse radius, and doubling all heights should leave it unchanged.'
  },{
   mode:'meanCurve',term:'Mean curvature',links:'forms',
   question:'Where does the terrain bend overall when there is no clear downhill line?',
   why:'Average the two principal curvatures of the surface. This gives a direction-independent signed bend, even at a level summit or basin floor.',
   limit:'Opposite bends can cancel. A saddle can have near-zero mean curvature while being far from a plane.',
   controls:[step,z,bend],reference:'relief',labels:['Source relief','Signed mean bend'],
   cue:'Orange marks a net bowl-like bend. Blue marks a net dome-like bend. Pale patches can be flat or contain opposing bends.',
   note:'For a graph of height over a plane, the mean can be calculated from the first and second partial derivatives without finding the principal axes. We orient the surface normal upward. '+curvature,
   experiment:'Increase the step over a pointed summit. Compare the size of the blue cap with the neighboring pale saddle.',
   request:'Add signed mean curvature as a separate terrain mask. Preserve elevation and grid scale. Check summit, saddle and basin examples with the same color limits.',
   verify:'At the center of a symmetric quadratic saddle the mean should be zero. At an upright quadratic bowl it should be positive, and at its inverted copy negative.'
  },{
   mode:'gaussCurve',term:'Gaussian curvature',links:'forms',
   question:'How do I separate saddles from domes and bowls?',
   why:'Multiply the principal curvatures. Opposite bends give a negative product at a saddle. Matching bends give a positive product at a dome or bowl.',
   limit:'A rounded cylindrical ridge can have zero Gaussian curvature because its lengthwise bend is zero. Positive values alone cannot tell a bowl from a dome.',
   controls:[step,z,['high','Full color',.005,.2,.005,.035,'Use full color at this absolute curvature in inverse square cell widths.']],
   reference:'meanCurve',before:{high:.23},labels:['Mean curvature','Gaussian curvature'],
   cue:'Blue marks saddle-like patches. Orange marks matching signs, including both peaks and pits. The mean side uses its own units.',
   note:'The surface Hessian determinant is divided by the square of one plus squared gradient magnitude. Unlike signed mean curvature, Gaussian curvature retains its sign when every height is inverted. '+curvature,
   experiment:'Pin step two, then try step five. Look where a narrow saddle broadens. Adjust the color limit separately from the step.',
   request:'Use Gaussian curvature to identify saddle-like terrain. Keep the source DEM unchanged. Compare with mean curvature to distinguish convex and concave positive-product areas.',
   verify:'Check a plane, cylinder, bowl and saddle. Expect zero, zero, positive and negative respectively. Inverting the DEM should preserve each sign.'
  },{
   mode:'laplace',term:'Elevation Laplacian',links:'slopeLaplace forms',
   question:'How do I highlight a thin embankment against a broad slope?',
   why:'Add the second differences along the two grid axes. A uniform tilt cancels, leaving local crests and troughs with opposite signs.',
   limit:'The operator amplifies isolated errors. It lacks the slope normalization used in geometric surface curvature, so steep surfaces can dominate.',
   controls:[step,z,['high','Full color',.02,1.8,.02,.56,'Use full color at this absolute sum of second differences per squared map step.']],
   reference:'meanCurve',before:{high:.23},labels:['Mean curvature','Height Laplacian'],
   cue:'Look for blue lines over narrow raised crests and orange beside them. Each side uses a separate scale.',
   note:'SciPy describes the Laplacian as an approximation based on second derivatives. This four-neighbor version subtracts four times the center from the sum of its cardinal neighbors and divides by squared sample spacing.',
   experiment:'Start at a one-cell derivative step and pin the map. Double the step. Watch which thin lines weaken or split.',
   request:'Extract the signed elevation Laplacian without modifying the input. Preserve the physical cell spacing and compare the result at two scales.',
   verify:'A planar ramp should give zero at interior points. On a unit grid, a central unit spike should give minus four at the center and plus one at each adjacent cardinal cell.'
  }
 ])
 fieldChapter('shape','Neighborhood shape',[
  {
   mode:'pos',term:'Positive topographic openness',links:'zenith',
   question:'How do I make exposed ridges stand out without choosing a light direction?',
   why:'Measure the angle from straight up to the highest terrain along each ray. A crest looking down in several directions has a large mean zenith angle.',
   limit:'Only eight directions are sampled here. A distant ridge outside the search radius cannot obstruct a ray. Edge cells use fewer directions.',
   controls:[open,z,shade],reference:'relief',labels:['Shaded relief','Positive openness'],
   cue:'Orange marks angles above 90 degrees. Blue marks enclosed terrain below 90 degrees. Look for crests facing away from the original light.',
   note:'The Relief Visualization Toolbox defines positive openness from mean zenith angles. Horizons below eye level count here, whereas a sky fraction limited to the upper hemisphere cannot award extra sky below the horizon.',
   experiment:'Pin a radius of five. Extend the rays to 50 cells and look for features that become enclosed by farther terrain.',
   request:'Compute positive openness around each site. Preserve the DEM. Compare two radii and report the angular sampling and edge policy.',
   verify:'A flat interior cell should give 90 degrees. A tall isolated summit should exceed 90 degrees. Lengthening a ray can only maintain or reduce its zenith angle.'
  },{
   mode:'neg',term:'Negative topographic openness',links:'zenith',
   question:'How do I find narrow trenches that ordinary shading hides?',
   why:'Measure openness from below the terrain, as if the surface were inverted. A trench surrounded by higher ground can then stand out like an exposed ridge.',
   limit:'A wide search includes terrain that may have little to do with the small hollow. The measure depends on both the radius and vertical scaling.',
   controls:[open,z,shade],reference:'pos',labels:['Positive openness','Negative openness'],
   cue:'Orange now emphasizes enclosed hollows. Follow a small incision where the original ridge map was blue.',
   note:'Negative openness uses mean nadir angles. Here each is 90 degrees plus the lowest elevation angle along that direction. This equals positive openness on the inverted surface at the same radius.',
   experiment:'Pin a short radius and extend it past a neighboring ridge. Check which ditches stay prominent at both scales.',
   request:'Map negative openness for recessed features using the same rays as the positive map. Preserve physical units and test a ditch against an inverted berm.',
   verify:'Negate all DEM heights and compare positive openness to the original negative openness. They should match at every shared valid cell.'
  },{
   mode:'pattern',term:'Geomorphon flatness threshold',links:'geoshape ternary',
   question:'How do I stop tiny ripples from breaking up broad flat ground?',
   why:'Compare upward and downward sightline angles in eight directions. Small differences count as level. A higher tolerance lets more directions qualify as locally flat.',
   limit:'This visual shows how many directions are neutral in a ternary pattern. It does not assign the ten named geomorphon landforms. A balanced pair of obstacles can also look neutral.',
   controls:[angle,open,skip,z],before:{angle:.5},labels:['Strict threshold','Level directions'],
   cue:'Warm colors mean more level directions out of eight. Look for patches that join as Flat tolerance increases.',
   note:'A geomorphon begins with a local ternary pattern. Along each ray, compare the angles to the upper and lower terrain envelopes. The difference selects higher, lower or level. Cells without all eight rays retain their terrain color here.',
   experiment:'Pin tolerance 0.5 degrees. Raise it to 12, then skip the closest cells and inspect the effect of distant relief.',
   request:'Expose the neutral-direction count before classifying geomorphons. Keep the source heights fixed. Check how search length and angular tolerance affect the result.',
   verify:'A flat interior patch should have eight neutral directions. With fixed rays, increasing tolerance cannot reduce the number of neutral directions.'
  },{
   mode:'neighborBalance',term:'Local ternary terrain signature',links:'geoshape ternary',
   question:'Is this cell surrounded by higher ground or lower ground?',
   why:'Classify eight sightlines as rising, falling or level. Subtract the rising count from the falling count to distinguish locally high cells from locally low ones.',
   limit:'This display reduces a pattern to a signed count. A saddle and a flat cell can both balance to zero. Directional arrangement is needed for finer classification.',
   controls:[open,skip,angle,z],reference:'pattern',labels:['Neutral directions','Falling minus rising'],
   cue:'Orange means more directions fall away. Blue means more rise away. Pale cells have similar counts on both sides.',
   note:'The source method uses the entire ternary pattern to identify terrain forms. This teaching overlay keeps the directional tests but displays a simpler balance from minus eight to eight. Missing rays are excluded at the edge.',
   experiment:'Set the skip distance to zero and inspect a small summit. Pin it, skip the first two cells and see whether the summit remains distinct.',
   request:'Expose the directional signs used by the landform classifier. Preserve the full eight-way pattern alongside a signed count. Compare ridge and saddle samples.',
   verify:'Test a sharp isolated peak and a pit with zero skip and a small tolerance. Their signed counts should be opposites. A flat patch should balance to zero.'
  },{
   mode:'dispersion',term:'Local elevation standard deviation',links:'localTerrain',
   question:'Where do neighborhood heights vary a lot even when no single cliff stands out?',
   why:'Use every height in a window. Standard deviation increases when many samples sit far from the local mean.',
   limit:'A smooth incline can have high height variation over a wide area. This is different from the spread in slope directions.',
   controls:[wide,['high','Red at spread',10,250,5,90,'Reach red at this many thousandths of a height unit of population standard deviation.'],
    ['gamma','Tone exponent (%)',30,180,5,80,'Use a lower exponent to reveal small variations.']],
   reference:'relief',labels:['Source heights','Local spread'],
   cue:'Red means heights vary widely. Compare a broad incline with a flat shelf as you enlarge the window.',
   note:'GRASS r.neighbors includes standard deviation as a neighborhood statistic. Here each clipped square includes the center. The population variance is the mean squared height minus the square of the mean height.',
   experiment:'Pin radius two. Increase to fifteen and look for wide slopes joining narrow cliffs in the warm colors.',
   request:'Estimate local elevation variability from all samples in a square. Preserve the DEM and show how the chosen physical window changes the result.',
   verify:'A constant patch should give zero. In a patch containing equally many zeros and ones, population standard deviation should be 0.5.'
  },{
   mode:'dev',term:'Standardized local elevation',links:'localTerrain scales',
   question:'How do I pick out a small rise in a plain as clearly as a mountain crest?',
   why:'Express the height difference from the local mean in units of local standard deviation. A little rise on quiet terrain can then rival a much larger crest in rugged terrain.',
   limit:'When local variation is tiny, measurement noise can dominate. A minimum spread stabilizes the ratio and changes its interpretation on flat patches.',
   controls:[wide,['floor','Minimum spread',1,70,1,6,'Bound the divisor below by this many thousandths of a height unit.'],
    ['scale','Full color at',.5,4,.1,2.1,'Saturate the colors at this many local standard deviations.']],
   reference:'relief',labels:['Source heights','Standardized position'],
   cue:'Orange marks unusually high points within each neighborhood. Blue marks local lows. Look outside the main mountain belt.',
   note:'This example combines a moving mean and population standard deviation over the same square, including the center. It subtracts the mean from the elevation, then divides by the larger of local deviation and the chosen floor.',
   experiment:'Pin minimum spread 1. Increase it to 40 and inspect where the smaller features lose contrast first.',
   request:'Compute standardized elevation departures for local ridge detection. Preserve the raw difference layer and document the divisor floor. Compare low-relief and mountain patches.',
   verify:'Uniformly offsetting all heights should preserve the result. Multiplying heights by a common positive factor should also preserve it wherever the minimum spread is inactive.'
  }
 ])
 const amount=['amount','Mix (%)',0,100,5,100,'Blend the sample toward the filtered height. Zero returns the input.']
 const radius=['radius','Footprint radius (cells)',1,15,1,4,'Extend the square by this many cells in every direction.']
 const sigma=['sigma','Gaussian spread',.5,8,.25,2.25,'Increase the standard deviation of the kernel in cells. A small radius cuts off its tails.']
 const speck=['speck','Input noise',0,19,1,0,'Add a repeatable height jitter spanning this many hundredths of a height unit before filtering.']
 const high=['high','White at depth',5,200,5,85,'Use white at this many thousandths of a height unit of extracted detail.']
 fieldChapter('shape','Cleaning and extracting detail',[
  {
   mode:'smooth',term:'Gaussian height filtering',links:'bell localTerrain',
   question:'How do I blend small bumps without giving every nearby height equal weight?',
   why:'A Gaussian kernel favors nearby heights. Its spread controls how far a peak influences neighboring cells, and its radius sets where the weights stop.',
   limit:'A sufficiently wide blur lowers genuine peaks and softens sharp shores. A small footprint truncates the intended bell curve.',
   controls:[sigma,radius,amount],reference:'relief',labels:['Original relief','Gaussian smoothing'],
   cue:'Compare the fine side spurs along the central ridge. Increase the spread and see where a wider footprint starts to matter.',
   note:'Gaussian smoothing separates into horizontal and vertical passes. The example uses the same standard deviation along both axes, clips each kernel at the map edge and normalizes the remaining weights.',
   experiment:'Pin radius four. Raise spread to six and extend the radius to twelve. Inspect the same sharp ridge before and after extending the kernel.',
   request:'Apply Gaussian smoothing to a copy of the heightmap. Preserve the extent and document kernel spread and truncation. Compare summit lowering at two radii.',
   verify:'A constant field must retain every value including the edges. Away from boundaries, a single spike should produce a symmetric response that falls with distance.'
  },{
   mode:'bilateral',term:'Bilateral height smoothing',links:'bilateral bell',
   question:'How can I smooth rough surfaces while keeping a sharp ledge?',
   why:'Weight neighbors by map distance and by similarity in height. A nearby cell across a large vertical jump has little influence on this side of the ledge.',
   limit:'Very strict height tolerance can protect noise along with ledges. Strong filtering can leave unnatural terraces.',
   controls:[['delta','Height tolerance',2,170,2,28,'Set the range standard deviation in thousandths of one height unit.'],
    ['radius','Footprint radius (cells)',1,7,1,4,'Reach farther from the center. The spatial spread is half this radius, at least 0.75.'],amount],
   reference:'smooth',before:{sigma:2},labels:['Gaussian only','Bilateral'],
   cue:'Compare ledges along the mountain belt with the gentler flanks. Tighten Height tolerance to limit mixing across a step.',
   note:'A bilateral filter combines a spatial Gaussian with a second Gaussian in value space. Elevation supplies the value here. At default settings the reference uses the same spatial kernel without the height-similarity factor.',
   experiment:'Pin a high tolerance, then reduce it gradually. Compare the point where a ledge reappears with the point where rough texture returns.',
   request:'Smooth the DEM with spatial and height-distance weights. Keep the cliff line fixed. Compare noise level on a plateau and height contrast across its edge.',
   verify:'Use two constant plateaus separated by a step much larger than the height tolerance. Their interiors should stay flat and the jump should soften less than with spatial averaging alone.'
  },{
   mode:'sharp',term:'Unsharp masking for terrain',links:'sharpMask bell',
   question:'How do I make worn terrain details stand out without adding unrelated noise?',
   why:'Subtract a blurred copy to isolate detail and add part of that residual back. Existing changes become stronger while broad elevations move less.',
   limit:'Strong settings can create false ridges beside sharp banks. The display clips colors at the palette limits even if a height overshoots.',
   controls:[['amount','Detail boost (%)',0,220,5,65,'Add this percentage of the original-minus-blurred difference.'],sigma,radius],
   reference:'relief',labels:['Original relief','Boosted residual'],
   cue:'Inspect the flanks of a thin crest. Raise the boost and watch for new dark troughs beside light edges.',
   note:'Unsharp masking combines the source with a scaled high-frequency residual. Here the low-pass copy comes from a finite Gaussian kernel. The underlying DEM is retained so the effect can be dialed back.',
   experiment:'Set boost to zero and pin it. Increase to 60 then 200. Compare the same bank and check whether the stronger outlines look like real ground.',
   request:'Sharpen a copy of the terrain using a Gaussian residual. Preserve the original heightmap. Report any overshoot, new pits or channel changes before adopting the result.',
   verify:'Zero boost must return the input. A constant field must remain constant. At a sharp height step inspect both sides for an undershoot and an overshoot.'
  },{
   mode:'dilate',term:'Grayscale dilation',links:'morph localTerrain',
   question:'How do I push high terrain outward and close a narrow notch?',
   why:'Replace each height by the greatest height in a footprint that includes the center. High plateaus spread into lower neighbors and small hollows contract.',
   limit:'This square footprint expands features faster along diagonal map distances. A single bad summit measurement also grows into a plateau.',
   controls:[radius,amount,speck],reference:'relief',labels:['Original heights','Local maximum'],
   cue:'Watch isolated summits gain flat tops. Around a peak the expanded edge takes the shape of the square footprint.',
   note:'Grayscale dilation with a flat square footprint is the neighborhood maximum. With the center included no sample is lowered, and the same result can be obtained with a horizontal maximum followed by a vertical maximum.',
   experiment:'Pin a one-cell radius and widen it. Add Input noise to see why isolated spikes should be checked first.',
   request:'Dilate the elevation mask by a controlled footprint without changing its extent. Preserve the source array. Check where the operation closes existing paths.',
   verify:'Every output cell must be at least as high as its input at full mix. A single unit spike in a flat interior should expand to a square with side twice the radius plus one.'
  },{
   mode:'open',term:'Morphological opening',links:'morph',
   question:'How can I remove small high bumps without simply shrinking every ridge?',
   why:'Take the neighborhood minimum and then the maximum using the same footprint. A narrow bright peak disappears if it cannot contain that footprint. Larger high areas can recover.',
   limit:'Thin ridges disappear alongside unwanted spikes. A square footprint can leave angular corners.',
   controls:[radius,amount,speck],reference:'relief',labels:['Original heights','Opening'],
   cue:'Look for a narrow peak lost from the skyline of the central belt. Broad high regions should survive better than fine spurs.',
   note:'Grayscale opening is erosion followed by dilation. At full mix this operation can only lower or preserve heights. The two passes read separate fields, so results do not depend on scan order.',
   experiment:'Set Input noise to 8. Pin a radius of one, then raise the radius until a useful narrow ridge vanishes.',
   request:'Use grayscale opening to remove positive spikes on an elevation copy. Preserve wide high regions and measure any loss of narrow ridges.',
   verify:'Check that opening does not raise any cell. Running it twice with an identical footprint at full mix and without reintroducing noise should match one pass.'
  },{
   mode:'close',term:'Morphological closing',links:'morph',
   question:'How do I seal short cuts in a plateau while leaving a broad valley?',
   why:'Take a local maximum and then a local minimum with the same footprint. High areas bridge narrow depressions before the second pass restores the wider boundaries.',
   limit:'Closing ignores drainage. It can block real channels and leaves deep basins untouched when they are wider than the footprint.',
   controls:[radius,amount,speck],reference:'relief',labels:['Original heights','Closing'],
   cue:'Follow a thin ravine as you widen the footprint. Its floor rises sooner than the floor of a wide valley.',
   note:'Closing is dilation followed by erosion. With a flat square footprint and full mix the result cannot fall below the input. Unlike a priority flood it uses neighborhood width and has no concept of an outlet.',
   experiment:'Pin radius two. Increase to eight and look for a cut that loses continuity. Check whether a broad hollow remains.',
   request:'Close narrow cuts in the plateau mask. Preserve broader channels and the unmodified DEM. Recompute channel connectivity before accepting the change.',
   verify:'Every output height should equal or exceed its input. A narrow trench should close under a wider footprint. Confirm a much wider trench retains a low interior.'
  },{
   mode:'white',term:'White top-hat transform',links:'morph',
   question:'How can I isolate small raised features from their sloping background?',
   why:'Subtract a morphological opening from the original terrain. The remaining positive differences mark narrow raised features removed by that opening.',
   limit:'The residual includes both small ridges and isolated measurement spikes. Its size depends on footprint width.',
   controls:[radius,high,speck],reference:'relief',labels:['Original heights','Positive details'],
   cue:'White indicates a larger removed height. Check how separate bright points merge into lines along the crests.',
   note:'A white top-hat is the input minus its opening. The residual is nonnegative for this footprint. Its units are elevation differences even though the result is displayed as light ink.',
   experiment:'Pin a small footprint and change only the radius. Identify the size at which an entire ridge enters the residual.',
   request:'Extract a positive-detail mask by subtracting an opened surface. Keep the base DEM untouched. Compare two footprints and label the height units.',
   verify:'A constant patch must return zero. Adding the residual back to the opening should reconstruct the input within floating-point precision.'
  },{
   mode:'black',term:'Black top-hat transform',links:'morph',
   question:'How do I pull out a network of shallow incisions?',
   why:'Subtract original elevations from a morphological closing. Where closing filled a cut, the positive difference records its local depth.',
   limit:'Deep wide valleys may receive little response. Thin pits and dark raster artifacts can be mistaken for channels.',
   controls:[radius,high,speck],reference:'white',labels:['Raised features','Recessed features'],
   cue:'The target is displayed in white for contrast. Compare the bright cuts in After with the bright crests in Before.',
   note:'A black top-hat is the closing minus the original field. The name describes dark features in the input, regardless of how the extracted depth is colored.',
   experiment:'Pin radius three. Increase it to ten and look for cuts that first appear at a wider footprint. Add noise to test isolated false detections.',
   request:'Subtract source heights from their closing to isolate shallow incisions. Preserve the original elevations. Check continuity against known channels and flag isolated pits separately.',
   verify:'A constant patch must produce zero. Invert all heights and apply a white top-hat at the same radius. The two residuals should agree.'
  }
 ])
}
