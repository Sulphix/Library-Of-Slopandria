// Each tuple is [property, visible name, minimum, maximum, step, default, effect].
const reliefControls=(()=>{
 const layerCount=['octaves','Layers',1,8,1,6,'Add progressively smaller features to the same broad shapes.']
 const amplitude=['gain','Gain',0,1,.01,.52,'Give the smaller layers more influence over the final heights.']
 const density=['threshold','Upstream cells',25,3000,5,205,'Require a larger catchment before drawing a stream.']
 const width=['lineScale','River width (%)',10,300,5,100,'Thicken the blue lines without changing their routes.']
 const slope=['relief','Relief strength (%)',0,200,5,100,'Increase the slope contrast under a fixed light.']
 const seedOffset=['seedOffset','Seed offset',0,50,1,7,'Choose a different starting pattern. Zero reproduces the original seed.']
 const samples=['sampleStep','Sample spacing',1,24,1,1,'Keep fewer terrain points and enlarge the gaps into blocks.']
 const elevation=['ceiling','Cold threshold',.35,1.25,.01,.75,'Shift cold cover to higher ground and farther from the equator.']
 const profile=['spread','Range width (%)',25,200,5,100,'Extend the belt farther from its centerline.']
 return {
   'simplex-and-opensimplex':[
     ['simplexScale','Frequency',.25,4,.05,1,'Scale up the triangle grid to fit more hills into the view.'],
     ['simplexAngle','Gradient rotation (°)',0,337.5,11.25,0,'Rotate the slope vectors while retaining the same triangular lattice.']],
   'midpoint-displacement-and-diamond-square':[
     ['subdivisions','Subdivision passes',1,9,1,9,'Split each square into four smaller squares per pass.'],
     ['roughness','Displacement retained (%)',10,95,1,55,'Retain more of the previous pass’s displacement when adding fine detail.']],
   'world-wrapping-and-tiled-noise':[
     ['wrapAmount','Edge matching (%)',0,100,1,100,'Blend toward periodic sampling. At 100% the two sides meet continuously.'],
     ['periods','Horizontal cells',2,16,1,6,'Fit more hills into one trip around the world.']],
   glacial:[
     ['valleyWidth','Valley width (%)',35,170,5,100,'Move the side walls farther apart.'],
     ['profile','Profile exponent',1,5,.1,2.4,'Flatten the valley bottom and steepen the shoulders.']],
   fault:[
     ['cuts','Fault passes',1,240,1,120,'Add more cuts while keeping the first fault lines in place.'],
     ['decay','Displacement decay',0,.2,.001,.047,'Reduce the contribution from later cuts.']],
   beach:[
     ['walkers','Beach agents',0,60,1,12,'Start more independent walks along the coast.'],
     ['brush','Brush radius',2,26,1,10,'Flatten a wider strip of ground around each walker.']],
   diffuse:[
     ['rounds','Averaging passes',0,2000,10,1200,'Spread the heights of the two curves across more ground.'],
     ['ridgeHeight','Pinned ridge height',.32,1.1,.01,.94,'Raise the high control curve while keeping the valley fixed.']],
   planet:[
     ['planetScale','Noise scale',1,9,.25,3,'Fit more, smaller features around the globe.'],
     ['level','Sea level',.12,.8,.01,.46,'Submerge more of the spherical field.']],
   ridge:[
     ['fold','Ridge strength (%)',0,100,1,100,'Turn round hills into crests by folding each layer.'],
     amplitude],
   seed:[seedOffset],
   noise:[
     ['frequency','Frequency',.2,5,.05,1,'Fit more, smaller hills across the same width.'],
     ['interp','Smoothing (%)',0,100,1,100,'Ease the transition near each lattice point.']],
   gradient:[
     ['gradientMix','Gradient share (%)',0,100,1,100,'Replace interpolated point values with slope contributions.'],
     ['angle','Gradient rotation (°)',0,337.5,11.25,0,'Rotate every lattice direction by the same angle.']],
   octaves:[layerCount,amplitude],
   freq:[
     ['frequency','Frequency',.1,5,.05,2.7,'Increase the number of hills within the same map extent.'],
     layerCount],
   gain:[['gain','Gain',0,1,.01,.77,'Make fine detail more prominent relative to large hills.'],layerCount],
   gap:[['ratio','Frequency ratio',1,4,.05,3.25,'Increase the separation in scale between neighboring layers.'],amplitude],
   fold:[
     ['fold','Billow strength (%)',0,100,1,100,'Create troughs where noise crosses its midpoint.'],
     amplitude],
   warp:[
     ['warp','Displacement',0,3,.02,1.36,'Bend the ridge lines farther from their starting positions.'],
     ['warpRate','Warp frequency',.1,1.8,.05,.6,'Change from broad sweeping bends to tighter twists.']],
   cells:[
     ['border','Edge width (%)',15,300,5,100,'Widen the raised zone around each boundary.'],
     ['edgeNoise','Roughness',0,.7,.01,.24,'Add small-scale height changes across the cell pattern.']],
   chain:[profile,['belt','Ridge height (%)',0,120,5,100,'Strengthen the ridges within the belt.']],
   rift:[
     ['depth','Rift depth',0,1,.01,.58,'Lower the central trough while preserving the shoulders.'],
     ['riftWidth','Rift width (%)',25,300,5,100,'Cut a broader channel along the spine.']],
   uplift:[['lift','Uplift',0,.5,.01,.14,'Raise the center of the range without moving the peaks sideways.'],
     ['liftWidth','Uplift width (%)',20,200,5,100,'Extend uplift farther into the surrounding plains.']],
   island:[
     ['falloff','Edge drop',0,1.5,.01,.8,'Lower the perimeter while leaving the center unchanged.'],
     ['shape','Falloff exponent',.5,4,.05,1.65,'Keep the interior high for longer before dropping toward the sea.']],
   sea:[['level','Sea level',.08,.82,.01,.43,'Move the waterline uphill and break up the lowland connections.']],
   shelf:[['shelfDepth','Depth retained (%)',1,100,1,27,'Deepen the water by preserving more of the original underwater relief.']],
   bay:[
     ['depth','Inlet depth',0,.9,.01,.32,'Cut the bay farther below the waterline.'],
     ['bayWidth','Inlet width (%)',20,250,5,100,'Widen the strip carved into the right coast.']],
   curve:[['exponent','Height exponent',.2,4,.05,2,'Lower middle elevations. A value of one restores the original surface.']],
   steps:[
     ['intervals','Steps per height unit',2,42,1,9,'Divide the same vertical range into more, shorter steps.'],
     ['softness','Edge softness (%)',0,100,1,0,'Blend each cliff into its neighboring terraces.']],
   height:[slope,['tint','Terrain color (%)',0,100,5,100,'Blend the grayscale height values toward land colors.']],
   coarse:[samples],
   lod:[
     ['far','Far sample spacing',2,24,1,8,'Make the upper band use larger blocks.'],
     ['boundary','Far band depth',16,210,1,110,'Bring the coarse upper band farther down the map.']],
   seam:[['shift','Border offset',0,220,1,0,'Shift the samples on the right away from the correct join.']],
   pad:[
     ['blendRadius','Edge transition (%)',0,100,1,50,'Extend the blend from the flat pad to the surrounding terrain.'],
     ['padHeight','Pad elevation',.1,.95,.01,.44,'Raise the level center of the building site.']],
   spline:[
     ['halfWidth','Road half-width',2,30,1,7,'Widen the graded surface along the centerline.'],
     ['verge','Shoulder width',0,45,1,12,'Blend the road into surrounding slopes over a longer distance.']],
   thermal:[
     ['loops','Relaxation passes',0,60,1,30,'Move material downhill more times and round sharp edges.'],
     ['tolerance','Slope threshold',0,.05,.001,.009,'Protect gentler slopes from further movement.']],
   drops:[
     ['particles','Particles',0,100000,1000,38000,'Trace more descending paths through the same slopes.'],
     ['pickup','Sediment exchange',0,.8,.01,.33,'Move material faster as carrying capacity changes.']],
   erode:[
     ['cycles','Erosion cycles',0,10,1,6,'Recompute flow after each round of cutting and relaxation.'],
     ['cut','Incision rate',0,1,.01,.55,'Let each stream remove more material per round.']],
   dunes:[
     ['spacing','Wave frequency',.25,2.5,.05,1,'Pack the wave crests closer together.'],
     ['direction','Rotation (°)',-90,90,1,0,'Turn the dune pattern around the map.']],
   slope:[['cutoff','Rock threshold',0,.1,.001,.046,'Restrict exposed rock to the steepest slopes.']],
   aspect:[['direction','Orientation (°)',0,355,5,0,'Rotate the direction separating the two slope colors.']],
   snow:[
     ['snowline','Snowline',.18,1,.01,.61,'Move the lower edge of snow cover uphill.'],
     ['shedding','Slope penalty',0,6,.1,1.6,'Increase the snow threshold on steep faces.']],
   rain:[
     ['loss','Moisture loss',0,1.5,.01,.68,'Remove more moisture as wind climbs the range.'],
     ['reverse','Wind from east',0,1,1,0,'Switch from west wind (0) to east wind (1).']],
   climate:[['humidity','Humidity offset',-.5,.5,.01,0,'Favor wetter lowland vegetation.'],elevation],
   blend:[
     ['blendRate','Boundary sharpness',1,24,.25,3,'Narrow the transition from dry ground to wet vegetation.'],
     ['midpoint','Humidity cutoff',.1,.9,.01,.5,'Require more moisture before green vegetation takes over.']],
   wet:[['saturation','Moisture response (%)',0,250,5,100,'Darken lower-flow channels as well as main streams.']],
   hill:[['lighting','Light rotation (°)',-180,180,5,0,'Rotate the light away from the upper left.'],slope],
   contour:[
     ['intervals','Contours per unit',2,32,1,12,'Draw closer elevation intervals.'],
     ['ink','Line opacity (%)',0,100,5,45,'Make crossings darker against the terrain.']],
   bands:[['intervals','Color bands per unit',2,32,1,8,'Use finer groups of similar elevations.']],
   flow:[density,width],
   sink:[['fill','Fill amount (%)',0,100,1,100,'Raise pits toward their spill heights. Partial filling can still trap water.'],density],
   width:[width,density],
   'stream-order':[
     ['minOrder','Minimum order',1,5,1,1,'Hide tributaries below this rank. Darker, wider lines mark higher ranks. Some networks never reach order 5.'],
     density],
   threshold:[['threshold','Upstream cells',25,5000,5,1850,'Hide smaller branches by raising the required drainage area.'],width],
   watershed:[['watershedTint','Region tint (%)',0,100,5,100,'Emphasize cells that share an outlet.'],density]
 }
})()

