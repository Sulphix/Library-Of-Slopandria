(() => {
  'use strict';
  const M=window.guide.maps;
  const {chapter,dotMap,aggregate,confidence,areaMap,timeMap}=M;
  const legend='Pier Quarter  ·  24 districts';
  const psu=['Penn State · Showing map uncertainty','https://courses.ems.psu.edu/geog486/node/906'];
  const sample=['NIST · Wilson intervals for a proportion','https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm'];
  chapter({
    group:'Placing density dots',legend,selector:'Allocation rule',
    question:'Do these tiny dots show exactly where people live?',start:'masked-density',
    controls:['Homes per dot/5 80 5','Dot diameter/2 8/ units','Random seed/1 20'],
    defaults:[15,4,8],render:dotMap,
    links:[['Axis Maps · Dot density','https://www.axismaps.com/guide/dot-density'],
      ['Esri · Dot placement and masking','https://pro.arcgis.com/en/pro-app/latest/help/mapping/layer-properties/dot-density.htm'],
      ['US EPA · Dasymetric mapping','https://www.epa.gov/enviroatlas/dasymetric-toolbox']],
    heading:'A dot can represent a count without revealing an address',
    evidence:'Each district gets its bike-home count divided by homes per dot, rounded to the nearest whole dot. The rounding error is reported across all districts. The uniform view samples the whole polygon. The mask excludes the channel. The weighted view also favors a fictional residential strip, setting other dry land to 13% of its sampling weight. Only dot centers are tested. The channel and land assumptions are illustrative.',
    experiment:'Change only the seed and compare what stays fixed. Then raise homes per dot and inspect rounding. Increase dot diameter and look for dots whose edges enter the water even if their centers stay on land.',
    checks:'Reconcile source counts against dot counts by district. Inspect center containment and exclusions. Regenerate the random seed and state which apparent clusters are robust to that change.',
    rows:[
      ['dot-density','Random dot density','Each dot represents a fixed number of observations. Uniform random placement within a district lets concentration show through spacing.',
       'A dot is a sample from the district envelope. It can land over water, and nearby pairs can appear by chance.',
       'Change the seed and watch the locations change while the represented count stays fixed.',
       'Generate seeded dot-density marks from district totals. Keep the same count per dot and show it in a legend. Report rounding and avoid implying exact household locations.'],
      ['masked-density','Exclusion mask','Rejecting proposed positions inside the water corridor removes obvious placement errors while preserving each district’s assigned number of dots.',
       'Excluding land can overconcentrate dots on what remains. An all-water district would need a fallback or a data review.',
       'Check the number of centers in the blue channel. Compare it with random placement at the same seed.',
       'Constrain population dot centers to eligible land. Preserve the dot counts by source area. Check centers against water masks and report areas with no eligible space.'],
      ['dasymetric','Dasymetric allocation','Land-use information can give more weight to plausible residential blocks. The same source total then concentrates along the highlighted strip.',
       'A detailed weighting layer can create false precision. If land use is outdated, a more convincing pattern can be less accurate.',
       'Compare the tan strip with other dry land. Change the seed without altering the strip.',
       'Redistribute counts within each zone using an explicit land-use weight and zero weight for water. Preserve zone totals. Compare with uniform placement and validate assumptions against independent observations.']
    ]
  });
  chapter({
    group:'Changing the zones',legend:'Pier Quarter  ·  synthetic grid',selector:'Partition',
    question:'Can a hotspot vanish just because I redrew the reporting districts?',start:'scale-effect',
    controls:['Cells per zone/4,16,64','Hotspot column/3 28','Subcell grid/Hide,Show'],
    defaults:[1,9,1],render:aggregate,
    links:[['Mennis · Problems of scale and zoning','https://gistbok-ltb.ucgis.org/current/concept/FC-07-026'],
      ['Wiley · The modifiable areal unit problem','https://onlinelibrary.wiley.com/doi/10.1002/9781118526729.ch3']],
    heading:'Keep the residents fixed and redraw only the boundary',
    evidence:'The modifiable areal unit problem has two parts. Change the size of the reporting unit for a scale effect, or redraw equal-size units for a zoning effect. This separate grid contains 512 fictional subcells. Zone percentages come from sums of counts divided by sums of homes, so a busy cell contributes more. All views share one color ramp. A zone average cannot reveal what any individual person does.',
    experiment:'Leave the hotspot column at nine. Compare the three partitions at 16 cells per zone. Read the range and the overall rate. Change only the number of cells per zone and repeat.',
    checks:'Reconcile the raw total and denominator under several origin, zone and scale choices. Compare extrema and rankings. Avoid attributing a regional average to each individual.',
    rows:[
      ['scale-effect','Aggregation scale effect','A larger reporting block combines busy and quiet areas. Their pooled share can conceal a small high-value pocket.',
       'More detailed boundaries help only if the underlying observations support them. Small counts can be unstable.',
       'Raise the zone size from four to 64 cells and compare the highest reported percentage.',
       'Aggregate the same subcells into nested reporting units. Keep the color scale and total population fixed. Compare the range of pooled rates across scales.','MAUP modifiable areal unit problem'],
      ['zoning-effect','Zoning effect','Wide reporting strips join east–west neighbors. Even with the same number of observations and same number of zones, a different grouping can alter the apparent pattern.',
       'A narrow feature crossing the strips can be diluted. A zone boundary drawn to flatter a result can be misleading.',
       'Compare with vertical strips at 16 cells per zone. Check the brightest and darkest regions.',
       'Regroup the same cells horizontally at fixed zone size. Keep denominators and palette consistent. Verify the pooled total, then inspect which hot areas survive a boundary change.'],
      ['directional-zoning','Directional aggregation','Tall reporting strips preserve differences between adjacent columns while merging changes along each column.',
       'The map can suggest a north–south corridor even if the group shape is doing much of the visual work.',
       'Move the source hotspot across a strip boundary. Watch the local range and the fixed home count.',
       'Test vertical reporting strips against equal-area horizontal strips. Preserve source cells and total counts. Compare both maps before describing a corridor.']
    ]
  });
  chapter({
    group:'Survey confidence',legend:'Pier Quarter  ·  simulated sample',selector:'Precision cue',
    question:'Which district estimates are too uncertain to compare by color alone?',
    controls:['Typical sample/6 120 2/ draws/Local sample size varies in proportion to district size.',
      'Draw seed/1 24','Probe district/'+M.grid.map(p=>p.id).join(',')],
    defaults:[36,7,10],render:confidence,
    links:[psu,sample,['PySAL · Value-by-alpha maps','https://pysal.org/mapclassify/notebooks/value_by_alpha.html']],
    heading:'A sample percentage has a width as well as a value',
    evidence:'Each synthetic draw is an independent yes or no with the district’s bike share as its probability. The example uses a 95% Wilson score interval for that binomial model. Its total width in percentage points drives the uncertainty cues. Hatching above 25 points and the fade curve are design choices. Complex surveys, missing groups or biased samples require a different analysis.',
    experiment:'Set the sample to 12, inspect K and then H. Increase it to 100. Compare how often the interval narrows, then change the seed to see sampling variation around the underlying rate.',
    checks:'Check estimates at zero successes, all successes and a middling share. Recompute the interval using a method appropriate to the sampling design. Verify that uncertainty remains distinguishable from low values.',
    rows:[
      ['uncertainty-hatching','Uncertainty hatching','A texture over the fill flags estimates whose intervals exceed a chosen width. The original color still encodes the sampled rate.',
       'A hard threshold makes almost equal widths look different. Dense linework can bury text on a small map.',
       'Compare the number of hatched districts before and after increasing the sample.',
       'Hatch estimates with intervals wider than a stated threshold. Preserve the value palette. Test both sides of the cutoff and include a readable explanation of the uncertainty rule.'],
      ['value-by-alpha','Value-by-alpha mapping','Changing opacity with interval width makes less precise estimates recede into a light background.',
       'Pale can mean either a low value or low precision. The exact reading and an alternate cue are essential.',
       'Find a pale cell with a large printed value. Check its interval and compare with the hatched version.',
       'Use opacity to reduce emphasis on wide intervals. Keep the value scale and exact readout available. Check whether a high uncertain value could be mistaken for a low one.'],
      ['map-interval-glyph','Interval glyphs','A short bar inside each district shows the actual span on a common zero-to-one scale. The dot locates the estimate inside the bar.',
       'Tiny bars are poor rulers. Close comparisons need a numerical readout, and overlap alone is no formal test of a difference.',
       'Select a district with a wide bar and compare the red dot with both limits.',
       'Place interval marks on a common percentage scale within each district. Preserve the estimate and both bounds. Verify their normalized lengths and offer exact values on inspection.']
    ]
  });
  chapter({
    group:'Areas resized by count',legend,selector:'Cartogram',
    question:'How do I make map area follow the number of homes instead of land size?',start:'dorling',
    controls:['More bike homes in K/0 1200 25','Mark scale/72 100 2/%','Original edges/Hide,Show//Compare with the survey and displaced centers.'],
    defaults:[1000,96,1],render:areaMap,
    links:[['European Commission · Scaled symbol maps and cartograms','https://data.europa.eu/apps/data-visualisation-guide/cartograms'],
      ['R cartogram package · Dorling layout','https://search.r-project.org/CRAN/refmans/cartogram/html/cartogram_dorling.html']],
    heading:'When shape area means a count, what happens to place?',
    evidence:'All three views use shape area to encode bike homes. The first scales each convex district about its centroid, fitting the largest density inside its own boundary. The circle and square views push overlapping pairs apart and then fit the group to the frame. These illustrative layouts preserve within-view area ratios. They do not optimize neighborhood adjacency. The area ratio for K and F ignores outlines.',
    experiment:'Add 1,000 bike homes in K. Compare the orange mark with F in all three views. Check the area ratio and the largest center movement, then turn the original edges off.',
    checks:'Verify filled area ratios against the input counts before outlines. Measure residual overlap and displacement from the source. Check whether important neighbors and labels can still be identified.',
    rows:[
      ['noncontiguous-cartogram','Noncontiguous cartogram','Shrinking each district around its center keeps its individual silhouette while making its area represent a count.',
       'Neighbors can separate. Tiny districts may be hard to identify and the blank spaces can look like missing data.',
       'Keep original edges visible. Notice the changing gaps around F and K.',
       'Create a noncontiguous cartogram of district totals. Keep projected centroids fixed. Verify proportional areas and show the original borders for orientation.'],
      ['dorling','Dorling cartogram','Replacing districts with count-scaled circles frees them to move apart. Larger marks can remain visible where fixed-center proportional circles would overlap.',
       'Boundary shape disappears and adjacency can change. Center movement can make a familiar district hard to locate.',
       'Increase the count at K and trace the displaced circles back to the original centers.',
       'Construct a Dorling-style circle cartogram. Preserve area ratios and IDs, resolve overlaps and measure center drift. Include a reference map for identification.'],
      ['demers','Demers cartogram','Squares encode count by area and separate along map axes. Aligned edges offer a different way to pack and compare regions.',
       'The apparent grid can suggest exact row alignment. A square touching its neighbor need not indicate a real border.',
       'Compare the movement of K’s neighbors with the circle layout.',
       'Use a Demers-style square cartogram of the same totals. Keep the area mapping, prevent overlaps and compare position error with the circle alternative.']
    ]
  });
  chapter({
    group:'Change between maps',legend,selector:'Comparison',
    question:'How do I keep a growing city from looking unchanged between maps?',
    controls:['Scenario progress/0 100 5/%','Extra relative growth/0 45 5/%/Multiply the later local share by this increase before interpolating.',
      'Labels/District IDs,Values'],
    defaults:[100,30,1],render:timeMap,
    links:[['Brewer & Pickle · Reading maps in a series','https://onlinelibrary.wiley.com/doi/abs/10.1111/1467-8306.00310'],
      ['PySAL · Pooled classification','https://pysal.org/mapclassify/notebooks/04_pooled.html'],
      ['ColorBrewer · Scheme types','https://colorbrewer2.org/learnmore/schemes_full.html']],
    heading:'Can the same shade be read as the same number?',
    evidence:'In a two-part experiment with 56 participants reading US mortality maps, Brewer and Pickle found that matching legends improved comparison accuracy. The fictional bike-share maps here use continuous ramps to illustrate the principle. Extra growth multiplies the proposed later rate. Scenario progress interpolates between surveys. Change subtracts the two rounded percentages and is reported in percentage points.',
    experiment:'At 100% progress and 30% extra growth, compare K across the two keys. Switch to separate ranges. Then use the difference map to locate the largest increases and any decreases.',
    checks:'Verify identical spatial units and legends for level comparisons. Recalculate a local difference from the two input rates. Distinguish a percentage-point change from relative growth.',
    rows:[
      ['shared-legend','Matched map legends','Using the same color range across both panels lets the same shade carry the same value wherever it appears.',
       'When one period contains a very high maximum, the other may use only a small portion of the ramp.',
       'Check the two maximum labels and find an area that changes shade.',
       'Use one shared scale for both map panels. Preserve geographic extent, denominator and legend bounds. Check that equal values receive identical colors.','small multiples comparison fixed scales'],
      ['independent-legends','Independent map ranges','Allowing each view to use its full color ramp can reveal within-period differences. The maximum in each panel receives the darkest shade.',
       'The darkest colors can match even when their values differ. Direct comparison then requires reading two legends.',
       'Compare the two maxima. Find a district that grows while its color remains similar.',
       'Show independently scaled maps as a within-period diagnostic. Keep values and units fixed and label each range. Compare with a shared legend before reporting trends.'],
      ['difference-map','Percentage-point change map','Subtracting the earlier rate from the later one makes positive and negative changes visible around a zero midpoint.',
       'Two districts can show the same change from very different starting rates. The change alone cannot recover the original levels.',
       'Read K on the left and its signed change on the right. Verify the later rate in the footer.',
       'Map the difference in local percentages using a zero-centered diverging ramp. Keep the earlier rates visible. Verify signed percentage-point changes and check unchanged areas.']
    ]
  });
})();
