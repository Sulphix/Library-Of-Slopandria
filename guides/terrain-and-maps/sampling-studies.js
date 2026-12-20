{
 const docs='https://grass.osgeo.org/grass-stable/manuals/'
 Object.assign(sources,{
  gridData:['GDAL · Interpolation from irregular samples','https://gdal.org/en/stable/tutorials/gdal_grid_tut.html'],
  sampleMap:['GDAL · Gridding observations to a raster','https://gdal.org/en/stable/programs/gdal_vector_grid.html'],
  rbfs:['SciPy · Radial basis interpolation and smoothing','https://docs.scipy.org/doc/scipy/reference/generated/scipy.interpolate.RBFInterpolator.html'],
  spatialModel:['Esri · Kriging and spatial autocorrelation','https://pro.arcgis.com/en/pro-app/3.6/tool-reference/spatial-analyst/how-kriging-works.htm'],
  krige:['SciKit-GStat · Ordinary kriging estimates','https://scikit-gstat.readthedocs.io/en/latest/technical/estimate_kriging.html'],
  krigeFit:['Geostatistics Lessons · Ordinary kriging and radial bases','https://geostatisticslessons.com/lessons/implicitrbf'],
  crosscheck:['Esri · Validating interpolation predictions','https://pro.arcgis.com/en/pro-app/3.6/help/analysis/geostatistical-analyst/performing-cross-validation-and-validation.htm'],
  resampleGrid:['GRASS · Raster interpolation kernels',docs+'r.resamp.interp.html'],
  warpKernel:['GDAL · Resampling methods','https://gdal.org/en/stable/programs/gdal_options/warp_resampling.html'],
  coarsen:['GRASS · Raster aggregation',docs+'r.resamp.stats.html'],
  gaps:['GDAL · Filling gaps in a raster','https://gdal.org/en/stable/programs/gdal_fillnodata.html'],
  lidarPoints:['GRASS · Raster bins and point statistics',docs+'r.in.pdal.html'],
  bareEarth:['USGS · From lidar to bare earth','https://www.usgs.gov/faqs/what-difference-between-lidar-data-and-a-digital-elevation-model-dem'],
  treeTop:['Earth Lab · Canopy height from aligned surfaces','https://earthdatascience.org/courses/use-data-open-source-python/data-stories/what-is-lidar-data/lidar-chm-dem-dsm/']
 })
 const count=['count','Survey points',6,58,1,39,'Retain the four corners, then add points in a fixed, seeded order.']
 const error=['error','Sample noise',0,40,1,0,'Add repeatable measurement errors with this total span in hundredths of one height unit.']
 const range=['range','Correlation length (cells)',5,135,1,38,'In this example correlation at one length is approximately 0.37.']
 const reg=['reg','Observation noise',0,500,5,20,'Add this many thousandths of the signal variance to the observation covariance diagonal.']
 const smooth=['reg','Smoothing term',0,100,1,3,'Add this many thousandths to the fitted kernel diagonal to allow deviations from data.']
 const distance=['range','Search radius (cells)',6,100,1,38,'Use only observations inside this radius unless none are available.']
 const power=['power','Distance power',.5,6,.25,2,'Raise the distance to this power before taking its reciprocal.']
 const pitch=['pitch','Grid spacing (cells)',2,32,1,12,'Use one source sample at each interval along both axes. Larger spacing leaves fewer observations.']
 const px=['x','Horizontal phase (%)',0,100,5,25,'Shift the sample column from the first to the last cell of one interval. Steps round to whole cells.']
 const py=['y','Vertical phase (%)',0,100,5,30,'Move the sample row within the interval. This tests how grid alignment changes the result.']
 const regular=[pitch,px,py]
 const bin=['pitch','Block width (cells)',2,28,1,9,'Aggregate all source cells in each square block. Edge blocks are clipped to the map.']
 const block=[bin,['x','Horizontal shift (%)',0,100,5,0,'Move block boundaries left by up to one less than the block width.'],['y','Vertical shift (%)',0,100,5,0,'Move block boundaries up by up to one less than the block width.']]
 fieldChapter('survey','Between survey points',[
  {
   mode:'moving',term:'Moving-average gridding',links:'gridData sampleMap',
   question:'How do I turn a scattered survey into a broad surface without letting one point dominate?',
   why:'Use the mean of the observations in a disk around each output cell. Everyone inside the disk has the same vote.',
   limit:'A point entering or leaving the disk can create a sharp change. This demo falls back to the nearest observation when a disk is empty.',
   controls:[distance,count,error],reference:'nearest',labels:['Nearest survey point','Mean within disk'],
   cue:'White rings mark samples. Compare the hard nearest-site borders with circular steps where the averaging disk picks up another point.',
   note:'GDAL describes moving average interpolation using observations inside a search region. Here the neighborhood is circular and the four corners are always sampled. The nearest fallback is a display choice for empty neighborhoods.',
   experiment:'Pin a radius of 12. Increase it to 60 and inspect a high point among lower neighbors. Compare the effect of adding more samples.',
   request:'Grid the scattered heights by a local moving average. Preserve the points. Show how empty neighborhoods are handled and compare two radii.',
   verify:'All included points must receive equal weight. Where two samples of heights two and eight are the only neighbors, the estimate should be five.'
  },{
   mode:'idw',term:'Inverse-distance gridding',links:'gridData sampleMap',
   question:'How much should a nearby survey point influence the terrain?',
   why:'Give each measurement a weight that falls with distance and normalize the weights. A higher power lets the closest observations dominate more of the map.',
   limit:'Isolated samples can create rings and small peaks. This global example uses every point and cannot infer a barrier between sites.',
   controls:[power,count,error],reference:'nearest',labels:['Nearest survey point','Inverse distance'],
   cue:'Find the white sample rings and the smooth shoulders between them. Raise Distance power and watch the shoulders flatten into plateaus.',
   note:'GDAL’s inverse-distance-to-a-power formulation forms a positive weighted mean. Here the weight is distance raised to the negative power. An exact coordinate match directly returns the measured value to avoid division by zero.',
   experiment:'Use a power of one and pin the map. Raise it to five, then add a small amount of Sample noise and check the isolated sites.',
   request:'Estimate a DEM from irregular heights with inverse-distance weights. Preserve exact measurements and compare power one and two against independent checkpoints.',
   verify:'At power two, samples at distances one and two should receive weights in a four-to-one ratio. Estimates must stay between the minimum and maximum input heights.'
  },{
   mode:'thin',term:'Thin-plate spline surface',links:'rbfs krigeFit',
   question:'How can I make a smoothly bending surface pass through scattered heights?',
   why:'A thin-plate spline combines radial responses centered at the samples with a fitted plane. The result can bend smoothly between points instead of forming a mound at every observation.',
   limit:'A smooth interpolant can overshoot steep scarps. The global system becomes expensive for large surveys. Noise and smoothing change how closely it follows a sample.',
   controls:[smooth,count,error],reference:'idw',before:{power:2},labels:['Inverse distance','Thin-plate fit'],
   cue:'Look for smooth changes of gradient between the white markers. Inspect the map corners for exaggerated bends.',
   note:'SciPy specifies a thin-plate kernel r² log r and a polynomial of at least degree one. Here distances are scaled by tile width, the zero-distance kernel is zero and an affine tail reproduces a plane exactly.',
   experiment:'Pin a zero smoothing term. Add sample noise and then increase the smoothing term. Look for artificial bends that subside near isolated points.',
   request:'Fit a thin-plate spline to the same elevation samples. Preserve coordinate units and an affine trend. Compare exact and regularized fits on held-out points.',
   verify:'Sample a known plane at several noncollinear points. The fitted field should reproduce it throughout the domain. At zero smoothing verify the observed values too.'
  },{
   mode:'gaussian',term:'Gaussian radial basis interpolation',links:'rbfs krigeFit',
   question:'How can I choose the width of the hills reconstructed from survey points?',
   why:'Center a bell-shaped function at every sample and solve for coefficients together. Width controls overlap. The coefficients can compensate for nearby observations.',
   limit:'This is a global fit. Very broad bells can produce nearly redundant columns and unstable coefficients. The width is an assumption about the surface.',
   controls:[['range','Kernel spread (cells)',5,65,1,24,'Set the Gaussian standard deviation in map cells.'],smooth,count,error],
   reference:'thin',labels:['Thin-plate spline','Gaussian radial basis'],
   cue:'Narrow bells isolate the markers. Widen them and look for smooth connections between nearby samples and overshoot between distant groups.',
   note:'SciPy’s radial basis formulation adds a polynomial and an optional diagonal smoothing term. This variant uses a constant tail and exp of minus squared distance divided by twice the squared spread. A positive smoothing term relaxes exact fitting.',
   experiment:'Pin spread eight and compare spread 32. Hold the sample set constant and inspect an unsampled corner of the mountain belt.',
   request:'Reconstruct terrain with a Gaussian radial basis and a constant offset. Preserve the sample positions and compare kernel spreads against independent height checks.',
   verify:'A constant observation set should remain constant. At a moderate kernel width and zero smoothing, evaluate the fit back at every input location.'
  },{
   mode:'ordinary',term:'Ordinary kriging',links:'spatialModel krige krigeFit',
   question:'How do I stop a cluster of nearby observations from acting like independent evidence?',
   why:'Use a spatial covariance model to account for how similar sample locations are to one another as well as to the target. The fitted weights sum to one.',
   limit:'The example assumes an exponential covariance and an unknown constant mean. It does not fit a variogram. A poor model can give misleadingly smooth results or negative weights.',
   controls:[range,reg,count,error],reference:'idw',before:{power:2},labels:['Inverse distance','Ordinary kriging'],
   cue:'Inspect the influence of a group of close white markers compared with an isolated marker. Adjust Correlation length without changing their positions.',
   note:'Ordinary kriging adds an unbiasedness constraint to the covariance system. This example uses exp of negative separation divided by Correlation length and a separate noise term on the diagonal. Sample noise changes the observations. Observation noise changes how much the model trusts them.',
   experiment:'Set observation noise to zero, pin the result and lengthen the correlation scale. Add sample noise, then increase modeled noise separately.',
   request:'Compare ordinary kriging with inverse-distance gridding for the same survey. Preserve held-out sites and document covariance, noise and mean assumptions.',
   verify:'Check constant-surface reproduction and that kriging weights sum to one. With distinct sites and zero observation noise, the estimates should match the inputs.'
  },{
   mode:'uncertainty',term:'Kriging prediction uncertainty',links:'spatialModel krige crosscheck',
   question:'Where would another terrain measurement help the most?',
   why:'The covariance model predicts a standard deviation for the estimated surface. Sparse areas far from a measurement often have greater uncertainty.',
   limit:'Uncertainty depends on the assumed covariance, sample geometry and noise. A narrow ravine can be missed even where this map reports low uncertainty.',
   controls:[count,range,reg],reference:'ordinary',before:{error:0},labels:['Estimated heights','Modeled uncertainty'],
   cue:'Blue indicates smaller modeled standard deviation and warmer colors larger values. The white rings mark the available observations.',
   note:'This is ordinary-kriging uncertainty for the latent surface with signal variance normalized to one. The augmented covariance solve accounts for estimating the mean. At a fixed model, changing only measured height values leaves this uncertainty unchanged.',
   experiment:'Pin 12 observations and increase the count. Compare large unsampled regions with tightly spaced groups. Then raise Observation noise at the same sites.',
   request:'Display prediction standard deviation beside the estimated DEM. Keep its units and model assumptions visible. Use independent checks before treating it as calibrated uncertainty.',
   verify:'At exact sample coordinates and zero observation noise, predicted uncertainty should approach zero. With the same covariance and geometry, changing only heights should leave it unchanged.'
  },{
   mode:'residual',term:'Interpolation residual map',links:'crosscheck spatialModel',
   question:'How can I see the hills my interpolator invented or missed?',
   why:'Compare a reconstructed surface with independent known heights. A signed error distinguishes places estimated too high from places estimated too low.',
   limit:'The synthetic reference is known everywhere. Real surveys usually have only checkpoints. Measurements used in fitting cannot serve as independent evidence of accuracy.',
   controls:[count,range,reg,['limit','Full color at',5,60,1,22,'Reach full color at this absolute prediction error in hundredths of a height unit.']],
   reference:'uncertainty',labels:['Modeled uncertainty','Signed error'],
   cue:'Orange means the reconstruction is higher than the original. Blue means it is lower. Compare unsampled crests with the uncertainty on the left.',
   note:'Esri distinguishes validation against separate observations from reuse of training sites. Here the reference is the original synthetic height field and the estimate is ordinary kriging from only the ringed sites. The signed difference is predicted minus original height.',
   experiment:'Pin 18 observations, raise the count and check a missed ridge. Change Correlation length while holding the same survey fixed.',
   request:'Map signed interpolation error against a separate reference. Keep training and validation locations distinct when reporting metrics. Compare ridge and plain errors.',
   verify:'At every independent checkpoint subtract observed from predicted height consistently. Check a known high bias and calculate root mean squared error over withheld cells alone.'
  }
 ])
 fieldChapter('survey','Resampling a height grid',[
  {
   mode:'spot',term:'Nearest-neighbor raster sampling',links:'resampleGrid warpKernel',
   question:'How do I keep the exact grid values when I enlarge a terrain layer?',
   why:'Copy the nearest coarse sample into each destination cell. Existing heights and labels remain available without inventing intermediate values.',
   limit:'Smooth terrain turns into blocks. A small shift in the input grid can abruptly move a narrow crest from one block to the next.',
   controls:regular,reference:'bilinear',labels:['Four-corner blend','Nearest sample'],
   cue:'Compare the stepped plateaus with the blended flanks on the left. Increase spacing until individual source cells are obvious.',
   note:'GDAL and GRASS offer nearest-neighbor resampling for raster data. This fixture reconstructs a fine tile from a shifted subset of its original points. Queries outside the sampled extent use the nearest edge of the sample grid.',
   experiment:'Pin spacing twelve and move the horizontal phase. Find a narrow peak that changes abruptly when its nearest sampled column moves.',
   request:'Resample the categorical map with a nearest-neighbor kernel. Keep the source labels intact and compare boundary positions at two grid alignments.',
   verify:'Every output value should belong to the sampled set. Check half-cell ties and the behavior at the outside edges.'
  },{
   mode:'bilinear',term:'Bilinear terrain interpolation',links:'resampleGrid warpKernel',
   question:'How do I remove grid steps without creating heights beyond the local samples?',
   why:'Blend the two samples along each row and then blend between the rows. The four corner weights are nonnegative and sum to one.',
   limit:'The height stays continuous but the slope can change abruptly at a grid line. A sharp unsampled summit is lost.',
   controls:regular,reference:'spot',labels:['Nearest sample','Bilinear'],
   cue:'Follow a broad hillside through a coarse grid crossing. Look for changes of shading along cell edges even after height steps disappear.',
   note:'Bilinear interpolation uses the surrounding two-by-two neighborhood. This implementation works in continuous grid coordinates and clamps queries at the sampled tile boundary. It assumes the layer contains meaningful intermediate values.',
   experiment:'Pin a dense spacing of four and increase it to twenty. At the same spacing shift the vertical phase to test whether a thin ridge survives.',
   request:'Reconstruct the continuous height field with bilinear interpolation. Keep the source grid aligned. Compare peak height and slope seams with nearest sampling.',
   verify:'At the center of a complete square the result should be the mean of the four corners. All interpolated heights must lie within their four-corner range.'
  },{
   mode:'cubic',term:'Bicubic convolution',links:'resampleGrid warpKernel',
   question:'How can I smooth the angular bends left by bilinear elevation sampling?',
   why:'A cubic kernel uses four samples along each axis. Neighboring heights influence how the slope enters and leaves a grid interval.',
   limit:'Negative kernel weights can create higher peaks or lower pits than the source samples. Different cubic kernels and edge policies can produce different surfaces.',
   controls:regular,reference:'bilinear',labels:['Bilinear','Cubic convolution'],
   cue:'Look for rounded changes of gradient between coarse points. Check the sides of the tallest ridge for overshoot.',
   note:'The example uses a separable four-tap cubic convolution with coefficient minus one half, often called the Catmull–Rom choice. At the sampled boundary it replicates the edge. The display has no post-fit height clamp.',
   experiment:'Pin spacing eighteen and move one phase control. Compare the bright crest on the cubic side with the angular bilinear side.',
   request:'Compare a documented bicubic DEM kernel with bilinear resampling on the same lattice. Preserve source coordinates. Check overshoot and any new sinks before use.',
   verify:'Recover a constant field and the sampled grid points exactly within numerical tolerance. On a sharp step measure any new minima and maxima.'
  },{
   mode:'lanczos',term:'Lanczos terrain resampling',links:'resampleGrid warpKernel',
   question:'Can I retain narrow elevation detail when reconstructing a coarse map?',
   why:'A windowed sinc kernel uses nearby samples with alternating weights. The wider support preserves more sharp variation than a short linear blend in many cases.',
   limit:'Sharp edges can acquire ripples. The kernel cannot reconstruct features absent from the sample grid, and its negative lobes can create false lows.',
   controls:regular,reference:'bilinear',labels:['Bilinear','Lanczos, three lobes'],
   cue:'Inspect subtle bright and dark bands beside the highest crest. Increase spacing and shift the sample alignment.',
   note:'GDAL describes Lanczos as windowed sinc resampling. This version multiplies a sinc by a second, wider sinc and truncates it three samples from the center. Each one-dimensional pass normalizes its six weights.',
   experiment:'Pin a spacing of ten. Increase spacing until edge ripples become visible, then change the vertical phase without changing the source surface.',
   request:'Test a three-lobe Lanczos reconstruction on a continuous DEM. Keep source alignment and output extent fixed. Compare edge ringing and reconstructed crest shape.',
   verify:'Check constant-surface preservation, values at input sample locations and overshoot around a height discontinuity. Report edge padding.'
  }
 ])
 fieldChapter('survey','Coarse cells and missing heights',[
  {
   mode:'mean',term:'Area-average downsampling',links:'coarsen warpKernel',
   question:'Why do distant hills flicker when I choose one sample per large cell?',
   why:'Average every fine cell inside each output footprint. A narrow feature contributes according to its occupied area instead of disappearing whenever the center misses it.',
   limit:'Averaging lowers peaks and raises narrow cuts. It does not preserve the maximum height, minimum clearance or a sharp channel boundary.',
   controls:block,reference:'singleSample',labels:['Block center','Footprint average'],
   cue:'Look at the high central belt as you change the block alignment. The right side should retain a contribution from peaks missed by a center point.',
   note:'GRASS supports mean aggregation when changing raster resolution. This example uses equal-area square cells and whole-cell blocks. Each partial edge block divides by its own actual sample count.',
   experiment:'Pin an average over twelve-cell blocks. Shift the grid horizontally and inspect the same narrow crest on both sides.',
   request:'Build a coarser elevation layer by area-average aggregation. Preserve map coverage. Compare the weighted mean and crest heights against center sampling.',
   verify:'Weight each output value by its contributing fine-cell count. Their combined mean should equal the source mean, including partial edge blocks.'
  },{
   mode:'low',term:'Minimum elevation aggregation',links:'coarsen',
   question:'How can narrow channels remain visible on a very coarse map?',
   why:'Assign each coarse footprint the lowest elevation it contains. A small valley keeps a low representative height even if it occupies just one corner.',
   limit:'Low areas appear wider than they are. Disconnected hollows can become neighbors and imply a false passage.',
   controls:block,reference:'mean',labels:['Block mean','Block minimum'],
   cue:'Look for dark valleys extending through mixed blocks. Watch a single low corner pull down an entire coarse tile.',
   note:'Minimum aggregation reduces each nonoverlapping output block to its smallest value. A moving minimum instead slides a window over every original site. The two operations generate different spatial resolutions.',
   experiment:'Pin a block width of four and increase it to eighteen. Check whether separate dark patches merge into a continuous line.',
   request:'Generate a coarse low-elevation envelope from block minima. Keep the detailed terrain for route checks. Identify channels that appear connected only after aggregation.',
   verify:'Each coarse value must equal an actual source minimum in its own footprint and cannot exceed its block mean. Compare connectivity on the fine cells.'
  },{
   mode:'high',term:'Maximum elevation aggregation',links:'coarsen',
   question:'How do I retain thin summit lines in a low-resolution terrain overview?',
   why:'Assign the highest measured point in each footprint to the whole block. Small high features remain represented when a center sample would miss them.',
   limit:'A narrow summit becomes a broad high block. A single spike can erase a real saddle from this overview.',
   controls:block,reference:'mean',labels:['Block mean','Block maximum'],
   cue:'Inspect the pale crest blocks. Raise Block width and look for passes that fill with the height of a neighboring summit.',
   note:'A block maximum is an upper envelope of the fine samples within that footprint. It does not establish a bound between samples or outside the measured grid. The square footprint is distinct from a sliding dilation.',
   experiment:'Pin a width of six, then compare width sixteen. Shift one axis to check whether a thin line of high terrain remains represented.',
   request:'Preserve local summit heights with a maximum overview layer. Keep its blocking separate from the detailed DEM. Compare lost saddles with an average overview.',
   verify:'Every output block should match its highest input and the overall maximum should survive. Check edge blocks on grids not divisible by the chosen size.'
  },{
   mode:'quantile',term:'Percentile elevation aggregation',links:'coarsen warpKernel',
   question:'Can I favor high ground without letting one bad spike control a whole tile?',
   why:'Sort the heights in each footprint and choose a percentile. A high percentile follows the upper part of the distribution without always using the single highest value.',
   limit:'Tiny blocks have few distinct ranks. A real narrow peak can disappear under the same rule that removes a bad spike.',
   controls:[['quantile','Percentile (%)',0,100,5,85,'Zero selects the minimum, 50 the median and 100 the maximum.'],...block],
   reference:'high',labels:['Block maximum','Chosen percentile'],
   cue:'Start at 100 and lower the percentile. Inspect a tall narrow peak and a broad high shelf in separate blocks.',
   note:'GRASS supports statistical resampling, including quartiles and a high percentile. This adjustable version interpolates between the two neighboring sorted ranks at p times n minus one, with p expressed as a fraction of the full percentile range.',
   experiment:'Use a block width of 15 and compare percentiles 50, 85 and 100. Pin each setting before testing a different grid alignment.',
   request:'Create percentile-based elevation overviews for noisy data. Preserve raw extrema in separate layers. State the quantile interpolation convention and compare isolated spikes with true crests.',
   verify:'In a footprint containing 0, 2, 4 and 6, the midpoint should be 3 under linear rank interpolation. Higher percentiles must never lower a block value.'
  },{
   mode:'majority',term:'Majority resampling of biome labels',links:'coarsen warpKernel',
   question:'How should a mixed block choose a single biome on a smaller map?',
   why:'Count the occurrences of each land class and keep the most frequent label. The result remains a valid class even when no class covers more than half the block.',
   limit:'Rare habitats and thin corridors can vanish. A tied count needs a deliberate rule. Here the lower class index wins ties.',
   controls:block,reference:'singleLabel',labels:['One center label','Most frequent class'],
   cue:'Five colors represent synthetic elevation classes. Look for small islands of color that disappear when surrounding cells vote.',
   note:'The raster mode operation keeps the most frequent value. The demo converts heights into five labels first. Averaging the class numbers would treat a code as a physical measurement and could invent an absent biome.',
   experiment:'Pin a width of seven. Shift the blocks and inspect a narrow stripe. Compare its continuity with that in the center-sample map.',
   request:'Downsample the biome grid by mode while preserving valid class IDs. Define tie handling and audit loss of rare habitat strips.',
   verify:'Every selected class must occur in the corresponding source block and have maximal count. Verify the tie rule with two examples having equally common labels.'
  },{
   mode:'patch',term:'NoData gap interpolation',links:'gaps gridData',
   question:'How do I repair a hole in a heightmap without disturbing valid samples?',
   why:'Keep a mask of the missing area. Estimate missing cells from nearby points on its rim and restrict any smoothing to the reconstructed region.',
   limit:'A wide gap can conceal a summit or a channel that no rim measurement reveals. Cells beyond the search radius stay marked dark instead of receiving an invented height.',
   controls:[['size','Hole radius (cells)',10,68,1,39,'Hide an elliptical patch at the center of the mountain belt.'],
    ['range','Search radius (cells)',5,90,1,46,'Use only valid rim samples inside this range.'],
    ['passes','Smoothing passes',0,12,1,3,'Apply a three-by-three average only to reconstructed sites.']],
   reference:'closestGap',before:{passes:0},labels:['Closest known rim','Inverse-distance patch'],
   cue:'Look near the center for the elevation gap. Reduce Search radius until an unfilled navy core appears. Valid ground beyond the gap should remain fixed.',
   note:'GDAL supports filling masked areas with nearest or inverse-distance interpolation and optional smoothing. This illustration uses all eligible cardinal-rim cells in a disk with inverse squared distance. It does not reproduce GDAL’s directional search.',
   experiment:'Pin zero smoothing. Compare a small and large search radius, then add six smoothing passes. Inspect the rim with the divider.',
   request:'Fill only marked NoData cells using a bounded rim search. Preserve all known heights and retain a mask of any unsupported region. Inspect channel continuity across the repair.',
   verify:'Compare every valid cell to its input exactly. Check that locations outside the search radius remain missing and that smoothing never reads an invented placeholder as a measurement.'
  }
 ])
 const shots=['shots','Pulse coverage (%)',5,100,5,55,'Use this chance of sending a pulse at a fine cell. Use the same draw at every setting.']
 const pass=['pass','Ground echo chance (%)',0,100,5,35,'Set the chance of a second ground echo beneath a simulated canopy hit. Open ground always returns a ground point.']
 const tx=['trees','Tree height (%)',20,180,5,100,'Scale the synthetic canopy height while keeping ground elevations and pulse locations fixed.']
 const cell=['bin','Bin width (cells)',1,14,1,3,'Group the returns from a square of fine cells before recording one statistic.']
 const cloud='The synthetic point cloud sends at most one pulse per fine cell. A tree can produce a high echo and an optional ground echo. Open ground produces a single ground return. '
 fieldChapter('survey','Lidar return maps',[
  {
   mode:'coverage',term:'Ground-return density',links:'lidarPoints bareEarth',
   question:'Why do bare-earth measurements run out under dense trees?',
   why:'An overhead pulse can hit foliage without reaching the ground. Counting only ground echoes reveals places where the underlying elevation has little direct support.',
   limit:'This repeatable point sample uses fixed pulse and penetration probabilities. It has no scanner geometry, incidence effects or survey calibration.',
   controls:[pass,shots,cell],before:{pass:100},labels:['All pulses reach ground','Ground hits per area'],
   cue:'Orange means many ground echoes per cell of area. Blue marks weak coverage. Lower Ground echo chance and look for the shapes of tree groups.',
   note:cloud+'GRASS supports counting point returns in raster bins. This display divides the ground count by the actual fine-cell area of each bin, including clipped edge bins.',
   experiment:'Pin Ground echo chance at 100. Lower it to 10, then increase Bin width. Check whether a smoother density map hides small gaps.',
   request:'Rasterize classified ground-point density in consistent area units. Preserve the original point cloud. Map holes separately before constructing a bare-earth model.',
   verify:'With all pulses enabled and all canopy hits reaching ground, density should equal one throughout this fixture. At fixed pulses, reducing penetration may only remove ground returns.'
  },{
   mode:'top',term:'First-return surface model',links:'lidarPoints bareEarth treeTop',
   question:'Why does my imported map treat the tree canopy as terrain?',
   why:'High returns record the first visible surface. Taking the highest first echo in each bin preserves crown tops and other objects above the ground.',
   limit:'A sparse sample can miss the top of a tree. A first return can also be bare earth. Nearly black bins contain no observed pulse.',
   controls:[tx,shots,cell],reference:'ground',before:{pass:35},labels:['Ground returns','Highest first return'],
   cue:'Pale bumps mark the tree crowns. Reduce Tree height and watch the broad valley stay in place.',
   note:cloud+'The right side keeps the maximum first return in each bin. The left side averages classified ground returns. The differences include both the surface type and the chosen bin statistic.',
   experiment:'Use a one-cell bin and full pulse coverage. Pin a low canopy scale, increase it, then reduce coverage to see missed crown tops.',
   request:'Build a surface model from high first returns and a separate terrain model from classified ground. Align their grids. Mark bins without observations.',
   verify:'At a single simulated tree with one pulse, the first return should equal terrain plus canopy. On open ground with a one-cell bin, both products should match.'
  },{
   mode:'ground',term:'Classified bare-earth gridding',links:'bareEarth lidarPoints',
   question:'How do I keep trees out of the walking surface?',
   why:'Use only points labeled as ground when creating the elevation grid. An average across those samples retains the underlying landform even when higher echoes are present.',
   limit:'This fixture supplies correct class labels. Real misclassification leaves spikes or erases genuine ground. Nearly black means the bin lacks ground samples.',
   controls:[pass,shots,cell],reference:'top',before:{trees:100},labels:['Including canopy','Ground-class average'],
   cue:'Check where the raised crowns disappear. Decrease Ground echo chance and look for dark gaps rather than flat invented ground.',
   note:cloud+'USGS describes deriving a bare-earth elevation model from a point cloud after removing above-ground features. This example relies on known synthetic ground labels. It does not infer a class from return order.',
   experiment:'Set Pulse coverage to 100 and Bin width to one. Reduce ground echoes to reveal unsupported patches beneath the trees.',
   request:'Grid classified terrain points for navigation. Preserve the unfiltered surface separately. Flag unsupported cells before interpolating or building collision.',
   verify:'Changing canopy height alone must not change any supported ground estimate. A bin with only canopy echoes should remain marked missing.'
  },{
   mode:'height',term:'Canopy height model',links:'treeTop bareEarth lidarPoints',
   question:'How can I measure tree height without counting the hill underneath?',
   why:'Subtract the ground model from the upper surface in the same grid. The difference removes most of the broad land slope and highlights vegetation above it.',
   limit:'Large bins compare a canopy maximum with a ground mean, so even a bare slope can produce apparent height. Nearly black marks missing ground data.',
   controls:[tx,cell,shots,pass],reference:'top',labels:['Surface elevation','Height above terrain'],
   cue:'Warm colors show greater height above bare earth. Compare open slopes with the clustered high patches.',
   note:'Earth Lab describes canopy height as a difference between aligned surface and terrain rasters. Here the upper surface is a maximum first return and the terrain is a mean of ground hits. The display clips negative differences at zero.',
   experiment:'Set both coverage controls to 100 and Bin width to one. Pin the map, then raise Bin width. Inspect a bare inclined strip for aggregation bias.',
   request:'Align the terrain and surface grids before deriving canopy height. Preserve missing-data masks and compare a clear slope with measured tree locations.',
   verify:'Adding the same constant elevation to both inputs must leave their difference unchanged. At full sampling and a one-cell bin, bare ground should give zero.'
  },{
   mode:'spread',term:'Vertical return spread',links:'lidarPoints treeTop',
   question:'Where does one map cell contain several distinct height layers?',
   why:'Calculate the standard deviation of all echo elevations inside a bin. A mix of high canopy and low ground returns produces vertical spread even when the average height looks ordinary.',
   limit:'A sloping ground surface also produces spread. One observed echo has zero measured spread and supplies no evidence about layers it missed.',
   controls:[pass,cell,shots,tx],reference:'height',labels:['Canopy difference','Return spread'],
   cue:'Warm areas contain a large range of echo heights around their mean. Nearly black bins received no echoes.',
   note:'GRASS supports standard deviation in point-cloud raster bins. This version uses the population standard deviation of every observed echo, with equal weight per echo. A pulse yielding two returns contributes twice.',
   experiment:'Use one-cell bins with every pulse reaching ground. Inspect a tree cell, then lower the Ground echo chance. Compare loss of the lower layer with a genuinely short tree.',
   request:'Map vertical return variability beside pulse count and terrain slope. Preserve all returns. Separate missing bins from cells with one observed height.',
   verify:'One return gives zero population spread. A pair of returns at heights 2 and 8 should have mean 5 and standard deviation 3.'
  }
 ])
}