{
 const radius=(d,hi=14)=>['radius','Window radius (cells)',1,hi,1,d,'Use all samples in a square extending this many cells from the center.']
 const blend=['filtered','Filter strength (%)',0,100,5,100,'Blend the original heights toward the filtered result.']
 const scale=['contrastScale','Map contrast (%)',10,200,5,100,'Amplify the displayed differences without changing the source heights.']
 const vision=['lookRange','Search radius (cells)',4,80,4,36,'Stop each ray here or where it leaves the map. A height of 1 in the DEM spans 70 cell widths.']
 Object.assign(reliefControls,{
   tpi:[radius(6,24),scale],
   tri:[['stride','Neighbor stride (cells)',1,9,1,1,'One samples immediate neighbors. Larger strides separate the eight samples from the center.'],scale],
   localRange:[radius(5),scale],
   localMean:[radius(2,5),blend],
   localMedian:[radius(2,5),blend],
   localMin:[radius(2,8),blend],
   viewpoint:[
     ['eyeX','Tower east (%)',5,95,1,50,'Move the ring along the horizontal extent of the map.'],
     ['eyeY','Tower south (%)',5,95,1,48,'Move the ring down the terrain. North is up.'],
     ['eyeHeight','Eye height (cells)',0,60,1,15,'A height of 1 in the DEM spans 70 cell widths. Raise the eye without changing the surface.']
   ],
   horizonAngle:[
     ['azimuth','Light bearing (°)',0,345,15,45,'Clockwise from north. This is the direction from the land to the light.'],
     ['altitude','Light altitude (°)',1,89,1,30,'Count only obstructions above this angle.'],vision
   ],
   skyOpenness:[vision,['rays','Directions',4,24,4,12,'Sample more evenly spaced bearings to reduce directional bias.']]
 })
}
